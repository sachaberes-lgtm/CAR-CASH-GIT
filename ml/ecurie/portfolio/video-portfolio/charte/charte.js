/* ===== VIDÉO PORTFOLIO : LA CHARTE GRAPHIQUE, EN CODE (6/12/2026, charte-son) =====
   Sacha : « On leur vend de l'art et de la beauté. On veut juste leur couper le souffle. » → peu de texte, très beau, toujours net.
   Tout se dessine dans un canvas 2D de 1920 x 1080 (l'HABILLAGE de l'encodeur commun, posé après l'étalonnage) :
     · la PALETTE exacte du jeu (code/css/etalonnage.css, le nuancier du 7/11 : magenta de la marque, cyan, or, violet, encre) ;
     · la POLICE du jeu (Press Start 2P) dessinée BLOC PAR BLOC depuis police.js : chaque pixel de la police est un carré plein, posé sur une
       coordonnée PAIRE, d'une taille PAIRE → net au pixel près, sans bavure de chroma (le YUV 4:2:0 groupe les pixels par 2 x 2), identique
       d'une image à l'autre, et chaque bloc s'anime seul ;
     · une GRILLE unique (marges, lignes de base, tailles permises) ;
     · des COMPOSANTS animés, fonctions PURES de l'image : composant(g, f, réglages) dessine l'image f (0 = première image du composant) ;
       même f → mêmes pixels. Aucune horloge, aucun hasard non semé. Les durées sont en images à 60 i/s.
   Utilisation : <script src="…/charte/police.js"></script><script src="…/charte/charte.js"></script> puis CHARTE.titreChapitre(g, f, {…}).
   Démonstration de tout : planche.html. Mode d'emploi : LISEZ-MOI.md. */
