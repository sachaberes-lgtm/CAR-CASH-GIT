/* ===== L'IPHONE DU CANYON (25/12/2026, Sacha : « les textures clignotent, il y a du popping, dans le tunnel la route traverse les parois ») =====
   Le vrai jeu réglé comme l'app de l'iPhone (?tel=1&app=1, 390 × 844 × 3, doigt simulé, profondeur 16 bits), dans un Chrome sans fenêtre et muet qui RESTE OUVERT, avec une HORLOGE VIRTUELLE :
   on avance le jeu image par image (33,3 ms, comme l'iPhone en économie d'énergie), à la vitesse voulue, et chaque image est gardée telle que la puce l'a dessinée. Rien n'est lu « à peu près au même moment ».
     node outils/banc-routes/canyon-final/iphone.mjs ouvre  [port=9931] [graine=3] [meteo=soir] [q=sans=…] [vie=1800] [carte=canyon] [dir=<dossier du jeu>]     (à laisser tourner)
     node …/iphone.mjs fait <fichier.js> [port=9931] [cle=valeur …]     évalue le fichier DANS la fermeture du jeu (CY, L, frameAt, camera…) ; `A` = les clés ; ce qu'il rend est imprimé
     node …/iphone.mjs piste graine=6 [meteo=matin]        rebâtit la route sur place (~3 s)
     node …/iphone.mjs ferme
   Dans la page, `__ip` : .vitesse(m/s) · .va(s) pose la caisse · .pas(n) avance de n images et rend l'abscisse · .image() → l'écran en JPEG · .garde(nom, url) écrit un fichier (dossier `out`) ·
   .vue({s, lat, ht, rec, cap, pique, haut:'monde'|'dalle', fov}) une vue arrêtée (jeu en pause). */
import {spawn} from 'node:child_process';
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import os from 'node:os';
const RACINE=path.resolve(new URL('../../..',import.meta.url).pathname),cmd=process.argv[2],A={};
let fichier=null;for(const a of process.argv.slice(3)){const i=a.indexOf('=');if(i>0)A[a.slice(0,i)]=a.slice(i+1);else fichier=a;}
const PORT=+(A.port||9931),sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function demande(chemin,corps){const r=await fetch(`http://127.0.0.1:${PORT}${chemin}`,{method:'POST',body:corps||''});const t=await r.text();if(r.status!==200){console.log('ÉCHEC',t.slice(0,1500));process.exit(1);}return t;}
if(cmd==='fait'){console.log(await demande('/dedans',`const A=${JSON.stringify(A)};\n`+fs.readFileSync(fichier,'utf8')));process.exit(0);}
if(cmd==='piste'){console.log(await demande('/piste',JSON.stringify({g:+(A.graine||3),m:A.meteo||'soir'})));process.exit(0);}
if(cmd==='ferme'){console.log(await demande('/ferme'));process.exit(0);}
if(cmd!=='ouvre'){console.log('commande : ouvre | fait <fichier> | piste | ferme');process.exit(2);}

