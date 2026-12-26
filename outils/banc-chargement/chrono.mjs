/* ===== LE CHRONOMÈTRE DES CHARGEMENTS (25/12/2026, Sacha : « on essaye de réduire les temps de chargement… au maximum ») =====
   Le vrai jeu, au format iPhone (?tel=1&app=1), dans un Chrome sans fenêtre et MUET, avec SA VRAIE INTRO : la page s'ouvre, le film passe, on touche la boule, le menu paraît, puis un scénario
   (JOUER, REJOUER, RECOMMENCER, portails). Deux lancements de suite dans le même profil : le 1er « à froid » (une puce qui met `lent` ms par programme : l'iPhone juste après une installation),
   le 2e « à chaud » (tout est déjà dans le cache de la puce : `lent2` ms). Pour chaque temps : les instants, ce que le joueur avait sous les yeux, et où passent les secondes
   (calcul du jeu, attente de la puce, temps perdu entre deux images).
     node outils/banc-chargement/chrono.mjs [port=9860] [lent=781] [lent2=15] [ips=30] [cpu=2.5] [tape=1] [menu=1] [suite=jouer,rejouer,recommence,portail:canyon:soir] [passes=froid,chaud] [q=sans=…] [q2=…]
   tape=1  un joueur pressé : il touche l'écran 1 s après le début du film, puis toutes les 0,5 s jusqu'au menu · tape=0 : il regarde tout le film, puis touche la boule 0,6 s après qu'elle est prête
   menu=N  secondes passées au menu avant JOUER · fin=N secondes sur l'écran de fin avant REJOUER · roule=N secondes de course avant un portail ou un RECOMMENCER
   puce=bloc  la puce de outils/banc-demarrage/puce-iphone.cjs (toute lecture attend la file) au lieu de la simple (qui répond « pas encore »)
   film=<dossier> pas=250 : des photos de l'écran, voiles compris · sortie=<f.json> · dit=1 : le détail de chaque programme · sources=<f.json> : le texte de tous les programmes · inventaire=<f.json> : les programmes nés au menu et qui s'en sert · inventaire2=<f.json> : le même après la suite, en course · carte= meteo= graine= : la 1re map imposée
   "js=<expression>" + un pas « js » dans la suite : une question posée au jeu à cet instant (dbgHaloUn(), dbgMonde()…), sa réponse imprimée et gardée dans la sortie
   profil=<base> : le profil du processeur, de l'ouverture de la page au menu (base-<passe>.cpuprofile)
   modele= le modèle d'iPhone annoncé au jeu (iPhone14,2 = 13 Pro ; l'app l'écrit toute seule) : il choisit le profil d'image, donc le TEXTE des programmes (l'ombre y est deux fois plus courte)
   sim=<UDID d'un simulateur iPhone allumé> : la page s'ouvre dans SON Safari (le vrai WebKit d'iOS, la vraie préparation des programmes par Metal), rien n'y est installé. À froid = chaque
           programme rendu unique (aucun cache ne sert) ; à chaud = tels quels. Les ordres passent par le serveur du banc ; les touchers sont fabriqués dans la page.
   La sonde ne change rien au jeu : le serveur du banc ajoute seulement, dans la page servie, une porte vers les noms du jeu dont elle a besoin (window.__X). */
import {spawn} from 'node:child_process';
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import {createRequire} from 'node:module';
const req=createRequire(import.meta.url),ICI=path.dirname(new URL(import.meta.url).pathname),RACINE=path.resolve(ICI,'../..'),A={};
for(const a of process.argv.slice(2)){const i=a.indexOf('=');if(i>0)A[a.slice(0,i)]=a.slice(i+1);}
const PORT=+(A.port||9860),sleep=ms=>new Promise(r=>setTimeout(r,ms)),JEU=path.resolve(A.dir||path.join(RACINE,'VERSION PRINCIPALE'));
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.mp3':'audio/mpeg','.m4a':'audio/mp4','.woff2':'font/woff2','.webmanifest':'application/json'};
const PORTE='window.__gameReady=true;';
/* La porte : les noms du jeu dont la sonde se sert, un par un (lire, écrire). ⚠ Pas de eval() dans la fermeture du jeu : MESURÉ dans le Safari du simulateur, sa seule présence y rend le jeu dix fois
   plus long à lire (toutes les variables doivent rester trouvables par leur nom). */
