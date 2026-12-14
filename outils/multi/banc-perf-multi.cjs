/* ===== LE BANC DE PERF DU SURVIVANT (2026-12-13, session optimisation multi mobile : « tout optimiser aussi bien que le reste du jeu ») =====
   Mesure le coût CPU d'une course SURVIVANT contre 7 bots, au format iPhone (390x844, tactile, `?tel=1` = ALLEGE), dans un Chrome du Mac
   sans fenêtre et muet. Le serveur de salles est lancé ici sur un port à part (JOURNAL=0), puis tout est tué en sortant.
     node outils/multi/banc-perf-multi.cjs [--port=8899] [--cdp=9561] [--duree=20] [--tag=avant] [--carte=nuages] [--palier=1] [--profil=1] [--lent=4] [--frise=60] [--cad=30] [--plus=multiraf=1] [--mourir=1] [--appels=18] [--qui=toArray]
   Rend : images/s vues par la page, ms de tâche / script / style / mise en page PAR SECONDE (Performance.getMetrics, en temps CPU, robuste
   sur un Mac chargé), compte des rAF de MULTI._rAF et de la boucle, tas JS, et (--profil=1) les 25 fonctions les plus chères (temps propre).
   ⚠ Sur le Mac partagé : à lancer sous le verrou (`~/cash-car/verrou-banc.sh prendre "multi-perf"` … `rendre`, dans la même commande). */
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const PORT=+(opt.port||8899),CDP=+(opt.cdp||9561),DUREE=+(opt.duree||20),TAG=opt.tag||'mesure',LENT=+(opt.lent||1);
const CHROME=process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'google-chrome');
const RACINE=path.resolve(__dirname,'..','..');
const SORTIE=path.join(RACINE,'outils','multi','mesures');fs.mkdirSync(SORTIE,{recursive:true});
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const getJson=u=>new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));
const putJson=u=>new Promise((ok,ko)=>{const r=http.request(u,{method:'PUT'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});
const enfants=[];
function tueTout(){for(const c of enfants){try{if(process.platform==='win32')require('child_process').spawnSync('taskkill',['/F','/T','/PID',String(c.pid)],{stdio:'ignore'});else process.kill(-c.pid,'SIGKILL');}catch(e){}}enfants.length=0;}
let UDD=null;process.on('exit',function(){tueTout();if(UDD)try{fs.rmSync(UDD,{recursive:true,force:true});}catch(e){}}); /* (14/12) le profil Chrome du banc s'efface en sortant (disque plein) */process.on('SIGINT',()=>{tueTout();process.exit(2);});
async function main(){
  /* (14/12) un port déjà pris = le serveur d'une AUTRE session, son jeu à lui : on refuse plutôt que de mesurer le mauvais code */
  try{await getJson('http://127.0.0.1:'+PORT+'/sante');console.log('ÉCHEC : le port '+PORT+' est déjà pris (un autre serveur) : --port=');process.exit(3);}catch(e){}
  const serveur=spawn(process.execPath,[path.join(RACINE,'serveur-multi','serveur.cjs')],{env:Object.assign({},process.env,{PORT:String(PORT),JOURNAL:'0'}),stdio:'ignore',detached:true});enfants.push(serveur);
  for(let i=0;i<50;i++){try{await getJson('http://127.0.0.1:'+PORT+'/sante');break;}catch(e){await dort(200);}}
  const udd=fs.mkdtempSync(path.join(os.tmpdir(),'cc-multi-perf-'));UDD=udd;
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
  await call('Page.enable');await call('Runtime.enable');await call('Performance.enable',{timeDomain:'threadTicks'});
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true});
  await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  if(LENT>1)await call('Emulation.setCPUThrottlingRate',{rate:LENT});
  /* son coupé dans la sauvegarde (règle du projet), l'auto-école passée ; un compteur de rAF posé avant le jeu */
  await call('Page.addScriptToEvaluateOnNewDocument',{source:"try{var s=JSON.parse(localStorage.getItem('cashcarSave')||'{}');s.sfx=false;s.mus=false;s.vox=false;s.tuto=1;s.permis=1;s.facile=1;window.__mobaMorts=[];localStorage.setItem('cashcarSave',JSON.stringify(s));}catch(e){}"+
    "(function(){var R=window.requestAnimationFrame.bind(window);window.__rafN=0;window.__imgN=0;var der=0;window.requestAnimationFrame=function(f){window.__rafN++;return R(f);};(function c(t){if(t!==der){der=t;window.__imgN++;}R(c);})();})();"});
  const url='http://localhost:'+PORT+'/?dev=1&lecon=non&plaque=0&essai=1&palier='+(opt.palier||1)+'&carte='+(opt.carte||'nuages')+'&bots=7&tel=1'+(opt.plus?'&'+opt.plus:'');
  await call('Page.navigate',{url});
  /* passer l'intro : des tapes au centre jusqu'à ce que le multi soit lancé */
  let phase='',t0=Date.now();
  while(Date.now()-t0<120000){
    await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:500}]});await dort(60);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await dort(700);
    try{phase=await ev("(function(){try{var d=window.dbgMulti&&window.dbgMulti();return d?(d.on?'on:':'off:')+(d.phase||''):'';}catch(e){return 'err';}})()");}catch(e){phase='?';}
    if(/^on:/.test(phase))break;
  }
  if(!/^on:/.test(phase)){let diag='';try{diag=await ev("(function(){return JSON.stringify({pret:!!window.__gameReady,multi:typeof window.dbgMulti,url:location.href.slice(0,60),titre:document.title,ecr:(document.body&&document.body.className||'').slice(0,120)});})()");}catch(e){diag=String(e);}throw new Error('le multi ne part pas (phase '+phase+') '+diag+' erreurs: '+JSON.stringify(erreurs.slice(0,4)));}
  if(opt.mourir!=='1')try{await ev("window.dbgAuto&&window.dbgAuto(true,0,{vol:true})");}catch(e){}
  if(opt.cad)try{await ev("window.dbgCadence("+(+opt.cad)+")");}catch(e){}
  /* LA FRISE : chaque seconde, de l'entrée en course à la fin du podium : images 3D vraiment dessinées (__imagesJeu), images d'écran, ms de script / tâche,
     et où on en est (ligne de départ avant/après le GO, course, spectateur, fin) ; puis la somme par étape */
  const metr=async()=>{const r=await call('Performance.getMetrics');const o={};for(const x of r.metrics)o[x.name]=x.value;return o;};
  const sonde="(function(){try{var m=window.dbgMulti(),x=window.dbgDepart?window.dbgDepart():null;var et=!m.on?'hors multi ('+(m.phase||'')+')':m.spect?'spectateur':(x&&x.actif)?(x.avantGo!=null&&x.avantGo>0?'depart avant GO':'depart apres GO'):'course '+(m.phase||'');"+
    "var ii=window.dbgMulti('images')||{};return {rp:ii.rappels|0,im:window.__imagesJeu|0,img:window.__imgN,raf:window.__rafN,lp:ii.loop|0,ft:ii.filet|0,et:et,cad:window.dbgCadence?!!window.dbgCadence().on:null};}catch(e){return {err:e.message};}})()";
  if(opt.profil==='1'){await call('Profiler.enable');await call('Profiler.setSamplingInterval',{interval:200});await call('Profiler.start');}
  let appels=null,sondeR=null;const frise=[];let p0=await ev(sonde),q0=await metr(),tF=Date.now(),t0p=performance.now?0:0;
  while(Date.now()-tF<(+(opt.frise||60))*1000){
    await dort(1000);
    const p1=await ev(sonde),q1=await metr();
    frise.push({s:Math.round((Date.now()-tF)/1000),et:p1.et,dessinees:p1.im-p0.im,ecran:p1.img-p0.img,rafs:p1.raf-p0.raf,mi_rappels:p1.rp-p0.rp,mi_loop:p1.lp-p0.lp,mi_filet:p1.ft-p0.ft,script:Math.round((q1.ScriptDuration-q0.ScriptDuration)*1000),tache:Math.round((q1.TaskDuration-q0.TaskDuration)*1000),style:Math.round((q1.RecalcStyleDuration-q0.RecalcStyleDuration)*1000),cad:p1.cad});
    p0=p1;q0=q1;
    /* (14/12, vague 3 nuages) --chaque=f.js : un script du banc évalué à chaque seconde (ex. cacher des nuages pour mesurer un gain maximal) ; --sonde=f.js : évalué avec --appels, rendu dans res.sonde */
    if(opt.chaque)try{await ev(fs.readFileSync(opt.chaque,'utf8'));}catch(e){}
    if(opt.sonde&&frise.length===+(opt.appels||10))try{sondeR=await ev(fs.readFileSync(opt.sonde,'utf8'));}catch(e){sondeR=String(e).slice(0,200);}
    if(opt.mourir==='1'&&frise.length===15)try{await ev("window.dbgAuto(true,400)");}catch(e){} /* le pilote vise 400 m hors de la route : la chute, la mort, le spectateur */
    if(opt.appels&&frise.length===+opt.appels){try{appels=await ev("(function(){var a=window.dbgAppels(70);try{a.moba=window.dbgMobaOmbre().multi;a.morts=window.__mobaMorts;}catch(e){a.moba=String(e);}try{a.lod=window.dbgLodAutres();a.dessin=window.dbgDessinAutres(1);a.detail=window.dbgDessinAutres('detail');}catch(e){a.lod=String(e);}try{var G={};document.getAnimations().forEach(function(x){if(x.playState!=='running'||!x.animationName)return;var t=x.effect&&x.effect.target,k=x.animationName+' @ '+(t?(t.id?'#'+t.id:'.'+String(t.className).split(' ')[0]):'?')+(x.effect&&x.effect.pseudoElement||'');G[k]=(G[k]||0)+1;});a.anims=G;a.classes=document.documentElement.className+' | '+document.body.className;}catch(e){a.anims=String(e);}return a;})()");}catch(e){appels={err:e.message};}}
  }
  let prof=null;if(opt.profil==='1'){prof=(await call('Profiler.stop')).profile;}
  const etapes={};for(const f of frise){const e=etapes[f.et]=etapes[f.et]||{s:0,dessinees:0,ecran:0,rafs:0,script:0,tache:0,style:0};e.s++;for(const k of ['dessinees','ecran','rafs','script','tache','style'])e[k]+=f[k];}
  for(const k in etapes){const e=etapes[k];for(const c of ['dessinees','ecran','rafs','script','tache','style'])e[c]=Math.round(e[c]/e.s*10)/10;}
  const fin=await ev("({images:(function(){try{return window.dbgMulti('images');}catch(e){return null;}})(),trainees:(function(){try{var t=window.dbgTrainees();return {images:t.images,ms:t.msParImage};}catch(e){return null;}})(),cpusurv:window.dbgCpuSurv?window.dbgCpuSurv():null,noeuds:document.getElementsByTagName('*').length,tas:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null})");
  const s=frise.length;
  const res={tag:TAG,lent:LENT,sonde:sondeR,cpusurv:fin.cpusurv,par_seconde_par_etape:etapes,tas_Mo:fin.tas,appels,images_multi:fin.images,trainees:fin.trainees,noeuds:fin.noeuds,erreurs:erreurs.slice(0,8),frise};
  if(prof){const parId={};for(const nd of prof.nodes)parId[nd.id]=nd;const dt=prof.timeDeltas;const cnt={};for(let i=0;i<prof.samples.length;i++){cnt[prof.samples[i]]=(cnt[prof.samples[i]]||0)+(dt[i]||0);}
    const self={};for(const id in cnt){const nd=parId[id],cf=nd.callFrame;const k=(cf.functionName||'(anonyme)')+' '+(cf.url||'').split('/').pop().split('?')[0]+':'+(cf.lineNumber+1);self[k]=(self[k]||0)+cnt[id];}
    if(opt.qui){const par={};for(const nd of prof.nodes)for(const c of (nd.children||[]))par[c]=nd.id;const ch={};
      for(const id in cnt){const nd=parId[id];if(nd.callFrame.functionName!==opt.qui)continue;let p=par[id],k='';for(let j=0;j<4&&p!=null;j++){const cf=parId[p].callFrame;k+=(cf.functionName||'?')+':'+(cf.lineNumber+1)+' < ';p=par[p];}ch[k]=(ch[k]||0)+cnt[id];}
      res.qui=Object.entries(ch).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>[k,Math.round(v/1000/s*10)/10]);}
    /* (13/12, OPTIMISATION MULTI 3) --inclus=MULTI.image,loop : le temps TOTAL passé dans ces fonctions et tout ce qu'elles appellent (ms/s), chaque échantillon compté une fois */
    if(opt.inclus){const par={};for(const nd of prof.nodes)for(const c of (nd.children||[]))par[c]=nd.id;res.inclus={};
      for(const nom of String(opt.inclus).split(',')){let tot=0;for(const id in cnt){let p=+id,dedans=false;while(p!=null){if(parId[p].callFrame.functionName===nom){dedans=true;break;}p=par[p];}if(dedans)tot+=cnt[id];}res.inclus[nom]=Math.round(tot/1000/s*10)/10+' ms/s';}}
    /* (14/12, cpu-survivant) le ramasse-miettes à part, et les 15 plus chères en temps TOTAL (elles et tout ce qu'elles appellent, chaque échantillon compté une fois par fonction) */
    {let gc=0,idle=0,tout=0;for(const id in cnt){const fn=parId[id].callFrame.functionName;tout+=cnt[id];if(fn==='(garbage collector)')gc+=cnt[id];if(fn==='(idle)')idle+=cnt[id];}res.gc_ms_s=Math.round(gc/1000/s*10)/10;res.occupe_ms_s=Math.round((tout-idle)/1000/s*10)/10;
     const par={};for(const nd of prof.nodes)for(const c of (nd.children||[]))par[c]=nd.id;const tot={};
     for(const id in cnt){const vus=new Set();let p=+id;while(p!=null){const cf=parId[p].callFrame;const k=(cf.functionName||'(anonyme)')+' '+(cf.url||'').split('/').pop().split('?')[0]+':'+(cf.lineNumber+1);if(!vus.has(k)){vus.add(k);tot[k]=(tot[k]||0)+cnt[id];}p=par[p];}}
     res.profil_total=Object.entries(tot).filter(([k])=>!/^\((idle|program|garbage collector|root)\)/.test(k)).sort((a,b)=>b[1]-a[1]).slice(0,40).map(([k,v])=>[k,Math.round(v/1000/s*10)/10+' ms/s']);}
    res.profil=Object.entries(self).filter(([k])=>!/^\((idle|program|garbage collector)\)/.test(k)).sort((a,b)=>b[1]-a[1]).slice(0,30).map(([k,v])=>[k,Math.round(v/1000/s*10)/10+' ms/s']);}
  fs.writeFileSync(path.join(SORTIE,TAG+'.json'),JSON.stringify(res,null,1));
  console.log(JSON.stringify(res,null,1));
}
main().then(()=>{tueTout();process.exit(0);},e=>{console.error('ÉCHEC :',e.message);tueTout();process.exit(1);});
