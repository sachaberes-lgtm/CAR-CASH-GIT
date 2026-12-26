/* LA PISTE EN TRANCHES (2026-09-27, passe perf iPhone) — MESURÉ : la piste ENTIÈRE (~9 000 m, un point par mètre) partait au GPU à chaque
   image, ~560 000 triangles sur les ~750 000 de l'image, et aucun tri possible : une seule sphère englobante pour 9 km de ruban, elle est
   TOUJOURS dans le champ. Chaque maillage de la piste est désormais bâti ENTIER comme avant (mêmes sommets, mêmes couleurs, mêmes UV, mêmes
   trous, normales calculées sur l'ensemble — donc identiques aux coutures), puis DÉCOUPÉ en tranches de `PISTE_CH` points : chaque tranche
   a sa sphère, et le tri par champ de vision de three jette ce qu'on ne voit pas. Un triangle va à la tranche de son plus petit point ; la
   rangée frontière est DUPLIQUÉE (mêmes flottants des deux côtés : zéro fissure). Les matières restent PARTAGÉES par toutes les tranches.
   `att` : {nom:[Float32Array,taille]} · `idx` : l'index complet · `lay` : la disposition des sommets (blocs de rangées) · `o` : {ombre, ordre, marge}
   (`marge` : les traits néon s'ÉLARGISSENT au loin dans le vertex shader — voir traitMat — la sphère prend de quoi les couvrir).
   AU-DELÀ DU BROUILLARD, UNE TRANCHE MAIGRE (`o.loin`). Passé `scene.fog.far` en PROFONDEUR de vue (c'est elle que lit le fog de three, pas
   la distance), le fog vaut exactement 1 : le bitume et la peinture sortent à la couleur PURE du brouillard — grain, stries, couleurs par
   sommet, reflets n'y comptent plus. Seule la SILHOUETTE reste, et le bitume la garde à l'identique avec ses deux seules colonnes de BORD
   (la dalle est plate en travers : même surface, mêmes rangées — 5 fois moins de triangles). La peinture centrale s'efface (du brouillard
   posé sur du brouillard). MESURÉ (images figées, tri contre témoin) : 0 pixel de différence. ⚠ `PISTE_PAS` (une rangée sur N) maigrirait
   aussi les rails, les flancs et la nappe, mais les cordes déplacent la silhouette lointaine de quelques pixels (20 à 130 px sur 740 000,
   mesuré à 4) : laissé à 1, ces trois-là n'ont pas de tranche maigre.
   `o.loin` : {blocs, pr (sommets par rangée et par bloc), cols (colonnes gardées)} · 0 = rien au loin · absent = pas de LOD.
   Bascule par tranche, à chaque rendu (`pisteLoin`, appelée par scene.onBeforeRender). */
/* (2026-10-24, passe perf, 2e tour) DES TRANCHES DE 1 200 POINTS (600 avant). Chaque tranche visible coûte CINQ appels de dessin (bitume, flancs, rail,
   lueur additive, ligne) : 9 à 15 tranches visibles = 45 à 75 appels pour la seule route, sur 160-220. MESURÉ (banc processeur ×4, mêmes pistes
   `pistegraine=777`, 4 relevés par map) : rendu de la scène crypto 14,5 → 10,4 ms, forêt 20,2 → 9,8, nuages 16,3 → 10,8, jade 12,8 → 9,9, ville 8,3 → 7,7 ;
   la boucle forêt 66 → 39 ms, nuages 71 → 49. L'image ne change pas (le découpage ne sert qu'au tri par le champ de vision). `?tranche=600` = avant. */
/* (2026-11-05, passe perf mobile 2, C3 : budgets de rendu par palier) `?c3=0` = tout comme avant. Trois leviers, tous INVISIBLES à l'image ou presque, jamais au palier 2 :
   (1) `pisteCh` : des tranches plus COURTES au téléphone ancien/moyen (le tri proche/moyen/loin se fait par tranche : une tranche de 1 200 points entière dès que son bout le plus
   proche est à moins de 400 m traînait des centaines de mètres de bitume en pleine finesse) ; (2) `railMoy` : les rails et nappes néon prennent aussi la tranche moyenne
   (une rangée sur 4 au-delà de 400 m) ; (3) `pieceArr` (boucle-4) : les pièces derrière la caisse. */
const C3_ON=!/[?&]c3=0\b/.test(location.search);try{Object.assign(PAL.B,{pisteCh:[720,900,1200],railMoy:[1,1,0],pieceArr:[150,240,1e9]});}catch(e){}
const PISTE_CH=Math.max(100,+((/[?&]tranche=(\d+)/.exec(location.search)||[])[1])||(C3_ON?PAL.b('pisteCh',1200):1200)),PISTE_PAS=1,PISTE_LOD=[]; // `?tranche=n` : la taille des tranches (banc)
const TEINTE9={c:null,n:0}; // (chasse aux gels) la teinte du bitume par (point, colonne) — ne dépend pas de la piste : voir buildTrack
function sphere9(g){ // (2026-09-28, chasse aux gels) computeBoundingSphere de three r128 recopié sur le tableau brut (même boîte, même centre
  // (min+max)×0,5, même plus grand carré de distance par Math.max, même racine) : mêmes flottants, sans Vector3 ni getX par sommet
  const a=g.attributes.position.array,n=a.length;let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
  for(let k=0;k<n;k+=3){const x=a[k],y=a[k+1],z=a[k+2];if(x<x0)x0=x;if(y<y0)y0=y;if(z<z0)z0=z;if(x>x1)x1=x;if(y>y1)y1=y;if(z>z1)z1=z;}
  const S=g.boundingSphere||(g.boundingSphere=new THREE.Sphere()),c=S.center;
  if(x1<x0||y1<y0||z1<z0)c.set(0,0,0);else c.set((x0+x1)*.5,(y0+y1)*.5,(z0+z1)*.5);
  const cx=c.x,cy=c.y,cz=c.z;let m=0;
  for(let k=0;k<n;k+=3){const dx=cx-a[k],dy=cy-a[k+1],dz=cz-a[k+2];m=Math.max(m,dx*dx+dy*dy+dz*dz);}
  S.radius=Math.sqrt(m);
}
/* ===== LES BORNES RAPIDES (2026-11-13, ios-aide : la grande vitesse) =====
   À grande vitesse le pré-bâti de la map d'en face doit tenir en ~13 s de route : son coût TOTAL se paie à chaque image (le script double au-dessus de
   400 km/h sur le 13 Pro). MESURÉ (profileur Chrome, pré-bâti d'une grotte à ~2 000 km/h, outils/banc-vitesse/prebati.cjs) : 166 ms par map dans
   computeBoundingBox / computeBoundingSphere de three (un getX et un Vector3 par sommet) — les sphères des tronçons de grotte (~89 ms), la boîte et la sphère
   de chaque tranche de route dans memLibere (~62 ms, sphère recalculée aussitôt par sphere9), les peaux des nuages (15 ms). bornes9 refait EXACTEMENT les
   calculs de three r128 sur le tableau brut — boîte : min/max par axe sur les sommets ; sphère : centre (min+max)×0,5 (0 si vide), plus grand carré de
   distance par Math.max, racine — donc les mêmes flottants. Seulement le cas simple (Float32Array non entrelacé, 3 composantes, sans morph) ; sinon three.
   Téléphone (ALLEGE). `?sans=bornes9` = three partout ; `?bornesverif=1` (banc) refait chaque calcul par three et compte les écarts : window.__bornesEcarts. */
var BORNES9_ON,BORNES9_VERIF; /* `var` : sans zone morte — memLibere et les nuages peuvent appeler bornes9 avant que ce morceau soit lu */
function bornesOn(){if(BORNES9_ON===undefined){try{BORNES9_ON=!!ALLEGE&&!/[?&]sans=bornes9\b/.test(location.search);BORNES9_VERIF=/[?&]bornesverif=1\b/.test(location.search);}catch(e){return false;}}return BORNES9_ON;} /* (ALLEGE pas encore posé : three, comme avant) */
function bornes9(g,bo,sp){ /* vrai : fait (bo : la boîte, sp : la sphère, recalculées) ; faux : à three de le faire */
  if(!(bo||sp)||!bornesOn())return false;
  const P=g.attributes&&g.attributes.position;
  if(!P||P.isInterleavedBufferAttribute||P.isGLBufferAttribute||P.itemSize!==3||P.normalized||!(P.array instanceof Float32Array)||P.array.length%3||(g.morphAttributes&&g.morphAttributes.position))return false;
  const a=P.array,n=a.length;let x0=Infinity,y0=Infinity,z0=Infinity,x1=-Infinity,y1=-Infinity,z1=-Infinity;
  for(let k=0;k<n;k+=3){const x=a[k],y=a[k+1],z=a[k+2];if(x<x0)x0=x;if(y<y0)y0=y;if(z<z0)z0=z;if(x>x1)x1=x;if(y>y1)y1=y;if(z>z1)z1=z;}
  if(bo){const B=g.boundingBox||(g.boundingBox=new THREE.Box3());B.min.set(x0,y0,z0);B.max.set(x1,y1,z1);}
  if(sp){const S=g.boundingSphere||(g.boundingSphere=new THREE.Sphere()),c=S.center;
    if(x1<x0||y1<y0||z1<z0)c.set(0,0,0);else c.set((x0+x1)*.5,(y0+y1)*.5,(z0+z1)*.5);
    const cx=c.x,cy=c.y,cz=c.z;let m=0;
    for(let k=0;k<n;k+=3){const dx=cx-a[k],dy=cy-a[k+1],dz=cz-a[k+2];m=Math.max(m,dx*dx+dy*dy+dz*dz);}
    S.radius=Math.sqrt(m);}
  if(BORNES9_VERIF)bornesVerif(g,bo,sp);
  return true;}
function bornesVerif(g,bo,sp){const V=window.__bornesEcarts||(window.__bornesEcarts={n:0,ecarts:0,ex:null});V.n++; /* (banc) la même chose par three, comparée au bit près */
  const q=new THREE.BufferGeometry();q.setAttribute('position',g.attributes.position);let ok=true;
  if(bo){q.computeBoundingBox();ok=ok&&q.boundingBox.min.equals(g.boundingBox.min)&&q.boundingBox.max.equals(g.boundingBox.max);}
  if(sp){q.computeBoundingSphere();ok=ok&&q.boundingSphere.center.equals(g.boundingSphere.center)&&q.boundingSphere.radius===g.boundingSphere.radius;}
  if(!ok){V.ecarts++;if(!V.ex)V.ex={sommets:g.attributes.position.count,bo:bo,sp:sp};}}
function pisteMaigre(att,c,lz,pas9){ // la tranche lointaine : mêmes attributs, une rangée sur PISTE_PAS (+ bords de tranche et de trou), colonnes choisies
  const r0=c*PISTE_CH,r1=Math.min((c+1)*PISTE_CH,NP-1),R=[],pas=pas9||PISTE_PAS;
  for(let r=r0;r<r1;r+=pas)R.push(r);R.push(r1);
  if(pas>1&&TROU)for(let r=r0+1;r<r1;r++)if(TROU[r]!==TROU[r-1]&&r%pas)R.push(r); // (la tranche MOYENNE) chaque bord de trou est une rangée : un quad ne chevauche jamais un trou
  R.sort((a,b)=>a-b);
  const nb=lz.blocs,pr=lz.pr,cols=lz.cols,nc=cols.length,nR=R.length,nv=nb*nR*nc,g=new THREE.BufferGeometry(),ix=[];
  for(const nm in att){const A=att[nm][0],sz=att[nm][1],B9=new Float32Array(nv*sz);let w=0;
    for(let b=0;b<nb;b++)for(let k=0;k<nR;k++)for(let j=0;j<nc;j++){const s0=((b*NP+R[k])*pr+cols[j])*sz;for(let q=0;q<sz;q++)B9[w++]=A[s0+q];}
    g.setAttribute(nm,new THREE.BufferAttribute(B9,sz));}
  for(let b=0;b<nb;b++){const inv=lz.inv&&lz.inv[b];for(let k=0;k<nR-1;k++){
    if(TROU&&TROU[R[k]])continue; // (LES TROUS) le vide entre deux segments de route : aucun triangle
    for(let j=0;j<nc-1;j++){const a2=(b*nR+k)*nc+j,b2=a2+1,c2=a2+nc,d2=c2+1;if(inv)ix.push(a2,b2,c2,b2,d2,c2);else ix.push(a2,c2,b2,b2,c2,d2);}}} // `inv` : le bloc retourné (voir BITUME)
  if(!ix.length)return null;
  g.setIndex(ix);sphere9(g);return g;
}
/* ===== LA TRANCHE MOYENNE (2026-10-24, passe perf iPhone — Sacha : « après quelques maps passées on arrive presque à 1 image/seconde ») =====
   MESURÉ (banc Chrome, triangles DESSINÉS par image) : la route seule fait 274 000 à 528 000 triangles selon la map, 50 à 70 % de l'image, et elle gonfle
   avec le niveau (72 000 → 400 000 entre la 1re et la 11e map) ; sur l'iPhone 13 Pro la course tombe de 60 à 7 i/s au niveau 9 (1,0-1,3 M de triangles).
   Le bitume a 11 colonnes × une rangée PAR MÈTRE ; une tranche (1 200 m) n'était maigre que TOUTE au-delà du brouillard — or le brouillard est à 2 à 9 km :
   quatre à huit tranches entières à l'écran. Sur TÉLÉPHONE, une tranche dont le point le plus proche est à plus de PISTE_MOY_D mètres de profondeur passe
   en MOYENNE : les mêmes 11 colonnes, une rangée sur PISTE_MOY (4 m), les bords de trou gardés — 4 fois moins de triangles de bitume. À 400 m un pas de
   4 m fait moins d'un vingtième de pixel en profondeur, la flèche d'un virage serré (R 110 m) 2 cm : l'image ne bouge pas. Sur l'ordinateur : rien ne
   change (règle d'or). `?pistemoy=0` = avant ; `dbgPiste()` compte les tranches moyennes. */
/* ===== LES RAILS AU LOIN, À CHAUD (2026-11-13, gpu-base : « ce que coûte une image ordinaire ») ===== Au palier RÉCENT (iPhone 12 et après) les rails néon et leur nappe n'ont PAS de tranche moyenne
   (`railMoy` 0 : ils restent entiers jusqu'au brouillard). MESURÉ (banc 390×844, ?tel=1, nuages en course) : 8 tranches visibles de chaque, 72 000 triangles de rails + 72 000 de nappe sur 630 000, et
   10 appels. Quand iOS dit SERIOUS ou CRITICAL (`gpuChaud()`), une tranche dont le point le plus proche est à plus de PISTE_MOY_D de profondeur prend sa tranche moyenne (une rangée sur PISTE_MOY,
   comme le bitume) : à 400 m une rangée de 4 m fait moins d'un pixel en profondeur ; la flèche d'un virage serré déplace le trait de quelques centimètres. Rien au frais, rien sur l'ordinateur ;
   la tranche maigre au-delà du brouillard reste comme avant (absente au palier 2). `?sans=railchaud` = comme avant. */
/* ===== LES RAILS AU LOIN, EN PERMANENCE (24/12/2026, session fluidité : « à image égale, donc moins de chauffe ») ===== la tranche moyenne des rails et de leur nappe est bâtie de toute
   façon (`moChaud`, moteur/depart-avance.js) mais n'était dessinée qu'à SERIOUS : c'est quand le téléphone est encore froid qu'il faut l'empêcher de chauffer. Même règle que le
   bitume, même distance (PISTE_MOY_D), même fenêtre par l'abscisse là où la route se replie : rails et bitume d'une tranche ont désormais les mêmes points, froid ou chaud.
   COMPTÉ (outils/banc-fluidite/ab.cjs, 13 Pro simulé, même image avant / après, médiane de trois) : nuages et Jade −28 800 triangles, canyon, ville, grotte,
   volcan et Paris −14 400 ; image identique (0 à 2 niveaux, le témoin en fait autant ; canyon : 0,004 % des pixels, 4 niveaux au plus). SAUF L'ORBITE (pisteOrbOn) : sur son ruban torsadé le rail moyen coupait
   les virages et laissait deux petites taches (1 426 pixels au-delà de 8 niveaux) — là, seulement à chaud, comme avant. Téléphone seulement ; `?sans=railloin` = seulement à chaud, comme avant ; `dbgGpuChaud({loin:0|1})` en direct. */
let RAIL_LOIN=ALLEGE&&!/[?&]sans=[^&]*\brailloin\b/.test(location.search);
window.dbgGpuChaud=function(o){o=o||{};if(o.rail!=null)RAIL_CHAUD=!!o.rail;if(o.loin!=null)RAIL_LOIN=!!o.loin&&ALLEGE;if(o.nu!=null)NU_CHAUD=!!o.nu;if(o.force!=null)GPU_CHAUD_F=o.force; /* (banc) les allègements à chaud allumés/éteints ; force : true/false = l'état chaud imposé, null = le capteur */
  return {chaud:gpuChaud(),rail:RAIL_CHAUD,loin:RAIL_LOIN,nu:NU_CHAUD,force:GPU_CHAUD_F};};
let GPU_CHAUD_F=null;
function gpuChaud(){if(GPU_CHAUD_F!=null)return !!GPU_CHAUD_F;try{return TEL_NATIF&&MOB_S.capteur&&MOB_S.thermo>=2;}catch(e){return false;}} /* l'état thermique d'iOS (capteur) : serious ou critical — comme cyDetPose (canyon-relief.js) */
let RAIL_CHAUD=ALLEGE&&!/[?&]sans=[^&]*\brailchaud\b/.test(location.search);
const PISTE_MOY=(ALLEGE&&!/[?&]pistemoy=0\b/.test(location.search))?4:0, /* (2026-11-05, jury RND-28 : ALLEGE et non TEL_NATIF — le téléphone en navigateur aussi) */ PISTE_MOY_D=400;
/* ===== LA TRANCHE MOYENNE PAR L'ABSCISSE (2026-11-13, passe téléphone des nouvelles maps — Sacha : « l'optimisation de la nouvelle map de la même manière qu'elle
   est actuellement sur mobile ») =====
   MESURÉ (banc, édition téléphone, triangles DESSINÉS, 3 graines × 14 points, une fois la course partie) : la grotte en étages (v1585) montre jusqu'à 6 tranches de
   bitume en pleine finesse (288 000 triangles) là où celle d'avant en montrait 1 à 3 (96 000-240 000) — médiane 409 000 contre 312 000. La cause : la route SE REPLIE
   sur elle-même (étages, colimaçon, spirale) ; une tranche de 720 à 1 200 m repliée a une sphère englobante qui avale la caméra, donc « le point le plus proche à plus de
   400 m » n'est jamais vrai : la règle de la tranche moyenne ne joue plus. Sur TÉLÉPHONE, dans la grotte, une tranche passe AUSSI en moyenne quand elle est TOUT ENTIÈRE
   à plus de PISTE_MOYS.av mètres DE ROUTE devant la caisse, ou tout entière à plus de PISTE_MOYS.ar derrière : la tranche où l'on roule reste fine, la suivante le devient
   260 m avant qu'on y entre. La moyenne garde les 11 colonnes et une rangée sur 4 m (flèche d'un virage de 110 m : 2 cm). Après : médiane 317 000, bitume en pointe 96 000.
   Sur l'ordinateur : rien (PISTE_MOY y vaut 0). `?pistemoys=0` = avant ; `dbgPiste().parAbscisse` compte ces tranches. Jade Alléluia et les nuages en parcours (même cause,
   même gain mesuré) : à ajouter à pisteMoysOn quand leurs routes seront publiées. Canyon et orbite : mesurés, le bitume n'y dépasse pas. */
