/* ===== VIDÉO PORTFOLIO, SON : LES SONS FABRIQUÉS, À PARTIR DES SONS DU JEU (6/12/2026, charte-son) =====
   Ce que la banque du jeu n'a pas, fait AVEC elle (la vidéo n'entend que la matière du jeu) :
     fab.desintegration  (ch4) la voiture qui se désagrège en pixels : la tôle et une explosion lointaine du jeu, échantillonnées de plus en plus
                         grossièrement (de 16 bits à 3 bits, de 24 kHz à 2 kHz : le son « tombe en pixels »), en marches descendantes de 1,1 s
     fab.souffleMonte    (ch1, ch7) le souffle grave qui monte (2,4 s) : le vent de chute et le vide de l'orbite du jeu, joués deux octaves plus bas
                         puis remontés, un passe-bas qui s'ouvre de 120 Hz à 4 kHz, le niveau qui monte de 24 dB ; il s'arrête net (pour couper sur un temps)
     fab.souffleTenu     (ch7) le souffle grave tenu (temps arrêté, 6 s, se boucle) : le vide de l'orbite, une octave plus bas, filtré à 900 Hz
   Écrits dans la banque ($VIDEO_LABO/charte-son/sons/banque/) et ajoutés à sons.json : mixer.cjs les prend comme les autres.
   usage : VIDEO_LABO=<labo> node fabriquer-sons.cjs */
'use strict';
const fs = require('fs'), path = require('path');
const { wav, lire } = require('./wav.cjs');
const LABO = process.env.VIDEO_LABO; if (!LABO) { console.error('VIDEO_LABO manquant'); process.exit(1); }
const BQ = path.join(LABO, 'charte-son', 'sons', 'banque'), MAN = path.join(LABO, 'charte-son', 'sons', 'sons.json'), SR = 48000;
const son = f => lire(path.join(BQ, f)).can, stereo = c => c.length > 1 ? c : [c[0], c[0]];
/* lecture à vitesse variable v(t) (t en s de la sortie) */
function jouer(x, n, vit) { const o = new Float32Array(n); let p = 0; for (let i = 0; i < n; i++) { const k = Math.floor(p), u = p - k; o[i] = k + 1 < x.length ? x[k] * (1 - u) + x[k + 1] * u : 0; p += vit(i / SR); } return o; }
/* passe-bas à une pôle, fréquence variable */
function passeBas(x, fc) { const o = new Float32Array(x.length); let y = 0; for (let i = 0; i < x.length; i++) { const a = 1 - Math.exp(-2 * Math.PI * fc(i / SR) / SR); y += a * (x[i] - y); o[i] = y; } return o; }
function normaliser(c, creteDb) { let m = 0; for (const x of c) for (const v of x) m = Math.max(m, Math.abs(v)); const k = Math.pow(10, creteDb / 20) / (m || 1); return c.map(x => x.map(v => v * k)); }
const fabriques = {};

/* 1. LA DÉSINTÉGRATION 8 BITS */
{
  const tole = stereo(son('debris.tole__v0_b0.wav')), loin = stereo(son('explosion.loin__v0_b0.wav')), n = Math.round(1.1 * SR), o = [new Float32Array(n), new Float32Array(n)];
  for (let c = 0; c < 2; c++) {
    const a = jouer(tole[c], n, () => 0.85), b = jouer(loin[c], n, t => 1.25 - 0.5 * t);
    let tenu = 0, compte = 0;
    for (let i = 0; i < n; i++) {
      const t = i / SR, etape = Math.min(5, Math.floor(t / 0.18));                       /* six marches de 180 ms */
      const bits = [16, 8, 6, 5, 4, 3][etape], fr = [24000, 12000, 8000, 5000, 3000, 2000][etape], tenir = Math.max(1, Math.round(SR / fr));
      if (compte++ % tenir === 0) { const v = 0.6 * a[i] + 0.8 * b[i] * (0.6 + 0.4 * Math.sin(2 * Math.PI * 9 * t)); const q = Math.pow(2, bits - 1); tenu = Math.round(v * q) / q; }
      o[c][i] = tenu * Math.min(1, t / 0.004) * (t > 0.95 ? (1.1 - t) / 0.15 : 1);
    }
  }
  fabriques['fab.desintegration'] = { can: normaliser(o, -3), dit: "la voiture qui se désagrège en pixels : la tôle et une explosion lointaine du jeu, de plus en plus grossières (16 → 3 bits, 24 → 2 kHz), 1,1 s" };
}
/* 2. LE SOUFFLE GRAVE QUI MONTE */
{
  const vent = stereo(son('chute.vent__v0_b0.wav')), vide = stereo(son('espace.ambiance__v0_b0.wav')), D = 2.4, n = Math.round(D * SR), o = [];
  for (let c = 0; c < 2; c++) {
    const u = t => Math.pow(t / D, 2.2);                                                      /* la montée, lente puis pressante */
    const a = jouer(vent[c], n, t => 0.25 * Math.pow(2, 1.6 * u(t))), b = jouer(vide[c], n, t => 0.5 * Math.pow(2, 1.2 * u(t)));
    const m = a.map((v, i) => 0.7 * v + 0.6 * b[i]);
    const f = passeBas(passeBas(m, t => 120 * Math.pow(4000 / 120, u(t))), t => 120 * Math.pow(4000 / 120, u(t)));
    o.push(f.map((v, i) => v * Math.pow(10, (-24 + 24 * u(i / SR)) / 20) * Math.min(1, (i / SR) / 0.05)));
  }
  fabriques['fab.souffleMonte'] = { can: normaliser(o, -3), dit: "le souffle grave qui monte (2,4 s) : vent de chute et vide de l'orbite du jeu, deux octaves plus bas qui remontent, le filtre s'ouvre, +24 dB ; arrêt net" };
}
/* 3. LE SOUFFLE GRAVE TENU (bouclable : fondu croisé de 0,5 s de la fin sur le début) */
{
  const vide = stereo(son('espace.ambiance__v0_b0.wav')), D = 6, n = Math.round(D * SR), X = Math.round(0.5 * SR), o = [];
  for (let c = 0; c < 2; c++) {
    const a = passeBas(passeBas(jouer(vide[c], n + X, () => 0.5), () => 900), () => 900);
    const r = new Float32Array(n); for (let i = 0; i < n; i++) r[i] = a[i]; for (let i = 0; i < X; i++) { const k = i / X; r[i] = a[i] * k + a[n + i] * (1 - k); }
    o.push(r);
  }
  fabriques['fab.souffleTenu'] = { can: normaliser(o, -6), dit: "le souffle grave tenu (temps arrêté, 6 s, se boucle) : le vide de l'orbite du jeu, une octave plus bas, filtré à 900 Hz" };
}

const M = JSON.parse(fs.readFileSync(MAN, 'utf8'));
for (const [nom, s] of Object.entries(fabriques)) {
  const fichier = nom + '__v0_b0.wav'; fs.writeFileSync(path.join(BQ, fichier), wav(s.can, SR));
  M.sons[nom] = { dit: s.dit, famille: 'fabrique', bus: 'fx', dbDuJeu: -6, bases: [0], prises: [{ fichier, base: 0, variante: 0, canaux: 2, format: 'fabrique', frequenceOrigine: SR, duree: +(s.can[0].length / SR).toFixed(4) }] };
  console.log(nom.padEnd(20) + (s.can[0].length / SR).toFixed(2) + ' s → ' + fichier);
}
fs.writeFileSync(MAN, JSON.stringify(M, null, 1));
