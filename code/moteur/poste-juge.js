/* ===== LE JUGE DU RÉGIME DE L'ORDINATEUR (2026-11-10, Sacha : « pas de latence peu importe l'ordi, ça doit s'adapter en fonction de chaque ordi ») =====
   Le RÉGIME du poste (POSTE, rendu/soleil-planete.js : 3 MAX · 2 ALLÉGÉ · 1 LÉGER · 0 MINIMUM) se choisit au chargement ; ici, la COURSE le juge, une fois par seconde, « au calme »
   (ni reconstruction de zone, ni retour d'onglet, ni 30 Hz imposé par le navigateur) :
     · MAL  : à bout de leviers (calé sur 30, ou l'échelle QL à son plancher net) et la médiane des images toujours en retard (> 24 ms ; calé : plus de la moitié des images ratent même le 30).
     · CALÉ : la seconde s'est jouée à 30 i/s (la cadence stable).
     · BIEN : ni calé, ni baissé (l'échelle à son cran de départ), 9 images sur 10 à l'heure, et moins de 7 ms de travail du processeur par image.
   20 s de MAL (et 40 % de la course), ou une course de 45 s calée la moitié du temps → un régime PLUS BAS — à la 2e course lente (voir posteBaisse) —, écrit tout de suite (`localStorage.cashcarPoste`), appliqué à la prochaine visite :
   60 i/s dans un régime plus léger valent mieux que 30 au maximum (« fluidité d'abord »). Le régime quitté devient un MUR : 1 jour au 1er échec (l'ordi était peut-être occupé ailleurs ce jour-là), puis 2, 4, 8, 14 jours s'il échoue encore.
   Une course d'au moins 60 s jugées, BIEN à 80 % et calée moins de 10 % → un régime PLUS HAUT à la prochaine visite, sauf vers un mur. Le rendu logiciel reste au MINIMUM ; IMAGE = HAUTE et `?poste=N` ne
   sont jamais jugés. En fin de course, le cran moyen de l'échelle est retenu : la course suivante en repart (POSTE.k0).
   `posteCadOk` : sur l'ordi au palier 2, la cadence stable n'entre qu'en DERNIER — l'échelle QL d'abord (elle peut rendre le 60), sauf si c'est le processeur qui bute (> 12 ms de travail par image :
   baisser la résolution n'y changerait rien) ou si un cran de résolution vient de ne rien rapporter (le plafond de l'échelle). */
const PJ={t:0,t0:0,crs:false,sec:0,mal:0,bien:0,cad:0,kS:0,gT:0,fait:0,averti:false,pq:''};
function posteCadOk(now){ if(!POSTE.auto||PAL.n<2||qHaute())return true;
  const b=qlBornes();return QL.k>=b.kNet||CAD.w>12||!!(QL.plafT&&now-QL.plafT<45000&&QL.k>=QL.plafK);}
function posteChange(d,pq){ const r=Math.max(0,Math.min(3,POSTE.r+d));if(r===POSTE.r)return;
  const o={r:r,src:'mesure',de:POSTE.r,pq:pq,av:0};if(d<0){const a=posteLit(),m=a&&a.mur;o.mur={r:POSTE.r,t:Date.now(),n:(m&&m.r===POSTE.r?(m.n|0):0)+1};}
  posteEcrit(o);PJ.fait=d;PJ.pq=pq;
  try{window.__ccNote&&window.__ccNote('poste','régime '+POSTE.r+' → '+r+' à la prochaine visite : '+pq);}catch(e){}}
/* DEUX COURSES LENTES POUR BAISSER : la 1re ne laisse qu'un AVERTISSEMENT (`av` = régime + 1) — l'ordi était peut-être occupé ailleurs (une mise à jour, un autre programme) ; la 2e baisse.
   Une course qui se passe bien entre-temps efface l'avertissement. Pendant ce temps l'échelle QL et la cadence stable tiennent la course. */
function posteBaisse(pq){ const a=posteLit();
  if(!(a&&a.av===POSTE.r+1)&&!(PCP.on&&POSTE.banc>=POSTE_BANC[0])){ /* (2026-12-24) le banc du chargement disait déjà ce processeur lent : une seule course suffit */posteEcrit({av:POSTE.r+1});PJ.averti=true;PJ.pq='averti : '+pq;return;}
  posteChange(-1,pq);}
function posteJugeable(){return POSTE.auto&&POSTE.src!=='?poste'&&!qHaute();}
function posteFin(){ /* la course vient de finir */
  if(!posteJugeable()||PJ.sec<15)return;
  if(!PCP.on)try{posteEcrit({k:Math.max(0,Math.min(qlBornes().kNet,Math.round(PJ.kS/PJ.sec))),kr:PJ.fait?-1:POSTE.r});}catch(e){}
  const bonne=PJ.cad<=PJ.sec*.1&&PJ.bien>=PJ.sec*.8;
  if(bonne&&PJ.sec>=30&&!PJ.averti){const a0=posteLit();if(a0&&a0.av)posteEcrit({av:0});}
  if(PJ.fait||POSTE.r>=3||POSTE.logiciel||PJ.sec<60||!bonne)return;
  if(PCP.on&&!(PJ.gT&&QLR.vraiT>PJ.gT&&pcCout(PJ.gT,{w:CAD.w,moy:16.7}).gpu<8))return; /* (2026-12-24) un régime plus haut coûte environ deux fois plus à la carte (mesuré) : il faut une marge VUE, pas seulement 60 images/s */
  const a=posteLit(),m=a&&a.mur;if(m&&m.r===POSTE.r+1&&Date.now()-m.t<Math.min(14,Math.pow(2,(m.n||1)-1))*864e5)return;
  posteChange(1,'une course de '+PJ.sec+' s avec de la marge');}