const JEU=path.resolve(A.dir||path.join(RACINE,'VERSION PRINCIPALE')),MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp3':'audio/mpeg','.woff2':'font/woff2','.webmanifest':'application/json'};
const site=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.endsWith('/'))p+='index.html';const f=path.join(JEU,p);if(!f.startsWith(JEU)){r.writeHead(403);return r.end();}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});r.end(b);});});
await new Promise(r=>site.listen(0,'127.0.0.1',r));const PS=site.address().port,PC=PORT+1;
const {default:places}=await import('../../banc-clignote/places.cjs');await places.prendre();
const prof=fs.mkdtempSync(path.join(os.tmpdir(),'cc-iphone-canyon-'));
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--mute-audio','--use-angle=metal','--ignore-gpu-blocklist','--disable-component-update','--disable-features=OptimizationGuideModelDownloading,OptimizationHints','--remote-debugging-port='+PC,'--user-data-dir='+prof,'--window-size=844,900','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:'ignore',detached:true});
let fini=false;const fin=k=>{if(fini)return;fini=true;try{process.kill(-chrome.pid);}catch(e){}try{site.close();}catch(e){}setTimeout(()=>{try{fs.rmSync(prof,{recursive:true,force:true,maxRetries:5,retryDelay:200});}catch(e){}process.exit(k||0);},700);};
process.on('SIGINT',()=>fin(0));process.on('SIGTERM',()=>fin(0));setTimeout(()=>{console.log('FIN DE VIE');fin(0);},+(A.vie||1800)*1000).unref();
let tabs;for(let i=0;i<90;i++){try{tabs=await (await fetch(`http://127.0.0.1:${PC}/json/list`)).json();if(tabs.length)break;}catch(e){}await sleep(400);}
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);ws.addEventListener('close',()=>fin(0));
let id=0;const pend=new Map(),erreurs=[],scr=[];let pause=null;
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id);}
  else if(d.method==='Runtime.exceptionThrown'){const e=d.params.exceptionDetails;erreurs.push((e.exception&&e.exception.description||e.text||'').split('\n')[0].slice(0,300));}
  else if(d.method==='Debugger.scriptParsed')scr.push(d.params);else if(d.method==='Debugger.paused'&&pause){const f=pause;pause=null;f(d.params);}
  else if(d.method==='Runtime.bindingCalled'&&d.params.name==='__ecrit'){try{const o=JSON.parse(d.params.payload);fs.mkdirSync(path.dirname(o.f),{recursive:true});fs.writeFileSync(o.f,Buffer.from(o.b,'base64'));}catch(e){erreurs.push('écriture '+e.message);}}};
