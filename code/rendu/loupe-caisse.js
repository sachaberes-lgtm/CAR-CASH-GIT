/* ===== LA LOUPE : LA CAISSE NETTE À LA RÉSOLUTION DE L'ÉCRAN (2026-11-13, finition iPhone, Sacha : « la voiture EN JEU pourrait être plus belle et plus NETTE ») =====
   CE QUI RENDAIT LA CAISSE MOLLE (vu au banc, iPhone 13 Pro, zooms ×3) : ni le modèle ni les matières — l'AGRANDISSEMENT. La 3D est calculée à 1055×487 (DPR 1,25)
   puis c'est le NAVIGATEUR qui l'étire ×2,4 en bilinéaire sur les 2532×1170 de l'écran : chaque arête de cube devient une rampe de 3 à 5 pixels d'écran.
   Désormais, en course et téléphone FROID : la toile garde la taille de l'ÉCRAN (jusqu'à ×3) ; la scène, le halo et l'étalonnage restent calculés à la
   résolution d'avant (curDPR, l'échelle QL : rien ne change pour eux), l'étalonnage écrit dans une cible 8 bits de cette taille, et une dernière passe
   l'agrandit ELLE-MÊME sur la toile :
   · partout : une lecture bilinéaire par pixel d'écran (exactement l'image que le navigateur fabriquait) ;
   · dans le disque de la caisse (son centre et son rayon projetés, bord fondu) : une reconstruction qui SUIT LES ARÊTES (12 texels lus, filtre orienté le
     long du contour, borné par ses 4 voisins : aucun halo) — une arête de cube sort en un pixel d'écran au lieu de trois à cinq.
   La toile ne change plus de taille quand l'échelle QL bouge (seules les cibles du compositeur sont retaillées).
   COMMENT, SANS RIEN CASSER AILLEURS : three continue de croire que la toile fait la taille de la SCÈNE (getPixelRatio, getDrawingBufferSize, et
   `domElement.width/height` rendent la taille de la scène : toutes les matières qui comptent en pixels restent justes) ; la vraie taille est posée par les
   accesseurs natifs ; un rendu direct sur l'écran (les calques dessinés après le compositeur) reçoit la toile entière (setRenderTarget enveloppé).
   (Le seul compte en pixels d'ÉCRAN du jeu, la coupe de la carte du moteur qui plonge dans le capot — pose-verdict.js — lit LOUPE.k quand la loupe est posée.)
   À CHAUD : rien. État thermique serious/critical, palier 2+ du gouverneur ou échelle effondrée → la toile reprend la taille de la scène et l'étalonnage
   écrit dessus comme avant (au bit près) ; elle ne revient qu'après 20 s au frais. Hors course (menu, garage, mort) : comme avant.
   Téléphone récent (palier 2) et WebGL2 seulement : l'ordinateur ne change pas d'un pixel. `?sans=loupe` = avant · `?loupe=2` : la toile à ×2 au lieu de
   l'écran entier · `?loupe=tout` : la reconstruction sur toute l'image (pour comparer) · dbgLoupe() : l'état, dbgLoupe({on:0|1,voir:1,k:…,r:…}). */
const LOUPE={ok:false,on:false,force:null,k:1,tout:false,rt:null,quad:null,U:null,vp:new THREE.Vector4(),sz:new THREE.Vector2(),lw:0,lh:0,bw:0,bh:0,
  chaudT:-1e9,n:0,bascules:0,r:1.35,v:new THREE.Vector3(),v2:new THREE.Vector3(),v3:new THREE.Vector3(),pique:1,natW:null,natH:null,
  kq:0,horsDpr:false,dprOn:false,lg:{n:0,px:0,L1:5,L2:18,pres:1.4,cd:new THREE.Vector3(),p:new THREE.Vector3(),q:new THREE.Vector3(),xy:new Float32Array(6),rr:new Float32Array(3),t:new Float32Array(2),s4:null},
  rb:false,ar:false,te:false,arF:null,seuil:[.1,.2],piqueAr:.5,fs:''}; /* (2026-11-14) kq/horsDpr : LA LOUPE SUIT LA RÉSOLUTION · lg : LA LOUPE LE LONG DES RUBANS (voir plus bas) */
(function(){
  const q=location.search,m=/[?&]loupe=([0-9.]+|tout)/.exec(q);
  let pal=0;try{pal=PAL.n;}catch(e){}
  if(!ALLEGE||!LOOK_TEL||!W2_POST||pal<2||/[?&]sans=[^&]*\bloupe\b/.test(q)||!(devicePixelRatio>=1.9))return;
  LOUPE.k=Math.min(3,devicePixelRatio);if(m&&m[1]==='tout')LOUPE.tout=true;else if(m&&+m[1]>=1.5)LOUPE.k=Math.min(LOUPE.k,+m[1]);
  try{const P=HTMLCanvasElement.prototype;LOUPE.natW=Object.getOwnPropertyDescriptor(P,'width');LOUPE.natH=Object.getOwnPropertyDescriptor(P,'height');}catch(e){}
  try{LOUPE.dprOn=!!PRF.on&&!/[?&]sans=[^&]*\bloupedpr\b/.test(q);}catch(e){LOUPE.dprOn=false;}
  LOUPE.ok=!!(LOUPE.natW&&LOUPE.natW.get&&LOUPE.natW.set&&LOUPE.natH&&LOUPE.natH.get&&LOUPE.natH.set);
})();
/* le disque de la caisse à l'écran : son centre (remonté d'une demi-hauteur de caisse) et son rayon, en pixels de la toile */
function loupeDisque(U){
  let x=-1e4,y=-1e4,r=0;
  if(carGroup.visible){const S9=CARS[level]||{},V=LOUPE.v,V2=LOUPE.v2;
    V.setFromMatrixColumn(carGroup.matrixWorld,1).normalize().multiplyScalar(.5*(S9.h||1.2)).add(carGroup.position);V2.copy(V);V.project(camera);
    if(V.z<1&&Math.abs(V.x)<1.3&&Math.abs(V.y)<1.3){x=(V.x*.5+.5)*LOUPE.bw;y=(V.y*.5+.5)*LOUPE.bh;
      const R9=.5*Math.hypot(S9.l||4.2,S9.w||2,S9.h||1.2);V2.addScaledVector(LOUPE.v3.setFromMatrixColumn(camera.matrixWorld,0),R9).project(camera);
      r=Math.min(.45*Math.max(LOUPE.bw,LOUPE.bh),Math.abs(V2.x-V.x)*.5*LOUPE.bw*LOUPE.r);}}
  U.uC.value.set(x,y,r,Math.max(8,r*.3));}
