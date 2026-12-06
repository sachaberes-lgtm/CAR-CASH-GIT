/* ===== VIDÉO PORTFOLIO : LE MP4 COMMUN, ÉCRIT ET LU À LA MAIN (6/12/2026, charte-son) =====
   Un seul module pour le navigateur (encodeur.js) et pour node (assembler.cjs, verifier.cjs) : tous les fichiers ont donc exactement la même
   structure. Pas de bibliothèque : le Mac n'a ni ffmpeg ni réseau à donner, et ce qu'on écrit ici est petit et contrôlé.
   · une piste vidéo H.264 (avc1 + avcC + colr BT.709 plage limitée + pasp 1:1), une image par échantillon, 60 i/s exactes
     (échelle 60000, chaque image dure 1000) ;
   · une piste son AAC-LC facultative (mp4a + esds), échelle 48000, paquets de 1024 échantillons, avec la liste d'édition (elst) qui retire
     l'amorce de l'encodeur (sinon le son est en retard de 2112 échantillons, 44 ms) ;
   · décalages en 64 bits (co64), un échantillon par bloc : simple et sans limite de taille ;
   · deux dispositions : « flux » (ftyp, mdat, moov à la fin : l'encodeur écrit les images au fil de l'eau, la taille du mdat est corrigée à la
     fin) et « départ rapide » (ftyp, moov, mdat : l'assembleur, qui connaît tout d'avance ; YouTube et les lecteurs commencent plus vite). */
