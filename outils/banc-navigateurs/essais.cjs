/* ===== LE BANC DES NAVIGATEURS ET DES SITUATIONS RARES (2026-12-25, Sacha : « que le jeu marche parfaitement sur chaque ordinateur ») =====
   Le jeu dans sa page-cadre de l'ordinateur, dans Chrome ou dans Edge, muet et sans fenêtre, avec un profil temporaire à lui. Chaque essai a son propre contexte (stockage vide, à part).
     node outils/banc-navigateurs/essais.cjs --nav=edge --essais=parcours
     node outils/banc-navigateurs/essais.cjs --essais=perdu,cache,taille --ensemble=2
   --nav=chrome|edge · --essais=noms séparés par des virgules (la liste : ESSAIS, plus bas) · --ensemble=2 : deux essais à la fois · --dos=dossier des images et du relevé
   --cookies=0 : TOUT le stockage refusé par le navigateur (le vrai réglage « bloquer les cookies », pas une imitation) · --arg="--disable-gpu" : un drapeau de plus, répétable
   Une place prise par outils/banc-clignote/places.cjs. N'arrête que son propre navigateur. SURVIVANT n'est jamais touché. */
const {spawn,spawnSync}=require('child_process'),fs=require('fs'),path=require('path'),os=require('os'),http=require('http'),net=require('net');
const opt={},DRAP=[];for(const a of process.argv.slice(2)){const m=/^--([a-z0-9]+)=(.*)$/.exec(a);if(!m)continue;if(m[1]==='arg')DRAP.push(m[2]);else opt[m[1]]=m[2];}
const NAV=opt.nav||'chrome',EXE=NAV==='edge'?'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe':'C:/Program Files/Google/Chrome/Application/chrome.exe';
const JEU=path.join(__dirname,'..','..','VERSION PRINCIPALE'),DOS=opt.dos||path.join(os.tmpdir(),'cc-banc-navigateurs');fs.mkdirSync(DOS,{recursive:true});
const UDD=fs.mkdtempSync(path.join(os.tmpdir(),'cc-nav-')),dort=ms=>new Promise(r=>setTimeout(r,ms));
const portLibre=()=>new Promise((ok,ko)=>{const s=net.createServer();s.on('error',ko);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>ok(p));});});
const json=(u,m)=>new Promise((ok,ko)=>{const r=http.request(u,{method:m||'GET'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.mp3':'audio/mpeg','.m4a':'audio/mp4','.woff2':'font/woff2','.webmanifest':'application/manifest+json','.wasm':'application/wasm'};
/* le serveur du banc : `COUPE[jeton]` = une expression ; toute demande venue d'un essai de ce jeton et qui y répond est coupée net (réseau tombé), sans réponse */
/* `/~colormix/`, `/~has/` : la page sans une fonction de style que les vieux navigateurs n'ont pas (le mot est rendu inconnu, la règle tombe comme chez eux) */
const vieux=(t,q)=>{const m={colormix:[/color-mix\(/g,'xcolor-mix('],has:[/:has\(/g,':xhas(']}[q];return m?t.replace(m[0],m[1]):t;};
/* la page est lue une fois, au lancement : on peut corriger le code pendant qu'un banc mesure la version d'avant ; --base=commit : l'index.html de ce commit */
const PAGE=opt.base?spawnSync('git',['show',opt.base+':VERSION PRINCIPALE/index.html'],{cwd:path.join(JEU,'..'),maxBuffer:1<<28}).stdout:fs.readFileSync(path.join(JEU,'index.html'));
let PORTW=0;function sers(){const s=http.createServer((q,r)=>{let p='/';try{p=decodeURIComponent(q.url.split('?')[0]);}catch(e){}if(p.endsWith('/'))p+='index.html';const v=/^\/~([a-z]+)(\/.*)$/.exec(p);if(v)p=v[2];const f=path.join(JEU,p);if(!f.startsWith(JEU)){r.writeHead(403);return r.end();}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end();}if(p==='/index.html')b=v?Buffer.from(vieux(String(PAGE),v[1])):PAGE;r.writeHead(200,{'Content-Type':MIME[path.extname(f).toLowerCase()]||'application/octet-stream','Cache-Control':'no-store'});r.end(b);});});
  return new Promise(ok=>s.listen(0,'127.0.0.1',()=>{PORTW=s.address().port;s.unref();ok();}));}
let nav=null,PORT=0,racine=null;
class Lien{constructor(ws){this.ws=ws;this.n=0;this.att={};this.erreurs=[];this.sur={};
    ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&this.att[r.id]){const a=this.att[r.id];delete this.att[r.id];r.error?a.ko(new Error(JSON.stringify(r.error))):a.ok(r.result);return;}
      if(this.sur[r.method])this.sur[r.method](r.params);
      if(r.method==='Runtime.exceptionThrown'){const d=r.params.exceptionDetails;this.erreurs.push('EXCEPTION '+String((d.exception&&(d.exception.description||d.exception.value))||d.text).split('\n').slice(0,2).join(' ').slice(0,260));}
      else if(r.method==='Runtime.consoleAPICalled'&&/^(error|warning)$/.test(r.params.type))this.erreurs.push(r.params.type+' '+r.params.args.map(a=>a.value!==undefined?String(a.value):(a.description||a.type)).join(' ').slice(0,260));
      else if(r.method==='Log.entryAdded'&&/^(error|warning)$/.test(r.params.entry.level))this.erreurs.push('journal '+r.params.entry.level+' '+r.params.entry.text.slice(0,220)+' '+(r.params.entry.url||'').replace(/^https?:\/\/[^/]*/,'').slice(0,80));};}
  call(m,p,ms){return new Promise((ok,ko)=>{const id=++this.n,t=setTimeout(()=>{if(this.att[id]){delete this.att[id];ko(new Error('pas de réponse : '+m));}},ms||60000);this.att[id]={ok:v=>{clearTimeout(t);ok(v);},ko:e=>{clearTimeout(t);ko(e);}};this.ws.send(JSON.stringify({id,method:m,params:p||{}}));});}
  async ev(x,ms){const r=await this.call('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true,userGesture:true},ms);if(r.exceptionDetails)throw new Error('page : '+String((r.exceptionDetails.exception&&r.exceptionDetails.exception.description)||r.exceptionDetails.text).slice(0,300));return r.result.value;}
  evF(x,ms){return this.ev("(function(){var f=document.getElementById('colonne');var w=f?f.contentWindow:window;return w.eval("+JSON.stringify(x)+");})()",ms);}
  async attend(x,ms,pas){const t=Date.now();while(Date.now()-t<(ms||60000)){try{if(await this.evF('!!('+x+')',15000))return Date.now()-t;}catch(e){}await dort(pas||250);}return 0;}
  async image(nom){try{const r=await this.call('Page.captureScreenshot',{format:'jpeg',quality:70},20000);const f=path.join(DOS,nom+'.jpg');fs.writeFileSync(f,Buffer.from(r.data,'base64'));return f;}catch(e){return 'pas d\'image : '+e.message.slice(0,80);}}}
const branche=async u=>{const ws=new WebSocket(u);await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=()=>ko(new Error('lien refusé'));});return new Lien(ws);};
async function lance(){await require('../banc-clignote/places.cjs').prendre(+(opt.attend||20));PORT=await portLibre();
  if(opt.cookies==='0'){fs.mkdirSync(path.join(UDD,'Default'),{recursive:true});fs.writeFileSync(path.join(UDD,'Default','Preferences'),JSON.stringify({profile:{default_content_setting_values:{cookies:2}}}));}
  const a=['--headless=new','--remote-debugging-port='+PORT,'--user-data-dir='+UDD,'--no-first-run','--no-default-browser-check','--window-size=1536,864','--mute-audio','--ignore-gpu-blocklist','--use-angle=d3d11','--autoplay-policy=no-user-gesture-required','--disable-component-update','--disable-sync',
    '--disable-features=OptimizationGuideModelDownloading,OptimizationHints,OptimizationTargetPrediction,msEdgeFirstRunExperience'].concat(DRAP,['about:blank']);
  nav=spawn(EXE,a,{stdio:'ignore'});let v=null;for(let i=0;i<150&&!v;i++){try{v=await json('http://127.0.0.1:'+PORT+'/json/version');}catch(e){await dort(200);}}
  if(!v)throw new Error('le navigateur ne répond pas');racine=await branche(v.webSocketDebuggerUrl);console.log('navigateur : '+v.Browser+' · '+v['User-Agent'].slice(0,140));}
function arrete(){if(nav)try{spawnSync('taskkill',['/F','/T','/PID',String(nav.pid)],{stdio:'ignore'});}catch(e){}nav=null;for(let i=0;i<4;i++)try{fs.rmSync(UDD,{recursive:true,force:true});break;}catch(e){}}
/* jamais de son : sfx, mus et vox coupés avant la 1re ligne du jeu (et --mute-audio pour les essais où la sauvegarde est refusée) */
const SEME="try{(function(){var k='cashcarSave',d=null,s=localStorage.getItem(k);if(s===null)d={v:2,tuto:1,plq:{m:'fr',x:'BANC',ok:1},bank:50000,ex:{runs:3}};else try{d=JSON.parse(s);}catch(e){return;}if(!d||typeof d!=='object'||Array.isArray(d))return;d.sfx=false;d.mus=false;d.vox=false;d.tuto=1;localStorage.setItem(k,JSON.stringify(d));})();}catch(e){}";
/* les messages du jeu (#toast) : leur texte et le temps qu'ils restent, notés tous les 50 ms */
const TOASTS="(function(){window.__toasts=[];var d=null;setInterval(function(){var t=document.getElementById('toast'),on=t&&t.classList.contains('on'),x=on?t.textContent:'';if(d&&d.texte!==x){d.ms=Math.round(performance.now()-d.t0);delete d.t0;d=null;}if(on&&!d){d={texte:x,t0:performance.now()};window.__toasts.push(d);}},50);})();";
const contexte=async()=>(await racine.call('Target.createBrowserContext')).browserContextId;
async function page(ctx,o){o=o||{};const t=await racine.call('Target.createTarget',Object.assign({url:'about:blank',width:1536,height:864,newWindow:true},ctx?{browserContextId:ctx}:{}));const p=await branche('ws://127.0.0.1:'+PORT+'/devtools/page/'+t.targetId);p.cible=t.targetId;
  await Promise.all(['Runtime.enable','Page.enable','Log.enable','Network.enable'].map(m=>p.call(m)));
  await p.call('Page.addScriptToEvaluateOnNewDocument',{source:TOASTS+(o.avant||'')+(o.sansGraine?'':SEME)});return p;}
const va=(p,q)=>p.call('Page.navigate',{url:'http://127.0.0.1:'+PORTW+(p.vieux?'/~'+p.vieux:'')+'/index.html?'+(q==null?'intro=ancien&attente=0':q)});
const PRET="window.__gameReady&&typeof window.dbgScene==='function'&&typeof window.dbgState==='function'&&(!window.__ccCharge||__ccCharge())";
/* le compteur d'images : rAF, et l'image vraiment peinte sur la toile du jeu */
const COMPTE="(function(){if(window.__nI==null){window.__nI=0;(function f(){window.__nI++;requestAnimationFrame(f);})();}return 1;})()";
async function menu(p){await p.evF("(function(){var s=document.getElementById('splash');if(s){s.click();setTimeout(function(){try{s.remove();}catch(e){}},900);}})()");await dort(1500);}
async function course(p,carte,meteo){await p.evF("(function(){try{if(typeof dbgClassique==='function')dbgClassique("+JSON.stringify(carte||'nuages')+","+JSON.stringify(meteo||null)+");}catch(e){}return JSON.stringify(dbgJouer());})()");const t=await p.attend('dbgState().started&&!dbgState().gameOver',60000,200);await p.evF('try{dbgAuto(true,0)}catch(e){};1');return t;}
/* l'état du jeu, lu de l'extérieur : la boucle tourne-t-elle, l'image est-elle noire, un écran d'erreur est-il posé */
async function etat(p,ms){const lit=()=>p.evF("(function(){"+COMPTE+";var s={};try{s=dbgState();}catch(e){}var c=document.getElementById('ccCrash'),g=null;try{g=dbgScene().rdr.getContext().isContextLost();}catch(e){g='?';}var n=null;try{n=dbgNiveau();}catch(e){}return {i:window.__nI,t:performance.now(),st:!!s.started,go:!!s.gameOver,pa:!!s.paused,crash:c?c.innerText.slice(0,420):'',perdu:g,vh:s.vH,kmh:s.kmh,lieu:n&&n.lieu,cache:document.hidden,w:innerWidth,h:innerHeight,dpr:+devicePixelRatio.toFixed(2),le:window.__loopErr?String(window.__loopErr.message||window.__loopErr):''};})()",20000);
  try{const a=await lit();await dort(ms||1500);const b=await lit();b.ips=Math.round((b.i-a.i)*1000/Math.max(1,b.t-a.t));delete b.i;delete b.t;return b;}catch(e){return {illisible:e.message.slice(0,160)};}}
/* la clarté de la page vue (0 à 255) et son écart : une image noire a une clarté < 3 ; peinte sur une petite toile par le navigateur lui-même */
async function clarte(p){try{const r=await p.call('Page.captureScreenshot',{format:'jpeg',quality:50,clip:{x:0,y:0,width:1536,height:864,scale:.1}},20000);
    return await p.ev("(function(){return new Promise(function(ok){var i=new Image();i.onload=function(){var c=document.createElement('canvas');c.width=i.width;c.height=i.height;var x=c.getContext('2d');x.drawImage(i,0,0);var d=x.getImageData(0,0,c.width,c.height).data,s=0,s2=0,n=d.length/4;for(var k=0;k<d.length;k+=4){var v=(d[k]+d[k+1]+d[k+2])/3;s+=v;s2+=v*v;}s/=n;ok([Math.round(s),Math.round(Math.sqrt(Math.max(0,s2/n-s*s)))]);};i.src='data:image/jpeg;base64,"+r.data+"';});})()");}catch(e){return '? '+e.message.slice(0,60);}}
const boite=p=>p.evF("(function(){try{return dbgErreurs().filter(function(e){return /^(erreur|promesse|boucle|panne|son|contexte|chargement)$/.test(e.g);}).map(function(e){return e.g+' ×'+e.n+' '+e.m+(e.o?' ↳ '+e.o:'');});}catch(e){return ['boîte illisible '+e.message];}})()").catch(e=>['? '+e.message.slice(0,80)]);
const ESSAIS=require('./liste.cjs')({page,contexte,va,menu,course,etat,clarte,boite,dort,racine:()=>racine,PRET,SEME,DOS});
(async()=>{await sers();await lance();const noms=(opt.essais||'').split(',').filter(Boolean),R={};let i=0;
  const un=async()=>{while(i<noms.length){const nom=noms[i++],f=ESSAIS[nom.split(':')[0]];if(!f){console.log('essai inconnu : '+nom);continue;}
      const t=Date.now(),L=[],dit=(...x)=>{const s='  ['+nom+' '+((Date.now()-t)/1000).toFixed(0)+' s] '+x.map(y=>typeof y==='string'?y:JSON.stringify(y)).join(' ');L.push(s);console.log(s);};
      const O={dit,arg:nom.split(':').slice(1).join(':'),nom:NAV+'-'+nom.replace(/[^a-z0-9]+/gi,'-'),pages:[]};
      try{await Promise.race([f(O),dort(+(opt.max||170)*1000).then(()=>{throw new Error('essai trop long');})]);}catch(e){dit('ÉCHEC DU BANC : '+e.message.slice(0,300));}
      for(const p of O.pages){const e=[...new Set(p.erreurs)];if(e.length)dit('console : '+e.slice(0,14).join('\n        '));try{await racine.call('Target.closeTarget',{targetId:p.cible},5000);}catch(x){}}
      R[nom]=L;fs.writeFileSync(path.join(DOS,NAV+'-'+(opt.tag||'releve')+'.json'),JSON.stringify(R,null,1));}};
  await Promise.all(Array.from({length:+(opt.ensemble||1)},un));arrete();process.exit(0);
})().catch(e=>{console.error('ÉCHEC',e.message);arrete();process.exit(1);});
for(const s of ['SIGINT','SIGTERM'])process.on(s,()=>{arrete();process.exit(1);});
