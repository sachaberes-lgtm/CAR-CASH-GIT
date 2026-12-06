/* ===== VIDÉO PORTFOLIO : LE PETIT SERVEUR LOCAL COMMUN (6/12/2026, charte-son) =====
   127.0.0.1 seulement. Sert :
     /depot/<chemin>  un fichier du dépôt (lecture seule ; le jeu, les polices, les sons, les outils de la vidéo)
     /labo/<chemin>   un fichier du labo commun ($VIDEO_LABO, lecture seule)
     /<fichier>       un fichier du dossier de la page (premier argument)
   et reçoit les fichiers fabriqués par la page, EN FLUX (rien ne s'accumule dans la mémoire du navigateur) :
     POST /sauver?nom=<sous/dossier/fichier.ext>[&pos=<octet>]   écrit le corps à la position donnée (fichier créé au besoin)
     Sans « pos », le corps est le fichier ENTIER : l'ancien est remplacé (sinon un fichier plus court gardait la queue de l'ancien, 6/12).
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

/* ----- l'encodeur commun, côté serveur : la page envoie des images I420 (encodeur.js), ffmpeg/libx264 les encode avec les réglages communs -----
   POST /video/ouvrir?nom=x.mp4[&images=N]   lance ffmpeg (réglages de reglages.json), rend {ok, id}
   POST /video/image?id=…                    une image I420 1920x1080 (3 110 400 octets), écrite dans l'entrée de ffmpeg ; répond quand elle est prise
   POST /video/son?id=…                      le WAV des sons du chapitre (flottant 32 bits 48 kHz stéréo), gardé à côté : x.wav
   POST /video/fermer?id=…                   ferme, colle l'aperçu son (AAC, vidéo copiée), vérifie (verifier.cjs), rend le bilan JSON */
const { spawn, execFileSync } = require('child_process');
const REG = JSON.parse(fs.readFileSync(path.join(__dirname, 'reglages.json'), 'utf8'));
const VIDEOS = new Map(); let prochain = 1;
const corps = q => new Promise((ok, non) => { const m = []; q.on('data', d => m.push(d)); q.on('end', () => ok(Buffer.concat(m))); q.on('error', non); });
const json = (r, o, code) => { r.writeHead(code || 200, { 'Content-Type': 'application/json' }); r.end(JSON.stringify(o)); };
async function video(q, r, u) {
  const etape = u.pathname.slice(7);
  if (etape === 'ouvrir') {
    const nom = u.searchParams.get('nom') || '';
    const f = /^[\w.\-\/]+\.mp4$/.test(nom) && !nom.includes('..') ? dedans(SORTIE, nom) : null;
    if (!f) return json(r, { ok: false, erreur: 'nom refusé' }, 400);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    const brut = f.replace(/\.mp4$/, '.sans-son.mp4');
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', ...REG.video.ffmpegEntree, '-i', '-', ...REG.video.ffmpegSortie, '-an', brut], { stdio: ['pipe', 'ignore', 'pipe'] });
    let err = ''; ff.stderr.on('data', d => { err += d; });
    const fin = new Promise(ok => ff.on('close', c => ok(c)));
    const id = String(prochain++);
    VIDEOS.set(id, { f, brut, ff, fin, err: () => err, n: 0, images: +(u.searchParams.get('images') || 0), t0: Date.now() });
    return json(r, { ok: true, id });
  }
  const V = VIDEOS.get(u.searchParams.get('id') || '');
  if (!V) return json(r, { ok: false, erreur: 'id inconnu' }, 400);
  const b = await corps(q);
  if (etape === 'image') {
    if (b.length !== 1920 * 1080 * 3 / 2) return json(r, { ok: false, erreur: 'image de ' + b.length + ' octets' }, 400);
    V.n++;
    if (!V.ff.stdin.write(b)) await new Promise(ok => V.ff.stdin.once('drain', ok));
    return json(r, { ok: true, n: V.n });
  }
  if (etape === 'son') { fs.writeFileSync(V.f.replace(/\.mp4$/, '.wav'), b); return json(r, { ok: true }); }
  if (etape === 'fermer') {
    V.ff.stdin.end(); const code = await V.fin; VIDEOS.delete(u.searchParams.get('id'));
    if (code !== 0) return json(r, { ok: false, erreur: 'ffmpeg ' + code + ' : ' + V.err().slice(-500) });
    const wav = V.f.replace(/\.mp4$/, '.wav'); let bilan;
    try {
      if (fs.existsSync(wav)) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', V.brut, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', ...REG.son.ffmpegSon,
        '-video_track_timescale', '60000', '-movflags', '+faststart', V.f]);
      else execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', V.brut, '-c', 'copy', '-video_track_timescale', '60000', '-movflags', '+faststart', V.f]);
      fs.rmSync(V.brut, { force: true });
      bilan = require('./verifier.cjs').verifier(V.f, { images: V.images || null });
    } catch (e) { bilan = { ok: false, erreurs: ['assemblage du son : ' + e.message.split('\n')[0]] }; }
    bilan.moteur = 'ffmpeg/libx264'; bilan.secondes = Math.round((Date.now() - V.t0) / 1000); bilan.octets = fs.existsSync(V.f) ? fs.statSync(V.f).size : 0;
    bilan.debitMbs = bilan.images ? +(bilan.octets * 8 / (bilan.images / 60) / 1e6).toFixed(1) : null;
    return json(r, bilan);
  }
  return json(r, { ok: false, erreur: 'étape inconnue' }, 404);
}

http.createServer((q, r) => {
  try {
    const hote = String(q.headers.host || '').replace(/:\d+$/, '');
    if (hote !== '127.0.0.1' && hote !== 'localhost') { r.writeHead(403); r.end('non'); return; }
    const u = new URL(q.url, 'http://x');
    if (q.method === 'POST' && u.pathname.startsWith('/video/')) {
      if (q.headers['sec-fetch-site'] && q.headers['sec-fetch-site'] !== 'same-origin') { r.writeHead(400); r.end('non'); return; }
      video(q, r, u).catch(e => { try { json(r, { ok: false, erreur: String(e && e.message || e) }, 500); } catch (e2) {} });
      return;
    }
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
          if (u.searchParams.get('neuf') === '1' || !u.searchParams.has('pos')) fs.ftruncateSync(fd, 0);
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
const quitter = () => { for (const V of VIDEOS.values()) { try { V.ff.kill('SIGKILL'); } catch (e) {} } process.exit(0); };
setTimeout(quitter, 6 * 3600 * 1000);
const parent = process.ppid; setInterval(() => { try { process.kill(parent, 0); } catch (e) { quitter(); } }, 5000);
process.on('SIGTERM', quitter); process.on('SIGINT', quitter);