const PISTE_MOYS=(PISTE_MOY>1&&!/[?&]pistemoys=0\b/.test(location.search))?{av:260,ar:70,n:0}:null;
/* ===== LA VILLE AUSSI (2026-11-14, optimiseur de la ville — Sacha : « aussi peu lourd que ce qu'on a actuellement ») =====
   MESURÉ (banc-maps gen, ?tel=1, Crypto City graines 2 et 5) : la ville calme (sa grande spirale du palier 0 repasse sous elle-même) a la même maladie que la
   grotte : aucune tranche de bitume ne passait plus en moyenne (bitume entier 296-303 k triangles contre 144-204 k avant, toute la scène 621-633 k contre 370-498 k).
   Même remède, sur téléphone seulement, pour la ville et Crypto City (pas la vitrée) ; l'ordinateur ne change pas (PISTE_MOY y vaut 0). `?sans=villemoys` = avant. */
const VILLE_MOYS=!/[?&]sans=[^&]*\bvillemoys\b/.test(location.search);
function pisteMoysOn(){const c=LVL.cur;return !!(PISTE_MOYS&&started&&c&&(c.piste==='grotte'||(VILLE_MOYS&&c.id==='ville'&&(c.carte==='ville'||c.carte==='crypto'))||(ORB_LODS.moys&&pisteOrbOn()))&&NP>1&&L>0);}
/* ===== LA PROFONDEUR VRAIE DES TRANCHES DE L'ORBITE (2026-11-15, passe d'optimisation de l'espace — Sacha : « aussi peu lourd que ce qu'on a actuellement ») =====
   MESURÉ (outils/banc-routes/cout-scene-ab.cjs, graines 2-4, les trois planètes, scène bâtie au départ) : l'orbite v7 tourne bien plus (179 °/km au palier 0, une spirale de 450°),
   ses tranches de 1 200 m sont COURBÉES et repliées sous la caméra : leur sphère englobante l'avale, et une tranche qui passe SOUS ou DERRIÈRE l'œil, même à 2 km, a une
   profondeur de vue négative : « le point le plus proche à plus de 400 m » n'est plus jamais vrai.
   Résultat : 6 à 10 tranches de traits de l'autoroute en pleine finesse à l'ordinateur (2 sur main : +50 à +100 k triangles), 2 à 5 tranches de bitume entières au téléphone
   (1 sur main, le reste en moyenne : +120 à +170 k). Ici, SUR L'ORBITE SEULEMENT, on relève les POINTS DE ROUTE de la tranche (un sur ORB_LODS.pas), moins une marge
   qui couvre la largeur de la dalle et l'écart entre deux points relevés : la tranche moyenne (400 m) se décide sur la DISTANCE de son point le plus proche (la taille à l'écran),
   le brouillard sur sa PROFONDEUR (comme three la brume) — jamais moins que ce que donnait la sphère : la même règle, juste exacte.
   Et au téléphone l'orbite prend aussi LA TRANCHE MOYENNE PAR L'ABSCISSE de la grotte (la route s'y replie de même). `?orblod=0` / `?orbmoys=0` : sans l'un ou l'autre ; les autres maps : rien ne change. */
const ORB_LODS={on:!/[?&]orblod=0(&|$)/.test(location.search),moys:!/[?&]orbmoys=0(&|$)/.test(location.search),pas:20,vu:new Map(),lib:[],pris:[]}; /* lib / pris : les paires [profondeur, distance] réutilisées d'une image à l'autre (zéro allocation) */
function pisteOrbOn(){const c=LVL.cur;return !!(started&&c&&c.id==='espace'&&ORB_FACE&&esp5On()&&NP>1&&L>0&&pts.length===NP);}
function pisteOrbProf(E,px,py,pz,fx,fy,fz){ /* la tranche par ses points de route : [profondeur de vue la plus faible, distance la plus faible], moins la marge (ROAD_HALF + 12 m + la moitié du pas) — gardé pour l'image (une tranche partage ses points avec les autres couches) */
  const k=E.a*65536+E.b,v=ORB_LODS.vu.get(k);if(v!==undefined)return v;const P=ORB_LODS.pas,a=Math.max(0,E.a|0),b=Math.min(NP-1,E.b|0);let m=Infinity,m2=Infinity;
  for(let i=a;;i+=P){const j=i>b?b:i,q=pts[j],dx=q.x-px,dy=q.y-py,dz=q.z-pz,d=dx*fx+dy*fy+dz*fz,d2=dx*dx+dy*dy+dz*dz;if(d<m)m=d;if(d2<m2)m2=d2;if(j===b)break;}
  const mg=ROAD_HALF+12+P/2,o=ORB_LODS.lib.length?ORB_LODS.lib.pop():[0,0];o[0]=m-mg;o[1]=Math.sqrt(m2)-mg;ORB_LODS.pris.push(o);ORB_LODS.vu.set(k,o);return o;}
/* ===== L'HORIZON COURT (2026-11-19, astuces-chauffe — Sacha : « des techniques de triche […] Si ça peut alléger le jeu, on le fait ») — À MONTRER À SACHA =====
   MESURÉ (outils/banc-astuces/sonde.cjs, canyon, processeur ×4) : 23 des ~37 appels de dessin de la route vont à des tranches à PLUS DE 1,6 km (et 34 appels de décor).
   Au-delà de HZ.d mètres de profondeur de vue, une tranche ne garde que la SILHOUETTE de son bitume (la tranche maigre, la même que passé le brouillard) :
   plus de rails néon, de nappe, de flancs, de traits ni de motifs. MESURÉ (image figée, même image avec / sans, 12 clichés) : canyon −14 appels et −108 000 triangles
   par image (−24 %) — la route lointaine du canyon était dessinée DERRIÈRE les falaises ; nuages −1,5 appel, ville −0,6. Photos avant/après : les pixels qui changent
   (0,01 à 0,16 %) sont ceux des effets animés (anneau, pluie), pas la route. En principe visible au loin sur une map ouverte la nuit (néons au-delà de 1,5 km) : à montrer.
   `?sans=horizon` = comme avant ; `?horizon=1200` : la distance (1 500 m par défaut).
   Téléphone seulement (ALLEGE) ; l'ordinateur ne change jamais. `dbgHorizon(on, d)` : bascule en direct (banc). */
const HZ={on:ALLEGE&&!/[?&]sans=[^&]*\bhorizon\b/.test(location.search),chaud:false,
  d:+((/[?&]horizon=(\d+)/.exec(location.search)||[])[1])||1500,n:0};
window.dbgHorizon=function(on,d){if(on!=null)HZ.on=!!on&&ALLEGE;if(d)HZ.d=+d;return {on:HZ.on,chaud:HZ.chaud,d:HZ.d,tranches:HZ.n};};
function pisteLoin(cam){ // chaque tranche : entière de près, moyenne au-delà de PISTE_MOY_D (téléphone), maigre (ou absente) quand elle est TOUTE au-delà du brouillard
  if(!PISTE_LOD.length)return;
  if(PISTE_TEMOIN||PISTE_SANSLOIN){for(const E of PISTE_LOD){E.loin=false;E.et=0;E.hi.visible=true;if(E.lo)E.lo.visible=false;if(E.mo)E.mo.visible=false;}return;}
  const f=scene.fog,far=f&&f.isFog?f.far:Infinity,e=cam.matrixWorld.elements,ch9=RAIL_CHAUD&&((RAIL_LOIN&&!pisteOrbOn())||gpuChaud());
  const il=1/Math.hypot(e[8],e[9],e[10]),fx=-e[8]*il,fy=-e[9]*il,fz=-e[10]*il,px=e[12],py=e[13],pz=e[14];
  const orb9=ORB_LODS.on&&pisteOrbOn();if(orb9){ORB_LODS.vu.clear();while(ORB_LODS.pris.length)ORB_LODS.lib.push(ORB_LODS.pris.pop());}
  const hz9=HZ.on||(HZ.chaud&&gpuChaud());HZ.n=0;
  let iA=0,iB=-1,nS=0;if(pisteMoysOn()){const k9=(NP-1)/L;iA=(s-PISTE_MOYS.ar)*k9;iB=(s+PISTE_MOYS.av)*k9;} /* (LA TRANCHE MOYENNE PAR L'ABSCISSE) la fenêtre fine, en indices de points */
  for(let i=0;i<PISTE_LOD.length;i++){const E=PISTE_LOD[i],c=E.s.center;
    let p9=(c.x-px)*fx+(c.y-py)*fy+(c.z-pz)*fz-E.s.radius,pM=p9; // la profondeur de vue de son point le plus proche
    if(orb9&&E.a!=null&&E.b!=null&&E.b>E.a&&(p9<PISTE_MOY_D||p9-1<far)){const o9=pisteOrbProf(E,px,py,pz,fx,fy,fz);p9=Math.max(p9,o9[0]);pM=Math.max(p9,o9[1]);} /* (2026-11-15) L'ORBITE : ses points de route (voir ORB_LODS) — pM : la distance, pour la tranche moyenne */
    const hors9=iB>=0&&E.b!=null&&(E.a>iB||E.b<iA);
    let et=p9-1>=far?(E.chaud?(ch9&&E.mo&&!PISTE_SANSMOY?1:0):2):(E.mo&&!PISTE_SANSMOY&&(!E.chaud||ch9)&&(pM>=PISTE_MOY_D||hors9))?1:0; /* E.chaud : la tranche moyenne seulement à chaud (rails, nappe) ; pas de maigre — hors9 : LA TRANCHE MOYENNE PAR L'ABSCISSE (les rails et la nappe ne la suivent qu'à chaud, comme le reste de leur moyenne) */ // (1 m de garde au brouillard, comme avant)
    if(et===1&&hors9&&pM<PISTE_MOY_D)nS++;
    if(hz9&&p9>=HZ.d){et=E.lo?2:3;HZ.n++;} /* (L'HORIZON COURT) au loin, la silhouette du bitume seule (et = 3 : rien) */
    if(et===1&&E.rien&&(E.tr||RLOIN.on)&&pM>=E.rien)et=2; /* (2026-11-19, LES DESSINS DU LOIN, voir RLOIN) les motifs peints de la route : rien au-delà de PISTE_MOY_D ; (LES TRAITS DU LOIN, voir TLOIN) les traits et les îlots : au-delà de TLOIN.d */
    if(et!==E.et){E.et=et;E.loin=et===2;E.hi.visible=et===0;if(E.lo)E.lo.visible=et===2;if(E.mo)E.mo.visible=et===1;}}
  if(PISTE_MOYS)PISTE_MOYS.n=nS;
}
/* `dbgPiste(false)` : le TÉMOIN — tranches toutes entières et jamais triées, tous les plots envoyés, comme avant la passe. Sert à mesurer
   (et à comparer l'image) sur la MÊME image figée ; `dbgPiste(true,false)` : le tri sans les tranches maigres ; `dbgPiste()` rend l'état. */
let PISTE_TEMOIN=false,PISTE_SANSLOIN=false,PISTE_SANSMOY=false; // (banc) dbgPiste(null,null,false) : sans les tranches moyennes, le reste tel quel
window.dbgPiste=function(on,loin,moy){if(loin!=null)PISTE_SANSLOIN=!loin;if(moy!=null)PISTE_SANSMOY=!moy;if(on!=null){PISTE_TEMOIN=!on;for(const m of trackMeshes)if(m.isMesh&&!m.isInstancedMesh&&m.matrixAutoUpdate===false&&m.geometry&&m.geometry.boundingSphere)m.frustumCulled=!PISTE_TEMOIN;}
  let n=0,m=0;for(const E of PISTE_LOD){if(E.loin)n++;else if(E.et===1)m++;}
  return {tri:!PISTE_TEMOIN,tranches:PISTE_LOD.length,auLoin:n,moyennes:m,pasMoyen:PISTE_MOY,parAbscisse:PISTE_MOYS?PISTE_MOYS.n:null};};
/* ===== LE BILAN DE LA ROUTE (2026-10-23, Sacha : « retravaille toutes les générations de routes… trop souvent tout droit ») =====
   (banc) dbgPisteBilan() mesure la piste courante ; dbgPisteBilan(n) en rebâtit n (newTrack, mêmes map et météo) et rend la moyenne.
   Cap = direction horizontale sur 20 m ; « droit » = rayon > 450 m ; « virage » = un changement de cap ≥ 25° d'un seul sens. */
function pisteBilan1(P,Lm){
  const pp=P||pts,LL=Lm||L,nn=pp.length,st=Math.max(1,Math.round(nn/Math.max(1,LL)*20)),pas=LL/(nn-1);const runs=[];let droit=0,run=0,maxRun=0,vir=0,cumul=0,sens=0,tot=0,serre=0;
  for(let i=st;i<nn-st;i+=st){const a=pp[i-st],b=pp[i],c=pp[i+st];
    const h1=Math.atan2(b.x-a.x,b.z-a.z),h2=Math.atan2(c.x-b.x,c.z-b.z);let d=h2-h1;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;
    const ds=pas*st,R=Math.abs(d)>1e-5?ds/Math.abs(d):1e9;tot+=ds;
    if(R>450){droit+=ds;run+=ds;if(run>maxRun)maxRun=run;}else{if(run>=250)runs.push(Math.round((tot-ds-run)/10)*10+'+'+Math.round(run));run=0;if(R<110)serre+=ds;}
    const sg=d>0?1:-1;if(Math.abs(d)>1e-4){if(sg===sens)cumul+=Math.abs(d);else{if(cumul>=25*Math.PI/180)vir++;cumul=Math.abs(d);sens=sg;}}}
  if(cumul>=25*Math.PI/180)vir++;
  const km=LL/1000;return {km:+km.toFixed(2),droit:+(100*droit/tot).toFixed(1),plusLongueDroite:Math.round(maxRun),virages_km:+(vir/km).toFixed(1),serre:+(100*serre/tot).toFixed(1),runs:runs};}
window.dbgGenBilan=function(n,graine0,carte,detail){const cur0=LVL.cur,TAB={nuages:()=>NIVEAUX[0],orage:()=>NIVEAUX[3],ville:()=>NIVEAUX[1],minuit:()=>NIVEAUX[4],espace:()=>NIVEAUX[2],jade:()=>NIV_JADE,banquise:()=>NIV_BANQ,canyon:()=>NIV_CANYON,dunes:()=>NIV_DUNES,grotte:()=>NIV_GROTTE,crypto:()=>NIV_CRYPTO,vitre:()=>NIV_VITRE};try{if(carte&&TAB[carte])LVL.cur=TAB[carte]();return dbgGenBilan1(n,graine0,detail);}finally{LVL.cur=cur0;}};
function dbgGenBilan1(n,graine0,detail){ /* la génération SEULE (sans décor ni mailles) : ~ms par piste, pour des centaines de graines. Mêmes générateurs que pisteRoute. */
  const rs=[];for(let k=0;k<(n||20);k++){const seed=((graine0|0)||12345)+k*7919,rnd=mulberry32(seed),c=LVL.cur,pi=c&&c.piste;
    const run=it=>{let r=it.next();while(!r.done)r=it.next();return r.value;};
    let ctrl=pi==='tuto'?genTuto():pi==='paris'?genParis():pi==='jade'?genJade(rnd,seed):pi==='canyon'?run(genCanyon(rnd)):pi==='dunes'?run(genDunes(rnd)):pi==='banquise'?genBanq(rnd):pi==='grotte'?run(genGrotte(rnd)):genCtrl(rnd,new THREE.Vector3(0,0,0),0);
    if(hautOn()){ctrl=pisteTordPropre(ctrl,seed|0).ctrl;}
    const cv=new THREE.CatmullRomCurve3(ctrl,false,'centripetal');cv.arcLengthDivisions=Math.max(200,ctrl.length*16);const Lm=cv.getLength(),N=Math.max(3000,Math.round(Lm));
    const P=[];for(let d=0;d<=N;d++)P.push(cv.getPointAt(d/N));{const b9=pisteBilan1(P,Lm);if(detail){b9.graine=seed;b9.plan=(pi==='banquise'&&BANQ.plan)?BANQ.plan.join(','):'';b9.marks=MODMARK.map(m=>(m.fig||'m')+'@'+Math.round(m.i0/Math.max(1,ctrl.length)*Lm/10)*10).join(',');}rs.push(b9);}}
  if(detail)return rs;
  const m={};for(const key of Object.keys(rs[0])){if(key==='runs'||key==='plan'||key==='graine')continue;m[key]=+(rs.reduce((a,x)=>a+x[key],0)/rs.length).toFixed(1);}m.n=rs.length;m.pire=Math.max.apply(null,rs.map(x=>x.plusLongueDroite));return m;};
/* (2026-11-05, LE DIRECTEUR DE RYTHME) dbgGenRoute(carte, graine, palier) : la génération SEULE d'une map, au palier voulu, comme pisteRoute la ferait — rend le dessin À PLAT
   (ctrl0), la route finale (ctrl, roulée par pisteTord quand la map se roule) et ses normales, les marques des modules, la fiche de rythme (rythmeMesure) et sa note.
   ⚠ BANC SEULEMENT : les générateurs écrivent leurs repères (FORET.Q, CY.Q, DN.Q…) — ne pas s'en servir pendant une course ni avec une piste bâtie d'avance à garder. */
