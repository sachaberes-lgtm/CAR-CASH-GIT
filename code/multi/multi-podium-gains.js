/* ===== LE MULTIJOUEUR, LE PODIUM : TES GAINS (2026-12-13, Sacha : « il faut qu'on voit bien l'argent animé, les rangs gagnés animés pour la dopamine […]
   qu'on soit vraiment fier de gagner une place ») =====
   La fin de la cérémonie du podium (multi-podium.js) : par-dessus le plan large, un panneau qui COMPTE ce que la course a rapporté, ligne après ligne —
   les pièces de la course, la prime de la place (« ×2 » tamponné au 1er podium du jour : le chiffre compte jusqu'à la moitié, le tampon tombe, il double),
   les défis remplis, le total — puis les PIÈCES S'ENVOLENT dans la BANQUE, qui monte à chaque pièce qui arrive ; enfin LES POINTS DE PILOTE : le blason de ma
   classe et son rail qui se remplit (la SÉRIE de victoires tamponnée d'abord : « +15 » devient « +30 »), et la MONTÉE DE CLASSE en grand (rayons, blason neuf).
   Aux couleurs de la place : OR (1er), ARGENT (2e), BRONZE (3e).
   · Tout suit l'horloge du podium : G.bati(racine,place,n) prépare le panneau et rend sa durée ; G.pas(g) le joue (g = secondes depuis son ouverture) ;
     G.toutDeSuite() pose l'état final sans un bruit (un toucher pendant le comptage) ; G.rendre() défait tout.
   · Rien ne sonne ici : chaque étape est annoncée par MULTI.appel('podium',{etape,…}) — 'gains', 'compte' {k,ms,v}, 'x2', 'encaisse' {k,v}, 'envol' {n,ms},
     'piece' {i,n}, 'points' {ms,d}, 'serie' {m}, 'classe' {c,surcl}, 'descente' — que multi-sons.js écoute.
   · Léger : des transform et des opacités (le compositeur), UN nœud de texte par compteur, réécrit seulement quand le chiffre change ; les pièces volent par
     Element.animate (sans image JS) ; sur ALLEGE (vrai téléphone, ?tel=1) moitié moins de pièces. Rien n'est construit hors du podium.
   · Les données : PILOTE.dernier (multi-recompenses.js : prime, ×2 du jour, défis, points, série, montée) et les pièces versées par la fin de partie
     (commitExploits._vire), seulement si elles sont déjà versées (la partie est finie). Salle privée : les pièces seules.
   · La maquette maquettes/survivant/podium-gains.html charge CE fichier tel quel (MULTI, PILOTE bouchés). */
