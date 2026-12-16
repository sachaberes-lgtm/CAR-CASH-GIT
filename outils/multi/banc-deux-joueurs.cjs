/* DEUX JOUEURS EN SALLE PRIVÉE (13/12, session VERIF MULTI MOBILE) — banc local.
   Un Chrome du Mac sans fenêtre et MUET, deux profils séparés (Target.createBrowserContext : chacun sa sauvegarde, son pseudo, son jeton),
   format iPhone tactile, ?tel=1. L'HÔTE en portrait, l'INVITÉ en paysage. Le serveur de salles déjà lancé (--port).
   HÔTE : JOUER → SURVIVANT → salle privée → CRÉER → lit le code.   INVITÉ : JOUER → SURVIVANT → salle privée → tape le code → REJOINDRE → PRÊT.
   HÔTE : LANCER. Course (les deux pilotés par dbgAuto) ; l'INVITÉ perd le réseau ~7 s (Network.emulateNetworkConditions offline), puis le retrouve :
   il doit reprendre sa place et l'hôte le revoir rouler. Puis les deux meurent : ÉLIMINÉ, fin, REJOUER de l'hôte (retour en salle).
     node outils/multi/banc-deux-joueurs.cjs [--port=8813] [--cdp=9618] [--coupe=7000]
   Sous le verrou commun (verrou-banc.sh). Photos dans .banc-verif/photos/deux-<qui>-NN-<étape>.jpg. */
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const PORT=+(opt.port||8813),CDP=+(opt.cdp||9618),COUPE=+(opt.coupe||7000);
/* (13/12, DEBUG MULTI 3) Chrome du Mac, de Windows ou de Linux, ou celui de CHROME=… */
const CHROME=process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'google-chrome');
const PH=opt.photos||path.join(process.cwd(),'.banc-verif','photos'); /* photos hors du dépôt suivi (.banc-verif/ est à ignorer : .git/info/exclude) */fs.mkdirSync(PH,{recursive:true});
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const getJson=u=>new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));
const enfants=[];function tueTout(){for(const c of enfants){try{if(process.platform==='win32')require('child_process').spawnSync('taskkill',['/F','/T','/PID',String(c.pid)],{stdio:'ignore'});else process.kill(-c.pid,'SIGKILL');}catch(e){}}enfants.length=0;}
process.on('exit',tueTout);process.on('SIGINT',()=>{tueTout();process.exit(2);});
const note=(k,v)=>{console.log('·',k,typeof v==='string'?v:JSON.stringify(v));};
function prise(url){const ws=new WebSocket(url);let n=0;const att={},ecoute=[];
  ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&att[r.id]){const a=att[r.id];delete att[r.id];r.error?a.ko(new Error(JSON.stringify(r.error))):a.ok(r.result);}else for(const f of ecoute)f(r);};
  const call=(m,p)=>new Promise((ok,ko)=>{const id=++n;att[id]={ok,ko};ws.send(JSON.stringify({id,method:m,params:p||{}}));});
  return {ws,call,ecoute,pret:new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;})};}