/* ===== LA LOUPE LE LONG DES RUBANS (2026-11-14, Sacha : « les traînées de lumière sont mal foutues, elles sont assez floues ») =====
   Le disque ne couvrait que la caisse : le ruban en sortait à quelques mètres des feux et n'avait plus que la lecture bilinéaire. Sur le téléphone PROFILÉ (RNET.long,
   voir rendu/rubans-nets.js) : en plus du disque, deux CAPSULES d'écran par ruban (deux rubans au plus) le long de leurs `L2` premiers mètres (coude à `L1`), coupées au
   plan `pres` devant l'objectif (le cœur y fond de toute façon) ; leur rayon suit la demi-bande du cœur à l'écran ×1,5 + 3 px, bord fondu comme le disque. Même passe,
   même reconstruction : seuls ces pixels-là (lg.px, compté à chaque image) lisent 12 texels au lieu d'un. Un rectangle englobant (uSB) épargne tout calcul ailleurs.
   `?sans=loupelong` = le disque seul. dbgLoupe().pxRubans : le compte. */
function lgPt(x,y,z,k,pr){const G=LOUPE.lg,cam=camera.position,P=G.p.set(x,y,z).project(camera);G.xy[k*2]=(P.x*.5+.5)*LOUPE.bw;G.xy[k*2+1]=(P.y*.5+.5)*LOUPE.bh;
  const dC=Math.max(.3,Math.hypot(x-cam.x,y-cam.y,z-cam.z)),wc=Math.min(.32,dC*SIL.capC);G.rr[k]=1.5*wc/dC*pr+3;return k+1;} /* un point du ruban à l'écran (pixels de la toile) et le rayon de sa capsule */
function lgClip(p,q,T){if(Math.abs(p)<1e-6){if(q<0)T[1]=-1;return;}const t=q/p;if(p<0){if(t>T[0])T[0]=t;}else if(t<T[1])T[1]=t;} /* un bord de Liang-Barsky */
function loupeRubans(U){
  const G=LOUPE.lg,S4=G.s4||(G.s4=[U.uS0.value,U.uS1.value,U.uS2.value,U.uS3.value]),Ra=U.uSa.value,Rb=U.uSb.value;let ns=0,px=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  Ra.set(0,0,0,0);Rb.set(0,0,0,0);
  if(RNET.long&&carGroup.visible){const cam=camera.position,CD=camera.getWorldDirection(G.cd),bw=LOUPE.bw,bh=LOUPE.bh,pr=bh/(2*Math.tan((camera.fov||72)*Math.PI/360)),XY=G.xy,RR=G.rr;
    for(let i=0;i<4&&ns<4;i++){const tr=SILS[i];if(!tr.m.visible||tr.n<2)continue;
      const X=tr.X,Y=tr.Y,Z=tr.Z;let acc=0,k=0,ti=0,fini=false;
      if((X[0]-cam.x)*CD.x+(Y[0]-cam.y)*CD.y+(Z[0]-cam.z)*CD.z<G.pres)continue;
      k=lgPt(X[0],Y[0],Z[0],0,pr);
      for(let j=1;j<tr.n&&!fini;j++){const ax=X[j-1],ay=Y[j-1],az=Z[j-1],ex=X[j]-ax,ey=Y[j]-ay,ez=Z[j]-az,l=Math.sqrt(ex*ex+ey*ey+ez*ez);if(l<1e-5)continue;
        const dA=(ax-cam.x)*CD.x+(ay-cam.y)*CD.y+(az-cam.z)*CD.z,dB=dA+ex*CD.x+ey*CD.y+ez*CD.z,tD=dB<G.pres?(dA-G.pres)/Math.max(1e-5,dA-dB):2;
        while(ti<2){const c=ti===0?G.L1:G.L2;if(acc+l<c)break;const t=(c-acc)/l;if(t>tD)break;k=lgPt(ax+ex*t,ay+ey*t,az+ez*t,k,pr);ti++;}
        if(ti>=2){fini=true;break;}
        if(tD<=1){k=lgPt(ax+ex*tD,ay+ey*tD,az+ez*tD,k,pr);fini=true;break;}
        acc+=l;}
      if(!fini&&k<3&&tr.n>1){const l9=tr.n-1;k=lgPt(X[l9],Y[l9],Z[l9],k,pr);}
      for(let s=0;s+1<k&&ns<4;s++){const a=s*2,b=a+2,V=S4[ns],r0=RR[s],r1=RR[s+1],rm=Math.max(r0,r1);V.set(XY[a],XY[a+1],XY[b],XY[b+1]);
        Ra.setComponent(ns,r0);Rb.setComponent(ns,r1);ns++;
        x0=Math.min(x0,XY[a]-rm,XY[b]-rm);x1=Math.max(x1,XY[a]+rm,XY[b]+rm);y0=Math.min(y0,XY[a+1]-rm,XY[b+1]-rm);y1=Math.max(y1,XY[a+1]+rm,XY[b+1]+rm);
        /* le compte : la longueur du segment DANS la toile (découpe de Liang-Barsky sur le cadre élargi du rayon) × (r0 + r1) */
        const dx=XY[b]-XY[a],dy=XY[b+1]-XY[a+1],T=G.t;T[0]=0;T[1]=1;lgClip(-dx,XY[a]+rm,T);lgClip(dx,bw+rm-XY[a],T);lgClip(-dy,XY[a+1]+rm,T);lgClip(dy,bh+rm-XY[a+1],T);
        const t0=T[0],t1=T[1];if(t1>t0)px+=Math.hypot(dx,dy)*(t1-t0)*(r0+r1)+Math.PI*rm*rm*.5;}}}
  for(let s=ns;s<4;s++)S4[s].set(-1e4,-1e4,-1e4,-1e4);
  U.uSn.value=ns>0?1:0;U.uSB.value.set(Math.max(0,x0),Math.max(0,y0),Math.min(LOUPE.bw,x1),Math.min(LOUPE.bh,y1));G.n=ns;G.px=Math.round(px);}
