/* ===== L'OMBRE DE LA CAISSE EN UN MINIMUM DE DESSINS (2026-10-25, passe perf mobile : « réduire les appels de dessin ») =====
   MESURÉ (iPhone 13 Pro, niveau 9, dbgAppels) : 12 appels « MeshDepthMaterial <carrosserie> » — la passe d'ombre dessine À PART chaque
   maillage de la caisse (chaque lot soudé, chaque pièce d'essieu), alors qu'elle les dessine tous avec la MÊME matière de profondeur.
   three r128 (getDepthMaterial) ne lit, de la matière d'une pièce, que : visible, wireframe, side / shadowSide et les plans de coupe —
   ni couleur, ni carte, ni transparence, ni onBeforeCompile. Deux pièces d'un même repère et d'un même côté d'ombre laissent donc la
   même carte de profondeur, dessinées en un appel ou en deux (le test de profondeur garde le plus proche : l'ordre ne compte pas).
   · À la construction (fin de buildCar) : dans chaque groupe RIGIDE de la caisse (carrosserie, essieux, pivots d'ailes…), les pièces
     qui portent leur ombre sont cuites en UNE géométrie « positions seules » par côté d'ombre : un MANDATAIRE d'ombre, caché.
   · À chaque passe d'ombre (`renderer.shadowMap.render`, enveloppée) : si chaque pièce est toujours là, visible, au même repère, avec
     la même matière, le mandataire s'allume et ses pièces ne portent plus leur ombre LE TEMPS DE LA PASSE ; tout est rendu juste après.
     La passe de couleur ne voit rien : sa liste est faite AVANT la passe d'ombre (mandataire caché), et `castShadow` ne la concerne pas.
   · Une pièce qui bouge, change de matière ou s'éteint SEULE sort du mandataire (recuit sans elle) : elle reprend son propre appel.
     La caisse entière éteinte (explosion, menus…) : cette passe-là prend l'ancien chemin.
   Sommets en float32, posés par la matrice de la pièce dans son groupe (identité pour les lots soudés : copie exacte des sommets) ;
   miroir (déterminant négatif) : triangles retournés, comme three retourne la face avant. Le mandataire a sa propre matière, jamais
   compilée (colorWrite, depthWrite, depthTest coupés) : s'il était un jour dessiné en couleur, il ne laisserait aucun pixel.
   `?moba_ombre=0` : l'ancien chemin. `dbgMobaOmbre()` : les mandataires et leurs pièces ; `dbgMobaOmbre(false|true)` : bascule. */
const MOBA_Q=(function(){try{return new URLSearchParams(location.search);}catch(e){return null;}})();
function MOBA_param(k,d){const v=MOBA_Q?MOBA_Q.get('moba_'+k):null;return v==null?d:v!=='0';}
const MOBA_OMBRE={on:MOBA_param('ombre',true),L:[],M:[],pris:[],replis:0,recuits:0,passes:0,mortes:0};
const MOBA_V=new THREE.Vector3(),MOBA_COTE=[1,0,2]; /* side → côté d'ombre par défaut de three (FrontSide → BackSide, BackSide → FrontSide, DoubleSide) */
function MOBA_elig(o){ /* une pièce que la passe d'ombre dessine avec la matière de profondeur commune, sans rien de particulier */
  if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.castShadow||!o.visible||(o.userData&&(o.userData.noShadow||o.userData.mobaOmbre)))return false;
  const m=o.material;if(!m||Array.isArray(m)||!m.visible||m.wireframe)return false;
  if(o.customDepthMaterial!==undefined||o.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender)return false;
  if(m.clippingPlanes&&m.clippingPlanes.length)return false;
  const g=o.geometry,a=g&&g.isBufferGeometry?g.attributes.position:null;
  if(!a||a.isInterleavedBufferAttribute||a.normalized||a.itemSize!==3||g.drawRange.start!==0||g.drawRange.count!==Infinity)return false;
  if(g.morphAttributes&&g.morphAttributes.position&&g.morphAttributes.position.length)return false;
  return true;}
