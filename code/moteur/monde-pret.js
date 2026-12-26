/* ===== LE MONDE EST PRÊT AVANT D'ÊTRE MONTRÉ (25/12/2026, Sacha : « le Canyon est toujours buggé… il y a du popping, des transparences sur le tunnel… règle ça une bonne fois pour toutes ») =====
   MESURÉ (le journal de son iPhone 13 Pro, puis un banc dont la puce met 525 ms par programme ; la sienne en met 781 juste après une installation) : en course, un objet dont le
   programme n'est pas encore lié n'est PAS dessiné (LE GARDE DE COURSE, interface/vignette-moteur.js : c'est ce qui évite le gel). Après chaque installation la puce n'a plus rien en
   cache. En passant de NUAGES au CANYON, le voile s'ouvrait au bout de 158 ms sur un canyon vide : le relief invisible 4,4 s, le tunnel et ses parois 3,3 s, les arbres et la route 66 3,3 s, la
   roche qui bouche le fond 4,3 s — puis tout surgissait, pièce par pièce. Sur un ordinateur tout est lié en 10 ms : le défaut ne s'y voyait pas, et la géométrie, elle, était bonne.
   DEUX CAUSES : (1) sous le voile du portail la boucle est gelée (pveTick) avant que le début de l'image soit posé (QLR.t0) : le budget de naissances (lierBudget, 3 programmes par image)
   n'était donc jamais remis — TROIS programmes du monde neuf naissaient sous le voile, puis le jeu croyait sa chauffe finie. Vrai pour tous les portails, vers toutes les maps ;
   (2) rien n'attendait les programmes : ni le portail, ni le départ d'une partie. Le relief du canyon rendu par son travailleur APRÈS l'ouverture surgissait lui aussi d'un bloc.
   DÉSORMAIS, au téléphone (le guichet de la puce allumé), au portail comme au départ (JOUER, REJOUER, RECOMMENCER) :
   · la chauffe sous le voile fait naître tout ce que le monde neuf montrera (LIERC.libre : aucune image ne se dessine, rien à étaler) ;
   · la phase 5 de pveTick (`mprPas`) attend que la puce ait rendu chacun de ces programmes — le relief, le tunnel, le décor, la route, les pièces, le CIEL de la map — et les fait passer
     devant tout le reste (guichetDevant) ; ce qui avait été sauté est alors dessiné une fois hors écran, puis le voile s'ouvre. Au-delà de 0,4 s, c'est le serpent de chargement ;
   · au départ, la même machine sert (`mondeDepart`) : le nuage blanc, le voile de l'atelier ou le volet tiennent, l'élan et la bannière partent à l'ouverture ;
   · 25 s au plus au portail (60 à la grotte), comme avant (pveMax), 40 s au départ : au-delà le voile s'ouvre et le garde fait son travail.
   · n'est attendu que ce que la première image montre : le portail du bout (plus de 3 km), les réserves de particules encore vides et les objets cachés passent juste derrière.
   MESURÉ (banc à 525 ms par programme) : portail nuages → canyon, 0 objet manquant (avant : relief absent 3,9 s, bouchon 3,9 s, parois du tunnel 2,8 s, ciel noir 1,6 s) ; JOUER une seconde après
   l'arrivée au menu : 18 s de serpent et rien ne manque (avant : 23 s, puis un monde troué jusqu'à 11 s). REJOUER vers une map jamais vue : 7,8 s la première fois, 0,6 s ensuite.
   Cache chaud (tous les lancements suivants) : tout est déjà prêt, le voile ne dure pas plus longtemps. L'ordinateur n'est pas touché. À plusieurs (Survivant) personne n'attend personne : les
   programmes du monde neuf passent seulement devant. `?sans=mondepret` : comme avant. `dbgMonde()` : les dernières attentes. Boîte noire : ligne « monde ». */
