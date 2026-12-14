/* LES CAISSES BELLES AU BANC (2026-12-14, vague 4 de graphismes-plus) — Chrome du Mac sans fenêtre et MUET, format iPhone 13 Pro (390×844 ×3, ?tel=1,
   appareil=iPhone14,2, sans=pilauto : le N1 de la classe 1). Une course au pilote auto sur une map de JOUR, puis la caméra figée sur la caisse (dbgView) :
   (vague 5 : `--etats=nom:expr;…` photographie la même image après chaque expression, p. ex. dbgLoupe({arete:0}) ou dbgGraphPlus({aniso:4}).)
   la MÊME image photographiée à plusieurs forces de `dbgCaissesBelles(v)` ('base' = la valeur du jeu, 0 = sans éclat), et un diff de pixels contre 0.
     node outils/banc-graphismes/caisses-belles.cjs --out=dossier [--carte=nuages:midi] [--forces=0,0.35,0.6,1] [--port=8237] [--cdp=9438] [--q=a=b]
   Le serveur : node outils/banc-maps/serveur.cjs 8237. Sous le verrou commun (verrou-banc.sh). Sortie : <out>/<carte>-f<v>.png, bilan.json. */
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const PORT=+(opt.port||8237),CDP=+(opt.cdp||9438),OUT=path.resolve(opt.out||'caisses-belles'),[CARTE,METEO]=(opt.carte||'nuages:midi').split(':');
const FORCES=(opt.forces||'base,0,0.7,1,1.4').split(',');fs.mkdirSync(OUT,{recursive:true});
const CHROME=process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'google-chrome');
const ANGLE=process.env.ANGLE||(process.platform==='darwin'?'metal':'d3d11');
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const getJson=u=>new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));
const putJson=u=>new Promise((ok,ko)=>{const r=http.request(u,{method:'PUT'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});
(async()=>{const udd=fs.mkdtempSync(path.join(os.tmpdir(),'cc-caisses-belles-'));const B={carte:CARTE+':'+METEO,photos:[],err:[]};
  const c=spawn(CHROME,['--headless=new','--remote-debugging-port='+CDP,'--user-data-dir='+udd,'--no-first-run','--mute-audio','--use-angle='+ANGLE,'--ignore-gpu-blocklist','--disk-cache-size=1',
    '--disable-background-timer-throttling','--disable-renderer-backgrounding','--window-size=390,844','about:blank'],{stdio:'ignore',detached:process.platform!=='win32'});
  try{for(let i=0;i<150;i++){try{await getJson('http://127.0.0.1:'+CDP+'/json/version');break;}catch(e){await dort(200);}}
    const t=await putJson('http://127.0.0.1:'+CDP+'/json/new?about:blank');const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(o=>ws.onopen=o);
    let n=0;const att={};ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&att[r.id]){att[r.id](r);delete att[r.id];}else if(r.method==='Runtime.exceptionThrown')B.err.push(String(r.params.exceptionDetails.text).slice(0,200));};
    const call=(m,p)=>new Promise(ok=>{const id=++n;att[id]=ok;ws.send(JSON.stringify({id,method:m,params:p||{}}));});
    const ev=async e=>{const r=await call('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});return r.result&&r.result.result?r.result.result.value:null;};
    const photo=async f=>{const r=await call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(f,Buffer.from(r.result.data,'base64'));return path.basename(f);};
    await call('Runtime.enable');await call('Page.enable');
    await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true});await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
    await call('Page.addScriptToEvaluateOnNewDocument',{source:"try{localStorage.clear();localStorage.setItem('cashcarSave',JSON.stringify({v:2,tuto:1,plq:{m:'fr',x:'BANC',ok:1},bank:50000,ex:{runs:3},sfx:false,mus:false,vox:false}));}catch(e){}"});
    await call('Page.navigate',{url:'http://127.0.0.1:'+PORT+'/VERSION%20PRINCIPALE/index.html?intro=ancien&attente=0&prebati=0&tel=1&appareil=iPhone14,2&sans=pilauto&carte='+CARTE+(METEO?'&meteo='+METEO:'')+'&pistegraine=7'+(opt.q?'&'+opt.q:'')});
    for(let i=0;i<400&&!(await ev('!!window.__gameReady'));i++)await dort(300);
    for(let i=0;i<40&&await ev('!!window.__introCouvre');i++){await call('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter'});await call('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter'});await dort(400);}
    for(let i=0;i<8&&await ev("!!document.getElementById('splash')");i++){await ev("(function(){const e=document.getElementById('splash');try{e.click();}catch(x){}})()");await dort(500);}
    let st=false;for(let k=0;k<3&&!st;k++){await ev('dbgJouer()');for(let i=0;i<100&&!st;i++){st=await ev('!!(window.dbgState&&dbgState().started&&dbgState().running)');if(!st)await dort(300);}}
    if(!st)throw new Error('course pas lancée');await ev('window.dbgAuto&&dbgAuto(1,0,{nit:0})');
    const tc=Date.now();let s=0;while(Date.now()-tc<30000){s=await ev('Math.round(dbgRoute().s||0)');if(s>=300)break;await dort(100);}
    B.s=s;B.enCourse=await ev('dbgGraphPlus()');
    const ang=await ev('(function(){const R=dbgRoute(),i=Math.max(1,Math.min(R.NP-2,Math.round((R.s||0)/R.L*(R.NP-1)))),t=R.T[i],b=R.B[i];return Math.atan2(t.x*.8+b.x*.62,t.z*.8+b.z*.62);})()');
    await ev('dbgView('+ang+',5.2,1.6)');await ev("(function(){try{dbgFlou({s:0});}catch(e){}})()");await dort(500);await ev('dbgView('+ang+',5.2,1.6)');await dort(400);
    B.base=await ev('dbgCaissesBelles()');
    if(opt.etats){ /* (vague 5) --etats=nom:expression;nom:expression… : une photo par état, la même image (caméra figée), chaque expression évaluée avant sa photo */
      B.etats=[];for(const e of opt.etats.split(';')){const k=e.indexOf(':'),nom=e.slice(0,k),x=e.slice(k+1);await ev(x);await dort(700);B.etats.push({nom,png:await photo(path.join(OUT,CARTE+'-'+(METEO||'')+'-'+nom+'.png')),gp:await ev('dbgGraphPlus()')});}}
    else for(const f of FORCES){B.etat=await ev(f==='base'?'dbgCaissesBelles()':'dbgCaissesBelles('+f+')');await dort(500);B.photos.push({f,png:await photo(path.join(OUT,CARTE+'-'+(METEO||'')+'-f'+f+'.png')),etat:B.etat});}
    B.apres=await ev('dbgGraphPlus()');await ev('dbgCaissesBelles('+((B.base&&B.base.uHdr)||0)+')');
  }catch(e){B.erreur=String(e.message||e);}
  finally{try{process.platform==='win32'?c.kill():process.kill(-c.pid,'SIGKILL');}catch(e){}await dort(600);try{fs.rmSync(udd,{recursive:true,force:true});}catch(e){}}
  fs.writeFileSync(path.join(OUT,'bilan-'+CARTE+'-'+(METEO||'')+'.json'),JSON.stringify(B,null,1));console.log(JSON.stringify(B));process.exit(0);})();
