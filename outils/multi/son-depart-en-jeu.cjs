/* LES SONS DU DÉPART, DANS LE VRAI JEU (2026-12-12) : un vrai départ SURVIVANT dans un Chrome sans écran, SON COUPÉ (--mute-audio, et sfx / mus / vox à
   faux dans la sauvegarde : rien ne sort, rien n'est même bâti). On ne juge donc pas le son, mais le CONTRAT : chaque événement de MULTI.D.son
   arrive-t-il, et à la bonne heure ? (le journal de window.dbgDepartSon(), multi/multi-depart-sons.js). Attendu : presentation, des plans, les feux 1 à 5
   à une seconde d'écart, go, fin 2,6 s après ; sonImage appelée à chaque image.
   --nitro=N appuie sur NITRO au feu N et la tient jusqu'au GO (par window.dbgDepartNitro, le crochet du départ) : N = 1 ou 2 → on attend 'faux', un GO
   --course=N : après le GO, on suit N secondes de course (6 par défaut) et on relève AUSSI les sons de la course (window.dbgMultiSon, multi/multi-sons.js) :
   l'accroche à chaque image, la recherche, le lancement, les éliminations, le spectateur — toujours son coupé (rien ne doit être bâti).
   'mauvais' et 'etourdiFin' 1 s après le GO ; N = 3 → la chauffe a le temps de monter, GO 'parfait' ; N = 5 → GO 'bon'. --figure=1 fait un double tap
   avant les feux : on attend 'figure'.
   Il faut un serveur de salles qui sert aussi le jeu :  PORT=8789 node serveur-multi/serveur.cjs — ou --serveur=8789 : l'outil lance le sien sur ce port, avec
   90 s laissées au chargement (sur un PC chargé, le Chrome sans écran met plus que les 15 s du serveur à bâtir sa piste : le départ partirait sans lui), et
   l'arrête à la fin (il faut le module ws : NODE_PATH=…/serveur-multi/node_modules si ce worktree n'a pas le sien).
   node outils/multi/son-depart-en-jeu.cjs [--serveur=8789 | --base=http://localhost:8789] [--cdp=9800] [--q=survivant=1&classe=E] [--nitro=3] [--figure=1] [--course=40] [--trace=1 : l'état du départ à chaque changement] [--profil=1 : où le calcul passe, du chargement au GO]
   --sons=1 (avec --serveur) : LA TRACE DES SONS. Le serveur de l'outil sert une COPIE du jeu (dossier temporaire ; rien n'est écrit dans le dépôt) où chaque appel
   de son du jeu de base — sfx() (la banque), les synthés (boomSnd, fanfare, blip…), la mort (deathSound), la voix (annSpeak), la musique (playMusic,
   stopMusic, musicStartRun, musicMenu…) — est NOTÉ avec l'état du jeu (multi allumé, retenue, pause, mort), sans rien jouer : le son reste coupé.
   À la fin : ce qui a été demandé, phase par phase (avant la course, avant le GO, en course, après ma mort). C'est ainsi qu'on voit les sons du solo
   qui partent en multi (doublons, sons hors de propos) et ceux qui manquent.
   --abandon=N : N secondes après le GO, j'abandonne (une vraie mort) ; --spect=1 : le serveur de l'outil ne finit pas la course quand il n'y a plus d'humain (on reste
   spectateur des bots) ; --menu=1 : après la jauge, MENU, et 9 s à l'accueil (une cérémonie de caisse gagnée doit s'y jouer, pas avant).
   --podium=1 : après la fin, le podium de la victoire est joué à la main (dbgPodium : il ne se joue en course que si je gagne) et ses étapes sont jugées.
   Sort 0 si le contrat est tenu. */