(function (racine) {
  'use strict';
  const W = 1920, H = 1080;

  /* ---------- LA PALETTE (valeurs du jeu, code/css/etalonnage.css) ---------- */
  const C = {
    encre0: '#07050f', encre1: '#0c0919', encre2: '#130f25', encre3: '#1b1634', encre4: '#272046', filet: '#3a3168', filet2: '#564a8e',
    magenta: '#ff3ec8', magentaProfond: '#e0249d', aura: '#ff7ad5',
    cyan: '#00eaff', cyanClair: '#9fe8ff', cyanDoux: '#5ee6ff',
    violet: '#b58cff',
    or: '#ffd75e', or0: '#fff8d6', or1: '#ffe27a', or2: '#ffc72a', or3: '#f29a00', orBrun: '#9c5200', orFonce: '#7a4400', orOmbre: '#2a1200',
    nitro: '#ff8d2e', rouge: '#ff2a3d', rougeNeon: '#ff4a64', vert: '#5ee37a', cash: '#7dff9b',
    texte: '#fff7ee', lavande: '#c9bdf0', lavandeSourde: '#aea5d8', blanc: '#ffffff'
  };
  /* la LIVRÉE du jeu : les trois traits sous ses titres, dans cet ordre */
  const LIVREE = [C.magenta, C.cyan, C.or];

  /* ---------- LA GRILLE ---------- */
  const G = {
    largeur: W, hauteur: H, unite: 8,
    marge: 96,                                   /* marge sûre, tout autour (5 % de la largeur) : rien d'important ne sort de 96..1824 x 96..984 */
    gauche: 96, droite: W - 96, haut: 96, bas: H - 96,
    /* lignes de base (bas des capitales) */
    ligneBas: 984, ligneBas2: 920, ligneHaut: 152, milieu: 540,
    /* tailles permises : le pixel de police vaut p (toujours PAIR) ; la capitale fait 7p de haut, une ligne de texte 8p, interligne 12p */
    pixels: [2, 4, 6, 8, 12, 16, 24],
    tailles: { mention: 6, texte: 6, mot: 6, titre: 8, grand: 12, carton: 16, ecran: 24 },
    /* (6/12, nuit, session chef : les textes se posent SUR le jeu, souvent très lumineux) une phrase fait au moins 42 px (p 6) ; la mention en
       coin reste à 28 px (p 4), discrète, mais elle a la même ombre */
    titreChapitre: { x: 96, haut: 96 }   /* LE titre de chapitre : même place, même taille, même animation dans les sept chapitres */
  };
  const pair = v => 2 * Math.round(v / 2);
  const PENTE = Math.tan(11 * Math.PI / 180);   /* la pente de la vitesse du jeu (--sk: -11deg) */

  /* ---------- LES COURBES (l'image 0 → 1) ---------- */
  const clamp01 = t => t < 0 ? 0 : t > 1 ? 1 : t;
  function bezier(x1, y1, x2, y2) {           /* comme cubic-bezier() en CSS */
    return t => {
      t = clamp01(t); if (t === 0 || t === 1) return t;
      let u = t; for (let i = 0; i < 8; i++) { const x = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u - t; const d = 3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2); if (Math.abs(d) < 1e-6) break; u -= x / d; u = clamp01(u); }
      return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
    };
  }
  const E = {
    lin: t => clamp01(t),
    sortie: bezier(0.16, 1, 0.3, 1),            /* arrive vite, se pose longtemps (expo) : les entrées */
    entree: bezier(0.7, 0, 0.84, 0),            /* part doucement, file : les sorties */
    glisse: bezier(0.65, 0, 0.35, 1),           /* va-et-vient doux */
    ressort: t => { t = clamp01(t); const c = 1.70158 * 1.3; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },  /* dépasse un peu puis revient */
    expo: t => { t = clamp01(t); return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }
  };
  /* portion d'une courbe entre deux images : 0 avant a, 1 après b */
  const entre = (f, a, b, courbe) => (courbe || E.lin)((f - a) / Math.max(1, b - a));
  /* un hasard SEMÉ (même graine → même suite), pour les effets qui doivent sembler vivants mais rester identiques d'un rendu à l'autre */
  const hasard = (a, b, c) => { let h = (a | 0) * 374761393 + (b | 0) * 668265263 + (c | 0) * 2147483647; h = (h ^ (h >>> 13)) * 1274126177; h ^= h >>> 16; return (h >>> 0) / 4294967296; };

  /* ---------- LES COULEURS ---------- */
  function rvb(c) { if (Array.isArray(c)) return c; if (c.startsWith('rgb')) return c.slice(c.indexOf('(') + 1, c.indexOf(')')).split(',').slice(0, 3).map(Number); /* 6/12 : la sortie de melange() se re-mélange (le logo naissait brun) */ const h = c.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
  const melange = (a, b, t) => { const x = rvb(a), y = rvb(b); return 'rgb(' + x.map((v, i) => Math.round(v + (y[i] - v) * clamp01(t))).join(',') + ')'; };
  function degrade(arrets, t) { /* arrets : [[0,'#…'],[0.5,'#…'],[1,'#…']] */
    t = clamp01(t); for (let i = 1; i < arrets.length; i++) if (t <= arrets[i][0]) return melange(arrets[i - 1][1], arrets[i][1], (t - arrets[i - 1][0]) / Math.max(1e-6, arrets[i][0] - arrets[i - 1][0]));
    return melange(arrets[arrets.length - 1][1], arrets[arrets.length - 1][1], 0);
  }

  /* ---------- LE TEXTE EN BLOCS ----------
     blocs(texte, x, y, p, o) → la liste des blocs {x, y, p, i (signe), r (ligne -2..8), c (colonne), k (rang)} ; (x, y) = coin haut gauche de la
     case de la première capitale. o.espace : espacement en plus entre signes (en pixels de police) ; o.penche : penché comme le jeu (-11°),
     ligne de pixels par ligne de pixels (décalage pair : reste net). */
  function largeurTexte(texte, p, o) { o = o || {}; const n = Array.from(texte).length; return n ? n * 8 * p + (n - 1) * (o.espace || 0) * p - p : 0; }
  function blocs(texte, x, y, p, o) {
    o = o || {}; x = pair(x); y = pair(y);
    const L = [], signes = Array.from(texte), pas = (8 + (o.espace || 0)) * p;
    signes.forEach((s, i) => {
      const gl = POLICE[s] || POLICE[s.toUpperCase()] || POLICE['?'];
      const lignes = [];
      (gl.dessus || []).forEach((l, k) => lignes.push([k - (gl.dessus.length), l]));
      gl.l.forEach((l, k) => lignes.push([k, l]));
      (gl.dessous || []).forEach((l, k) => lignes.push([8 + k, l]));
      for (const [r, l] of lignes) for (let c = 0; c < 8; c++) if (l[c] === '#') {
        const dec = o.penche ? pair((6 - r) * p * PENTE) : 0;
        L.push({ x: x + i * pas + c * p + dec, y: y + r * p, p, i, r, c, s, k: L.length });
      }
    });
    return L;
  }
  /* dessine des blocs ; style(b) → {couleur, alpha, dx, dy, taille} ou null (bloc caché) */
  function peindre(g, L, style) {
    for (const b of L) {
      const s = typeof style === 'function' ? style(b) : style; if (!s) continue;
      const a = s.alpha == null ? 1 : s.alpha; if (a <= 0.002) continue;
      g.globalAlpha = Math.min(1, a); g.fillStyle = s.couleur || C.texte;
      const t = s.taille != null ? pair(s.taille) : b.p, d = (b.p - t) / 2;
      g.fillRect(pair(b.x + (s.dx || 0) + d), pair(b.y + (s.dy || 0) + d), t, t);
    }
    g.globalAlpha = 1;
  }
  /* ---------- LA LISIBILITÉ SUR LE JEU (6/12, nuit) ----------
     Tout texte posé sur une image du jeu porte DEUX ombres, les mêmes partout :
       · l'OMBRE DURE, à la façon des jeux d'arcade : chaque bloc a son double d'encre, décalé en bas à droite d'un demi-pixel de police
         (pair, au moins 2 px) — le contour net qui détache la lettre d'un ciel blanc ;
       · l'OMBRE DOUCE : un nuage d'encre flou sous le texte (le texte rendu en encre, réduit ×8 puis ×24, reposé en « source-over ») — il
         assombrit le décor juste autour des lettres, sans bande ni cadre visibles.
     `peindreLisible(g, L, style)` fait les deux pour une liste de blocs ; `ombreDouce(g, dessin, force)` pour un dessin quelconque. */
  const OMBRE = { dure: 0.92, douce: 0.62, couleur: '#07050f' };
  function peindreDur(g, L, style) {
    peindre(g, L, b => { const st = typeof style === 'function' ? style(b) : style; if (!st) return null; const o = pair(Math.max(2, b.p / 2));
      return { couleur: OMBRE.couleur, alpha: (st.alpha == null ? 1 : st.alpha) * OMBRE.dure, dx: (st.dx || 0) + o, dy: (st.dy || 0) + o, taille: st.taille }; });
  }
  let couchesO = null;
  function ombreDouce(g, dessin, force) {
    if (!couchesO) couchesO = { a: new OffscreenCanvas(W, H), b: new OffscreenCanvas(W / 8, H / 8), c: new OffscreenCanvas(W / 24, H / 24) };
    const a = couchesO.a.getContext('2d'), b = couchesO.b.getContext('2d'), c = couchesO.c.getContext('2d');
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.globalAlpha = 1; a.clearRect(0, 0, W, H); dessin(a);
    a.globalCompositeOperation = 'source-in'; a.fillStyle = OMBRE.couleur; a.fillRect(0, 0, W, H); a.globalCompositeOperation = 'source-over';
    b.clearRect(0, 0, W / 8, H / 8); b.imageSmoothingEnabled = true; b.imageSmoothingQuality = 'high'; b.drawImage(couchesO.a, 0, 0, W / 8, H / 8);
    c.clearRect(0, 0, W / 24, H / 24); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(couchesO.b, 0, 0, W / 24, H / 24);
    g.save(); g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    const k = (force == null ? 1 : force) * OMBRE.douce;
    g.globalAlpha = clamp01(k); g.drawImage(couchesO.c, 0, 0, W, H); g.drawImage(couchesO.c, 0, 0, W, H);
    g.globalAlpha = clamp01(k * 0.9); g.drawImage(couchesO.b, 0, 0, W, H);
    g.restore();
  }
  function peindreLisible(g, L, style, force) {
    if (force !== 0) ombreDouce(g, a => peindre(a, L, style), force);
    peindreDur(g, L, style); peindre(g, L, style);
  }

  /* l'EXTRUSION : la tranche des lettres vers le bas à droite (comme le logo du jeu), par couches de 2 px, plus sombre en profondeur */
  function extruder(g, L, profondeur, couleurs, alpha) {
    const n = Math.max(0, Math.round(profondeur / 2));
    for (let k = n; k >= 1; k--) {
      g.globalAlpha = alpha == null ? 1 : alpha;
      g.fillStyle = degrade([[0, couleurs[0]], [1, couleurs[1]]], k / Math.max(1, n));
      for (const b of L) g.fillRect(b.x + 2 * k, b.y + 2 * k, b.p, b.p);
    }
    g.globalAlpha = 1;
  }

  /* ---------- LA LUEUR (halo des néons du graphisme), sans shadowBlur ----------
     ⚠ shadowBlur en mode « lighter » casse la toile dans Chrome sans fenêtre (piège de ch7, 6/12). On fait le halo à la main : la couche est
     réduite deux fois (lissage du navigateur = moyenne), puis agrandie et AJOUTÉE. Coût : deux petites copies par image. */
  let couches = null;
  function lueur(g, dessin, force, etendue) {
    if (!couches) couches = { a: new OffscreenCanvas(W, H), b: new OffscreenCanvas(W / 8, H / 8), c: new OffscreenCanvas(W / 24, H / 24) };
    const a = couches.a.getContext('2d'), b = couches.b.getContext('2d'), c = couches.c.getContext('2d');
    a.setTransform(1, 0, 0, 1, 0, 0); a.globalCompositeOperation = 'source-over'; a.globalAlpha = 1; a.clearRect(0, 0, W, H); dessin(a);
    b.clearRect(0, 0, W / 8, H / 8); b.imageSmoothingEnabled = true; b.imageSmoothingQuality = 'high'; b.drawImage(couches.a, 0, 0, W / 8, H / 8);
    c.clearRect(0, 0, W / 24, H / 24); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(couches.b, 0, 0, W / 24, H / 24);
    g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.globalAlpha = clamp01(force * 0.9); g.drawImage(couches.b, 0, 0, W, H);
    g.globalAlpha = clamp01(force * (etendue == null ? 1 : etendue)); g.drawImage(couches.c, 0, 0, W, H);
    g.restore();
  }

  /* ---------- LA LIVRÉE : trois traits (magenta, cyan, or) qui filent de gauche à droite ---------- */
  function livree(g, x, y, longueur, avance, o) {
    o = o || {}; const e = o.epaisseur || 4, ecart = o.ecart || 4, couleurs = o.couleurs || LIVREE;
    couleurs.forEach((col, k) => {
      const t = clamp01((avance - k * 0.08) / (1 - 0.16));             /* les trois traits se suivent de peu */
      const d = o.retrait != null ? clamp01((o.retrait - k * 0.08) / (1 - 0.16)) : 0;
      const a = pair(x + longueur * d), b = pair(x + longueur * t);
      if (b > a) { const yy = pair(y + k * (e + ecart));
        if (o.ombre !== false) { g.globalAlpha = OMBRE.dure; g.fillStyle = OMBRE.couleur; g.fillRect(a + 2, yy + 2, b - a, e); g.globalAlpha = 1; }
        g.fillStyle = col; g.fillRect(a, yy, b - a, e); }
    });
  }

  /* =================================== LES COMPOSANTS =================================== */

  /* 1. LE TITRE DE CHAPITRE (1 s = 60 images), posé SUR le premier plan filmé du chapitre : « 2 · LE JEU » sur une ligne, en grand (p12),
        penché comme le jeu, le « 2 · » en or ; un balayage de 5 images allume les blocs (chacun naît blanc puis prend sa couleur) : tout est lisible
        à l'image 6 ; la livrée file dessous ; sortie (16 dernières images) : les lignes de blocs partent à droite, en accélérant.
        r = {numero:2, titre:'LE JEU', duree:60, couleur} — x et ligne existent mais ne servent pas : la place est commune aux sept chapitres.
        Au plus 18 signes en tout (« 2 · » compris), pour tenir dans la zone sûre. */
  function titreChapitre(g, f, r) {
    const D = r.duree || 60, p = r.p || G.tailles.grand;
    /* le format commun (verdict de la chef, 6/12) : « 2 · LE JEU », le numéro sans zéro devant, sur UNE ligne ; le numéro et le point en or.
       La place est FIXE (G.titreChapitre : en haut à gauche, dans la marge) : ne pas la changer d'un chapitre à l'autre */
    const num = String(r.numero == null ? '' : r.numero).replace(/^0+(?=\d)/, '');
    const x = r.x != null ? r.x : G.titreChapitre.x, yT = r.ligne != null ? r.ligne - 7 * p : G.titreChapitre.haut, base = yT + 7 * p;
    /* « 2 · » serré à l'œil : 6p d'encre à encre de part et d'autre du point, comme l'espace entre deux mots du titre */
    const encre = L => L.length ? [Math.min(...L.map(b => b.x)), Math.max(...L.map(b => b.x + b.p))] : [x, x];
    const LN = [];
    if (num) { const A = blocs(num, x, yT, p, { penche: true }); LN.push(...A);
      const P0 = blocs('·', 0, yT, p, { penche: true }), dP = encre(A)[1] + 6 * p - encre(P0)[0];
      LN.push(...P0.map(b => Object.assign(b, { x: pair(b.x + dP) }))); }
    const T0 = blocs(r.titre || '', 0, yT, p, { penche: true }), dT = num ? encre(LN)[1] + 6 * p - encre(T0)[0] : x;
    const LT = T0.map(b => Object.assign(b, { x: pair(b.x + dT) })), ln = num ? encre(LN)[1] + 6 * p - x : 0;
    const lt = ln + largeurTexte(r.titre || '', p) + 2 * p, sortieA = D - 16;
    const style = (L, couleur, debut, duree) => b => {
      const n = Math.max(1, L.length ? Math.max(...L.map(u => u.x)) - x : 1);
      const naissance = debut + duree * ((b.x - x) / n) + (b.r + 2) * 0.12;   /* le balayage, à peine en biais : tout est lisible à l'image 6 */
      const age = f - naissance; if (age < 0) return null;
      const sortie = f - sortieA - (b.r + 2) * 0.9; let dx = 0, alpha = 1;
      if (sortie > 0) { const t = clamp01(sortie / 12); dx = E.entree(t) * 900; alpha = 1 - E.entree(t); }
      return { couleur: age < 2 ? C.blanc : age < 6 ? melange(C.blanc, couleur, (age - 2) / 4) : couleur, alpha, dx };
    };
    const coulT = r.couleur || C.texte;
    ombreDouce(g, a => { peindre(a, LT, style(LT, coulT, 0, 5)); peindre(a, LN, style(LN, C.or, 0, 5)); }, 1);
    peindreDur(g, LT, style(LT, coulT, 0, 5)); peindreDur(g, LN, style(LN, C.or, 0, 5));
    lueur(g, a => { peindre(a, LT, style(LT, coulT, 0, 5)); peindre(a, LN, style(LN, C.or, 0, 5)); }, 0.55, 0.8);
    peindre(g, LN, style(LN, C.or, 0, 5));
    peindre(g, LT, style(LT, coulT, 0, 5));
    livree(g, x, base + 3 * p, lt, entre(f, 2, 16, E.sortie), { retrait: entre(f, sortieA + 2, D - 2, E.entree), epaisseur: 4, ecart: 4 });
  }

  /* 2. LE CARTON (plein écran) : un mot et un chiffre, rien d'autre. Entrée en GLITCH très bref (couleurs séparées, tranches décalées),
        le chiffre frappe en rouge avec un léger dépassement, puis tout se tient immobile ; sortie franche (coupe sur le temps) ou fondu court.
        r = {mot:'GALÈRE', chiffre:'1', duree:72, couleur:C.rougeNeon, fond:'jeu'|'plat'|false, assombrir:0.5, sortie:'coupe'|'fondu'} */
  function carton(g, f, r) {
    const D = r.duree || 72, pm = r.p || G.tailles.grand, pc = r.pChiffre || G.tailles.ecran;
    /* le fond : par défaut LE JEU assombri (verdict du 6/12 : « le jeu d'abord ») ; 'plat' (ou true) : l'encre pleine ; false : rien */
    const plat = r.fond === 'plat' || r.fond === true, assombri = r.fond == null || r.fond === 'jeu';
    if (assombri) { const a = (r.assombrir == null ? 0.5 : r.assombrir) * (r.sortie === 'fondu' ? 1 - entre(f, D - 10, D, E.entree) : 1);
      g.globalAlpha = a; g.fillStyle = C.encre0; g.fillRect(0, 0, W, H);
      const v = g.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, W * 0.62); v.addColorStop(0, 'rgba(7,5,15,0)'); v.addColorStop(1, 'rgba(7,5,15,0.6)'); g.fillStyle = v; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    if (plat) { g.fillStyle = C.encre0; g.fillRect(0, 0, W, H);
      const v = g.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, W * 0.62); v.addColorStop(0, 'rgba(39,32,70,0.55)'); v.addColorStop(1, 'rgba(7,5,15,0)'); g.fillStyle = v; g.fillRect(0, 0, W, H); }
    const mot = r.mot || '', ch = r.chiffre || '';
    const lm = largeurTexte(mot, pm), lc = largeurTexte(ch, pc), esp = ch ? 6 * pm : 0, total = lm + esp + lc;
    const x0 = pair((W - total) / 2), base = pair(H / 2 + 7 * pc / 2);
    const LM = blocs(mot, x0, base - 7 * pm, pm), LC = blocs(ch, x0 + lm + esp, base - 7 * pc, pc);
    const fin = r.sortie === 'fondu' ? 1 - entre(f, D - 10, D, E.entree) : 1;
    const coul = r.couleur || C.rougeNeon;
    /* le glitch : 7 images, des tranches horizontales décalées et trois couleurs séparées */
    const gl = f < 7 ? 1 - f / 7 : 0;
    if (gl > 0) {
      g.save(); g.globalCompositeOperation = 'lighter';
      [[C.magenta, -1], [C.cyan, 1]].forEach(([col, s]) => peindre(g, LM, b => ({ couleur: col, alpha: 0.85 * gl, dx: s * pair(18 * gl) + pair((hasard(f, b.y, 3) - 0.5) * 60 * gl) })));
      g.restore();
    }
    const stM = b => ({ couleur: f < 3 ? C.blanc : C.texte, alpha: fin * clamp01(f / 2), dx: gl ? pair((hasard(f, b.y >> 4, 7) - 0.5) * 40 * gl) : 0 });
    if (!plat) peindreLisible(g, LM, stM); else peindre(g, LM, stM);
    /* le chiffre frappe à l'image 5 : il naît grand et blanc, se pose en 10 images avec un dépassement */
    const tc = f - 5;
    if (tc >= 0) {
      const t = clamp01(tc / 10), echelle = 1 + 0.35 * (1 - E.ressort(t));
      const cx = x0 + lm + esp + lc / 2, cy = base - 7 * pc / 2;
      const coulC = tc < 2 ? C.blanc : melange(C.blanc, coul, clamp01((tc - 2) / 6));
      if (!plat) { const stC = b => ({ couleur: '#fff', alpha: fin, dx: (b.x + b.p / 2 - cx) * (echelle - 1), dy: (b.y + b.p / 2 - cy) * (echelle - 1), taille: b.p * echelle });
        ombreDouce(g, a => peindre(a, LC, stC), 1); peindreDur(g, LC, stC); }
      lueur(g, a => peindre(a, LC, b => ({ couleur: coul, alpha: fin, dx: (b.x + b.p / 2 - cx) * (echelle - 1), dy: (b.y + b.p / 2 - cy) * (echelle - 1), taille: b.p * echelle })), 0.9 * fin, 1);
      peindre(g, LC, b => ({ couleur: coulC, alpha: fin, dx: (b.x + b.p / 2 - cx) * (echelle - 1), dy: (b.y + b.p / 2 - cy) * (echelle - 1), taille: b.p * echelle }));
    }
    if (r.sortie === 'fondu' && fin < 1 && plat) { g.globalAlpha = 1 - fin; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  }

  /* 3. LE TEXTE QUI S'ÉCRIT : un signe toutes les `cadence` images, chacun naît blanc ; un curseur bloc qui clignote au rythme du jeu (16/16),
        disparaît 40 images après la fin ; sortie (facultative) : effacé à l'envers, deux fois plus vite.
        r = {texte, x, ligne, p:6, cle:false, couleur, cadence:2, debutSortie, penche}
        Verdict du 6/12 : la phrase est ENTIÈRE en 0,5 s au plus (la cadence se resserre seule), puis tient au moins 1,5 s (debutSortie ≥ 120) ;
        42 px (au moins 36) ; une phrase-clé (RESTER HUMAIN.) prend `cle: true` : 56 px (au moins 48). */
  function texteQuiSEcrit(g, f, r) {
    const p = r.p || (r.cle ? G.tailles.titre : G.tailles.texte), cad = Math.min(r.cadence || 2, 30 / Math.max(1, Array.from(r.texte || '').length)), x = r.x != null ? r.x : G.gauche, base = r.ligne != null ? r.ligne : G.ligneBas;
    const signes = Array.from(r.texte || ''), L = blocs(r.texte || '', x, base - 7 * p, p, { penche: r.penche });
    let n = Math.min(signes.length, Math.floor(f / cad) + 1);
    if (r.debutSortie != null && f >= r.debutSortie) n = Math.max(0, signes.length - Math.floor((f - r.debutSortie) * 2 / cad));
    const coul = r.couleur || C.texte;
    peindreLisible(g, L, b => { if (b.i >= n) return null; const age = f - b.i * cad; return { couleur: r.debutSortie == null || f < r.debutSortie ? (age < 2 ? C.blanc : age < 5 ? melange(C.blanc, coul, (age - 2) / 3) : coul) : coul }; });
    const finEcrit = signes.length * cad;
    const sort = r.debutSortie != null && f >= r.debutSortie;
    if (sort ? n > 0 : (f < finEcrit || (f < finEcrit + 40 && Math.floor((f - finEcrit) / 16) % 2 === 0))) {
      const cx = pair(x + Math.min(n, signes.length) * 8 * p), cy = base - 7 * p;
      const o = pair(Math.max(2, p / 2)); g.globalAlpha = OMBRE.dure; g.fillStyle = OMBRE.couleur; g.fillRect(cx + o, cy + o, pair(p * 6), 7 * p); g.globalAlpha = 1;
      g.fillStyle = r.couleurCurseur || C.magenta; g.fillRect(cx, cy, pair(p * 6), 7 * p);
    }
  }

  /* 4. LE COMPTEUR : des chiffres qui défilent comme un compteur mécanique, sur des données image par image.
        r = {valeur: f => nombre (les VRAIES données de la course montrée), chiffres:2, x, ligne, p:12, etiquette:'PALIER', couleur,
             seuils:[[30, C.or]] (couleur au-delà d'une valeur), but:30 (« → 30 » en petit après les chiffres), roulement:6 (images pour qu'un chiffre passe au suivant), aligne:'gauche'|'droite'}
        Un chiffre qui change monte en `roulement` images (sortie douce) et ÉCLATE (blanc puis sa couleur) ; un chiffre qui change plus vite
        que le roulement saute sans rouler (lisible à chaque image). `format: n => chaîne` pour un chrono (« 1:23.4 ») : seuls les chiffres roulent. */
  function compteur(g, f, r) {
    const p = r.p || G.tailles.grand, nch = r.chiffres || 2, rl = r.roulement != null ? r.roulement : r.format ? 0 : 6;   /* un chrono ne roule pas : ses chiffres changent net, comme un vrai */
    const v = Math.round(r.valeur(f)), avant = Math.round(r.valeur(Math.max(0, f - rl)));
    const txt = r.format ? n => r.format(n) : n => String(Math.max(0, n)).padStart(nch, '0');
    const etq = r.etiquette ? r.etiquette + ' ' : '';
    const pe = r.pEtiquette || Math.max(6, pair(p / 2));
    const le = etq ? largeurTexte(etq, pe) + 2 * pe : 0, lc = (r.format ? r.format(0).length : nch) * 8 * p - p;
    let x = r.x != null ? r.x : G.gauche; if (r.aligne === 'droite') x = (r.x != null ? r.x : G.droite) - le - lc;
    const base = r.ligne != null ? r.ligne : G.ligneBas;
    let coul = r.couleur || C.texte; for (const [s, c] of (r.seuils || [])) if (v >= s) coul = c;
    if (etq) peindreLisible(g, blocs(etq, x, base - 7 * pe, pe), { couleur: r.couleurEtiquette || C.lavande });
    const xc = pair(x + le), cases = txt(v), casesAvant = txt(avant), nc = cases.length;
    const signe = (d, k) => txt(Math.round(r.valeur(Math.max(0, f - d))))[k];
    const ops = []; let brille = 0;
    for (let k = 0; k < nc; k++) {
      /* depuis quand ce chiffre a-t-il sa valeur actuelle ? (on remonte les données ; elles sont pures) ; et combien de temps avait duré la
         précédente : un chiffre qui change plus vite que le roulement ne roule plus (il saute, avec son éclat) — sinon deux chiffres à moitié
         passés se lisent comme un troisième signe */
      if (!/[0-9]/.test(cases[k])) { const L = blocs(cases[k], xc + k * 8 * p, base - 7 * p, p); ops.push((a, dur) => (dur ? peindreDur : peindre)(a, L, { couleur: coul })); continue; }
      let depuis = rl + 1; for (let d = 1; d <= rl; d++) { if (signe(d, k) !== cases[k]) { depuis = d; break; } }
      let duree = 99; if (depuis <= rl) { for (let d = depuis + 1; d <= depuis + rl; d++) { if (signe(d, k) !== signe(depuis, k)) { duree = d - depuis; break; } } }
      const rlk = Math.min(rl, duree), roule = depuis <= rl && rlk >= 3 && depuis < rlk;
      const ancien = roule ? signe(depuis, k) : cases[k];
      const t = roule ? E.sortie(depuis / rlk) : 1;
      const cx = xc + k * 8 * p, cy = base - 7 * p;
      /* le passage en deux temps, sans jamais deux chiffres à la fois : l'ancien monte et s'éteint (première moitié), le nouveau arrive d'en
         dessous et s'allume (seconde moitié) — une image arrêtée montre toujours UN chiffre lisible ; la lueur suit exactement ce qui est dessiné */
      const eclat = depuis <= rl ? clamp01(1 - depuis / (rl + 4)) : 0; brille = Math.max(brille, eclat);
      const L = t < 0.5 ? blocs(ancien, cx, cy - pair(t * 2 * 3 * p), p) : blocs(cases[k], cx, cy + pair((1 - t) * 2 * 3 * p), p);
      const st = t < 0.5 ? { couleur: coul, alpha: 1 - 2 * t } : { couleur: eclat > 0 ? melange(coul, C.blanc, eclat) : coul, alpha: t < 1 ? 2 * t - 1 : 1 };
      ops.push((a, dur) => { a.save(); a.beginPath(); a.rect(cx, cy - 5 * p, 7 * p + (dur ? pair(Math.max(2, p / 2)) : 0), 17 * p); a.clip(); (dur ? peindreDur : peindre)(a, L, st); a.restore(); });
    }
    ombreDouce(g, a => ops.forEach(o => o(a)), 1); ops.forEach(o => o(g, true));
    if (brille > 0) lueur(g, a => ops.forEach(o => o(a)), 0.6 * brille, 0.6);
    ops.forEach(o => o(g));
    /* le but (« → 30 »), petit, après les chiffres, sur la même ligne de base : un seul compteur, pas deux (contrôle de la chef, 6/12) */
    if (r.but != null) { const Lb = blocs('→ ' + r.but, pair(xc + nc * 8 * p - p + 5 * pe), base - 7 * pe, pe); peindreLisible(g, Lb, { couleur: r.couleurEtiquette || C.lavande }); }
  }

  /* 5. LE LIEU (nom de la map, en bas à gauche, 1 s) : un trait cyan pousse, le nom se découvre derrière lui ; sortie : le nom se replie
        vers la gauche, le trait se rétracte.  r = {nom:'PICS DE JADE', duree:60, x, ligne, p:6, couleur, couleurTrait} */
  function lieu(g, f, r) {
    const D = r.duree || 60, p = r.p || G.tailles.texte, x = r.x != null ? r.x : G.gauche, base = r.ligne != null ? r.ligne : G.ligneBas;
    const L = blocs(r.nom || '', x + 6 * p, base - 7 * p, p), l = largeurTexte(r.nom || '', p);
    const ouvre = entre(f, 0, 16, E.sortie), ferme = entre(f, D - 14, D, E.entree);
    const bord = pair(x + 6 * p + (l + 2 * p) * ouvre - (l + 2 * p) * ferme * 0), gaucheMasque = pair(x + 6 * p + (l + 2 * p) * ferme);
    /* le trait vertical, à gauche du nom : il pousse de bas en haut, puis s'écrase */
    const ht = pair(7 * p * entre(f, 0, 10, E.sortie) * (1 - ferme));
    const stL = b => ({ couleur: r.couleur || C.texte, dx: -pair((1 - ouvre) * 4 * p) }), lt = pair(Math.max(2, p / 2) * 2), o = pair(Math.max(2, p / 2));
    ombreDouce(g, a => { a.fillStyle = '#fff'; a.fillRect(pair(x), base - ht, lt, ht); a.save(); a.beginPath(); a.rect(gaucheMasque, base - 8 * p, Math.max(0, bord - gaucheMasque), 9 * p); a.clip(); peindre(a, L, stL); a.restore(); }, 1);
    g.globalAlpha = OMBRE.dure; g.fillStyle = OMBRE.couleur; g.fillRect(pair(x) + o, base - ht + o, lt, ht); g.globalAlpha = 1;
    g.fillStyle = r.couleurTrait || C.cyan; g.fillRect(pair(x), base - ht, lt, ht);
    g.save(); g.beginPath(); g.rect(gaucheMasque, base - 8 * p, Math.max(0, bord - gaucheMasque) + o, 9 * p + o); g.clip();
    peindreDur(g, L, stL); g.restore();
    g.save(); g.beginPath(); g.rect(gaucheMasque, base - 8 * p, Math.max(0, bord - gaucheMasque), 9 * p); g.clip();
    peindre(g, L, stL);
    g.restore();
  }

  /* 6. LA MENTION (petit texte en coin, discret) : r = {texte:'PALIER 30', coin:'bd'|'bg'|'hd'|'hg', duree, p:6, couleur} */
  function mention(g, f, r) {
    const D = r.duree || 120, p = r.p || G.tailles.mention, l = largeurTexte(r.texte || '', p), coin = r.coin || 'bd';
    const x = coin[1] === 'd' ? G.droite - l : G.gauche, base = coin[0] === 'b' ? G.ligneBas : G.ligneHaut;
    const a = entre(f, 0, 14, E.sortie) * (1 - entre(f, D - 12, D, E.entree));
    peindreLisible(g, blocs(r.texte || '', x, base - 7 * p, p), { couleur: r.couleur || C.lavande, alpha: 0.92 * a, dy: pair((1 - a) * 8) }, a);
  }

  /* 7. LE FLASH : blanc chaud, monte en 2 images, retombe en exponentielle.  r = {duree:24, couleur, force:1} */
  function flash(g, f, r) {
    r = r || {}; const D = r.duree || 24, F = r.force == null ? 1 : r.force;
    const a = f < 2 ? (f + 1) / 3 : Math.pow(2, -8 * (f - 2) / Math.max(1, D - 2));
    if (f >= D) return;
    g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = clamp01(a * F); g.fillStyle = r.couleur || '#fff7ee'; g.fillRect(0, 0, W, H); g.restore();
  }

  /* 8. LE LOGO CASH CAR, pixel or extrudé (le logo du jeu : CASH en or, CAR de l'or au magenta, penché, la tranche dorée, la livrée dessous).
        blocsLogo(o) → la liste des blocs, pour qui veut les allumer un par un (ch7 : r.apparition(bloc, f) → 0..1) ;
        logo(g, f, r) : r = {p:24, cx, cy, entree:'chaleur'|'aucune', apparition, sousTitre, reflet:true, duree}
        Entrée « chaleur » : le métal naît blanc et refroidit vers l'or en 30 images pendant que la tranche se creuse ; un reflet passe à 40. */
  const OR_CASH = [[0, '#fffdf2'], [0.28, '#ffe9a0'], [0.52, '#ffc400'], [0.74, '#b06c05'], [0.96, '#ffe9a0'], [1, '#ffe9a0']];
  const OR_CAR = [[0, '#fff3c0'], [0.4, '#ffd75e'], [0.72, '#ff8a3d'], [1, '#ff3ec8']];
  function blocsLogo(o) {
    o = o || {}; const p = o.p || 24, ecartMots = 2 * p * 4 / 4 * 4 / 4;
    const lc = largeurTexte('CASH', p), lr = largeurTexte('CAR', p), total = lc + 3 * p + lr;
    const cx = o.cx != null ? o.cx : W / 2, cy = o.cy != null ? o.cy : H / 2;
    const x0 = pair(cx - total / 2), y0 = pair(cy - 7 * p / 2);
    const A = blocs('CASH', x0, y0, p, { penche: true }).map(b => Object.assign(b, { mot: 0, couleur: degrade(OR_CASH, (b.r + 0.5) / 7) }));
    const B = blocs('CAR', x0 + lc + 3 * p, y0, p, { penche: true }).map(b => Object.assign(b, { mot: 1, couleur: degrade(OR_CAR, (b.r + 0.5) / 7) }));
    const L = A.concat(B); L.forEach((b, k) => { b.k = k; }); L.cadre = { x: x0, y: y0, largeur: total, hauteur: 7 * p, p }; void ecartMots;
    return L;
  }
  function logo(g, f, r) {
    r = r || {}; const p = r.p || 24, L = blocsLogo(r), Q = L.cadre;
    const chaleur = r.entree === 'aucune' ? 0 : 1 - entre(f, 0, 30, E.sortie);
    const prof = pair(p * 0.75 * (r.entree === 'aucune' ? 1 : entre(f, 0, 18, E.ressort)));
    const vis = b => r.apparition ? clamp01(r.apparition(b, f)) : 1;
    /* l'ombre douce sous le logo (posé sur le jeu, il doit se détacher d'un ciel clair) */
    if (r.ombre !== false) ombreDouce(g, a => peindre(a, L, b => ({ couleur: '#fff', alpha: vis(b), dx: prof / 2, dy: prof / 2 })), 1.1);
    /* la tranche : brun doré profond, plus sombre au fond */
    const n = Math.round(prof / 2);
    for (let k = n; k >= 1; k--) { const col = degrade([[0, '#8a4a00'], [1, '#2a1200']], k / Math.max(1, n));
      for (const b of L) { const a = vis(b); if (a <= 0) continue; g.globalAlpha = a; g.fillStyle = col; g.fillRect(b.x + 2 * k, b.y + 2 * k, b.p, b.p); } }
    g.globalAlpha = 1;
    /* le halo or, puis la face */
    lueur(g, a => peindre(a, L, b => ({ couleur: b.couleur, alpha: vis(b) })), 0.35 + 0.65 * chaleur, 0.9);
    peindre(g, L, b => ({ couleur: chaleur > 0 ? melange(b.couleur, '#fffdf4', chaleur) : b.couleur, alpha: vis(b) }));
    /* le reflet : une bande claire penchée qui traverse le logo, une fois */
    const tr = r.reflet === false ? -1 : entre(f, 40, 70, E.glisse);
    if (tr > 0 && tr < 1) {
      const xr = Q.x - 200 + (Q.largeur + 400) * tr;
      peindre(g, L, b => { const d = Math.abs(b.x + (b.y - Q.y) * PENTE - xr); return d < 3 * p ? { couleur: '#ffffff', alpha: vis(b) * 0.75 * (1 - d / (3 * p)) } : null; });
    }
    /* la livrée dessous, et le sous-titre (le nom du collectif) */
    if (r.livree !== false) livree(g, Q.x + pair(p * 0.5), Q.y + Q.hauteur + 2 * p, Q.largeur - p, entre(f, 8, 30, E.sortie), { epaisseur: pair(p / 4), ecart: pair(p / 4) });
    if (r.sousTitre) {
      const ps = r.pSousTitre || 6, ls = largeurTexte(r.sousTitre, ps, { espace: 1 });
      peindreLisible(g, blocs(r.sousTitre, pair(W / 2 - ls / 2), Q.y + Q.hauteur + 6 * p, ps, { espace: 1 }), { couleur: C.lavande, alpha: entre(f, 12, 30, E.sortie) }, entre(f, 12, 30, E.sortie));
    }
  }

  /* 9. LE MOT (un mot isolé qui claque, ex. « NON. ») : il frappe grand et blanc, se pose en 8 images ; r = {texte, x, ligne, p:12, couleur, centre} */
  function mot(g, f, r) {
    const p = r.p || G.tailles.grand, l = largeurTexte(r.texte || '', p);
    const x = r.centre ? pair(W / 2 - l / 2) : (r.x != null ? r.x : G.gauche), base = r.ligne != null ? r.ligne : pair(H / 2 + 7 * p / 2);
    const L = blocs(r.texte || '', x, base - 7 * p, p, { penche: r.penche });
    const t = clamp01(f / 8), ech = 1 + 0.25 * (1 - E.ressort(t)), cx = x + l / 2, cy = base - 7 * p / 2;
    const coul = r.couleur || C.texte, c = f < 2 ? C.blanc : melange(C.blanc, coul, clamp01((f - 2) / 6));
    const st = b => ({ couleur: c, dx: (b.x + b.p / 2 - cx) * (ech - 1), dy: (b.y + b.p / 2 - cy) * (ech - 1), taille: b.p * ech, alpha: r.alpha == null ? 1 : r.alpha });
    if (r.assombrir) { g.globalAlpha = clamp01(r.assombrir) * clamp01(f / 3); g.fillStyle = C.encre0; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
    const gl = r.glitch === false ? 0 : f < 6 ? 1 - f / 6 : 0;
    if (gl > 0) { g.save(); g.globalCompositeOperation = 'lighter';
      [[C.magenta, -1], [C.cyan, 1]].forEach(([col, sg]) => peindre(g, L, b => Object.assign(st(b), { couleur: col, alpha: 0.8 * gl, dx: st(b).dx + sg * pair(14 * gl) + pair((hasard(f, b.y, 5) - 0.5) * 40 * gl) })));
      g.restore(); }
    if (r.ombre !== false) { ombreDouce(g, a => peindre(a, L, st), 1); peindreDur(g, L, st); }
    lueur(g, a => peindre(a, L, st), 0.5, 0.8); peindre(g, L, st);
  }

  /* 10. L'ÉTIQUETTE au-dessus d'une voiture (« GÉN. 0 ») : un petit cartouche d'encre, le texte, une pointe vers le point visé ; elle suit
         le point image par image (les positions à l'écran du studio : images.json, `ecran`). r = {texte, x, y (le point visé), p:6, couleur,
         fond:C.encre1, debut, duree} ; entrée : la pointe d'abord, puis le cartouche qui s'ouvre en largeur. */
  function etiquette(g, f, r) {
    const p = r.p || G.tailles.mention, l = largeurTexte(r.texte || '', p), D = r.duree || 1e9;
    const a = entre(f, 0, 10, E.sortie) * (1 - entre(f, D - 8, D, E.entree)); if (a <= 0) return;
    const h = 7 * p + 4 * p, w = l + 4 * p, x0 = pair(r.x - w / 2), y0 = pair(r.y - 4 * p - h), ouvre = entre(f, 3, 12, E.sortie);
    g.save(); g.globalAlpha = a;
    g.fillStyle = r.couleur || C.cyan; for (let k = 0; k < 2; k++) g.fillRect(pair(r.x) - 2 * (2 - k), y0 + h + 2 * k, 4 * (2 - k), 2);
    const wo = pair(w * ouvre), xo = pair(r.x - wo / 2);
    g.fillStyle = r.fond || C.encre1; g.globalAlpha = a * 0.82; g.fillRect(xo, y0, wo, h);
    g.globalAlpha = a; g.fillStyle = r.couleur || C.cyan; g.fillRect(xo, y0 + h - 2, wo, 2);
    g.beginPath(); g.rect(xo, y0, wo, h); g.clip();
    peindre(g, blocs(r.texte || '', x0 + 2 * p, y0 + 2 * p, p), { couleur: r.couleurTexte || C.texte });
    g.restore();
  }

  /* 11. LA BARRE (vie, jauge) : des segments pairs, la part pleine suit la donnée image par image ; ce qui vient d'être perdu reste blanc
         un instant puis s'efface (comme une barre de vie de jeu de combat). r = {valeur: f => 0..1, x, ligne, largeur:480, hauteur:24,
         segments:24, couleur, couleurBas (sous 25 %), etiquette} */
  function barre(g, f, r) {
    const w = pair(r.largeur || 480), h = pair(r.hauteur || 24), n = r.segments || 24, x = r.x != null ? r.x : G.gauche, base = r.ligne != null ? r.ligne : G.ligneBas;
    const v = clamp01(r.valeur(f)), avant = clamp01(Math.max(...[6, 12, 18].map(d => r.valeur(Math.max(0, f - d)))));
    const pas = w / n, s = pair(pas) - 2, y = base - h;
    if (r.etiquette) peindreLisible(g, blocs(r.etiquette, x, y - 12 - 7 * 6, 6), { couleur: C.lavande });
    ombreDouce(g, a => { a.fillStyle = '#fff'; a.fillRect(x, y, w, h); }, 1);
    g.globalAlpha = OMBRE.dure; g.fillStyle = OMBRE.couleur; g.fillRect(pair(x) - 2, y - 2, w + 6, h + 6); g.globalAlpha = 1;
    const coul = v < 0.25 ? (r.couleurBas || C.rougeNeon) : (r.couleur || C.vert);
    for (let k = 0; k < n; k++) { const xk = pair(x + k * pas), u = (k + 1) / n;
      g.fillStyle = C.encre2; g.fillRect(xk, y, s, h);
      if (u <= v + 1e-9) { g.fillStyle = coul; g.fillRect(xk, y, s, h); }
      else if (u <= avant + 1e-9) { g.fillStyle = C.blanc; g.globalAlpha = 0.85; g.fillRect(xk, y, s, h); g.globalAlpha = 1; } }
  }

  racine.CHARTE = { C, LIVREE, G, E, bezier, entre, hasard, melange, degrade, pair, PENTE,
    blocs, largeurTexte, peindre, peindreLisible, ombreDouce, OMBRE, extruder, lueur, livree,
    titreChapitre, carton, texteQuiSEcrit, compteur, lieu, mention, flash, logo, blocsLogo, mot, etiquette, barre };
})(self);
