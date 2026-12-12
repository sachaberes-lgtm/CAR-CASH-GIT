/* Contrôle avant de pousser sur main : le jeu démarre sans erreur et la partie se lance (menu → JOUER → course),
   à l'ordinateur (cadre), au téléphone couché et debout — en vue publique (?public=1 : pas de choix) puis en SURVIVANT (?survivant=1).
   Vrai Chrome sans écran, son coupé (--mute-audio), piloté par CDP.  node outils/multi/demarrage-navigateur.cjs [--base=http://localhost:8787] [--modes=public,survivant] [--qsurvivant=survivant=1&serveur=wss://…] [--resout=nom=adresse : forcer la route publique d'un nom]   (le serveur de salles doit tourner : serveur-multi/LANCER-SERVEUR.cmd) */
const {spawn,spawnSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const CHROME=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const BASE=opt.base||'http://localhost:8787',CDP=+(opt.cdp||9533),OUT=path.join(os.tmpdir(),'cc-demarrage-survivant');fs.mkdirSync(OUT,{recursive:true});
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const getJson=u=>new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));
const putJson=u=>new Promise((ok,ko)=>{const r=http.request(u,{method:'PUT'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});
let chrome=null;
async function lanceChrome(){const udd=path.join(os.tmpdir(),'cc-demarrage-fusion-'+Date.now());fs.mkdirSync(udd,{recursive:true});
  chrome=spawn(CHROME,['--headless=new','--remote-debugging-port='+CDP,'--user-data-dir='+udd,'--no-first-run','--no-default-browser-check','--window-size=1280,720',
    '--mute-audio','--use-angle=d3d11','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--hide-scrollbars'].concat(opt.resout?['--host-resolver-rules=MAP '+opt.resout.replace('=',' ')]:[]).concat(['about:blank']),{stdio:'ignore'});
  for(let i=0;i<150;i++){try{await getJson('http://127.0.0.1:'+CDP+'/json/version');return;}catch(e){await dort(200);}}throw new Error('Chrome ne répond pas');}
function tueChrome(){if(!chrome)return;try{spawnSync('taskkill',['/F','/T','/PID',String(chrome.pid)],{stdio:'ignore'});}catch(e){}chrome=null;}
class Page{constructor(ws){this.ws=ws;this.n=0;this.att={};this.err=[];
  ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&this.att[r.id]){const a=this.att[r.id];delete this.att[r.id];r.error?a.ko(new Error(JSON.stringify(r.error))):a.ok(r.result);}
    else if(r.method==='Runtime.exceptionThrown'){const d=r.params.exceptionDetails;this.err.push('EXCEPTION '+String((d.exception&&d.exception.description)||d.text).split('\n').slice(0,2).join(' | ').slice(0,300));}
    else if(r.method==='Runtime.consoleAPICalled'&&r.params.type==='error'){this.err.push('console: '+r.params.args.map(a=>a.value||a.description||'').join(' ').slice(0,300));}};}
  call(m,p){return new Promise((ok,ko)=>{const id=++this.n;this.att[id]={ok,ko};this.ws.send(JSON.stringify({id,method:m,params:p||{}}));});}
  async ev(e){const r=await this.call('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,timeout:60000});if(r.exceptionDetails)throw new Error('page : '+String((r.exceptionDetails.exception&&r.exceptionDetails.exception.description)||r.exceptionDetails.text).slice(0,300));return r.result.value;}
  async photo(nom){const r=await this.call('Page.captureScreenshot',{format:'jpeg',quality:70});fs.writeFileSync(path.join(OUT,nom+'.jpg'),Buffer.from(r.data,'base64'));}}
async function ouvre(){const t=await putJson('http://127.0.0.1:'+CDP+'/json/new?about:blank');const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;});
  const p=new Page(ws);p.cible=t.id;await p.call('Page.enable');await p.call('Runtime.enable');return p;}
