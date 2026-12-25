/* LE PILOTE DU CANYON FINAL (2026-11-17) : le VRAI jeu en Chrome sans fenêtre (CDP, muet), format iPhone, sous le verrou commun des bancs.
   node outils/banc-routes/canyon-final/pilote.mjs <scenario.mjs> [cle=valeur …]
   Le scénario exporte `default async function(api, args)` ; api :
     charger({graine, meteo, carte='canyon', tel=1, q='', taille:[l,h,dpr], attente=4})  → recharge la page et lance une course sur la carte (pistegraine)
       vraiDepart:1 → JOUER attend la puce comme chez le joueur (sans lui, `?attente=0` : la course part tout de suite, et à froid elle part NOIRE — un effet du banc, pas du jeu)
     ev(expr, delaiMs)   → évalue dans la page (promesses attendues, valeur rendue par copie)
     photo(fichier)      → capture PNG de l'écran
     taille(l, h, dpr)   → format de l'écran (390×844 portrait, 844×390 paysage)
     dort(ms), log(...)
   Le jeu n'est pas modifié : tout passe par les crochets dbg*. Jamais de son (sfx, mus, vox coupés dans la sauvegarde, Chrome muet). */
import {spawn,spawnSync} from 'node:child_process';
import fs from 'node:fs';import path from 'node:path';import os from 'node:os';
const RACINE=path.resolve(new URL('../../..',import.meta.url).pathname),JEU=path.join(RACINE,'VERSION PRINCIPALE');
let LOCK='';const PLACES=['/private/tmp/cashcar-banc.lock/qui','/private/tmp/cashcar-banc.lock.2/qui']; /* (24/12/2026) les DEUX places du verrou commun (verrou-banc.sh), pas la première seulement */
const args={};for(const a of process.argv.slice(3)){const i=a.indexOf('=');if(i>0)args[a.slice(0,i)]=a.slice(i+1);else args[a]='1';}
const QUI=args.qui||'canyon-final';const scen=(await import(path.resolve(process.argv[2]))).default;
/* (24/12/2026) UNE COPIE FIGÉE du jeu, prise au lancement (cp -c : un clone du disque, instantané, sans place) : on peut continuer à modifier le code pendant que le banc attend son tour ; fige=0 : le dossier vivant */
let WEB=JEU,COPIE='';if(args.fige!=='0'){COPIE=fs.mkdtempSync(path.join(os.tmpdir(),'cc-jeu-'));const r=spawnSync('cp',['-Rc',JEU,COPIE+'/jeu']);if(r.status===0)WEB=COPIE+'/jeu';}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* le verrou pris ICI (même protocole que verrou-banc.sh : un dossier, `qui` = pid, heure, nom ; plus de 15 min = abandonné) : pas de processus d'attente orphelin si on arrête le banc */
const TENU=args.verrou==='0'; /* (24/12/2026) verrou=0 : l'appelant tient déjà le verrou (verrou-banc.sh) et lance plusieurs pilotes de PHOTOS ensemble ; jamais pour une mesure de temps */
if(!TENU){while(!LOCK){for(const L9 of PLACES){const D=path.dirname(L9);try{fs.mkdirSync(D);fs.writeFileSync(L9,process.pid+' '+Math.floor(Date.now()/1000)+' '+QUI+'\n');LOCK=L9;console.log('verrou pris par '+QUI);break;}catch(e){}
    let t=0;try{t=+fs.readFileSync(L9,'utf8').split(' ')[1];}catch(e){}
    if(t&&Date.now()/1000-t>900){console.log('verrou abandonné, repris');try{fs.rmSync(D,{recursive:true,force:true});}catch(e){}}}
  if(!LOCK)await sleep(900+Math.random()*400);}}
const garde=setInterval(()=>{try{if(LOCK&&fs.readFileSync(LOCK,'utf8').startsWith(process.pid+' '))fs.writeFileSync(LOCK,process.pid+' '+Math.floor(Date.now()/1000)+' '+QUI+'\n');}catch(e){}},240000);
const PS=20000+Math.floor(Math.random()*4000),PC=26000+Math.floor(Math.random()*4000);
const srv=spawn('python3',['-m','http.server',String(PS),'--directory',WEB],{detached:true,stdio:'ignore'});
const prof=fs.mkdtempSync(path.join(os.tmpdir(),'cc-canyon-final-'));
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--mute-audio','--disable-component-update','--disable-features=OptimizationGuideModelDownloading,OptimizationHints','--remote-debugging-port='+PC,'--user-data-dir='+prof,'--window-size=844,390','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{detached:true,stdio:'ignore'});
let fini=false;
const fin=()=>{if(fini)return;fini=true;clearInterval(garde);try{process.kill(-srv.pid);}catch(e){}try{process.kill(-chrome.pid);}catch(e){}try{fs.rmSync(prof,{recursive:true,force:true});}catch(e){}
  if(COPIE)try{fs.rmSync(COPIE,{recursive:true,force:true});}catch(e){}
  try{if(LOCK&&fs.readFileSync(LOCK,'utf8').startsWith(process.pid+' ')){fs.rmSync(path.dirname(LOCK),{recursive:true,force:true});console.log('verrou rendu');}}catch(e){}};