const MPR={ok:!/[?&]sans=([^&]*,)?mondepret(,|&|$)/.test(location.search),dep:false,voile:false,vu:false,refaire:false,av:null,P:[],R:[],tours:0,id:0,filet:0,n:0,nP:0,nR:0,tA:0,tM:0,nM:-1,plaf:0,l:[]};
function mprActif(){return MPR.ok&&GUI.on;}
function mprSolo(){try{return !MULTI.on;}catch(e){return true;}}
function mprCanyon(){return !!(LVL.cur&&LVL.cur.piste==='canyon');}
function mprRaz(){MPR.vu=false;MPR.refaire=false;MPR.P=[];MPR.R=[];MPR.tours=0;MPR.nP=0;MPR.nR=0;MPR.tA=0;}
/* CE QUE LE MONDE NEUF MONTRERA : un enfant de la scène visible, une pièce de la piste (cachée tant qu'elle est loin), ou un objet arrivé avec cette construction (MPR.av : la scène d'avant) */
function mprUtile(o){return !!o&&!o.isLight&&o!==GAR.root&&(o.visible||(MPR.pi&&MPR.pi.has(o))||!!(MPR.av&&!MPR.av.has(o))||(mprCanyon()&&(o===CY.mesh||o===CY.grp||o===CY_POUS.p||o===CY_VAU.im)));}
function mprMat(m,P){ /* les programmes de cette matière (toutes ses variantes) que la puce n'a pas encore rendus */
  const X=renderer.properties.get(m).programs;if(X)X.forEach(function(p){if(p&&p.program&&!guichetPret(p.program)&&P.indexOf(p)<0)P.push(p);});}
function mprManque(m){ /* (26/12/2026) les programmes que ce morceau de la chauffe n'a pas pu dessiner */
  const P=[];for(const o of m.o?[m.o]:m.sub)o.traverseVisible(function(x){const M=x.material;if(M)for(const q of Array.isArray(M)?M:[M])if(q.visible!==false)mprMat(q,P);});return P;}
function mprNait(L,sc){ /* les programmes de ces objets, sous les lumières de leur scène, lancés sans être lus ni comptés */
  const S=sc||scene,k9=S.children,l9=LIERC.libre;S.children=k9.filter(function(o){return o.isLight;}).concat(L);LIERC.libre=true;
  try{guichetPour('monde',function(){compileDoux(S,camera);});}catch(e){console.warn('monde',e);}finally{S.children=k9;LIERC.libre=l9;}}
function mprCiels(){ /* les matières du ciel d'arrivée (la règle de cielDeuxTemps, rendu/ciel2.js) : [matière, dans la petite scène de la passe lisse ?] */
  const C=skyDome.userData.ciel;if(!C)return [];if(!CIEL2.on)return [[C.plein,0]];
  if(LVL.jadeA>0)return C.jd?(JADE_CIEL_F<1?[[C.jdB,1],[C.jdN,0]]:[[C.jd,0]]):[[C.plein,0]];
  if(LVL.canyonA>0)return [[C.cy||C.plein,0]];
  if(LVL.villeA>0)return Math.max(LVL.pluieA||0,LVL.brumeA||0)>.9999?[[C.basV,1],[C.netV,0]]:[[C.plein,0]];
  return [[C.basN,1],[C.netN,0]];}
const MPR_V=new THREE.Vector3(),MPR_LOIN=3000,MPR_MAX=40000; /* MPR_MAX : JOUER dans la seconde qui suit la toute première ouverture après une installation — ~45 programmes à 0,5-0,8 s. Mieux vaut le serpent un peu plus longtemps qu'une caisse ou une montagne à moitié là */
function mprLoin(o){ /* vrai : à plus de 3 km de la caisse (le portail du bout de la piste, sa fenêtre) — inutile de retenir le voile pour lui */
  const g=o.geometry;if(!g)return false;o.updateWorldMatrix(true,false);const e=o.matrixWorld.elements;let r=0;
  if(o.frustumCulled&&!o.isInstancedMesh){if(!g.boundingSphere)try{g.computeBoundingSphere();}catch(x){return false;}const b=g.boundingSphere;if(!b||!(b.radius>=0))return false;MPR_V.copy(b.center).applyMatrix4(o.matrixWorld);r=b.radius*o.matrixWorld.getMaxScaleOnAxis();}
  else{if(Math.abs(e[12])+Math.abs(e[13])+Math.abs(e[14])<1)return false; /* posé à l'origine, ses pièces sont ailleurs (les pièces d'or, les réserves) : on ne sait pas */MPR_V.set(e[12],e[13],e[14]);r=200;}
  const d=MPR_V.distanceTo(carGroup.position);if(!VITE.ordre)return d-r>MPR_LOIN;
  return d-r>MPR_LOIN||(o===PCUBE.mem&&d>1000)||(o.frustumCulled&&!o.isInstancedMesh&&d>200&&r/d<.005);} /* (26/12/2026) la fenêtre du portail du bout dès 1 km (plus de dix secondes de route) ; et ce qui est trop petit pour être vu, moins de 3 points d'écran à cette distance (l'étiquette d'un pouvoir). Ils passent juste derrière */
