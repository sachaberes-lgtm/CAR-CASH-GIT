/* ===== VIDÉO PORTFOLIO : LE NAVIGATEUR SANS FENÊTRE DU MAC (6/12/2026, charte-son : « un chemin d'encodage qui marche ici ») =====
   Repris de ml/ecurie/portfolio/outils/video-mosaique/navigateur.js (lu, pas modifié), pour Chrome sur le Mac :
   · toujours MUET (--mute-audio) : Sacha regarde des vidéos pendant que les sessions travaillent ;
   · un profil NEUF par lancement (dossier unique) et un port de mise au point demandé au système (deux bancs ne se marchent pas dessus) ;
   · fermé PAR LE DOSSIER DU PROFIL (tous les processus qui le nomment), jamais par un numéro de processus ;
   · le verrou commun (verrou-banc.sh) est pris et rendu par l'appelant : voir lancerSousVerrou().
   Utilisé par encoder.cjs, assembler.cjs (vérification par décodage) et la charte. */
'use strict';
const fs = require('fs'), path = require('path'), net = require('net'), http = require('http'), { spawn, execFileSync } = require('child_process');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
exports.trouver = function (choix) {
  return [choix, process.env.VIDEO_NAVIGATEUR, CHROME, '/usr/bin/chromium', '/usr/bin/google-chrome']
    .find(f => { try { return f && fs.statSync(f).isFile(); } catch (e) { return false; } }) || null;
};
exports.portLibre = () => new Promise((ok, non) => { const s = net.createServer(); s.on('error', non); s.listen(0, '127.0.0.1', () => { const p = s.address().port; s.close(() => ok(p)); }); });

/* lance le navigateur sans fenêtre sur une adresse, avec un profil neuf ; rend {profil, port, proc} */
exports.lancer = async function (nav, dossierProfils, url, taille) {
  const profil = path.join(dossierProfils, 'profil-' + process.pid + '-' + Date.now());
  const port = await exports.portLibre();
  const proc = spawn(nav, ['--headless=new', '--user-data-dir=' + profil, '--remote-debugging-port=' + port, '--no-first-run', '--no-default-browser-check',
    '--disable-extensions', '--mute-audio', '--window-size=' + (taille || '1920,1080'), '--hide-scrollbars', '--ignore-gpu-blocklist',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    '--autoplay-policy=no-user-gesture-required', url], { stdio: 'ignore', detached: true });
  proc.on('error', () => {});
  return { profil, port, proc };
};

/* ferme TOUS les processus de ce profil, puis jette le dossier du profil */
exports.fermer = function (N) {
  if (!N) return;
  const nom = path.basename(N.profil);
  if (!/^profil-\d+-\d+$/.test(nom)) return;
  try { execFileSync('pkill', ['-9', '-f', nom], { stdio: 'ignore' }); } catch (e) {}
  try { process.kill(-N.proc.pid, 'SIGKILL'); } catch (e) {}
  for (let i = 0; i < 5; i++) { try { fs.rmSync(N.profil, { recursive: true, force: true }); break; } catch (e) { execFileSync('sleep', ['0.5']); } }
};

const get = u => new Promise((ok, non) => { http.get(u, r => { let s = ''; r.on('data', d => s += d); r.on('end', () => ok(s)); }).on('error', non); });

