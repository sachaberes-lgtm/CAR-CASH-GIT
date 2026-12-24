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
   (13/12/2026) LE RELAIS DE TRACES : course() + pilote à relais (plus bas) — c'est lui que le serveur utilise ; pilote() reste pour les tests et la règle stricte.
   (13/12/2026) LES TROIS SECONDES DU PORTAIL : à chaque changement de zone le bot reste figé 3 s, comme un joueur (tenirPortails, plus bas).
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
/* ===== LES TROIS SECONDES DU PORTAIL (2026-12-13, Sacha : « comme ça, il n'y a pas de jaloux, il n'y a pas un mec qui a plus de chargement qu'un autre ») =====
   Côté joueur, chaque portail tient la caisse 3 s pile sous le voile aux trois feux (MULTI.PF.DUREE, code/multi/multi-portail.js). MESURÉ dans les 5 fichiers de
   serveur-multi/bots/ (330 passages de portail) : une course enregistrée ne s'arrête JAMAIS au portail — l'enregistreur compte le temps du jeu, pas celui du
   chargement : 0,0 s figé, partout. Un bot gagnait donc 3 s sur un humain à chaque changement de zone.
   À LA LECTURE (les fichiers ne changent pas) : à chaque changement de zone, la pose d'ARRIVÉE sur la nouvelle piste est tenue PORTAIL_MS, et toute la suite de
   la course est repoussée d'autant (b.t, b.duree). b.portails garde les paliers [u0,u1[ (ms de trace ; arr : l'heure du relevé d'arrivée) : le pilote à relais les traverse à l'heure du mur,
   quelle que soit sa cadence, et ne fond jamais deux traces à cheval sur un palier (lisse).
   Une fois sur deux, le relevé du changement est « périmé » : la zone a déjà tourné, les coordonnées sont encore celles de l'ancienne piste (l'arrivée est le
   relevé suivant, à des milliers de mètres). Ce relevé-là est rendu à l'ancienne zone : le bot change de zone et de place au même instant. */
const PORTAIL_MS=3000;
function tenirPortails(b){
  const E=b.e,T=b.t,P=[]; b.portails=P;
  const ecart=function(a,c){ return Math.hypot(c[2]-a[2],c[3]-a[3],c[4]-a[4]); };
  for(let i=1;i<E.length;i++){
    if(E[i][0]===E[i-1][0])continue;
    if(i<E.length-1&&E[i+1][0]===E[i][0]){ /* le relevé périmé : tout près du précédent, très loin du suivant */
      const lim=Math.max(E[i][9]||0,E[i-1][9]||0)*1.5*(T[i]-T[i-1])/1000+7;
      if(ecart(E[i-1],E[i])<=lim&&ecart(E[i],E[i+1])>lim){ E[i]=E[i].slice(); E[i][0]=E[i-1][0]; continue; } /* l'arrivée sera vue au tour suivant */
    }
    /* entre deux pistes la pose ne se mélange pas : elle bascule à MI-CHEMIN des deux relevés (poseDe, rejoue). Le palier commence donc là, une demi-période
       avant le relevé d'arrivée, et finit 3 s plus tard : figé 3 000 ms à l'écran, ET 3 000 ms de course perdus (toute la suite repoussée d'autant) */
    const arr=T[i],demi=(T[i]-T[i-1])/2; E.splice(i+1,0,E[i].slice()); T.splice(i+1,0,arr+PORTAIL_MS-demi);
    for(let k=i+2;k<T.length;k++)T[k]+=PORTAIL_MS;
    b.duree+=PORTAIL_MS; P.push({u0:arr-demi,u1:arr+PORTAIL_MS-demi,arr:arr}); i++;
  }
  return P.length;
}
/* le palier de portail où se trouve le temps de trace u (null : la trace roule) */
function palierA(b,u){ const P=b.portails; if(P)for(let i=0;i<P.length;i++)if(u>=P[i].u0&&u<P[i].u1)return P[i]; return null; }
/* avancer de dt ms d'horloge dans la trace : à la cadence r sur la route, à l'heure du mur (×1) dans un palier de portail — un choc ou un style ne raccourcit
   ni n'allonge les 3 s */