/* dans la page : la fenêtre du jeu (le cadre de l'ordi, ou la page elle-même au téléphone) */
const W="(function(){const f=document.querySelector('iframe');return f&&f.contentWindow&&f.contentWindow.document.getElementById('overlay')?f.contentWindow:window;})()";
const ETAT="(function(){if(!document.body)return {charge:true};const w="+W+",d=w.document;if(!d.body)return {charge:true};const o=d.getElementById('overlay'),m=d.getElementById('multi');let mu=null;try{mu=w.dbgMulti?w.dbgMulti():null;}catch(e){mu={erreur:String(e)};}"+
  "return {ecran:o&&o.getAttribute('data-ecran'),intro:w.__intro!=null||w.__introCouvre===true,play:d.body.classList.contains('play'),choix:!!(d.getElementById('muChoix')&&d.getElementById('muChoix').classList.contains('on')),"+
  "panneau:(function(){const e=m&&m.querySelector('.muP.on,[data-panneau].on,.on');return e?(e.id||e.className):'';})(),multi:mu?{on:mu.on,phase:mu.phase,lien:mu.lien,autres:mu.autres&&Object.keys(mu.autres).length}:null,W:innerWidth,H:innerHeight,cadre:w!==window};})()";
/* le centre, en coordonnées de la page, du premier élément visible parmi ces sélecteurs (cherché dans la fenêtre du jeu) */
const centre=sels=>"(function(){const w="+W+",d=w.document,f=w!==window?document.querySelector('iframe').getBoundingClientRect():{left:0,top:0},k=w!==window?(f.width/w.innerWidth):1;"+
  "for(const s of "+JSON.stringify(sels)+"){for(const e of d.querySelectorAll(s)){const r=e.getBoundingClientRect(),c=w.getComputedStyle(e);if(r.width>8&&r.height>8&&c.visibility!=='hidden'&&c.display!=='none'&&r.bottom>0&&r.top<w.innerHeight){"+
  "const x=r.left+r.width/2,y=r.top+r.height/2,h=d.elementFromPoint(x,y);if(h&&(h===e||e.contains(h)||h.contains(e)))return {x:f.left+x*k,y:f.top+y*k,s:s,id:e.id||''};}}}return null;})()";
async function clic(p,pt,tactile){
  if(tactile){await p.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pt.x,y:pt.y}]});await dort(60);await p.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  else{await p.call('Input.dispatchMouseEvent',{type:'mouseMoved',x:pt.x,y:pt.y});await p.call('Input.dispatchMouseEvent',{type:'mousePressed',x:pt.x,y:pt.y,button:'left',clickCount:1});await dort(50);await p.call('Input.dispatchMouseEvent',{type:'mouseReleased',x:pt.x,y:pt.y,button:'left',clickCount:1});}}
