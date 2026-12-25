/* (24/12/2026) SONDE DE COURSE — CC BANC seulement, `sondecourse=1` : une ligne par seconde (images, pire, travail JS, chaleur, DPR, qualité, nombre d'appels), une photo de la 3D de temps en temps, les erreurs de shader. */
(function(){if(!/[?&]sondecourse=1/.test(location.search))return;/* une sauvegarde de banc (CC BANC a la sienne), sans aucun son, déjà passée par l'accueil */
  try{var s9=JSON.parse(localStorage.getItem('cashcarSave')||'{}');s9.sfx=false;s9.mus=false;s9.vox=false;s9.tuto=1;s9.permis=1;s9.facile=1;s9.lang='fr';s9.v=s9.v||2;s9.plq=s9.plq||{m:0,x:'BANC 01',ok:1};localStorage.setItem('cashcarSave',JSON.stringify(s9));localStorage.setItem('cashcarMultiRegles','1');}catch(e){}
  try{var AC=window.AudioContext||window.webkitAudioContext;if(AC)AC.prototype.resume=function(){return Promise.resolve();};HTMLMediaElement.prototype.play=function(){return Promise.resolve();};}catch(e){}
  var q=function(k,d){var m=new RegExp('[?&]'+k+'=([\\w.]+)').exec(location.search);return m?m[1]:d;};
  var dit=function(o){try{console.log('SDEM '+JSON.stringify(o));}catch(e){}},pn=performance.now.bind(performance);
  var ce=console.error;console.error=function(){try{dit({ev:'cerr',m:Array.prototype.map.call(arguments,String).join(' ').slice(0,300)});}catch(e){}return ce.apply(console,arguments);};
  addEventListener('unhandledrejection',function(e){dit({ev:'rejet',m:String(e.reason&&e.reason.stack||e.reason).slice(0,300)});});
  var raf=window.requestAnimationFrame.bind(window),l=pn(),n=0,pire=0,gros=0,d0=pn(),js=0,L=0;
  /* (24/12/2026, session fluidité) L'IMAGE EN RETARD — `sdtard=1` : pour chaque tic d'écran en retard (plus de 27 ms entre deux débuts de rappel), ce que faisait le fil principal pendant le trou. Un battement de
     4 ms dit s'il était libre (`tr` = plus long trou entre deux battements, `to` = où il commence après la fin du script du tic d'avant) ; `T` = les minuteries et messages de plus de 2 ms ; `gc` = un
     ramassage de mémoire est passé (une référence faible vidée) ; `lag` = retard entre l'heure de l'écran et l'arrivée du rappel ; `dj` = le tic d'avant avait dessiné, `jp` son script. Rien ne s'imprime en
     course : tout est gardé et sort toutes les `sdtardp` secondes (20), avec le compte des tics et des ramassages, retards et tics à l'heure séparés. `sdbat=0` : sans le battement. */
  var TARD=null;if(/[?&]sdtard=1/.test(location.search))(function(){
    var Tq=[],Rt=[],L9=[],bat=pn(),tr=0,ta=0,nb=0,wr=null,gcA=0,der=0,finJ=0,jp=0,dj=0,dF=pn(),der9=0,K={n:0,tard:0,gc:0,gcT:0,dt:0,tache:0,tacheN:0},per9=(+q('sdtardp','20'))*1000,WR=window.WeakRef;
    function nom(f){return typeof f==='function'?(f.name||String(f).replace(/\s+/g,' ').slice(0,90)):String(f).slice(0,40);}
    function suis(k,f){return typeof f!=='function'?f:function(){var a=pn();try{return f.apply(this,arguments);}finally{var d=pn()-a;K.tache+=d;K.tacheN++;if(d>=2&&Tq.length<40)Tq.push([k+' '+nom(f),a,d]);}};}
    var sT=window.setTimeout,sI=window.setInterval;
    window.setTimeout=function(f){var A=Array.prototype.slice.call(arguments);A[0]=suis('minuterie',f);return sT.apply(window,A);};
    window.setInterval=function(f){var A=Array.prototype.slice.call(arguments);A[0]=suis('intervalle',f);return sI.apply(window,A);};
    [['MessagePort'],['Worker'],['BroadcastChannel']].forEach(function(c){var P=window[c[0]]&&window[c[0]].prototype,d=P&&Object.getOwnPropertyDescriptor(P,'onmessage');if(d&&d.set)Object.defineProperty(P,'onmessage',{configurable:true,enumerable:true,get:d.get,set:function(f){d.set.call(this,f?suis('message',f):f);}});});
    if(q('sdbat','1')!=='0')sI.call(window,function(){var t=pn(),d=t-bat;nb++;if(d>tr){tr=d;ta=bat;}bat=t;},4);
    /* les passages du code natif, datés par la page : `n1` = la garde de l'autre musique (1 s, lit __ccAutreSonJS), `n5` = l'état thermique (5 s), `ns` = la sonde native (1 s, perfrec=2). La garde des
       haut-parleurs (2 s, tolérance 1 s) ne touche pas la page : elle ne se lit que par le rythme des retards. Dans `tard1` : l'âge en ms du dernier passage, au moment où le tic arrive enfin. */
    var NA={n1:0,n5:0,ns:0},v1=window.__ccAutreSonJS,v2=window.__ccSwN;
    try{Object.defineProperty(window,'__ccAutreSonJS',{configurable:true,get:function(){NA.n1=pn();return v1;},set:function(v){v1=v;}});Object.defineProperty(window,'__ccSwN',{configurable:true,get:function(){return v2;},set:function(v){NA.ns=pn();v2=v;}});}catch(e){}
    addEventListener('cc:thermique',function(){NA.n5=pn();});
    function refaire(){if(WR)wr=new WR({x:[1,2,3]});}refaire();
    /* le témoin des ramassages COMPLETS : un objet gardé pendant quatre petits ramassages (il passe chez les vieux), puis lâché ; seul un ramassage complet l'emporte (`gv`, compte `gcV`) */
    var vo=null,vr=null,vn=0;function vieux(){if(WR){vo={x:[1,2,3]};vr=new WR(vo);vn=0;}}vieux();
    TARD={avant:function(a,ts){ /* au tout début du rappel d'image du jeu ; `ts` : l'heure donnée par l'écran ; plusieurs rappels par tic : le premier compte */
        if(ts===der9)return;der9=ts;var d=a-der,g=0,gv=0;if(WR&&wr.deref()===undefined){g=1;refaire();if(vo&&++vn>=4)vo=null;}if(WR&&!vo&&vr.deref()===undefined){gv=1;vieux();}
        if(der&&d<400){K.n++;if(g)K.gc++;if(gv)K.gcV=(K.gcV||0)+1;if(d>27){K.tard++;K.dt+=d;if(g)K.gcT++;if(gv)K.gcVT=(K.gcVT||0)+1;if(Rt.length<60){var h=a-bat,t2=tr,t3=ta;if(h>t2){t2=h;t3=bat;}Rt.push({t:Math.round(a),d:+d.toFixed(1),lag:+(a-ts).toFixed(1),dj:dj,jp:+jp.toFixed(1),gc:g,gv:gv,n1:Math.round(a-NA.n1),n5:Math.round(a-NA.n5),ns:Math.round(a-NA.ns),tr:+t2.toFixed(1),to:+(t3-finJ).toFixed(1),nb:nb,T:Tq.filter(function(x){return x[1]>=der-1;}).map(function(x){return [x[0],+(x[1]-der).toFixed(1),+x[2].toFixed(1)];}).slice(0,4)});}}}
        der=a;tr=0;nb=0;bat=a;Tq.length=0;jp=0;dj=0;},
      apres:function(a,b,des){jp+=b-a;if(des)dj=1;finJ=b;bat=b;},
      ligne:function(o){L9.push(o);if(pn()-dF<per9)return;dF=pn();dit({ev:'tard',per:+(per9/1000),n:K.n,tard:K.tard,gc:K.gc,gcT:K.gcT,gcV:K.gcV||0,gcVT:K.gcVT||0,tache:+K.tache.toFixed(1),tacheN:K.tacheN});Rt.forEach(function(r){r.ev='tard1';dit(r);});L9.forEach(dit);Rt=[];L9=[];K={n:0,tard:0,gc:0,gcT:0,dt:0,tache:0,tacheN:0};der=0;}};
  })();
  var prend=null,ph9='';setInterval(function(){var o=etat();if(o.ou!==ph9){dit({ev:'phase',de:ph9,a:o.ou,t:Math.round(pn()),th:o.th});ph9=o.ou;}},100);
/* (24/12/2026, session fluidité) `gel` : le banc figé tient le jeu (rappels gardés, horloge arrêtée) ; `dec` : le temps gelé, retiré ensuite de l'horloge du jeu. */
  var gel=false,dec=0,garde=[],VJ=0;
  var r0=window.requestAnimationFrame;window.requestAnimationFrame=function(f){return r0.call(window,function(t){if(gel){garde.push(f);return;}var a=pn();if(TARD)TARD.avant(a,t);dess=0;try{f(t-dec);}finally{var b=pn();js+=b-a;if(TARD)TARD.apres(a,b,dess);if(SDG&&dess&&++cG%8===0&&!enG)barriere(a,b);if(prend&&dess){var g9=prend;prend=null;g9();l=pn();lj=l;}}});};
  /* `sdgpu=1` : le vrai coût de l'image vu de la sonde, une image dessinée sur huit — du début du rappel à la fin du travail de la puce (barrière relue sans bloquer) : gt = tout, gp = après la fin du script. */
  var SDG=/[?&]sdgpu=1/.test(location.search),cG=0,enG=false,gT=0,gP=0,gN=0;
  function finPuce(suite){var g=T0&&T0.getContext('webgl2');if(!g)return;var sy=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0),t0=pn(),C=new MessageChannel();g.flush();
    C.port1.onmessage=function(){var ok=true;try{ok=g.getSyncParameter(sy,g.SYNC_STATUS)===g.SIGNALED;}catch(e){}if(!ok&&pn()-t0<900){C.port2.postMessage(0);return;}var t1=pn();try{g.deleteSync(sy);}catch(e){}C.port1.close();suite(t1);};C.port2.postMessage(0);}
  function barriere(a,b){enG=true;finPuce(function(t1){enG=false;if(t1-a<200){gT+=t1-a;gP+=t1-b;gN++;}});}
  var photoA=+q('sdphoto','0'),nP=0;
  var T0=null,GLS=[],dess=0,gc=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k){var c=gc.apply(this,arguments);if(c&&/webgl/.test(k)&&GLS.indexOf(this)<0){GLS.push(this);T0=null;}return c;};
  var P0=window.WebGL2RenderingContext&&WebGL2RenderingContext.prototype;if(P0){var cl=P0.clear;P0.clear=function(){if(this.canvas===T0)dess++;return cl.apply(this,arguments);};}
  function toile(){if(T0&&T0.isConnected&&T0.clientWidth>200)return T0;T0=null;var m=0;GLS.forEach(function(c){var a=c.isConnected?c.clientWidth*c.clientHeight:0;if(a>m){m=a;T0=c;}});return T0;}
  /* le pilote : la boule de l'intro touchée seule ; en course (solo `sdsolo=1` ou SURVIVANT), la conduite automatique, sans mort */
  var prA=0,parti=0;setInterval(function(){try{var n9=pn(),I=window.__ccIntroAuto;if(I&&I.pret()&&!I.fini()){if(!prA){prA=n9;dit({ev:'boule prête',t:Math.round(n9)});}else if(n9-prA>600)I.tapBoule();}
    var m=window.dbgMulti&&window.dbgMulti();if(m&&m.on&&m.jeu&&m.jeu.parti&&!m.jeu.fini){if(q('sdmortel','0')==='0')window.dbgImmortel(true);if(m.jeu.mode==='drive'||m.jeu.mode==='fly')window.dbgAuto(true,0,{vol:true,nit:2});}
    if(q('sdsolo','0')==='1'&&I&&I.fini()&&window.__intro==null){if(!parti){parti=n9;}else if(parti>0&&n9-parti>2500){parti=-1;window.dbgJouer();dit({ev:'solo',t:Math.round(n9)});}else if(parti===-1){var e=window.dbgState();if(e.started&&!e.gameOver){window.dbgImmortel(true);window.dbgAuto(true,0,{vol:q('sdsol','0')!=='1'});boucle(e);}}}
  }catch(e){if(!prA||Math.random()<.02)dit({ev:'pilote-ko',m:String(e).slice(0,160)});}},300);
  /* (24/12/2026) UN TRONÇON EN BOUCLE : `sdaller=9100&sdfin=10700` pose la caisse au début du tronçon et l'y remet dès qu'elle en sort ; `sdqual=0` fige le cran de qualité (avec `cad30=0`, les images
     par seconde disent alors ce que coûte l'image à la puce) ; `sdsol=1` : sans envol. */
  var al=+q('sdaller','0'),fi=+q('sdfin','0'),qk=q('sdqual',''),posee=0;function boucle(e){if(qk!==''&&!posee){try{window.dbgQual(+qk);}catch(x){}}if(al&&(!posee||(fi&&e.s>fi)||e.s<al-400)){window.dbgJadeAller(al);dit({ev:'aller',s:Math.round(e.s)});}posee=1;}
  function etat(){var m=null,e=null,G=null,o={};try{m=window.dbgMulti&&window.dbgMulti();}catch(x){}try{e=window.dbgState();}catch(x){}
    o.ou=m&&m.on?(m.jeu?(m.jeu.parti?(m.jeu.fini?'mu-fin':'mu-course'):'mu-attente'):'mu-salle'):(e&&e.started?(e.gameOver?'mort':'solo'):'menu');
    if(e){o.mode=e.mode;o.v=Math.round(e.vA);}
    try{var T=toile();o.dpr=T?T.width+'x'+T.height:null;}catch(x){}
    try{var P=window.dbgPiloteQualite();o.pil='K'+P.K+' N'+P.niveau;o.per=P.per;o.vrai=P.vrai;}catch(x){}
    o.th=window.__ccThermique;return o;}
  /* (24/12/2026) LES VRAIES IMAGES DU JEU : `ips` compte les tics de l'écran (60 même quand la course dessine à 30). `ij` = images 3D dessinées par seconde (window.__imagesJeu,
     moteur/boucle-6-hud.js), `pj` = le plus long temps entre deux d'entre elles, `gj` = celles arrivées après plus de 50 ms, `jsi` = script de la page par image dessinée (ms). */
  var mj=0,lj=pn(),pj=0,gj=0,ij0=0;
  function tour(){var a=pn(),d=a-l;l=a;n++;if(d>pire)pire=d;if(d>45)gros++;
    var m9=window.__imagesJeu|0;if(m9!==mj){if(m9<mj)ij0=0;mj=m9;var dj=a-lj;lj=a;if(dj>pj)pj=dj;if(dj>50)gj++;}
    if(a-d0>=1000){var o=etat();o.ev='s';o.t=Math.round(a);o.ips=+(n*1000/(a-d0)).toFixed(1);o.pire=Math.round(pire);o.gros=gros;o.js=+(js/n).toFixed(1);
      var k9=mj-ij0;ij0=mj;o.ij=+(k9*1000/(a-d0)).toFixed(1);o.pj=Math.round(Math.max(pj,a-lj));o.gj=gj;o.jsi=k9>0?+(js/k9).toFixed(1):null;pj=0;gj=0;if(gN){o.gt=+(gT/gN).toFixed(2);o.gp=+(gP/gN).toFixed(2);o.gn=gN;gT=gP=gN=0;}if(TARD&&o.ou!=='menu')TARD.ligne(o);else dit(o);n=0;pire=0;gros=0;js=0;d0=pn();
      if(photoA&&o.ou!=='menu'&&++L%photoA===0&&nP<14)photo(o.ou);l=pn();}
    raf(tour);}
  raf(tour);
  /* (24/12/2026, session fluidité) LE BANC FIGÉ SUR LE TÉLÉPHONE — `sdfige=railloin,profjet,…` (les états à comparer) et `sdfigea=12,22,32` (les secondes de course où l'on s'arrête) : le jeu est
     tenu, l'horloge arrêtée, et LA MÊME IMAGE est redessinée dans chaque état, à tour de rôle (sdtours, 8 par défaut), donc à la même chaleur et à la même fréquence de la puce. À chaque tour : deux
     images d'échauffement, un lot de 6 images mesuré de bout en bout (m = ms par image, à la chaîne : ce que la puce tient), puis 3 images une à une (s = du début du script à la fin de la puce,
     j = la part du script). Un état = ce que l'on CHANGE par rapport au jeu tel quel (`base`). Les temps sont ceux d'une puce à plein régime : seuls les ÉCARTS comptent. */
  var cachees=[],obr=null;
  function cache(lit){return [function(O){obr=O.scene.onBeforeRender;O.scene.onBeforeRender=function(){if(obr)obr.apply(this,arguments);lit(O).forEach(function(m){if(m&&m.visible){m.visible=false;cachees.push(m);}});};},
    function(O){O.scene.onBeforeRender=obr;cachees.forEach(function(m){m.visible=true;});cachees=[];}];}
  var omr=null,ETATS={base:[function(){},function(){}],
    effacetard:[function(){window.dbgEffaceTard(1);},function(){window.dbgEffaceTard(0);}],profjet:[function(){window.dbgProfJet(0);},function(){window.dbgProfJet(1);}],
    railloin:[function(){window.dbgGpuChaud({loin:0});},function(){window.dbgGpuChaud({loin:1});}],aretes:[function(){window.dbgLoupe({arete:0});},function(){window.dbgLoupe({arete:null});}],
    loupe:[function(){window.dbgLoupe({on:0});},function(){window.dbgLoupe({on:null});}],bloom:[function(O){O.bloomPass.enabled=false;},function(O){O.bloomPass.enabled=true;}],
    ombre:[function(O){omr=O.renderer.shadowMap.render;O.renderer.shadowMap.render=function(){};},function(O){O.renderer.shadowMap.render=omr;}],
    route:cache(function(O){return O.trackMeshes;}),ciel:cache(function(O){return [O.skyDome];}),nuages:cache(function(O){return O.CLOUDS.map(function(c){return c.isObject3D?c:c.mesh||c.m||c.g;});}),caisse:cache(function(O){return [O.carGroup];}),
    scene:cache(function(O){return O.scene.children;})};
  var FG=(/[?&]sdfige=([\w,]+)/.exec(location.search)||[])[1],FGA=((/[?&]sdfigea=([\d,.]+)/.exec(location.search)||[])[1]||'12,22,32').split(',').map(Number),fC=0,fN=0,nUne=0;
  if(FG)setInterval(function(){var o=etat();if(o.ou!=='solo'&&o.ou!=='mu-course'){fC=0;return;}if(!fC)fC=pn()-dec;if(!gel&&fN<FGA.length&&pn()-dec-fC>FGA[fN]*1000){fN++;fige(fN);}},100);
  function une(){nUne++;window.dbgStep(1,1e-6);}
  function fini(){return new Promise(function(ok){finPuce(ok);});}
  async function fige(station){gel=true;var t9=pn(),pn0=performance.now;VJ=pn()-dec;performance.now=function(){return VJ;};
    try{if(!window.__gpuObj)await window.dbgGpu({n:0});window.dbgCadence(60);window.dbgFlushtot({fige:1});nUne=0;var im0=window.__imagesJeu|0,O=window.__gpuObj,noms=['base'].concat(FG.split(',').filter(function(n){return ETATS[n]&&n!=='base';})),R={};noms.forEach(function(n){R[n]={m:[],s:[],j:[]};});toile();
      for(var i=0;i<4;i++)une();await fini();
      for(var tr=0;tr<+q('sdtours','8');tr++)for(var k=0;k<noms.length;k++){var n=noms[(k+tr)%noms.length],E=ETATS[n],r=R[n];E[0](O);
        try{une();une();await fini();var a=pn();for(i=0;i<6;i++)une();var f=await fini();r.m.push((f-a)/6);for(i=0;i<3;i++){a=pn();une();var b=pn();f=await fini();r.s.push(f-a);r.j.push(b-a);}}finally{E[1](O);}}
      var moy=function(L){return L.reduce(function(x,y){return x+y;},0)/L.length;},med=function(L){var x=L.slice().sort(function(u,v){return u-v;}),h=x.length>>1;return x.length%2?x[h]:(x[h-1]+x[h])/2;},e0=window.dbgState();
      noms.forEach(function(n){var r=R[n],D=r.m.map(function(v,i){return v-R.base.m[i];}),d=moy(D),et=Math.sqrt(moy(D.map(function(v){return (v-d)*(v-d);}))/Math.max(1,D.length-1));
        dit({ev:'fige',st:station,etat:n,m:+moy(r.m).toFixed(2),md:+med(r.m).toFixed(2),d:+d.toFixed(2),pm:+et.toFixed(2),s:+moy(r.s).toFixed(2),j:+moy(r.j).toFixed(2),n:r.m.length,th:window.__ccThermique,ou:Math.round(e0.s||0)+' m '+e0.mode});});if((window.__imagesJeu|0)-im0!==nUne)dit({ev:'fige-ko',m:'images dessinées '+((window.__imagesJeu|0)-im0)+' sur '+nUne});
    }catch(x){dit({ev:'fige-ko',m:(String(x)+' '+String(x&&x.stack||'')).slice(0,300)});}
    try{window.dbgFlushtot({fige:0});window.dbgCadence(0);}catch(x){}dec+=pn()-t9;performance.now=function(){return pn()-dec;};gel=false;l=pn();lj=l;var L9=garde;garde=[];L9.forEach(function(f){window.requestAnimationFrame(f);});}
  /* (24/12/2026) LE TOUR PHOTO SUR LE VRAI TÉLÉPHONE : `sdtour=250` = une photo tous les 250 m, du départ à l'arrivée (`sdtde`, `sdta` : fractions de la route ; `sdtdt` : ms entre deux ; `sdph=640` : hauteur) */
  var tp=+q('sdtour','0'),ts=-1;if(tp){var ho=setInterval(function(){try{if(!(parti===-1&&posee))return;var e=window.dbgState();if(!e.started||e.gameOver)return;var R=window.dbgRoute(),Lo=R.L;
    if(ts<0){ts=Lo*+q('sdtde','0')+250;window.dbgJadeAller(ts);dit({ev:'tour',L:Math.round(Lo),niveau:R.niveau&&(R.niveau.nom||R.niveau.carte||R.niveau.id)});return;}
    if(prend)return;photo('s'+('0000'+Math.round(e.s)).slice(-5));ts+=tp;
    if(ts>Lo*+q('sdta','1')-120){clearInterval(ho);dit({ev:'tour-fini',n:nP});return;}
    setTimeout(function(){window.dbgJadeAller(ts);},60);}catch(x){dit({ev:'tour-ko',m:String(x).slice(0,200)});}},+q('sdtdt','750'));}
  function photo(ou){try{var T=toile(),c=document.createElement('canvas'),h=+q('sdph','300');c.height=h;c.width=Math.round(h*T.width/T.height);nP++;
    var f=function(){try{c.getContext('2d').drawImage(T,0,0,c.width,c.height);var u=c.toDataURL('image/jpeg',+q('sdpq','.55'));for(var i=0,k=0;i<u.length;i+=3000,k++)console.log('SDEM '+JSON.stringify({ev:'photo',n:nP,k:k,ou:ou,d:u.slice(i,i+3000)}));}catch(e){dit({ev:'photo-ko',m:String(e)});}};
    prend=f;}catch(e){dit({ev:'photo-ko',m:String(e)});}}
})();
