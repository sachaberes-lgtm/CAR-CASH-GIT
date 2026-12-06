/* ===== VIDÉO PORTFOLIO : VÉRIFIER QU'UN FICHIER DE CHAPITRE RESPECTE LES RÉGLAGES (6/12/2026, charte-son) =====
   Ce qui est contrôlé (tout doit passer, sinon le fichier ne s'assemblera pas sans réencodage, ou pas proprement) :
     · H.264 High niveau 4.2, 1920x1080, yuv420p, BT.709 plage limitée, 60 i/s constantes (échelle 60000, chaque image dure 1000) ;
     · la description du flux (avcC : SPS et PPS) IDENTIQUE à la référence de reglages.json — c'est elle qui permet le collage sans réencodage ;
     · la première image est une IDR (image clé) ; aucun écart entre images clés de plus de 30 images ;
     · le nombre d'images (si --images N est donné : la durée du script) ;
     · le WAV à côté : flottant 32 bits, 48 kHz, stéréo, exactement images × 800 échantillons.
   usage : node verifier.cjs <chapitre.mp4> [--images N] [--sans-wav]      (sortie : JSON ; code 0 si tout passe)
   Aussi un module : require('./verifier.cjs').verifier(fichier, {images}) */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const MP4 = require('./mp4.js'), R = require('./reglages.json');
const hex = a => Buffer.from(a).toString('hex');