function loupeChaud(){try{if(pilOn())return PILO.lpOff;}catch(e){} /* (2026-11-17, LE PILOTE DE QUALITÉ) la loupe change la taille de la toile visible : sous le pilote elle ne se coupe qu'aux moments sous voile (cran ≥ 8 posé au départ, à la mort, en pause, au menu), jamais en course sur un changement d'état thermique */
  let c=false,d9=false;try{d9=gdxOn();}catch(e){}
  /* (2026-11-14, LE GOUVERNEUR DOUX, moteur/gouverneur-paliers.js) sur téléphone profilé la loupe RESTE à serious (la chaleur vient de la charge, pas du rendu) : coupée seulement à critical
     (ou au palier critical de la dose) et quand l'échelle QL s'effondre ; `?sans=gouvdoux` = coupée dès serious, comme avant */
  if(d9){try{if(MOB_S.thermo>=3)c=true;}catch(e){}try{if(MOB_P.t>=gdxCrit())c=true;}catch(e){}}
  else{try{if(MOB_S.thermo>=2)c=true;}catch(e){}try{if(MOB_P.t>=2)c=true;}catch(e){}}try{if(QL.effondre&&!(d9&&VDA_ON))c=true;}catch(e){} /* (2026-11-18, LA VOITURE D'ABORD, rendu/nettete-qualite.js) sous le doux, l'effondrement ne retire plus la loupe : seul critical la retire ; `?sans=voituredabord` = avant */
  const n=performance.now();if(c)LOUPE.chaudT=n;return c||n-LOUPE.chaudT<20000;}
/* ===== LA LOUPE SUIT LA RÉSOLUTION (2026-11-14, Sacha : « les traînées de lumière sont mal foutues, elles sont assez floues ») =====
   Sur les profils N2-N4 la scène est rendue à DPR 1,5 à 3 : la loupe n'agrandit plus ×2,4 mais ×2, ×1,5… ou plus du tout. Elle mesure à chaque image l'agrandissement
   réel `kq` (toile / cible de la scène) ; sous ×1,12 elle se RETIRE proprement (la toile reprend la taille de la scène, le navigateur fait le reste — ou rien : à DPR ≥ écran
   il n'y a plus rien à reconstruire), et ne revient qu'au-dessus de ×1,2 (pas de bascule à chaque cran de l'échelle QL). Hors profil la scène est à ≤ 1,35 : kq ≥ 2,2, rien ne change. */
function loupeDpr(rd,rb){if(!LOUPE.dprOn){LOUPE.horsDpr=false;return true;} /* (2026-11-14, intégration) sous profil seulement (PRF.on) ; `?sans=loupedpr` = la loupe d'avant */if(!rb||!(rb.width>0))return true;rd.getSize(LOUPE.sz);LOUPE.kq=LOUPE.sz.x*LOUPE.k/rb.width;
  if(LOUPE.horsDpr){if(LOUPE.kq>1.2)LOUPE.horsDpr=false;}else if(LOUPE.kq<1.12)LOUPE.horsDpr=true;return !LOUPE.horsDpr;}
function loupeArete(){if(LOUPE.arF!=null)return !!LOUPE.arF;try{if(GP_ARETES&&gpN1()&&QL.k<=1)return true; /* (2026-12-14, GRAPHPLUS vague 5) le N1 de la classe 1, échelle à son départ */return PRF.q==='haute'&&PRF.n>=2&&!!PRF.T.n[PRF.n].loupeArete;}catch(e){return false;}} /* (2026-11-15) les arêtes hors du disque : réglage HAUTE et clé du NIVEAU courant (N2-N4), relus à chaque image (suivi à chaud) ; ou le forçage. (arbitrage du pilote, 2026-11-15) BASSE = la fluidité d'abord : éteintes, coût non mesuré */
/* (26/12/2026, Sacha : « quand on lance une partie en mode solo, c'était trop lent ») LA LOUPE QUAND LA PUCE L'A RENDUE. JOUER tapé avant que la chauffe du menu ne l'ait lancée, ses deux programmes naissaient à la
   première image de la course : l'image restait figée jusqu'à 1,5 s, puis une lecture forcée bloquait le jeu (MESURÉ : 1 image tenue et 2 lectures forcées à chaque départ à froid). Dans l'app, la course part
   sans elle, comme au menu, et elle s'allume dès que ses programmes sont prêts : l'image gagne en netteté dans la seconde ou deux. À chaud, le voile l'attend (30 ms). `?sans=viteloupe` : comme avant. */
