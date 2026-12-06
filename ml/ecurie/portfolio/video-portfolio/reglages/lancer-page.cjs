/* ===== VIDÉO PORTFOLIO : FAIRE TOURNER UNE PAGE DE FABRICATION SANS FENÊTRE (6/12/2026, charte-son) =====
   Le chemin commun pour tout ce qui se fabrique dans le navigateur (encodage WebCodecs, charte, son) :
   prend le verrou du banc, lance le serveur local (serveur.cjs) et Chrome sans fenêtre et muet sur la page, suit `window.__etat`
   jusqu'à ce qu'il commence par FINI ou ECHEC, écrit `window.__resultat` (JSON) dans <sortie>/<nom>.resultat.json, ferme TOUT, rend le verrou.
   Rafraîchit l'heure de sa place toutes les 5 minutes (un rendu long n'est pas repris par une autre session).
   usage : node lancer-page.cjs <dossier-de-la-page> <page.html?params> <dossier-de-sortie> [--qui nom] [--max-minutes 120]
   La sortie doit être dans $VIDEO_LABO (jamais dans le dépôt). */
'use strict';
const fs = require('fs'), path = require('path'), { spawn } = require('child_process'), NV = require('./navigateur.cjs');
const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i >= 0 ? A[i + 1] : d; };
if (A.length < 3) { console.error('usage : lancer-page.cjs <dossier-de-la-page> <page.html?params> <dossier-de-sortie> [--qui nom]'); process.exit(1); }
const PAGE = path.resolve(A[0]), URLP = A[1], SORTIE = path.resolve(A[2]);
const MAX = +opt('max-minutes', 120), QUI = opt('qui', 'video-' + path.basename(PAGE));
const dors = ms => new Promise(r => setTimeout(r, ms));
fs.mkdirSync(SORTIE, { recursive: true });

(async function () {
  const nav = NV.trouver(opt('navigateur', null));
  if (!nav) throw new Error('aucun navigateur');
  const pris = NV.prendreVerrou(QUI);
  let serveur = null, N = null, fin = null, res = null;
  const t0 = Date.now();
  try {
    const port = await NV.portLibre();
    serveur = spawn(process.execPath, [path.join(__dirname, 'serveur.cjs'), PAGE, SORTIE, '--port', String(port)], { stdio: ['ignore', 'pipe', 'inherit'], detached: true });
    await new Promise((ok, non) => { serveur.stdout.on('data', d => { if (/pret/.test(d)) ok(); }); setTimeout(() => non(new Error('serveur muet')), 8000); });
    const profils = path.join(process.env.VIDEO_LABO || SORTIE, 'charte-son', 'profils');
    fs.mkdirSync(profils, { recursive: true });
    N = await NV.lancer(nav, profils, 'http://127.0.0.1:' + port + '/' + URLP.replace(/^\//, ''));
    let dernier = '', n = 0, tr = Date.now();
    for (;;) {
      await dors(1000);
      let t = null; try { t = await NV.valeur(N, 'String(window.__etat||"")', 20000); } catch (e) {}
      if (t && t !== dernier) { console.log('[' + Math.round((Date.now() - t0) / 1000) + ' s] ' + t.slice(0, 200)); dernier = t; }
      if (t && /^(FINI|ECHEC)/.test(t)) { fin = t; break; }
      if (Date.now() - t0 > MAX * 60000) { fin = 'ECHEC : plus de ' + MAX + ' min'; break; }
      if (Date.now() - tr > 300000) { NV.rafraichirVerrou(pris); tr = Date.now(); }
      n++;
    }
    try { res = await NV.valeur(N, 'JSON.stringify(window.__resultat||null)', 60000); } catch (e) {}
  } finally {
    NV.fermer(N);
    if (serveur) { try { process.kill(-serveur.pid, 'SIGKILL'); } catch (e) {} }
    NV.rendreVerrou(pris);
  }
  const nomRes = path.join(SORTIE, path.basename(URLP.split('?')[0], '.html') + '.resultat.json');
  if (res && res !== 'null') fs.writeFileSync(nomRes, res);
  console.log(fin + ' ; ' + Math.round((Date.now() - t0) / 1000) + ' s' + (res && res !== 'null' ? ' ; résultat : ' + nomRes : ''));
  process.exit(/^FINI/.test(fin) ? 0 : 1);
})().catch(e => { console.error('ECHEC : ' + (e && e.stack || e)); process.exit(1); });
