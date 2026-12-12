/* ===== LE MULTIJOUEUR, LE PODIUM DE FIN DE COURSE (2026-12-12 nuit, Sacha : « on avait fait une animation de podium quand on gagne normalement, tu t'en souviens ») =====
   La maquette du 12/12 (maquettes/survivant/fin-de-course.html), refaite sur la demande de Sacha (« la caméra doit zoomer sur chaque voiture, le carré du podium sort du sol
   vers le haut, avec des effets de caméra bien stylés »), portée dans le jeu. Elle n'avait jamais quitté la maquette : la fin montrait la liste seule.
   À la FIN d'une course (MULTI.sur.fin, multi-ecrans.js), avant le classement : trois gros blocs SORTENT DU SOL, du 3e au 1er, chacun avec la caisse du pilote
   posée dessus (la forme simple des adversaires en course, à SA couleur de voiture) et son pseudo au-dessus. Un plan de caméra par marche (travelling bas
   pour le 3e, coup de fouet pour le 2e, grue et effet vertigo pour le 1er), secousse, onde, débris, éclat, puis le flash, les confettis et le plan large ;
   le titre (VICTOIRE ! / PODIUM ! / COURSE TERMINÉE) et le reste du classement. Puis l'écran de fin habituel (classement, jauge de classe, REJOUER).
   · Une course à 2 voitures : deux marches (pas de 3e). Moins de 2 : pas de podium.
   · Un toucher (ou un clic, ou Entrée / Espace / Échap) le passe : on va droit au classement.
   · Sa propre toile WebGL, par-dessus tout, rendue seulement pendant les ~8 s du podium, puis rendue au système (dispose + perte du contexte forcée) :
     le jeu derrière continue comme avant. Sur `ALLEGE` (vrai téléphone, ?tel=1) : sans anticrénelage, densité ≤ 1,5, moins de confettis et de débris.
   · Les sons : chaque étape est annoncée par MULTI.appel('podium',{etape,rang}) — 'debut', 'bloc' (rang 3, 2, 1 : le bloc touche son sommet), 'confettis',
     'large', 'fin' — que les sons de la course (multi-sons.js) peuvent écouter ; rien ne sonne ici.
   Crochets : dbgPodium() l'état ; dbgPodium({place:1,joueurs:8}) le joue hors course (pseudos d'essai) ; dbgPodium('passer'). */
MULTI.PODIUM={on:false,toile:null,R:null,S:null,C:null,blocs:null,autos:[],conf:[],plans:[],sorties:[],finPlans:0,secousse:0,t0:0,avant:0,raf:0,suite:null,
  minuteurs:[],nVu:0,nPasse:0,derErreur:''};
