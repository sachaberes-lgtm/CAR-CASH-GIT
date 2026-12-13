/* ===== LE CHARGEUR DE BOTS DU SERVEUR (2026-12-10, Sacha : « un chargeur simple, facile à remplacer plus tard » · « enregistré puis direct ») =====
   Le serveur ne connaît les bots que par cette porte :
     plan({graine,carte,nBots,cartes,palier,voulue}) → {graine,carte,palier,source,choix} : la route de la course, AU PALIER DE LA SALLE. Avec des bots, une route POUR LAQUELLE DES TRACES EXISTENT
                                           (c'est elle qui fixe la graine : une trace ne vaut que sur la piste où elle a été enregistrée) ;
     pilote({graine,carte,index,plan})   → {source, etat(tMs), fin?, mort?} : etat rend {e:[piste,dist,x,y,z,qx,qy,qz,qw,v,vol]} ou {mort:'cause'} ;
                                           fin = l'heure (ms) de sa mort quand elle est connue d'avance (une trace), mort = sa cause.
   LES TRACES : un fichier par route dans serveur-multi/bots/ (ou REGLAGES.bots), écrit par outils/multi/enregistrer-bot.cjs :
     {format:'route-bots-1', proto, jeu, graine, carte, piste:{sha,L,NP}, bots:[{nom, source, mort, duree, dist, t:[ms…], e:[[11 nombres]…]}]}
   Un bot = une vraie course du vrai jeu (un pilote de ml/paquet/ aux commandes), rejouée telle quelle : mêmes poses, même mort, à la même seconde.
   Pour changer les bots : remplacer les fichiers du dossier. Pour passer au direct : rendre ici un pilote dont etat() lit un jeu qui tourne.
   SANS TRACE pour la route demandée : un pilote FACTICE (tout droit, meurt à une heure tirée de la graine) — la salle et le classement marchent,
   mais sa caisse ne suit pas la route. */
'use strict';
const fs=require('fs'),path=require('path');
const FORMAT='route-bots-1',DECALAGE=350; /* ms entre deux bots au départ */
let DOSSIER=path.join(__dirname,'bots'),ROUTES=null;

function alea(graine){
  let a=graine>>>0;
  return function(){ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; };
}
const r2=function(x){ return Math.round(x*100)/100; };
const fini=function(a){ return Array.isArray(a)&&a.length>=11&&a.every(function(x){ return typeof x==='number'&&isFinite(x); }); };

/* ----- le dossier des traces ----- */
/* (12/12, LES BOTS PAR CLASSE — paquet du Xeon, ml/paquet/echelle/classes.json) la classe d'une course : celle écrite par l'enregistreur (--classe), sinon devinée
   au nom du pilote (les courses d'avant : tout-public = B, expert sans main de robot = A). null : une course sans classe, bonne pour toutes. */
