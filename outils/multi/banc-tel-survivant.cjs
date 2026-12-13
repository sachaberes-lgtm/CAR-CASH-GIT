/* LE PARCOURS DU SURVIVANT AU TÉLÉPHONE (13/12, session VERIF MULTI MOBILE) — banc local.
   Chrome du Mac sans fenêtre et MUET, format iPhone (tactile, ?tel=1 = ALLEGE), le serveur de salles déjà lancé (--port).
   Parcours par de vraies tapes au doigt (Input.dispatchTouchEvent au centre de chaque bouton, après avoir vérifié que rien ne le couvre) :
   accueil → JOUER → choix → SURVIVANT → JOUER (classée) → recherche → départ → course → retour d'arrière-plan → mort → ÉLIMINÉ → fin → accueil → solo.
     node outils/multi/banc-tel-survivant.cjs --orient=portrait|paysage [--port=8813] [--cdp=9617] [--tag=x] [--plus=a=1&b=2] [--court=1] [--photos=dossier]
   Le serveur : PORT=8813 JOURNAL=0 node serveur-multi/serveur.cjs (il sert aussi le jeu). --court=1 s'arrête après le GO (JSON lourds, ombres des adversaires).
   Sous le verrou commun (verrou-banc.sh). Photos dans .banc-verif/photos/<tag>-NN-<étape>.jpg ; bilan JSON sur la sortie. */
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const PORT=+(opt.port||8813),CDP=+(opt.cdp||9617),ORIENT=opt.orient||'portrait',TAG=opt.tag||ORIENT;
const W=ORIENT==='paysage'?844:390,H=ORIENT==='paysage'?390:844;
/* (13/12, DEBUG MULTI 3) Chrome du Mac, de Windows ou de Linux, ou celui de CHROME=… */
const CHROME=process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'google-chrome');
const PH=opt.photos||path.join(process.cwd(),'.banc-verif','photos'); /* photos hors du dépôt suivi (.banc-verif/ est à ignorer : .git/info/exclude) */fs.mkdirSync(PH,{recursive:true});
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const getJson=u=>new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));
const putJson=u=>new Promise((ok,ko)=>{const r=http.request(u,{method:'PUT'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});
const enfants=[];function tueTout(){for(const c of enfants){try{if(process.platform==='win32')require('child_process').spawnSync('taskkill',['/F','/T','/PID',String(c.pid)],{stdio:'ignore'});else process.kill(-c.pid,'SIGKILL');}catch(e){}}enfants.length=0;}
process.on('exit',tueTout);process.on('SIGINT',()=>{tueTout();process.exit(2);});
const journal=[],erreurs=[],consoleErr=[];let nPh=0;
const note=(k,v)=>{journal.push([k,v]);console.log('·',k,typeof v==='string'?v:JSON.stringify(v));};
async function main(){
  const libre=await new Promise(ok=>{const s=require('net').createServer().once('error',()=>ok(false)).once('listening',()=>{s.close();ok(true);}).listen(CDP,'127.0.0.1');});
  if(!libre)throw new Error('port CDP '+CDP+' déjà pris');
  const udd=fs.mkdtempSync(path.join(os.tmpdir(),'cc-verif-tel-'));
  const chrome=spawn(CHROME,['--headless=new','--remote-debugging-port='+CDP,'--user-data-dir='+udd,'--no-first-run','--no-default-browser-check','--mute-audio',
    '--window-size='+W+','+H,'--ignore-gpu-blocklist','--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:'ignore',detached:true});enfants.push(chrome);
  for(let i=0;i<300;i++){try{await getJson('http://127.0.0.1:'+CDP+'/json/version');break;}catch(e){await dort(200);}}
  const t=await putJson('http://127.0.0.1:'+CDP+'/json/new?about:blank');
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;});
  let n=0;const att={};
  ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&att[r.id]){const a=att[r.id];delete att[r.id];r.error?a.ko(new Error(JSON.stringify(r.error))):a.ok(r.result);}
    else if(r.method==='Runtime.exceptionThrown'){const d=r.params.exceptionDetails;erreurs.push(String((d.exception&&d.exception.description)||d.text).split('\n').slice(0,3).join(' | ').slice(0,400));}
    else if(r.method==='Runtime.consoleAPICalled'&&(r.params.type==='error'||r.params.type==='warning')){consoleErr.push(r.params.type+': '+r.params.args.map(a=>a.value!==undefined?String(a.value):(a.description||a.type)).join(' ').slice(0,300));}
    else if(r.method==='Log.entryAdded'&&r.params.entry.level==='error'){consoleErr.push('log: '+r.params.entry.text.slice(0,200)+' '+(r.params.entry.url||''));}};
  const call=(m,p)=>new Promise((ok,ko)=>{const id=++n;att[id]={ok,ko};ws.send(JSON.stringify({id,method:m,params:p||{}}));});
  const ev=async e=>{const r=await call('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,timeout:60000});if(r.exceptionDetails)throw new Error(String(r.exceptionDetails.exception&&r.exceptionDetails.exception.description||r.exceptionDetails.text).slice(0,300));return r.result.value;};
  const photo=async nom=>{const r=await call('Page.captureScreenshot',{format:'jpeg',quality:70});const f=path.join(PH,TAG+'-'+String(++nPh).padStart(2,'0')+'-'+nom+'.jpg');fs.writeFileSync(f,Buffer.from(r.data,'base64'));return path.basename(f);};
  const doigt=async(x,y)=>{await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await dort(70);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
  /* toucher un élément : son centre, après avoir vérifié qu'il est visible et que c'est bien lui (ou un enfant) qui reçoit le doigt */
  const tape=async(sel,nom)=>{
    const r=await ev("(function(){var e=document.querySelector("+JSON.stringify(sel)+");if(!e)return {err:'absent'};var b=e.getBoundingClientRect(),def=false;if(b.width>=2&&(b.top<0||b.bottom>innerHeight+1)){e.scrollIntoView({block:'center',behavior:'instant'});b=e.getBoundingClientRect();def=true;}var cs=getComputedStyle(e);"+
      "if(b.width<2||b.height<2||cs.visibility==='hidden'||cs.display==='none')return {err:'invisible',b:[b.left,b.top,b.width,b.height]};var x=b.left+b.width/2,y=b.top+b.height/2;var h=document.elementFromPoint(x,y);"+
      "var dessus=h&&h!==e&&!e.contains(h)?(h.id?'#'+h.id:h.tagName+'.'+String(h.className).slice(0,40)):null;return {x:x,y:y,dessus:dessus,def:def,hors:(b.left<0||b.top<0||b.right>innerWidth+1||b.bottom>innerHeight+1)};})()");
    if(r.err){note('TAPE '+(nom||sel),'IMPOSSIBLE : '+r.err+(r.b?' '+JSON.stringify(r.b):''));return false;}
    if(r.dessus)note('TAPE '+(nom||sel),'⚠ couvert par '+r.dessus);
    if(r.def)note('TAPE '+(nom||sel),'(sous le pli : défilé jusqu\'au bouton, comme le pouce)');
    if(r.hors)note('TAPE '+(nom||sel),'⚠ dépasse de l\'écran');
    await doigt(r.x,r.y);return true;};
  const attend=async(expr,ms,pas)=>{const t0=Date.now();while(Date.now()-t0<ms){try{if(await ev(expr))return true;}catch(e){}await dort(pas||300);}return false;};
  /* les fenêtres de fin de partie du solo (série de connexion, révélation d'une caisse) : on les passe comme un joueur */
  const degager=async(nom)=>{for(let i=0;i<25;i++){
      const st=await ev("(function(){var b=document.querySelector('#serieW .swBt');if(b&&b.getBoundingClientRect().width>2)return 'serie';var r=document.getElementById('m2Rev');if(r&&getComputedStyle(r).display!=='none'&&r.getBoundingClientRect().width>2&&+getComputedStyle(r).opacity>0.05)return 'rev';return '';})()");
      if(!st)return;if(i===0)note('fenêtre '+nom,st+' '+await photo(nom+'-'+st));
      if(st==='serie'){await dort(1500);await tape('#serieW .swBt','CONTINUER (série)');}else{await dort(1200);const bt=await ev("(function(){var b=Array.from(document.querySelectorAll('#m2Rev .m2RvBt, #m2Rev button')).find(function(x){var r=x.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(x).visibility!=='hidden';});if(!b)return null;var r=b.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];})()");if(bt)await doigt(bt[0],bt[1]);else await doigt(W/2,H*0.82);} /* une révélation avec son bouton (RÉCUPÈRE) : on le touche */
      await dort(1300);}
    note('fenêtre '+nom,'⚠ toujours là après 25 tapes');};
  const ouvert="(window.dbgMultiEcran?null:null),(function(){var p=document.querySelector('#multi .muP.on');return p?p.id:'';})()";
  await call('Page.enable');await call('Runtime.enable');await call('Log.enable');
  await call('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:2,mobile:true,screenOrientation:ORIENT==='paysage'?{type:'landscapePrimary',angle:90}:{type:'portraitPrimary',angle:0}});
  await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await call('Emulation.setUserAgentOverride',{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',platform:'iPhone'});
  /* son coupé dans la sauvegarde (règle du projet), auto-école passée, plaque faite ; un compteur d'images d'écran */
  await call('Page.addScriptToEvaluateOnNewDocument',{source:"try{if(!sessionStorage.ccVerif){sessionStorage.ccVerif=1;var s=JSON.parse(localStorage.getItem('cashcarSave')||'{}');s.sfx=false;s.mus=false;s.vox=false;s.tuto=1;s.permis=1;s.plq={m:'fr',x:'CC-161-LG',ok:1};localStorage.setItem('cashcarSave',JSON.stringify(s));localStorage.setItem('cashcarMultiPseudo','VERIF');}}catch(e){}"+
    "(function(){var s0=JSON.stringify;window.__js={n:0,t:0,l:0,max:0};window.__js.top=[];JSON.stringify=function(v){var t=performance.now(),r=s0.apply(this,arguments),d=performance.now()-t;if(r&&(d>1||r.length>20000)){window.__js.n++;window.__js.t+=d;window.__js.l+=r.length;if(d>window.__js.max)window.__js.max=d;if(window.__js.top.length<8)window.__js.top.push({ms:Math.round(d),ko:Math.round(r.length/1e3),cles:(v&&typeof v==='object'?Object.keys(v).slice(0,6).join(','):typeof v)});}return r;};})();"+
    "(function(){var R=window.requestAnimationFrame.bind(window);window.__imgN=0;var der=0;(function c(t){if(t!==der){der=t;window.__imgN++;}R(c);})();})();"});
  const url='http://localhost:'+PORT+'/?tel=1&lecon=non&plaque=0'+(opt.plus?'&'+opt.plus:'');
  await call('Page.navigate',{url});note('page',url+' · '+W+'×'+H);
  if(!await attend('!!window.__gameReady',120000,500))throw new Error('le jeu ne démarre pas');
  const muet=await ev("(function(){var s=JSON.parse(localStorage.cashcarSave);return {sfx:s.sfx,mus:s.mus,vox:s.vox};})()");note('son',muet);
  if(muet.sfx||muet.mus||muet.vox)throw new Error('son pas coupé : on arrête');
  /* le splash attend une tape */
  for(let i=0;i<40;i++){const sp=await ev("(function(){var s=document.getElementById('splash');if(!s)return false;var c=getComputedStyle(s);return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.05;})()");if(!sp)break;await doigt(W/2,H*0.6);await dort(700);}
  await dort(1500);note('accueil',await photo('accueil'));
  /* ---- JOUER → le choix des modes ---- */
  await tape('[data-m="play"]','JOUER (accueil)');
  if(!await attend(ouvert+"==='muChoix'",8000)){note('choix','PAS DE CHOIX ('+await ev(ouvert)+')');}
  await dort(600);note('choix',await photo('choix'));
  await tape('#muSurv','SURVIVANT');
  await attend(ouvert+"==='muEntree'",5000);await dort(800);note('entree',await photo('entree'));
  note('sonde',await ev("window.dbgSonde?window.dbgSonde():null"));
  await tape('#muJouerClasse','JOUER (classée)');
  await attend(ouvert+"==='muRecherche'",5000);await dort(1500);note('recherche',await photo('recherche'));
  /* (13/12, SURVIVANT FINITIONS TÉL, Sacha : « le bouton nitro pour faire une figure par-dessus un autre bouton nitro ») LES BOUTONS NITRO à l'écran :
     ceux qui se voient vraiment (affichés, opacité cumulée > 0,05), leur cadre, et s'ils se chevauchent. Noté à chaque changement, puis toutes les 100 ms autour du GO. */
  const NITRO_VIS="(function(){function vis(e){if(!e)return 0;var r=e.getBoundingClientRect();if(r.width<2||r.height<2)return 0;if(getComputedStyle(e).visibility==='hidden')return 0;var o=1;for(var p=e;p&&p.nodeType===1;p=p.parentElement){var c=getComputedStyle(p);if(c.display==='none')return 0;o*=+c.opacity;}return o;}"+
    "var out={};['mdGaz','tNitro','gbNitro'].forEach(function(id){var e=document.getElementById(id);var o=vis(e);if(o>.05){var r=e.getBoundingClientRect();out[id]={op:+o.toFixed(2),r:[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]};}});"+
    "var k=Object.keys(out),chev=false;for(var i=0;i<k.length;i++)for(var j=i+1;j<k.length;j++){var a=out[k[i]].r,b=out[k[j]].r;if(a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3])chev=k[i]+'+'+k[j];}return {vis:k.join(',')||'aucun',chev:chev,d:out};})()";
  let nitroAvant='';const nitroNote=async(qui)=>{const v=await ev(NITRO_VIS).catch(()=>null);if(!v)return v;if(v.vis+'|'+v.chev!==nitroAvant){nitroAvant=v.vis+'|'+v.chev;note('nitro · '+qui,v);if(v.chev)note('nitro-chevauche',await photo('nitro-chevauche'));}return v;};
  /* jusqu'au départ : la recherche, la préparation, la grille */
  const tR=Date.now();let vuCharge=false,vuDepart=false;const feuxVus={};
  while(Date.now()-tR<90000){const o=await ev(ouvert),d=await ev("(function(){var e=document.getElementById('muDepart');return e&&!e.hidden;})()");
    if(o==='muRecherche'&&/TROUV/.test(await ev("document.getElementById('muRechT').textContent"))&&!vuCharge){vuCharge=true;note('trouvee',await photo('partie-trouvee'));}
    if(d&&!vuDepart){vuDepart=true;await dort(1500);note('depart',await photo('depart-grille'));
      /* l'app cachée PENDANT LE DÉCOMPTE (la retenue pose paused) : la feuille PAUSE du solo ne doit pas s'ouvrir sur la grille */
      await ev("(function(){Object.defineProperty(document,'hidden',{configurable:true,get:function(){return true;}});Object.defineProperty(document,'visibilityState',{configurable:true,get:function(){return 'hidden';}});document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('visibilitychange'));})()");
      await dort(600);
      await ev("(function(){delete document.hidden;delete document.visibilityState;document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('visibilitychange'));})()");
      await dort(600);
      note('caché pendant le décompte',await ev("(function(){var m=window.dbgMulti(),d=window.dbgState();return {retenue:m.retenue,paused:d.paused,pan:!!document.querySelector('#tPanel.open')};})()"));}
    /* (13/12, SURVIVANT FINITIONS TÉL) les feux du HUD : une photo au 1er et au 3e feu, et l'état du 3e (cadre, couleur) avant et après son allumage */
    const fx=await ev("(function(){var F=document.getElementById('mdFeux');if(!F||!F.offsetParent)return null;var I=F.querySelectorAll('i'),n=0;I.forEach(function(i){if(i.classList.contains('on'))n++;});var c=getComputedStyle(I[2]);return {n:n,guide:F.classList.contains('mdGuide'),f3:{fond:c.backgroundColor,cadre:c.boxShadow.slice(0,90)}};})()").catch(()=>null);
    if(fx&&(fx.n===0||fx.n===1||fx.n===3)&&!feuxVus[fx.n]){feuxVus[fx.n]=1;note('feux '+fx.n,fx);note('feux-'+fx.n,await photo('feux-'+fx.n));}
    if(d)await nitroNote(fx?'feux '+fx.n:'grille');
    /* (13/12, DEBUG MULTI 3) le doigt posé sur NITRO au 3e feu et TENU jusqu'après le GO : la nitro du départ doit tenir en course (comme Espace au clavier) */
    if(fx&&fx.n===3&&!feuxVus.gaz){feuxVus.gaz=1;note('gaz tenu au 3e feu',await ev("(function(){var g=document.getElementById('mdGaz');if(!g||!g.offsetParent)return 'pas de bouton';g.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:7,pointerType:'touch'}));return 'appui';})()"));}
    if(await ev("(function(){var m=window.dbgMulti();return !!(m.on&&m.retenue===false&&m.jeu&&m.jeu.parti&&!m.jeu.fini);})()").catch(()=>false))break;
    await dort(500);}
  note('attente avant GO (s)',Math.round((Date.now()-tR)/1000));
  /* (13/12, SURVIVANT FINITIONS TÉL) le bouton NITRO vu toutes les 100 ms autour du GO (jamais deux, jamais aucun) ; le relevé du gaz tenu à 0,5 s s'y glisse */
  { const seq=[];const t9=Date.now();let gaz9=false;while(Date.now()-t9<3200){const v=await ev(NITRO_VIS).catch(()=>null);if(v)seq.push(v.vis+(v.chev?'(CHEVAUCHE)':''));
      if(feuxVus.gaz&&!gaz9&&Date.now()-t9>=500){gaz9=true;note('GAZ tenu : nitro en course 0,5 s après le GO',await ev("(function(){var d=window.dbgDepart?window.dbgDepart():null;return {nitro:window.dbgHudCalme().nitro,depart:d&&d.dep};})()").catch(e=>String(e)));}
      await dort(100);}
    const vides=seq.filter(x=>x==='aucun').length,chev=seq.filter(x=>/CHEVAUCHE/.test(x)).length;const comp=[];seq.forEach(x=>{if(!comp.length||comp[comp.length-1][0]!==x)comp.push([x,1]);else comp[comp.length-1][1]++;});
    note('nitro autour du GO (100 ms)',{suite:comp.map(c=>c[0]+'×'+c[1]).join(' → '),vides:vides,chevauche:chev}); await nitroNote('après le GO'); }
  if(feuxVus.gaz){await ev("window.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:7,pointerType:'touch'}))");await dort(400);note('GAZ relâché : nitro',await ev("window.dbgHudCalme().nitro").catch(e=>String(e)));}
  note('tailles des caisses',await ev("window.dbgTailles?window.dbgTailles():null"));
  const etat0=await ev("(function(){var m=window.dbgMulti();return {on:m.on,phase:m.phase,carte:m.carte,autres:Object.keys(m.autres).length,rtt:m.rtt,jeu:m.jeu};})()");note('course',etat0);
  await ev("window.dbgAuto&&window.dbgAuto(true,0,{vol:true})");
  await dort(1500);note('après le GO',await ev("(function(){var d=window.dbgState();return {paused:d.paused,pan:!!document.querySelector('#tPanel.open'),kmh:window.dbgMulti().jeu.kmh};})()"));
  note('JSON lourds (>1 ms ou >20 Ko) avant le GO',await ev("(function(){var j=window.__js;return {n:j.n,ms:Math.round(j.t),maxMs:Math.round(j.max),Mo:+(j.l/1e6).toFixed(2),top:j.top};})()"));
  note('ombres des adversaires',await ev("(function(){try{var o=window.dbgMobaOmbre();return o.multi;}catch(e){return String(e);}})()"));
  if(opt.court){note('fin','--court');process.exit(0);}
  await dort(2500);note('course-4s',await photo('course-4s'));
  /* le HUD et les boutons : ce qui se chevauche, ce qui sort de l'écran */
  const hud=await ev("(function(){var ids=['muCourse','muTete','muLignes','muFil','tNitro','tNitroZone','tFig','tGear','tSet','tSteer','tLeft','tRight','nitroWrap','pwrChip','auraHud','muEtiq','hud'];var R={};"+
    "ids.forEach(function(i){var e=document.getElementById(i);if(!e)return;var b=e.getBoundingClientRect(),c=getComputedStyle(e);if(b.width<2||b.height<2||c.display==='none'||c.visibility==='hidden'||+c.opacity<0.05)return;R[i]=[Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)];});"+
    "var ch=[];var A=['muCourse','muTete','muLignes'],B=['tNitro','tFig','tGear','tSet','tSteer','tLeft','tRight','nitroWrap','pwrChip'];A.forEach(function(a){B.forEach(function(b){var p=R[a],q=R[b];if(!p||!q)return;if(p[0]<q[2]&&q[0]<p[2]&&p[1]<q[3]&&q[1]<p[3])ch.push(a+' × '+b);});});"+
    "var hors=[];for(var k in R){var r=R[k];if(r[0]<-1||r[1]<-1||r[2]>innerWidth+1||r[3]>innerHeight+1)hors.push(k);}"+
    "var tN=document.getElementById('tNitro');var nb=tN?tN.getBoundingClientRect():null;var dessus=nb?document.elementFromPoint(nb.left+nb.width/2,nb.top+nb.height/2):null;"+
    "return {rects:R,chevauchent:ch,hors:hors,nitroRecoit:dessus?(dessus.id||dessus.tagName):null,lignes:document.querySelectorAll('#muLignes > *').length};})()");
  note('hud',hud);
  /* la cadence : images d'écran et images 3D dessinées sur 5 s */
  const c0=await ev("({a:window.__imgN,b:window.__imagesJeu|0,t:performance.now()})");await dort(5000);const c1=await ev("({a:window.__imgN,b:window.__imagesJeu|0,t:performance.now()})");
  note('cadence',{ecran:Math.round((c1.a-c0.a)/((c1.t-c0.t)/1000)),dessinees:Math.round((c1.b-c0.b)/((c1.t-c0.t)/1000))});
  note('course-12s',await photo('course-12s'));
  note('tailles en course',await ev("window.dbgTailles?window.dbgTailles():null"));
  /* ---- le retour d'arrière-plan sur téléphone (visibilitychange) et la pause de l'app (Capacitor « pause ») ---- */
  const avant=await ev("(function(){var m=window.dbgMulti(),d=window.dbgState();return {paused:d.paused,started:d.started,gameOver:d.gameOver,pan:!!document.querySelector('#tPanel.open'),on:m.on};})()");
  await ev("(function(){Object.defineProperty(document,'hidden',{configurable:true,get:function(){return true;}});Object.defineProperty(document,'visibilityState',{configurable:true,get:function(){return 'hidden';}});document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('visibilitychange'));})()");
  await dort(800);
  await ev("(function(){delete document.hidden;delete document.visibilityState;document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('visibilitychange'));})()");
  await dort(1200);
  const apresVis=await ev("(function(){var d=window.dbgState();return {paused:d.paused,pan:!!document.querySelector('#tPanel.open'),ecran:(document.querySelector('#multi .muP.on')||{}).id||''};})()");
  note('retour d\'arrière-plan',{avant:avant,apres:apresVis});
  if(apresVis.pan||apresVis.paused)note('retour-arriere-plan',await photo('retour-arriere-plan'));
  /* on remet la course comme avant si la pause s'est ouverte (REPRENDRE) */
  if(apresVis.pan){await tape('#tPanel .tp.go','REPRENDRE');await dort(3500);}
  await ev("document.dispatchEvent(new Event('pause'))");await dort(1000);
  const apresPause=await ev("(function(){var d=window.dbgState();return {paused:d.paused,pan:!!document.querySelector('#tPanel.open'),ecran:(document.querySelector('#multi .muP.on')||{}).id||''};})()");
  note('pause de l\'app (Capacitor)',apresPause);
  if(apresPause.pan||apresPause.paused){note('pause-app',await photo('pause-app'));if(apresPause.pan){await tape('#tPanel .tp.go','REPRENDRE');await dort(3500);}}
  /* le ⏸ en course : ABANDONNER ? puis CONTINUER */
  await tape('#tGear','⏸');await dort(700);note('pause-bouton',{ecran:await ev(ouvert)});note('abandonner',await photo('abandonner'));
  if(await ev(ouvert)==='muAband'){await tape('#muAbandNon','CONTINUER');await dort(500);}
  /* ---- (13/12, SURVIVANT FINITIONS TÉL) LE CLASSEMENT : caché hors du danger, visible et transparent dans les 10 s avant une explosion ---- */
  if(opt.danger!=='0'){
    note('classement hors danger',await ev("(function(){var C=document.getElementById('muCourse'),L=document.getElementById('muLignes');var r=C.getBoundingClientRect();return {liste:C.classList.contains('muListe'),lignesVisibles:L.offsetParent!==null,col:[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]};})()"));
    const dgr=await attend("(function(){var C=document.getElementById('muCourse');return !!(C&&C.classList.contains('muListe'));})()",75000,250);
    note('danger vu',dgr);
    if(dgr){await dort(1200);note('danger',await photo('danger'));
      note('classement en danger',await ev("(function(){var C=document.getElementById('muCourse'),L=document.getElementById('muLignes');var r=C.getBoundingClientRect(),l=L.getBoundingClientRect();return {coup:document.getElementById('muCoup').textContent,lignes:L.children.length,opacite:getComputedStyle(L).opacity,col:[Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)],liste:[Math.round(l.left),Math.round(l.top),Math.round(l.right),Math.round(l.bottom)]};})()"));
      const t0d=Date.now();const fini=await attend("(function(){var C=document.getElementById('muCourse');return !!(C&&!C.classList.contains('muListe'));})()",30000,200);
      note('classement visible (s)',+((Date.now()-t0d)/1000+1.2).toFixed(1));if(fini){await dort(400);note('apres-explosion',await photo('apres-explosion'));}}
  }
  /* ---- la mort : le pilote vise 400 m hors de la route ---- */
  await ev("window.dbgAuto(true,400)");
  const mort=await attend("(function(){var v=document.getElementById('muVerdict');return v&&getComputedStyle(v).opacity>0.3&&getComputedStyle(v).display!=='none';})()",40000,250);
  note('éliminé vu',mort);if(mort){await dort(500);note('elimine',await photo('elimine'));}
  /* la fin : seul humain mort, la course des bots s'arrête (bots_seuls) */
  const fin=await attend(ouvert+"==='muFin'",60000,500);note('fin vue',fin);
  if(!fin)note('ecran apres mort',await ev(ouvert)),note('spect',await photo('apres-mort'));
  await dort(3500);note('fin',await photo('fin'));
  note('fin texte',await ev("(function(){var e=document.getElementById('muFin');return e?e.innerText.replace(/\\s+/g,' ').slice(0,400):'';})()"));
  await dort(4000);note('fin-recompenses',await photo('fin-recompenses'));
  /* ---- retour à l'accueil, puis une partie SOLO ---- */
  await tape('#muMenu','ACCUEIL (fin)');await dort(2500);
  await degager('apres-multi');
  note('retour accueil',{ecran:await ev(ouvert),multi:await ev("window.dbgMulti().on"),started:await ev("window.dbgState().started")});
  note('accueil-apres',await photo('accueil-apres'));
  /* ---- une partie SOLO juste après, puis le garage et la boutique ---- */
  await tape('[data-m="play"]','JOUER (accueil, 2e fois)');await dort(1200);
  if(await ev(ouvert)==='muChoix'){note('choix 2',await photo('choix-2'));await tape('#muSolo','SOLO');}
  const soloPart=await attend("(function(){var d=window.dbgState();return d.started&&!d.gameOver&&d.s>5;})()",30000,400);
  note('solo parti',soloPart);await ev("window.dbgAuto&&window.dbgAuto(true,0,{vol:true})");
  await dort(5000);note('solo',await photo('solo'));
  note('solo etat',await ev("(function(){var d=window.dbgState();return {started:d.started,gameOver:d.gameOver,s:Math.round(d.s),multi:window.dbgMulti().on,paused:d.paused};})()"));
  const s0=await ev("({a:window.__imgN,b:window.__imagesJeu|0,t:performance.now()})");await dort(5000);const s1=await ev("({a:window.__imgN,b:window.__imagesJeu|0,t:performance.now()})");
  note('cadence solo',{ecran:Math.round((s1.a-s0.a)/((s1.t-s0.t)/1000)),dessinees:Math.round((s1.b-s0.b)/((s1.t-s0.t)/1000))});
  /* le retour d'arrière-plan en SOLO : la feuille PAUSE doit toujours s'ouvrir (le correctif ne vaut que pour le multi) */
  await ev("(function(){Object.defineProperty(document,'hidden',{configurable:true,get:function(){return true;}});Object.defineProperty(document,'visibilityState',{configurable:true,get:function(){return 'hidden';}});document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('visibilitychange'));})()");
  await dort(600);await ev("(function(){delete document.hidden;delete document.visibilityState;document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new Event('visibilitychange'));})()");await dort(900);
  const soloPause=await ev("(function(){var d=window.dbgState();return {paused:d.paused,pan:!!document.querySelector('#tPanel.open')};})()");note('solo : retour d\'arrière-plan',soloPause);
  if(soloPause.pan){note('solo-pause',await photo('solo-pause'));await tape('#tPanel .tp.go','REPRENDRE');await dort(3500);}
  await ev("document.dispatchEvent(new Event('pause'))");await dort(900);
  const soloPause2=await ev("(function(){var d=window.dbgState();return {paused:d.paused,pan:!!document.querySelector('#tPanel.open')};})()");note('solo : pause de l\'app',soloPause2);
  if(soloPause2.pan){await tape('#tPanel .tp.go','REPRENDRE');await dort(3500);}
  await ev("window.dbgAuto(true,400)");
  const soloFin=await attend("window.dbgState().gameOver",40000,400);note('solo fini',soloFin);await dort(4000);note('solo-fin',await photo('solo-fin'));
  await degager('apres-solo');
  /* l'écran de fin du solo → l'accueil → le garage → la boutique */
  if(await ev("(function(){var e=document.querySelector('[data-m=\"menu\"]');return !!(e&&e.getBoundingClientRect().width>2);})()"))await tape('[data-m="menu"]','MENU (fin du solo)');
  await dort(2500);await degager('accueil-solo');
  await tape('[data-m="garage"]','GARAGE');await dort(3500);note('garage',await photo('garage'));
  note('garage etat',await ev("(function(){try{return {garageOn:!!window.dbgGarage&&window.dbgGarage()};}catch(e){return String(e);}})()"));
    /* la boutique, depuis une page rechargée */
  await call('Page.navigate',{url});await attend('!!window.__gameReady',120000,500);
  for(let i=0;i<40;i++){const sp=await ev("(function(){var s=document.getElementById('splash');if(!s)return false;var c=getComputedStyle(s);return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.05;})()");if(!sp)break;await doigt(W/2,H*0.6);await dort(700);}
  await dort(1500);await degager('rechargee');
  const shopVu=await ev("(function(){var l=[].slice.call(document.querySelectorAll('[data-m=\"shop\"]')).filter(function(e){return e.getBoundingClientRect().width>2;});return l.length;})()");
  if(shopVu){await ev("(function(){var l=[].slice.call(document.querySelectorAll('[data-m=\"shop\"]')).filter(function(e){return e.getBoundingClientRect().width>2;});l[0].setAttribute('data-verif','1');})()");await tape('[data-verif="1"]','BOUTIQUE');await dort(4000);note('boutique',await photo('boutique'));}
  else note('boutique','bouton absent à l\'accueil');
  note('erreurs de page',erreurs);note('console (erreurs, avertissements)',consoleErr.filter(x=>!/sw\.js|404/.test(x)).slice(0,30));
  await call('Page.navigate',{url:'about:blank'});
}
main().then(()=>{tueTout();process.exit(0);},e=>{console.error('ÉCHEC :',e.message);console.log(JSON.stringify({erreurs,consoleErr:consoleErr.slice(0,20)},null,1));tueTout();process.exit(1);});