function avancer(b,u,dt,r){
  const P=b.portails; if(!P||!P.length)return u+dt*r;
  let g=0; while(dt>0&&g++<40){
    const h=palierA(b,u);
    if(h){ const d=Math.min(dt,h.u1-u); u+=d; dt-=d; continue; }
    let u0=Infinity; for(let i=0;i<P.length;i++)if(P[i].u0>u&&P[i].u0<u0)u0=P[i].u0;
    if(u+dt*r>=u0){ dt-=(u0-u)/r; u=u0; } else { u+=dt*r; dt=0; }
  }
  return u;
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
      /* (13/12, pistes SURVIVANT 3/B12) LES COURSES EN DOUBLE : deux enregistrements identiques au mètre près (virtuose-1 = virtuose-2, intraitable-2 = redoutable-2)
         faisaient deux bots clones à 0,35 s l'un de l'autre. On garde la première : même durée, même distance, même pose à mi-course. */
      { const vus={}; for(let i=bots.length-1;i>=0;i--){ const b=bots[i],m=b.e[b.e.length>>1],cle=b.duree+'|'+Math.round(b.dist)+'|'+Math.round(m[2])+'|'+Math.round(m[4]); vus[cle]=(vus[cle]||[]).concat(i); }
        const garder=new Set(); for(const c in vus)garder.add(Math.min.apply(null,vus[c])); for(let i=bots.length-1;i>=0;i--)if(!garder.has(i))bots.splice(i,1); }
      /* une course coupée par l'enregistreur (« abandon » à la durée maximale, 240 ou 300 s pile) n'est pas une vraie mort : le relais la prolonge (piste 15) */
      bots.forEach(function(b){ b.coupe=/^(abandon|temps)$/.test(b.mort)||(b.duree%60000===0&&b.duree>=120000); tenirPortails(b); prepare(b); }); /* les 3 s des portails APRÈS le tri des doubles et des coupes : ils se jugent sur la durée du fichier */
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
  let pal=Math.max(1,o.palier|0);
  /* (13/12, B13) aucune route à ce palier (salle privée au palier 4+, ou 2-3 hors de nuages) : le palier le plus proche en dessous qui en a — le serveur bâtit
     alors la course à CE palier (plan.palier), au lieu de lâcher des bots « factices » qui roulaient tout droit dans le vide */
  if(n>0&&L.length&&!L.some(function(r){ return r.palier===pal; })){ const P=L.map(function(r){ return r.palier; }).filter(function(x){ return x<=pal; }); pal=P.length?Math.max.apply(null,P):Math.min.apply(null,L.map(function(r){ return r.palier; })); }
  L=L.filter(function(r){ return r.palier===pal; });
  if(o.voulue){ const V=L.filter(function(r){ return r.carte===o.voulue; }); if(V.length)L=V; } /* la carte demandée par l'hôte, si elle a des traces */
  if(!L.length)return {graine:o.graine,carte:o.voulue||o.carte||null,palier:pal,source:'hasard',choix:null};
  /* (12/12) o.classe : d'abord les routes qui ont des courses de CETTE classe ; les courses comptées sont alors celles de la classe (deClasse) */
  const cl=(typeof o.classe==='string'&&CLASSES.indexOf(o.classe)>=0)?o.classe:null;
  if(cl){ const C=L.filter(function(r){ return r.bots.some(function(b){ return b.classe===cl; }); }); if(C.length)L=C; }
  const nDe=function(r){ return cl?deClasse(r,cl).length:r.bots.length; };
  /* (13/12) o.longue : une course longue (B, A, S) se joue sur la route dont les traces vont le plus loin : le relais de traces y tient les bots en vie jusqu'au bout */
  if(o.longue&&L.length>1){ const loin=function(r){ return Math.max.apply(null,r.bots.map(function(b){ return b.dmax?b.dmax[b.dmax.length-1]:b.dist; })); }; const m=Math.max.apply(null,L.map(loin)); L=L.filter(function(r){ return loin(r)>=m*.97; }); }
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
    return {e:[a[0],r2(m(1)),r2(m(2)),r2(m(3)),r2(m(4)),Math.round(qx/n*1000)/1000,Math.round(qy/n*1000)/1000,Math.round(qz/n*1000)/1000,Math.round(qw/n*1000)/1000,r2(m(9)),f<.5?a[10]:b[10]].concat(a.length>11?[f<.5?a[11]:b[11]]:[])}; /* (13/12, B1) la nitro tenue e[11] : sans elle, aucun bot n'avait de flamme bleue ni de son de nitro */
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

/* ===== LE RELAIS DE TRACES (13/12/2026, pistes SURVIVANT : « des bots qui ont l'air humains », pistes 3, 4, 10, 11, 13, 15, 16, 21, B7) =====
   Avant : un bot rejouait UNE course enregistrée, du feu à sa mort, à la seconde près. D'où les tells : deux bots clones, quatre bots qui tombent de la même
   tour à la même seconde, la file indienne au départ, et des classes A/S où tous les bots meurent seuls bien avant le couperet.
   Maintenant le serveur tient une COURSE DE BOTS (course()) et chaque bot un PILOTE À RELAIS :
     · il part après SON temps de réaction (0,15 à 1,5 s, parfois raté, parfois AFK quelques secondes), jamais deux à moins de 0,25 s ;
     · il lit sa trace à SA cadence (×0,97 à 1,03 selon son style) ; un choc le fait ralentir un instant (secoue) ;
     · quand sa trace va finir (mort ou coupure de l'enregistreur), il ENCHAÎNE sur une autre trace de la même route, au relevé de même zone dont la distance,
       la vitesse et la place sont les plus proches, en fondant les deux poses pendant 1 s : il continue sans coupure visible ;
     · il ne meurt « tout seul » que si le serveur le veut (sa chute prévue, chuteA) ET l'autorise (autorise(heure) : jamais deux morts à moins de 6 s,
       ni contre un couperet) ; il meurt alors sur la VRAIE fin d'une trace (on le voit tomber). Plus de trace qui couvre sa distance : il meurt là aussi.
   Toutes les traces d'une route roulent sur la même piste (même graine) : la distance e[1] et les positions sont comparables d'une trace à l'autre. */
const FONDU=1000,MARGE_CHUTE=3000,MARGE_COUPE=400;
const bas=function(L,x){ let a=0,b=L.length-1; if(b<0||L[b]<x)return -1; while(a<b){ const m=(a+b)>>1; if(L[m]<x)a=m+1; else b=m; } return a; };
function prepare(b){ /* la distance « au plus loin » de chaque relevé (une recherche par distance la veut croissante) */
  const D=new Array(b.e.length); let m=-Infinity; for(let i=0;i<b.e.length;i++){ m=Math.max(m,b.e[i][1]); D[i]=m; } b.dmax=D; b.marge=b.coupe?MARGE_COUPE:MARGE_CHUTE; return b;
}
/* la pose d'une trace au temps u (ms de trace) : comme rejoue(), nitro comprise */
function poseDe(b,u){
  const T=b.t,E=b.e,N=T.length;
  if(u<=T[0])return E[0].slice(); if(u>=T[N-1])return E[N-1].slice();
  let a=0,z=N-1; while(z-a>1){ const m=(a+z)>>1; if(T[m]<=u)a=m; else z=m; }
  const A=E[a],B=E[a+1],f=(u-T[a])/((T[a+1]-T[a])||1);
  if(A[0]!==B[0])return (f<.5?A:B).slice();
  /* un saut DANS la trace (le portail dont la zone change un relevé avant les coordonnées, une chute rattrapée) : on ne fait pas glisser la caisse à travers le ciel */
  return entre(A,B,f,T[a+1]-T[a]);
}
/* (24/12/2026) entre deux poses d'un même bot, f de 0 à 1 ; dt (ms) : l'écart entre elles, pour reconnaître un saut (66 ms sans lui) */
/* (24/12/2026, équipe survivant) LE VOL RAPIDE N'EST PAS UN SAUT. La vitesse d'une pose, e[9], n'est EN VOL que la vitesse à plat (vKmh du jeu) : un bot qui plonge ou qui monte à
   280 m/s annonce 0 à 60 m/s. Il passait pour une téléportation : figé 0,1 s puis 19 à 60 m plus loin, plusieurs fois de suite. MESURÉ sur les 139 courses enregistrées : les 205 « sauts »
   trouvés sont TOUS de vrais vols (la même allure juste avant ou juste après), aucun n'est une téléportation ; la plus grande vitesse en vol est de 730 m/s. */
const VOL_MAX=900; /* m/s : entre deux poses en vol, un saut seulement au-delà */
function entre(A,B,f,dt){
  if(A[0]!==B[0])return (f<.5?A:B).slice();
  const v=Math.max(Math.max(A[9]||0,B[9]||0)*1.5+40,A[10]&&B[10]?VOL_MAX:0); if(Math.hypot(B[2]-A[2],B[3]-A[3],B[4]-A[4])>v*(dt||66)/1000+3)return (f<.5?A:B).slice();
  return melange(A,B,f);
}
function melange(A,B,f){ /* deux poses de la même zone, f de 0 (A) à 1 (B) ; le quaternion par le plus court chemin, renormé */
  if(A[0]!==B[0])return (f<.5?A:B).slice();
  const m=function(i){ return r2(A[i]+(B[i]-A[i])*f); };
  const s=(A[5]*B[5]+A[6]*B[6]+A[7]*B[7]+A[8]*B[8])<0?-1:1;
  let qx=A[5]+(s*B[5]-A[5])*f,qy=A[6]+(s*B[6]-A[6])*f,qz=A[7]+(s*B[7]-A[7])*f,qw=A[8]+(s*B[8]-A[8])*f; const n=Math.sqrt(qx*qx+qy*qy+qz*qz+qw*qw)||1;
  const o=[A[0],m(1),m(2),m(3),m(4),Math.round(qx/n*1000)/1000,Math.round(qy/n*1000)/1000,Math.round(qz/n*1000)/1000,Math.round(qw/n*1000)/1000,m(9),f<.5?A[10]:B[10]];
  if(A.length>11||B.length>11)o.push(f<.5?(A[11]||0):(B[11]||0));
  return o;
}
/* course({graine,carte,palier,classe,autorise(tcMort,id)}) : la course de bots d'une salle, ou null si la route n'a pas de traces */
/* la trace roule-t-elle sans saut (portail, chute rattrapée, raccourci du jeu) entre u et u+FONDU ? */
function lisse(b,u){
  const T=b.t; let i=0; while(i<T.length-1&&T[i+1]<=u)i++;
  if(b.portails)for(const h of b.portails)if(h.u0<=u+FONDU*1.25+250&&h.u1>u-250)return false; /* (13/12) les 3 s d'un portail : ni fondu ni relais dedans, on y resterait deux fois */
  for(;i<T.length-1&&T[i]<=u+FONDU*1.25+250;i++){ const a=b.e[i],c=b.e[i+1]; if(a[0]!==c[0])return false; const dt=(T[i+1]-T[i])/1000,v=Math.max(a[9]||0,c[9]||0)*1.5+40;
    if(Math.abs(c[1]-a[1])>v*dt+3||Math.hypot(c[2]-a[2],c[3]-a[3],c[4]-a[4])>v*dt+3)return false; }
  return true;
}
function course(o){
  const g=o.graine>>>0,pal=Math.max(1,o.palier|0),R=routes().find(function(r){ return r.graine===g&&r.carte===o.carte&&r.palier===pal; });
  if(!R)return null;
  const cl=(typeof o.classe==='string'&&CLASSES.indexOf(o.classe)>=0)?o.classe:null,k0=cl?CLASSES.indexOf(cl):2;
  const autorise=typeof o.autorise==='function'?o.autorise:function(){ return true; };
  const C={route:R,pilotes:[],relais:0,morts:[]};
  /* les candidats d'un relais : toute trace de la route, celles de la classe d'abord (pénalité par cran d'écart) */
  const ecart=function(b){ const k=CLASSES.indexOf(b.classe); return k<0?1.5:Math.abs(k-k0); };
  C.relayer=function(P,b,u,pose,veutMourir){
    const z=pose[0],d=pose[1],v=pose[9]; let best=null,bs=Infinity;
    for(const b2 of R.bots){
      if(b2===b)continue;
      const k=bas(b2.dmax,d); if(k<0||k>=b2.e.length-1)continue;
      const e2=b2.e[k]; if(e2[0]!==z||Math.abs(e2[1]-d)>12)continue;
      const u2=b2.t[k],reste=b2.duree-u2; if(reste<FONDU+b2.marge+2500)continue;
      if(!lisse(b2,u2))continue; /* un portail, un rattrapage ou un raccourci pendant le fondu : on ne mélange pas deux pistes */
      let clone=false; for(const Q of C.pilotes){ if(Q===P||Q.mort)continue; const s=Q.seg; if((s.b===b2&&Math.abs(s.u-u2)<2500)||(Q.fondu&&Q.fondu.b===b2&&Math.abs(Q.fondu.u-u2)<2500)){ clone=true; break; } }
      if(clone)continue;
      const dl=Math.hypot(e2[2]-pose[2],e2[3]-pose[3],e2[4]-pose[4]); if(dl>10)continue; /* même distance mais pas au même endroit (un raccourci, une sortie de route) : non */
      let sc=Math.abs((e2[9]||0)-(v||0))*.6+dl*.8+ecart(b2)*6+Math.random()*3;
      if(veutMourir)sc+=(!b2.coupe&&reste<26000?-8:4)+reste/8000; else sc-=Math.min(reste,90000)/9000;
      if(sc<bs){ bs=sc; best={b:b2,u:u2}; }
    }
    if(best)C.relais++;
    return best;
  };
  /* pilote({id, trace, retard, cadence, chuteA, style}) : trace = l'index de sa course de départ dans la route */
  C.pilote=function(p){
    const b0=R.bots[Math.max(0,Math.min(R.bots.length-1,p.trace|0))];
    const P={source:'relais',nom:b0.nom,id:p.id,seg:{b:b0,u:b0.t[0]},fondu:null,mort:null,mourant:false,retard:Math.max(0,+p.retard||0),cadence:+p.cadence||1,chuteA:p.chuteA==null?Infinity:+p.chuteA,
      style:p.style||'normal',sec:null,tcA:null,nRelais:0};
    P.secoue=function(tc,ms,f){ P.sec={fin:tc+ms,f:f}; }; /* (piste 10) un choc : le bot lève le pied sur sa ligne un instant */
    P.etat=function(tc){
      if(P.mort)return {mort:P.mort};
      if(tc<P.retard){ P.tcA=tc; return {e:poseDe(P.seg.b,P.seg.b.t[0])}; }
      const dt=P.tcA==null||tc<P.tcA?0:Math.min(500,tc-Math.max(P.tcA,P.retard)); P.tcA=tc;
      const r=P.cadence*(P.sec&&tc<P.sec.fin?P.sec.f:1);
      P.seg.u=avancer(P.seg.b,P.seg.u,dt,r); if(P.fondu)P.fondu.u=avancer(P.fondu.b,P.fondu.u,dt,r); /* (13/12) les 3 s d'un portail passent à l'heure du mur */
      let b=P.seg.b;
      if(P.fondu&&tc-P.fondu.tc0>=FONDU){ P.seg={b:P.fondu.b,u:P.fondu.u}; P.fondu=null; b=P.seg.b; }
      /* LA DÉCISION, dans les 12 dernières secondes utiles de la trace : mourir ici (c'est l'heure, et le serveur l'autorise), sinon enchaîner dès qu'une
         autre trace passe au même endroit (≤ 10 m, à la même distance) ; à 3 s de la chute (la voiture quitte déjà la route) plus de choix : il finit sur la sienne */
      if(!P.fondu&&!P.mourant&&P.seg.u>=b.duree-12000-FONDU){
        const tcMort=tc+(b.duree-P.seg.u)/Math.max(.3,r),veut=tc>=P.chuteA-4000&&!b.coupe,dernier=P.seg.u>=b.duree-b.marge-FONDU;
        if(veut&&autorise(tcMort,P.id)){ P.mourant=true; C.morts.push(tcMort); }
        else if(lisse(b,P.seg.u)&&(P.essai=(P.essai|0)+1)%2===0||dernier){
          const x=lisse(b,P.seg.u)?C.relayer(P,b,P.seg.u,poseDe(b,P.seg.u),tc>=P.chuteA-4000):null;
          if(x){ P.fondu={b:x.b,u:x.u,tc0:tc,u0:x.u,ua0:P.seg.u}; P.nRelais++; }
          else if(dernier){ P.mourant=true; P.force=true; C.morts.push(tcMort); } /* plus aucune trace ne passe par là : il finit sur la sienne */
        }
      }
      if(!P.fondu&&P.seg.u>=b.duree){ P.mort=b.coupe?'abandon':b.mort; return {mort:P.mort}; }
      let e=poseDe(b,P.seg.u);
      P.portail=!!palierA(b,P.seg.u); /* (13/12) il attend ses 3 s à l'entrée de la nouvelle piste */
      if(P.fondu){ const w=Math.min(1,(tc-P.fondu.tc0)/FONDU),s=w*w*(3-2*w),e2=poseDe(P.fondu.b,P.fondu.u); e=s<1?melange(e,e2,s):e2; }
      if(r!==1&&e[9])e[9]=r2(e[9]*r);
      return {e:e};
    };
    C.pilotes.push(P);
    return P;
  };
  return C;
}

module.exports={course:course,poseDe:poseDe,entre:entre,FONDU:FONDU,PORTAIL_MS:PORTAIL_MS,classeDe:classeDe,deClasse:deClasse,plan:plan,pilote:pilote,dossier:dossier,recharger:recharger,routes:routes,FORMAT:FORMAT,DECALAGE:DECALAGE,retard:retard};
