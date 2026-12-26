














(function(){
  'use strict';
  var C=window.Capacitor;
  if(!C||typeof C.isNativePlatform!=='function'||!C.isNativePlatform())return;
  var P=C.Plugins||{}, DEBUG=!!C.DEBUG, ICI=location.origin;
  var dit=function(){if(DEBUG)try{console.log.apply(console,['[natif]'].concat([].slice.call(arguments)));}catch(e){}};
  document.documentElement.classList.add('natif');


  var BANC=null; 
  try{if(BANC)localStorage.setItem('ccBancAuto',JSON.stringify(BANC));else localStorage.removeItem('ccBancAuto');}catch(e){}
 
  var QS=null; 




  try{if(window.__ccQSsup)QS=(QS||'')+String(window.__ccQSsup);}catch(e){}
  try{if(QS&&!location.search)history.replaceState(null,'',location.pathname+'?'+String(QS).replace(/^[?&]/,''));}catch(e){}






  var SONDE_AVANT=/[?&]sans=[^&]*sondecalme/.test(location.search)||/[?&]sondemain=1\b/.test(location.search);
  try{if(/[?&]perfrec=2\b/.test(location.search)&&!/[?&]sans=[^&]*sondenatif/.test(location.search))window.webkit.messageHandlers.ccSonde.postMessage(SONDE_AVANT?'go':'go:fond');}catch(e){}
  var CHAL=null;try{CHAL=(/[?&]chaleur=(\w+)/.exec(location.search)||[])[1]||null;}catch(e){}





  var bat=function(o){var t='';for(var k in o)t+=k+'='+String(o[k]).replace(/\s+/g,'_')+' ';try{window.webkit.messageHandlers.ccBanc.postMessage(t);}catch(e){}if(DEBUG)try{console.log('CCBANC '+t);}catch(e){}};
  var BAT_S=10;try{BAT_S=Math.max(2,Math.min(60,+((/[?&]chalbat=(\d+)/.exec(location.search)||[])[1]||10)));}catch(e){}
  if(CHAL)setInterval(function(){try{
    if(CHAL==='vide'){bat({'état':'vide'});return;}
    var e=typeof window.dbgBancEtat==='function'?window.dbgBancEtat():null;if(!e){bat({'état':'charge'});return;}
    var fr0=bat.fr==null?e.fr:bat.fr,t0=bat.t||Date.now();bat.fr=e.fr;bat.t=Date.now();
    var ips=Math.round((e.fr-fr0)*1000/Math.max(1,Date.now()-t0)*10)/10;
    var o={'état':e.etat,mode:e.mode,carte:e.carte,'météo':e.meteo,moteur:e.moteur,'km/h':e.kmh,ips:ips,ms:e.ms,rendu_ms:Math.round(e.rendu_ms/Math.max(1,(e.fr-fr0))*10)/10,QL:e.ql,DPR:e.dpr,cad:e.cad,zones:e.zones};
    try{var pl=typeof window.dbgBancPlus==='function'?window.dbgBancPlus():null;if(pl)for(var kp in pl)o[kp]=pl[kp];}catch(x){}
    bat(o);
  }catch(x){bat({'état':'erreur',x:String(x&&x.message||x).slice(0,60)});}},BAT_S*1000);
  if(CHAL&&DEBUG){addEventListener('error',function(e){try{console.log('CCBANC état=erreur-js x='+String(e&&e.message||'?').slice(0,120).replace(/\s+/g,'_')+' l='+((e&&e.lineno)|0));}catch(x){}});
    addEventListener('unhandledrejection',function(e){try{console.log('CCBANC état=promesse-rejetée x='+String(e&&e.reason&&(e.reason.message||e.reason)||'?').slice(0,120).replace(/\s+/g,'_'));}catch(x){}});}
  if(CHAL==='pub'){ 
    addEventListener('error',function(e){bat({'état':'erreur-js',x:String(e&&e.message||'?').slice(0,90),l:(e&&e.lineno)|0,f:String(e&&e.filename||'').split('/').pop().slice(0,24)});});
    addEventListener('unhandledrejection',function(e){bat({'état':'promesse-rejetée',x:String(e&&e.reason&&(e.reason.message||e.reason)||'?').slice(0,90)});});
    try{var AM9=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.AdMob;if(AM9&&!/[?&]chalson=1/.test(location.search))AM9.setApplicationMuted({muted:true});}catch(e){}
    setInterval(function(){try{if(typeof window.dbgPub!=='function'){bat({'état':'pub-charge'});return;}var p9=window.dbgPub(),a9=p9.admob,c9=typeof window.dbgChance==='function'?window.dbgChance():{};
      bat({'état':'pub',app:p9.app,init:a9.init,consent:a9.consent,permis:a9.permis,choix:a9.choix,video:a9.recompense,entre:a9.entre,vues:a9.n,pleins:a9.nEntre,sens:a9.sens,erreur:a9.erreur,essais:a9.essais,dernier:a9.etat,dispo:p9.dispo,
        silence:!!(p9.on||p9.entre.on),cpt:p9.entre.n,eternelle:p9.pubs,fin:!!c9.gameOver,offre:!!c9.ok,reprise:!!c9.used,t:c9.t,banque:c9.bank});}catch(x){bat({'état':'pub-erreur',x:String(x&&x.message||x).slice(0,60)});}},2000);}
  if(CHAL==='vide'){try{if(P.SerpentNatif)P.SerpentNatif.retire();}catch(e){}
    try{document.write('<body style="margin:0;background:#000"><plaintext style="display:none">');}catch(e){} 
    setInterval(function(){try{if(P.SerpentNatif)P.SerpentNatif.retire();}catch(e){}},2000);return;}
  if(CHAL){window.__ccBancChaleur=1;
    if(!/[?&]chalson=1/.test(location.search)){try{var ACx=window.AudioContext||window.webkitAudioContext;if(ACx)ACx.prototype.resume=function(){return Promise.resolve();};}catch(e){}
      try{HTMLMediaElement.prototype.play=function(){return Promise.resolve();};}catch(e){}}
    var chT0=0,chP=0;
    setInterval(function(){try{
      if(typeof window.dbgState!=='function')return;
      var sp=document.getElementById('splash');if(sp)sp.remove();
      try{if(P.SerpentNatif)P.SerpentNatif.retire();}catch(e){}
 
      try{var mD=/[?&]chaldpr=([\d.]+)/.exec(location.search);if(mD&&typeof window.dbgBancDpr==='function')window.dbgBancDpr(+mD[1]);}catch(e){} 
      try{if(/[?&]chalrendu=0/.test(location.search)&&!window.__chR&&typeof window.dbgBancSansRendu==='function'){window.__chR=1;window.dbgBancSansRendu();}}catch(e){}
      try{if(/[?&]chalhud=0/.test(location.search)&&typeof window.dbgBancSansHud==='function')window.dbgBancSansHud(true);}catch(e){}
      try{var mC=/[?&]carte=(\w+)/.exec(location.search),mM=/[?&]meteo=(\w+)/.exec(location.search);if(mC&&typeof window.dbgBancCarte==='function')window.dbgBancCarte(mC[1],mM?mM[1]:null);}catch(e){} 
      if(CHAL==='accueil')return;
      if(CHAL==='pub'){



        try{window.dbgTuto('permis');}catch(e){}
        var s9=window.dbgState();
        if(!s9.started){chT0=0;window.dbgJouer();return;}
        if(s9.gameOver){chT0=0;return;}
        if(!chT0)chT0=Date.now();
        var c9=typeof window.dbgChance==='function'?window.dbgChance():{};
        if(c9.mode!=='drive'){window.dbgAuto(false);return;} 
        window.dbgAuto(true,0,{});
        var qM=+((/[?&]pubmort=(\d+)/.exec(location.search)||[])[1]||25),qT=+((/[?&]pubt=(\d+)/.exec(location.search)||[])[1]||30);
        if(Date.now()-chT0>qM*1000){chT0=Date.now();try{window.dbgChance('t',qT);window.dbgChance('$',800);window.dbgChance('mort');}catch(e){}}
        return;}
      try{window.dbgTuto('permis');}catch(e){}
      if(CHAL==='multi'){


        try{if(typeof window.dbgTuto==='function')window.dbgTuto('fait');}catch(e){} 
        try{var I9=window.__ccIntroAuto;if(I9&&!I9.fini()){if(!I9.lance())I9.lancer();else if(I9.pret())I9.tapBoule();}}catch(e){}
        var m9=null;try{m9=window.dbgMulti&&window.dbgMulti();}catch(e){}
        if(m9&&m9.on&&m9.jeu&&m9.jeu.parti&&!m9.jeu.fini){
          try{if(!/[?&]chalmortel=1/.test(location.search))window.dbgImmortel(true);}catch(e){}
          if(m9.jeu.mode==='drive'||m9.jeu.mode==='fly')window.dbgAuto(true,0,{vol:true,nit:2});
        }
        return;}
      try{var I8=window.__ccIntroAuto;if(I8&&!I8.fini()){if(!I8.lance())I8.lancer();else if(I8.pret())I8.tapBoule();return;}}catch(e){} 
      try{window.dbgImmortel(true);}catch(e){}
      try{if(/[?&]chalpal=1/.test(location.search)&&typeof window.dbgBancPal==='function')window.dbgBancPal(true);}catch(e){}
      var st=window.dbgState();
      if(!st.started||st.gameOver){chT0=0;chP=0;window.dbgJouer();return;}
      if(!chT0)chT0=Date.now();


      try{var mM9=+((/[?&]chalmort=(\d+)/.exec(location.search)||[])[1]||0);if(mM9>=20&&Date.now()-chT0>mM9*1000&&st.mode==='drive'){chT0=Date.now();window.dbgAuto(false);window.dbgImmortel(false);if(typeof window.dbgBoom==='function')window.dbgBoom();return;}}catch(e){}
      if(CHAL==='pause'){if(!st.paused&&!chP&&Date.now()-chT0>25000){chP=1;window.__panBascule();}return;}
      if(/[?&]challent=1/.test(location.search))window.dbgAuto(true,0,{}); 
      else window.dbgAuto(true,0,{vol:true,nit:2});
    }catch(e){}},1500);}
 
  try{if(!QS||!/perfrec=/.test(String(QS))){localStorage.removeItem('ccPerfRecOn');var nBV=+(localStorage.getItem('ccBVn')||0);if(nBV){for(var kBV=Math.max(0,nBV-300);kBV<nBV;kBV++)localStorage.removeItem('ccBV'+kBV);localStorage.removeItem('ccBVn');}} }catch(e){}

 
  try{var st=document.createElement('style');st.id='natifCss';
    st.textContent='html,body{background:#000;overscroll-behavior:none;-webkit-text-size-adjust:100%;text-size-adjust:100%;'+
      '-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}'+
      'input,textarea,[contenteditable]{-webkit-user-select:text;user-select:text}';
    (document.head||document.documentElement).appendChild(st);}catch(e){}
  var barre=function(){try{if(P.StatusBar)P.StatusBar.hide();}catch(e){}};
  barre();
  document.addEventListener('visibilitychange',function(){if(!document.hidden)barre();});

 
  try{var sw=navigator.serviceWorker;
    if(sw){sw.register=function(){return Promise.reject(new Error('service worker coupé dans l’app'));};
      if(sw.getRegistrations)sw.getRegistrations().then(function(rs){rs.forEach(function(r){r.unregister();});}).catch(function(){});}
  }catch(e){}







  try{var fetch0=window.fetch;
    if(fetch0)window.fetch=function(u){
      var p=fetch0.apply(this,arguments),a=typeof u==='string'?u:String((u&&u.url)||'');
      if(/^[a-z][a-z0-9+.-]*:/i.test(a)&&a.indexOf(ICI)!==0)return p;
      return p.then(function(r){
        if(r&&r.status===0&&r.type!=='opaque'&&r.type!=='error'&&r.type!=='opaqueredirect'){
          try{return new Response(r.body,{status:200,statusText:'OK',headers:r.headers});}catch(e){}}
        return r;});};
  }catch(e){}

 
  var interne=function(u){try{return new URL(u,location.href).origin===ICI;}catch(e){return false;}};
  document.addEventListener('click',function(e){
    var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a)return;
    var h=a.getAttribute('href')||'';if(h.charAt(0)==='#')return;
    if(a.target==='_blank'||!interne(a.href)){e.preventDefault();e.stopPropagation();dit('lien bloqué',a.href);}
  },true);
  document.addEventListener('submit',function(e){var f=e.target;
    if(f&&f.action&&!interne(f.action)){e.preventDefault();dit('formulaire bloqué',f.action);}},true);
  var wo=window.open;
  window.open=function(u){if(u&&!interne(String(u))){dit('window.open bloqué',u);return null;}return wo.apply(window,arguments);};






  var AC0=window.AudioContext||window.webkitAudioContext,CTX=[],baisseT=0;
  if(AC0)try{
    var AC=function(){var c=Reflect.construct(AC0,arguments,new.target||AC);CTX.push(c);return c;};
    AC.prototype=AC0.prototype;Object.setPrototypeOf(AC,AC0);
    var su=AC0.prototype.suspend,re=AC0.prototype.resume;
 
    AC0.prototype.suspend=function(){this.__ccVeille=true;var me=this,args=arguments,reste=baisseT?baisseT+100-Date.now():0;
      if(reste>0&&reste<=100)return new Promise(function(ok){setTimeout(function(){ok(me.__ccVeille&&me.state==='running'?su.apply(me,args):undefined);},reste);});
      return su.apply(this,arguments);};
    AC0.prototype.resume=function(){this.__ccVeille=false;return re.apply(this,arguments);};
    window.AudioContext=AC;if(window.webkitAudioContext)window.webkitAudioContext=AC;
  }catch(e){dit('déverrouillage audio indisponible',e&&e.message);}




  var autreParInterruption=function(){if(window.__ccAutreSon===2)return false; if(window.__ccAutreSon===1)return true;if(document.hidden)return false;
    for(var i=0;i<CTX.length;i++){var c=CTX[i];if(c&&c.state==='interrupted'){window.__ccAutreSon=1;window.__ccAutreSonJS=1;
      try{window.__ccNote&&window.__ccNote('son','contexte interrompu, page visible : une autre app a pris le son → jeu muet');}catch(e){}
      try{window.dispatchEvent(new CustomEvent('cc:autreson',{detail:{on:1}}));}catch(e){}return true;}}
    return false;};
  var reveil=function(){if(autreParInterruption())return; 
    for(var i=0;i<CTX.length;i++){var c=CTX[i];if(!c||c.state==='closed')continue;
      if(c.state!=='running'&&!c.__ccVeille){try{var p9=re.call(c);if(p9&&p9.catch)p9.catch(function(e){dit('son pas relancé',e&&e.message);});}catch(e){}} 
      if(!c.__ccAmorce&&c.state!=='closed'){try{var b=c.createBuffer(1,1,22050),s=c.createBufferSource();
        s.buffer=b;s.connect(c.destination);s.start(0);c.__ccAmorce=true;}catch(e){}}}
  };
  ['touchend','pointerup','click','keydown'].forEach(function(t){addEventListener(t,reveil,{capture:true,passive:true});});


  var reessais=function(){[0,250,800,2000].forEach(function(d){setTimeout(function(){if(!document.hidden)reveil();},d);});};
  document.addEventListener('visibilitychange',function(){if(!document.hidden)reessais();});
  addEventListener('ccActif',reessais);








  var FONDU=!/[?&]fondu=0\b/.test(location.search);try{if(localStorage.getItem('ccFondu0'))FONDU=false;}catch(e){}
  var AN=window.AudioNode,cn0=AN&&AN.prototype.connect,DN=window.AudioDestinationNode;
  var sortieDe=function(c){var g=c.__ccSortie;if(!g&&cn0){try{g=c.createGain();cn0.call(g,c.destination);c.__ccSortie=g;}catch(e){g=null;}}return g;};
  if(FONDU&&cn0&&DN)try{AN.prototype.connect=function(d){
    if(d instanceof DN&&d.context&&CTX.indexOf(d.context)>=0){var g=sortieDe(d.context);if(g&&g!==this)arguments[0]=g;}
    return cn0.apply(this,arguments);};}catch(e){dit('fondu de sortie indisponible',e&&e.message);}
  var rampe=function(c,v,tau,delai){var g=c.__ccSortie;if(!g||c.state==='closed')return;
    try{var P=g.gain,t=c.currentTime,t1=t+(delai||0);P.cancelScheduledValues(t);P.setValueAtTime(P.value,t);
      if(v===0)P.setTargetAtTime(0,t,tau);else{P.setTargetAtTime(1,t1,tau);P.setValueAtTime(1,t1+tau*6);}}catch(e){}};
  var baisse=function(){if(!FONDU||baisseT)return;baisseT=Date.now()||1;CTX.forEach(function(c){rampe(c,0,.03);});};
  var releve=function(delai){if(!baisseT)return;baisseT=0;CTX.forEach(function(c){rampe(c,1,.05,delai);});};
  addEventListener('ccInactif',baisse);
  addEventListener('ccActif',function(){releve(0);});
  document.addEventListener('pause',baisse);
  document.addEventListener('visibilitychange',function(){if(document.hidden)baisse();else releve(.15);},true);
  ['touchstart','pointerdown'].forEach(function(t){addEventListener(t,function(){releve(0);},{capture:true,passive:true});});







  var veilN=0,visT=Date.now();
  document.addEventListener('visibilitychange',function(){if(!document.hidden)visT=Date.now();},true);
  addEventListener('ccActif',function(){visT=Date.now();});
  setInterval(function(){try{
    for(var k9=CTX.length-1;k9>=0;k9--){if(!CTX[k9]||CTX[k9].state==='closed')CTX.splice(k9,1);} 
    if(document.hidden||Date.now()-visT<900)return; 
    var fait=[];
    if(autreParInterruption())return;
    if(baisseT&&Date.now()-baisseT>900){releve(0);fait.push('fondu relevé');}
    for(var i=0;i<CTX.length;i++){var c=CTX[i];if(!c||c.state==='closed')continue;
      var g=c.__ccSortie;if(g&&!baisseT&&c.state==='running'&&g.gain.value<.9){var v0=g.gain.value;rampe(c,1,.05,0);fait.push('gain de sortie '+v0.toFixed(2)+' → 1');}




      if(c.state==='running'&&!baisseT){var h9=c.currentTime;if(c.__ccH===h9&&Date.now()-(c.__ccCoup||0)>5000){c.__ccCoup=Date.now();
          (function(cx,ix){try{var q9=su.call(cx);var suite=function(){try{var r9=re.call(cx);if(r9&&r9.catch)r9.catch(function(){});}catch(e){}};if(q9&&q9.then)q9.then(suite,suite);else suite();}catch(e){}})(c,i);
          fait.push('contexte '+i+' running mais horloge arrêtée : endormi puis réveillé');}
        c.__ccH=h9;}else c.__ccH=-1;
      if(c.state!=='running'&&!c.__ccVeille&&window.__ccAutreSon!==1){try{var p9=re.call(c);if(p9&&p9.catch)p9.catch(function(){});}catch(e){}fait.push('contexte '+i+' '+c.state+' relancé');}}
    if(typeof window.__ccSonVeut==='function'&&window.__ccSonVeut()){try{window.__ccSonReveil();}catch(e){}fait.push('contexte du jeu endormi alors que le jeu veut du son : réveil');}
    if(fait.length&&veilN<6&&window.__ccNote){veilN++;window.__ccNote('son','veilleur : '+fait.join(' · ')+' · états '+CTX.map(function(c){return c?c.state+(c.__ccVeille?'(veille)':''):'-';}).join(','));}
  }catch(e){}},700); 




  var cache=function(){try{if(P.SplashScreen)P.SplashScreen.hide({fadeOutDuration:250});}catch(e){}};
  if(document.readyState!=='loading')setTimeout(cache,60);else document.addEventListener('DOMContentLoaded',function(){setTimeout(cache,60);});
  setTimeout(cache,30000);
 
  document.addEventListener('cc:revele',function(){try{if(P.SerpentNatif)P.SerpentNatif.retire();}catch(e){}});



  try{if(P.SerpentNatif&&P.SerpentNatif.montre){var pm=P.SerpentNatif.montre();if(pm&&pm.catch)pm.catch(function(){});}}catch(e){}







  var musSauve=null;
  var ctxDort=function(){
    if(!AC0||!su)return;
    for(var i=0;i<CTX.length;i++){var c=CTX[i];
      if(c&&c.state==='running'&&!c.__ccParti){try{c.__ccParti=true;var p9=su.call(c);if(p9&&p9.catch)p9.catch(function(){});}catch(e){}}}
  };
  var ctxReveil=function(){
    if(!AC0||!re)return;
    for(var i=0;i<CTX.length;i++){var c=CTX[i];
      if(c&&c.__ccParti){c.__ccParti=false;if(c.state!=='closed'&&!c.__ccVeille){try{var p9=re.call(c);if(p9&&p9.catch)p9.catch(function(){});}catch(e){}}}}
  };
  var musVide=function(){try{
    ctxDort();
    var el=document.getElementById('musique');if(!el||musSauve)return;
    var s=el.getAttribute('src');if(!s)return;
    musSauve={s:s,t:el.currentTime||0};
    el.pause();el.removeAttribute('src');el.load();
    if(navigator.audioSession)navigator.audioSession.type='ambient';
    if(navigator.mediaSession){navigator.mediaSession.metadata=null;navigator.mediaSession.playbackState='none';}
    dit('musique : source retirée (arrière-plan)');
  }catch(e){}};
  var musRend=function(){try{
    ctxReveil();
    var m=musSauve;musSauve=null;if(!m)return;
    var el=document.getElementById('musique');if(!el||el.getAttribute('src'))return;
    el.src=m.s;
    el.addEventListener('loadedmetadata',function r(){el.removeEventListener('loadedmetadata',r);try{if(m.t>0&&m.t<(el.duration||1e9))el.currentTime=m.t;}catch(e){}});
    dit('musique : source rendue');
  }catch(e){}};
 
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){var reste=baisseT?baisseT+100-Date.now():0;
      if(reste>0&&reste<=100)setTimeout(function(){if(document.hidden)musVide();},reste);else musVide();}
    else musRend();},true);
  addEventListener('pagehide',musVide);













  var MAJ='https://raw.githubusercontent.com/sachaberes-lgtm/CAR-CASH-GIT/app-maj/';
  var U=P.CapacitorUpdater;
  if(U){
    var vSup=function(a,b){a=String(a||'0').split('.');b=String(b||'0').split('.');
      for(var i=0;i<Math.max(a.length,b.length);i++){var x=+a[i]||0,y=+b[i]||0;if(x!==y)return x>y;}return true;};
    var lire=function(u){var H=P.CapacitorHttp;
      if(H&&H.get)return H.get({url:u,headers:{'Cache-Control':'no-cache'}}).then(function(r){
        if(r.status!==200)throw new Error('HTTP '+r.status);return typeof r.data==='string'?JSON.parse(r.data):r.data;});
      return fetch(u,{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();});};






    var ls=function(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}return null;};
    var refus=function(){try{return JSON.parse(ls('ccMajRefus')||'[]');}catch(e){return [];}};
    var refusee=function(v){return refus().filter(function(x){return x===v;}).length>1;};
    var ici0=fetch('maj.json',{cache:'no-store'}).then(function(r){return r.json();}).catch(function(){return {};});
    var bilanEssai=function(){var essai=ls('ccMajEssai');if(!essai)return Promise.resolve();
      return ici0.then(function(ici){
        if(ici.version===essai){ls('ccMajEssai',null);dit('maj : la version '+essai+' a démarré');return;}
        return U.getNextBundle().then(function(n){if(n&&n.version===essai)return;
          var r=refus();r.push(essai);ls('ccMajRefus',JSON.stringify(r.slice(-20)));ls('ccMajEssai',null);
          dit('maj : la version '+essai+' a échoué'+(refusee(essai)?', elle ne sera plus retentée':' une fois'));}).catch(function(){});});};





    var plusNeuf=function(d,ici){return !!ici.version&&d.version!==ici.version&&Date.parse(d.date||'')>Date.parse(ici.date||'');};
    var majPose=function(ici){
      var m=null;try{m=JSON.parse(ls('ccMajPret')||'null');}catch(e){}
      if(!m)return;
      if(document.hidden){
        var devant=function(){if(document.hidden)return;document.removeEventListener('visibilitychange',devant);if(!window.__gameReady)majPose(ici);};
        document.addEventListener('visibilitychange',devant);return;}
      ls('ccMajPret',null);
      if(!m.id||!plusNeuf(m,ici)||refusee(m.version))return;
      ls('ccMajEssai',m.version);dit('maj : la version '+m.version+' s’applique');
      try{window.stop();}catch(e){}
      setTimeout(function(){location.reload();},8000);
      U.set({id:m.id}).catch(function(e){dit('maj : impossible à appliquer',e&&e.message);ls('ccMajEssai',null);location.reload();});};
    ici0.then(majPose);
    var majVerif=function(){
      if(navigator.onLine===false)return;
      var der;
      Promise.all([ici0,U.getBuiltinVersion().catch(function(){return {};}),lire(MAJ+'latest.json?t='+Date.now())])
      .then(function(t){var ici=t[0]||{},natif=(t[1]||{}).version;der=t[2]||{};
        if(!der.version||!der.manifest||der.version===ici.version){dit('maj : à jour',ici.version);return null;}






        var dI=Date.parse(ici.date||''),dD=Date.parse(der.date||'');
        if(!ici.version||!(dI>0)||!(dD>0)){dit('maj : version ou date illisible, rien');return null;}
        if(dD<=dI){dit('maj : '+der.version+' est plus ancienne que cette app, ignorée');return null;}
        if(refusee(der.version)){dit('maj : '+der.version+' a déjà échoué ici, ignorée');return null;}
        if(der.natifMin&&!vSup(natif,der.natifMin)){dit('maj : demande une app plus récente',der.natifMin,natif);return null;}
        return U.list().then(function(l){




          var L9=(l&&l.bundles)||[],fini=function(b){return b.status==='pending'||b.status==='success';},deja=L9.filter(function(b){return b.version===der.version&&fini(b);})[0];
          if(!deja&&enRoute()&&L9.some(function(b){return b.status==='downloading';})){dit('maj : un téléchargement court déjà');return null;}
          L9.forEach(function(b){if(b!==deja&&b.status!=='success'&&b.version!==ici.version&&U.delete)U.delete({id:b.id}).catch(function(){});});
          if(deja)return deja;
          dit('maj : téléchargement',der.version);enRoute(1);
          return U.download({url:MAJ+'latest.json',version:der.version,
            manifest:der.manifest.map(function(e){return {file_name:e.f,file_hash:e.h,download_url:MAJ+'f/'+e.h};})})
            .then(function(b){enRoute(0);return b;},function(e){enRoute(0);throw e;});});})
      .then(function(b){if(b&&b.id){ls('ccMajPret',JSON.stringify({id:b.id,version:der.version,date:der.date}));dit('maj : prête pour le prochain lancement',der.version);}})
      .catch(function(e){dit('maj : rien',e&&e.message);});};
 
    var enRoute=function(v){try{if(v===undefined)return sessionStorage.getItem('ccMajRoute')==='1';if(v)sessionStorage.setItem('ccMajRoute','1');else sessionStorage.removeItem('ccMajRoute');}catch(e){}return false;};
    var tours=0,guet=setInterval(function(){
      if(!window.__gameReady&&++tours<240)return;clearInterval(guet);
      if(!window.__gameReady)return;
      U.notifyAppReady().catch(function(){});
      setTimeout(function(){bilanEssai().then(majVerif);},4000);},500);



    var tCale=0,guetCale=setInterval(function(){
      if(window.__gameReady||++tCale>240){clearInterval(guetCale);return;}
      var c=document.getElementById&&document.getElementById('ccCrash');if(!c||(c.dataset&&c.dataset.lent))return;clearInterval(guetCale);
      ici0.then(function(ici){if(!ici.version||ls('ccMajEssai')!==ici.version||!U.reset)return;
        dit('maj : la version '+ici.version+' plante au démarrage, retour à celle d’avant');U.reset({toLastSuccessful:true}).catch(function(){});});},500);

  }




  (function(){
    var t={dcl:null,pret:null},fini=false;
    var ms=function(x){return x==null?'?':Math.round(x);};
    var rapport=function(){
      if(fini)return;fini=true;
      var jeu='en ligne',tr='-',du='-',fi=null;
      try{var R=performance.getEntriesByType('resource');
        for(var i=0;i<R.length;i++)if(/\/jeu(\.[0-9a-f]+)?\.js(\?|$)/.test(R[i].name)){fi=R[i];break;}
        if(fi){tr=Math.round(fi.transferSize||0);du=ms(fi.duration);}}catch(e){}
 
      try{var sc=document.querySelector('script[src*="jeu."]');if(sc||fi)jeu='fichier';}catch(e){}
      var m='jeu '+jeu+' · origine→DCL '+ms(t.dcl)+' ms · origine→prêt '+ms(t.pret)+' ms · DCL→prêt '+ms(t.pret==null||t.dcl==null?null:t.pret-t.dcl)+' ms'+
        (fi?' · jeu.js transfert '+tr+' o, durée '+du+' ms (début '+ms(fi.startTime)+', fin '+ms(fi.responseEnd)+')':(jeu==='fichier'?' · jeu.js : aucune entrée resource':''));
      dit('CHARGEMENT '+m);
      try{if(window.__ccNote)window.__ccNote('chargement',m);}catch(e){}
    };
    var pret=function(){if(t.pret!=null)return;t.pret=performance.now();setTimeout(rapport,300);};
    document.addEventListener('DOMContentLoaded',function(){t.dcl=performance.now();});
    var v=window.__gameReady;
    if(v){pret();}
    else{try{Object.defineProperty(window,'__gameReady',{configurable:true,enumerable:true,get:function(){return v;},set:function(x){v=x;if(x)pret();}});}catch(e){}
      var n=0,g=setInterval(function(){if(window.__gameReady)pret();if(t.pret!=null||++n>400)clearInterval(g);},50);}
  })();





  (function(){
    var gardes=[];
    var efface=function(){try{var M=navigator.mediaSession;if(!M)return;M.metadata=null;M.playbackState='none';
      ['play','pause','stop','seekbackward','seekforward','seekto','previoustrack','nexttrack'].forEach(function(a){try{M.setActionHandler(a,null);}catch(e){}});}catch(e){}};
    var decharge=function(){
      if(gardes.length)return;
      try{var L=document.querySelectorAll('audio,video');
        for(var i=0;i<L.length;i++){var el=L[i],src=el.getAttribute('src');
          if(!src)continue;
          gardes.push({el:el,src:src,t:el.currentTime||0,jouait:!el.paused});
          try{el.pause();}catch(e){}
          el.removeAttribute('src');try{el.load();}catch(e){}}}catch(e){}
      efface();
      if(gardes.length)dit('vignette lecture : '+gardes.length+' média(s) déchargé(s)');
    };
    var recharge=function(){
      var G=gardes;gardes=[];
      G.forEach(function(g){try{
        if(g.el.getAttribute('src'))return;
        g.el.setAttribute('src',g.src);g.el.load();
        if(g.t>0)g.el.addEventListener('loadedmetadata',function f(){g.el.removeEventListener('loadedmetadata',f);try{g.el.currentTime=g.t;}catch(e){}});
      }catch(e){}});
      if(G.length)dit('vignette lecture : '+G.length+' média(s) rechargé(s)');
    };
    document.addEventListener('visibilitychange',function(){if(document.hidden)decharge();else recharge();});
    addEventListener('pagehide',decharge);
    addEventListener('pageshow',function(){if(!document.hidden)recharge();});
    document.addEventListener('freeze',decharge);
    window.__ccVignette={decharge:decharge,recharge:recharge};
  })();






  (function(){
    var K='ccVie',lsv=function(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}return null;};
    var av=lsv(K),t0=+lsv(K+'T')||0,mm=null;try{mm=sessionStorage.getItem('ccVieS');}catch(e){}
    if(av==='avant')document.addEventListener('DOMContentLoaded',function(){try{
      window.__ccNote('contexte','page d’avant non fermée proprement ('+(mm?'même session : processus web tué':'nouvelle session : app tuée, redémarrée ou plantée')+') · dernier signe de vie il y a '+Math.round((Date.now()-t0)/1000)+' s');}catch(e){}});
    var pose=function(){lsv(K,document.hidden?'fond':'avant');lsv(K+'T',String(Date.now()));try{sessionStorage.setItem('ccVieS','1');}catch(e){}};
    pose();
    document.addEventListener('visibilitychange',pose);
    document.addEventListener('pause',function(){lsv(K,'fond');});
    document.addEventListener('resume',pose);
    addEventListener('pagehide',function(){lsv(K,'fond');});
    setInterval(function(){if(!document.hidden)lsv(K+'T',String(Date.now()));},15000);
  })();

 
  if(!DEBUG)return;
  var dehors={},nDehors=0,nIci=0;
  var note=function(u,via){if(!u)return;var s=String(u);
    if(/^(data|blob|about|javascript):/i.test(s))return;
    if(interne(s)){nIci++;return;}
    if(!dehors[s]){dehors[s]=1;nDehors++;console.warn('[natif] RÉSEAU HORS DE L’APP ('+via+') : '+s);}};
  try{var f0=window.fetch;if(f0)window.fetch=function(r){note(r&&r.url?r.url:r,'fetch');return f0.apply(this,arguments);};}catch(e){}
  try{var xo=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){note(u,'xhr');return xo.apply(this,arguments);};}catch(e){}
  try{if(navigator.sendBeacon){var sb=navigator.sendBeacon.bind(navigator);navigator.sendBeacon=function(u){note(u,'beacon');return sb.apply(null,arguments);};}}catch(e){}
  ['WebSocket','EventSource'].forEach(function(k){try{var K=window[k];if(!K)return;
    var W=function(u){note(u,k);return Reflect.construct(K,arguments,new.target||W);};W.prototype=K.prototype;Object.setPrototypeOf(W,K);window[k]=W;}catch(e){}});
  try{['HTMLImageElement','HTMLScriptElement','HTMLMediaElement','HTMLSourceElement','HTMLIFrameElement'].forEach(function(n){
    var K=window[n];if(!K)return;var d=Object.getOwnPropertyDescriptor(K.prototype,'src');if(!d||!d.set)return;
    Object.defineProperty(K.prototype,'src',{configurable:true,enumerable:d.enumerable,get:d.get,
      set:function(v){note(v,n.replace(/^HTML|Element$/g,''));return d.set.call(this,v);}});});}catch(e){}
  try{new PerformanceObserver(function(l){l.getEntries().forEach(function(en){note(en.name,'ressource');});}).observe({type:'resource',buffered:true});}catch(e){}
  addEventListener('error',function(e){console.error('[natif] ERREUR JS : '+(e.message||e)+' @ '+(e.filename||'')+':'+(e.lineno||0));});
  addEventListener('unhandledrejection',function(e){var r=e.reason;console.warn('[natif] promesse rejetée : '+(r&&r.message||r));});
  var bilan=function(t){console.log('[natif] BILAN RÉSEAU '+t+' : '+nDehors+' adresse(s) hors de l’app, '+nIci+' chargement(s) locaux'+
    ' · localStorage cashcarSave '+(function(){try{return localStorage.cashcarSave?'présent':'absent';}catch(e){return 'illisible';}})()+
    ' · langue de l’appareil vue par la page : '+navigator.language+' ['+(navigator.languages||[]).join(',')+'] → jeu en '+document.documentElement.lang);};
  setTimeout(function(){bilan('15 s');},15000);setTimeout(function(){bilan('60 s');},60000);

  if(SONDE_AVANT||/[?&]pouls=1\b/.test(location.search)){
  var nIm=0;(function f(){nIm++;requestAnimationFrame(f);})();
  setInterval(function(){try{var e=document.elementFromPoint(innerWidth/2,innerHeight/2),d=window.dbgState?window.dbgState():null;
    console.log('[natif] POULS '+Math.round(nIm/4)+' i/s · centre '+(e?(e.id?'#'+e.id:e.tagName)+(e.className&&e.className.baseVal===undefined?'.'+String(e.className).split(' ').join('.'):''):'∅')+
      ' · son ['+CTX.map(function(c){return c.state+(c.__ccVeille?'(veille)':'');}).join(',')+']'+
      ' · erreur '+(window.__loopErr||'—')+' · état '+(d?JSON.stringify(d).slice(0,220):'—'));}catch(err){console.log('[natif] POULS ?',err.message);}nIm=0;},4000);
  }
  window.ccNatif={bilan:bilan,dehors:dehors,ctx:CTX};
  dit('colle native prête',navigator.userAgent);
})();