function MOBA_cote(m){return m.shadowSide!=null?m.shadowSide:MOBA_COTE[m.side];}
function MOBA_cuit(o,L){ /* les triangles de la pièce, posés dans le repère de son groupe */
  const g=o.geometry,a=g.attributes.position,ix=g.index?g.index.array:null,n0=ix?ix.length:a.count,n=n0-n0%3,out=new Float32Array(n*3);
  const flip=L.determinant()<0,id=L.equals(MOBA_ID);
  for(let i=0;i<n;i++){const r=i%3,j=flip?(r===1?i+1:r===2?i-1:i):i,v=ix?ix[j]:j;
    if(id){out[i*3]=a.getX(v);out[i*3+1]=a.getY(v);out[i*3+2]=a.getZ(v);}
    else{MOBA_V.fromBufferAttribute(a,v).applyMatrix4(L);out[i*3]=MOBA_V.x;out[i*3+1]=MOBA_V.y;out[i*3+2]=MOBA_V.z;}}
  return out;}
const MOBA_ID=new THREE.Matrix4();
function MOBA_meme(a,b){const x=a.elements,y=b.elements;for(let i=0;i<16;i++)if(Math.abs(x[i]-y[i])>1e-7)return false;return true;}
function MOBA_recuit(E){ /* (re)fait le mandataire avec les pièces qui restent ; moins de deux : plus de mandataire, chacune son appel */
  if(E.mesh){if(E.mesh.parent)E.mesh.parent.remove(E.mesh);E.mesh.geometry.dispose();E.mesh=null;}
  if(E.ps.length<2)return;
  let n=0;for(const p of E.ps)n+=p.pos.length;
  const arr=new Float32Array(n);n=0;for(const p of E.ps){arr.set(p.pos,n);n+=p.pos.length;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(arr,3));g.computeBoundingSphere();
  const m=new THREE.Mesh(g,E.mt);m.name='moba ombre';m.userData.mobaOmbre=1;m.castShadow=true;m.receiveShadow=false;m.visible=false;
  m.frustumCulled=false;m.matrixAutoUpdate=false;E.C.add(m);m.updateMatrixWorld(true);E.mesh=m;}
function MOBA_ombreDefait(){
  for(const E of MOBA_OMBRE.L){if(E.mesh){if(E.mesh.parent)E.mesh.parent.remove(E.mesh);E.mesh.geometry.dispose();E.mesh=null;}E.mt.dispose();}
  MOBA_OMBRE.L.length=0;}
function MOBA_ombreBatit(){ /* fin de buildCar : un mandataire par groupe rigide et par côté d'ombre, s'il remplace au moins deux pièces */
  MOBA_ombreDefait();if(!MOBA_OMBRE.on)return;
  const vus=new Map();
  carGroup.traverse(function(o){if(o.parent&&MOBA_elig(o)){let P=vus.get(o.parent);if(!P)vus.set(o.parent,P=[]);P.push(o);}});
  for(const ent of vus){const C=ent[0],lots=new Map();
    for(const o of ent[1]){const k=MOBA_cote(o.material);let P=lots.get(k);if(!P)lots.set(k,P=[]);P.push(o);}
    for(const lot of lots){const P=lot[1];if(P.length<2)continue;
      const mt=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false});mt.shadowSide=lot[0];
      const E={C:C,mt:mt,mesh:null,ps:P.map(function(o){if(o.matrixAutoUpdate)o.updateMatrix();const L=o.matrix.clone();return {o:o,m:o.material,L:L,pos:MOBA_cuit(o,L),x:0};})};
      MOBA_recuit(E);if(E.mesh)MOBA_OMBRE.L.push(E);else mt.dispose();}}
}
function MOBA_pret(E){ /* vrai : pour cette passe, le mandataire remplace exactement ses pièces */
  if(!E.mesh||E.mesh.parent!==E.C)return false;
  let mou=0,dur=0;
  for(const p of E.ps){const o=p.o;
    if(o.parent!==E.C||o.material!==p.m||!MOBA_meme(o.matrix,p.L)){p.x=1;dur++;}
    else if(!o.visible||!o.castShadow||!p.m.visible){p.x=2;mou++;}
    else p.x=0;}
  if(mou&&!dur&&mou*2>=E.ps.length){MOBA_OMBRE.replis++;return false;} /* la caisse (presque) toute éteinte : l'ancien chemin, cette fois */
  if(dur||mou){E.ps=E.ps.filter(function(p){return p.x===0;});MOBA_OMBRE.recuits++;MOBA_recuit(E);if(!E.mesh)return false;}
  return true;}