const CLASSES='EDCBAS';
/* (12/12) LA TABLE serveur-multi/classes-bots.json passe d'abord : le Xeon redistribue ses pilotes entre les classes à mesure qu'il les mesure ; on reclasse là, sans réenregistrer */
let TABLE=null;
function table(){ if(!TABLE){ TABLE={}; try{ const d=JSON.parse(fs.readFileSync(path.join(__dirname,'classes-bots.json'),'utf8')); for(const k in d.classes)if(CLASSES.indexOf(d.classes[k])>=0)TABLE[k]=d.classes[k]; }catch(e){} } return TABLE; }
function classeDe(b){
  const n=String(b.nom||''),T=table(); let mk='';
  for(const k in T)if(n.indexOf(k)===0&&k.length>mk.length)mk=k;
  if(mk)return T[mk];
  if(typeof b.classe==='string'&&b.classe.length===1&&CLASSES.indexOf(b.classe)>=0)return b.classe;
  if(/^(debutant|apprenti)/.test(n))return 'D'; if(/^amateur/.test(n))return 'C'; if(/^(confirme|tout-public)/.test(n))return 'B'; if(/^(avance|expert)/.test(n))return 'A';
  return null;
}
/* les courses d'une route pour une classe : celles de la classe ; à défaut celles de la classe la plus proche (la plus faible d'abord à égalité) ; à défaut toutes */
function deClasse(r,classe){
  const tous=r.bots.map(function(_,i){ return i; }),k=CLASSES.indexOf(classe);
  if(k<0)return tous;
  for(let d=0;d<CLASSES.length;d++){
    for(const kk of (d?[k-d,k+d]:[k])){ if(kk<0||kk>=CLASSES.length)continue;
      const L=tous.filter(function(i){ return r.bots[i].classe===CLASSES[kk]; }); if(L.length)return L; } }
  return tous;
}
/* (12/12) LE BOND DU PORTAIL, dans les courses déjà enregistrées : la distance e[1] bondit d'une piste entière au changement de zone, puis reste figée jusqu'à ce que
   la nouvelle piste ait été roulée d'autant (le défaut corrigé dans MULTI.pose, code/multi/multi-coeur.js). Le serveur éliminait ces bots « inactif » et les
   classait trop loin. On refait la distance pendant le palier figé, avec la vitesse e[9] (m/s), calée pour rejoindre la valeur juste à la fin du palier. */
function redresser(b){
  const E=b.e,T=b.t; let n=0;
  for(let i=1;i<E.length;i++){
    const J=E[i][1]-E[i-1][1]; if(!(J>400)||E[i][0]===E[i-1][0])continue; /* seulement AU changement de zone : dans une zone, un bond de s est un vrai raccourci du jeu (0,1 s, sans palier) */
    const F=E[i][1]; let j=i+1; while(j<E.length&&E[j][1]<=F+.05)j++;
    const cum=[0]; for(let k=i+1;k<=Math.min(j,E.length-1);k++)cum.push(cum[cum.length-1]+Math.max(0,E[k-1][9]||0)*(T[k]-T[k-1])/1000);
    const tot=cum[cum.length-1],ech=(j<E.length&&tot>1)?Math.min(3,Math.max(.33,J/tot)):1;
    for(let k=i;k<Math.min(j,E.length);k++)E[k][1]=r2(Math.min(F,F-J+cum[k-i]*ech));
    n++; i=Math.min(j,E.length)-1;
  }
  if(n)b.dist=E[E.length-1][1];
  return n;
}
function lire(dossier){
  const L=[]; let noms=[];
  try{ noms=fs.readdirSync(dossier).filter(function(n){ return /\.json$/i.test(n); }).sort(); }catch(e){ return L; }
  for(const n of noms){
    try{
      const d=JSON.parse(fs.readFileSync(path.join(dossier,n),'utf8'));
      if(!d||d.format!==FORMAT||!(d.graine>0)||typeof d.carte!=='string'||!Array.isArray(d.bots))continue;
      const bots=d.bots.filter(function(b){ return b&&Array.isArray(b.t)&&Array.isArray(b.e)&&b.t.length>=2&&b.t.length===b.e.length&&b.e.every(fini)&&b.duree>0; })
        .map(function(b){ const o={nom:String(b.nom||'bot'),classe:classeDe(b),mort:String(b.mort||'chute'),duree:+b.duree,dist:+b.dist||0,t:b.t,e:b.e}; o.redresse=redresser(o); return o; });
      if(bots.length)L.push({fichier:n,graine:d.graine>>>0,carte:d.carte,palier:Math.max(1,d.palier|0),proto:d.proto|0,jeu:d.jeu||null,piste:d.piste||null,bots:bots});
    }catch(e){ /* un fichier illisible n'arrête pas le serveur : il n'est pas proposé */ }
  }
  return L;
}
function routes(){ if(!ROUTES)ROUTES=lire(DOSSIER); return ROUTES; }
function dossier(d){ if(d){ DOSSIER=path.resolve(String(d)); ROUTES=null; } return DOSSIER; }
function recharger(){ ROUTES=null; TABLE=null; return routes().length; }

