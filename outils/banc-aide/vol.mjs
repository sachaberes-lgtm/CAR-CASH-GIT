// LA DOUCEUR DE L'AIDE EN VOL ET SUR LA ROUTE (2026-12-12, GAMEPLAY ENFANTS — Sacha : « faut que tu testes mieux pour que ça soit moins brutal »).
// Même route à chaque essai (pistegraine), un vol lancé par dbgDauphin, relevé DANS la page toutes les 40 ms (dbgAide), lu à la fin.
//   node outils/banc-aide/vol.mjs [dessus|cote|veut|route|tout]     (le jeu servi sur 9391, voir aide.mjs)
// dessus : un saut droit au-dessus de la route, pouce lâché — l'aide doit rester à 0.
// cote   : un saut qui part de côté (12 m/s), pouce lâché, sans puis avec l'aide — où finit la caisse, la force et la vitesse d'arrivée de l'aide,
//          et ce que l'ANCIENNE formule (v1669) aurait demandé au même instant.
// veut   : le même saut, le pouce tenu vers le dehors 1,5 s puis lâché — l'aide doit rester à 0 tant que le pouce tient, puis venir en douceur.
// route  : au sol, mains libres puis pouce vers le bord, sans et avec l'aide de la route — le temps avant de quitter la route.
import { lance, prepare, charge, passeSplash, sleep } from '../banc-caisses/cdp.mjs';
const URL = `http://127.0.0.1:9391/index.html?colonne=0&carte=nuages&meteo=midi&pistegraine=12345`;
const quoi = process.argv[2] || 'tout', dit = o => console.log(JSON.stringify(o));
const LOG = `window.__log=[];clearInterval(window.__iv);window.__iv=setInterval(function(){var a=dbgAide();__log.push([a.tVol,a.etat,a.latVol,a.hVol,a.volAide,a.volPouce,a.vCote,a.vVol,a.lat,a.routeAide,a.psi,a.gameOver?1:0]);},40);1`;
async function ouvre() {
  const c = await lance({ port: 9480 + Math.floor(Math.random() * 400) });
  await prepare(c, { ex: { runs: 5 }, best: 1000 }); await charge(c, URL, { attente: 120000 }); await passeSplash(c);
  await c.ev('JSON.stringify(dbgJouer())');
  for (let i = 0; i < 120; i++) { await sleep(500); const e = JSON.parse(await c.ev('JSON.stringify((function(){var s=dbgState();return {st:s.started,go:s.gameOver,m:s.mode,g:s.graceT};})())')); if (e.st && !e.go && e.m === 'drive' && e.g <= 0) return c; }
  throw new Error('la course ne part pas');
}
const touche = (c, type, k) => c.send('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: k === 'ArrowLeft' ? 37 : 39 });
async function vol(nom, regl, vL, lat, tenir) {
  const c = await ouvre();
  try {
    if (regl) await c.ev(`dbgAide(${JSON.stringify(regl)}),1`);
    await c.ev(LOG); await c.ev(`dbgDauphin(${process.env.IMP || 60},60,${vL},${lat}),1`);
    if (tenir) { await touche(c, 'keyDown', tenir); await sleep(1500); await touche(c, 'keyUp', tenir); }
    for (let i = 0; i < 40; i++) { await sleep(250); if (await c.ev("dbgAide().etat!=='fall'")) break; }
    await sleep(300);
    const L = JSON.parse(await c.ev('clearInterval(window.__iv),JSON.stringify(__log)')).filter(r => r[1] === 'fall');
    if (!L.length) return dit({ essai: nom, echec: 'pas de vol relevé' });
    let aMax = 0, pente = 0, tA = null, ancMax = 0, latMax = 0;
    for (let i = 0; i < L.length; i++) { const r = L[i]; aMax = Math.max(aMax, Math.abs(r[4])); latMax = Math.max(latMax, Math.abs(r[2]));
      if (tA == null && Math.abs(r[4]) > .01) tA = r[0];
      if (i) { const d = r[0] - L[i - 1][0]; if (d > .01) pente = Math.max(pente, Math.abs(r[4] - L[i - 1][4]) / d); }
      ancMax = Math.max(ancMax, Math.abs(Math.max(-1, Math.min(1, (-r[2] * 1.2 - r[6]) / Math.max(20, r[7]) * 4)) * .4)); } // ce que la v1669 demandait au même instant (son seuil du milieu mis à part)
    const f = L[L.length - 1], fin = JSON.parse(await c.ev('JSON.stringify(dbgAide())'));
    dit({ essai: nom, dureeVol: f[0], aideMaxPartDuVolant: +aMax.toFixed(3), ancienneFormuleMax: +ancMax.toFixed(3), aideArriveA: tA, penteMaxParSeconde: +pente.toFixed(2),
      ecartMax: +latMax.toFixed(1), ecartFin: f[2], hauteurFin: f[3], demiRoute: fin.demiRoute, apres: fin.etat, mort: fin.gameOver,
      trace: L.filter((r, i) => i % 12 === 0).map(r => [r[0], r[2], r[4]]).slice(0, 14), erreurs: c.erreurs.slice(0, 2) });
  } finally { await c.fin(); }
}
async function route(nom, regl, tenir) {
  const c = await ouvre();
  try {
    if (regl) await c.ev(`dbgAide(${JSON.stringify(regl)}),1`);
    await c.ev(LOG); if (tenir) await touche(c, 'keyDown', tenir);
    let t = 0; for (; t < 40; t += .25) { await sleep(250); if (await c.ev("dbgAide().etat!=='drive'")) break; }
    const L = JSON.parse(await c.ev('clearInterval(window.__iv),JSON.stringify(__log)')).filter(r => r[1] === 'drive');
    let rMax = 0; for (const r of L) rMax = Math.max(rMax, r[9]);
    dit({ essai: nom, quitteLaRouteA: t >= 40 ? null : t, aideRouteMaxRadS: +rMax.toFixed(3), imagesAidees: L.filter(r => r[9] > 0).length + '/' + L.length, erreurs: c.erreurs.slice(0, 2) });
  } finally { await c.fin(); }
}
// bord : mains libres au sol (aides du sol coupées : même sortie de route aux deux essais), la caisse tombe du bord — le cas de l'enfant. Se repose-t-elle ?
async function bord(nom, regl) {
  const c = await ouvre();
  try {
    await c.ev(`dbgAide(${JSON.stringify(Object.assign({ RTE: 0, VIR: 0, CAP: 0 }, regl || {}))}),1`); await c.ev(LOG);
    let vu = false; for (let i = 0; i < 160; i++) { await sleep(250); const e = await c.ev('dbgAide().etat'); if (e === 'fall') vu = true; else if (vu) break; }
    await sleep(300);
    const A = JSON.parse(await c.ev('clearInterval(window.__iv),JSON.stringify(__log)')), i0 = A.findIndex(r => r[1] === 'fall'), L = [];
    for (let i = i0; i >= 0 && i < A.length && A[i][1] === 'fall'; i++) L.push(A[i]);
    let aMax = 0, latMax = 0, pente = 0; for (let i = 0; i < L.length; i++) { aMax = Math.max(aMax, Math.abs(L[i][4])); latMax = Math.max(latMax, Math.abs(L[i][2]));
      if (i) { const d = L[i][0] - L[i - 1][0]; if (d > .01) pente = Math.max(pente, Math.abs(L[i][4] - L[i - 1][4]) / d); } }
    const fin = JSON.parse(await c.ev('JSON.stringify(dbgAide())'));
    dit({ essai: nom, dureeVol: L.length ? L[L.length - 1][0] : null, reposee: fin.etat === 'drive', apres: fin.etat, aideMaxPartDuVolant: +aMax.toFixed(3), penteMaxParSeconde: +pente.toFixed(2), ecartMax: +latMax.toFixed(1),
      trace: L.filter((r, i) => i % 10 === 0).map(r => [r[0], r[2], r[3], r[4]]).slice(0, 16), erreurs: c.erreurs.slice(0, 2) });
  } finally { await c.fin(); }
}
const SANS = { VOL: 0 }, T = {
  doses: async () => { for (const r of (process.env.RTE || '0.1,0.18').split(',')) await route('route, mains libres, RTE ' + r, { RTE: +r }); },
  bord: async () => { await bord('tombe du bord, SANS aide en vol', SANS); await bord('tombe du bord, AVEC', null); },
  dessus: async () => { await vol('au-dessus de la route, pouce lâché', null, 0, 0); },
  cote: async () => { await vol('part de côté, SANS aide', SANS, 15, 20); await vol('part de côté, AVEC aide', null, 15, 20); },
  veut: async () => { await vol('pouce tenu ← 1,5 s puis lâché', null, 15, 20, 'ArrowLeft'); await vol('pouce tenu → 1,5 s puis lâché', null, 15, 20, 'ArrowRight'); },
  route: async () => { await route('route, mains libres, SANS aide de bord', { RTE: 0 }); await route('route, mains libres, AVEC', null);
    await route('route, pouce ← tenu, SANS', { RTE: 0 }, 'ArrowLeft'); await route('route, pouce ← tenu, AVEC', null, 'ArrowLeft'); },
};
for (const k of quoi === 'tout' ? Object.keys(T) : [quoi]) { try { await T[k](); } catch (e) { dit({ essai: k, echec: String(e && e.message || e).slice(0, 300) }); } }
process.exit(0);
