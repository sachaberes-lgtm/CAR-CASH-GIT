/* ===== LE TOURNAGE DE LA GALÈRE 1 : la meute d'octobre filmée image par image dans train.html (6/12/2026, session ch5) =====
   Le studio ne charge que le jeu publié ; la meute de 5799d5bb1 vit dans sa copie du jeu (ml/train/train.html de ce commit). Ici :
   Chrome sans fenêtre et muet, piloté par CDP ; requestAnimationFrame capturé (le jeu n'avance que quand on le dit) ; une image du film =
   UN pas de 1/60 s de la course (TRAIN.tick, le même que l'entraînement), puis le rendu du jeu, caméra posée par nous.
   EXACTITUDE : l'état des 24 voitures (abscisse, écart, vol, vie, hauteur) est comparé à CHAQUE image à la référence sans écran
   (meute.cjs trace) ; au premier écart, on s'arrête et le film n'est pas gardé.
   usage (sous verrou-banc.sh et verrou-tournage, voir tourner.sh) :
     node tournage.cjs <dossier train 5799> <plans.json> <trace.json> <dossier de sortie> [--essai]
   plans.json : {seed, sol, plans:[{id, de (image de course), n (images), cam:{…}}]} ; chaque plan devient <sortie>/<id>.mp4. */
'use strict';
const fs=require('fs'),path=require('path'),{spawn}=require('child_process'),net=require('net');
const [dir,fPlans,fTrace,sortie]=process.argv.slice(2);const ESSAI=process.argv.includes('--essai');
const PLANS=JSON.parse(fs.readFileSync(fPlans,'utf8')),TRACE=JSON.parse(fs.readFileSync(fTrace,'utf8'));
const champ=JSON.parse(fs.readFileSync(path.join(dir,'results','champion.json'),'utf8'));
const PORT_WEB=+(process.env.PORT_WEB||3157),PORT_CDP=+(process.env.PORT_CDP||9387),W=1920,H=1080;
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PROFIL=process.env.PROFIL||path.join(sortie,'.profil-chrome');
const journal=[];const dire=(...a)=>{const l=a.join(' ');journal.push(l);console.log(l);};
if(TRACE.seed!==PLANS.seed||TRACE.sol!==PLANS.sol){console.error('la trace ne correspond pas aux plans (graine ou manche)');process.exit(2);}
const libre=p=>new Promise(ok=>{const s=net.createServer();s.once('error',()=>ok(false));s.once('listening',()=>s.close(()=>ok(true)));s.listen(p,'127.0.0.1');});
const attendre=ms=>new Promise(r=>setTimeout(r,ms));
let web=null,chrome=null;
function finir(code){try{if(chrome)process.kill(-chrome.pid,'SIGKILL');}catch(e){}try{if(web)process.kill(-web.pid,'SIGKILL');}catch(e){}
  fs.writeFileSync(path.join(sortie,'journal.txt'),journal.join('\n')+'\n');process.exit(code);}
