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
const PJ={t:0,t0:0,crs:false,sec:0,mal:0,bien:0,cad:0,kS:0,fait:0,averti:false,pq:''};
function posteCadOk(now){ if(!POSTE.auto||PAL.n<2||qHaute())return true;
  const b=qlBornes();return QL.k>=b.kNet||CAD.w>12||!!(QL.plafT&&now-QL.plafT<45000&&QL.k>=QL.plafK);}
function posteChange(d,pq){ const r=Math.max(0,Math.min(3,POSTE.r+d));if(r===POSTE.r)return;
  const o={r:r,src:'mesure',de:POSTE.r,pq:pq,av:0};if(d<0){const a=posteLit(),m=a&&a.mur;o.mur={r:POSTE.r,t:Date.now(),n:(m&&m.r===POSTE.r?(m.n|0):0)+1};}
  posteEcrit(o);PJ.fait=d;PJ.pq=pq;
  try{window.__ccNote&&window.__ccNote('poste','régime '+POSTE.r+' → '+r+' à la prochaine visite : '+pq);}catch(e){}}
/* DEUX COURSES LENTES POUR BAISSER : la 1re ne laisse qu'un AVERTISSEMENT (`av` = régime + 1) — l'ordi était peut-être occupé ailleurs (une mise à jour, un autre programme) ; la 2e baisse.
   Une course qui se passe bien entre-temps efface l'avertissement. Pendant ce temps l'échelle QL et la cadence stable tiennent la course. */
function posteBaisse(pq){ const a=posteLit();
  if(!(a&&a.av===POSTE.r+1)){posteEcrit({av:POSTE.r+1});PJ.averti=true;PJ.pq='averti : '+pq;return;}
  posteChange(-1,pq);}
function posteJugeable(){return POSTE.auto&&POSTE.src!=='?poste'&&!qHaute();}
function posteFin(){ /* la course vient de finir */
  if(!posteJugeable()||PJ.sec<15)return;
  if(!PCP.on)try{posteEcrit({k:Math.max(0,Math.min(qlBornes().kNet,Math.round(PJ.kS/PJ.sec))),kr:PJ.fait?-1:POSTE.r});}catch(e){}
  const bonne=PJ.cad<=PJ.sec*.1&&PJ.bien>=PJ.sec*.8;
  if(bonne&&PJ.sec>=30&&!PJ.averti){const a0=posteLit();if(a0&&a0.av)posteEcrit({av:0});}
  if(PJ.fait||POSTE.r>=3||POSTE.logiciel||PJ.sec<60||!bonne)return;
  const a=posteLit(),m=a&&a.mur;if(m&&m.r===POSTE.r+1&&Date.now()-m.t<Math.min(14,Math.pow(2,(m.n||1)-1))*864e5)return;
  posteChange(1,'une course de '+PJ.sec+' s avec de la marge');}
function posteJuge(now){ /* appelé par cadFin à chaque image ; ne travaille qu'une fois par seconde */
  if(PCP.on)pcPilote(now); /* (2026-12-24) LE PILOTE DE L'ORDINATEUR, plus bas */
  if(now-PJ.t<1000)return;PJ.t=now;
  const enCourse=started&&running&&!gameOver&&!garageOn;
  if(!enCourse){if(PJ.crs){PJ.crs=false;posteFin();}return;}
  if(paused)return;
  if(!PJ.crs){PJ.crs=true;PJ.t0=now;PJ.sec=PJ.mal=PJ.bien=PJ.cad=PJ.kS=0;PJ.averti=false;}
  if(!CAD.calme||now-PJ.t0<15000)return; /* les 15 premières secondes ne comptent pas : après un changement de régime, les programmes de la carte graphique se recompilent (des à-coups qui ne disent rien du poste) */
  const b=qlBornes();PJ.sec++;PJ.kS+=QL.k;if(CAD.on)PJ.cad++;
  if((CAD.on||QL.k>=b.kNet)&&QLR.p50>(CAD.on?21:24))PJ.mal++;
  else if(!CAD.on&&QL.k<=PAL.b('qlMin',0)&&QLR.p90<17.8&&CAD.w<7)PJ.bien++;
  if(PJ.fait||PJ.averti||POSTE.r<=0||!posteJugeable())return;
  if(PJ.mal>=20&&PJ.mal>=PJ.sec*.4)posteBaisse(PJ.mal+' s en retard sur '+PJ.sec+' s, à bout de leviers');
  else if(PJ.sec>=45&&PJ.cad>=PJ.sec*.5)posteBaisse('calé sur 30 i/s '+PJ.cad+' s sur '+PJ.sec);}