async function onglet(navigateur,qui,W,H,pseudo){
  const {browserContextId}=await navigateur.call('Target.createBrowserContext',{disposeOnDetach:true});
  const {targetId}=await navigateur.call('Target.createTarget',{url:'about:blank',browserContextId,newWindow:true});
  const P=prise('ws://127.0.0.1:'+CDP+'/devtools/page/'+targetId);await P.pret;
  const O={qui,W,H,erreurs:[],consoleErr:[],nPh:0,call:P.call};
  P.ecoute.push(r=>{if(r.method==='Runtime.exceptionThrown'){const d=r.params.exceptionDetails;O.erreurs.push(String((d.exception&&d.exception.description)||d.text).split('\n').slice(0,3).join(' | ').slice(0,400));}
    else if(r.method==='Runtime.consoleAPICalled'&&(r.params.type==='error'||r.params.type==='warning')){O.consoleErr.push(r.params.type+': '+r.params.args.map(a=>a.value!==undefined?String(a.value):(a.description||a.type)).join(' ').slice(0,300));}
    else if(r.method==='Log.entryAdded'&&r.params.entry.level==='error'){O.consoleErr.push('log: '+r.params.entry.text.slice(0,200)+' '+(r.params.entry.url||''));}});
  O.ev=async e=>{const r=await P.call('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,timeout:60000});if(r.exceptionDetails)throw new Error(String(r.exceptionDetails.exception&&r.exceptionDetails.exception.description||r.exceptionDetails.text).slice(0,300));return r.result.value;};
  O.photo=async nom=>{const r=await P.call('Page.captureScreenshot',{format:'jpeg',quality:70});const f=path.join(PH,'deux-'+qui+'-'+String(++O.nPh).padStart(2,'0')+'-'+nom+'.jpg');fs.writeFileSync(f,Buffer.from(r.data,'base64'));return path.basename(f);};
  O.doigt=async(x,y)=>{await P.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await dort(70);await P.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
  O.tape=async(sel,nom)=>{
    const r=await O.ev("(function(){var e=document.querySelector("+JSON.stringify(sel)+");if(!e)return {err:'absent'};var b=e.getBoundingClientRect();var cs=getComputedStyle(e);"+
      "if(b.width<2||b.height<2||cs.visibility==='hidden'||cs.display==='none')return {err:'invisible'};var x=b.left+b.width/2,y=b.top+b.height/2;var h=document.elementFromPoint(x,y);"+
      "var dessus=h&&h!==e&&!e.contains(h)?(h.id?'#'+h.id:h.tagName+'.'+String(h.className).slice(0,40)):null;return {x:x,y:y,dessus:dessus,off:e.classList.contains('off')};})()");
    if(r.err){note(qui+' TAPE '+(nom||sel),'IMPOSSIBLE : '+r.err);return false;}
    if(r.dessus)note(qui+' TAPE '+(nom||sel),'⚠ couvert par '+r.dessus);
    if(r.off)note(qui+' TAPE '+(nom||sel),'⚠ bouton éteint (.off)');
    await O.doigt(r.x,r.y);return true;};
  O.attend=async(expr,ms,pas)=>{const t0=Date.now();while(Date.now()-t0<ms){try{if(await O.ev(expr))return true;}catch(e){}await dort(pas||300);}return false;};
  O.ouvert=()=>O.ev("(function(){var p=document.querySelector('#multi .muP.on');return p?p.id:'';})()");
  await P.call('Page.enable');await P.call('Runtime.enable');await P.call('Log.enable');await P.call('Network.enable');
  await P.call('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:2,mobile:true,screenOrientation:W>H?{type:'landscapePrimary',angle:90}:{type:'portraitPrimary',angle:0}});
  await P.call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await P.call('Emulation.setUserAgentOverride',{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',platform:'iPhone'});
  /* son coupé dans la sauvegarde (règle du projet), auto-école passée, plaque faite, pseudo à soi */
  await P.call('Page.addScriptToEvaluateOnNewDocument',{source:"try{if(!sessionStorage.ccVerif){sessionStorage.ccVerif=1;var s=JSON.parse(localStorage.getItem('cashcarSave')||'{}');s.sfx=false;s.mus=false;s.vox=false;localStorage.setItem('cashcarMultiRegles','1');s.tuto=1;s.permis=1;s.plq={m:'fr',x:'CC-161-LG',ok:1};localStorage.setItem('cashcarSave',JSON.stringify(s));localStorage.setItem('cashcarMultiPseudo',"+JSON.stringify(pseudo)+");}}catch(e){}"});
  await P.call('Page.navigate',{url:'http://localhost:'+PORT+'/?tel=1&lecon=non&plaque=0'});
  return O;}
async function jusquAuChoix(O){
  if(!await O.attend('!!window.__gameReady',150000,500))throw new Error(O.qui+' : le jeu ne démarre pas');
  const muet=await O.ev("(function(){var s=JSON.parse(localStorage.cashcarSave);return {sfx:s.sfx,mus:s.mus,vox:s.vox};})()");
  if(muet.sfx||muet.mus||muet.vox)throw new Error(O.qui+' : son pas coupé : on arrête');
  for(let i=0;i<40;i++){const sp=await O.ev("(function(){var s=document.getElementById('splash');if(!s)return false;var c=getComputedStyle(s);return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity>0.05;})()");if(!sp)break;await O.doigt(O.W/2,O.H*0.6);await dort(700);}
  await dort(1500);
  await O.tape('[data-m="play"]','JOUER');await O.attend("(function(){var p=document.querySelector('#multi .muP.on');return p&&p.id==='muChoix';})()",8000);await dort(500);
  await O.tape('#muSurv','SURVIVANT');await O.attend("(function(){var p=document.querySelector('#multi .muP.on');return p&&p.id==='muEntree';})()",5000);await dort(700);
  }
async function main(){
  const libre=await new Promise(ok=>{const s=require('net').createServer().once('error',()=>ok(false)).once('listening',()=>{s.close();ok(true);}).listen(CDP,'127.0.0.1');});
  if(!libre)throw new Error('port CDP '+CDP+' déjà pris');
  const udd=fs.mkdtempSync(path.join(os.tmpdir(),'cc-verif-deux-'));
  const chrome=spawn(CHROME,['--headless=new','--remote-debugging-port='+CDP,'--user-data-dir='+udd,'--no-first-run','--no-default-browser-check','--mute-audio',
    '--ignore-gpu-blocklist','--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:'ignore',detached:true});enfants.push(chrome);
  let ver=null;for(let i=0;i<300;i++){try{ver=await getJson('http://127.0.0.1:'+CDP+'/json/version');break;}catch(e){await dort(200);}}
  const NAV=prise(ver.webSocketDebuggerUrl);await NAV.pret;
  const A=await onglet(NAV,'hote',390,844,'HOTE'),B=await onglet(NAV,'invite',844,390,'INVITE');
  await Promise.all([jusquAuChoix(A),jusquAuChoix(B)]);
  /* LA PARTIE CLASSÉE PUBLIQUE (le seul chemin des joueurs : la salle privée n'existe qu'en ?prive=1 sur localhost) — les deux à 2 s d'écart */
  note('entrée',{hote:await A.photo('entree'),invite:await B.photo('entree')});
  await A.tape('#muJouerClasse','JOUER (classée)');await dort(2000);await B.tape('#muJouerClasse','JOUER (classée)');
  await dort(2500);note('recherche',{hote:await A.photo('recherche'),invite:await B.photo('recherche'),
    hoteT:await A.ev("(document.getElementById('muRechT')||{}).textContent"),inviteT:await B.ev("(document.getElementById('muRechT')||{}).textContent"),
    places:await A.ev("(document.getElementById('muPlaces')||{}).textContent")});
  /* jusqu'au départ des deux */
  const parti="(function(){var m=window.dbgMulti();return !!(m.on&&m.retenue===false&&m.jeu&&m.jeu.parti&&!m.jeu.fini);})()";
  const t0=Date.now();const okA=A.attend(parti,120000,500),okB=B.attend(parti,120000,500);
  const dep=await Promise.all([okA,okB]);note('départ (s)',{hote:dep[0],invite:dep[1],s:Math.round((Date.now()-t0)/1000)});
  if(!dep[0]||!dep[1])throw new Error('pas de départ');
  const qui=O=>O.ev("(function(){var m=window.dbgMulti();var a={};for(var k in m.autres)a[k]=m.autres[k].pseudo+(m.autres[k].vivant?'':' †');return {moi:m.moi&&m.moi.id,lien:m.lien,phase:m.phase,carte:m.carte,autres:a,kmh:m.jeu.kmh};})()");
  note('course hôte',await qui(A));note('course invité',await qui(B));
  await A.ev("window.dbgAuto&&window.dbgAuto(true,0,{vol:true})");await B.ev("window.dbgAuto&&window.dbgAuto(true,0,{vol:true})");
  await dort(4000);
  const idB=(await B.ev("window.dbgMulti().moi.id"));
  const vuParA=async()=>A.ev("(function(){var m=window.dbgMulti();var x=m.autres["+JSON.stringify(idB)+"];return x?{vivant:x.vivant,vu:x.vu,etats:x.etats,aff:x.aff}:null;})()");
  note('hôte voit l\'invité',await vuParA());
  note('course',{hote:await A.photo('course'),invite:await B.photo('course')});
  /* LA COUPURE : l'invité hors ligne */
  await B.call('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:-1,uploadThroughput:-1});
  const tC=Date.now();const vus=[];
  while(Date.now()-tC<COUPE){vus.push({t:Math.round((Date.now()-tC)/100)/10,lien:await B.ev("window.dbgMulti().lien"),parti:await B.ev("window.dbgMulti().jeu.parti"),pause:await B.ev("window.dbgMulti().jeu.pause")});await dort(1000);}
  note('invité pendant la coupure',vus);note('photo coupure',await B.photo('coupure'));
  note('hôte pendant la coupure voit l\'invité',await vuParA());
  await B.call('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1});
  const tR=Date.now();const repris=await B.attend("window.dbgMulti().lien==='ouvert'",20000,300);
  note('invité : lien rouvert',{ok:repris,s:Math.round((Date.now()-tR)/100)/10});
  await dort(4000);
  const vu1=await vuParA();await dort(1500);const vu2=await vuParA();
  note('hôte revoit l\'invité après reprise',{avant:vu1,apres:vu2});
  note('invité après reprise',await qui(B));note('photo reprise',await B.photo('reprise'));
  /* les morts : l'hôte d'abord, puis l'invité */
  await A.ev("window.dbgAuto&&window.dbgAuto(true,400)");
  const mortA=await A.attend("(function(){var m=window.dbgMulti();return !!(m.jeu.fini||m.spect);})()",30000,500);
  note('hôte mort',mortA);await dort(2500);note('hôte après sa mort',{ecran:await A.ouvert(),serie:await A.ev("(function(){var e=document.getElementById('serieW');return !!(e&&e.classList.contains('on')&&getComputedStyle(e).display!=='none');})()"),photo:await A.photo('mort')});await dort(3000);note('hôte 3 s plus tard',{ecran:await A.ouvert(),serie:await A.ev("(function(){var e=document.getElementById('serieW');return !!(e&&e.classList.contains('on')&&getComputedStyle(e).display!=='none');})()"),photo:await A.photo('mort-3s')});
  await B.ev("window.dbgAuto&&window.dbgAuto(true,400)");
  const finB=await B.attend("(function(){var p=document.querySelector('#multi .muP.on');var v=document.getElementById('muVerdict');return (p&&p.id==='muFin')||(v&&!v.hidden&&v.getBoundingClientRect().width>2);})()",40000,500);
  note('invité mort',finB);
  for(const O of [A,B]){
    const okFin=await O.attend("(function(){var p=document.querySelector('#multi .muP.on');if(p&&p.id==='muFin')return true;var v=document.getElementById('muVerdict');if(v&&!v.hidden&&v.getBoundingClientRect().width>2){v.click();}return false;})()",40000,800);
    await dort(1500);note(O.qui+' fin',{ok:okFin,serie:await O.ev("(function(){var e=document.getElementById('serieW');return !!(e&&e.classList.contains('on')&&getComputedStyle(e).display!=='none');})()"),titre:await O.ev("(document.getElementById('muFinT')||{}).textContent"),photo:await O.photo('fin')});}
  note('classement (hôte)',await A.ev("Array.from(document.querySelectorAll('#muClassement > *')).slice(0,4).map(function(l){return l.textContent.replace(/\\s+/g,' ').trim().slice(0,60);})"));
  for(const O of [A,B]){await dort(1200);await O.tape('#muMenu','MENU');await dort(2500);note(O.qui+' après MENU',{ecran:await O.ouvert(),serie:await O.ev("(function(){var e=document.getElementById('serieW');return !!(e&&e.classList.contains('on')&&getComputedStyle(e).display!=='none');})()"),multi:await O.ev("window.dbgMulti().on"),photo:await O.photo('menu')});}
  for(const O of [A,B])note(O.qui+' erreurs',{page:O.erreurs.slice(0,10),console:O.consoleErr.slice(0,12)});
}
main().then(()=>{tueTout();process.exit(0);},e=>{console.error('ÉCHEC :',e.message);tueTout();process.exit(1);});