const {spawn,spawnSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const CHROME=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
let BASE=opt.base||'http://localhost:8789',serveur=null;const CDP=+(opt.cdp||9800);
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const getJson=u=>new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));
const putJson=u=>new Promise((ok,ko)=>{const r=http.request(u,{method:'PUT'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});
/* ----- LA TRACE DES SONS : une copie du jeu où les fonctions de son notent leur appel (dans window.__sonTrace) ----- */
const NOMS_TRACE=['sfx','deathSound','boomSnd','annSpeak','fanfare','subBoom','heartBeat','blip','boostSnd','blowOff','portalSnd','rewardSfx','bumpSfx','pneuMord','flowSnd',
  'pwrPrisSnd','pwrFinSnd','noteP','chimeNote','sparkle','crackle','flamePop','vroomGarage','figSnd','sonCombo','playMusic','stopMusic','musicStartRun','musicMenu','pbjLance','pbjDepart','pbjLobby',
  'musRecul','togglePause','endGame','deathStop','fxStop','musicStop','m2Revele','accueilRetour'];
/* (les fonctions appelées à CHAQUE image — raseSnd, froleSnd, driftChargeSnd, nitroSpool — ne sont pas notées : ce sont des voix tenues, pas des événements) */
let copie=null;
function copieTracee(){
  const src=path.join(__dirname,'..','..','VERSION PRINCIPALE'),dst=path.join(os.tmpdir(),'cc-jeu-trace-'+Date.now());fs.mkdirSync(dst);copie={dir:dst,liens:[],fichiers:[]};
  for(const n of fs.readdirSync(src)){const a=path.join(src,n),b=path.join(dst,n);
    if(fs.statSync(a).isDirectory()){fs.symlinkSync(a,b,'junction');copie.liens.push(b);}else if(n!=='index.html'){fs.copyFileSync(a,b);copie.fichiers.push(b);}}
  let h=fs.readFileSync(path.join(src,'index.html'),'utf8'),poses=0;const manque=[];
  const note=n=>"try{(window.__sonTrace||(window.__sonTrace=[])).push([Math.round(performance.now()),'"+n+"',(typeof arguments[0]==='string'||typeof arguments[0]==='number')?arguments[0]:'',(arguments[1]&&arguments[1].t)||0,"+
    "(typeof MULTI!=='undefined'&&MULTI.on)?1:0,(typeof MULTI!=='undefined'&&MULTI._retenue)?1:0,(typeof paused!=='undefined'&&paused)?1:0,(typeof gameOver!=='undefined'&&gameOver)?1:0,typeof mode!=='undefined'?String(mode):'',(typeof started!=='undefined'&&started)?1:0]);}catch(e9){}";
  for(const n of NOMS_TRACE){const re=new RegExp('function '+n+'\\(([^)]*)\\)\\{');let vu=0;h=h.replace(re,function(m){vu++;return m+note(n);});if(vu)poses++;else manque.push(n);}
  /* les événements du multi, pour se repérer : mes deux journaux */
  for(const [cle,nom] of [["  const note=function(ev,x){\n    const n=performance.now(); if(!S.t0)S.t0=n;","EVT"],["  D.son=function(ev,x){\n    try{","DEP"]]){
    if(h.includes(cle)){h=h.replace(cle,cle+"try{(window.__sonTrace||(window.__sonTrace=[])).push([Math.round(performance.now()),'"+nom+"',String(ev)+(x!=null&&x!==''?' '+x:''),0,(typeof MULTI!=='undefined'&&MULTI.on)?1:0,(typeof MULTI!=='undefined'&&MULTI._retenue)?1:0,(typeof paused!=='undefined'&&paused)?1:0,(typeof gameOver!=='undefined'&&gameOver)?1:0,typeof mode!=='undefined'?String(mode):'',(typeof started!=='undefined'&&started)?1:0]);}catch(e9){}");poses++;}else manque.push(nom);}
  fs.writeFileSync(path.join(dst,'index.html'),h);copie.fichiers.push(path.join(dst,'index.html'));
  console.log('trace des sons : copie du jeu dans '+dst+' · '+poses+' fonctions notées'+(manque.length?' · absentes : '+manque.join(', '):''));
  return dst;
}
function copieRend(){if(!copie)return;try{for(const f of copie.fichiers)try{fs.unlinkSync(f);}catch(e){}for(const l of copie.liens)try{fs.rmdirSync(l);}catch(e){} /* (un lien : on retire le lien, jamais son contenu) */try{fs.rmdirSync(copie.dir);}catch(e){}}catch(e){}copie=null;}
let chrome=null;
function tueChrome(){if(!chrome)return;try{spawnSync('taskkill',['/F','/T','/PID',String(chrome.pid)],{stdio:'ignore'});}catch(e){}chrome=null;}
/* la fenêtre du jeu (le cadre de l'ordi, ou la page elle-même) */
const W="(function(){const f=document.querySelector('iframe');return f&&f.contentWindow&&f.contentWindow.document.getElementById('overlay')?f.contentWindow:window;})()";
(async()=>{
  let code=1;
  try{
    if(opt.serveur){serveur=await require('../../serveur-multi/serveur.cjs').demarrer(Object.assign({port:+opt.serveur,chargeMaxMs:90000,journal:null,silence:true},opt.sons?{jeu:copieTracee()}:{},opt.spect?{finSansHumain:false}:{})); /* --spect=1 : la course continue sans humain, pour rester spectateur des bots */BASE='http://localhost:'+serveur.port;
      if(!serveur.reglages.jeu)throw new Error('le serveur lancé ne sert pas le jeu');console.log('serveur de salles lancé par l outil : '+BASE+' (90 s laissées au chargement)');}
    const udd=path.join(os.tmpdir(),'cc-son-depart-jeu-'+Date.now());fs.mkdirSync(udd,{recursive:true});
    chrome=spawn(CHROME,['--headless=new','--remote-debugging-port='+CDP,'--user-data-dir='+udd,'--no-first-run','--no-default-browser-check','--window-size=1280,720','--mute-audio','--use-angle=d3d11','--ignore-gpu-blocklist',
      '--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:'ignore'});
    for(let i=0;;i++){try{await getJson('http://127.0.0.1:'+CDP+'/json/version');break;}catch(e){if(i>150)throw new Error('Chrome ne répond pas');await dort(200);}}
    const cible=await putJson('http://127.0.0.1:'+CDP+'/json/new?about:blank'),ws=new WebSocket(cible.webSocketDebuggerUrl);await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;});
    let n=0;const att={},fautes=[],consoles=[];
    ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&att[r.id]){const a=att[r.id];delete att[r.id];r.error?a.ko(new Error(JSON.stringify(r.error))):a.ok(r.result);}
      else if(r.method==='Runtime.consoleAPICalled'&&opt.trace&&/warn|error/.test(r.params.type)){const l=r.params.args.map(a=>a.value!==undefined?String(a.value):(a.description||'')).join(' ').slice(0,260);if(consoles.length<12&&!consoles.includes(l))consoles.push(l);}
      else if(r.method==='Runtime.exceptionThrown'){const d=r.params.exceptionDetails;fautes.push(String((d.exception&&d.exception.description)||d.text).split('\n').slice(0,2).join(' | ').slice(0,300));}};
    const call=(m,p)=>new Promise((ok,ko)=>{const id=++n;att[id]={ok,ko};ws.send(JSON.stringify({id,method:m,params:p||{}}));});
    const ev=async x=>{const q=await call('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(q.exceptionDetails)throw new Error('page : '+String((q.exceptionDetails.exception&&q.exceptionDetails.exception.description)||q.exceptionDetails.text).slice(0,300));return q.result.value;};
    await call('Page.enable');await call('Runtime.enable');
    await call('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:2,mobile:true,screenOrientation:{type:'landscapePrimary',angle:90}});
    await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
    await call('Page.addScriptToEvaluateOnNewDocument',{source:"try{let s={};try{s=JSON.parse(localStorage.cashcarSave||'{}')||{};}catch(e){}s.tuto=1;s.sfx=false;s.mus=false;s.vox=false;localStorage.cashcarSave=JSON.stringify(s);}catch(e){}"});
    await call('Page.navigate',{url:BASE+'/?dev=1&lecon=non&plaque=0&'+(opt.q||'survivant=1&classe=E')});
    const centre="(function(){const w="+W+",d=w.document,e=d.querySelector('#muJouerClasse');if(!e)return null;const r=e.getBoundingClientRect(),c=w.getComputedStyle(e);if(r.width<8||c.visibility==='hidden'||c.display==='none')return null;return {x:r.left+r.width/2,y:r.top+r.height/2};})()";
    let pt=null;const tA=Date.now();
    while(!pt&&Date.now()-tA<120000){pt=await ev("document.body?"+centre+":null").catch(()=>null);if(!pt){if(Date.now()-tA>8000){await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:422,y:195}]});await dort(60);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}await dort(1500);}}
    if(!pt)throw new Error('pas de bouton JOUER du survivant');
    const son0=await ev("(function(){const w="+W+";return {sauve:(function(){try{const s=JSON.parse(w.localStorage.cashcarSave);return [s.sfx,s.mus,s.vox];}catch(e){return null;}})(),crochet:typeof w.dbgDepartSon,son:typeof (w.dbgMulti&&1)};})()");
    console.log('sauvegarde [sfx, mus, vox] : '+JSON.stringify(son0.sauve)+' · dbgDepartSon : '+son0.crochet);
    if(son0.crochet!=='function')throw new Error('window.dbgDepartSon absent : le morceau multi/multi-depart-sons.js n est pas dans cette page');
    if(!son0.sauve||son0.sauve.some(x=>x!==false))throw new Error('le son n est pas coupé dans la sauvegarde : on arrête là');
    await dort(800);pt=await ev(centre);
    await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pt.x,y:pt.y}]});await dort(60);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    let profA=0;if(opt.profil){await call('Profiler.enable');await call('Profiler.setSamplingInterval',{interval:5000});await call('Profiler.start');profA=Date.now();}
    /* on suit le départ : l'état toutes les 150 ms, jusqu'à 6 s après le GO (ou 90 s) */
    const LIT="(function(){const w="+W+";let s=null,d=null,m=null,c=null;try{s=w.dbgDepartSon();}catch(e){}try{c=w.dbgMultiSon&&w.dbgMultiSon();}catch(e){}try{d=w.dbgDepart&&w.dbgDepart();}catch(e){}try{m=w.dbgMulti&&w.dbgMulti();}catch(e){}return {s:s,c:c,prete:!!(d&&d.prete),dep:d&&d.dep,feux:d&&d.feux,dec:m&&m.decalage,rtt:m&&m.rtt,ret:m&&m.retenue,pause:m&&m.jeu&&m.jeu.pause,cache:w.document.hidden,phase:m&&m.phase,on:m&&m.on,actif:d&&(d.actif!=null?d.actif:null),t:Math.round(w.performance.now())};})()";
    let trace='',chargA=0,decA=0,photo=0,figA=0,der=null,goT=0,tenu=false,lacheT=0,sonVu=false,courseT=0,figT=0,abandonne=false;const t0=Date.now();
    const nitro=b=>ev("(function(){const w="+W+";return typeof w.dbgDepartNitro==='function'?w.dbgDepartNitro("+(b?'':'false')+"):null;})()");
    while(Date.now()-t0<90000){
      der=await ev(LIT);const R=der.s&&der.s.recus||{};
      if(der.phase==='decompte'&&!decA)decA=Date.now();
      if(der.phase==='chargement'&&!chargA)chargA=Date.now();
      if(opt.trace){const l=[der.phase,der.prete?'prête':'pas prête','feux '+der.feux,der.ret?'retenue':'libre',der.pause?'pause':'joue','décalage '+der.dec,'rtt '+der.rtt,der.cache?'page cachée':'page visible',Object.keys(R).join('+')].join(' · ');if(l!==trace){trace=l;console.log('  ['+((Date.now()-t0)/1000).toFixed(1)+' s] '+l);}
        if(decA&&!photo&&!opt.profil&&Date.now()-decA>4000){photo=1; /* 4 s de décompte : la ligne de départ en détail, et le nombre d'images du navigateur en 1 s */
          const q=await ev("(async function(){const w="+W+";let n=0,go=true;const f=function(){n++;if(go)w.requestAnimationFrame(f);};w.requestAnimationFrame(f);await new Promise(function(r){setTimeout(r,1000);});go=false;let d=null;try{d=w.dbgDepart();}catch(e){d=String(e);}return {images:n,depart:d};})()");
          console.log('  après 4 s de décompte : '+q.images+' images/s du navigateur · dbgDepart : '+JSON.stringify(q.depart).slice(0,900));}}
      if(der.s&&(der.s.sortie||der.s.voix||der.s.coups))sonVu=true;
      if(opt.figure&&!figT&&R.presentation&&!R.feu&&der.prete){ /* le double tap : deux appuis brefs, 1,5 s après le début de la présentation */
        if(!der._p0)der._p0=1;if(!figT&&(figA=figA||Date.now())&&Date.now()-figA>1500){figT=Date.now();await nitro(true);await dort(70);await nitro(false);await dort(90);await nitro(true);await dort(70);await nitro(false);}}
      if(opt.nitro&&!tenu&&(R.feu|0)>=+opt.nitro&&!R.go){tenu=true;const q=await nitro(true);if(q===null)throw new Error('window.dbgDepartNitro absent : ce jeu n a pas le départ à la nitro');}
      if(R.go&&!goT)goT=Date.now();
      if(tenu&&goT&&!lacheT&&Date.now()-goT>400){lacheT=Date.now();await nitro(false);}
      if(opt.abandon&&goT&&!abandonne&&Date.now()-goT>+opt.abandon*1000){abandonne=true;await ev("(function(){const w="+W+",b=w.document.getElementById('muAbandOui');if(b)b.click();return !!b;})()");}
      if(goT&&Date.now()-goT>Math.max(6,+opt.course||0)*1000)break;
      if(goT&&opt.course&&der.phase==='fin'&&Date.now()-goT>8000){for(let k=0;k<32;k++){await dort(500);der=await ev(LIT);if(der.c&&der.c.recus&&der.c.recus.jauge)break;}await dort(1500);der=await ev(LIT);
        if(opt.podium){const q=await ev("(function(){const w="+W+";try{const e=w.dbgPodium({joueurs:6});return e&&e.joue?'joué':'refusé'+(e&&e.erreur?' ('+e.erreur+')':'');}catch(x){return 'erreur '+x.message;}})()");console.log('podium de la victoire lancé à la main (dbgPodium) : '+q);await dort(12500);const d2=await ev(LIT);if(d2)der=d2;}
        if(opt.menu){const q=await ev("(function(){const w="+W+",b=w.document.getElementById('muMenu');if(b)b.click();return !!b;})()");console.log('MENU appuyé : '+q+' · 9 s à l accueil');await dort(9000);const d2=await ev(LIT);if(d2)der=d2;}
        break;} /* la course est finie : le temps du podium (~11 s) puis de l'écran de fin */
      if(der.c&&(der.c.sortie||der.c.coups||der.c.rivaux.some(Boolean)))sonVu=true;
      if(der.phase==='course'&&!courseT)courseT=Date.now();
      if(!goT&&(der.phase==='fin'||(courseT&&Date.now()-courseT>30000)))break; /* la course est partie sans aucun 'go' : inutile d'attendre */
      await dort(150);
    }
    if(opt.profil){ /* --profil=1 : où le fil principal a passé son temps du chargement de la piste au GO (les fonctions les plus lourdes, avec leur pile) */
      const P=(await call('Profiler.stop')).profile,par={},N={};for(const n of P.nodes){N[n.id]=n;for(const c of n.children||[])par[c]=n.id;}
      const d0=(chargA||decA||profA)-profA,d1=(goT||Date.now())-profA,soi={};let t=0,inactif=0,tot=0;
      for(let i=0;i<P.samples.length;i++){t+=P.timeDeltas[i]/1000;if(t<d0||t>d1)continue;const dt=(P.timeDeltas[i+1]||0)/1000,id=P.samples[i],f=N[id].callFrame.functionName;tot+=dt;if(f==='(idle)'||f==='(program)'){inactif+=dt;continue;}soi[id]=(soi[id]||0)+dt;}
      const nom=id=>{const c=N[id].callFrame;return (c.functionName||'(anonyme)')+':'+(c.lineNumber+1);};
      console.log('profil du chargement et du décompte ('+Math.round(d1-d0)+' ms) : '+Math.round(tot-inactif)+' ms de calcul, '+Math.round(inactif)+' ms au repos');
      for(const id of Object.keys(soi).sort((a,b)=>soi[b]-soi[a]).slice(0,10)){const pile=[];for(let k=+id;k&&pile.length<12;k=par[k])pile.push(nom(k));console.log('   '+Math.round(soi[id])+' ms  '+pile.join(' ← ').slice(0,560));}
    }
    const s=der&&der.s;if(!s)throw new Error('pas d état du son');
    console.log('phase '+der.phase+' · reçus : '+JSON.stringify(s.recus)+' · images de sonImage : '+s.images+' · chauffe max : '+s.chauffeMax);
    const J=s.journal.map(l=>{const m=/^(\d+) (\S+)(?: (.*))?$/.exec(l);return {t:+m[1],ev:m[2],x:m[3]};});
    console.log('journal (ms depuis le 1er événement) : '+s.journal.join(' · '));
    let ok=true;const dit=(b,q,d)=>{if(!b)ok=false;console.log((b?'  OK   ':'  RATÉ ')+q+(d?' — '+d:''));};
    const feux=J.filter(j=>j.ev==='feu'),go=J.find(j=>j.ev==='go'),fin=J.filter(j=>j.ev==='fin').pop(),pres=J.find(j=>j.ev==='presentation');
    dit(!!pres,'presentation reçue');
    {const mo=J.find(j=>j.ev==='moteurs');dit(!!(mo&&pres&&mo.t<=pres.t),'les moteurs de la grille sont demandés au chargement, avant la présentation',mo&&pres?(pres.t-mo.t)+' ms avant':'pas reçu');dit(!s.grille,'après le départ, plus un moteur de la grille',String(s.grille));}
    dit(J.some(j=>j.ev==='plan'),'au moins une coupe de caméra (plan)',J.filter(j=>j.ev==='plan').length+' reçues');
    dit(feux.length===5&&feux.every((f,i)=>+f.x===i+1),'les feux 1 à 5, dans l ordre',feux.map(f=>f.x).join(' '));
    if(feux.length===5){const ec=[];for(let i=1;i<5;i++)ec.push(feux[i].t-feux[i-1].t);dit(ec.every(e=>Math.abs(e-1000)<=120),'un feu par seconde (± 120 ms)',ec.join(' '));}
    dit(!!go,'go reçu',go?go.x+', '+(feux.length?(go.t-feux[feux.length-1].t)+' ms après le 5e feu':''):'');
    dit(!!(go&&fin&&fin.t>go.t),'fin reçue après le go',go&&fin?(fin.t-go.t)+' ms après':'');
    dit(s.images>60,'sonImage appelée à chaque image',s.images+' appels');
    if(opt.figure)dit(J.some(j=>j.ev==='figure'),'figure reçue (double tap avant les feux)',J.filter(j=>j.ev==='figure').map(j=>j.x).join(' '));
    if(opt.nitro){const N=+opt.nitro,faux=J.find(j=>j.ev==='faux'),et=J.find(j=>j.ev==='etourdiFin');
      if(N<3){dit(!!faux,'faux reçu (NITRO au feu '+N+')',faux&&feux[N-1]?(faux.t-feux[N-1].t)+' ms après ce feu':'');dit(!!go&&go.x==='mauvais','le GO est « mauvais »',go?go.x:'');
        dit(!!(et&&go&&Math.abs(et.t-go.t-1000)<=250),'etourdiFin 1 s après le GO (± 250 ms)',et&&go?(et.t-go.t)+' ms':'pas reçu');dit(s.chauffeMax<.05,'pas de chauffe après un faux départ','max '+s.chauffeMax);}
      else{const att=N===3?'parfait':N>=5?'bon':null;dit(s.chauffeMax>(N===3?.9:.2),'la chauffe est montée (NITRO tenue au feu '+N+')','max '+s.chauffeMax);if(att)dit(!!go&&go.x===att,'le GO est « '+att+' »',go?go.x:'');dit(!J.some(j=>j.ev==='faux'),'pas de faux départ');}}
    dit(!sonVu&&!s.sortie&&!s.voix,'son coupé : rien n a été bâti (aucune sortie, aucune voix)');
    const c=der.c;
    if(!c)dit(false,'window.dbgMultiSon présent (multi/multi-sons.js)');
    else{console.log('sons de la course · images : '+c.images+' · reçus : '+JSON.stringify(c.recus));console.log('  journal : '+c.journal.join(' · ').slice(0,1500));
      dit(c.images>30,'les sons de la course sont accrochés à chaque image (MULTI.image)',c.images+' images');
      dit(!!c.recus.recherche&&!!c.recus.lancement,'la recherche et le lancement sont vus');
      dit(!c.sortie&&c.coups===0&&!c.rivaux.some(Boolean)&&c.frotte===null,'son coupé : la course n a rien bâti non plus');
      dit(c.erreurs===0,'aucune erreur avalée par les sons de la course',c.erreur||'');
      if(opt.course){dit(!!(c.recus.elimineAutre||c.recus.elimineMoi),'des éliminations sont vues pendant la course',(c.recus.elimineAutre|0)+' autres, '+(c.recus.elimineMoi|0)+' moi');
        if(c.recus.elimineMoi)dit(!!c.recus.mort,'ma mort est vue avant mon élimination');
        if(c.recus.fin){const J=c.journal,ou=x=>J.findIndex(l=>l.indexOf(x)>=0),ms=i=>i<0?NaN:+J[i].split(' ')[0],d=ou(' podium debut'),b1=ou(' podium bloc 1'),lg=ou(' podium large'),pf=ou(' podium fin'),jg=ou(' jauge');
          if(d<0)dit(jg>=0&&c.podium&&!c.podium.attend&&!c.podium.on,'je n ai pas gagné : pas de podium, la fin puis la jauge, rien n attend');
          else dit(d>=0&&b1>d&&lg>b1&&pf>lg,'le podium annonce ses étapes dans l ordre (debut, bloc 1, large, fin)',J.filter(l=>l.indexOf(' podium ')>=0).map(l=>{const q=l.split(' ');return q.slice(2).join(' ')+' +'+(+q[0]-ms(d))+' ms';}).join(' · '));
          if(d>=0)dit(ou(' fin ')>=0&&ou(' fin ')<d,'la fin de la course est vue avant le podium');
          if(jg>=0&&d>=0&&!opt.podium)dit(jg>pf,'la jauge de classe vient après le podium');
          dit(c.podium&&!c.podium.on&&!c.podium.attend&&!c.podium.monte,'podium fini : plus rien d armé');}}}
    const er=fautes.filter(x=>!/sw\.js|ServiceWorker|service worker|fetching the script|favicon/i.test(x));
    dit(er.length===0,'aucune exception dans la page',er.slice(0,3).join(' ‖ '));
    if(opt.sons){
      const T=await ev("(function(){const w="+W+";return w.__sonTrace||null;})()");
      if(!T)console.log('TRACE DES SONS : absente (la copie instrumentée n a pas été servie ?)');
      else{
        /* [t, nom, arg, délai, multi, retenue, pause, gameOver, mode, started] → la phase */
        const phase=x=>!x[4]?(x[9]?'0 · hors multi, partie lancée':'0 · menu et salle (multi éteint)'):x[5]?'1 · AVANT LE GO (partie retenue)':(x[7]||x[8]==='boom')?'3 · APRÈS MA MORT (spectateur, fin)':'2 · EN COURSE (en vie)';
        const P={};for(const x of T){if(x[1]==='EVT'||x[1]==='DEP')continue;const ph=phase(x),k=x[1]==='sfx'?'sfx '+x[2]:x[1]+(x[2]!==''?' '+String(x[2]).slice(0,40):'');(P[ph]=P[ph]||{});const q=(P[ph][k]=P[ph][k]||{n:0,t:x[0]});q.n++;}
        console.log('=== TRACE DES SONS DEMANDÉS (son coupé : rien n a été joué) · '+T.length+' appels ===');
        for(const ph of Object.keys(P).sort()){console.log('--- '+ph);console.log('   '+Object.keys(P[ph]).sort((a,b)=>P[ph][a].t-P[ph][b].t).map(k=>k+(P[ph][k].n>1?' ×'+P[ph][k].n:'')+' @'+(P[ph][k].t/1000).toFixed(1)).join(' · '));}
        const t00=T.length?T[0][0]:0;
        console.log('--- le fil (s : événement du multi [EVT], de la ligne de départ [DEP], et les sons hors « ui.* ») :');
        const L=[];let av='';for(const x of T){const k=(x[1]==='sfx'?x[2]:x[1]==='EVT'||x[1]==='DEP'?'['+x[1]+' '+x[2]+']':x[1]+(x[2]!==''?'('+String(x[2]).slice(0,24)+')':''));if(x[1]==='sfx'&&/^ui\.(appui|survol|cran|tap|nav)/.test(x[2]))continue;if(k===av&&x[1]!=='EVT'&&x[1]!=='DEP')continue;av=k;L.push(((x[0]-t00)/1000).toFixed(1)+' '+k+(x[3]?'+'+x[3]:''));}
        console.log('   '+L.join(' · ').slice(0,+opt.fil||9000));
        if(opt.json)fs.writeFileSync(opt.json,JSON.stringify(T));
      }
    }
    if(opt.trace&&consoles.length)console.log('console de la page (avertissements, erreurs) : '+consoles.join(' ‖ '));
    console.log(ok?'LE CONTRAT EST TENU':'À REVOIR');code=ok?0:1;
  }catch(e){console.error('ÉCHEC : '+(e&&e.message||e));code=1;}
  finally{copieRend();tueChrome();try{if(serveur&&serveur.fermer)await serveur.fermer();}catch(e){}}
  process.exit(code);
})();