/* ===== AU DÉPART, N'ATTENDRE QUE CE QUI SE VOIT (26/12/2026, Sacha : « quand on lance une partie en mode solo, c'était trop lent ») =====
   MESURÉ programme par programme, au point près : la même image de course dessinée avec, puis sans chaque programme, sur 17 maps et météos, à 200, 330 et 500 m du départ. Ne changent PAS UN POINT :
   les tunnels, le tube et le bouchon du canyon (à plus de 7 km), les cubes, la fenêtre et le halo du portail du bout, l'aura d'un fruit à plus de 600 m, les tours « au loin » et les réclames de la ville.
   Ils se préparent juste derrière, pendant les premières secondes de course : prêts bien avant d'être vus. Une liste écrite et prouvée, pas une règle « hors du champ » : la caméra de course ouvre de 74° à 135°.
   Les lumières et les oiseaux des nuages (moins de 500 points sur 3 millions) suivent aussi, les premiers. `?sans=vitevue` : comme avant. */
function mprTard(o){ /* vrai : dans le monde, mais pas dans l'image avant plusieurs secondes */
  if(!VITE.vue)return false;const n=o.name;let D=0;
  if(o===PCUBE.cub||o===PCUBE.halo)D=1000;else if(n==='aura fruit')D=600;else if(n==='nuEmbLumiere'||n==='nuEmbOiseaux')return true;
  else if(n==='ville réclames'){const a=o.instanceMatrix.array;let d=1e9;for(let i=0;i<o.count;i++){MPR_V.set(a[i*16+12],a[i*16+13],a[i*16+14]);d=Math.min(d,MPR_V.distanceTo(carGroup.position));}return d>700;} /* la plus proche */
  else if(n!=='tunnel'&&n!=='tunnelRoche'&&n!=='tunnelFacade'&&n!=='tube'&&n.slice(0,8)!=='ouvrage ')return false;
  o.updateWorldMatrix(true,false);let r=0;
  if(D){const e=o.matrixWorld.elements;if(Math.abs(e[12])+Math.abs(e[13])+Math.abs(e[14])<1)return false;MPR_V.set(e[12],e[13],e[14]);}
  else{D=6000;const g=o.geometry;if(!g)return false;if(!g.boundingSphere)try{g.computeBoundingSphere();}catch(x){return false;}const b=g.boundingSphere;if(!b||!(b.radius>=0))return false;MPR_V.copy(b.center).applyMatrix4(o.matrixWorld);r=b.radius*o.matrixWorld.getMaxScaleOnAxis();}
  return MPR_V.distanceTo(carGroup.position)-r>D;}
function mprTardes(t){ /* les matières de cette map qu'on ne voit pas du départ : au menu, elles passent derrière le reste (mprRange) */
  const L=[];if(VITE.vue&&t)try{
    if(t.carte==='ville'){L.push(villeMatToursLoin(),villeMatNeonLoin(),villeMatPub());if(VILLE_VERRE_V)L.push(vitreMatToursNeonLoin());}
    else if(prebPisteDe(t)==='canyon'&&CANYON_OK&&CY.mat){ /* CY.mat : né avec le premier canyon bâti ; avant, rien à ranger (la zone « course » a vu l'erreur en console, 26/12/2026) */const M9=cyMonuMats();L.push(M9.r,M9.l,M9.b,M9.g);if(TUN2_ON)L.push(cyT2Mats().o);}
    else if(t.carte==='nuages'){if(NUEMB.A)L.push(NUEMB.A.material);if(NUEMB.B)L.push(NUEMB.B.material);}
    if(PCUBE.cub)L.push(PCUBE.cub.material,PCUBE.mem.material,PCUBE.halo.material);}catch(e){console.warn('monde : tard',e);}
  return L;}
