/* ===== LE TÉMOIN DES GELS (2026-12-13, optimisation ultime, tâche 6 — la boîte noire de l'iPhone de Sacha en Survivant : « 155 s de gels », des trous hors boucle jusqu'à 197 ms
   alors que la boucle prend 14 à 26 ms ; le pilote comptait ces trous (pilImg) mais rien ne disait CE QUI VENAIT DE SE PASSER) =====
   Un journal tournant des ACTIONS RARES ET LOURDES du jeu (48 cases de nombres, aucune allocation) : chaque crochet appelle `tgAct(TGK.xxx, valeur, détail)` au moment où
   l'action se fait. Quand un gel est compté, on relit ce qui s'est passé PENDANT le trou et dans les TG.AV (300) ms qui le précèdent :
     · TOUJOURS (vraie app comprise) : la ligne « gel · n trous hors boucle … » du pilote dans la boîte noire (`cashcarErr`, genre « pilote ») se termine par
       « · avant : liaison lancée ×3, textures neuves ×2, rien ×4 » — pour chaque action, le nombre de gels qui l'avaient dans leur fenêtre ; « rien » : aucune action notée ;
     · BUILD DE MESURE (`?perfrec=2`, avec le mouchard) : par course, `c.GA` — une ligne par gel de `c.G` : [indice de la ligne dans c.G, puis par action 4 nombres :
       code (indice dans c.GAN), ms depuis le DÉBUT du trou (négatif : avant lui), valeur ×10, détail (-1 : aucun ; pour « appel GL lent », l'indice du nom dans c.GAY)] ;
       `c.GAN` les noms ; `c.GAT` le nombre d'actions de chaque code sur toute la course (le taux de base : une action présente avant 80 % des gels mais qui arrive à chaque
       seconde ne prouve rien) ; `c.GAY` les noms des appels GL ; `c.GAC` les « #id.classe » des classes posées ; `c.GH` les animations CSS nées juste avant chaque gel.
       Lecture : `node outils/banc-gels/lire.cjs` (et `outils/banc-gels/gels.cjs` : le banc Chrome qui la produit, avec la trace de Chrome en option).
   LES ACTIONS : liaison lancée (programmes lancés sans être lus : compileDoux, lierAttend ; valeur = combien) · liaison lue (lierPret : ms passés à questionner, détail = programmes
   liés) · travailleur grotte (le creusement revient : ms de creusement) · mailles du travailleur (un tronçon revient) · envoi au travailleur (la copie de la grille : ms) ·
   pré-bâti fini (ms de calcul) · pré-bâti pris (au portail) · tranche de pré-bâti (> 12 ms dans l'image) · construction (newTrack : ms actifs) · programmes / textures /
   géométries neufs (renderer.info relu à la fin de chaque image : combien de plus — le premier envoi à la puce) · toile refaite (changement de résolution) · ramasse-miettes
   (un appât par seconde dans un FinalizationRegistry : son ramassage ; sous `?perfrec=2` dans Chrome aussi une chute du tas de plus de 1,5 Mo, valeur = Mo rendus, détail 1) ·
   décodage musique (ms) · cran du pilote (K neuf, détail = l'ancien) · et, avec le mouchard seulement : classe posée (voir tgMesure) · appel GL lent (un seul appel ≥ 4 ms : texImage2D, bufferData, getProgramParameter…), envois de textures et
   programmes compilés (le nombre d'appels tex*Image* / compileShader + linkProgram depuis l'image d'avant).
   Coût éteint comme allumé : trois comparaisons d'entiers par image, un objet par seconde (l'appât). `?sans=temoingels` coupe tout (ni journal, ni « avant : », ni c.GA).
   `dbgTemoinGels()` : le journal et les comptes. */