/* ===== LE PILOTE DE L'ORDINATEUR — PCP (2026-12-24, Sacha : « ça booste le jeu dans les plus belles performances possibles, aucun lag ») =====
   LE TROU : en course, l'échelle QL attendait 5 s, descendait d'un ou deux crans toutes les 1,1 s en commençant par cinq crans d'effets qui ne rapportent presque rien (MESURÉ, puce Intel P530, nuages, 1920×1080 : 24 → 21 ms),
   puis 3,3 s après chaque cran de résolution, et la cadence n'entrait qu'au bout : 24 s avant la première image fluide. Une carte à 25 ms par image, que l'écran synchronise à 33 ms PILE, passait pour « un écran bridé à 30 » et
   n'était jamais aidée ; un écran à 144 Hz se calait sur 30 alors que le jeu y faisait 65 images/s.
   LA RÈGLE. Tant que les images arrivent à l'heure : RIEN — ni sonde, ni appel à la carte, seulement une moyenne quatre fois par seconde. En retard depuis 0,6 s :
     1. LA SONDE (cinq images ; sans attente là où la puce a un chronomètre) dit qui bute.
     2. LA CARTE : son coût suit les pixels (coût = pente × (c + Mpx), c ≈ 0,6 mesuré au banc). On va DROIT au premier cran qui tient 60 images/s ; s'il faut descendre sous 64 % de la définition, 30 régulières à la plus belle
        image qui y tient. Deux corrections suffisent : la deuxième connaît la pente vraie de cette carte (deux points), et compte ce que les AUTRES lui prennent (le reste de la page, un autre programme).
     3. LE PROCESSEUR : la résolution n'y changerait rien. La cadence régulière tout de suite, l'image entière.
     4. NI L'UN NI L'AUTRE : l'écran bride (intervalles réguliers) → rien ; un autre programme occupe la machine → l'image ne bouge pas, et la cadence régulière si le désordre dure 4,5 s.
   REMONTER : après 8 s sans changement et 6 s à l'heure, la sonde ; on ne remonte que vers un cran qui laisserait 23 % de marge, alors qu'on ne descend que passé la limite. Entre les deux, rien ne bouge : c'est ce qui interdit le va-et-vient.
   Une remontée qui rate dans les 9 s est défaite et pose un mur (1 min, puis le double) ; trois remontées par course au plus.
   LA CADENCE RÉGULIÈRE est un multiple entier de l'écran : 30 images/s à 60 Hz, mais 48 ou 36 à 144 Hz, 40 à 120 Hz, 37 à 75 Hz.
   CE QUI A TENU 8 s est retenu (`cashcarPoste` : mpx, per, ke, pour ce régime et cette puce) : la course et la visite suivantes en repartent.
   IMAGE = HAUTE : le pilote dort (jamais baissé). `?sans=detectpc` = l'échelle et la cadence d'avant. `dbgPoste().pilote` : l'état et le journal. Banc sans navigateur : outils/banc-pc/pilote.cjs. */
const PCP={on:POSTE_NEUF&&POSTE.auto,I:new Float32Array(160),W:new Float32Array(160),T:new Float64Array(160),L:new Float32Array(160),i:0,n:0,vu:0,t:0,sauf:0,crs:false,t0:0,V:1000/60,
  retT:0,okT:0,arm:0,sT:0,rienT:-1e9,mT:0,c:.6,pt:null,O:0,ess:null,murT:-1e9,murD:30000,mont:0,per:0,ecrit:[POSTE.r,POSTE.mpx0,POSTE.per0,POSTE.mpx0?5:POSTE.k0].join(),J:[]};