process.on('exit',fin);process.on('SIGINT',()=>{fin();process.exit(1);});process.on('SIGTERM',()=>{fin();process.exit(1);});
let tabs;for(let i=0;i<90;i++){try{tabs=await (await fetch(`http://127.0.0.1:${PC}/json/list`)).json();if(tabs.length)break;}catch(e){}await sleep(1000);}
const tgt=tabs.find(t=>t.type==='page');const ws=new WebSocket(tgt.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend=new Map(),erreurs=[];
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id);}
  else if(d.method==='Runtime.exceptionThrown'){const e=d.params.exceptionDetails;erreurs.push((e.exception&&e.exception.description||e.text||'').split('\n')[0].slice(0,300)+' @'+String(e.url||'?').slice(0,90)+':'+e.lineNumber+':'+e.columnNumber+' script '+(e.scriptId||'?'));}};
/* (24/12/2026) une photo dont la réponse se perd (Mac surchargé) figeait le banc sans un mot, sa place du verrou avec : 8 s, puis on redemande, trois fois */
const cdp=async(method,params,delai)=>{if(method!=='Page.captureScreenshot'||delai)return cdp1(method,params,delai);
  for(let k=0;;k++){try{return await cdp1(method,params,8000);}catch(e){if(k>=3)throw e;console.log('photo redemandée');await cdp1('Page.bringToFront',{},4000).catch(()=>0);}}};
const cdp1=(method,params,delai)=>new Promise((res,rej)=>{const i=++id;const t=setTimeout(()=>{pend.delete(i);rej(new Error('timeout '+method));},delai||600000);pend.set(i,d=>{clearTimeout(t);d.error?rej(new Error(JSON.stringify(d.error))):res(d.result);});ws.send(JSON.stringify({id:i,method,params}));});
const ev=async(expr,delai)=>{const r=await cdp('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true},delai);if(r.exceptionDetails)throw new Error((r.exceptionDetails.exception&&r.exceptionDetails.exception.description||JSON.stringify(r.exceptionDetails)).slice(0,600));return r.result.value;};
const attend=async(expr,ms)=>{const t0=Date.now();while(Date.now()-t0<ms){if(await ev(expr).catch(()=>false))return true;await sleep(250);}return false;};
let SOURIS=args.format==='ordi'; /* (25/12/2026) un vrai ordinateur : souris, pas de doigt. Avant, tel=0 simulait quand même le doigt : TEL_NATIF restait vrai, poste= était ignoré, et les vues « ordinateur » montraient le téléphone */
const taille=async(l,h,dpr)=>cdp('Emulation.setDeviceMetricsOverride',{width:l,height:h,deviceScaleFactor:dpr||2,mobile:!SOURIS});
const photo=async f=>{fs.mkdirSync(path.dirname(f),{recursive:true});const r=await cdp('Page.captureScreenshot',{format:'png'});fs.writeFileSync(f,Buffer.from(r.data,'base64'));return f;};
const api={ev,photo,taille,dort:sleep,attend,cdp,erreurs,log:(...a)=>console.log(...a),racine:RACINE,
  async charger(o){o=o||{};SOURIS=o.tel===0;await cdp('Emulation.setTouchEmulationEnabled',{enabled:!SOURIS});const T=o.taille||[844,390,2];await taille(T[0],T[1],T[2]);erreurs.length=0;
    const url=`http://127.0.0.1:${PS}/index.html?intro=ancien${o.vraiDepart?'':'&attente=0'}&carte=${o.carte||'canyon'}&meteo=${o.meteo||'matin'}&pistegraine=${o.graine||1}${o.tel===0?'&colonne=0&poste=max':'&tel=1'}${o.q?'&'+o.q:''}`;
    await cdp('Page.navigate',{url:'about:blank'});await cdp('Page.navigate',{url});
    if(!await attend('window.__gameReady',180000))throw new Error('__gameReady jamais levé');
    for(let i=0;i<60&&await ev('!!window.__introCouvre');i++){await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter'});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter'});await sleep(400);}
    await attend("document.body.classList.contains('titreCiel')",60000);
    for(let i=0;i<8&&await ev("!!document.getElementById('splash')");i++){await ev("(function(){const e=document.getElementById('splash');try{e.click();}catch(x){}})()");await sleep(500);}
    let st=false;for(let k=0;k<3&&!st;k++){await ev('dbgJouer()');st=await attend('window.dbgState&&dbgState().started&&dbgState().running',k?20000:45000);}
    if(!st)throw new Error('course pas lancée');
    await ev('window.dbgAuto&&dbgAuto(1,0,{nit:0})');await sleep((o.attente==null?4:o.attente)*1000);
    if(!o.carte||o.carte==='canyon')await attend("(function(){try{const d=dbgCanyon();return d.on&&!d.attente;}catch(e){return false;}})()",60000);
    return url;}};
try{
  await cdp('Runtime.enable');await cdp('Page.enable');await cdp('Network.enable');await cdp('Network.setBypassServiceWorker',{bypass:true});
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:true});
  await cdp('Page.addScriptToEvaluateOnNewDocument',{source:"try{localStorage.clear();localStorage.setItem('cashcarSave',JSON.stringify({v:2,tuto:1,permis:1,bienv:1,plq:{m:'fr',x:'BANC',ok:1},bank:50000,ex:{runs:3},sfx:false,mus:false,vox:false}));}catch(e){}"});
  await scen(api,args);
}catch(e){console.log('ÉCHEC',String(e&&e.stack||e));process.exitCode=1;}
finally{try{ws.close();}catch(e){}fin();}
process.exit(process.exitCode||0);