(function(){
  const P=MULTI.PODIUM;
  const lisse=function(u){ return u<0?0:u>1?1:u*u*(3-2*u); };
  const rebond=function(u){ if(u<=0)return 0; if(u>=1)return 1; const c=1.9; return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2); }; /* sort, dépasse, se pose */
  const leger=function(){ try{ return !!ALLEGE; }catch(e){ return false; } };
  const dire=function(etape,rang){ try{ MULTI.appel('podium',{etape:etape,rang:rang||0}); }catch(e){} };
  const TEINTES=[0xff3ec8,0x00eaff,0xffd75e,0x5ee37a,0xff7a2a,0xb58cff,0xff4a64,0xeef2ff];
  const BLOCS=[{rang:3,x:2.8,h:1.2,c:0xd98a4a},{rang:2,x:-2.8,h:1.8,c:0xcfd8ee},{rang:1,x:0,h:2.6,c:0xffd75e}];
  const esc=function(s){ return String(s).replace(/[&<>"']/g,function(c){ return '&#'+c.charCodeAt(0)+';'; }); };
  const enHex=function(c){ if(typeof c==='number')return c; const m=/^#?([0-9a-f]{6})$/i.exec(String(c||'')); return m?parseInt(m[1],16):0xffffff; };

  /* ----- l'habit (le CSS vit ici : il n'existe que pendant le podium) ----- */
  const habit=function(){
    if(document.getElementById('muPodiumCss'))return;
    const st=document.createElement('style'); st.id='muPodiumCss';
    st.textContent=
      '#muPodium{position:fixed;inset:0;z-index:2147483100;background:#120d2c;pointer-events:auto;overflow:hidden;font-family:var(--pix,ui-monospace,monospace);color:#fff;-webkit-user-select:none;user-select:none;touch-action:none;opacity:0;transition:opacity .25s}'+
      '#muPodium.on{opacity:1}'+
      '#muPodium canvas{position:absolute;inset:0;width:100%;height:100%;display:block}'+
      '#muPodium .mpHud{position:absolute;inset:0;pointer-events:none;text-shadow:0 2px 0 #141d3a}'+
      '#muPodium .mpTitre{position:absolute;left:0;right:0;top:calc(4% + env(safe-area-inset-top,0px));text-align:center;opacity:0;transform:scale(1.8);transition:opacity .25s,transform .45s cubic-bezier(.2,1.6,.4,1)}'+
      '#muPodium .mpTitre.on{opacity:1;transform:scale(1)}'+
      '#muPodium .mpTitre b{display:block;font-weight:400;font-size:clamp(22px,6.5vmin,44px);color:var(--tc,#ffd75e);text-shadow:0 3px 0 #4a2200,0 0 24px var(--tc,#ffd75e)}'+
      '#muPodium .mpTitre span{display:block;margin-top:10px;font-size:clamp(9px,2.4vmin,14px);color:#fff}'+
      '#muPodium .mpEtiq div{position:absolute;transform:translate(-50%,-100%);white-space:nowrap;font-size:clamp(8px,2vmin,12px);padding:5px 7px;border-radius:7px;background:#141d3add;border:2px solid;opacity:0;transition:opacity .4s}'+
      '#muPodium .mpEtiq div.on{opacity:1}'+
      '#muPodium .mpEtiq div.moi{background:#ff3ec8;border-color:#fff!important;color:#fff}'+
      '#muPodium .mpReste{position:absolute;left:18px;right:18px;bottom:calc(9% + env(safe-area-inset-bottom,0px));display:flex;flex-wrap:wrap;gap:6px;justify-content:center;opacity:0;transition:opacity .5s}'+
      '#muPodium .mpReste.on{opacity:1}'+
      '@media (orientation:portrait){#muPodium .mpReste{bottom:auto;top:46%}}'+ /* debout, comme la maquette : sous le podium, pas au fond de l\'écran */
      '#muPodium .mpReste span{font-size:clamp(7px,1.8vmin,11px);padding:5px 7px;border-radius:6px;background:#141d3acc;border:1px solid #3b347a;color:#aab4d8}'+
      '#muPodium .mpReste span.moi{border-color:#ff3ec8;color:#fff}'+
      '#muPodium .mpFlash{position:absolute;inset:0;background:#fff;opacity:0}'+
      '#muPodium .mpFlash.on{animation:mpFlash .5s ease-out}'+
      '@keyframes mpFlash{0%{opacity:.85}100%{opacity:0}}'+
      '#muPodium .mpPasser{position:absolute;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(14px + env(safe-area-inset-bottom,0px));font-size:clamp(7px,1.8vmin,10px);color:#aab4d8;opacity:.8}';
    document.head.appendChild(st);
  };

  /* ----- la scène : bâtie à chaque podium, rendue au système après ----- */
  const chiffre=function(n,col){ /* le numéro peint sur la face du bloc */
    const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d');
    g.fillStyle='#'+col.toString(16).padStart(6,'0'); g.fillRect(0,0,128,128);
    g.fillStyle='rgba(0,0,0,.28)'; g.font='bold 92px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(String(n),64,70);
    const t=new THREE.CanvasTexture(c); return new THREE.MeshLambertMaterial({map:t});
  };
  const voiture=function(col,f){ /* la caisse simple des adversaires en course (multi-coeur.js), aux cotes de la fiche de la voiture */
    const w=Math.min(2.2,Math.max(1.4,(f&&f.w)||1.7)),l=Math.min(3.2,Math.max(2.2,((f&&f.l)||4.2)*.62)),hh=Math.min(.7,Math.max(.45,((f&&f.h)||.8)*.65));
    const g=new THREE.Group(),mat=new THREE.MeshLambertMaterial({color:col}),noir=new THREE.MeshLambertMaterial({color:0x111111}),vitre=new THREE.MeshLambertMaterial({color:0x26305a});
    const c=new THREE.Mesh(new THREE.BoxGeometry(w,hh,l),mat); c.position.y=.3+hh/2; g.add(c);
    const h=new THREE.Mesh(new THREE.BoxGeometry(w*.8,.42,l*.48),vitre); h.position.set(0,.3+hh+.2,-.05*l); g.add(h);
    for(const sx of [-1,1])for(const sz of [-1,1]){ const r=new THREE.Mesh(new THREE.CylinderGeometry(.33,.33,.3,14),noir); r.rotation.z=Math.PI/2; r.position.set(sx*(w/2+.01),.33,sz*l*.33); g.add(r); }
    return g;
  };
  const batir=function(){
    const L=leger();
    P.toile=document.createElement('canvas');
    P.R=new THREE.WebGLRenderer({canvas:P.toile,antialias:!L,powerPreference:'high-performance'});
    P.R.setPixelRatio(Math.min(L?1.5:2,window.devicePixelRatio||1));
    const S=P.S=new THREE.Scene(); S.background=new THREE.Color(0x120d2c); S.fog=new THREE.Fog(0x120d2c,30,70);
    P.C=new THREE.PerspectiveCamera(55,1,.1,200);
    S.add(new THREE.HemisphereLight(0xbfd4ff,0x2a1840,1.0));
    const sol9=new THREE.DirectionalLight(0xffffff,1.1); sol9.position.set(6,12,8); S.add(sol9);
    P.spot=new THREE.PointLight(0xff3ec8,1.4,30); P.spot.position.set(0,7,4); S.add(P.spot);
    const sol=new THREE.Mesh(new THREE.CylinderGeometry(14,14,.4,48),new THREE.MeshLambertMaterial({color:0x1e1a3a})); sol.position.y=-.2; S.add(sol);
    const lis=new THREE.Mesh(new THREE.TorusGeometry(14,.12,6,64),new THREE.MeshBasicMaterial({color:0xff3ec8})); lis.rotation.x=Math.PI/2; S.add(lis);
    P.blocs=BLOCS.map(function(b0){
      const b=Object.assign({},b0),m=new THREE.MeshLambertMaterial({color:b.c});
      b.pied=new THREE.Group(); b.pied.position.set(b.x,-b.h-.4,0); S.add(b.pied);
      const bloc=new THREE.Mesh(new THREE.BoxGeometry(2.6,b.h,2.6),[m,m,m,m,chiffre(b.rang,b.c),m]); bloc.position.y=b.h/2; b.pied.add(bloc);
      b.onde=new THREE.Mesh(new THREE.RingGeometry(1.5,1.9,40),new THREE.MeshBasicMaterial({color:b.c,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));
      b.onde.rotation.x=-Math.PI/2; b.onde.position.set(b.x,.02,0); S.add(b.onde);
      b.eclat=new THREE.PointLight(b.c,0,12); b.eclat.position.set(b.x,b.h+2,2.5); S.add(b.eclat);
      b.debris=[]; for(let i=0;i<(L?8:14);i++){ const d=new THREE.Mesh(new THREE.BoxGeometry(.16,.16,.16),new THREE.MeshLambertMaterial({color:i%2?0x2a2452:b.c})); d.visible=false; S.add(d); b.debris.push({m:d,v:new THREE.Vector3()}); }
      return b;
    });
    const confGeo=new THREE.PlaneGeometry(.18,.1); P.conf=[];
    for(let i=0;i<(L?90:180);i++){ const m=new THREE.Mesh(confGeo,new THREE.MeshBasicMaterial({color:TEINTES[i%TEINTES.length],side:THREE.DoubleSide})); m.visible=false; S.add(m); P.conf.push({m:m,v:new THREE.Vector3(),w:new THREE.Vector3()}); }
  };
  const rendre=function(){ /* tout est rendu au système : géométries, matières, textures, le contexte WebGL */
    try{ if(P.S)P.S.traverse(function(o){ if(o.geometry)o.geometry.dispose(); const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[]; for(const m of ms){ if(m.map)m.map.dispose(); m.dispose(); } }); }catch(e){}
    try{ if(P.R){ P.R.dispose(); if(P.R.forceContextLoss)P.R.forceContextLoss(); } }catch(e){}
    P.R=null; P.S=null; P.C=null; P.blocs=null; P.conf=[]; P.autos=[]; P.toile=null;
  };
  const confettis=function(){ for(const f of P.conf){ f.m.visible=true; f.m.position.set((Math.random()-.5)*10,7+Math.random()*7,(Math.random()-.5)*6); f.v.set((Math.random()-.5)*1.2,-1.6-Math.random()*1.4,(Math.random()-.5)*1.2); f.w.set(Math.random()*6,Math.random()*6,Math.random()*6); } };

  /* ----- la mise en scène (celle de la maquette) ----- */
  const plans=function(n){
    const Pl=[],So=[]; let t=.15;
    const b3=P.blocs[0],b2=P.blocs[1],b1=P.blocs[2],avec3=n>=3;
    if(avec3){ Pl.push({t0:t,d:1.6,de:[b3.x+5.6,.9,8.6],a:[b3.x+3.2,2.5,7.4],vDe:[b3.x,.5,0],vA:[b3.x,1.3,0],f0:62,f1:52,r0:.10,r1:.05}); So.push({b:b3,t:t+.35,d:.55}); t+=1.6; }
    Pl.push({t0:t,d:1.6,de:[b2.x-5.9,.8,8.4],a:[b2.x-3.4,3.1,7.5],vDe:[b2.x,.8,0],vA:[b2.x,1.7,0],f0:64,f1:52,r0:-.12,r1:-.05}); So.push({b:b2,t:t+.3,d:.6}); t+=1.6;
    Pl.push({t0:t,d:2.3,de:[0,.5,8.2],a:[1.3,4.8,9.6],vDe:[0,1.1,0],vA:[0,2.9,0],f0:74,f1:50,r0:0,r1:.04}); So.push({b:b1,t:t+.35,d:.85,roi:true}); t+=2.3;
    Pl.push({t0:t,d:1.3,de:null,a:'large',f0:46,f1:55,r0:.04,r1:0}); P.finPlans=t+1.3;
    P.plans=Pl; P.sorties=So;
  };
  /* le plan large : debout (la maquette), de loin et de haut, le podium en haut de l'écran et le reste du classement dessous ; couché (VU le 12/12 : le podium
     tout petit, en haut, ses pseudos sous le titre), plus près et plus bas, le podium au milieu */
  const vueLarge=function(t){ const ang=Math.sin(t*.25)*.3,couche=P.C&&P.C.aspect>1.2,d=couche?11.5:19; return {p:[Math.sin(ang)*d,couche?3.6:5.5,Math.cos(ang)*d],v:[0,couche?1.6:-2.5,0]}; };
  const poseCamera=function(t){
    const C=P.C; let Q=null; for(const x of P.plans)if(t>=x.t0)Q=x;
    /* l'écran couché voit plus large que le téléphone debout de la maquette : la caméra recule d'autant */
    const rec=C.aspect>1?1+Math.min(.35,(C.aspect-1)*.25):1;
    if(!Q||t>=P.finPlans){ const L=vueLarge(t); C.position.set(L.p[0],L.p[1],L.p[2]); C.up.set(0,1,0); C.lookAt(L.v[0],L.v[1],L.v[2]); if(C.fov!==55){ C.fov=55; C.updateProjectionMatrix(); } return; }
    const u=lisse((t-Q.t0)/Q.d),mix=function(a,b){ return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]; };
    let p,v;
    if(Q.a==='large'){ const L=vueLarge(t),Q2=P.plans[P.plans.length-2]; p=mix(Q2.a,L.p); v=mix(Q2.vA,L.v); }
    else{ p=mix(Q.de,Q.a); v=mix(Q.vDe,Q.vA); p=[v[0]+(p[0]-v[0])/rec,p[1],v[2]+(p[2]-v[2])/rec]; }
    const k=P.secousse*P.secousse; p[0]+=(Math.random()-.5)*k*.5; p[1]+=(Math.random()-.5)*k*.5;
    const r=Q.r0+(Q.r1-Q.r0)*u; C.position.set(p[0],p[1],p[2]); C.up.set(Math.sin(r),Math.cos(r),0); C.lookAt(v[0],v[1],v[2]);
    C.fov=Q.f0+(Q.f1-Q.f0)*u; C.updateProjectionMatrix();
  };
  const sortie=function(So,t){ /* le bloc So.b à l'instant t */
    const b=So.b,u=(t-So.t)/So.d;
    b.pied.position.y=-b.h-.4+(b.h+.4)*rebond(u);
    if(u>=.55&&!So.boum){ So.boum=true; P.secousse=So.roi?1:.7; b.eclat.intensity=So.roi?9:5;
      for(const d of b.debris){ d.m.visible=true; d.m.position.set(b.x+(Math.random()-.5)*2.6,.1,(Math.random()-.5)*2.6); d.v.set((Math.random()-.5)*5,3+Math.random()*4,(Math.random()-.5)*5); }
      const e=P.div&&P.div.querySelector('.mpEtiq div[data-rang="'+b.rang+'"]'); if(e)e.classList.add('on');
      dire('bloc',b.rang); try{ hap(So.roi?[30,40,60]:25); }catch(e){}
      if(So.roi){ confettis(); flash(); dire('confettis',1); } }
    if(So.boum){ const w=Math.min(1,(t-So.t-So.d*.55)/.7); b.onde.scale.setScalar(1+w*2.2); b.onde.material.opacity=.8*(1-w); }
  };
  const flash=function(){ const f=P.div&&P.div.querySelector('.mpFlash'); if(!f)return; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); };
  const taille=function(){ if(!P.R||!P.div)return; const w=P.div.clientWidth||innerWidth,h=P.div.clientHeight||innerHeight; P.R.setSize(w,h,false); P.C.aspect=w/h; P.C.updateProjectionMatrix(); };
  const image=function(now){
    if(!P.on)return;
    P.raf=requestAnimationFrame(image);
    try{
      const t=(now-P.t0)/1000,dt=Math.min(.05,(now-(P.avant||now))/1000); P.avant=now;
      for(const So of P.sorties)sortie(So,t);
      P.secousse=Math.max(0,P.secousse-dt*2.6);
      if(!P.large&&t>=P.finPlans-1.3){ P.large=true; dire('large',0); }
      poseCamera(t);
      for(const b of P.blocs){ b.eclat.intensity=Math.max(0,b.eclat.intensity-dt*9);
        for(const d of b.debris){ if(!d.m.visible)continue; d.v.y-=14*dt; d.m.position.addScaledVector(d.v,dt); d.m.rotation.x+=dt*7; d.m.rotation.z+=dt*5; if(d.m.position.y<-.3)d.m.visible=false; } }
      /* la voiture du 1er fait un tour sur elle-même une fois posée */
      for(const a of P.autos)if(a.userData.rang===1){ const So=P.sorties.find(function(x){ return x.roi; }); const w=So?t-So.t-So.d:-1; a.rotation.y=w>0?(w<1.1?lisse(w/1.1)*Math.PI*2:Math.sin((w-1.1)*.9)*.25):0; }
      for(const f of P.conf){ if(!f.m.visible)continue; f.m.position.addScaledVector(f.v,dt); f.m.rotation.x+=f.w.x*dt; f.m.rotation.y+=f.w.y*dt; if(f.m.position.y<-.5)f.m.visible=false; }
      P.spot.intensity=1.2+Math.sin(t*3)*.3;
      P.R.render(P.S,P.C);
      /* les pseudos suivent les voitures */
      const W=P.div.clientWidth,H=P.div.clientHeight,V=new THREE.Vector3();
      for(const d of P.div.querySelector('.mpEtiq').children){ const a=P.autos.find(function(x){ return x.userData.rang===+d.dataset.rang; }); if(!a)continue; a.getWorldPosition(V); V.y+=1.8; V.project(P.C); d.style.left=((V.x+1)/2*W)+'px'; d.style.top=((1-V.y)/2*H)+'px'; d.style.visibility=V.z<1?'':'hidden'; }
    }catch(e){ P.derErreur=String(e&&e.message||e); console.warn('MULTI.PODIUM',e); finir(); }
  };
  const apres=function(ms,f){ P.minuteurs.push(setTimeout(f,ms)); };

  /* ----- jouer, finir ----- */
  const nomDe=function(c){ try{ if(c.bot&&MULTI.D&&MULTI.D.nom)return MULTI.D.nom(c.id,c.pseudo); }catch(e){} try{ return c.pseudo||(MULTI.E&&MULTI.E.nom(c.id))||'?'; }catch(e){ return c.pseudo||'?'; } };
  const ficheDe=function(id){ /* la fiche de la voiture du pilote (couleur, cotes) : la mienne, ou celle qu'on a reçue de la salle */
    try{ const moi=MULTI.moi&&MULTI.moi.id; if(id===moi)return CARS[equippedCar()]||null; const A=MULTI.autres&&MULTI.autres[id]; return A?(CARS[A.voiture]||null):null; }catch(e){ return null; }
  };
  const finir=function(){
    if(!P.on)return;
    P.on=false; cancelAnimationFrame(P.raf); for(const m of P.minuteurs)clearTimeout(m); P.minuteurs=[];
    try{ removeEventListener('resize',taille); removeEventListener('keydown',touche,true); }catch(e){}
    const div=P.div; P.div=null;
    if(div){ div.classList.remove('on'); setTimeout(function(){ try{ div.remove(); }catch(e){} },260); }
    rendre(); dire('fin',0);
    const f=P.suite; P.suite=null; if(f)try{ f(); }catch(e){ console.warn('MULTI.PODIUM suite',e); }
  };
  const passer=function(){ if(!P.on)return; if(performance.now()-P.ouvertA<350)return; P.nPasse++; finir(); };
  const touche=function(e){ if(!P.on)return; if(e.key==='Enter'||e.key===' '||e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); passer(); } };

  /* cl : le classement du serveur [{id,pseudo,bot,rang,…}] ; moi : mon id ; suite : ce qui vient après (l'écran de fin) */
  P.jouer=function(cl,moi,suite){
    if(P.on){ const f0=P.suite; P.suite=null; finir(); if(f0)try{ f0(); }catch(e){} }
    const L=(cl||[]).slice().sort(function(a,b){ return (a.rang|0)-(b.rang|0); });
    if(L.length<2||typeof THREE==='undefined'){ if(suite)suite(); return false; }
    try{
      habit(); batir(); P.suite=suite||null; P.autos=[]; P.large=false; P.secousse=0; P.nVu++;
      const n=L.length,mien=L.find(function(c){ return c.id===moi; }),place=mien?mien.rang|0:0;
      const div=P.div=document.createElement('div'); div.id='muPodium';
      div.innerHTML='<div class="mpHud"><div class="mpTitre"><b></b><span></span></div><div class="mpFlash"></div><div class="mpEtiq"></div><div class="mpReste"></div><div class="mpPasser">TOUCHE POUR PASSER</div></div>';
      div.insertBefore(P.toile,div.firstChild);
      const etiq=div.querySelector('.mpEtiq');
      for(const b of P.blocs){
        const c=L.find(function(x){ return (x.rang|0)===b.rang; });
        if(!c||(b.rang===3&&n<3)){ b.pied.visible=false; continue; }
        const f=ficheDe(c.id),moiCi=c.id===moi;
        const cs=MULTI.E&&MULTI.E.couleur?MULTI.E.couleur(c.id):'#ffffff';
        const col=f&&f.color!=null?enHex(f.color):(/^#?f{6}$/i.test(cs)?TEINTES[(b.rang+2)%TEINTES.length]:enHex(cs)); /* sans fiche ni couleur de salle : une teinte de la course */
        const a=voiture(col,f); a.position.y=b.h; a.rotation.y=b.rang===1?0:(b.x<0?.35:-.35); a.userData={rang:b.rang}; b.pied.add(a); P.autos.push(a);
        const d=document.createElement('div'); d.textContent=moiCi?'TOI':nomDe(c);
        d.style.borderColor=(MULTI.E&&MULTI.E.couleur)?MULTI.E.couleur(c.id):'#fff'; if(moiCi)d.className='moi'; d.dataset.rang=b.rang; etiq.appendChild(d);
      }
      const reste=div.querySelector('.mpReste');
      reste.innerHTML=L.filter(function(c){ return (c.rang|0)>3; }).map(function(c){ return '<span'+(c.id===moi?' class="moi"':'')+'>'+(c.rang|0)+'E '+esc(c.id===moi?'TOI':nomDe(c))+'</span>'; }).join('');
      const T=div.querySelector('.mpTitre');
      T.style.setProperty('--tc',place===1?'#ffd75e':place>0&&place<=3?'#cfd8ee':'#ffffff');
      T.querySelector('b').textContent=place===1?'VICTOIRE !':(place>0&&place<=3&&place<n)?'PODIUM !':'COURSE TERMINEE';
      T.querySelector('span').textContent=place>0?((place===1?'1ER':place+'E')+' SUR '+n):(n+' PILOTES');
      div.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); passer(); });
      addEventListener('keydown',touche,true); addEventListener('resize',taille);
      document.body.appendChild(div);
      plans(n); taille();
      P.on=true; P.ouvertA=performance.now(); P.t0=P.ouvertA; P.avant=0;
      requestAnimationFrame(function(){ if(P.div)P.div.classList.add('on'); });
      P.raf=requestAnimationFrame(image);
      const ms=Math.round(P.finPlans*1000);
      apres(ms-300,function(){ T.classList.add('on'); reste.classList.add('on'); });
      apres(ms+2600,finir); /* le plan large tient ~2,6 s, puis le classement */
      dire('debut',place);
      return true;
    }catch(e){ P.derErreur=String(e&&e.message||e); console.warn('MULTI.PODIUM',e); P.on=true; finir(); return false; }
  };
  /* appelée par MULTI.sur.fin (multi-ecrans.js) */
  MULTI.podiumPuis=function(m,suite){
    const moi=MULTI.moi&&MULTI.moi.id;
    if(!m||!m.classement||m.classement.length<2||!P.jouer(m.classement,moi,suite)){ if(!P.on&&suite)suite(); }
  };

  window.dbgPodium=function(o){
    if(o==='passer'){ P.ouvertA=0; passer(); return 'passé'; }
    if(o&&typeof o==='object'){
      const n=Math.max(2,Math.min(8,o.joueurs|0||8)),place=Math.max(1,Math.min(n,o.place|0||1)),noms=['NOVA','KEVINDU93','LILOU_77','MAXRACER','ZORGLUB','PIXELLE','TURBOJO'];
      const cl=[]; let k=0; for(let r=1;r<=n;r++)cl.push(r===place?{id:'moi-essai',pseudo:'TOI',rang:r}:{id:'essai'+r,pseudo:noms[k++%noms.length],rang:r});
      P.jouer(cl,'moi-essai',function(){ P.essaiFini=performance.now(); });
    }
    return {on:P.on,vus:P.nVu,passes:P.nPasse,finPlans:+P.finPlans.toFixed(2),blocs:P.blocs?P.blocs.map(function(b){ return {rang:b.rang,y:+b.pied.position.y.toFixed(2),visible:b.pied.visible}; }):null,
      autos:P.autos.length,etiquettes:P.div?P.div.querySelectorAll('.mpEtiq div').length:0,titre:P.div?P.div.querySelector('.mpTitre b').textContent:'',erreur:P.derErreur,
      contexte:!!P.R,essaiFini:P.essaiFini||0};
  };
})();