window.dbgGenRoute=function(carte,graine,palier,o){o=o||{};const TAB={nuages:()=>NIVEAUX[0],orage:()=>NIVEAUX[3],ville:()=>NIVEAUX[1],minuit:()=>NIVEAUX[4],espace:()=>NIVEAUX[2],jade:()=>NIV_JADE,banquise:()=>NIV_BANQ,canyon:()=>NIV_CANYON,dunes:()=>NIV_DUNES,grotte:()=>NIV_GROTTE,crypto:()=>NIV_CRYPTO,vitree:()=>NIV_VITRE};
  const cur0=LVL.cur,eT0=engTier,pret0=SF.pret,rh0=ROAD_HALF,mm0=MODMARK.slice(),fm0=FILETMARK.slice(),tm0=TROUMARK.slice();let out=null;
  try{if(TAB[carte])LVL.cur=Object.assign({},TAB[carte](),{carte:carte,sansFin:1});engTier=palier|0;SF.pret=true;
    const seed=(graine|0)||12345,g9b=(VILLE_BANK.graine=seed),rnd=mulberry32(seed),c=LVL.cur,pi=c&&c.piste,run=it=>{let r=it.next();while(!r.done)r=it.next();return r.value;},t0=performance.now();
    MODMARK.length=0;FILETMARK.length=0;TROUMARK.length=0;
    let ctrl=pi==='jade'?genJade(rnd,seed):pi==='canyon'?run(genCanyon(rnd)):pi==='dunes'?run(genDunes(rnd)):pi==='banquise'?genBanq(rnd):pi==='grotte'?run(genGrotte(rnd)):genCtrl(rnd,new THREE.Vector3(0,0,0),0);
    const tGen=performance.now()-t0,ctrl0=ctrl.map(function(p){return [+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2)];}),marks0=MODMARK.map(function(m){return Object.assign({},m,{f:undefined});});
    let N=null,info=null,roule=false;const GRT9=grtTordOn();
    if(hautOn()||espTordOn()||GRT9){const h9=pisteTordPropre(ctrl,seed|0,GRT9?grtTordOpts():undefined);ctrl=h9.ctrl;N=h9.N;info=TORD.info;roule=true;}
    else if(pi==='dunes'&&DN.bankN)N=DN.bankN;else if(pi==='canyon'&&CY.murN&&CY_MUR.on)N=CY.murN;else if(pi==='jade'&&JADE.bankN)N=JADE.bankN;else if(VILLE_AME&&c&&c.id==='ville'&&!c.vitre&&VILLE_BANK.N&&VILLE_BANK.N.length===ctrl.length)N=VILLE_BANK.N; /* (2026-11-13) le dévers de la ville */
    const vP=vPalier(),rP=rayonPalier(),cible=rythmeCible(carte),fiche=rythmeMesure(ctrl.length===ctrl0.length?ctrl:ctrl0.map(function(a){return new THREE.Vector3(a[0],a[1],a[2]);}),{vP:vP,rP:rP,marks:marks0.some(function(m){return m&&(m.g||m.fig);})||ctrl.length!==ctrl0.length?marks0:MODMARK, /* (2026-11-07 soir) les marques du PLAN ; à défaut de figure dedans et si la route n'est pas roulée (les indices restent ceux du plan), les marques finales */spirMax:cible.spirMax,N:N,hors:info&&info.hors!=null?info.hors:undefined}); /* (LA RÈGLE v2) N : les normales de la route roulée → la part hors de l'endroit */
    out={carte:carte,piste:pi||'ctrl',graine:seed,palier:palier|0,vP:+vP.toFixed(1),rP:+rP.toFixed(1),lv:+lvPiste().toFixed(2),half:ROAD_HALF,ms:+tGen.toFixed(1),roule:roule,info:info,
      ctrl0:ctrl0,ctrl:ctrl.map(function(p){return [+p.x.toFixed(2),+p.y.toFixed(2),+p.z.toFixed(2)];}),N:N?N.map(function(v){return [+v.x.toFixed(3),+v.y.toFixed(3),+v.z.toFixed(3)];}):null,
      marks:marks0,marks1:MODMARK.map(function(m){return {i0:m.i0,i1:m.i1,fig:m.fig||null};}),fiche:fiche,note:rythmeNote(fiche,cible),cible:cible,rythme:RYTHME.der};
  }catch(e){out={erreur:String(e&&e.stack||e)};}
  finally{LVL.cur=cur0;engTier=eT0;SF.pret=pret0;ROAD_HALF=rh0;MODMARK.length=0;for(const m of mm0)MODMARK.push(m);FILETMARK.length=0;for(const m of fm0)FILETMARK.push(m);TROUMARK.length=0;for(const m of tm0)TROUMARK.push(m);}
  return out;};
window.dbgPisteBilan=function(n){if(!n)return pisteBilan1();const r=[];for(let k=0;k<n;k++){newTrack();r.push(pisteBilan1());}
  const m={};for(const key of Object.keys(r[0])){m[key]=+(r.reduce((a,x)=>a+x[key],0)/r.length).toFixed(1);}m.n=n;m.pire=Math.max.apply(null,r.map(x=>x.plusLongueDroite));return m;};
function* pisteTranches(att,lay,mat,o){ // lay : {blocs, pr (sommets par rangée), np (rangées par bloc), pas (points de piste par rangée)}
  // (l'index de chaque tranche est écrit DIRECTEMENT, bloc après bloc, rangée après rangée : le même ordre et le même motif de quads
  //  a,c,b · b,c,d que l'index complet d'origine — et zéro remappage, la reconstruction du portail n'a pas à le payer)
  const pr=lay.pr,np=lay.np,nq=pr-1,CHr=PISTE_CH/lay.pas,nC=Math.ceil((np-1)/CHr),noms=Object.keys(att);
  for(let c=0;c<nC;c++){if(c)yield; // (LE PRÉ-BÂTI) une tranche par pas
    const r0=c*CHr,r1=Math.min(np-1,(c+1)*CHr),nr=r1-r0+1,nv=lay.blocs*nr*pr; // segments r0..r1-1, rangées r0..r1 (la frontière est dupliquée)
    const ns=r1-r0;
    const li=nv>65535?new Uint32Array(ns*nq*6*lay.blocs):new Uint16Array(ns*nq*6*lay.blocs);let w=0;
    for(let b=0;b<lay.blocs;b++){const inv=lay.inv&&lay.inv[b];for(let k=r0;k<r1;k++){
      if(TROU&&TROU[k*lay.pas])continue; // (LES TROUS) le vide entre deux segments de route : aucun triangle (le ruban existe d'une ligne de pts à la suivante, sauf là)
      for(let j=0,a2=(b*nr+k-r0)*pr;j<nq;j++,a2++){const c2=a2+pr; // `inv` : le bloc retourné (sens inverse — voir BITUME)
        if(inv){li[w++]=a2;li[w++]=a2+1;li[w++]=c2;li[w++]=a2+1;li[w++]=c2+1;li[w++]=c2;}
        else{li[w++]=a2;li[w++]=c2;li[w++]=a2+1;li[w++]=a2+1;li[w++]=c2;li[w++]=c2+1;}}}}
    if(TROU&&!w)continue; // (LES TROUS) une tranche entièrement au-dessus du vide n'existe pas
    yield; // (2026-10-24) la tranche de 1 200 points en trois pas : l'index, les sommets, la tranche maigre
    const g=new THREE.BufferGeometry();
    for(const nm of noms){const A=att[nm][0],sz=att[nm][1],B9=new Float32Array(nv*sz);
      for(let b=0;b<lay.blocs;b++)B9.set(A.subarray((b*np+r0)*pr*sz,(b*np+r1+1)*pr*sz),b*nr*pr*sz);
      g.setAttribute(nm,new THREE.BufferAttribute(B9,sz));}
    g.setIndex(new THREE.BufferAttribute(w<li.length?li.subarray(0,w):li,1));
    if(bornes9(g,true,true))memLibere(g); /* (2026-11-13, LES BORNES RAPIDES) boîte et sphère d'un coup : memLibere n'a plus rien à calculer */
    else{memLibere(g); /* (2026-11-07, Perf 3 P1) la tranche de route est à elle seule : sa copie JavaScript part au GPU */
    sphere9(g);}if(o.marge)g.boundingSphere.radius+=o.marge; // (chasse aux gels) sphere9 = computeBoundingSphere, au flottant près
    const m=new THREE.Mesh(g,mat);if(o.nom)m.name=o.nom;if(o.ombre)m.receiveShadow=true;if(o.ordre)m.renderOrder=o.ordre;
    m.updateMatrix();m.matrixAutoUpdate=false; // sommets en coordonnées MONDE : la tranche ne bouge jamais
    trackMeshes.push(m); /* (LE PRÉ-BÂTI) elle entre dans la scène à l'installation (pisteInstalle) */
    if(o.loin===undefined&&!o.moChaud)continue;
    yield;
    let lo=null;const g2=o.loin?pisteMaigre(att,c,o.loin,o.loin.pas):null;
    if(g2){memLibere(g2);lo=new THREE.Mesh(g2,mat);if(o.nom)lo.name=o.nom+' maigre';lo.receiveShadow=m.receiveShadow;lo.renderOrder=m.renderOrder;lo.visible=false;lo.userData.maigre=true;
      lo.updateMatrix();lo.matrixAutoUpdate=false;trackMeshes.push(lo);}
    let mo=null; // (LA TRANCHE MOYENNE, téléphone) toutes les colonnes, une rangée sur PISTE_MOY
    if(PISTE_MOY>1&&(o.loin||o.moChaud)&&lay.pas===1){yield;const cols9=[];for(let j=0;j<lay.pr;j++)cols9.push(j);
      const g3=pisteMaigre(att,c,{blocs:lay.blocs,pr:lay.pr,cols:cols9,inv:lay.inv},PISTE_MOY);
      if(g3){memLibere(g3);mo=new THREE.Mesh(g3,mat);if(o.nom)mo.name=o.nom+' moyen';mo.receiveShadow=m.receiveShadow;mo.renderOrder=m.renderOrder;mo.visible=false;mo.userData.moyenne=true;
        mo.updateMatrix();mo.matrixAutoUpdate=false;trackMeshes.push(mo);}}
    PISTE_LOD.push({hi:m,lo,mo,s:g.boundingSphere,loin:false,et:0,chaud:!o.loin&&!!o.moChaud,a:r0*lay.pas,b:r1*lay.pas}); /* a, b : ses points de piste (LA TRANCHE MOYENNE PAR L'ABSCISSE) */
  }
}
/* LE PRÉ-BÂTI (2026-10-17, Léo : « la pause du passage est beaucoup trop longue » — le portail de cubes, 3e tour). MESURÉ (banc : téléphone
   simulé 390 × 844, processeur ×4) : au passage, newTrack bloquait le script 0,4 à 1,1 s d'un bloc — la ROUTE (génération, courbe, repères,
   bitume, flancs, rails, nappe, ligne : 0,2 à 0,45 s ; la génération du canyon seule jusqu'à 0,49 s) puis le DÉCOR (la jade 0,6 à 1,1 s, la
   forêt 0,25 à 0,5 s, le glacier ~0,2 s…). Or la map d'en face est connue D'AVANCE (portDest la tire pour la fenêtre du portail) : on la BÂTIT
   pendant qu'on roule vers le portail, quelques millisecondes par image, et au passage on l'ÉCHANGE.
   · LA ROUTE est un générateur, `pisteRoute` : le code de buildTrack tel quel, qui rend la main entre deux tranches (`yield`). Il travaille sur
     un état FANTÔME : le temps d'une tranche, l'état de la piste vivante (pts, T, Nn, B, L, NP, trous, filets, pads, plots, flaques, tremplins,
     trackMeshes et les tranches de rendu, les repères que pose la génération, l'épaisseur, la largeur… — la map choisie et le portail franchi
     aussi) est ÉCHANGÉ avec celui du travail (`prebEchange`), puis rendu : la course ne voit jamais la piste d'en face, et rien n'entre dans la
     scène avant le passage (`pisteInstalle` : l'ancienne route sort, la neuve entre, dans l'ordre où elle a été bâtie). Les tirages `rnd()`
     sont ceux de buildTrack, dans le même ordre : une graine donne la même piste au bit près, bâtie d'avance ou au passage.
   · LA JADE se bâtissait déjà en tranches (`jadeBatit`, LES TRANCHES) et sait se GARDER hors de la scène (JADE_GARDE, LA CARTE GARDÉE) : on la
     bâtit d'avance sur la route fantôme, son état (jadeEtatLit) échangé de la même façon, et buildJade la REPREND au passage en quelques ms.
   · LA FORÊT, LE GLACIER : leur build devient un générateur (ses rendez-vous ne rendent la main qu'à une échéance finie, JF.lim :
     jamais au passage) ; d'avance (prebDecorG), leur module est échangé EN ENTIER le temps d'une tranche (prebObj), ce qu'ils mettent dans la
     scène est noté au lieu d'être ajouté — au passage, prebDecor l'installe là où leur build l'aurait bâti. La VILLE, le CANYON (son relief
     se calcule déjà dans un travailleur), les nuages et les pièces se bâtissent encore au passage (0,05 à 0,1 s à ×4).
   · CE DONT LA PISTE DÉPEND, en plus de sa graine : la map d'en face (le tirage du mode classique), le portail franchi (la largeur, la 2e vague
     de plots), le palier moteur (son échelle : lvPiste). Le travail commence quand le portail est à moins de PREB_AVANCE (20 s) de route,
     au palier de ce moment-là, qu'il garde jusqu'au passage (décor compris : prebPalier) — un palier gagné dans les dernières secondes
     n'y change rien, comme si le portail avait été franchi un peu plus tôt. La map d'en face change (dbgClassique) : le travail repart. Au
     passage, ce qui n'est pas fini se finit d'un trait — le travail fait reste fait. Hors du mode classique (carrière, campagne, auto-école, parc,
     balade) et pour tout autre newTrack (rejouer, dbgSaut…), rien ne change : la route se bâtit d'un trait, par le même générateur.
   · LE BUDGET : 3 à 6 ms par image (moins quand l'image est déjà lourde), seulement en course, hors pause, hors passage, la chauffe du monde
     neuf faite. `?prebati=0` : tout se bâtit au passage, comme avant. Console : dbgPrebati() (état, temps), dbgPrebati(0|1). */
const PREB={on:!/[?&]prebati=0\b/.test(location.search),W:null,g:null,fait:false,prend:false,porte:false,sd:0,t:null,z:0,eng:0,rh:0,carte:'',v:0,sT:0,sP:0,
  tNeuf:0,t0:0,tFin:0,cpu:0,img:0,jadeM:null,non:null,echecs:0,pris:0,finis:0,annules:0,der:'',msFin:0,
  mu:false, /* (2026-12-13) vrai en course à plusieurs : la piste d'en face se bâtit d'avance (multi/multi-coeur.js, MULTI.poserRoute), PREB.on restant faux pour tout le reste */
  dep:false,ctx:null,depPorte:false,fin0:0,ntLeger:false,cam:false,depPris:0,legers:0,imgMs:0,capN:0}; // (LE DÉPART D'AVANCE, voir prebDepTick) · imgMs : le pré-bâti de cette image (boîte de vol) · capN : tranches bornées par ?pbcap
const PREB_V=new THREE.Vector3();
const PREB_TAB=['trackMeshes','PISTE_LOD','NEON_RAILS','NEON_GLOW','PAD_MATS','MODMARK','FILETMARK','CAMPM','TROUMARK'];
function prebTabDe(k){return k==='trackMeshes'?trackMeshes:k==='PISTE_LOD'?PISTE_LOD:k==='NEON_RAILS'?NEON_RAILS:k==='NEON_GLOW'?NEON_GLOW:k==='PAD_MATS'?PAD_MATS:k==='MODMARK'?MODMARK:k==='FILETMARK'?FILETMARK:k==='TROUMARK'?TROUMARK:CAMPM;}
function prebChampsDe(piste){ // les champs de module qu'écrit la construction de la route : toutes les maps, plus ceux de la génération de CETTE map
  const L9=[[TORD,['on','N','ctrl0','seed','info','pente','murs']],[JADE,['flank','ligne']],[LIGNE_PER,['v']]];
  if(piste==='jade')L9.push([JADE,['Q','mk']]); /* (2026-10-20) mk : les modules de la vallée */
  else if(piste==='canyon')L9.push([CY,['Q','rmin','sep','hz','murN','murI','gab']]); // (+ hz : LE CANYON AU HASARD) · (2026-12-25) + gab : les gabarits de la route, écrits par genCanyon comme les autres — la piste d'avance les laissait dans l'état vivant
  else if(piste==='dunes')L9.push([DN,['Q','rmin','sep','hz','gp','fe']]); // (2026-10-18) LES DUNES D'OR (+ hz : LES DUNES AU HASARD · + fe : les vagues de LA ROUTE CONTINUE)
  else if(piste==='banquise')L9.push([BANQ,['Q','cas','spi','axe','plan','pres','essais']]); // (2026-10-19) axe, plan, pres, essais : LE GLACIER AU HASARD (l'axe tourne les aurores)
  else if(piste==='grotte')L9.push([GROTTE,['Q','salles','sTot','conflits','croise']]); // (2026-10-18) LES PROFONDEURS
  return L9;}
function pisteTravail(c){ // l'état de travail d'une route : celle d'en face (c, le pré-bâti), ou celle que newTrack vient de choisir (null, d'un trait)
  const W={pts:[],T:[],Nn:[],B:[],L:0,NP:0,trackMinY:-1e9,FILETS:[],MODS:[],TROUS:[],TROU:null,PADS:[],PADL:[],OILS:[],
    VILLE_ENTREE:null,THICK:THICK,ROAD_HALF:ROAD_HALF,KAPB:KAPB,zoneArch:zoneArch,tab:{},
    cur:LVL.cur,n:LVL.n,zones:runStats.zones,eng:engTier,F:{p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},jade:null,jadeFait:false};
  if(c){W.cur=sfNiveau(c.t.carte,c.t.meteo,c.t.teinte);W.n=c.zn+1;W.zones=c.z;W.ROAD_HALF=ROAD_HALF0*LARGEUR[Math.min(LARGEUR.length-1,c.z)];W.KAPB=new Float32Array(1);
    if(c.dep){W.eng=c.eng;W.ctx={started:c.st,gameOver:false,pret:true};}} // (LE DÉPART D'AVANCE) le palier et l'état de la partie au moment où elle partira (voir prebDepCible)
  for(const k of PREB_TAB)W.tab[k]=/MARK|CAMPM/.test(k)?prebTabDe(k).slice():[]; // les repères de la génération partent de leur état vivant (une génération qui ne les touche pas les laisse tels quels, comme avant)
  W.piste=W.cur&&!PARK.on?(W.cur.piste||''):'';
  W.champs=prebChampsDe(W.piste);W.ch=W.champs.map(function(e){const o={};for(const k of e[1])if(k in e[0])o[k]=e[0][k];return o;}); // (au départ : les valeurs vivantes — une clé absente reste absente)
  return W;}
