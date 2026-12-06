/* (6/12/2026, charte-son) compare le résultat d'essai-lecteur.html (somme des Y par image, lue par le navigateur) au décodage de ffmpeg.
   usage : node controle-lecteur.cjs <plan.mp4> <essai-lecteur.resultat.json> */
'use strict';
const fs = require('fs'), { execFileSync } = require('child_process');
const [f, j] = process.argv.slice(2), R = JSON.parse(fs.readFileSync(j, 'utf8'));
const brut = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-map', '0:v', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], { maxBuffer: 2 ** 31 });
const N = 1920 * 1080, ref = [];
/* le plan Y tel quel (pas « gray », que ffmpeg remet en pleine plage) : les N premiers octets de chaque image I420 */
for (let k = 0; k * N * 1.5 < brut.length; k++) { let s = 0; const d = k * N * 1.5; for (let i = d; i < d + N; i++) s += brut[i]; ref.push(s); }
const ordreOk = R.ordre.length === ref.length && R.ordre.every((s, i) => s === ref[i]);
const premiere = R.ordre.findIndex((s, i) => s !== ref[i]);
const sautsOk = R.sauts.every(([i, s]) => s === ref[i]);
console.log(JSON.stringify({ images: { navigateur: R.ordre.length, ffmpeg: ref.length }, ordreIdentique: ordreOk, premiereDifference: premiere, sautsIdentiques: sautsOk, format: R.format }));
process.exit(ordreOk && sautsOk ? 0 : 1);