function loupePrete(){if(!VITE.loupe||LOUPE.prete||!GUI.on)return true;if(!LOUPE.ok||!LOUPE.quad)return true;if(!LOUPE.nee)return false;
  const ok=function(m){const X=renderer.properties.get(m).programs;let r=!!X&&X.size>0;if(r)X.forEach(function(p){if(p&&p.program&&!guichetPret(p.program))r=false;});return r;};
  return LOUPE.prete=ok(LOUPE.quad.material)&&ok(acesPass.material);}
function loupeVeut(){if(!LOUPE.ok||!LOUPE.quad)return false;if(LOUPE.force!=null)return !!LOUPE.force;if(LOUPE.horsDpr||!loupePrete())return false;
  let hd=false;try{hd=VHD.on;}catch(e){}
  return started&&!gameOver&&!garageOn&&!hd&&!(typeof stallOn!=='undefined'&&stallOn)&&!loupeChaud();}
/* la vraie taille de la toile (accesseurs natifs) — appelée juste avant de dessiner : la toile vidée par un changement de taille est repeinte dans la même image */
function loupeToile(rd,act){const cv=rd.domElement;
  if(act){rd.getSize(LOUPE.sz);const bw=Math.max(1,Math.round(LOUPE.sz.x*LOUPE.k)),bh=Math.max(1,Math.round(LOUPE.sz.y*LOUPE.k));
    if(!LOUPE.on){LOUPE.lw=LOUPE.natW.get.call(cv);LOUPE.lh=LOUPE.natH.get.call(cv);LOUPE.on=true;LOUPE.bascules++;LOUPE.bw=LOUPE.bh=0;}
    if(bw!==LOUPE.bw||bh!==LOUPE.bh){LOUPE.natW.set.call(cv,bw);LOUPE.natH.set.call(cv,bh);LOUPE.bw=bw;LOUPE.bh=bh;LOUPE.vp.set(0,0,bw,bh);}}
  else if(LOUPE.on){LOUPE.on=false;LOUPE.bascules++;LOUPE.natW.set.call(cv,LOUPE.lw);LOUPE.natH.set.call(cv,LOUPE.lh);LOUPE.bw=LOUPE.bh=0;}}
