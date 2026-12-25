// LE BANC DES TRAÎNÉES — client CDP minimal (Node ≥ 22, aucune dépendance) : sert VERSION PRINCIPALE, lance Chrome sans fenêtre et muet,
// pilote le vrai jeu. Utilisé par photos.cjs. ⚠ Ports : vérifier qu'ils sont libres (les bancs des autres sessions se marchent dessus).
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/json' };

function serveur(dir, port) {
  const s = http.createServer((rq, rs) => {
    let p = decodeURIComponent(rq.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
    const f = path.join(dir, p);
    if (!f.startsWith(dir)) { rs.writeHead(403); return rs.end(); }
    fs.readFile(f, (e, b) => { if (e) { rs.writeHead(404); return rs.end(); }
      rs.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); rs.end(b); });
  });
  return new Promise(ok => s.listen(port, '127.0.0.1', () => ok(s)));
}

function portLibre(port) { /* (2026-11-07) Windows : netstat ; ailleurs lsof */
  try { if (process.platform === 'win32') return !cp.execSync('netstat -an -p TCP').toString().split(/\r?\n/).some(l => /LISTENING/.test(l) && new RegExp(':' + port + '\\s').test(l));
    return cp.execSync(`lsof -iTCP:${port} -sTCP:LISTEN -P -n || true`).toString().trim() === ''; } catch (e) { return true; }
}

/* (2026-12-15, retour-iphone-fable, lot A) `BANC_PRIORITE=haute` (Windows) : le Chrome du banc et ses fils (le processus de la puce, celui de la page) passent en priorité haute. MESURÉ le 15/12 sur le PC Xeon
   pendant qu'un autre travail occupait 80 % du processeur : le film du banc tournait à 32 images/s au lieu de 53 la veille, et un programme WebGL mettait ~300 ms à revenir au lieu de 20 (le processus
   graphique de Chrome attendait son tour) — le banc mesurait la charge du PC, pas le jeu. Ne touche que les processus que le banc a lancés ; les fils naissent au fil de l'eau : repassé cinq fois en 15 s. */
function priorite(pid) {
  if (process.platform !== 'win32' || process.env.BANC_PRIORITE !== 'haute') return;
  const tour = () => { try { cp.exec('wmic process where "ParentProcessId=' + pid + '" get ProcessId', { windowsHide: true }, (e, out) => { for (const p of [pid].concat(String(out || '').split(/\r?\n/).map(x => +x.trim()).filter(Boolean))) { try { os.setPriority(p, os.constants.priority.PRIORITY_HIGH); } catch (x) {} } }); } catch (e) {} };
  tour(); for (const d of [1500, 4000, 8000, 15000]) { const t = setTimeout(tour, d); if (t.unref) t.unref(); }
}
const CHROME = process.env.CHROME || (process.platform === 'win32' ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'); /* (2026-11-07) Windows aussi */
async function lanceChrome(port, prof, w, h) {
  await require('../banc-clignote/places.cjs').prendre(); /* (2026-12-24) au plus trois Chrome de banc à la fois sur la machine */
  /* (2026-12-14, demarrage-iphone-fable) Windows : `--ignore-gpu-blocklist` — sur un PC dont la carte est en liste noire (vieux pilote), Chrome sans fenêtre refuse WebGL (« Error creating WebGL context ») et le banc ne mesure rien.
     `CHROME_OPTIONS="--a --b"` : des options en plus. */
  const ch = cp.spawn(CHROME, ['--headless=new', ...(process.env.BANC_LUID ? ['--use-adapter-luid=' + process.env.BANC_LUID] : []), '--disable-component-update', '--disable-features=OptimizationGuideModelDownloading,OptimizationHints,OptimizationTargetPrediction', /* (2026-12-24) sans eux chaque profil neuf telecharge ~42 Mo de modeles de Chrome : le disque du Mac s'est rempli */ ...(process.platform === 'win32' ? ['--use-angle=d3d11', '--ignore-gpu-blocklist'] : []), ...(process.env.CHROME_OPTIONS ? process.env.CHROME_OPTIONS.split(/\s+/).filter(Boolean) : []), '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--no-first-run',
    '--remote-debugging-port=' + port, '--user-data-dir=' + prof, `--window-size=${w},${h}`, 'about:blank'], { stdio: 'ignore', detached: true });
  priorite(ch.pid);
  jeter(prof);
  for (let i = 0; i < 240; i++) {
    await new Promise(r => setTimeout(r, 500));
    try { const t = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); const pg = t.find(x => x.type === 'page'); if (pg) return { ch, pg }; } catch (e) {}
  }
  throw new Error('Chrome ne répond pas');
}

class CDP {
  constructor(url) { this.id = 0; this.cb = new Map(); this.ws = new WebSocket(url);
    this.ok = new Promise((r, j) => { this.ws.onopen = r; this.ws.onerror = j; });
    this.ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && this.cb.has(m.id)) { const c = this.cb.get(m.id); this.cb.delete(m.id); m.error ? c[1](new Error(JSON.stringify(m.error))) : c[0](m.result); } }; }
  send(method, params, ms = 60000) { return new Promise((r, j) => { const id = ++this.id; this.cb.set(id, [r, j]);
    this.ws.send(JSON.stringify({ id, method, params: params || {} }));
    setTimeout(() => { if (this.cb.has(id)) { this.cb.delete(id); j(new Error('délai : ' + method)); } }, ms); }); }
  async ev(expr, ms) { const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }, ms);
    if (r.exceptionDetails) throw new Error('page : ' + JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; }
  close() { try { this.ws.close(); } catch (e) {} }
}

/* tuer Chrome et ses fils : kill du groupe (Mac/Linux), taskkill /T (Windows) */
function tueChrome(ch) { try { if (process.platform === 'win32') cp.execSync('taskkill /pid ' + ch.pid + ' /T /F', { stdio: 'ignore' }); else process.kill(-ch.pid); } catch (e) { try { ch.kill(); } catch (_) {} } }
/* (24/12/2026) LES PROFILS JETÉS : chaque passe laissait son profil Chrome (25 à 85 Mo) dans le dossier temporaire — 27 dossiers, 1,6 Go en une soirée. À la sortie du banc, le profil part, mais
   seulement s'il sort de tmp() ci-dessous : un profil donné par le banc (gardé d'une passe à l'autre) reste. BANC_GARDE_PROFIL=1 garde tout. */
const NES = new Set(), A_JETER = new Set();
function tmp() { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'banc-trainees-')); NES.add(d); return d; }
function jeter(prof) { if (!NES.has(prof) || process.env.BANC_GARDE_PROFIL) return; if (!A_JETER.size) process.on('exit', () => { for (const d of A_JETER) try { fs.rmSync(d, { recursive: true, force: true, maxRetries: 6, retryDelay: 150 }); } catch (e) {} }); A_JETER.add(prof); }
module.exports = { serveur, portLibre, lanceChrome, tueChrome, CDP, dormir: ms => new Promise(r => setTimeout(r, ms)), tmp };