(function(){const sm=renderer.shadowMap,f0=sm.render;
  sm.render=function(lights,sc,cam){
    const L=MOBA_OMBRE.L,M=MOBA_OMBRE.M;
    if(!MOBA_OMBRE.on||(!L.length&&!M.length)||!sm.enabled||(sm.autoUpdate===false&&sm.needsUpdate===false)||!lights||!lights.length)return f0.apply(this,arguments);
    const pris=MOBA_OMBRE.pris;pris.length=0;
    for(let i=0;i<L.length;i++){const E=L[i];
      if(MOBA_pret(E)){E.mesh.visible=true;E.mesh.castShadow=true;E.mesh.matrixWorld.copy(E.C.matrixWorld); /* (repère identité dans son groupe : sa matrice monde EST celle du groupe) */for(const p of E.ps)p.o.castShadow=false;pris.push(E);}}
    for(let i=0;i<M.length;i++){const E=M[i]; /* (2026-12-13) les caisses des AUTRES du Survivant — voir MOBA_modele plus bas */
      if(E.pv&&E.pv.pris)continue; /* (13/12) le mandataire du PIVOT de cette rivale porte déjà ses pièces, cette passe */
      if(E.piv?MOBA_pretPivot(E):MOBA_pretCopie(E)){if(E.piv)E.pris=true;E.mesh.visible=true;E.mesh.castShadow=true;E.mesh.matrixWorld.copy(E.C.matrixWorld);for(const p of E.ps)p.o.castShadow=false;pris.push(E);}}
    try{return f0.apply(this,arguments);}
    finally{for(let i=0;i<pris.length;i++){const E=pris[i];E.mesh.visible=false;E.pris=false;for(const p of E.ps)p.o.castShadow=true;}pris.length=0;MOBA_OMBRE.passes++;}};
})();
window.dbgMobaOmbre=function(on){
  if(on!=null){MOBA_OMBRE.on=!!on;if(MOBA_OMBRE.on&&!MOBA_OMBRE.L.length)MOBA_ombreBatit();}
  return {on:MOBA_OMBRE.on,mandataires:MOBA_OMBRE.L.filter(function(E){return E.mesh;}).map(function(E){
    return {groupe:E.C.name||E.C.type,cote:E.mt.shadowSide,pieces:E.ps.length,tri:E.mesh.geometry.attributes.position.count/3};}),
    replis:MOBA_OMBRE.replis,recuits:MOBA_OMBRE.recuits,passes:MOBA_OMBRE.passes,multi:{copies:MOBA_OMBRE.M.length,mortes:MOBA_OMBRE.mortes,replis:MOBA_OMBRE.replisM|0,pivots:MOBA_OMBRE.M.filter(function(E){return E.piv&&!E.mort;}).length,replisPivot:MOBA_OMBRE.replisP|0,mortsPivot:MOBA_OMBRE.mortsP|0,pourquoi:MOBA_OMBRE.pourquoi||'',repliQ:MOBA_OMBRE.repliQ||{}}};};
/* ===== LES CAISSES DES AUTRES AUSSI (2026-12-13, optimisation multi mobile : « tout optimiser aussi bien que le reste du jeu ») =====
   MESURÉ au banc téléphone du Survivant (outils/multi/banc-perf-multi.cjs --appels) : 363 appels de dessin par image en course, dont ~78
   « MeshDepthMaterial » pour l'ombre des 7 adversaires, pièce par pièce — leurs caisses sont des copies du vrai buildCar (multi-depart.js, D.vraie),
   et les mandataires ne servaient qu'à MA caisse. Même principe, même carte de profondeur (aucun pixel ne change) :
   · MOBA_modele(racine) : UNE fois par voiture, sur le modèle gardé (VRAIES) — les mandataires par groupe rigide et par côté d'ombre, cuits comme ceux de
     ma caisse (géométrie marquée multiGarde : la copie la partage, viderAutres ne la libère pas). Ailes et ailerons (animés en vol par multi-trainees) n'y entrent pas.
   · MOBA_copie(modele,copie) : chaque copie (T.clone(true), même arbre dans le même ordre) retrouve ses mandataires et ses pièces par un parcours parallèle,
     sans rien recuire ; ses mandataires gardent le test de champ (une caisse loin de la fenêtre d'ombre ne coûte rien, comme ses pièces avant).
   · MOBA_pretCopie : si une pièce a changé (parent, matière, repère, éteinte seule), CE mandataire s'arrête pour de bon (E.mort) et ses pièces reprennent
     leur propre appel — jamais de recuit sur une géométrie partagée. `?moba_multi=0` : comme avant. `dbgMobaOmbre().multi` : le compte. */
