/* ===== VIDÉO PORTFOLIO : LIRE UN PLAN (MP4 H.264) IMAGE PAR IMAGE, EXACTEMENT (6/12/2026, charte-son) =====
   Pour les chapitres qui posent leur charte sur les plans du studio : `<video>` ne sait pas donner « l'image 1 234 » à coup sûr ; ici, si.
   Le fichier est lu par tranches (requêtes Range, rien n'est chargé en entier), décodé par WebCodecs (VideoDecoder), et l'image n est la
   n-ième image dans l'ordre d'affichage, images B comprises (GOP fermés : on repart toujours d'une image clé).
     const plan = await LecteurPlan.ouvrir('/labo/studio/films/meute/meute.mp4');   // via serveur.cjs (/labo/ = $VIDEO_LABO)
     const img = await plan.image(1234);      // un VideoFrame 1920x1080 : le passer à enc.image({ film: img, filmEtalonne: true }), puis img.close()
     plan.images                               // nombre d'images ; plan.fermer() à la fin
   Avancer image par image est rapide ; reculer ou sauter repart de l'image clé précédente (≤ 30 images à décoder). Nécessite mp4.js. */
(function (racine) {
  'use strict';
  const hex2 = n => n.toString(16).padStart(2, '0');
  async function tranche(url, debut, fin) {
    const r = await fetch(url, { headers: { Range: 'bytes=' + debut + '-' + (fin - 1) }, cache: 'no-store' });
    if (r.status !== 206 && r.status !== 200) throw new Error('lecture ' + url + ' : ' + r.status);
    const b = new Uint8Array(await r.arrayBuffer());
    return r.status === 200 ? b.subarray(debut, fin) : b;
  }
  async function ouvrir(url) {
    /* les boîtes du haut, sans lire le mdat : on cherche le moov */
    let p = 0, moov = null;
    for (let k = 0; k < 64 && !moov; k++) {
      const t = await tranche(url, p, p + 16);
      if (t.length < 8) break;
      const v = new DataView(t.buffer, t.byteOffset, t.byteLength);
      let n = v.getUint32(0); const type = String.fromCharCode(t[4], t[5], t[6], t[7]);
      if (n === 1) n = v.getUint32(8) * 4294967296 + v.getUint32(12);
      if (type === 'moov') moov = await tranche(url, p, p + n);
      if (n < 8) break; p += n;
    }
    if (!moov) throw new Error('pas de moov dans ' + url);
    const S = MP4.lire(moov), V = S.pistes.find(x => x.genre === 'vide');
    if (!V || !V.avcC) throw new Error('pas de piste H.264 dans ' + url);
    const E = V.echantillons, N = E.length;
    const codec = 'avc1.' + hex2(V.avcC[1]) + hex2(V.avcC[2]) + hex2(V.avcC[3]);
    const conf = { codec, description: V.avcC, codedWidth: V.w, codedHeight: V.h, optimizeForLatency: false };
    if (!(await VideoDecoder.isConfigSupported(conf)).supported) throw new Error('décodage refusé : ' + codec);
    /* cache d'octets : une fenêtre de ~8 Mo qui avance avec la lecture */
    let cacheDebut = 0, cacheFin = 0, cache = null;
    async function octets(e) {
      if (!cache || e.decalage < cacheDebut || e.decalage + e.taille > cacheFin) {
        cacheDebut = e.decalage; cacheFin = Math.max(e.decalage + e.taille, e.decalage + 8e6);
        cache = await tranche(url, cacheDebut, cacheFin); cacheFin = cacheDebut + cache.length;
      }
      return cache.subarray(e.decalage - cacheDebut, e.decalage - cacheDebut + e.taille);
    }
    let dec = null, sorties = [], prochainEchantillon = 0, prochaineSortie = 0, erreur = null;
    function neuf(k) {
      if (dec) { try { dec.close(); } catch (e) {} }
      for (const f of sorties) f.close();
      sorties = []; erreur = null;
      dec = new VideoDecoder({ output: f => sorties.push(f), error: e => { erreur = e; } });
      dec.configure(conf);
      prochainEchantillon = k; prochaineSortie = k;
    }
    async function nourrir() {
      if (prochainEchantillon >= N) { await dec.flush(); return false; }
      const e = E[prochainEchantillon];
      dec.decode(new EncodedVideoChunk({ type: e.cle ? 'key' : 'delta', timestamp: prochainEchantillon * 1e6 / 60 | 0, duration: 16667, data: await octets(e) }));
      prochainEchantillon++;
      if (dec.decodeQueueSize > 8) await new Promise(r => dec.addEventListener('dequeue', r, { once: true }));
      return true;
    }
    return {
      images: N, largeur: V.w, hauteur: V.h, avcC: V.avcC,
      async image(i) {
        if (i < 0 || i >= N) throw new Error('image ' + i + ' hors du plan (0..' + (N - 1) + ')');
        if (!dec || i < prochaineSortie || i - prochaineSortie > 60) {
          let k = i; while (k > 0 && !E[k].cle) k--;
          neuf(k);
        }
        for (;;) {
          if (erreur) throw erreur;
          while (sorties.length) {
            const f = sorties.shift(), n = prochaineSortie++;
            if (n === i) return f;
            f.close();
          }
          const encore = await nourrir();
          if (!encore && !sorties.length) {
            await new Promise(r => setTimeout(r, 0));
            if (!sorties.length) throw new Error('image ' + i + ' introuvable (décodeur vide)');
          }
          if (dec.decodeQueueSize > 0 && !sorties.length) await new Promise(r => setTimeout(r, 0));
        }
      },
      fermer() { if (dec) { try { dec.close(); } catch (e) {} } for (const f of sorties) f.close(); sorties = []; }
    };
  }
  racine.LecteurPlan = { ouvrir };
})(self);
