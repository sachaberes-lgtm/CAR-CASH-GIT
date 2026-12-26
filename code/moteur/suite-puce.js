/* ===== LA PUCE NE S'ARRÊTE PLUS ENTRE LE FILM ET LA PREMIÈRE COURSE (26/12/2026, Sacha : « le lancement du jeu, l'écran de démarrage, et quand on lance une partie en mode solo, c'était trop lent ») =====
   MESURÉ (banc « chrono », iPhone juste après une installation, 781 ms par programme, JOUER 1 s après le menu) : les douze programmes du menu prêts, la puce se reposait jusqu'à la fin du film ; puis elle
   préparait les pièces, les fruits et les cristaux — une image cachée sous le film les avait réclamés — AVANT la route ; et les tours, les falaises et les ciels de la map tirée ne naissaient qu'au JOUER.
   Désormais, dans l'app :
   · dès que le menu est prêt, le film encore à l'écran, la puce passe à la suite (GUI.suite : rang 1) ; elle ne s'arrête plus jusqu'à la course ;
   · la file se range à l'instant où le menu s'ouvre, avant tout envoi : la route, la map du prochain départ, le visible, le caché (mprRange, moteur/monde-pret.js) ;
   · les programmes de la map du prochain départ naissent dès qu'on la connaît : son ciel, puis les objets du monde bâti d'avance (PREB.W), et le peu qui naît d'ordinaire à la première image ;
   · du JOUER jusqu'au lever du voile, un dessin ne fait plus passer personne devant : c'est la liste de ce que la première image montre (mprListe) qui décide.
   Rien n'est dessiné en plus, aucun programme n'est ajouté : seul le moment change. L'app seulement ; `?sans=vitesuite` : comme avant. `dbgSuite()`. */
const SUITE={t:null,L:[],Q:null,i:0,cy:false,P:new Set(),n:0,ms:0,pire:0,fin:0};
function suiteActif(){return VITE.suite&&mprActif();}
function suiteTri(){try{return VITE.suite&&!!(CHUTE.go||GAR.go||MPR.dep);}catch(e){return false;}} /* (guichetDevant) vrai : JOUER est tapé, ou le voile du départ est posé — un dessin ne range plus la file */
function suiteOuvre(){ /* (introPartir, puis l'ouverture du guichet) la file rangée AVANT que la puce ne reçoive la suite */
  const r=GUI.rang;GUI.suite=true;MPR.tM=0;MPR.nM=-1;GUI.rang=1;try{mprMenu();}catch(e){console.warn('suite',e);}finally{GUI.rang=r;}try{guichetVeille();}catch(e){}}
function suiteCiels(t){ /* le ciel de cette map (la règle de mprCiels, avant que le niveau ne soit posé) : [matière, dans la petite scène de la passe lisse ?] */
  const C=skyDome.userData.ciel,p9=prebPisteDe(t);if(!C||!CIEL2.on)return [];
  if(p9==='jade')return C.jd?(JADE_CIEL_F<1?[[C.jdB,1],[C.jdN,0]]:[[C.jd,0]]):[];
  if(p9==='canyon')return C.cy?[[C.cy,0]]:[];
  if(t.carte==='ville')return [[C.basV,1],[C.netV,0]];
  return [[C.basN,1],[C.netN,0]];}
function suiteScene(t){ /* les objets de cette map qui sont déjà dans la scène, cachés */
  if(t.carte==='nuages')return [COTON.root,NPOU.mesh];
  if(t.carte==='espace')return [SOLEIL,planetGroup.userData.globe,planetGroup.userData.atmo,planetGroup.userData.halo].concat(t.meteo==='matin'?SATS:[ROCHES],t.meteo==='soir'?[SATU.ann]:[]);
  return [];}
function suiteNote(m){const X=m&&renderer.properties.get(m).programs;if(X)X.forEach(function(p){if(p&&p.program)SUITE.P.add(p.program);});}
function suiteFile(W,t){ /* les objets du monde bâti d'avance, un seul par matière et par sorte (en exemplaires ou non : ce sont deux programmes) */
  if(t.carte==='ville')return villeEssais(new THREE.BoxGeometry(1,1,1)).children.slice(); /* la ville ne se bâtit qu'au départ (buildVoxCity) : un objet d'essai par matière, comme sa chauffe — toutes les tours avant tous les néons */
  const J=PREB.jadeM&&PREB.jadeM.J&&PREB.jadeM.J.root, /* la jade bâtie d'avance attend à part (la carte gardée) */
    V=new Set(),L=[];for(const o of (J?[J]:[]).concat(W.scn||[],W.decorTM||[]))if(o&&o.traverse)o.traverse(function(x){const M=x.material;if(!M)return;
    for(const m of Array.isArray(M)?M:[M]){if(m.visible===false)continue;const k=m.uuid+(x.isInstancedMesh?x.instanceColor?'c':'i':x.isPoints?'p':x.isSprite?'s':'');if(V.has(k))continue;V.add(k);L.push(x);break;}});
  return L;}