function posteJuge(now){ /* appelé par cadFin à chaque image ; ne travaille qu'une fois par seconde */
  if(PCP.on)pcPilote(now); /* (2026-12-24) LE PILOTE DE L'ORDINATEUR, plus bas */
  if(now-PJ.t<1000)return;PJ.t=now;
  const enCourse=started&&running&&!gameOver&&!garageOn;
  if(!enCourse){if(PJ.crs){PJ.crs=false;posteFin();}return;}
  if(paused||(PCP.on&&PCP.d>700&&!POSTE.logiciel))return; /* (2026-12-25) la page freinée par le navigateur à une image par seconde : voir pcPilote */
  if(!PJ.crs){PJ.crs=true;PJ.t0=now;PJ.sec=PJ.mal=PJ.bien=PJ.cad=PJ.kS=PJ.gT=0;PJ.averti=false;}
  if(!CAD.calme||now-PJ.t0<15000||now-PCP.creux<15000)return; /* les 15 premières secondes, et celles qui suivent une absence (pcAbsent), ne comptent pas : après un changement de régime, les programmes de la carte graphique se recompilent (des à-coups qui ne disent rien du poste) */
  const b=qlBornes(),pc9=pcActif();PJ.sec++;PJ.kS+=QL.k;if(CAD.on&&(!pc9||PCP.proc))PJ.cad++; /* (2026-12-24) sous le pilote : 30 régulières parce que la CARTE bute ne condamnent pas le régime, un contenu plus léger ne rendrait pas 60 ; parce que le PROCESSEUR bute, si */
  if(pc9?PCP.bout||(CAD.on&&!PCP.proc&&!PCP.autre&&QL.k>=b.kNet):(CAD.on||QL.k>=b.kNet)&&QLR.p50>(CAD.on?21:24))PJ.mal++; /* sous le pilote : à bout de leviers, ou 30 images/s ET une image sous 64 % — un régime plus léger rendra les deux */
  else if(!CAD.on&&QL.k<=PAL.b('qlMin',0)&&QLR.p90<17.8&&CAD.w<7){PJ.bien++;if(pc9&&POSTE.r<3&&!PJ.gT&&PJ.bien>=30){PJ.gT=now;qlSondeArme();}} /* une sonde, une fois par course, pour connaître cette marge */
  if(PJ.fait||PJ.averti||POSTE.r<=0||!posteJugeable())return;
  if(PJ.mal>=20&&PJ.mal>=PJ.sec*.4)posteBaisse(PJ.mal+' s en retard sur '+PJ.sec+' s, à bout de leviers');
  else if(PJ.sec>=45&&PJ.cad>=PJ.sec*.5)posteBaisse('calé sur 30 i/s '+PJ.cad+' s sur '+PJ.sec);}
/* ===== LE PILOTE DE L'ORDINATEUR — PCP (2026-12-24, Sacha : « ça booste le jeu dans les plus belles performances possibles, aucun lag ») =====
   LE TROU : en course, l'échelle QL attendait 5 s, descendait d'un ou deux crans toutes les 1,1 s en commençant par cinq crans d'effets qui ne rapportent presque rien (MESURÉ, puce Intel P530, nuages, 1920×1080 : 24 → 21 ms),
   puis 3,3 s après chaque cran de résolution, et la cadence n'entrait qu'au bout : 24 s avant la première image fluide. Une carte à 25 ms par image, que l'écran synchronise à 33 ms PILE, passait pour « un écran bridé à 30 » et
   n'était jamais aidée ; un écran à 144 Hz se calait sur 30 alors que le jeu y faisait 65 images/s.
   LA RÈGLE. Tant que les images arrivent à l'heure : RIEN — ni sonde, ni appel à la carte, seulement une moyenne quatre fois par seconde. En retard depuis 0,6 s, LA SONDE (cinq images ; sans attente là où la puce a un
   chronomètre) dit qui bute ; on lit la deuxième plus rapide des cinq : un à-coup ne compte jamais pour une faiblesse.
     · NOS COÛTS TIENNENT dans la cadence : ce n'est pas nous. Des intervalles réguliers = l'ÉCRAN bride (économie d'énergie, 50 Hz) : c'est lui la mesure, rien ne bouge. Irréguliers = des programmes qui se compilent, un
       autre programme : on attend 3,5 à 5 s (et la fin des 4 premières secondes) avant de prendre la cadence régulière. L'IMAGE N'EST JAMAIS TOUCHÉE pour ça.
     · LE PROCESSEUR : la résolution n'y changerait rien. La cadence régulière, l'image entière.
     · LA CARTE : son coût suit les pixels, coût = pente × (c + Mpx). On va DROIT au premier cran qui tient 60 images/s ; s'il faut descendre sous 64 % de la définition, à la cadence régulière la plus rapide qui tient, avec la
       plus belle image qui y tient. La deuxième correction connaît la pente vraie de cette carte (deux points mesurés) et ce que les autres programmes lui prennent.
   REMONTER : la sonde après 8 s sans changement et 6 s à l'heure (12 s si un autre programme gênait, 20 si le processeur butait), puis de plus en plus rarement. On ne remonte que vers un cran qui laisserait 23 % de marge MAINTENANT et
   qui aurait tenu au pire moment vu sur cette carte du jeu (`pire` ; ou 40 % de marge), la page comprise (elle se compose sur la même carte, 4 à 5 ms que notre chronomètre ne compte pas), alors qu'on ne descend que passé la limite : entre les deux rien ne bouge. Une remontée qui rate dans les 20 s est défaite, et la résolution ne remonte
   plus de la course : UN aller-retour au plus. Une cadence régulière prise à cause d'un gêneur (un programme voisin, des programmes qui se compilent au départ : `v60`) n'est pas un plafond : au calme, 60 s'essaie au cran qui le tient. Un gêneur se reconnaît à la sonde : la carte met deux fois plus de temps que cette puce n'en met seule (`POSTE.ref`) ; quand il s'en va, 60 revient en 5 s.
   LA PREMIÈRE FOIS sur une carte du jeu : l'image se devine. La vitesse de la puce (`m` : mesurée au chargement, puis corrigée par chaque sonde en course) × le poids de cette carte (PC_POIDS) donne le cran et la cadence qui
   tiendront ; ils se posent sous la transition, et la sonde vérifie dans les deux secondes. Une carte graphique forte n'est ni mesurée ni devinée : elle part au maximum.
   LA CADENCE RÉGULIÈRE est un multiple entier de l'écran : 30 images/s à 60 Hz, mais 48 ou 36 à 144 Hz, 40 à 120 Hz, 37 à 75 Hz.
   UN RÉGLAGE PAR CARTE DU JEU : une image de Jade coûte quatre fois celle des nuages. Ce qui a tenu 8 s est retenu pour cette carte, ce régime et cette puce (`cashcarPoste.cartes` : [Mpx, ms, cran d'effets, pire coût, courses sans remontée]) et reposé dès
   la première image, au départ comme au passage d'un portail. Ce qu'un autre programme a imposé n'est pas retenu, sauf deux courses de suite : la suivante part alors calée, et essaie 60 plus loin.
   IMAGE = HAUTE : le pilote dort (jamais baissé). `?sans=detectpc` = l'échelle et la cadence d'avant. `dbgPoste().pilote` : l'état et le journal. Banc sans navigateur : outils/banc-pc/pilote.cjs. */