const MOBA_MULTI=MOBA_param('multi',true);
function MOBA_mobile(o,racine){for(let p=o;p&&p!==racine;p=p.parent){const u=p.userData;if(u&&(u.aileMulti||u.aileronMulti))return true;}return false;}
function MOBA_modele(racine){
  if(!MOBA_OMBRE.on||!MOBA_MULTI||!racine)return null;
  const vus=new Map(),mods=[];
  racine.updateMatrixWorld(true);
  racine.traverse(function(o){if(o.parent&&MOBA_elig(o)&&!MOBA_mobile(o,racine)){let P=vus.get(o.parent);if(!P)vus.set(o.parent,P=[]);P.push(o);}});
  for(const ent of vus){const C=ent[0],lots=new Map();
    for(const o of ent[1]){const k=MOBA_cote(o.material);let P=lots.get(k);if(!P)lots.set(k,P=[]);P.push(o);}
    for(const lot of lots){const P=lot[1];if(P.length<2)continue;
      const mt=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false});mt.shadowSide=lot[0];mt.userData.multiGarde=1;
      const E={C:C,mt:mt,mesh:null,ps:P.map(function(o){if(o.matrixAutoUpdate)o.updateMatrix();const L=o.matrix.clone();return {o:o,m:o.material,L:L,pos:MOBA_cuit(o,L),x:0};})};
      MOBA_recuit(E);
      if(!E.mesh){mt.dispose();continue;}
      E.mesh.geometry.userData.multiGarde=1;E.mesh.frustumCulled=true;
      for(const p of E.ps)p.pos=null; /* les sommets sont dans le mandataire : la copie n'en a plus besoin */
      mods.push(E);}}
  try{const P=MOBA_pivotModele(racine,mods);if(P)mods.unshift(P);}catch(e){MOBA_OMBRE.pourquoi='pivot '+String(e&&e.message||e).slice(0,80);}
  MOBA_MODS.set(racine,mods);return mods;}
/* (2026-12-13, session REPARER LE BANC) LES MANDATAIRES D'UN MODÈLE dans une table à part, PAS dans racine.userData : three r128 recopie userData par
   JSON.stringify à chaque clone() (Object3D.copy) — chaque copie d'une caisse de rival (MULTI.maille, T.clone) mettait en texte les maillages des
   mandataires et leurs pièces, géométries, matières et textures comprises (MESURÉ au banc sans écran : 1008 « Unable to serialize Texture » chez un
   client en régime téléphone ; dans un navigateur, la texture d'environnement est redessinée dans une toile pour en faire une image). */
const MOBA_MODS=new WeakMap();
function MOBA_mods(racine){return racine?MOBA_MODS.get(racine)||null:null;}
function MOBA_copie(modele,copie){
  const mods=MOBA_mods(modele);if(!mods||!mods.length||!copie)return 0;
  const pairs=new Map(),a=[modele],b=[copie];
  while(a.length){const x=a.pop(),y=b.pop();if(!y||x.children.length!==y.children.length)return 0;pairs.set(x,y);for(let i=0;i<x.children.length;i++){a.push(x.children[i]);b.push(y.children[i]);}}
  let n=0,pv=null;
  for(const E of mods){const C=pairs.get(E.C),m=pairs.get(E.mesh);if(!C||!m)continue;
    if(E.piv){const ps=[],gr=[];let ok=true;
      for(const p of E.ps){const o=pairs.get(p.o),par=pairs.get(p.par);if(!o||!par||o.material!==p.m){ok=false;break;}ps.push({o:o,par:par,m:p.m,L:p.L});}
      for(const g of E.gr){const o=pairs.get(g.o),par=pairs.get(g.par);if(!o||!par){ok=false;break;}gr.push({o:o,par:par,L:g.L});}
      if(!ok)continue;
      m.frustumCulled=true;m.visible=false;pv={C:C,mesh:m,ps:ps,gr:gr,racine:copie,mort:false,piv:1,pris:false};MOBA_OMBRE.M.push(pv);n++;continue;}
    const ps=[];let ok=true;for(const p of E.ps){const o=pairs.get(p.o);if(!o||o.material!==p.m){ok=false;break;}ps.push({o:o,m:p.m,L:p.L});}
    if(!ok)continue;
    m.frustumCulled=true;m.visible=false;
    MOBA_OMBRE.M.push({C:C,mesh:m,ps:ps,racine:copie,mort:false,pv:pv});n++;}
  return n;}