const NOMS=(A.noms?A.noms.split(','):[]).concat('CHUTE GAR PVE PORTV PAQ PREB GUI LIER MPR FC renderer scene skyDome engVigScene engVigQuadScene garScene CHAUFFE_R lierAttend mprAttend ecranWipe started gameOver s LVL SF runStats DEPART_ATT DBG_IMMORTEL PVD CHARGEMENT FILM_TR guichetCompte guichetPret rejoueAttend resetGame classiqueJouer explode togglePause MULTI multi vKmh camera composer CARS mprListe guichetDevant'.split(' '));
const EXPORT='window.__X={'+[...new Set(NOMS)].map(n=>`get ${n}(){return ${n};},set ${n}(v){${n}=v;}`).join(',')+'};';
function page(f){let h=fs.readFileSync(f,'utf8');const n=h.split(PORTE).length-1;if(n<1)throw new Error('porte introuvable');const i=h.lastIndexOf(PORTE);return h.slice(0,i)+EXPORT+h.slice(i);}
/* la page de l'app met son grand script dans un fichier à part (jeu.<empreinte>.js) : la porte s'y ouvre alors */
const APART=(/<script[^>]*\bsrc="(jeu\.[0-9a-f]+\.js)"/.exec(fs.readFileSync(path.join(JEU,'index.html'),'utf8'))||[])[1]||'';
const PAGE=APART?fs.readFileSync(path.join(JEU,'index.html')):Buffer.from(page(path.join(JEU,'index.html'))),JEU_JS=APART?Buffer.from(page(path.join(JEU,APART))):null;
const SIM={src:'',ordres:[],attend:null,rep:new Map(),n:0};
const TETE='<meta charset="UTF-8">';
const site=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);
  if(p==='/__ordre'){if((q.url.split('n=')[1]||'')!==SIM.page){r.writeHead(200,{'Content-Type':'application/json'});return r.end(JSON.stringify([{id:0,e:"setTimeout(function(){location.replace('/__vide');},10)"}]));}SIM.vu=Date.now();const v=()=>{if(SIM.ordres.length){r.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});r.end(JSON.stringify(SIM.ordres.splice(0)));SIM.attend=null;return true;}return false;};if(!v()){if(SIM.attend)SIM.attend.fin();const t=setTimeout(()=>{SIM.attend=null;r.end('[]');},20000);SIM.attend={v:()=>{if(v())clearTimeout(t);},fin:()=>{clearTimeout(t);r.end('[]');}};}return;}
  if(p==='/__rep'){let b='';q.on('data',d=>b+=d);q.on('end',()=>{r.end('ok');try{const o=JSON.parse(b);if(o.erreur)erreurs.push(o.erreur);else if(SIM.rep.has(o.id)){SIM.rep.get(o.id)(o);SIM.rep.delete(o.id);}}catch(e){}});return;}
if(p.endsWith('/'))p+='index.html';const f=path.join(JEU,p);if(!f.startsWith(JEU)){r.writeHead(403);return r.end();}
  if(A.sim&&p==='/sw.js'){r.writeHead(404);return r.end();} /* (le cache du site prendrait les échanges du banc pour lui) */
  if(p==='/__vide'){r.writeHead(200,{'Content-Type':'text/html'});return r.end('<p>banc fini</p>');}
  const rend=b=>{r.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});r.end(b);};
  if(JEU_JS&&p==='/'+APART)return rend(JEU_JS);
  if(p==='/index.html'){if(!A.sim)return rend(PAGE);const h=PAGE.toString();return rend(Buffer.from(h.replace(TETE,()=>TETE+'\n<script>'+SIM.src+'</script>')));}fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end();}rend(b);});});
