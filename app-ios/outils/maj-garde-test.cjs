/* Test de la GARDE DES DATES des mises à jour en direct (natif.js, partie 7) (2026-12-24, équipe APP) — Node seul, faux Capacitor, aucun réseau.
   Une app ne doit télécharger une publication que si elle est PLUS RÉCENTE qu'elle, et si les deux dates se lisent. Rejoue le vrai natif.js avec un faux module, un faux maj.json, un faux latest.json.
   Lancer : node app-ios/outils/maj-garde-test.cjs [autre natif.js]   → « OK garde des dates » ou exit 1. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const SRC=fs.readFileSync(process.argv[2]||path.join(__dirname,'..','natif','natif.js'),'utf8');
const VIEUX='2026-12-13T10:00:00.000Z',APP='2026-12-25T10:00:00.000Z',NEUF='2026-12-28T10:00:00.000Z',man=[{f:'index.html',h:'a'.repeat(64)}];
const CAS=[ /* [nom, maj.json de l'app (null = illisible), latest.json en ligne, téléchargement attendu] */
  ['publication plus récente',{version:'B',date:APP},{version:'C',date:NEUF,natifMin:'1.1.0',manifest:man},true],
  ['publication plus ancienne (celle du 13/12)',{version:'B',date:APP},{version:'A',date:VIEUX,natifMin:'1.1.0',manifest:man},false],
  ['même version',{version:'B',date:APP},{version:'B',date:NEUF,natifMin:'1.1.0',manifest:man},false],
  ['maj.json de l\'app illisible',null,{version:'A',date:VIEUX,natifMin:'1.1.0',manifest:man},false],
  ['maj.json de l\'app sans date',{version:'B'},{version:'A',date:VIEUX,natifMin:'1.1.0',manifest:man},false],
  ['publication sans date',{version:'B',date:APP},{version:'A',natifMin:'1.1.0',manifest:man},false],
  ['publication qui demande une app plus récente',{version:'B',date:APP},{version:'C',date:NEUF,natifMin:'9.0.0',manifest:man},false]];
const rien=()=>{},vide=()=>new Proxy(function(){},{get:(t,k)=>k==='then'?undefined:k===Symbol.toPrimitive?()=>'':vide(),apply:()=>vide(),construct:()=>vide()});
async function joue(ici,der){let pris=0;const mem={};
  const U={getBuiltinVersion:async()=>({version:'1.1.0'}),list:async()=>({bundles:[]}),getNextBundle:async()=>null,notifyAppReady:async()=>({}),next:async()=>({}),download:async()=>{pris++;return {id:'x',version:der.version};}};
  const tm=[];const ls={getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>{mem[k]=String(v);},removeItem:k=>{delete mem[k];}};
  const doc={documentElement:{classList:{add:rien},appendChild:rien},head:{appendChild:rien},createElement:()=>({}),addEventListener:rien,dispatchEvent:rien,readyState:'complete',hidden:false};
  const w={location:{origin:'capacitor://localhost',search:'',pathname:'/',href:'capacitor://localhost/'},history:{replaceState:rien},navigator:{onLine:true},localStorage:ls,document:doc,console:{log:rien,warn:rien,error:rien},
    addEventListener:rien,dispatchEvent:rien,setTimeout:(f,d)=>{tm.push([d||0,f]);return tm.length;},clearTimeout:rien,setInterval:(f,d)=>{tm.push([d||0,f]);return tm.length;},clearInterval:rien,performance:{now:()=>0,timeOrigin:0},
    fetch:async u=>{if(String(u).indexOf('maj.json')>=0){if(!ici)throw new Error('illisible');return {ok:true,status:200,type:'basic',json:async()=>ici};}throw new Error('réseau');},
    Capacitor:{isNativePlatform:()=>true,DEBUG:false,Plugins:{CapacitorUpdater:U,CapacitorHttp:{get:async()=>({status:200,data:der})}}},__gameReady:true,Promise,JSON,Date,Math,URL,Event:function(){},CustomEvent:function(){}};
  w.window=w;w.self=w;w.webkit=undefined;const ctx=vm.createContext(w);vm.runInContext(SRC,ctx,{filename:'natif.js'});
  for(let n=0;n<8;n++){const L=tm.splice(0);for(const[,f]of L)try{f();}catch(e){}await new Promise(r=>setImmediate(r));await new Promise(r=>setImmediate(r));}
  return pris>0;}
(async()=>{let faute=0;for(const[nom,ici,der,voulu]of CAS){const p=await joue(ici,der);const ok=p===voulu;if(!ok)faute++;console.log((ok?'  ✓ ':'  ✗ ')+nom+' : '+(p?'téléchargée':'rien')+(ok?'':' (attendu : '+(voulu?'téléchargée':'rien')+')'));}
  if(faute){console.error('✗ garde des dates : '+faute+' cas');process.exit(1);}console.log('OK garde des dates');process.exit(0);})();
