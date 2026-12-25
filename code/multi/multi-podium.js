/* ===== LE MULTIJOUEUR, LE PODIUM DE LA VICTOIRE (2026-12-12 nuit, Sacha : « on avait fait une animation de podium quand on gagne normalement, tu t'en souviens » ;
   refait le 2026-12-13, Sacha : « l'animation du podium est nulle et il n'y a pas les vraies voitures ; il faut qu'elle se déclenche que quand on gagne une course ») =====
   SEULEMENT SUR LE PODIUM (1er d'une course à 2 voitures ou plus ; 2e à 3 voitures ou plus ; 3e à 4 ou plus — jamais le dernier) : avant le classement,
   la cérémonie, puis l'écran de fin habituel. Ailleurs : rien, on va droit au classement.
   LES VRAIES VOITURES : ma caisse telle qu'elle roule (carGroup, peinture et ailes comprises), recopiée pièce par pièce ; celles des autres marches bâties par le
   vrai atelier (buildCar(CARS[i]) : leur modèle, leurs couleurs ; un bot dans SON habit), recopiées de même. Les copies ont LEURS géométries et LEURS matières
   (clones) : l'atelier peut tout libérer derrière, le podium garde les siennes, et les rend au système à la fin. Ma caisse est rebâtie à la fermeture.
   · Sa propre toile WebGL, par-dessus tout, rendue seulement pendant la cérémonie puis rendue au système (dispose + perte du contexte forcée).
   Crochets : dbgPodium() l'état ; dbgPodium({place:2,joueurs:6,voitures:[i1,i2,i3],gains:{prime:…,d:…},pieces:…}) la joue hors course ; dbgPodium('passer').

   ===== UNE CÉRÉMONIE PAR PLACE, ET TES GAINS (2026-12-13 soir, Sacha : « retravaille l'animation du podium avec des animations différentes en fonction de ta place,
   il faut qu'on voit bien l'argent animé, les rangs gagnés animés pour la dopamine […] fais un truc exceptionnel et optimisé, qu'on soit vraiment fier de gagner une place ») =====
   MON BLOC SORT TOUJOURS EN DERNIER : c'est mon moment. Les autres marches jaillissent d'abord (de la plus basse à la plus haute), la caméra glisse au ras du sol
   jusqu'à ma marche, les faisceaux s'y rejoignent, et elle sort, aux couleurs de MA place :
     · 1er, L'OR — « VICTOIRE ! » : flash, onde de choc, rayons dorés, confettis, un GEYSER DE PIÈCES D'OR qui retombent en tas sur les marches et le sol,
       feux d'artifice ; ma voiture saute et fait un tour complet ; puis une COURONNE descend du ciel et se pose sur son toit ; le grand tour de caméra.
     · 2e, L'ARGENT — « 2E PLACE ! » : rayons argent et bleu glacé, deux fontaines d'étincelles argent, confettis froids, une pluie de pièces plus courte ;
       ma voiture fait deux sauts d'un demi-tour chacun ; la MÉDAILLE D'ARGENT apparaît au-dessus d'elle.
     · 3e, LE BRONZE — « 3E PLACE ! » : rayons cuivrés, fontaines d'étincelles bronze, confettis chauds, quelques pièces ; ma voiture se cabre (une roue arrière)
       et rebondit ; la MÉDAILLE DE BRONZE apparaît.
   Le titre tombe lettre par lettre. Puis le plan large, et TES GAINS (multi-podium-gains.js) : la scène glisse de côté (couché) ou vers le haut (debout) et le
   panneau compte l'argent, l'envoie dans la banque, remplit le rail des points de pilote et fête la montée de classe.
   · LE RYTHME (P.T, secondes) : a, b = les marches des autres, h = la mienne, large = le plan large, gains = le panneau, fin = la fermeture (gains + sa durée).
     1er : 0,8 / 2,1 / 4,0 / 6,9 / 7,3 ; 2e : 0,6 / 1,6 / 3,1 / 5,3 / 5,7 ; 3e : 0,5 / 1,35 / 2,8 / 4,9 / 5,3.
   · LES TOUCHERS : pendant la cérémonie, un toucher va droit aux gains (sans le vacarme des étapes sautées) ; pendant le comptage, il pose tout à sa valeur ;
     ensuite, il ferme. Entrée / Espace / Échap de même. Le panneau fini, la cérémonie se ferme seule 1,6 s plus tard.
   · Les sons : chaque étape est annoncée par MULTI.appel('podium',{etape,…}) — 'debut' {rang,n}, 'bloc' {rang,heros,suivant,suivantHeros}, 'confettis' {rang},
     'feu' {x}, 'couronne', 'medaille' {rang}, 'large', 'saut' {gains}, les étapes des gains, 'fin' — que multi-sons.js écoute ; rien ne sonne ici.
   · OPTIMISÉ : 5 lumières (avant 8 : chaque matière Phong les compte toutes, au pixel) — l'éclat d'une marche est son émission qui flambe ; confettis, éclats
     et pièces sont chacun UN InstancedMesh (une seule commande de dessin chacun, avant ~300) ; les pseudos suivent leur voiture par transform (sans mise en page) ;
     sur `ALLEGE` (vrai téléphone, ?tel=1) : sans anticrénelage, densité ≤ 1,5, moitié moins d'étoiles, de confettis, de pièces et d'étincelles. */
MULTI.PODIUM={on:false,toile:null,R:null,S:null,C:null,blocs:null,autos:[],faisceaux:[],t0:0,avant:0,raf:0,suite:null,minuteurs:[],nVu:0,nPasse:0,derErreur:'',vraies:0,
  place:0,ordre:[],heros:null,gDuree:0,gainsVus:0,T:{a:.8,b:2.1,h:4,large:6.9,gains:7.3,fin:13}};
