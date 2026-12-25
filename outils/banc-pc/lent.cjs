/* BANC DES ORDIS LENTS (2026-11-10, Sacha : « pas de latence peu importe l'ordi, ça doit s'adapter à chaque ordi »)
   Le jeu dans la page-cadre de l'ordi, sur un PC SIMULÉ : processeur ralenti (--cpux=4 : CDP Emulation.setCPUThrottlingRate) et/ou
   SANS carte graphique (--gpu=swiftshader : le rendu logiciel de Chrome, le pire des cas, limité par les pixels).
   Il lance une course au pilote auto et relève, par fenêtre de 5 s : la durée des images d'écran (médiane, p95, part d'images > 25 ms et > 40 ms),
   le cran de l'échelle QL, la résolution, la cadence, la classe du poste (dbgPoste).
     node outils/banc-pc/serveur.cjs "VERSION PRINCIPALE" 8131
     node outils/banc-pc/lent.cjs http://127.0.0.1:8131/index.html --gpu=swiftshader --cpux=1 --duree=60 --tag=sw
   Options : --w=1920 --h=1080 --dsf=1 --port=9451 --q=params --profil=nom (un profil Chrome par nom : deux bancs peuvent tourner ensemble avec deux ports)
             --menu=10 : mesure aussi le menu pendant N s avant la course.
   (2026-12-24, LA PREMIÈRE VISITE) SANS adresse, le banc sert lui-même le jeu sur un port libre (origine neuve = rien d'appris : une vraie première visite) :
     node outils/banc-pc/lent.cjs --base=adea2ec77 --q=carte=nuages --tag=avant   (l'index.html de ce commit, le reste du dossier inchangé)
     node outils/banc-pc/lent.cjs --q=carte=nuages --tag=apres                    (le dossier tel qu'il est)
   --sport=8131 : port fixe du serveur (pour une DEUXIÈME visite : même origine, même --profil, sans --oubli) · --visites=2 : la même chose d'un seul lancement, sans fermer Chrome.
   --luid=haut,bas : la carte graphique de Chrome sur un PC qui en a deux (--use-adapter-luid) · --cles=1 : la course au complet dans le JSON (chaque image : instant, durée).
   --fige=0,5,7,8,0 : au lieu de juger, fige l'échelle à chaque cran de la liste (dbgQual) pendant 3 s et relève le coût d'une image, processeur et carte graphique (dbgCout) : ce que rapporte chaque cran.
   --passes=1 (avec --fige) : à chaque cran, le temps de carte graphique de chaque DESSIN (objet, matériau, cible), les plus chers d'abord : ce qui pèse vraiment, puce par puce.
   --lots="carte=jade&poste=3;carte=jade&poste=1" : plusieurs adresses à la suite dans le MÊME Chrome (une seule place prise), chacune comme --q ; avec --fige : le coût de chaque carte à chaque régime d'un seul lancement.
   --lots="@adea2ec77 carte=nuages;carte=nuages" : un lot qui commence par @commit joue l'index.html de ce commit : AVANT et APRÈS alternés dans le même Chrome. Avec --oubli=1, chaque lot est une première visite.
   --lots="carte=jade&poste=3 #fige=0,7 #passes=1;carte=nuages #cpux=4 #duree=30" : des options propres à un lot, après un # (fige, passes, cpux, duree, montre) : tout se mesure en UNE place de navigateur.
   --script=fichier.js : une expression jouée dans une page vide avant les lots (une promesse est attendue), son résultat imprimé (la vraie `posteCarte` du jeu sur cette puce, par exemple).
   --calme=40 (avec --luid) : avant chaque lot, attend jusqu'à 40 s que les AUTRES programmes prennent moins de 12 % de la carte graphique ; leur part pendant la course est notée dans tous les cas (« autres »), et une course où ils ont
     pris plus de 15 % est rejouée à la fin (deux fois au plus, --rejoue=1 : une) : deux bancs sur la même carte ne mesurent que l'autre.
   --lots="carte=nuages&nompuce=NVIDIA GeForce RTX 4070 #w=640 #h=360" : nompuce= donne au jeu le NOM d'une autre puce (il se règle comme sur ce PC ; la vitesse reste celle de la vraie carte) ; #w #h #dsf : un autre écran
     (#dsf=2 : un 4K à 200 %) dans le même Chrome.
   En fin de course, `etat` (dans le JSON) relève tout ce qui fait l'image : toile, ombres, passes, cibles, programmes, matières. Deux lots au même `etat` dessinent la même image (outils/banc-pc/compare-etat.cjs).
   --attend=60 : minutes d'attente d'une place de navigateur (12 d'office).
   Chaque changement de réglage visible en course (cran, résolution, cadence) est daté : « réglages » du bilan, pour voir un va-et-vient.
   Un seul Chrome par lancement, une place prise par outils/banc-clignote/places.cjs ; BANC_PRIORITE=haute : priorité haute pour CE Chrome (la machine de Sacha est occupée par ses bots). */