function plan(o){
  const n=o.nBots|0; let L=n>0?routes():[];
  if(o.cartes)L=L.filter(function(r){ return o.cartes.indexOf(r.carte)>=0; });
  /* (12/12, LE PALIER DE SALLE) une trace ne vaut que sur SA piste, et l'échelle d'une piste suit le palier : seules les routes enregistrées à ce palier comptent */
  const pal=Math.max(1,o.palier|0);
  L=L.filter(function(r){ return r.palier===pal; });
  if(o.voulue){ const V=L.filter(function(r){ return r.carte===o.voulue; }); if(V.length)L=V; } /* la carte demandée par l'hôte, si elle a des traces */
  if(!L.length)return {graine:o.graine,carte:o.voulue||o.carte||null,palier:pal,source:'hasard',choix:null};
  /* (12/12) o.classe : d'abord les routes qui ont des courses de CETTE classe ; les courses comptées sont alors celles de la classe (deClasse) */
  const cl=(typeof o.classe==='string'&&CLASSES.indexOf(o.classe)>=0)?o.classe:null;
  if(cl){ const C=L.filter(function(r){ return r.bots.some(function(b){ return b.classe===cl; }); }); if(C.length)L=C; }
  const nDe=function(r){ return cl?deClasse(r,cl).length:r.bots.length; };
  /* de préférence une route qui a assez de traces pour tous les bots ; sinon celle qui en a le plus (les bots en trop repartent en décalé) */
  let P=L.filter(function(r){ return nDe(r)>=n; });
  if(!P.length){ const m=Math.max.apply(null,L.map(nDe)); P=L.filter(function(r){ return nDe(r)===m; }); }
  const r=P[Math.floor(Math.random()*P.length)],choix=r.bots.map(function(_,i){ return i; });
  for(let i=choix.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)),x=choix[i]; choix[i]=choix[j]; choix[j]=x; } /* pas toujours les mêmes bots */
  /* ordre : les courses de la route, de la plus courte à la plus longue — le serveur donne les meilleures aux bots de plus haut NIVEAU (pseudos.cjs ;
     12/12 : plus à une classe tirée au hasard, tous les bots ont la classe de la salle) */
  let ordre=(cl?deClasse(r,cl):r.bots.map(function(_,i){ return i; })).sort(function(a,b){ return r.bots[a].dist-r.bots[b].dist; });
  /* (12/12, LA ZONE DE MONTÉE) o.faible : la moitié la plus faible de la classe, complétée par les meilleures courses de la classe d'en dessous */
  if(cl&&o.faible&&ordre.length>1){
    ordre=ordre.slice(0,Math.ceil(ordre.length/2));
    const k=CLASSES.indexOf(cl);
    if(k>0&&ordre.length<n){ const bas=r.bots.map(function(_,i){ return i; }).filter(function(i){ return r.bots[i].classe===CLASSES[k-1]; }).sort(function(a,b){ return r.bots[b].dist-r.bots[a].dist; }).slice(0,n-ordre.length);
      ordre=ordre.concat(bas).sort(function(a,b){ return r.bots[a].dist-r.bots[b].dist; }); }
  }
  return {graine:r.graine,carte:r.carte,palier:pal,source:'traces',choix:choix,ordre:ordre,classe:cl,classes:ordre.map(function(i){ return r.bots[i].classe; })};
}

