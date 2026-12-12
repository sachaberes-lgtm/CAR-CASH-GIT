// <<< SHAPES.foudre (LA FOUDRE BLEUE, classe A) — début >>>
/* ===== LA FOUDRE BLEUE, LA GT DE COURSE DE LA CLASSE A (2026-12-12, Sacha : récompense de la classe A du multijoueur, voir classes-atelier.js) =====
   Le coupé à quatre roues motrices de 1999, la reine des courses de nuit (4,60 m, empattement 2,67 m, roues de 18 pouces), EN TENUE DE TIME ATTACK.
   Ce qui la fait reconnaître : la caisse carrée, la malle haute, les phares en lame, la bouche géante et son échangeur argent, les QUATRE FEUX RONDS,
   le bleu de baie métallisé, les jantes bronze.
   (2026-12-12, 3e passe, Sacha : « moins de facettes […] chaque voiture doit avoir des éléments de tuning un peu différents […] plus extravagantes ») la coque
   au STYLE POLI (arches en trapèze, 7 pans par section), et SON KIT : LE GRAND AILERON EN COL DE CYGNE perché haut sur ses deux pattes, ses joues, son volet ;
   la grande écope noire du capot, LES OUÏES des ailes avant derrière les roues, les ailes gonflées, la lame en carbone sur ses deux jambes, les DOUBLES
   canards, les bas de caisse et leurs ailettes, le diffuseur à cinq ailettes.
   (2026-12-12, 4e passe, Sacha : « les gens ils aiment toujours pas, inspire-toi des autres voitures […] débug-les ») comme LÉONIE et LE TORO NOIR :
   de grandes roues sous une caisse large et basse (JDM.tasse), l'arche qui suit le pneu, les cases à plat, les phares en MÈCHE ; la lame tenue
   par deux bielles, les bas de caisse couleur caisse.
   (2026-12-12, 5e passe, Sacha : « elles se ressemblent toutes trop […] rajoute des jantes, des espacements, des ailerons différents […] on dirait pas qu'on
   débloque des nouvelles voitures ») chacune sa discipline. LE TIME ATTACK : l'aileron le plus haut des six, en porte-à-faux, à grandes joues carrées, le capot carbone, la lame géante à joues, les générateurs de tourbillons du toit, des cales et des jantes bronze creusées. */
