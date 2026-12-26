/* ===== LE MENU N'ATTEND PLUS CE QU'IL NE MONTRE PAS (26/12/2026, Sacha : « c'est juste le lancement du jeu, l'écran de démarrage… c'était trop lent » ; app iPhone seulement) =====
   MESURÉ (banc « chrono », puce froide à 781 ms par programme, puis l'écran titre redessiné sans chacun de ses programmes, point par point) : sur les douze programmes que le menu attendait, cinq ne
   changent PAS UN POINT de l'image, soit 3,9 s d'attente juste après une installation :
   · les halos des feux (taille zéro depuis les feux LED, voitures/feux-led.js) et ceux des bonus de la piste, à 3,5 km ;
   · les cubes cassés des nuages (zéro exemplaire au menu) ;
   · les cubes du portail du bout : à 6 km, hors du champ, mais dessinés quand même (jamais triés par three) ;
   · l'ombre de contact : aucune caisse n'est posée sur une route, elle se déclarait visible trente secondes pour que son programme naisse ;
   · la passe des ombres du soleil : rien ne la reçoit à l'écran titre (0 point d'écart aux sept heures du titre, et sans l'avoir jamais dessinée).
   Désormais l'écran titre ne les réclame plus tant que leur programme n'est pas prêt ; il part à la puce juste derrière (rang 1), avec ceux de la première course. Un objet dont le programme n'est pas prêt
   n'était de toute façon pas dessiné : rien ne change à l'écran, sauf que le menu arrive plus tôt. Si le portail du bout est dans le champ, il est attendu comme avant.
   Une fois tout prêt, cette règle ne sert plus. `?sans=viteoeil` : comme avant. `dbgOeil()` : ce qui a été laissé derrière. */
const OEIL={C:null,tC:-1e9,F:null,M:null,S:null,n:0,noms:{},fin:0,sa:true,sn:false,ombre:false};
function oeilActif(){return VITE.oeil&&GUI.on&&!started&&!OEIL.fin;}
function oeilChamp(o,r,cam){ /* vrai : cet objet (une boule de r mètres) est dans le champ */
  if(!OEIL.F){OEIL.F=new THREE.Frustum();OEIL.M=new THREE.Matrix4();OEIL.S=new THREE.Sphere();}
  cam.updateMatrixWorld();OEIL.F.setFromProjectionMatrix(OEIL.M.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  o.updateWorldMatrix(true,false);const e=o.matrixWorld.elements;OEIL.S.center.set(e[12],e[13],e[14]);OEIL.S.radius=r;return OEIL.F.intersectsSphere(OEIL.S);}
function oeilNul(o){return !!o.isSprite&&Math.abs(o.scale.x*o.scale.y)<1e-6;} /* un halo de taille zéro */
function oeilRien(o,cam){ /* vrai : vu de l'écran titre, cet objet ne montre rien */
  if(o.isSprite)return oeilNul(o)||mprLoin(o);
  if(o===PCUBE.cub||o===PCUBE.mem)return !oeilChamp(o,220,cam);
  return !!o.isInstancedMesh&&!o.count;}
function oeilPret(m){ /* vrai : tous les programmes de cette matière sont prêts */
  for(const x of Array.isArray(m)?m:[m]){const X=renderer.properties.get(x).programs;if(!X||!X.size)return false;let ok=true;X.forEach(function(p){if(p&&p.program&&!guichetPret(p.program))ok=false;});if(!ok)return false;}
  return true;}
function oeilFerme(cam){ /* (renderer.render de la scène du jeu, hors course) ce que cette image ne dessine pas ; rend la liste, que oeilRouvre remet */
  if(!oeilActif())return null;
  const t=performance.now();if(!GUI.ouvert||t-OEIL.tC>500){OEIL.tC=t;OEIL.C=[];scene.traverseVisible(function(o){if(o.material&&(o.isSprite||o.isInstancedMesh||o===PCUBE.cub||o===PCUBE.mem))OEIL.C.push(o);});}
  const H=[];let reste=false;
  for(const o of OEIL.C){if(!o.visible||oeilPret(o.material)||!oeilRien(o,cam))continue;o.visible=false;H.push(o);const k=o.name||(o.isSprite?'halo':o===PCUBE.cub?'portail':o===PCUBE.mem?'fenêtre du portail':o.type);if(!OEIL.noms[k]){OEIL.noms[k]=1;OEIL.n++;}}
  if(H.length)reste=true;
  OEIL.ombre=!GUI.ouvert;if(OEIL.ombre){const sm=renderer.shadowMap;OEIL.sa=sm.autoUpdate;OEIL.sn=sm.needsUpdate;sm.autoUpdate=sm.needsUpdate=false;}
  if(GUI.ouvert&&!reste)OEIL.fin=t; /* tout est prêt : plus rien à laisser derrière */
  return H;}
function oeilRouvre(H){if(!H)return;for(const o of H)o.visible=true;if(OEIL.ombre){const sm=renderer.shadowMap;sm.autoUpdate=OEIL.sa;sm.needsUpdate=OEIL.sn;OEIL.ombre=false;}}
window.dbgOeil=function(){return {on:VITE.oeil,laisses:Object.keys(OEIL.noms),fini:Math.round(OEIL.fin)};};
