// LE BANC DE L'AIDE DISCRÈTE (2026-12-12, session GAMEPLAY ENFANTS) — code/gameplay/aide-discrete.js. Les mêmes aides pour tous : on compare le jeu
// tel qu'il est (« avec ») au même jeu, aides mises à zéro par dbgAide (« sans »).
// Chrome sans fenêtre et MUET (outils/banc-caisses/cdp.mjs), 844×390, ?colonne=0 (sans cadre). Servir d'abord le jeu sur un port à soi :
//   cd "VERSION PRINCIPALE" && python3 -m http.server 9391 --bind 127.0.0.1
//   node outils/banc-aide/aide.mjs [mains|colle|arret|tout] [--port 9391] [--s 40]
// mains : 40 s SANS toucher à rien, sans puis avec les aides : le temps tenu avant de sortir et d'exploser.
// colle : la flèche GAUCHE tenue (le pouce collé d'un côté) : PAS de rail, la caisse doit sortir dans les deux cas.
// arret : le frein tenu 10 s : plus de ROULE OU CRÈVE, la caisse ne doit pas exploser.
// Une ligne JSON par mesure. Un banc à la fois, court : la machine est aussi celle de Sacha.
import { lance, prepare, charge, passeSplash, sleep } from '../banc-caisses/cdp.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ICI = path.dirname(fileURLToPath(import.meta.url));
const arg = process.argv.slice(2), quoi = arg.find(a => !a.startsWith('--') && isNaN(+a)) || 'tout';
const opt = k => { const i = arg.indexOf('--' + k); return i >= 0 ? arg[i + 1] : null; };
const PORT = +(opt('port') || 9391), SEC = +(opt('s') || 40), URL = `http://127.0.0.1:${PORT}/index.html?colonne=0&carte=nuages&meteo=midi`;
const dit = o => console.log(JSON.stringify(o));

async function ouvre(save) {
  const c = await lance({ port: 9480 + Math.floor(Math.random() * 400) });
  await prepare(c, save);
  await charge(c, URL, { attente: 120000 });
  await passeSplash(c);
  return c;
}
async function depart(c) { // JOUER, puis attendre que la caisse roule (le largage fini)
  const j = await c.ev('JSON.stringify(dbgJouer())');
  for (let i = 0; i < 120; i++) {
    await sleep(500);
    const e = JSON.parse(await c.ev('JSON.stringify((function(){var s=dbgState();return {st:s.started,go:s.gameOver,m:s.mode,g:s.graceT};})())'));
    if (e.st && !e.go && e.m === 'drive' && e.g <= 0) return true;
  }
  throw new Error('la course ne part pas : ' + j);
}
// n secondes de jeu en TEMPS RÉEL (⚠ pas dbgStep : la cadence du jeu saute les pas rapprochés, le temps de la partie se figeait) ; rend le relevé final + le nombre de sorties de route vues
async function roule(c, sec) {
  let vols = 0, enVol = false, mort = null;
  for (let t = 0; t < sec; t += .5) {
    await sleep(500); const e = JSON.parse(await c.ev('JSON.stringify(dbgAide())'));
    if (e.etat === 'fall' && !enVol) vols++;
    enVol = e.etat === 'fall';
    if (e.gameOver || e.etat === 'boom') { mort = +(t + .5).toFixed(1); break; }
  }
  const a = JSON.parse(await c.ev('JSON.stringify(dbgAide())'));
  return { mortA: mort, vols, VIR: a.VIR, airMax: a.airMax, lat: a.lat, demiRoute: a.demiRoute, etat: a.etat };
}
async function finAttendue(c) { for (let i = 0; i < 40; i++) { if (await c.ev('dbgState().gameOver')) return true; await sleep(300); } return false; }
const BASE = { ex: { runs: 5 }, best: 1000 }; // une sauvegarde qui a déjà roulé

const ZERO = "dbgAide({VIR:0,CAP:0,LACET:0,VOL:0,BORD:0,POSE:0}),1";
async function mains() {
  for (const m of ['sans', 'avec']) {
    const c = await ouvre(BASE);
    try { if (m === 'sans') await c.ev(ZERO); await depart(c); dit(Object.assign({ essai: 'mains libres', aides: m }, await roule(c, SEC), { erreurs: c.erreurs.slice(0, 3) })); } finally { await c.fin(); }
  }
}
async function colle() {
  for (const m of ['sans', 'avec']) {
    const c = await ouvre(BASE);
    try {
      if (m === 'sans') await c.ev(ZERO); await depart(c);
      await c.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 });
      dit(Object.assign({ essai: 'flèche gauche tenue', aides: m }, await roule(c, Math.min(SEC, 25)), { erreurs: c.erreurs.slice(0, 3) }));
    } finally { await c.fin(); }
  }
}
async function arret() {
  const c = await ouvre(BASE);
  try {
    await depart(c);
    await c.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowDown', code: 'ArrowDown', windowsVirtualKeyCode: 40 });
    let lent = 0, mort = null;
    for (let t = 0; t < 14; t += .5) { await sleep(500); const e = JSON.parse(await c.ev('JSON.stringify((function(){var s=dbgAide();return {m:s.etat,go:s.gameOver,v:s.kmh};})())'));
      if (e.v != null && Math.abs(e.v) < 22) lent += .5; if (e.go || e.m === 'boom') { mort = t + .5; break; } }
    dit({ essai: 'frein tenu 14 s', mortA: mort, secondesLentes: lent, etat: JSON.parse(await c.ev('JSON.stringify(dbgAide())')).etat, erreurs: c.erreurs.slice(0, 3) });
  } finally { await c.fin(); }
}
const T = { mains, colle, arret };
for (const k of quoi === 'tout' ? Object.keys(T) : [quoi]) { try { await T[k](); } catch (e) { dit({ essai: k, echec: String(e && e.message || e).slice(0, 300) }); } }
process.exit(0);
