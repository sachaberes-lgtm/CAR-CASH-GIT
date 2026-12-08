/* ===== VIDÉO PORTFOLIO : LE FILM DE TRAVAIL COMPLET (6/12/2026, charte-son, demande de la chef pour le bilan du matin de Sacha) =====
   Les 5 minutes de la vidéo, chapitres 1 → 7, faites du MEILLEUR MATÉRIAU QUI EXISTE à l'heure où on le lance (montage.json) :
   les essais déjà tournés à leur place (vrai jeu), ailleurs l'animatique de chaque chapitre avec le bandeau MAQUETTE (banniere.html, la mention
   de la charte) ; la musique des boucles du jeu sur leur grille, les silences avant les impacts, le master à −14 LUFS (son/) ; l'assemblage
   commun sans réencodage (reglages/assembler.cjs). Ne prend PAS le verrou de tournage : rien n'est tourné ; les animatiques en page sont relues
   dans Chrome sans fenêtre et muet, sur UNE place du banc au plus, cédée à tout tournage qui attend (priorité 3 : voir prendrePlace).
   usage : VIDEO_LABO=<labo> node film-de-travail.cjs [--version 1] [--travail <dossier de travail, hors labo>] [--refaire]
   Sorties dans $VIDEO_LABO/film-de-travail/ : film-de-travail-vN.mp4, film-de-travail-vN-planche.jpg (une image toutes les 5 s),
   00-TABLEAU-vN.md (seconde par seconde : vrai jeu ou maquette), film-de-travail-vN.json (le journal, les mesures du son).
   Les morceaux déjà faits sont gardés dans le dossier de travail (clé : source, taille, date, réglages) : la version suivante ne refait que ce
   qui a changé. Les fichiers lourds (morceaux, WAV) restent dans le dossier de travail, jamais dans le labo ni dans le dépôt. */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { spawn, execFileSync, spawnSync } = require('child_process');
const ICI = __dirname, VP = path.resolve(ICI, '..'), DEPOT = path.resolve(VP, '..', '..', '..', '..');
const R = require(path.join(VP, 'reglages', 'reglages.json')), NV = require(path.join(VP, 'reglages', 'navigateur.cjs')), { wav } = require(path.join(VP, 'son', 'wav.cjs'));
const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i >= 0 ? A[i + 1] : d; };
const LABO = process.env.VIDEO_LABO; if (!LABO) { console.error('VIDEO_LABO manque'); process.exit(1); }
const V = +opt('version', 1), SORTIES = path.join(LABO, 'film-de-travail'), TRAVAIL = path.resolve(opt('travail', path.join(os.tmpdir(), 'cashcar-film-de-travail')));
const REFAIRE = A.includes('--refaire'), M = JSON.parse(fs.readFileSync(path.join(ICI, opt('montage', 'montage.json')), 'utf8'));
const BANNIERE = path.join(SORTIES, 'banniere-maquette.png'), IPS = 60, SR = 48000, PAR_IMAGE = 800;
fs.mkdirSync(SORTIES, { recursive: true }); fs.mkdirSync(path.join(TRAVAIL, 'essai'), { recursive: true });
const journal = { version: V, debut: new Date().toISOString(), morceaux: [], son: null };
const dire = s => { console.log(s); };
const tc = f => { const s = f / IPS; return Math.floor(s / 60) + ':' + (s % 60).toFixed(2).padStart(5, '0'); };

/* ---------- garde-fous : disque, labo ---------- */
function libreGo() { const t = execFileSync('df', ['-k', TRAVAIL]).toString().trim().split('\n').pop().split(/\s+/); return +t[3] / 1024 / 1024; }
const DISQUE_MIN = +opt('disque-min', 8);  /* 8 Go par défaut ; plus bas seulement sur demande de la chef (un rendu monte à ~1,7 Go) */
if (libreGo() < DISQUE_MIN) { console.error('moins de ' + DISQUE_MIN + ' Go libres : rien n\'est rendu'); process.exit(1); }
if (!fs.existsSync(BANNIERE)) { console.error('le bandeau manque : node reglages/lancer-page.cjs film-de-travail banniere.html $VIDEO_LABO/film-de-travail'); process.exit(1); }

