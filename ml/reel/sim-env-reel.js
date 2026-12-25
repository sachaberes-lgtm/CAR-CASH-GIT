#!/usr/bin/env node
// ENVIRONNEMENT HEADLESS PARTAGE — stubs DOM/WebGL/audio + chargement du gros script de train.html.
// Extrait de sim-train.js pour que sim-train.js ET check-iso.js chargent EXACTEMENT le meme jeu :
// deux copies de ces stubs, et les deux outils finiraient par ne plus tester la meme chose.
const fs=require('fs');
const path=require('path');
const vm=require('vm');
/* three : celui de ml/sim s'il est installe, sinon LA COPIE DU JEU (vendor/three.min.js, meme r128) — rien a telecharger (2026-11-22, etape 0 BOTS-ML) */
const THREE=(function(){ try{ return require('../sim/node_modules/three'); }catch(e){ return require(path.join(__dirname,'..','..','VERSION PRINCIPALE','vendor','three.min.js')); } })();

/* LES PORTES DE LECTURE posees a la fin du script du jeu (dans sa fonction : elles voient ses variables). (2026-11-24) sorties d'ici pour que la salle
   de projection (ml/labo/projection.js) pose EXACTEMENT les memes dans le vrai navigateur. */
const PORTES='window.__EV=function(e){return eval(e);};\nwindow.__TRK=function(){return{pts:pts,T:T,B:B,Nn:Nn,NP:NP,L:L};};\nwindow.__S=function(){return{mode:mode,s:s,lat:lat,psi:psi,vA:vA,nitroR:nitroR,nitroX:nitroX,nitroOn:nitroOn,gameOver:gameOver,started:started,hopY:hopY,graceT:graceT,fvx:fallVel.x,fvy:fallVel.y,fvz:fallVel.z,fpx:fallPos.x,fpy:fallPos.y,fpz:fallPos.z,eta:CAMV.eta,lmvu:LM.vu,lmx:landMark.position.x,lmy:landMark.position.y,lmz:landMark.position.z,chaPts:CHA.pts,chaN:CHA.n,fx2n:FX2.n,fx2pts:FX2.pts,tricks:runStats.tricks,NP:NP,L:L,rh:ROAD_HALF,airT:fallTR};};\n';
/* (2026-11-24, etape 1 bis) `Math.random.__etat()` lit l'etat du generateur, `__etat(v)` le pose : le rejeu note ou en est le hasard, la salle de
   projection (vrai navigateur) s'y recale. Tant que personne ne l'appelle, la suite tiree est exactement celle d'avant. */
const SEED_CODE=n=>'(function(a){Math.random=function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};Math.random.__etat=function(v){if(v!==undefined)a=v|0;return a|0;};})('+(n|0)+')';
/* graineChargement (2026-11-22) : le hasard du CHARGEMENT (decors, boutique du jour...) est tire lui aussi d'une graine fixe : deux processus = le meme jeu */
/* ===== LE TEMPS REEL, POUR LES CLIENTS DU MULTI (2026-12-13, session REPARER LE BANC : « le banc sans ecran casse les tests multi regles,
   clients-reels et lien-muet ») =====
   L'horloge virtuelle (ci-dessous) est faite pour les bots : meme graine = meme course. Un client du multi (serveur-multi/tests/client-reel.cjs)
   joue au contraire EN TEMPS REEL contre un vrai serveur : sa prise, son ping, sa veille du lien, son « je suis charge » et ses horloges calees
   sur celle du serveur passent par setTimeout et Date. Avec l'horloge virtuelle, ces minuteries ne partaient plus avant le depart (personne
   n'appelait tick) et Date vivait au 22/11/2026 : le client ne disait jamais « charge », le serveur l'eliminait et finissait la salle sans lui.
   `opts.tempsReel` rend au jeu les minuteries et la Date de Node, comme avant le 22/11. Sans l'option : RIEN ne change (les bots, leurs
   empreintes et leurs rejeux restent au bit pres). requestAnimationFrame reste la porte virtuelle du portail (jeu-reel.js). */