const TGK={lance:0,lue:1,trav:2,maille:3,envoiTrav:4,prebFini:5,prebPris:6,prebTranche:7,constr:8,prog:9,tex:10,geo:11,toile:12,gc:13,musique:14,glLent:15,glTex:16,glProg:17,classe:18,cran:19};
const TG={on:!/[?&]sans=[^&]*\btemoingels\b/.test(location.search),AV:300,N:48,i:0,
  t:new Float64Array(48),k:new Int8Array(48).fill(-1),v:new Float32Array(48),x:new Int16Array(48),
  NOM:['liaison lancée','liaison lue','travailleur grotte','mailles du travailleur','envoi au travailleur','pré-bâti fini','pré-bâti pris','tranche de pré-bâti','construction','programmes neufs','textures neuves','géométries neuves','toile refaite','ramasse-miettes','décodage musique','appel GL lent','envois de textures','programmes compilés','classe posée','cran du pilote'],
  K:20,n:new Uint32Array(20),c:new Uint16Array(21),tot:new Uint32Array(21),vu:new Uint8Array(20),gels:0,cls:[],clsI:{},clsT:[],
  np:-1,nt:-1,ng:-1,yq:new Uint8Array(96),cy:new Uint16Array(3),apT:0,fr:null,tas:0,mem:false};
function tgAct(k,v,x){if(!TG.on)return;const i=TG.i;TG.t[i]=performance.now();TG.k[i]=k;TG.v[i]=v||0;TG.x[i]=x==null?-1:x;TG.i=(i+1)%TG.N;TG.n[k]++;}
function tgImage(){ /* (fin de loop, chaque image calculée) ce que le dessin de cette image a fait naître à la puce ; l'appât du ramasse-miettes, un par seconde */
  if(!TG.on)return;
  try{const I=renderer.info,np=I.programs?I.programs.length:0,nt=I.memory.textures,ng=I.memory.geometries;
    if(TG.np>=0){if(np>TG.np)tgAct(TGK.prog,np-TG.np);if(nt>TG.nt)tgAct(TGK.tex,nt-TG.nt);if(ng>TG.ng)tgAct(TGK.geo,ng-TG.ng);}
    TG.np=np;TG.nt=nt;TG.ng=ng;}catch(e){}
  const Y=TG.cy;if(Y[1]){tgAct(TGK.glTex,Y[1]);Y[1]=0;}if(Y[2]){tgAct(TGK.glProg,Y[2]);Y[2]=0;}
  const now=performance.now();
  if(now-TG.apT>1000){TG.apT=now;if(TG.fr)try{TG.fr.register({t:now},now);}catch(e){}}
  if(TG.mem)try{const u=performance.memory.usedJSHeapSize;if(TG.tas-u>1.5e6)tgAct(TGK.gc,(TG.tas-u)/1048576,1);TG.tas=u;}catch(e){TG.mem=false;}}
function tgFenetre(t0){ /* les codes vus depuis t0 → TG.vu (0/1 par code) ; rend combien de codes différents */
  let n=0;TG.vu.fill(0);for(let j=0;j<TG.N;j++){const k=TG.k[j];if(k>=0&&TG.t[j]>=t0&&!TG.vu[k]){TG.vu[k]=1;n++;}}return n;}
function tgGel(now,d){ /* (pilImg) un gel vient d'être compté : l'intervalle d qui finit à now */
  if(!TG.on)return;TG.gels++;
  if(!tgFenetre(now-d-TG.AV)){TG.c[TG.K]++;TG.tot[TG.K]++;return;}
  for(let k=0;k<TG.K;k++)if(TG.vu[k]){TG.c[k]++;TG.tot[k]++;}}
function tgTexte(){ /* (pilNoteGels) la fin de la ligne du journal, puis les comptes de la période repartent */
  if(!TG.on)return '';const a=[];for(let k=0;k<=TG.K;k++)if(TG.c[k])a.push([TG.c[k],k]);TG.c.fill(0);if(!a.length)return '';
  a.sort(function(p,q){return q[0]-p[0];});let s='';for(let j=0;j<a.length&&j<5;j++)s+=(j?', ':'')+(a[j][1]<TG.K?TG.NOM[a[j][1]]:'rien')+' ×'+a[j][0];
  return ' · avant : '+s;}
