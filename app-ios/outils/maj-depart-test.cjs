/* LES MISES À JOUR EN DIRECT, DU TÉLÉCHARGEMENT AU DÉMARRAGE (2026-12-26, chasse aux bugs iOS, coque) — Node seul, faux module Capgo, aucun réseau.
   maj-garde-test.cjs juge QUAND télécharger ; ce test-ci juge ce qui se passe APRÈS, sur plusieurs lancements de suite, avec un module qui se conduit comme le vrai (relu dans
   CapacitorUpdaterPlugin.swift, 8.52.1) : `next` ne s'applique qu'au départ en arrière-plan, en rechargeant la page ; `set` l'applique tout de suite ; une version qui ne dit jamais
   « prête » est retirée ; un téléchargement coupé laisse un dossier à moitié plein marqué « downloading ».
   Lancer : node app-ios/outils/maj-depart-test.cjs [autre natif.js]   → « OK départ des mises à jour » ou exit 1. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm');
const SRC=fs.readFileSync(process.argv[2]||path.join(__dirname,'..','natif','natif.js'),'utf8');
const VIEUX='2026-12-13T10:00:00.000Z',APP='2026-12-25T10:00:00.000Z',NEUF='2026-12-28T10:00:00.000Z',man=[{f:'index.html',h:'a'.repeat(64)}];
const rien=()=>{},souffle=async()=>{for(let i=0;i<6;i++)await new Promise(r=>setImmediate(r));};
/* LE TÉLÉPHONE : ce qui survit d'un lancement à l'autre (localStorage, versions rangées, version en service) */
function telephone(o){const T=Object.assign({mem:{},appli:{version:'B',date:APP},natif:'1.1.0',enLigne:{version:'C',date:NEUF,natifMin:'1.1.0',manifest:man},paquets:[],suivant:null,service:null,bonne:null,
    pages:0,minutes:0,charges:[],telecharge:0,demarre:{},coupe:false,cache:false,course:false,perdue:0,relances:0},o||{});
  const contenu=()=>T.service?T.paquets.find(p=>p.id===T.service):T.appli;
  /* une page qui se charge : natif.js s'exécute, puis le jeu démarre (ou pas) */
  T.page=async function(){T.pages++;const moi=T.pages,ici=contenu();T.charges.push(ici.version);T.course=false;T.panne=null;let vivante=true,arretee=false;T.tue=()=>{vivante=false;};const tm=[];
    const recharge=()=>{if(!vivante)return;vivante=false;if(T.course){T.perdue++;T.course=false;}T.aRecharger=true;};
    const U={getBuiltinVersion:async()=>({version:T.natif}),list:async()=>({bundles:T.paquets.map(p=>({id:p.id,version:p.version,status:p.status}))}),
      getNextBundle:async()=>{const p=T.suivant&&T.paquets.find(x=>x.id===T.suivant);return p?{id:p.id,version:p.version,status:p.status}:undefined;},
      notifyAppReady:async()=>{if(vivante){T.pret=true;const p=contenu();if(T.service){p.status='success';T.bonne=T.service;}}return {};},
      next:async({id})=>{const p=T.paquets.find(x=>x.id===id&&x.index);if(!p)throw new Error('Set next version failed. id '+id+' does not exist.');T.suivant=id;p.status='pending';return p;},
      set:async({id})=>{const p=T.paquets.find(x=>x.id===id&&x.index);if(!p)throw new Error('Update failed, id '+id+' doesn\'t exist');T.service=id;p.status='pending';T.pret=false;recharge();return new Promise(rien);},
      reset:async({toLastSuccessful})=>{const p=T.service&&contenu();if(p)p.status='pending';T.service=toLastSuccessful&&T.bonne&&T.paquets.some(x=>x.id===T.bonne)?T.bonne:null;T.pret=false;recharge();return new Promise(rien);},
      download:async({version,manifest})=>{T.telecharge++;const p={id:'p'+T.telecharge,version,date:T.enLigne.date,status:'downloading',index:T.coupe!=='tot',entier:false};T.paquets.push(p);
        if(T.coupe){T.coupe=false;vivante=false;return new Promise(rien);}p.status='pending';p.index=p.entier=true;return {id:p.id,version,status:'pending'};}};
    const ls={getItem:k=>k in T.mem?T.mem[k]:null,setItem:(k,v)=>{T.mem[k]=String(v);},removeItem:k=>{delete T.mem[k];}},ec={};
    const doc={documentElement:{classList:{add:rien},appendChild:rien},head:{appendChild:rien},createElement:()=>({}),getElementById:id=>id==='ccCrash'&&T.panne?T.panne:null,addEventListener:(n,f)=>{(ec[n]=ec[n]||[]).push(f);},dispatchEvent:rien,readyState:'loading',hidden:!!T.cache};
    const w={location:{origin:'capacitor://localhost',search:'',pathname:'/',href:'capacitor://localhost/',reload:()=>{T.relances++;recharge();}},history:{replaceState:rien},navigator:{onLine:!T.horsLigne},localStorage:ls,document:doc,
      console:{log:rien,warn:rien,error:rien},addEventListener:rien,dispatchEvent:rien,stop:()=>{arretee=true;},setTimeout:(f,d)=>{tm.push({t:d||0,f});return tm.length;},clearTimeout:n=>{if(tm[n-1])tm[n-1].f=null;},
      setInterval:(f,d)=>{tm.push({t:d||0,f,i:true});return tm.length;},clearInterval:n=>{if(tm[n-1])tm[n-1].f=null;},performance:{now:()=>0,timeOrigin:0},
      fetch:async u=>{if(String(u).indexOf('maj.json')>=0)return {ok:true,status:200,type:'basic',json:async()=>({version:ici.version,date:ici.date})};throw new Error('réseau');},
      Capacitor:{isNativePlatform:()=>true,DEBUG:false,Plugins:{CapacitorUpdater:U,CapacitorHttp:{get:async()=>{if(T.horsLigne)throw new Error('hors ligne');return {status:200,data:T.enLigne};}}}},Promise,JSON,Date,Math,URL,Event:function(){},CustomEvent:function(){}};
    w.window=w;w.self=w;w.webkit=undefined;T.w=w;vm.runInContext(SRC,vm.createContext(w),{filename:'natif.js'});await souffle();
    /* le temps passe : les minuteries courtes, puis le jeu démarre s'il le peut, puis les longues */
    const passe=async max=>{for(let n=0;n<6&&vivante;n++){for(const x of tm.slice())if(x.f&&x.t<=max&&vivante){const f=x.f;if(!x.i)x.f=null;try{f();}catch(e){}}await souffle();}};
    await passe(400);
    if(vivante&&!arretee&&T.demarre[ici.version]!==false){w.__gameReady=true;T.jeu=ici.version;T.course=!!T.joue;}
    else if(vivante&&!arretee)T.panne={dataset:T.lent?{lent:'1'}:{}}; /* l'écran de panne du jeu */
    await passe(6000);
    if(!vivante&&T.aRecharger){T.aRecharger=false;if(T.pages>40)throw new Error('la page se recharge sans fin');return T.page();}
    /* le délai du module (appReadyTimeout) : une version jamais « prête » est retirée, la dernière bonne revient, la page se recharge */
    if(vivante&&T.service&&!T.pret&&!T.rattrape){T.minutes++;const p=contenu();p.status='error';T.paquets=T.paquets.filter(x=>x!==p);T.service=T.bonne&&T.paquets.some(x=>x.id===T.bonne)?T.bonne:null;return T.page();}
    T.vivante=()=>vivante;return moi;};
  T.lance=async()=>{T.jeu=null;await T.page();return T.jeu;};
  /* le joueur quitte l'app un instant (message, appel) puis revient : le module applique `next` maintenant, en rechargeant la page */
  T.sort=async()=>{if(T.suivant){const p=T.paquets.find(x=>x.id===T.suivant);T.suivant=null;if(p&&p.index&&p.version!==contenu().version){T.service=p.id;p.status='pending';T.pret=false;if(T.course){T.perdue++;T.course=false;}await T.page();}}};
  return T;}
