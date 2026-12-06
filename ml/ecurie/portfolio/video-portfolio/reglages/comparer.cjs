/* ===== VIDÉO PORTFOLIO : COMPARER DEUX VIDÉOS IMAGE PAR IMAGE (6/12/2026, charte-son) =====
   Décode les deux fichiers par ffmpeg (en flux, rien sur le disque) et compare l'image n de l'un à l'image n de l'autre, par leur RANG
   (pas par l'horodatage : le filtre psnr de ffmpeg apparie mal deux fichiers d'horloges différentes et invente des images « ratées »).
   Rend, pour la luminance (Y), le PSNR de chaque image, la moyenne, les pires images, et le nombre d'images identiques au bit près.
   usage : node comparer.cjs <a> <b> [--debut N] [--images N] [--json sortie.json]
   Sert à : juger la qualité d'un encodage (source sans perte contre encodé), prouver qu'un assemblage n'a rien changé (identique au bit près). */
'use strict';
const { spawn } = require('child_process'), fs = require('fs');
const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i >= 0 ? A[i + 1] : d; };
if (A.length < 2) { console.error('usage : comparer.cjs <a> <b> [--debut N] [--images N] [--json f]'); process.exit(1); }
const W = 1920, H = 1080, N = W * H, DEBUT = +opt('debut', 0), MAX = +opt('images', 1e9);

function lecteur(f) {
  const vf = (DEBUT ? `select='gte(n\\,${DEBUT})',` : '') + 'format=gray';
  const p = spawn('ffmpeg', ['-v', 'error', '-i', f, '-vf', vf, '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], { stdio: ['ignore', 'pipe', 'inherit'] });
  let tampon = [], taille = 0, fini = false, attente = null;
  p.stdout.on('data', d => { tampon.push(d); taille += d.length; if (taille > 8 * N) p.stdout.pause(); if (attente) { const a = attente; attente = null; a(); } });
  p.stdout.on('end', () => { fini = true; if (attente) { const a = attente; attente = null; a(); } });
  return {
    async image() {
      while (taille < N) { if (fini) return null; await new Promise(r => { attente = r; }); }
      const tout = Buffer.concat(tampon); const img = tout.subarray(0, N); const reste = tout.subarray(N);
      tampon = [Buffer.from(reste)]; taille = reste.length; if (taille < 8 * N) p.stdout.resume();
      return img;
    },
    fermer() { try { p.kill('SIGKILL'); } catch (e) {} }
  };
}
(async function () {
  const a = lecteur(A[0]), b = lecteur(A[1]);
  const psnr = []; let identiques = 0, n = 0, finA = false, finB = false;
  for (; n < MAX; n++) {
    const x = await a.image(), y = await b.image();
    if (!x || !y) { finA = !x; finB = !y; break; }
    let s = 0; for (let k = 0; k < N; k++) { const d = x[k] - y[k]; s += d * d; }
    if (s === 0) identiques++;
    psnr.push(s === 0 ? 99 : 10 * Math.log10(255 * 255 / (s / N)));
  }
  a.fermer(); b.fermer();
  const moy = psnr.reduce((u, v) => u + v, 0) / Math.max(1, psnr.length);
  const pires = psnr.map((v, i) => [i + DEBUT, +v.toFixed(2)]).sort((u, v) => u[1] - v[1]).slice(0, 5);
  const res = { a: A[0], b: B(A[1]), images: psnr.length, identiques, psnrMoyen: +moy.toFixed(2), psnrMin: pires.length ? pires[0][1] : null, pires,
    longueurs: finA && finB ? 'égales' : finA ? 'a plus courte' : finB ? 'b plus courte' : 'arrêt demandé' };
  function B(s) { return s; }
  if (opt('json', null)) fs.writeFileSync(opt('json'), JSON.stringify(Object.assign(res, { parImage: psnr.map(v => +v.toFixed(2)) })));
  console.log(JSON.stringify(res));
})();