function tgDepart(){TG.c.fill(0);TG.tot.fill(0);TG.n.fill(0);TG.gels=0;} /* une course neuve (pilMoment 'depart', bvNeuve) */
function tgLigne(c,g0,t1){ /* (MG.apres, boîte de vol) la ligne c.GA du gel qui s'écrit dans c.G : les actions depuis g0 − TG.AV, dans l'ordre du journal */
  if(!TG.on||!c.GA)return;const r=[c.G.length],lim=g0-TG.AV;
  for(let q=0;q<TG.N;q++){const j=(TG.i+q)%TG.N,k=TG.k[j];if(k<0||TG.t[j]<lim||TG.t[j]>t1)continue;r.push(k,Math.round(TG.t[j]-g0),Math.round(TG.v[j]*10),TG.x[j]);}
  c.GA.push(r);if(c.GH&&c.GH.length<400){const h=tgAnims();if(h)c.GH.push([c.G.length,h]);}}
if(TG.on)try{
  if(typeof FinalizationRegistry==='function')TG.fr=new FinalizationRegistry(function(t9){tgAct(TGK.gc,performance.now()-t9,0);});
}catch(e){}
/* (build de mesure seulement, posé par le mouchard : tgMesure) LES CLASSES ET LES ANIMATIONS DU HUD — MESURÉ au banc Chrome (trace) : un trou « fil libre » de 315 ms était le
   processus de la puce occupé à peindre une couche de la PAGE (pas la 3D) pour la première fois. Pour nommer l'élément : chaque classe posée sur un élément de la page entre au
   journal (« classe posée », détail = l'indice de « #id.classe » dans c.GAC ; la même à moins de 0,5 s n'est pas répétée ; 120 noms au plus), et chaque gel note les animations
   et transitions CSS nées depuis moins de 1,5 s (c.GH : [indice dans c.G, « cible:animation … »]). */
function tgMesure(){if(!TG.on)return;try{
  const O=window.MutationObserver;if(!O)return;
  new O(function(L){for(let i=0;i<L.length;i++){const m=L[i],e=m.target;if(!e||!e.classList)continue;const av=m.oldValue||'';
    for(let j=0;j<e.classList.length;j++){const cl=e.classList[j];if((' '+av+' ').indexOf(' '+cl+' ')>=0)continue;
      const nm=(e.id?'#'+e.id:e===document.body?'body':e===document.documentElement?'html':e.tagName.toLowerCase())+'.'+cl;let k=TG.clsI[nm];
      if(k===undefined){if(TG.cls.length>=120)continue;k=TG.cls.length;TG.cls.push(nm);TG.clsI[nm]=k;TG.clsT.push(-1e9);}
      const n=performance.now();if(n-TG.clsT[k]<500)continue;TG.clsT[k]=n;tgAct(TGK.classe,0,k);}}})
    .observe(document.documentElement,{attributes:true,attributeFilter:['class'],attributeOldValue:true,subtree:true});}catch(e){}}
function tgAnims(){ /* les animations et transitions CSS nées depuis moins de 1,5 s : « cible:nom » (8 au plus), puis « /n » le nombre de celles qui tournent */
  try{const A=document.getAnimations(),o=[];let n=0;for(let i=0;i<A.length;i++){const a=A[i],e=a.effect&&a.effect.target;if(a.playState!=='running'||!e)continue;n++;
    if(o.length<8&&a.currentTime!=null&&a.currentTime<1500)o.push((e.id?'#'+e.id:(e.className&&typeof e.className==='string'?'.'+e.className.split(' ')[0]:e.tagName.toLowerCase()))+(a.effect.pseudoElement||'')+':'+(a.animationName||a.transitionProperty||'?'));}
    return o.length?o.join(' ')+' /'+n:'';}catch(e){return '';}}
window.dbgTemoinGels=function(){const J=[],now=performance.now();for(let q=0;q<TG.N;q++){const j=(TG.i+q)%TG.N;if(TG.k[j]>=0)J.push([TG.NOM[TG.k[j]],Math.round(TG.t[j]-now),+TG.v[j].toFixed(1),TG.x[j]]);}
  const cpt=function(A){const o={};for(let k=0;k<A.length;k++)if(A[k])o[k<TG.K?TG.NOM[k]:'rien']=A[k];return o;};
  return {on:TG.on,gels:TG.gels,avant:cpt(TG.tot),actions:cpt(TG.n),journal:J};};
