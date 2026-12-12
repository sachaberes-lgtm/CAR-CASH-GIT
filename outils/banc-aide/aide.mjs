// LE BANC DE L'AIDE DISCRÈTE (2026-12-12, session GAMEPLAY ENFANTS) — code/gameplay/aide-adaptee.js.
// Chrome sans fenêtre et MUET (outils/banc-caisses/cdp.mjs), 844×390, ?colonne=0 (sans cadre). Servir d'abord le jeu sur un port à soi :
//   cd "VERSION PRINCIPALE" && python3 -m http.server 9391 --bind 127.0.0.1
//   node outils/banc-aide/aide.mjs [mains|colle|regle|tout] [--port 9391] [--s 40]
// mains    : 40 s SANS toucher à rien, à k = 0 (le jeu d'avant : la caisse sort et explose) puis à k = 1 (elle doit tenir la route bien plus longtemps).
// colle    : k = 0 puis k = 1, la flèche GAUCHE tenue (le pouce collé d'un côté) : PAS de rail, la caisse sort dans les deux cas — on lit seulement le temps tenu.
// regle    : sauvegarde qui a déjà roulé (k = 0) : deux morts rapides → le niveau monte ; puis une longue partie (150 s) → il redescend.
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
  return { mortA: mort, vols, k: a.kJeu, airMax: a.airMax, lat: a.lat, demiRoute: a.demiRoute, etat: a.etat };
}
async function finAttendue(c) { for (let i = 0; i < 40; i++) { if (await c.ev('dbgState().gameOver')) return true; await sleep(300); } return false; }
const BASE = { ex: { runs: 5 }, best: 1000 }; // une sauvegarde qui a déjà roulé

async function mains() {
  for (const k of [0, 1]) {
    const c = await ouvre(Object.assign({}, BASE, { aide: k }));
    try { await depart(c); dit(Object.assign({ essai: 'mains libres', kPose: k }, await roule(c, SEC), { erreurs: c.erreurs.slice(0, 3) })); } finally { await c.fin(); }
  }
}
async function colle() {
  for (const k of [0, 1]) {
    const c = await ouvre(Object.assign({}, BASE, { aide: k }));
    try {
      await depart(c);
      await c.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowLeft', code: 'ArrowLeft', windowsVirtualKeyCode: 37 });
      dit(Object.assign({ essai: 'flèche gauche tenue', kPose: k }, await roule(c, Math.min(SEC, 25)), { erreurs: c.erreurs.slice(0, 3) }));
    } finally { await c.fin(); }
  }
}
async function regle() {
  const c = await ouvre(Object.assign({}, BASE, { aide: 0 }));
  try {
    for (let i = 1; i <= 2; i++) { // deux morts rapides
      await depart(c); await roule(c, 4);
      let n = 0; while (!(await c.ev('dbgState().gameOver')) && n++ < 6) { await c.ev("dbgAide('mort'),1"); await finAttendue(c); }
      const a = JSON.parse(await c.ev('JSON.stringify(dbgAide())'));
      dit({ essai: 'mort rapide ' + i, sauve: a.sauve, serie: a.serie, t: a.t });
      await sleep(1500);
    }
    // une longue partie propre : le chrono de la partie est posé à 150 s (dbgChance), puis la mort
    await depart(c); await roule(c, 3);
    const avant = JSON.parse(await c.ev('JSON.stringify(dbgAide())'));
    await c.ev("dbgChance('t',150),1");
    await c.ev("dbgAide('mort'),1"); await finAttendue(c);
    const a = JSON.parse(await c.ev('JSON.stringify(dbgAide())'));
    dit({ essai: 'longue partie', kAvant: avant.kJeu, sauve: a.sauve, t: a.t, erreurs: c.erreurs.slice(0, 3) });
  } finally { await c.fin(); }
}
const T = { mains, colle, regle };
for (const k of quoi === 'tout' ? Object.keys(T) : [quoi]) { try { await T[k](); } catch (e) { dit({ essai: k, echec: String(e && e.message || e).slice(0, 300) }); } }
process.exit(0);