function pcActif(){return PCP.on&&!qHaute();}
function pcEcran(){const m=CAD.eM;if(m>3.5&&m<PCP.V-.2)PCP.V=m;return PCP.V;} /* la période de l'écran : la plus courte médiane vue (un jeu qui rame l'allonge, jamais l'inverse) */
function pcMpx(d){return innerWidth*innerHeight*d*d/1e6;}
function pcCadences(){const V=pcEcran(),L=[];for(let n=2;n<13;n++){const p=n*V;if(p>=19.9&&p<=35)L.push(p);}return L.length?L:[1000/30];} /* les cadences régulières de cet écran, de la plus rapide à la plus lente */
function pcLit(now){ /* la dernière seconde (8 images au moins, sur 1,8 s au plus) : moyenne sans le dixième le plus long (un pic isolé ne compte pas), médiane, régularité, part d'images en retard, travail du processeur */
  const P=PCP,L=P.L,lim=1.4*(CAD.on?CAD.per:1000/60);let n=0,w=0,tard=0;
  for(let j=1;j<=P.n;j++){const q=(P.i-j+160)%160,a=now-P.T[q];if(a>1800||(a>1000&&n>=8))break;L[n++]=P.I[q];w+=P.W[q];if(P.I[q]>lim)tard++;}
  if(n<6)return null;const v=L.subarray(0,n).sort(),m=n-Math.max(1,(n*.1)|0);let s=0;for(let j=0;j<m;j++)s+=v[j];
  return {n:n,moy:s/m,med:v[n>>1],ecart:v[(n*.75)|0]-v[(n*.25)|0],tard:tard/n,w:w/n};}
function pcCout(arm,S){ /* ce qu'a dit la sonde : le processeur et la carte, en ms (médianes) */
  const n=QLR.vraiT>arm&&QLR.dern?QLR.dern.length:0;if(!n)return {cpu:S.w,gpu:Math.max(0,S.moy-S.w*.5-8)};
  if(QLT.ok&&QLR.cg&&QLR.cg.length>=n){const a=QLR.cg.slice(-n),md=function(j){const v=a.map(function(x){return x[j];}).sort(function(x,y){return x-y;});return v[v.length>>1];};return {cpu:md(0),gpu:md(1)};}
  return {cpu:S.w,gpu:Math.max(0,QLR.vrai-.5*S.w)};} /* sans chronomètre (Firefox, Safari) : du début de l'image à la fin de la carte, qui travaille en partie en même temps que le processeur */
function pcEffet(k){return k>=5?.93:1-.014*k;} /* ce que rapportent les cinq crans d'effets (mesuré : 6 à 14 % à eux tous) */
function pcPrevoit(E,k,b){return E*pcEffet(k)/pcEffet(QL.k)*(PCP.c+pcMpx(Math.min(qlDpr(k,b),devicePixelRatio)))/(PCP.c+pcMpx(curDPR));} /* le coût du cran k, d'après celui du cran posé */
function pcChoisit(E,cpu,per0,k0,marge,b){ /* la plus belle image qui tient : la cadence la plus rapide d'abord, puis le cran le plus haut. per0, k0 : ce qu'on vient de voir échouer (on ne propose que plus léger, à cadence égale) */
  const C=per0?pcCadences().filter(function(p){return p>=per0-.5;}):[0].concat(pcCadences()),mn=PAL.b('qlMin',0);
  for(const p of C){const T=p||1000/60,lim=T*marge;if(cpu>T*.9&&p!==C[C.length-1])continue;
    for(let k=Math.abs(p-per0)<.5?k0+1:mn;k<=b.kNet;k++)if(pcPrevoit(E,k,b)<=lim)return {k:k,per:p};}
  const p=C[C.length-1];for(let k=Math.max(b.kNet+1,Math.abs(p-per0)<.5?k0+1:0);k<b.kMax;k++)if(pcPrevoit(E,k,b)<=p*marge)return {k:k,per:p};
  return {k:Math.min(b.kMax,Math.max(b.kBas,Math.abs(p-per0)<.5?k0+1:0)),per:p};}
function pcPose(now,k,per,pq){const P=PCP,p0=CAD.on?CAD.per:0;
  if(Math.abs(per-p0)>.5){if(!per){cadPose(false,now);CAD.per=1000/30;}else{CAD.per=per;if(CAD.on){CAD.der=now;QLR.i=QLR.n=0;}else cadPose(true,now,'pilote');}}
  if(k!==QL.k)qlPose(k);
  P.per=CAD.on?CAD.per:0;P.mT=now;P.sauf=now+350;P.n=0;P.retT=P.okT=P.arm=0;P.J.push([+((now-P.t0)/1000).toFixed(1),pq,QL.k,+curDPR.toFixed(2),Math.round(P.per)]);if(P.J.length>24)P.J.shift();}