function mprVide(o){ /* vrai : une réserve encore vide (particules, panneaux, rangées). Elle se dit visible jusqu'à son premier dessin (tirelire-reserves.js), mais ne montre rien : le voile ne l'attend pas */
  const g=o.geometry;if(!g)return false;if(VITE.oeil&&oeilNul(o))return true; /* (26/12/2026) les halos des feux, à la taille zéro depuis les feux LED */if(VITE.ordre&&o===TRACE.mesh)return true; /* (26/12/2026) la trace de gomme : effacée à chaque départ. MESURÉ : née pendant l'attente, elle la rallongeait de 1,2 s (300 ms par programme) à 2,5 s, sur toutes les maps */
  if(o.isInstancedMesh)return !o.count;if(g.isInstancedBufferGeometry)return g.instanceCount===0;
  if((o.isPoints||VITE.ordre&&o.isLine)&&g.attributes.position){const a=g.attributes.position.array;return a[1]<-9e4&&a[a.length-2]<-9e4;}return false;}
function mprOmbre(){ /* le programme de la passe d'ombre appartient à three et ne naît qu'au premier dessin d'une ombre — donc après le voile : la caisse roulait 4 s sans ombre. On en dessine une ici, la caisse seule, hors écran */
  const sm=renderer.shadowMap;if(!sm.enabled||!sun.castShadow||!CHAUFFE_R.rt||(renderer.info.programs||[]).some(function(p){return p.name==='MeshDepthMaterial';}))return;
  const k9=scene.children,a9=sm.autoUpdate,n9=sm.needsUpdate,c9=renderer.getRenderTarget(),l9=LIERC.libre;scene.children=k9.filter(function(o){return o.isLight||o===carGroup;});LIERC.libre=true;sm.autoUpdate=true;sm.needsUpdate=true;
  try{guichetPour('monde',function(){renderer.setRenderTarget(CHAUFFE_R.rt);renderer.render(scene,camera);});}catch(e){console.warn('monde : ombre',e);}
  finally{scene.children=k9;sm.autoUpdate=a9;sm.needsUpdate=n9;LIERC.libre=l9;renderer.setRenderTarget(c9);}}
const MPR_QUI=/[?&]mondequi=1\b/.test(location.search)?[]:null; /* (banc) `?mondequi=1` : les objets que le voile attend, avec leur distance (dbgMonde().qui) */
function mprQui(o){const P=[];for(const m of [].concat(o.material))if(m)mprMat(m,P);if(!P.length)return;const c=[];for(let q=o;q&&c.length<5;q=q.parent)c.push(q.name||q.type);o.updateWorldMatrix(true,false);
  MPR_QUI.push(P.map(function(p){return '#'+p.id;}).join('+')+' '+c.join('<')+(o.isInstancedMesh?' x'+o.count:'')+' à '+Math.round(MPR_V.setFromMatrixPosition(o.matrixWorld).distanceTo(carGroup.position))+' m, posé en '+MPR_V.toArray().map(Math.round).join(','));}
