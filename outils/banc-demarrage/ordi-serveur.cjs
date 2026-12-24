/* ===== LE SERVEUR DU BANC DE DÉMARRAGE (2026-12-24, finale · chargement) =====
   Sert la copie publiée (.vercel-static) COMME VERCEL : mêmes en-têtes de cache (vercel.json), ETag et 304, brotli. En plus de l'ancien serveur d'ordi.cjs :
     · la connexion du joueur est simulée ICI et pas dans Chrome : un seul tuyau partagé par TOUT ce qui se télécharge, service worker compris (Network.emulateNetworkConditions ne touche
       que la page, le précache du service worker passait à pleine vitesse), et la latence d'un aller-retour par requête ;
     · chaque requête est notée (instant, fin, octets partis, 304 ou non) : le poids vrai d'une visite, y compris ce que la page ne voit pas.
   Module : require('./ordi-serveur.cjs').sert(dossier, port, { reseau: [Mbit/s, ms], source }) → { close, journal }. */
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'), os = require('os'), crypto = require('crypto');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const CACHE = path.join(os.tmpdir(), 'cc-banc-br'); /* les fichiers compressés, gardés d'un passage à l'autre (brotli 5 : le poids d'une page Vercel à ~5 % près, et vite fait) */
const mem = {};
function br(f, st) { const cle = crypto.createHash('sha1').update(f + '|' + st.size + '|' + (st.mtimeMs | 0)).digest('hex').slice(0, 20); if (mem[cle]) return mem[cle]; const c = path.join(CACHE, cle);
  try { return mem[cle] = fs.readFileSync(c); } catch (e) {} const b = zlib.brotliCompressSync(fs.readFileSync(f), { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } });
  try { fs.mkdirSync(CACHE, { recursive: true }); fs.writeFileSync(c, b); } catch (e) {} return mem[cle] = b; }
function sert(dir, port, o = {}) {
  const J = [], debit = o.reseau && o.reseau[0] ? o.reseau[0] * 125 : 0, lat = o.reseau ? o.reseau[1] || 0 : 0; /* débit en octets par ms */
  /* le tuyau : une file commune, des paquets de 16 Ko servis à tour de rôle entre les réponses en cours (ce que fait HTTP/2 sans priorité) ; o.ordre = 1 : la première demandée d'abord */
  const file = []; let actif = false, libre = 0;
  const pompe = () => { if (actif) return; actif = true; const tour = () => { let e; while (file.length && file[0].mort) file.shift(); if (!file.length) { actif = false; return; } e = file.shift();
      const n = Math.min(16384, e.b.length - e.i); e.rs.write(e.b.subarray(e.i, e.i + n)); e.i += n; const t = Date.now(); libre = Math.max(libre, t - 60) + n / debit; /* (60 ms de retard rattrapé : les minuteurs de Windows tombent toutes les 15 ms, un paquet de 16 Ko en vaut 6,5 à 20 Mbit/s ; sans rattrapage le tuyau ne donnait que ~8 Mbit/s) */
      if (e.i >= e.b.length) { e.rs.end(); e.j.fin = Date.now(); } else if (o.ordre) file.unshift(e); else file.push(e); const d = libre - Date.now(); if (d > 1) setTimeout(tour, d); else setImmediate(tour); }; tour(); };
  const envoie = (rs, b, j) => { if (!debit) { rs.end(b, () => { j.fin = Date.now(); }); return; } const e = { rs, b, j, i: 0 }; rs.on('close', () => { e.mort = true; }); file.push(e); pompe(); };
  const s = http.createServer((rq, rs) => { let p = decodeURIComponent(rq.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = o.source && process.env.ORDI_PAGE && p === '/jouer/index.html' ? path.resolve(process.env.ORDI_PAGE) : path.join(dir, o.source ? p.replace(/^\/jouer\//, '/VERSION PRINCIPALE/') : p); /* ORDI_PAGE : un autre index.html source (celui d'avant), servi avec les fichiers du dépôt */
    const j = { t: Date.now(), u: rq.url.slice(0, 90), sw: /serviceworker/i.test(rq.headers['service-worker'] || '') || rq.headers['sec-fetch-dest'] === 'serviceworker' ? 1 : 0, dest: rq.headers['sec-fetch-dest'] || '', o: 0, s: 0 }; J.push(j);
    const suite = () => fs.stat(f, (e, st) => { if (e || !st.isFile()) { j.s = 404; j.fin = Date.now(); rs.writeHead(404); return rs.end(); }
      const et = '"' + st.size + '-' + (st.mtimeMs | 0) + '"', im = /^\/jouer\/((vendor|assets)\/|jeu\.[0-9a-f]+\.js)/.test(p), vj = /version\.json$/.test(p);
      const h = { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', ETag: et, 'Cache-Control': vj ? 'no-store, max-age=0' : im ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate' };
      if (rq.headers['if-none-match'] === et) { j.s = 304; j.fin = Date.now(); rs.writeHead(304, h); return rs.end(); }
      if (/\.(html|js|json|css|svg|webmanifest)$/.test(f)) { const b = br(f, st); h['Content-Encoding'] = 'br'; h['Content-Length'] = b.length; j.s = 200; j.o = b.length; rs.writeHead(200, h); return envoie(rs, b, j); }
      const m = /bytes=(\d*)-(\d*)/.exec(rq.headers.range || ''); if (m) { const a = m[1] ? +m[1] : 0, z = m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1; h['Content-Range'] = `bytes ${a}-${z}/${st.size}`; h['Accept-Ranges'] = 'bytes'; h['Content-Length'] = z - a + 1; j.s = 206; j.o = z - a + 1; rs.writeHead(206, h); const b = Buffer.alloc(z - a + 1), d = fs.openSync(f, 'r'); fs.readSync(d, b, 0, b.length, a); fs.closeSync(d); return envoie(rs, b, j); }
      h['Content-Length'] = st.size; j.s = 200; j.o = st.size; rs.writeHead(200, h); envoie(rs, fs.readFileSync(f), j); });
    if (lat) setTimeout(suite, lat); else suite(); });
  return new Promise(ok => s.listen(port, '127.0.0.1', () => ok({ close: () => s.close(), journal: J })));
}
/* d'avance : tout ce qui se compresse (sinon la 1re requête paie la compression) */
function prepare(dir) { const L = []; const va = d => { for (const n of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, n.name); if (n.isDirectory()) va(f); else if (/\.(html|js|json|css|svg|webmanifest)$/.test(f)) L.push(f); } }; va(dir); let o = 0; for (const f of L) o += br(f, fs.statSync(f)).length; return [L.length, o]; }
module.exports = { sert, prepare };
if (require.main === module) { const t = Date.now(), r = prepare(path.resolve(process.argv[2] || '.vercel-static/jouer')); console.log(r[0] + ' fichiers compressés, ' + Math.round(r[1] / 1024) + ' Ko, ' + (Date.now() - t) + ' ms'); }
