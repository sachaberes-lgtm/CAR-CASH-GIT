/* ===== VIDÉO PORTFOLIO : L'ÉTALONNAGE COMMUN (6/12/2026, charte-son : « contraste, néons qui brillent, noirs profonds ; la même pour tous ») =====
   UNE fonction, appliquée à chaque image de film (jamais au graphisme de la charte, posé APRÈS l'étalonnage) par l'encodeur commun.
   Elle existe en trois formes qui donnent le même résultat (contrôlé par essai/etalonnage-controle) :
     · etalonner(r,g,b)        en JS, la référence (valeurs d'affichage 0..1, comme le canvas du jeu) ;
     · GLSL_ETALONNAGE         le même calcul dans le shader de l'encodeur ;
     · cube(33)                la table 3D au format .cube (DaVinci, ffmpeg lut3d) pour qui voudrait l'appliquer ailleurs.
   La LUEUR (halo des néons, spatiale) n'est pas dans la table : elle se fait dans l'encodeur, avant la courbe, en lumière linéaire.
   Les réglages chiffrés sont dans reglages.json (« etalonnage ») ; on ne les change pas chapitre par chapitre.
   Les étapes, sur les valeurs d'affichage (sRGB du canvas, envoyées telles quelles en BT.709 comme le fait tout lecteur) :
     1. noirs : v ← max(0, v − noir) / (1 − noir)            les gris sombres du ciel de nuit deviennent du vrai noir ;
     2. contraste en S autour du pivot, pied et épaule doux      les néons ne s'écrasent pas en blanc ;
     3. saturation « vibrance » : plus forte sur les couleurs encore ternes, presque nulle sur les néons déjà purs (pas d'aplats) ;
     4. teinte des ombres froide (violet) et des hautes lumières chaudes (or), très légère : la palette du jeu ; nulle sur le noir pur et
        sur le blanc pur (le noir reste noir). */
(function (racine) {
  'use strict';
  function fabrique(P) {
    P = P || {};
    const NOIR = P.noir != null ? P.noir : 0.03, CONTRASTE = P.contraste != null ? P.contraste : 1.18, PIVOT = P.pivot != null ? P.pivot : 0.42,
      VIBRANCE = P.vibrance != null ? P.vibrance : 0.22,
      OMBRE = P.ombre || [0.010, -0.004, 0.018], LUMIERE = P.lumiere || [0.010, 0.003, -0.010];
    const KR = 0.2126, KG = 0.7152, KB = 0.0722;
    /* courbe en S : deux arcs de puissance qui se raccordent au pivot ; pente nulle en 0 et en 1 (pied et épaule doux : les néons ne s'écrasent
       pas en aplat blanc, les noirs se posent sans marche) */
    function courbe(v) {
      let o;
      if (v <= PIVOT) { const a = v / PIVOT; o = PIVOT * Math.pow(a, CONTRASTE); }
      else { const a = (1 - v) / (1 - PIVOT); o = 1 - (1 - PIVOT) * Math.pow(a, CONTRASTE); }
      return o;
    }
    function etalonner(r, g, b) {
      /* (6/12, signalé par le studio) bornée à [0, 1] AVANT la courbe : au-dessus de 1 (film + lueur), (1 − v) est négatif, la puissance
         donne NaN et le pixel sort NOIR (taches noires sur les explosions et les rubans de nitro) */
      let c = [r, g, b].map(v => Math.min(1, Math.max(0, (v - NOIR) / (1 - NOIR))));
      c = c.map(courbe);
      const y = KR * c[0] + KG * c[1] + KB * c[2];
      const mx = Math.max(c[0], c[1], c[2]), mn = Math.min(c[0], c[1], c[2]);
      const sat = mx > 1e-5 ? (mx - mn) / mx : 0;
      const k = 1 + VIBRANCE * (1 - sat) * (1 - sat);
      c = c.map(v => y + (v - y) * k);
      const yc = Math.min(1, y), tOmbre = 6.75 * yc * (1 - yc) * (1 - yc), tLum = 6.75 * (1 - yc) * yc * yc;
      c = c.map((v, i) => v + OMBRE[i] * tOmbre + LUMIERE[i] * tLum);
      return c.map(v => Math.min(1, Math.max(0, v)));
    }
    const f = x => { const s = (+x).toFixed(6); return s.includes('.') ? s : s + '.0'; };
    const GLSL = `
const float E_NOIR=${f(NOIR)}, E_CONTRASTE=${f(CONTRASTE)}, E_PIVOT=${f(PIVOT)}, E_VIBRANCE=${f(VIBRANCE)};
const vec3 E_OMBRE=vec3(${OMBRE.map(f).join(',')}), E_LUMIERE=vec3(${LUMIERE.map(f).join(',')});
float eCourbe(float v){
  float o;
  if(v<=E_PIVOT){ o=E_PIVOT*pow(v/E_PIVOT,E_CONTRASTE); }
  else { o=1.0-(1.0-E_PIVOT)*pow((1.0-v)/(1.0-E_PIVOT),E_CONTRASTE); }
  return o;
}
vec3 etalonner(vec3 c){
  c=clamp((c-vec3(E_NOIR))/(1.0-E_NOIR),0.0,1.0); /* (6/12) borné avant la courbe : au-dessus de 1, pow(négatif) = NaN = noir */
  c=vec3(eCourbe(c.r),eCourbe(c.g),eCourbe(c.b));
  float y=dot(c,vec3(0.2126,0.7152,0.0722));
  float mx=max(c.r,max(c.g,c.b)), mn=min(c.r,min(c.g,c.b));
  float sat= mx>1e-5 ? (mx-mn)/mx : 0.0;
  float k=1.0+E_VIBRANCE*(1.0-sat)*(1.0-sat);
  c=vec3(y)+(c-vec3(y))*k;
  float yc=min(1.0,y);
  c+=E_OMBRE*(6.75*yc*(1.0-yc)*(1.0-yc))+E_LUMIERE*(6.75*(1.0-yc)*yc*yc);
  return clamp(c,0.0,1.0);
}
`;
    /* la table 3D (.cube) : rouge varie le plus vite, comme le veut le format */
    function cube(n) {
      n = n || 33;
      const L = ['TITLE "CASH CAR video portfolio - etalonnage commun"', 'LUT_3D_SIZE ' + n, 'DOMAIN_MIN 0.0 0.0 0.0', 'DOMAIN_MAX 1.0 1.0 1.0'];
      for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) for (let r = 0; r < n; r++) {
        const o = etalonner(r / (n - 1), g / (n - 1), b / (n - 1));
        L.push(o.map(v => v.toFixed(6)).join(' '));
      }
      return L.join('\n') + '\n';
    }
    return { etalonner, GLSL, cube, courbe, parametres: { NOIR, CONTRASTE, PIVOT, VIBRANCE, OMBRE, LUMIERE } };
  }
  const M = { fabrique };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = M;
    /* node etalonnage.js --cube [33] > etalonnage.cube : la table 3D des réglages communs (pas gardée dans git : elle se refait) */
    if (require.main === module && process.argv[2] === '--cube') process.stdout.write(fabrique(require('./reglages.json').etalonnage).cube(+(process.argv[3] || 33)));
  } else racine.ETALONNAGE = M;
})(typeof self !== 'undefined' ? self : this);
