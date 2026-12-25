(() => {
  let remote = [], sender = '', cam, scanTimer, facing = 'environment', meterFn, cur, parts, got, total, done, count, lastAck, sec = 0, queue;
  const chosen = new Set(), results = new Map();
  const boxes = Array.from({ length: 6 }, (_, i) => {
    const b = document.createElement('input'); b.inputMode = 'numeric'; b.setAttribute('aria-label', `Code ${i + 1}`); $('boxes').append(b); return b;
  });
  const fill = (text, from = 0) => {
    [...text.replace(/\D/g, '')].slice(0, 6 - from).forEach((d, i) => boxes[from + i].value = d);
    (boxes.find(b => !b.value) || boxes[5]).focus();
  };
  boxes.forEach((b, i) => {
    b.oninput = () => { const v = b.value; b.value = ''; fill(v, i); };
    b.onpaste = e => { e.preventDefault(); fill(e.clipboardData.getData('text')); };
    b.onkeydown = e => { if (e.key === 'Backspace' && !b.value && i) { boxes[i - 1].value = ''; boxes[i - 1].focus(); } if (e.key === 'Enter') connect(); };
  });
  function fails(add) {
    let a = []; try { a = JSON.parse(sessionStorage.getItem('fails')) || []; } catch {}
    a = a.filter(t => Date.now() - t < 60000); if (add) a.push(Date.now());
    try { sessionStorage.setItem('fails', JSON.stringify(a)); } catch {}
    return a.length;
  }
  async function connect() {
    const code = boxes.map(b => b.value).join('');
    if (code.length < 6) return toast('eCode');
    if (fails() >= 5) return toast('eLock');
    reset(); $('connect').disabled = true; remote = []; chosen.clear(); results.clear();
    try {
      const peer = App.peer = await newPeer();
      const giveUp = setTimeout(() => { if (App.peer === peer && !remote.length) { reset(); toast('eNet'); } }, 60000);
      App.cleanups.push(() => { clearTimeout(giveUp); $('connect').disabled = false; });
      peer.on('error', e => { if (App.peer !== peer) return; const bad = e.type === 'peer-unavailable'; if (bad) fails(true); if (bad || !remote.length) { reset(); toast(bad ? 'eCode' : 'eNet'); } });
      peer.on('open', () => {
        const c = App.conn = peer.connect('smtransfer-v1-' + code, { reliable: true, serialization: 'raw' });
        watch(c); queue = Promise.resolve();
        c.on('open', () => c.send(JSON.stringify({ t: 'hello', name: deviceName() })));
        c.on('data', d => queue = queue.then(() => handle(c, d)).catch(() => { if (App.conn === c) lost(); }));
      });
    } catch { $('connect').disabled = false; toast('eBack'); }
  }
  async function handle(c, d) {
    if (App.conn !== c) return;
    if (typeof d !== 'string') {
      parts.push(new Blob([d])); got += d.byteLength; done += d.byteLength;
      if (parts.length >= 256) parts = [new Blob(parts)];
      if (performance.now() - lastAck > 300 || got === cur.size) ack(c);
      return;
    }
    const m = JSON.parse(d);
    if (m.t === 'list') {
      sender = m.name; remote.push(...m.files);
      if (m.last) { $('connect').disabled = false; show('pick'); render(); }
    } else if (m.t === 'file') { cur = remote[m.id]; parts = []; got = 0; count.index++; ack(c); }
    else if (m.t === 'end') {
      const blob = new Blob(parts, { type: cur.type }); parts = [];
      const ok = blob.size === cur.size && (!m.hash || await hash(blob) === m.hash);
      results.set(cur.id, ok ? blob : null);
    } else if (m.t === 'done') {
      ack(c); App.busy = false; finish();
      const good = [...results.values()].filter(Boolean);
      c.send(JSON.stringify({ t: 'finished', ok: good.length, failed: results.size - good.length, bytes: good.reduce((a, b) => a + b.size, 0), sec }));
    }
  }
  function ack(c) {
    lastAck = performance.now();
    const m = { done, name: cur.name, fileDone: got, fileSize: cur.size, index: count.index, count: count.all };
    sec = meterFn(done, cur.name, got, cur.size, count.index, count.all);
    c.send(JSON.stringify({ t: 'ack', ...m }));
  }
  const kind = f => ['image', 'video', 'audio'].find(k => f.type.startsWith(k)) || (/\.(pdf|docx?|xlsx?|pptx?|txt|csv)$/i.test(f.name) ? 'doc' : 'other');
  const visible = () => remote.filter(f => (!$('filter').value || kind(f) === $('filter').value) && f.name.toLowerCase().includes($('search').value.toLowerCase()));
  function render() {
    $('from').textContent = `${L('from')} ${sender} | ${remote.length} ${L('files')} | ${size(remote.reduce((a, f) => a + f.size, 0))}`;
    $('remote').replaceChildren(...visible().map(f => {
      const box = document.createElement('input'); box.type = 'checkbox'; box.checked = chosen.has(f.id); box.setAttribute('aria-label', f.name);
      box.onchange = () => { box.checked ? chosen.add(f.id) : chosen.delete(f.id); summary(); };
      return row(f.name, `${size(f.size)} ${f.name.includes('.') ? f.name.split('.').pop().toUpperCase() : ''}`, box, document.createTextNode({ image: '🖼️', video: '🎬', audio: '🎵', doc: '📄', other: '📦' }[kind(f)]));
    }));
    summary();
  }
  function summary() {
    const n = chosen.size, all = n === remote.length && n > 0;
    $('allBox').checked = all; $('allBox').indeterminate = n > 0 && !all; $('allText').textContent = L(all ? 'unselect' : 'selectAll');
    $('picked').textContent = n ? `${n}/${remote.length} ${L('files')} | ${size([...chosen].reduce((a, id) => a + remote[id].size, 0))}` : L('pickHint');
    $('get').disabled = !n;
  }
  function request(ids) {
    if (!App.conn || !ids.length) return;
    ids.forEach(id => results.delete(id));
    done = 0; count = { index: 0, all: ids.length }; total = ids.reduce((a, id) => a + remote[id].size, 0);
    meterFn = meter(total); meterFn(0, '', 0, 0, 0, ids.length);
    App.conn.send(JSON.stringify({ t: 'want', ids }));
  }
  function download(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  }
  function finish() {
    const good = [...results.values()].filter(Boolean), bad = results.size - good.length;
    show('done'); $('doneTitle').textContent = (bad ? '⚠️ ' : '✅ ') + L(bad ? 'partial' : 'ok');
    $('summary').textContent = `${good.length} ${L('files')} | ${size(good.reduce((a, b) => a + b.size, 0))} | ${clock(sec)} | ${L('failed')}: ${bad}`;
    $('results').replaceChildren(...[...results].map(([id, blob]) => {
      const b = document.createElement('button'); b.className = 'btn alt'; b.textContent = L(blob ? 'save' : 'failed'); b.disabled = !blob;
      b.onclick = () => download(blob, remote[id].name);
      const li = row(remote[id].name, size(remote[id].size)); li.append(b); return li;
    }));
    $('zip').hidden = !good.length; $('retry').hidden = !bad; $('more').hidden = false;
  }
  $('get').onclick = () => request([...chosen]);
  $('retry').onclick = () => request([...results].filter(x => !x[1]).map(x => x[0]));
  $('more').onclick = () => { if (App.conn) { show('pick'); render(); } else show('home'); };
  $('zip').onclick = async () => {
    try {
      const zip = new JSZip();
      results.forEach((blob, id) => blob && zip.file(`${id + 1}_${remote[id].name.replace(/[\\/]/g, '_')}`, blob));
      download(await zip.generateAsync({ type: 'blob' }), 'smart-transfer.zip');
    } catch { toast('eSave'); }
  };
  $('allBox').onchange = e => { remote.forEach(f => e.target.checked ? chosen.add(f.id) : chosen.delete(f.id)); render(); };
  $('search').oninput = $('filter').onchange = render;
  addEventListener('langchange', () => { if (remote.length) render(); });

  function stopCam() { clearTimeout(scanTimer); cam?.getTracks().forEach(t => t.stop()); cam = null; $('scanner').hidden = true; }
  async function startCam() {
    stopCam();
    try {
      cam = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing } });
      if ($('recv').hidden) return stopCam();
      $('video').srcObject = cam; $('scanner').hidden = false; await $('video').play(); scan();
    } catch { stopCam(); toast('eCam'); }
  }
  const canvas = document.createElement('canvas');
  function scan() {
    if (!cam || $('recv').hidden) return stopCam();
    const v = $('video');
    if (v.videoWidth && window.jsQR) {
      canvas.width = v.videoWidth; canvas.height = v.videoHeight;
      const g = canvas.getContext('2d', { willReadFrequently: true }); g.drawImage(v, 0, 0);
      const hit = jsQR(g.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
      const code = hit?.data.match(/[?&]code=(\d{6})\b/)?.[1];
      if (code) { stopCam(); fill(code); return connect(); }
      if (hit) toast('eCode');
    }
    scanTimer = setTimeout(scan, 200);
  }
  $('cam').onclick = startCam; $('closeCam').onclick = stopCam;
  $('flip').onclick = () => { facing = facing === 'user' ? 'environment' : 'user'; startCam(); };
  $('connect').onclick = connect;
  App.cleanups.push(stopCam);
  const q = new URLSearchParams(location.search).get('code');
  if (q) { show('recv'); fill(q); history.replaceState(null, '', location.pathname); connect(); }
})();