(function(){
  const GESTE=document.documentElement.classList.contains('pcClavier')?'CLIQUE':'TOUCHE'; /* (25/12/2026) l'ordinateur n'a pas d'écran à toucher : « CLIQUE POUR CONTINUER » */
  const P=MULTI.PODIUM;
  const lisse=function(u){ return u<0?0:u>1?1:u*u*(3-2*u); };
  const borne=function(u){ return u<0?0:u>1?1:u; };
  const sortieRebond=function(u){ if(u<=0)return 0; if(u>=1)return 1; const c=2.2; return 1+(c+1)*Math.pow(u-1,3)+c*Math.pow(u-1,2); };
  const leger=function(){ try{ return !!ALLEGE; }catch(e){ return false; } };
  const dire=function(etape,o){ if(P.silence&&etape!=='fin'&&etape!=='saut')return; try{ MULTI.appel('podium',Object.assign({etape:etape},o||{})); }catch(e){} };
  const TEINTES=[0xff3ec8,0x00eaff,0xffd75e,0x5ee37a,0xff7a2a,0xb58cff,0xff4a64,0xeef2ff];
  const BLOCS=[{rang:3,x:3.3,h:1.1,c:0xc9783e},{rang:2,x:-3.3,h:1.7,c:0xb9c4dc},{rang:1,x:0,h:2.5,c:0xffc93a}];
  /* LES PLACES : le titre, les couleurs du HUD [texte, ombre, lueur, lueur 2], les rayons, la douche, les confettis, combien de pièces et de confettis, le rythme */
  const PLACES={
    1:{titre:'VICTOIRE !',sous:'1ER',c:['#ffd75e','#8a4a00','#ffb020','#ff8a00'],soleil:['rgba(255,220,120,.9)','rgba(255,170,40,0)','rgba(255,240,190,.9)','rgba(255,200,80,0)'],
       douche:0xfff1c8,conf:[0xffd75e,0xff3ec8,0x00eaff,0xfff3b0,0xffb020,0x5ee37a,0xffffff,0xb58cff],nConf:220,nPieces:110,tour:2.4,T:{a:.8,b:2.1,h:4,large:6.9}},
    2:{titre:'2E PLACE !',sous:'MEDAILLE D\'ARGENT · 2E',c:['#eef3ff','#3a4566','#9fe8ff','#5aa8ff'],soleil:['rgba(205,235,255,.85)','rgba(120,190,255,0)','rgba(235,245,255,.9)','rgba(150,200,255,0)'],
       douche:0xdff0ff,conf:[0xeef3ff,0x9fe8ff,0x00eaff,0xb9c4dc,0xffffff,0x5aa8ff],nConf:150,nPieces:55,tour:1.9,T:{a:.6,b:1.6,h:3.1,large:5.3}},
    3:{titre:'3E PLACE !',sous:'MEDAILLE DE BRONZE · 3E',c:['#ffb27a','#6a2c08','#ff8a3a','#d0501a'],soleil:['rgba(255,190,140,.85)','rgba(230,110,40,0)','rgba(255,215,180,.9)','rgba(230,120,60,0)'],
       douche:0xffe0c8,conf:[0xffb27a,0xff8a3a,0xc9783e,0xfff0e0,0xff4a64,0xffd75e],nConf:110,nPieces:34,tour:1.6,T:{a:.5,b:1.35,h:2.8,large:4.9}}
  };
  const esc=function(s){ return String(s).replace(/[&<>"']/g,function(c){ return '&#'+c.charCodeAt(0)+';'; }); };
  const enHex=function(c){ if(typeof c==='number')return c; const m=/^#?([0-9a-f]{6})$/i.exec(String(c||'')); return m?parseInt(m[1],16):0xffffff; };

  /* ----- l'habit (le CSS ne vit que pendant la cérémonie) ----- */
  const habit=function(){
    if(document.getElementById('muPodiumCss'))return;
    const st=document.createElement('style'); st.id='muPodiumCss';
    st.textContent=
      '#muPodium{--tc:#ffd75e;--ts:#8a4a00;--tg1:#ffb020;--tg2:#ff8a00;position:fixed;inset:0;z-index:2147483100;background:#000;pointer-events:auto;overflow:hidden;font-family:var(--pix,ui-monospace,monospace);color:#fff;-webkit-user-select:none;user-select:none;touch-action:none;opacity:0;transition:opacity .35s}'+
      '#muPodium.on{opacity:1}'+
      '#muPodium canvas{position:absolute;inset:0;width:100%;height:100%;display:block}'+
      '#muPodium .mpHud{position:absolute;inset:0;pointer-events:none;text-shadow:0 2px 0 #141d3a}'+
      '#muPodium .mpTitre{position:absolute;left:0;right:0;top:calc(8% + env(safe-area-inset-top,0px));text-align:center;opacity:0}'+
      '#muPodium .mpTitre.on{opacity:1}'+
      '#muPodium .mpTitre b{display:block;font-weight:400;font-size:clamp(28px,8.5vmin,62px);color:var(--tc);letter-spacing:.04em;white-space:nowrap;text-shadow:0 4px 0 var(--ts),0 8px 0 #07051a,0 0 30px var(--tg1),0 0 60px var(--tg2)}'+
      '#muPodium .mpTitre.on b{animation:mpBat 1.6s ease-in-out 1.1s infinite}'+
      '@keyframes mpBat{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}'+
      '#muPodium .mpTitre b i{display:inline-block;font-style:normal;white-space:pre;opacity:0}'+
      '#muPodium .mpTitre.on b i{animation:mpLet .42s cubic-bezier(.15,1.8,.4,1) both;animation-delay:calc(var(--k) * 45ms)}'+
      '@keyframes mpLet{0%{opacity:0;transform:translateY(-70%) scale(2.6) rotate(-14deg)}50%{opacity:1}100%{opacity:1;transform:none}}'+
      '#muPodium .mpTitre span{display:block;margin-top:12px;font-size:clamp(9px,2.6vmin,15px);color:#fff;opacity:0;transition:opacity .4s .55s}'+
      '#muPodium .mpTitre.on span{opacity:1}'+
      '#muPodium .mpEtiq div{position:absolute;left:0;top:0;white-space:nowrap;font-size:clamp(8px,2vmin,12px);padding:5px 7px;border-radius:7px;background:#141d3add;border:2px solid;opacity:0;transition:opacity .4s;will-change:transform}'+
      '#muPodium .mpEtiq div.on{opacity:1}'+
      '#muPodium .mpEtiq div.moi{background:#ff3ec8;border-color:#fff!important;color:#fff}'+
      '#muPodium .mpReste{position:absolute;left:18px;right:18px;bottom:calc(10% + env(safe-area-inset-bottom,0px));display:flex;flex-wrap:wrap;gap:6px;justify-content:center;opacity:0;transition:opacity .5s}'+
      '#muPodium .mpReste.on{opacity:1}'+
      '#muPodium .mpReste span{font-size:clamp(7px,1.8vmin,11px);padding:5px 7px;border-radius:6px;background:#141d3acc;border:1px solid #3b347a;color:#aab4d8}'+
      '#muPodium .mpFlash{position:absolute;inset:0;background:radial-gradient(circle at 50% 55%,#fff 0,var(--tc) 36%,transparent 75%);opacity:0}'+
      '#muPodium .mpFlash.on{animation:mpFlash .7s ease-out}'+
      '@keyframes mpFlash{0%{opacity:1}100%{opacity:0}}'+
      '#muPodium .mpBandes:before,#muPodium .mpBandes:after{content:"";position:absolute;left:0;right:0;height:6%;background:#000;transform:scaleY(0);transition:transform .5s ease}'+
      '#muPodium .mpBandes:before{top:0;transform-origin:0 0}#muPodium .mpBandes:after{bottom:0;transform-origin:0 100%}'+
      '#muPodium .mpBandes.on:before,#muPodium .mpBandes.on:after{transform:none}'+
      '#muPodium.mpGainsOn .mpBandes:before,#muPodium.mpGainsOn .mpBandes:after{transform:scaleY(0)}'+
      '#muPodium .mpPasser{position:absolute;right:calc(14px + env(safe-area-inset-right,0px));bottom:calc(12px + env(safe-area-inset-bottom,0px));font-size:clamp(7px,1.8vmin,10px);color:#aab4d8;opacity:.75}'+
      '#muPodium.mpGainsOn .mpPasser{right:auto;left:calc(14px + env(safe-area-inset-left,0px))}'+
      '#muPodium .mpAtt{display:none;position:absolute;left:0;right:0;top:46%;text-align:center;font-size:clamp(14px,4.4vmin,26px);color:var(--tc);animation:mpAtt .3s .35s both}#muPodium.mpAttend .mpAtt{display:block}'+
      '@keyframes mpAtt{from{opacity:0}}#muPodium .mpAtt i{font-style:normal;animation:mpPt 1.2s steps(1) infinite}#muPodium .mpAtt i:nth-child(2){animation-delay:.2s}#muPodium .mpAtt i:nth-child(3){animation-delay:.4s}@keyframes mpPt{0%,60%,100%{opacity:.2}20%{opacity:1}}'+
      '@media (orientation:portrait){#muPodium .mpReste{bottom:auto;top:61%}#muPodium.mpGainsOn .mpPasser{top:calc(12px + env(safe-area-inset-top,0px));bottom:auto}}'+
      (MULTI.GAINS?MULTI.GAINS.css()+MULTI.GAINS.cssBlasons():'');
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
  /* la caisse posée : centrée, roues au sol, à la longueur L, dans un pivot (le saut, le tour sur elle-même) ; piv.userData.haut = sa hauteur posée */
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
    piv.userData.haut=Math.max(.6,Math.min(2.2,tl.y*k));
    return piv;
  };
  const caisseSimple=function(col){ /* le secours : la forme simple des adversaires en course */
    const g=new THREE.Group(),mat=new THREE.MeshLambertMaterial({color:col}),noir=new THREE.MeshLambertMaterial({color:0x111111}),vitre=new THREE.MeshLambertMaterial({color:0x26305a});
    const c=new THREE.Mesh(new THREE.BoxGeometry(1.7,.55,2.7),mat); c.position.y=.55; g.add(c);
    const h=new THREE.Mesh(new THREE.BoxGeometry(1.4,.45,1.3),vitre); h.position.set(0,1.02,-.15); g.add(h);
    for(const sx of [-1,1])for(const sz of [-1,1]){ const r=new THREE.Mesh(new THREE.CylinderGeometry(.33,.33,.3,14),noir); r.rotation.z=Math.PI/2; r.position.set(sx*.86,.33,sz*.88); g.add(r); }
    return g;
  };
  /* les caisses du podium, UNE PAR ÉTAPE (24/12/2026, grande optimisation) : bâtir les trois d'un bloc figeait l'image une demi-seconde et plus au téléphone, juste à la victoire.
     x : {rang, moi, voiture (index CARS), habit} ; out : {rang: groupe} ; la mienne (recopiée de celle du jeu) passe TOUJOURS la première : les suivantes la remplacent dans carGroup */
  const batirCaisse=function(x,out){
    if(x.moi){ try{ const g=recopie(); if(g){ out[x.rang]=g; P.vraies++; } }catch(e){ P.derErreur='recopie : '+(e&&e.message); } return; }
    if(x.voiture>=0&&typeof CARS!=='undefined'&&CARS[x.voiture]&&!CARS[x.voiture].retire){
      /* (VU le 13/12 : la caisse du 2e portait MES ailes) la caisse d'un autre : jamais mon habit. (13/12 soir) un bot monte sur le podium dans SON habit
         (sa peinture, ses ailes : MULTI.habitBot, le même qu'en course) ; un humain en teinte d'origine et ailes de série */
      try{ P.rebatir=true; MULTI.avecHabit(x.habit||null,function(){ buildCar(CARS[x.voiture]); }); const g=recopie(); if(g){ out[x.rang]=g; P.vraies++; } }
      catch(e){ P.derErreur='atelier : '+(e&&e.message); }
    }
  };
  /* (2026-12-13, optimisation multi mobile) ma caisse n'est rebâtie qu'à la fermeture du podium — (24/12/2026) et 0,4 s APRÈS elle, l'écran de fin déjà posé : bâtie dans la même tâche,
     elle figeait la fermeture. Tout de suite si une course ou un autre podium part avant. */
  P.rendCaisse=function(){ clearTimeout(P.rebatirT); if(!P.rebatir)return; P.rebatir=false; try{ if(typeof SHOP!=='undefined')SHOP.prev=null; buildCar(CARS[equippedCar()]); }catch(e){ P.derErreur='ma caisse : '+(e&&e.message); } };

  /* ----- la scène ----- */
  /* (2026-12-13, optimisation multi mobile) les toiles du PODIUM, gardées dans une liste : rendre() ne libère qu'elles (pas celles que les caisses recopiées partagent avec le jeu) */
  P.texs=[]; const texP=function(c){ const t=new THREE.CanvasTexture(c); P.texs.push(t); return t; };
  const faceBloc=function(n,col){ /* le numéro peint sur la face du bloc */
    const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d');
    g.fillStyle='#'+col.toString(16).padStart(6,'0'); g.fillRect(0,0,128,128);
    g.fillStyle='rgba(0,0,0,.25)'; g.fillRect(0,0,128,10); g.fillRect(0,118,128,10);
    g.fillStyle='rgba(0,0,0,.32)'; g.font='bold 96px system-ui,sans-serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(String(n),64,70);
    return new THREE.MeshPhongMaterial({map:texP(c),shininess:40,emissive:col,emissiveIntensity:0});
  };
  const rayons=function(S9){ /* le soleil derrière mon bloc, aux couleurs de ma place */
    const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d');
    g.translate(128,128);
    for(let i=0;i<18;i++){ g.rotate(Math.PI*2/18); const gr=g.createLinearGradient(0,0,128,0); gr.addColorStop(0,S9[0]); gr.addColorStop(1,S9[1]);
      g.fillStyle=gr; g.beginPath(); g.moveTo(0,0); g.lineTo(128,-12); g.lineTo(128,12); g.closePath(); g.fill(); }
    const rg=g.createRadialGradient(0,0,0,0,0,70); rg.addColorStop(0,S9[2]); rg.addColorStop(1,S9[3]); g.fillStyle=rg; g.fillRect(-128,-128,256,256);
    return texP(c);
  };
  const solTexture=function(){
    const c=document.createElement('canvas'); c.width=c.height=256; const g=c.getContext('2d');
    const rg=g.createRadialGradient(128,128,0,128,128,128); rg.addColorStop(0,'#5a3fa8'); rg.addColorStop(.45,'#2a1d5c'); rg.addColorStop(1,'#0d0922');
    g.fillStyle=rg; g.fillRect(0,0,256,256);
    g.strokeStyle='rgba(255,62,200,.35)'; g.lineWidth=2; for(let r=30;r<128;r+=24){ g.beginPath(); g.arc(128,128,r,0,Math.PI*2); g.stroke(); }
    return texP(c);
  };
  /* une instance posée (position, rotation, échelle) */
  const M4=new THREE.Matrix4(),Q4=new THREE.Quaternion(),E4=new THREE.Euler(),V4=new THREE.Vector3(),S4=new THREE.Vector3();
  const place4=function(im,i,x,y,z,rx,ry,rz,s){ E4.set(rx,ry,rz); Q4.setFromEuler(E4); V4.set(x,y,z); S4.set(s,s,s); M4.compose(V4,Q4,S4); im.setMatrixAt(i,M4); };
  /* un nuage de petites choses qui volent : UN InstancedMesh, ses positions, vitesses, rotations dans des tableaux */
  const essaim=function(S,geo,mat,n,couleurs){
    const im=new THREE.InstancedMesh(geo,mat,n); im.frustumCulled=false;
    const o={im:im,n:n,pos:new Float32Array(n*3),vit:new Float32Array(n*3),rot:new Float32Array(n*3),tr:new Float32Array(n*3),etat:new Uint8Array(n)};
    const C=new THREE.Color();
    for(let i=0;i<n;i++){ place4(im,i,0,-99,0,0,0,0,0); if(couleurs){ C.setHex(couleurs(i)); im.setColorAt(i,C); } }
    im.instanceMatrix.needsUpdate=true; if(im.instanceColor)im.instanceColor.needsUpdate=true;
    S.add(im); return o;
  };
  const couronne=function(){ /* le 1er : une couronne d'or, cinq pointes, cinq pierres (trois commandes de dessin) */
    const g=new THREE.Group(),or=new THREE.MeshPhongMaterial({color:0xffc93a,emissive:0x5a3400,shininess:110,specular:0xffffff,side:THREE.DoubleSide});
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(.5,.43,.3,20,1,true),or));
    const pic=new THREE.InstancedMesh(new THREE.ConeGeometry(.11,.34,6),or,5),gem=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.075),new THREE.MeshBasicMaterial({color:0xffffff}),5),C=new THREE.Color();
    for(let k=0;k<5;k++){ const a=k/5*Math.PI*2; place4(pic,k,Math.sin(a)*.47,.31,Math.cos(a)*.47,0,0,0,1); place4(gem,k,Math.sin(a)*.47,0,Math.cos(a)*.47,0,a,0,1); C.setHex(k%2?0xff3ec8:0x00eaff); gem.setColorAt(k,C); }
    g.add(pic); g.add(gem); return g;
  };
  const medaille=function(rg){ /* le 2e, le 3e : la médaille, son chiffre, son ruban */
    const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'),col=rg===2?['#ffffff','#c9d3e6','#6d7892','#2a3352']:['#ffe0c8','#e0905a','#a2501f','#4a1c04'];
    const gr=x.createRadialGradient(48,44,6,64,64,64); gr.addColorStop(0,col[0]); gr.addColorStop(.55,col[1]); gr.addColorStop(1,col[2]);
    x.fillStyle=gr; x.fillRect(0,0,128,128); x.strokeStyle=col[3]; x.lineWidth=7; x.beginPath(); x.arc(64,64,52,0,Math.PI*2); x.stroke();
    x.fillStyle=col[3]; x.font='bold 74px system-ui,sans-serif'; x.textAlign='center'; x.textBaseline='middle'; x.fillText(String(rg),64,68);
    const tx=texP(c); tx.center.set(.5,.5); tx.rotation=Math.PI/2; /* (VU au banc : le « 2 » couché, un N) le couvercle du cylindre tourne son image d'un quart de tour */
    const face=new THREE.MeshPhongMaterial({map:tx,shininess:90,specular:0xffffff}),bord=new THREE.MeshPhongMaterial({color:rg===2?0xc9d3e6:0xc9783e,shininess:90,specular:0xffffff});
    const g=new THREE.Group(),d=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.08,28),[bord,face,face]); d.rotation.x=Math.PI/2; g.add(d);
    const ruban=new THREE.MeshLambertMaterial({color:rg===2?0x00a8ff:0xff3ec8});
    for(const s of [-1,1]){ const r=new THREE.Mesh(new THREE.BoxGeometry(.2,.7,.03),ruban); r.position.set(s*.16,.72,-.03); r.rotation.z=-s*.38; g.add(r); }
    return g;
  };
  const batir=function(rg){
    const L=leger(),St=PLACES[rg]||PLACES[1];
    P.toile=document.createElement('canvas');
    P.R=new THREE.WebGLRenderer({canvas:P.toile,antialias:!L,powerPreference:'high-performance'});
    try{guichetPose(P.R);if(SANS_ERR_SHADER)P.R.debug.checkShaderErrors=false;
      /* (24/12/2026) TOUJOURS doux au téléphone, comme la toile du moteur (vignette-moteur.js) : un programme pas prêt n'est ni lu ni dessiné, il passe devant */
      if(GUI.on){P.R.debug.checkShaderErrors=false;P.R.__ccLier=true;P.R.__ccAttend=function(p){if(p.program&&!guichetPret(p.program)){guichetDevant(p.program);return false;}p.__ccPret=true;return true;};}
    }catch(e){} /* (2026-12-14, LE GUICHET DE LA PUCE, rendu/guichet-puce.js) le contexte du podium passe par la même puce */
    P.R.setPixelRatio(Math.min(L?1.5:2,window.devicePixelRatio||1));
    const S=P.S=new THREE.Scene(); S.background=new THREE.Color(0x07051a); S.fog=new THREE.Fog(0x07051a,26,70);
    P.C=new THREE.PerspectiveCamera(50,1,.1,200);
    S.add(new THREE.HemisphereLight(0x9fb4ff,0x1a0f30,.6));
    const cle=new THREE.DirectionalLight(0xffffff,.95); cle.position.set(5,10,9); S.add(cle);
    P.douche=new THREE.SpotLight(St.douche,0,30,.42,.5,1); P.douche.position.set(0,13,3); S.add(P.douche); S.add(P.douche.target); P.douche.target.position.set(0,2.5,0);
    P.rose=new THREE.PointLight(0xff3ec8,1.2,26); P.rose.position.set(-6,5,5); S.add(P.rose);
    P.cyan=new THREE.PointLight(0x00eaff,1.0,26); P.cyan.position.set(6,5,5); S.add(P.cyan);
    /* le sol, son liseré, les étoiles */
    const sol=new THREE.Mesh(new THREE.CylinderGeometry(16,16,.4,64),new THREE.MeshPhongMaterial({map:solTexture(),shininess:90,specular:0x664488})); sol.position.y=-.2; S.add(sol);
    const lis=new THREE.Mesh(new THREE.TorusGeometry(16,.14,6,96),new THREE.MeshBasicMaterial({color:0xff3ec8})); lis.rotation.x=Math.PI/2; S.add(lis);
    const nE=L?500:1100,pos=new Float32Array(nE*3);
    for(let i=0;i<nE;i++){ const a=Math.random()*Math.PI*2,h=Math.random()*.9+.05,r=55; pos[i*3]=Math.cos(a)*r*Math.cos(h); pos[i*3+1]=Math.sin(h)*r; pos[i*3+2]=Math.sin(a)*r*Math.cos(h); }
    const ge=new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.BufferAttribute(pos,3));
    S.add(new THREE.Points(ge,new THREE.PointsMaterial({color:0xffffff,size:.22,sizeAttenuation:true,transparent:true,opacity:.8,fog:false})));
    /* les faisceaux des projecteurs : des cônes ouverts, additifs, qui balaient puis se rejoignent sur MA marche */
    P.faisceaux=[];
    for(let i=0;i<4;i++){
      const geo=new THREE.ConeGeometry(1.5,16,24,1,true); geo.translate(0,-8,0);
      const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:i%2?0x9fe8ff:0xffd7f2,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
      const x=(i<2?-1:1)*(8+(i%2)*3); m.position.set(x,16,-9+(i%2)*1.5); S.add(m); P.faisceaux.push({m:m,x:x,ph:i*1.7}); /* loin derrière : la caméra qui tourne n'y entre pas */
    }
    /* les blocs : leur éclat est leur propre émission qui flambe (plus de lumière par bloc) */
    P.blocs=BLOCS.map(function(b0){
      const b=Object.assign({},b0),m=new THREE.MeshPhongMaterial({color:b.c,shininess:60,specular:0x444444,emissive:b.c,emissiveIntensity:0}),f=faceBloc(b.rang,b.c);
      b.mats=[m,f]; b.flash=0;
      b.pied=new THREE.Group(); b.pied.position.set(b.x,-b.h-.5,0); S.add(b.pied);
      const bloc=new THREE.Mesh(new THREE.BoxGeometry(3,b.h,3),[m,m,m,m,f,m]); bloc.position.y=b.h/2; b.pied.add(bloc);
      const bord=new THREE.Mesh(new THREE.BoxGeometry(3.08,.08,3.08),new THREE.MeshBasicMaterial({color:b.rang===1?0xfff3b0:0xffffff})); bord.position.y=b.h; b.pied.add(bord);
      b.onde=new THREE.Mesh(new THREE.RingGeometry(1.6,2.1,48),new THREE.MeshBasicMaterial({color:b.c,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
      b.onde.rotation.x=-Math.PI/2; b.onde.position.set(b.x,.03,0); S.add(b.onde);
      b.boum=false; return b;
    });
    /* les éclats des marches (un essaim pour les trois), les confettis, les pièces d'or */
    const nd=L?10:18; P.nd=nd;
    P.debris=essaim(S,new THREE.BoxGeometry(.18,.18,.18),new THREE.MeshLambertMaterial({color:0xffffff}),nd*3,function(i){ return i%2?0x2a2452:BLOCS[Math.floor(i/nd)].c; });
    const confC=St.conf;
    P.conf=essaim(S,new THREE.PlaneGeometry(.2,.11),new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide}),Math.round(St.nConf*(L?.5:1)),function(i){ return confC[i%confC.length]; });
    P.pc=essaim(S,new THREE.CylinderGeometry(.17,.17,.04,12),new THREE.MeshPhongMaterial({color:0xffcf3a,emissive:0x5a3800,shininess:100,specular:0xfff2b0}),Math.round(St.nPieces*(L?.45:1)),null);
    P.pc.sp=new Float32Array(P.pc.n); P.pc.lances=0;
    /* le soleil (derrière ma marche, face à la caméra) */
    P.soleil=new THREE.Mesh(new THREE.PlaneGeometry(14,14),new THREE.MeshBasicMaterial({map:rayons(St.soleil),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
    P.soleil.position.set(0,4.6,-2.8); S.add(P.soleil);
    /* les étincelles : feux d'artifice (1er) et fontaines (2e, 3e) */
    const nF=L?160:320; P.feu={n:nF,pos:new Float32Array(nF*3),vit:new Float32Array(nF*3),vie:new Float32Array(nF),col:new Float32Array(nF*3),prochain:0};
    for(let i=0;i<nF;i++)P.feu.pos[i*3+1]=-99;
    const gf=new THREE.BufferGeometry(); gf.setAttribute('position',new THREE.BufferAttribute(P.feu.pos,3)); gf.setAttribute('color',new THREE.BufferAttribute(P.feu.col,3));
    P.feu.pts=new THREE.Points(gf,new THREE.PointsMaterial({size:rg===1?.32:.2,vertexColors:true,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));
    P.feu.pts.frustumCulled=false; S.add(P.feu.pts);
  };
  const rendre=function(){
    try{ if(P.S)P.S.traverse(function(o){ if(o.geometry)o.geometry.dispose(); const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[]; for(const m of ms)m.dispose(); if(o.isInstancedMesh&&o.dispose)o.dispose(); }); }catch(e){}
    try{ for(const t of P.texs)t.dispose(); }catch(e){} P.texs=[];
    try{ if(P.R){ P.R.dispose(); if(P.R.forceContextLoss)P.R.forceContextLoss(); } }catch(e){}
    try{ if(MULTI.GAINS)MULTI.GAINS.rendre(); }catch(e){}
    P.R=null; P.S=null; P.C=null; P.blocs=null; P.conf=null; P.pc=null; P.debris=null; P.autos=[]; P.toile=null; P.feu=null; P.faisceaux=[]; P.soleil=null; P.ordre=[]; P.heros=null; P.monAuto=null; P.couronne=null; P.medaille=null;
  };
  const sousSol=function(x,z){ /* le sol sous un point : le dessus d'une marche, ou l'arène */
    for(const b of P.blocs){ if(b.existe&&b.pied.visible&&Math.abs(x-b.x)<1.5&&Math.abs(z)<1.5)return Math.max(0,b.pied.position.y+b.h); }
    return 0;
  };
  const confettis=function(){ const C=P.conf; if(!C)return; for(let i=0;i<C.n;i++){ const j=i*3; C.etat[i]=1;
    C.pos[j]=(Math.random()-.5)*12+P.heros.x*.5; C.pos[j+1]=8+Math.random()*8; C.pos[j+2]=(Math.random()-.5)*7;
    C.vit[j]=(Math.random()-.5)*1.4; C.vit[j+1]=-1.5-Math.random()*1.5; C.vit[j+2]=(Math.random()-.5)*1.4; C.tr[j]=Math.random()*7; C.tr[j+1]=Math.random()*7; C.tr[j+2]=Math.random()*7; } };
  const fusee=function(x,y,z,col,part,v0){ /* une gerbe d'étincelles */
    const F=P.feu; if(!F)return; const c=new THREE.Color(col),nb=Math.floor(F.n/(part||4)),vb=v0||5;
    for(let k=0;k<nb;k++){ const i=(F.prochain++)%F.n; const a=Math.random()*Math.PI*2,b=Math.acos(2*Math.random()-1),v=vb+Math.random()*vb*.6;
      F.pos[i*3]=x; F.pos[i*3+1]=y; F.pos[i*3+2]=z; F.vit[i*3]=Math.sin(b)*Math.cos(a)*v; F.vit[i*3+1]=Math.cos(b)*v; F.vit[i*3+2]=Math.sin(b)*Math.sin(a)*v; F.vie[i]=1.4+Math.random()*.5;
      F.col[i*3]=c.r; F.col[i*3+1]=c.g; F.col[i*3+2]=c.b; }
  };
  const fontaine=function(x,y,z,col,nb){ /* une fontaine d'étincelles qui monte (2e, 3e) */
    const F=P.feu; if(!F)return; const c=new THREE.Color(col);
    for(let k=0;k<nb;k++){ const i=(F.prochain++)%F.n,a=Math.random()*Math.PI*2,r=Math.random()*1.4;
      F.pos[i*3]=x; F.pos[i*3+1]=y; F.pos[i*3+2]=z; F.vit[i*3]=Math.cos(a)*r; F.vit[i*3+1]=6+Math.random()*3.5; F.vit[i*3+2]=Math.sin(a)*r+.6; F.vie[i]=.9+Math.random()*.5;
      F.col[i*3]=c.r; F.col[i*3+1]=c.g; F.col[i*3+2]=c.b; }
  };
  const flash=function(){ const f=P.div&&P.div.querySelector('.mpFlash'); if(!f)return; f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); };

  /* ----- la caméra : une suite de plans (t en secondes) ----- */
  const mix=function(a,b,u){ return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u]; };
  const TOUR0=-.5;
  const camera=function(t){
    const C=P.C,T=P.T,cou=C.aspect>1.2,deb=cou?1:1.3,H=P.heros,hx=H.x,hy=H.h,O=P.ordre,TOUR=(PLACES[P.place]||PLACES[1]).tour;
    const A=O.length>2?O[0]:null,B=O.length>1?O[O.length-2]:null,tB=B?B.tHaut:0;
    const cote=function(b,d){ return b.x>0?1:b.x<0?-1:d; };
    const plan=function(X,s,u){ return {p:mix([X.x+6.5*deb*s,.7,8.5*deb],[X.x+2.6*deb*s,X.h+1.3,7*deb],u),v:mix([X.x,.6,0],[X.x,X.h+.3,0],u),fov:58-6*u,roul:(.08-.04*u)*s}; };
    let p,v,fov=50,roul=0,q;
    if(A&&t<tB-.55){ q=plan(A,cote(A,1),lisse(t/(tB-.55))); }                                    /* 1. la 1re marche : travelling bas qui remonte, caméra penchée */
    else if(B&&t<T.h-1.6){ const t0=A?tB-.55:0; q=plan(B,cote(B,-1),lisse((t-t0)/Math.max(.3,T.h-1.6-t0))); } /* 2. la marche suivante : coup de fouet de l'autre côté */
    if(q){ p=q.p; v=q.v; fov=q.fov; roul=q.roul; }
    else if(t<T.h+.2){ /* 3. l'attente : la caméra glisse jusqu'à MA marche, au ras du sol, les faisceaux s'y rejoignent */
      const u=lisse((t-(T.h-1.6))/1.8),s=hx>0?-1:1; p=mix([hx-3*s,1.2,10*deb],[hx,.6,8.6*deb],u); v=mix([hx,1.2,0],[hx,hy-.3,0],u); fov=54+14*u; }
    else if(t<T.h+1.2){ /* 4. MA marche sort : grue qui monte avec elle, effet vertigo */
      const u=lisse((t-(T.h+.2))/1); p=mix([hx,.6,8.6*deb],[hx,hy+1.9,7.6*deb],u); v=mix([hx,hy-.3,0],[hx,hy+.8,0],u); fov=68-20*u; }
    else if(t<T.large-.6){ /* 5. le tour autour de ma voiture, au ras de la marche */
      /* (VU au banc : au 2e, la caméra entrait dans la marche du vainqueur) elle tourne toujours du côté EXTÉRIEUR de ma marche */
      const u=(t-(T.h+1.2))/Math.max(.5,T.large-.6-(T.h+1.2)),a=(hx<0?-1:1)*(TOUR0+lisse(u)*TOUR),d=(5.4-.6*Math.sin(u*Math.PI))*deb;
      p=[hx+Math.sin(a)*d,hy+1.4+.6*Math.sin(u*Math.PI),Math.cos(a)*d]; v=[hx,hy+.7,0]; fov=46; }
    else{ /* 6. le plan large, qui respire */
      /* (VU le 13/12 : debout, le podium en haut et la moitié basse vide) debout, la caméra descend et regarde le podium en face : il tient le milieu de l'écran */
      const u=lisse((t-(T.large-.6))/1.4),w=t-T.large,ang=Math.sin(w*.3)*.25,d=cou?12:25;
      const Lp=[Math.sin(ang)*d,cou?4.4:5,Math.cos(ang)*d],Lv=[0,cou?2:1.5,0];
      const a0=(hx<0?-1:1)*(TOUR0+TOUR),Q=[hx+Math.sin(a0)*5.4*deb,hy+1.4,Math.cos(a0)*5.4*deb];
      p=mix(Q,Lp,u); v=mix([hx,hy+.7,0],Lv,u); fov=46+6*u; }
    const k=P.secousse*P.secousse; p[0]+=(Math.random()-.5)*k*.6; p[1]+=(Math.random()-.5)*k*.6;
    C.position.set(p[0],p[1],p[2]); C.up.set(Math.sin(roul),Math.cos(roul),0); C.lookAt(v[0],v[1],v[2]);
    /* TES GAINS : la scène glisse vers la gauche (couché) ou vers le haut (debout), le panneau prend la place libérée */
    const g=P.gDuree>0?lisse((t-T.gains)/.8):0;
    if(C.fov!==fov){ C.fov=fov; C.updateProjectionMatrix(); }
    if(g>0){ const W=P.W||1,Hh=P.H||1; const z9=cou?1+.16*g:1; C.setViewOffset(W,Hh,cou?W*.216*g:0,cou?-Hh*.115*g:Hh*.075*g,W*z9,Hh*z9); } /* (25/12/2026) debout : .17 → .075, l'étiquette TOI et la médaille montaient sur « 1ER SUR 8 » alors que le bas des marches était vide ; couché, elle frôlait le sous-titre, et le panneau cachait la moitié de la 3e marche (MA voiture quand je finis 3e) : la scène recule de 16 % (z9) et descend un peu */
    else if(C.view&&C.view.enabled)C.clearViewOffset();
  };
  /* une marche touche son sommet à tHaut ; la mienne (heros) fait le grand moment de ma place */
  const sortie=function(b,t,tHaut,heros){
    const d=heros?.9:.6,t0=tHaut-d*.55,u=(t-t0)/d;
    b.pied.position.y=-b.h-.5+(b.h+.5)*sortieRebond(u);
    b.pied.visible=u>0; /* (VU au banc : ma voiture dépassait du sol, sa marche encore cachée dessous) la marche et sa voiture n'existent qu'à partir de leur sortie */
    if(t>=tHaut&&!b.boum){ b.boum=true;
      const i=P.ordre.indexOf(b),nx=P.ordre[i+1];
      dire('bloc',{rang:b.rang,heros:!!heros,suivant:nx?+(nx.tHaut-b.tHaut).toFixed(2):0,suivantHeros:!!(nx&&nx.heros)});
      if(!P.silence){ P.secousse=heros?1.1:.65; b.flash=heros?2.2:1.2; try{ hap(heros?[40,40,80]:25); }catch(e){}
        const D=P.debris,k0=BLOCS.findIndex(function(x){ return x.rang===b.rang; })*P.nd;
        for(let k=k0;k<k0+P.nd;k++){ const j=k*3; D.etat[k]=1; D.pos[j]=b.x+(Math.random()-.5)*3; D.pos[j+1]=.1; D.pos[j+2]=(Math.random()-.5)*3; D.vit[j]=(Math.random()-.5)*6; D.vit[j+1]=3+Math.random()*5; D.vit[j+2]=(Math.random()-.5)*6; } }
      if(heros){ /* MON moment */
        P.titre.classList.add('on'); P.bandes.classList.add('on'); confettis();
        if(!P.silence){ flash(); dire('confettis',{rang:P.place}); P.pc.t0=t;
          if(P.place===1)fusee(b.x,9,-3,0xffd75e); else P.fontT=t; } } }
    if(b.boum){ const w=borne((t-tHaut)/.8); b.onde.scale.setScalar(1+w*(heros?3.4:2.2)); b.onde.material.opacity=.9*(1-w); }
  };
  const taille=function(){ if(!P.R||!P.div)return; const w=P.div.clientWidth||innerWidth,h=P.div.clientHeight||innerHeight; P.W=w; P.H=h; P.R.setSize(w,h,false); P.C.aspect=w/h; P.C.updateProjectionMatrix(); };
  /* les pièces d'or : le geyser de MA marche, elles rebondissent et restent en tas */
  const pieces=function(t,dt){
    const C=P.pc; if(!C)return; const H=P.heros;
    if(C.t0!=null&&C.lances<C.n){ const dur=P.place===1?1.1:.7,doit=Math.min(C.n,Math.ceil(borne((t-C.t0)/dur)*C.n));
      for(;C.lances<doit;C.lances++){ const i=C.lances,j=i*3,a=Math.random()*Math.PI*2,s=.8+Math.random()*2.8;
        C.etat[i]=1; C.pos[j]=H.x+(Math.random()-.5)*.8; C.pos[j+1]=H.h+.3; C.pos[j+2]=(Math.random()-.5)*.8;
        C.vit[j]=Math.cos(a)*s; C.vit[j+1]=7+Math.random()*(P.place===1?5:3); C.vit[j+2]=Math.sin(a)*s*.7+1.1; C.rot[j]=Math.random()*6; C.rot[j+1]=Math.random()*6; C.rot[j+2]=0; C.sp[i]=8+Math.random()*10; } }
    let bouge=false;
    for(let i=0;i<C.lances;i++){
      if(C.etat[i]!==1)continue; bouge=true; const j=i*3;
      C.vit[j+1]-=15*dt; C.pos[j]+=C.vit[j]*dt; C.pos[j+1]+=C.vit[j+1]*dt; C.pos[j+2]+=C.vit[j+2]*dt; C.rot[j]+=C.sp[i]*dt; C.rot[j+2]+=C.sp[i]*.5*dt;
      const f=sousSol(C.pos[j],C.pos[j+2])+.02;
      if(C.pos[j+1]<f&&C.vit[j+1]<0){ C.pos[j+1]=f; if(C.vit[j+1]>-2.6){ C.etat[i]=2; C.rot[j]=0; C.rot[j+2]=0; } else { C.vit[j+1]*=-.36; C.vit[j]*=.55; C.vit[j+2]*=.55; C.sp[i]*=.5; } }
      place4(C.im,i,C.pos[j],C.pos[j+1],C.pos[j+2],C.rot[j],C.rot[j+1],C.rot[j+2],1);
    }
    if(bouge)C.im.instanceMatrix.needsUpdate=true;
  };
  const envols=function(dt){ /* éclats et confettis */
    const D=P.debris; let b1=false;
    for(let i=0;i<D.n;i++){ if(D.etat[i]!==1)continue; b1=true; const j=i*3; D.vit[j+1]-=15*dt; D.pos[j]+=D.vit[j]*dt; D.pos[j+1]+=D.vit[j+1]*dt; D.pos[j+2]+=D.vit[j+2]*dt; D.rot[j]+=dt*7; D.rot[j+2]+=dt*5;
      if(D.pos[j+1]<-.3){ D.etat[i]=0; place4(D.im,i,0,-99,0,0,0,0,0); } else place4(D.im,i,D.pos[j],D.pos[j+1],D.pos[j+2],D.rot[j],0,D.rot[j+2],1); }
    if(b1)D.im.instanceMatrix.needsUpdate=true;
    const C=P.conf; let b2=false;
    for(let i=0;i<C.n;i++){ if(C.etat[i]!==1)continue; b2=true; const j=i*3; C.pos[j]+=C.vit[j]*dt; C.pos[j+1]+=C.vit[j+1]*dt; C.pos[j+2]+=C.vit[j+2]*dt; C.rot[j]+=C.tr[j]*dt; C.rot[j+1]+=C.tr[j+1]*dt;
      if(C.pos[j+1]<-.5){ C.etat[i]=0; place4(C.im,i,0,-99,0,0,0,0,0); } else place4(C.im,i,C.pos[j],C.pos[j+1],C.pos[j+2],C.rot[j],C.rot[j+1],0,1); }
    if(b2)C.im.instanceMatrix.needsUpdate=true;
  };
  /* ma voiture : chaque place a son geste */
  const geste=function(a,t){
    const w=t-P.T.h-.25;
    if(w<0){ a.position.y=0; a.rotation.set(0,0,0); return; }
    if(P.place===1){ /* l'or : un grand saut, un tour complet */
      if(w<1.1){ const u=w/1.1; a.position.y=Math.sin(u*Math.PI)*1.3; a.rotation.set(0,lisse(u)*Math.PI*2,Math.sin(u*Math.PI*2)*.12); }
      else{ a.position.y=0; a.rotation.set(0,Math.sin((w-1.1)*.7)*.45,0); } }
    else if(P.place===2){ /* l'argent : deux sauts d'un demi-tour */
      if(w<1.3){ const k=w<.65?0:1,u=(w-k*.65)/.65; a.position.y=Math.sin(u*Math.PI)*(k?.55:.85); a.rotation.set(0,(k+lisse(u))*Math.PI,Math.sin(u*Math.PI)*.1*(k?-1:1)); }
      else{ a.position.y=0; a.rotation.set(0,Math.PI*2+Math.sin((w-1.3)*.8)*.4,0); } }
    else{ /* le bronze : il se cabre sur ses roues arrière, retombe et rebondit */
      if(w<1.2){ const u=w/1.2; a.position.y=u>.62?Math.abs(Math.sin((u-.62)/.38*Math.PI*2))*.22*(1-u):0; a.rotation.set(-Math.sin(Math.min(1,u/.62)*Math.PI)*.42,Math.sin(u*Math.PI)*.25,0); }
      else{ a.position.y=0; a.rotation.set(0,Math.sin((w-1.2)*.8)*.38,0); } }
  };
  /* les programmes de la scène sont-ils prêts ? (téléphone : le guichet de la puce ; ailleurs, toujours oui) */
  const pretes=function(){ try{ if(!GUI.on)return true; let ok=true;
      P.S.traverse(function(o){ if(!o.material||!visibleJusqua(o,P.S))return; for(const m of Array.isArray(o.material)?o.material:[o.material]){ const p=m&&P.R.properties.get(m).currentProgram; if(p&&p.program&&!guichetPret(p.program)){ ok=false; guichetDevant(p.program); } } });
      return ok; }catch(e){ return true; } };
  const LENT30=typeof ALLEGE!=='undefined'&&!!ALLEGE&&!/[?&]sans=([^&]*,)?podium30(,|&|$)/.test(location.search);
  const image=function(){
    if(!P.on)return;
    P.raf=requestAnimationFrame(image);
    /* (2026-12-13 nuit, VU au banc) l'heure de l'image prise à performance.now(), PAS à l'horodatage de requestAnimationFrame : bâtir les caisses et compiler la
       scène bloquent ~1,5 s (plus sur téléphone), et la 1re image arrivait avec l'heure du DÉBUT de ce blocage — la cérémonie sautait sa première seconde et demie,
       et un toucher dans ce temps-là était pris pour un « trop tôt » */
    const now=performance.now();
    /* (25/12/2026) le téléphone tient la cadence de la course (30 images/s) : la cérémonie tournait à 60, juste après une partie qui a chauffé. `?sans=podium30` = avant */
    if(LENT30&&P.t0&&P.avant&&now-P.avant<29)return;
    try{
      if(!P.t0){ if(now-P.attA<5000&&!pretes())return; /* (24/12/2026) la cérémonie part quand ses programmes sont prêts (5 s au plus : VU au banc, partie trop tôt, elle montait des marches sans voiture) : elle partait dans l'image qui les compilait, et sautait son début */
        P.t0=now; P.ouvertA=now; P.attente=Math.round(now-P.attA); P.div.classList.remove('mpAttend'); P.passerEl.textContent=GESTE+' POUR PASSER'; dire('debut',{rang:P.place,n:P.nb}); /* (13/12, DEBUG MULTI 3) MA place : la fanfare de multi-sons.js sonne sur MON bloc */ }
      const t=(now-P.t0)/1000,dt=Math.min(.05,(now-(P.avant||now))/1000),T=P.T,H=P.heros; P.avant=now; P.tDer=t;
      for(const b of P.ordre)sortie(b,t,b.tHaut,b.heros);
      P.secousse=Math.max(0,P.secousse-dt*2.4);
      /* les faisceaux : ils balaient, puis convergent sur MA marche avant qu'elle sorte, et s'allument fort à son arrivée */
      for(const f of P.faisceaux){ const conv=lisse((t-(T.h-1.6))/1.4),bal=Math.sin(t*1.3+f.ph)*.55*(1-conv);
        f.m.rotation.z=Math.atan2(f.x-H.x,14)*conv+bal; f.m.rotation.x=-.5*conv+.18*(1-conv)*Math.cos(t+f.ph);
        f.m.material.opacity=(t<.4?t/.4:1)*(t>=T.h?.13:.08)*(1-borne((t-(T.large-1))/1)); } /* ils s'éteignent pour le plan large (de près, ils barraient les coins) */
      P.douche.intensity=t<T.h-.3?0:Math.min(3,(t-(T.h-.3))*8);
      P.rose.intensity=1.2+Math.sin(t*3)*.35; P.cyan.intensity=1+Math.cos(t*2.6)*.35;
      for(const b of P.blocs){ if(b.flash>0){ b.flash=Math.max(0,b.flash-dt*3.2); const e=b.flash*.35; b.mats[0].emissiveIntensity=e; b.mats[1].emissiveIntensity=e; } }
      /* le soleil tourne derrière ma marche */
      if(t>=T.h){ const u=borne((t-T.h)/.5); P.soleil.material.opacity=.85*u; P.soleil.scale.setScalar(.4+.6*sortieRebond(u)); P.soleil.lookAt(P.C.position); P.soleil.rotateZ(t*.35); }
      for(const a of P.autos)if(a===P.monAuto)geste(a,t);
      /* le trophée : la couronne descend du ciel sur mon toit (1er), la médaille apparaît au-dessus de ma voiture (2e, 3e) */
      if(P.couronne){ const K=P.couronne,u=(t-T.h-1.5)/.75;
        if(u>=0){ K.visible=true; K.position.y=K.userData.y+4.5*(1-Math.min(1,u))*(1-Math.min(1,u)); K.rotation.y=t*1.4;
          if(u>=1&&!K.userData.pose){ K.userData.pose=true; dire('couronne',{}); if(!P.silence){ const V=new THREE.Vector3(); K.getWorldPosition(V); fusee(V.x,V.y+.2,V.z,0xfff3b0,6,2.6); P.secousse=.35; } } } }
      if(P.medaille){ const K=P.medaille,u=(t-T.h-1.35)/.5;
        if(u>=0){ K.visible=true; K.scale.setScalar(Math.max(.01,sortieRebond(Math.min(1,u)))); K.rotation.y=Math.sin(t*1.5)*.6; K.position.y=K.userData.y+Math.sin(t*2.2)*.08;
          if(!K.userData.pose){ K.userData.pose=true; dire('medaille',{rang:P.place}); if(!P.silence){ const V=new THREE.Vector3(); K.getWorldPosition(V); fusee(V.x,V.y,V.z+.3,P.place===2?0xeef3ff:0xffb27a,6,2.4); } } } }
      /* les feux d'artifice de la victoire : une gerbe toutes les 0,7 s après mon bloc, puis plus calmes pendant les gains */
      if(P.place===1&&t>=T.h+.5&&t<T.fin-.8&&t-P.fuseeA>(t<T.gains?.7:1.3)){ P.fuseeA=t; const x=(Math.random()-.5)*16; fusee(x,8+Math.random()*4,-4-Math.random()*4,TEINTES[Math.floor(Math.random()*TEINTES.length)]); dire('feu',{x:+(x/8).toFixed(2)}); }
      /* les fontaines d'étincelles de l'argent et du bronze, aux deux coins avant de ma marche */
      if(P.fontT!=null&&t-P.fontT<1.5){ const col=P.place===2?0xdfeaff:0xffa45e,nb=leger()?2:4; fontaine(H.x-1.35,H.h+.05,1.3,col,nb); fontaine(H.x+1.35,H.h+.05,1.3,col,nb); }
      const F=P.feu;
      if(F){ for(let i=0;i<F.n;i++){ if(F.vie[i]<=0){ F.pos[i*3+1]=-99; continue; } F.vie[i]-=dt; F.vit[i*3+1]-=6*dt; F.vit[i*3]*=.985; F.vit[i*3+2]*=.985;
          F.pos[i*3]+=F.vit[i*3]*dt; F.pos[i*3+1]+=F.vit[i*3+1]*dt; F.pos[i*3+2]+=F.vit[i*3+2]*dt; }
        F.pts.geometry.attributes.position.needsUpdate=true; F.pts.geometry.attributes.color.needsUpdate=true; }
      pieces(t,dt); envols(dt);
      if(!P.large&&t>=T.large){ P.large=true; dire('large',{}); P.reste.classList.add('on'); for(const e of P.div.querySelectorAll('.mpEtiq div'))e.classList.add('on'); }
      camera(t);
      P.R.render(P.S,P.C);
      /* les pseudos suivent les voitures (par transform : sans mise en page) */
      const W=P.W||P.div.clientWidth,Hh=P.H||P.div.clientHeight,V=new THREE.Vector3();
      for(const d of P.etiqs){ const a=d._auto; a.getWorldPosition(V); V.y+=(a.userData.haut||1)+(a===P.monAuto?(P.couronne?1.05:P.medaille?2.4:.55):.55); V.project(P.C);
        d.style.transform='translate('+Math.round((V.x+1)/2*W)+'px,'+Math.round((1-V.y)/2*Hh)+'px) translate(-50%,-100%)'; d.style.visibility=V.z<1?'':'hidden'; }
      /* TES GAINS */
      if(P.gDuree>0&&t>=T.gains){ const g=t-T.gains; MULTI.GAINS.pas(g,P.silence);
        if(!P.gVus&&g>=MULTI.GAINS.fin){ P.gVus=true; P.passerEl.textContent=GESTE+' POUR CONTINUER'; } }
      P.silence=false;
      if(t>=Math.min(T.fin,P.finA||1e9))finir();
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
    P.on=false; P.jeton++; cancelAnimationFrame(P.raf); for(const m of P.minuteurs)clearTimeout(m); P.minuteurs=[];
    try{ removeEventListener('resize',taille); removeEventListener('keydown',touche,true); document.removeEventListener('visibilitychange',cachee); }catch(e){}
    /* les gains vus jusqu'au bout (ou posés d'un toucher) : l'écran de fin montre la jauge à sa valeur, sans la rejouer (multi-ecrans.js, E.jaugeFin) */
    try{ if(P.gDuree>0&&P.gVus&&MULTI.GAINS.pil){ P.gainsVus=(PILOTE.dernier&&PILOTE.dernier.t)||0; } }catch(e){}
    const div=P.div; P.div=null;
    if(div){ div.classList.remove('on'); setTimeout(function(){ try{ div.remove(); }catch(e){} },380); }
    rendre(); dire('fin',{});
    if(P.rebatir){ clearTimeout(P.rebatirT); P.rebatirT=setTimeout(P.rendCaisse,400); } /* voir P.rendCaisse */
    const f=P.suite; P.suite=null; if(f)try{ f(); }catch(e){ console.warn('MULTI.PODIUM suite',e); }
  };
  /* un toucher : la cérémonie → droit aux gains ; le comptage → tout à sa valeur ; ensuite → on ferme */
  const passer=function(){
    if(!P.on)return; const now=performance.now(); if(now-P.ouvertA<350||now-(P.tapA||0)<280){ P.refus=Math.round(now-P.ouvertA)+'/'+Math.round(now-(P.tapA||0)); return; } P.tapA=now; P.nPasse++;
    const t=P.t0?(now-P.t0)/1000:0,T=P.T;
    if(P.gDuree>0&&t<T.gains){ P.t0=now-T.gains*1000; P.silence=true; P.titre.classList.add('on'); P.bandes.classList.add('on'); dire('saut',{gains:0}); return; }
    if(P.gDuree>0&&!P.gVus&&MULTI.GAINS.encours(t-T.gains)){ MULTI.GAINS.toutDeSuite(); P.gVus=true; P.finA=t+2.6; P.passerEl.textContent=GESTE+' POUR CONTINUER'; dire('saut',{gains:1}); return; }
    finir();
  };
  /* (24/12/2026) l'app mise de côté pendant la cérémonie : elle reprend où elle en était (l'heure filait : au retour, tout avait défilé et l'écran se fermait) */
  const cachee=function(){ const n=performance.now(); if(document.hidden)P.cacheA=n; else if(P.cacheA){ const d=n-P.cacheA; P.cacheA=0; if(P.t0){ P.t0+=d; P.avant=0; } else P.attA+=d; } };
  /* le podium couvre-t-il tout l'écran ? (boucle-6-hud.js : la scène du jeu, dessous, n'est plus dessinée) */
  P.couvre=function(){ return P.on&&!!P.div&&performance.now()-(P.naitA||0)>450; };
  P.jeton=0;
  const touche=function(e){ if(!P.on)return; if(e.key==='Enter'||e.key===' '||e.key==='Escape'){ e.preventDefault(); e.stopPropagation(); passer(); } };

  /* cl : le classement [{id,pseudo,bot,rang}] ; moi : mon id ; suite : l'écran de fin ; voitures : {rang: index CARS} (les essais) ; gains : les données du panneau (les essais) */
  P.jouer=function(cl,moi,suite,voitures,gains){
    if(P.on){ const f0=P.suite; P.suite=null; finir(); if(f0)try{ f0(); }catch(e){} }
    const L=(cl||[]).slice().sort(function(a,b){ return (a.rang|0)-(b.rang|0); });
    const mien=L.find(function(c){ return c.id===moi; });
    const rg=mien?(mien.rang|0):0,court=(rg===2&&L.length>=3)||(rg===3&&L.length>=4); /* (13/12, DEBUG MULTI 3) jamais pour le dernier (2e sur 2) */
    if(L.length<2||!mien||!(rg===1||court)||typeof THREE==='undefined'){ if(suite)suite(); return false; } /* LE PODIUM : 1er, 2e ou 3e (jamais le dernier) */
    const St=PLACES[rg]; P.place=rg; P.court=court;
    P.T=Object.assign({},St.T); P.T.gains=P.T.large+.4;
    /* ===== LA CÉRÉMONIE SE BÂTIT PAR ÉTAPES (24/12/2026, grande optimisation, Sacha : « il y a des freezes quand on a des récompenses ») =====
       Avant : trois caisses, un contexte 3D, la scène et ses programmes dans UNE tâche, l'image figée tout ce temps. Maintenant le rideau du podium se pose d'abord, puis une étape par
       tâche (ma caisse, chacune des autres, la scène, le reste), et l'horloge part quand la puce a fini ses programmes. */
    const J=++P.jeton; clearTimeout(P.rebatirT); if(P.rebatir)P.rendCaisse(); /* mon podium d'avant n'a pas encore rendu ma caisse */
    try{
      habit(); P.suite=suite||null; P.autos=[]; P.large=false; P.secousse=0; P.fuseeA=0; P.nVu++; P.vraies=0; P.derErreur=''; P.silence=false; P.gVus=false; P.finA=0; P.fontT=null; P.tapA=0; P.t0=0; P.avant=0; P.cacheA=0; P.autos=[]; P.etiqs=[]; P.nb=L.length; P.ms=[];
      const n=L.length,podium=L.filter(function(c){ return (c.rang|0)<=3&&((c.rang|0)<3||n>=3); });
      const caisses={},liste=podium.map(function(c){ const r=c.rang|0; return {rang:r,moi:c.id===moi,voiture:c.id===moi?-1:(voitures&&voitures[r]!=null?voitures[r]:voitureDe(c.id)),habit:c.id===moi||(voitures&&voitures[r]!=null)?null:MULTI.habitDe(c.id)}; }).sort(function(a,b){ return (b.moi?1:0)-(a.moi?1:0); });
      const div=P.div=document.createElement('div'); div.id='muPodium';
      div.style.setProperty('--tc',St.c[0]); div.style.setProperty('--ts',St.c[1]); div.style.setProperty('--tg1',St.c[2]); div.style.setProperty('--tg2',St.c[3]);
      const lettres=MT(St.titre).split('').map(function(ch,k){ return '<i style="--k:'+k+'">'+esc(ch)+'</i>'; }).join('');
      div.innerHTML='<div class="mpHud"><div class="mpBandes"></div><div class="mpTitre"><b>'+lettres+'</b><span></span></div><div class="mpFlash"></div><div class="mpEtiq"></div><div class="mpReste"></div><div class="mpPasser"></div><div class="mpAtt">LE PODIUM<i>.</i><i>.</i><i>.</i></div></div>'; div.className='mpAttend';
      P.titre=div.querySelector('.mpTitre'); P.reste=div.querySelector('.mpReste'); P.bandes=div.querySelector('.mpBandes'); P.passerEl=div.querySelector('.mpPasser');
      P.titre.querySelector('span').textContent=MT(rg===1?'1ER':St.sous)+' '+MT('SUR '+n);
      div.addEventListener('pointerdown',function(e){ e.preventDefault(); e.stopPropagation(); passer(); });
      muLangueSuit(div); document.body.appendChild(div); P.on=true; P.naitA=performance.now(); P.ouvertA=1e15; /* aucun toucher tant que la cérémonie n'est pas partie */
      requestAnimationFrame(function(){ if(P.div===div)div.classList.add('on'); });
      const etapes=liste.map(function(x){ return function(){ batirCaisse(x,caisses); }; });
      etapes.push(function(){ batir(rg); div.insertBefore(P.toile,div.firstChild); });
      etapes.push(function(){
      const etiq=div.querySelector('.mpEtiq'); P.etiqs=[];
      for(const b of P.blocs){
        const c=L.find(function(x){ return (x.rang|0)===b.rang; });
        if(!c||(b.rang===3&&n<3)){ b.existe=false; b.pied.visible=false; continue; }
        b.existe=true;
        const moiCi=c.id===moi; let g=caisses[b.rang];
        if(!g){ let col=0xff3ec8; try{ const cs=MULTI.E&&MULTI.E.couleur?MULTI.E.couleur(c.id):'#ffffff'; col=/^#?f{6}$/i.test(cs)?TEINTES[(b.rang+2)%TEINTES.length]:enHex(cs); }catch(e){} g=caisseSimple(col); }
        const a=poser(g,b.rang===rg?2.8:2.5);
        const pose=new THREE.Group(); pose.position.y=b.h+.04; pose.rotation.y=b.rang===rg?0:(b.x<0?.5:b.x>0?-.5:0); pose.add(a); b.pied.add(pose);
        a.userData.rang=b.rang; P.autos.push(a); if(moiCi)P.monAuto=a;
        const d=document.createElement('div'); d.textContent=moiCi?'TOI':nomDe(c);
        try{ d.style.borderColor=(MULTI.E&&MULTI.E.couleur)?MULTI.E.couleur(c.id):'#fff'; }catch(e){ d.style.borderColor='#fff'; }
        if(moiCi)d.className='moi'; d._auto=a; etiq.appendChild(d); P.etiqs.push(d);
      }
      /* L'ORDRE DE SORTIE : les autres marches de la plus basse à la plus haute, la MIENNE en dernier */
      P.heros=P.blocs.find(function(b){ return b.rang===rg; }); P.heros.heros=true;
      const autres=P.blocs.filter(function(b){ return b.existe&&b!==P.heros; }).sort(function(a,b){ return b.rang-a.rang; });
      if(autres.length>=2){ autres[0].tHaut=P.T.a; autres[1].tHaut=P.T.b; } else if(autres.length===1)autres[0].tHaut=P.T.b;
      P.heros.tHaut=P.T.h; P.ordre=autres.slice(0,2).concat([P.heros]);
      /* le trophée de ma place, posé sur (ou au-dessus de) ma voiture */
      if(P.monAuto){ const hA=P.monAuto.userData.haut||1;
        if(rg===1){ P.couronne=couronne(); P.couronne.visible=false; P.couronne.userData.y=hA+.12; P.couronne.position.y=hA+4.6; P.monAuto.add(P.couronne); }
        else{ P.medaille=medaille(rg); P.medaille.visible=false; P.medaille.userData.y=hA+1.05; P.medaille.position.set(0,hA+1.05,.2); P.medaille.scale.setScalar(.01); P.monAuto.parent.add(P.medaille); } }
      P.reste.innerHTML=L.filter(function(c){ return (c.rang|0)>3; }).map(function(c){ return '<span>'+(c.rang|0)+'E '+esc(nomDe(c))+'</span>'; }).join('');
      /* TES GAINS : le panneau est bâti dès maintenant (caché), la cérémonie dure jusqu'à sa fin */
      P.gDuree=0; try{ if(MULTI.GAINS)P.gDuree=MULTI.GAINS.bati(div,rg,n,gains||null)||0; }catch(e){ P.derErreur='gains : '+(e&&e.message); }
      P.T.fin=P.gDuree>0?P.T.gains+P.gDuree:P.T.large+2.6;
      addEventListener('keydown',touche,true); addEventListener('resize',taille); document.addEventListener('visibilitychange',cachee);
      taille();
      /* (2026-12-13, optimisation multi mobile) les programmes du podium compilés ICI, encore sous l'écran d'avant, et l'horloge de la cérémonie partie à la 1re
         image vraiment dessinée : avant, la compilation tombait dans la 1re image et la cérémonie sautait son début */
      try{ P.R.compile(P.S,P.C); }catch(e){}
      P.attA=performance.now(); P.raf=requestAnimationFrame(image);
      });
      const pas=function(){ if(!P.on||P.jeton!==J)return; const f=etapes.shift(); if(!f)return;
        const m0=performance.now(); try{ f(); }catch(e){ P.derErreur=String(e&&e.message||e); console.warn('MULTI.PODIUM',e); finir(); return; } P.ms.push(Math.round(performance.now()-m0));
        if(etapes.length)P.minuteurs.push(setTimeout(pas,34)); };
      P.minuteurs.push(setTimeout(pas,60));
      return true;
    }catch(e){ P.derErreur=String(e&&e.message||e); console.warn('MULTI.PODIUM',e); P.on=true; finir(); return false; }
  };
  /* (13/12, session DEBUG MULTI) appelée par MULTI.sur.chargement : une nouvelle course part, le podium se referme sans appeler sa suite */
  MULTI.podiumFermer=function(){ clearTimeout(P.puisT); if(P.on){ P.suite=null; finir(); } P.rendCaisse(); };
  /* appelée par MULTI.sur.fin (multi-ecrans.js) */
  MULTI.podiumPuis=function(m,suite){
    const moi=MULTI.moi&&MULTI.moi.id;
    /* (13/12, session DEBUG MULTI) la suite (l'écran de fin) une seule fois : P.jouer l'appelait déjà quand je ne gagne pas, puis on la rappelait ici */
    let faite=false; const une=function(){ if(faite)return; faite=true; if(suite)suite(); };
    if(!m||!m.classement||m.classement.length<2){ une(); return; }
    /* (24/12/2026) ma caisse explose encore (2e ou 3e au couperet) : la partie est soldée d'abord, le podium vient dans une tâche à lui — avant, il se bâtissait par-dessus l'explosion, et
       le solde (missions, sauvegarde, écran de fin) tombait au milieu de la cérémonie */
    try{ if(started&&!gameOver&&mode==='boom')endGame(); }catch(e){ console.warn('MULTI.PODIUM solde',e); }
    clearTimeout(P.puisT); P.puisT=setTimeout(function(){ if(MULTI.on)return; if(!P.jouer(m.classement,moi,une)&&!P.on)une(); },60);
  };

  window.dbgPodium=function(o){
    if(o==='passer'){ P.ouvertA=0; P.tapA=0; passer(); return 'passé'; }
    if(o&&typeof o==='object'){
      const n=Math.max(2,Math.min(8,o.joueurs|0||6)),place=Math.max(1,Math.min(n,o.place|0||1)),noms=['NOVA','KEVINDU93','LILOU_77','MAXRACER','ZORGLUB','PIXELLE','TURBOJO'];
      const cl=[]; let k=0; for(let r=1;r<=n;r++)cl.push(r===place?{id:'moi-essai',pseudo:'TOI',rang:r}:{id:'essai'+r,pseudo:noms[k++%noms.length],rang:r});
      const v={}; if(Array.isArray(o.voitures))o.voitures.forEach(function(x,i){ v[i+1]=x; });
      else{ const ok=[]; for(let i=CARS.length-1;i>=0&&ok.length<3;i--)if(CARS[i]&&!CARS[i].retire&&carFicheOk(CARS[i])&&i!==equippedCar())ok.push(i); let j=0; for(let r=1;r<=3;r++)if(r!==place)v[r]=ok[j++]; } /* sans liste : les dernières caisses de la table */
      /* les gains d'essai : o.gains = un faux jugement (prime, d, c0, p0, c, p, saut, x2, mult, serie, defis…), o.pieces = les pièces de la course, o.banque */
      let G9=null;
      if(o.gains&&MULTI.GAINS){ const d=Object.assign({rang:place,n:n,prime:0,d:0,c0:0,p0:0,c:0,p:0,saut:0,defis:[],t:Date.now()},o.gains),L9=[],pc=+o.pieces||0;
        if(pc>0)L9.push({k:'pieces',t:'PIECES DE LA COURSE',v:pc,ico:1});
        if(d.prime>0)L9.push({k:'prime',t:place===1?'PRIME DE VICTOIRE':'PRIME DU '+place+'E',sous:d.x2?'1ER PODIUM DU JOUR':'',v:d.prime,x2:!!d.x2,med:place,or:1});
        for(const x of d.defis)L9.push({k:'defi',t:'DEFI REUSSI',sous:x.t,v:x.r,vert:1});
        let tot=0; for(const x of L9)tot+=x.v; const bq=+o.banque||Math.max(tot,1234567);
        G9={place:place,n:n,lignes:L9,total:tot,banque:bq,banque0:Math.max(0,bq-tot),pil:d.prive?null:d}; }
      P.essaiFini=0; P.essaiJoue=P.jouer(cl,'moi-essai',function(){ P.essaiFini=performance.now(); },v,G9);
    }
    return {on:P.on,joue:!!P.essaiJoue,place:P.place,vus:P.nVu,passes:P.nPasse,refus:P.refus||'',vraies:P.vraies,blocs:P.blocs?P.blocs.map(function(b){ return {rang:b.rang,y:+b.pied.position.y.toFixed(2),visible:b.pied.visible,existe:!!b.existe,heros:!!b.heros,tHaut:b.tHaut}; }):null,
      autos:P.autos.length,etiquettes:P.div?P.div.querySelectorAll('.mpEtiq div').length:0,trophee:P.couronne?'couronne':P.medaille?'medaille':'',
      pieces:P.pc?{n:P.pc.n,lancees:P.pc.lances}:null,gains:{duree:+(P.gDuree||0).toFixed(2),vus:!!P.gVus,lignes:MULTI.GAINS&&MULTI.GAINS.lignes?MULTI.GAINS.lignes.length:0},
      T:P.T,t:P.tDer?+P.tDer.toFixed(2):0,erreur:P.derErreur,contexte:!!P.R,attente:P.attente|0,etapesMs:P.ms||[],programmes:P.R&&P.R.info.programs?P.R.info.programs.length:0,essaiFini:P.essaiFini||0,
      appels:P.R?P.R.info.render.calls:0,triangles:P.R?P.R.info.render.triangles:0};
  };
})();