const PCP={on:POSTE_NEUF&&POSTE.auto,I:new Float32Array(160),W:new Float32Array(160),T:new Float64Array(160),L:new Float32Array(160),M:new Float32Array(160),i:0,n:0, /* l'anneau des images : intervalle, travail, instant */
  vu:0,t:0,sauf:0,crs:false,t0:0,cT:0,V:1000/60,bride:0,retT:0,okT:0,mT:0,arm:0,sT:0,sD:8000,rienT:-1e9,rienD:1000, /* la carte du jeu a commencé ; l'écran, sa bride ; en retard / à l'heure depuis ; dernier changement ; sonde en route ; sonde de marge ; sonde sans remède */
  c:.6,fixe:false,O:0,pt:null,pire:0,pireT:0,ess:null,mont:0,clos:false,reste:0,d:0,legT:0,page:0,creux:-1e9,sain:false,prem:0,proc:false,autre:false,v60:0,bout:false,neuve:false,murT:-1e9,murD:30000,carte:null,vues:0,perF:0,
  m:POSTE.vit||0, /* la vitesse de la puce : ms par (0,6 + Mpx) de la carte des nuages au MAX ; 0 = inconnue (carte forte, jamais mesurée) */sondes:0,C:null,
  au:(function(){const a=POSTE.appris;return a&&a.au&&a.au.n?a.au:{n:0,per:0};})(), /* des courses d'affilée finies calées par un autre programme : à partir de deux, la suivante part calée */
  E:(function(){const a=POSTE.appris;return a&&a.mr===POSTE.r&&a.cartes&&typeof a.cartes==='object'?Object.assign({},a.cartes):{};})(),J:[],Q:[]}; /* J : le journal des changements ; Q : les fois où il a regardé sans rien changer */
const PC_POIDS={nuages:1,espace:1,ville:1.1,crypto:1.15,grotte:1.2,canyon:1.3,jade:2.4}; /* ce que coûte une image à la carte graphique, en parts des nuages (MESURÉ le 24/12/2026, FirePro W4100, 1920×1080, crans 5 et 7) ; une carte du jeu absente d'ici : 1,2 */
if(PCP.on&&POSTE.r<3&&(POSTE.vit||POSTE.faible))try{LOUPE.force=0;}catch(e){} /* la LOUPE (rendu/loupe-caisse.js) repeint la toile à la taille de l'écran à chaque image : sur un écran dense, 4 à 8 Mpx de plus pour une puce qui n'en tient déjà pas un et demi */
function pcPoids(c){return (PC_POIDS[c]||1.2)*[.65,.7,.8,1][POSTE.r];} /* et ce que coûte un pixel à chaque régime, en parts du MAX */
function pcActif(){return PCP.on&&!qHaute();}
function pcModeste(){return !!(POSTE.vit||POSTE.r<3);} /* une carte mesurée ou classée modeste ; une carte forte n'est jamais mesurée, et rien de ce qui suit ne la concerne */
/* la période de l'écran, même quand le jeu rame (cadSaute, toutes les 90 images d'écran, a triée) : la médiane si presque toutes arrivent à l'heure ; sinon le paquet des plus courtes, s'il est serré */
function pcEcranLit(a){const p=a[9],m=a[45],v=m<1.35*p?m:a[14]-a[4]<=Math.max(1.05,.12*p)?p:0;if(v>2.6&&v<PCP.V-.2)PCP.V=v;}
function pcPage(){return pcModeste()?Math.min(10,.45*PCP.m):0;} /* ce que la page elle-même (la toile posée à l'écran, le HUD) prend à une carte modeste, et que notre chronomètre ne compte pas. MESURÉ le 25/12 : FirePro W4100 4 à 5 ms, puce Intel P530 seule 5 à 10 ms */
function pcImage(){return Math.max(1000/60,PCP.bride);} /* la durée d'image quand rien n'est calé */
function pcBase(){return CAD.on?CAD.per:pcImage();} /* la durée d'image visée */
function pcMpx(d){return innerWidth*innerHeight*d*d/1e6;}
function pcCle(){const c=LVL.cur;return c?c.carte||c.id||'':'';} /* la carte du jeu qu'on roule */
function pcCadences(){const V=PCP.V,L=[];for(let n=2;n<13;n++){const p=n*V;if(p>=19.9&&p<=35)L.push(p);}return L.length?L:[1000/30];} /* les cadences régulières de cet écran, de la plus rapide à la plus lente */
function pcProche(p){return p>0?pcCadences().reduce(function(a,q){return Math.abs(q-p)<Math.abs(a-p)?q:a;}):0;}
function pcCrans(b){const L=[];for(let k=PAL.b('qlMin',0);k<=b.kMax;k=!k&&pcLissePeut()&&!LISSE_LEG?1:k<QL.N_EFF?QL.N_EFF:k+1)L.push(k);return L;} /* les crans d'effets se prennent en bloc : un par un ils ne rapportent que 1,4 % chacun ; au MAX, le cran 1 = l'image entière sans le lissage temporel (sous le MAX, le lissage reste à tous les crans : LISSE_LEG) */
function pcCranDe(e){return e[0]>0&&!POSTE.fixe?posteCran(e[0]):e[2]|0;}
function pcLit(now,jeune){ /* la dernière seconde (8 images au moins, 2 s au plus ; 6 images si le jeu se traîne) : la moyenne sans les images les plus longues (un pic isolé ne compte pas), la médiane, la régularité, la part d'images en retard, le travail */
  const P=PCP,L=P.L,M=P.M,lim=1.4*pcBase();let n=0,tard=0;
  for(let j=1;j<=P.n;j++){const q=(P.i-j+160)%160,a=now-P.T[q];if((a>1000&&n>=8)||(a>2000&&n>=6))break;M[n]=P.W[q];L[n++]=P.I[q];if(P.I[q]>lim)tard++;}
  if(n<6)return null;const v=L.subarray(0,n).sort(),x=M.subarray(0,n).sort(),m=n-Math.max(1,(n*(jeune?.25:.1))|0);let s=0;for(let j=0;j<m;j++)s+=v[j]; /* les 4 premières secondes d'une carte : le quart le plus long est écarté (les programmes qui se compilent) */
  return {n:n,moy:s/m,med:v[n>>1],ecart:v[(n*.75)|0]-v[(n*.25)|0],tard:tard/n,w:x[n>>1]};}