/* ---------- les morceaux, à plat ---------- */
const MORCEAUX = []; let debut = 0;
for (const ch of M.chapitres) {
  if (ch.siExiste && fs.existsSync(path.join(LABO, ch.siExiste.video))) { ch.morceaux = ch.siExiste.morceaux; dire(ch.id + ' : ' + ch.siExiste.video + ' existe, il remplace la maquette'); }
  let attendu = 0;
  for (const m of ch.morceaux) {
    if (m.de !== attendu) throw new Error(ch.id + ' : trou ou chevauchement à l\'image ' + m.de);
    attendu = m.a; MORCEAUX.push(Object.assign({ ch: ch.id, debutFilm: debut + m.de, n: m.a - m.de }, m));
  }
  if (attendu !== ch.images) throw new Error(ch.id + ' : les morceaux font ' + attendu + ' images au lieu de ' + ch.images);
  ch.debutFilm = debut; debut += ch.images;
}
/* --essai N : N images par morceau, dans <travail>/essai, sans son ni assemblage (contrôle des pages et de l'encodage) */
const ESSAI = +opt('essai', 0);
if (ESSAI) for (const m of MORCEAUX) { m.n = Math.min(m.n, ESSAI); m.a = m.de + m.n; }
const TOTAL = debut; dire('film de travail v' + V + ' : ' + TOTAL + ' images (' + tc(TOTAL) + '), ' + MORCEAUX.length + ' morceaux ; travail dans ' + TRAVAIL);

/* ---------- l'encodage commun (les réglages de reglages.json, à l'identique : l'assembleur colle sans réencoder) ---------- */
function argsEncodage(entrees, filtre, n, sortie) {
  /* setsar=0 et chroma « unspecified » : comme l'encodeur commun (rawvideo) ; sinon la description du flux (avcC) change et l'assembleur refuse */
  return ['-v', 'error', '-y', ...entrees, '-filter_complex', filtre, '-map', '[o]', '-frames:v', String(n), '-an', ...R.video.ffmpegSortie, '-chroma_sample_location', 'unspecified', sortie];
}
/* le bandeau : la mention de la charte à 55 % (discret : la maquette se voit, elle ne crie pas) */
const BANDEAU_FILTRE = (src, maquette) => maquette
  ? src + '[v];[1:v]format=rgba,colorchannelmixer=aa=0.55,scale=out_color_matrix=bt709:out_range=tv,format=yuva420p[b];[v][b]overlay=0:0:eof_action=repeat,setsar=0,format=yuv420p[o]'
  : src + ',setsar=0,format=yuv420p[o]';
/* une seule image (pas de « -loop 1 ») : l'overlay la tient jusqu'au bout (eof_action=repeat). Avec -loop 1, un morceau qui commence loin dans
   sa source (trim=start_frame=614) faisait relire le PNG en boucle pendant le saut : « Invalid PNG signature » sans fin (v2, 6/12) */