/* ----- un bot rejoué : la pose de sa trace à l'instant t (interpolée entre deux relevés) ----- */
function rejoue(B,retard){
  let k=0; const T=B.t,E=B.e,N=T.length;
  return {source:'trace',nom:B.nom,fin:B.duree+retard,mort:B.mort,etat:function(t){
    const u=t-retard;
    if(u>=B.duree)return {mort:B.mort};
    if(u<=T[0])return {e:E[0]};
    if(u>=T[N-1])return {e:E[N-1]};
    while(k<N-2&&T[k+1]<=u)k++;
    while(k>0&&T[k]>u)k--;
    const a=E[k],b=E[k+1],f=(u-T[k])/((T[k+1]-T[k])||1);
    if(a[0]!==b[0])return {e:f<.5?a:b}; /* un portail entre les deux relevés : deux pistes, on ne mélange pas leurs positions */
    const m=function(i){ return a[i]+(b[i]-a[i])*f; };
    /* le quaternion : par le plus court chemin, puis renormé */
    const s=(a[5]*b[5]+a[6]*b[6]+a[7]*b[7]+a[8]*b[8])<0?-1:1;
    let qx=a[5]+(s*b[5]-a[5])*f,qy=a[6]+(s*b[6]-a[6])*f,qz=a[7]+(s*b[7]-a[7])*f,qw=a[8]+(s*b[8]-a[8])*f;
    const n=Math.sqrt(qx*qx+qy*qy+qz*qz+qw*qw)||1;
    return {e:[a[0],r2(m(1)),r2(m(2)),r2(m(3)),r2(m(4)),Math.round(qx/n*1000)/1000,Math.round(qy/n*1000)/1000,Math.round(qz/n*1000)/1000,Math.round(qw/n*1000)/1000,r2(m(9)),f<.5?a[10]:b[10]]};
  }};
}
function factice(o){
  const r=alea(((o.graine>>>0)^Math.imul((o.index|0)+1,2654435761))>>>0);
  const v=24+10*r(),mortA=20000+70000*r(),phase=6.283*r();
  return {source:'factice',etat:function(t){
    if(t>=mortA)return {mort:'chute'};
    const s=v*Math.max(0,t)/1000;
    return {e:[0,r2(s),r2(1.5*Math.sin(t/900+phase)),0,r2(-s),0,0,0,1,r2(v),0]};
  }};
}
function retard(i){ return ((i|0)+1)*DECALAGE; }
function pilote(o){
  const g=o.graine>>>0,pal=Math.max(1,o.palier|0),R=routes().find(function(r){ return r.graine===g&&r.carte===o.carte&&r.palier===pal; });
  if(!R)return factice(o);
  const n=R.bots.length,i=o.index|0,choix=(o.plan&&o.plan.choix&&o.plan.choix.length===n)?o.plan.choix:null;
  /* CHAQUE BOT PART UN PEU APRÈS LE PRÉCÉDENT (0,35 s), LE PREMIER 0,35 s APRÈS LE FEU. VU À L'ÉCRAN (10/12) : au départ tout le monde accélère en
     ligne droite du même point — les bots roulaient les uns dans les autres, et dans la caisse du joueur. Décalés dans le temps, ils restent
     exactement sur leur route, à la file. Plus de bots que de traces : la même course resservie est décalée elle aussi (retard()). */
  /* o.trace : la course voulue pour ce bot (son rang dans la route), quand le serveur les distribue par classe ; le décalage reste celui de son index */
  /* (2026-12-13) o.retard : l'heure de son lâcher décidée par son TEMPÉRAMENT (temperament.cjs : les parfaits d'abord, un faux départ 1,2 s plus tard) ; sinon son rang × 0,35 s */
  const ret=(typeof o.retard==='number'&&o.retard>=0&&isFinite(o.retard))?o.retard:retard(i);
  if(o.trace!=null&&o.trace>=0&&o.trace<n)return rejoue(R.bots[o.trace|0],ret);
  return rejoue(R.bots[choix?choix[i%n]:i%n],ret);
}

module.exports={classeDe:classeDe,deClasse:deClasse,plan:plan,pilote:pilote,dossier:dossier,recharger:recharger,routes:routes,FORMAT:FORMAT,DECALAGE:DECALAGE,retard:retard};
