/* ===== LE BANC DE LA GRILLE DE DÉPART (2026-12-13, session verif-grille-depart : « pendant le décompte toutes les rivales sont encore dans la scène ») =====
   Copie de banc-restes-multi.cjs : Survivant à 8 (7 bots), ?tel=1, Chrome sans fenêtre et muet. Compte les rivales dans la scène (userData.cleVraie) pendant le décompte,
   20 s de course, puis la fin. NODE_PATH=…/serveur-multi/node_modules node outils/multi/banc-grille-depart.cjs [port] [cdp]. Sous le verrou. Résultat : passation/VERIF-FINALE-GRILLE.md */
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const RACINE=path.resolve(__dirname,'..','..'),PORT=+(process.argv[2]||8977),CDP=+(process.argv[3]||9677),SANS=process.argv[4]||'';const OMBRE_SEULE=process.argv[5]==='ombre';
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
  udd=fs.mkdtempSync(path.join(os.tmpdir(),'cc-grille-'));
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
  await call('Page.addScriptToEvaluateOnNewDocument',{source:"try{var s=JSON.parse(localStorage.getItem('cashcarSave')||'{}');s.sfx=false;s.mus=false;s.vox=false;s.tuto=1;s.permis=1;s.facile=1;localStorage.setItem('cashcarSave',JSON.stringify(s));}catch(e){}"
    +";(function(){var T9;window.__geos=new Map();window.__phase='menu0';Object.defineProperty(window,'THREE',{configurable:true,get:function(){return T9;},set:function(v){T9=v;queueMicrotask(function(){try{var P=T9.BufferGeometry.prototype,a=P.addEventListener,r=P.removeEventListener;"
    +"P.addEventListener=function(t,f){if(t==='dispose'&&!window.__geos.has(this))window.__geos.set(this,window.__phase);return a.apply(this,arguments);};"
    +"P.removeEventListener=function(t,f){if(t==='dispose')window.__geos.delete(this);return r.apply(this,arguments);};}catch(e){window.__geosErr=String(e);}});}});})();"});
  const url='http://localhost:'+PORT+'/?dev=1&lecon=non&plaque=0&essai=1&palier=1&carte=nuages&bots=7&tel=1'+(SANS?'&sans='+SANS:'');
  await call('Page.navigate',{url});
  const mem="(function(){try{var m=window.dbgMemoireMulti?window.dbgMemoireMulti():{};m.suivies=window.__geos.size;m.err9=window.__geosErr||'';return m;}catch(e){return {err:e.message};}})()";
  const etat="(function(){try{var d=window.dbgMulti();return (d.on?'on:':'off:')+(d.phase||'');}catch(e){return '?';}})()";
  /* chaque rivale au DÉTAIL (ni loin, ni brume, ni ombre coupée) posée un instant à 4 m de ma caisse, seule : ses appels d'ombre, comme à 54 m */
  const ombre=`(function(){var S=window.dbgScene(),R=[],out={};
    S.scene.children.forEach(function(g){if(g.userData&&g.userData.vraie!==undefined&&g.userData.lodB&&g.visible&&g.parent)R.push(g);});
    R.forEach(function(A){var u=A.userData;if(u.lodLoin||u.lodBrume||u.lodOmbre||u.lodTres||out[u.vraie])return;
      var p0=A.position.clone(),cach=[];R.forEach(function(g){if(g!==A&&g.visible){g.visible=false;cach.push(g);}});
      A.position.copy(S.car.position);A.position.x+=4;var det;
      try{det=window.dbgDessinAutres('detail');}finally{A.position.copy(p0);cach.forEach(function(g){g.visible=true;});}
      var om=det.filter(function(l){return /OMBRE/.test(l);}),n=0;om.forEach(function(l){n+=parseInt(l,10);});out[u.vraie]={n:n,ombres:om};});
    return out;})()`;

  const cpt=`(function(){var d=window.dbgMulti(),n=0,nv=0,ids=[];window.dbgScene().scene.children.forEach(function(g){if(g.userData&&g.userData.cleVraie!==undefined){n++;}});
    var a=d.autres,na=0,viv=0,mort=0;for(var k in a){na++;if(a[k].vivant===false)mort++;else viv++;}
    return {ph:d.phase,parti:d.jeu.parti,fini:d.jeu.fini,scene:n,autres:na,vivants:viv,morts:mort};})()`;
  const log=[];let phase='',t0=Date.now();
  while(Date.now()-t0<120000){
    await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:500}]});await dort(60);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await dort(700);try{phase=await ev(etat);}catch(e){phase='?';}
    if(/^on:/.test(phase))break;
  }
  const tOn=Date.now();let tDec=null,tCourse=null;
  while(Date.now()-tOn<90000){const c=await ev(cpt);c.t=((Date.now()-tOn)/1000).toFixed(1);log.push(c);console.log(JSON.stringify(c));
    if(c.ph!=='course'&&!c.parti&&tDec===null&&c.autres>0)tDec=Date.now();
    if(c.ph==='course'&&tCourse===null){tCourse=Date.now();break;}await dort(250);}
  try{await ev("window.dbgAuto&&window.dbgAuto(true,0,{vol:true})");}catch(e){}
  const e0=erreurs.length;
  for(let k=0;k<20;k++){await dort(1000);const c=await ev(cpt);c.t='course+'+(k+1);log.push(c);console.log(JSON.stringify(c));}
  console.log('ERREURS PENDANT 20 s',erreurs.length-e0,JSON.stringify(erreurs.slice(e0,e0+5)));
  try{await ev("window.dbgAuto(true,400)");}catch(e){}
  let t1=Date.now();while(Date.now()-t1<90000){const c=await ev(cpt);c.t='fin?'+((Date.now()-t1)/1000).toFixed(0);log.push(c);console.log(JSON.stringify(c));phase=await ev(etat);if(/:fin$/.test(phase)||c.fini)break;await dort(1000);}
  for(let k=0;k<4;k++){await dort(1000);const c=await ev(cpt);c.t='apres+'+(k+1);console.log(JSON.stringify(c));}
  try{console.log('DBGMULTI autres',JSON.stringify(await ev("(function(){var a=window.dbgMulti().autres,o={};for(var k in a)o[k]={v:a[k].vivant,vu:a[k].vu,e:a[k].etats};return o;})()")));}catch(e){}
  console.log('ERREURS TOTAL',erreurs.length,JSON.stringify(erreurs.slice(0,8)));
  process.exit(0);
})().catch(e=>{console.log('ÉCHEC',e.message);process.exit(1);});
