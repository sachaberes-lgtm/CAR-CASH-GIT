/* LES SONS DU DÉPART, DANS LE VRAI JEU (2026-12-12) : un vrai départ SURVIVANT dans un Chrome sans écran, SON COUPÉ (--mute-audio, et sfx / mus / vox à
   faux dans la sauvegarde : rien ne sort, rien n'est même bâti). On ne juge donc pas le son, mais le CONTRAT : chaque événement de MULTI.D.son
   arrive-t-il, et à la bonne heure ? (le journal de window.dbgDepartSon(), multi/multi-depart-sons.js). Attendu : presentation, des plans, les feux 1 à 5
   à une seconde d'écart, go, fin 2,6 s après ; sonImage appelée à chaque image.
   --nitro=N appuie sur NITRO au feu N et la tient jusqu'au GO (par window.dbgDepartNitro, le crochet du départ) : N = 1 ou 2 → on attend 'faux', un GO
   'mauvais' et 'etourdiFin' 1 s après le GO ; N = 3 → la chauffe a le temps de monter, GO 'parfait' ; N = 5 → GO 'bon'. --figure=1 fait un double tap
   avant les feux : on attend 'figure'.
   Il faut un serveur de salles qui sert aussi le jeu :  PORT=8789 node serveur-multi/serveur.cjs
   node outils/multi/son-depart-en-jeu.cjs [--base=http://localhost:8789] [--cdp=9800] [--q=survivant=1&classe=E] [--nitro=3] [--figure=1]
   Sort 0 si le contrat est tenu. */
const {spawn,spawnSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const CHROME=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const BASE=opt.base||'http://localhost:8789',CDP=+(opt.cdp||9800);
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const getJson=u=>new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));
const putJson=u=>new Promise((ok,ko)=>{const r=http.request(u,{method:'PUT'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});
let chrome=null;
function tueChrome(){if(!chrome)return;try{spawnSync('taskkill',['/F','/T','/PID',String(chrome.pid)],{stdio:'ignore'});}catch(e){}chrome=null;}
/* la fenêtre du jeu (le cadre de l'ordi, ou la page elle-même) */
const W="(function(){const f=document.querySelector('iframe');return f&&f.contentWindow&&f.contentWindow.document.getElementById('overlay')?f.contentWindow:window;})()";
(async()=>{
  let code=1;
  try{
    const udd=path.join(os.tmpdir(),'cc-son-depart-jeu-'+Date.now());fs.mkdirSync(udd,{recursive:true});
    chrome=spawn(CHROME,['--headless=new','--remote-debugging-port='+CDP,'--user-data-dir='+udd,'--no-first-run','--no-default-browser-check','--window-size=1280,720','--mute-audio','--use-angle=d3d11','--ignore-gpu-blocklist',
      '--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:'ignore'});
    for(let i=0;;i++){try{await getJson('http://127.0.0.1:'+CDP+'/json/version');break;}catch(e){if(i>150)throw new Error('Chrome ne répond pas');await dort(200);}}
    const cible=await putJson('http://127.0.0.1:'+CDP+'/json/new?about:blank'),ws=new WebSocket(cible.webSocketDebuggerUrl);await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;});
    let n=0;const att={},fautes=[];
    ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&att[r.id]){const a=att[r.id];delete att[r.id];r.error?a.ko(new Error(JSON.stringify(r.error))):a.ok(r.result);}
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
    /* on suit le départ : l'état toutes les 150 ms, jusqu'à 6 s après le GO (ou 90 s) */
    const LIT="(function(){const w="+W+";let s=null,d=null,m=null;try{s=w.dbgDepartSon();}catch(e){}try{d=w.dbgDepart&&w.dbgDepart();}catch(e){}try{m=w.dbgMulti&&w.dbgMulti();}catch(e){}return {s:s,prete:!!(d&&d.prete),dep:d&&d.dep,phase:m&&m.phase,on:m&&m.on,actif:d&&(d.actif!=null?d.actif:null),t:Math.round(w.performance.now())};})()";
    let figA=0,der=null,goT=0,tenu=false,lacheT=0,sonVu=false,courseT=0,figT=0;const t0=Date.now();
    const nitro=b=>ev("(function(){const w="+W+";return typeof w.dbgDepartNitro==='function'?w.dbgDepartNitro("+(b?'':'false')+"):null;})()");
    while(Date.now()-t0<90000){
      der=await ev(LIT);const R=der.s&&der.s.recus||{};
      if(der.s&&(der.s.sortie||der.s.voix||der.s.coups))sonVu=true;
      if(opt.figure&&!figT&&R.presentation&&!R.feu&&der.prete){ /* le double tap : deux appuis brefs, 1,5 s après le début de la présentation */
        if(!der._p0)der._p0=1;if(!figT&&(figA=figA||Date.now())&&Date.now()-figA>1500){figT=Date.now();await nitro(true);await dort(70);await nitro(false);await dort(90);await nitro(true);await dort(70);await nitro(false);}}
      if(opt.nitro&&!tenu&&(R.feu|0)>=+opt.nitro&&!R.go){tenu=true;const q=await nitro(true);if(q===null)throw new Error('window.dbgDepartNitro absent : ce jeu n a pas le départ à la nitro');}
      if(R.go&&!goT)goT=Date.now();
      if(tenu&&goT&&!lacheT&&Date.now()-goT>400){lacheT=Date.now();await nitro(false);}
      if(goT&&Date.now()-goT>6000)break;
      if(der.phase==='course'&&!courseT)courseT=Date.now();
      if(!goT&&(der.phase==='fin'||(courseT&&Date.now()-courseT>30000)))break; /* la course est partie sans aucun 'go' : inutile d'attendre */
      await dort(150);
    }
    const s=der&&der.s;if(!s)throw new Error('pas d état du son');
    console.log('phase '+der.phase+' · reçus : '+JSON.stringify(s.recus)+' · images de sonImage : '+s.images+' · chauffe max : '+s.chauffeMax);
    const J=s.journal.map(l=>{const m=/^(\d+) (\S+)(?: (.*))?$/.exec(l);return {t:+m[1],ev:m[2],x:m[3]};});
    console.log('journal (ms depuis le 1er événement) : '+s.journal.join(' · '));
    let ok=true;const dit=(b,q,d)=>{if(!b)ok=false;console.log((b?'  OK   ':'  RATÉ ')+q+(d?' — '+d:''));};
    const feux=J.filter(j=>j.ev==='feu'),go=J.find(j=>j.ev==='go'),fin=J.filter(j=>j.ev==='fin').pop(),pres=J.find(j=>j.ev==='presentation');
    dit(!!pres,'presentation reçue');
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
    const er=fautes.filter(x=>!/sw\.js|ServiceWorker|service worker|fetching the script|favicon/i.test(x));
    dit(er.length===0,'aucune exception dans la page',er.slice(0,3).join(' ‖ '));
    console.log(ok?'LE CONTRAT EST TENU':'À REVOIR');code=ok?0:1;
  }catch(e){console.error('ÉCHEC : '+(e&&e.message||e));code=1;}
  finally{tueChrome();}
  process.exit(code);
})();