function prebEchange(W,entrees){ // l'état de la piste vivante ⇄ celui du travail W (deux appels se défont) · entrees : aussi la map choisie, le portail franchi, F (le temps d'une tranche)
  let x;
  x=pts;pts=W.pts;W.pts=x;x=T;T=W.T;W.T=x;x=Nn;Nn=W.Nn;W.Nn=x;x=B;B=W.B;W.B=x;x=L;L=W.L;W.L=x;x=NP;NP=W.NP;W.NP=x;x=trackMinY;trackMinY=W.trackMinY;W.trackMinY=x;
  x=FILETS;FILETS=W.FILETS;W.FILETS=x;x=MODS;MODS=W.MODS;W.MODS=x;x=TROUS;TROUS=W.TROUS;W.TROUS=x;x=TROU;TROU=W.TROU;W.TROU=x;x=PADS;PADS=W.PADS;W.PADS=x;x=PADL;PADL=W.PADL;W.PADL=x;
  x=OILS;OILS=W.OILS;W.OILS=x;
  x=VILLE_ENTREE;VILLE_ENTREE=W.VILLE_ENTREE;W.VILLE_ENTREE=x;x=THICK;THICK=W.THICK;W.THICK=x;
  x=ROAD_HALF;ROAD_HALF=W.ROAD_HALF;W.ROAD_HALF=x;x=KAPB;KAPB=W.KAPB;W.KAPB=x;x=zoneArch;zoneArch=W.zoneArch;W.zoneArch=x;
  for(const k of PREB_TAB){const A=prebTabDe(k),B9=W.tab[k];W.tab[k]=A.slice();A.length=0;for(let i=0;i<B9.length;i++)A.push(B9[i]);}
  for(let i=0;i<W.champs.length;i++){const O=W.champs[i][0],S=W.ch[i];for(const k of W.champs[i][1]){const a=k in O,b=k in S;x=O[k];if(b)O[k]=S[k];else delete O[k];if(a)S[k]=x;else delete S[k];}}
  if(entrees){if(W.jade){const m=jadeEtatLit();jadeEtatEcrit(W.jade);W.jade=m;} // la jade en construction (voir prebJade)
    if(W.mods)for(const e of W.mods)prebObj(e[0],e[1]); // le module du décor en construction, en entier (voir prebDecorG)
    if(W.tabs)for(const e of W.tabs){const A=e[0],B9=e[1];e[1]=A.slice();A.length=0;for(let i=0;i<B9.length;i++)A.push(B9[i]);} // …et ses listes
    if(W.add){x=scene.add;scene.add=W.add;W.add=x;} // …et ce qu'il met dans la scène est noté, pas ajouté
    x=LVL.cur;LVL.cur=W.cur;W.cur=x;x=LVL.n;LVL.n=W.n;W.n=x;x=runStats.zones;runStats.zones=W.zones;W.zones=x;x=engTier;engTier=W.eng;W.eng=x;
    if(W.ctx){const C=W.ctx;x=started;started=C.started;C.started=x;x=gameOver;gameOver=C.gameOver;C.gameOver=x;x=SF.pret;SF.pret=C.pret;C.pret=x;} // (LE DÉPART D'AVANCE) bâtie au menu comme si la partie partait (hautOn, la météo des décors)
    for(const k of ['p','t','n','b']){PREB_V.copy(F[k]);F[k].copy(W.F[k]);W.F[k].copy(PREB_V);}}
}
function prebObj(O,S){const ks=new Set(Object.keys(O).concat(Object.keys(S)));for(const k of ks){const a=k in O,b=k in S,x=O[k];if(b)O[k]=S[k];else delete O[k];if(a)S[k]=x;else delete S[k];}} // deux états d'un module ⇄ (toutes ses clés)
function prebAvec(W,fn){prebEchange(W,true);try{return fn();}finally{prebEchange(W,true);}} // une tranche : le travail sur l'état de W, puis la piste vivante revient
/* ===== LA ROUTE DU CHARGEMENT REND LA MAIN À L'ÉCHÉANCE (2026-12-15, retour-iphone-fable, lot D2 — passation/RETOUR-IPHONE-V1767.md : « toute tâche de plus de 50 ms se coupe en tranches ») =====
   MESURÉ au banc ralenti (--cpu 5, profil du processeur, v1770) : la 1re tranche de la piste sous le serpent tenait le fil 0,51 s, dont pisteRoute 0,46 s d'un seul g.next()
   (genCtrlG → rythmeMeilleurG : les six essais du directeur de rythme, rythmeMesure 0,15 s en propre). Cause : chargeTranches (vignette-moteur.js) ne pose que PISTE_TRANCHE,
   jamais l'échéance JF.lim ; tous les rendez-vous « à l'échéance » de la route (rythmeMeilleurG, pisteTordPropreG, genCtrlG et son malus de ville, jpbEch dans pisteRoute) restaient
   donc muets, et seuls les yield fixes (tous les 1 024 points) coupaient. Désormais, au téléphone, chaque tranche de pisteDirecteG pose JF.lim = son début + PISTE_TRANCHE, le temps
   de la tranche, et la remet ensuite — exactement ce que fait déjà pvePas (le passage étalé, en course) et prebJob (le pré-bâti) sur la même route, sous le même prebAvec.
   JF.d est compté (+1) pendant la tranche : jfDirect() reste vrai, donc rien ne change de chemin (la grotte ne part pas au travailleur, jadeFini et la Jade restent d'un trait) ;
   seules s'ajoutent des pauses, aux rendez-vous déjà écrits pour le pré-bâti (mêmes appels, même ordre, mêmes tirages). Si JF.lim est déjà finie (pvePas), rien n'est touché.
   Ordinateur (PISTE_TRANCHE reste Infinity : la route d'un trait) et `?sans=pisteecheance` : comme avant. */
const PISTE_ECH=(ALLEGE||TEL_NATIF)&&!/[?&]sans=[^&]*pisteecheance/.test(location.search);
let PISTE_TRANCHE=Infinity; // (2026-11-07) ms par tranche quand le chargement bâtit la 1re piste sous le serpent (chargeTranches) ; Infinity : la route d'un trait, partout ailleurs
function* pisteDirecteG(seed){const W=pisteTravail(null);if(RV.on&&started&&!gameOver)rvRef(null,W,seed,'direct');const g=pisteRoute(seed,W);let fini=false; // la même route que pisteDirecte, rendue en tranches de PISTE_TRANCHE ms : la piste vivante revient entre deux tranches (prebAvec) · (lot portv) RV : la même d'un trait, pour comparer
  while(!fini){prebAvec(W,function(){const t9=performance.now(),l0=JF.lim,e9=PISTE_ECH&&PISTE_TRANCHE!==Infinity&&JF.lim===Infinity;if(e9){JF.lim=t9+PISTE_TRANCHE;JF.d++;} /* (2026-12-15, lot D2) l'échéance de la tranche : voir PISTE_ECH */
    try{do{fini=g.next().done;}while(!fini&&performance.now()-t9<PISTE_TRANCHE);}finally{if(e9){JF.lim=l0;JF.d--;}}});if(!fini)yield;}
  return W;}
function pisteDirecte(seed){const W=pisteTravail(null),g=pisteRoute(seed,W);prebAvec(W,function(){while(!g.next().done);});return W;} // la route d'un trait (tout newTrack qui n'a rien de bâti d'avance)
function pisteInstalle(W){ // la route bâtie (d'un trait ou d'avance) devient LA route : l'ancienne sort de la scène, la neuve y entre dans l'ordre où elle a été bâtie
  sceneRetire(trackMeshes); // (chasse aux gels) d'un seul passage (voir sceneRetire)
  for(const m of trackMeshes){if(m.geometry){if(PVE.dedans)PVE.lib.push(m.geometry);else m.geometry.dispose();}if(m.isInstancedMesh){if(PVE.dedans)PVE.lib.push(m);else m.dispose();} /* (2026-12-09, passe debug Vercel) une InstancedMesh rend aussi ses tampons d'instances (poteaux des autoroutes, piliers de la ville vitrée, néons) ; pveLib appelle dispose() comme pour une géométrie */if(m.material&&m.material.dispose)MAT_SURSIS.add(m.material);} // (perf) matières en sursis : voir MAT_SURSIS · (lot portv) au passage étalé, les géométries d'avant sont rendues APRÈS (pveLib)
  matSursisN=3;trackMeshes.length=0;
  prebEchange(W,false);
  for(let i=0;i<trackMeshes.length;i++)scene.add(trackMeshes[i]);
  ROAD_U.uAcc.value.copy(W.accC); // le bitume mouillé reflète l'accent de la zone
  if(W.bords)bordsTick(); // (bords-route) la 1re image du rail est déjà à la bonne couleur
  ligneRaz(); // LA LIGNE PARFAITE : ses pads et ses fruits se posent EN COURSE (ligneTick)
  if(W.rv)rvInstalle(W); /* (lot portv) RV : la route installée = la même d'un trait ? */
  PREB.tNeuf=performance.now();}
function prebCible(){ // la piste d'en face, quand on sait la bâtir d'avance : le mode classique en course (la map que le portail a tirée d'avance)
  if(!SF.on||PARK.on||TUTO.on||BALADE||JADE_JEU)return null;
  if(LVL.cur&&LVL.cur.piste==='tuto')return null;
  const z=(runStats.zones|0)+1,zn=Math.max(0,z-(LVL.tutoZ|0));
  let t=SF.tirage[zn];if(!t){portDest();t=SF.tirage[zn];}
  if(!t||!SF_CARTES[t.carte])return null;
  return {t:t,z:z,zn:zn};}
function* prebJade(seed,W){ // LA JADE d'avance (voir buildJade, LA CARTE GARDÉE) : bâtie sur la route fantôme, gardée hors de la scène, reprise au passage
  if(JADE.root)return; // (la jade en place ne se bâtit pas par-dessus elle-même : le mode classique n'enchaîne jamais deux fois la même map)
  if(!JADE.geos){if(!GAB_FOND.it)GAB_FOND.it=jadeGabaritsG(); // les GABARITS de la session, s'ils ne sont pas encore taillés (voir LES GABARITS TAILLÉS AU MENU) : là où ils en sont
    for(;;){const t9=performance.now(),r=GAB_FOND.it.next();GAB_FOND.ms+=performance.now()-t9;GAB_FOND.n++;if(r.done){GAB_FOND.it=null;GAB_FOND.fini=true;r.value.ms=Math.round(GAB_FOND.ms);JADE.geos=r.value;break;}yield;}}
  const vivant=jadeEtatLit();jadeEtatVide();W.jade=vivant; // l'état de la carte : vide, comme buildJade le pose avant de bâtir — l'état vivant attend dans W
  const cle=PORTV_ON?(yield* jadeCleG(seed)):jadeCle(seed),it=jadeBatit(seed,cle);yield; /* (lot portv) la clé en tranches (jadeCleG : le même hachage) */
  for(;;){const r=it.next();if(r.done)break;yield;} // jadeBatit rend la main à l'échéance JF.lim (celle de la tranche)
  W.jadeFait=true;}
function* prebDecorG(W,nom,O,gen){ // UN DÉCOR d'avance : gen (son build, en générateur) sur la route fantôme — son module O échangé EN ENTIER le temps d'une
  // tranche (prebObj), ce qu'il met dans la scène noté au lieu d'être ajouté (W.add), ce qu'il pousse dans trackMeshes mis de côté (W.decorTM) :
  // au passage, prebDecor l'installe là où son build l'aurait bâti. (Ce que son « Vide » touche EN PLACE hors du module a son double fantôme.)
  if(O.root)return; // (le décor en place ne se bâtit pas par-dessus lui-même : le mode classique n'enchaîne jamais deux fois la même map)
  const nA=trackMeshes.length,vivant=Object.assign({},O),k9=W.champs.findIndex(function(e){return e[0]===O;});
  if(k9>=0){for(const k of W.champs[k9][1])if(k in W.ch[k9])vivant[k]=W.ch[k9][k];else delete vivant[k];W.champs.splice(k9,1);W.ch.splice(k9,1);} // (les champs que sa génération a écrits passent dans l'état entier)
  W.mods=[[O,vivant]];W.tabs=[];
  if(nom==='banquise'){const b9=Object.assign({},BKV);W.mods.push([BKV,b9]); // banqVide remet la glisse à zéro en place
    const t9=BK_NUE.slice();BK_NUE.length=0;W.tabs.push([BK_NUE,t9]);} // …et la route nue du glacier (bkPisteNue) a sa liste à elle
  W.scn=[];W.add=function(){for(let i=0;i<arguments.length;i++)W.scn.push(arguments[i]);return this;};
  {const x=scene.add;scene.add=W.add;W.add=x;} // (cette tranche-ci : la scène interceptée dès maintenant)
  const it=gen();
  /* (2026-11-13, la chasse aux millisecondes de l'ordi) `yield r.value` et non `yield` : le travailleur de la grotte cède 'attente' (grwCreuse, grwMailleDe) pour que la tranche rende la main
     tout de suite — le `yield` vide l'avalait, et prebTravaille relançait le générateur en boucle jusqu'au bout de sa tranche, à CHAQUE image de l'attente (MESURÉ sur l'ordi, nuages → grotte :
     ~65-75 ms par seconde d'attente active ; le téléphone aussi depuis le 08/11). */
  try{for(;;){let r;try{r=it.next();}catch(e){W.decorErr=e;break;}if(r.done)break;yield r.value;}}finally{try{it.return();}catch(e){}} /* (2026-12-09, passe debug Vercel) pré-bâti annulé (prebAnnule : g.return()) : le build du décor est refermé aussi, ses finally tournent (le travailleur de la grotte arrêté, sa grille rendue) ; sans effet sur un build fini */ // une exception dans son build : elle est rendue au passage, au même endroit (prebDecor), comme si le build s'était fait là
  W.decorTM=trackMeshes.splice(nA);W.decor=nom;}
function prebDecor(W,nom){ // (buildTrack) le décor bâti d'avance entre en scène là où son build l'aurait bâti
  if(!W||W.decor!==nom)return false;W.decor=null;
  const O=W.mods[0][0],S=W.mods[0][1],GARDE={banquise:[],grotte:[]}[nom]; // (le loup, l'éruption : ceux du module vivant, que son « Vide » vient de remettre à zéro)
  if(nom==='grotte')grotteVide(!!(S.file&&S.fi<S.file.length)); /* (2026-12-09, passe debug Vercel) pré-bâti pas fini : le travailleur des mailles garde les tronçons restants */ else banqVide();
  for(const k of Object.keys(O))if(!(k in S)&&GARDE.indexOf(k)<0)delete O[k];
  for(const k of Object.keys(S))if(GARDE.indexOf(k)<0)O[k]=S[k];
  if(nom==='banquise'){const t9=W.tabs[0][1];BK_NUE.length=0;for(const m of t9)BK_NUE.push(m);} // la route nue du glacier (bkPisteNue(true), fait d'avance)
  for(const o of W.decorTM)trackMeshes.push(o);for(const o of W.scn)scene.add(o);
  if(W.decorErr){const e=W.decorErr;W.decorErr=null;W.mods=null;W.tabs=null;throw e;} // (le build s'était arrêté là : sa météo n'était pas posée)
  const d9=started?bioPortDur():.01; // (la météo : sa durée est celle du passage)
  if(nom==='grotte')grotteMeteo(GROTTE.met,d9);else banqMeteo(BANQ.met,d9);
  W.mods=null;W.tabs=null;return true;}
function* prebJob(sd,W){yield* pisteRoute(sd,W);if(PARK.on)return;
  if(W.piste==='jade')yield* prebJade(sd,W);
  else if(W.piste==='banquise')yield* prebDecorG(W,'banquise',BANQ,function(){return buildBanqG(sd);});
  else if(W.piste==='grotte'){yield* grtTailleG();yield* prebDecorG(W,'grotte',GROTTE,function(){return buildGrotteG(sd);});} // (2026-10-18) LES PROFONDEURS
  else if(W.piste==='canyon')yield* cyBatitG(sd,W); // (2026-10-23) LE CANYON D'AVANCE : son monde part au travailleur pendant l'approche (voir cyAvPart)
  else if(W.piste==='dunes'){W.dunes=prebDunes(sd,W);const a=W.dunes;if(a){yield;const K9=DN_AV_MON?Object.keys(DN_MOD):[];let k9=0;
    while(!a.R){if(jfDirect()||!DN.w)break;while(k9<K9.length&&performance.now()<JF.lim)dnMod(K9[k9++]);yield k9>=K9.length?'attente':undefined;} /* (2026-11-13) plus rien à faire ici : 'attente' (la tranche rend la main, voir prebDecorG) */ /* (2026-11-01) en attendant le travailleur : les modèles des monuments, un par un */
    if(a.R)while(!dnMonuPas(a))yield;}}} /* (2026-11-01) puis LES MONUMENTS D'AVANCE (voir dnMonuAvanceG) */ // (2026-10-24) LES DUNES D'AVANCE : la préparation puis le calcul du monde chez le travailleur, attendu image après image (voir prebDunes)
const PREB_TR9=+((/[?&]prebtr=([\d.]+)/.exec(location.search)||[])[1])||0;
const PREB_PISTES=['','jade','canyon','banquise','grotte','dunes']; // les pistes dont on sait ce que la génération écrit (prebChampsDe) — une map NEUVE n'est pas bâtie d'avance tant qu'elle n'y est pas
function prebPart(c){ // on commence la piste d'en face
  const W=pisteTravail(c);
  try{for(const b of (W.cur&&W.cur.bio)||[])envPrepare(BIOMES[b]||BIOMES.golden);if(W.piste==='grotte')for(const m in GRT_MET)for(let k=0;k<GRT_SALLES.length;k++)envPrepare(BIOMES[grtBioNom(m,k)]);}catch(e){} // (+ la grotte : les ciels de ses salles, voir grotteTick) // (2026-10-24) LE CIEL DES REFLETS D'AVANCE : le ciel de la map d'en face part au travailleur (voir envPrepare)
  if(PREB_PISTES.indexOf(W.piste)<0){PREB.non=c.t;return;}
  PREB.W=W;PREB.sd=(Math.random()*1e9)|0;PREB.t=c.t;PREB.z=c.z;PREB.eng=c.dep?c.eng:engTier;PREB.rh=W.ROAD_HALF;PREB.carte=c.t.carte+'-'+c.t.meteo;
  PREB.dep=!!c.dep;PREB.ctx=c.dep?c.st:null;
  {const g9=+((/[?&]pistegraine=(\d+)/.exec(location.search)||[])[1])||0;if(g9)PREB.sd=g9;} /* (banc) ?pistegraine=n : la 1re piste aussi (comme newTrack0) — (2026-11-05, passe perf mobile 2, T0) ET toutes les pistes d'avance des portails (avant : seule la 1re ; les suivantes tiraient un hasard, donc des compteurs non reproductibles). Sans le paramètre : inchangé. */
  if(PREB.mu&&!c.dep&&MULTI.on){PREB.sd=MULTI.graineDePiste(c.z);PREB.eng=W.eng=MULTI.palierDePiste(c.z);} /* (2026-12-13, multi au téléphone) LA PISTE D'EN FACE DU SURVIVANT : la graine et le palier de la salle pour cette zone, ceux que newTrack0G lui donnera au passage (rendu/traces-pneus.js) — la même route au bit près, pour tous les joueurs et pour les traces des bots */
  PREB.fait=false;PREB.prend=false;PREB.t0=performance.now();PREB.tFin=0;PREB.cpu=0;PREB.img=0;PREB.jadeM=null;
  PREB.g=prebJob(PREB.sd,W);PREB.mem=rmPrend(); /* (lot portv, 2e tour) la mémoire des routes avant ce travail : remise s'il est annulé (route-memoire.js) */if(RV.on)rvRef(c,W,PREB.sd,'avance');} /* (lot portv) RV : la même route d'un trait, aux mêmes entrées (mémoire des grottes comprise), pour la comparer à celle bâtie en tranches */