function MOBA_repliNote(q){const R=MOBA_OMBRE.repliQ||(MOBA_OMBRE.repliQ={});R[q]=(R[q]|0)+1;}
function MOBA_oublie(copie){const M=MOBA_OMBRE.M;for(let i=M.length-1;i>=0;i--)if(!copie||M[i].racine===copie)M.splice(i,1);}
function MOBA_pretCopie(E){
  if(E.mort||!E.racine.visible||!E.racine.parent)return false; /* caisse cachée (éliminée, autre zone) : rien à dessiner, rien à vérifier */
  if(E.mesh.parent!==E.C){E.mort=true;MOBA_OMBRE.mortes++;return false;}
  for(const p of E.ps){const o=p.o;
    if(!o.visible||!o.castShadow){MOBA_OMBRE.replisM=(MOBA_OMBRE.replisM|0)+1;MOBA_repliNote('groupe '+(o.visible?'sansOmbre ':'cache ')+(o.name||o.type));return false;} /* une pièce éteinte (un réglage du jeu la cache par moments) : l'ancien chemin POUR CETTE PASSE, le mandataire reprend quand elle revient */
    if(o.parent!==E.C||o.material!==p.m||!MOBA_meme(o.matrix,p.L)){E.mort=true;MOBA_OMBRE.mortes++;MOBA_OMBRE.pourquoi=(o.parent!==E.C?'parent':o.material!==p.m?'matiere':'repere')+' '+(o.name||'?');return false;}}
  return true;}


/* ===== UNE OMBRE PAR PIVOT DE RIVALE (2026-12-13, session opti-ombres-pivot : « une rivale au détail coûte 2 à 4 appels d'ombre ») =====
   MESURÉ (outils/multi/banc-restes-multi.cjs) : les mandataires ci-dessus sont faits par GROUPE et par CÔTÉ d'ombre ; une rivale en garde 2 à 4 (le pivot des chocs
   et ses sous-groupes, les pièces DoubleSide à part des FrontSide), plus ses pièces seules. Sous le pivot d'une rivale RIEN ne bouge (ni roues ni essieux : voir
   D.souder, multi-depart.js ; ailes et ailerons exclus) : toutes ses pièces d'ombre vont dans UN mandataire, posé dans le repère du pivot, côté d'ombre BackSide.
   Même carte de profondeur : une pièce d'ombre BackSide y entre telle quelle, une FrontSide triangles retournés (la face gardée est la même à l'écran), une
   DoubleSide sous ses deux sens. À chaque passe (MOBA_pretPivot) : chaque pièce et chaque groupe entre elle et le pivot à son parent, sa matière, son repère ;
   une pièce ou un groupe éteint : CETTE passe prend les mandataires par groupe (pas l'ancien chemin) ; un changement de repère : le mandataire du pivot s'arrête,
   ceux des groupes restent. Au téléphone (ALLEGE). `?sans=ombrepivot` : comme avant. `dbgMobaOmbre().multi` : pivots, replisPivot, mortsPivot. */
