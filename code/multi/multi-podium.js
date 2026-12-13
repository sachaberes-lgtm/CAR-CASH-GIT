/* ===== LE MULTIJOUEUR, LE PODIUM DE LA VICTOIRE (2026-12-12 nuit, Sacha : « on avait fait une animation de podium quand on gagne normalement, tu t'en souviens » ;
   refait le 2026-12-13, Sacha : « l'animation du podium est nulle et il n'y a pas les vraies voitures ; il faut qu'elle se déclenche que quand on gagne une course ») =====
   SEULEMENT QUAND JE GAGNE (1er d'une course à 2 voitures ou plus) : avant le classement, une cérémonie d'environ 10 s, puis l'écran de fin habituel.
   Perdu, ou course à une voiture : rien, on va droit au classement.
   LES VRAIES VOITURES : ma caisse telle qu'elle roule (carGroup, peinture et ailes comprises), recopiée pièce par pièce ; celles du 2e et du 3e bâties par le
   vrai atelier (buildCar(CARS[i]) : leur modèle, leurs couleurs), recopiées de même, puis ma caisse est rebâtie comme avant. Les copies ont LEURS géométries et
   LEURS matières (clones) : l'atelier peut tout libérer derrière, le podium garde les siennes, et les rend au système à la fin.
   LA MISE EN SCÈNE : arène sombre, étoiles, quatre faisceaux de projecteurs qui balaient ; le bloc du 3e jaillit à droite, celui du 2e à gauche ; les faisceaux
   se rejoignent au centre, la caméra glisse au ras du sol, et MON bloc sort avec ma voiture : flash, onde de choc, rayons dorés qui tournent derrière, feux
   d'artifice, confettis, « VICTOIRE ! » qui s'écrase à l'écran, bandes de cinéma. Ma voiture saute et fait un tour sur elle-même, la caméra tourne autour d'elle
   au ras du bloc, puis le plan large des trois marches, avec les pseudos et le reste du classement.
   · Un toucher (ou un clic, Entrée / Espace / Échap) passe : on va droit au classement.
   · Sa propre toile WebGL, par-dessus tout, rendue seulement pendant la cérémonie puis rendue au système (dispose + perte du contexte forcée).
     Sur `ALLEGE` (vrai téléphone, ?tel=1) : sans anticrénelage, densité ≤ 1,5, moins d'étoiles, de confettis et d'étincelles.
   · Les sons : chaque étape est annoncée par MULTI.appel('podium',{etape,rang}) — 'debut', 'bloc' (rang 3, 2, 1 : le bloc touche son sommet), 'confettis',
     'large', 'fin' — que les sons de la course (multi-sons.js) écoutent ; rien ne sonne ici. Rythme (P.T) : bloc 3 à 0,8 s, bloc 2 à 2,2 s, bloc 1 à 4,2 s,
     plan large à 7,4 s, fin à 10 s.
   (13/12/2026, pistes SURVIVANT 60 : « une mini-cérémonie pour le 2e et le 3e ») 2e OU 3e : la même scène en version courte (P.T_COURT, ≈ 6 s), titre « PODIUM ! »,
   « 2E SUR 8 » dessous ; la voiture qui saute reste celle du vainqueur, la mienne porte l'étiquette rose TOI. dbgPodium({place:2}) la joue.
   Crochets : dbgPodium() l'état ; dbgPodium({joueurs:6,voitures:[i1,i2,i3]}) la joue hors course (pseudos d'essai) ; dbgPodium('passer'). */
MULTI.PODIUM={on:false,toile:null,R:null,S:null,C:null,blocs:null,autos:[],conf:[],faisceaux:[],t0:0,avant:0,raf:0,suite:null,
  minuteurs:[],nVu:0,nPasse:0,derErreur:'',vraies:0,T:{b3:.8,b2:2.2,b1:4.2,large:7.4,fin:10},T_LONG:{b3:.8,b2:2.2,b1:4.2,large:7.4,fin:10},T_COURT:{b3:.5,b2:1.4,b1:2.6,large:3.9,fin:6.2}};