async function jusqua(p,test,ms,quoi){const t0=Date.now();let e=null;while(Date.now()-t0<ms){e=await p.ev(ETAT);if(test(e))return e;await dort(500);}throw new Error(quoi+' : pas en '+ms+' ms · '+JSON.stringify(e));}
const POSTES=[{nom:'ordi',w:1280,h:720,tel:false},{nom:'tel-couche',w:844,h:390,tel:true},{nom:'tel-debout',w:390,h:844,tel:true}];
const UA_TEL='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
(async()=>{
  let verts=0,total=0;const dit=(ok,quoi,det)=>{total++;if(ok)verts++;console.log((ok?'  OK   ':'  RATÉ ')+quoi+(det?' — '+det:''));};
  await lanceChrome();
  try{
    for(const mode of (opt.modes||'public,survivant').split(','))for(const P of POSTES){
      const nom=mode+'-'+P.nom,p=await ouvre();
      try{
        await p.call('Emulation.setDeviceMetricsOverride',{width:P.w,height:P.h,deviceScaleFactor:P.tel?2:1,mobile:P.tel,screenOrientation:P.tel?{type:P.w>P.h?'landscapePrimary':'portraitPrimary',angle:P.w>P.h?90:0}:undefined});
        if(P.tel){await p.call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await p.call('Emulation.setUserAgentOverride',{userAgent:UA_TEL,platform:'iPhone'});}
        await p.call('Page.addScriptToEvaluateOnNewDocument',{source:"try{if(!localStorage.cashcarSave)localStorage.cashcarSave=JSON.stringify({tuto:1,sfx:false,mus:false,vox:false,facile:0});}catch(e){}"});
        await p.call('Page.navigate',{url:BASE+'/?dev=1&lecon=non&plaque=0&'+(mode==='public'?(opt.qpublic!=null?opt.qpublic:'public=1'):(opt.qsurvivant!=null?opt.qsurvivant:'survivant=1&classe=E'))});
        if(mode==='public'){
          let e0=null;const tI=Date.now();while(Date.now()-tI<90000){e0=await p.ev(ETAT);if(e0.ecran==='home'&&!e0.intro)break;if(e0.intro&&Date.now()-tI>6000)await clic(p,{x:P.w/2,y:P.h/2},P.tel);await dort(1500);}
          if(!(e0.ecran==='home'&&!e0.intro))throw new Error('le menu : pas en 90 s · '+JSON.stringify(e0));
          await dort(1500);
          let pt=null;for(let i=0;i<20&&!pt;i++){pt=await p.ev(centre(['[data-m="play"]','#playBtn']));if(!pt)await dort(500);}
          if(!pt)throw new Error('pas de bouton JOUER visible · '+JSON.stringify(e0));
          await p.photo(nom+'-1-menu');await clic(p,pt,P.tel);
          const e1=await jusqua(p,e=>e.play||e.choix,40000,'la course après JOUER ('+pt.s+')');
          dit(e1.play&&!e1.choix,nom+' : JOUER lance le solo, sans écran de choix',JSON.stringify({play:e1.play,choix:e1.choix,cadre:e1.cadre}));
          await dort(5000);await p.photo(nom+'-2-course');
          const e2=await p.ev(ETAT);dit(e2.play&&!(e2.multi&&e2.multi.on),nom+' : la course solo roule encore après 5 s');
        }else{
          let pt=null;const t0=Date.now();while(!pt&&Date.now()-t0<90000){const e9=await p.ev(ETAT);if(e9.intro&&Date.now()-t0>6000)await clic(p,{x:P.w/2,y:P.h/2},P.tel);pt=e9.charge?null:await p.ev(centre(['#muJouerClasse']));if(!pt)await dort(1500);}
          if(!pt)throw new Error('pas de bouton JOUER du survivant · '+JSON.stringify(await p.ev(ETAT)));
          await dort(800);await p.photo(nom+'-1-entree');pt=await p.ev(centre(['#muJouerClasse']));await clic(p,pt,P.tel);
          const e1=await jusqua(p,e=>e.multi?(e.multi.on&&e.multi.phase==='course'&&e.play):(e.play||e.ecran==='dead'),70000,'la course survivant');
          dit(true,nom+' : JOUER trouve une salle et la course part',JSON.stringify(e1.multi));
          await dort(2500);await p.photo(nom+'-2-grille');await dort(9000);await p.photo(nom+'-3-course');
          const e2=await p.ev(ETAT);dit(e2.multi?e2.multi.on:(e2.play||e2.ecran==='dead'),nom+' : la course tourne encore 12 s après (ou s\'est finie au classement)',JSON.stringify(e2.multi||{ecran:e2.ecran,play:e2.play})); /* sur la page publique il n\'y a pas de crochets de test : on lit l\'écran */
        }
        const er=p.err.filter(x=>!/sw\.js|ServiceWorker|service worker|fetching the script|favicon/i.test(x));
        dit(er.length===0,nom+' : aucune erreur de console',er.slice(0,4).join(' ‖ '));
      }catch(e){dit(false,nom,String(e.message||e).slice(0,400));try{await p.photo(nom+'-echec');}catch(_){}
        const er=p.err.slice(0,4);if(er.length)console.log('       console : '+er.join(' ‖ '));}
      try{await getJson('http://127.0.0.1:'+CDP+'/json/close/'+p.cible).catch(()=>{});}catch(_){}
    }
  }finally{tueChrome();}
  console.log('RÉSULTAT : '+verts+'/'+total+' contrôles verts · images dans '+OUT);
  process.exit(verts===total?0:1);
})().catch(e=>{console.log('PANNE '+e.message);tueChrome();process.exit(2);});