(function (racine) {
  'use strict';
  const ECHELLE_FILM = 60000;
  const u8 = a => a instanceof Uint8Array ? a : new Uint8Array(a);
  const u32 = n => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  const u16 = n => [(n >>> 8) & 255, n & 255];
  const u64 = n => { const h = Math.floor(n / 4294967296), l = n >>> 0; return u32(h).concat(u32(l)); };
  const txt = s => Array.from(s).map(c => c.charCodeAt(0));
  function boite(type, ...parts) {
    parts = parts.map(u8);
    let n = 8; for (const p of parts) n += p.length;
    const o = new Uint8Array(n); o.set(u32(n), 0); o.set(txt(type), 4);
    let d = 8; for (const p of parts) { o.set(p, d); d += p.length; }
    return o;
  }
  const pleine = (type, version, drapeaux, ...parts) => boite(type, [version].concat(u16(drapeaux >> 8), [drapeaux & 255]), ...parts);
  const MAT = [].concat(u32(0x10000), u32(0), u32(0), u32(0), u32(0x10000), u32(0), u32(0), u32(0), u32(0x40000000));
  function tableU32(valeurs) { const o = new Uint8Array(valeurs.length * 4); const v = new DataView(o.buffer); valeurs.forEach((x, i) => v.setUint32(i * 4, x)); return o; }
  function tableU64(valeurs) { const o = new Uint8Array(valeurs.length * 8); const v = new DataView(o.buffer); valeurs.forEach((x, i) => { v.setUint32(i * 8, Math.floor(x / 4294967296)); v.setUint32(i * 8 + 4, x >>> 0); }); return o; }

  function ftyp() { return boite('ftyp', [].concat(txt('isom'), u32(0x200), txt('isom'), txt('iso2'), txt('avc1'), txt('mp41'))); }
  /* l'en-tête d'un fichier « flux » : ftyp + en-tête de mdat en 64 bits (taille à corriger à la fin par tailleMdat) */
  function entete() {
    const f = ftyp(), m = new Uint8Array(16); m.set(u32(1), 0); m.set(txt('mdat'), 4);
    const o = new Uint8Array(f.length + 16); o.set(f, 0); o.set(m, f.length); return o;
  }
  const POS_TAILLE_MDAT = ftyp().length + 8;
  const tailleMdat = n => new Uint8Array(u64(16 + n));

  /* une piste vidéo ; v = {w, h, avcC, tailles[], decalages[], cles[] (indices 0..), id} */
  function trakVideo(v, id) {
    const N = v.tailles.length, duree = N * 1000;
    const tkhd = pleine('tkhd', 0, 3, u32(0), u32(0), u32(id), u32(0), u32(duree), u32(0), u32(0), u16(0), u16(0), u16(0), u16(0), MAT, u32(v.w << 16), u32(v.h << 16));
    const mdhd = pleine('mdhd', 0, 0, u32(0), u32(0), u32(ECHELLE_FILM), u32(duree), u16(0x55c4), u16(0));
    const hdlr = pleine('hdlr', 0, 0, u32(0), txt('vide'), u32(0), u32(0), u32(0), txt('CASH CAR video'), [0]);
    const vmhd = pleine('vmhd', 0, 1, u16(0), u16(0), u16(0), u16(0));
    const dinf = boite('dinf', pleine('dref', 0, 0, u32(1), pleine('url ', 0, 1)));
    const colr = boite('colr', txt('nclx'), u16(1), u16(1), u16(1), [0]);           /* BT.709 / BT.709 / BT.709, plage limitée */
    const pasp = boite('pasp', u32(1), u32(1));
    const avc1 = boite('avc1', [0, 0, 0, 0, 0, 0], u16(1), u16(0), u16(0), u32(0), u32(0), u32(0), u16(v.w), u16(v.h), u32(0x480000), u32(0x480000), u32(0), u16(1),
      [16].concat(txt('CASH CAR H.264'), new Array(31 - 14).fill(0)), u16(0x18), u16(0xffff), boite('avcC', v.avcC), colr, pasp);
    const stsd = pleine('stsd', 0, 0, u32(1), avc1);
    const stts = pleine('stts', 0, 0, u32(1), u32(N), u32(1000));
    const stss = pleine('stss', 0, 0, u32(v.cles.length), tableU32(v.cles.map(i => i + 1)));
    const stsc = pleine('stsc', 0, 0, u32(1), u32(1), u32(1), u32(1));
    const stsz = pleine('stsz', 0, 0, u32(0), u32(N), tableU32(v.tailles));
    const co64 = pleine('co64', 0, 0, u32(N), tableU64(v.decalages));
    return boite('trak', tkhd, boite('mdia', mdhd, hdlr, boite('minf', vmhd, dinf, boite('stbl', stsd, stts, stss, stsc, stsz, co64))));
  }
  /* le descripteur MPEG-4 (longueur sur 4 octets, forme acceptée partout) */
  const desc = (tag, corps) => [tag, 0x80 | ((corps.length >> 21) & 127), 0x80 | ((corps.length >> 14) & 127), 0x80 | ((corps.length >> 7) & 127), corps.length & 127].concat(corps);
  /* une piste son AAC ; s = {frequence, canaux, asc, tailles[], decalages[], amorce, echantillons (longueur utile), debit} */
  function trakSon(s, id, dureeFilm) {
    const N = s.tailles.length, dureeMedia = N * 1024;
    const dureeUtile = Math.round(s.echantillons * ECHELLE_FILM / s.frequence);
    const tkhd = pleine('tkhd', 0, 3, u32(0), u32(0), u32(id), u32(0), u32(dureeUtile), u32(0), u32(0), u16(0), u16(1), u16(0x100), u16(0), MAT, u32(0), u32(0));
    const elst = pleine('elst', 0, 0, u32(1), u32(dureeUtile), u32(s.amorce), u16(1), u16(0));
    const mdhd = pleine('mdhd', 0, 0, u32(0), u32(0), u32(s.frequence), u32(dureeMedia), u16(0x55c4), u16(0));
    const hdlr = pleine('hdlr', 0, 0, u32(0), txt('soun'), u32(0), u32(0), u32(0), txt('CASH CAR son'), [0]);
    const smhd = pleine('smhd', 0, 0, u16(0), u16(0));
    const dinf = boite('dinf', pleine('dref', 0, 0, u32(1), pleine('url ', 0, 1)));
    const plusGros = s.tailles.reduce((a, b) => Math.max(a, b), 0);
    const dcd = desc(0x04, [0x40, 0x15].concat(u32(plusGros).slice(1), u32(s.debit), u32(s.debit), desc(0x05, Array.from(s.asc))));
    const esds = pleine('esds', 0, 0, desc(0x03, [].concat(u16(id), [0], dcd, desc(0x06, [2]))));
    const mp4a = boite('mp4a', [0, 0, 0, 0, 0, 0], u16(1), u32(0), u32(0), u16(s.canaux), u16(16), u16(0), u16(0), u32(s.frequence * 65536), esds);
    const stsd = pleine('stsd', 0, 0, u32(1), mp4a);
    const stts = pleine('stts', 0, 0, u32(1), u32(N), u32(1024));
    const stsc = pleine('stsc', 0, 0, u32(1), u32(1), u32(1), u32(1));
    const stsz = pleine('stsz', 0, 0, u32(0), u32(N), tableU32(s.tailles));
    const co64 = pleine('co64', 0, 0, u32(N), tableU64(s.decalages));
    return boite('trak', tkhd, boite('edts', elst), boite('mdia', mdhd, hdlr, boite('minf', smhd, dinf, boite('stbl', stsd, stts, stsc, stsz, co64))));
  }
  /* la boîte moov ; P = {video, son?} ; les décalages sont absolus dans le fichier */
  function moov(P) {
    const dureeFilm = P.video ? P.video.tailles.length * 1000 : Math.round(P.son.echantillons * ECHELLE_FILM / P.son.frequence);
    const pistes = []; let id = 1;
    if (P.video) pistes.push(trakVideo(P.video, id++));
    if (P.son) pistes.push(trakSon(P.son, id++, dureeFilm));
    const mvhd = pleine('mvhd', 0, 0, u32(0), u32(0), u32(ECHELLE_FILM), u32(dureeFilm), u32(0x10000), u16(0x100), u16(0), u32(0), u32(0), MAT, u32(0), u32(0), u32(0), u32(0), u32(0), u32(0), u32(id));
    return boite('moov', mvhd, ...pistes);
  }

  /* ----- la lecture ----- */
  function lireBoites(d, debut, fin) {
    const o = [], v = new DataView(d.buffer, d.byteOffset, d.byteLength);
    let p = debut;
    while (p + 8 <= fin) {
      let n = v.getUint32(p), t = String.fromCharCode(d[p + 4], d[p + 5], d[p + 6], d[p + 7]), h = 8;
      if (n === 1) { n = v.getUint32(p + 8) * 4294967296 + v.getUint32(p + 12); h = 16; }
      else if (n === 0) n = fin - p;
      o.push({ type: t, debut: p, corps: p + h, fin: p + n });
      p += n;
    }
    return o;
  }
  /* lit la structure d'un MP4 (d = tout le fichier, ou au moins tout sauf le contenu du mdat si `lecteur` est donné) */
  function lire(d) {
    const v = new DataView(d.buffer, d.byteOffset, d.byteLength);
    const haut = lireBoites(d, 0, d.length);
    const bm = haut.find(b => b.type === 'moov'); if (!bm) throw new Error('pas de moov');
    const enfants = b => lireBoites(d, b.corps, b.fin);
    const trouve = (b, ...chemin) => { let c = b; for (const t of chemin) { c = enfants(c).find(x => x.type === t); if (!c) return null; } return c; };
    const res = { pistes: [], disposition: haut.map(b => b.type) };
    const mvhd = trouve(bm, 'mvhd'); res.echelle = v.getUint32(mvhd.corps + 12); res.duree = v.getUint32(mvhd.corps + 16);
    for (const t of enfants(bm).filter(b => b.type === 'trak')) {
      const P = {};
      const mdhd = trouve(t, 'mdia', 'mdhd'); P.echelle = v.getUint32(mdhd.corps + 12); P.dureeMedia = v.getUint32(mdhd.corps + 16);
      const hdlr = trouve(t, 'mdia', 'hdlr'); P.genre = String.fromCharCode(...d.subarray(hdlr.corps + 8, hdlr.corps + 12));
      const stbl = trouve(t, 'mdia', 'minf', 'stbl');
      const stsd = trouve(stbl, 'stsd');
      const entree = lireBoites(d, stsd.corps + 8, stsd.fin)[0]; P.format = entree.type;
      if (P.genre === 'vide') {
        P.w = v.getUint16(entree.corps + 24); P.h = v.getUint16(entree.corps + 26);
        for (const b of lireBoites(d, entree.corps + 78, entree.fin)) {
          if (b.type === 'avcC') P.avcC = d.slice(b.corps, b.fin);
          if (b.type === 'colr') P.colr = Array.from(d.subarray(b.corps, b.fin));
        }
      } else if (P.genre === 'soun') {
        P.canaux = v.getUint16(entree.corps + 16); P.frequence = v.getUint32(entree.corps + 24) >>> 16;
        const esds = lireBoites(d, entree.corps + 28, entree.fin).find(b => b.type === 'esds');
        if (esds) { /* ES_Descriptor (3) > DecoderConfigDescriptor (4) > DecoderSpecificInfo (5) = l'AudioSpecificConfig */
          const e = d.subarray(esds.corps + 4, esds.fin);
          const parcours = (p, fin) => {
            while (p < fin) {
              const tag = e[p++]; let n = 0; for (let k = 0; k < 4; k++) { const b = e[p++]; n = (n << 7) | (b & 127); if (!(b & 128)) break; }
              if (tag === 5) { P.asc = e.slice(p, p + n); return; }
              if (tag === 3) { const fl = e[p + 2]; let q = p + 3; if (fl & 0x80) q += 2; if (fl & 0x40) q += 1 + e[q]; if (fl & 0x20) q += 2; parcours(q, p + n); }
              if (tag === 4) parcours(p + 13, p + n);
              p += n;
            }
          };
          parcours(0, e.length); }
      }
      const elst = trouve(t, 'edts', 'elst');
      if (elst) { P.editDuree = v.getUint32(elst.corps + 8); P.editDebut = v.getInt32(elst.corps + 12); }
      const stts = trouve(stbl, 'stts'), stsz = trouve(stbl, 'stsz'), stsc = trouve(stbl, 'stsc'), stss = trouve(stbl, 'stss'), co = trouve(stbl, 'co64') || trouve(stbl, 'stco');
      const durees = []; { const n = v.getUint32(stts.corps + 4); for (let i = 0; i < n; i++) { const c = v.getUint32(stts.corps + 8 + i * 8), dd = v.getUint32(stts.corps + 12 + i * 8); for (let k = 0; k < c; k++) durees.push(dd); } }
      const tailles = []; { const fixe = v.getUint32(stsz.corps + 4), n = v.getUint32(stsz.corps + 8); for (let i = 0; i < n; i++) tailles.push(fixe || v.getUint32(stsz.corps + 12 + i * 4)); }
      const blocs = []; { const n = v.getUint32(co.corps + 4); for (let i = 0; i < n; i++) blocs.push(co.type === 'co64' ? v.getUint32(co.corps + 8 + i * 8) * 4294967296 + v.getUint32(co.corps + 12 + i * 8) : v.getUint32(co.corps + 8 + i * 4)); }
      const regles = []; { const n = v.getUint32(stsc.corps + 4); for (let i = 0; i < n; i++) regles.push([v.getUint32(stsc.corps + 8 + i * 12), v.getUint32(stsc.corps + 12 + i * 12)]); }
      const cles = stss ? (() => { const n = v.getUint32(stss.corps + 4), s = new Set(); for (let i = 0; i < n; i++) s.add(v.getUint32(stss.corps + 8 + i * 4) - 1); return s; })() : null;
      P.echantillons = []; let k = 0;
      for (let b = 0; b < blocs.length; b++) {
        let parBloc = 0; for (const r of regles) if (r[0] - 1 <= b) parBloc = r[1];
        let pos = blocs[b];
        for (let j = 0; j < parBloc && k < tailles.length; j++, k++) { P.echantillons.push({ decalage: pos, taille: tailles[k], duree: durees[k], cle: cles ? cles.has(k) : true }); pos += tailles[k]; }
      }
      res.pistes.push(P);
    }
    return res;
  }

  /* ----- utilitaires H.264 (pour vérifier ce que l'encodeur donne) ----- */
  function lireAvcC(d) {
    const o = { profil: d[1], compat: d[2], niveau: d[3], longueurNal: (d[4] & 3) + 1, sps: [], pps: [] };
    let p = 5; const ns = d[p++] & 31;
    for (let i = 0; i < ns; i++) { const l = d[p] << 8 | d[p + 1]; p += 2; o.sps.push(d.slice(p, p + l)); p += l; }
    const np = d[p++];
    for (let i = 0; i < np; i++) { const l = d[p] << 8 | d[p + 1]; p += 2; o.pps.push(d.slice(p, p + l)); p += l; }
    return o;
  }
  /* les types des unités NAL d'un échantillon (5 = image IDR, 1 = image, 6 = SEI, 7 = SPS, 8 = PPS) */
  function typesNal(d) { const o = []; let p = 0; while (p + 4 <= d.length) { const l = ((d[p] << 24) | (d[p + 1] << 16) | (d[p + 2] << 8) | d[p + 3]) >>> 0; o.push(d[p + 4] & 31); p += 4 + l; } return o; }

  const M = { ECHELLE_FILM, boite, ftyp, entete, POS_TAILLE_MDAT, tailleMdat, moov, lire, lireAvcC, typesNal };
  if (typeof module !== 'undefined' && module.exports) module.exports = M; else racine.MP4 = M;
})(typeof self !== 'undefined' ? self : this);