function mprListe(){ /* ce qui manque encore à la puce pour montrer ce monde : A, ce que la première image montre (le voile l'attend : rend combien) ; B, ce qui est caché pour l'instant, juste derrière */
  const A=[],B=[],V=new Map();MPR.pi=new Set(trackMeshes);
  const prend=function(m,L,f){if(!m||(VITE.ordre&&!f&&m.visible===false))return;if(Array.isArray(m)){for(const x of m)prend(x,L,f);return;}const v=V.get(m);if(v===A||v===L)return;V.set(m,L);mprMat(m,L);};
  const va=function(o,L,tout,map){if(!o.visible&&!tout||L===A&&mprTard(o))L=B;if(o.material){const l=L===A&&!tout&&(!map&&mprVide(o)||mprLoin(o))?B:L;if(VITE.ordre&&l===A&&!Array.isArray(o.material)&&!renderer.properties.get(o.material).programs)mprNait([o]); /* (26/12/2026) montré, et pas encore né (la poussière de la grotte) : il naît ici, sinon il coûtait un tour de plus */if(MPR_QUI&&l===A)mprQui(o);prend(o.material,l);prend(o.customDepthMaterial,l);}for(const c of o.children)va(c,L,tout,map);}; /* `map` : un objet de la piste, même encore vide (ses rangées se remplissent à la première image) */
  /* du plus grand au plus petit : si le plafond tombe, c'est le détail qui manque, pas la montagne */
  for(const c of mprCiels()){if(!c[0])continue;const q=new THREE.Mesh(skyDome.geometry,c[0]);q.frustumCulled=false;mprNait([q],c[1]?CIEL2.sc:null);prend(c[0],A);}
  const cy=mprCanyon()?[CY.mesh,CY.grp]:[];for(const o of cy)if(o&&o.parent===scene)va(o,A,true);
  for(const o of trackMeshes)if(o&&o.parent===scene)va(o,A,false,true);
  for(const o of scene.children)if(!MPR.pi.has(o)&&cy.indexOf(o)<0&&mprUtile(o))va(o,A,false,!!(MPR.av&&!MPR.av.has(o))||(VITE.ordre&&o===COTON.root)); /* (26/12/2026) les nuages de coton : leurs rangées se remplissent à la première image */
  mprOmbre();for(const p of renderer.info.programs||[])if(p.name==='MeshDepthMaterial'&&p.program&&!guichetPret(p.program))A.push(p); /* les ombres : la matière de profondeur appartient à three, aucun objet ne la porte */
  if(VITE.loupe&&MPR.dep&&!loupePrete()){if(!LOUPE.nee)guichetPour('monde',function(){const l9=LIERC.libre;LIERC.libre=true;try{loupeChauffe();}finally{LIERC.libre=l9;}}); /* (26/12/2026) la loupe : attendue si la puce est rapide (à chaud), la première juste derrière sinon — le jeu se dessine sans elle en attendant */
    const Z=[];mprMat(LOUPE.quad.material,Z);mprMat(acesPass.material,Z);if(GUI.ms<50)A.push(...Z);else B.unshift(...Z);}
  for(const e of [[A,true],[B,false]])for(const o of mprReserves(e[1])){if(!renderer.properties.get(o.material).programs)mprNait([o]);prend(o.material,e[0],true);}
  const P=A.filter(function(p,i){return A.indexOf(p)===i;}),S=B.filter(function(p,i){return B.indexOf(p)===i&&P.indexOf(p)<0;});
  for(const L of [S,P])for(let i=L.length-1;i>=0;i--)guichetDevant(L[i].program,true); /* le dernier passé est le premier servi */
  MPR.P=P;MPR.aw=P.length;return P.length;}
/* AU MENU, LA FILE DANS L'ORDRE UTILE. Après une installation la puce met une demi-minute à tout préparer ; les programmes cachés de la scène y partaient dans l'ordre de leur création — les satellites
   de l'orbite d'abord. D'abord ce que toute course montre (la route, les pièces, la caisse, l'ombre, le feu), puis le canyon quand c'est la map du prochain départ : chaque seconde passée au menu
   raccourcit d'autant l'attente du JOUER. Rien n'est ajouté, rien n'est dessiné : seul l'ordre change (rang 1, derrière ce que le menu attend). */
/* (26/12/2026) LE BON ORDRE (app). La route passait derrière des réserves cachées (flammes, feuilles, cristaux) que la première image ne montre pas. Les rangs, dans l'ordre : ce que l'écran attend ; la route
   (toutes les maps l'ont) ; la map du prochain départ ; ce que la scène montre ; le caché ; le reste (rang 2). */
function mprRange(F){
  const de=function(L){const U=new Set(),f=function(m){if(!m)return;if(Array.isArray(m)){m.forEach(f);return;}if(m.visible===false)return;const X=renderer.properties.get(m).programs;if(X)X.forEach(function(p){U.add(p.program);});};
    for(const o of L)if(o)o.traverse(function(x){if(x!==TRACE.mesh)f(x.material);});return U;};
  const W=PREB.W&&PREB.dep?(PREB.W.scn||[]).concat(PREB.W.decorTM||[]):[];
  const U1=de(trackMeshes.concat([CONTACT.m,contactShadow],VITE.suite?[NFEU.m,NFEU.h]:[]));if(VITE.oeil)for(const p of renderer.info.programs||[])if(p.name==='MeshDepthMaterial')U1.add(p.program); /* l'ombre du soleil : toute course la montre */
  const U2=de(W.concat(VITE.suite&&SUITE.t?suiteScene(SUITE.t):[])),UC=new Set(CY_PRG.P||[]),U3=de(scene.children.filter(function(o){return !o.isLight&&o.visible&&!mprVide(o);}));
  const UT=new Set();for(const m of mprTardes(SUITE.t)){const X=renderer.properties.get(m).programs;if(X)X.forEach(function(p){UT.add(p.program);});}
  /* (26/12/2026, « VITE.file ») la pluie de l'écran titre (cœurs, billets, pièces, éclats) : dessinée dès l'ouverture, elle passait devant la route. Un décor qui tombe : juste après la route, quelques secondes plus tard au tout premier lancement */
  if(VITE.file&&RICH.pret){const M=[];for(const q in RICH.M)M.push(...[].concat(RICH.M[q]));if(RICH.gl[0])M.push(RICH.gl[0].s.material);const UD=new Set();for(const m of M){const X=m&&m.isMaterial&&renderer.properties.get(m).programs;if(X)X.forEach(function(p){UD.add(p.program);});}
    for(const x of F)if(!x.dec&&UD.has(x.p)&&!U1.has(x.p)){x.dec=1;if(x.rang===0&&x.r0>0)x.rang=x.r0;}}
  const k=function(x){return x.rang===0?0:x.rang>1?7:U1.has(x.p)?1:x.dec?suiteTri()?6:2:UT.has(x.p)?5:U2.has(x.p)||UC.has(x.p)||SUITE.P.has(x.p)?3:U3.has(x.p)?4:6;},L=[[],[],[],[],[],[],[],[]];
  for(const x of F)L[k(x)].push(x);F.length=0;for(const l of L)for(const x of l)F.push(x);}