const ENTREE_BANDEAU = ['-i', BANNIERE];
function silence(f, n) { fs.writeFileSync(f, wav([new Float32Array(n * PAR_IMAGE), new Float32Array(n * PAR_IMAGE)], SR)); }
function sonde(f) { const t = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=width,height,nb_read_packets', '-of', 'csv=p=0', f]).toString().trim().split(','); return { l: +t[0], h: +t[1], images: +t[2] }; }
const nomMorceau = (m, k) => path.join(TRAVAIL, ESSAI ? 'essai' : '', String(k).padStart(2, '0') + '-' + m.ch + '-' + m.de + '-' + m.a + '-' + m.quoi);
function cleDe(m) {
  const src = m.video ? path.join(LABO, m.video) : sourcePage(M.pages[m.html]).fichier, st = fs.statSync(src);
  return JSON.stringify({ src, taille: st.size, date: st.mtimeMs, de: m.de, a: m.a, depuis: m.depuis, fige: !!m.fige, quoi: m.quoi, reglages: R.video.ffmpegSortie, filtres: BANDEAU_FILTRE('', true), bandeau: fs.statSync(BANNIERE).mtimeMs, page: m.html ? M.pages[m.html] : null });
}
const fait = (m, k) => !REFAIRE && fs.existsSync(nomMorceau(m, k) + '.cle') && fs.readFileSync(nomMorceau(m, k) + '.cle', 'utf8') === cleDe(m) && fs.existsSync(nomMorceau(m, k) + '.mp4');

/* une page relue est d'abord gardée en INTERMÉDIAIRE (<morceau>-page.mp4, CRF 8, sans bandeau : reglages.json « intermediaire ») ; le morceau
   final, avec son bandeau, en est encodé par ffmpeg seul. Changer le bandeau ou la nature d'un morceau ne redemande donc pas Chrome. */
const clePage = m => { const S = sourcePage(M.pages[m.html]), st = fs.statSync(S.fichier); return JSON.stringify({ src: S.fichier, taille: st.size, date: st.mtimeMs, de: m.de, a: m.a, page: M.pages[m.html], crf: R.intermediaire.crf }); };
const pageFaite = (m, k) => !REFAIRE && fs.existsSync(nomMorceau(m, k) + '-page.cle') && fs.readFileSync(nomMorceau(m, k) + '-page.cle', 'utf8') === clePage(m) && fs.existsSync(nomMorceau(m, k) + '-page.mp4');
const SORTIE_INTER = R.video.ffmpegSortie.map((x, i, a) => a[i - 1] === '-crf' ? String(R.intermediaire.crf) : x);
function finir(m, k, src) {
  const t = Date.now(); morceauVideo(m, k, src); fs.writeFileSync(nomMorceau(m, k) + '.cle', cleDe(m));
  dire('  ' + path.basename(nomMorceau(m, k)) + '.mp4 : ' + m.n + ' images (' + Math.round((Date.now() - t) / 1000) + ' s)');
  /* (6/12, 10 h 30, alerte disque de la chef : le dossier de travail montait à 2,95 Go avant le ménage de fin) l'intermédiaire d'une page est
     jeté dès que son morceau final existe, sauf --garder-pages / --garder */
  if (src && /-page\.mp4$/.test(src) && !A.includes('--garder-pages') && !A.includes('--garder') && !ESSAI) { fs.rmSync(src, { force: true }); fs.rmSync(src.replace(/\.mp4$/, '.cle'), { force: true }); }
}
function morceauVideo(m, k, srcAbs) {
  const src = srcAbs || path.join(LABO, m.video), s = sonde(src), depuis = srcAbs ? 0 : (m.depuis || 0), base = nomMorceau(m, k);
  if (s.images < depuis + m.n) dire('  ⚠ ' + path.basename(src) + ' : ' + s.images + ' images, il en faut ' + (depuis + m.n) + ' (la dernière est tenue)');
  const echelle = s.l === 1920 && s.h === 1080 ? '' : ',scale=1920:1080:flags=lanczos';
  /* « fige » : une seule image de la source, tenue tout le morceau (6/12 : le film s'ouvre sur la 1re image de l'essai accordé de ch1) */
  const src0 = '[0:v]trim=start_frame=' + depuis + (m.fige ? ':end_frame=' + (depuis + 1) : '') + ',setpts=PTS-STARTPTS' + echelle + ',tpad=stop_mode=clone:stop=' + m.n;
  /* le bandeau MAQUETTE : sur tout ce qui n'est pas du vrai jeu ACCORDÉ (« maquette », et « jeu-non-accorde » : un plan filmé refusé) */
  const bandeau = m.quoi !== 'jeu';
  execFileSync('ffmpeg', argsEncodage(['-i', src, ...(bandeau ? ENTREE_BANDEAU : [])], BANDEAU_FILTRE(src0, bandeau), m.n, base + '.mp4'), { stdio: 'inherit' });
}

/* ---------- les animatiques en page : relues image par image dans Chrome sans fenêtre (muet, réseau extérieur coupé) ---------- */
function worktreeDe(branche) {
  const t = execFileSync('git', ['-C', DEPOT, 'worktree', 'list', '--porcelain']).toString().split('\n\n');
  for (const b of t) { const w = (b.match(/^worktree (.+)$/m) || [])[1], br = (b.match(/^branch refs\/heads\/(.+)$/m) || [])[1]; if (br === branche) return w; }
  throw new Error('pas de worktree pour la branche ' + branche);
}
function sourcePage(p) {
  if (p.labo) { const f = path.join(LABO, p.labo); return { racine: path.dirname(f), url: '/' + path.basename(f), fichier: f }; }
  const w = worktreeDe(p.branche); return { racine: w, url: '/' + p.chemin.split('/').map(encodeURIComponent).join('/'), fichier: path.join(w, p.chemin) };
}
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.css': 'text/css', '.svg': 'image/svg+xml' };
function serveur(racine) {
  return new Promise(ok => { const s = http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]); const f = path.join(racine, p);
    if (!f.startsWith(racine) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(f).toLowerCase()] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }); s.listen(0, '127.0.0.1', () => ok(s)); });
}
function relais(port) {
  return new Promise((ok, non) => { http.get('http://127.0.0.1:' + port + '/json', r => { let s = ''; r.on('data', d => s += d); r.on('end', () => { try { const p = JSON.parse(s).find(x => x.type === 'page'); p ? ok(p.webSocketDebuggerUrl) : non(new Error('pas de page')); } catch (e) { non(e); } }); }).on('error', non); });
}
async function cdpOuvrir(port) {
  let url = null; for (let i = 0; i < 60 && !url; i++) { try { url = await relais(port); } catch (e) { await new Promise(r => setTimeout(r, 500)); } }
  if (!url) throw new Error('Chrome ne répond pas');
  const w = new WebSocket(url), attente = new Map(); let id = 0;
  await new Promise((ok, non) => { w.onopen = ok; w.onerror = non; });
  w.onmessage = e => { const m = JSON.parse(e.data); if (m.id && attente.has(m.id)) { attente.get(m.id)(m); attente.delete(m.id); } };
  const envoyer = (method, params) => new Promise(ok => { const k = ++id; attente.set(k, ok); w.send(JSON.stringify({ id: k, method, params })); });
  const valeur = async expr => { const r = await envoyer('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }); if (r.result && r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails).slice(0, 400)); return r.result && r.result.result ? r.result.result.value : undefined; };
  return { valeur, fermer: () => { try { w.close(); } catch (e) {} } };
}
/* LA PLACE DU BANC (6/12, consigne de la chef : « priorité 3 : une seule place à la fois au maximum, et tu la rends dès qu'un tournage
   attend »). Les mêmes places que verrou-banc.sh (dossiers /private/tmp/cashcar-banc.lock[.2], fichier « qui » = pid, heure, nom), mais :
   · on ne rend QUE la sienne (repérée par son pid ; « verrou-banc.sh rendre » libère la plus ancienne, qui peut être celle d'un autre) ;
   · on ne la prend pas, et on la rend en cours de route, quand le tournage qui tient $VIDEO_LABO/verrou-tournage n'a pas de place ;
   · elle est rendue même si le processus est tué. */
const PLACES = ['/private/tmp/cashcar-banc.lock', '/private/tmp/cashcar-banc.lock.2'];
const lireQui = L => { try { return fs.readFileSync(path.join(L, 'qui'), 'utf8').trim(); } catch (e) { return null; } };
const vivant = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
function tournageAttend() {
  let t; try { t = fs.readFileSync(path.join(LABO, 'verrou-tournage', 'qui'), 'utf8'); } catch (e) { return false; }
  const pid = +((t.match(/pid (\d+)/) || [])[1] || 0); if (!pid || !vivant(pid)) return false;
  return !PLACES.some(L => { const q = lireQui(L); return q && (q.startsWith(pid + ' ') || new RegExp('-' + pid + '(\\D|$)').test(q)); });
}
let MA_PLACE = null, MON_QUI = null;
const VERROU_BANC = process.env.VIDEO_VERROU_BANC || path.join(os.homedir(), 'cash-car', 'verrou-banc.sh');
/* rendre SA place : « verrou-banc.sh rendre-qui <qui> » (la commande commune de la chef, 6/12), puis, filet, le dossier s'il est encore à notre pid */
function rendrePlace() {
  if (!MA_PLACE) return;
  try { if (MON_QUI && fs.existsSync(VERROU_BANC)) execFileSync('bash', [VERROU_BANC, 'rendre-qui', MON_QUI], { stdio: 'ignore' }); } catch (e) {}
  if ((lireQui(MA_PLACE) || '').startsWith(process.pid + ' ')) fs.rmSync(MA_PLACE, { recursive: true, force: true });
  MA_PLACE = null;
}
/* arrêté en cours de page : le navigateur sans fenêtre est fermé aussi (6/12 : un Chrome orphelin restait ouvert après un arrêt) */
const NAVIGATEURS = new Set(), toutFermer = () => { for (const N of NAVIGATEURS) NV.fermer(N); NAVIGATEURS.clear(); rendrePlace(); };
process.on('exit', toutFermer); for (const sg of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sg, () => { toutFermer(); process.exit(1); });
async function prendrePlace(qui) {
  let dit = 0;
  for (;;) {
    if (!tournageAttend()) for (const L of PLACES) {
      try { fs.mkdirSync(L); fs.writeFileSync(path.join(L, 'qui'), process.pid + ' ' + Math.floor(Date.now() / 1000) + ' ' + qui + '\n'); MA_PLACE = L; MON_QUI = qui; dire('  place du banc prise (' + path.basename(L) + ')'); return; }
      catch (e) { const q = lireQui(L), t = q ? +q.split(' ')[1] : 0; if (t && Date.now() / 1000 - t > 900 && !vivant(+q.split(' ')[0])) { dire('  place abandonnée reprise : ' + q); fs.rmSync(L, { recursive: true, force: true }); } }
    }
    if (Date.now() - dit > 300000) { dit = Date.now(); dire('  en attente d\'une place du banc (priorité 3 : les tournages passent d\'abord)'); }
    await new Promise(r => setTimeout(r, 5000));
  }
}
function rafraichirPlace() { if (MA_PLACE && (lireQui(MA_PLACE) || '').startsWith(process.pid + ' ')) { const q = lireQui(MA_PLACE).split(' '); q[1] = String(Math.floor(Date.now() / 1000)); fs.writeFileSync(path.join(MA_PLACE, 'qui'), q.join(' ') + '\n'); } }

/* Chrome sur la page, prêt à dessiner : ouvert quand on a la place, fermé quand on la rend */
async function ouvrirPage(P, S, srv) {
  const nav = NV.trouver(null), profils = path.join(TRAVAIL, 'profils'); fs.mkdirSync(profils, { recursive: true });
  const profil = path.join(profils, 'profil-' + process.pid + '-' + Date.now()), dport = await NV.portLibre();
  const proc = spawn(nav, ['--headless=new', '--user-data-dir=' + profil, '--remote-debugging-port=' + dport, '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--mute-audio', '--window-size=1920,1080', '--hide-scrollbars', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1',
    'http://127.0.0.1:' + srv.address().port + S.url + (P.params || '')], { stdio: 'ignore', detached: true });
  proc.on('error', () => {});
  const N = { profil, port: dport, proc }; let C = null; NAVIGATEURS.add(N);
  try {
    C = await cdpOuvrir(dport);
    let pret = false; for (let i = 0; i < 240 && !pret; i++) { try { pret = await C.valeur('!!(' + P.pret + ')'); } catch (e) {} if (!pret) await new Promise(r => setTimeout(r, 250)); }
    if (!pret) throw new Error('la page n\'est pas prête après 60 s');
    await new Promise(r => setTimeout(r, 1500));
    return { C, fermer: () => { C.fermer(); NV.fermer(N); NAVIGATEURS.delete(N); } };
  } catch (e) { if (C) C.fermer(); NV.fermer(N); NAVIGATEURS.delete(N); throw e; }
}
async function rendrePage(cle, morceaux) {
  const P = M.pages[cle], S = sourcePage(P), srv = await serveur(S.racine), qui = 'film-travail-' + process.pid + ' charte-son ' + cle + ' prio 3';
  let page = null; const lacher = () => { if (page) { page.fermer(); page = null; } rendrePlace(); };
  try {
    for (const { m, k } of morceaux) {
      const base = nomMorceau(m, k), t0 = Date.now();
      const filtre = '[0:v]scale=1920:1080:in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=lanczos,setsar=0,format=yuv420p[o]';
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(IPS), '-c:v', 'mjpeg', '-i', '-', '-filter_complex', filtre, '-map', '[o]', '-frames:v', String(m.n), '-an', ...SORTIE_INTER, '-chroma_sample_location', 'unspecified', base + '-page.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
      const fini = new Promise((ok, non) => ff.on('close', c => c === 0 ? ok() : non(new Error('ffmpeg ' + c))));
      for (let f = m.de; f < m.a; f++) {
        if ((f - m.de) % 60 === 0 && page && tournageAttend()) { dire('    un tournage attend une place : Chrome fermé, place rendue (reprise à l\'image ' + f + ')'); lacher(); }
        if (!page) { await prendrePlace(qui); page = await ouvrirPage(P, S, srv); }
        const u = await page.C.valeur('(()=>{const F=' + f + ';return ' + P.image + '})()');
        if (typeof u !== 'string' || !u.startsWith('data:image/jpeg')) throw new Error(cle + ' image ' + f + ' : pas d\'image');
        const b = Buffer.from(u.slice(u.indexOf(',') + 1), 'base64');
        if (!ff.stdin.write(b)) await new Promise(r => ff.stdin.once('drain', r));
        if ((f - m.de) % 600 === 599) { dire('    ' + cle + ' image ' + f + ' (' + Math.round((f - m.de + 1) / ((Date.now() - t0) / 1000)) + ' i/s)'); rafraichirPlace(); }
      }
      ff.stdin.end(); await fini;
      fs.writeFileSync(base + '-page.cle', clePage(m));
      dire('  ' + path.basename(base) + '-page.mp4 : ' + m.n + ' images relues en ' + Math.round((Date.now() - t0) / 1000) + ' s');
    }
  } finally { lacher(); srv.close(); }
}

/* ---------- le son : une partition pour le film entier (son/mixer.cjs), puis le master (son/masteriser.cjs) ---------- */
function son() {
  const P = { images: TOTAL, graine: V, musique: [], pistes: [], silences: [] };
  for (const ch of M.chapitres) {
    const o = ch.debutFilm;
    for (const m of ch.musique || []) P.musique.push(Object.assign({}, m, { pose: o + m.pose, de: o + m.de, a: o + m.a }));
    for (const p of ch.pistes || []) P.pistes.push(Object.assign({}, p, { fichier: path.join(LABO, p.fichier), image: o + (p.image || 0) }));
    for (const p of ch.pistesVideo || []) {
      const f = path.join(TRAVAIL, ch.id + '-son-de-l-animatique.wav');
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(LABO, p.video), '-vn', '-ac', '2', '-ar', String(SR), '-c:a', 'pcm_f32le', f]);
      P.pistes.push({ fichier: f, image: o + (p.image || 0), a: ch.images - (p.image || 0) });
    }
    for (const i of ch.impacts || []) P.silences.push({ impact: o + i.image, quoi: ch.id + ' ' + i.quoi });
    for (const c of ch.creux || []) (P.creux = P.creux || []).push(Object.assign({}, c, { de: o + c.de, a: o + c.a }));
  }
  const fp = path.join(TRAVAIL, 'son-v' + V + '.json'); fs.writeFileSync(fp, JSON.stringify(P, null, 1));
  const mix = spawnSync(process.execPath, [path.join(VP, 'son', 'mixer.cjs'), fp, '--sortie', path.join(TRAVAIL, 'son-v' + V + '.wav')], { env: process.env, encoding: 'utf8', maxBuffer: 1 << 26 });
  if (mix.status) throw new Error('mixer : ' + mix.stderr);
  const mas = spawnSync(process.execPath, [path.join(VP, 'son', 'masteriser.cjs'), path.join(TRAVAIL, 'master-v' + V), path.join(TRAVAIL, 'son-v' + V + '.wav')], { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (mas.status) throw new Error('masteriser : ' + mas.stderr);
  dire(mix.stdout.split('\n').filter(l => /silence|écrit|⚠/.test(l)).join('\n')); dire(mas.stdout.trim());
  /* le mix et ses pistes ne servent plus une fois le master fait (6/12, disque) : seul le complet va à l'assembleur */
  if (!A.includes('--garder')) for (const f of ['son-v' + V + '.wav', 'son-v' + V + '-musique.wav', 'son-v' + V + '-sons.wav', 'master-v' + V + '-sans-musique.wav', 'master-v' + V + '-musique-seule.wav', ...M.chapitres.filter(c => c.pistesVideo).map(c => c.id + '-son-de-l-animatique.wav')]) fs.rmSync(path.join(TRAVAIL, f), { force: true });
  journal.son = { partition: P, mesures: JSON.parse(fs.readFileSync(path.join(TRAVAIL, 'master-v' + V + '-mesures.json'), 'utf8')) };
  return path.join(TRAVAIL, 'master-v' + V + '-complet.wav');
}

/* ---------- la planche (une image toutes les 5 s) et le tableau ---------- */
function planche(film, sortie) {
  const police = ['/System/Library/Fonts/Menlo.ttc', '/System/Library/Fonts/Monaco.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'].find(f => fs.existsSync(f));
  const etiquette = police ? ",drawtext=fontfile='" + police + "':text='%{eif\\:n*5\\:d} s':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.7:boxborderw=4" : '';
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', film, '-vf', "select='not(mod(n\\,300))',setpts=N/TB,scale=320:180" + etiquette + ',tile=6x10:padding=4:margin=4', '-frames:v', '1', '-q:v', '3', sortie]);
}
function tableau(f) {
  const nature = m => m.quoi === 'jeu' ? 'VRAI JEU' : m.quoi === 'jeu-non-accorde' ? 'JEU NON ACCORDÉ (bandeau)' : 'MAQUETTE', L = [];
  const jeu = MORCEAUX.filter(m => m.quoi === 'jeu').reduce((s, m) => s + m.n, 0);
  L.push('# Film de travail v' + V + ' — ce qui est du vrai jeu filmé, ce qui est encore de la maquette', '',
    'Fait le ' + new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' }) + ' par charte-son (`film-de-travail/film-de-travail.cjs`, table `montage.json`). Film : `film-de-travail-v' + V + '.mp4` (' + tc(TOTAL) + ', ' + TOTAL + ' images), planche : `film-de-travail-v' + V + '-planche.jpg` (une image toutes les 5 s).',
    '', '**Vrai jeu filmé : ' + (jeu / IPS).toFixed(1).replace('.', ',') + ' s sur ' + (TOTAL / IPS) + ' s (' + (100 * jeu / TOTAL).toFixed(1).replace('.', ',') + ' %).** Tout le reste porte le bandeau MAQUETTE (coin bas-droit).', '',
    '## Les morceaux', '', '| film | chapitre (images) | nature | source |', '|---|---|---|---|');
  for (const m of MORCEAUX) L.push('| ' + tc(m.debutFilm) + ' → ' + tc(m.debutFilm + m.n) + ' | ' + m.ch + ' (' + m.de + '–' + (m.a - 1) + ') | ' + nature(m) + ' | ' + (m.note || '') + ' (`' + (m.video || M.pages[m.html].labo || M.pages[m.html].chemin.split('/').slice(-3).join('/')) + '`) |');
  L.push('', '## Le son', '', '- Musique : les boucles du jeu sur leur grille (carte des temps), posées comme les chapitres l\'ont demandé ; ch6 : le son de son animatique.',
    '- Silences avant impact (0,5 s, ≤ −35 LUFS) : ' + (journal.son ? journal.son.mesures.silences.map(s => tc(s.image) + ' ' + s.quoi + ' ' + s.lufs + ' LUFS').join(' ; ') : '—') + '.',
    '- Master : ' + (journal.son ? journal.son.mesures.versions.complet.apres.integre + ' LUFS intégrés, crête vraie ' + journal.son.mesures.versions.complet.apres.creteVraie + ' dBTP' : '—') + '.', '',
    '## Seconde par seconde', '', '| seconde | chapitre | nature | ce qu\'on voit |', '|---|---|---|---|');
  for (let s = 0; s < TOTAL / IPS; s++) {
    const f0 = s * IPS, dans = MORCEAUX.filter(m => m.debutFilm < f0 + IPS && m.debutFilm + m.n > f0);
    const nat = [...new Set(dans.map(nature))].join(' + '), m = dans[dans.length - 1];
    L.push('| ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ' | ' + [...new Set(dans.map(x => x.ch))].join(', ') + ' | ' + nat + ' | ' + (m.note || '').split(' (')[0] + ' |');
  }
  fs.writeFileSync(f, L.join('\n') + '\n');
}

/* ---------- tout ---------- */
(async function () {
  const t0 = Date.now(), parPage = {};
  /* le son d'abord (6/12, disque : rien ne monte à plus de ~1 Go dans le dossier de travail) : ses gros WAV sont jetés avant que les
     morceaux de vidéo s'accumulent ; il ne reste que le master complet */
  const master = ESSAI ? null : son();
  MORCEAUX.forEach((m, k) => {
    if (fait(m, k)) { dire('  gardé : ' + path.basename(nomMorceau(m, k))); return; }
    if (m.video) finir(m, k);
    else if (pageFaite(m, k)) finir(m, k, nomMorceau(m, k) + '-page.mp4');
    else (parPage[m.html] = parPage[m.html] || []).push({ m, k });
  });
  /* entre deux pages : la place est rendue, puis 30 s sans la reprendre (consigne de la chef, 6/12 : « si quelqu'un attend une place,
     laisse-la-lui » ; verrou-banc.sh réessaie toutes les 15 s, les autres bancs toutes les secondes) */
  let premiere = true;
  for (const cle of Object.keys(parPage)) { if (!premiere) { dire('  pause de 30 s : la place reste aux autres'); await new Promise(r => setTimeout(r, 30000)); } premiere = false; await rendrePage(cle, parPage[cle]); for (const { m, k } of parPage[cle]) finir(m, k, nomMorceau(m, k) + '-page.mp4'); }
  if (ESSAI) { const { verifier } = require(path.join(VP, 'reglages', 'verifier.cjs'));
    MORCEAUX.forEach((m, k) => { const b = verifier(nomMorceau(m, k) + '.mp4'); dire((b.ok ? 'conforme ' : 'REFUSÉ   ') + path.basename(nomMorceau(m, k)) + ' ' + b.images + ' images ' + b.erreurs.join(' ; '));
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-sseof', '-0.05', '-i', nomMorceau(m, k) + '.mp4', '-frames:v', '1', nomMorceau(m, k) + '.png']); });
    return; }
  /* le film s'écrit tout droit dans le labo (plus de copie de 645 Mo dans le dossier de travail) */
  const film = path.join(SORTIES, 'film-de-travail-v' + V + '.mp4'), films = MORCEAUX.map((m, k) => nomMorceau(m, k) + '.mp4'), sortieT = film;
  const as = spawnSync(process.execPath, [path.join(VP, 'reglages', 'assembler.cjs'), sortieT, ...films, '--son', master], { encoding: 'utf8', maxBuffer: 1 << 26 });
  dire(as.stdout.trim().split('\n').slice(-4).join('\n')); if (as.status) throw new Error('assembler : ' + as.stdout + as.stderr);
  planche(film, path.join(SORTIES, 'film-de-travail-v' + V + '-planche.jpg'));
  const s = sonde(film); journal.images = s.images; journal.octets = fs.statSync(film).size; journal.secondes = Math.round((Date.now() - t0) / 1000);
  journal.morceaux = MORCEAUX.map(m => ({ ch: m.ch, de: m.de, a: m.a, quoi: m.quoi, source: m.video || m.html, debutFilm: m.debutFilm }));
  tableau(path.join(SORTIES, '00-TABLEAU-v' + V + '.md'));
  fs.writeFileSync(path.join(SORTIES, 'film-de-travail-v' + V + '.json'), JSON.stringify(journal, null, 1));
  /* LE MÉNAGE (6/12, consigne de la chef : le disque) : une fois le film copié dans le labo et comparé octet par octet, tout ce qui se refait
     est jeté : morceaux, WAV, son, film du dossier de travail, et les intermédiaires des pages (consigne de la chef : « vide les intermédiaires
     après chaque assemblage »). --garder-pages garde les intermédiaires des pages ; --garder : rien n'est jeté. */
  if (!A.includes('--garder')) {
    let octets = 0;
    for (const f of fs.readdirSync(TRAVAIL)) {
      if (!/\.(mp4|wav|cle)$/.test(f) || (/-page\.(mp4|cle)$/.test(f) && A.includes('--garder-pages'))) continue;
      octets += fs.statSync(path.join(TRAVAIL, f)).size; fs.rmSync(path.join(TRAVAIL, f), { force: true });
    }
    fs.rmSync(path.join(TRAVAIL, 'profils'), { recursive: true, force: true });
    dire('ménage : ' + (octets / 1e9).toFixed(2) + ' Go jetés du dossier de travail');
  }
  dire('FINI : ' + film + ' (' + s.images + ' images, ' + (journal.octets / 1e6).toFixed(0) + ' Mo, ' + journal.secondes + ' s)');
})().catch(e => { console.error('ECHEC : ' + (e.stack || e)); process.exit(1); });
