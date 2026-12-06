/* ===== VIDÉO PORTFOLIO, SON : LA CARTE DES TEMPS DES BOUCLES DU JEU (6/12/2026, charte-son) =====
   Pour que les chapitres coupent sur le temps et que la session chef pose la musique à la fin. Tout est MESURÉ dans le son (pas recopié de
   boucles-donnees.js, qui sert seulement de point de départ et de contrôle) :
     1. décodage par ffmpeg (l'amorce AAC est retirée par la liste d'édition du fichier : t = 0 = premier échantillon musical), mono, 48 kHz ;
     2. force des attaques : flux spectral (TFD de 2048, pas de 480 = 10 ms), log des amplitudes, montées seulement ; et la même chose limitée
        au grave (< 150 Hz : la grosse caisse) ;
     3. tempo : autocorrélation de la force des attaques entre 60 et 200 BPM, affinée autour du pic, comparée au BPM des données ;
     4. phase : le décalage d qui maximise la force moyenne aux instants d + k·T (peigne, au 1/10 de ms) ;
     5. premier temps FORT : parmi les 4 temps de la mesure, celui où le grave frappe le plus fort (en moyenne sur toute la boucle) ;
     6. énergie par mesure (dB) et SECTIONS : une montée ou une chute d'au moins 4 dB d'une mesure à l'autre = un changement (drop, coupure) ;
     7. contrôle : écart médian entre chaque attaque forte et le temps de la grille le plus proche, et contraste (force sur la grille / hors grille).
   usage : node carte-des-temps.cjs [--boucles id1,id2,…] [--sortie carte-des-temps.json]
   Sortie : son/carte-des-temps.json (petit : quelques Ko par boucle) ; lire avec temps.cjs. */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i >= 0 ? A[i + 1] : d; };
const DEPOT = path.resolve(__dirname, '..', '..', '..', '..', '..');
const DOS = path.join(DEPOT, 'VERSION PRINCIPALE', 'assets', 'audio', 'music', 'boucles');
global.window = global; require(path.join(DOS, 'boucles-donnees.js'));
const SR = 48000, N = 2048, PAS = 480;