function mprMenu(){
  if(!mprActif()||!(GUI.ouvert||GUI.suite)||PAQ.course||(started&&!gameOver))return;
  if(VITE.file){const j9=suiteTri();if(j9&&!SUITE.tri){for(const x of GUI.file)if(x.rang===0&&x.r0>0)x.rang=x.r0;MPR.nM=-1;MPR.tM=0;}SUITE.tri=j9;} /* (26/12/2026) JOUER vient d'être tapé : ce que l'écran titre réclamait encore retourne à sa place, derrière la route */
  const t=performance.now();if(t-MPR.tM<(VITE.suite?60:200))return;MPR.tM=t;
  if(!VITE.suite){mprMenu0(t);return;}
  GUI.tient=true;try{mprMenu0(t);}finally{GUI.tient=false;}guichetPompe(performance.now());} /* (26/12/2026) chaque naissance envoyait aussitôt la tête de la file, pas encore rangée */
function mprMenu0(t){
  let c=null;try{c=prebDepCible();}catch(e){}
  if(VITE.suite){if(c&&c.t)try{suitePas(c.t,t+(GUI.ouvert?6:20));}catch(e){console.warn('suite',e);}} /* (26/12/2026) les programmes de la map du prochain départ (moteur/suite-puce.js) */
  else if(c&&c.t&&prebPisteDe(c.t)==='canyon')try{canyonProgs(c.t);}catch(e){console.warn('monde : menu',e);}
  if(MPR.nM===GUI.n)return;MPR.nM=GUI.n; /* des programmes neufs dans la file : on range */
  const F=GUI.file,U=new Set(),pi=new Set(trackMeshes),R9=[coinIM,coinIM2,CONTACT.m,NFEU.m,NFEU.h];if(F.length<2)return;
  const prend=function(m){if(!m)return;if(Array.isArray(m)){m.forEach(prend);return;}const X=renderer.properties.get(m).programs;if(X)X.forEach(function(p){U.add(p.program);});};
  for(const o of scene.children)if(!o.isLight&&(o.visible||pi.has(o)||R9.indexOf(o)>=0))o.traverse(function(x){prend(x.material);});
  if(VITE.ordre){mprRange(F);return;}
  const U2=new Set(CY_PRG.P||[]),k=function(x){return x.rang===0?0:x.rang>1?4:U.has(x.p)?1:U2.has(x.p)?2:3;},L=[[],[],[],[],[]];
  for(const x of F)L[k(x)].push(x);F.length=0;for(const l of L)for(const x of l)F.push(x);}
/* CE QUI PARAÎT DANS LES PREMIÈRES SECONDES sans être dans la scène d'arrivée. `monde` : les poussières de la map (nées à la 1re image) et le feu de l'élan du départ, attendus comme le reste ;
   les étoiles des pièces, la trace de gomme et les billets partent à la puce JUSTE DERRIÈRE le monde, sans retenir le voile. */