if(LOUPE.ok&&POST_ON&&acesPass){ try{
  const cv=renderer.domElement;
  Object.defineProperty(cv,'width',{configurable:true,enumerable:true,get:function(){return LOUPE.on?LOUPE.lw:LOUPE.natW.get.call(this);},
    set:function(v){if(LOUPE.on)LOUPE.lw=v|0;else LOUPE.natW.set.call(this,v);}});
  Object.defineProperty(cv,'height',{configurable:true,enumerable:true,get:function(){return LOUPE.on?LOUPE.lh:LOUPE.natH.get.call(this);},
    set:function(v){if(LOUPE.on)LOUPE.lh=v|0;else LOUPE.natH.set.call(this,v);}});
  const srt9=renderer.setRenderTarget;
  renderer.setRenderTarget=function(t){srt9.apply(this,arguments);if(LOUPE.on&&(t===null||t===undefined))this.state.viewport(LOUPE.vp);};
  /* ===== LA LOUPE SOUS PROFIL : LES ARÊTES PARTOUT, LA TRAME À L'ÉCRAN (2026-11-15, Sacha : « aller au maximum du couple fluidité / qualité ») =====
     HORS PROFIL (PRF.on faux : Android, iPhone ancien, Safari sans modèle) le programme de la loupe est CELUI D'AVANT, au caractère près (relecture finale, défaut n0 :
     les capsules des rubans `RB` et l'appel de loupeRubans ne sont greffés que si les rubans nets sont possibles). Sous profil, deux ajouts, chacun son interrupteur :
     · LES ARÊTES (`LAR` — pas `AR`, qui est l'autoroute, rendu/autoroute.js —, `?sans=loupearete`) : hors du disque, chaque pixel lit les 4 texels de son interpolation (texelFetch) au lieu d'une lecture bilinéaire, en tire
       la même valeur bilinéaire ET l'écart de clarté de ces 4 texels ; sous le seuil (uAr.y) rien de plus ; au-dessus (fondu jusqu'à uAr.z), la reconstruction
       orientée du disque (les 8 autres texels), avec un piqué plus doux (uAr.w) que sur la caisse. Coût hors arête : 4 lectures au lieu d'1 ; sur une arête : 12. Éteint (uAr.x=0), le programme ne paie qu'un test d'uniforme de plus : la position du texel n'est calculée que dans les branches qui la lisent.
       Piloté à chaud par le réglage ET le niveau : allumé SEULEMENT en HAUTE (PRF.q==='haute') aux niveaux N2-N4 (PRF.T.n[n].loupeArete) ; en BASSE et en N1 éteint (arbitrage du pilote) ; `?loupearete=1` force, dbgLoupe({arete:0|1, seuil:[a,b], piqueArete}) au banc ;
       dbgLoupe({compte:1}) compte les pixels qui prennent le chemin cher.
     · LA TRAME À L'ÉCRAN (`TE`, `?sans=trameecran`) : la passe ACES tramait ±½/255 à la résolution de la SCÈNE puis écrivait une cible 8 bits que la loupe agrandit ×2-2,4
       (la trame s'y moyennait, les marches de 1/255 revenaient en partie, en grain de 2-3 px). Sous profil, quand la cible de la scène est déjà en demi-flottant (le cas
       des iPhone), la cible de la loupe passe en DEMI-FLOTTANT (la même cible, pas une de plus : +4 octets par pixel de scène), l'ACES y écrit SANS trame et la loupe
       trame elle-même, au pixel d'écran (même bruit entrelacé, même amplitude uTrame, même horloge uJit). Sans demi-flottant : la cible 8 bits et la trame d'avant.
       ÉTEINTE PAR DÉFAUT (`?trameecran=1` l'allume, `?sans=trameecran` la coupe) : au banc le grain passe bien de 2-3 px à 1 px d'écran, mais l'écart ne se voit
       qu'en étirant le contraste ×12 (photos/ombre-image/trame-*.png) ; elle coûte +4 octets par pixel de scène écrits puis relus. À juger sur l'OLED du 13 Pro, de nuit. */
  let RB=false;try{RB=!!rnProfil();}catch(e){}LOUPE.rb=RB;
  const q9=location.search,PO=(function(){try{return !!PRF.on;}catch(e){return false;}})();
  const LAR=PO&&!/[?&]sans=[^&]*\bloupearete\b/.test(q9);LOUPE.arF=/[?&]loupearete=1\b/.test(q9)?1:/[?&]loupearete=0\b/.test(q9)?0:null;
  let f16=false;try{f16=composer.renderTarget1.texture.type===THREE.HalfFloatType;}catch(e){}
  const TE=PO&&f16&&/[?&]trameecran=1\b/.test(q9)&&!/[?&]sans=[^&]*\btrameecran\b/.test(q9);LOUPE.ar=LAR;LOUPE.te=TE;
  LOUPE.rt=new THREE.WebGLRenderTarget(4,4,{format:THREE.RGBAFormat,type:TE?THREE.HalfFloatType:THREE.UnsignedByteType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false});
  LOUPE.rt.texture.generateMipmaps=false;
  LOUPE.U={tL:{value:LOUPE.rt.texture},uC:{value:new THREE.Vector4(-1e4,-1e4,0,8)},uVoir:{value:0},uPq:{value:LOUPE.pique},
    uS0:{value:new THREE.Vector4()},uS1:{value:new THREE.Vector4()},uS2:{value:new THREE.Vector4()},uS3:{value:new THREE.Vector4()},uSa:{value:new THREE.Vector4()},uSb:{value:new THREE.Vector4()},uSB:{value:new THREE.Vector4()},uSn:{value:0},
    uAr:{value:new THREE.Vector4(0,LOUPE.seuil[0],LOUPE.seuil[1],LOUPE.piqueAr)},uTr:{value:new THREE.Vector2(0,0)}};
  /* LA RECONSTRUCTION QUI SUIT LES ARÊTES : 12 texels autour du point (b c / e f g h / i j k l / n o), la direction et la raideur du contour estimées sur
     leurs clartés, un noyau étiré le long du contour et resserré en travers, le résultat borné par les 4 texels du milieu (f g j k). */
  const fs=['uniform sampler2D tL;uniform vec4 uC;uniform float uVoir,uPq;varying vec2 vUv;',
    LAR?'uniform vec4 uAr;':null,TE?'uniform vec2 uTr;':null,
    'void lpS(inout vec2 dir,inout float len,float w,float lA,float lB,float lC,float lD,float lE){',
    '  float dc=lD-lC,cb=lC-lB,lx=1.0/max(max(abs(dc),abs(cb)),1e-5),dx=lD-lB;dir.x+=dx*w;lx=clamp(abs(dx)*lx,0.0,1.0);len+=lx*lx*w;',
    '  float ec=lE-lC,ca=lC-lA,ly=1.0/max(max(abs(ec),abs(ca)),1e-5),dy=lE-lA;dir.y+=dy*w;ly=clamp(abs(dy)*ly,0.0,1.0);len+=ly*ly*w;}',
    'void lpT(inout vec3 aC,inout float aW,vec2 off,vec2 dir,vec2 len,float lob,float clp,vec3 c){',
    '  vec2 v=vec2(off.x*dir.x+off.y*dir.y,off.y*dir.x-off.x*dir.y)*len;float d2=min(dot(v,v),clp),wB=0.4*d2-1.0,wA=lob*d2-1.0;',
    '  wB*=wB;wA*=wA;wB=1.5625*wB-0.5625;float w=wB*wA;aC+=c*w;aW+=w;}',
    'float lpL(vec3 c){return c.b*0.5+(c.r*0.5+c.g);}',
    RB?'uniform vec4 uS0,uS1,uS2,uS3,uSa,uSb,uSB;uniform float uSn;':null,
    RB?'float lpC(vec4 s,float r0,float r1){vec2 p=gl_FragCoord.xy-s.xy,ab=s.zw-s.xy;float t=clamp(dot(p,ab)/max(dot(ab,ab),1e-4),0.0,1.0),r=mix(r0,r1,t);return r>0.5?1.0-smoothstep(r-max(4.0,r*0.3),r,length(p-ab*t)):0.0;}':null,
    'void main(){',
    LAR?null:'  vec3 x='+TXL('tL','vUv')+'.rgb;',
    '  vec2 dq=gl_FragCoord.xy-uC.xy;float w9='+(LOUPE.tout?'1.0':'1.0-smoothstep(uC.z-uC.w,uC.z,length(dq))')+';',
    LOUPE.tout||!RB?null:'  if(uSn>0.5&&all(greaterThan(gl_FragCoord.xy,uSB.xy))&&all(lessThan(gl_FragCoord.xy,uSB.zw)))w9=max(w9,max(max(lpC(uS0,uSa.x,uSb.x),lpC(uS1,uSa.y,uSb.y)),max(lpC(uS2,uSa.z,uSb.z),lpC(uS3,uSa.w,uSb.w))));',
    /* (LAR) les 4 texels de l'interpolation, lus d'abord : la valeur bilinéaire et le test d'arête (écart de clarté) — le chemin cher ne relit que les 8 autres */
    LAR?'  ivec2 ts,tm,ip;vec2 pp,fp;':null,
    LAR?'#define LPP ts=textureSize(tL,0);tm=ts-1;pp=vUv*vec2(ts)-0.5;fp=floor(pp);pp-=fp;ip=ivec2(fp);':null,
    LAR?'#define LPF(X,Y) texelFetch(tL,clamp(ip+ivec2(X,Y),ivec2(0),tm),0).rgb':null,
    LAR?'  float wd=w9;vec3 x,f,g,j,k;':null,
    LAR?'  if(uAr.x>0.5){LPP f=LPF(0,0);g=LPF(1,0);j=LPF(0,1);k=LPF(1,1);x=mix(mix(f,g,pp.x),mix(j,k,pp.x),pp.y);':null,
    LAR?'    float a4=lpL(f),b4=lpL(g),c4=lpL(j),d4=lpL(k);w9=max(w9,smoothstep(uAr.y,uAr.z,max(max(a4,b4),max(c4,d4))-min(min(a4,b4),min(c4,d4))));}':null,
    LAR?'  else x='+TXL('tL','vUv')+'.rgb;':null,
    LAR?'  if(uVoir>1.5){gl_FragColor=vec4(w9>0.003?1.0:0.0,wd>0.003?1.0:0.0,0.0,1.0);return;}':null,
    '  if(w9>0.003){',
    LAR?null:'    ivec2 ts=textureSize(tL,0),tm=ts-1;vec2 pp=vUv*vec2(ts)-0.5,fp=floor(pp);pp-=fp;ivec2 ip=ivec2(fp);',
    LAR?null:'#define LPF(X,Y) texelFetch(tL,clamp(ip+ivec2(X,Y),ivec2(0),tm),0).rgb',
    LAR?'    if(uAr.x<0.5){LPP f=LPF(0,0);g=LPF(1,0);j=LPF(0,1);k=LPF(1,1);}':null,
    LAR?'    vec3 b=LPF(0,-1),c=LPF(1,-1),e=LPF(-1,0),h=LPF(2,0),i=LPF(-1,1),l=LPF(2,1),n=LPF(0,2),o=LPF(1,2);':
       '    vec3 b=LPF(0,-1),c=LPF(1,-1),e=LPF(-1,0),f=LPF(0,0),g=LPF(1,0),h=LPF(2,0),i=LPF(-1,1),j=LPF(0,1),k=LPF(1,1),l=LPF(2,1),n=LPF(0,2),o=LPF(1,2);',
    '    float bL=lpL(b),cL=lpL(c),eL=lpL(e),fL=lpL(f),gL=lpL(g),hL=lpL(h),iL=lpL(i),jL=lpL(j),kL=lpL(k),lL=lpL(l),nL=lpL(n),oL=lpL(o);',
    '    vec2 dir=vec2(0.0);float len=0.0;',
    '    lpS(dir,len,(1.0-pp.x)*(1.0-pp.y),bL,eL,fL,gL,jL);lpS(dir,len,pp.x*(1.0-pp.y),cL,fL,gL,hL,kL);',
    '    lpS(dir,len,(1.0-pp.x)*pp.y,fL,iL,jL,kL,nL);lpS(dir,len,pp.x*pp.y,gL,jL,kL,lL,oL);',
    '    float dr=dot(dir,dir);if(dr<3.0518e-5){dir=vec2(1.0,0.0);}else dir*=inversesqrt(dr);',
    '    len*=0.5;len*=len;float st=dot(dir,dir)/max(abs(dir.x),abs(dir.y));vec2 l2=vec2(1.0+(st-1.0)*len,1.0-0.5*len);',
    '    float lob=0.5+(0.21-0.5)*len,clp=1.0/lob;vec3 aC=vec3(0.0);float aW=0.0;',
    '    lpT(aC,aW,vec2(0.,-1.)-pp,dir,l2,lob,clp,b);lpT(aC,aW,vec2(1.,-1.)-pp,dir,l2,lob,clp,c);lpT(aC,aW,vec2(-1.,1.)-pp,dir,l2,lob,clp,i);lpT(aC,aW,vec2(0.,1.)-pp,dir,l2,lob,clp,j);',
    '    lpT(aC,aW,vec2(0.,0.)-pp,dir,l2,lob,clp,f);lpT(aC,aW,vec2(-1.,0.)-pp,dir,l2,lob,clp,e);lpT(aC,aW,vec2(1.,1.)-pp,dir,l2,lob,clp,k);lpT(aC,aW,vec2(2.,1.)-pp,dir,l2,lob,clp,l);',
    '    lpT(aC,aW,vec2(2.,0.)-pp,dir,l2,lob,clp,h);lpT(aC,aW,vec2(1.,0.)-pp,dir,l2,lob,clp,g);lpT(aC,aW,vec2(1.,2.)-pp,dir,l2,lob,clp,o);lpT(aC,aW,vec2(0.,2.)-pp,dir,l2,lob,clp,n);',
    /* LE PIQUÉ DE LA LOUPE : l'écart entre la reconstruction et la lecture bilinéaire (plus floue) est ce que l'agrandissement a pris — on le rend (uPq), toujours borné par les 4 texels du milieu */
    '    vec3 mn=min(min(f,g),min(j,k)),mx=max(max(f,g),max(j,k)),r=aC/aW;r=min(mx,max(mn,r+(r-x)*'+(LAR?'(wd>0.003?uPq:uAr.w)':'uPq')+'));',
    '    x=mix(x,r,w9);if(uVoir>0.5)x=mix(x,vec3(1.0,0.0,0.6),0.25*w9);',
    '  }',
    /* (TE) la trame anti-bandes au pixel d'ÉCRAN : le bruit entrelacé de la passe ACES, sur gl_FragCoord de la toile */
    TE?'  x+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uTr.y)-0.5)*uTr.x;':null,
    '  gl_FragColor=vec4(x,1.0);}'].filter(function(l9){return l9!==null;}).join('\n');LOUPE.fs=fs;
  LOUPE.quad=new THREE.FullScreenQuad(new THREE.ShaderMaterial({uniforms:LOUPE.U,vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}',
    fragmentShader:fs,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));
  const r9=acesPass.render;
  acesPass.render=function(rd,wb,rb,dT,mk){
    let act=false;try{loupeDpr(rd,rb);act=loupeVeut();}catch(e){}
    try{loupeToile(rd,act);}catch(e){act=false;LOUPE.ok=false;}
    if(!act)return r9.apply(this,arguments);
    if(LOUPE.rt.width!==rb.width||LOUPE.rt.height!==rb.height)LOUPE.rt.setSize(rb.width,rb.height);
    const s9=this.renderToScreen,c9=this.clear,uT9=this.uniforms.uTrame,t9=uT9.value;this.renderToScreen=false;this.clear=false;
    if(LOUPE.te){LOUPE.U.uTr.value.set(t9,this.uniforms.uJit.value);uT9.value=0;}else LOUPE.U.uTr.value.x=0; /* (TE) l'ACES écrit sans trame : la loupe la pose au pixel d'écran */
    try{r9.call(this,rd,LOUPE.rt,rb,dT,mk);}finally{this.renderToScreen=s9;this.clear=c9;uT9.value=t9;}
    if(LOUPE.ar)LOUPE.U.uAr.value.x=loupeArete()?1:0;
    loupeDisque(LOUPE.U);if(LOUPE.rb)try{ /* (contrôle 2026-11-15) toujours appelée sous rubans : elle remet uSn à 0 d'elle-même quand RNET.long passe à faux à chaud */loupeRubans(LOUPE.U);}catch(e){LOUPE.U.uSn.value=0;}LOUPE.n++;
    rd.setRenderTarget(null);LOUPE.quad.render(rd);};
}catch(e){LOUPE.ok=false;try{console.warn('loupe',e);}catch(e2){}} }
/* (2026-12-14, LE GUICHET DE LA PUCE, lot 1 — rendu/guichet-puce.js) LES PROGRAMMES DE LA LOUPE NAISSAIENT À LA PREMIÈRE IMAGE DE COURSE. La loupe ne s'allume qu'en course : son carré
   (LOUPE.quad) et l'ACES écrivant dans sa cible n'étaient jamais dessinés avant. REPRODUIT au banc (lancement-froid.cjs --iphone 1 --suite 1, et le Survivant) : la seule lecture forcée qui
   restait après le guichet — acesPass.render → FullScreenQuad.render, 350 à 725 ms figées au départ de la course (audit P10 : « une passe de l'image, 2,5 s »). Désormais ils sont lancés
   au menu, avec la chauffe (chauffeDivers, interface/vignette-moteur.js) : en doux au téléphone, le guichet les rend avant le premier JOUER. Aucune image ne change. */