function prebTravaille(lim){ // une tranche de travail, jusqu'à l'échéance lim (Infinity : jusqu'au bout)
  if(PREB_TR9&&lim!==Infinity)lim=performance.now()+PREB_TR9; /* (2026-12-13, opti-grotte) `?prebtr=0.3` (banc) : toutes les tranches réduites à presque rien — une tranche mesurée = le plus long morceau sans rendez-vous qui commence là (outils/banc-grotte-fine/tranches.cjs) */
  const W=PREB.W,g=PREB.g,t0=performance.now();let r=null;
  try{prebAvec(W,function(){const l0=JF.lim;JF.lim=lim;try{if(GV_HORL){let t9=performance.now();do{r=g.next();const t1=performance.now(),d9=t1-t9;t9=t1;if(d9>20&&lim!==Infinity){const P9=PREB.pas||(PREB.pas=[]);P9.push([Math.round(d9),PREB.carte,PREB.img]);if(P9.length>12)P9.shift();}}while(!r.done&&r.value!=='attente'&&t9<lim);} /* (2026-11-12, grande vitesse) UNE horloge par pas au lieu de trois (`?sans=gvhorloge` : trois) — la boucle et ses performance.now() faisaient ~1/3 du pré-bâti de la grotte au profil */
      else do{const t9=performance.now();r=g.next();const d9=performance.now()-t9;if(d9>20&&lim!==Infinity){const P9=PREB.pas||(PREB.pas=[]);P9.push([Math.round(d9),PREB.carte,PREB.img]);if(P9.length>12)P9.shift();}}while(!r.done&&r.value!=='attente'&&performance.now()<lim);}finally{JF.lim=l0;} /* PREB.pas (banc) : les pas de plus de 20 ms */});}
  catch(e){console.warn('pré-bâti',e);window.__prebErr=e;try{window.__ccNote('panne','pré-bâti · '+(e&&e.message||e));}catch(_){}PREB.echecs++;prebAnnule('erreur');return;}
  PREB.cpu+=performance.now()-t0;PREB.img++;
  if(r&&r.done){PREB.fait=true;PREB.tFin=performance.now();tgAct(TGK.prebFini,PREB.cpu);if(W.rv)W.rv.fait=rvHache(W.pts,W.T,W.Nn,W.B,W.L,W.NP,W.tab.MODMARK);
    if(W.jade&&W.jadeFait){if(JADE_GARDE.m)jadeJette(JADE_GARDE.m);JADE_GARDE.m=W.jade;PREB.jadeM=W.jade;W.jade=null;}}} // la jade bâtie rejoint la CARTE GARDÉE : buildJade la reprendra
function prebAnnule(r){ // le travail en cours est jeté (la map d'en face a changé, un newTrack d'ailleurs, la fin de la partie, une erreur)
  if(!PREB.W)return;
  const W=PREB.W,g=PREB.g;PREB.W=null;PREB.g=null;PREB.fait=false;PREB.prend=false;PREB.dep=false;PREB.annules++;PREB.der=r||'';
  try{if(g)prebAvec(W,function(){g.return();});}catch(e){} // (les finally des générateurs : les tampons partagés des cubes de jade rendus)
  {const S9=PREB.mem;PREB.mem=null;if(S9)try{const e9=rmEcart(rmSig(S9),rmSig());if(e9.length){RV.fant.push({carte:PREB.carte,r:r||'',quoi:e9.join(','),remis:RM_ON,t:Math.round(performance.now())});if(RV.fant.length>40)RV.fant.shift();if(RM_ON)rmRemet(S9);}}catch(e){console.warn('mémoire des routes',e);}} /* (lot portv, 2e tour) LA GROTTE FANTÔME : ce que ce travail annulé avait écrit dans la mémoire des routes est remis (route-memoire.js) ; ?sans=portvmem : gardé, comme avant */
  try{for(let i=AR.plans.length-1;i>=0;i--){const p9=AR.plans[i];if(Math.abs(p9.L-W.L)<.5&&Math.abs(p9.L-L)>=.5)AR.plans.splice(i,1);}}catch(e){} /* (2026-11-15) le plan d'autoroute de la piste jetée : sinon deux annulations font sortir celui de la piste EN COURS (arTick perd ses poteaux) */
  for(const m of W.tab.trackMeshes||[])if(m.geometry)m.geometry.dispose(); // jamais dessinées ; leurs matières non plus (et certaines sont partagées : on n'y touche pas)
  if(W.jade&&W.jade.J)try{jadeJette(W.jade);}catch(e){}
  if(PREB.jadeM&&JADE_GARDE.m===PREB.jadeM){jadeJette(JADE_GARDE.m);JADE_GARDE.m=null;}
  if(W.dunes)try{dnMonuJette(W.dunes);}catch(e){}
  PREB.jadeM=null;CY.av=null;} // (le canyon d'avance : son monde ne servira plus)
function prebPorte(fn){PREB.porte=true;try{fn();}finally{PREB.porte=false;PREB.prend=false;}} // c'est le PORTAIL qui construit : la piste bâtie d'avance peut servir
function prebGraine(niv){ // (newTrack0, après lvlChoisir) la piste d'en face est-elle celle qu'on a bâtie d'avance ? → sa graine
  if(!PREB.W)return null;
  if(PREB.dep){ // (LE DÉPART D'AVANCE) la 1re piste de la partie, bâtie au menu ou à l'écran de fin : le JOUER (sous9) ou resetGame la prennent
    const ok=PREB.depPorte&&!!niv&&niv===LVL.cur&&!niv.graine&&!PARK.on&&(runStats.zones|0)===0&&!(LVL.tutoZ|0)&&SF.tirage[0]===PREB.t&&PREB.rh===ROAD_HALF
      &&PREB.eng===engTier&&PREB.ctx===started&&!gameOver&&(started||SF.pret); // même map, même départ, même palier, même état de la partie qu'au moment où elle a été bâtie
    if(!ok){prebAnnule(PREB.depPorte?'départ':'hors départ');return null;}}
  else{const zn=Math.max(0,(runStats.zones|0)-(LVL.tutoZ|0));
  const ok=PREB.porte&&!!niv&&niv===LVL.cur&&!niv.graine&&!PARK.on&&SF.tirage[zn]===PREB.t&&PREB.z===(runStats.zones|0)&&PREB.rh===ROAD_HALF;
  if(!ok){prebAnnule(PREB.porte?'portail':'hors portail');return null;}}
  if(!PREB.fait){const t0=performance.now();PREB.finis++;prebTravaille(Infinity);PREB.msFin=Math.round(performance.now()-t0);if(!PREB.fait)return null;if(!PREB.dep)PREB_CPU[PREB.t.carte]=PREB.cpu;} // pas fini à temps : le reste d'un trait
  else PREB.msFin=0;
  PREB.prend=true;return PREB.sd;}
function prebPrend(seed){ // (buildTrack) la route bâtie d'avance, si c'est elle qu'on construit
  if(!(PREB.prend&&PREB.W&&PREB.fait&&PREB.sd===seed))return null;
  const W=PREB.W;PREB.W=null;PREB.g=null;PREB.prend=false;PREB.fait=false;PREB.pris++;tgAct(TGK.prebPris,0);if(PREB.dep)PREB.depPris++;PREB.der=PREB.dep?'pris au départ':'pris';PREB.dep=false;return W;}
function prebPalier(){ // (newTrack0) la piste bâtie d'avance l'a été à SON palier moteur : son décor se bâtit au même (le temps de buildTrack)
  if(!PREB.prend||PREB.eng===engTier)return null;const e=engTier;engTier=PREB.eng;return e;}
const PREB_AVANCE=20; // (s) la map d'en face commence quand le portail est à moins de 20 s de route : son palier moteur (l'échelle de la piste) est celui de ce moment-là
/* (2026-10-31, Léo : « l'image ne doit plus couper quand je joue sur téléphone ») LA GROTTE COMMENCE PLUS TÔT. MESURÉ (banc iPhone ×4, tour de toutes les maps) :
   sa préparation d'avance dure ~16-22 s de route en tranches fines (la plus lourde de toutes) ; partie à 20 s du portail, elle n'était pas finie au passage
   et le reste se bâtissait D'UN BLOC dans l'image du portail (3,4-3,8 s figées, au banc ; 1,5 s encore en partant à 45 s). Elle part à 75 s : en pratique dès le début de la map d'avant. */
const PREB_AVANCE_LOURD={grotte:75};
/* ===== LE PRÉ-BÂTI LISSÉ (2026-11-07, vitesse-fluide : « bof et saccadé à partir du palier 10 » — Sacha, 13 Pro) =====
   MESURÉ (Mac, charge 3, iPhone émulé ×4, 30 calé, 10 s par palier moteur 4 / 10 / 16) : le seul coût JS par image qui grandit avec la vitesse est ce pré-bâti — canyon : la boucle passe de 8,9 à 18,0 puis 19,8 ms
   dont `prebTick` 0 → 8,8 → 9,4 (la grotte d'après) ; nuages : 11,8 → 11,8 → 16,3 dont 2,6. Cause : à grande vitesse une zone dure moins de secondes, le même travail doit tenir dans moins d'images, et la règle
   d'URGENCE (9 ms à moins de 10 s du portail, 14 ms à moins de 5 s, jusqu'à 16 « pour finir ») le fait payer en tranches de la moitié d'une image de 33 ms. Sur TÉLÉPHONE (TEL_NATIF), `?prebfin=0` = avant :
   · la TRANCHE est plafonnée à `PREBF.tr` (4 ms ; 2,5 mini) tant que le travail tient dans les images qui restent (reste estimé ÷ images d'ici le portail) ; elle ne monte (jusqu'à `PREBF.max`, 16 ms comme avant) que s'il est VRAIMENT
     en retard — plus d'urgence AUTOMATIQUE à l'approche du portail : la tranche suit ce qu'il reste à faire (reste estimé ÷ images avant le portail) ;
   · le travail PART PLUS TÔT à grande vitesse : l'avance (20 s, la grotte 75 s) est multipliée par v / 90 m/s, entre 1 et 3 ;
   · AU PASSAGE, le reste ne se fait JAMAIS d'un bloc : le voile est posé et la caisse tenue au bord de la piste (PORTV.att) — le travail se poursuit par tranches de `PREBF.voile` ms (26 : le rendu est coupé sous le voile), une par image, jusqu'au bout
     (au pire `PREBF.voileMax` s, puis d'un trait comme avant), puis le passage se fait ; voir prebRetient (appelé par portail-passage.js) ;
   · les INSTANTS MORTS (pause) : le travail y va à pleine tranche (`PREBF.mort`), le fil n'est pas disputé. */
/* (2026-11-13, la chasse aux millisecondes de l'ordi) …ET SUR L'ORDI : il n'était allumé que sur le téléphone. MESURÉ (banc outils/banc-pc/chasse.cjs, ordi de Sacha, nuages → grotte) :
   l'ancienne règle d'urgence y montait la tranche à 9-16 ms par image à l'approche du portail — sur des images qui en coûtent déjà ~10, ce sont des images ratées en série.
   Rien de l'image ne change : seul l'étalement du travail. `?prebfin=0` = avant, partout. */
const PREBFIN=!/[?&]prebfin=0\b/.test(location.search),PREBF={tr:4,mini:2.5,max:16,voile:26,voileMax:25,mort:12,vref:90,kmax:3};
function prebAvanceK(){return PREBFIN?Math.max(1,Math.min(PREBF.kmax,(PREB.v||60)/PREBF.vref)):1;}
function prebTranche(tr,r9){ /* la tranche de CETTE image (ms) : plafonnée, sauf retard */
  const ref=PREB_CPU[PREB.t.carte]||(PREB.t.carte==='grotte'&&GRW.on?4500:PREB_CPU_DEF[PREB.t.carte])||1500,re=Math.max(0,ref*1.15-PREB.cpu),im=Math.max(8,Math.min(60,PREB.ips||25)),need=re/Math.max(1,(r9-1.5)*im);
  const base=Math.max(PREBF.mini,Math.min(PREBF.tr,14-tr));
  const u=need>PREBF.tr?Math.max(base,Math.min(PREBF.max,need*1.15)):base;
  if(PB_CAP&&r9>PB_CAP_R&&u>PREBF.mini&&tr+u>PB_CAP){PREB.capN++;return Math.max(PREBF.mini,PB_CAP-tr);} /* (?pbcap=, essai) l'image déjà chargée ne grossit pas au-delà de PB_CAP ms de script, sauf à moins de PB_CAP_R s du portail */
  return u;}
/* ===== LA TRANCHE BORNÉE PAR L'IMAGE (2026-11-13, ios-aide : la grande vitesse — ESSAI, éteint d'office) =====
   La tranche du pré-bâti grossit jusqu'à 16 ms quand il est en retard, sans regarder ce que l'image a déjà coûté (tr) : une image déjà lourde (téléphone chaud)
   passe alors au-delà de 33 ms. `?pbcap=26` (build de mesure) : la tranche ne fait pas dépasser 26 ms de script à l'image, sauf à moins de 3 s du portail ;
   le retard pris se rattrape sous le voile du portail (prebRetient). À chiffrer sur le téléphone avec la boîte de vol (le pré-bâti par image : P, pb, L[7])
   et la boîte noire (attente sous le voile) avant toute décision. */
const PB_CAP=+((/[?&]pbcap=(\d+)/.exec(location.search)||[])[1])||0,PB_CAP_R=3;
/* ===== L'ATTENTE AU PORTAIL À GRANDE VITESSE (2026-11-12, grande vitesse — Sacha : « gros problème lors d'un changement de map au palier 17 ») =====
   MESURÉ (vol 75, 13 Pro « critical », moteur 18-19) : gel de 11,2 s à l'entrée de la grotte, `play figVol` — la caisse franchissait le portail EN VOL.
   Trois trous, fermés ici et dans portail-passage.js (`?sans=gvportail` : tout comme avant) :
   · EN VOL le passage construisait tout de suite (prebPorte(newTrack)) : le pré-bâti pas fini, prebGraine faisait « le reste d'un trait » — mais le
     creusement de la grotte attend son TRAVAILLEUR (`'attente'`) : la tranche infinie s'arrêtait là, la piste d'avance était refusée, et la grotte se
     rebâtissait DE ZÉRO sur le fil principal (le travailleur refuse une tranche infinie : `repli passage sans voile`) — 6 à 22 s de creusement figé
     sur un téléphone chaud. Désormais le vol attend aussi sous le voile (la caisse est TENUE en l'air, voir boucle-3-physique : PORTV.vol) ;
   · l'attente ne coupe plus au bout de 25 s tant que le travailleur creuse (`PREBF.voileTrav`, 60 s) : la couper menait au même repli ;
   · une attente qui dure (`PREBF.serpent`, 0,4 s) montre LE VOILE BLANC DU SERPENT (voileSerpent : l'animation est du CSS, elle tourne même quand le
     script travaille ; règle de Sacha : noir sur blanc pour les transitions) au lieu d'une image figée, et les tranches y passent à `PREBF.voileGros`
     ms (rien ne se dessine dessous). La boîte noire note chaque attente : `portail | attente … ms sous le voile`. */
const GV_PORT=!/[?&]sans=gvportail\b/.test(location.search);
Object.assign(PREBF,{voileTrav:60,serpent:.4,voileGros:45,grtRoute:10});const GV_GRT=!/[?&]sans=gvgrotte\b/.test(location.search),GV_VITE=!/[?&]sans=gvvite\b/.test(location.search),GV_HORL=!/[?&]sans=gvhorloge\b/.test(location.search);
/* ===== LA GROTTE FINE (2026-12-13, opti-grotte — passation/TACHES-PARALLELES.md, tâche 11 : « aucune tranche au-dessus de ~12 ms sur téléphone ») =====
   MESURÉ (outils/banc-grotte-fine/tranches.cjs, Chrome format iPhone ?tel=1, nuages → grotte en solo, 7 passages) : la pire tranche de pré-bâti d'une image en course
   faisait 13 à 24 ms. Avec des tranches réduites à presque rien (`?prebtr=0.3`), elle tombe à 5-10 ms : les morceaux SANS rendez-vous du pré-bâti (le tracé, `pente`,
   les décors d'un tronçon, l'envoi de la grille au travailleur) font au plus ~7 ms à chaud, ~10 à froid. Le reste, c'était le BUDGET : 10 ms tant que la route n'est pas
   partie au travailleur (PREBF.grtRoute), jusqu'à 16 ms quand le travail se croit en retard — plus le morceau qui déborde de l'échéance. Sur TÉLÉPHONE (ALLEGE), la
   tranche de la grotte est plafonnée à GRTF.tr ms (6) — sauf à moins de GRTF.urg s (3) du portail, où la règle d'avant reprend (mieux vaut une image lourde qu'un bloc au
   passage). La grotte part 75 s avant le portail et ne coûte que ~0,5-0,7 s de calcul au fil principal (le creusement est au travailleur) : la marge reste large. Rien sous
   le voile (rien ne s'y dessine), rien en pause, rien sur l'ordinateur. `?sans=grottefine` = comme avant. */