const MOBA_PIVOT=(typeof ALLEGE!=='undefined'&&ALLEGE)&&!/[?&]sans=[^&]*ombrepivot/.test(location.search);
function MOBA_retourne(a){const b=new Float32Array(a.length);for(let i=0;i<a.length;i+=9){b.set(a.subarray(i,i+3),i);b.set(a.subarray(i+6,i+9),i+3);b.set(a.subarray(i+3,i+6),i+6);}return b;}
function MOBA_pivotModele(racine,mods){
  if(!MOBA_PIVOT)return null;
  const PV=racine.children[0];if(!PV||!PV.userData||!PV.userData.pivotMulti)return null;
  PV.updateMatrixWorld(true);
  const inv=new THREE.Matrix4().copy(PV.matrixWorld).invert(),ps=[],gr=new Map(),morceaux=[];
  const visite=function(o){
    if(!o.visible||o.userData&&(o.userData.aileMulti||o.userData.aileronMulti))return; /* caché, ou animé en vol : ni lui ni ce qu'il porte */
    if(o!==PV&&o.isMesh&&o.castShadow&&!(o.userData&&o.userData.mobaOmbre)){
      if(MOBA_elig(o)&&!MOBA_mobile(o,racine)){ /* une pièce qu'on ne sait pas cuire garde son propre appel (le test de profondeur garde le plus proche : l'ordre ne compte pas) */
      for(let q=o.parent;q!==PV;q=q.parent){if(q.matrixAutoUpdate)q.updateMatrix();if(!gr.has(q))gr.set(q,{o:q,par:q.parent,L:q.matrix.clone()});}
      if(o.matrixAutoUpdate)o.updateMatrix();
      const R=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),pos=MOBA_cuit(o,R),c=MOBA_cote(o.material);
      morceaux.push(c===1?pos:c===0?MOBA_retourne(pos):pos,c===2?MOBA_retourne(pos):null);
      ps.push({o:o,par:o.parent,m:o.material,L:o.matrix.clone()});}}
    for(const ch of o.children)visite(ch);
  };
  visite(PV);
  /* les appels qu'il remplace : les mandataires de groupe + les pièces seules ; il en faut au moins deux */
  const dans=new Set();for(const E of mods)for(const p of E.ps)dans.add(p.o);
  let appels=mods.length;for(const p of ps)if(!dans.has(p.o))appels++;
  if(ps.length<2||appels<2)return null;
  let n=0;for(const a of morceaux)if(a)n+=a.length;
  const arr=new Float32Array(n);n=0;for(const a of morceaux)if(a){arr.set(a,n);n+=a.length;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(arr,3));g.computeBoundingSphere();g.userData.multiGarde=1;
  const mt=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,depthTest:false});mt.shadowSide=THREE.BackSide;mt.userData.multiGarde=1;
  const m=new THREE.Mesh(g,mt);m.name='moba ombre pivot';m.userData.mobaOmbre=1;m.castShadow=true;m.receiveShadow=false;m.visible=false;m.frustumCulled=true;m.matrixAutoUpdate=false;
  PV.add(m);m.updateMatrixWorld(true);
  return {C:PV,mt:mt,mesh:m,ps:ps,gr:Array.from(gr.values()),piv:1,appels:appels};}
function MOBA_pretPivot(E){
  if(E.mort||!E.racine.visible||!E.racine.parent)return false;
  if(E.mesh.parent!==E.C){E.mort=true;MOBA_OMBRE.mortsP=(MOBA_OMBRE.mortsP|0)+1;return false;}
  for(const g of E.gr){const o=g.o;
    if(o.parent!==g.par||!MOBA_meme(o.matrix,g.L)){E.mort=true;MOBA_OMBRE.mortsP=(MOBA_OMBRE.mortsP|0)+1;MOBA_OMBRE.pourquoi='pivot groupe '+(o.name||'?');return false;}
    if(!o.visible){MOBA_OMBRE.replisP=(MOBA_OMBRE.replisP|0)+1;MOBA_repliNote('pivot groupe cache '+(o.name||o.type));return false;}}
  for(const p of E.ps){const o=p.o;
    if(o.parent!==p.par||o.material!==p.m||!MOBA_meme(o.matrix,p.L)){E.mort=true;MOBA_OMBRE.mortsP=(MOBA_OMBRE.mortsP|0)+1;MOBA_OMBRE.pourquoi='pivot '+(o.name||'?');return false;}
    if(!o.visible||!o.castShadow||!p.m.visible){MOBA_OMBRE.replisP=(MOBA_OMBRE.replisP|0)+1;MOBA_repliNote('pivot '+(!o.visible?'cache ':!o.castShadow?'sansOmbre ':'matiereCachee ')+(o.name||o.type));return false;}}
  return true;}