function loupeChauffe(){try{if(!LOUPE.ok||!LOUPE.quad||!LOUPE.rt||!acesPass||!acesPass.material)return;
  const geo=new THREE.PlaneGeometry(2,2),c9=renderer.getRenderTarget();
  try{const s1=new THREE.Scene();s1.add(new THREE.Mesh(geo,acesPass.material));renderer.setRenderTarget(LOUPE.rt);renderer.compile(s1,camera); /* l'ACES qui écrit dans la cible de la loupe */
    const s2=new THREE.Scene();s2.add(new THREE.Mesh(geo,LOUPE.quad.material));renderer.setRenderTarget(null);renderer.compile(s2,camera); /* la loupe, à l'écran */
    if(VITE.loupe){renderer.compile(s1,camera);LOUPE.nee=true;}} /* (26/12/2026) et l'ACES reprend le programme qui écrit à l'écran : c'est lui que l'image attend (lierPassesPretes, lierPassesCourse) */
  finally{renderer.setRenderTarget(c9);geo.dispose();}}catch(e){}}
window.dbgLoupe=function(o){if(o){if('on' in o)LOUPE.force=o.on==null?null:(o.on?1:0);if('voir' in o&&LOUPE.U)LOUPE.U.uVoir.value=o.voir?1:0;if(o.k)LOUPE.k=Math.min(3,Math.max(1,+o.k));if(o.r)LOUPE.r=+o.r;if(o.pique!=null&&LOUPE.U)LOUPE.U.uPq.value=+o.pique;
    if(o.caisse!=null){try{level=o.caisse|0;buildCar(CARS[level]);}catch(e){}} /* (banc) une autre caisse sur la même route */
    if(o.rendre){try{if(POST_ON&&composer)composer.render();}catch(e){}}
    /* (2026-11-15, banc du lot ombre-image) arete : 0|1|null (forçage des arêtes, null = la clé du niveau) · seuil:[bas,haut] · piqueArete · te : la trame à l'écran 0|1 ·
       compte : la MÊME image redessinée en masque (rouge = chemin cher, vert = disque / capsules), lue sur la toile et comptée */
    if('arete' in o)LOUPE.arF=o.arete==null?null:(o.arete?1:0);if(o.seuil&&LOUPE.U){LOUPE.seuil=[+o.seuil[0],+o.seuil[1]];LOUPE.U.uAr.value.y=LOUPE.seuil[0];LOUPE.U.uAr.value.z=LOUPE.seuil[1];}
    if(o.piqueArete!=null&&LOUPE.U){LOUPE.piqueAr=+o.piqueArete;LOUPE.U.uAr.value.w=LOUPE.piqueAr;}if('te' in o&&LOUPE.U&&LOUPE.rt&&(LOUPE.rtF||LOUPE.rt.texture.type===THREE.HalfFloatType)){ /* (banc) te:0 = le chemin d'AVANT sur la même image : une cible 8 bits (créée à la demande) et la trame de l'ACES à la résolution de la scène */
      if(!LOUPE.rtF)LOUPE.rtF=LOUPE.rt;if(!o.te&&!LOUPE.rt8){LOUPE.rt8=new THREE.WebGLRenderTarget(4,4,{format:THREE.RGBAFormat,type:THREE.UnsignedByteType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false});LOUPE.rt8.texture.generateMipmaps=false;}
      LOUPE.te=!!o.te;LOUPE.rt=LOUPE.te?LOUPE.rtF:LOUPE.rt8;LOUPE.U.tL.value=LOUPE.rt.texture;}
    if(o.compte){if(!LOUPE.ar||!LOUPE.U||!POST_ON||!composer)return {compte:null,raison:'loupe sans arêtes (hors profil ou ?sans=loupearete)'};
      const U=LOUPE.U,v0=U.uVoir.value;let R=null;U.uVoir.value=2;
      try{composer.render();if(LOUPE.on){const gl=renderer.getContext(),w=LOUPE.bw,h=LOUPE.bh,b=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);
        let ch=0,di=0;for(let i=0;i<b.length;i+=4){if(b[i]>127)ch++;if(b[i+1]>127)di++;}const px=w*h;
        R={px:px,cher:ch,disque:di,part:+(ch/px).toFixed(4),arete:U.uAr.value.x,lectures:{avant:px+12*di,apres:U.uAr.value.x>0.5?4*px+8*ch:px+12*di}};}}
      finally{U.uVoir.value=v0;}return {compte:R,raison:LOUPE.on?'':'loupe retirée'};}} /* (banc) la MÊME image redessinée, sans avancer la partie */
  let cv=null;try{cv=renderer.domElement;}catch(e){}
  return {ok:LOUPE.ok,on:LOUPE.on,k:LOUPE.k,tout:LOUPE.tout,toile:LOUPE.on?[LOUPE.bw,LOUPE.bh]:(cv?[cv.width,cv.height]:null),scene:LOUPE.rt?[LOUPE.rt.width,LOUPE.rt.height]:null,
    disque:LOUPE.U?LOUPE.U.uC.value.toArray().map(Math.round):null,pxDisque:LOUPE.U&&LOUPE.on?Math.round(Math.PI*Math.pow(LOUPE.U.uC.value.z,2)):0,segRubans:LOUPE.lg.n,pxRubans:LOUPE.on?LOUPE.lg.px:0,kq:+LOUPE.kq.toFixed(2),horsDpr:LOUPE.horsDpr,images:LOUPE.n,bascules:LOUPE.bascules,chaud:loupeChaud(),
    rb:LOUPE.rb,ar:LOUPE.ar,arete:LOUPE.U&&LOUPE.U.uAr?LOUPE.U.uAr.value.x:0,seuil:LOUPE.seuil,te:LOUPE.te,cible:LOUPE.rt?(LOUPE.rt.texture.type===THREE.HalfFloatType?'f16':'8 bits'):null,fsLong:LOUPE.fs.length};};