MULTI.GAINS={racine:null,el:null,lignes:[],fin:0,duree:0,etat:null};
(function(){
  const G=MULTI.GAINS;
  const CL=['E','D','C','B','A','S'],COUL_CL={E:'#d08a4e',D:'#c9d3e6',C:'#ffd75e',B:'#7fe3ff',A:'#a45cff',S:'#ff7a2e'};
  /* les couleurs de la place : [principale, sombre, lueur] */
  const THEME={1:['#ffd75e','#8a4a00','rgba(255,190,40,.55)'],2:['#e6ecff','#3a4566','rgba(160,220,255,.5)'],3:['#ffb27a','#6a2c08','rgba(255,140,70,.5)'],0:['#00eaff','#0a3a55','rgba(0,234,255,.4)']};
  const leger=function(){ try{ return !!ALLEGE; }catch(e){ return false; } };
  const dire=function(etape,o){ try{ MULTI.appel('podium',Object.assign({etape:etape},o||{})); }catch(e){} };
  const euros=function(n){ return '€ '+String(Math.max(0,Math.round(n))).replace(/\B(?=(\d{3})+$)/g,' '); }; /* (25/12/2026) le symbole DEVANT, comme partout ailleurs dans le jeu (« € 1 500 ») ; l'anglais (€1,500) se fait dans multi-langue.js, qui lit CETTE forme */
  const esc=function(s){ return String(s).replace(/[&<>"']/g,function(c){ return '&#'+c.charCodeAt(0)+';'; }); };
  const borne=function(u){ return u<0?0:u>1?1:u; };
  const sortie=function(u){ u=borne(u); return 1-Math.pow(1-u,3); };
  const blason=function(c,t){ try{ return MULTI.blason(c,t); }catch(e){ return '<i class="muBl muBl'+c+'"></i>'; } };
  /* la pièce en pixels (8 x 8), une seule image pour toutes */
  const PIECE=(function(){
    const g=['..1111..','.122221.','12233221','12332321','12333221','12322221','.122221.','..1111..'],c={1:'#7a4a00',2:'#ffc93a',3:'#fff3b0'};
    let r=''; g.forEach(function(l,y){ for(let x=0;x<8;x++){ const k=l[x]; if(k!=='.')r+='<rect x="'+x+'" y="'+y+'" width="1.02" height="1.02" fill="'+c[k]+'"/>'; } });
    return 'url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" shape-rendering="crispEdges">'+r+'</svg>')+'")';
  })();

  G.css=function(){
    return '#muPodium .mpG{--pc:#ffd75e;--pf:#8a4a00;--pg:rgba(255,190,40,.55);position:absolute;right:calc(3.5vw + env(safe-area-inset-right,0px));top:50%;width:min(46vw,440px);'+
      'box-sizing:border-box;padding:clamp(8px,2.4vmin,16px) clamp(10px,2.8vmin,18px);border-radius:14px;background:linear-gradient(#1c2754f2,#0f1638f2);'+
      'border:3px solid var(--pc);box-shadow:0 0 0 3px #07051a,0 8px 0 3px #07051a,0 0 34px var(--pg);pointer-events:none;'+
      'opacity:0;transform:translate(0,-50%) translateX(118%);transition:transform .55s cubic-bezier(.2,1.35,.4,1),opacity .25s}'+
      '#muPodium .mpG.on{opacity:1;transform:translate(0,-50%)}'+
      '#muPodium .mpG.calme{filter:brightness(.45);transition:filter .3s}'+
      '#muPodium .mpGh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:clamp(6px,1.6vmin,10px);font-size:clamp(8px,2.2vmin,12px);color:#aab4d8}'+
      '#muPodium .mpGh>span:first-child{color:var(--pc);letter-spacing:.08em}'+
      '#muPodium .mpBq{display:inline-flex;align-items:center;gap:6px;padding:4px 8px;border-radius:8px;background:#07051acc;border:2px solid #3b347a;color:#fff;white-space:nowrap}'+
      '#muPodium .mpBq b{font-weight:400;font-size:clamp(9px,2.5vmin,14px);color:#ffd75e}'+
      '#muPodium .mpCo,#muPodium .mpPc{display:inline-block;width:clamp(12px,3vmin,18px);height:clamp(12px,3vmin,18px);background:'+PIECE+' center/100% 100% no-repeat;image-rendering:pixelated;flex:none}'+
      '#muPodium .mpPc{position:absolute;left:0;top:0;width:clamp(14px,3.6vmin,22px);height:clamp(14px,3.6vmin,22px);will-change:transform;z-index:3;filter:drop-shadow(0 0 6px #ffcc33)}'+
      '#muPodium .mpGl{position:relative;display:flex;align-items:center;gap:8px;padding:clamp(4px,1.2vmin,7px) 0;border-top:2px solid #2a2f5c;opacity:0;transform:translateX(30px);'+
      'transition:opacity .2s,transform .35s cubic-bezier(.2,1.4,.4,1)}'+
      '#muPodium .mpGl.on{opacity:1;transform:none}'+
      '#muPodium .mpGt{flex:1;min-width:0;font-size:clamp(7px,2vmin,11px);color:#d8def5;line-height:1.35}'+
      '#muPodium .mpGt small{display:block;font-size:.8em;color:#8a93b8}'+
      '#muPodium .mpGv{font-weight:400;font-size:clamp(11px,3.4vmin,20px);color:#fff;white-space:nowrap;text-shadow:0 2px 0 #07051a}'+
      '#muPodium .mpGl.mpOr .mpGv{color:var(--pc);text-shadow:0 2px 0 var(--pf),0 0 14px var(--pg)}'+
      '#muPodium .mpGl.mpVert .mpGv{color:#5ee37a}'+
      '#muPodium .mpGl.mpTot{border-top:3px solid var(--pc);margin-top:2px}'+
      '#muPodium .mpGl.mpTot .mpGt{color:var(--pc);font-size:clamp(8px,2.3vmin,13px)}'+
      '#muPodium .mpGl.mpTot .mpGv{font-size:clamp(13px,4.2vmin,26px);color:var(--pc);text-shadow:0 3px 0 var(--pf),0 0 18px var(--pg)}'+
      '#muPodium .mpGv.tape{animation:mpTape .32s cubic-bezier(.2,1.8,.4,1)}'+
      '@keyframes mpTape{0%{transform:scale(1.55)}100%{transform:scale(1)}}'+
      '#muPodium .mpMed{flex:none;display:inline-flex;align-items:center;justify-content:center;width:clamp(16px,4vmin,24px);height:clamp(16px,4vmin,24px);border-radius:50%;'+
      'background:radial-gradient(circle at 35% 30%,#fff 0 12%,var(--pc) 13% 62%,var(--pf) 63%);color:var(--pf);font-size:clamp(8px,2vmin,11px);box-shadow:0 0 0 2px #07051a}'+
      '#muPodium .mpX2{flex:none;font-style:normal;font-size:clamp(10px,3vmin,17px);color:#fff;background:#ff3ec8;padding:3px 7px;border-radius:7px;'+
      'border:2px solid #fff;box-shadow:0 3px 0 #6b0a4e;opacity:0;transform:scale(3) rotate(-14deg)}'+
      '#muPodium .mpX2.on{opacity:1;transform:rotate(-8deg);transition:opacity .08s,transform .26s cubic-bezier(.2,1.8,.4,1)}'+
      '#muPodium .mpGp{display:flex;align-items:center;gap:clamp(6px,1.6vmin,10px);margin-top:clamp(6px,1.6vmin,10px);padding-top:clamp(6px,1.6vmin,10px);border-top:3px solid #2a2f5c;'+
      'opacity:0;transform:translateY(14px);transition:opacity .25s,transform .35s cubic-bezier(.2,1.4,.4,1)}'+
      '#muPodium .mpGp.on{opacity:1;transform:none}'+
      '#muPodium .mpGp .muBl{flex:none}'+
      '#muPodium .mpRm{flex:1;min-width:0}'+
      '#muPodium .mpRh{display:flex;justify-content:space-between;align-items:baseline;gap:6px;font-size:clamp(7px,1.9vmin,11px);color:#aab4d8;margin-bottom:5px}'+
      '#muPodium .mpRh b{font-weight:400;font-size:clamp(10px,3vmin,17px);color:#5ee37a;text-shadow:0 2px 0 #07051a}'+
      '#muPodium .mpRh b.moins{color:#ff4a64}'+
      '#muPodium .mpRail{position:relative;height:clamp(9px,2.4vmin,14px);border-radius:7px;background:#07051a;border:2px solid #3b347a;overflow:hidden}'+
      '#muPodium .mpRail i{position:absolute;left:0;top:0;bottom:0;width:100%;transform-origin:0 50%;transform:scaleX(0)}'+
      '#muPodium .mpRf{background:#d08a4e;z-index:1}'+
      '#muPodium .mpRv{background:#5ee37a;box-shadow:0 0 10px #5ee37a}'+
      '#muPodium .mpRz{left:75%!important;width:2px!important;transform:none!important;background:#ffffff55}'+
      '#muPodium .mpRail.flash{animation:mpRf .5s}'+
      '@keyframes mpRf{0%,40%{box-shadow:0 0 0 2px #fff,0 0 24px #fff}100%{box-shadow:none}}'+
      '#muPodium .mpSe{display:inline-block;margin-top:5px;font-size:clamp(7px,1.9vmin,11px);color:#ffd75e;opacity:0;transform:scale(2.4) rotate(-6deg)}'+
      '#muPodium .mpSe.on{opacity:1;transform:none;transition:opacity .08s,transform .26s cubic-bezier(.2,1.8,.4,1)}'+
      '#muPodium .mpCl{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;pointer-events:none;opacity:0;z-index:4}'+
      '#muPodium .mpCl.on{animation:mpClV 1.85s ease both}'+
      '@keyframes mpClV{0%{opacity:0}8%,82%{opacity:1}100%{opacity:0}}'+
      '#muPodium .mpCl:before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#07051a66 0,#07051aee 70%)}'+
      '#muPodium .mpClR{position:absolute;left:50%;top:50%;width:100vmax;height:100vmax;margin:-50vmax 0 0 -50vmax;opacity:.32;'+
      'background:repeating-conic-gradient(from 0deg,var(--cl) 0 5deg,transparent 5deg 18deg);-webkit-mask:radial-gradient(circle,#000 0,#0000 69%);mask:radial-gradient(circle,#000 0,#0000 69%)}'+
      '#muPodium .mpCl.on .mpClR{animation:mpTourne 6s linear infinite}'+
      '@keyframes mpTourne{to{transform:rotate(360deg)}}'+
      '#muPodium .mpClB{position:relative;line-height:0;transform:scale(0)}'+
      '#muPodium .mpCl.on .mpClB{animation:mpClB .55s .08s cubic-bezier(.2,1.7,.4,1) both}'+
      '@keyframes mpClB{0%{transform:scale(0) rotate(-25deg)}100%{transform:scale(1) rotate(0)}}'+
      '#muPodium .mpClT{position:relative;text-align:center;font-size:clamp(18px,6vmin,40px);color:var(--cl);text-shadow:0 4px 0 #07051a,0 0 24px var(--cl);opacity:0}'+
      '#muPodium .mpClT small{display:block;font-size:.45em;color:#fff;margin-bottom:8px}'+
      '#muPodium .mpCl.on .mpClT{animation:mpClT .4s .35s cubic-bezier(.2,1.7,.4,1) both}'+
      '@keyframes mpClT{0%{opacity:0;transform:scale(2.2)}100%{opacity:1;transform:none}}'+
      '#muPodium.mpGainsOn .mpReste{opacity:0!important}'+
      '#muPodium .mpTitre{transition:opacity .12s,right .5s ease,transform .5s ease;transform-origin:50% 0}'+
      '#muPodium.mpGainsOn .mpTitre{right:44%;transform:scale(.7)}'+
      '@media (orientation:portrait){'+
        '#muPodium .mpG{left:calc(12px + env(safe-area-inset-left,0px));right:calc(12px + env(safe-area-inset-right,0px));width:auto;top:auto;bottom:calc(4% + env(safe-area-inset-bottom,0px));transform:translateY(125%)}'+
        '#muPodium .mpG.on{transform:none}'+
        '#muPodium.mpGainsOn .mpTitre{right:0;transform:scale(.8)}'+
      '}';
  };

  /* les blasons de classe (multi-classes.js) ne sont peints que sous #multi : leurs images et leur style de base, recopiés pour #muPodium */
  G.cssBlasons=function(){
    try{ MULTI.blason('E',1); }catch(e){}
    let css='#muPodium .muBl{--bt:2;display:inline-block;width:calc(21px * var(--bt));height:calc(24px * var(--bt));font-style:normal;line-height:0;background-repeat:no-repeat;background-size:400% 100%;background-position:0 0;image-rendering:pixelated}'+
      '#muPodium .muBlS{animation:muBlF .48s steps(1) infinite}#muPodium .muBlA{animation:muBlF 1.6s steps(1) infinite}#muPodium .muBlB{animation:muBlE 3.2s steps(1) infinite}';
    const s=document.getElementById('muBlasons'); if(s)css+=s.textContent.split('#multi ').join('#muPodium ');
    return css;
  };
  /* ce que la course a rapporté, lu une fois à l'ouverture du panneau */
  G.lire=function(place,n){
    let d=null; try{ d=PILOTE.dernier; }catch(e){}
    if(d&&(d.rang!==place||(n&&d.n!==n)||!(Date.now()-(d.t||0)<600000)))d=null; /* pas le jugement de CETTE course */
    let pieces=0,plafond=false;
    try{ const fini=typeof started==='undefined'||!started||gameOver;
      if(fini&&typeof commitExploits==='function'&&typeof commitExploits._vire==='number'){ pieces=Math.max(0,Math.round(commitExploits._vire)); plafond=typeof commitExploits._brut==='number'&&commitExploits._brut>commitExploits._vire+.5; } }catch(e){}
    const L=[];
    if(pieces>0)L.push({k:'pieces',t:'PIECES DE LA COURSE',sous:plafond?'PLAFOND ATTEINT':'',v:pieces,ico:1});
    if(d&&!d.prive){
      if(d.prime>0)L.push({k:'prime',t:place===1?'PRIME DE VICTOIRE':'PRIME DU '+place+'E',sous:d.x2?'1ER PODIUM DU JOUR':(d.cS>d.c0?'PRIME DE LA CLASSE '+CL[d.cS]:''),v:d.prime,x2:!!d.x2,med:place,or:1});
      if(d.survie>0)L.push({k:'survie',t:'PRIME DE SURVIE',v:d.survie,or:1});
      for(const x of d.defis||[])L.push({k:'defi',t:'DEFI REUSSI',sous:x.t,v:x.r,vert:1});
    }
    let tot=0; for(const x of L)tot+=x.v;
    let bq=0; try{ bq=Math.max(0,+bank()||0); }catch(e){ try{ bq=Math.max(0,+SAVE.d.bank||0); }catch(e2){} }
    return {place:place,n:n,lignes:L,total:tot,banque:bq,banque0:Math.max(0,bq-tot),pil:(d&&!d.prive)?d:null};
  };

  /* le panneau : construit, caché, avec SON horaire (g en secondes) ; rend la durée totale */
  G.bati=function(racine,place,n,donnees){
    G.rendre();
    const D=G.etat=donnees||G.lire(place,n),th=THEME[place]||THEME[0],L=D.lignes;
    if(!L.length&&!D.pil)return 0;
    const el=G.el=document.createElement('div'); el.className='mpG';
    el.style.setProperty('--pc',th[0]); el.style.setProperty('--pf',th[1]); el.style.setProperty('--pg',th[2]);
    let h='<div class="mpGh"><span>TES GAINS</span><span class="mpBq"><i class="mpCo"></i><b>'+euros(D.banque0)+'</b></span></div>';
    L.forEach(function(x,i){
      h+='<div class="mpGl'+(x.or?' mpOr':'')+(x.vert?' mpVert':'')+'" data-i="'+i+'">'+(x.med?'<i class="mpMed">'+x.med+'</i>':x.ico?'<i class="mpCo"></i>':'')+
        '<span class="mpGt">'+esc(x.t)+(x.sous?'<small>'+esc(x.sous)+'</small>':'')+'</span>'+(x.x2?'<em class="mpX2">×2</em>':'')+'<b class="mpGv">+€ 0</b></div>';
    });
    const avecTot=L.length>=2;
    if(avecTot)h+='<div class="mpGl mpTot"><span class="mpGt">TOTAL</span><b class="mpGv">+€ 0</b></div>';
    const P=D.pil;
    if(P){
      const c0=Math.max(0,Math.min(5,P.c0|0));
      h+='<div class="mpGp"><span class="mpGb">'+blason(CL[c0],2)+'</span><div class="mpRm"><div class="mpRh"><span class="mpRn">CLASSE '+CL[c0]+'</span><b>+0</b></div>'+
        '<div class="mpRail"><i class="mpRf"></i><i class="mpRv"></i><i class="mpRz"></i></div><span class="mpSe"></span></div></div>';
    }
    el.innerHTML=h;
    const cl=document.createElement('div'); cl.className='mpCl'; cl.innerHTML='<div class="mpClR"></div><div class="mpClB"></div><div class="mpClT"></div>';
    racine.appendChild(el); racine.appendChild(cl); G.racine=racine; G.clEl=cl;
    G.bq=el.querySelector('.mpBq b'); G.bqBoite=el.querySelector('.mpBq');
    /* L'HORAIRE (secondes depuis l'ouverture) : chaque ligne entre et compte, la prime « ×2 » compte à moitié puis double, le total, l'envol, les points */
    const A=G.actes=[]; let g=.45;
    const lignes=el.querySelectorAll('.mpGl');
    L.forEach(function(x,i){
      const n9=lignes[i],v=n9.querySelector('.mpGv'),o={n:n9,v:v,de:0,a:x.v,t0:g,x:x};
      if(x.x2){ o.t1=g+.5; o.mi=x.v/2; o.tX=g+.68; o.t2=g+.98; A.push({t:g,f:function(s){ n9.classList.add('on'); if(!s)dire('compte',{k:i,ms:500,v:x.v/2}); }});
        A.push({t:o.tX,f:function(s){ const e=n9.querySelector('.mpX2'); if(e)e.classList.add('on'); if(!s)dire('x2',{}); }});
        A.push({t:o.t2,f:function(s){ v.classList.remove('tape'); if(!s){ void v.offsetWidth; v.classList.add('tape'); dire('encaisse',{k:i,v:x.v,gros:1}); } }}); g+=1.15; }
      else{ o.t1=g+.6; A.push({t:g,f:function(s){ n9.classList.add('on'); if(!s)dire('compte',{k:i,ms:600,v:x.v}); }});
        A.push({t:o.t1,f:function(s){ v.classList.remove('tape'); if(!s){ void v.offsetWidth; v.classList.add('tape'); dire('encaisse',{k:i,v:x.v,gros:x.k==='prime'?1:0}); } }}); g+=.8; }
      G.lignes.push(o);
    });
    if(avecTot){ const n9=el.querySelector('.mpTot'),v=n9.querySelector('.mpGv'),o={n:n9,v:v,de:0,a:D.total,t0:g,t1:g+.5,x:{v:D.total}};
      A.push({t:g,f:function(s){ n9.classList.add('on'); if(!s)dire('compte',{k:'total',ms:500,v:D.total}); }});
      A.push({t:o.t1,f:function(s){ v.classList.remove('tape'); if(!s){ void v.offsetWidth; v.classList.add('tape'); dire('encaisse',{k:'total',v:D.total,gros:1}); } }});
      G.lignes.push(o); g+=.7; }
    /* l'envol : les pièces quittent le dernier chiffre et tombent dans la banque, qui monte à chaque arrivée */
    G.env=null;
    if(L.length&&D.total>0){
      const nP=leger()?7:14,pas=.05,vol=.55;
      G.env={t0:g,n:nP,pas:pas,vol:vol,arr:[],fait:0};
      A.push({t:g,f:function(s){ if(!s){ G.envole(); dire('envol',{n:nP,ms:Math.round((vol+nP*pas)*1000)}); } }});
      for(let k=0;k<nP;k++)(function(k){ A.push({t:g+vol+k*pas,f:function(s){ G.env.fait=k+1; if(!s){ if(G.bqBoite&&G.bqBoite.animate)G.bqBoite.animate([{transform:'scale(1.18)'},{transform:'scale(1)'}],{duration:170,easing:'ease-out'}); dire('piece',{i:k,n:nP}); } }}); })(k);
      g+=vol+nP*pas+.3;
    }
    G.tBq0=G.env?G.env.t0+G.env.vol:0; G.tBq1=G.env?G.env.t0+G.env.vol+G.env.n*G.env.pas:0;
    /* les points de pilote */
    G.pil=null;
    if(P){
      const M=(function(){ try{ return PILOTE.MONTEE||100; }catch(e){ return 100; } })(),c0=Math.max(0,Math.min(5,P.c0|0)),c=Math.max(0,Math.min(5,P.c|0)),S0=c0>=5;
      const Q=G.pil={t0:g,M:M,c0:c0,c:c,p0:Math.max(0,P.p0|0),p:Math.max(0,P.p|0),d:P.d|0,base:P.base==null?(P.d|0):P.base|0,mult:+P.mult||1,serie:P.serie|0,saut:P.saut|0,surcl:!!P.surclasse,S0:S0,
        n:el.querySelector('.mpGp'),rf:el.querySelector('.mpRf'),rv:el.querySelector('.mpRv'),rail:el.querySelector('.mpRail'),dv:el.querySelector('.mpRh b'),rn:el.querySelector('.mpRn'),gb:el.querySelector('.mpGb'),se:el.querySelector('.mpSe')};
      Q.rf.style.background=COUL_CL[CL[c0]];
      A.push({t:g,f:function(){ Q.n.classList.add('on'); }});
      let t=g+.3;
      Q.tD0=t; Q.dAff0=(Q.mult>1&&Q.base>0)?Q.base:Q.d;  /* le chiffre affiché d'abord : la base (avant le multiplicateur de la série) */
      if(Q.mult>1&&Q.base>0){ Q.tSe=t+.4; A.push({t:Q.tSe,f:function(s){ Q.se.textContent='SERIE '+Q.serie+' · POINTS ×'+String(Q.mult).replace('.',','); Q.se.classList.add('on'); if(!s)dire('serie',{m:Q.mult}); }}); t+=.65; }
      Q.tR0=t; Q.dur=Q.saut===1?.85:Q.saut===-1?.9:1.05;
      A.push({t:t,f:function(s){ if(!s)dire('points',{ms:Math.round(Q.dur*1000),d:Q.d}); }});
      t+=Q.dur;
      if(Q.saut===1){
        Q.tC=t; A.push({t:t,f:function(s){ G.monte(s); }});
        Q.tR1=t+1.75; t+=1.75+.6; Q.dur2=.6;
      }else if(Q.saut===-1){ Q.tC=t; A.push({t:t,f:function(s){ G.change(); if(!s)dire('descente',{c:Q.c}); }}); t+=.4; }
      g=t+.2;
    }
    A.sort(function(a,b){ return a.t-b.t; }); G.iA=0;
    G.fin=g; G.duree=g+1.4; /* on laisse le tout à l'écran un moment avant de fermer */
    return G.duree;
  };

  /* la montée de classe : le rail plein flashe, le blason neuf en grand au milieu, puis le rail repart dans la classe neuve */
  G.change=function(){
    const Q=G.pil; if(!Q)return;
    Q.gb.innerHTML=blason(CL[Q.c],2); Q.rn.textContent='CLASSE '+CL[Q.c]+(Q.saut===1?' !':''); Q.rf.style.background=COUL_CL[CL[Q.c]];
  };
  G.monte=function(silence){
    const Q=G.pil; if(!Q)return;
    Q.rail.classList.remove('flash'); void Q.rail.offsetWidth; Q.rail.classList.add('flash');
    G.change();
    if(silence)return;
    const C=G.clEl,cl=CL[Q.c];
    C.style.setProperty('--cl',COUL_CL[cl]);
    C.querySelector('.mpClB').innerHTML=blason(cl,6);
    C.querySelector('.mpClT').innerHTML=(Q.surcl?'<small>TROP FORT POUR TA CLASSE !</small>':'<small>MONTEE DE CLASSE</small>')+'CLASSE '+cl+' !';
    C.classList.remove('on'); void C.offsetWidth; C.classList.add('on');
    if(G.el)G.el.classList.add('calme'); clearTimeout(G.clT); G.clT=setTimeout(function(){ if(G.el)G.el.classList.remove('calme'); },1650);
    dire('classe',{c:Q.c,surcl:Q.surcl});
  };

  /* les pièces qui volent du total (ou de la dernière ligne) vers la banque */
  G.envole=function(){
    const R=G.racine,E=G.env; if(!R||!E||!G.lignes.length||!G.bq)return;
    const src=G.lignes[G.lignes.length-1].v,rr=R.getBoundingClientRect(),a=src.getBoundingClientRect(),b=G.bqBoite.querySelector('.mpCo').getBoundingClientRect();
    if(!(a.width>0)||!(b.width>0))return;
    const x0=a.left+a.width*.55-rr.left,y0=a.top+a.height*.5-rr.top,x1=b.left+b.width/2-rr.left,y1=b.top+b.height/2-rr.top;
    E.els=[];
    for(let k=0;k<E.n;k++){
      const p=document.createElement('i'); p.className='mpPc'; R.appendChild(p); E.els.push(p);
      if(!p.animate){ p.remove(); continue; }
      const dx=(Math.random()-.5)*90,dy=-40-Math.random()*70,sz=p.offsetWidth||16,o=-sz/2;
      const k0='translate('+(x0+o)+'px,'+(y0+o)+'px) scale(.5) rotate(0deg)',km='translate('+((x0+x1)/2+dx+o)+'px,'+(Math.min(y0,y1)+dy+o)+'px) scale(1.35) rotate(200deg)',k1='translate('+(x1+o)+'px,'+(y1+o)+'px) scale(.55) rotate(360deg)';
      const an=p.animate([{transform:k0,opacity:0},{transform:k0,opacity:1,offset:.05},{transform:km,opacity:1,offset:.5},{transform:k1,opacity:1,offset:.97},{transform:k1,opacity:0}],
        {duration:E.vol*1000,delay:k*E.pas*1000,easing:'cubic-bezier(.45,.05,.55,.95)',fill:'both'});
      an.onfinish=function(){ try{ p.remove(); }catch(e){} };
    }
  };

  /* une image : g = secondes depuis l'ouverture du panneau */
  G.pas=function(g,silence){
    if(!G.el)return;
    if(g>=0&&!G.el.classList.contains('on')){ G.el.classList.add('on'); if(G.racine)G.racine.classList.add('mpGainsOn'); if(!silence)dire('gains',{place:G.etat&&G.etat.place}); }
    const A=G.actes; while(G.iA<A.length&&A[G.iA].t<=g){ try{ A[G.iA].f(!!silence); }catch(e){} G.iA++; }
    /* les compteurs */
    for(const o of G.lignes){
      if(g<o.t0)continue; let v;
      if(o.mi!=null)v=g<o.tX?o.mi*sortie((g-o.t0)/(o.t1-o.t0)):o.mi+(o.a-o.mi)*sortie((g-o.tX)/(o.t2-o.tX));
      else v=o.a*sortie((g-o.t0)/(o.t1-o.t0));
      const s='+'+euros(v); if(o.s!==s){ o.s=s; o.v.textContent=s; }
    }
    if(G.bq&&G.etat){ const D=G.etat,u=G.env?borne((g-G.tBq0)/Math.max(.05,G.tBq1-G.tBq0)):(g>0?1:0),s=euros(D.banque0+(D.banque-D.banque0)*u); if(G.bqS!==s){ G.bqS=s; G.bq.textContent=s; } }
    /* le rail des points */
    const Q=G.pil; if(Q&&g>=Q.t0){
      const pc=function(v){ return Math.max(0,Math.min(1,v/Q.M)); };
      let dA=Q.dAff0; if(Q.tSe!=null&&g>=Q.tSe+.1)dA=Q.d;
      const dS=(dA>0?'+':dA<0?'−':'')+(dA?Math.abs(dA):'0')+' PTS'; if(Q.dS!==dS){ Q.dS=dS; Q.dv.textContent=dS; Q.dv.className=dA<0?'moins':''; }
      let base,fin;
      if(Q.S0){ /* en S : pas de rail à remplir, le chiffre seul monte (le classement) */ base=1; fin=1; }
      else if(Q.saut===1){
        if(Q.tC==null||g<Q.tC){ const u=sortie((g-Q.tR0)/Q.dur); base=pc(Q.p0); fin=pc(Q.p0+(Q.M-Q.p0)*u); }
        else if(g<Q.tR1){ base=0; fin=0; } /* la classe neuve : le rail repart de zéro, sous le blason en grand */
        else{ const u=sortie((g-Q.tR1)/Q.dur2); base=0; fin=pc(Q.p*u); }
      }else if(Q.saut===-1){ const u=sortie((g-Q.tR0)/Q.dur); if(Q.tC!=null&&g>=Q.tC){ base=pc(Q.p); fin=base; } else { base=pc(Q.p0*(1-u)); fin=base; } }
      else{ const u=g<Q.tR0?0:sortie((g-Q.tR0)/Q.dur),a=Q.p0,b=Q.p; if(b>=a){ base=pc(a); fin=pc(a+(b-a)*u); } else { base=pc(a+(b-a)*u); fin=base; } }
      const k=(base.toFixed(3))+'|'+(fin.toFixed(3));
      if(Q.k!==k){ Q.k=k; Q.rf.style.transform='scaleX('+base+')'; Q.rv.style.transform='scaleX('+fin+')'; }
    }
  };
  /* un toucher pendant le comptage : tout à sa valeur finale, sans un bruit */
  G.toutDeSuite=function(){
    if(!G.el)return;
    if(G.env&&G.env.els)for(const p of G.env.els)try{ p.getAnimations&&p.getAnimations().forEach(function(a){ a.cancel(); }); p.remove(); }catch(e){}
    if(G.clEl)G.clEl.classList.remove('on'); if(G.el)G.el.classList.remove('calme');
    G.pas(G.fin+5,true);
  };
  G.encours=function(g){ return !!G.el&&g<G.fin; };
  G.rendre=function(){
    clearTimeout(G.clT);
    try{ if(G.env&&G.env.els)for(const p of G.env.els)p.remove(); }catch(e){}
    try{ if(G.el)G.el.remove(); if(G.clEl)G.clEl.remove(); }catch(e){}
    G.el=null; G.clEl=null; G.racine=null; G.lignes=[]; G.actes=[]; G.iA=0; G.env=null; G.pil=null; G.bq=null; G.bqBoite=null; G.bqS=''; G.etat=null; G.fin=0; G.duree=0;
  };
})();