/* une question au port de mise au point, une réponse (null si rien en `attente` ms) */
exports.cdp = async function (N, methode, params, attente) {
  let p = null;
  try { p = JSON.parse(await get('http://127.0.0.1:' + N.port + '/json')).find(x => x.type === 'page'); } catch (e) { return null; }
  if (!p) return null;
  return await new Promise(ok => {
    const w = new WebSocket(p.webSocketDebuggerUrl);
    const t = setTimeout(() => { try { w.close(); } catch (e) {} ok(null); }, attente || 15000);
    w.onopen = () => w.send(JSON.stringify({ id: 1, method: methode, params: params || {} }));
    w.onmessage = m => { clearTimeout(t); let v = null; try { v = JSON.parse(m.data).result; } catch (e) {} try { w.close(); } catch (e) {} ok(v); };
    w.onerror = () => { clearTimeout(t); ok(null); };
  });
};
exports.valeur = async function (N, expression, attente) {
  const r = await exports.cdp(N, 'Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, attente);
  return r && r.result && r.result.value !== undefined ? r.result.value : null;
};

/* le verrou commun des bancs du Mac (deux navigateurs à la fois au plus) ; VIDEO_VERROU=0 pour s'en passer (déjà pris par l'appelant) */
const VERROU = process.env.VIDEO_VERROU_BANC || path.join(process.env.HOME || '', 'cash-car', 'verrou-banc.sh');
exports.prendreVerrou = function (qui) {
  if (process.env.VIDEO_VERROU === '0' || !fs.existsSync(VERROU)) return false;
  qui = qui + ' #' + process.pid;
  /* (6/12, 4 h 30) le même verrou que verrou-banc.sh (mêmes dossiers, même fichier « qui », même reprise d'une place abandonnée depuis 15 min),
     mais essayé chaque seconde au lieu de 15 : un tournage qui rend sa place et la reprend aussitôt ne la garde plus pour toujours */
  const places = ['/private/tmp/cashcar-banc.lock', '/private/tmp/cashcar-banc.lock.2'], t0 = Date.now();
  for (;;) {
    for (const L of places) {
      try { fs.mkdirSync(L); fs.writeFileSync(path.join(L, 'qui'), process.pid + ' ' + Math.floor(Date.now() / 1000) + ' ' + qui + '\n'); console.log('verrou pris par ' + qui + ' (' + path.basename(L) + ', après ' + Math.round((Date.now() - t0) / 1000) + ' s)'); return qui; }
      catch (e) { try { const t = +fs.readFileSync(path.join(L, 'qui'), 'utf8').split(' ')[1]; if (t && Date.now() / 1000 - t > 900) { console.log('place abandonnée reprise : ' + fs.readFileSync(path.join(L, 'qui'), 'utf8').trim()); fs.rmSync(L, { recursive: true, force: true }); } } catch (e2) {} }
    }
    execFileSync('sleep', ['1']);
  }
};
/* (6/12, ~7 h 30) rend SA place : « rendre-qui » avec le texte donné à prendre (unique : il porte le pid) ; l'ancien « rendre » libérait la
   place la plus ANCIENNE, parfois celle d'un autre (une place morte était restée au nom de charte-son). Filet : le dossier, s'il est encore à nous. */
exports.rendreVerrou = function (pris) {
  if (!pris) return;
  try { execFileSync('bash', [VERROU, 'rendre-qui', pris], { stdio: 'inherit' }); } catch (e) {}
  for (const L of ['/private/tmp/cashcar-banc.lock', '/private/tmp/cashcar-banc.lock.2']) {
    try { const q = fs.readFileSync(path.join(L, 'qui'), 'utf8'); if (q.startsWith(process.pid + ' ') && q.includes(pris)) fs.rmSync(L, { recursive: true, force: true }); } catch (e) {}
  }
};
/* rafraîchit l'heure de SA place (un rendu long, toutes les 10 min : SUIVI § 4) ; `pris` = ce que prendreVerrou a rendu */
exports.rafraichirVerrou = function (pris) {
  if (!pris) return;
  for (const L of ['/private/tmp/cashcar-banc.lock', '/private/tmp/cashcar-banc.lock.2']) {
    try { const q = path.join(L, 'qui'), t = fs.readFileSync(q, 'utf8').trim().split(' '); if (t.slice(2).join(' ') === pris) { t[1] = String(Math.floor(Date.now() / 1000)); fs.writeFileSync(q, t.join(' ') + '\n'); } } catch (e) {}
  }
};
