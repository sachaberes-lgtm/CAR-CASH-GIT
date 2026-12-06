/* ===== VIDÉO PORTFOLIO : ASSEMBLER LES CHAPITRES SANS RÉENCODER LA VIDÉO (6/12/2026, charte-son) =====
   1. vérifie chaque chapitre (verifier.cjs) et que tous ont la MÊME description de flux (avcC) : sinon refus, rien n'est écrit ;
   2. colle la vidéo par ffmpeg (concat, -c copy, -auto_convert 0) : les images compressées sont recopiées telles quelles, à l'octet près
      (sans -auto_convert 0, ffmpeg ajoute la SPS et la PPS, 43 octets, devant chaque image clé : sans effet sur l'image, mais plus une copie exacte) ;
   3. sans --son : colle les WAV des chapitres au échantillon près (images × 800) → <sortie>-sons.wav (avec --son, ils ne sont pas lus) ;
   4. le son final : les sons seuls, ou le mixage préparé par la session chef (--son <mix.wav>, déjà à -14 LUFS : voir son/LISEZ-MOI.md),
      encodé UNE fois en AAC-LC 320 kb/s, posé sur la vidéo copiée ; MP4 en départ rapide (moov au début) ;
   5. --preuve : contrôle que rien n'a été réencodé ni décalé — l'empreinte de chaque paquet vidéo de la sortie est celle du paquet du
      chapitre (dans l'ordre), et l'empreinte de chaque image DÉCODÉE aussi ; nombre d'images et durée du son égaux.
   usage : node assembler.cjs <sortie.mp4> <chapitre1.mp4> <chapitre2.mp4> … [--son mix.wav] [--preuve]
   Les WAV des chapitres sont pris à côté de leurs MP4 (même nom). */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { verifier, lireWav } = require('./verifier.cjs'), R = require('./reglages.json');
const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i >= 0 ? A[i + 1] : d; };
const libres = A.filter((a, i) => !a.startsWith('--') && !(i > 0 && A[i - 1] === '--son'));
if (libres.length < 2) { console.error('usage : assembler.cjs <sortie.mp4> <chapitre1.mp4> … [--son mix.wav] [--preuve]'); process.exit(1); }
const SORTIE = path.resolve(libres[0]), CH = libres.slice(1).map(f => path.resolve(f));
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a], { maxBuffer: 1 << 30 }).toString();
const dire = s => console.log(s);

function ecrireWav(f, gauche, droite) {
  const n = gauche.length, b = Buffer.alloc(58 + n * 8); let p = 0;
  const s = t => { b.write(t, p, 'latin1'); p += 4; }, u32 = x => { b.writeUInt32LE(x, p); p += 4; }, u16 = x => { b.writeUInt16LE(x, p); p += 2; };
  s('RIFF'); u32(50 + n * 8); s('WAVE'); s('fmt '); u32(18); u16(3); u16(2); u32(48000); u32(384000); u16(8); u16(32); u16(0);
  s('fact'); u32(4); u32(n); s('data'); u32(n * 8);
  for (let i = 0; i < n; i++) { b.writeFloatLE(gauche[i], p); b.writeFloatLE(droite[i], p + 4); p += 8; }
  fs.writeFileSync(f, b);
}
function empreintes(f, decoder) {
  const t = ff('-i', f, '-map', '0:v', ...(decoder ? [] : ['-c', 'copy']), '-f', 'framemd5', '-');
  return t.split('\n').filter(l => l && !l.startsWith('#')).map(l => l.split(',').pop().trim());
}

