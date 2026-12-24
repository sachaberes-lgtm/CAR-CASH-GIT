/* ===== LE MULTIJOUEUR, LES FLAMMES, LA TRAÎNÉE ET LES AILES DES AUTRES (2026-12-12, Sacha : « des vraies voitures, des vraies traînées, des vraies figures ») =====
   Les voitures des adversaires (MULTI.maille, multi-depart.js : la copie du vrai buildCar) n'avaient ni flamme, ni traînée, ni ailes en vol. Ici, pour chacun :
   · DEUX FLAMMES aux pots de SA voiture (relevés par D.vraie : `userData.pots`), la même géométrie et le même programme que la plume du joueur (`jetGeo`,
     `jetMat`) mais des matières À LUI (celles du joueur sont animées pour sa caisse). Couleur : `fx.jet` / `fx.core` de sa fiche ; sans fiche `fx` (85 voitures
     sur 93), l'orange commun de la plume. La longueur suit sa vitesse (le déplacement de sa maille d'une image à l'autre) et s'allonge à la nitro (e[11]).
   · UNE TRAÎNÉE de lumière : deux rubans qui partent de ses feux arrière (`userData.feux`), à la couleur `fx.trail` (sans fiche : la couleur de sa peinture, celle de son étiquette).
     TOUS les rubans de tous les adversaires sont UN seul maillage additif (un seul appel de dessin), ses tableaux sont alloués une fois par course.
   · LES AILES ET L'AILERON : rentrés au sol, sortis en vol (e[10], le mode « fall » de sa pose), comme la boucle le fait pour la caisse du joueur.
   Tout part avec l'adversaire (MULTI.viderAutres) et avec la course (MULTI.arreter) ; rien ne tourne hors d'une course (MULTI.on).
   Version allégée (`ALLEGE`) : la flamme sans son cœur, la traînée plus courte (10 points au lieu de 24). `?trainees=0` coupe tout (comparer, mesurer).
   Crochet : `dbgTrainees()`. */
