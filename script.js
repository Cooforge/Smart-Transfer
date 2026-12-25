window.CONFIG = {
  // {} = máy chủ signaling công cộng miễn phí của PeerJS (không cam kết hoạt động).
  // Tự chạy: { host:'ten-mien.com', port:443, path:'/', secure:true }. null = tắt.
  peer: {},
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
  // Địa chỉ backend trả về JSON iceServers có TURN với mật khẩu TẠM THỜI (tùy chọn).
  iceUrl: ''
};
const TEXT = {
 title:['Chuyển dữ liệu dễ dàng','Move your data easily'],
 sub:['Chuyển ảnh, video, âm thanh và tệp giữa các thiết bị.','Send photos, videos, audio and files between devices.'],
 send:['Gửi dữ liệu','Send data'],recv:['Nhận dữ liệu','Receive data'],
 sendD:['Gửi dữ liệu từ thiết bị này sang thiết bị khác.','Send from this device to another.'],
 recvD:['Nhận dữ liệu từ thiết bị khác.','Receive from another device.'],
 feat:['✓ Kết nối nhanh ✓ Bảo vệ dữ liệu ✓ Không cần tài khoản ✓ Nhiều thiết bị','✓ Quick connect ✓ Protected data ✓ No account ✓ Cross-device'],
 privacy:['Quyền riêng tư: tệp truyền qua WebRTC được mã hóa, không lưu trên máy chủ. Máy chủ kết nối chỉ thấy thông tin mạng như địa chỉ IP. Trang chỉ đọc tệp bạn chọn, không thể lấy danh bạ, tin nhắn hay ứng dụng (hãy dùng công cụ chuyển dữ liệu của hệ điều hành). Không xóa tệp gốc.','Privacy: files travel over encrypted WebRTC and are not stored on a server. The connection server sees network details such as IP addresses. Only files you choose are read; contacts, messages and apps are out of reach (use your OS transfer tool). Originals are never deleted.'],
 drop:['Kéo thả tệp vào đây hoặc chọn từ thiết bị','Drop files here or choose from your device'],
 upload:['Tải lên','Add files'],folder:['Chọn thư mục','Choose folder'],remove:['Xóa mục đã chọn','Remove selected'],create:['Tạo mã kết nối','Create code'],
 waiting:['Chờ thiết bị nhận','Waiting for receiver'],scanOr:['Quét mã QR hoặc nhập mã kết nối trên thiết bị mới.','Scan the QR or enter the code on the new device.'],
 copy:['Sao chép mã','Copy code'],copied:['Đã sao chép','Copied'],regen:['Tạo lại mã','New code'],cancel:['Hủy phiên','Cancel session'],
 expires:['Mã còn hiệu lực','Code expires in'],allow:['Cho phép thiết bị này kết nối?','Allow this device to connect?'],
 scan:['Quét mã kết nối','Scan the code'],scanD:['Đặt mã QR của thiết bị gửi vào bên trong khung hình.','Place the sender’s QR inside the frame.'],
 openCam:['Mở camera','Open camera'],closeCam:['Đóng camera','Close camera'],flip:['Đổi camera','Switch camera'],or:['— hoặc —','— or —'],connect:['Kết nối','Connect'],
 selectAll:['Chọn tất cả','Select all'],unselect:['Bỏ chọn tất cả','Unselect all'],all:['Tất cả','All'],image:['Ảnh','Photos'],video:['Video','Videos'],audio:['Âm thanh','Audio'],doc:['Tài liệu','Documents'],
 get:['Nhận dữ liệu','Receive'],pickHint:['Hãy chọn ít nhất một tệp','Select at least one file'],
 files:['tệp','files'],from:['Đã kết nối với','Connected to'],left:['Còn lại','Remaining'],elapsed:['Đã dùng','Elapsed'],
 ok:['Chuyển dữ liệu thành công!','Transfer complete!'],partial:['Hoàn tất, có tệp lỗi','Finished with errors'],failed:['Lỗi','Failed'],
 save:['Lưu','Save'],zip:['Lưu tất cả (ZIP)','Save all (ZIP)'],retry:['Thử lại tệp lỗi','Retry failed'],more:['Chuyển thêm dữ liệu','Transfer more'],home:['Về trang chủ','Home'],
 eNone:['Chưa có dữ liệu được chọn.','No files selected.'],eCode:['Mã sai, đã hết hạn hoặc thiết bị gửi đã rời trang.','Wrong or expired code, or the sender left.'],
 eLock:['Sai quá nhiều lần. Vui lòng đợi 1 phút.','Too many attempts. Wait 1 minute.'],eExp:['Mã đã hết hạn. Hãy tạo lại.','Code expired. Create a new one.'],
 eNet:['Không thể kết nối. Kiểm tra mạng và thử lại (mạng khác nhau có thể cần TURN).','Cannot connect. Check the network and retry (different networks may need TURN).'],
 eLost:['Kết nối đã bị ngắt.','Connection lost.'],eCam:['Không mở được camera. Hãy cấp quyền camera trong cài đặt trình duyệt hoặc nhập mã.','Camera unavailable. Allow it in browser settings or enter the code.'],
 eBack:['Chưa kết nối dịch vụ (backend chưa cấu hình hoặc không tải được).','Service not connected (backend not configured or not loaded).'],
 eSave:['Không thể lưu. Có thể thiết bị không đủ bộ nhớ; hãy lưu từng tệp.','Cannot save. Memory may be low; save files one by one.'],
 sure:['Hủy phiên hiện tại?','Cancel the current session?']
};
let lang;
try { lang = localStorage.getItem('lang'); } catch {}
if (!['vi','en'].includes(lang)) lang = navigator.language.startsWith('en') ? 'en' : 'vi';
const L = k => TEXT[k]?.[lang === 'en' ? 1 : 0] ?? k;
function translate() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = L(e.dataset.t));
}
const $ = id => document.getElementById(id);
const HASH_LIMIT = 200 * 1024 * 1024; // kiểm SHA-256 cho tệp đến 200 MB
const App = { peer: null, conn: null, busy: false, cleanups: [] };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const size = n => { const u = ['B','KB','MB','GB','TB']; let i = 0; while (n >= 1024 && i < 4) { n /= 1024; i++; } return `${n.toLocaleString(lang, {maximumFractionDigits: 1})} ${u[i]}`; };
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const deviceName = () => (navigator.userAgent.match(/iPhone|iPad|Android|Windows|Macintosh|Linux/) || ['Web'])[0];
const hash = async blob => blob.size > HASH_LIMIT ? null : Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', await blob.arrayBuffer())), b => b.toString(16).padStart(2, '0')).join('');
function show(id) { document.querySelectorAll('section').forEach(s => s.hidden = s.id !== id); scrollTo(0, 0); }
function toast(key) { const t = $('toast'); t.textContent = L(key); t.hidden = false; clearTimeout(t.timer); t.timer = setTimeout(() => t.hidden = true, 6000); }
function row(name, info, ...before) {
  const li = document.createElement('li'), s = document.createElement('span'), small = document.createElement('small');
  s.textContent = name; small.textContent = info; li.append(...before, s, small); return li;
}
async function newPeer(id) {
  if (!CONFIG.peer || !window.Peer) throw new Error('eBack');
  let iceServers = CONFIG.iceServers;
  if (CONFIG.iceUrl) try { iceServers = await (await fetch(CONFIG.iceUrl)).json(); } catch {}
  return new Peer(id, { ...CONFIG.peer, config: { iceServers } });
}
function reset() {
  const p = App.peer; App.peer = App.conn = null; App.busy = false;
  App.cleanups.forEach(f => f()); p?.destroy();
}
function lost() { reset(); show('home'); toast('eLost'); }
function watch(c) {
  c.on('close', () => { if (App.conn === c) lost(); });
  c.on('error', () => { if (App.conn === c) lost(); });
  c.on('iceStateChanged', s => { if (s === 'failed' && App.conn === c) lost(); });
}
function meter(total) {
  const start = performance.now(); App.busy = true; show('progress');
  return (done, name, fileDone, fileSize, index, count) => {
    const sec = (performance.now() - start) / 1000, speed = done / Math.max(sec, .001);
    const pct = total ? Math.floor(done / total * 100) : 0;
    $('pct').textContent = pct + '%'; $('ring').style.setProperty('--p', pct);
    $('bar').value = total ? done / total : 0; $('fbar').value = fileSize ? fileDone / fileSize : 0;
    $('fname').textContent = name;
    $('stats').textContent = `${index}/${count} ${L('files')} | ${size(done)} / ${size(total)} | ${size(speed)}/s | ${L('elapsed')} ${clock(sec)} | ${L('left')} ${speed ? clock((total - done) / speed) : '—'}`;
    return sec;
  };
}
$('lang').value = lang;
$('lang').onchange = e => { lang = e.target.value; try { localStorage.setItem('lang', lang); } catch {} translate(); dispatchEvent(new Event('langchange')); };
const setTheme = v => { document.documentElement.dataset.theme = v; $('theme').value = v; try { localStorage.setItem('theme', v); } catch {} };
let theme = 'auto'; try { theme = localStorage.getItem('theme') || 'auto'; } catch {}
setTheme(theme); $('theme').onchange = e => setTheme(e.target.value);
const goHome = () => { if ((App.busy || App.conn) && !confirm(L('sure'))) return; reset(); show('home'); };
$('brand').onclick = $('homeBtn').onclick = goHome;
document.querySelectorAll('.cancel').forEach(b => b.onclick = goHome);
$('goSend').onclick = () => show('send');
$('goRecv').onclick = () => show('recv');
addEventListener('beforeunload', e => { if (App.busy) e.preventDefault(); });
addEventListener('pagehide', reset);
translate();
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