const {spawn,spawnSync,exec}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os'),http=require('http'),net=require('net');
const CHROME=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const ARGS=process.argv.slice(2).filter(a=>!a.startsWith('--'));
const opt={};for(const a of process.argv.slice(2)){const m=/^([a-z0-9]+)=(.*)$/.exec(a.replace(/^--/,''));if(a.startsWith('--')&&m)opt[m[1]]=m[2];}
const RACINE=path.join(__dirname,'..','..');
let URL0=ARGS[0]||'';
const W=+(opt.w||1920),H=+(opt.h||1080),DUREE=+(opt.duree||60),TAG=opt.tag||'lent',GPU=opt.gpu||'d3d11',CPUX=+(opt.cpux||1),MENU=+(opt.menu||0),LOTS=opt.lots?opt.lots.split(';').filter(Boolean):null,rejoue={};let VISITES=LOTS?LOTS.length:+(opt.visites||1);
let PORT=+(opt.port||0),URLF='';
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const HERE=process.env.CC_BANC_DIR||path.join(os.tmpdir(),'cc-banc-pc'),UDD=path.join(HERE,'profil-lent-'+(opt.profil||GPU));
fs.mkdirSync(UDD,{recursive:true});fs.mkdirSync(path.join(HERE,'resultats'),{recursive:true});
function getJson(u){return new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));}
function putJson(u){return new Promise((ok,ko)=>{const r=http.request(u,{method:'PUT'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});}
/* un port libre, donné par le système (les bancs des autres sessions ont les leurs) */
const portLibre=()=>new Promise((ok,ko)=>{const s=net.createServer();s.on('error',ko);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>ok(p));});});
/* le jeu servi par le banc : VERSION PRINCIPALE, avec l'index.html d'un autre commit si --base= */
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp3':'audio/mpeg','.m4a':'audio/mp4','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.wasm':'application/wasm'};
async function sers(){const dos=path.join(RACINE,'VERSION PRINCIPALE');let index=null;
  const de=c=>{const r=spawnSync('git',['show',c+':VERSION PRINCIPALE/index.html'],{cwd:RACINE,maxBuffer:1<<28});if(r.status!==0)throw new Error('git show '+c+' : '+String(r.stderr));return r.stdout;},BASES={};
  if(opt.base)index=de(opt.base);for(const l of LOTS||[]){const m=/^@([0-9a-f]{6,40}) /.exec(l);if(m&&!BASES[m[1]])BASES[m[1]]=de(m[1]);}
  const port=+(opt.sport||0)||await portLibre();
  const srv=http.createServer((rq,rs)=>{let p='/';try{p=decodeURIComponent(rq.url.split('?')[0]);}catch(e){}if(p.endsWith('/'))p+='index.html';let idx=index;const mb=/^\/@([0-9a-f]{6,40})(\/.*)$/.exec(p);if(mb){p=mb[2];idx=BASES[mb[1]]||index;}const f=path.join(dos,p);if(!f.startsWith(dos)){rs.writeHead(403);return rs.end();}
    if(idx&&p==='/index.html'){rs.writeHead(200,{'Content-Type':MIME['.html'],'Cache-Control':'no-store'});return rs.end(idx);}
    fs.readFile(f,(e,b)=>{if(e){rs.writeHead(404);return rs.end();}rs.writeHead(200,{'Content-Type':MIME[path.extname(f).toLowerCase()]||'application/octet-stream','Cache-Control':'no-store'});rs.end(b);});});
  await new Promise((ok,ko)=>{srv.on('error',ko);srv.listen(port,'127.0.0.1',ok);});srv.unref();return 'http://127.0.0.1:'+port+'/index.html';}
/* BANC_PRIORITE=haute (repris de outils/banc-trainees/cdp.cjs) : le Chrome de CE banc et ses fils en priorité haute, rien d'autre */
function priorite(pid){if(process.platform!=='win32'||process.env.BANC_PRIORITE!=='haute')return;
  const tour=()=>{try{exec('wmic process where "ParentProcessId='+pid+'" get ProcessId',{windowsHide:true},(e,out)=>{for(const p of [pid].concat(String(out||'').split(/\r?\n/).map(x=>+x.trim()).filter(Boolean))){try{os.setPriority(p,os.constants.priority.PRIORITY_HIGH);}catch(x){}}});}catch(e){}};
  tour();for(const d of [1500,4000,8000,15000,30000]){const t=setTimeout(tour,d);if(t.unref)t.unref();}}
/* LA CARTE PARTAGÉE (Windows) : toutes les ~2,5 s, la part (%) de la carte `--luid` prise par notre Chrome et par les autres programmes */
const PART={serie:[],moi:0,h:null};
/* pendant un arrêt : les travaux de plus de 30 ms du navigateur et du pilote graphique (une compilation de programme se nomme), et ce qui a été vu passer. Presque rien = le fil de la carte était bloqué, ou Windows n'a pas rendu la main */
function dedans(TR,t,ms){const a=t-80,b=t+ms+20,E=TR.E.filter(x=>x[0]<b&&x[0]+x[1]>a).sort((x,y)=>y[1]-x[1]).slice(0,6),N={};let n=0;for(const x of TR.T)if(x[0]>=a&&x[0]<b){n++;N[x[1]]=(N[x[1]]||0)+1;}
  return (E.length?E.map(x=>Math.round(x[1])+' ms '+x[2]).join(' ; '):'aucun travail de plus de 30 ms')+' · '+n+' événements ('+Object.keys(N).sort((x,y)=>N[y]-N[x]).slice(0,5).map(k=>N[k]+' '+k).join(', ')+')';}
function surveille(){if(process.platform!=='win32'||!opt.luid||!chrome)return;const [h,b]=opt.luid.split(',').map(x=>'0x'+(+x).toString(16).padStart(8,'0'));
  const ps="$ErrorActionPreference='SilentlyContinue';$g=0;while($true){if(!$g){$g=(Get-CimInstance Win32_Process -Filter 'ParentProcessId="+chrome.pid+"' | ?{$_.CommandLine -match '--type=gpu-process'}).ProcessId};$m=0;$a=0;(Get-Counter '\\GPU Engine(*luid_"+h+'_'+b+"*engtype_3D)\\Utilization Percentage').CounterSamples | %{if($_.InstanceName -match ('^pid_'+$g+'_')){$m+=$_.CookedValue}else{$a+=$_.CookedValue}};[Console]::Out.WriteLine([string][int]$m+' '+[int]$a);Start-Sleep -Milliseconds 1500;if(!(Get-Process -Id "+process.pid+")){break}}";
  PART.h=spawn('powershell.exe',['-NoProfile','-NonInteractive','-Command',ps],{stdio:['ignore','pipe','ignore'],windowsHide:true});let r='';PART.h.stdout.on('data',d=>{r+=d;let i;while((i=r.indexOf('\n'))>=0){const m=/^(\d+) (\d+)/.exec(r.slice(0,i));r=r.slice(i+1);if(m)PART.serie.push([Date.now(),+m[1],+m[2]]);}});PART.h.unref();}