function decoder(f) {
  const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 2 ** 30 });
  return new Float32Array(b.buffer, b.byteOffset, b.length / 4);
}
/* TFD réelle (radix 2, en place) */
function tfd(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let len = 2; len <= n; len <<= 1) { const a = -2 * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
    for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const ur = re[i + k], ui = im[i + k], vr = re[i + k + len / 2] * cr - im[i + k + len / 2] * ci, vi = re[i + k + len / 2] * ci + im[i + k + len / 2] * cr;
      re[i + k] = ur + vr; im[i + k] = ui + vi; re[i + k + len / 2] = ur - vr; im[i + k + len / 2] = ui - vi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } }
}
function forces(x) {
  const n = Math.floor((x.length - N) / PAS), plein = new Float32Array(n), grave = new Float32Array(n), rms = new Float32Array(n), aigu = new Float32Array(n);
  const fen = new Float32Array(N).map((_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
  let avant = new Float32Array(N / 2), re = new Float64Array(N), im = new Float64Array(N);
  const kGrave = Math.round(150 * N / SR), kAigu = Math.round(5000 * N / SR);
  for (let t = 0; t < n; t++) {
    let e = 0; for (let i = 0; i < N; i++) { const v = x[t * PAS + i]; re[i] = v * fen[i]; im[i] = 0; e += v * v; }
    rms[t] = Math.sqrt(e / N);
    tfd(re, im);
    let fp = 0, fg = 0, ea = 0;
    for (let k = 1; k < N / 2; k++) { const h = Math.hypot(re[k], im[k]), m = Math.log1p(1000 * h), d = m - avant[k]; if (k >= kAigu) ea += h * h; if (d > 0) { fp += d; if (k <= kGrave) fg += d; } avant[k] = m; }
    plein[t] = fp; grave[t] = fg; aigu[t] = ea;
  }
  /* on retire la moyenne glissante (1 s) : il ne reste que les attaques */
  const net = s => { const o = new Float32Array(s.length), w = 50; let acc = 0; for (let i = 0; i < s.length; i++) { acc += s[i]; if (i >= 2 * w) acc -= s[i - 2 * w]; const m = acc / Math.min(i + 1, 2 * w); o[i] = Math.max(0, s[i] - m); } return o; };
  return { plein: net(plein), grave: net(grave), rms, aigu, dt: PAS / SR };
}
/* ÉTALONNAGE DE LA DÉTECTION : la force d'une attaque monte dès que l'attaque ENTRE dans la fenêtre d'analyse, donc avant l'instant vrai.
   On mesure ce décalage sur des sons fabriqués à des instants connus (grosse caisse, caisse claire, charleston, à 120 et 174 BPM), et on le
   retire de toutes les mesures. Le résultat est imprimé (« étalonnage ») et gardé dans le JSON. */
function etalonner() {
  const essais = [];
  for (const [bpm, genre] of [[120, 'kick'], [174, 'kick'], [96, 'caisse'], [132, 'charley']]) {
    const T = 60 / bpm, n = Math.round(12 * SR), x = new Float32Array(n); let germe = 7;
    const hasard = () => ((germe = (germe * 16807) % 2147483647) / 2147483647) * 2 - 1;
    for (let t = 0.5; t < 11.5; t += T) { const i0 = Math.round(t * SR);
      for (let i = 0; i < 0.25 * SR && i0 + i < n; i++) { const u = i / SR;
        x[i0 + i] += genre === 'kick' ? 0.8 * Math.sin(2 * Math.PI * (50 * u + 60 * (1 - Math.exp(-u * 30)) / 30)) * Math.exp(-u * 9)
          : genre === 'caisse' ? 0.5 * (hasard() * Math.exp(-u * 25) + Math.sin(2 * Math.PI * 190 * u) * Math.exp(-u * 18))
          : 0.3 * hasard() * Math.exp(-u * 60); } }
    for (let i = 0; i < n; i++) x[i] += 0.01 * hasard(); /* un fond, comme une vraie musique */
    const F = forces(x); let best = -1, d0 = 0;
    for (let d = 0.4; d < 0.6; d += 0.0002) { let v = 0; for (let t = d; t < 11.4; t += T) v += a(F.plein, F.dt, t); if (v > best) { best = v; d0 = d; } }
    essais.push(+(d0 - 0.5).toFixed(4));
  }
  return { essais, retard: +(essais.reduce((p, q) => p + q, 0) / essais.length).toFixed(4) };
}
/* valeur d'une courbe échantillonnée tous les dt à l'instant t (interpolée), et le maximum dans ±15 ms (une attaque n'est jamais pile) */
const a = (s, dt, t) => { const u = t / dt, i = Math.floor(u); if (i < 0 || i + 1 >= s.length) return 0; return s[i] + (s[i + 1] - s[i]) * (u - i); };
const pic = (s, dt, t) => { let m = 0; for (let d = -0.015; d <= 0.0151; d += dt / 2) m = Math.max(m, a(s, dt, t + d)); return m; };

function analyser(b) {
  const f = path.join(DEPOT, 'VERSION PRINCIPALE', b.f || '');
  const x = decoder(f), F = forces(x), dt = F.dt, duree = x.length / SR;
  /* 3. tempo : autocorrélation */
  const ac = bpm => { const lag = 60 / bpm / dt; let s = 0, n = 0; for (let i = 0; i + lag + 1 < F.plein.length; i++) { s += F.plein[i] * a(F.plein, 1, i + lag); n++; } return s / n; };
  let meilleur = 0, bpmAc = 0; for (let bpm = 60; bpm <= 200; bpm += 0.25) { const v = ac(bpm); if (v > meilleur) { meilleur = v; bpmAc = bpm; } }
  /* le BPM retenu : celui des données s'il est confirmé par le son (pic à lui, à son double ou sa moitié, à 1 % près), sinon celui mesuré */
  const nominal = b.bpm, rel = [1, 2, 0.5, 1.5, 2 / 3].map(k => bpmAc / (nominal * k)).map(r => Math.abs(r - 1));
  /* confirmé si l'autocorrélation tombe sur lui (ou un multiple simple) à 1,5 % près, ET si la longueur de la boucle fait bien ses mesures à 0,5 % près */
  const parLongueur = b.dur && b.mesures ? Math.abs(b.dur / (b.mesures * 4 * 60 / nominal) - 1) : 1;
  const confirme = Math.min(...rel) < 0.015 && parLongueur < 0.005;
  let bpm = confirme ? nominal : bpmAc;
  /* affinage fin du tempo : peigne sur toute la boucle autour du BPM retenu (± 0,5 %) */
  const peigne = (bpmX, d, div = 1) => { const T = 60 / bpmX / div; let s = 0, n = 0; for (let t = d; t < duree - 0.05; t += T) { s += a(F.plein, dt, t); n++; } return s / Math.max(1, n); };
  /* 4. phase */
  const T0 = 60 / bpm; let phase = 0, vp = -1;
  for (let d = -T0 / 2; d < T0 / 2; d += 0.0002) { const v = peigne(bpm, d); if (v > vp) { vp = v; phase = d; } }
  let bpmFin = bpm, vf = vp; for (let k = -50; k <= 50; k++) { const x2 = bpm * (1 + k * 0.0001); const v = peigne(x2, phase); if (v > vf) { vf = v; bpmFin = x2; } }
  /* la phase à la DOUBLE CROCHE (le pas le plus fin de boucles.py) : robuste même quand les temps sont syncopés */
  let phase16 = 0, v16 = -1; for (let d = -T0 / 8; d < T0 / 8; d += 0.0002) { const v = peigne(bpm, d, 4); if (v > v16) { v16 = v; phase16 = d; } }
  const T = 60 / bpm, mesure = phase - RETARD, mesure16 = phase16 - RETARD; /* l'instant VRAI du temps le plus proche de t = 0 */
  /* 5. le temps fort : lequel des 4 temps (comptés depuis celui le plus proche de t = 0) porte la grosse caisse */
  const parTemps = [0, 0, 0, 0], cpt = [0, 0, 0, 0];
  for (let k = 0, t = phase; t < duree - 0.05; k++, t += T) { parTemps[k % 4] += pic(F.grave, dt, t) + 0.5 * pic(F.plein, dt, t); cpt[k % 4]++; }
  const moy = parTemps.map((v, i) => v / Math.max(1, cpt[i])), r = moy.indexOf(Math.max(...moy));
  /* LA GRILLE : boucles.py (atelier-son) pose la mesure 0 à l'échantillon 0 (Morceau.t(mes, pas) = mes·4·T + pas·T/4) ; la mesure ci-dessus
     doit tomber sur 0 à quelques ms près, sinon la boucle n'est pas ce qu'on croit et on le dit. */
  const verifiee = Math.abs(mesure16) < 0.006;
  const longueur = b.dur || duree, nMes = Math.round(longueur / (4 * T));
  const img = t => Math.round(t * 60);
  const mesures = []; for (let m = 0; m < nMes; m++) mesures.push(+(m * 4 * T).toFixed(5));
  /* 6. énergie par mesure (dB RMS) et grosse caisse par mesure ; une marche d'au moins 3 dB = un changement de section */
  const energie = mesures.map(t0 => { const t1 = Math.min(longueur, t0 + 4 * T); let s = 0, n = 0; for (let i2 = Math.floor(t0 * SR); i2 < Math.floor(t1 * SR) && i2 < x.length; i2++) { s += x[i2] * x[i2]; n++; } return +(10 * Math.log10(s / Math.max(1, n) + 1e-12)).toFixed(1); });
  const grave = mesures.map(t0 => { let s = 0, n = 0; for (let t = t0; t < t0 + 4 * T - 1e-3; t += T / 4) { s += pic(F.grave, dt, t + RETARD); n++; } return +(s / n).toFixed(2); });
  const aiguDb = mesures.map(t0 => { let s = 0, n = 0; for (let i2 = Math.floor(t0 / dt); i2 < Math.floor((t0 + 4 * T) / dt) && i2 < F.aigu.length; i2++) { s += F.aigu[i2]; n++; } return +(10 * Math.log10(s / Math.max(1, n) + 1e-12)).toFixed(1); });
  const sections = [];
  for (let i = 1; i < energie.length; i++) { const d = energie[i] - energie[i - 1]; if (Math.abs(d) >= 3) sections.push({ mesure: i, t: mesures[i], image60: img(mesures[i]), ecartDb: +d.toFixed(1), genre: d > 0 ? 'montée (drop)' : 'chute (coupure)' }); }
  /* 7. contrôle : attaques fortes (5 % les plus fortes, pics locaux) → écart au temps, à la croche, à la double croche de la grille */
  const tri = Array.from(F.plein).sort((u, v) => u - v), seuil = tri[Math.floor(tri.length * 0.95)];
  const ec = [[], [], []];
  for (let i = 1; i + 1 < F.plein.length; i++) if (F.plein[i] > seuil && F.plein[i] >= F.plein[i - 1] && F.plein[i] >= F.plein[i + 1]) {
    const t = i * dt - RETARD; [1, 2, 4].forEach((q, j) => { const u = T / q; ec[j].push(Math.abs(t - Math.round(t / u) * u)); }); }
  const med = v => { const s = v.slice().sort((p, q) => p - q); return s.length ? +(1000 * s[Math.floor(s.length / 2)]).toFixed(1) : null; };
  const surGrille = peigne(bpm, phase), horsGrille = peigne(bpm, phase + T / 2);
  return {
    id: b.id, titre: b.titre, fichier: path.relative(DEPOT, f), cle: b.cle || null,
    bpm, bpmDonnees: nominal, bpmConfirme: confirme, bpmAutocorrelation: bpmAc, bpmPeigneFin: +bpmFin.toFixed(3), ecartLongueur: +parLongueur.toFixed(5),
    periode: +T.toFixed(6), periodeImages60: +(T * 60).toFixed(4), mesureImages60: +(4 * T * 60).toFixed(4),
    longueurBoucle: longueur, longueurImages60: +(longueur * 60).toFixed(3), mesures: nMes, dureeDecodee: +duree.toFixed(4), amorceDansLeFichier: AMORCE(f),
    grille: 'temps k à k·periode s, mesure m à m·4·periode s, depuis le premier échantillon musical (amorce AAC retirée)',
    grilleVerifiee: verifiee, ecartALaGrilleMs: +(1000 * mesure16).toFixed(1), tempsLePlusMarqueMesure: +mesure.toFixed(4),
    tempsLePlusFort: r, forceParTemps: moy.map(v => +v.toFixed(2)),
    debutsDeMesure: mesures, debutsDeMesureImages60: mesures.map(img),
    energieParMesureDb: energie, aiguParMesureDb: aiguDb, grosseCaisseParMesure: grave, sections, structure: STRUCTURE[b.id] || null, couches: (b.couches || []).map(c => ({ nom: c.nom, f: c.f, seuil: c.seuil })),
    controle: { attaquesFortes: ec[0].length, ecartMedianAuTempsMs: med(ec[0]), ecartMedianALaCrocheMs: med(ec[1]), ecartMedianALaDoubleMs: med(ec[2]),
      contrasteGrille: +(surGrille / Math.max(1e-9, horsGrille)).toFixed(2) }
  };
}
/* LA STRUCTURE ÉCRITE DANS LE GÉNÉRATEUR (VERSION PRINCIPALE/atelier-son/boucles.py), relue à la main le 6/12 ; « controle » dit ce que la
   mesure du son doit montrer si c'est vrai (vérifié par verifierStructure ci-dessous). Les boucles sont normalisées et limitées : le volume
   d'ensemble ne bouge pas d'une mesure à l'autre, ce qui change, c'est QUI joue. Pas de drop DANS une boucle : un drop se FAIT au montage,
   avec les couches (neon-drive, niv-altitude) ou en coupant/rentrant la boucle sur un début de mesure. */
const STRUCTURE = {
  'hypervitesse': { phrases: 'mesures 0-3 sans charleston fermé, il entre à la mesure 4 ; roulement de caisse claire à la fin de chaque phrase de 4 (mesures 3, 7, 11, 15)', entrees: [4], controle: { roulements: [3, 7, 11, 15] }, mesurable: 'les roulements (+1,5 dB d\'aigu) ; l\'entrée du charleston à la mesure 4 ne se voit pas dans le mélange' },
  'neon-drive': { phrases: 'A = mesures 0-7 ; B = mesures 8-15 : charleston en double-croches et LEAD (mélodie) aux mesures 8 et 12', entrees: [8, 12], controle: {}, mesurable: 'rien : le passage en B ne change ni le volume ni l\'aigu du mélange (à moins de 0,5 dB) ; pour un vrai changement, prendre les couches' },
  'garage-lofi': { phrases: 'swing 0,33 (les double-croches impaires sont en retard d\'un tiers) ; A = 0-7 ; en B, une phrase de guitare répond aux mesures 9, 11, 13, 15', entrees: [9, 11, 13, 15], controle: {} },
  'apesanteur': { phrases: 'pas de caisse claire ; cloches plus denses à partir de la mesure 8 (22 % → 34 % des pas) ; la nappe s\'ouvre et se referme deux fois (ouverte aux mesures 4 et 12)', entrees: [8], controle: {} },
  'niv-altitude': { phrases: '4 mesures (7,5 s) qui tournent ; quatre couches séparées pour bâtir la montée', entrees: [], controle: {} },
};
function verifierStructure(r) {
  const c = (STRUCTURE[r.id] || {}).controle || {}, bilan = [];
  for (const m of c.roulements || []) { const d = r.aiguParMesureDb[m] - r.aiguParMesureDb[m - 1]; bilan.push({ quoi: 'roulement m' + m, ecartDb: +d.toFixed(1), ok: d >= 1 }); }
  return bilan;
}
/* l'amorce AAC (le silence de l'encodeur avant la musique) : ffmpeg la retire au décodage ; pour qui lirait le fichier brut, la voici */
const AMORCE = f => +execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=start_time', '-of', 'csv=p=0', f]).toString().trim();
const ETAL = etalonner(), RETARD = ETAL.retard;
console.log('étalonnage de la détection : retard ' + (1000 * RETARD).toFixed(1) + ' ms (essais ' + ETAL.essais.map(v => (1000 * v).toFixed(1)).join(' / ') + ' ms)');
const ids = opt('boucles', null) ? opt('boucles').split(',') : BOUCLES.filter(b => b.f && fs.existsSync(path.join(DEPOT, 'VERSION PRINCIPALE', b.f))).map(b => b.id);
const res = { date: new Date().toISOString().slice(0, 10), methode: 'flux spectral + peigne, voir carte-des-temps.cjs', echantillonnage: SR, etalonnage: ETAL, boucles: {} };
const sortie = path.resolve(opt('sortie', path.join(__dirname, 'carte-des-temps.json')));
if (fs.existsSync(sortie) && opt('boucles', null)) Object.assign(res.boucles, JSON.parse(fs.readFileSync(sortie, 'utf8')).boucles);
for (const id of ids) {
  const b = BOUCLES.find(x => x.id === id); if (!b || !b.f) { console.log(id + ' : pas de fichier unique, sautée'); continue; }
  const r = analyser(b); r.structureVerifiee = verifierStructure(r); res.boucles[id] = r;
  console.log(id.padEnd(22) + (r.bpm + ' BPM').padEnd(11) + (r.bpmConfirme ? 'confirmé ' : 'NON CONFIRMÉ (données ' + r.bpmDonnees + ') ') +
    '· grille ' + (r.grilleVerifiee ? 'vérifiée' : 'FAUSSE') + ' (' + (r.ecartALaGrilleMs >= 0 ? '+' : '') + r.ecartALaGrilleMs + ' ms) · ' + r.mesures + ' mesures de ' + r.mesureImages60 + ' images · temps fort ' + r.tempsLePlusFort +
    ' · écarts ' + r.controle.ecartMedianAuTempsMs + '/' + r.controle.ecartMedianALaCrocheMs + '/' + r.controle.ecartMedianALaDoubleMs + ' ms · contraste ' + r.controle.contrasteGrille +
    ' · sections ' + (r.sections.map(s => 'm' + s.mesure + (s.ecartDb > 0 ? '+' : '') + s.ecartDb).join(' ') || '—') + (r.structureVerifiee.length ? ' · structure ' + r.structureVerifiee.map(v => v.quoi + ' ' + v.ecartDb + ' dB ' + (v.ok ? 'OK' : 'NON')).join(', ') : ''));
}
fs.writeFileSync(sortie, JSON.stringify(res, null, 1));
console.log('écrit : ' + path.relative(process.cwd(), sortie));
