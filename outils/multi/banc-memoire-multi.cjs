/* ===== LE BANC MÉMOIRE DU SURVIVANT (2026-12-13, session OPTI MÉMOIRE MULTI : « vérifier qu'après 3 parties Survivant de suite le compte revient au même ») =====
   Trois parties SURVIVANT de suite dans la MÊME page (format iPhone 390x844, `?tel=1` = ALLEGE, Chrome sans fenêtre et muet), 7 bots NEUFS à chaque partie
   (dbgEssaiEncore, multi-ecrans.js), puis MENU ; renderer.info.memory (dbgMemoireMulti, multi-depart.js) en course (+15 s), à la fin, au menu.
     NODE_PATH=…/serveur-multi/node_modules node outils/multi/banc-memoire-multi.cjs [port=8931] [cdp=9631] [sans=partagebots,videbots]
   ⚠ Sur le Mac partagé : sous le verrou (`~/cash-car/verrou-banc.sh prendre "<qui>"` … `rendre-qui "<qui>"`). */
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const RACINE=path.resolve(__dirname,'..','..'),PORT=+(process.argv[2]||8931),CDP=+(process.argv[3]||9631),SANS=process.argv[4]||'';
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const getJson=u=>new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));
const putJson=u=>new Promise((ok,ko)=>{const r=http.request(u,{method:'PUT'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});
const enfants=[];let udd=null;
function tueTout(){for(const c of enfants){try{process.kill(-c.pid,'SIGKILL');}catch(e){}}enfants.length=0;if(udd)try{fs.rmSync(udd,{recursive:true,force:true});}catch(e){}}
process.on('exit',tueTout);process.on('SIGINT',()=>{tueTout();process.exit(2);});
setTimeout(()=>{console.log('DÉLAI DÉPASSÉ');process.exit(3);},11*60*1000);
(async()=>{
  const serveur=spawn(process.execPath,[path.join(RACINE,'serveur-multi','serveur.cjs')],{env:Object.assign({},process.env,{PORT:String(PORT),JOURNAL:'0'}),stdio:'ignore',detached:true});enfants.push(serveur);
  for(let i=0;i<50;i++){try{await getJson('http://127.0.0.1:'+PORT+'/sante');break;}catch(e){await dort(200);}}
  udd=fs.mkdtempSync(path.join(os.tmpdir(),'cc-mem-'));
  const chrome=spawn(CHROME,['--headless=new','--remote-debugging-port='+CDP,'--user-data-dir='+udd,'--no-first-run','--no-default-browser-check','--mute-audio',
    '--window-size=390,844','--ignore-gpu-blocklist','--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:'ignore',detached:true});enfants.push(chrome);
  for(let i=0;i<150;i++){try{await getJson('http://127.0.0.1:'+CDP+'/json/version');break;}catch(e){await dort(200);}}
  const t=await putJson('http://127.0.0.1:'+CDP+'/json/new?about:blank');
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;});
  let n=0;const att={};const erreurs=[];
  ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&att[r.id]){const a=att[r.id];delete att[r.id];r.error?a.ko(new Error(JSON.stringify(r.error))):a.ok(r.result);}
    else if(r.method==='Runtime.exceptionThrown'){const d=r.params.exceptionDetails;erreurs.push(String((d.exception&&d.exception.description)||d.text).split('\n')[0].slice(0,200));}};
  const call=(m,p)=>new Promise((ok,ko)=>{const id=++n;att[id]={ok,ko};ws.send(JSON.stringify({id,method:m,params:p||{}}));});
  const ev=async e=>{const r=await call('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,timeout:60000});if(r.exceptionDetails)throw new Error(String(r.exceptionDetails.exception&&r.exceptionDetails.exception.description||r.exceptionDetails.text).slice(0,200));return r.result.value;};
  await call('Page.enable');await call('Runtime.enable');
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true});
  await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await call('Page.addScriptToEvaluateOnNewDocument',{source:"try{var s=JSON.parse(localStorage.getItem('cashcarSave')||'{}');s.sfx=false;s.mus=false;s.vox=false;s.tuto=1;s.permis=1;s.facile=1;localStorage.setItem('cashcarSave',JSON.stringify(s));}catch(e){}"});
  const url='http://localhost:'+PORT+'/?dev=1&lecon=non&plaque=0&essai=1&palier=1&carte=nuages&bots=7&tel=1'+(SANS?'&sans='+SANS:'');
  await call('Page.navigate',{url});
  const mem="(function(){try{return window.dbgMemoireMulti?window.dbgMemoireMulti():null;}catch(e){return {err:e.message};}})()";
  const etat="(function(){try{var d=window.dbgMulti();return (d.on?'on:':'off:')+(d.phase||'');}catch(e){return '?';}})()";
  const res=[];const note=async(l)=>{const m=await ev(mem);res.push([l,m]);console.log(l,JSON.stringify(m));};
  let phase='',t0=Date.now(),dernier=null;
  while(Date.now()-t0<120000){
    await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:500}]});await dort(60);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await dort(700);try{phase=await ev(etat);}catch(e){phase='?';}
    if(/^on:/.test(phase))break;try{const m=await ev(mem);if(m)dernier=m;}catch(e){}
  }
  res.push(['menu avant',dernier]);console.log('menu avant',JSON.stringify(dernier));
  for(let g=1;g<=3;g++){
    let t1=Date.now();while(Date.now()-t1<90000){phase=await ev(etat);if(phase==='on:course')break;await dort(500);}
    if(phase!=='on:course'){console.log('partie',g,'ne part pas',phase,erreurs.slice(0,4));break;}
    try{await ev("window.dbgAuto&&window.dbgAuto(true,0,{vol:true})");}catch(e){}
    await dort(15000);await note('course '+g);
    try{await ev("window.dbgAuto(true,400)");}catch(e){}
    t1=Date.now();while(Date.now()-t1<90000){phase=await ev(etat);if(/:fin$/.test(phase))break;await dort(500);}
    await dort(3000);try{await ev("window.dbgPodium&&window.dbgPodium('passer')");}catch(e){}await dort(3000);
    await note('fin '+g+' ('+phase+')');
    if(g<3){let r='';for(let k=0;k<20;k++){r=await ev("window.dbgEssaiEncore()");if(r==='ok')break;await dort(1000);}console.log('encore',r);}
  }
  await ev("window.dbgEssaiEncore('menu')");await dort(5000);await note('menu apres');
  console.log('ERREURS',JSON.stringify(erreurs.slice(0,8)));
    process.exit(0);
})().catch(e=>{console.log('ÉCHEC',e.message);process.exit(1);});