function pcDescend(now,C,S){ /* en retard, et la sonde a parlé */
  const P=PCP,b=qlBornes(),V=pcEcran(),per=CAD.on?CAD.per:0,haut=Math.max(C.cpu,C.gpu),p0=pcMpx(curDPR);
  if(P.ess){const e=P.ess;P.ess=null;if(now-e.t<9000){P.murT=now;P.murD=Math.min(480000,P.murD*2);P.pt=null;return pcPose(now,e.k,e.per,'remontée défaite');}}
  if(haut<12){P.rienT=now; /* ni la carte ni le processeur */
    if(!per&&S.ecart>2.5&&S.med>22&&now-P.retT>4500&&now-P.t0>8000)pcPose(now,QL.k,pcChoisit(C.gpu,99,0,QL.k,.84,b).per,'autre programme');return;}
  if(C.cpu>=12&&C.cpu>1.15*C.gpu){ /* le processeur */
    const L=pcCadences(),L2=L.filter(function(p){return p>per+.5;}),p=per&&!L2.length?0:(L2.find(function(p){return C.cpu<=p*.86;})||L2[L2.length-1]);
    if(!p){P.rienT=now;return;}
    let k=QL.k;while(k>PAL.b('qlMin',0)&&pcPrevoit(C.gpu,k-1,b)<=p*.72)k--;return pcPose(now,k,p,'processeur '+C.cpu.toFixed(0)+' ms');}
  P.O=Math.max(0,S.moy-.5*V-haut);const E=C.gpu+P.O; /* la carte, et ce que les autres lui prennent (une demi-période : l'attente moyenne de l'écran) */
  if(P.pt&&Math.abs(p0-P.pt.p)>.1*Math.max(p0,P.pt.p)){const pe=(E-P.pt.E)/(p0-P.pt.p);P.c=pe>0?Math.max(.1,Math.min(5,E/pe-p0)):5;} /* deux points : la pente vraie */
  if(P.c>=5&&P.pt&&P.pt.k<QL.k&&!per){const k=P.pt.k;P.pt=null;P.c=.6;return pcPose(now,k,pcCadences().pop(),'la résolution ne paie pas');}
  P.pt={p:p0,E:E,k:QL.k};if(QL.k>=b.kMax&&per&&per>=pcCadences().pop()-.5){P.rienT=now;return;} /* à bout de leviers */
  const c=pcChoisit(E,C.cpu,per,QL.k,.85,b);pcPose(now,c.k,c.per,'carte '+C.gpu.toFixed(0)+'+'+P.O.toFixed(0)+' ms');}
function pcMonte(now,C){ /* à l'heure depuis longtemps, et la sonde a parlé : la plus belle image qui laisserait 23 % de marge */
  const P=PCP,b=qlBornes(),per=CAD.on?CAD.per:0,E=C.gpu+(P.O*=.5),mn=PAL.b('qlMin',0);let k=-1,pr=per;
  for(const p of per?[0].concat(pcCadences().filter(function(q){return q<per-.5;}),[per]):[0]){const T=p||1000/60;if(C.cpu>T*.7)continue;
    let j=mn;while(j<=b.kNet&&pcPrevoit(E,j,b)>T*.77)j++;if(j<=b.kNet&&(p<per||j<QL.k)){k=j;pr=p;break;}}
  if(k<0)return;P.ess={k:QL.k,per:per,t:now};P.mont++;P.pt=null;pcPose(now,k,pr,'marge ('+C.gpu.toFixed(0)+' ms)');}
function pcRetient(){const P=PCP;if(!posteJugeable()||POSTE.logiciel)return;const m=QL.k>QL.N_EFF?+pcMpx(curDPR).toFixed(2):0,p=CAD.on?+CAD.per.toFixed(1):0,ke=Math.min(QL.k,5),e=[POSTE.r,m,p,ke].join();
  if(e===P.ecrit)return;P.ecrit=e;posteEcrit({mr:POSTE.r,mpx:m,per:p,ke:ke});}
