/* ===== LA VÉRIF DES INTERRUPTEURS (2026-12-13, session verif-interrupteurs : « chaque ?sans= de ce soir revient bien à l'avant ») =====
   Un seul Chrome sans fenêtre et MUET (format iPhone, tactile, ?tel=1), un profil gardé (cache des shaders), une page neuve par cas.
   Le serveur de salles (serveur-multi/serveur.cjs) sert le jeu et les salles. Pour chaque cas : la page charge, la course (solo ou
   Survivant à 8) tourne --duree secondes avec le pilote auto ; on compte les erreurs JS (exceptions + console.error).
   Le verrou commun des bancs Chrome (C:\code\verrou-banc-chrome) est pris par lots de 4 cas au plus (moins de 5 min), puis rendu.
     node outils/banc-interrupteurs/verif.cjs --port=18501 --cdp=18502 --duree=30 --cas=ref-multi,lodloin,...,ref-solo,hcclent
   Un cas `ref-multi` / `ref-solo` = sans interrupteur ; les noms listés dans SOLO partent en solo, les autres en Survivant. */
'use strict';
const {spawn,spawnSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const PORT=+(opt.port||18501),CDP=+(opt.cdp||18502),DUREE=+(opt.duree||30),CAS=(opt.cas||'ref-solo').split(',');
const SOLO={'ref-solo':1,hcclent:1,ecolelente:1,hudglisse:1};
const RACINE=path.resolve(__dirname,'..','..'),VERROU='C:/code/verrou-banc-chrome',LOT=+(opt.lot||4);
const CHROME=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const getJson=u=>new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));
const putJson=u=>new Promise((ok,ko)=>{const r=http.request(u,{method:'PUT'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});
const enfants=[];let tenu=false;
function rendre(){if(tenu){try{fs.rmSync(VERROU,{recursive:true,force:true});}catch(e){}tenu=false;}}
function tueTout(){rendre();for(const c of enfants){try{spawnSync('taskkill',['/F','/T','/PID',String(c.pid)],{stdio:'ignore'});}catch(e){}}enfants.length=0;}
process.on('exit',tueTout);process.on('SIGINT',()=>{tueTout();process.exit(2);});
async function prendre(){for(let i=0;;i++){try{fs.mkdirSync(VERROU);fs.writeFileSync(VERROU+'/qui.txt','verif-interrupteurs '+new Date().toISOString());tenu=true;return;}catch(e){if(i%3===0)console.log('… verrou pris par',(()=>{try{return fs.readFileSync(VERROU+'/qui.txt','utf8').trim();}catch(e){return '?';}})());await dort(20000);}}}
async function main(){
  const serveur=spawn(process.execPath,[path.join(RACINE,'serveur-multi','serveur.cjs')],{env:Object.assign({},process.env,{PORT:String(PORT),JOURNAL:'0'}),stdio:'ignore',detached:true});enfants.push(serveur);
  for(let i=0;i<50;i++){try{await getJson('http://127.0.0.1:'+PORT+'/sante');break;}catch(e){await dort(200);}}
  const udd=opt.prof||path.join(os.tmpdir(),'cc-verif-interrupteurs-prof');fs.mkdirSync(udd,{recursive:true});
  const chrome=spawn(CHROME,['--headless=new','--use-angle=d3d11','--remote-debugging-port='+CDP,'--user-data-dir='+udd,'--no-first-run','--no-default-browser-check','--mute-audio',
    '--window-size=390,844','--ignore-gpu-blocklist','--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:'ignore',detached:true});enfants.push(chrome);
  for(let i=0;i<150;i++){try{await getJson('http://127.0.0.1:'+CDP+'/json/version');break;}catch(e){await dort(200);}}
  const bilan=[];
  for(let k=0;k<CAS.length;k++){
    if(k%LOT===0){rendre();await prendre();console.log('verrou pris ('+new Date().toLocaleTimeString()+')');}
    const nom=CAS[k];bilan.push(await unCas(nom));console.log(JSON.stringify(bilan[bilan.length-1]));
    fs.writeFileSync(path.join(os.tmpdir(),'cc-verif-interrupteurs-bilan.json'),JSON.stringify(bilan,null,1));
  }
  rendre();console.log('FIN',JSON.stringify(bilan));
}
async function unCas(nom){
  const solo=!!SOLO[nom],sans=/^ref-/.test(nom)?'':'&sans='+nom;
  const t=await putJson('http://127.0.0.1:'+CDP+'/json/new?about:blank');
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;});
  let n=0;const att={},erreurs=[],consoleErr=[];
  ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&att[r.id]){const a=att[r.id];delete att[r.id];r.error?a.ko(new Error(JSON.stringify(r.error))):a.ok(r.result);}
    else if(r.method==='Runtime.exceptionThrown'){const d=r.params.exceptionDetails;erreurs.push(String((d.exception&&d.exception.description)||d.text).split('\n').slice(0,2).join(' | ').slice(0,300));}
    else if(r.method==='Runtime.consoleAPICalled'&&r.params.type==='error'){consoleErr.push(r.params.args.map(a=>a.value!==undefined?String(a.value):(a.description||a.type)).join(' ').slice(0,250));}};
  const call=(m,p)=>new Promise((ok,ko)=>{const id=++n;att[id]={ok,ko};ws.send(JSON.stringify({id,method:m,params:p||{}}));setTimeout(()=>{if(att[id]){delete att[id];ko(new Error('délai '+m));}},90000);});
  const ev=async e=>{const r=await call('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,timeout:60000});if(r.exceptionDetails)throw new Error(String(r.exceptionDetails.exception&&r.exceptionDetails.exception.description||r.exceptionDetails.text).slice(0,200));return r.result.value;};
  const tape=async(x,y)=>{await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await dort(60);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
  const R={cas:nom,mode:solo?'solo':'survivant',charge:false,course:false,s:0,err:0,errs:[],con:0,cons:[]};const t0=Date.now();
  try{
    await call('Page.enable');await call('Runtime.enable');
    await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true,screenWidth:390,screenHeight:844});
    await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
    await call('Emulation.setUserAgentOverride',{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1',platform:'iPhone'});
    await call('Page.addScriptToEvaluateOnNewDocument',{source:"try{var s=JSON.parse(localStorage.getItem('cashcarSave')||'{}');s.sfx=false;s.mus=false;s.vox=false;s.tuto=1;s.permis=1;s.facile=1;s.plq={m:'fr',x:'CC-161-LG',ok:1};localStorage.setItem('cashcarSave',JSON.stringify(s));localStorage.setItem('cashcarMultiPseudo','VERIF');}catch(e){}"});
    const url=solo?'http://localhost:'+PORT+'/?colonne=0&tel=1&simu=1&garde=1&intro=ancien&attente=0&lecon=non&plaque=0'+sans
                  :'http://localhost:'+PORT+'/?dev=1&lecon=non&plaque=0&essai=1&palier=1&carte=nuages&bots=7&tel=1'+sans;
    R.url=url.replace(/^http:\/\/localhost:\d+/,'');
    await call('Page.navigate',{url});
    const t1=Date.now();let pret=false;
    while(Date.now()-t1<120000){try{if(await ev('!!window.__gameReady'))break;}catch(e){}await dort(500);}
    const muet=await ev("(function(){var s=JSON.parse(localStorage.cashcarSave||'{}');return !s.sfx&&!s.mus&&!s.vox;})()");
    if(!muet)throw new Error('son pas coupé : on arrête');
    R.charge=await ev('!!window.__gameReady');R.chargeS=Math.round((Date.now()-t1)/1000);
    if(!R.charge)throw new Error('la page ne charge pas');
    if(solo){
      for(let i=0;i<40;i++){const ok=await ev("(function(){try{var s=dbgState();return s.started&&!s.gameOver&&s.mode==='drive';}catch(e){return false;}})()").catch(()=>false);if(ok)break;
        if(i%4===0)await ev("window.dbgJouer&&window.dbgJouer();1").catch(()=>{});else await tape(195,500);await dort(1000);}
      R.course=await ev("(function(){try{var s=dbgState();return s.started&&!s.gameOver&&s.mode==='drive';}catch(e){return false;}})()").catch(()=>false);
      if(R.course)await ev("window.dbgAuto&&dbgAuto(1,0,{nit:0});1");
    }else{
      let ph='';const t2=Date.now();
      while(Date.now()-t2<90000){await tape(195,500);await dort(700);ph=await ev("(function(){try{var d=window.dbgMulti&&window.dbgMulti();return d?(d.on?'on:':'off:')+(d.phase||''):'';}catch(e){return 'err';}})()").catch(()=>'?');if(/^on:/.test(ph))break;}
      R.course=/^on:/.test(ph);
      if(R.course){await ev("window.dbgAuto&&window.dbgAuto(true,0,{vol:true});1").catch(()=>{});
        const t3=Date.now();while(Date.now()-t3<30000){const p=await ev("(function(){var m=window.dbgMulti();return !!(m.jeu&&m.jeu.parti);})()").catch(()=>false);if(p)break;await dort(500);}}
    }
    const e0=erreurs.length+consoleErr.length,ti=Date.now();
    if(R.course){await dort(DUREE*1000);R.s=Math.round((Date.now()-ti)/1000);}
    R.fin=await ev(solo?"(function(){var s=dbgState();return {started:s.started,gameOver:s.gameOver,mode:s.mode,dist:Math.round(s.dist||s.distance||0)};})()"
                       :"(function(){var m=window.dbgMulti();return {on:m.on,phase:m.phase,autres:Object.keys(m.autres||{}).length,parti:!!(m.jeu&&m.jeu.parti),fini:!!(m.jeu&&m.jeu.fini),kmh:m.jeu&&Math.round(m.jeu.kmh||0)};})()").catch(e=>'? '+e.message.slice(0,100));
  }catch(e){R.echec=String(e.message||e).slice(0,200);}
  R.err=erreurs.length;R.errs=[...new Set(erreurs)].slice(0,5);R.con=consoleErr.length;R.cons=[...new Set(consoleErr)].slice(0,5);R.totS=Math.round((Date.now()-t0)/1000);
  try{ws.close();}catch(e){}try{await getJson('http://127.0.0.1:'+CDP+'/json/close/'+t.id);}catch(e){}
  return R;
}
main().catch(e=>{console.error('ÉCHEC',e);process.exitCode=1;}).finally(()=>{tueTout();setTimeout(()=>process.exit(),500);});