function pcSonde(now){PCP.arm=now;PCP.sondes++;qlSondeArme();}
function pcCout(arm,S){ /* ce qu'a dit la sonde, en ms : le processeur et la carte, la deuxième plus rapide des cinq images */
  const n=QLR.vraiT>arm&&QLR.dern?QLR.dern.length:0;if(!n)return {cpu:S.w,gpu:Math.max(0,S.moy-S.w*.5-8)}; /* aucune réponse en 2,5 s : la carte est noyée, on s'en remet aux intervalles */
  const bas=function(v){v.sort(function(x,y){return x-y;});return v[Math.min(1,v.length-1)];};
  if(QLT.ok&&QLR.cg&&QLR.cg.length>=n){const a=QLR.cg.slice(-n);return {cpu:bas(a.map(function(x){return x[0];})),gpu:bas(a.map(function(x){return x[1];}))};}
  return {cpu:S.w,gpu:Math.max(0,bas(QLR.dern.slice())-.5*S.w)};} /* sans chronomètre (Firefox, Safari) : du début de l'image à la fin de la carte, qui travaille en partie en même temps que le processeur */
function pcLissePeut(){return typeof LISSE!=='undefined'&&!!LISSE.permis;}
function pcLisse(k){return pcLissePeut()&&(LISSE_LEG||k<1);} /* LE LISSAGE TEMPOREL (rendu/lissage-temporel.js, au MAX seulement ; une passe plein écran) saute LE PREMIER, seul (cran 1), avant les effets et avant le moindre pixel ; le FXAA reprend sa place. Il revient avec le cran 0, donc comme tout ce qui remonte : marge durable, un essai, jamais de va-et-vient (l'allumer ou l'éteindre réalloue la cible de la 3D) */
function pcEffet(k){return (k>=qlBornes().kMax?.86:k>=5?.93:1-.014*k)*(pcLissePeut()&&!pcLisse(k)?.88:1);} /* ce que rapportent les cinq crans d'effets (mesuré : 6 à 14 % à eux tous), puis le halo, puis le lissage */
function pcPart(k,b){return pcEffet(k)/pcEffet(QL.k)*(PCP.c+pcMpx(Math.min(qlDpr(k,b),devicePixelRatio)))/(PCP.c+pcMpx(curDPR));} /* le coût du cran k, en part de celui du cran posé */
function pcPrevoit(gpu,k,b,dur){const r=pcPart(k,b);return gpu*r+PCP.O*(dur||PCP.fixe?1:Math.min(1,r));} /* ce que les autres prennent suit nos pixels (une carte partagée) ou non (dur : on ne parie pas dessus) */
function pcChoisit(C,S,per,b){ /* la plus belle image qui tient : la cadence la plus rapide d'abord, puis le cran le plus haut ; à la cadence qui vient d'échouer, seulement plus léger */
  const P=PCP,L=pcCadences(),K=pcCrans(b),fin=L[L.length-1],T0=per?L.filter(function(p){return p>=per-.5;}):P.pt&&P.pt.per===0&&S.med>.93*P.pt.med?L:[0].concat(L); /* 60 vient d'être essayé avec moins de pixels et les intervalles n'ont pas raccourci : on n'insiste pas */
  for(const p of T0){const T=p||pcBase();if(C.cpu>T*.9&&p!==fin)continue;
    for(const k of K)if(!(p===per&&k<=QL.k)&&k<=(p===fin?b.kMax:b.kNet)&&pcPrevoit(C.gpu,k,b,!p)<=T*.85)return {k:k<QL.k&&QL.k-k<2?QL.k:k,per:p};}
  return {k:b.kMax,per:fin};}
function pcPose(now,k,per,pq){const P=PCP,p0=CAD.on?CAD.per:0;
  if(Math.abs(per-p0)>.5){if(!per){cadPose(false,now);CAD.per=1000/30;}else{CAD.per=per;if(CAD.on){CAD.der=now;QLR.i=QLR.n=0;}else cadPose(true,now,'pilote');}}
  if(pcLissePeut())LISSE.coupe=pcLisse(k)?0:1;if(k!==QL.k)qlPose(k);
  P.mT=now;P.sauf=now+350;P.n=0;P.retT=P.okT=P.arm=0;P.bout=false;P.sD=8000;P.rienD=1000;P.J.push([+((now-P.t0)/1000).toFixed(1),pq,QL.k,+curDPR.toFixed(2),CAD.on?Math.round(CAD.per):0]);if(P.J.length>24)P.J.shift();}
function pcDevine(c){ /* { k, per } : ce que la puce tiendra sur cette carte du jeu, ou null */
  const P=PCP,b=qlBornes(),K=pcCrans(b),L=pcCadences(),fin=L[L.length-1],T6=pcImage(),M=P.m*pcPoids(c),n=function(k){return M*(.6+pcMpx(Math.min(qlDpr(k,b),devicePixelRatio)))*pcEffet(k);};if(!(M>0))return null;
  const dep=PAL.b('cadenceDepart',0)?pcProche(1000/30):0;if(!dep&&n(K[0])<=T6*1.03)return {k:K[0],per:0}; /* à la limite, on part au maximum : il ne faut rien retirer à une machine qui tient */
  for(const p of dep?[dep]:[0].concat(L))for(const k of K)if(k<=(p===fin?b.kMax:b.kNet)&&n(k)<=(p||T6)*.88)return {k:k,per:p};
  return {k:b.kMax,per:fin};}