function pcPilote(now){ /* appelé par posteJuge, à chaque image calculée */
  const P=PCP,d=now-P.vu,w=performance.now()-QLR.t0;P.vu=now;
  if(!(started&&running&&!gameOver&&!garageOn)){if(P.crs){P.crs=false;if(P.okT&&now-P.mT>4000)pcRetient();}return;}
  if(!P.crs){P.crs=true;P.t0=P.mT=now;P.n=0;P.retT=P.okT=P.arm=P.mont=0;P.ess=null;P.J.length=0; /* la cadence de la course d'avant, ou celle du chargement (POSTE.per0) : dès la première image */
    if(P.per0===undefined){P.per0=1;if(POSTE.per0&&!P.per)P.per=pcCadences().reduce(function(a,p){return Math.abs(p-POSTE.per0)<Math.abs(a-POSTE.per0)?p:a;});}
    if(P.per&&!CAD.on&&!CAD.force&&pcActif()){CAD.per=P.per;cadPose(true,now,'pilote');}return;}
  if(paused||document.hidden||!pcActif()||RESPIN||QL.force||CAD.force||VHD.on||!(d>0&&d<1500)||now<P.sauf||now-(loop._rebuildT||0)<900){P.n=0;P.retT=P.okT=P.arm=0;return;}
  P.I[P.i]=d;P.W[P.i]=w;P.T[P.i]=now;P.i=(P.i+1)%160;if(P.n<160)P.n++;
  if(now-P.t<250)return;P.t=now;const S=pcLit(now);if(!S)return;
  if(CAD.on?(S.moy>CAD.per*1.12||S.tard>.25):(S.moy>18.7||S.tard>.2)){ /* EN RETARD */
    if(P.okT)P.arm=0;P.okT=0;if(!P.retT)P.retT=now;
    if(!P.arm){if(now-P.rienT>4000){P.arm=now;qlSondeArme();}return;}
    if(now-P.retT<600||(QLR.vraiT<=P.arm&&now-P.arm<2500))return;
    const C=pcCout(P.arm,S);P.arm=0;P.C=C;pcDescend(now,C,S);return;}
  if(P.retT)P.arm=0;P.retT=0;if(!P.okT)P.okT=now; /* À L'HEURE */
  if(P.ess&&now-P.ess.t>9000)P.ess=null;
  if(now-P.mT<8000||now-P.okT<6000)return;
  pcRetient();
  if((!CAD.on&&QL.k<=PAL.b('qlMin',0))||P.mont>=3||now-P.murT<P.murD||POSTE.logiciel)return;
  if(!P.arm){if(now-P.sT>(QLT.ok===false?30000:8000)){P.sT=P.arm=now;qlSondeArme();}return;}
  if(QLR.vraiT>P.arm){const C=pcCout(P.arm,S);P.arm=0;P.C=C;pcMonte(now,C);}else if(now-P.arm>3000)P.arm=0;}
window.dbgPoste=function(x){ if(x==='oubli'){try{localStorage.removeItem('cashcarPoste');}catch(e){}return 'oublié : la prochaine visite reclasse ce poste';}
  return {r:POSTE.r,nom:['MINIMUM','LÉGER','ALLÉGÉ','MAX'][POSTE.r],src:POSTE.src,auto:POSTE.auto,palier:PAL.n,allege:ALLEGE,puce:String(POSTE.puce).slice(0,70),logiciel:POSTE.logiciel,faible:POSTE.faible,
    coeurs:POSTE.coeurs,mem:POSTE.mem,banc:POSTE.banc,k0:POSTE.k0,juge:{sec:PJ.sec,mal:PJ.mal,bien:PJ.bien,cale:PJ.cad,cran:PJ.sec?+(PJ.kS/PJ.sec).toFixed(1):0,change:PJ.fait,averti:PJ.averti,pq:PJ.pq},carte:POSTE.carte,mpx0:POSTE.mpx0,per0:POSTE.per0,pilote:{on:pcActif(),ecran:+PCP.V.toFixed(1),cale:CAD.on?+CAD.per.toFixed(1):0,c:+PCP.c.toFixed(2),O:+PCP.O.toFixed(1),vu:PCP.C?[+PCP.C.cpu.toFixed(1),+PCP.C.gpu.toFixed(1)]:null,remontees:PCP.mont,journal:PCP.J.slice()},appris:posteLit()};}; /* (banc) */