await new Promise(r=>site.listen(PORT,'127.0.0.1',r));
const PI=req(path.join(RACINE,'outils/banc-demarrage/puce-iphone.cjs')),REF0=PI.refPC();
/* (sur le Mac, os.freemem() ne compte pas la mémoire que le système peut reprendre : la règle des 2 Go libres de places.cjs y bloquerait toujours ; on demande la vraie pression) */
try{const m=/(\d+)%/.exec(req('node:child_process').execSync('memory_pressure -Q 2>/dev/null').toString());if(m&&+m[1]>=30)process.env.PLACES_MO='0';}catch(e){}
let fini=false,chrome=null,cdp=null,ev=null;const erreurs=[],prof=fs.mkdtempSync(path.join(os.tmpdir(),'cc-chrono-'));
const fin=k=>{if(fini)return;fini=true;if(chrome)try{process.kill(-chrome.pid);}catch(e){}if(A.sim)try{SIM.ordres.push({id:0,e:"setTimeout(function(){location.href='/__vide';},50)"});if(SIM.attend)SIM.attend.v();}catch(e){}try{if(!A.sim)site.close();site.closeAllConnections&&site.closeAllConnections();}catch(e){}setTimeout(()=>{try{fs.rmSync(prof,{recursive:true,force:true,maxRetries:5,retryDelay:200});}catch(e){}process.exit(k||0);},A.sim?1500:700);};
process.on('SIGINT',()=>fin(1));process.on('SIGTERM',()=>fin(1));setTimeout(()=>{console.log('ÉCHEC durée dépassée · dernier état '+JSON.stringify(SIM.etat||null)+' · erreurs '+JSON.stringify(erreurs.slice(0,3)));fin(1);},+(A.vie||600)*1000).unref();
if(A.sim){ev=(e,delai)=>new Promise((res,rej)=>{const i=++SIM.n,t=setTimeout(()=>{SIM.rep.delete(i);rej(new Error('délai (simulateur)'));},delai||120000);SIM.rep.set(i,o=>{clearTimeout(t);o.err?rej(new Error(o.err)):res(o.v);});SIM.ordres.push({id:i,e:e});if(SIM.attend)SIM.attend.v();});}
else{
const {default:places}=await import(path.join(RACINE,'outils/banc-clignote/places.cjs'));await places.prendre();
chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--mute-audio','--use-angle=metal','--ignore-gpu-blocklist','--disable-component-update','--disable-features=OptimizationGuideModelDownloading,OptimizationHints','--no-first-run','--remote-debugging-port='+(PORT+1),'--user-data-dir='+prof,'--window-size=844,900','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:'ignore',detached:true});
let tabs;for(let i=0;i<90;i++){try{tabs=await (await fetch(`http://127.0.0.1:${PORT+1}/json/list`)).json();if(tabs.length)break;}catch(e){}await sleep(300);}
const ws=new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
let id=0;const pend=new Map();
ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend.has(d.id)){pend.get(d.id)(d);pend.delete(d.id);}else if(d.method==='Debugger.paused'){PILE.v=d.params.callFrames.map(f=>(f.functionName||'?')+':'+(f.location.lineNumber+1)).slice(0,14).join(' < ');}else if(d.method==='Runtime.exceptionThrown'){const e=d.params.exceptionDetails;erreurs.push((e.exception&&e.exception.description||e.text||'').split('\n').slice(0,3).join(' | ').slice(0,400));}};
const PILE={v:null}; /* une page qui ne répond plus : où est son fil (Debugger.pause) */
cdp=(method,params,delai)=>new Promise((res,rej)=>{const i=++id;const t=setTimeout(async()=>{pend.delete(i);let ou='';if(method==='Runtime.evaluate')try{await cdp('Debugger.enable',{},4000).catch(()=>{});PILE.v=null;cdp('Debugger.pause',{},4000).catch(()=>{});for(let k=0;k<40&&!PILE.v;k++)await new Promise(r=>setTimeout(r,100));if(PILE.v)ou=' · le fil est dans : '+PILE.v;}catch(e){}rej(new Error('délai '+method+ou));},delai||+(A.delai||60000));pend.set(i,d=>{clearTimeout(t);d.error?rej(new Error(JSON.stringify(d.error))):res(d.result);});ws.send(JSON.stringify({id:i,method,params}));});
ev=async(e,delai)=>{const r=await cdp('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true},delai);if(r.exceptionDetails)throw new Error((r.exceptionDetails.exception&&r.exceptionDetails.exception.description||JSON.stringify(r.exceptionDetails)).slice(0,900));return r.result.value;};
}
const dedans=(x,delai)=>ev(`(async function(){const r=await (new Function('__X','with(__X){return (async function(){'+${JSON.stringify(x)}+'\\n})();}'))(window.__X);return typeof r==='string'?r:JSON.stringify(r);})()`,delai);
/* AVANT LA PAGE : l'écran à 30 images par seconde (économie d'énergie), la puce lente, le temps passé dans les images */
const SAUVE=JSON.stringify({v:2,tuto:1,permis:1,bienv:1,plq:{m:'fr',x:'BANC',ok:1},bank:50000,ex:{runs:3},sfx:false,mus:false,vox:false});
const AVANT=(lent)=>`(function(){
  if(/guichetqui=1/.test(location.search))Error.stackTraceLimit=60; /* (qui demande chaque programme : la pile entière) */
  try{var sv=localStorage.getItem('cashcarSave');if(sv){sv=JSON.parse(sv);sv.sfx=sv.mus=sv.vox=false;localStorage.setItem('cashcarSave',JSON.stringify(sv));}else localStorage.setItem('cashcarSave',${JSON.stringify(SAUVE)});addEventListener('DOMContentLoaded',function(){var s=document.documentElement.style;s.setProperty('--ccT','47px');s.setProperty('--ccB','34px');});}catch(e){}
  var pn=performance.now.bind(performance),raf0=requestAnimationFrame.bind(window),Q=new Map(),idq=5e8,arme=false,der=0,IPS=${+(A.ips||(A.sim?60:30))},J=window.__J={im:0,busy:0,notes:[],ev:{},pend:0};
  /* 30 images par seconde comme l'iPhone en économie d'énergie ; toutes les images de la page passent par ici : leur durée se mesure */
  var tour=function(t){arme=false;if(IPS===30&&t-der<30){arme=true;raf0(tour);return;}der=t;var L=[...Q.values()];Q.clear();var a=pn();for(var i=0;i<L.length;i++){try{L[i](t);}catch(e){setTimeout(function(){throw e;},0);}}var d=pn()-a;J.im++;J.busy+=d;if(J.suit)J.suit(pn(),d);};
  window.requestAnimationFrame=function(f){var i=++idq;Q.set(i,f);if(!arme){arme=true;raf0(tour);}return i;};window.cancelAnimationFrame=function(i){Q.delete(i);};
  /* les minuteurs et les messages : leur calcul compte aussi */
  var st=window.setTimeout,si=window.setInterval,W=function(f){return typeof f!=='function'?f:function(){var a=pn();try{return f.apply(this,arguments);}finally{var d=pn()-a;J.busy+=d;J.min=(J.min||0)+d;}};};
  window.setTimeout=function(f){var a=[].slice.call(arguments);a[0]=W(f);return st.apply(window,a);};window.setInterval=function(f){var a=[].slice.call(arguments);a[0]=W(f);return si.apply(window,a);};
  var f=null;Object.defineProperty(window,'__ccNote',{configurable:true,get:function(){return f;},set:function(v){f=function(g,m){try{J.notes.push([Math.round(pn()),g,String(m).slice(0,900)]);}catch(e){}return v.apply(this,arguments);};}});
  document.addEventListener('cc:revele',function(){if(!J.ev.menu)J.ev.menu=pn();});
  addEventListener('DOMContentLoaded',function(){J.ev.dom=pn();});addEventListener('load',function(){J.ev.load=pn();});
  /* l'intro : le film part, la boule est prête, elle explose, le menu */
  var guet=st(function g(){try{var I=window.__ccIntroAuto,n=pn();if(window.__gameReady&&!J.ev.jeu)J.ev.jeu=n;if(window.__ccFilmAvant&&!__ccFilmAvant.mort&&__ccFilmAvant.t0&&!J.ev.film)J.ev.film=__ccFilmAvant.t0;if(I){if(I.lance()&&!J.ev.film)J.ev.film=n;if(I.pret()&&!J.ev.boule)J.ev.boule=n;if(I.fini()&&!J.ev.fini)J.ev.fini=n;}}catch(e){}if(!J.ev.menu||!J.ev.fini)st(g,8);},0);
  ${A.sim?`var U=window.__PUCE={n:0},sel=${lent>0?'(Date.now()%1e6)+Math.random()':0},MAIN=/void\\s+main\\s*\\(\\s*(void)?\\s*\\)\\s*\\{/;[window.WebGL2RenderingContext,window.WebGLRenderingContext].forEach(function(C){if(!C)return;var P=C.prototype,lp=P.linkProgram,ss=P.shaderSource;
    P.linkProgram=function(p){U.n++;return lp.call(this,p);};if(sel)P.shaderSource=function(x,t){try{if(/^#version 300 es/.test(t)&&MAIN.test(t)){sel+=1.37;var S=sel.toFixed(3);t=t.replace(MAIN,function(m){return m+(t.indexOf('pc_fragColor')>=0?' if(gl_FragCoord.x<-'+S+'){pc_fragColor=vec4('+S+');return;} ':t.indexOf('gl_Position')>=0?' if(float(gl_VertexID)<-'+S+'){gl_Position=vec4('+S+');return;} ':'');});}}catch(e){}return ss.call(this,x,t);};});
  addEventListener('error',function(e){fetch('/__rep',{method:'POST',body:JSON.stringify({erreur:String(e.error&&e.error.stack||e.message).slice(0,400)})});});
  (function boucle(){fetch('/__ordre?n='+((/[?&]n=([^&]*)/.exec(location.search)||[])[1]||'')).then(function(r){return r.json();}).then(function(L){L.forEach(function(o){Promise.resolve().then(function(){return (0,eval)(o.e);}).then(function(v){return {id:o.id,v:v};},function(x){return {id:o.id,err:String(x&&x.stack||x).slice(0,900)};}).then(function(R){fetch('/__rep',{method:'POST',body:JSON.stringify(R)});});});boucle();},function(){st(boucle,300);});})();`:A.puce==='bloc'?'':`var D=${lent};if(D>0){[window.WebGL2RenderingContext,window.WebGLRenderingContext].forEach(function(C){if(!C)return;var P=C.prototype,lp=P.linkProgram,gp=P.getProgramParameter,F=window.__PF||(window.__PF=new WeakMap()),U=window.__PUCE||(window.__PUCE={fin:0,n:0,d:D,occ:0});
    P.linkProgram=function(p){var n=pn();U.n++;U.fin=Math.max(U.fin,n)+U.d;U.occ+=U.d;F.set(p,U.fin);return lp.call(this,p);};
    P.getProgramParameter=function(p,k){if(k===0x91B1){var f=F.get(p);if(f&&pn()<f)return false;}return gp.call(this,p,k);};});}`}
})();`;
/* DANS LE JEU : ce que le joueur a sous les yeux, la phase du travail, image par image (la couverture : même règle que puce-lente/crochet.js) */
const DEDANS=`
const J=window.__J;if(J.C)return 1;J.C=[];J.P=[];J.cv='?';J.ph='?';
const couvert=function(){if(window.__introCouvre||(document.getElementById('splash')&&!J.ev.menu))return 'intro';const v=document.getElementById('voileSerpent');if(v&&v.classList.contains('on'))return 'serpent';const w=document.getElementById('wipe');if(w&&/\\bin\\b/.test(w.className))return 'volet';
  const c=document.getElementById('chuteVoile')||(typeof chuteVoileEl==='function'&&CHUTE.voileEl)||null;if(c&&+c.style.opacity>.6)return 'nuage';const g=document.getElementById('gFade');if(g&&g.classList.contains('on'))return 'voile atelier';
  const p=document.getElementById('portC');if(p&&+getComputedStyle(p).opacity>.6&&getComputedStyle(p).display!=='none')return 'image portail';const q=document.getElementById('portV');if(q&&+q.style.opacity>.6)return 'feux';return '';};
const phase=function(){const G=CHUTE.go||GAR.go;if(PVE.ph)return 'monde '+PVE.ph;if(PVE.tient)return 'tient';if(PORTV.att)return 'portail attend';if(G&&G.attend)return 'attend '+((mprAttend()||(PAQ.on?PAQ.course:false))?(PREB.W&&!PREB.fait?'piste':'?'):'puce');if(G)return 'piqué';if(ecranWipe._on)return 'volet';if(started&&!gameOver)return 'course';if(started&&gameOver)return 'fin';return 'menu';};
J.couvert=couvert;const F9={};let im=0,bu=0,t9=performance.now();
J.suit=function(t,d){const c=couvert(),p=phase();
  if(p!==J.ph){J.P.push({t:Math.round(t),de:J.ph,a:p,ms:Math.round(t-t9),im:J.im-im,calcul:Math.round(J.busy-bu),puce:window.__PUCE?__PUCE.n:0,vol:GUI.vol.length,file:GUI.file.length});J.ph=p;im=J.im;bu=J.busy;t9=t;if(J.P.length>300)J.P.shift();}
  if(c!==J.cv){J.C.push([Math.round(t),c]);J.cv=c;if(J.C.length>300)J.C.shift();}};
/* ce que l'œil n'a pas vu parce que la puce n'avait pas rendu le programme : une vraie image, l'écran découvert, en course (puce-lente/crochet.js) */
J.T=new Map();const la0=lierAttend,rb=renderer.renderBufferDirect;let obj=null;J.V=new Map();renderer.renderBufferDirect=function(c,sc,g,m,o,gr){obj=o;const r=rb.call(this,c,sc,g,m,o,gr);
  if(J.vue&&!J.cv&&!PVE.ph&&started&&!gameOver&&renderer.getRenderTarget()!==CHAUFFE_R.rt){const p=renderer.properties.get(m).currentProgram;if(p&&!J.V.has(p)&&!p.__ccAtt)J.V.set(p,{t:performance.now(),o:nom(o)+combien(o)});}
  return r;}; /* J.V : les programmes vraiment dessinés, l'écran découvert, et quand la première fois */
const combien=function(o){const g=o&&o.geometry;return (g&&g.isInstancedBufferGeometry?' inst '+g.instanceCount:'')+(o&&o.isInstancedMesh?' ×'+o.count:'')+(g&&g.drawRange&&g.drawRange.count!==Infinity?' tirage '+g.drawRange.count:'')+(o&&(o.isPoints||o.isLine)&&g.attributes.position&&g.attributes.position.array[1]<-9e4?' vide':'');}; /* ce qu'un dessin contient : zéro exemplaire = rien à voir */
const nom=function(o){if(!o)return '?';if(o===skyDome)return 'LE CIEL';const ch=[];let w=o;while(w.parent){w=w.parent;ch.push(w===scene?'SCÈNE':(w.name||w.type));}return (w===scene?'':w===engVigScene?'[vignette moteur] ':w===engVigQuadScene?'[carte moteur] ':'[autre scène] ')+(o.name||o.type)+' '+(o.geometry&&o.geometry.type||'')+(o.material&&o.material.color?' #'+o.material.color.getHexString():'')+' ⟵ '+ch.join(' ⟵ ');};
/* ce que le voile attend, à chaque relevé : les programmes (numéro, nom, un objet qui s'en sert) */
J.A=[];const ml0=mprListe;mprListe=function(){const n=ml0(),U=new Map();scene.traverse(function(o){const L=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of L){const X=renderer.properties.get(m).programs;if(X)X.forEach(function(q){if(!U.has(q))U.set(q,nom(o)+combien(o));});}});
  const d9=[];U.forEach(function(o,q){if(q.program&&!guichetPret(q.program)&&MPR.P.indexOf(q)<0)d9.push([q.id,(q.name||'').replace('Material',''),o]);}); /* pas prêts, et pas attendus */
  J.A.push({t:Math.round(performance.now()),l:MPR.P.map(function(q){return [q.id,(q.name||'').replace('Material',''),U.get(q)||''];}),d:d9,r:MPR.R.map(function(m){return (m.o?nom(m.o):m.sub.length+'x '+nom(m.sub[0]))+' : '+(m.att?m.att.map(function(q){return '#'+q.id+(guichetPret(q.program)?'':'-');}).join(' '):'?');})});return n;};
/* devant=1 : qui a fait passer un programme en tête (le rang 0), et quand */
J.D=[];if(${A.devant?1:0}){const gd0=guichetDevant;guichetDevant=function(p){const x=GUI.E.get(p),r0=x?x.rang:-1,e0=x?x.e:-1;const r=gd0(p);if(x&&e0===0&&r0>0){let q=null;for(const w of renderer.info.programs)if(w.program===p)q=w;const st=(new Error().stack||'').split('\\n').slice(2,30).map(function(l){return (l.match(/at (\\S+)/)||[])[1]||'?';}).filter(function(n){return n.length>3&&!/^(renderer|WebGL|Object|Array|Map|Set|ws|t|e|lierAttend|https?)\\b/.test(n);}).slice(0,5).join('<');J.D.push([Math.round(performance.now()),q?q.id:-1,r0,obj?nom(obj)+combien(obj):'',st]);}return r;};}
lierAttend=function(p){const r=la0(p);if(!r&&started&&!gameOver&&renderer.getRenderTarget()!==CHAUFFE_R.rt&&!J.cv&&!PVE.ph){const n=performance.now();let e=J.T.get(p);if(!e){e={p:p,n:0,t0:n,s0:s,o:new Set()};J.T.set(p,e);}e.n++;e.t1=n;e.s1=s;if(e.o.size<3)e.o.add(nom(obj)+combien(obj));}return r;};
return 1;`;
const manque=t0=>dedans(`return [...__J.T.values()].filter(e=>e.t1>=${t0}).map(e=>Math.round(e.t1-e.t0)+' ms · '+(e.p.name||'').replace('Material','')+' · '+[...e.o].join(' ; '));`);
/* un temps : de l'appui à l'écran découvert sur une course qui roule */
async function chrono(nom,geste,attente){const a=JSON.parse(await dedans(`__J.T.clear();const z9={t0:performance.now(),b:__J.busy,i:__J.im,n:window.__PUCE?__PUCE.n:0};__J.nP=__J.P.length;__J.nC=__J.C.length;__J.nA=__J.A.length;__J.V.clear();__J.vue=1;${geste};return z9;`));
  let r=null;for(let k=0;k<2400;k++){await sleep(50);r=JSON.parse(await dedans(`const J=__J;if(!J.dec&&(performance.now()-${a.t0})>250&&(${attente})&&!J.couvert()&&!PVE.ph&&!CHUTE.go&&!GAR.go&&!ecranWipe._on){J.dec=performance.now();}return {dec:J.dec||0,b:J.busy,i:J.im,n:window.__PUCE?__PUCE.n:0};`));if(r.dec)break;}
  if(!r.dec)throw new Error(nom+' : la course ne part pas');
  await sleep(+(A.apres||4)*1000);
  const d=JSON.parse(await dedans(`const J=__J,L=J.P.slice(J.nP),C=J.C.slice(J.nC);const dec=(C.filter(function(c){return !c[1]&&c[0]>${a.t0}+250;}).pop()||[J.dec])[0];J.dec=0;return {P:L,C:C,dec:dec,monde:dbgMonde().l.slice(-1)[0],map:LVL.cur&&(LVL.cur.carte||LVL.cur.id)+' '+(LVL.cur.meteo||''),pre:dbgPrebati(),rej:dbgRejoue(),dep:DEPART_ATT,att:PREB.tenuMs|0,A:J.A.slice(J.nA),V:[...J.V].map(function(e){return [e[0].id,(e[0].name||'').replace('Material',''),Math.round(e[1].t-dec),e[1].o,e[0].cacheKey.length];})};`));
  const o={nom,duree:Math.round(d.dec-a.t0),map:d.map,programmes:r.n-a.n,ecran:d.C.map(c=>[Math.round(c[0]-a.t0),c[1]||'DÉCOUVERT']),phases:d.P.filter(p=>p.t-a.t0<d.dec-a.t0+40).map(p=>({phase:p.de,ms:p.ms,images:p.im,calcul:p.calcul,puce:p.puce})),monde:d.monde,attendus:d.A.map(x=>({t:Math.round(x.t-a.t0),l:x.l,d:x.d,r:x.r})),vus:d.V,pasVu:JSON.parse(await manque(a.t0))};
  if(o.phases[0])o.phases[0].ms=Math.round(d.P[0].t-a.t0);
  console.log(`\n▶ ${nom} : ${(o.duree/1000).toFixed(1)} s · ${o.map} · ${o.programmes} programmes partis à la puce`);console.log('   écran : '+o.ecran.map(e=>(e[0]/1000).toFixed(1)+' '+e[1]).join(' · '));
  console.log('   travail : '+o.phases.map(p=>`${p.phase} ${(p.ms/1000).toFixed(2)} s (${p.images} im, calcul ${(p.calcul/1000).toFixed(2)})`).join(' · '));
  if(A.dit)for(const x of o.attendus)console.log('   attendus à '+(x.t/1000).toFixed(1)+' s ('+x.l.length+') : '+x.l.map(q=>'#'+q[0]+' '+q[1]+' '+q[2].slice(0,60)).join(' | ')+(x.d&&x.d.length?'\n      derrière ('+x.d.length+') : '+x.d.map(q=>'#'+q[0]+' '+q[1]+' '+q[2].slice(0,70)).join(' | '):''));
  if(A.dit)console.log('   dessinés, écran découvert ('+o.vus.length+') : '+o.vus.map(q=>(q[2]/1000).toFixed(1)+' s #'+q[0]+' '+q[1]+' '+q[3].slice(0,90)).join(' | '));
  if(o.monde)console.log('   monde : '+JSON.stringify(o.monde));if(o.pasVu.length)console.log('   PAS VU ('+o.pasVu.length+') : '+o.pasVu.slice(0,6).join(' | '));
  return o;}
const DEC="started&&!gameOver";
const GESTES={
  jouer:()=>chrono('JOUER','classiqueJouer()',DEC),
  rejouer:async()=>{await dedans("DBG_IMMORTEL=false;dbgAuto(0);explode('vide');return 1;");for(let i=0;i<200;i++){await sleep(50);if(await dedans('return gameOver?1:0')==='1')break;}await sleep(+(A.fin||1.5)*1000);
    return chrono('REJOUER',"ecranWipe(function(){if(started&&gameOver){return rejoueAttend().then(function(){if(started&&gameOver)resetGame();});}})",DEC);},
  recommence:async()=>{await sleep(+(A.roule||4)*1000);return chrono('RECOMMENCER','togglePause();ecranWipe(function(){if(started&&!gameOver)resetGame();})',DEC);},
  portail:async(map,met)=>{await dedans(`dbgClassique('${map||'canyon'}','${met||'soir'}');return 1`);await sleep(+(A.roule||4)*1000);
    await dedans(`dbgImmortel(true);dbgAuto(1,0,{nit:0});__J.z=runStats.zones|0;dbgPortail(${+(A.d||500)});return 1`);
    for(let i=0;i<1200;i++){await sleep(20);if(await dedans('return (PORTV.att||PVE.ph||(runStats.zones|0)>__J.z||__J.cv||gameOver)?1:0')==='1')break;}
    return chrono('PORTAIL → '+(map||'canyon'),'void 0',`${DEC}&&(runStats.zones|0)>__J.z&&!PORTV.att&&!PVE.tient`);}};
const INVENTAIRE=`const gl=renderer.getContext(),U=new Map(),vu=function(sc,ou){if(!sc)return;sc.traverse(function(o){const L=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of L){const X=renderer.properties.get(m),Q=X.programs?[...X.programs.values()]:X.currentProgram?[X.currentProgram]:[];
    let v=o,vis=true;const ch=[];while(v){if(!v.visible)vis=false;if(v!==o)ch.push(v===scene?'SCÈNE':(v.name||v.type));v=v.parent;}
    for(const p of Q){let e=U.get(p);if(!e){e=[];U.set(p,e);}if(e.length<6)e.push(ou+(vis?'':'(caché) ')+(o.name||o.type)+' '+(o.geometry&&o.geometry.type||'')+' '+m.type+(m.name?' «'+m.name+'»':'')+(m.color?' #'+m.color.getHexString():'')+' ⟵ '+ch.slice(0,3).join(' ⟵ '));e.n=(e.n||0)+1;}}});};
  vu(scene,'');try{vu(engVigScene,'[moteur] ');}catch(e){}try{vu(garScene,'[atelier] ');}catch(e){}
  const G=new Map();try{for(const e of dbgGuichet('liste')||[])G.set(e.id==null?e.nom:e.id,e);}catch(e){}
  return {liste:(function(){try{return dbgGuichet('liste');}catch(e){return String(e);}})(),p:(renderer.info.programs||[]).map(function(p){return {id:p.id,n:p.name,cle:p.cacheKey,qui:U.get(p)||[],nb:(U.get(p)||[]).n||0,v:gl.getShaderSource(p.vertexShader),f:gl.getShaderSource(p.fragmentShader)};})};`;
let filme=0;const film=async(dir,nom)=>{filme++;const k=filme;fs.mkdirSync(dir,{recursive:true});const t0=Date.now();while(filme===k){const t1=Date.now();try{const r=await cdp('Page.captureScreenshot',{format:'jpeg',quality:70,clip:{x:0,y:0,width:390,height:844,scale:.5}},20000);fs.writeFileSync(path.join(dir,nom+String(t1-t0).padStart(6,'0')+'.jpg'),Buffer.from(r.data,'base64'));}catch(e){}await sleep(Math.max(5,+(A.pas||250)-(Date.now()-t1)));}};
const S={options:A,ref:REF0,lancements:[]};
let script=null;
async function lancement(quoi,lent,q){
  const src=(A.puce==='bloc'&&lent>0?PI({lien:lent,present:+(A.present||0),uni:+(A.uni||10)}):'')+AVANT(lent);
  if(A.sim)SIM.src=src;else{if(script)await cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:script});script=(await cdp('Page.addScriptToEvaluateOnNewDocument',{source:src})).identifier;}
  const L={quoi,lent,q,temps:[]},carte=A.carte?`&carte=${A.carte}&meteo=${A.meteo||'soir'}`:'',gr=A.graine?'&pistegraine='+A.graine:'';
  console.log(`\n================ ${quoi.toUpperCase()} (${lent} ms par programme${q?' · '+q:''}) ================`);
  const url=`http://${A.sim?'localhost':'127.0.0.1'}:${PORT}/index.html?tel=1&app=1&appareil=${A.modele||'iPhone14,2'}${carte}${gr}${q?'&'+q:''}`;
  if(A.profil&&!A.sim){await cdp('Profiler.enable');await cdp('Profiler.setSamplingInterval',{interval:500});await cdp('Profiler.start');}
  if(!A.sim)await cdp('Page.navigate',{url});else{const nu=Date.now().toString(36)+(SIM.ouvert||0),u=url+'&n='+nu;SIM.rep.clear();SIM.ordres.length=0;SIM.page=nu;SIM.ouvert=(SIM.ouvert||0)+1;SIM.url='&n='+nu;req('node:child_process').execFileSync('xcrun',['simctl','openurl',A.sim,u]);}
  if(A.film)film(A.film,quoi+'-');
  const touche=async()=>{if(A.sim){ev("(function(){var x=innerWidth/2,y=innerHeight/2,c=document.elementFromPoint(x,y)||document.body,o={bubbles:true,cancelable:true,clientX:x,clientY:y,pointerId:1,pointerType:'touch',isPrimary:true};c.dispatchEvent(new PointerEvent('pointerdown',o));c.dispatchEvent(new PointerEvent('pointerup',o));c.dispatchEvent(new MouseEvent('click',o));})()",5000).catch(()=>{});return;}try{await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:400}]});await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}catch(e){}};
  let e={},pose=false,tT=0,nT=0;const T0=Date.now();
  for(;;){await sleep(40);try{e=JSON.parse(await ev('JSON.stringify(Object.assign({n:performance.now(),dans:!!window.__X,nav:location.href},__J.ev))',A.sim?6000:30000));if(A.sim&&e.nav.indexOf(SIM.url)<0){e={};continue;}}catch(x){continue;}
    SIM.etat=e;if(e.dans&&!pose){pose=true;await dedans(DEDANS,A.sim?5000:60000).catch(x=>console.log('sonde',x.message));}
    if(e.menu&&e.fini)break;
    if(A.tape==='0'){if(e.boule&&e.n-e.boule>600&&!nT){nT++;tT=e.n;await touche();}}
    else if(e.film&&e.n-e.film>1000&&e.n-tT>500){tT=e.n;nT++;if(nT===1)L.toucher=Math.round(e.n);await touche();}
    if(Date.now()-T0>150000)throw new Error('le menu ne vient pas '+JSON.stringify(e));}
  L.ev=e;L.notes=await ev("__J.notes.filter(x=>/chargement|attente|lancement|paquets|guichet|intro|programmes|serpent|gel|erreur|panne/.test(x[1]))");L.lance=await ev("(function(){try{return JSON.parse(localStorage.cashcarLancement);}catch(e){return null;}})()");
  L.calcul=Math.round(await ev('__J.busy'));L.compte=await dedans('return guichetCompte()');if(/guichetqui=1/.test(L.q))L.qui=await ev("dbgGuichet().qui");L.charge=await ev("(function(){try{return JSON.parse(JSON.stringify(dbgChargement()));}catch(e){return String(e);}})()");
  if(A.profil&&!A.sim){const r=await cdp('Profiler.stop');fs.writeFileSync(A.profil+'-'+quoi.replace(/\W+/g,'')+'.cpuprofile',JSON.stringify(r.profile));}
  const s=x=>x?(x/1000).toFixed(1):'–',lib=L.lance&&L.lance.lib||{};
  console.log(`▶ MENU : ${s(e.menu)} s · page lue ${s(e.dom)} · étapes ${lib.etapes??'–'} · puce ${lib.lier??'–'} · prêt ${L.lance&&L.lance.j&&L.lance.j.pret||'–'} · film ${s(e.film)}${L.toucher?' · 1er toucher '+s(L.toucher):''} · boule ${s(e.boule)} · fini ${s(e.fini)} · calcul ${s(L.calcul)} s`);
  console.log('   '+L.compte);
  await sleep(+(A.menu??1)*1000);
  if(A.inventaire){fs.mkdirSync(path.dirname(path.resolve(A.inventaire)),{recursive:true});fs.writeFileSync(A.inventaire,await dedans(INVENTAIRE));}
  for(const g of (A.suite||'jouer').split(',').filter(Boolean)){const [k,...x]=g.split(':');if(k==='rien')continue;if(k==='attends'){await sleep(+x[0]*1000);continue;}if(k==='js'){const r=await dedans('return '+A.js);console.log('   js : '+r);(L.js||(L.js=[])).push(r);continue;}
    if(k==='jouer')L.auMenu=JSON.parse(await dedans('return {compte:guichetCompte(),paq:PAQ.on?(PAQ.course?"prêt":"en cours"):"non",pre:dbgPrebati().etat+" "+dbgPrebati().carte,chute:!!CHUTE.on}'));
    if(k==='jouer')console.log('   au JOUER : '+JSON.stringify(L.auMenu));
    L.temps.push(await GESTES[k](...x));if(k==='jouer'||k==='rejouer'||k==='recommence')await dedans('dbgImmortel(true);dbgAuto(1,0,{nit:0});return 1');}
  if(A.dit)L.programmes=await ev("dbgGuichet('liste')");
  if(A.devant){L.devant=await ev('__J.D');for(const d of L.devant||[])console.log(`   devant ${(d[0]/1000).toFixed(2)} s #${d[1]} (rang ${d[2]}) ${d[3]} · ${d[4]}`);} /* devant=1 : ce qui est passé au rang 0, quand, et par quel chemin */
  /* inventaire=<f.json> : au menu (avant la suite), chaque programme né : son rang à la puce, ses instants, les objets qui s'en servent, ses réglages (la clé de three) */
  if(A.inventaire2){fs.mkdirSync(path.dirname(path.resolve(A.inventaire2)),{recursive:true});fs.writeFileSync(A.inventaire2,await dedans(INVENTAIRE));} /* le même, après la suite (en course) */
  if(A.sources){fs.mkdirSync(path.dirname(path.resolve(A.sources)),{recursive:true});fs.writeFileSync(A.sources,await dedans("const gl=renderer.getContext();return (renderer.info.programs||[]).map(function(p){return {n:p.name,id:p.id,cle:p.cacheKey,v:gl.getShaderSource(p.vertexShader),f:gl.getShaderSource(p.fragmentShader)};});"));}
  filme++;S.lancements.push(L);return L;}
try{
  if(!A.sim){
  await cdp('Runtime.enable');await cdp('Page.enable');await cdp('Emulation.setFocusEmulationEnabled',{enabled:true}).catch(()=>{});const devant=setInterval(()=>{cdp('Page.bringToFront').catch(()=>{});},3000);devant.unref();
  await cdp('Network.enable');await cdp('Network.setBypassServiceWorker',{bypass:true}).catch(()=>{});
  await cdp('Emulation.setTouchEmulationEnabled',{enabled:true});await cdp('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:+(A.dpr||3),mobile:true});
  await cdp('Emulation.setUserAgentOverride',{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',platform:'iPhone'});
  if(+(A.cpu||2.5)>1)await cdp('Emulation.setCPUThrottlingRate',{rate:+(A.cpu||2.5)});
  }
  const Q=A.q||'';
  for(const p of (A.passes||'froid,chaud').split(',')){if(p==='froid')await lancement('à froid',+(A.lent||781),Q);else if(p==='amorce')await lancement('amorce',0,Q);else await lancement(p==='chaud2'?'à chaud (bis)':'à chaud',+(A.lent2||15),p==='chaud2'?(A.q2??Q):Q);}
}catch(e){console.log('\nÉCHEC',e.message);S.echec=e.message;process.exitCode=1;}
S.erreurs=erreurs;S.ref2=PI.refPC();if(erreurs.length)console.log('\n⚠ erreurs de page : '+JSON.stringify(erreurs.slice(0,4)));
console.log(`\n(Mac : référence ${REF0} → ${S.ref2} ms, charge ${os.loadavg()[0].toFixed(1)})`);
if(A.sortie){fs.mkdirSync(path.dirname(path.resolve(A.sortie)),{recursive:true});fs.writeFileSync(A.sortie,JSON.stringify(S,null,1));}
fin(process.exitCode||0);