SHAPES.foudre=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.37,J=.035,SB=.20,ZF=1.33,ZR=-1.335,ZN=2.30,ZT=-2.30,G=.09,Y=JDM.tasse(R,J,.84);
  const P=K.kit({p:{g:'k',c:0x1d58c8},k:{g:'m',c:0x141518},K:{g:'g',c:0x0b0c10},x:{g:'g',c:0x16181d},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},
    i:{g:'k',c:0x4c5159},g:{g:'g',c:0x1c2733},N:{g:'l',c:0x2ee6ff},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  const gonfle=z=>{let f=0;for(const W of [ZF,ZR])f=Math.max(f,U.cl(1-(Math.abs(z-W)-R*.60)/(R*.40+.30),0,1));return G*f;};
  const ar=JDM.arche(R,J,SB),zs=JDM.stations([ZT,-2.24,-2.16,-.72,.30,2.12,2.22,ZN,ZF-R-.30,ZF+R+.30,ZR-R-.30,ZR+R+.30],ZF,R,ZR,R);
  // le dessus : la malle haute et plate, la lunette, le toit, le pare-brise, le long capot plat, le nez carré
  const yC=z=>Y(L([[ZT,1.00],[-2.24,1.04],[-2.16,1.05],[-1.557,1.07],[-1.113,1.17],[-.855,1.30],[-.72,1.35],[.30,1.345],[1.108,.98],[1.552,.95],[1.81,.92],[2.12,.84],[2.22,.77],[ZN,.62]],z)),
        xW=z=>L([[ZT,.82],[-2.24,.86],[-1.96,.88],[1.96,.88],[2.22,.85],[ZN,.80]],z)+gonfle(z),
        yS=z=>Y(L([[ZT,.94],[-2.16,.97],[-1.557,.99],[0,.98],[1.108,.96],[1.81,.90],[2.12,.84],[ZN,.60]],z)),          // la ceinture, une arête vive
        yBas=z=>Math.max(U.arch(z,[ZF],ar,0),U.arch(z,[ZR],ar,0),L([[ZT,.31],[-2.20,SB],[2.20,SB-.02],[ZN,.23]],z)),
        cab=z=>z>-1.56&&z<1.10,av=z=>z>=1.10;
  const S=z=>{
    const yb=yBas(z),xw=xW(z),g9=gonfle(z),c=yC(z),y2=Math.max(.28,yb+.04),y3=Math.max(.50,yb+.08),ys=Math.min(Math.max(yS(z),y3+.06),c-.03);
    let p4,p5;
    if(cab(z)){p4=[xw-.12-g9,ys+.025];p5=[L([[-1.557,.66],[-.72,.64],[.30,.64],[1.108,.73]],z),c-.03];}
    else if(av(z)){p4=[xw-.06-g9,ys+.015];p5=[(xw-g9)*.70,c-.004];}                                             // l'aile carrée, le capot plat
    else{p4=[xw-.08-g9,ys+.02];p5=[(xw-g9)*.72,c-.004];}
    return JDM.sec([[0,yb],[xw-.05,yb],[xw-.008,y2],[xw,y3],[xw-.03-g9*.6,ys],p4,p5,[0,c]]);                     // le flanc droit, l'épaule vive
  };
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if(j===5&&cab(z))return (z>-1.113&&z<.97)?'g':'p';                                                            // les vitres (jusqu'à la dernière tranche de l'habitacle)
    if(j===6&&z>.30&&z<1.10)return 'g';
    if(j>=5&&z>1.16&&z<2.10)return 'K';                                                                                 // (5e passe) LE CAPOT CARBONE
    if(j===6&&z>-1.557&&z<-.72)return 'g';
    return 'p';});
  // LES FEUX ET LES BOUCHES : des formes de la tôle (voir JDM.forme, JDM.phare)
  const CoF=JDM.coque(zs,S,1.552,ZN),CoR=JDM.coque(zs,S,ZT,-1.815),DF=[0,-.42,-.91],DF0=[0,0,-1],DR=[0,-.12,.99],DR0=[0,0,1];
  let hl=null,tl=null;
  P.sym(sd=>{
    const h9=JDM.phare(P,CoF,[[sd*.34,.675,2.29],[sd*.76,.685,2.25],[sd*.78,.75,2.19],[sd*.36,.745,2.24]],DF);if(sd>0)hl=h9;            // les phares en mèche
    JDM.forme(P,CoF,'k',[[sd*.60,.28,ZN],[sd*.77,.28,ZN],[sd*.77,.40,ZN],[sd*.61,.40,ZN]],DF0);                                // les prises de frein
    for(const x of [.64,.44]){const t9=JDM.lampeRonde(P,CoR,'L',[sd*x,Y(.865),ZT],.072,DR,{bord:.016});if(x>.5){JDM.feu(P,t9,.15,.15);if(sd>0)tl=t9;}}   // LES QUATRE FEUX RONDS (la traînée naît du feu extérieur)
    JDM.retro(P,sd,xW(.94),yS(.94),.94);
  });
  JDM.forme(P,CoF,'K',[[-.29,.68,ZN],[.29,.68,ZN],[.30,.745,2.24],[-.30,.745,2.24]],DF);                                   // la calandre noire entre les phares
  JDM.lampe(P,CoF,'i',[[-.42,.30,ZN],[.42,.30,ZN],[.45,.46,ZN],[-.45,.46,ZN]],DF0,{sx:.90,sy:.62});                       // LA BOUCHE et l'échangeur argent au fond
  JDM.forme(P,CoR,'k',[[.76,.32,ZT],[-.76,.32,ZT],[-.78,.51,ZT],[.78,.51,ZT]],DR0);                                       // le bas du bouclier, noir (le canon y sort)
  CoF.fin();CoR.fin();
  // ===== LE KIT DU TIME ATTACK =====
  P.prism('K',[[ZN+.24,.12],[1.96,.12],[1.96,.165],[ZN-.02,.23],[ZN+.24,.165]],1.86,0);                                   // LA LAME EN CARBONE, géante…
  P.sym(sd=>P.prism('K',[[ZN+.26,.10],[ZN-.30,.10],[ZN-.30,.30],[ZN+.10,.24]],.025,sd*.94));                              // …ses grandes joues
  for(const x of [-.34,.34])P.box('k',.02,.17,.03,x,.243,ZN+.06,-.81);                                                     // …et ses bielles, de la lame au bouclier
  // LA GRANDE ÉCOPE DU CAPOT : un coin noir qui sort du capot, la bouche tournée vers le pare-brise
  P.prism('K',[[2.06,yC(2.06)-.01],[1.50,yC(1.50)-.01],[1.50,yC(1.50)+.075],[1.66,yC(1.66)+.07]],.62,0);
  P.sym(sd=>{
    for(const [y,l] of [[.30,.18],[.42,.15]])JDM.canard(P,'K',sd,.84,y,2.17,l,.14);                                       // LES DOUBLES CANARDS
    for(let i=0;i<4;i++){const z=ZF-R-.17-i*.07;P.box('k',.03,.20,.035,sd*(xW(z)-.008),.68,z,0,0,sd*.09);}                    // LES OUÏES derrière la roue avant
    P.box('p',.07,.09,1.10,sd*(xW(0)+.01),SB+.04,0);                                                                       // les bas de caisse…
    P.box('K',.16,.015,.14,sd*(xW(-.62)+.07),SB+.10,-.62,.20,0,sd*.18);                                                    // …et leurs ailettes
  });
  P.box('K',1.56,.14,.28,0,.26,ZT+.10);for(const x of [-.60,-.30,0,.30,.60])P.box('K',.02,.12,.24,x,.25,ZT+.07);   /* (7e passe) ses ailettes plus courtes : elles pendaient en dents */        // LE DIFFUSEUR à cinq ailettes
  // (5e passe, Sacha : « des ailerons différents ») L'AILERON DE TIME ATTACK, LE PLUS HAUT DES SIX : perché bien au-dessus du toit, plus large que la caisse,
  // en porte-à-faux derrière la poupe, deux plans, de GRANDES joues carrées — et sur le toit, la rangée de générateurs de tourbillons
  JDM.aileron(P,{z:-2.22,y:Y(1.66),l:1.92,c:.42,inc:.10,ep:.04,kP:'K',kV:'K',kJ:'K',kM:'k',volet:1,joue:[.22,.16],cygne:1,lp:.04,pieds:[.42],base:[yC(-1.90)-.01,-1.90]});
  /* (6e passe, Sacha : « inspiration Cars […] des ailerons énormes […] pousse ça plus loin ») LA FOUDRE : une DÉRIVE carbone qui monte du toit jusqu'au plan de
     l'aileron et le tient par le milieu, l'éclair des deux dérives latérales sur les joues, LE NÉON CYAN, la turbine d'échappement */
  P.prism('K',[[-.95,yC(-.95)-.01],[-1.56,yC(-1.56)-.01],[-2.12,Y(1.66)-.02],[-2.30,Y(1.66)-.02],[-1.95,Y(1.52)],[-.95,yC(-.95)+.05]],.03,0);
  P.sym(sd=>{for(const [y0,y1,z0,z1] of [[Y(1.66)+.10,Y(1.66)-.02,-2.02,-2.18],[Y(1.66)-.02,Y(1.66)-.16,-2.16,-2.36]])P.box('N',.012,Math.hypot(y0-y1,z0-z1)+.02,.035,sd*.975,(y0+y1)/2,(z0+z1)/2,Math.atan2(z1-z0,y0-y1));});
  JDM.neon(K,P,'N',{x:xW(0)+.025,y:SB+.01,z0:ZR+R+.14,z1:ZF-R-.14,c:0x2ee6ff,w:2.3,l:4.9});
  for(let i=-3;i<=3;i++)P.prism('K',[[-.66,yC(-.66)-.01],[-.84,yC(-.84)-.01],[-.84,yC(-.84)+.06]],.014,i*.13);
  JDM.cases(P);K.commit(P);
  JDM.vernis(K,['k'],.28,60);   /* LE MÉTALLISÉ : le reflet prend la couleur de la laque */
  return {hl:hl,tl:tl,wx:.83,wzF:ZF,wzR:-ZR,
          lpw:{R:R,w:.32,style:'rayons',n:6,jante:0xb0843a,accent:0xb0843a,creux:.07,ecrous:5}}   /* (5e passe) six branches bronze, creusées de 7 cm, sorties par les cales */;
};
ECH_POTS.foudre={p:[{t:'turbine',r:.10,n:10,k:'C',kp:'b',aubes:4,lueur:'G',pts:[[-.42,.40,-2.33],[.42,.40,-2.33]]}]};   /* (6e passe) DEUX TURBINES, le cœur cyan */
Object.assign(I18N,{'LA FOUDRE BLEUE':'THE BLUE LIGHTNING','Quatre roues motrices, quatre feux ronds, et la nuit lui appartient. Quand elle passe, tout le parking se retourne.':'All-wheel drive, four round taillights, and the night is hers. When she rolls by, the whole car park turns around.'});
// >>> fin SHAPES.foudre (LA FOUDRE BLEUE)
