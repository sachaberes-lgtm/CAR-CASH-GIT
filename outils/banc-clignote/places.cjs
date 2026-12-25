/* ===== LES PLACES DE NAVIGATEUR (2026-12-24) ===== plusieurs sessions mesurent en même temps sur ce PC (16 Go, processeur déjà pris par l'usine des bots) : au plus trois Chrome de banc à la fois, et jamais un
   de plus quand il reste moins de 2 Go. Une place = un dossier avec le numéro du processus ; une place dont le processus est mort est reprise. Rendue à la sortie du processus. `PLACES=0` : sans attendre. `PLACES_PAS=300` : regarde plus souvent (ms), pour qui attend depuis longtemps. */
const fs = require('fs'), path = require('path'), os = require('os');
const DOS = path.join(os.tmpdir(), 'cc-places-chrome'), MAX = +(process.env.PLACES_MAX || 3), LIBRE = +(process.env.PLACES_MO || 2000) * 1048576;
const vivant = p => { try { process.kill(p, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
let mienne = null;
function essaie() {
  fs.mkdirSync(DOS, { recursive: true }); let prises = 0, libre = null;
  for (let i = 0; i < MAX; i++) { const f = path.join(DOS, 'place-' + i); let p = 0; try { p = +fs.readFileSync(f, 'utf8'); } catch (e) {} if (p && vivant(p)) prises++; else if (!libre) libre = [f, p]; }
  if (!libre || (prises && os.freemem() < LIBRE)) return false;
  try { if (libre[1]) fs.unlinkSync(libre[0]); fs.writeFileSync(libre[0], String(process.pid), { flag: 'wx' }); mienne = libre[0]; return true; } catch (e) { return false; }
}
function rendre() { if (!mienne) return; try { if (+fs.readFileSync(mienne, 'utf8') === process.pid) fs.unlinkSync(mienne); } catch (e) {} mienne = null; }
process.on('exit', rendre);
async function prendre(minutes = 12) { if (process.env.PLACES === '0' || mienne) return; const t = Date.now(); let dit = false;
  while (!essaie()) { if (!dit) { dit = true; console.log('(en attente d\'une place de navigateur)'); } if (Date.now() - t > minutes * 60000) throw new Error('aucune place de navigateur en ' + minutes + ' min'); await new Promise(r => setTimeout(r, +process.env.PLACES_PAS || 1500 + Math.random() * 1500)); } }
module.exports = { prendre, rendre };