function pcCarte(now,depart){if(!PCP.sondes&&POSTE.vit)PCP.m=POSTE.vit; /* le chronomètre de la carte a répondu pendant l'écran d'attente */ /* une carte du jeu commence (départ, portail) : ce qu'elle tient sur ce poste se pose tout de suite, sous la transition ; jamais vue : on continue, et la marge se cherche plus tôt */
  const P=PCP,c=P.carte=pcCle(),e=P.E[c],au=depart&&P.au.n>1,proc=P.proc&&CAD.on?CAD.per:depart?P.perF:0; /* proc : le processeur tenait la cadence régulière sur la carte d'avant */
  let d=e?{k:pcCranDe(e),per:pcProche(+e[1]||0)}:pcDevine(c)||(depart&&!P.vues?{k:POSTE.k0,per:PAL.b('cadenceDepart',0)?pcProche(1000/30):0}:null);
  if(!e&&proc)d={k:d?d.k:QL.k,per:Math.max(d?d.per:0,pcProche(proc))};if(au)d={k:d?d.k:QL.k,per:Math.max(d?d.per:0,pcProche(P.au.per))};
  P.vues++;P.cT=now;P.prem=2;P.neuve=!e;P.c=.6;P.fixe=false;P.O=0;P.pt=null;P.ess=null;P.mont=0;P.reste=e?Math.max(0,(e[4]|0)-1):0;P.clos=!!(e&&e[4]>0);P.proc=P.bout=false;P.v60=P.page=P.legT=0;P.autre=au;P.pire=(e&&+e[3]||0)*.8;P.pireT=now;P.n=0;P.retT=P.okT=P.arm=0;P.mT=now;P.sD=8000;P.rienD=1000;P.rienT=-1e9;
  if(d&&(d.k!==QL.k||Math.abs(d.per-(CAD.on?CAD.per:0))>.5))pcPose(now,d.k,d.per,(e?'retenu · ':'devinée · ')+c);}
function pcVu(now,pq,C,S){const Q=PCP.Q;Q.push([+((now-PCP.t0)/1000).toFixed(1),pq,Math.round(C.cpu),Math.round(C.gpu),Math.round(S.moy)]);if(Q.length>12)Q.shift();}
function pcRien(now){PCP.rienT=now;PCP.rienD=Math.min(QLT.ok===false?30000:8000,PCP.rienD*1.6);} /* rien à faire pour l'instant : la sonde se tait un peu plus longtemps à chaque fois */
function pcBout(now){const P=PCP;P.bout=true;P.rienT=now;P.rienD=8000;pcRetient();} /* plus de levier : on garde le plus léger, le juge du régime prend la suite (à la prochaine visite) */
function pcPire(now,n0,g){const P=PCP,r=POSTE.ref,a=pcPoids(P.carte)*(.6+pcMpx(curDPR))*pcEffet(QL.k);let x=g/a;
  if(r){if(x>2.2*r)P.autre=true;x=Math.max(r/2,Math.min(r*2,x));} /* deux fois plus lente que ce que la puce sait faire seule : un autre programme (un jeu, une vidéo) l'occupe en ce moment. L'image s'adapte, mais rien n'en est retenu */
  P.m=P.m?.5*(P.m+x):x; /* la vitesse de la puce, vue en course */P.pire=Math.max(P.pire*Math.pow(.5,(now-P.pireT)/90000),n0);P.pireT=now;} /* le pire coût vu sur cette carte du jeu, oublié de moitié toutes les 90 s */
function pcDefait(now){const P=PCP,e=P.ess;P.ess=null;P.murT=now;P.murD=Math.min(1800000,P.murD*2);if(e.k!==QL.k){P.clos=true;P.reste=4;}P.pt=null;P.proc=e.proc;P.autre=e.autre;pcPose(now,e.k,e.per,'remontée défaite');} /* l'essai a raté : tout revient, et le suivant attend deux fois plus longtemps */
function pcDescend(now,C,S,jeune,leger){ /* en retard, et la sonde a parlé */
  const j9=PCP.J.length,m9=PCP.mT;pcDecide(now,C,S,jeune,leger);if(PCP.mT===m9&&PCP.J.length===j9)pcVu(now,'en retard',C,S);}