const GRT_FINE=!!ALLEGE&&!/[?&]sans=[^&]*\bgrottefine\b/.test(location.search),GRTF={tr:6,urg:3,n:0};
function grtFine(u,r9){if(GRT_FINE&&u>GRTF.tr&&r9>GRTF.urg&&PREB.W&&PREB.W.piste==='grotte'){GRTF.n++;return GRTF.tr;}return u;} /* GRTF.n : les tranches rabotées (dbgGrotteFine) */
window.dbgGrotteFine=function(){return {on:GRT_FINE,tr:GRTF.tr,urg:GRTF.urg,rabotees:GRTF.n};};
function prebAttendTravailleur(){try{return !!(GRW.cur&&!GRW.cur.fini&&!GRW.cur.echec&&!GRW.cur.annule);}catch(e){return false;}}
function prebRetient(tok,suite,vol){ /* le passage du portail : le travail d'avance n'est pas fini → il se poursuit par tranches DERRIÈRE LE VOILE (la caisse est tenue, PORTV.att), puis `suite` fait le passage */
  if(!PREBFIN||!PREB.W||PREB.fait||PREB.dep||PREB.echecs>=3)return false;
  if(GV_PORT){const zn9=Math.max(0,(runStats.zones|0)-(LVL.tutoZ|0));if(SF.tirage[zn9]!==PREB.t||PREB.z!==(runStats.zones|0))return false;} /* (2026-11-12) on n'attend que le travail que CE portail va prendre — la règle de prebGraine (le portail a déjà compté sa zone) ; un tirage changé en route serait jeté au passage */
  const t0=performance.now();PREB.tenu=(PREB.tenu|0)+1;PVE.tient=tok;let ser=false;const carte=PREB.carte;
  const fin=function(){PREB.tenuMs=Math.round(performance.now()-t0);PVE.attT0=t0;PVE.attFin=performance.now(); /* (lot portv) la construction étalée qui suit compte son voile depuis t0 (une seule borne : voir pveMax) */if(ser){PORTV.ser=false;voileSerpent(false);PVE.serT=performance.now();} /* (lot portv) serT : la construction qui suit garde le serpent */
    if(GV_PORT&&TEL_NATIF&&PREB.tenuMs>300)try{window.__ccNote('portail','attente '+PREB.tenuMs+' ms sous le voile',(vol?'vol':'sol')+' · '+carte+(PREB.fait?'':' · pas fini'));}catch(e){}};
  const pas=function(){ if(PORTV.att!==tok){if(ser&&PORTV.ser){PORTV.ser=false;voileSerpent(false);}return;} /* un passage abandonné (mort, seconde chance…) */
    if(!PREB.W){fin();suite();return;}
    const dt9=performance.now()-t0;
    if(GV_PORT&&!ser&&dt9>PREBF.serpent*1000){ser=true;PORTV.ser=true;try{portSerpent();}catch(e){}}
    const tw9=performance.now();prebTravaille(tw9+(PORTV_ON?PVE.tr:ser?PREBF.voileGros:PREBF.voile)); /* (lot portv) sous le voile, des tranches de PVE.tr ms (22) comme la construction : aucune image de plus de ~30 ms au banc ×10 */const dw9=performance.now()-tw9;
    const max9=(GV_PORT&&prebAttendTravailleur()?PREBF.voileTrav:PREBF.voileMax)*1000;
    if(!PREB.W||PREB.fait||performance.now()-t0>max9){fin();suite();return;}
    if(ser&&GV_VITE){PREB.tachesVoile=(PREB.tachesVoile|0)+1;setTimeout(pas,dw9<2?8:0);} /* (rien à faire : le travailleur calcule — on repasse dans 8 ms sans tourner à vide) */else requestAnimationFrame(pas);}; /* sous le serpent, rien ne se dessine : la tâche suivante part tout de suite (les messages du travailleur passent entre deux) au lieu d'attendre l'image suivante — `?sans=gvvite` */
  requestAnimationFrame(pas);return true;}
/* ===== LES PROGRAMMES DE LA MAP D'EN FACE SE LIENT D'AVANCE (2026-11-09, audit des 206 franchissements de portail : « le jeu gèle 3 à 4 s au 1er portail ») =====
   MESURÉ (banc transit, ordinateur, cache disque de shaders GPU VIDE — c'est ce que vit un joueur NEUF à son 1er portail) : 3,1-3,8 s d'image figée en entrant dans la jade, 2,2-2,8 s dans la
   forêt (7 mesures) — +21 puis +10 programmes liés D'UN COUP, EN COURSE (getProgramInfoLog : l'attente de la liaison) : 1,7-2,8 s dans la 1re image du monde neuf, 1,2-1,9 s dans la chauffe du monde
   neuf (CHAUFFE_R.t). Chauffe du menu FINIE (banc `--fini=1`) : 0 programme neuf au portail, pire image 117-183 ms. MESURÉ APRÈS (18 passages à froid, ordinateur et ?tel=1) : pire image 50-317 ms (médiane 134),
   un seul écart > 250 ms ; à chaud : pas de différence. Cause : la chauffe du menu (chauffeDivers) n'était pas finie —
   `departAttend` lâche la course après 20 s et, à froid, la chauffe attend d'abord la liaison des programmes du ciel (45 s sur ce PC, ~26 s sur l'iPhone de Léo) — et elle ne tourne JAMAIS
   en course (`engChauffe` : au menu et à l'écran de fin seulement). Ce qu'elle n'avait pas fait naissait donc au 1er portail, d'un bloc, sans parallélisme.
   Désormais, en course, dès que la map d'en face est connue (le tirage du portail) et tant que la liaison parallèle existe (LIER.X) :
   · LA JADE : ce que la chauffe du menu en aurait fait (`jadeChauffeProgs`, 4 lots de ~4 programmes, sur des maillages d'essai aux MÊMES matières) est lancé EN DOUX (LIER.doux : les
     programmes se lient côté pilote, ensemble, le fil principal ne les attend pas), un lot par pas ;
   · LA FORÊT, LA GROTTE, LE GLACIER (bâtis d'avance sur la route fantôme) : le pré-bâti fini, les OBJETS RÉELS du monde neuf (W.scn, W.decorTM : ce que le passage va installer) sont
     compilés en doux, un à un dans un budget par pas, la scène réduite à ses lumières et à l'objet (comme chauffeRendu) : mêmes objets, mêmes lumières, donc les programmes mêmes du passage.
   UN PAS TOUTES LES 120 ms AU PLUS, jamais dans une image déjà lourde (> 10 ms) : la puce traduit les shaders sur son fil à elle, les rafales la feraient attendre. Le suivi des liaisons
   (lierPret) n'est demandé qu'une demi-seconde après le dernier pas : posée tout de suite, sa question attendrait la file de la puce (MESURÉ : 30-70 ms figées).
   Au passage, les matières du monde neuf retrouvent leur programme (même clé) déjà lié. Le filet : si le passage arrive avant la fin, ce qui n'est pas lancé se compile comme avant, ce qui
   l'est n'attend que son reste. `?prelie=0` = comme avant ; `dbgPrelie()` : l'état.
   PAS COUVERT (même remède possible, chacun avec sa `…Chauffe` du menu) : le canyon, les dunes, Crypto City (0,65-0,9 s à froid), la voiture-fantôme (campChauffe) et ce qui naît en course à un
   moment aléatoire (pigeons, traces, pads) ; sans KHR_parallel_shader_compile (LIER.X nul : vieux Safari, ?lier=0) rien ne change. */
const PLIE={lourd:0,sansCible:0,on:!/[?&]prelie=0\b/.test(location.search),sd:0,j:0,Q:null,i:0,fait:false,err:'',n:0,ms:0,max:0,lots:0,objets:0,tL:0,tP:0,log:[]};
function prebPisteDe(t){try{const C=SF_CARTES[t.carte],M=C.m[t.meteo];return SF_NIV[M.niv||C.base].piste||'';}catch(e){return '';}} // le genre de piste d'un tirage (jade, foret…), sans bâtir la map
function prebLieDecor(W){ // le monde bâti d'avance (forêt, grotte, glacier) : ses objets réels compilés en doux, un à un jusqu'à 2,5 ms — vrai si ce pas a travaillé
  if(PLIE.sd!==PREB.sd){PLIE.sd=PREB.sd;PLIE.Q=(W.scn||[]).concat(W.decorTM||[]).filter(function(o){return o&&!o.parent;});PLIE.i=0;PLIE.fait=false;} // (la graine du travail en cours dit s'il s'agit du même monde : W lui-même n'est pas gardé)
  if(PLIE.fait)return false;
  if(PLIE.i>=PLIE.Q.length){PLIE.fait=true;PLIE.Q=[];PLIE.i=0;return false;} // (les objets ne sont plus retenus une fois compilés)
  const kids=scene.children,lum=kids.filter(function(o){return o.isLight;}),lim=performance.now()+2.5;
  try{while(PLIE.i<PLIE.Q.length){const o=PLIE.Q[PLIE.i++];PLIE.objets++;scene.children=lum.concat([o]);compileDoux(scene,camera);if(performance.now()>lim)break;}}
  finally{scene.children=kids;}
  return true;}
function prebLie(c){ // (prebTick) vrai : ce pas a travaillé, le pré-bâti attend l'image suivante
  if(!PLIE.on||PLIE.err)return false;
  if(!LIER.init)lierInit();
  if(!LIER.X&&!LIER.T)return false; // ?lier=0 : tout comme avant ; (2026-11-10) sans liaison parallèle (LIER.T, vieux Safari) la liaison d'avance tourne aussi, plus étalée (voir LIERC)
  if(LIER.T&&(LIER.att.length||performance.now()-PLIE.tL<250))return false; // …un pas toutes les 250 ms, et jamais tant qu'un programme est en vol : la puce les lie un par un
  const now=performance.now();
  if(PLIE.tL>PLIE.tP&&now-PLIE.tL>500){PLIE.tP=now;lierPret();} // le suivi des liaisons lancées : UNE question, une demi-seconde après le dernier pas de la série (voir plus haut)
  if(now-PLIE.tL<120)return false; // un pas toutes les 120 ms au plus
  const tr=typeof QLR!=='undefined'&&QLR.t0?now-QLR.t0:8;
  if(tr>10){PLIE.lourd++;return false;} // l'image est déjà lourde
  const p9=prebPisteDe(c.t);let w=false;
  try{
    if(p9==='jade'){if(JADE_CHP.fait<4){const k9=JADE_CHP.fait;if(PLIE.jk!==k9){PLIE.jk=k9;PLIE.j=0;} /* (2026-11-09, debug) le morceau `j` appartient à SON lot : la chauffe du menu (écran de fin) a pu finir ce lot entre deux courses, le suivant repart de son 1er morceau */let encore=false;LIER.doux=true;try{encore=jadeChauffeProgs(k9,PLIE.j);}finally{LIER.doux=false;} // un MORCEAU du lot par pas (un seul pas pour la mer entière faisait attendre la puce 120-170 ms à froid)
      if(encore)PLIE.j++;else{PLIE.j=0;JADE_CHP.fait=Math.max(JADE_CHP.fait,k9+1);}PLIE.lots++;w=true;}}
    else if(p9==='canyon'&&mprActif())w=canyonProgs(c.t); /* (25/12/2026) LE CANYON AUSSI : ses programmes partent à la puce pendant qu'on roule vers lui (maps/canyon-mine.js) */
    else if(PREB.W&&PREB.fait&&!PREB.dep&&c.t===PREB.t&&PREB.W.piste===p9)w=prebLieDecor(PREB.W);
  }catch(e){PLIE.err=String(e&&e.message||e);console.warn('prelie',e);try{window.__ccNote('panne','prélie · '+PLIE.err);}catch(_){}w=false;}
  if(w){const t1=performance.now(),d9=t1-now;PLIE.tL=t1;PLIE.n++;PLIE.ms+=d9;if(d9>PLIE.max)PLIE.max=d9;chauffeGrace(); // (une étape de chauffe est un chargement : la qualité auto ne la lit pas comme une puce à genoux)
    PLIE.log.push([Math.round(now),Math.round(d9*10)/10,p9,LIER.att.length]);if(PLIE.log.length>16)PLIE.log.shift();}
  return w;}
window.dbgPrelie=function(){return {lourd:PLIE.lourd,sansCible:PLIE.sansCible,on:PLIE.on,err:PLIE.err,pas:PLIE.n,ms:Math.round(PLIE.ms),max:Math.round(PLIE.max),lots:PLIE.lots,jade:JADE_CHP.fait,objets:PLIE.objets,reste:PLIE.Q?PLIE.Q.length-PLIE.i:0,fait:PLIE.fait,enCours:LIER.att.length,log:PLIE.log};};
function prebTick(now){const t9=performance.now();try{prebTick0(now);}finally{const d9=performance.now()-t9;if(d9>12)tgAct(TGK.prebTranche,d9);if(started&&!gameOver){if(d9>PVM.trMx)PVM.trMx=d9;if(d9>30&&PVM.trL.length<40)PVM.trL.push([Math.round(t9),Math.round(d9),PREB.carte,PREB.W?(PREB.fait?'pret':'cours'):'']);}}} /* (lot portv) la plus longue tranche de pré-bâti d'une image, en course (dbgPortv) */
function prebTick0(now){ // à chaque image (fin de loop) : commencer, vérifier, travailler
  PREB.cam=false; // (voir sous9 : resetGame l'a lu dans cette image, ou rien ne l'a lu)
  pvCourse(now);
  if(!started||gameOver){if(!PREB.mu)prebDepTick(now);return;} /* (2026-12-13, multi au téléphone) en course à plusieurs (PREB.mu), seulement la piste d'en face : jamais le départ d'avance du solo (spectateur, écran de fin) */
  if(mode==='boom'){if(!PREB.mu)prebDepTick(now);return;} // (2026-10-24, passe perf) la caisse explose : la partie est finie, le départ suivant se bâtit DÈS MAINTENANT (1,8 s avant l'écran de fin — voir prebDepTick) // (LE DÉPART D'AVANCE) au menu et à l'écran de fin
  PREB.fin0=0;
  if(PREB.W&&PREB.dep){prebAnnule('départ');return;} // la partie est partie sans prendre la piste du départ
  if(mode==='drive'&&PREB.sT){const d9=(now-PREB.sT)/1000,v9=(s-PREB.sP)/Math.max(1e-3,d9);if(d9>0&&d9<.5&&v9>0)PREB.v=PREB.v?PREB.v+(v9-PREB.v)*Math.min(1,d9*2):v9;} // la vitesse le long de la piste (m/s), lissée
  if(PREB.sT){const d9=now-PREB.sT;if(d9>0&&d9<250)PREB.ips=PREB.ips?PREB.ips+(1000/d9-PREB.ips)*.05:1000/d9;} /* (2026-11-01) les images par seconde, lissées (le rythme du pré-bâti) */
  PREB.sT=now;PREB.sP=s;
  if(PREBFIN&&paused&&running&&!garageOn&&!PCV.fen&&!PORTV.att&&!CHAUFFE_R.t&&PREB.W&&!PREB.fait&&!PREB.dep){prebTravaille(performance.now()+PREBF.mort);return;} /* (2026-11-07) la PAUSE est un instant mort : le fil n'est pas disputé, le travail y va à pleine tranche */
  if(paused||!running||garageOn||PCV.fen||PORTV.att||CHAUFFE_R.t)return;
  if(mode!=='drive'&&mode!=='fall')return;
  if(now-PREB.tNeuf<700)return; // le monde neuf vient d'entrer : il s'installe d'abord
  const c=prebCible();if(!c)PLIE.sansCible++;
  if(PORTV_ON&&c&&pvAttendDepart(c))return; /* (lot portv) rien de la map d'en face (ni liaison, ni bâti) dans les premières secondes de la course, sauf si le budget ne suffirait plus */
  if(c&&prebLie(c))return; /* (2026-11-09) les programmes de la map d'en face se lient d'avance (voir PLIE) */
  if(!PREB.W){if(c&&c.t!==PREB.non&&PREB.echecs<3&&(L-s)/Math.max(20,PREB.v||60)<(PREB_AVANCE_LOURD[c.t.carte]||PREB_AVANCE)*prebAvanceK())prebPart(c);return;} // (l'image suivante travaille) · (2026-11-07) prebAvanceK : plus tôt à grande vitesse
  if(!c||c.t!==PREB.t||c.z!==PREB.z){prebAnnule(!c?'cible':c.t!==PREB.t?'map':'zone');return;} // (un palier gagné en route ne change rien : la piste garde celui du départ)
  if(PREB.fait)return;
  const tr=typeof QLR!=='undefined'&&QLR.t0?performance.now()-QLR.t0:8;
  /* (2026-10-24, passe perf 3e tour) L'URGENCE : la grotte se bâtit en tranches fines (grtMailleNetsG) et peut ne pas être finie au portail quand l'image
     est lourde (MESURÉ ×4 : une grotte après la jade, 3,2 s de calcul : le reste d'un trait au passage, 900 ms figées). Le portail à moins de 10 s :
     la tranche monte à 9 ms, à moins de 5 s à 14 ms (une image de 25-33 ms au lieu d'un bloc). */
  const r9=(L-s)/Math.max(20,PREB.v||60);let u9=r9<5?14:r9<10?9:0;
  /* (2026-11-01, Léo : « règle ce qui reste ») LE RYTHME QUI SUIT LE RESTE : la tranche grandit dès qu'au rythme des images (PREB.ips) il ne resterait pas assez
     d'images avant le portail pour finir — le reste estimé d'après la dernière préparation de cette map (PREB_CPU, sinon une estimation large). MESURÉ
     (×4, portail approché vite) : la grotte n'était pas finie, ses 450 ms d'un bloc tombaient dans l'image du portail. */
  {const ref=PREB_CPU[PREB.t.carte]||PREB_CPU_DEF[PREB.t.carte]||1500,re=ref*1.15-PREB.cpu;if(re>0)u9=Math.max(u9,Math.min(16,re/Math.max(1,(r9-1.5)*Math.max(8,Math.min(60,PREB.ips||25)))));}
  /* (2026-11-12, grande vitesse) LA GROTTE VA D'ABORD À SON TRAVAILLEUR : son chemin le plus long est le creusement (6 à 22 s sur un téléphone chaud), qui ne part qu'une fois
     sa route bâtie ; tant qu'il n'est pas parti, la tranche monte à `PREBF.grtRoute` ms (dans ce que l'image laisse) — le travailleur creuse ensuite EN PARALLÈLE des tranches
     ordinaires. À grande vitesse la grotte part ainsi plusieurs secondes plus tôt vers son travailleur. `?sans=gvgrotte` : comme avant. */
  if(PREBFIN&&GV_GRT&&PREB.W.piste==='grotte'&&!PREB.W.trav){let a9=false;try{a9=GRW.on&&!GRW.cur;if(GRW.cur)PREB.W.trav=true;}catch(e){}
    if(a9){prebTravaille(performance.now()+grtFine(PORTV_ON&&pvLent()?prebTranche(tr,r9):Math.max(prebTranche(tr,r9),Math.min(PREBF.grtRoute,24-tr)),r9)); /* (lot portv) à 20 i/s ou moins, la route de la grotte suit la tranche plafonnée (elle grandit seule si le reste l'exige) */if(PREB.fait&&!PREB.dep)PREB_CPU[PREB.t.carte]=PREB.cpu;return;}}
  if(PREBFIN){prebTravaille(performance.now()+grtFine(prebTranche(tr,r9),r9));if(PREB.fait&&!PREB.dep)PREB_CPU[PREB.t.carte]=PREB.cpu;return;} /* (2026-11-07) LA TRANCHE PLAFONNÉE — voir LE PRÉ-BÂTI LISSÉ */
  prebTravaille(performance.now()+Math.max(u9,3,Math.min(6,14-tr)));
  if(PREB.fait&&!PREB.dep)PREB_CPU[PREB.t.carte]=PREB.cpu;}
