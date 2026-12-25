(() => {
  let files = [], timer, code, update;
  const marked = new Set();
  function render() {
    $('list').replaceChildren(...files.map(f => {
      const box = document.createElement('input'); box.type = 'checkbox'; box.checked = marked.has(f); box.setAttribute('aria-label', f.name);
      box.onchange = () => box.checked ? marked.add(f) : marked.delete(f);
      let icon;
      if (f.type.startsWith('image/')) { icon = new Image(); icon.alt = ''; icon.src = URL.createObjectURL(f); icon.onload = () => URL.revokeObjectURL(icon.src); }
      else icon = document.createTextNode(f.type.startsWith('video/') ? '🎬' : f.type.startsWith('audio/') ? '🎵' : /\.(zip|rar|7z|gz)$/i.test(f.name) ? '🗜️' : '📄');
      return row(f.webkitRelativePath || f.name, size(f.size), box, icon);
    }));
    $('total').textContent = `${files.length} ${L('files')} | ${size(files.reduce((a, f) => a + f.size, 0))}`;
  }
  const add = list => { files.push(...list); render(); };
  ['files', 'dir'].forEach(id => $(id).onchange = e => { add(e.target.files); e.target.value = ''; });
  addEventListener('dragover', e => e.preventDefault());
  addEventListener('drop', e => { e.preventDefault(); if (!$('send').hidden) add(e.dataTransfer.files); });
  $('remove').onclick = () => { files = files.filter(f => !marked.has(f)); marked.clear(); render(); };
  addEventListener('langchange', render);
  App.cleanups.push(() => clearInterval(timer));

  async function create() {
    if (!files.length) return toast('eNone');
    reset(); $('create').disabled = true;
    try {
      code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0');
      const peer = App.peer = await newPeer('smtransfer-v1-' + code);
      peer.on('open', ready);
      peer.on('connection', accept);
      peer.on('error', e => { if (App.peer !== peer) return; if (e.type === 'unavailable-id') create(); else if (!App.conn) { reset(); show('send'); toast('eNet'); } });
    } catch { toast('eBack'); }
    $('create').disabled = false;
  }
  function ready() {
    const qr = qrcode(0, 'M'); qr.addData(`${location.origin}${location.pathname}?code=${code}`); qr.make();
    $('qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    $('code').textContent = code.slice(0, 3) + ' ' + code.slice(3);
    const end = Date.now() + 600000;
    const tick = () => {
      const s = Math.max(0, (end - Date.now()) / 1000);
      $('expiry').textContent = `${L('expires')} ${clock(s)} | ${files.length} ${L('files')} | ${size(files.reduce((a, f) => a + f.size, 0))} | ${deviceName()}`;
      if (!s) { reset(); show('send'); toast('eExp'); }
    };
    clearInterval(timer); timer = setInterval(tick, 1000); tick(); show('wait');
  }
  function accept(c) {
    if (App.conn) return c.close();
    App.conn = c; watch(c);
    let shared;
    c.on('data', d => {
      const m = JSON.parse(d);
      if (m.t === 'hello') {
        if (!confirm(`${L('allow')} (${String(m.name).slice(0, 30)})`)) { App.conn = null; return c.close(); }
        clearInterval(timer); shared = [...files];
        for (let i = 0; i < shared.length; i += 200) c.send(JSON.stringify({ t: 'list', name: deviceName(), last: i + 200 >= shared.length,
          files: shared.slice(i, i + 200).map((f, j) => ({ id: i + j, name: f.name, size: f.size, type: f.type })) }));
      }
      if (!shared) return;
      if (m.t === 'want') stream(c, m.ids.map(id => [id, shared[id]]).filter(x => x[1])).catch(() => { if (App.conn === c) lost(); });
      if (m.t === 'ack') update?.(m.done, m.name, m.fileDone, m.fileSize, m.index, m.count);
      if (m.t === 'finished') {
        App.busy = false; show('done'); $('doneTitle').textContent = L(m.failed ? 'partial' : 'ok');
        $('summary').textContent = `${m.ok} ${L('files')} | ${size(m.bytes)} | ${clock(m.sec)} | ${L('failed')}: ${m.failed}`;
        $('results').replaceChildren(); ['zip', 'retry', 'more'].forEach(id => $(id).hidden = true);
      }
    });
  }
  async function stream(c, list) {
    update = meter(list.reduce((a, x) => a + x[1].size, 0));
    for (const [id, f] of list) {
      c.send(JSON.stringify({ t: 'file', id }));
      for (let pos = 0; pos < f.size; pos += 65536) {
        const chunk = await f.slice(pos, pos + 65536).arrayBuffer();
        while (App.conn === c && c.dataChannel.bufferedAmount > 4e6) await sleep(20);
        if (App.conn !== c) return;
        c.send(chunk);
      }
      c.send(JSON.stringify({ t: 'end', id, hash: await hash(f) }));
    }
    c.send(JSON.stringify({ t: 'done' }));
  }
  $('create').onclick = $('regen').onclick = create;
  $('copy').onclick = async () => { try { await navigator.clipboard.writeText(code); toast('copied'); } catch {} };
  render();
})();
