/* ===== VIDÉO PORTFOLIO : LE PETIT SERVEUR LOCAL COMMUN (6/12/2026, charte-son) =====
   127.0.0.1 seulement. Sert :
     /depot/<chemin>  un fichier du dépôt (lecture seule ; le jeu, les polices, les sons, les outils de la vidéo)
     /labo/<chemin>   un fichier du labo commun ($VIDEO_LABO, lecture seule)
     /<fichier>       un fichier du dossier de la page (premier argument)
   et reçoit les fichiers fabriqués par la page, EN FLUX (rien ne s'accumule dans la mémoire du navigateur) :
     POST /sauver?nom=<sous/dossier/fichier.ext>[&pos=<octet>]   écrit le corps à la position donnée (fichier créé au besoin)
   Les écritures ne vont QUE dans le dossier de sortie (deuxième argument), jamais ailleurs, et seulement en .mp4 .wav .json .png .jpg .txt .cube.
   Requêtes Range (lecture de films par tranches). S'arrête seul après 6 heures, ou quand son parent meurt.
   usage : node serveur.cjs <dossier-de-la-page> <dossier-de-sortie> [--port N] */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path');
const A = process.argv.slice(2);
if (A.length < 2) { console.error('usage : serveur.cjs <dossier-de-la-page> <dossier-de-sortie> [--port N]'); process.exit(1); }
const PAGE = path.resolve(A[0]), SORTIE = path.resolve(A[1]), PORT = +(A.indexOf('--port') >= 0 ? A[A.indexOf('--port') + 1] : 8790);
const DEPOT = path.resolve(__dirname, '..', '..', '..', '..', '..');
const LABO = process.env.VIDEO_LABO ? path.resolve(process.env.VIDEO_LABO) : null;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.cjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.mp4': 'video/mp4', '.webm': 'video/webm', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.m4a': 'audio/mp4',
  '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.cube': 'text/plain; charset=utf-8', '.bin': 'application/octet-stream' };
const ECRIT = /^[\w.\-\/]+\.(mp4|wav|json|png|jpg|txt|cube)$/;
const dedans = (racine, f) => { const r = path.resolve(racine, '.' + path.sep + f); return r === racine || r.startsWith(racine + path.sep) ? r : null; };

http.createServer((q, r) => {
  try {
    const hote = String(q.headers.host || '').replace(/:\d+$/, '');
    if (hote !== '127.0.0.1' && hote !== 'localhost') { r.writeHead(403); r.end('non'); return; }
    const u = new URL(q.url, 'http://x');
    if (q.method === 'POST' && u.pathname === '/sauver') {
      const nom = u.searchParams.get('nom') || '', pos = +(u.searchParams.get('pos') || 0);
      const f = ECRIT.test(nom) && !nom.includes('..') ? dedans(SORTIE, nom) : null;
      if (!f || (q.headers['sec-fetch-site'] && q.headers['sec-fetch-site'] !== 'same-origin')) { r.writeHead(400); r.end('non'); return; }
      fs.mkdirSync(path.dirname(f), { recursive: true });
      const morceaux = [];
      q.on('data', d => morceaux.push(d));
      q.on('end', () => {
        try {
          const b = Buffer.concat(morceaux);
          const fd = fs.openSync(f, fs.existsSync(f) ? 'r+' : 'w');
          if (u.searchParams.get('neuf') === '1') fs.ftruncateSync(fd, 0);
          fs.writeSync(fd, b, 0, b.length, pos); fs.closeSync(fd);
          r.writeHead(200, { 'Content-Type': 'text/plain' }); r.end('ok ' + b.length);
        } catch (e) { r.writeHead(500); r.end('echec ' + e.message); }
      });
      return;
    }
    let p = decodeURIComponent(u.pathname), f = null;
    if (p.startsWith('/depot/')) f = dedans(DEPOT, p.slice(7));
    else if (p.startsWith('/labo/') && LABO) f = dedans(LABO, p.slice(6));
    else f = dedans(PAGE, p.slice(1) || 'index.html');
    const type = f && TYPES[path.extname(f).toLowerCase()];
    let st = null; try { st = type && fs.statSync(f); } catch (e) {}
    if (!st || !st.isFile()) { r.writeHead(404); r.end('non'); return; }
    const m = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range || '');
    const tete = { 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store', 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' };
    if (m) {
      const a = +m[1], b = Math.min(st.size - 1, m[2] ? +m[2] : st.size - 1);
      if (a >= st.size) { r.writeHead(416, { 'Content-Range': 'bytes */' + st.size }); r.end(); return; }
      r.writeHead(206, Object.assign(tete, { 'Content-Range': 'bytes ' + a + '-' + b + '/' + st.size, 'Content-Length': b - a + 1 }));
      fs.createReadStream(f, { start: a, end: b }).pipe(r);
    } else { r.writeHead(200, Object.assign(tete, { 'Content-Length': st.size })); fs.createReadStream(f).pipe(r); }
  } catch (e) { try { r.writeHead(400); r.end('non'); } catch (e2) {} }
}).listen(PORT, '127.0.0.1', () => console.log('pret sur ' + PORT));
setTimeout(() => process.exit(0), 6 * 3600 * 1000);
const parent = process.ppid; setInterval(() => { try { process.kill(parent, 0); } catch (e) { process.exit(0); } }, 5000);