const PREB_CPU={},PREB_CPU_DEF={grotte:8000,jade:2500}; /* (ms de calcul) la dernière préparation d'avance de chaque map, en tranches — et une estimation large avant la 1re */
/* ===== LE PORTAIL ÉTALÉ (2026-11-17, lot portv — vol du 13 Pro build 120 : le rappel du portail jusqu'à 1 463 ms d'un bloc, état thermique critical) =====
   LA MESURE (toujours allumée, quelques performance.now() par construction) : chaque newTrack note le temps ACTIF de chacune de ses étapes (pvMq : la graine et la fin du
   pré-bâti, la route, l'installation, les nuages, le portail, la ville, la jade, le canyon, les dunes, la grotte, le glacier, l'orbite, les plaques, le ciel, la mini-carte, les pièces, la fin).
   `dbgPortv()` : les 8 dernières constructions ; `dbgPortv(1)` remet les compteurs du banc (pire tranche de pré-bâti PVM.trMx). */
const PORTV_ON=!/[?&]sans=[^&]*\bportv\b/.test(location.search);
const PVM={cur:null,der:null,tA:0,l:[],trMx:0,trL:[]};
/* ===== LA ROUTE EN COURSE = LA ROUTE D'UN TRAIT (2026-11-17, lot portv, 2e tour — contrôle adverse : « la route de la grotte bâtie en course diffère ») =====
   `?routeverif=1` (banc ; rien d'autre ne change sans lui) : à CHAQUE construction de route en course — bâtie d'avance (prebPart) ou au passage (pisteDirecteG) —, la même
   route est bâtie d'abord D'UN TRAIT (JF.lim infinie), aux mêmes entrées : la même graine, le même état de travail (map, palier, zone, largeur), la même mémoire des grottes
   (GRT_VUS remise après), le registre des autoroutes remis. Son empreinte (pts, T, Nn, B, L, NP au bit près ; les marques des modules à part) est comparée à celle de la route
   bâtie pour de vrai, en tranches avec le jeu vivant entre deux : à la fin du travail (`fait`) et une fois installée (`inst`). `dbgRouteVerif()` : les 40 dernières. */
const RV={on:/[?&]routeverif=1\b/.test(location.search),l:[],p:[],err:'',n:0,ko:0,fant:[]}; /* fant : les pré-bâtis annulés qui avaient écrit dans la mémoire des routes (toujours relevés, avec ou sans ?routeverif) */
function rvHache(P,T9,N9,B9,L9,NP9,MK){const h0=0x811c9dc5,f=new Float64Array(3),u=new Uint32Array(f.buffer);let h=h0;
  const m=function(a){for(let i=0;i<a.length;i++)h=Math.imul(h^a[i],16777619);};f[0]=L9;f[1]=NP9;f[2]=0;m(u);
  for(const A of [P,T9,N9,B9])for(const v of A){f[0]=v.x;f[1]=v.y;f[2]=v.z;m(u);}
  const g=h>>>0;h=h0;const mk=JSON.stringify((MK||[]).map(function(x){return [x.i0,x.i1,x.fig||null];}));for(let i=0;i<mk.length;i++)h=Math.imul(h^mk.charCodeAt(i),16777619);
  return g.toString(36)+'/'+(h>>>0).toString(36);}
function rvRef(c,W,sd,k){try{const t0=performance.now();
  const mem0=rmPrend(),vus=(typeof GRT_VUS!=='undefined')?GRT_VUS.map(function(a){return a.slice();}):null,ar0=(typeof AR!=='undefined'&&AR.plans)?AR.plans.slice():null;
  const W2=pisteTravail(c);if(c&&PREB.mu&&!c.dep&&MULTI.on)W2.eng=MULTI.palierDePiste(c.z); /* (2026-12-13) la piste d'en face du Survivant : le palier de la salle, comme prebPart */
  const g=pisteRoute(sd,W2),l0=JF.lim,d0=JF.d;
  try{prebAvec(W2,function(){JF.lim=Infinity;JF.d=0;try{while(!g.next().done);}finally{JF.lim=l0;JF.d=d0;}});}
  finally{for(const m of W2.tab.trackMeshes||[])if(m.geometry)m.geometry.dispose();
    rmRemet(mem0); /* (2e tour) TOUTE la mémoire des routes (la personnalité de la grotte d'avant, la pioche de l'orbite, le sac…) — avant : GRT_VUS seule, la référence changeait la route vérifiée */if(ar0){AR.plans.length=0;for(const p9 of ar0)AR.plans.push(p9);}}
  const cu=W.cur||{};W.rv={k:k,carte:(cu.carte||cu.id||'')+'-'+(cu.meteo||''),sd:sd,eng:W.eng,z:W.zones,vus:vus?vus.map(function(a){return a.join('.');}).join('|'):'',
    ref:rvHache(W2.pts,W2.T,W2.Nn,W2.B,W2.L,W2.NP,W2.tab.MODMARK),fait:null,ms:Math.round(performance.now()-t0)};
  RV.p.push({k:k,carte:W.rv.carte,sd:sd,eng:W.eng,vus:W.rv.vus,ref:W.rv.ref,t:Math.round(t0)});if(RV.p.length>60)RV.p.shift();}
  catch(e){RV.err=String(e&&e.stack||e).slice(0,300);}}
function rvInstalle(W){const r=W.rv;W.rv=null;r.inst=rvHache(pts,T,Nn,B,L,NP,MODMARK);if(r.fait==null)r.fait=r.inst;
  r.egal=r.ref.split('/')[0]===r.inst.split('/')[0]&&r.fait.split('/')[0]===r.inst.split('/')[0];r.egalMk=r.ref===r.inst;r.etale=!!PVE.dedans;RV.n++;if(!r.egal)RV.ko++;RV.l.push(r);if(RV.l.length>40)RV.l.shift();}
window.dbgRouteVerif=function(raz){if(raz){RV.l.length=0;RV.n=0;RV.ko=0;}return {on:RV.on,n:RV.n,ko:RV.ko,err:RV.err,l:RV.l.slice(),parts:RV.p.slice(),fantomes:RV.fant.slice(),memoire:RM_ON,sig:rmSig().map(function(x){return x.slice(0,120);})};};
function pvDebut(){const t=performance.now();PVM.cur={t0:t,m:{},o:[],z:runStats.zones|0,st:!!started,etale:!!(PVE.ph&&PVE.dedans),pas:0,pasMx:0};PVM.tA=t;}
function pvMq(nom){const c=PVM.cur;if(!c)return;const t=performance.now(),d=t-PVM.tA;PVM.tA=t;if(!(nom in c.m)){c.m[nom]=0;c.o.push(nom);}c.m[nom]+=d;}
function pvFin(){const c=PVM.cur;if(!c)return;pvMq('fin');PVM.cur=null;let a=0;const m={};for(const k of c.o){m[k]=Math.round(c.m[k]*10)/10;a+=c.m[k];}
  const o={carte:LVL.cur?(LVL.cur.carte||LVL.cur.id)+'-'+(LVL.cur.meteo||''):'',z:c.z,st:c.st,actif:Math.round(a),duree:Math.round(performance.now()-c.t0),etale:c.etale,pas:c.pas,pasMx:Math.round(c.pasMx),m:m};
  PVM.der=o;PVM.l.push(o);if(PVM.l.length>8)PVM.l.shift();tgAct(TGK.constr,a);}
window.dbgPortv=function(r){if(r){PVM.trMx=0;PVM.trL.length=0;PVM.l.length=0;}return {on:PORTV_ON,trMx:Math.round(PVM.trMx*10)/10,trL:PVM.trL.slice(),l:PVM.l.slice()};};
/* L'ÉTALEMENT (allumé ; `?sans=portv` : le passage d'un bloc, comme avant). Au passage, newTrack (déjà un générateur, newTrackG) n'est plus mené d'un trait dans le rappel du portail :
   le voile posé, la caisse tenue (PORTV.att reste posé), la BOUCLE EST GELÉE (pveTick, en tête de loop : ni physique, ni dessin, ni HUD — comme le chargement sous la boule)
   et la construction avance par tranches de PVE.tr ms, une par image d'écran, jusqu'au bout ; puis le voile s'ouvre comme avant (la même fonction : `so`).
   Le monde est le même : mêmes générateurs, mêmes tirages, dans le même ordre ; seule la place des pauses change. Un newTrack venu d'ailleurs pendant l'étalement
   (rejouer, banc) finit d'abord celui en cours d'un trait (pveFinit). Une attente qui dure montre le voile du serpent, comme l'attente du pré-bâti (prebRetient). */
const PVE={ph:0,apres:[],g:null,tok:0,so:null,t0:0,tr:22,n:0,mx:0,act:0,ser:false,serT:0,prem:false,lib:[],libT:0,libN:0,dedans:false,ms:[],Q:null,i:0,chN:0,chMs:0,
  ann:[],annJette:false,mort:false,tient:0,v0:0,attT0:0,attFin:0,tz:0,sus:0,susMs:0,regles:[],
  chauffe:!/[?&]sans=[^&]*\bportvchauffe\b/.test(location.search)};
function portvPorte(tok,so){if(mprActif()){mprRaz();MPR.dep=false;MPR.av=new Set(scene.children);} /* (25/12/2026, moteur/monde-pret.js) la scène d'avant : ce qui s'y ajoutera est du monde neuf */PVE.pb=0;PVE.tok=tok;PVE.so=so;PVE.mort=false;PVE.ann.length=0;PVE.annJette=false;PVE.tz=0;PVE.g=newTrackG();PVE.ph=1;PVE.t0=performance.now();
  PVE.v0=(PVE.attFin&&PVE.t0-PVE.attFin<80)?PVE.attT0:PVE.t0; /* le voile est posé depuis l'attente du pré-bâti, s'il y en a eu une juste avant */PVE.n=0;PVE.mx=0;PVE.act=0;PVE.prem=true;PVE.chN=0;PVE.chMs=0;
  PVE.ser=false;if(GV_PORT&&PVE.serT&&PVE.t0-PVE.serT<80){PVE.ser=true;PORTV.ser=true;try{portSerpent();}catch(e){}} /* l'attente du pré-bâti avait le serpent : il reste (pas de clignement) */
}
function pvePas(lim){ /* une tranche de la construction jusqu'à l'échéance lim ; vrai : finie */
  const g=PVE.g;let r=null;const pr=PVE.prem;PVE.prem=false;const l0=JF.lim;PVE.dedans=true;
  if(pr)PREB.porte=true; /* (prebPorte) c'est le portail qui construit : la 1re tranche va de prebGraine à prebPrend sans rendre la main (aucun yield entre les deux) */
  try{JF.lim=lim;PISTE_TRANCHE=Math.max(1,lim-performance.now());PVM.tA=performance.now();
    do{r=g.next();}while(!r.done&&r.value!=='attente'&&performance.now()<lim);} /* 'attente' : le travailleur de la grotte calcule (la grotte non bâtie d'avance, menée ici en tranches) — la tranche rend la main au lieu de tourner à vide */
  catch(e){console.warn('portail étalé',e);try{window.__ccNote('panne','portail étalé · '+(e&&e.message||e));}catch(_){}r={done:true};}
  finally{PISTE_TRANCHE=Infinity;JF.lim=l0;PVE.dedans=false;if(pr){PREB.porte=false;PREB.prend=false;}}
  if(r.done)PVE.g=null;
  return r.done;}
/* LA CHAUFFE SOUS LE VOILE (`?sans=portvchauffe` : comme avant, la chauffe à la 1re image du monde neuf). La construction finie, le monde neuf est dessiné hors écran
   (chauffeRendu : une cible de 8 × 8, un dessin par couple matière-géométrie, sans tri par le champ) PAR MORCEAUX — un enfant de la scène à la fois, sous ses lumières —
   tant que le voile est posé : ses géométries et ses textures montent au GPU, ses programmes se lient, avant que la 1re vraie image ne les demande toutes ensemble.
   Ce que chauffeRendu ferait d'un coup à la 1re image (CHAUFFE_R.t) reste fait : il ne trouve plus rien à monter. */
function pveMax(){return (GV_PORT&&prebAttendTravailleur()?PREBF.voileTrav:PREBF.voileMax)*1000;} /* (2e tour) UNE borne pour tout le voile (attente du pré-bâti + son reste ici) : 25 s, 60 s tant que le travailleur de la grotte creuse — pauses exclues */
function pvePrebReste(){if(!PREBFIN||!PREB.W||PREB.fait||PREB.dep||PREB.echecs>=3||performance.now()-PVE.v0>pveMax())return false; /* au-delà : d'un trait dans prebGraine, comme avant */
  const zn9=Math.max(0,(runStats.zones|0)-(LVL.tutoZ|0));return SF.tirage[zn9]===PREB.t&&PREB.z===(runStats.zones|0);} /* seulement le travail que CE portail va prendre (la règle de prebGraine) */
function pveDessinables(o){let n=0;o.traverse(function(x){if(x.isMesh||x.isPoints||x.isLine||x.isSprite)n++;});return n;}
function pveChauffePrep(){PVE.Q=[];PVE.i=0; /* les morceaux : un enfant de la scène, ou (un groupe lourd) quelques-uns de ses enfants à la fois — sur deux niveaux */
  const ajoute=function(ch,o,nv){const n=pveDessinables(o);if(!n)return;
    if(nv<2&&o.children.length>=4&&n>12){const K=o.children;for(let a=0;a<K.length;a+=6){const sub=K.slice(a,a+6);if(sub.length===1)ajoute(ch.concat([o]),sub[0],nv+1);else PVE.Q.push({ch:ch.concat([o]),sub:sub});}return;}
    PVE.Q.push({ch:ch,o:o});};
  for(const o of scene.children){if(o.isLight||(typeof GAR!=='undefined'&&o===GAR.root))continue;ajoute([],o,0);}
  PVE.jcn=false;}
function pveChauffeUn(m){ /* un morceau : la chaîne de ses parents réduite à lui seule le temps du dessin (les tableaux d'enfants sont rendus tels quels, même ordre) */
  const C=m.ch,sv=[];try{
    if(m.o){if(!C.length){chauffeRendu([m.o]);return;}for(let k=0;k<C.length;k++){sv.push(C[k].children);C[k].children=[k<C.length-1?C[k+1]:m.o];}}
    else{for(let k=0;k<C.length;k++){sv.push(C[k].children);C[k].children=k<C.length-1?[C[k+1]]:m.sub;}}
    chauffeRendu([C[0]]);}
  finally{for(let k=0;k<sv.length;k++)C[k].children=sv[k];}}
function pveChauffe(lim){ /* vrai : finie */
  const t0=performance.now(),m0=mprActif(),l0=LIERC.libre;
  try{while(PVE.i<PVE.Q.length){const m=PVE.Q[PVE.i++];const o0=m.ch.length?m.ch[0]:m.o;if(!o0||o0.parent!==scene)continue;CHAUFFE_R.saute=0;
    const u9=m0&&mprUtile(o0),n9=LIERC.nes+LIERC.sautes;LIERC.libre=u9;pveChauffeUn(m);if(u9&&LIERC.nes+LIERC.sautes!==n9){if(VITE.ordre)m.att=mprManque(m);MPR.R.push(m);} /* (25/12/2026, moteur/monde-pret.js) ce que le monde neuf montre naît sans budget ; ce qui n'était pas prêt est redessiné une fois, prêt */
    PVE.chN++;if(performance.now()>lim)break;}}finally{LIERC.libre=l0;}
  PVE.chMs+=performance.now()-t0;
  return PVE.i>=PVE.Q.length;}
function pveFinit(){if(!PVE.ph)return;PVE.chOk=false;PVE.annJette=true;if(PVE.ph===1)while(!pvePas(Infinity));pveSort();} /* (un autre newTrack arrive : ses annonces à lui, pas celles-ci) */ /* d'un trait (un autre newTrack arrive) : la chauffe restante se fera à la 1re image, comme avant */
function pveSort(){const tok=PVE.tok,so=PVE.so,dep9=MPR.dep;PVE.g=null;PVE.so=null;PVE.ph=0;PVE.Q=null;MPR.dep=false;mprFin(dep9?'départ':'portail'); /* (25/12/2026) dep9 : le départ d'une partie, pas un portail (moteur/monde-pret.js) */
  PVE.ms.push([Math.round(performance.now()-PVE.t0),Math.round(PVE.act),PVE.n,Math.round(PVE.mx),PVE.chN,Math.round(PVE.chMs)]);if(PVE.ms.length>12)PVE.ms.shift();
  if(!dep9&&PVM.der&&PVM.der.etale){PVM.der.pas=PVE.n;PVM.der.pasMx=Math.round(PVE.mx);PVM.der.sousVoile=Math.round(performance.now()-PVE.t0);PVM.der.chauffe=Math.round(PVE.chMs);}
  loop._rebuildT=performance.now(); /* la construction vient de finir : la qualité auto ne lit pas les images qui suivent comme une faiblesse (comme à la fin d'un newTrack d'un trait) */
  if(PVE.ser){PVE.ser=false;if(PORTV.ser){PORTV.ser=false;try{voileSerpent(false);}catch(e){}}}
  try{const d=performance.now()-PVE.t0;if(!dep9&&TEL_NATIF&&d>300)window.__ccNote('portail','construction étalée '+Math.round(d)+' ms sous le voile',PVE.n+' tranches, pire '+Math.round(PVE.mx)+' ms');}catch(e){}
  PVE.libT=performance.now()+800;
  const chOk=PVE.chOk;PVE.chOk=false;
  if(PORTV.att===tok){PORTV.att=0;PORTV.vol=false;if(so)so();}
  try{if(MULTI&&MULTI.PF)MULTI.PF.leve();}catch(e){} /* (2026-12-13) le voile des trois feux du multi se lève ici, avec la caisse rendue */
  {const A=PVE.ann.splice(0),ok=!PVE.annJette&&!PVE.mort&&started&&!gameOver&&mode!=='boom';PVE.annJette=false; /* LES ANNONCES DU NIVEAU (bannière, musique, porte de l'orbite) : retenues pendant l'étalement, elles partent à l'ouverture du voile — jamais sur une partie finie */
   if(ok)for(const f of A){try{f();}catch(e){console.warn('annonce',e);}}PVE.regles.push([PVE.mort?'mort':'ok',A.length,ok?1:0]);if(PVE.regles.length>12)PVE.regles.shift();}
  if(dep9)mprLeve();
  if(chOk){CHAUFFE_R.t=0;ccConstr('chauffe');}} /* la chauffe du monde neuf est FAITE (sous le voile, par morceaux) : la passe entière de la 1re image (CHAUFFE_R.t) n'aurait plus rien à monter */