const cdp=(method,params,delai)=>new Promise((res,rej)=>{const i=++id;const t=setTimeout(()=>{pend.delete(i);rej(new Error('délai '+method));},delai||300000);pend.set(i,d=>{clearTimeout(t);d.error?rej(new Error(JSON.stringify(d.error))):res(d.result);});ws.send(JSON.stringify({id:i,method,params}));});
const ev=async(e,delai)=>{const r=await cdp('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true},delai);if(r.exceptionDetails)throw new Error((r.exceptionDetails.exception&&r.exceptionDetails.exception.description||JSON.stringify(r.exceptionDetails)).slice(0,900));return r.result.value;};
const attend=async(e,ms)=>{const t0=Date.now();while(Date.now()-t0<ms){if(await ev(e).catch(()=>false))return true;await sleep(200);}return false;};
/* l'horloge virtuelle : posée avant le jeu, inerte tant que __VT.on est faux */
const HORLOGE=`(function(){const P=performance,n0=P.now.bind(P),raf0=requestAnimationFrame.bind(window),caf0=cancelAnimationFrame.bind(window),dn0=Date.now.bind(Date),V=window.__VT={on:false,t:0,t0:0,d0:0,q:new Map(),id:1e6};
  P.now=function(){return V.on?V.t:n0();};Date.now=function(){return V.on?V.d0+Math.round(V.t-V.t0):dn0();};
  window.requestAnimationFrame=function(f){if(V.on){const i=++V.id;V.q.set(i,f);return i;}return raf0(function(t){if(V.on){const i=++V.id;V.q.set(i,f);return;}f(t);});};
  window.cancelAnimationFrame=function(i){if(!V.q.delete(i))caf0(i);};
  V.prend=async function(){if(!V.on){V.t=V.t0=n0();V.d0=dn0();V.on=true;}for(let k=0;k<60&&!V.q.size;k++)await new Promise(function(r){setTimeout(r,10);});return V.q.size;};V.rend=function(){if(!V.on)return;V.on=false;const L=[...V.q.values()];V.q.clear();for(const f of L)raf0(f);};
  V.pas=function(ms){V.t+=ms;const L=[...V.q.values()];V.q.clear();for(const f of L)f(V.t);};})();`;
const SAUVE=JSON.stringify({v:2,tuto:1,permis:1,bienv:1,plq:{m:'fr',x:'BANC',ok:1},bank:50000,ex:{runs:3},sfx:false,mus:false,vox:false});
const PAGE=`(function(){const V=window.__VT,I=window.__ip={out:'.'};
  I.dort=function(ms){return new Promise(function(r){setTimeout(r,ms);});};
  I.vitesse=function(v){I.v=v;};
  I.va=function(k){if(paused)togglePause();DBG_AUTO.on=true;DBG_AUTO.lat=I.lat||0;DBG_AUTO.vol=false;DBG_AUTO.nit=0;s=Math.max(0,Math.min(L-40,k));lat=I.lat||0;psi=0;prevTvalid=false;mode='drive';if(I.v)vA=I.v;return s;};
  /* une image du jeu : deux pas d'écran de 16,7 ms ; le jeu en saute un s'il est calé à 30. n images réellement dessinées */
  I.debut=function(){return V.prend();};
  I.pas=function(n,suit){if(!V.on||!V.q.size)throw new Error('appeler await __ip.debut() avant');n=n||1;const R=renderer.info.render;for(let k=0;k<n;k++){const f0=R.frame;let e=0;while(R.frame===f0&&e++<6){if(I.v&&mode==='drive'&&!gameOver)vA=I.v;V.pas(1000/60);}if(suit)suit(k);}return s;};
  I.lit=function(){const g=renderer.getContext(),w=g.drawingBufferWidth,h=g.drawingBufferHeight;if(!I.px||I.w!==w||I.h!==h){I.px=new Uint8Array(w*h*4);I.w=w;I.h=h;}g.bindFramebuffer(g.FRAMEBUFFER,null);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,I.px);renderer.state.bindFramebuffer(36160,null);return I.px;};
  I.toile=function(px,w,h,la){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),o=im.data;for(let y=0;y<h;y++){const a=(h-1-y)*w*4;o.set(px.subarray(a,a+w*4),y*w*4);}for(let i=3;i<o.length;i+=4)o[i]=255;g.putImageData(im,0,0);if(!la||la===w)return c;const d=document.createElement('canvas');d.width=la;d.height=Math.round(h*la/w);const q=d.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(c,0,0,d.width,d.height);return d;};
  I.image=function(la){I.lit();return I.toile(I.px,I.w,I.h,la);};
  I.garde=function(f,c,q){window.__ecrit(JSON.stringify({f:f[0]==='/'?f:I.out+'/'+f,b:c.toDataURL('image/jpeg',q||.88).split(',')[1]}));return f;};
  /* une planche de toiles, étiquetées (le jeu remplace fillText des canvas de la page : l'étiquette passe par un canvas hors page) */
  I.planche=function(f,T,cols,noms){const n=T.length,co=Math.min(cols||4,n),w=T[0].width,h=T[0].height,C=document.createElement('canvas');C.width=co*w;C.height=Math.ceil(n/co)*h;const g=C.getContext('2d'),E=new OffscreenCanvas(w,26),e=E.getContext('2d');
    T.forEach(function(t,i){const x=(i%co)*w,y=((i/co)|0)*h;g.drawImage(t,x,y,w,h);const m=noms&&noms[i];if(m!=null){e.clearRect(0,0,w,26);e.font='bold 15px Arial';const l=e.measureText(m).width+12;e.fillStyle='rgba(0,0,0,.72)';e.fillRect(0,0,l,23);e.fillStyle='#fff';e.fillText(m,6,17);g.drawImage(E,x,y);}});return I.garde(f,C,.86);};
  const F9={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()};
  /* la caméra du joueur arrêtée (derrière la caisse, dans le repère de la dalle) ou une vue libre ; rendu par toute la chaîne du jeu */
  I.pose=function(v){if(started&&!gameOver&&!paused)togglePause();if(v.p){camera.position.fromArray(v.p);camera.up.fromArray(v.up||[0,1,0]);camera.lookAt(v.c[0],v.c[1],v.c[2]);}else{frameAt(Math.max(0,Math.min(L-1,v.s)),F9);const m=v.haut==='monde',t=F9.t.clone(),n=F9.n.clone(),b=F9.b.clone();if(m){t.y=0;t.normalize();n.set(0,1,0);b.crossVectors(t,n);if(b.dot(F9.b)<0)b.negate();}
      const c9=(v.cap||0)*Math.PI/180,p9=(v.pique||0)*Math.PI/180,d=t.clone().multiplyScalar(Math.cos(c9)*Math.cos(p9)).addScaledVector(b,Math.sin(c9)*Math.cos(p9)).addScaledVector(n,-Math.sin(p9));
      camera.position.copy(F9.p).addScaledVector(n,v.ht==null?9:v.ht).addScaledVector(t,v.rec==null?-34:v.rec).addScaledVector(b,v.lat||0);camera.up.copy(n);const q=camera.position.clone().addScaledVector(d,100);camera.lookAt(q.x,q.y,q.z);}
    camera.fov=v.fov||75;camera.updateProjectionMatrix();camera.updateMatrixWorld();skyDome.position.copy(camera.position);skyU.uCam.value.copy(camera.position);if(acesPass)acesPass.uniforms.uSpeed.value=0;};
  I.rend=function(){if(POST_ON&&composer)composer.render();else renderer.render(scene,camera);};
  I.vue=function(v,la){I.pose(v);I.rend();return I.image(la);};
  I.etat=function(){return {s:Math.round(s),L:Math.round(L),kmh:Math.round(vA*3.6),mode:mode,mort:gameOver,toile:[renderer.domElement.width,renderer.domElement.height],proche:camera.near,loin:camera.far,fov:Math.round(camera.fov),G:CY.G,R0:CY.R0,noeuds:CY.n,ALLEGE:ALLEGE,TEL_NATIF:TEL_NATIF,CY_PC:CY_PC,det:CY.det==null?CYD0:CY.det,meteo:LVL.cur&&LVL.cur.meteo,tubes:(CY.vouT||[]).map(function(v){return [Math.round(v.s0),Math.round(v.s1)];}),toits:(CY.toits||[]).map(function(t){return t.t+' '+Math.round(t.s0)+'-'+Math.round(t.s1);}),mine:CY.mineT?[Math.round(CY.mineT.i0*CY.S.ds),Math.round(CY.mineT.i1*CY.S.ds)]:null,arrivee:CY.tunT?Math.round(CY.tunT.s0):null};};
  return 1;})()`;
async function porte(){await cdp('Debugger.enable');const g=scr.filter(s=>/index\.html/.test(s.url)).sort((a,b)=>(b.length||0)-(a.length||0))[0];if(!g)throw new Error('script du jeu introuvable');
  const src=(await cdp('Debugger.getScriptSource',{scriptId:g.scriptId})).scriptSource,cle='window.dbgState=function(){';let i=src.indexOf(cle);if(i<0)throw new Error('dbgState introuvable');i+=cle.length;
  const av=src.slice(0,i),li=av.split('\n').length-1,co=i-(av.lastIndexOf('\n')+1),bp=await cdp('Debugger.setBreakpoint',{location:{scriptId:g.scriptId,lineNumber:g.startLine+li,columnNumber:li?co:g.startColumn+co}});
  const p=new Promise((r,j)=>{pause=r;setTimeout(()=>j(new Error('pas de pause')),15000).unref();}),appel=cdp('Runtime.evaluate',{expression:'dbgState()'}).catch(()=>{}),pa=await p;
  await cdp('Debugger.evaluateOnCallFrame',{callFrameId:pa.callFrames[0].callFrameId,expression:'window.__dans=function(x){return eval(x);};1',returnByValue:true});
  await cdp('Debugger.removeBreakpoint',{breakpointId:bp.breakpointId});await cdp('Debugger.resume');await appel;await cdp('Debugger.disable');}
const dedans=x=>ev(`(async function(){const r=await __dans(${JSON.stringify('(async function(){'+x+'\n})()')});return typeof r==='string'?r:JSON.stringify(r);})()`);
const monde=async()=>{if(!await attend('dbgCanyon().on&&!dbgCanyon().attente',60000))throw new Error('le relief ne vient pas');};
try{
  await cdp('Runtime.enable');await cdp('Page.enable');await cdp('Runtime.addBinding',{name:'__ecrit'});
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:true});await cdp('Emulation.setDeviceMetricsOverride',{width:+(A.l||390),height:+(A.h||844),deviceScaleFactor:+(A.dpr||3),mobile:true});
  await cdp('Page.addScriptToEvaluateOnNewDocument',{source:HORLOGE+`try{localStorage.clear();localStorage.setItem('cashcarSave',${JSON.stringify(SAUVE)});addEventListener('DOMContentLoaded',function(){var s=document.documentElement.style;s.setProperty('--ccT','47px');s.setProperty('--ccB','34px');});}catch(e){}`});
  await cdp('Page.navigate',{url:`http://127.0.0.1:${PS}/index.html?intro=ancien&carte=${A.carte||'canyon'}&meteo=${A.meteo||'soir'}&pistegraine=${A.graine||3}&tel=1&app=1${A.q?'&'+A.q:''}`});
  if(!await attend('window.__gameReady',180000))throw new Error('le jeu ne se charge pas');
  for(let i=0;i<60&&await ev('!!window.__introCouvre');i++){await cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter'});await cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter'});await sleep(300);}
  await attend("document.body.classList.contains('titreCiel')",60000);
  for(let i=0;i<8&&await ev("!!document.getElementById('splash')");i++){await ev("(function(){const e=document.getElementById('splash');try{e.click();}catch(x){}})()");await sleep(400);}
  let ok=false;for(let k=0;k<3&&!ok;k++){await ev('dbgJouer()');ok=await attend('window.dbgState&&dbgState().started&&dbgState().running',45000);}if(!ok)throw new Error('course pas lancée');
  await ev('try{dbgImmortel(true)}catch(e){};dbgAuto(1,0,{nit:0})');await sleep(2500);if(!A.carte||A.carte==='canyon')await monde();await porte();await dedans(PAGE+';');
  console.log('PRÊT',PORT,await dedans('return __ip.etat()'));
}catch(e){console.log('ÉCHEC',e.message,JSON.stringify(erreurs.slice(0,4)));fin(1);}
http.createServer(async(q,r)=>{let b='';for await(const c of q)b+=c;
  try{let t='ok';if(q.url==='/ferme'){r.end('fermé');return fin(0);}
    if(q.url==='/piste'){const o=JSON.parse(b);t=await dedans(`__VT.rend();history.replaceState(null,'',location.href.replace(/[?&]pistegraine=\\d+/,''));const t=dbgTrace({graine:${o.g},carte:'canyon',meteo:'${o.m}',pas:900});return [t.L,t.graineOk,t.meteo];`);await monde();await sleep(400);await dedans(PAGE+';');t+=' '+await dedans('return __ip.etat()');}
    if(q.url==='/dedans')t=await dedans(b);
    if(erreurs.length)t+='\n⚠ erreurs de page : '+JSON.stringify(erreurs.splice(0).slice(0,4));r.end(t);}
  catch(e){r.statusCode=500;r.end(String(e&&e.message||e)+(erreurs.length?'\n'+JSON.stringify(erreurs.splice(0).slice(0,4)):''));}}).listen(PORT,'127.0.0.1');