function mprEspace(){ /* (26/12/2026) l'espace ne s'allume qu'à la première image (orbiteTick) : le voile n'attendait ni le soleil, ni les satellites, ni les rochers, ni l'anneau de Saturne — ils arrivaient 2 à 3 s en retard */
  const L=[SOLEIL].concat(SATS.filter(function(o){return o.count>0;}));if(ROCHES.count>0)L.push(ROCHES);if(planetGroup.userData.peint==='saturne')L.push(SATU.ann);
  try{if(GEANTS.liste.length){for(const m of GT_LUNES.concat(GT_VOLS))if(m.userData.on)L.push(m);if(GEANTS.ep)L.push(GT_EPAVE);if(GEANTS.com)L.push(GT_GRAINS);if(GEANTS.nap)L.push(...GT_NAPPES);}}catch(e){}
  return L;}
function mprReserves(monde){const L=[];
  try{if(monde){if(mprCanyon())L.push(cyPousPoints());else if(LVL.cur&&LVL.cur.piste==='grotte')L.push(grtPartObj());else if(LVL.cur&&LVL.cur.carte==='nuages'&&NPOU.on){nuPouInit();L.push(NPOU.mesh);}else if(VITE.ordre&&LVL.espaceA>0)L.push(...mprEspace());if(MPR.dep)L.push(NFEU.m,NFEU.h);if(VITE.oeil&&CONTACT.m)L.push(CONTACT.m);}
    else{if(!TRACE.pos)traceInit();L.push(NFEU.m,NFEU.h,PXO.im,PSTAR.im,TRACE.mesh,BILL_IM);}}catch(e){console.warn('monde : réserves',e);}
  return L.filter(function(o){return o&&o.material;});}
function mprRelief(){return mprActif()&&mprSolo()&&mprCanyon()&&!!CY.attente&&performance.now()-PVE.v0<pveMax();} /* le relief du canyon est encore chez son travailleur (il se pose dès qu'il répond : cyMondePose) */
function mprPas(){ /* (pveTick, phase 5) vrai : le monde peut être montré */
  const t=performance.now();if(!MPR.tA)MPR.tA=t;
  if(!MPR.vu){MPR.vu=true;MPR.nP=Math.max(MPR.nP,mprListe());}
  lierPret(); /* ce que la puce a rendu (le guichet le lit, une fois par image, en tête de loop) */
  MPR.P=MPR.P.filter(function(p){return p.program&&!guichetPret(p.program);});
  if(t-PVE.v0>(MPR.dep?Math.max(MPR_MAX,pveMax()):pveMax())){MPR.plaf++;return true;}
  if(MPR.P.length)return false;
  if(VITE.ordre)MPR.R=MPR.tours&&!MPR.aw?[]:MPR.R.filter(function(m){return !m.att||m.att.some(function(p){return p.program&&guichetPret(p.program);});}); /* (26/12/2026) un tour de plus seulement si un programme que ce morceau montre est arrivé entre-temps : il y avait trois tours pour rien, 0,3 à 0,4 s à chaque départ */
  if(MPR.R.length&&MPR.tours<3){PVE.Q=MPR.R;PVE.i=0;MPR.nR+=MPR.R.length;MPR.R=[];MPR.tours++;MPR.vu=false;PVE.ph=2;return false;} /* ce que la chauffe avait sauté : dessiné une fois hors écran (l'état de la puce), puis on relit la liste */
  return true;}
function mprFin(quoi){ /* (pveSort) l'attente est finie : notée, et plus rien n'est retenu de l'ancien monde */
  if(MPR.tA||MPR.dep){const ms=Math.round(performance.now()-PVE.v0),r={quoi:quoi,carte:LVL.cur?(LVL.cur.carte||LVL.cur.id)+'-'+(LVL.cur.meteo||''):'',ms:ms,attente:MPR.tA?Math.round(performance.now()-MPR.tA):0,programmes:MPR.nP,redessines:MPR.nR,tours:MPR.tours,manque:MPR.P.length};
    MPR.n++;MPR.l.push(r);if(MPR.l.length>12)MPR.l.shift();
    try{if(TEL_NATIF&&r.attente>300)window.__ccNote('monde',quoi+' '+r.carte+' : voile '+ms+' ms, dont '+r.attente+' à attendre '+r.programmes+' programmes'+(r.manque?' ('+r.manque+' pas prêts, plafond)':''));}catch(e){}}
  MPR.av=null;MPR.pi=null;MPR.P=[];MPR.R=[];MPR.tA=0;MPR.vu=false;MPR.refaire=false;}
