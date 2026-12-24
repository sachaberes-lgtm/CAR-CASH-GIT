/* (24/12/2026) SONDE DE COURSE — CC BANC seulement, `sondecourse=1` : une ligne par seconde (images, pire, travail JS, chaleur, DPR, qualité, nombre d'appels), une photo de la 3D de temps en temps, les erreurs de shader. */
(function(){if(!/[?&]sondecourse=1/.test(location.search))return;/* une sauvegarde de banc (CC BANC a la sienne), sans aucun son, déjà passée par l'accueil */
  try{var s9=JSON.parse(localStorage.getItem('cashcarSave')||'{}');s9.sfx=false;s9.mus=false;s9.vox=false;s9.tuto=1;s9.permis=1;s9.facile=1;s9.lang='fr';s9.v=s9.v||2;s9.plq=s9.plq||{m:0,x:'BANC 01',ok:1};localStorage.setItem('cashcarSave',JSON.stringify(s9));localStorage.setItem('cashcarMultiRegles','1');}catch(e){}
  try{var AC=window.AudioContext||window.webkitAudioContext;if(AC)AC.prototype.resume=function(){return Promise.resolve();};HTMLMediaElement.prototype.play=function(){return Promise.resolve();};}catch(e){}
  var q=function(k,d){var m=new RegExp('[?&]'+k+'=([\\w.]+)').exec(location.search);return m?m[1]:d;};
  var dit=function(o){try{console.log('SDEM '+JSON.stringify(o));}catch(e){}},pn=performance.now.bind(performance);
  var ce=console.error;console.error=function(){try{dit({ev:'cerr',m:Array.prototype.map.call(arguments,String).join(' ').slice(0,300)});}catch(e){}return ce.apply(console,arguments);};
  addEventListener('unhandledrejection',function(e){dit({ev:'rejet',m:String(e.reason&&e.reason.stack||e.reason).slice(0,300)});});
  var raf=window.requestAnimationFrame.bind(window),l=pn(),n=0,pire=0,gros=0,d0=pn(),js=0,L=0;
  var prend=null,ph9='';setInterval(function(){var o=etat();if(o.ou!==ph9){dit({ev:'phase',de:ph9,a:o.ou,t:Math.round(pn()),th:o.th});ph9=o.ou;}},100);
  var r0=window.requestAnimationFrame;window.requestAnimationFrame=function(f){return r0.call(window,function(t){var a=pn();dess=0;try{f(t);}finally{js+=pn()-a;if(prend&&dess){var g9=prend;prend=null;g9();l=pn();lj=l;}}});};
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
      var k9=mj-ij0;ij0=mj;o.ij=+(k9*1000/(a-d0)).toFixed(1);o.pj=Math.round(Math.max(pj,a-lj));o.gj=gj;o.jsi=k9>0?+(js/k9).toFixed(1):null;pj=0;gj=0;dit(o);n=0;pire=0;gros=0;js=0;d0=pn();
      if(photoA&&o.ou!=='menu'&&++L%photoA===0&&nP<14)photo(o.ou);l=pn();}
    raf(tour);}
  raf(tour);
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
