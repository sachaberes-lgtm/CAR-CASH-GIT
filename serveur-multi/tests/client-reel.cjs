/* ===== UN VRAI CLIENT SANS ÉCRAN (jalon 2) : le jeu publié (VERSION PRINCIPALE/index.html) chargé par ml/reel, branché au serveur =====
   Lancé par clients-reels.cjs (un processus par joueur). Il joue en temps réel, conduit avec les touches du clavier (un pilote simplet qui
   vise un décalage latéral), et note : l'empreinte de la piste, sa vraie position image par image, la position qu'il AFFICHE pour chaque
   adversaire, ses morts et celles qu'on lui annonce. Le parent compare le tout.
   TROIS ARRANGEMENTS propres au jeu sans écran (aucun ne touche au jeu, tous mesurés le 2026-12-10) :
     · LES NUAGES ne sont pas calculés : dans un navigateur ils partent dans un ouvrier ou par tranches de 8 ms ; ici l'horloge du jeu est
       virtuelle, la tranche ne finit jamais et gèle le fil ~17 s par piste ;
     · LE FILM D'INTRO DU STUDIO ne couvre jamais le jeu : dans un navigateur il passe au lancement, avant le menu ; ici la 1re touche le
       déclenchait et la boucle ne calculait plus rien, pour toujours (caisse figée à 237 m) ;
     · L'ÉCHAUFFEMENT : dans un navigateur la piste du menu est déjà bâtie quand on clique JOUER ; ici (?sim=1) rien ne l'est, et la toute
       1re construction paie tout le décor (jusqu'à 20 s). On la fait avant de se dire chargé. */