/* ===== LES PROFONDEURS JETÉES (24/12/2026, session fluidité : « moins de travail pour la puce, à image égale ») =====
   Une puce de téléphone dessine par tuiles, puis RÉÉCRIT en mémoire chaque couche de la cible à la fin de la passe, sauf celles qu'on déclare jetables. COMPTÉ (outils/banc-fluidite,
   13 Pro simulé) : la profondeur de la TOILE, à la taille de l'écran (1170 × 2532 en course, 11 Mo par image), n'est lue par personne — la loupe, l'ACES et le vent n'y testent rien,
   le moteur du HUD non plus — et celle de la CARTE D'OMBRE (1024²) non plus : le soleil ne relit que la couleur. Les deux sont déclarées jetables, la toile juste avant
   l'envoi à la puce (flushTot, moteur/flushtot.js), la carte à la fin de sa passe. `depth:false` à la création de la toile irait plus loin, mais le rendu de repli (sans post) en a besoin.
   Pas un pixel ne change ; aucune allocation par image. Le gain ne se lit que sur l'iPhone. Téléphone seulement ; `?sans=profjet` = comme avant ; `dbgProfJet(0|1)`. */
const PROFJET={on:ALLEGE&&!/[?&]sans=[^&]*\bprofjet\b/.test(location.search),toile:0,ombre:0};
if(PROFJET.on)try{const gl9=renderer.getContext(),ca9=gl9.getContextAttributes()||{};
  if(renderer.capabilities.isWebGL2&&typeof gl9.invalidateFramebuffer==='function'){
    const atT=[];if(ca9.depth)atT.push(gl9.DEPTH);if(ca9.stencil)atT.push(gl9.STENCIL);
    const f9=flushTot;if(atT.length)flushTot=function(){if(PROFJET.on&&renderer.getRenderTarget()===null)try{gl9.invalidateFramebuffer(gl9.FRAMEBUFFER,atT);PROFJET.toile++;}catch(e){PROFJET.on=false;}f9();};
    const sm9=renderer.shadowMap,r9=sm9.render,atO=[gl9.DEPTH_ATTACHMENT];
    sm9.render=function(l9){const fait=PROFJET.on&&this.enabled&&(this.autoUpdate||this.needsUpdate)&&l9.length>0;r9.apply(this,arguments);
      if(fait)try{const c9=renderer.getRenderTarget();for(let i=0;i<l9.length;i++){const m9=l9[i].shadow&&l9[i].shadow.map;if(!m9||m9.stencilBuffer)continue;renderer.setRenderTarget(m9);gl9.invalidateFramebuffer(gl9.FRAMEBUFFER,atO);PROFJET.ombre++;}renderer.setRenderTarget(c9);}catch(e){PROFJET.on=false;}};}
  else PROFJET.on=false;}catch(e){PROFJET.on=false;}
window.dbgProfJet=function(v){if(v!=null)PROFJET.on=!!v&&ALLEGE;return {on:PROFJET.on,toile:PROFJET.toile,ombre:PROFJET.ombre};};