process.on('SIGINT',()=>finir(130));process.on('SIGTERM',()=>finir(143));
(async()=>{
  fs.mkdirSync(sortie,{recursive:true});
  for(const p of [PORT_WEB,PORT_CDP])if(!(await libre(p))){console.error('port pris :',p);process.exit(3);}
  web=spawn('python3',['-m','http.server',String(PORT_WEB),'--bind','127.0.0.1'],{cwd:dir,detached:true,stdio:'ignore'});
  fs.rmSync(PROFIL,{recursive:true,force:true});
  chrome=spawn(CHROME,['--headless=new','--mute-audio','--hide-scrollbars','--remote-debugging-port='+PORT_CDP,'--user-data-dir='+PROFIL,
    '--window-size='+W+','+H,'--force-device-scale-factor=1','--disable-background-timer-throttling','--disable-renderer-backgrounding','about:blank'],{detached:true,stdio:'ignore'});
  let cible=null;for(let k=0;k<240&&!cible;k++){await attendre(500);try{const L=await (await fetch('http://127.0.0.1:'+PORT_CDP+'/json/list')).json();cible=L.find(t=>t.type==='page');}catch(e){}}
  if(!cible){dire('Chrome ne répond pas');finir(4);}
  const ws=new WebSocket(cible.webSocketDebuggerUrl);await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;});
  let nid=0;const att=new Map();ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&att.has(d.id)){att.get(d.id)(d);att.delete(d.id);}};
  const cdp=(method,params={})=>new Promise(ok=>{const id=++nid;att.set(id,ok);ws.send(JSON.stringify({id,method,params}));});
  const ev=async(expr)=>{const r=await cdp('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});
    if(r.result&&r.result.exceptionDetails)throw new Error('page : '+JSON.stringify(r.result.exceptionDetails).slice(0,600));return r.result&&r.result.result&&r.result.result.value;};
  await cdp('Page.enable');await cdp('Runtime.enable');
  /* le temps du jeu est à nous : rAF capturé avant tout script de la page */
  await cdp('Page.addScriptToEvaluateOnNewDocument',{source:`window.__rafQ=[];window.requestAnimationFrame=function(cb){window.__rafQ.push(cb);return window.__rafQ.length;};
    window.cancelAnimationFrame=function(){};window.__image=function(now){const q=window.__rafQ;window.__rafQ=[];for(const cb of q){try{cb(now);}catch(e){window.__rafErr=String(e&&e.stack||e);}}};`});
  await cdp('Page.navigate',{url:'http://127.0.0.1:'+PORT_WEB+'/train-banc.html?train=1&sim=1'});
  let pret=false;for(let k=0;k<600&&!pret;k++){await attendre(500);try{pret=await ev('!!(window.__TRAIN&&window.__TRAIN.running&&window.__ev)');}catch(e){}}
  if(!pret){dire('le jeu ne démarre pas');finir(5);}
  await ev('globalThis.__W='+JSON.stringify(champ.w)+';');
  await ev(fs.readFileSync(path.join(__dirname,'commun.js'),'utf8'));
  await ev(fs.readFileSync(path.join(__dirname,'camera.js'),'utf8'));
  const taille=await ev(`__ev("(function(){try{renderer.setPixelRatio(1);renderer.setSize(${W},${H});if(composer)composer.setSize(${W},${H});camera.aspect=${W/H};camera.updateProjectionMatrix();}catch(e){return String(e);}return [renderer.domElement.width,renderer.domElement.height,POST_ON];})()")`);
  dire('rendu :',JSON.stringify(taille));
  await ev(`(function(){const h=document.getElementById('trainHud');if(h)h.style.display='none';
    for(const el of document.body.querySelectorAll('body > *:not(canvas):not(script):not(style)'))if(!el.contains(document.querySelector('canvas')))el.style.visibility='hidden';})()`);
  await ev('__poser('+PLANS.seed+','+PLANS.sol+')');
  /* la course image par image ; chaque plan rendu sur ses images, dans l'ordre de la course */
  const plans=PLANS.plans.slice().sort((a,b)=>a.de-b.de);const fin=Math.max(...plans.map(p=>p.de+p.n));
  if(fin>TRACE.images){dire('la trace est trop courte :',TRACE.images,'<',fin);finir(6);}
  const egal=(a,b)=>a.length===b.length&&a.every((r,i)=>r.every((v,j)=>v===b[i][j]));
  let e0=await ev('JSON.stringify(__etat())');if(!egal(JSON.parse(e0),TRACE.etats[0])){dire('écart dès la mise en place');finir(7);}
  let pi=0,ff=null,ecarts=0;
  for(let k=1;k<=fin;k++){
    const p=plans.find(q=>k>q.de&&k<=q.de+q.n);
    const r=await ev(`(function(){const T=__TRAIN;T.tick(1/60);const e=JSON.stringify(__etat());`+
      (p?`T.running=false;__camera(${JSON.stringify(p.cam)},${k-p.de-1});window.__image(${(k*1000/60).toFixed(6)});T.running=true;
        return {e,img:__ev("renderer.domElement").toDataURL('image/png'),err:window.__rafErr||null};`:`return {e};`)+`})()`);
    if(!egal(JSON.parse(r.e),TRACE.etats[k])){ecarts++;dire('ÉCART à l\'image de course',k,': le film n\'est pas gardé');finir(8);}
    if(p){if(r.err){dire('erreur de rendu :',r.err.slice(0,300));finir(9);}
      if(!ff||ff.id!==p.id){if(ff){ff.proc.stdin.end();await ff.fin;}
        const out=path.join(sortie,p.id+'.mp4');const proc=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate','60','-c:v','png','-i','-',
          '-c:v','libx264','-preset','slow','-crf','12','-pix_fmt','yuv420p','-r','60',out],{stdio:['pipe','ignore','inherit']});
        ff={id:p.id,proc,fin:new Promise(ok=>proc.on('close',ok)),n:0};dire('plan',p.id,': images de course',p.de+1,'à',p.de+p.n);}
      const buf=Buffer.from(r.img.split(',')[1],'base64');if(!ff.proc.stdin.write(buf))await new Promise(ok=>ff.proc.stdin.once('drain',ok));ff.n++;
      if(ESSAI&&ff.n===1)fs.writeFileSync(path.join(sortie,p.id+'-premiere.png'),buf);}
    if(k%300===0)dire('… image',k,'/',fin,'exacte');
  }
  if(ff){ff.proc.stdin.end();await ff.fin;}
  const morts=JSON.parse(await ev('JSON.stringify(__TRAIN.__morts)'));
  dire('fini :',fin,'images de course, toutes exactes (écart 0 à chaque image) ;',morts.length,'morts pendant le tournage');
  fs.writeFileSync(path.join(sortie,'controle.json'),JSON.stringify({seed:PLANS.seed,sol:PLANS.sol,images:fin,ecarts,exact:ecarts===0,morts,
    version:'train.html de 5799d5bb1 (+ une ligne __ev), champion gen '+champ.gen},null,1));
  finir(0);
})().catch(e=>{dire('ERREUR',e&&e.stack||e);finir(1);});