const part=(t0,t1)=>{const v=PART.serie.filter(x=>x[0]>=t0&&x[0]<=(t1||1e15));if(!v.length)return null;const moy=k=>Math.round(v.reduce((s,x)=>s+x[k],0)/v.length);return {nous:moy(1),autres:moy(2),max:Math.max(...v.map(x=>x[2])),n:v.length};};
async function calme(){const max=+(opt.calme||0);if(!max||!PART.h)return null;const t0=Date.now();while(Date.now()-t0<max*1000){const v=PART.serie.filter(x=>x[0]>Date.now()-9000).slice(-2);if(v.length>1&&v.every(x=>x[2]<12))return true;await dort(700);}return false;}
let chrome=null;
async function lanceChrome(){
  await require('../banc-clignote/places.cjs').prendre(+(opt.attend||12)); /* (2026-12-24) au plus trois Chrome de banc à la fois sur la machine */
  if(!PORT)PORT=await portLibre();
  const a=['--headless=new','--remote-debugging-port='+PORT,'--user-data-dir='+UDD,'--no-first-run','--no-default-browser-check','--window-size='+W+','+H,'--force-device-scale-factor='+(opt.dsf||'1'),
    '--autoplay-policy=no-user-gesture-required','--enable-precise-memory-info','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--mute-audio','--hide-scrollbars',
    '--disable-component-update','--disable-features=OptimizationGuideModelDownloading,OptimizationHints,OptimizationTargetPrediction']; /* (2026-12-24) sans eux chaque profil neuf télécharge ~42 Mo de modèles de Chrome */
  if(opt.luid)a.push('--use-adapter-luid='+opt.luid);
  if(GPU==='swiftshader')a.push('--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader');else a.push('--use-angle='+GPU,'--enable-gpu-rasterization');
  a.push('about:blank');chrome=spawn(CHROME,a,{stdio:'ignore'});priorite(chrome.pid);
  for(let i=0;i<150;i++){try{await getJson('http://127.0.0.1:'+PORT+'/json/version');return;}catch(e){await dort(200);}}
  throw new Error('Chrome ne répond pas sur '+PORT);}