function loadGame(search,graineChargement,opts){
  const REEL=!!(opts&&opts.tempsReel);
  const html=fs.readFileSync(path.join(__dirname,'..','..','VERSION PRINCIPALE','index.html'),'utf8');
  const blocks=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
  const code=blocks.find(b=>b.includes('survTick')&&b.includes('buildTrack'));
  if(!code){ console.error('script principal introuvable'); process.exit(1); }
  // ---------- stubs DOM ----------
  function fakeEl(id){
    const el={
      id,style:new Proxy({},{get:(t,k)=>k in t?t[k]:(k==='setProperty'||k==='removeProperty'||k==='getPropertyValue'?function(){return '';}:undefined),set:(t,k,v)=>{t[k]=v;return true;}}),dataset:{},children:[],value:'',textContent:'',innerHTML:'',
      className:'',classList:{add(){},remove(){},toggle(){},contains(){return false;}},
      addEventListener(){},removeEventListener(){},appendChild(c){this.children.push(c);return c;},
      removeChild(){},play(){return Promise.resolve();},pause(){},load(){},removeAttribute(){},hasAttribute(){return false;},remove(){},replaceWith(){},cloneNode(){return fakeEl(id);},prepend(c){this.children.unshift(c);},append(c){this.children.push(c);},closest(){return null;},matches(){return false;},before(){},after(){},animate(){return{cancel(){},finished:Promise.resolve()};},insertBefore(c){this.children.unshift(c);return c;},setAttribute(){},
      getAttribute(){return null;},focus(){},blur(){},click(){},scrollIntoView(){},
      getBoundingClientRect(){return{left:0,top:0,width:1,height:1};},
      getContext(){return fakeCtx;},contains(){return false;},
      querySelector(){return fakeEl('q');},querySelectorAll(){return [fakeEl('a'),fakeEl('b'),fakeEl('c'),fakeEl('d'),fakeEl('e'),fakeEl('f'),fakeEl('g'),fakeEl('h')];},
      setPointerCapture(){},releasePointerCapture(){},requestFullscreen(){},
      insertAdjacentHTML(){},
      width:0,height:0,offsetWidth:100,offsetHeight:100,
    };
    for(const k of ['parentNode','firstChild','lastChild','nextSibling','previousSibling','parentElement','firstElementChild','lastElementChild','nextElementSibling']) Object.defineProperty(el,k,{get(){return el['_'+k]||(el['_'+k]=fakeEl(k));}});
    return el;
  }
  const fakeCtx=new Proxy({},{
    get(t,p){
      if(p==='canvas')return fakeEl('canvas');
      if(p==='createLinearGradient'||p==='createRadialGradient'||p==='createPattern') return ()=>({addColorStop(){}});
      if(p==='getImageData'||p==='createImageData') return (a,b,c,d)=>{const w=(p==='createImageData'?a:c)|0||1,h=(p==='createImageData'?b:d)|0||1;return{data:new Uint8ClampedArray(w*h*4),width:w,height:h};};
      if(p==='measureText') return ()=>({width:0});
      if(p==='getContext') return ()=>fakeCtx;
      return typeof p==='string'?(()=>{}):undefined;
    },set(){return true;}
  });
  const els={};
  const documentStub={
    body:fakeEl('body'),head:fakeEl('head'),documentElement:fakeEl('html'),
    createTreeWalker(){return{nextNode(){return null;}};},createTextNode(t){return fakeEl('text');},createDocumentFragment(){return fakeEl('frag');},createRange(){return{selectNodeContents(){},getBoundingClientRect(){return{left:0,top:0,width:1,height:1};}};},
    createElement(tag){return fakeEl(tag);},
    getElementById(id){if(id==='splash')return null; /* (2026-11-22) pas d'ecran titre, des le chargement : l'intro ne guette aucune touche */ if(!els[id])els[id]=fakeEl(id);return els[id];},
    querySelector(sel){return null;},
    querySelectorAll(){return [];},
    addEventListener(){},removeEventListener(){},
    createElementNS(){return fakeEl('ns');},
    createTextNode(){return{nodeType:3,textContent:''};},
    createDocumentFragment(){return fakeEl('frag');},
    hasFocus(){return false;},
    title:'',hidden:false,visibilityState:'visible',
    exitFullscreen(){},cookie:'',
    fonts:{ready:Promise.resolve(),add(){},load(){return Promise.resolve([]);}},
  };
  const LISTENERS={};
  const CLK={t:1000};
  /* ===== L'HORLOGE VIRTUELLE (2026-11-22, etape 0 BOTS-ML : « meme graine = meme course ») =====
     Le jeu ne lit AUCUNE horloge de l'ordinateur : Date suit l'horloge du jeu (une image = 1/60 s), et les minuteries
     (setTimeout / setInterval) partent a l'heure DU JEU, dans l'ordre, a chaque image (tick, appele par jeu-reel avant loop). */
  const DATE0=Date.UTC(2026,10,22,12,0,0);
  const VDate=class extends Date{ constructor(...a){ if(a.length) super(...a); else super(DATE0+CLK.t); } static now(){ return DATE0+CLK.t; } };
  const TIM={q:[],id:1};
  const vPose=(f,ms,a,rep)=>{ if(typeof f!=='function') return 0; ms=Math.max(0,+ms||0); const id=TIM.id++; TIM.q.push({id:id,f:f,a:a,ms:rep?Math.max(ms,1000/60):ms,t:CLK.t+ms,rep:rep}); return id; };
  const vSetTimeout=(f,ms,...a)=>vPose(f,ms,a,false), vSetInterval=(f,ms,...a)=>vPose(f,ms,a,true);
  const vClear=id=>{ const i=TIM.q.findIndex(x=>x.id===id); if(i>=0) TIM.q.splice(i,1); };
  /* (2026-12-13) ce que le jeu recoit : les minuteries et la Date virtuelles, ou celles de Node en temps reel (opts.tempsReel, voir loadGame) */
  const jSetTimeout=REEL?setTimeout:vSetTimeout, jSetInterval=REEL?setInterval:vSetInterval, jClearTimeout=REEL?clearTimeout:vClear, jClearInterval=REEL?clearInterval:vClear, JDate=REEL?Date:VDate;
  /* une minuterie posee PENDANT ce tick (une chaine setTimeout(f,0) qui se relance) attend l'image suivante : sinon elle tournait
     des milliers de fois dans la meme image (MESURE : 60 images en 86 s). Un navigateur ne la passe que quelques fois par image. */
  function tick(){ const id0=TIM.id; for(let n=0;n<5000;n++){ let b=null; for(const x of TIM.q) if(x.t<=CLK.t&&x.id<id0&&(!b||x.t<b.t||(x.t===b.t&&x.id<b.id))) b=x; if(!b) return;
      if(b.rep){ b.t+=b.ms; if(b.t<=CLK.t) b.t=CLK.t+b.ms; } else TIM.q.splice(TIM.q.indexOf(b),1); try{ b.f.apply(null,b.a); }catch(e){} } }
  /* ===== L'IMAGE D'ECRAN, SEULEMENT QUAND LE JEU EN A BESOIN POUR AVANCER (2026-11-23, etape 1 BOTS-ML) =====
     requestAnimationFrame ne bat pas ici (c'est jeu-reel qui appelle loop()). Mais au PORTAIL de fin de piste, le jeu attend deux images
     d'ecran avant de bâtir la piste suivante (portPasseNiveau) : sans elles la caisse restait tenue a la bouche du portail, pour toujours
     (MESURE : plus un metre ni un sou apres ~110 s de course ; l'etape 0 s'arretait a 60 s). `RAF.porte(f)` (pose par jeu-reel) dit quand
     une demande compte : elle part alors a l'image de jeu suivante, comme une minuterie. Hors de ce cas : rien, comme avant. */
  const RAF={porte:null};
  const vRaf=f=>{ if(typeof f!=='function'||!RAF.porte)return 0; let ok=false; try{ok=!!RAF.porte(f);}catch(e){} return ok?vPose(()=>f(CLK.t),0,[],false):0; };
  const windowStub={
    innerWidth:1280,innerHeight:720,devicePixelRatio:1,
    addEventListener(t,f,o){(LISTENERS[t]=LISTENERS[t]||[]).push(f);},removeEventListener(){},dispatchEvent(){return true;},
    matchMedia(){return{matches:false,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}};},
    requestAnimationFrame:vRaf,cancelAnimationFrame(){},
    getComputedStyle(){return{display:'block',opacity:1};},
    location:{search:'?train=1&sim=1',href:'http://localhost/train.html?train=1&sim=1'},
    navigator:{hardwareConcurrency:8,maxTouchPoints:0,userAgent:'sim'},
    AudioContext:function(){return{currentTime:0,state:'running',createGain(){return fakeNode();},createOscillator(){return fakeNode();},createBufferSource(){return fakeNode();},createDelay(){return fakeNode();},createFilter(){return fakeNode();},createPanner(){return fakeNode();},createStereoPanner(){return fakeNode();},createAnalyser(){return fakeNode();},createConvolver(){return fakeNode();},createBuffer(){return{getChannelData(){return new Float32Array(2);}};},destination:fakeNode(),resume(){return Promise.resolve();}};},
    setTimeout:jSetTimeout,clearTimeout:jClearTimeout,setInterval:jSetInterval,clearInterval:jClearInterval,
    performance:{now:()=>CLK.t,mark(){},measure(){},timeOrigin:0},
    requestIdleCallback(){return 0;},cancelIdleCallback(){},
    scrollTo(){},alert(){},confirm(){return true;},prompt(){return null;},
    open(){return null;},close(){},stop(){},
  };
  function fakeNode(){
    return new Proxy({}, {get(t,p){ if(p==='connect'||p==='disconnect'||p==='start'||p==='stop'||p==='setTargetAtTime'||p==='exponentialRampToValueAtTime'||p==='linearRampToValueAtTime'||p==='setValueAtTime'||p==='cancelScheduledValues') return ()=>{}; if(p==='frequency'||p==='gain'||p==='detune'||p==='type'||p==='value'||p==='playbackRate') return{value:0,setValueAtTime(){},linearRampToValueAtTime(){}}; return undefined; },set(){return true;}});
  }
  function loose(o){ return new Proxy(o,{get(t,p){ if(p in t) return t[p]; if(typeof p==='symbol'||p==='then') return undefined; return loose(function(){return loose({});}); }}); }
  THREE.WebGLRenderer=function(opts){ return loose(THREE.__WR0(opts)); };
  THREE.__WR0=function(opts){
    return{domElement:fakeEl('canvas'),properties:{get(){return{programs:null};}},setSize(){},setPixelRatio(){},render(){},dispose(){},setClearColor(){},shadowMap:{enabled:false,type:0,autoUpdate:false,needsUpdate:false},info:{render:{calls:0}},getContext(){return null;},setAnimationLoop(){},capabilities0:{},outputEncoding:0,toneMapping:0,xr:{addEventListener(){}},getSize(){return{width:1280,height:720};},setViewport(){},setScissor(){},setScissorTest(){},resetState(){},initTexture(){},setRenderTarget(){},clear(){},compile(){},getPixelRatio(){return 1;}};
  };

  // ---------- contexte ----------
  const sandbox={
    HTMLCanvasElement:(function(){ function C(){} C.prototype.getContext=function(){ return null; }; return C; })(), /* (25/12/2026) charge-ordi.js habille son getContext quand la carte de l'espace est tirée : sans lui, un banc sur trois cassait au hasard des cartes */
    console,THREE,Math:Object.create(Math)/* (2026-11-22) le jeu a SON Math : la graine ne se partage plus avec three.js (4 tirages par objet cree, pour ses identifiants) */,JSON,Date:JDate,Array,Object,String,Number,Boolean,
    Promise,RegExp,Error,Uint8Array,Uint16Array,Uint32Array,Int8Array,Int16Array,Int32Array,
    Float32Array,Float64Array,ArrayBuffer,Map,Set,WeakMap,WeakSet,Symbol,Proxy,Reflect,
    parseInt,parseFloat,isNaN,isFinite,encodeURIComponent,decodeURIComponent,encodeURI,decodeURI,
    TextDecoder,TextEncoder,setTimeout:jSetTimeout,clearTimeout:jClearTimeout,setInterval:jSetInterval,clearInterval:jClearInterval,queueMicrotask,
    document:documentStub,window:windowStub,navigator:windowStub.navigator,
    innerWidth:1280,innerHeight:720,devicePixelRatio:1,screen:{width:1280,height:720},
    localStorage:{getItem(){return null;},setItem(){},removeItem(){}},
    sessionStorage:{getItem(){return null;},setItem(){},removeItem(){}},
    location:windowStub.location,performance:windowStub.performance,
    addEventListener(t,f,o){(LISTENERS[t]=LISTENERS[t]||[]).push(f);},removeEventListener(){},requestAnimationFrame:vRaf,cancelAnimationFrame(){},
    matchMedia:windowStub.matchMedia,AudioContext:windowStub.AudioContext,webkitAudioContext:windowStub.AudioContext,
    atob:(s)=>Buffer.from(s,'base64').toString('binary'),btoa:(s)=>Buffer.from(s,'binary').toString('base64'),
    // HEADLESS : pas de serveur d'enregistrement. `fetch('/train-save', POST)` est intercepté ici et
    // écrit DIRECTEMENT results/champion.json + results/champions/ (même logique que rec-server.js).
    // Sans ce stub, l'autosave du mode entraînement lève `fetch is not defined` et tue le run à gen 10.
    fetch:(url,opts)=>{
      return new Promise((resolve,reject)=>{
        const u=String(url||'');
        if(opts&&opts.method==='POST'&&/\/train-save/.test(u)){
          try{
            const raw=opts.body, j=JSON.parse(raw);
            if(!Array.isArray(j.w)||!j.w.length) return resolve({ok:false});
            const resDir=path.join(__dirname,'results');
            fs.mkdirSync(resDir,{recursive:true});
            fs.writeFileSync(path.join(resDir,'champion.json'),raw);
            const hist=path.join(resDir,'champions');
            fs.mkdirSync(hist,{recursive:true});
            fs.writeFileSync(path.join(hist,'gen'+String(j.gen||0).padStart(5,'0')+'-note'+(j.note||0)+'.json'),raw);
            resolve({ok:true});
          }catch(e){ resolve({ok:false}); }
        }else{
          reject(new Error('fetch indisponible en headless : '+u));
        }
      });
    },
    IS_SIM:true,devicePixelRatio:1,
  };
  sandbox.globalThis=sandbox;
  sandbox.self=sandbox;
  sandbox.top=sandbox;
  sandbox.window=new Proxy(sandbox,{get(t,p){ if(p in t)return t[p]; return windowStub[p]; },set(t,p,v){ t[p]=v; return true; }});
  sandbox.location=windowStub.location={search:search,href:'http://localhost/train.html'+search};
  for(const n of ['MutationObserver','ResizeObserver','IntersectionObserver','PerformanceObserver']) if(!sandbox[n]) sandbox[n]=function(){return{observe(){},disconnect(){},unobserve(){},takeRecords(){return[];}};};
  /* (2026-11-22) UN OUVRIER QUI NE REPOND JAMAIS : dans un navigateur, le modele des nuages (nuage8Calc, pur decor) part dans un Web Worker.
     Sans Worker, le jeu le calcule par tranches de « 8 ms » sur le fil principal — et l'horloge ne bouge pas pendant une image : 82 s d'un bloc
     (MESURE, cotonTrancheSuite). Ici l'ouvrier prend le travail et ne rend rien : les nuages gardent leur ebauche, comme avant l'horloge virtuelle. */
  /* ===== LE FAUX TRAVAILLEUR COMPTE CE QU'IL AVALE (2026-11-25, relecture du simulateur, trouvaille simulateur-4 : « le faux travailleur avale les
     messages sans rien dire, et aucun controle ne verifie que le decor dur d'une map existe ») =====
     Deux fois deja un calcul qui porte des REGLES est parti dans un travailleur muet : la grotte (23/11, grotteworker=0) et le relief du canyon
     (25/11, cyw=0). Chaque creation note desormais QUI l'a demandee (les fonctions du jeu dans la pile, « cyTravailleur < cyBatitG ») et combien
     de messages elle a recus sans reponse. Le compte vit ICI, hors du bac a sable et de tout objet rendu au jeu : ni la photo de jeu-reel.js ni
     le marcheur du controle 6e ne le voient, et compter ne change aucune course. loadGame le rend : travailleurs(). verifier.js (controle 6c)
     refuse un travailleur qui a des messages en attente hors d'une liste permise (le decor : nuages, ciel reflete sur la carrosserie). */
  const TRAV=[];
  sandbox.Worker=function(){
    let qui='?'; try{ const L9=String(new Error().stack||'').split('\n').slice(2).filter(l=>l.indexOf('index.html')>=0).slice(0,3)
      .map(l=>{ const m=/at (?:new )?([\w$.<>]+) \(/.exec(l); return m?m[1]:'(anonyme)'; }); if(L9.length) qui=L9.join(' < '); }catch(e){}
    const t={qui:qui,messages:0}; TRAV.push(t);
    return {postMessage(){ t.messages++; },terminate(){},addEventListener(){},removeEventListener(){},onmessage:null,onerror:null}; };
  sandbox.Blob=Blob; sandbox.URL=URL;
  if(!sandbox['requestIdleCallback']) sandbox['requestIdleCallback']=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:(typeof k==='symbol'?undefined:t[k]||function(){return{};}),construct:()=>({observe(){},disconnect(){}}),apply:()=>({})});
  if(!sandbox['apresPolice']) sandbox['apresPolice']=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:(typeof k==='symbol'?undefined:t[k]||function(){return{};}),construct:()=>({observe(){},disconnect(){}}),apply:()=>({})});
  if(!sandbox['Image']) sandbox['Image']=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:(typeof k==='symbol'?undefined:t[k]||function(){return{};}),construct:()=>({observe(){},disconnect(){}}),apply:()=>({})});
  if(!sandbox['NodeFilter']) sandbox['NodeFilter']=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:(typeof k==='symbol'?undefined:t[k]||function(){return{};}),construct:()=>({observe(){},disconnect(){}}),apply:()=>({})});
  if(!sandbox.getComputedStyle) sandbox.getComputedStyle=()=>new Proxy({},{get:(t,k)=>k==='getPropertyValue'?()=>'':''});
  if(!sandbox.requestIdleCallback) sandbox.requestIdleCallback=f=>jSetTimeout(f,0);
  vm.createContext(sandbox);
  vm.runInContext(SEED_CODE(graineChargement==null?1:graineChargement),sandbox);
  try{
    const RP=path.join(__dirname,'..','..','VERSION PRINCIPALE')+path.sep;
    for(const b of blocks){ if(b===code)continue; try{ vm.runInContext(b,sandbox,{filename:'preambule'}); }catch(e){ console.error('preambule:',e.message); } }
    for(const f of ['figures.js']){ try{ vm.runInContext(fs.readFileSync(RP+f,'utf8'),sandbox,{filename:f}); }catch(e){ console.error('script externe',f,':',e.message); } }
    const k9=code.lastIndexOf('})();'); const code2=code.slice(0,k9)+PORTES+code.slice(k9);
    vm.runInContext(code2,sandbox,{filename:'index.html'});
  }catch(e){
    console.error('ERREUR AU CHARGEMENT:',e.message);
    console.error(e.stack);
    process.exit(1);
  }
  return {
    sandbox:sandbox, THREE:THREE,
    get:function(expr){ return vm.runInContext(expr,sandbox); },
    ev:function(expr){ return sandbox.__EV(expr); },
    clk:CLK, tick:tick, minuteries:TIM, raf:RAF,
    travailleurs:function(){ return TRAV.map(t=>({qui:t.qui,messages:t.messages})); }, /* (2026-11-25) les travailleurs crees, et leurs messages restes sans reponse */
    fire:function(type,evt){ const e=Object.assign({preventDefault(){},stopPropagation(){},repeat:false},evt); for(const f of (LISTENERS[type]||[])){ try{f(e);}catch(x){} } },
    seed:function(n){ vm.runInContext(SEED_CODE(n),sandbox); }
  };
}
module.exports={loadGame:loadGame,THREE:THREE,PORTES:PORTES};
