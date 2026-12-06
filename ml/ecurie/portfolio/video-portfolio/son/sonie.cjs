/* ===== VIDÉO PORTFOLIO, SON : LA SONIE D'UNE TRANCHE (6/12/2026, charte-son) =====
   La règle commune (verdict SON-PRET) : 0,5 s de presque-silence, −35 LUFS ou moins, avant chaque impact. Ici on la MESURE sans ffmpeg :
   pondération K de l'UIT-R BS.1770-4 (les deux filtres du texte, coefficients donnés pour 48 kHz), puis
   sonie = −0,691 + 10·log10(Σ canaux de la moyenne des carrés) sur la tranche, en un seul bloc (une tranche de 0,5 s ≈ la sonie « momentanée »
   de l'EBU, 0,4 s). Le filtre tourne depuis le début du signal : la tranche n'a pas de démarrage à froid.
   Vérifié contre ffmpeg ebur128 (voir LISEZ-MOI : une sinusoïde à 1 kHz de −20 dBFS sur deux canaux mesure −20,0 LUFS ici comme là). */
'use strict';
const SR = 48000;
/* les deux biquads de BS.1770 à 48 kHz : plateau aigu (+4 dB) puis passe-haut (RLB) */
const K1 = { b: [1.53512485958697, -2.69169618940638, 1.19839281085285], a: [-1.69065929318241, 0.73248077421585] };
const K2 = { b: [1, -2, 1], a: [-1.99004745483398, 0.99007225036621] };
function biquad(x, { b, a }) {
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = b[0] * x[i] + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
  return y;
}
/* can : [L, R] (Float32Array) → le signal pondéré K, une fois pour toutes les tranches */
function ponderer(can) { return can.map(c => biquad(biquad(c, K1), K2)); }
/* sonie (LUFS) des échantillons [de, a) d'un signal déjà pondéré ; −Infinity si muet */
function tranche(k, de, a) {
  de = Math.max(0, de | 0); a = Math.min(k[0].length, a | 0); if (a <= de) return -Infinity;
  let s = 0; for (const c of k) { let e = 0; for (let i = de; i < a; i++) e += c[i] * c[i]; s += e / (a - de); }
  return s > 0 ? -0.691 + 10 * Math.log10(s) : -Infinity;
}
module.exports = { ponderer, tranche, SR };