function pcDecide(now,C,S,jeune,leger){
  if(jeune&&POSTE.banc>0&&POSTE.banc<9)C.cpu=Math.min(C.cpu,2.5*POSTE.banc); /* les premières secondes d'une carte, des programmes se compilent et le travail du processeur est gonflé : pas plus de 2,5 fois ce que dit son banc */
  const P=PCP,b=qlBornes(),V=P.V,per=CAD.on?CAD.per:0,base=pcBase(),L=pcCadences(),fin=L[L.length-1],p0=pcMpx(curDPR),n0=C.gpu/pcEffet(QL.k)/(P.c+p0),banc=POSTE.banc||0,attend=banc&&banc<7&&C.cpu>4*banc&&(jeune||S.ecart>4),haut=Math.max(attend?0:C.cpu,C.gpu),chezNous=C.gpu>base*.4&&QL.k<b.kMax; /* attend : un processeur rapide au banc qui « travaille » quatre fois son coût normal attend en fait la carte, ou un programme qui se compile */
  if(P.ess){pcPire(now,n0,C.gpu);return pcDefait(now);}
  if(leger){ /* UN PEU EN RETARD, longtemps (50 à 57 images/s, une image doublée de temps en temps) : seulement si c'est notre image, et jamais la cadence : le premier cran qui rend les 60, sinon 64 % */
    if(!(C.gpu>base*.6&&C.gpu>C.cpu)||QL.k>=b.kNet)return pcRien(now);
    const O=Math.min(8,Math.max(0,S.moy-C.gpu)),k=pcCrans(b).find(function(q){return q>QL.k&&(q>=b.kNet||C.gpu*pcPart(q,b)+O<=base*.92);});pcPire(now,n0,C.gpu);P.O=O;P.pt={p:p0,g:C.gpu,k:QL.k,O:O,per:0,med:S.med};return pcPose(now,k,0,'carte '+C.gpu.toFixed(0)+'+'+O.toFixed(0)+' ms, un peu en retard');}
  const page=pcModeste()&&!per&&!jeune&&now-P.retT>2500&&C.gpu>base*.6&&C.gpu>C.cpu&&S.moy-C.gpu<8; /* LA PAGE : en retard depuis 2,5 s, notre image tient tout juste, et le peu qui manque est ce que la carte met à composer la page, que notre chronomètre ne compte pas (MESURÉ, FirePro W4100 : 4 à 5 ms). C'est la carte, pas un autre programme : moins de pixels, tout de suite, et c'est retenu */
  if(haut<=base*.93&&!page&&!(per>=fin-.5&&chezNous)){ /* CE N'EST PAS NOUS */
    if(!per&&S.ecart<1.5&&S.med>base*1.08){P.bride=S.med;P.rienT=now;if(P.pt&&P.pt.per===0&&P.pt.k<QL.k&&S.med>.93*P.pt.med){P.O=0;const a=P.pt.k,q=pcCrans(b).find(function(k){return k>=a&&(k>=QL.k||pcPrevoit(C.gpu,k,b)<=S.med*(k===a?.98:.85));});if(q<QL.k-1||q<=QL.N_EFF)pcPose(now,q,0,'écran à '+Math.round(1000/S.med)+' Hz');}return;} /* l'écran ; les pixels qu'on venait de lui retirer reviennent, autant que cette durée-là en laisse (O=0 : ce qu'on prenait pour un autre programme était l'attente de l'écran) */
    if(per>=fin-.5)return pcRien(now);
    const net=S.med>1.5*base&&!!(POSTE.vit||POSTE.r<3),des=Math.max(P.retT,P.cT+(P.pt||net?2000:3500))+((P.pt&&S.tard>.3&&S.moy<3*base)||net?1500:5000);if(now<des){P.rienT=now;P.rienD=Math.max(500,Math.min(des-now-300,QLT.ok===false?2500:1200));return;} /* un poste déjà corrigé dont un tiers des images traîne un peu : une carte partagée, on n'attend guère ; une puce qu'on sait modeste et la moitié des images une fois et demie trop longues (net) : non plus ; un poste qui allait bien, ou quelques images très longues (des programmes qui se compilent) : ça passe */
    const p=L.find(function(q){return q>per+.5&&q>=S.moy*.97;})||fin,O=Math.max(0,S.moy-C.gpu); /* la cadence seule : les pixels ne bougent pas pour un gêneur */
    if(!per)P.v60=C.gpu<=base*.85?1:2;P.autre=true;P.O=O;P.pt=null;return pcPose(now,QL.k,p,'autre programme');}
  if(C.cpu>=12&&!attend&&(C.cpu>1.15*C.gpu||(banc>=9&&C.cpu>.8*C.gpu))&&!(per>=fin-.5&&C.gpu>fin*.45&&QL.k<b.kBas)){ /* LE PROCESSEUR (sauf à la cadence la plus lente si la carte pèse aussi) */
    if(jeune&&banc<9)return pcRien(now); /* des programmes se compilent peut-être encore */
    P.proc=true;const p=per>=fin-.5?0:L.find(function(q){return q>per+.5&&C.cpu<=q*.86;})||fin;if(!p)return pcBout(now);
    P.O=0;let k=QL.k;for(const q of pcCrans(b))if(q<k&&pcPrevoit(C.gpu,q,b)<=p*.72){k=q;break;}return pcPose(now,k,p,'processeur '+C.cpu.toFixed(0)+' ms');}
  pcPire(now,n0,C.gpu);const partage=haut<=base*.93,O=partage?S.moy-C.gpu:Math.max(0,S.moy-Math.max(base,V*Math.ceil(haut/V-.05))); /* LA CARTE : son coût, et ce que les autres lui prennent (l'intervalle au-delà de ce que ce coût explique) */
  if(P.pt&&p0<P.pt.p*.9){const q=C.gpu/pcEffet(QL.k)*pcEffet(P.pt.k)/Math.max(.1,P.pt.g);P.c=q<.97?Math.max(.1,Math.min(2,(P.pt.p*q-p0)/(1-q))):2;P.fixe=P.pt.O>3&&O>.8*P.pt.O;}if(partage&&!page)P.autre=P.fixe=true; /* deux points : la pente vraie de cette carte ; et si les autres n'ont rien rendu, ils ne rendront rien */
  if(QL.k>=b.kMax&&per>=fin-.5)return pcBout(now);
  if(now-P.cT<6000&&per>=fin-.5&&O>.8*C.gpu&&C.gpu<base*.85)return pcRien(now); /* les premières secondes, notre image tient dans la cadence et le reste vient d'ailleurs (des programmes qui se compilent) : ça passe */
  if(!per&&POSTE.ref&&C.gpu>2.2*POSTE.ref*pcPoids(P.carte)*(.6+p0)*pcEffet(QL.k)){const p=L.find(function(q){return C.gpu<=q*.92;})||(C.gpu<=fin*1.2?fin:0);if(p){P.v60=1;P.autre=true;P.O=0;P.pt=null;return pcPose(now,QL.k,p,'autre programme ('+C.gpu.toFixed(0)+' ms)');}} /* deux fois ce que cette puce met toute seule : un autre programme l'occupe (sous Windows son travail entre dans notre chronomètre). Lui céder des pixels ne rendrait presque rien : la cadence d'abord, les pixels seulement si le retard continue */
  P.O=0;const z=O>=1&&!per?pcChoisit(C,S,per,b):null;P.O=O;const c=pcChoisit(C,S,per,b);if(!per){P.page=page?O:0;P.v60=z&&!z.per&&c.per?z.k>QL.k?2:1:0;if((P.v60||jeune||now-P.mT<10000)&&c.k<QL.k)c.k=QL.k;} /* v60 : sans ce que les autres ont pris, la carte tenait 60 (1 : avec ces pixels ; 2 : avec moins) : on y reviendra, donc les pixels ne remontent pas entre-temps */
  P.pt={p:p0,g:C.gpu,k:QL.k,O:O,per:per,med:S.med};pcPose(now,c.k,c.per,'carte '+C.gpu.toFixed(0)+(O>=1?'+'+O.toFixed(0):'')+' ms');}