'use strict';
const os=require('os'),path=require('path'),crypto=require('crypto');
try{ os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
const WS=require('ws');
const A=JSON.parse(process.argv[2]);
const IPS=A.ips||30;                 /* images du jeu par seconde : 30 suffit au test et coûte moitié moins de processeur que 60 */
const dire=function(o){ try{ process.send(o); }catch(e){} };
const tCharge=Date.now();
const {creer}=require(path.join(__dirname,'..','..','ml','reel','jeu-reel.js'));
/* (13/12, session REPARER LE BANC) `tempsReel` : depuis l'horloge virtuelle de ml/reel (22/11), les minuteries et la Date du jeu sont
   virtuelles par défaut. Un client du multi joue contre un vrai serveur : il lui faut celles de Node, comme avant (prise, ping, veille, « chargé »). */
const J=creer({silence:true,tempsReel:true,query:(A.allege?'&allege=1':'')+(A.query||'')+(process.env.CC_QUERY||'')}); /* (13/12, opti-traces-bots) A.query : réglages d'URL du jeu voulus par le test ; CC_QUERY='&sans=xxx' : essayer un test avec une optimisation coupée */
J.g.sandbox.WebSocket=WS;
/* (2026-12-12, M22) UN RÉSEAU LENT SIMULÉ : `latence` ms dans chaque sens (ce que le jeu envoie part en retard, ce qu'il reçoit arrive en retard), pour mesurer
   l'affichage des autres dans les conditions du tunnel (141 ms d'un joueur à l'autre, mesuré le 12/12) et pas seulement sur ce PC */
if(A.latence>0){
  const LAT=+A.latence;
  J.g.sandbox.WebSocket=function(url){
    const w=new WS(url),send0=w.send.bind(w); let h=null;
    w.send=function(d){ setTimeout(function(){ if(w.readyState===1)send0(d); },LAT); };
    Object.defineProperty(w,'onmessage',{configurable:true,get:function(){ return h; },set:function(f){ h=f; }});
    w.on('message',function(d,bin){ const x=bin?d:d.toString(); setTimeout(function(){ if(h)h({data:x}); },LAT); });
    return w;
  };
}
J.ev('COTON_OUV.file.length=0;cotonTranche=function(){};1');
Object.defineProperty(J.g.sandbox,'__introCouvre',{get:function(){ return false; },set:function(){},configurable:true});
const M=J.ev('MULTI'),CG=J.ev('carGroup'),boucle=J.ev('loop');
if(A.sansVeille)M.veille=function(){}; /* (jalon 6) le témoin de lien-muet.cjs : le jeu d'avant, sans la veille du lien */
/* LES CARTES LÉGÈRES SEULEMENT (les mêmes chez tous les clients du test, donc le même tirage) : sans écran, en priorité basse, à 4 processus sur
   une machine déjà chargée, « grotte » met 53 s à se bâtir, « canyon » et « jade » 8 s (MESURÉ) ; nuages, ville et espace 1,5 à 3,5 s. */
if(A.palier)M.palierSalle=A.palier|0; /* (12/12) le palier que cet hôte demande en lançant */
if(A.cartes)for(const k of Object.keys(J.ev('SF_CARTES')))if(A.cartes.indexOf(k)<0)M.HORS[k]=1;
const tCh=Date.now(); J.ev('prebDepPrend(rebuildMenuScene);1'); const msChauffe=Date.now()-tCh;

/* le journal des temps du départ (ms depuis la réception de « depart ») */
let tRecu=0; const jal=[]; const noter=function(quoi){ jal.push(quoi+' '+(Date.now()-tRecu)); };
let msPartir=0; const partir0=M.partir; M.partir=function(){ tRecu=Date.now(); const r=partir0(); msPartir=Date.now()-tRecu; noter('bâtie'); return r; };
const dire0=M.dire; M.dire=function(o){ if(o&&o.t==='charge')noter('charge'); return dire0(o); };

function empreinte(){
  const K=J.g.sandbox.__TRK(),h=crypto.createHash('sha1');
  h.update(K.NP+'|'+Math.round(K.L*100)+'|');
  for(let i=0;i<K.NP;i+=5){ const p=K.pts[i]; h.update(Math.round(p.x*100)+','+Math.round(p.y*100)+','+Math.round(p.z*100)+';'); }
  return {sha:h.digest('hex').slice(0,12),L:Math.round(K.L),NP:K.NP,carte:String(J.ev('LVL.cur?LVL.cur.carte+"/"+LVL.cur.meteo:"?"')),palier:J.ev('engTier')|0,allege:!!J.ev('ALLEGE')};
}

/* le pilote simplet : garder le décalage latéral visé */
const tenu={};let ligne=null,lignePause=0;
function touche(code,bas){ if(!!tenu[code]===!!bas)return; tenu[code]=bas; J.touche(code,bas); }
function piloter(){
  const e=J.etat();
  if(e.mode!=='drive'||e.gameOver){ touche('ArrowLeft',false); touche('ArrowRight',false); return e; }
  /* (jalon 5) une LIGNE IMPOSÉE (commande « ligne ») : touches lâchées et cap remis dans l'axe, la caisse glisse vers cette place en travers à 3 m/s au plus — pour amener
     deux caisses au contact à coup sûr. Suspendue 1 s après un choc : on mesure alors la poussée seule. */
  if(ligne!=null){ touche('ArrowLeft',false); touche('ArrowRight',false); J.ev('psi=0;yawR=0;'+(Date.now()>lignePause?'lat+=Math.max(-.1,Math.min(.1,'+ligne+'-lat));':'')+'1'); return e; } /* psi=0 : touches lâchées, la caisse garde sinon son cap de travers et file au bord */
  const c=(e.lat-A.cible)+3*e.psi;
  touche('ArrowRight',c>.35); touche('ArrowLeft',c<-.35);
  return e;
}

/* la course en temps réel */
const vrai=[],aff={},annonces=[],recus={};
/* (M22) les états reçus des autres, avec leur heure d'arrivée : pour rejouer hors ligne d'autres façons de les montrer (clients-reels.cjs --sortie) */
{ const recu0=M.recu; M.recu=function(m){ if(m&&m.t==='etats'){ const a=M.heure(); for(const x of m.l)(recus[x[0]]||(recus[x[0]]=[])).push([a,x[1],x[4],x[5],x[6],x[2]]); } return recu0(m); }; }
let horloge=null,t0r=0,n=0,mort=null,sAvantDepart=0,libere=null,fen=null,tourA=0,trouMax=0;
function pas(){
  const e=piloter(); J.g.clk.t+=1000/IPS; if(A.minuteries)J.g.tick(); boucle(J.g.clk.t); M.image();
  const t=M.heure();
  if(M._retenue){ if(e.s>sAvantDepart)sAvantDepart=e.s; return; }
  if(!libere){ libere={a:t,t0:M.course.t0}; noter('libéré'); dire({t:'libere',a:t,t0:M.course.t0}); }
  if(!mort&&(e.mode==='boom'||e.gameOver)){ mort={a:t,cause:String(J.ev('mortCause')||'')}; dire({t:'mort',a:t,cause:mort.cause,apres:Math.round(t-M.course.t0),s:Math.round(e.s)}); }
  if(!mort)vrai.push([t,CG.position.x,CG.position.y,CG.position.z,M._zone]);
  /* [l'instant que la caisse montrée représente, x, y, z, l'instant où elle est montrée] : la mesure M22 compare la caisse montrée à la vraie place de l'autre
     À L'INSTANT OÙ ON LA VOIT (le 5e nombre), pas seulement à l'instant qu'elle représente */
  for(const id in M.autres){ const X=M.autres[id]; if(X.vu&&X.aff)(aff[id]||(aff[id]=[])).push([X.affT,X.aff[0],X.aff[1],X.aff[2],t]); }
}
function tour(){
  const m9=Date.now(); if(tourA&&m9-tourA>400){ if(libere&&m9-tourA>trouMax)trouMax=m9-tourA; noter('gel('+(m9-tourA)+')'); } tourA=m9;
  const du=(m9-t0r)*IPS/1000; let k=0;
  while(n<du&&k<3){ n++; k++; try{ pas(); }catch(err){ dire({t:'panne',m:String(err&&err.stack||err).slice(0,400)}); clearInterval(horloge); return; } }
  if(n<du-IPS/3)n=Math.floor(du);
}

const SUR0=Object.assign({},M.sur); /* (24/12/2026) A.complet : les rappels du JEU (écrans, jugement, sauvegarde) tournent aussi, avant ceux du test (parties-entieres.cjs) ; sans lui, comme avant, le test les remplace */
M.sur.salle=function(m){ dire({t:'salle',code:m.code,id:M.moi&&M.moi.id,n:m.joueurs.length,phase:m.phase,hote:m.hote}); };
M.sur.depart=function(m){
  J.ev('last=performance.now()');
  clearInterval(horloge); t0r=Date.now(); n=0; horloge=setInterval(tour,8);
  dire({t:'depart',msPartir:msPartir,empreinte:empreinte(),graine:m.graine,tuto:!!J.ev('TUTO.on'),pause:!!J.ev('paused')});
};
M.sur.feu=function(){ noter('feu'); };
M.sur.elimine=function(m){ annonces.push({id:m.id,rang:m.rang,cause:m.cause,a:M.heure(),gel:tourA?Math.max(0,Date.now()-tourA):0}); }; /* gel : (13/12 soir, tests-multi-rouges) depuis combien de ms ce processus n'a pas rendu la main (sa dernière image commencée) — l'annonce a attendu ce temps-là chez lui, pas sur le réseau */
/* (jalon 5) un choc retenu par le serveur : sa place en travers au choc, puis 0,5 s après (a-t-il été poussé du bon côté ?) */
const chocs=[];
M.sur.choc=function(m){ lignePause=Date.now()+1000; const c={a:M.heure(),avec:M.C.dernier&&M.C.dernier.avec,signe:M.C.dernier&&M.C.dernier.signe,long:M.C.dernier&&M.C.dernier.long,lat0:+J.ev('lat'),lat1:null,v0:+J.ev('vA')}; chocs.push(c); setTimeout(function(){ c.lat1=+J.ev('lat'); },500); };
M.sur.fin=function(m){ dire({t:'fin',classement:m.classement.map(function(x){ return x.id; }).join(','),on:M.on}); };
M.sur.erreur=function(c){ dire({t:'erreur',code:c}); };
M.sur.perdu=function(c){ dire({t:'erreur',code:'perdu:'+c}); };

if(A.complet)Object.keys(SUR0).forEach(function(k){ const f=SUR0[k],g=M.sur[k]; if(typeof f==='function'&&f!==g)M.sur[k]=function(){ try{ f.apply(this,arguments); }catch(e){ dire({t:'panne',m:'sur.'+k+' '+String(e&&e.stack||e).slice(0,300)}); } if(typeof g==='function')return g.apply(this,arguments); }; });

process.on('message',function(c){
  if(c.c==='ev'){ let v; try{ v=J.ev(String(c.x)); }catch(e){ v='ERREUR '+(e&&e.message); } return dire({t:'ev',n:c.n,v:v}); } /* (2026-12-12, session POUVOIRS) lire ou faire une chose dans le jeu (tests/pouvoirs-reels.cjs) */
  if(c.c==='creer'){ M.connecter(A.url); M.creer(A.nom); }
  else if(c.c==='rejoindre'){ M.connecter(A.url); M.rejoindre(c.code,A.nom); }
  else if(c.c==='pret')M.pret(true);
  else if(c.c==='lancer')M.lancer();
  else if(c.c==='bot')M.bot(c.n==null?1:c.n);
  else if(c.c==='ligne')ligne=(c.v==null?null:+c.v); /* (jalon 5) imposer sa place en travers de la route : pour aller au contact d'un autre */
  else if(c.c==='saut'){ /* un portail franchi : la piste de la zone suivante, bâtie alors que CE joueur a un palier moteur différent des autres */
    fen={a:M.heure(),envoyes:M.mes.envoyes,s:Math.round(J.etat().s),pose:M.pose().slice(0,5),cg:[Math.round(CG.position.x),Math.round(CG.position.y),Math.round(CG.position.z)],memeObjet:J.ev('carGroup')===CG,autres:Object.keys(M.autres).map(function(id){ const X=M.autres[id]; return id+':'+(X.vu?'vu':'caché')+':'+(X.aff?X.aff.map(Math.round).join(','):'-')+':tampon'+X.tampon.length; }).join(' ')};  /* fin de la fenêtre de mesure : après, la construction d'un bloc gèle le fil (dans le jeu, le portail l'étale) */
    if(mort)return dire({t:'saut',mort:true});
    const t9=Date.now(); J.ev('engTier='+(c.palier|0)); J.ev('window.dbgSaut()');
    dire({t:'saut',ms:Date.now()-t9,empreinte:empreinte(),palierApres:J.ev('engTier')|0,zone:J.ev('runStats.zones')|0});
  }
  else if(c.c==='mourir'){ if(!mort)J.ev("MULTI._chanceMu=true;CHANCE.inv=0;explode('test')"); } /* (13/12 soir, tests-multi-rouges) la mort forcée passe le bouclier : la seconde chance du multi (multi-coeur.js, si le témoin tombait à ce moment) ou sa reprise de 1,2 s l'ignorait, le témoin roulait encore et « fin » n'arrivait jamais */
  /* (2026-12-12, les règles de course) l'accélération auto, la pause refusée, ABANDONNER, le spectateur */
  else if(c.c==='regles'){ let dit=false; const ab0=M.sur.abandon; M.sur.abandon=function(){ dit=true; };
    const refusee=M.pauseRefusee(); M.sur.abandon=ab0;
    dire({t:'regles',gaz:!!J.ev('AUTO_GAS'),refusee:refusee,dit:dit,paused:!!J.ev('paused'),on:!!M.on,classe:M.course&&M.course.classe,couperet:M.course&&M.course.couperet}); }
  else if(c.c==='abandon'){ M.solder(); dire({t:'abandon',gameOver:!!J.ev('gameOver')}); }
  else if(c.c==='spect'){
    if(!M._camN){ const f0=M.camSpect; M._camN=0; M._camD=[]; M.camSpect=function(dt){ const r=f0(dt); if(r){ M._camN++; const S9=M.spect,X9=S9&&S9.id?M.autres[S9.id]:null; if(X9&&X9.vu&&X9.maille)M._camD.push(J.ev('camera').position.distanceTo(X9.maille.position)); } return r; }; }
    const n0=n,c0=M._camN,i0=+J.ev('window.__imagesJeu|0');
    try{ J.ev("overlay.style.display='none'"); M.spectDebut(); } /* comme l'écran spectateur (multi-ecrans.js, E.spectateur) */catch(e){ return dire({t:'spect',erreur:String(e&&e.stack||e).slice(0,300)}); }
    const t9=Date.now(); (function attendreVu(){ if(M._camD.length<3&&Date.now()-t9<10000)return setTimeout(attendreVu,200); /* le fil gèle parfois après la mort (sans écran) : on attend 3 images dessinées avec la suivie en vue */
    try{ const S=M.spect,X=S&&S.id?M.autres[S.id]:null,cam=J.ev('camera').position,p=X&&X.maille?X.maille.position:null;
      dire({t:'spect',id:S&&S.id,vu:!!(X&&X.vu),cam:[cam.x,cam.y,cam.z],cible:p?[p.x,p.y,p.z]:null,dist:p?cam.distanceTo(p):null,direct:(function(){ const a=+J.ev('window.__imagesJeu|0'),b=n; let p=0; for(let i=0;i<5;i++){ J.g.clk.t+=33; boucle(J.g.clk.t); p++; } return {images:+J.ev('window.__imagesJeu|0')-a,appels:p,memeLoop:J.ev('loop')===boucle}; })(),images:M._camN-c0,on:!!M.on,dessins:+J.ev('window.__imagesJeu|0')-i0,pas:n-n0,distRendu:M._camD.slice(-5),suivables:M.suivables().map(function(A){ return A.id; })}); }catch(e){ dire({t:'spect',erreur:String(e&&e.stack||e).slice(0,300)}); } })(); }
  else if(c.c==='cadence'){ const i0=+J.ev('window.__imagesJeu|0'),n1=n; setTimeout(function(){ dire({t:'cadence',images:+J.ev('window.__imagesJeu|0')-i0,pas:n-n1}); },1500); } /* les images dessinées pour les pas du jeu, en course */
  else if(c.c==='apres')dire({t:'apres',gaz:!!J.ev('AUTO_GAS'),on:!!M.on,spect:M.spect});
  else if(c.c==='bilan')dire({t:'bilan',chocs:chocs,chocsDits:M.C?M.C.dits:0,chocsOn:M.C?M.C.on:null,lat:+J.ev('lat'),vrai:vrai,aff:aff,recus:recus,annonces:annonces,libere:libere,fen:fen,sAvantDepart:sAvantDepart,decalage:Math.round(M.decalage),rtt:M.rtt,images:n,trouMax:trouMax,jal:jal.join(' · '),muets:M.mes.muets|0,lien:M.etatLien,enSalle:!!M.moi});
  else if(c.c==='fin'){ clearInterval(horloge); process.exit(0); }
});
/* (13/12, session DEBUG MULTI 2, tests/reprise.cjs) `minuteries` : les minuteries du jeu (horloge virtuelle, sim-env-reel.js) partent aussi HORS course, à l'heure
   réelle — la veille du lien et la reconnexion en ont besoin avant le départ (un vrai navigateur les fait toujours partir). Sans l'option : comme avant. */
if(A.minuteries){ let r0=Date.now(); setInterval(function(){ const n9=Date.now(); if(!horloge){ J.g.clk.t+=n9-r0; try{ J.g.tick(); }catch(e){} } r0=n9; },20); }
/* On ne se déclare chargé qu'une fois le fil libre (30 tours de minuterie d'affilée sans trou), sinon la connexion attendrait derrière. */
(function attendreFilLibre(){
  let suite=0,avant=Date.now();
  const h=setInterval(function(){ const m=Date.now(); suite=(m-avant<120)?suite+1:0; avant=m;
    if(suite>=30){ clearInterval(h); dire({t:'charge',ms:Date.now()-tCharge,msChauffe:msChauffe,multi:!!M,tuto:!!J.ev('TUTO.on')}); } },10);
})();
