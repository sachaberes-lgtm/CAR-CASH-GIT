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
    const F={m:M,coques:[],coeurs:[],mS:null,mC:null,wl:null,wr:null,fins:[],w:0,k:0,nk:0,v:0,px:0,py:0,pz:0,ok:false,tk:0,n:0,vide:true,place:-1,feux:feux,
             ph:((A.alea>>>0)%628)/100,c:[1,1,1],pts:null,dr:null};
    /* les flammes */
    if(pots.length){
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
    /* la traînée */
    if(fx.trail&&fx.trail.length===3){ F.c[0]=fx.trail[0]; F.c[1]=fx.trail[1]; F.c[2]=fx.trail[2]; }
    else{ const c=v1.set(0,0,0), h=f.color!=null?f.color:(f.accent!=null?f.accent:0xff6fae); c.set((h>>16&255)/255,(h>>8&255)/255,(h&255)/255);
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
    if(!ruban)creer();
    { const vu=!(T.force&&T.force.cache); if(ruban.visible!==vu)ruban.visible=vu; } /* (banc) dbgTrainees({cache:1}) : rien n'est dessiné, pour mesurer à scène égale */
    for(const id in MULTI.autres){
      const A=MULTI.autres[id], M=A.maille;
      if(!M){ if(A.fxT)liberer(A); continue; }
      let F=A.fxT; if(!F||F.m!==M){ if(F)liberer(A); F=equiper(A); }
      const vis=M.visible||!!(T.force&&(T.force.ailes||T.force.feu)&&A.vivant!==false), p=M.position, B=A.tampon, e=B.length?B[B.length-1].e:null;
      /* sa vitesse : le chemin fait depuis l'image d'avant */
      let saut=false;
      if(vis){
        if(F.ok){ const dx=p.x-F.px, dy=p.y-F.py, dz=p.z-F.pz, d=Math.sqrt(dx*dx+dy*dy+dz*dz);
          if(d>25||d/dt>MULTI.VMAX)saut=true; else F.v+=(d/dt-F.v)*Math.min(1,dt*8); }
        F.px=p.x; F.py=p.y; F.pz=p.z; F.ok=true;
      }else{ F.ok=false; F.v=0; }
      const FO=T.force, nitro=!!(vis&&((e&&e[11]>0)||(FO&&FO.nitro))), vol=!!(vis&&((e&&e[10]===1)||(FO&&FO.ailes))), vF=FO&&FO.feu&&vis?Math.max(F.v,45):F.v; /* T.force : le banc (dbgTrainees({ailes:1,feu:1,nitro:1})) */
      /* les flammes */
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
    T.ms+=performance.now()-t0; T.images++;
  };

  /* ----- le ménage : avec les adversaires (un nouveau départ, la fin), puis avec la course ----- */
  T.vider=function(){ for(const id in MULTI.autres)liberer(MULTI.autres[id]); };
  T.fin=function(){
    T.vider(); T.tA=0;
    if(ruban){ try{ scene.remove(ruban); ruban.geometry.dispose(); ruban.material.dispose(); }catch(e){} ruban=null; pos=null; col=null; libres=[]; }
  };
  if(!COUPE){
    const image0=MULTI.image, vider0=MULTI.viderAutres, arreter0=MULTI.arreter;
    MULTI.image=function(){ image0(); if(MULTI.on)try{ T.image(); }catch(e){ console.warn('MULTI.T.image',e); } };
    MULTI.viderAutres=function(){ try{ T.vider(); }catch(e){ console.warn('MULTI.T.vider',e); } return vider0.apply(this,arguments); }; /* AVANT : viderAutres libère tout ce que porte la maille */
    MULTI.arreter=function(){ const r=arreter0.apply(this,arguments); try{ T.fin(); }catch(e){ console.warn('MULTI.T.fin',e); } return r; };
  }
  window.dbgTrainees=function(raz){ /* dbgTrainees() : l'état ; dbgTrainees(true) : remet la mesure à zéro ; dbgTrainees({ailes:1,feu:1,nitro:1,cache:1}) force (banc), dbgTrainees({}) relâche */
    if(raz&&typeof raz==='object'){ T.force=(raz.ailes||raz.feu||raz.nitro||raz.cache)?raz:null; raz=false; }
    const a={}; for(const id in MULTI.autres){ const A=MULTI.autres[id], F=A.fxT; a[id]=F?{place:F.place,flammes:F.coques.length,allumees:F.coques.length&&F.coques[0].visible?1:0,k:+F.k.toFixed(2),kmh:Math.round(F.v*3.6),trainee:+F.tk.toFixed(2),ailes:!!F.wl,aile:+F.w.toFixed(2),vu:!!(A.maille&&A.maille.visible)}:null; }
    let allume=0; if(col)for(let i=0;i<col.length;i++)if(col[i]>0)allume++;
    const r={coupe:COUPE,allege:allege(),ruban:!!ruban,dansScene:!!(ruban&&ruban.parent),points:N,pas:PAS,libres:libres.length,couleursAllumees:allume,images:T.images,msParImage:T.images?+(T.ms/T.images).toFixed(4):0,autres:a};
    if(raz===true){ T.ms=0; T.images=0; }
    return r;
  };
  /* ===== LE BANC DU DESSIN DES AUTRES (2026-12-13, session OPTI DESSIN MULTI : « les flammes et les caisses des autres voitures ») =====
     dbgDessinAutres(n) : UNE image de la scène (sans post) comptée appel par appel — caisses des autres, leurs flammes, leur ombre, le reste —
     puis n images de la scène chronométrées (la puce attendue par la lecture d'un pixel). Ne change rien au dessin. */
  window.dbgDessinAutres=function(n){
    const detail=n==='detail'?[]:null; if(detail)n=1; n=n||20; const autres=new Set(); let vus=0;
    for(const id in MULTI.autres){ const M=MULTI.autres[id].maille; if(M){ autres.add(M); if(M.visible&&M.parent)vus++; } }
    const aUnAutre=function(o){ for(let p=o;p;p=p.parent)if(autres.has(p))return true; return false; };
    const C={total:0,caisses:0,flammes:0,ombresAutres:0,reste:0,triCaisses:0,triFlammes:0};
    const o9=renderer.renderBufferDirect;
    renderer.renderBufferDirect=function(cam,sc,geo,mat,obj,grp){
      C.total++; const ombre=!!(mat&&(mat.isMeshDepthMaterial||mat.isMeshDistanceMaterial));
      const t=(geo.index?geo.index.count:(geo.attributes.position?geo.attributes.position.count:0))/3*(obj.isInstancedMesh?obj.count:1);
      if(detail&&aUnAutre(obj)){ let ch=''; for(let p=obj.parent,k=0;p&&k<3&&!autres.has(p);p=p.parent,k++)ch+='<'+(p.name||(p.userData.pivotMulti?'pivot':p.type));
        detail.push((ombre?'OMBRE ':'')+(mat.type||'?')+' '+(mat.color?mat.color.getHexString():'')+(mat.map?' carte':'')+(mat.transparent?' T':'')+' ud:'+Object.keys(obj.userData||{}).join(',')+' '+ch+' tri:'+Math.round(t)); }
      if(obj.userData&&obj.userData.flammesMulti){ C.flammes++; C.triFlammes+=t; }
      else if(aUnAutre(obj)){ if(ombre)C.ombresAutres++; else if(geo===jetGeo){ C.flammes++; C.triFlammes+=t; } else { C.caisses++; C.triCaisses+=t; } }
      else C.reste++;
      return o9.apply(this,arguments); };
    try{ renderer.render(scene,camera); }finally{ renderer.renderBufferDirect=o9; }
    if(detail){ const G={}; detail.forEach(function(k){ G[k]=(G[k]||0)+1; }); return Object.keys(G).sort(function(a,b){ return G[b]-G[a]; }).map(function(k){ return G[k]+' × '+k; }); }
    const gl=renderer.getContext(), px=new Uint8Array(4);
    renderer.render(scene,camera); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
    const t0=performance.now(); for(let i=0;i<n;i++)renderer.render(scene,camera); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
    C.msScene=+((performance.now()-t0)/n).toFixed(2); C.autresVus=vus; C.triCaisses=Math.round(C.triCaisses); C.triFlammes=Math.round(C.triFlammes);
    return C;
  };
  return T;
})();