function pcMonte(now,C){ /* à l'heure depuis longtemps, et la sonde a parlé : une cadence plus rapide sans perdre un pixel, ou une image nettement plus belle (deux crans, ou l'entière) */
  const P=PCP,b=qlBornes(),K=pcCrans(b),per=CAD.on?CAD.per:0,n0=C.gpu/pcEffet(QL.k)/(P.c+pcMpx(curDPR));P.O=per?P.O*.5:Math.max(P.O*.5,Math.min(P.O,5)); /* ce que les autres prennent s'oublie de moitié ; à 60, sauf les 5 premières ms : la page elle-même */pcPire(now,n0,C.gpu);const pire=C.gpu*P.pire/Math.max(.01,n0);
  for(const p of per?[0].concat(pcCadences().filter(function(q){return q<per-.5;}),[per]):[0]){const T=p||pcImage();if(C.cpu>T*.7||(P.autre&&p===per&&!P.mont))continue; /* tant qu'un autre programme gêne, la cadence s'essaie d'abord ; s'il est toujours là, les pixels que cette cadence laisse */
    const v=!p&&per&&P.v60,tient=function(q){if(q>b.kNet||(v&&q>QL.k+(P.v60<2?0:P.mont?1:9))||(q<QL.k&&now-P.cT<20000&&POSTE.ref*pcPoids(P.carte)*(.6+pcMpx(Math.min(qlDpr(q,b),devicePixelRatio)))*pcEffet(q)>T*.9))return false; /* les 20 premières secondes d'une carte du jeu, le départ de la route est souvent plus léger que la suite (Jade) : plus de pixels seulement si la vitesse de la puce le prévoit aussi */if(v&&q===QL.k&&C.gpu+Math.min(5,P.page)<=T*.85)return true;const g=v?C.gpu*pcPart(q,b)+Math.min(5,P.page):pcPrevoit(C.gpu,q,b,true),h=v?pire*pcPart(q,b)+Math.min(5,P.page):pcPrevoit(pire,q,b,true);if(per&&p===per&&q!==QL.k&&pcPage()){const pg=Math.max(0,pcPage()-P.O);return g+pg<=T*(h+pg<=T*.95?.9:.75);} /* cadence calée, plus de pixels : la page doit tenir aussi. MESURÉ (canyon, puce Intel seule) : « marge (17 ms) », l'image entière posée à 19,5 s, retirée à 21 s, deux à-coups pour rien */return g<=T*(h<=T*.95?(v?.85:.77):v?.7:.6);},k=p<per-.5&&tient(QL.k)?QL.k:K.find(tient); /* une cadence s'essaie avec les pixels du moment, s'ils tiennent : ratée, rien ne se voit */
    if(k!=null&&!(P.clos&&k!==QL.k)&&(p<per-.5?k<=QL.k||v:k<=QL.k-2||(k<QL.k&&k<=QL.N_EFF))){P.ess={k:QL.k,per:per,t:now,proc:P.proc,autre:P.autre};P.mont++;P.pt=null;P.proc=P.autre=false;return pcPose(now,k,p,'marge ('+C.gpu.toFixed(0)+' ms)');}}
  P.sD=P.v60&&QLT.ok?5000:Math.min(64000,P.sD*2);}
function pcRetient(){const P=PCP;if(!posteJugeable()||!P.carte||P.autre)return; /* l'état posé, pour cette carte du jeu */
  const e=[QL.k>QL.N_EFF&&!POSTE.fixe?+pcMpx(curDPR).toFixed(2):0,CAD.on?+CAD.per.toFixed(1):0,Math.min(QL.k,5),+P.pire.toFixed(1)],a=P.E[P.carte];if(P.reste)e.push(P.reste); /* une remontée qui a raté ne se retente pas avant quatre courses */
  if(a?a[0]===e[0]&&a[1]===e[1]&&a[2]===e[2]&&(a[4]|0)===(e[4]|0)&&Math.abs(a[3]-e[3])<=.25*Math.max(e[3],a[3]):!(e[0]||e[1]||e[2]||POSTE.k0||POSTE.vit))return; /* rien de neuf ; et un poste qui tient tout n'écrit rien */
  P.E[P.carte]=e;posteEcrit(Object.assign({mr:POSTE.r,cartes:P.E},P.m&&P.sondes?{vit:+P.m.toFixed(2)}:{}));}
/* L'ABSENCE (25/12/2026) : onglet quitté, pause, fenêtre recouverte, mise en veille (l'horloge saute, la page n'en est pas toujours prévenue). Au retour le PC est lent quelques secondes : la carte repart à basse vitesse, ses
   images reviennent en mémoire, tous les programmes se réveillent. SIMULÉ (outils/banc-pc/pilote.cjs « veille ») : une carte modeste bien réglée finissait à 50 % et 30 images/s pour une minute, et un PC rapide perdait un
   régime en deux courses. Ce qui était à l'heure depuis 3 s avant l'absence l'est encore après : on n'y touche pas pendant 5 s ; et les 15 secondes qui suivent ne comptent pas pour le juge. */