(function(){
  const P=MULTI.PODIUM;
  const lisse=function(u){ return u<0?0:u>1?1:u*u*(3-2*u); };
  const borne=function(u){ return u<0?0:u>1?1:u; };
  const sortieRebond=function(u){ if(u<=0)return 0; if(u>=1)return 1; const c=2.2; return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2); };
  const leger=function(){ try{ return !!ALLEGE; }catch(e){ return false; } };
  const dire=function(etape,rang){ try{ MULTI.appel('podium',{etape:etape,rang:rang||0}); }catch(e){} };
  const TEINTES=[0xff3ec8,0x00eaff,0xffd75e,0x5ee37a,0xff7a2a,0xb58cff,0xff4a64,0xeef2ff];
  const BLOCS=[{rang:3,x:3.3,h:1.1,c:0xc9783e},{rang:2,x:-3.3,h:1.7,c:0xb9c4dc},{rang:1,x:0,h:2.5,c:0xffc93a}];
  const esc=function(s){ return String(s).replace(/[&<>"']/g,function(c){ return '&#'+c.charCodeAt(0)+';'; }); };
  const enHex=function(c){ if(typeof c==='number')return c; const m=/^#?([0-9a-f]{6})$/i.exec(String(c||'')); return m?parseInt(m[1],16):0xffffff; };

  /* ----- l'habit (le CSS ne vit que pendant la cérémonie) ----- */
  const habit=function(){
    if(document.getElementById('muPodiumCss'))return;
    const st=document.createElement('style'); st.id='muPodiumCss';
    st.textContent=
      '#muPodium{position:fixed;inset:0;z-index:2147483100;background:#000;pointer-events:auto;overflow:hidden;font-family:var(--pix,ui-monospace,monospace);color:#fff;-webkit-user-select:none;user-select:none;touch-action:none;opacity:0;transition:opacity .35s}'+
      '#muPodium.on{opacity:1}'+
      '#muPodium canvas{position:absolute;inset:0;width:100%;height:100%;display:block}'+
      '#muPodium .mpHud{position:absolute;inset:0;pointer-events:none;text-shadow:0 2px 0 #141d3a}'+
      '#muPodium .mpTitre{position:absolute;left:0;right:0;top:calc(9% + env(safe-area-inset-top,0px));text-align:center;opacity:0;transform:scale(3.2) rotate(-6deg)}'+
      '#muPodium .mpTitre.on{opacity:1;transform:none;transition:opacity .12s,transform .38s cubic-bezier(.15,1.7,.4,1)}'+
      '#muPodium .mpTitre b{display:block;font-weight:400;font-size:clamp(28px,8.5vmin,62px);color:#ffd75e;letter-spacing:.04em;text-shadow:0 4px 0 #8a4a00,0 8px 0 #3a1c00,0 0 30px #ffb020,0 0 60px #ff8a00}'+
      '#muPodium .mpTitre.on b{animation:mpBat 1.6s ease-in-out .5s infinite}'+
      '@keyframes mpBat{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}'+
      '#muPodium .mpTitre span{display:block;margin-top:12px;font-size:clamp(9px,2.6vmin,15px);color:#fff;opacity:0;transition:opacity .4s .25s}'+
      '#muPodium .mpTitre.on span{opacity:1}'+
      '#muPodium .mpEtiq div{position:absolute;transform:translate(-50%,-100%);white-space:nowrap;font-size:clamp(8px,2vmin,12px);padding:5px 7px;border-radius:7px;background:#141d3add;border:2px solid;opacity:0;transition:opacity .4s}'+
      '#muPodium .mpEtiq div.on{opacity:1}'+
      '#muPodium .mpEtiq div.moi{background:#ff3ec8;border-color:#fff!important;color:#fff}'+
      '#muPodium .mpReste{position:absolute;left:18px;right:18px;bottom:calc(10% + env(safe-area-inset-bottom,0px));display:flex;flex-wrap:wrap;gap:6px;justify-content:center;opacity:0;transition:opacity .5s}'+
      '#muPodium .mpReste.on{opacity:1}'+
      '#muPodium .mpReste span{font-size:clamp(7px,1.8vmin,11px);padding:5px 7px;border-radius:6px;background:#141d3acc;border:1px solid #3b347a;color:#aab4d8}'+
      '#muPodium .mpFlash{position:absolute;inset:0;background:radial-gradient(circle at 50% 55%,#fff 0,#fff6c8 35%,#ffd75e00 75%);opacity:0}'+
      '#muPodium .mpFlash.on{animation:mpFlash .7s ease-out}'+
      '@keyframes mpFlash{0%{opacity:1}100%{opacity:0}}'+
      '#muPodium .mpBandes:before,#muPodium .mpBandes:after{content:"";position:absolute;left:0;right:0;height:0;background:#000;transition:height .5s ease}'+
      '#muPodium .mpBandes:before{top:0}#muPodium .mpBandes:after{bottom:0}'+
      '#muPodium .mpBandes.on:before,#muPodium .mpBandes.on:after{height:6%}'+
      '#muPodium .mpPasser{position:absolute;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px));font-size:clamp(7px,1.8vmin,10px);color:#aab4d8;opacity:.75}'+
      '@media (orientation:portrait){#muPodium .mpReste{bottom:auto;top:61%}}';
    document.head.appendChild(st);
  };

  /* ----- les vraies voitures ----- */
  const visibleJusqua=function(o,haut){ for(let q=o;q&&q!==haut;q=q.parent)if(!q.visible)return false; return true; };
  /* recopie la caisse que porte carGroup (pièces visibles, à leur place) dans un groupe à part, avec ses propres géométries et matières */
  const recopie=function(){
    carGroup.updateMatrixWorld(true);
    const inv=new THREE.Matrix4().copy(carGroup.matrixWorld).invert(),g=new THREE.Group(); let n=0;
    carGroup.traverse(function(o){
      if(!o.isMesh||o.isInstancedMesh||!o.geometry||!visibleJusqua(o,carGroup))return;
      const ms=Array.isArray(o.material)?o.material:[o.material];
      if(ms.some(function(m){ return !m||m.colorWrite===false||m.visible===false; }))return; /* les mandataires d'ombre, les pièces éteintes */
      /* (13/12, session DEBUG MULTI) three r128 : Material.copy ne recopie PAS onBeforeCompile ; or le motif, la livrée (motGreffe), le vernis et le liseré
         (rimify, lpMat) passent par là : une peinture à motif montait BLANCHE sur le podium. On les recopie avec la clé de cache des programmes. */
      const cl9=function(m){ const c=m.clone(); if(m.onBeforeCompile){ c.onBeforeCompile=m.onBeforeCompile; if(m.customProgramCacheKey)c.customProgramCacheKey=m.customProgramCacheKey; } return c; };
      const mat=Array.isArray(o.material)?o.material.map(cl9):cl9(o.material);
      const p=new THREE.Mesh(o.geometry.clone(),mat);
      p.matrixAutoUpdate=false; p.matrix.multiplyMatrices(inv,o.matrixWorld); p.renderOrder=o.renderOrder; g.add(p); n++;
    });
    return n>0?g:null;
  };
  /* la caisse posée : centrée, roues au sol, à la longueur L, dans un pivot (le saut, le tour sur elle-même) */
  const poser=function(g,L){
    const piv=new THREE.Group(),dedans=new THREE.Group(); dedans.add(g); piv.add(dedans);
    g.updateMatrixWorld(true);
    /* (VU le 13/12 : ma caisse minuscule) la boîte de la caisse ne compte que ses pièces PLEINES : les halos, lueurs et cônes de phares (transparents, additifs)
       débordent de loin et la rapetissaient */
    const bx=new THREE.Box3(),tl=new THREE.Vector3(),ct=new THREE.Vector3();
    g.traverse(function(o){ if(!o.isMesh)return; const ms=Array.isArray(o.material)?o.material:[o.material]; if(ms.some(function(m){ return m.transparent||m.blending===THREE.AdditiveBlending||m.depthWrite===false; }))return; bx.expandByObject(o); });
    if(bx.isEmpty())bx.setFromObject(g);
    bx.getSize(tl); bx.getCenter(ct);
    const lg=Math.max(tl.x,tl.z)||1,k=L/lg;
    dedans.scale.setScalar(k); dedans.position.set(-ct.x*k,-bx.min.y*k,-ct.z*k);
    return piv;
  };
  const caisseSimple=function(col){ /* le secours : la forme simple des adversaires en course */
    const g=new THREE.Group(),mat=new THREE.MeshLambertMaterial({color:col}),noir=new THREE.MeshLambertMaterial({color:0x111111}),vitre=new THREE.MeshLambertMaterial({color:0x26305a});
    const c=new THREE.Mesh(new THREE.BoxGeometry(1.7,.55,2.7),mat); c.position.y=.55; g.add(c);
    const h=new THREE.Mesh(new THREE.BoxGeometry(1.4,.45,1.3),vitre); h.position.set(0,1.02,-.15); g.add(h);
    for(const sx of [-1,1])for(const sz of [-1,1]){ const r=new THREE.Mesh(new THREE.CylinderGeometry(.33,.33,.3,14),noir); r.rotation.z=Math.PI/2; r.position.set(sx*.86,.33,sz*.88); g.add(r); }
    return g;
  };
  /* les caisses du podium : [{rang, moi, voiture (index CARS)}] → {rang: groupe} */
  const batirCaisses=function(liste){
    const out={}; let rebatir=false; const aShop=typeof SHOP!=='undefined';
    try{ const mien=liste.find(function(x){ return x.moi; }); if(mien){ const g=recopie(); if(g){ out[mien.rang]=g; P.vraies++; } } }catch(e){ P.derErreur='recopie : '+(e&&e.message); }
    for(const x of liste){
      if(x.moi||out[x.rang])continue;
      if(x.voiture>=0&&typeof CARS!=='undefined'&&CARS[x.voiture]&&!CARS[x.voiture].retire){
        /* (VU le 13/12 : la caisse du 2e portait MES ailes) la caisse d'un autre : jamais mon habit. (13/12 soir) un bot monte sur le podium dans SON habit
           (sa peinture, ses ailes : MULTI.habitBot, le même qu'en course) ; un humain en teinte d'origine et ailes de série */
        try{ MULTI.avecHabit(x.habit||null,function(){ buildCar(CARS[x.voiture]); }); rebatir=true; const g=recopie(); if(g){ out[x.rang]=g; P.vraies++; } }
        catch(e){ P.derErreur='atelier : '+(e&&e.message); }
      }
    }
    /* (2026-12-13, optimisation multi mobile) ma caisse n'est plus rebâtie ICI, dans le gel du début de la cérémonie, mais à la fermeture du podium (finir) :
       pendant le podium la scène du jeu n'est pas dessinée (boucle-6-hud : ni course ni spectateur) — un buildCar entier de moins au moment où tout démarre */
    if(rebatir)P.rebatir=true;
    return out;
  };

  /* ----- la scène ----- */
  /* (2026-12-13, optimisation multi mobile) les toiles du PODIUM, gardées dans une liste : rendre() ne libère qu'elles. Avant, il libérait toute CanvasTexture de la scène,
     y compris celles que les caisses recopiées partagent avec le jeu (flou des roues, cartes de ma caisse) : le renderer du jeu devait les renvoyer au GPU */
  P.texs=[]; const texP=function(c){ const t=new THREE.CanvasTexture(c); P.texs.push(t); return t; };
  const faceBloc=function(n,col){ /* le numéro peint sur la face du bloc */
    const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d');
    g.fillStyle='#'+col.toString(16).padStart(6,'0'); g.fillRect(0,0,128,128);
    g.fillStyle='rgba(0,0,0,.25)'; g.fillRect(0,0,128,10); g.fillRect(0,118,128,10);
    g.fillStyle='rgba(0,0,0,.32)'; g.font='bold 96px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(String(n),64,70);
    return new THREE.MeshPhongMaterial({map:texP(c),shininess:40});
  };
  const rayons=function(){ /* le soleil doré derrière le vainqueur */
    const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d');
    g.translate(128,128);
    for(let i=0;i<18;i++){ g.rotate(Math.PI*2/18); const gr=g.createLinearGradient(0,0,128,0); gr.addColorStop(0,'rgba(255,220,120,.9)'); gr.addColorStop(1,'rgba(255,170,40,0)');
      g.fillStyle=gr; g.beginPath(); g.moveTo(0,0); g.lineTo(128,-12); g.lineTo(128,12); g.closePath(); g.fill(); }
    const rg=g.createRadialGradient(0,0,0,0,0,70); rg.addColorStop(0,'rgba(255,240,190,.9)'); rg.addColorStop(1,'rgba(255,200,80,0)'); g.fillStyle=rg; g.fillRect(-128,-128,256,256);
    return texP(c);
  };
  const solTexture=function(){
    const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d');
    const rg=g.createRadialGradient(128,128,0,128,128,128); rg.addColorStop(0,'#5a3fa8'); rg.addColorStop(.45,'#2a1d5c'); rg.addColorStop(1,'#0d0922');
    g.fillStyle=rg; g.fillRect(0,0,256,256);
    g.strokeStyle='rgba(255,62,200,.35)'; g.lineWidth=2; for(let r=30;r<128;r+=24){ g.beginPath(); g.arc(128,128,r,0,Math.PI*2); g.stroke(); }
    return texP(c);
  };
  const batir=function(){
    const L=leger();
    P.toile=document.createElement('canvas');
    P.R=new THREE.WebGLRenderer({canvas:P.toile,antialias:!L,powerPreference:'high-performance'});
    P.R.setPixelRatio(Math.min(L?1.5:2,window.devicePixelRatio||1));
    const S=P.S=new THREE.Scene(); S.background=new THREE.Color(0x07051a); S.fog=new THREE.Fog(0x07051a,26,70);
    P.C=new THREE.PerspectiveCamera(50,1,.1,200);
    S.add(new THREE.HemisphereLight(0x9fb4ff,0x1a0f30,.6));
    const cle=new THREE.DirectionalLight(0xffffff,.95); cle.position.set(5,10,9); S.add(cle);
    P.douche=new THREE.SpotLight(0xfff1c8,0,30,.42,.5,1); P.douche.position.set(0,13,3); S.add(P.douche); S.add(P.douche.target); P.douche.target.position.set(0,2.5,0);
    P.rose=new THREE.PointLight(0xff3ec8,1.2,26); P.rose.position.set(-6,5,5); S.add(P.rose);
    P.cyan=new THREE.PointLight(0x00eaff,1.0,26); P.cyan.position.set(6,5,5); S.add(P.cyan);
    /* le sol, son liseré, les étoiles */
    const sol=new THREE.Mesh(new THREE.CylinderGeometry(16,16,.4,64),new THREE.MeshPhongMaterial({map:solTexture(),shininess:90,specular:0x664488})); sol.position.y=-.2; S.add(sol);
    const lis=new THREE.Mesh(new THREE.TorusGeometry(16,.14,6,96),new THREE.MeshBasicMaterial({color:0xff3ec8})); lis.rotation.x=Math.PI/2; S.add(lis);
    const nE=L?500:1100,pos=new Float32Array(nE*3);
    for(let i=0;i<nE;i++){ const a=Math.random()*Math.PI*2,h=Math.random()*.9+.05,r=55; pos[i*3]=Math.cos(a)*r*Math.cos(h); pos[i*3+1]=Math.sin(h)*r; pos[i*3+2]=Math.sin(a)*r*Math.cos(h); }
    const ge=new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.BufferAttribute(pos,3));
    S.add(new THREE.Points(ge,new THREE.PointsMaterial({color:0xffffff,size:.22,sizeAttenuation:true,transparent:true,opacity:.8,fog:false})));
    /* les faisceaux des projecteurs : des cônes ouverts, additifs, qui balaient puis se rejoignent sur le vainqueur */
    P.faisceaux=[];
    for(let i=0;i<4;i++){
      const geo=new THREE.ConeGeometry(1.5,16,24,1,true); geo.translate(0,-8,0);
      const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:i%2?0x9fe8ff:0xffd7f2,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
      const x=(i<2?-1:1)*(8+(i%2)*3); m.position.set(x,16,-9+(i%2)*1.5); S.add(m); P.faisceaux.push({m:m,x:x,ph:i*1.7}); /* loin derrière : la caméra qui tourne n'y entre pas */
    }
    /* les blocs */
    P.blocs=BLOCS.map(function(b0){
      const b=Object.assign({},b0),m=new THREE.MeshPhongMaterial({color:b.c,shininess:60,specular:0x444444});
      b.pied=new THREE.Group(); b.pied.position.set(b.x,-b.h-.5,0); S.add(b.pied);
      const bloc=new THREE.Mesh(new THREE.BoxGeometry(3,b.h,3),[m,m,m,m,faceBloc(b.rang,b.c),m]); bloc.position.y=b.h/2; b.pied.add(bloc);
      const bord=new THREE.Mesh(new THREE.BoxGeometry(3.08,.08,3.08),new THREE.MeshBasicMaterial({color:b.rang===1?0xfff3b0:0xffffff})); bord.position.y=b.h; b.pied.add(bord);
      b.onde=new THREE.Mesh(new THREE.RingGeometry(1.6,2.1,48),new THREE.MeshBasicMaterial({color:b.c,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
      b.onde.rotation.x=-Math.PI/2; b.onde.position.set(b.x,.03,0); S.add(b.onde);
      b.eclat=new THREE.PointLight(b.c,0,14); b.eclat.position.set(b.x,b.h+2.2,2.6); S.add(b.eclat);
      b.debris=[]; for(let i=0;i<(L?10:18);i++){ const d=new THREE.Mesh(new THREE.BoxGeometry(.18,.18,.18),new THREE.MeshLambertMaterial({color:i%2?0x2a2452:b.c})); d.visible=false; S.add(d); b.debris.push({m:d,v:new THREE.Vector3()}); }
      b.boum=false; return b;
    });
    /* le soleil doré (derrière le vainqueur, face à la caméra) */
    P.soleil=new THREE.Mesh(new THREE.PlaneGeometry(14,14),new THREE.MeshBasicMaterial({map:rayons(),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
    P.soleil.position.set(0,4.6,-2.8); S.add(P.soleil);
    /* confettis et étincelles des feux d'artifice */
    const confGeo=new THREE.PlaneGeometry(.2,.11); P.conf=[];
    for(let i=0;i<(L?110:220);i++){ const m=new THREE.Mesh(confGeo,new THREE.MeshBasicMaterial({color:TEINTES[i%TEINTES.length],side:THREE.DoubleSide})); m.visible=false; S.add(m); P.conf.push({m:m,v:new THREE.Vector3(),w:new THREE.Vector3()}); }
    const nF=L?160:320; P.feu={n:nF,pos:new Float32Array(nF*3),vit:new Float32Array(nF*3),vie:new Float32Array(nF),col:new Float32Array(nF*3),prochain:0};
    for(let i=0;i<nF;i++)P.feu.pos[i*3+1]=-99;
    const gf=new THREE.BufferGeometry(); gf.setAttribute('position',new THREE.BufferAttribute(P.feu.pos,3)); gf.setAttribute('color',new THREE.BufferAttribute(P.feu.col,3));
    P.feu.pts=new THREE.Points(gf,new THREE.PointsMaterial({size:.32,vertexColors:true,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
    P.feu.pts.frustumCulled=false; S.add(P.feu.pts);
  };
  const rendre=function(){
    try{ if(P.S)P.S.traverse(function(o){ if(o.geometry)o.geometry.dispose(); const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[]; for(const m of ms)m.dispose(); }); }catch(e){}
    try{ for(const t of P.texs)t.dispose(); }catch(e){} P.texs=[];
    try{ if(P.R){ P.R.dispose(); if(P.R.forceContextLoss)P.R.forceContextLoss(); } }catch(e){}
    P.R=null; P.S=null; P.C=null; P.blocs=null; P.conf=[]; P.autos=[]; P.toile=null; P.feu=null; P.faisceaux=[]; P.soleil=null;
  };
  const confettis=function(){ for(const f of P.conf){ f.m.visible=true; f.m.position.set((Math.random()-.5)*12,8+Math.random()*8,(Math.random()-.5)*7); f.v.set((Math.random()-.5)*1.4,-1.5-Math.random()*1.5,(Math.random()-.5)*1.4); f.w.set(Math.random()*7,Math.random()*7,Math.random()*7); } };
  const fusee=function(x,y,z,col){ /* une gerbe d'étincelles */
    const F=P.feu; if(!F)return; const c=new THREE.Color(col),nb=Math.floor(F.n/4);
    for(let k=0;k<nb;k++){ const i=(F.prochain++)%F.n; const a=Math.random()*Math.PI*2,b=Math.acos(2*Math.random()-1),v=5+Math.random()*3;
      F.pos[i*3]=x; F.pos[i*3+1]=y; F.pos[i*3+2]=z; F.vit[i*3]=Math.sin(b)*Math.cos(a)*v; F.vit[i*3+1]=Math.cos(b)*v; F.vit[i*3+2]=Math.sin(b)*Math.sin(a)*v; F.vie[i]=1.4+Math.random()*.5;
      F.col[i*3]=c.r; F.col[i*3+1]=c.g; F.col[i*3+2]=c.b; }
  };
  const flash=function(){ const f=P.div&&P.div.querySelector('.mpFlash'); if(!f)return; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); };

  /* ----- la caméra : une suite de plans (t en secondes) ----- */
  const mix=function(a,b,u){ return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]; };
  const TOUR0=-.5,TOUR=2.4;
  const camera=function(t){
    const C=P.C,T=P.T,cou=C.aspect>1.2,deb=cou?1:1.3; let p,v,fov=50,roul=0;
    const b3=P.blocs[0],b2=P.blocs[1];
    if(t<T.b2-.55){ /* 1. le 3e : travelling bas qui remonte, caméra penchée */
      const u=lisse(t/(T.b2-.55)); p=mix([b3.x+6.5*deb,.7,8.5*deb],[b3.x+2.6*deb,2.4,7*deb],u); v=mix([b3.x,.6,0],[b3.x,1.4,0],u); fov=58-6*u; roul=.08-.04*u; }
    else if(t<T.b1-1.6){ /* 2. le 2e : coup de fouet de l'autre côté */
      const u=lisse((t-(T.b2-.55))/(T.b1-1.6-(T.b2-.55))); p=mix([b2.x-6.8*deb,.9,8.2*deb],[b2.x-2.9*deb,2.9,7.2*deb],u); v=mix([b2.x,.9,0],[b2.x,1.9,0],u); fov=60-8*u; roul=-.1+.05*u; }
    else if(t<T.b1+.2){ /* 3. l'attente : la caméra glisse au centre, au ras du sol, les faisceaux se rejoignent */
      const u=lisse((t-(T.b1-1.6))/1.8); p=mix([-3,1.2,10*deb],[0,.6,8.6*deb],u); v=mix([0,1.2,0],[0,2.2,0],u); fov=54+14*u; }
    else if(t<T.b1+1.2){ /* 4. MON bloc sort : grue qui monte avec lui, effet vertigo */
      const u=lisse((t-(T.b1+.2))/1); p=mix([0,.6,8.6*deb],[0,4.4,7.6*deb],u); v=mix([0,2.2,0],[0,3.3,0],u); fov=68-20*u; }
    else if(t<T.large-.6){ /* 5. le tour autour de ma voiture, au ras du bloc */
      const u=(t-(T.b1+1.2))/(T.large-.6-(T.b1+1.2)),a=TOUR0+lisse(u)*TOUR,d=(5.4-.6*Math.sin(u*Math.PI))*deb;
      p=[Math.sin(a)*d,3.9+.6*Math.sin(u*Math.PI),Math.cos(a)*d]; v=[0,3.2,0]; fov=46; }
    else{ /* 6. le plan large, qui respire */
      /* (VU le 13/12 : debout, le podium en haut et la moitié basse vide) debout, la caméra descend et regarde le podium en face : il tient le milieu de l'écran */
      const u=lisse((t-(T.large-.6))/1.4),w=t-T.large,ang=Math.sin(w*.3)*.25,d=cou?12:25;
      const Lp=[Math.sin(ang)*d,cou?4.4:5,Math.cos(ang)*d],Lv=[0,cou?2:1.5,0];
      const a0=TOUR0+TOUR,Q=[Math.sin(a0)*5.4*deb,3.9,Math.cos(a0)*5.4*deb];
      p=mix(Q,Lp,u); v=mix([0,3.2,0],Lv,u); fov=46+6*u; }
    const k=P.secousse*P.secousse; p[0]+=(Math.random()-.5)*k*.6; p[1]+=(Math.random()-.5)*k*.6;
    C.position.set(p[0],p[1],p[2]); C.up.set(Math.sin(roul),Math.cos(roul),0); C.lookAt(v[0],v[1],v[2]);
    if(C.fov!==fov){ C.fov=fov; C.updateProjectionMatrix(); }
  };
  const sortie=function(b,t,tHaut,roi){ /* le bloc b touche son sommet à tHaut */
    const d=roi?.9:.6,t0=tHaut-d*.55,u=(t-t0)/d;
    b.pied.position.y=-b.h-.5+(b.h+.5)*sortieRebond(u);
    if(t>=tHaut&&!b.boum){ b.boum=true; P.secousse=roi?1.1:.65; b.eclat.intensity=roi?10:5;
      for(const d2 of b.debris){ d2.m.visible=true; d2.m.position.set(b.x+(Math.random()-.5)*3,.1,(Math.random()-.5)*3); d2.v.set((Math.random()-.5)*6,3+Math.random()*5,(Math.random()-.5)*6); }
      dire('bloc',b.rang); try{ hap(roi?[40,40,80]:25); }catch(e){}
      if(roi){ flash(); confettis(); dire('confettis',1); fusee(0,9,-3,0xffd75e); P.titre.classList.add('on'); P.bandes.classList.add('on'); } }
    if(b.boum){ const w=borne((t-tHaut)/.8); b.onde.scale.setScalar(1+w*(roi?3.4:2.2)); b.onde.material.opacity=.9*(1-w); }
  };
  const taille=function(){ if(!P.R||!P.div)return; const w=P.div.clientWidth||innerWidth,h=P.div.clientHeight||innerHeight; P.R.setSize(w,h,false); P.C.aspect=w/h; P.C.updateProjectionMatrix(); };
  const image=function(now){
    if(!P.on)return;
    P.raf=requestAnimationFrame(image);
    try{
      if(!P.t0)P.t0=now;
      const t=(now-P.t0)/1000,dt=Math.min(.05,(now-(P.avant||now))/1000),T=P.T; P.avant=now;
      const b3=P.blocs[0],b2=P.blocs[1],b1=P.blocs[2];
      if(b3.pied.visible)sortie(b3,t,T.b3,false); sortie(b2,t,T.b2,false); sortie(b1,t,T.b1,true);
      P.secousse=Math.max(0,P.secousse-dt*2.4);
      /* les faisceaux : ils balaient, puis convergent sur le centre avant MON bloc, et s'allument fort à son arrivée */
      for(const f of P.faisceaux){ const conv=lisse((t-(T.b1-1.6))/1.4),bal=Math.sin(t*1.3+f.ph)*.55*(1-conv);
        f.m.rotation.z=Math.atan2(f.x,14)*conv+bal; f.m.rotation.x=-.5*conv+.18*(1-conv)*Math.cos(t+f.ph); /* convergent vers le bloc du vainqueur, devant eux */
        f.m.material.opacity=(t<.4?t/.4:1)*(t>=T.b1?.13:.08)*(1-borne((t-(T.large-1))/1)); } /* ils s'éteignent pour le plan large (de près, ils barraient les coins) */
      P.douche.intensity=t<T.b1-.3?0:Math.min(3,(t-(T.b1-.3))*8);
      P.rose.intensity=1.2+Math.sin(t*3)*.35; P.cyan.intensity=1+Math.cos(t*2.6)*.35;
      for(const b of P.blocs){ b.eclat.intensity=Math.max(0,b.eclat.intensity-dt*9);
        for(const d of b.debris){ if(!d.m.visible)continue; d.v.y-=15*dt; d.m.position.addScaledVector(d.v,dt); d.m.rotation.x+=dt*7; d.m.rotation.z+=dt*5; if(d.m.position.y<-.3)d.m.visible=false; } }
      /* le soleil doré tourne derrière le vainqueur */
      if(t>=T.b1){ const u=borne((t-T.b1)/.5); P.soleil.material.opacity=.85*u; P.soleil.scale.setScalar(.4+.6*sortieRebond(u)); P.soleil.lookAt(P.C.position); P.soleil.rotateZ(t*.35); }
      /* ma voiture : posée, elle saute et fait un tour, puis se balance doucement */
      for(const a of P.autos){
        if(a.userData.rang!==1)continue;
        const w=t-T.b1-.25;
        if(w<0){ a.position.y=0; a.rotation.set(0,0,0); }
        else if(w<1.1){ const u=w/1.1; a.position.y=Math.sin(u*Math.PI)*1.3; a.rotation.y=lisse(u)*Math.PI*2; a.rotation.z=Math.sin(u*Math.PI*2)*.12; }
        else{ a.position.y=0; a.rotation.z=0; a.rotation.y=Math.sin((w-1.1)*.7)*.45; }
      }
      /* les feux d'artifice : une gerbe toutes les 0,7 s après MON bloc */
      if(t>=T.b1+.5&&t<T.fin-1&&t-P.fuseeA>.7){ P.fuseeA=t; fusee((Math.random()-.5)*16,8+Math.random()*4,-4-Math.random()*4,TEINTES[Math.floor(Math.random()*TEINTES.length)]); }
      const F=P.feu;
      if(F){ for(let i=0;i<F.n;i++){ if(F.vie[i]<=0){ F.pos[i*3+1]=-99; continue; } F.vie[i]-=dt; F.vit[i*3+1]-=6*dt; F.vit[i*3]*=.985; F.vit[i*3+2]*=.985;
          F.pos[i*3]+=F.vit[i*3]*dt; F.pos[i*3+1]+=F.vit[i*3+1]*dt; F.pos[i*3+2]+=F.vit[i*3+2]*dt; }
        F.pts.geometry.attributes.position.needsUpdate=true; F.pts.geometry.attributes.color.needsUpdate=true; }
      for(const f of P.conf){ if(!f.m.visible)continue; f.m.position.addScaledVector(f.v,dt); f.m.rotation.x+=f.w.x*dt; f.m.rotation.y+=f.w.y*dt; if(f.m.position.y<-.5)f.m.visible=false; }
      if(!P.large&&t>=T.large){ P.large=true; dire('large',0); P.reste.classList.add('on'); for(const e of P.div.querySelectorAll('.mpEtiq div'))e.classList.add('on'); }
      camera(t);
      P.R.render(P.S,P.C);
      /* les pseudos suivent les voitures */
      const W=P.div.clientWidth,H=P.div.clientHeight,V=new THREE.Vector3();
      for(const d of P.div.querySelector('.mpEtiq').children){ const a=P.autos.find(function(x){ return x.userData.rang===+d.dataset.rang; }); if(!a)continue; a.getWorldPosition(V); V.y+=+d.dataset.rang===1?1.5:2; V.project(P.C); d.style.left=((V.x+1)/2*W)+'px'; d.style.top=((1-V.y)/2*H)+'px'; d.style.visibility=V.z<1?'':'hidden'; }
      if(t>=T.fin)finir();
    }catch(e){ P.derErreur=String(e&&e.message||e); console.warn('MULTI.PODIUM',e); finir(); }
  };

  /* ----- jouer, finir ----- */
  const nomDe=function(c){ try{ if(c.bot&&MULTI.D&&MULTI.D.nom)return MULTI.D.nom(c.id,c.pseudo); }catch(e){} try{ return c.pseudo||(MULTI.E&&MULTI.E.nom(c.id))||'?'; }catch(e){ return c.pseudo||'?'; } };
  /* (13/12, session DEBUG MULTI) À la réception de « fin », MULTI.arreter() a déjà vidé MULTI.autres : en vraie course, le 2e et le 3e montaient sur le podium
     en caisse de secours. La salle (MULTI.salle.joueurs, gardée jusqu'au départ suivant) dit encore la voiture de chacun, comme en course. */
  const voitureDe=function(id){
    try{ const A=MULTI.autres&&MULTI.autres[id]; if(A&&A.voiture>=0)return A.voiture|0; }catch(e){}
    try{ const J=MULTI.salle&&MULTI.salle.joueurs, j=J&&J.find(function(x){ return x.id===id; }); if(!j)return -1;
      const v=(j.bot&&j.classe&&MULTI.voitureDeClasse)?MULTI.voitureDeClasse(j.classe,j.alea>>>0):j.voiture; return v>=0?v|0:-1; }catch(e){ return -1; }
  };
  const finir=function(){
    if(!P.on)return;
    P.on=false; cancelAnimationFrame(P.raf); for(const m of P.minuteurs)clearTimeout(m); P.minuteurs=[];
    try{ removeEventListener('resize',taille); removeEventListener('keydown',touche,true); }catch(e){}
    const div=P.div; P.div=null;
    if(div){ div.classList.remove('on'); setTimeout(function(){ try{ div.remove(); }catch(e){} },380); }
    rendre(); dire('fin',0);
    if(P.rebatir){ P.rebatir=false; try{ if(typeof SHOP!=='undefined')SHOP.prev=null; buildCar(CARS[equippedCar()]); }catch(e){ P.derErreur='ma caisse : '+(e&&e.message); } } /* voir batirCaisses */
    const f=P.suite; P.suite=null; if(f)try{ f(); }catch(e){ console.warn('MULTI.PODIUM suite',e); }
  };
  const passer=function(){ if(!P.on)return; if(performance.now()-P.ouvertA<350)return; P.nPasse++; finir(); };
  const touche=function(e){ if(!P.on)return; if(e.key==='Enter'||e.key===' '||e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); passer(); } };

  /* cl : le classement [{id,pseudo,bot,rang}] ; moi : mon id ; suite : l'écran de fin ; voitures : {rang: index CARS} (les essais) */
  P.jouer=function(cl,moi,suite,voitures){
    if(P.on){ const f0=P.suite; P.suite=null; finir(); if(f0)try{ f0(); }catch(e){} }
    const L=(cl||[]).slice().sort(function(a,b){ return (a.rang|0)-(b.rang|0); });
    const mien=L.find(function(c){ return c.id===moi; });
    const rg=mien?(mien.rang|0):0,court=(rg===2&&L.length>=3)||(rg===3&&L.length>=4); /* (13/12, DEBUG MULTI 3) jamais pour le dernier (2e sur 2) */ /* (13/12/2026, 60) 2e, ou 3e d'une course à 4 au moins : la version courte */
    if(L.length<2||!mien||!(rg===1||court)||typeof THREE==='undefined'){ if(suite)suite(); return false; } /* LE PODIUM : 1er (la cérémonie), 2e ou 3e (la courte) */
    P.T=court?P.T_COURT:P.T_LONG; P.court=court;
    try{
      habit(); P.suite=suite||null; P.autos=[]; P.large=false; P.secousse=0; P.fuseeA=0; P.nVu++; P.vraies=0; P.derErreur='';
      const n=L.length,podium=L.filter(function(c){ return (c.rang|0)<=3&&((c.rang|0)<3||n>=3); });
      /* les vraies caisses, AVANT de bâtir la scène du podium (l'atelier se sert de celle du jeu) */
      const caisses=batirCaisses(podium.map(function(c){ const r=c.rang|0; return {rang:r,moi:c.id===moi,voiture:c.id===moi?-1:(voitures&&voitures[r]!=null?voitures[r]:voitureDe(c.id)),habit:c.id===moi||(voitures&&voitures[r]!=null)?null:MULTI.habitDe(c.id)}; }));
      batir();
      const div=P.div=document.createElement('div'); div.id='muPodium';
      div.innerHTML='<div class="mpHud"><div class="mpBandes"></div><div class="mpTitre"><b>VICTOIRE !</b><span></span></div><div class="mpFlash"></div><div class="mpEtiq"></div><div class="mpReste"></div><div class="mpPasser">TOUCHE POUR PASSER</div></div>';
      div.insertBefore(P.toile,div.firstChild);
      P.titre=div.querySelector('.mpTitre'); P.reste=div.querySelector('.mpReste'); P.bandes=div.querySelector('.mpBandes');
      P.titre.querySelector('span').textContent=(rg===1?'1ER':rg+'E')+' SUR '+n;
      if(court)P.titre.querySelector('b').textContent='PODIUM !';
      const etiq=div.querySelector('.mpEtiq');
      for(const b of P.blocs){
        const c=L.find(function(x){ return (x.rang|0)===b.rang; });
        if(!c||(b.rang===3&&n<3)){ b.pied.visible=false; continue; }
        const moiCi=c.id===moi; let g=caisses[b.rang];
        if(!g){ let col=0xff3ec8; try{ const cs=MULTI.E&&MULTI.E.couleur?MULTI.E.couleur(c.id):'#ffffff'; col=/^#?f{6}$/i.test(cs)?TEINTES[(b.rang+2)%TEINTES.length]:enHex(cs); }catch(e){} g=caisseSimple(col); }
        const a=poser(g,b.rang===1?2.8:2.5);
        const pose=new THREE.Group(); pose.position.y=b.h+.04; pose.rotation.y=b.rang===1?0:(b.x<0?.5:-.5); pose.add(a); b.pied.add(pose);
        a.userData={rang:b.rang}; P.autos.push(a);
        const d=document.createElement('div'); d.textContent=moiCi?'TOI':nomDe(c);
        try{ d.style.borderColor=(MULTI.E&&MULTI.E.couleur)?MULTI.E.couleur(c.id):'#fff'; }catch(e){ d.style.borderColor='#fff'; }
        if(moiCi)d.className='moi'; d.dataset.rang=b.rang; etiq.appendChild(d);
      }
      P.reste.innerHTML=L.filter(function(c){ return (c.rang|0)>3; }).map(function(c){ return '<span>'+(c.rang|0)+'E '+esc(nomDe(c))+'</span>'; }).join('');
      div.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); passer(); });
      addEventListener('keydown',touche,true); addEventListener('resize',taille);
      document.body.appendChild(div);
      taille();
      /* (2026-12-13, optimisation multi mobile) les programmes du podium (caisses en Phong à reflets, 8 lumières, sprites, points) compilés ICI, encore sous l'écran d'avant,
         et l'horloge de la cérémonie partie à la 1re image vraiment dessinée : avant, la compilation tombait dans la 1re image et la cérémonie sautait son début (le plan du 3e) */
      try{ P.R.compile(P.S,P.C); }catch(e){}
      P.on=true; P.ouvertA=performance.now(); P.t0=0; P.avant=0;
      requestAnimationFrame(function(){ if(P.div)P.div.classList.add('on'); });
      P.raf=requestAnimationFrame(image);
      dire('debut',rg); /* (13/12, DEBUG MULTI 3) MA place : avec 1 en dur, un 2e entendait la fanfare de VICTOIRE sur le bloc du vainqueur, en plus de la sienne */
      return true;
    }catch(e){ P.derErreur=String(e&&e.message||e); console.warn('MULTI.PODIUM',e); P.on=true; finir(); return false; }
  };
  /* (13/12, session DEBUG MULTI) appelée par MULTI.sur.chargement : une nouvelle course part, le podium se referme sans appeler sa suite */
  MULTI.podiumFermer=function(){ if(P.on){ P.suite=null; finir(); } };
  /* appelée par MULTI.sur.fin (multi-ecrans.js) */
  MULTI.podiumPuis=function(m,suite){
    const moi=MULTI.moi&&MULTI.moi.id;
    /* (13/12, session DEBUG MULTI) la suite (l'écran de fin) une seule fois : P.jouer l'appelait déjà quand je ne gagne pas, puis on la rappelait ici */
    let faite=false; const une=function(){ if(faite)return; faite=true; if(suite)suite(); };
    if(!m||!m.classement||m.classement.length<2||!P.jouer(m.classement,moi,une)){ if(!P.on)une(); }
  };

  window.dbgPodium=function(o){
    if(o==='passer'){ P.ouvertA=0; passer(); return 'passé'; }
    if(o&&typeof o==='object'){
      const n=Math.max(2,Math.min(8,o.joueurs|0||6)),place=Math.max(1,Math.min(n,o.place|0||1)),noms=['NOVA','KEVINDU93','LILOU_77','MAXRACER','ZORGLUB','PIXELLE','TURBOJO'];
      const cl=[]; let k=0; for(let r=1;r<=n;r++)cl.push(r===place?{id:'moi-essai',pseudo:'TOI',rang:r}:{id:'essai'+r,pseudo:noms[k++%noms.length],rang:r});
      const v={}; if(Array.isArray(o.voitures))o.voitures.forEach(function(x,i){ v[i+1]=x; });
      else{ const ok=[]; for(let i=CARS.length-1;i>=0&&ok.length<2;i--)if(CARS[i]&&!CARS[i].retire&&carFicheOk(CARS[i])&&i!==equippedCar())ok.push(i); v[2]=ok[0]; v[3]=ok[1]; } /* sans liste : les deux dernières caisses de la table */
      P.essaiFini=0; P.essaiJoue=P.jouer(cl,'moi-essai',function(){ P.essaiFini=performance.now(); },v);
    }
    return {on:P.on,joue:!!P.essaiJoue,vus:P.nVu,passes:P.nPasse,vraies:P.vraies,blocs:P.blocs?P.blocs.map(function(b){ return {rang:b.rang,y:+b.pied.position.y.toFixed(2),visible:b.pied.visible}; }):null,
      autos:P.autos.length,etiquettes:P.div?P.div.querySelectorAll('.mpEtiq div').length:0,erreur:P.derErreur,contexte:!!P.R,essaiFini:P.essaiFini||0};
  };
})();
