/* (2026-12-14, audit démarrage) LA SONDE DU DÉMARRAGE — app de mesure CC BANC seulement, `CC_QS=&sondedem=1`. Le jeu démarre comme chez le joueur (splash, serpent, film, boule, menu) :
   la sonde ne retire rien, ne prépare rien. Elle relève chaque trou entre deux images (> 80 ms), avec la phase et le temps passé DANS chaque appel WebGL pendant ce trou,
   les notes de la boîte noire, puis touche la boule une fois prête (ou après `sdtap` ms). `sdmulti=1` : le Survivant (essai, 7 bots) part depuis le menu. Sortie : lignes « SDEM {json} » en console. */
(function(){if(!/[?&]sondedem=1/.test(location.search))return;
  /* un joueur déjà installé (auto-école faite), et aucun son : les contextes audio existent, se chargent et décodent, mais ne démarrent pas */
  try{if(!localStorage.getItem('cashcarSave'))localStorage.setItem('cashcarSave',JSON.stringify({v:2,tuto:1,permis:1,lang:'fr',plq:{m:0,x:'BANC 01',ok:1}}));}catch(e){}
  try{var AC=window.AudioContext||window.webkitAudioContext;if(AC)AC.prototype.resume=function(){return Promise.resolve();};HTMLMediaElement.prototype.play=function(){return Promise.resolve();};}catch(e){}
  var q=function(k,d){var m=new RegExp('[?&]'+k+'=([\\w.]+)').exec(location.search);return m?m[1]:d;};
  var dit=function(o){try{console.log('SDEM '+JSON.stringify(o));}catch(e){}};
  var pn=performance.now.bind(performance),G={},N={},tot={};
  var P0=window.WebGL2RenderingContext&&WebGL2RenderingContext.prototype,vus=new WeakSet(),prog=new WeakMap();
  var plus=function(k,d){G[k]=(G[k]||0)+d;N[k]=(N[k]||0)+1;var t=tot[k]||(tot[k]=[0,0,0]);t[0]+=d;t[1]++;if(d>t[2])t[2]=d;};
  /* (v3) la pile ENTIÈRE de tout appel WebGL qui bloque > 60 ms, pas seulement getProgramParameter */
  try{Error.stackTraceLimit=40;}catch(e){}var nb3=0;
  var bloc=function(k,a,d){if(nb3++>250)return;var st='';try{st=String(new Error().stack).split('\n').slice(2,26).map(function(l){return l.replace(/@.*?([^\/]*:\d+:\d+)$/,'@$1');}).join(' < ');}catch(e){}dit({ev:'bloc',t:Math.round(a),d:Math.round(d),n:k,p:ph,st:st});};
  if(P0&&q('sdgl','1')==='1'){['linkProgram','compileShader','getProgramParameter','getProgramInfoLog','getShaderParameter','getShaderInfoLog','getActiveUniform','getActiveAttrib','getUniformLocation','texImage2D','texSubImage2D','texImage3D','texStorage2D','generateMipmap','readPixels','bufferData','bufferSubData','clear','finish','flush','checkFramebufferStatus','getError'].forEach(function(k){var f=P0[k];if(!f)return;P0[k]=function(){var a=pn(),r=f.apply(this,arguments),d=pn()-a;plus(k,d);if(d>60&&k!=='getProgramParameter')bloc(k,a,d);return r;};});
    /* (v2) getProgramParameter détaillé : QUELLE question (COMPLETION_STATUS 0x91B1, LINK_STATUS 0x8B82, uniformes 0x8B86, attributs 0x8B89) et QUI la pose (pile) quand elle bloque > 60 ms */
    var gp=P0.getProgramParameter,NOM={0x91B1:'COMPLETION',0x8B82:'LINK_STATUS',0x8B86:'UNIFORMES',0x8B89:'ATTRIBUTS',0x8B83:'VALIDATE'},nl=0;
    P0.getProgramParameter=function(p,n){var a=pn(),r=gp.call(this,p,n),d=pn()-a;plus('gpp.'+(NOM[n]||n),d);if(d>60&&nl<200){nl++;var st='';try{st=String(new Error().stack).split('\n').slice(1,24).map(function(l){return l.replace(/@.*?([^\/]*:\d+:\d+)$/,'@$1');}).join(' < ');}catch(e){}dit({ev:'bloc',t:Math.round(a),d:Math.round(d),n:NOM[n]||n,p:ph,st:st});}return r;};
    var lp=P0.linkProgram;P0.linkProgram=function(p){N.liens=(N.liens||0)+1;G.liens=(G.liens||0)+2;tot.liens=tot.liens||[0,0,0];tot.liens[0]+=5;tot.liens[1]++;return lp.call(this,p);};
    var up=P0.useProgram;P0.useProgram=function(p){prog.set(this,p);return up.call(this,p);};
    ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'].forEach(function(k){var f=P0[k];P0[k]=function(){var p=prog.get(this),neuf=p&&!vus.has(p),a=pn(),r=f.apply(this,arguments),d=pn()-a;if(neuf)vus.add(p);plus(neuf?'1er_dessin':'dessin',d);return r;};});}
  var C2=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;if(C2){['drawImage','getImageData','putImageData'].forEach(function(k){var f=C2[k];C2[k]=function(){var a=pn(),r=f.apply(this,arguments);plus('2d.'+k,pn()-a);return r;};});}
  var raf0=window.requestAnimationFrame.bind(window),js=0;window.requestAnimationFrame=function(f){return raf0(function(t){var a=pn();try{f(t);}finally{js+=pn()-a;}});};
  var st0=window.setTimeout;
  var phase=function(){if(!document.body)return'page';if(document.documentElement.__rev)return jeu()||'menu';var I=window.__ccIntroAuto;if(!I)return'script';if(!I.lance())return'serpent';if(!I.pret())return'film';return I.fini()?'menu':'boule';};
  var jeu=function(){try{var m=window.dbgMulti&&window.dbgMulti();if(m&&m.on&&m.jeu)return m.jeu.parti?'multi-course':'multi-attente';if(m&&m.on)return'multi-salle';}catch(e){}return'';};
  document.addEventListener('cc:revele',function(){document.documentElement.__rev=1;dit({ev:'cc:revele',t:Math.round(pn())});});
  var ph='',H={},l=pn(),t9=pn();
  dit({ev:'page',t:Math.round(pn()),eco:window.__ccEco,th:window.__ccThermique,app:window.__ccAppareil,origine:Math.round(performance.timeOrigin),url:location.search});
  document.addEventListener('DOMContentLoaded',function(){dit({ev:'DOMContentLoaded',t:Math.round(pn())});var R=performance.getEntriesByType('resource').map(function(r){return[r.name.split('/').pop().slice(0,40),Math.round(r.startTime),Math.round(r.duration)];}).sort(function(a,b){return b[2]-a[2];}).slice(0,12);dit({ev:'ressources',R:R});});
  function tour(){var n=pn(),d=n-l;l=n;var p=phase();if(p!==ph){dit({ev:'phase',de:ph,a:p,t:Math.round(n),th:window.__ccThermique,eco:window.__ccEco});ph=p;}
    var h=H[p]||(H[p]={n:0,ms:0,i:[0,0,0,0,0,0],pire:0});h.n++;h.ms+=d;h.i[d<=20?0:d<=36?1:d<=52?2:d<=110?3:d<=300?4:5]++;if(d>h.pire)h.pire=d;
    if(d>80){var g={};Object.keys(G).sort(function(a,b){return G[b]-G[a];}).slice(0,6).forEach(function(k){if(G[k]>=2)g[k]=[Math.round(G[k]),N[k]];});dit({ev:'trou',t:Math.round(n-d),d:Math.round(d),js:Math.round(js),p:p,g:g});}
    G={};N={};js=0;raf0(tour);}
  raf0(tour);
  var dernier={};setInterval(function(){try{var L=JSON.parse(localStorage.getItem('cashcarErr')||'[]');L.forEach(function(x){var k=x.g+'|'+x.m;if(!dernier[k]&&x.t0>performance.timeOrigin-5000){dernier[k]=1;if(x.g!=='son'&&x.g!=='musique')dit({ev:'note',t:Math.round(x.t0-performance.timeOrigin),g:x.g,m:x.m});}});}catch(e){}},700);
  var pretA=0,revA=0,mul=q('sdmulti','0')==='1',fin=+q('sdfin','90000'),reste=+q('sdreste','15000'),clos=0;
  setInterval(function(){try{var n=pn(),I=window.__ccIntroAuto;
    if(I&&I.pret()&&!I.fini()){if(!pretA){pretA=n;dit({ev:'boule prête',t:Math.round(n)});}else if(n-pretA>+q('sdtap','600')){I.tapBoule();}}
    if(document.documentElement.__rev&&!revA)revA=n;
    if(mul){var m=window.dbgMulti&&window.dbgMulti();if(m&&m.on&&m.jeu&&m.jeu.parti&&!m.jeu.fini){try{window.dbgImmortel(true);}catch(e){}if(m.jeu.mode==='drive'||m.jeu.mode==='fly')window.dbgAuto(true,0,{vol:true,nit:2});}}
    if(!clos&&(n>fin||(revA&&!mul&&n-revA>reste))){clos=1;bilan('fin');}
  }catch(e){}},300);
  function bilan(q){var T={};Object.keys(tot).forEach(function(k){if(tot[k][0]>=5)T[k]=tot[k].map(Math.round);});Object.keys(H).forEach(function(k){H[k].ms=Math.round(H[k].ms);H[k].pire=Math.round(H[k].pire);});var pr=0;try{pr=window.dbgProgs?window.dbgProgs().length:0;}catch(e){}dit({ev:'bilan',q:q,t:Math.round(pn()),H:H,gl:T,progs:pr});}
  setInterval(function(){if(!clos)bilan('en cours');},15000);
  addEventListener('error',function(e){dit({ev:'erreur',m:String(e.message).slice(0,160),l:e.lineno});});
})();