function lireStructure(f) {
  /* le moov peut être au début ou à la fin : on lit les boîtes du haut, puis seulement le moov (pas le mdat, trop gros) */
  const fd = fs.openSync(f, 'r'), taille = fs.fstatSync(fd).size, t = Buffer.alloc(16);
  let p = 0, moov = null, ftyp = null;
  while (p + 8 <= taille) {
    fs.readSync(fd, t, 0, 16, p);
    let n = t.readUInt32BE(0); const type = t.toString('latin1', 4, 8);
    if (n === 1) n = Number(t.readBigUInt64BE(8)); else if (n === 0) n = taille - p;
    if (type === 'moov') { moov = Buffer.alloc(n); fs.readSync(fd, moov, 0, n, p); }
    if (type === 'ftyp') { ftyp = Buffer.alloc(n); fs.readSync(fd, ftyp, 0, n, p); }
    p += n;
  }
  if (!moov) { fs.closeSync(fd); throw new Error('pas de moov (fichier inachevé ?)'); }
  const s = MP4.lire(new Uint8Array(Buffer.concat([ftyp || Buffer.alloc(0), moov])));
  /* les premiers échantillons vidéo, pour lire leurs unités NAL */
  const v = s.pistes.find(x => x.genre === 'vide');
  if (v) for (const e of v.echantillons.slice(0, 2)) { const b = Buffer.alloc(Math.min(e.taille, 65536)); fs.readSync(fd, b, 0, b.length, e.decalage); e.nal = MP4.typesNal(new Uint8Array(b)).filter(x => x); }
  fs.closeSync(fd);
  return s;
}
function lireWav(f) {
  const b = fs.readFileSync(f);
  if (b.toString('latin1', 0, 4) !== 'RIFF' || b.toString('latin1', 8, 12) !== 'WAVE') throw new Error('pas un WAV');
  let p = 12, fmt = null, data = null;
  while (p + 8 <= b.length) { const id = b.toString('latin1', p, p + 4), n = b.readUInt32LE(p + 4);
    if (id === 'fmt ') fmt = { format: b.readUInt16LE(p + 8), canaux: b.readUInt16LE(p + 10), frequence: b.readUInt32LE(p + 12), bits: b.readUInt16LE(p + 22) };
    if (id === 'data') data = { debut: p + 8, octets: n };
    p += 8 + n + (n & 1); }
  return { fmt, echantillons: data ? data.octets / (fmt.canaux * fmt.bits / 8) : 0, data, b };
}
function verifier(f, o) {
  o = o || {};
  const E = [], I = {};
  const ok = (c, m) => { if (!c) E.push(m); };
  let s; try { s = lireStructure(f); } catch (e) { return { fichier: f, ok: false, erreurs: ['illisible : ' + e.message] }; }
  const v = s.pistes.find(x => x.genre === 'vide');
  ok(v, 'pas de piste vidéo');
  if (v) {
    I.images = v.echantillons.length; I.largeur = v.w; I.hauteur = v.h; I.echelle = v.echelle;
    I.avcC = v.avcC ? hex(v.avcC) : null;
    ok(v.format === 'avc1', 'format ' + v.format + ' (avc1 attendu)');
    ok(v.w === 1920 && v.h === 1080, 'taille ' + v.w + 'x' + v.h);
    const durees = new Set(v.echantillons.map(e => e.duree));
    ok(durees.size === 1 && v.echelle * 1 / [...durees][0] === 60, 'cadence non constante ou ≠ 60 i/s (échelle ' + v.echelle + ', durées ' + [...durees].slice(0, 4).join(',') + ')');
    ok(v.echelle === 60000, 'échelle de temps ' + v.echelle + ' (60000 attendu)');
    const ref = R.video.avcC;
    if (ref) ok(I.avcC === ref, 'avcC différente de la référence de reglages.json : ce fichier ne se collera pas sans réencodage');
    else I.avertissement = 'pas encore de référence avcC dans reglages.json';
    if (v.avcC) { const a = MP4.lireAvcC(v.avcC); I.profil = a.profil; I.niveau = a.niveau; ok(a.profil === 100 && a.niveau === 42, 'profil ' + a.profil + ' niveau ' + a.niveau + ' (High 4.2 attendu)'); }
    const e0 = v.echantillons[0];
    ok(e0 && e0.cle && e0.nal && e0.nal.includes(5), 'la première image n\'est pas une IDR (NAL ' + (e0 && e0.nal) + ')');
    let ecart = 0, dernier = 0; v.echantillons.forEach((e, i) => { if (e.cle) { ecart = Math.max(ecart, i - dernier); dernier = i; } }); ecart = Math.max(ecart, v.echantillons.length - dernier);
    I.gopMax = ecart; ok(ecart <= 30, 'GOP de ' + ecart + ' images (30 au plus)');
    if (o.images) ok(I.images === o.images, I.images + ' images au lieu de ' + o.images);
  }
  try {
    const p = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_streams', '-of', 'json', f]).toString()).streams[0];
    I.ffprobe = { profil: p.profile, niveau: p.level, pix_fmt: p.pix_fmt, plage: p.color_range, matrice: p.color_space, primaires: p.color_primaries, transfert: p.color_transfer, cadence: p.r_frame_rate };
    ok(p.pix_fmt === 'yuv420p', 'pix_fmt ' + p.pix_fmt);
    ok(p.color_range === 'tv' && p.color_space === 'bt709' && p.color_primaries === 'bt709' && p.color_transfer === 'bt709', 'couleur ' + [p.color_range, p.color_space, p.color_primaries, p.color_transfer].join('/'));
    ok(p.r_frame_rate === '60/1', 'cadence ' + p.r_frame_rate);
  } catch (e) { E.push('ffprobe : ' + e.message.split('\n')[0]); }
  /* (6/12, règle de la chef) LE SON ENCODÉ : la crête vraie se mesure sur le fichier ENCODÉ (l'AAC la fait remonter : un master à −1,2 dBTP
     est sorti à +0,5 dans un MP4) ; −1 dBTP au plus. Mesurée par ffmpeg ebur128 (sur-échantillonnage ×4) sur la piste son du MP4, s'il en a une.
     o.sansSon : pas de contrôle (l'assembleur ne prend pas le son des chapitres, seulement leur WAV). */
  if (!o.sansSon) {
    try {
      const r = require('child_process').spawnSync('ffmpeg', ['-nostats', '-hide_banner', '-i', f, '-vn', '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], { maxBuffer: 1 << 28 });
      const t = String(r.stderr || ''), res = t.slice(t.lastIndexOf('Summary:'));
      if (/Stream #\d+:\d+.*Audio/.test(t) && res.length > 8) {
        I.son = { integre: +(res.match(/I:\s+(-?[\d.]+) LUFS/) || [0, NaN])[1], creteVraie: +(res.match(/Peak:\s+(-?[\d.]+|-inf) dBFS/) || [0, NaN])[1] };
        ok(!(I.son.creteVraie > -1), 'crête vraie du son ENCODÉ ' + I.son.creteVraie + ' dBTP (−1 au plus : baisser le limiteur du master)');
      }
    } catch (e) { E.push('mesure du son : ' + e.message.split('\n')[0]); }
  }
  if (!o.sansWav) {
    const w = f.replace(/\.mp4$/, '.wav');
    if (!fs.existsSync(w)) E.push('pas de WAV à côté (' + path.basename(w) + ')');
    else { const W = lireWav(w); I.wav = Object.assign({}, W.fmt, { echantillons: W.echantillons });
      ok(W.fmt.format === 3 && W.fmt.bits === 32 && W.fmt.canaux === 2 && W.fmt.frequence === 48000, 'WAV ' + JSON.stringify(W.fmt) + ' (flottant 32 bits, 2 canaux, 48 kHz attendu)');
      if (v) ok(W.echantillons === v.echantillons.length * 800, 'WAV de ' + W.echantillons + ' échantillons pour ' + v.echantillons.length * 800 + ' attendus'); }
  }
  return Object.assign({ fichier: f, ok: E.length === 0, erreurs: E }, I);
}
module.exports = { verifier, lireStructure, lireWav };
if (require.main === module) {
  const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i >= 0 ? A[i + 1] : d; };
  if (!A[0]) { console.error('usage : verifier.cjs <chapitre.mp4> [--images N] [--sans-wav]'); process.exit(1); }
  const r = verifier(A[0], { images: opt('images', null) ? +opt('images') : null, sansWav: A.includes('--sans-wav') });
  console.log(JSON.stringify(r, null, 1)); process.exit(r.ok ? 0 : 1);
}