let faute=0;const dit=(ok,m)=>{console.log((ok?'  ✓ ':'  ✗ ')+m);if(!ok)faute++;};
(async()=>{
  {const T=telephone({joue:true});await T.lance();const v1=T.jeu;await T.sort();dit(v1==='B'&&T.perdue===0&&T.jeu==='B','le joueur sort une seconde en pleine course, une mise à jour attend : la course est toujours là (perdues : '+T.perdue+')');
    await T.lance();dit(T.jeu==='C','au lancement suivant, la nouvelle version tourne (« '+T.jeu+' »)');await T.lance();dit(T.jeu==='C'&&T.telecharge===1,'… et elle y reste, téléchargée une seule fois ('+T.telecharge+')');}
  {const T=telephone({coupe:true});await T.lance();await T.lance();await T.sort();await T.lance();const p=T.paquets.find(x=>x.id===T.service);dit(T.jeu==='C'&&p&&p.entier,'app fermée pendant le téléchargement : la version à moitié reçue n\'est jamais lancée, elle est reprise (« '+T.jeu+' », '+(p?p.entier?'entière':'INCOMPLÈTE':'aucune')+')');}
  {const T=telephone({coupe:'tot'});await T.lance();await T.lance();await T.sort();await T.lance();dit(T.jeu==='C','… coupée tout au début : la mise à jour finit par arriver (« '+T.jeu+' »)');}
  {const T=telephone({demarre:{C:false}});await T.lance();await T.sort();await T.lance();await T.lance();await T.sort();await T.lance();await T.sort();await T.lance();const n=T.charges.filter(v=>v==='C').length;
    dit(T.jeu==='B'&&n>=1&&n<=2,'une version qui ne démarre pas : le joueur garde l\'ancienne, elle n\'est pas retentée sans fin (essayée '+n+' fois)');}
  {const T=telephone({demarre:{C:false}});await T.lance();await T.lance();dit(T.jeu==='B'&&T.minutes===0,'une version qui plante au démarrage : le joueur retrouve l\'ancienne tout de suite (minutes passées sur l\'écran de panne : '+T.minutes+')');}
  {const T=telephone({demarre:{C:false},lent:true});await T.lance();await T.lance();dit(T.minutes===1,'… mais un démarrage seulement lent garde sa minute entière ('+T.minutes+')');}
  {const T=telephone();await T.lance();await T.lance();const v=T.jeu;T.demarre.C=false;const n=T.pages;await T.lance();dit(v==='C'&&T.pages===n+1+T.minutes,'… et une version qui a déjà marché ici n\'est pas retirée sur une panne d\'un jour');}
  {const T=telephone();await T.lance();T.paquets.length=0;await T.lance();dit(T.jeu==='B'||T.jeu==='C','la version prête a disparu du téléphone : le jeu démarre quand même (« '+T.jeu+' »)');}
  {const T=telephone();await T.lance();T.appli={version:'D',date:'2027-01-05T10:00:00.000Z'};T.natif='1.2.0';await T.lance();await T.sort();await T.lance();dit(T.jeu==='D','une app plus récente arrive de l\'App Store avant : jamais de retour en arrière (« '+T.jeu+' »)');}
  {const T=telephone();await T.lance();T.horsLigne=true;await T.lance();dit(T.jeu==='C','hors ligne au lancement suivant : la version déjà reçue s\'applique (« '+T.jeu+' »)');}
  if(faute){console.error('✗ départ des mises à jour : '+faute+' cas');process.exit(1);}console.log('OK départ des mises à jour');process.exit(0);})().catch(e=>{console.error('✗ '+(e.stack||e));process.exit(1);});
