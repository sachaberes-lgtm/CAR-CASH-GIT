/* ===== LE BANC DU SURVIVANT FLUIDE AU TÉLÉPHONE (2026-12-13, Sacha : « le multi au téléphone gèle, chauffe, a crashé ») =====
   Une course SURVIVANT contre 7 bots au format iPhone (390x844, tactile, `?tel=1` = ALLEGE), dans un Chrome du Mac sans fenêtre et muet, pilote
   automatique, jusqu'à passer des portails. Le serveur de salles est lancé ici sur un port à part (JOURNAL=0), puis tout est tué en sortant.
     node outils/multi/banc-tel-fluide.cjs [--port=8913] [--cdp=9583] [--duree=150] [--tag=apres] [--carte=nuages] [--palier=1] [--plus=prebmulti=0]
       [--eval=<expression à t s>@<t>] [--verif=1 : ?routeverif=1, chaque route bâtie d'avance refaite d'un trait et comparée au bit près]
   Rend, seconde par seconde : l'étape (grille, course, spectateur), la zone, l'état du pré-bâti (dbgPrebati), et à la fin les constructions de portail
   (dbgPortv : temps actif de chaque étape), la plus longue tranche de pré-bâti, les gels de plus de 80 ms vus par la page (rAF), la vérification des routes.
   ⚠ Sur le Mac partagé : sous le verrou (`~/cash-car/verrou-banc.sh prendre "<qui>"` … `rendre-qui "<qui>"`, dans la même commande). */
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const PORT=+(opt.port||8913),CDP=+(opt.cdp||9583),DUREE=+(opt.duree||150),TAG=opt.tag||'mesure';
const CHROME=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const RACINE=path.resolve(__dirname,'..','..');
const SORTIE=path.join(RACINE,'outils','multi','mesures');fs.mkdirSync(SORTIE,{recursive:true});
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const getJson=u=>new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));
const putJson=u=>new Promise((ok,ko)=>{const r=http.request(u,{method:'PUT'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});
const enfants=[];
function tueTout(){for(const c of enfants){try{process.kill(-c.pid,'SIGKILL');}catch(e){}}enfants.length=0;}
process.on('exit',tueTout);process.on('SIGINT',()=>{tueTout();process.exit(2);});
async function main(){
  const serveur=spawn(process.execPath,[path.join(RACINE,'serveur-multi','serveur.cjs')],{env:Object.assign({},process.env,{PORT:String(PORT),JOURNAL:'0'}),stdio:'ignore',detached:true});enfants.push(serveur);
  for(let i=0;i<50;i++){try{await getJson('http://127.0.0.1:'+PORT+'/sante');break;}catch(e){await dort(200);}}
  const udd=fs.mkdtempSync(path.join(os.tmpdir(),'cc-tel-fluide-'));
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
  /* son coupé dans la sauvegarde (règle du projet), l'auto-école passée ; les gels (> 80 ms entre deux rAF) comptés par la page */
  await call('Page.addScriptToEvaluateOnNewDocument',{source:"try{var s=JSON.parse(localStorage.getItem('cashcarSave')||'{}');s.sfx=false;s.mus=false;s.vox=false;s.tuto=1;s.permis=1;s.facile=1;localStorage.setItem('cashcarSave',JSON.stringify(s));}catch(e){}"+
    "(function(){var R=window.requestAnimationFrame.bind(window),der=0;window.__gels=[];(function c(t){if(der&&t-der>80&&window.__gels.length<400)window.__gels.push([Math.round(t),Math.round(t-der)]);der=t;R(c);})();})();"});
  const url='http://localhost:'+PORT+'/?dev=1&lecon=non&plaque=0&essai=1&palier='+(opt.palier||1)+'&carte='+(opt.carte||'nuages')+'&bots=7&tel=1'+(opt.verif==='1'?'&routeverif=1':'')+(opt.plus?'&'+opt.plus:'');
  await call('Page.navigate',{url});
  let phase='',t0=Date.now();
  while(Date.now()-t0<120000){
    await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:500}]});await dort(60);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await dort(700);
    try{phase=await ev("(function(){try{var d=window.dbgMulti&&window.dbgMulti();return d?(d.on?'on:':'off:')+(d.phase||''):'';}catch(e){return 'err';}})()");}catch(e){phase='?';}
    if(/^on:/.test(phase))break;
  }
  if(!/^on:/.test(phase))throw new Error('le multi ne part pas (phase '+phase+')');
  try{await ev("window.dbgAuto&&window.dbgAuto(true,0,{vol:true})");}catch(e){}
  const sonde="(function(){try{var m=window.dbgMulti(),x=window.dbgDepart?window.dbgDepart():null,p=window.dbgPrebati?window.dbgPrebati():null;"+
    "var et=!m.on?'hors multi':m.spect?'spectateur':(x&&x.actif&&x.avantGo!=null&&x.avantGo>0)?'grille':'course';"+
    "return {et:et,zone:m.zone,pb:p?{on:p.on,mu:p.mu,etat:p.etat,carte:p.carte,graine:p.graine,palier:p.palier,reste:p.reste,ms:p.ms}:null,gels:window.__gels.length,compile:x?x.compileMs:null};}catch(e){return {err:e.message};}})()";
  const frise=[],evals={};const EV=(opt.eval||'').split('|').filter(Boolean).map(s=>{const i=s.lastIndexOf('@');return {e:s.slice(0,i),t:+s.slice(i+1)};});
  for(const s of (opt.evalf||'').split(',').filter(Boolean)){const i=s.lastIndexOf('@');EV.push({e:fs.readFileSync(s.slice(0,i),'utf8'),t:+s.slice(i+1),nom:path.basename(s.slice(0,i))});} /* --evalf=fichier.js@t[,…] : une expression lue dans un fichier */
  const tF=Date.now();
  while(Date.now()-tF<DUREE*1000){
    await dort(1000);const s=Math.round((Date.now()-tF)/1000);
    let p;try{p=await ev(sonde);}catch(e){p={err:e.message};}p.s=s;frise.push(p);
    for(const x of EV)if(!x.fait&&x.t<=s&&(x.fait=1))try{evals[(x.nom||x.e)+'@'+s]=await ev(x.e);}catch(e){evals[(x.nom||x.e)+'@'+s]={err:e.message};}
    if(p.et==='hors multi'&&s>20)break;
  }
  const fin=await ev("({portv:(function(){try{var p=window.dbgPortv();return {trMx:p.trMx,trL:p.trL.slice(-10),l:p.l};}catch(e){return String(e);}})(),verif:(function(){try{var v=window.dbgRouteVerif();return {on:v.on,n:v.n,ko:v.ko,err:v.err,l:v.l.slice(-12)};}catch(e){return String(e);}})(),"+
    "prebati:(function(){try{return window.dbgPrebati();}catch(e){return String(e);}})(),gels:window.__gels.slice(-60),tas:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null})");
  const res={tag:TAG,url:url.replace(/^http:\/\/localhost:\d+/,''),erreurs:erreurs.slice(0,10),fin,evals,frise};
  fs.writeFileSync(path.join(SORTIE,TAG+'.json'),JSON.stringify(res,null,1));
  console.log(JSON.stringify(res,null,1));
}
main().then(()=>{tueTout();process.exit(0);},e=>{console.error('ÉCHEC :',e.message);tueTout();process.exit(1);});