function pcAbsent(now,d){const P=PCP;if(P.okT)P.sain=now-d-P.okT>3000;else if(P.retT)P.sain=false;P.creux=now;P.n=0;P.retT=P.okT=P.arm=0;}
function pcPilote(now){ /* appelé par posteJuge, à chaque image calculée */
  const P=PCP,d=now-P.vu,w=performance.now()-QLR.t0;P.vu=now;
  if(!(started&&running&&!gameOver&&!garageOn)){if(P.crs){P.crs=false;if(P.okT?now-P.mT>4000:P.J.length&&now-P.t0>10000)pcRetient();if(now-P.t0>20000&&posteJugeable()){const n=P.autre?Math.min(9,P.au.n+1):0;if(n!==P.au.n){P.au={n:n,per:n&&CAD.on?+CAD.per.toFixed(1):0};posteEcrit({au:P.au});}}P.perF=CAD.on&&P.proc?CAD.per:0;if(CAD.on&&!CAD.force)cadPose(false,now);CAD.per=1000/30;}return;}
  const libre=pcActif()&&!RESPIN&&!QL.force&&!CAD.force;
  if(!P.crs){P.crs=true;P.t0=now;P.J.length=P.Q.length=0;if(libre)pcCarte(now,true);return;}
  if(!libre||paused||document.hidden||VHD.on){pcAbsent(now,d);return;}
  if(pcCle()!==P.carte){pcCarte(now,false);return;}
  P.d=d;if(d>=(POSTE.logiciel?2500:700)/* une image par seconde, toutes les secondes : le navigateur freine la page (fenêtre recouverte ou en arrière-plan, sans toujours le dire). VU le 25/12/2026 : la carte y « mettait » 999 ms, l'image tombait à 50 % et le régime baissait pour la visite suivante. Ce rythme ne juge personne. (Chrome le fait aussi, une image à la fois, dès que plus de trois images attendent d'être affichées parce qu'un autre programme tient la carte : lu dans sa source ; une piste pour les arrêts nets de 0,9 à 1,3 s, pas prouvée ; MESURÉ aux grottes, puce Intel : toute une course ainsi, en ne prenant que 2 % de la puce. Le chronomètre ne sait pas le voir : il dit 998 ms) */){pcAbsent(now,d);return;}if(now<P.sauf||now-(loop._rebuildT||0)<900||!(d>0)){P.n=0;P.retT=P.okT=P.arm=0;return;}
  P.I[P.i]=d;P.W[P.i]=w;P.T[P.i]=now;P.i=(P.i+1)%160;if(P.n<160)P.n++;
  if(now-P.t<250)return;P.t=now;const jeune=now-P.cT<4000,S=pcLit(now,jeune),base=pcBase();if(!S)return;
  const tard=S.moy>base*(CAD.on?1.2:1.12)||S.tard>(jeune?.35:CAD.on?.15:.2)||(CAD.on&&S.ecart>3&&S.moy>base*1.08);
  if(P.sain&&now-P.creux<5000){P.legT=0;if(tard)P.okT=0;else if(!P.okT)P.okT=now;return;} /* le retour d'une absence : voir pcAbsent */
  if(!(pcModeste()&&!CAD.on&&!jeune&&S.tard>.06&&S.moy>base*1.02))P.legT=0;else if(!P.legT)P.legT=now;
  /* LA PREMIÈRE SECONDE (25/12/2026) : une puce modeste dont l'image dépasse d'un rien (18 à 20 ms pour 16,7) passait ses 4 premières secondes à 46-48 images/s irrégulières : on y écarte les images longues, à cause des
     programmes qui se compilent. Le chronomètre de la carte, lui, sait tout de suite. Deux sondes au plus, seulement si la carte est modeste, et seulement si NOTRE image ne tient pas, chronomètre ET retards à l'appui (sans chronomètre, Firefox et Safari, rien ici : leur sonde arrête l'image) */
  if(jeune&&!tard&&P.prem&&!CAD.on&&!P.ess&&pcModeste()&&now-Math.max(P.cT,P.mT)>800&&qlChrono(renderer.getContext())){
    if(!P.arm){pcSonde(now);return;}if(QLR.vraiT<=P.arm){if(now-P.arm>2500)P.prem=P.arm=0;return;}
    const C=pcCout(P.arm,S);P.arm=0;P.C=C;P.prem--;if(C.gpu>base*.99&&S.tard>.05&&C.gpu>C.cpu&&QL.k<qlBornes().kNet)pcDescend(now,C,S,true,false);else P.prem=0;return;}
  if(tard||(P.legT&&now-P.legT>6000)){ /* EN RETARD (calé : des intervalles RÉGULIERS un peu plus longs que prévu, 36 ms pour 33, sont le pas vrai de l'écran, pas un retard) */
    if(P.ess&&P.ess.k===QL.k&&now-P.mT<4000&&S.n>=10&&(S.tard>.3||S.med>1.3*base))return pcDefait(now); /* 60 s'essayait sans toucher aux pixels : une demi-seconde suffit à voir que non */
    if(P.okT&&!P.retT)P.arm=0;P.okT=0;if(!P.retT)P.retT=tard?now:P.legT;
    if(!P.arm){if(now-P.rienT>P.rienD)pcSonde(now);return;}
    if(now-P.retT<600||(QLR.vraiT<=P.arm&&now-P.arm<2500))return;
    const C=pcCout(P.arm,S);P.arm=0;P.C=C;pcDescend(now,C,S,jeune,!tard);return;}
  if(!P.okT)P.okT=now;if(P.retT){if(now-P.okT<1000)return;P.arm=P.retT=0;P.bout=false;P.rienD=1000;} /* À L'HEURE, et depuis plus d'une seconde (un poste à la limite passe sans cesse d'un côté à l'autre) */
  if(P.bride&&!CAD.on&&S.med<P.bride*.8)P.bride=0; /* l'écran n'est plus bridé */
  if(P.ess&&now-P.ess.t>20000)P.ess=null;
  if(now-P.mT>=8000&&now-P.okT>=6000)pcRetient();
  const calme=P.v60?8000*Math.max(1,P.au.n):P.autre?12000*Math.max(1,P.au.n):P.proc||P.O>.25*(P.C?P.C.gpu:0)?20000:P.neuve?3000:8000;
  if((!CAD.on&&QL.k<=PAL.b('qlMin',0))||(P.clos&&!CAD.on)||P.mont>=3||POSTE.logiciel||now-P.murT<P.murD||now-P.mT<calme||now-P.okT<Math.min(6000,calme-500)||(!CAD.on&&S.moy>base*1.05&&S.tard>.03))return; /* quelques images en retard, pas assez pour descendre : pas de marge, quoi que dise le chronomètre */
  if(!P.arm){if(now-P.sT>(QLT.ok===false?Math.max(30000,P.sD):P.sD)){P.sT=now;pcSonde(now);}return;}
  if(QLR.vraiT>P.arm){const C=pcCout(P.arm,S);P.arm=0;P.C=C;P.neuve=false;pcMonte(now,C);}else if(now-P.arm>3000)P.arm=0;}
window.dbgPoste=function(x){ if(x==='oubli'){try{localStorage.removeItem('cashcarPoste');}catch(e){}return 'oublié : la prochaine visite reclasse ce poste';}
  return {r:POSTE.r,nom:['MINIMUM','LÉGER','ALLÉGÉ','MAX'][POSTE.r],src:POSTE.src,auto:POSTE.auto,palier:PAL.n,allege:ALLEGE,puce:String(POSTE.puce).slice(0,70),logiciel:POSTE.logiciel,faible:POSTE.faible,
    coeurs:POSTE.coeurs,mem:POSTE.mem,banc:POSTE.banc,k0:POSTE.k0,juge:{sec:PJ.sec,mal:PJ.mal,bien:PJ.bien,cale:PJ.cad,cran:PJ.sec?+(PJ.kS/PJ.sec).toFixed(1):0,change:PJ.fait,averti:PJ.averti,pq:PJ.pq},carte:POSTE.carte,mpx0:POSTE.mpx0,pilote:{on:pcActif(),carte:PCP.carte,ecran:+PCP.V.toFixed(1),bride:+PCP.bride.toFixed(1),cale:CAD.on?+CAD.per.toFixed(1):0,c:+PCP.c.toFixed(2),O:+PCP.O.toFixed(1),pire:+PCP.pire.toFixed(1),vu:PCP.C?[+PCP.C.cpu.toFixed(1),+PCP.C.gpu.toFixed(1)]:null,vit:+PCP.m.toFixed(2),sondes:PCP.sondes,remontees:PCP.mont,bout:PCP.bout,proc:PCP.proc,journal:PCP.J.slice(),sansAgir:PCP.Q.slice()},appris:posteLit()};}; /* (banc) */
