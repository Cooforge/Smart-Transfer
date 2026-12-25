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