MULTI.T=(function(){
  const T={}, COUPE=/[?&]trainees=0\b/.test(location.search);
  const allege=function(){ return typeof ALLEGE!=='undefined'&&!!ALLEGE; };
  const PLACES=8;                    /* adversaires qui peuvent avoir une traînée en même temps (une salle : 7) */
  const SEUIL=5.5;                   /* m/s : sous cette vitesse, pas de flamme (comme la plume du joueur sous 20 km/h) */
  let N=0, PAS=0, ruban=null, pos=null, col=null, libres=[], sale=false;
  const v1=new THREE.Vector3(), v2=new THREE.Vector3(), axeZ=new THREE.Vector3(0,0,1);
  const borne=function(x){ return x<0?0:x>1?1:x; };
  const BLEU_NITRO=new THREE.Color(0x3fc4ff);   /* la flamme d'un adversaire qui tient la nitro */
  T.ms=0; T.images=0; T.force=null;

  /* ===== LES FLAMMES DES AUTRES EN DEUX APPELS (2026-12-13, session OPTI DESSIN MULTI : « les flammes et les caisses des autres voitures ») =====
     MESURÉ (essai à 8, PC, dbgDessinAutres, flammes forcées) : 14 appels de dessin pour les flammes des 7 autres (jusqu'à 28 : deux pots,
     enveloppe et cœur, une matière À CHACUN pour sa couleur). Désormais TOUTES les enveloppes sont UN maillage instancié, tous les cœurs un autre :
     · même géométrie (`jetGeo`), même calcul de flamme (JET_FS) ; seule la couleur de la poussée (`uCol`) devient une couleur PAR INSTANCE
       (`instanceColor`) — le blanc du cœur, la racine bleue, l'alpha, le rongé et l'allongement sont les mêmes pour tous, comme avant ;
     · la normale est tournée par l'inverse-transposée exacte de la matrice de la flamme (repère × échelle non uniforme : A·diag(1/|colonne|²)),
       donc le bord qui s'efface avec l'angle (vE) est celui d'avant ;
     · les matrices sont posées dans le repère du monde JUSTE AVANT le dessin (scene.onBeforeRender, chaîné : après la mise à jour des repères,
       avant la liste des objets) : la flamme suit la caisse là où elle est dessinée, chocs et glissade de la grille compris ;
     · additif sans écriture de profondeur : l'ordre des instances ne change aucun pixel.
     `?flammesinst=0` : l'ancien chemin (un maillage par flamme). */
  const INST=!/[?&]flammesinst=0\b/.test(location.search);
  /* ===== RIEN À VOIR, RIEN À DESSINER (13/12/2026, petites pistes multi : « flammesvues », audit perf multi, piste 6) =====
     · une flamme dont la caisse est hors du champ de la caméra qui dessine (sphère généreuse de 9 m autour de sa caisse) ne prend pas d'instance ;
       au téléphone (ALLEGE), pas non plus au-delà de 220 m (quelques pixels) ;
     · le ruban des traînées est caché quand aucune traînée n'a rien à montrer (avant : un appel additif à chaque image, de triangles vides).
     `?sans=flammesvues` : comme avant. */
  const VUES=!/[?&]sans=[^&]*flammesvues/.test(location.search);
  const FIGE=!/[?&]sans=[^&]*horspiste/.test(location.search); /* (piste 4 b, plus bas dans equiper) */
  const FRU=new THREE.Frustum(), mFR=new THREE.Matrix4(), sFR=new THREE.Sphere(new THREE.Vector3(),9);
  const JET_VS_I='uniform float uT;varying vec2 vUv;varying float vE;varying float vZ;varying vec3 vCol;void main(){vUv=uv;vCol=instanceColor;vec3 p=position;float w=uv.y*uv.y;'
    +'p.x+=sin(uT*23.+uv.y*9.)*.2*w;p.y+=cos(uT*19.+uv.y*7.)*.2*w;'
    +'mat3 m3=mat3(instanceMatrix);vec3 nI=m3*(normal/vec3(dot(m3[0],m3[0]),dot(m3[1],m3[1]),dot(m3[2],m3[2])));'
    +'vec4 mv=modelViewMatrix*instanceMatrix*vec4(p,1.);vE=abs(dot(normalize(normalMatrix*nI),normalize(-mv.xyz)));vZ=-mv.z;gl_Position=projectionMatrix*mv;}';
  const JET_FS_I=JET_FS.replace('uniform vec3 uCol;','varying vec3 vCol;').replace(/\buCol\b/g,'vCol');
  const jetMatI=function(hot,rac,a,ronge,lng){
    const u={uHot:{value:new THREE.Color(hot)},uRac:{value:new THREE.Color(rac)},uT:JET_T,uA:{value:a},uRonge:{value:ronge},uLong:{value:lng},uPres:{value:new THREE.Vector3(0,1,0)}};
    return new THREE.ShaderMaterial({uniforms:u,vertexShader:JET_VS_I,fragmentShader:JET_FS_I,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}); };
  const FL={coques:null,coeurs:null,chauffe:0,off:false}, CAP=PLACES*2, mF=new THREE.Matrix4(), mL=new THREE.Matrix4(), qF=new THREE.Quaternion(), pF=new THREE.Vector3(), sF=new THREE.Vector3(), ZERO=new THREE.Matrix4().makeScale(0,0,0);
  const instCreer=function(){
    const fait=function(mat){ const m=new THREE.InstancedMesh(jetGeo,mat,CAP); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      for(let i=0;i<CAP;i++){ m.setMatrixAt(i,ZERO); m.setColorAt(i,BLEU_NITRO); } m.instanceColor.setUsage(THREE.DynamicDrawUsage);
      m.count=1; m.frustumCulled=false; m.renderOrder=3; m.userData.noShadow=true; m.userData.flammesMulti=1; m.matrixAutoUpdate=false; scene.add(m); return m; };
    FL.coques=fait(jetMatI(0xfff4dc,0x6f8cff,.95,1,1));
    FL.coeurs=allege()?null:fait(jetMatI(0xffffff,0xa9c0ff,1,.7,1.35));
    FL.chauffe=2; /* les deux premiers dessins : une instance d'échelle nulle — le programme se compile sur la grille, pas à la première flamme */
  };
  const instFin=function(){
    for(const m of [FL.coques,FL.coeurs])if(m){ scene.remove(m); try{ m.material.dispose(); if(m.dispose)m.dispose(); }catch(e){} } /* jetGeo : celle de tout le jeu, gardée */
    FL.coques=FL.coeurs=null;
  };
  /* juste avant chaque dessin de la scène : les flammes allumées, posées dans le monde */
  const instPoser=function(cam){
    const S=FL.coques; if(!S)return;
    const C=FL.coeurs; let n=0;
    const tri=VUES&&cam&&cam.isCamera, loin2=allege()?220*220:Infinity;
    if(tri){ mFR.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse); FRU.setFromProjectionMatrix(mFR); }
    for(const id in MULTI.autres){
      const A=MULTI.autres[id], F=A.fxT; if(FL.off||!F||!F.on||!F.fl.length)continue;
      const par=A.pivot||A.maille; let vu=!!par; if(vu)for(let p=par;p;p=p.parent){ if(!p.visible){ vu=false; break; } if(p===scene)break; if(!p.parent){ vu=false; break; } }
      if(!vu||(A.maille&&A.maille.userData.lodBrume))continue; /* (13/12, AUDIT-PERF-MULTI piste 2) une rivale dans la brume (au-delà de ~220 m, multi-depart.js : BRU) : rien d'elle au GPU, ses flammes non plus */
      if(tri){ sFR.center.setFromMatrixPosition(par.matrixWorld); if(!FRU.intersectsSphere(sFR)||sFR.center.distanceToSquared(cam.position)>loin2)continue; }
      for(let i=0;i<F.fl.length&&n<CAP;i++,n++){
        const q=F.fl[i];
        pF.set(q.x,q.y,q.z); qF.setFromAxisAngle(axeZ,q.ang); sF.set(q.rr,q.rr,q.jl); mL.compose(pF,qF,sF); mF.multiplyMatrices(par.matrixWorld,mL); S.setMatrixAt(n,mF); S.setColorAt(n,F.cS);
        if(C){ qF.set(0,0,0,1); sF.set(q.cr,q.cr,q.cl); mL.compose(pF,qF,sF); mF.multiplyMatrices(par.matrixWorld,mL); C.setMatrixAt(n,mF); C.setColorAt(n,F.cC); }
      }
    }
    if(!n&&FL.chauffe>0&&!FL.off){ FL.chauffe--; S.setMatrixAt(0,ZERO); if(C)C.setMatrixAt(0,ZERO); n=1; }
    for(const m of [S,C])if(m){ m.count=n; if(m.visible!==(n>0))m.visible=n>0; if(n){ m.instanceMatrix.needsUpdate=true; m.instanceColor.needsUpdate=true; } }
  };
  if(INST){ const av9=scene.onBeforeRender; scene.onBeforeRender=function(a,b,c,d,e,f){ if(av9)av9.call(this,a,b,c,d,e,f); if(MULTI.on&&FL.coques)try{ instPoser(c); }catch(x){ console.warn('MULTI.T.flammes',x); } }; } /* ⚠ chaîné, jamais réassigné */

  /* ----- le maillage des traînées : PLACES × 2 rubans de N points, bâti à la première image d'une course ----- */
  const creer=function(){
    N=allege()?10:24; PAS=allege()?2.4:1.6;
    const nv=PLACES*2*N*2, idx=[];
    pos=new Float32Array(nv*3); col=new Float32Array(nv*3);
    for(let r=0;r<PLACES*2;r++){ const b=r*N*2; for(let i=0;i<N-1;i++){ const a=b+i*2; idx.push(a,a+2,a+1,a+1,a+2,a+3); } }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color',new THREE.BufferAttribute(col,3).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(idx);
    ruban=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
    ruban.frustumCulled=false; ruban.renderOrder=2; ruban.userData.noShadow=true; scene.add(ruban);
    libres=[]; for(let i=PLACES-1;i>=0;i--)libres.push(i);
  };
  const effacer=function(place){ if(place<0||!pos)return; const a=place*2*N*2*3, b=a+2*N*2*3; pos.fill(0,a,b); col.fill(0,a,b); sale=true; };

  /* ----- un adversaire reçoit ses flammes, retrouve ses ailes, prend une place de traînée ----- */
  const equiper=function(A){
    const M=A.maille, U=M.userData||{};
    let id=U.vraie; if(id==null)try{ id=A.bot&&MULTI.D&&MULTI.D.voitureBot?MULTI.D.voitureBot(A.id):A.voiture; }catch(e){ id=A.voiture; }
    const f=CARS[id]||CARS[0]||{}, fx=f.fx||{}, w=f.w||1.9, l=f.l||4.2, leger=allege();
    const pots=U.pots||[[-w*.22,.35,-l/2],[w*.22,.35,-l/2]];
    const feux=(U.feux&&U.feux.length)?U.feux:[[-w*.36,.8,-l/2],[w*.36,.8,-l/2]];
    const F={m:M,coques:[],coeurs:[],fl:[],on:false,cS:null,cC:null,mS:null,mC:null,wl:null,wr:null,fins:[],w:0,k:0,nk:0,v:0,px:0,py:0,pz:0,ok:false,tk:0,n:0,vide:true,place:-1,feux:feux,
             ph:((A.alea>>>0)%628)/100,c:[1,1,1],pts:null,dr:null};
    /* les flammes */
    if(pots.length&&INST){ /* (13/12, OPTI DESSIN MULTI) ses flammes sont des instances des deux maillages communs : ici, rien que leur place et leurs couleurs */
      F.fl=pots.slice(0,2).map(function(p){ return {x:p[0],y:p[1],z:p[2]+.03,rr:0,jl:0,ang:0,cr:0,cl:0}; });
      F.c0=new THREE.Color(fx.jet!=null?fx.jet:0xff8c30); F.cS=F.c0.clone(); F.cC=new THREE.Color(fx.core!=null?fx.core:0xffe6b0);
    }else if(pots.length){
      F.mS=jetMat(fx.jet!=null?fx.jet:0xff8c30,0xfff4dc,0x6f8cff,.95,1,1); F.c0=F.mS.color.clone();
      if(!leger)F.mC=jetMat(fx.core!=null?fx.core:0xffe6b0,0xffffff,0xa9c0ff,1,.7,1.35);
      const parent=A.pivot||M;
      for(const p of pots.slice(0,2)){
        const a=new THREE.Mesh(jetGeo,F.mS); a.position.set(p[0],p[1],p[2]+.03); a.scale.set(.1,.1,.02); a.visible=false; a.renderOrder=3; a.userData.noShadow=true; parent.add(a); F.coques.push(a);
        if(F.mC){ const c=new THREE.Mesh(jetGeo,F.mC); c.position.copy(a.position); c.scale.set(.05,.05,.02); c.visible=false; c.renderOrder=3; c.userData.noShadow=true; parent.add(c); F.coeurs.push(c); }
      }
    }
    /* les ailes et l'aileron, marqués par D.vraie avant la copie */
    M.traverse(function(o){ const u=o.userData; if(!u)return; if(u.aileMulti===1)F.wl=o; else if(u.aileMulti===2)F.wr=o; else if(u.aileronMulti)F.fins.push(o); });
    if(!F.wl||!F.wr)F.wl=F.wr=null;
    /* (13/12/2026, petites pistes multi : « horspiste » b, audit perf multi, piste 4) LES PIÈCES IMMOBILES DE SA CAISSE NE RECALCULENT PLUS LEUR MATRICE :
       three r128 recompose la matrice locale de chaque objet à chaque image (matrixAutoUpdate). Ici, tout ce que rien n'anime est figé une fois (matrice
       calculée) ; restent vivants : la caisse (sa place), son pivot (chocs, tonneau), ses ailes et ailerons (vol), les flammes et la lueur au sol. `?sans=horspiste` : comme avant. */
    if(FIGE)M.traverse(function(o){ if(o===M||o===A.pivot||!o.matrixAutoUpdate)return; const u=o.userData||{};
      if(u.pivotMulti||u.aileMulti||u.aileronMulti||u.sol||o.geometry===jetGeo)return; o.updateMatrix(); o.matrixAutoUpdate=false; });
    /* la traînée */
    if(fx.trail&&fx.trail.length===3){ F.c[0]=fx.trail[0]; F.c[1]=fx.trail[1]; F.c[2]=fx.trail[2]; }
    else{ const c=v1.set(0,0,0), h=U.couleur!=null?U.couleur:(f.color!=null?f.color:(f.accent!=null?f.accent:0xff6fae)); /* (13/12) U.couleur : celle de sa peinture s'il en a une (son habit) */ c.set((h>>16&255)/255,(h>>8&255)/255,(h&255)/255);
      const m=Math.max(.12,c.x,c.y,c.z), g=.9/m; F.c[0]=c.x*g+.03; F.c[1]=c.y*g+.03; F.c[2]=c.z*g+.03; } /* la teinte de sa peinture (celle de son étiquette), poussée vers la force des traînées des fiches fx */
    if(libres.length){ F.place=libres.pop(); F.pts=new Float32Array(2*N*3); F.dr=new Float32Array(N*3); }
    A.fxT=F; return F;
  };
  const liberer=function(A){
    const F=A.fxT; if(!F)return; A.fxT=null;
    for(const o of F.coques.concat(F.coeurs))if(o.parent)o.parent.remove(o); /* la géométrie (jetGeo) est celle de tout le jeu : on ne la libère pas */
    if(F.mS)F.mS.dispose(); if(F.mC)F.mC.dispose();
    if(F.place>=0){ effacer(F.place); libres.push(F.place); }
  };

  /* ----- à chaque image d'une course, après que les autres ont été posés ----- */
  T.image=function(){
    const t0=performance.now(), dt=Math.max(.001,Math.min(.1,(t0-(T.tA||t0))/1000)), t=t0/1000; T.tA=t0;
    if(!ruban)creer(); if(INST&&!FL.coques)instCreer();
    { const vu=!(T.force&&T.force.cache); if(ruban.visible!==vu)ruban.visible=vu; } /* (banc) dbgTrainees({cache:1}) : rien n'est dessiné, pour mesurer à scène égale */
    for(const id in MULTI.autres){
      const A=MULTI.autres[id], M=A.maille;
      if(!M){ if(A.fxT)liberer(A); continue; }
      let F=A.fxT; if(!F||F.m!==M){ if(F)liberer(A); F=equiper(A); }
      const vis=M.visible||!!(T.force&&(T.force.ailes||T.force.feu)&&A.vivant!==false), p=M.position, B=A.tampon, e=MULTI.eDe(A);
      /* sa vitesse : le chemin fait depuis l'image d'avant */
      let saut=false;
      if(vis){
        if(F.ok){ const dx=p.x-F.px, dy=p.y-F.py, dz=p.z-F.pz, d=Math.sqrt(dx*dx+dy*dy+dz*dz);
          const vl9=Math.max(MULTI.VMAX,1.7*((e&&+e[9])||0)+40); if(d>Math.max(25,vl9*dt)||d/dt>vl9)saut=true; /* (24/12/2026) le seuil suit la vitesse annoncée : 250 m/s fixes coupaient la traînée et la flamme d'un rival en nitro (jusqu'à 516 m/s) à chaque image */ else F.v+=(d/dt-F.v)*Math.min(1,dt*8); }
        F.px=p.x; F.py=p.y; F.pz=p.z; F.ok=true;
      }else{ F.ok=false; F.v=0; }
      const FO=T.force, nitro=!!(vis&&((e&&e[11]>0)||(FO&&FO.nitro))), vol=!!(vis&&((e&&e[10]===1)||(FO&&FO.ailes))), vF=FO&&FO.feu&&vis?Math.max(F.v,45):F.v; /* T.force : le banc (dbgTrainees({ailes:1,feu:1,nitro:1})) */
      /* les flammes */
      if(F.fl.length){ /* (13/12, OPTI DESSIN MULTI) les mêmes calculs, rangés pour instPoser */
        const but=!vis||vF<SEUIL?0:(nitro?1.05:.34+.36*borne((vF-SEUIL)/60));
        F.k+=(but-F.k)*Math.min(1,dt*11); F.nk+=((nitro?1:0)-F.nk)*Math.min(1,dt*6);
        F.cS.copy(F.c0).lerp(BLEU_NITRO,.9*F.nk);
        F.on=F.k>.05&&!(FO&&FO.cache); const jr=.09+.07*F.k+.11*F.nk;
        if(F.on)for(let i=0;i<F.fl.length;i++){ const q=F.fl[i];
          const f9=.84+.16*Math.sin(t*31+i*2.4+F.ph)*Math.sin(t*13.7+i*1.7+F.ph), jl=Math.max(.03,1.15*F.k*f9*(1+1.7*F.nk)), rr=jr*(1.1-.1*f9);
          q.rr=rr; q.jl=jl; q.ang=t*7.3+i; q.cr=jr*.48; q.cl=jl*.72*(.9+.1*f9); }
      }
      if(F.coques.length){
        const but=!vis||vF<SEUIL?0:(nitro?1.05:.34+.36*borne((vF-SEUIL)/60));
        F.k+=(but-F.k)*Math.min(1,dt*11); F.nk+=((nitro?1:0)-F.nk)*Math.min(1,dt*6);
        /* (12/12, Sacha : « pourquoi ils utilisent pas le nitro ? ») ils la tiennent la moitié du temps, mais leur flamme s'allongeait à peine, du même orange :
           à la nitro elle vire au BLEU de la nitro du joueur, grossit et s'allonge nettement */
        if(F.c0&&F.mS){ F.mS.color.copy(F.c0).lerp(BLEU_NITRO,.9*F.nk); }
        const on=F.k>.05&&!(FO&&FO.cache), jr=.09+.07*F.k+.11*F.nk;
        for(let i=0;i<F.coques.length;i++){
          const a=F.coques[i], c=F.coeurs[i];
          if(a.visible!==on)a.visible=on; if(c&&c.visible!==on)c.visible=on;
          if(!on)continue;
          const f9=.84+.16*Math.sin(t*31+i*2.4+F.ph)*Math.sin(t*13.7+i*1.7+F.ph), jl=Math.max(.03,1.15*F.k*f9*(1+1.7*F.nk)), rr=jr*(1.1-.1*f9);
          a.scale.set(rr,rr,jl); a.quaternion.setFromAxisAngle(axeZ,t*7.3+i);
          if(c)c.scale.set(jr*.48,jr*.48,jl*.72*(.9+.1*f9));
        }
      }
      /* les ailes et l'aileron */
      if(F.wl||F.fins.length){
        F.w+=((vol?1:0)-F.w)*Math.min(1,dt*6);
        if(F.wl){ const sc=.05+.95*F.w, vu=F.w>.04;
          F.wl.scale.x=sc*(F.wl.userData.k||1); F.wr.scale.x=sc*(F.wr.userData.k||1); F.wl.rotation.z=.16*F.w; F.wr.rotation.z=-.16*F.w;
          if(F.wl.visible!==vu){ F.wl.visible=vu; F.wr.visible=vu; } }
        for(let i=0;i<F.fins.length;i++)F.fins[i].scale.y=.07+.93*F.w;
      }
      /* la traînée */
      if(F.place>=0){
        const but=vis?borne((F.v-8)/22):0; F.tk+=(but-F.tk)*Math.min(1,dt*(but>F.tk?5:3.5));
        const P=F.pts, R=F.dr, nr=F.feux.length>1?2:1;
        if(vis){
          v2.set(1,0,0).applyQuaternion(M.quaternion);
          /* un bot qui glisse de sa case vers sa trace (multi-depart.js, D.image, APRÈS nous dans l'image) : la traînée part de là où il sera dessiné */
          const G=MULTI.D&&MULTI.D.grille?MULTI.D.grille[id]:null, dec=(G&&G.apres&&!G.fini&&G.mis&&!p.equals(G.apres))?G.mis:null;
          if(saut||!F.n){ /* une course qui commence, un portail, une réapparition : la traînée repart de la voiture */
            for(let r=0;r<nr;r++){ const q=F.feux[r]; v1.set(q[0],q[1],q[2]).applyQuaternion(M.quaternion).add(p); if(dec)v1.add(dec); for(let i=0;i<N;i++){ const o=(r*N+i)*3; P[o]=v1.x; P[o+1]=v1.y; P[o+2]=v1.z; } }
            for(let i=0;i<N;i++){ R[i*3]=v2.x; R[i*3+1]=v2.y; R[i*3+2]=v2.z; }
            F.n=1;
          }else{
            for(let r=0;r<nr;r++){ const q=F.feux[r], o=r*N*3; v1.set(q[0],q[1],q[2]).applyQuaternion(M.quaternion).add(p); if(dec)v1.add(dec); P[o]=v1.x; P[o+1]=v1.y; P[o+2]=v1.z; }
            R[0]=v2.x; R[1]=v2.y; R[2]=v2.z;
            const dx=P[0]-P[3], dy=P[1]-P[4], dz=P[2]-P[5];
            if(dx*dx+dy*dy+dz*dz>PAS*PAS){ /* un pas de plus : tout recule d'un point (le dernier, déjà noir, tombe) */
              for(let r=0;r<nr;r++){ const o=r*N*3; P.copyWithin(o+3,o,o+(N-1)*3); }
              R.copyWithin(3,0,(N-1)*3);
            }
          }
        }
        if(F.tk>.004&&F.n){
          const base=F.place*2*N*2*3, lg=nr>1?.08:.2;
          for(let r=0;r<nr;r++)for(let i=0;i<N;i++){
            const u=i/(N-1), o=(r*N+i)*3, d=base+(r*N+i)*6, hw=lg*(1-.7*u), cl=F.tk*(1-u)*(1-u)*Math.min(1,i*.8+.25);
            const x=P[o], y=P[o+1], z=P[o+2], rx=R[i*3]*hw, ry=R[i*3+1]*hw, rz=R[i*3+2]*hw;
            pos[d]=x-rx; pos[d+1]=y-ry; pos[d+2]=z-rz; pos[d+3]=x+rx; pos[d+4]=y+ry; pos[d+5]=z+rz;
            col[d]=col[d+3]=F.c[0]*cl; col[d+1]=col[d+4]=F.c[1]*cl; col[d+2]=col[d+5]=F.c[2]*cl;
          }
          F.vide=false; sale=true;
        }else if(!F.vide){ effacer(F.place); F.vide=true; if(!vis)F.n=0; }
      }
    }
    if(sale){ sale=false; ruban.geometry.attributes.position.needsUpdate=true; ruban.geometry.attributes.color.needsUpdate=true; }
    if(VUES&&ruban.visible){ let plein=false; for(const id in MULTI.autres){ const F=MULTI.autres[id].fxT; if(F&&F.place>=0&&!F.vide){ plein=true; break; } } if(!plein)ruban.visible=false; } /* (flammesvues) rien à montrer : pas d'appel */
    T.ms+=performance.now()-t0; T.images++;
  };

  /* ----- le ménage : avec les adversaires (un nouveau départ, la fin), puis avec la course ----- */
  T.vider=function(){ for(const id in MULTI.autres)liberer(MULTI.autres[id]); };
  T.fin=function(){
    T.vider(); T.tA=0; instFin();
    if(ruban){ try{ scene.remove(ruban); ruban.geometry.dispose(); ruban.material.dispose(); }catch(e){} ruban=null; pos=null; col=null; libres=[]; }
  };
  if(!COUPE){
    const image0=MULTI.image, vider0=MULTI.viderAutres, arreter0=MULTI.arreter;
    MULTI.image=function(nr){ image0(nr); if(MULTI.on)try{ T.image(); }catch(e){ console.warn('MULTI.T.image',e); } };
    MULTI.viderAutres=function(){ try{ T.vider(); }catch(e){ console.warn('MULTI.T.vider',e); } return vider0.apply(this,arguments); }; /* AVANT : viderAutres libère tout ce que porte la maille */
    MULTI.arreter=function(){ const r=arreter0.apply(this,arguments); try{ T.fin(); }catch(e){ console.warn('MULTI.T.fin',e); } return r; };
  }
  window.dbgTrainees=function(raz){ /* dbgTrainees() : l'état ; dbgTrainees(true) : remet la mesure à zéro ; dbgTrainees({ailes:1,feu:1,nitro:1,cache:1}) force (banc), dbgTrainees({}) relâche */
    if(raz&&typeof raz==='object'){ T.force=(raz.ailes||raz.feu||raz.nitro||raz.cache)?raz:null; raz=false; }
    const a={}; for(const id in MULTI.autres){ const A=MULTI.autres[id], F=A.fxT; a[id]=F?{place:F.place,flammes:F.fl.length||F.coques.length,allumees:(F.fl.length?F.on:(F.coques.length&&F.coques[0].visible))?1:0,k:+F.k.toFixed(2),kmh:Math.round(F.v*3.6),trainee:+F.tk.toFixed(2),ailes:!!F.wl,aile:+F.w.toFixed(2),vu:!!(A.maille&&A.maille.visible)}:null; }
    let allume=0; if(col)for(let i=0;i<col.length;i++)if(col[i]>0)allume++;
    const r={coupe:COUPE,flammesInst:INST,instances:FL.coques?FL.coques.count:0,allege:allege(),ruban:!!ruban,dansScene:!!(ruban&&ruban.parent),points:N,pas:PAS,libres:libres.length,couleursAllumees:allume,images:T.images,msParImage:T.images?+(T.ms/T.images).toFixed(4):0,autres:a};
    if(raz===true){ T.ms=0; T.images=0; }
    return r;
  };
  /* ===== LE BANC DU DESSIN DES AUTRES (2026-12-13, session OPTI DESSIN MULTI : « les flammes et les caisses des autres voitures ») =====
     dbgDessinAutres(n) : UNE image de la scène (sans post) comptée appel par appel — caisses des autres, leurs flammes, leur ombre, le reste —
     puis n images de la scène chronométrées (la puce attendue par la lecture d'un pixel). Ne change rien au dessin. */
  window.dbgDessinAutres=function(n){
    const detail=n==='detail'?[]:null; const C0={}; if(detail)n=1; n=n||20; const autres=new Map(); let vus=0;
    for(const id in MULTI.autres){ const M=MULTI.autres[id].maille; if(M){ autres.set(M,id); (C0.voitures||(C0.voitures={}))[id]=M.userData.vraie; if(M.visible&&M.parent)vus++; } }
    const aUnAutre=function(o){ for(let p=o;p;p=p.parent)if(autres.has(p))return autres.get(p); return null; };
    const C={total:0,caisses:0,flammes:0,ombresAutres:0,reste:0,triCaisses:0,triFlammes:0,parAutre:{}};
    const o9=renderer.renderBufferDirect;
    renderer.renderBufferDirect=function(cam,sc,geo,mat,obj,grp){
      C.total++; const ombre=!!(mat&&(mat.isMeshDepthMaterial||mat.isMeshDistanceMaterial));
      const t=(geo.index?geo.index.count:(geo.attributes.position?geo.attributes.position.count:0))/3*(obj.isInstancedMesh?obj.count:1);
      if(detail&&aUnAutre(obj)){ let ch=''; for(let p=obj.parent,k=0;p&&k<3&&!autres.has(p);p=p.parent,k++)ch+='<'+(p.name||(p.userData.pivotMulti?'pivot':p.type));
        detail.push((ombre?'OMBRE ':'')+(mat.type||'?')+' '+(mat.color?mat.color.getHexString():'')+(mat.map?' carte':'')+(mat.transparent?' T':'')+' ud:'+Object.keys(obj.userData||{}).join(',')+' '+ch+' tri:'+Math.round(t)); }
      if(obj.userData&&obj.userData.flammesMulti){ C.flammes++; C.triFlammes+=t; }
      else if(aUnAutre(obj)){ if(ombre)C.ombresAutres++; else if(geo===jetGeo){ C.flammes++; C.triFlammes+=t; } else { C.caisses++; C.triCaisses+=t; const q=aUnAutre(obj); C.parAutre[q]=(C.parAutre[q]||0)+1; } }
      else C.reste++;
      return o9.apply(this,arguments); };
    try{ renderer.render(scene,camera); }finally{ renderer.renderBufferDirect=o9; }
    if(detail){ const G={}; detail.forEach(function(k){ G[k]=(G[k]||0)+1; }); return Object.keys(G).sort(function(a,b){ return G[b]-G[a]; }).map(function(k){ return G[k]+' × '+k; }); }
    const gl=renderer.getContext(), px=new Uint8Array(4);
    renderer.render(scene,camera); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
    const t0=performance.now(); for(let i=0;i<n;i++)renderer.render(scene,camera); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
    C.msScene=+((performance.now()-t0)/n).toFixed(2); C.autresVus=vus; C.soude=MULTI.D&&MULTI.D.soude?Object.assign({},MULTI.D.soude,{err:MULTI.D.soudeErr||null}):null; C.flammesInst=INST; C.voitures=C0.voitures||{}; C.triCaisses=Math.round(C.triCaisses); C.triFlammes=Math.round(C.triFlammes);
    return C;
  };
  /* dbgFlammesEgal() : (banc, 13/12) la MÊME image de la scène, dessinée deux fois dans la même tâche — les flammes des autres en instances, puis en
     maillages d'avant (un par flamme, jetMat, accrochés à la caisse) — et les pixels comparés. Rien ne bouge entre les deux (l'horloge des flammes non plus). */
  window.dbgFlammesEgal=function(){
    if(!INST||!FL.coques)return {err:'pas d instances'};
    const gl=renderer.getContext(), W=gl.drawingBufferWidth, H=gl.drawingBufferHeight;
    const lire=function(){ renderer.render(scene,camera); const px=new Uint8Array(W*H*4); gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px); return px; };
    /* rien que les caisses des autres, leurs flammes et les lumières : le reste (nuages animés à chaque rendu, cotonTick) changerait le fond sous les flammes additives */
    const garde=new Set([FL.coques,FL.coeurs]); for(const id in MULTI.autres){ const M=MULTI.autres[id].maille; if(M)garde.add(M); }
    const caches=[]; for(const o of scene.children)if(o.visible&&!garde.has(o)&&!o.isLight){ o.visible=false; caches.push(o); }
    const bg=scene.background; scene.background=null;
    const P1=lire(), P1b=lire(), tmp=[]; let nF=0;
    FL.off=true;
    const P0=lire(); /* sans aucune flamme des autres : ce que les flammes ajoutent à l'image */
    try{
      for(const id in MULTI.autres){ const A=MULTI.autres[id], F=A.fxT, par=A.pivot||A.maille; if(!F||!F.on||!par)continue;
        for(let i=0;i<F.fl.length;i++){ const q=F.fl[i]; nF++;
          const mS=jetMat(0xffffff,0xfff4dc,0x6f8cff,.95,1,1); mS.color.copy(F.cS);
          const a=new THREE.Mesh(jetGeo,mS); a.position.set(q.x,q.y,q.z); a.scale.set(q.rr,q.rr,q.jl); a.quaternion.setFromAxisAngle(axeZ,q.ang); a.renderOrder=3; par.add(a); tmp.push(a);
          if(FL.coeurs){ const mC=jetMat(0xffffff,0xffffff,0xa9c0ff,1,.7,1.35); mC.color.copy(F.cC); const c=new THREE.Mesh(jetGeo,mC); c.position.copy(a.position); c.scale.set(q.cr,q.cr,q.cl); c.renderOrder=3; par.add(c); tmp.push(c); } } }
      const P2=lire(), P2b=lire();
      /* le masque : là où les flammes (l'une ou l'autre version) changent l'image ; on n'y compare que ce qui est stable d'un rendu au suivant */
      const ec=function(X,Y,k){ return Math.max(Math.abs(X[k]-Y[k]),Math.abs(X[k+1]-Y[k+1]),Math.abs(X[k+2]-Y[k+2])); };
      let masque=0, instables=0, diff=0, mx=0, d8=0, vuI=0, vuA=0;
      for(let k=0;k<P1.length;k+=4){
        if(ec(P0,P1,k))vuI++; if(ec(P0,P2,k))vuA++;
        if(!ec(P0,P1,k)&&!ec(P0,P2,k))continue; masque++;
        if(ec(P1,P1b,k)||ec(P2,P2b,k)){ instables++; continue; }
        const d=ec(P1,P2,k); if(d){ diff++; if(d>mx)mx=d; if(d>8)d8++; } }
      return {w:W,h:H,flammes:nF,pixelsInstances:vuI,pixelsAvant:vuA,pixelsDeFlamme:masque,instables:instables,differents:diff,plusDe8:d8,ecartMax:mx};
    }finally{ for(const o of tmp){ if(o.parent)o.parent.remove(o); o.material.dispose(); } FL.off=false; for(const o of caches)o.visible=true; scene.background=bg; }
  };
  return T;
})();
