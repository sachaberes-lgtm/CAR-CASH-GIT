// LE DOSAGE (2026-12-12, GAMEPLAY ENFANTS) : mains libres, le temps avant de QUITTER la route, pour plusieurs dosages des virages suivis et du cap.
//   node outils/banc-aide/dose.mjs 0.5:1 0.65:1.3      (VIR:CAP ; le jeu servi sur --port 9391, voir aide.mjs)
import { lance, prepare, charge, passeSplash, sleep } from '../banc-caisses/cdp.mjs';
const URL = `http://127.0.0.1:9391/index.html?colonne=0&carte=nuages&meteo=midi`;
for (const d of process.argv.slice(2)) {
  const [vir, cap] = d.split(':').map(Number);
  const c = await lance({ port: 9480 + Math.floor(Math.random() * 400) });
  try {
    await prepare(c, { ex: { runs: 5 }, best: 1000 }); await charge(c, URL, { attente: 120000 }); await passeSplash(c);
    await c.ev(`dbgAide({VIR:${vir},CAP:${cap}}),1`); await c.ev('JSON.stringify(dbgJouer())');
    let t0 = null, sortie = null, latMax = 0;
    for (let i = 0; i < 200; i++) { await sleep(250);
      const e = JSON.parse(await c.ev('JSON.stringify((function(){var s=dbgState(),a=dbgAide();return {st:s.started,g:s.graceT,m:a.etat,go:a.gameOver,lat:a.lat};})())'));
      if (t0 == null) { if (e.st && e.m === 'drive' && e.g <= 0) t0 = i; continue; }
      if (e.m === 'drive') latMax = Math.max(latMax, Math.abs(e.lat));
      if (e.m !== 'drive') { sortie = (i - t0) * .25; break; }
      if ((i - t0) * .25 >= 30) break; }
    console.log(JSON.stringify({ VIR: vir, CAP: cap, quitteLaRouteA: sortie, latMax, erreurs: c.erreurs.slice(0, 2) }));
  } catch (e) { console.log(JSON.stringify({ VIR: vir, echec: String(e.message || e).slice(0, 200) })); }
  finally { await c.fin(); }
}
process.exit(0);
