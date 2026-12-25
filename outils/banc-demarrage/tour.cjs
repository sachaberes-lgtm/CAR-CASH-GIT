/* ===== LE TOUR DU BANC (2026-12-24) ===== une place de navigateur (banc-clignote/places.cjs) ET le verrou commun des bancs, sans jamais garder l'un en attendant l'autre.
   `TOUR_PRIS=1` : l'appelant l'a déjà pris (ab-ordi.cjs garde le même tour pour une paire avant/après).
   Avant : le verrou était posé, puis la place attendue jusqu'à 12 min ; les bancs qui ne veulent que le verrou attendaient derrière, et un échec le laissait posé pour toujours. */
const fs = require('fs'), path = require('path'), places = require('../banc-clignote/places.cjs');
const dormir = ms => new Promise(r => setTimeout(r, ms));
let mien = null;
async function prendreTour(verrou, minutes = 20) {
  if (process.env.TOUR_PRIS === '1') return;
  const fin = Date.now() + minutes * 60000; fs.mkdirSync(path.dirname(verrou), { recursive: true });
  for (;;) {
    while (fs.existsSync(verrou)) { if (Date.now() > fin) throw new Error('verrou pris depuis ' + minutes + ' min : ' + verrou); await dormir(2000 + Math.random() * 1000); }
    await places.prendre(Math.max(.1, (fin - Date.now()) / 60000));
    try { fs.mkdirSync(verrou); mien = verrou; return; } catch (e) { places.rendre(); if (Date.now() > fin) throw new Error('verrou pris : ' + verrou); }
  }
}
function rendreTour() { if (mien) { try { fs.rmdirSync(mien); } catch (e) {} mien = null; } places.rendre(); }
process.on('exit', rendreTour);
module.exports = { prendreTour, rendreTour };