/* (2e tour) LA RÈGLE DE L'ÉTALEMENT (contrôle adverse : « elle roulait après sa mort ») :
   · PAUSE ou ARRIÈRE-PLAN (document caché) : l'étalement SE SUSPEND (rien ne se bâtit, le voile reste) et reprend où il en était ; le temps suspendu ne compte pas dans la borne du voile ;
   · MORT (la caisse explose : mode 'boom'), FIN DE PARTIE (endGame : QUITTER, écran de fin) ou retour au menu : l'étalement SE FINIT en tranches sous le voile, en mode « partie finie »
     (PVE.mort) : la fin de newTrack0G pose la caisse au départ de la piste neuve (le monde reste cohérent pour l'écran de fin et la réanimation) mais ne touche plus à l'état de la
     partie — ni mode='drive', ni vitesse, ni sons de course, ni campDebut — et les annonces du niveau sont jetées ;
   · NOUVELLE COURSE (resetGame, REJOUER, RECOMMENCER) ou tout autre newTrack : celui en cours se finit d'abord d'un trait (pveFinit), ses annonces jetées, puis la piste neuve se bâtit (état propre). */
/* (24/12/2026, session gameplay : « ni mort injuste ») L'ATTENTE DU PRÉ-BÂTI GÈLE LA BOUCLE COMME LA CONSTRUCTION. La caisse était « tenue » mais la partie courait encore derrière l'écran
   couvert : au couloir du canyon la paroi la tuait, un double-tap la faisait décoller et tomber, et les pouvoirs, la nitro, la frénésie et le bouclier s'usaient (jusqu'à 25 s, 60 s à la
   grotte). PVE.tient = le jeton du passage qui attend (prebRetient) : tant que c'est lui, l'image ne fait rien. La pause, la mort et la fin de partie gardent leur boucle, et
   l'image à recopier (PCV.copie) est dessinée d'abord. `?sans=portgel` = comme avant. */
const PORT_GEL=!/[?&]sans=[^&]*\bportgel\b/.test(location.search);
/* (24/12/2026, demande de la session principale) PAS EN COURSE À PLUSIEURS : les rivaux et le serveur n'attendent pas, et les poses envoyées tomberaient de 15 à 10 par seconde (le filet de MULTI) — le Survivant garde l'attente d'avant */
function pveTient(){return PORT_GEL&&!MULTI.on&&PORTV.att>0&&PVE.tient===PORTV.att&&!paused&&started&&!gameOver&&mode!=='boom'&&!PCV.copie;}
function pveTick(now){ /* (loop) vrai : cette image est celle de la construction */
  if(!PVE.ph)return pveTient();
  const t00=performance.now(),mort=!started||gameOver||mode==='boom';if(mort)PVE.mort=true;
  if(PVE.ph===4){if(mort||!(MULTI&&MULTI.PF&&MULTI.PF.attend()))pveSort();return true;} /* (2026-12-13, LE PORTAIL À TROIS FEUX du multi, multi/multi-portail.js) la construction est finie : la boucle reste gelée et la caisse tenue jusqu'aux 3 s communes à tous */
  if(!mort&&((paused&&!MPR.dep)||document.hidden)){if(!PVE.tz)PVE.tz=t00;return true;} /* suspendu — (25/12/2026) au départ d'une partie, la pause n'arrête pas l'attente : la feuille PAUSE est sous le voile */
  if(PVE.tz){const d9=t00-PVE.tz;PVE.tz=0;PVE.t0+=d9;PVE.v0+=d9;PVE.sus++;PVE.susMs+=d9;}
  const pr9=PVE.ph===1&&PVE.prem&&pvePrebReste(),t0=performance.now(),lim=t0+((pr9&&PVE.ser)||MPR.dep?PREBF.voileGros:PVE.tr); /* le reste du pré-bâti sous le serpent (rien ne se dessine) : des tranches de 45 ms, comme l'attente d'avant (prebRetient) */
  if(GV_PORT&&!PVE.ser&&t0-PVE.t0>PREBF.serpent*1000){PVE.ser=true;PORTV.ser=true;try{portSerpent();}catch(e){}}
  let fini=false;
  if(pr9){prebTravaille(lim);PVE.pb=(PVE.pb||0)+1;} /* le pré-bâti pas fini (attente coupée, passage en vol…) : son reste en tranches ICI, jamais d'un trait dans prebGraine */
  else if(PVE.ph===1){if(pvePas(lim)){if(PVE.chauffe&&PORTV.att===PVE.tok){PVE.ph=2;MPR.pi=new Set(trackMeshes);pveChauffePrep();}else fini=true;}}
  else if(PVE.ph===2&&mprRelief())MPR.refaire=true; /* (25/12/2026) le relief du canyon est encore chez son travailleur : on l'attend sous le voile (il surgissait d'un bloc) */
  else if(PVE.ph===2){if(MPR.refaire){MPR.refaire=false;pveChauffePrep();}if(!PVE.jcn){PVE.jcn=true;const l9=LIERC.libre;LIERC.libre=mprActif();try{jadeChauffeNiveau();}catch(e){}finally{LIERC.libre=l9;}} /* la chauffe propre à la jade (monuments de loin, grue) : sa propre image */
    else if(pveChauffe(lim)){PVE.chOk=true;PVE.ph=3;}}
  else if(PVE.ph===3){if(pveVide(lim)){if(mprActif()&&!mort){if(mprSolo()&&PVE.chOk)PVE.ph=5;else{mprListe();fini=true;}}else fini=true;}} /* (25/12/2026) phase 5 : le voile attend les programmes du monde neuf (moteur/monde-pret.js) ; à plusieurs ils passent seulement devant */
  else if(PVE.ph===5){if(mort||mprPas())fini=true;} /* sous le voile encore : les tâches remises pendant la construction (la carte postale du portail suivant, la jade qu'on quitte) et la route d'avant */
  const d=performance.now()-t0;PVE.n++;PVE.act+=d;if(d>PVE.mx)PVE.mx=d;
  try{if(d>8&&MG.lent)MG.lent('PV:etale',d);}catch(e){} /* la boîte de vol : les tranches sous le voile (Q « PV:etale » : nombre, total, pire) */
  if(fini){if(!mort&&MULTI&&MULTI.on&&MULTI.PF&&MULTI.PF.attend())PVE.ph=4;else pveSort();} /* (2026-12-13) en course à plusieurs : pas avant les 3 s des trois feux (ph 4) */
  return true;}
/* LES LIBÉRATIONS DIFFÉRÉES : la route d'avant (géométries) n'est plus rendue au GPU dans l'image du passage — elle l'est après, quelques-unes par image (PVE.lib, pveLib). */
function pveLib(now){if(PVE.ph||now-PVE.libT<0)return;
  if(PVE.apres.length){const lim=performance.now()+2;let f=PVE.apres[0]; /* les tâches remises (pveApres), ~2 ms par image ; une tâche qui rend un générateur est menée en tranches */
    try{while(f&&performance.now()<lim){if(f.it){if(f.it.next().done){PVE.apres.shift();f=PVE.apres[0];}}else{PVE.apres.shift();const r=f();if(r&&typeof r.next==='function'){PVE.apres.unshift({it:r});}f=PVE.apres[0];}}}
    catch(e){PVE.apres.shift();console.warn('pveApres',e);}
    return;}
  if(!PVE.lib.length)return;const lim=performance.now()+1.5;
  while(PVE.lib.length&&performance.now()<lim){const g=PVE.lib.pop();try{g.dispose();}catch(e){}PVE.libN++;}}
function pveVide(lim){ /* vrai : plus rien à faire (tâches remises, géométries d'avant) */
  while(performance.now()<lim){
    if(PVE.apres.length){const f=PVE.apres[0];try{if(f.it){if(f.it.next().done)PVE.apres.shift();}else{PVE.apres.shift();const r=f();if(r&&typeof r.next==='function')PVE.apres.unshift({it:r});}}catch(e){PVE.apres.shift();console.warn('pveApres',e);}continue;}
    if(PVE.lib.length){const g=PVE.lib.pop();try{g.dispose();}catch(e){}PVE.libN++;continue;}
    return true;}
  return !PVE.apres.length&&!PVE.lib.length;}
function pveApres(fn){if(!PVE.ph&&performance.now()>PVE.libT&&!PVE.apres.length){const r=fn();if(r&&typeof r.next==='function')PVE.apres.push({it:r});return;}PVE.apres.push(fn);} /* hors d'un passage (et 0,8 s après) : tout de suite ; sinon, une par image après lui */
function pvAnn(f){if(PORTV_ON&&PVE.ph&&PVE.dedans){PVE.ann.push(f);return;}f();} /* (newTrack0G) une annonce du niveau : retenue jusqu'à l'ouverture du voile pendant l'étalement, tout de suite sinon */
function pvFinPartie(){return PORTV_ON&&PVE.dedans&&PVE.mort;} /* (newTrack0G) l'étalement se finit sur une partie finie : ne pas toucher à son état */
window.dbgPortvCas=function(k){ /* (banc, 2e tour) l'état de la partie et de l'étalement ; ('sansprebati') : plus de pré-bâti dans cette partie (la map d'en face se bâtit au passage) */
  if(k==='sansprebati'){PREB.echecs=3;prebAnnule('banc');}if(k==='prebati'){PREB.echecs=0;}if(k==='pause')togglePause(); /* (la touche ⏸) */
  const mi=renderer.info,me=mi.memory;
  return {ph:PVE.ph,mort:PVE.mort,suspendu:!!PVE.tz,started:started,gameOver:gameOver,paused:paused,mode:mode,s:Math.round(s),L:Math.round(L),att:PORTV.att,vol:PORTV.vol,lieu:LVL.cur?(LVL.cur.carte||LVL.cur.id):null,
    jf:JF.lim===Infinity?'inf':'fini',pvd:{tC:Math.round(PVD.tC),att:PVD.att,urg:PVD.urg,lache:PVD.lache},prebEtat:PREB.W?(PREB.fait?'pret':'cours'):'',echecs:PREB.echecs,apres:PVE.apres.length,lib:PVE.lib.length,geo:me.geometries,tex:me.textures,progs:(mi.programs||[]).length,kmh:Math.round(vKmh())};};
window.dbgPortvEtale=function(){return {ph:PVE.ph,mort:PVE.mort,suspendu:!!PVE.tz,suspensions:PVE.sus,annRetenues:PVE.ann.length,regles:PVE.regles.slice(),voileDepuis:PVE.ph?Math.round(performance.now()-PVE.v0):0,on:PORTV_ON,enCours:PVE.ph,tr:PVE.tr,chauffe:PVE.chauffe,derniers:PVE.ms.slice(),aLiberer:PVE.lib.length,liberees:PVE.libN};};
/* LE DÉPART SANS LA MAP D'EN FACE (lot portv ; jadeprebati.md « hors des fichiers permis ») : la liaison des programmes de la map d'en face (prebLie) et son pré-bâti
   partaient dès la 1re image de la course (au départ, l'écran pivote, le téléphone chauffe, la caisse s'élance). Désormais rien avant PVD.s (7) secondes de COURSE
   (pause exclue), SAUF si le budget ne suffirait plus : on attend seulement si, après l'attente, le reste estimé du travail (PREB_CPU de cette map, ×1,15) tient
   encore en tranches plafonnées (PREBF.tr, 4 ms) aux images par seconde mesurées, avec 1,5 s de marge, avant le portail. Le calcul est dans pvAttendDepart. */
const PVD={s:7,tC:0,tP:0,att:0,urg:0,lache:false};
function pvCourse(now){if(!started||gameOver){PVD.tC=0;PVD.tP=0;PVD.lache=false;return;}const d=PVD.tP?now-PVD.tP:0;PVD.tP=now;if(running&&!paused&&d>0&&d<250)PVD.tC+=d;}
function pvLent(){return (PREB.ips||60)<=20.5;} /* la cadence réelle : 20 i/s ou moins (téléphone critical) */
function pvAttendDepart(c){if(PVD.tC>=PVD.s*1000||PVD.lache)return false; /* (2e tour) L'HYSTÉRÉSIS : une fois lâchée (budget trop court), l'attente ne reprend plus de la course — elle ne bascule plus d'une image à l'autre */
  const ips=Math.max(8,Math.min(60,PREB.ips||25)),v=Math.max(20,PREB.v||60),r9=(L-s)/v,att=PVD.s-PVD.tC/1000;
  const ref=PREB_CPU[c.t.carte]||(c.t.carte==='grotte'&&GRW.on?4500:PREB_CPU_DEF[c.t.carte])||1500,re=Math.max(0,ref*1.15-(PREB.W&&PREB.t===c.t?PREB.cpu:0));
  const besoin=re/(PREBF.tr*ips); /* s de course pour finir à 4 ms par image */
  if(r9-att-1.5<besoin){PVD.urg++;PVD.lache=true;return false;} /* le budget ne suffirait plus : on n'attend pas */
  PVD.att++;return true;}
/* (banc, lot portv) L'EMPREINTE DE LA SCÈNE : chaque objet dessinable, dans l'ordre de la scène — sa géométrie au mot près (tous ses attributs et son index), son nombre
   d'instances, le type et la couleur de sa matière, sa matrice s'il est figé (matrixAutoUpdate faux) ; `geo` = les géométries seules, `tout` = avec instances et matrices.
   Sert à prouver qu'un passage étalé bâtit le même monde qu'un passage d'un bloc. */
window.dbgPortvScene=function(){const h0=0x811c9dc5,vus=new Map();
  const fnv=function(h,a){if(!a||!a.buffer)return h;const u=new Uint32Array(a.buffer,a.byteOffset,a.byteLength>>2);for(let i=0;i<u.length;i++)h=Math.imul(h^u[i],16777619);return h>>>0;};
  const fnvS=function(h,t){t=String(t);for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return h>>>0;};
  const geoH=function(g){if(vus.has(g.id))return vus.get(g.id);let h=h0;for(const k of Object.keys(g.attributes).sort()){h=fnvS(h,k);h=fnv(h,g.attributes[k].array);}if(g.index)h=fnv(h,g.index.array);vus.set(g.id,h);return h;};
  let hg=h0,ht=h0,n=0;const l=[];
  scene.traverse(function(o){if(!o.geometry||!(o.isMesh||o.isPoints||o.isLine||o.isSprite))return;n++;const g=geoH(o.geometry),m=Array.isArray(o.material)?o.material[0]:o.material;
    let t=fnvS(h0,o.type+'|'+(o.name||'')+'|'+(m?m.type+(m.color?m.color.getHexString():''):''));
    if(o.isInstancedMesh){t=fnvS(t,o.count);t=fnv(t,o.instanceMatrix.array);}
    if(!o.matrixAutoUpdate)t=fnv(t,new Float32Array(o.matrixWorld.elements));
    hg=Math.imul(hg^g,16777619)>>>0;ht=Math.imul(Math.imul(ht^g,16777619)^t,16777619)>>>0;l.push((o.name||o.type).slice(0,24)+':'+g.toString(36)+':'+t.toString(36));});
  const f=new Float64Array(3);let hr=fnv(h0,Float64Array.of(L,NP));for(const A of [pts,T,Nn,B])for(const v of A){f[0]=v.x;f[1]=v.y;f[2]=v.z;hr=fnv(hr,f);} /* la route : pts, T, Nn, B au bit près */
  return {objets:n,route:hr.toString(36),geo:hg.toString(36),tout:ht.toString(36),l:l};};
/* (banc, lot portv) LA ROUTE BÂTIE D'AVANCE EN TRANCHES = LA ROUTE D'UN TRAIT ? dbgPortvRouteAB(carte, météo, graine) : la route de la map d'en face (pisteRoute, comme le pré-bâti :
   état de travail W, échange avec la piste vivante à CHAQUE tranche — prebAvec) menée une pause à chaque occasion (JF.lim = −1), puis la même d'un trait (JF.lim infinie) ;
   la mémoire des grottes (GRT_VUS) est remise entre les deux. Rend les deux empreintes (pts, T, Nn, B, L, les marques des modules) et le nombre de tranches. */
window.dbgPortvRouteAB=function(carte,meteo,graine){const zn=Math.max(0,(runStats.zones|0)-(LVL.tutoZ|0));const c={t:{carte:carte,meteo:meteo,teinte:null},z:(runStats.zones|0)+1,zn:zn};
  const vus0=(typeof GRT_VUS!=='undefined')?GRT_VUS.map(function(a){return a.slice();}):null,remet=function(){if(vus0){GRT_VUS.length=0;for(const a of vus0)GRT_VUS.push(a.slice());}};
  const h0=0x811c9dc5,fnv=function(h,a){const u=new Uint32Array(a.buffer,a.byteOffset,a.byteLength>>2);for(let i=0;i<u.length;i++)h=Math.imul(h^u[i],16777619);return h>>>0;};
  const hache=function(W){const f=new Float64Array(3);let h=fnv(h0,Float64Array.of(W.L,W.NP));for(const A of [W.pts,W.T,W.Nn,W.B])for(const v of A){f[0]=v.x;f[1]=v.y;f[2]=v.z;h=fnv(h,f);}
    const mk=JSON.stringify((W.tab.MODMARK||[]).map(function(m){return [m.i0,m.i1,m.fig||null];}));for(let i=0;i<mk.length;i++)h=Math.imul(h^mk.charCodeAt(i),16777619)>>>0;return h.toString(36);};
  const mene=function(lim){const W=pisteTravail(c),g=pisteRoute(graine,W);let n=0,fini=false;const l0=JF.lim;
    try{while(!fini){prebAvec(W,function(){JF.lim=lim;try{fini=g.next().done;}finally{JF.lim=l0;}});n++;}}finally{JF.lim=l0;}
    for(const m of W.tab.trackMeshes||[])if(m.geometry)m.geometry.dispose();return {h:hache(W),n:n,L:Math.round(W.L)};};
  remet();const a=mene(-1);remet();const b=mene(Infinity);remet();
  return {carte:carte,meteo:meteo,graine:graine,tranches:a,dunTrait:b,egales:a.h===b.h};};