(function () {
  /* 1. vérifier */
  const bilans = CH.map(f => verifier(f, { sansSon: true, sansWav: !!opt('son', null) }));  /* le son des chapitres n'est pas pris : seulement leur WAV, et pas même lui avec --son */
  bilans.forEach(b => dire((b.ok ? 'conforme  ' : 'REFUSÉ    ') + path.basename(b.fichier) + ' : ' + (b.images || '?') + ' images' + (b.ok ? '' : ' — ' + b.erreurs.join(' ; '))));
  if (bilans.some(b => !b.ok)) { dire('ECHEC : un chapitre ne respecte pas les réglages ; rien n\'est assemblé'); process.exit(1); }
  if (new Set(bilans.map(b => b.avcC)).size !== 1) { dire('ECHEC : descriptions de flux différentes'); process.exit(1); }
  const total = bilans.reduce((s, b) => s + b.images, 0);
  /* 2. la liste des chapitres (la vidéo est copiée à l'étape 4, en une seule passe avec le son : plus de vidéo intermédiaire de la taille du
     film, 6/12, alerte disque de la chef) */
  const base = SORTIE.replace(/\.mp4$/, ''), liste = base + '-liste.txt';
  fs.writeFileSync(liste, CH.map(f => "file '" + f.replace(/'/g, "'\\''") + "'").join('\n') + '\n');
  /* 3. les sons des chapitres, collés au échantillon près ; inutiles avec --son (le mixage final est donné) : on ne les lit pas */
  let son = opt('son', null) ? path.resolve(opt('son')) : null;
  if (!son) {
    const g = new Float32Array(total * 800), d = new Float32Array(total * 800); let pos = 0;
    for (const f of CH) {
      const W = lireWav(f.replace(/\.mp4$/, '.wav')), n = W.echantillons;
      for (let i = 0; i < n; i++) { g[pos + i] = W.b.readFloatLE(W.data.debut + i * 8); d[pos + i] = W.b.readFloatLE(W.data.debut + i * 8 + 4); }
      pos += n;
    }
    son = base + '-sons.wav'; ecrireWav(son, g, d);
  } else { const M = lireWav(son); if (M.echantillons !== total * 800) dire('ATTENTION : le mixage fait ' + M.echantillons + ' échantillons pour ' + total * 800 + ' attendus (coupé ou complété)'); }
  /* 4. la vidéo copiée et le son final (une seule compression AAC), en une passe */
  ff('-auto_convert', '0', '-f', 'concat', '-safe', '0', '-i', liste, '-i', son, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', ...R.son.ffmpegSon, '-af', 'apad', '-t', String(total / 60),
    '-video_track_timescale', '60000', '-movflags', '+faststart', SORTIE);
  fs.rmSync(liste, { force: true });
  const fin = verifier(SORTIE, { images: total, sansWav: true });
  dire('assemblé : ' + path.basename(SORTIE) + ', ' + fin.images + ' images (' + (total / 60).toFixed(3) + ' s), ' + (fs.statSync(SORTIE).size / 1e6).toFixed(1) + ' Mo' + (fin.son ? ', son encodé ' + fin.son.integre + ' LUFS, crête vraie ' + fin.son.creteVraie + ' dBTP' : '') + ', ' + (fin.ok ? 'conforme' : 'NON CONFORME : ' + fin.erreurs.join(' ; ')));
  /* 5. la preuve */
  if (A.includes('--preuve')) {
    const P = { images: { attendu: total, obtenu: fin.images } };
    const paquetsCh = [].concat(...CH.map(f => empreintes(f, false))), paquetsS = empreintes(SORTIE, false);
    P.paquets = { chapitres: paquetsCh.length, sortie: paquetsS.length, identiques: paquetsCh.length === paquetsS.length && paquetsCh.every((h, i) => h === paquetsS[i]) };
    const imgCh = [].concat(...CH.map(f => empreintes(f, true))), imgS = empreintes(SORTIE, true);
    let premiere = -1; for (let i = 0; i < Math.max(imgCh.length, imgS.length); i++) if (imgCh[i] !== imgS[i]) { premiere = i; break; }
    P.imagesDecodees = { chapitres: imgCh.length, sortie: imgS.length, identiques: premiere < 0, premiereDifference: premiere };
    const a = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=duration,codec_name,sample_rate,channels', '-of', 'json', SORTIE]).toString()).streams[0];
    P.son = { codec: a.codec_name, frequence: +a.sample_rate, canaux: a.channels, duree: +a.duration, dureeVideo: total / 60 };
    P.ok = P.paquets.identiques && P.imagesDecodees.identiques && fin.images === total && Math.abs(P.son.duree - total / 60) < 0.03;
    fs.writeFileSync(base + '-preuve.json', JSON.stringify(P, null, 1));
    dire('PREUVE ' + (P.ok ? 'OK' : 'ÉCHOUÉE') + ' : ' + JSON.stringify(P));
    process.exit(P.ok && fin.ok ? 0 : 1);
  }
  process.exit(fin.ok ? 0 : 1);
})();