function tueChrome(){if(PART.h)try{PART.h.kill();}catch(e){}if(!chrome)return;try{spawnSync('taskkill',['/F','/T','/PID',String(chrome.pid)],{stdio:'ignore'});}catch(e){}chrome=null;}
class Page{
  constructor(ws){this.ws=ws;this.n=0;this.att={};this.erreurs=[];
    ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&this.att[r.id]){const a=this.att[r.id];delete this.att[r.id];r.error?a.ko(new Error(JSON.stringify(r.error))):a.ok(r.result);}
      else if(r.method==='Tracing.dataCollected'){if(this.trace)this.trace(r.params.value);}else if(r.method==='Tracing.tracingComplete'){if(this.traceFin)this.traceFin();}
      else if(r.method==='Runtime.exceptionThrown'){const d=r.params.exceptionDetails;this.erreurs.push('EXCEPTION '+String((d.exception&&(d.exception.description||d.exception.value))||d.text).split('\n')[0]);}
      else if(r.method==='Runtime.consoleAPICalled'&&r.params.type==='error'){this.erreurs.push(r.params.args.map(a=>a.value!==undefined?String(a.value):(a.description||a.type)).join(' ').slice(0,240));}};}
  call(m,p){return new Promise((ok,ko)=>{const id=++this.n;this.att[id]={ok,ko};this.ws.send(JSON.stringify({id,method:m,params:p||{}}));});}
  async ev(expr,timeout){const r=await this.call('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true,timeout:timeout||60000});if(r.exceptionDetails)throw new Error('page : '+((r.exceptionDetails.exception&&r.exceptionDetails.exception.description)||r.exceptionDetails.text));return r.result.value;}
  evF(expr,timeout){return this.ev("(function(){var f=document.getElementById('colonne');var w=f?f.contentWindow:window;return w.eval("+JSON.stringify(expr)+");})()",timeout);}
  async attendF(expr,ms,pas){const t0=Date.now();while(Date.now()-t0<(ms||60000)){try{if(await this.evF('!!('+expr+')'))return true;}catch(e){}await dort(pas||250);}return false;}
}
const SEME="try{var k='cashcarSave',d={};try{d=JSON.parse(localStorage.getItem(k)||'{}')||{};}catch(e){}if(!d.v){d={v:2,tuto:1,plq:{m:'fr',x:'BANC',ok:1},bank:50000,ex:{runs:3}};}d.sfx=false;d.mus=false;d.vox=false;d.tuto=1;localStorage.setItem(k,JSON.stringify(d));}catch(e){}";
/* nompuce= dans l'adresse : getParameter(UNMASKED_RENDERER_WEBGL) rend ce nom-là */
const NOMPUCE="(function(){try{var m=/[?&]nompuce=([^&]*)/.exec(location.search);if(!m)return;var n=decodeURIComponent(m[1]);[window.WebGLRenderingContext,window.WebGL2RenderingContext].forEach(function(C){if(!C)return;var g=C.prototype.getParameter;C.prototype.getParameter=function(p){return p===37446?n:g.call(this,p);};});}catch(e){}})();";
/* tout ce qui fait l'image, à l'instant : deux versions du jeu qui rendent la même liste dessinent la même chose */
const ETAT="(function(){var S=dbgScene(),R=S.rdr,o={};function t(k,f){try{o[k]=f();}catch(e){o[k]='? '+e.message;}}"+
  "t('toile',function(){return [R.domElement.width,R.domElement.height,R.getPixelRatio(),R.shadowMap.enabled,R.shadowMap.type,R.toneMapping,R.toneMappingExposure];});"+
  "t('nette',function(){var x=dbgNette(),v={};for(var k in x){var y=x[k];if(y===null||/^(number|string|boolean)$/.test(typeof y))v[k]=y;}return v;});"+
  "t('cadence',function(){return !!dbgCadence().on;});t('lissage',function(){var x=dbgLissage(),v={};for(var k in x)if(/^(permis|on|coupe|actif|a|g|net)$/.test(k))v[k]=x[k];return v;});"+
  "t('poste',function(){var p=dbgPoste(),q=p.pilote||{};return {r:p.r,palier:p.palier,allege:p.allege,k0:p.k0,mpx0:p.mpx0,faible:p.faible,sondes:q.sondes,changements:(q.journal||[]).length};});"+
  "t('lumieres',function(){var L=[];S.scene.traverse(function(l){if(l.isLight)L.push(l.type+(l.castShadow?' ombre '+l.shadow.mapSize.x:''));});return L.sort();});"+
  "t('programmes',function(){var P=R.info.programs.map(function(p){return p.name+' '+p.cacheKey.length;});return {n:P.length,noms:P.sort()};});"+
  "t('densite',function(){return window.dbgDens?dbgDens():null;});return o;})()";
/* dans le jeu : un rAF à part note chaque intervalle d'écran ; `__frLit()` rend la fenêtre et la vide */
/* les images DU JEU (pas celles de l'écran : calé sur 30, le rAF bat toujours à 60) : chaque rendu de la scène est daté (scene.onBeforeRender, chaîné ; deux rendus à moins de 4 ms = la même image) */
const SONDE="(function(){if(window.__fr)return 1;window.__fr=[];window.__frT=[];window.__reg=[];var d=0,S=dbgScene().scene,ob=S.onBeforeRender;S.onBeforeRender=function(a,b,c,e){var n=performance.now();if(n-d>4){if(d){window.__fr.push(n-d);if(window.__frT.length<60000)window.__frT.push(Math.round(n),+(n-d).toFixed(1));}d=n;}return ob.call(this,a,b,c,e);};"+
  "var vu='';setInterval(function(){try{var x=dbgNette(),c=dbgCadence(),s=dbgState();if(!s.started||s.gameOver){vu='';return;}var k=x.cran+'|'+x.curDPR+'|'+(c.on?30:60);if(k!==vu){vu=k;window.__reg.push([Math.round(performance.now()),x.cran,x.curDPR,c.on?30:60]);}}catch(e){}},100);"+
  "window.__frLit=function(){var a=window.__fr.slice().sort(function(x,y){return x-y;});window.__fr.length=0;var n=a.length;if(!n)return null;var s=0,l25=0,l40=0,l100=0;for(var i=0;i<n;i++){s+=a[i];if(a[i]>25)l25++;if(a[i]>40)l40++;if(a[i]>100)l100++;}"+
  "function t(f){try{return f();}catch(e){return null;}}"+
  "return {n:n,ips:Math.round(n*1000/s),p50:+a[n>>1].toFixed(1),p95:+a[Math.min(n-1,(n*.95)|0)].toFixed(1),max:Math.round(a[n-1]),l25:Math.round(l25*100/n),l40:Math.round(l40*100/n),l100:l100,"+
  "nette:t(function(){var x=dbgNette();return {cran:x.cran,dpr:x.curDPR,cap:x.cap,px:x.px};}),cad:t(function(){var c=dbgCadence();return {on:c.on,w:c.w};}),poste:t(function(){return window.dbgPoste?dbgPoste():null;}),"+
  "cout:t(function(){var c=dbgCout();return c&&c.image?{image:c.image,cpu:c.cpu,gpu:c.gpu}:null;}),st:t(function(){var s=dbgState();return {started:s.started,gameOver:s.gameOver};})};};return 1;})()";
/* --passes=1 : chaque dessin de three (renderBufferDirect) entouré d'un chronomètre de la carte, sur `n` images entières (une image finit quand la dernière passe a dessiné sur la toile) ; pour chaque dessin, la MÉDIANE de ses durées
   (un autre programme qui prend la carte au milieu d'un dessin y ajoute 5 à 15 ms : la somme ne voudrait rien dire) × le nombre de fois par image. Rend { images, total, liste : [ms par image, dessins par image, nom] } */
const PASSES="(function(n){return new Promise(function(fin){var S=dbgScene(),R=S.rdr,gl=R.getContext(),x=gl.getExtension('EXT_disjoint_timer_query_webgl2');if(!x)return fin(null);var X=x.TIME_ELAPSED_EXT,o=R.renderBufferDirect,Q=[],F=-1,cible=false;"+
  "function nom(g,m,b,t){var w=t?Math.round(t.width)+'x'+Math.round(t.height):'toile',p=b,h=[];while(p&&h.length<2){if(p.name)h.push(p.name);p=p.parent;}var u=m.uniforms?Object.keys(m.uniforms).filter(function(k){return !/^(fog|ambient|light|dir|spot|point|hemi|rect|diffuse|opacity|uv|alpha|spec|emiss|env|rough|metal)/i.test(k);}).slice(0,5).join(','):'',na=g.attributes&&g.attributes.position?g.attributes.position.count:0;"+
  "return (m.name||m.type)+(m.transparent?' (transparent)':'')+' · '+(h.join(' < ')||b.type)+(b.isInstancedMesh?' ×'+b.count:'')+' · '+na+' sommets'+(u?' · '+u:'')+' · '+w;}"+
  "R.renderBufferDirect=function(c,s,g,m,b,r){var t=R.getRenderTarget();if(t&&!cible){cible=true;F++;}else if(!t)cible=false;if(F<1||F>n||gl.getQuery(X,gl.CURRENT_QUERY))return o.apply(this,arguments);var q=gl.createQuery();gl.beginQuery(X,q);var v=o.apply(this,arguments);gl.endQuery(X);Q.push([q,nom(g,m,b,t)]);return v;};"+
  "var t0=performance.now(),h=setInterval(function(){if(F<=n&&performance.now()-t0<20000)return;clearInterval(h);R.renderBufferDirect=o;setTimeout(function(){var A={},tot=0,im=Math.max(1,Math.min(F,n)),vus=0,vues=0;"+
  "Q.forEach(function(a){if(!gl.getQueryParameter(a[0],gl.QUERY_RESULT_AVAILABLE))return;var v=gl.getQueryParameter(a[0],gl.QUERY_RESULT)/1e6;gl.deleteQuery(a[0]);vus++;(A[a[1]]||(A[a[1]]=[])).push(v);});"+
  "Object.keys(A).forEach(function(k){if(/· toile$/.test(k))vues=Math.max(vues,A[k].length);});if(vues)im=vues;var L=Object.keys(A).map(function(k){var v=A[k].sort(function(p,q){return p-q;}),m=v[v.length>>1]*v.length/im;tot+=m;return [+m.toFixed(2),+(v.length/im).toFixed(1),k];}).sort(function(a,b){return b[0]-a[0];});fin({images:im,mesures:vus,sur:Q.length,total:+tot.toFixed(2),liste:L.slice(0,40)});},900);},60);});})";
function ligne(nom,f){if(!f)return nom+' : rien';const n=f.nette||{},p=f.poste;
  return nom.padEnd(16)+String(f.ips).padStart(3)+' i/s · médiane '+String(f.p50).padStart(5)+' · p95 '+String(f.p95).padStart(5)+' · max '+String(f.max).padStart(4)+' ms · >25 ms '+String(f.l25).padStart(3)+' % · >40 ms '+String(f.l40).padStart(3)+' % · cran '+n.cran+' · dpr '+n.dpr+'/'+n.cap+' ('+(n.px/1e6).toFixed(2)+' Mpx)'+(f.cad&&f.cad.on?' · CALÉ 30':'')+(f.cad?' · travail '+f.cad.w+' ms':'')+(p?' · régime '+p.r+' juge '+JSON.stringify(p.juge):'');}
function resumeCpu(prof){const self={},byId={};for(const n of prof.nodes)byId[n.id]=n;const dt=prof.timeDeltas||[];const cnt={};
  for(let i=0;i<prof.samples.length;i++){cnt[prof.samples[i]]=(cnt[prof.samples[i]]||0)+(dt[i]||0);}
  for(const id in cnt){const n=byId[id];if(!n)continue;const cf=n.callFrame,u=(cf.url||'').split('/').pop().split('?')[0];const k=(cf.functionName||'(anonyme)')+' '+u+':'+(cf.lineNumber+1);self[k]=(self[k]||0)+cnt[id];}
  const tot=Object.values(self).reduce((a,b)=>a+b,0);
  return {totalMs:Math.round(tot/1000),top:Object.entries(self).sort((a,b)=>b[1]-a[1]).slice(0,45).map(([k,v])=>[Math.round(v/1000),k])};}
/* LA PREMIÈRE COURSE, seconde par seconde : une seconde est INJOUABLE quand sa médiane dépasse 40 ms (moins de 25 i/s), HACHÉE quand plus d'une image sur cinq dure 1,5 × la médiane ou plus (l'irrégularité qui se sent) */
function lisCourse(T,t0,reg){const S=[];for(let i=0;i<T.length;i+=2){const s=Math.floor((T[i]-t0)/1000);if(s<0)continue;(S[s]||(S[s]=[])).push(T[i+1]);}
  const sec=[];for(let s=0;s<S.length;s++){const a=(S[s]||[]).slice().sort((x,y)=>x-y);if(!a.length){sec.push({n:0,p50:1000,l:1,h:0});continue;}const m=a[a.length>>1];sec.push({n:a.length,p50:+m.toFixed(1),l:m>40?1:0,h:a.filter(x=>x>=m*1.5).length>a.length*.2?1:0});}
  const tr=(a,b)=>{const q=[];for(let i=0;i<T.length;i+=2){const s=(T[i]-t0)/1000;if(s>=a&&s<b)q.push(T[i+1]);}q.sort((x,y)=>x-y);if(!q.length)return null;const som=q.reduce((x,y)=>x+y,0);
    return {n:q.length,ips:+(q.length*1000/som).toFixed(1),p50:+q[q.length>>1].toFixed(1),p95:+q[Math.min(q.length-1,(q.length*.95)|0)].toFixed(1),max:Math.round(q[q.length-1]),l25:Math.round(q.filter(x=>x>25).length*100/q.length),l40:Math.round(q.filter(x=>x>40).length*100/q.length),g100:q.filter(x=>x>100).length};};
  const R9=(reg||[]).map(r=>[+((r[0]-t0)/1000).toFixed(1),r[1],r[2],r[3]]).filter(r=>r[0]>=-.5);
  /* un va-et-vient : la résolution (ou la cadence) repart dans l'autre sens */
  let vv=0,sens=0;for(let i=1;i<R9.length;i++){const d=Math.sign(R9[i][2]-R9[i-1][2]);if(d&&sens&&d!==sens)vv++;if(d)sens=d;}
  let vc=0;for(let i=2;i<R9.length;i++)if(R9[i][3]!==R9[i-1][3]&&R9[i-1][3]!==R9[i-2][3])vc++;
  return {t0_5:tr(0,5),t5_10:tr(5,10),t10_20:tr(10,20),t20_30:tr(20,30),t30_60:tr(30,60),tout:tr(0,1e9),injouables:sec.filter(x=>x.l).length,hachees:sec.filter(x=>x.h).length,secondes:sec.length,reglages:R9,vaetvient:vv,vaetvientCadence:vc,sec:sec.map(x=>x.p50)};}
(async function(){
  if(!URL0)URL0=await sers();
  URLF=URL0+(URL0.indexOf('?')<0?'?':'&')+'intro=ancien&attente=0'+(opt.q?'&'+opt.q:'');
  const R={url:URLF,base:opt.base||'dossier',w:W,h:H,dsf:+(opt.dsf||1),gpu:GPU,cpux:CPUX,tag:TAG,quand:new Date().toISOString(),charge:null,visites:[],fen:[]};
  await lanceChrome();surveille();
  const t=await putJson('http://127.0.0.1:'+PORT+'/json/new?about:blank');
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;});
  const p=new Page(ws);await p.call('Runtime.enable');await p.call('Page.enable');await p.call('Network.enable');await p.call('Network.setBypassServiceWorker',{bypass:true});
  await p.call('Page.addScriptToEvaluateOnNewDocument',{source:NOMPUCE+SEME+(opt.oubli==='1'&&LOTS?"try{localStorage.removeItem('cashcarPoste');}catch(e){}":opt.oubli==='1'?"try{if(!sessionStorage.ccOubli){sessionStorage.ccOubli=1;localStorage.removeItem('cashcarPoste');}}catch(e){}":'')}); /* --oubli=1 : ce que le jeu a appris sur ce poste est effacé au 1er chargement (classement de 1re visite) */
  if(CPUX>1)await p.call('Emulation.setCPUThrottlingRate',{rate:CPUX}); /* AVANT le chargement : le classement du poste (banc du processeur) voit le processeur lent */
  if(opt.script)try{for(const l of String(JSON.stringify(await p.ev(fs.readFileSync(opt.script,'utf8'),120000),null,1)).split('\n'))console.log('   '+l);}catch(e){console.log('   script : '+e.message.slice(0,300));}
  for(let vis=1;vis<=VISITES;vis++){const LO=Object.assign({duree:DUREE,cpux:CPUX},opt);if(LOTS){const m=LOTS[vis-1].split('#');LOTS[vis-1]=m[0].trim();for(const x of m.slice(1)){const y=x.trim().split('=');LO[y[0]]=y.length>1?y.slice(1).join('='):'1';}}const CX=+LO.cpux||1;if(LOTS&&(CX>1||vis>1))await p.call('Emulation.setCPUThrottlingRate',{rate:CX});if(vis>1){R.fen=[];await p.call('Page.navigate',{url:'about:blank'});await dort(1500);console.log('--- '+(LOTS?LOTS[vis-1]+(CX>1?' · processeur ÷'+CX:''):'VISITE '+vis));}
  if(LOTS){const ml=/^@([0-9a-f]{6,40}) (.*)$/.exec(LOTS[vis-1]),u0=ml?URL0.replace('/index.html','/@'+ml[1]+'/index.html'):URL0;URLF=u0+(u0.indexOf('?')<0?'?':'&')+'intro=ancien&attente=0&'+(ml?ml[2]:LOTS[vis-1])+(opt.q?'&'+opt.q:'');if(vis===1)console.log('--- '+LOTS[0]);}
  if(LOTS)try{if(LO.w!==opt.w||LO.h!==opt.h||LO.dsf!==opt.dsf)await p.call('Emulation.setDeviceMetricsOverride',{width:+(LO.w||W),height:+(LO.h||H),deviceScaleFactor:+(LO.dsf||1),mobile:false});else if(vis>1)await p.call('Emulation.clearDeviceMetricsOverride');}catch(e){console.log('   écran : '+e.message.slice(0,120));}
  const cl=await calme();if(cl===false)console.log('   (la carte reste prise par d\'autres : '+JSON.stringify(part(Date.now()-9000))+')');
  const t0=Date.now();await p.call('Page.navigate',{url:URLF});
  await dort(400);const ok=await p.attendF("window.__gameReady&&typeof window.dbgScene==='function'&&typeof window.dbgPalier==='function'&&location.href.indexOf('about:')!==0&&(!window.__ccCharge||__ccCharge())",300000,300); /* dans le JEU (evF vise la colonne) : prêt ET crochets posés ET chargement fini (sinon la course part sur la piste du menu : note de la session « canyon ») */R.pret_ms=Date.now()-t0;
  console.log('['+TAG+'] gpu='+GPU+' cpu÷'+CX+' '+(LO.w||W)+'×'+(LO.h||H)+(+(LO.dsf||1)!==1?' ×'+LO.dsf:'')+' · prêt en '+R.pret_ms+' ms ('+(ok?'ok':'JAMAIS PRÊT')+')');
  if(p.erreurs.length)console.log('   erreurs au chargement : '+[...new Set(p.erreurs)].slice(0,5).join(' | '));
  if(!ok){console.log('erreurs : '+p.erreurs.slice(-5).join(' | '));if(LOTS)continue;tueChrome();process.exit(2);}
  R.palier=await p.evF("(function(){try{var q=dbgPalier();return q.nom+' ('+q.src+') '+q.puce;}catch(e){return '?';}})()");console.log('   '+R.palier);try{R.poste=await p.evF('window.dbgPoste?dbgPoste():null');if(R.poste)console.log('   POSTE : '+JSON.stringify(R.poste));}catch(e){}
  await dort(3000);await p.evF(SONDE);if(opt.gels==='1')try{await p.evF(fs.readFileSync(path.join(__dirname,'gels.js'),'utf8'));}catch(e){console.log('   (gels : '+e.message.slice(0,120)+')');} /* chaque gel et sa cause */
  if(MENU>0){await p.evF('__frLit()');for(let s=5;s<=MENU;s+=5){await dort(5000);const f=await p.evF('__frLit()');R.fen.push({nom:'menu '+s,f:f});console.log(ligne('menu '+s+' s',f));}}
  await p.evF("(function(){try{var sp=document.getElementById('splash');if(sp){sp.click();setTimeout(function(){try{sp.remove();}catch(e){}},900);}}catch(e){}})()");await dort(1200);
  await p.evF("(function(){try{var b=document.querySelector('#mHome [data-m=play]');if(b)b.click();}catch(e){}})()");await dort(2500);
  const dj=await p.evF("(function(){try{return window.dbgJouer?JSON.stringify(dbgJouer()):'';}catch(e){return 'erreur '+e.message;}})()");
  if(!dj)await p.evF("(function(){try{var b=document.getElementById('gPlayMain');if(b)b.click();}catch(e){}})()");
  const dep=await p.attendF('dbgState().started&&!dbgState().gameOver',90000,300);
  if(!dep){console.log('course jamais partie · '+String(dj).slice(0,200)+' · erreurs : '+p.erreurs.slice(-5).join(' | '));if(LOTS)continue;tueChrome();process.exit(3);}
  const D0=Date.now();const T0=await p.evF('try{dbgAuto(true,0)}catch(e){};performance.now()');if(opt.cout==='1')await p.evF('try{dbgCout(1)}catch(e){}');await p.evF('__frLit()');const c0=os.cpus();
  /* --trace=1 (avec --gels=1) : ce que le navigateur décide à chaque image d'écran. « ThrottleUndrawnFrames » : plus de trois images de la page attendent d'être affichées, il ne redonne la main qu'une seconde plus tard */
  let TR=null;if(opt.gels==='1'&&LO.trace==='1')try{TR={L:[],T:[],E:[],D:{},ts:0,m:0,n:0};p.trace=v=>{for(const e of v){TR.n++;if(e.name==='ccT0'&&!TR.ts)TR.ts=e.ts;else if(e.name==='SendBeginFrameDecision'&&e.args){const q=e.args.reason;TR.D[q]=(TR.D[q]||0)+1;if(/^(Throttle|StopUnresp)/.test(q))TR.L.push([e.ts,q]);}if(e.ts){TR.T.push([e.ts,e.name]);if(e.dur>30000)TR.E.push([e.ts,e.dur,e.cat+' '+e.name]);}}};
    await p.call('Tracing.start',{transferMode:'ReportEvents',traceConfig:{recordMode:'recordContinuously',includedCategories:['viz','blink.user_timing','gpu','gpu.angle']}});TR.m=await p.evF("performance.mark('ccT0').startTime");}catch(e){console.log('   (trace : '+e.message.slice(0,160)+')');TR=null;}
  if(opt.cpuprof==='1'){await dort(8000);await p.call('Profiler.enable');await p.call('Profiler.setSamplingInterval',{interval:500});await p.call('Profiler.start');await dort(12000);const pr=await p.call('Profiler.stop');const c9=resumeCpu(pr.profile);
    console.log('PROFIL CPU de la course ('+c9.totalMs+' ms sur 12 s) :');for(const [ms,k] of c9.top)console.log('   '+String(ms).padStart(6)+' ms  '+k);await p.evF('__frLit()');}
  if(LO.fige){ /* le coût de chaque cran, dans la même course (la liste se répète : la route change en chemin) */
    await dort(6000);try{await p.evF('dbgSable(true)');}catch(e){}if(LO.libre)await p.evF('dbgCadence(60)'); /* #libre=1 : aucune cadence calée, les images/s disent ce que la carte tient vraiment à ce cran */R.fige=[];
    for(const k of LO.fige.split(',')){await p.evF('dbgQual('+k+')');await dort(700);await p.evF('dbgCout(1);__frLit()');await dort(3000);const f=await p.evF('__frLit()'),c=await p.evF('dbgCout()');await p.evF('try{dbgAuto(true,0)}catch(e){}');
      const o={cran:+k,ips:f&&f.ips,p50:f&&f.p50,gpu:c.gpu&&c.gpu.p50,gpu90:c.gpu&&c.gpu.p90,cpu:c.cpu&&c.cpu.p50,px:c.px,ombre:c.ombre,appels:c.image&&c.image.calls,tris:c.image&&c.image.tris,chrono:c.chrono};R.fige.push(o);
      console.log('   cran '+k+' : '+o.ips+' i/s (médiane '+o.p50+' ms) · carte '+o.gpu+' ms (p90 '+o.gpu90+') · processeur '+o.cpu+' ms · '+(o.px/1e6).toFixed(2)+' Mpx · ombre '+o.ombre+' · '+o.appels+' appels, '+Math.round((o.tris||0)/1000)+' k triangles'+(o.chrono?'':' · (pas de chronomètre)'));
      if(LO.passes==='1'){try{await p.evF('dbgCout(0);1');await dort(250); /* un seul chronomètre à la fois */const q=await p.evF(PASSES+'(40)',40000);o.passes=q;if(q){console.log('      dessins : '+q.total+' ms par image sur '+q.images+' images');for(const l of q.liste.slice(0,+(LO.montre||22)))console.log('      '+String(l[0]).padStart(6)+' ms  ×'+String(l[1]).padEnd(5)+l[2].slice(0,170));}await p.evF('__frLit()');}catch(e){console.log('      (dessins illisibles : '+e.message.slice(0,120)+')');}}}
    if(LOTS){const pa=part(D0);if(pa)console.log('   la carte pendant ce lot : nous '+pa.nous+' %, les autres '+pa.autres+' % (au plus '+pa.max+' %)');(R.lots||(R.lots=[])).push({q:LOTS[vis-1],cpux:CX,part:pa,poste:R.poste&&R.poste.r,fige:R.fige});fs.writeFileSync(path.join(HERE,'resultats',TAG+'.json'),JSON.stringify(R,null,1));if(vis<VISITES)continue;}
    fs.writeFileSync(path.join(HERE,'resultats',TAG+'.json'),JSON.stringify(R,null,1));try{await Promise.race([p.call('Browser.close'),dort(4000)]);await dort(1000);}catch(e){}tueChrome();process.exit(0);}
  for(let s=5;s<=+LO.duree;s+=5){await dort(5000);let f=null;try{f=await p.evF('__frLit()',20000);}catch(e){console.log('   (lecture ratée : '+e.message.slice(0,80)+')');continue;}
    R.fen.push({nom:'course '+s,f:f});console.log(ligne('course '+s+' s',f));
    if(opt.cout==='1'&&s===15){try{console.log('   COÛT : '+JSON.stringify(await p.evF('dbgCout()')));}catch(e){}}
    if(f&&f.st&&f.st.gameOver){console.log('   (morte : relance)');await p.evF("(function(){try{var b=document.querySelector('#mDead.on [data-m=\"replay\"]')||document.querySelector('[data-m=\"replay\"]');if(b)b.click();}catch(e){}})()");await dort(3000);await p.evF('try{dbgAuto(true,0)}catch(e){}');await p.evF('__frLit()');}
    else try{await p.evF('try{dbgAuto(true,0)}catch(e){}');}catch(e){}}
  { /* la 1re course en détail, et la charge du PC pendant ce temps (une durée seule ne prouve rien quand les bots tournent) */
    const c1=os.cpus();let tt=0,id=0;for(let i=0;i<c1.length;i++)for(const k in c1[i].times){const d=c1[i].times[k]-c0[i].times[k];tt+=d;if(k==='idle')id+=d;}R.charge=tt?Math.round(100-id*100/tt):null;
    try{const br=await p.evF('({T:window.__frT,reg:window.__reg})');R.course=lisCourse(br.T,T0,br.reg);if(opt.cles==='1')R.images=br.T;const C1=R.course,l=(n,x)=>x?n+' '+x.ips+' i/s (médiane '+x.p50+', p95 '+x.p95+', >40 ms '+x.l40+' %, '+x.g100+' gels)':'';
      console.log('1re COURSE ['+TAG+'] '+[l('0-5 s :',C1.t0_5),l('5-10 s :',C1.t5_10),l('10-20 s :',C1.t10_20),l('20-30 s :',C1.t20_30),l('30-60 s :',C1.t30_60)].filter(Boolean).join(' · '));
      console.log('   secondes injouables '+C1.injouables+', hachées '+C1.hachees+' sur '+C1.secondes+' · va-et-vient de résolution '+C1.vaetvient+', de cadence '+C1.vaetvientCadence+' · charge du PC '+R.charge+' %');
      console.log('   réglages [s, cran, dpr, cadence] : '+JSON.stringify(C1.reglages));}catch(e){console.log('   (détail de la course illisible : '+e.message.slice(0,100)+')');}}
  /* le bilan : la 2e moitié de la course (le régime une fois adapté) */
  const C=R.fen.filter(x=>/^course/.test(x.nom)&&x.f),M=C.slice(C.length>>1);
  if(M.length){const moy=k=>Math.round(M.reduce((s,x)=>s+x.f[k],0)/M.length*10)/10;R.bilan={ips:moy('ips'),p50:moy('p50'),p95:moy('p95'),l25:moy('l25'),l40:moy('l40')};
    console.log('BILAN ['+TAG+'] 2e moitié : '+R.bilan.ips+' i/s · médiane '+R.bilan.p50+' ms · p95 '+R.bilan.p95+' ms · images > 25 ms '+R.bilan.l25+' % · > 40 ms '+R.bilan.l40+' %');}
  try{const pf=await p.evF('window.dbgPoste?dbgPoste():null');if(pf){R.posteFin=pf;console.log('   POSTE à la fin : juge '+JSON.stringify(pf.juge)+' · appris '+JSON.stringify(pf.appris));}}catch(e){}
  let etat=null;try{etat=await p.evF(ETAT);}catch(e){}
  if(TR)try{const fin=new Promise(ok=>{p.traceFin=ok;});await p.call('Tracing.end');await Promise.race([fin,dort(25000)]);p.trace=p.traceFin=null;const M9=t=>TR.m+(t-TR.ts)/1000;TR.L=TR.L.map(x=>[M9(x[0]),x[1]]);TR.T=TR.T.map(x=>[M9(x[0]),x[1]]);TR.E=TR.E.map(x=>[M9(x[0]),x[1]/1000,x[2]]);console.log('   DÉCISIONS de Chrome à chaque image d\'écran : '+JSON.stringify(TR.D));const N={};for(const x of TR.L)N[x[1]]=(N[x[1]]||0)+1;console.log('   TRACE : '+TR.n+' événements ; images d\'écran refusées à la page : '+JSON.stringify(N));}catch(e){console.log('   (trace illisible : '+e.message.slice(0,120)+')');TR=null;}
  let gels=null;if(opt.gels==='1')try{await dort(800);gels=(await p.evF('window.__gels&&__gels.L')||[]).map(g=>Object.assign(g,{s:+(g.t-T0/1000).toFixed(1)}));if(TR)for(const g of gels){const q=TR.L.filter(x=>x[0]>=g.t*1000-60&&x[0]<g.t*1000+g.ms);if(q.length)g.navigateur=q.length+' × '+q[0][1];if(g.ms>300)g.dedans=dedans(TR,g.t*1000,g.ms);}const E=gels.filter(g=>g.s>=0);console.log('   GELS de plus de 120 ms en course : '+(E.length||'aucun'));for(const g of E.slice().sort((a,b)=>b.ms-a.ms).slice(0,8))console.log('      à '+g.s+' s : '+g.ms+' ms · '+g.cause+' · fil pris '+g.fil+' ms, appels lents '+g.carte+' ms, tas '+g.tas+' Mo · cran '+g.cran+' · '+(g.navigateur?'NAVIGATEUR : '+g.navigateur+' · ':'')+(g.appels[0]||g.code||'').slice(0,170)+(g.dedans?'\n         pendant : '+g.dedans:''));const N=(await p.evF('window.__gels&&{N:__gels.N,max:__gels.max}'))||{N:[]},Q=N.N.filter(x=>x[0]>=T0/1000);console.log('   MÉMOIRE : au plus '+N.max+' Mo ; '+Q.length+' nettoyages en course, '+Q.reduce((s,x)=>s-x[1],0)+' Mo rendus ; images les plus longues au moment d\'un nettoyage : '+Q.map(x=>x[2]).sort((a,b)=>b-a).slice(0,6).join(', ')+' ms');gels.push({memoire:N.max,nettoyages:Q});}catch(e){console.log('   (gels illisibles : '+e.message.slice(0,120)+')');}
  const pa=part(D0);if(pa)console.log('   la carte pendant cette course : nous '+pa.nous+' %, les autres '+pa.autres+' % (au plus '+pa.max+' %)');
  if(LOTS&&pa&&pa.autres>15&&+(opt.calme||0)>0){const k=LOTS[vis-1]+'|'+CX+'|'+LO.w+'|'+LO.dsf;rejoue[k]=(rejoue[k]||0)+1;if(rejoue[k]<=+(opt.rejoue||2)){LOTS.push(LOTS[vis-1]+' #cpux='+CX+' #duree='+LO.duree+['w','h','dsf'].map(k=>LO[k]!==opt[k]?' #'+k+'='+LO[k]:'').join(''));VISITES++;console.log('   → rejouée à la fin');}}
  R.visites.push({q:LOTS?LOTS[vis-1]:opt.q||'',cpux:CX,ecran:[+(LO.w||W),+(LO.h||H),+(LO.dsf||1)],etat,part:pa,images:opt.cles==='1'?R.images:undefined,pret_ms:R.pret_ms,poste:R.poste,posteFin:R.posteFin,course:R.course,bilan:R.bilan,charge:R.charge,gels:gels||undefined});if(LOTS)fs.writeFileSync(path.join(HERE,'resultats',TAG+'.json'),JSON.stringify(R,null,1));}
  if(p.erreurs.length)console.log('erreurs : '+[...new Set(p.erreurs)].slice(0,6).join(' | '));R.erreurs=[...new Set(p.erreurs)];
  fs.writeFileSync(path.join(HERE,'resultats',TAG+'.json'),JSON.stringify(R,null,1));
  try{await Promise.race([p.call('Browser.close'),dort(4000)]);await dort(1500);}catch(e){} /* fermeture PROPRE : tué net, Chrome perd les dernières écritures de localStorage (le régime appris) */
  tueChrome();process.exit(0);
})().catch(e=>{console.error('ÉCHEC',e);tueChrome();process.exit(1);});