function suitePas(t,lim){ /* (mprMenu) les programmes de la map `t` naissent, jusqu'à l'échéance ; vrai : ce pas a travaillé */
  const S=SUITE,a=performance.now();let w=0;
  if(S.t!==t){S.t=t;S.Q=null;S.i=0;S.cy=false;S.fin=0;S.P=new Set();S.L=suiteCiels(t).map(function(c){return function(){const q=new THREE.Mesh(skyDome.geometry,c[0]);q.frustumCulled=false;return [q,c[1]?CIEL2.sc:null];};});
    if(prebPisteDe(t)==='grotte')S.L.push(function(){return [grtPartObj()];});if(t.carte==='nuages'&&NPOU.on)S.L.push(function(){nuPouInit();return NPOU.mesh?[NPOU.mesh]:null;});}
  const nait=function(o,sc){if(!renderer.properties.get(o.material).programs)mprNait([o],sc);suiteNote(o.material);S.n++;w++;};
  while(S.L.length&&performance.now()<lim){const f=S.L.shift();try{const r=f();if(r)nait(r[0],r[1]);}catch(e){console.warn('suite',e);}}
  if(!S.L.length&&!S.cy&&performance.now()<lim){if(prebPisteDe(t)==='canyon'){while(performance.now()<lim){if(!canyonProgs(t)){S.cy=!!(CY_PRG.L&&CY_PRG.k>=CY_PRG.L.length);break;}w++;}}else S.cy=true;} /* le canyon a sa liste (maps/canyon-mine.js) : le relief n'est pas toujours là, on y revient */
  if(!S.L.length&&S.cy&&!S.fin&&PREB.W&&PREB.dep&&(PREB.fait||prebAssez(1))&&PREB.t===t){if(!S.Q){S.Q=suiteFile(PREB.W,t);S.i=0;}
    while(S.i<S.Q.length&&performance.now()<lim){const o=S.Q[S.i++];try{mprNait([o]);for(const m of Array.isArray(o.material)?o.material:[o.material])suiteNote(m);S.n++;w++;}catch(e){console.warn('suite',e);}}
    if(S.i>=S.Q.length){S.fin=performance.now();S.Q=[];}}
  const d=performance.now()-a;if(w){S.ms+=d;if(d>S.pire)S.pire=d;}
  return w>0;}
/* ===== LA PREMIÈRE PARTIE APRÈS UNE INSTALLATION COMMENCE PAR UNE MAP LÉGÈRE (26/12/2026, app) =====
   MESURÉ (781 ms par programme, JOUER 1 s après le menu, v1826), programmes que la première image attend : grotte 6 (3,8 s), nuages 6 (4,7 s), canyon 8 (6,5 s), espace 8 (6,5 s), ville 10 (7,8 s),
   jade 14 (11,5 s). Tant que la puce est lente (même le programme le plus vite rendu a pris 100 ms) ET qu'il lui reste du travail, le DÉPART ne tire ni la jade ni la ville. Le reste du tirage ne change pas
   (les trois dernières maps écartées, le canyon rare) ; les portails, les liens de test et tous les lancements suivants non plus. `?sans=viteleger` : comme avant. */
const LEGER={n:0};
function puceFroide(){return GUI.on&&GUI.msMin<1e8&&GUI.msMin>=100&&GUI.file.length+GUI.vol.length>4;}
function tirageLeger(ids){if(!VITE.leger||!puceFroide())return ids;const L=ids.filter(function(k){return k!=='jade'&&k!=='cryptoville';});if(!L.length||L.length===ids.length)return ids;LEGER.n++;return L;}
window.dbgSuite=function(){return {on:suiteActif(),leger:LEGER.n,suite:GUI.suite,map:SUITE.t?SUITE.t.carte+'-'+SUITE.t.meteo:null,nes:SUITE.n,programmes:SUITE.P.size,ms:Math.round(SUITE.ms),pire:Math.round(SUITE.pire),fini:Math.round(SUITE.fin)};};