function mprAttend(){return mprActif()&&mprSolo()&&!PARK.on;} /* (departAttend) le départ attendra la map elle-même (mondeDepart) : inutile d'attendre tout le paquet « course » avant de la poser */
/* LE DÉPART (JOUER : interface/chute-libre.js, interface/garage-rendu.js ; REJOUER, RECOMMENCER : resetGame). La piste est bâtie, la caisse posée ; ce qui couvre l'écran (le nuage du piqué, le voile de
   l'atelier, le volet) tient tant que MPR.voile est vrai, la boucle est gelée comme au portail, puis `f` (l'élan du départ) part et le voile se retire après deux vraies images. */
function mondeDepart(f){
  if(!mprActif()||!started||gameOver||PVE.ph||PARK.on||!mprSolo()||!PVE.chauffe){f();return;}
  const t=performance.now();mprRaz();MPR.av=null;MPR.pi=new Set(trackMeshes);MPR.dep=MPR.voile=true;MPR.id++;
  PVE.tok=0;PVE.so=null;PVE.g=null;PVE.pb=0;PVE.mort=false;PVE.ann.length=0;PVE.ann.push(f);PVE.annJette=false;PVE.tz=0;PVE.prem=false;PVE.ser=false;PVE.chOk=false;PVE.t0=PVE.v0=t;PVE.n=PVE.mx=PVE.act=PVE.chN=PVE.chMs=0;
  {const v=document.getElementById('voileSerpent');if(v&&v.classList.contains('on')){PVE.ser=true;PORTV.ser=true;}} /* le serpent de departAttend est déjà là : il reste, sans clignoter */
  PVE.ph=2;pveChauffePrep();
  clearTimeout(MPR.filet);const veille=function(){if(!MPR.voile)return;if(MPR.dep&&PVE.ph){MPR.filet=setTimeout(veille,4000);return;}mprOuvre();};MPR.filet=setTimeout(veille,44000);} /* filet : l'attente a son plafond (pveMax) ; si elle est finie et que le voile est resté, il se lève ici */
function mprOuvre(){MPR.voile=false;clearTimeout(MPR.filet);try{voileSerpent(false);}catch(e){}}
function mprLeve(){ /* la partie court : le voile se retire après deux vraies images (1,5 s au plus) */
  const id=++MPR.id,i0=window.__imagesJeu|0,fin=function(){if(id===MPR.id&&MPR.voile)mprOuvre();};let k=0;
  const pas=function(){if(id!==MPR.id||!MPR.voile)return;if(((window.__imagesJeu|0)-i0)>=2||++k>40){fin();return;}requestAnimationFrame(pas);};
  requestAnimationFrame(pas);setTimeout(fin,1500);}
function mprQuand(f){ /* `f` tout de suite, ou dès que le voile du départ peut se retirer */
  if(!MPR.voile){f();return;}const pas=function(){if(MPR.voile){setTimeout(pas,30);return;}f();};setTimeout(pas,30);}
/* LE CIEL NE MANQUE PLUS PENDANT UN FONDU (rendu/ciel2.js). Entre deux maps, et sous le fond musical, c'est le programme COMPLET du ciel qui sert (36 000 caractères) : pas encore rendu par la puce, le dôme
   n'était pas dessiné — jusqu'à 1,2 s sans ciel. Le ciel de la carte la plus présente prend alors sa place, comme sur l'ordinateur, et le complet est demandé une fois. */
function mprCielPlein(C){ /* vrai : le ciel complet peut servir */
  if(!mprActif()||!started||gameOver)return true;
  const X=renderer.properties.get(C.plein),p=X.currentProgram;if(p&&p.program&&guichetPret(p.program))return true;
  if(!MPR.cielD){MPR.cielD=true;const q=new THREE.Mesh(skyDome.geometry,C.plein);mprNait([q]);const p9=renderer.properties.get(C.plein).currentProgram,r9=p9&&p9.program&&GUI.E.get(p9.program);if(r9&&r9.e===0)r9.rang=0;}
  return false;}
window.dbgMonde=function(){return {on:mprActif(),dep:MPR.dep,voile:MPR.voile,ph:PVE.ph,attendus:MPR.P.map(function(p){return p.name;}),n:MPR.n,plafonds:MPR.plaf,qui:MPR_QUI||undefined,l:MPR.l.slice()};};
