// <<< SHAPES.foudre (LA FOUDRE BLEUE, classe A) — début >>>
/* ===== LA FOUDRE BLEUE, LA GT DE COURSE DE LA CLASSE A (2026-12-12, Sacha : récompense de la classe A du multijoueur, voir classes-atelier.js) =====
   Le coupé à quatre roues motrices de 1999, la reine des courses de nuit (4,60 m, empattement 2,67 m, roues de 18 pouces), EN TENUE DE TIME ATTACK.
   Ce qui la fait reconnaître : la caisse carrée, la malle haute, les phares en lame, la bouche géante et son échangeur argent, les QUATRE FEUX RONDS,
   le bleu de baie métallisé, les jantes bronze.
   (2026-12-12, 3e passe, Sacha : « moins de facettes […] chaque voiture doit avoir des éléments de tuning un peu différents […] plus extravagantes ») la coque
   au STYLE POLI (arches en trapèze, 7 pans par section), et SON KIT : LE GRAND AILERON EN COL DE CYGNE perché haut sur ses deux pattes, ses joues, son volet ;
   la grande écope noire du capot, LES OUÏES des ailes avant derrière les roues, les ailes gonflées, la lame en carbone sur ses deux jambes, les DOUBLES
   canards, les bas de caisse et leurs ailettes, le diffuseur à cinq ailettes. */
SHAPES.foudre=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.33,J=.035,ZF=1.33,ZR=-1.335,ZN=2.30,ZT=-2.30,G=.05;
  const P=K.kit({p:{g:'k',c:0x1d58c8},k:{g:'m',c:0x141518},K:{g:'g',c:0x0b0c10},x:{g:'g',c:0x16181d},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},
    i:{g:'k',c:0x4c5159},g:{g:'g',c:0x1c2733},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  const gonfle=z=>{let f=0;for(const W of [ZF,ZR])f=Math.max(f,U.cl(1-(Math.abs(z-W)-R*.62)/(R*.38+.30),0,1));return G*f;};
  const ar=JDM.arche(R,J),zs=JDM.stations([ZT,-2.24,-2.16,-.72,.30,2.12,2.22,ZN,ZF-R-.30,ZF+R+.30,ZR-R-.30,ZR+R+.30],ZF,R,ZR,R);
  // le dessus : la malle haute et plate, la lunette, le toit, le pare-brise, le long capot plat, le nez carré
  const yC=z=>L([[ZT,1.00],[-2.24,1.04],[-2.16,1.05],[-1.54,1.07],[-1.13,1.16],[-.855,1.30],[-.72,1.35],[.30,1.345],[1.125,.98],[1.535,.95],[1.81,.92],[2.12,.84],[2.22,.77],[ZN,.62]],z),
        xW=z=>L([[ZT,.82],[-2.24,.86],[-1.96,.88],[1.96,.88],[2.22,.85],[ZN,.80]],z)+gonfle(z),
        yS=z=>L([[ZT,.94],[-2.16,.97],[-1.54,.99],[0,.98],[1.125,.96],[1.81,.90],[2.12,.84],[ZN,.60]],z),          // la ceinture, une arête vive
        yBas=z=>Math.max(U.arch(z,[ZF],ar,0),U.arch(z,[ZR],ar,0),L([[ZT,.30],[-2.20,.20],[2.20,.17],[ZN,.22]],z)),
        cab=z=>z>-1.55&&z<1.12,av=z=>z>=1.12;
  const S=z=>{
    const yb=yBas(z),xw=xW(z),g9=gonfle(z),c=yC(z),y2=Math.max(.27,yb+.04),y3=Math.max(.52,yb+.10),ys=Math.min(Math.max(yS(z),y3+.06),c-.03);
    let p4,p5;
    if(cab(z)){p4=[xw-.12-g9,ys+.025];p5=[L([[-1.54,.66],[-.72,.64],[.30,.64],[1.125,.73]],z),c-.03];}
    else if(av(z)){p4=[xw-.06-g9,ys+.015];p5=[(xw-g9)*.70,c-.004];}                                             // l'aile carrée, le capot plat
    else{p4=[xw-.08-g9,ys+.02];p5=[(xw-g9)*.72,c-.004];}
    return JDM.sec([[0,yb],[xw-.05,yb],[xw-.008,y2],[xw,y3],[xw-.03-g9*.6,ys],p4,p5,[0,c]]);                     // le flanc droit, l'épaule vive
  };
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if(j===1&&z>ZR+R+.15&&z<ZF-R-.15)return 'k';                                                                  // les bas de caisse en carbone
    if(j===5&&cab(z))return (z>-1.13&&z<1.0)?'g':'p';
    if(j===6&&z>.30&&z<1.12)return 'g';
    if(j===6&&z>-1.54&&z<-.72)return 'g';
    return 'p';});
  // LES FEUX ET LES BOUCHES : des formes de la tôle (voir JDM.forme, JDM.lampe)
  const CoF=JDM.coque(zs,S,1.535,ZN),CoR=JDM.coque(zs,S,ZT,-1.815),DF=[0,-.42,-.91],DF0=[0,0,-1],DR=[0,-.12,.99],DR0=[0,0,1];
  P.sym(sd=>{
    JDM.lampe(P,CoF,'W',[[sd*.34,.655,2.29],[sd*.78,.67,2.25],[sd*.80,.79,2.16],[sd*.38,.77,2.23]],DF,{sx:.86,sy:.60});        // les phares en lame
    JDM.forme(P,CoF,'k',[[sd*.58,.27,ZN],[sd*.78,.27,ZN],[sd*.78,.44,ZN],[sd*.60,.44,ZN]],DF0);                                // les prises de frein
    for(const x of [.64,.43])JDM.feu(P,JDM.lampeRonde(P,CoR,'L',[sd*x,.865,ZT],.078,DR),.16,.16);                            // LES QUATRE FEUX RONDS
    JDM.retro(P,sd,xW(.94),yS(.94),.94);
  });
  JDM.forme(P,CoF,'k',[[-.29,.655,ZN],[.29,.655,ZN],[.31,.77,2.235],[-.31,.77,2.235]],DF);                                 // la calandre noire entre les phares
  JDM.lampe(P,CoF,'i',[[-.44,.28,ZN],[.44,.28,ZN],[.46,.54,ZN],[-.46,.54,ZN]],DF0,{sx:.90,sy:.72});                       // LA BOUCHE GÉANTE, et l'échangeur argent au fond
  JDM.forme(P,CoR,'k',[[.78,.30,ZT],[-.78,.30,ZT],[-.78,.48,ZT],[.78,.48,ZT]],DR0);                                       // le bas du bouclier, noir (le canon y sort)
  CoF.fin();CoR.fin();
  // ===== LE KIT DU TIME ATTACK =====
  P.prism('K',[[ZN+.16,.13],[1.96,.13],[1.96,.175],[ZN-.02,.23],[ZN+.16,.175]],1.72,0);                                   // LA LAME EN CARBONE…
  for(const x of [-.34,.34])P.box('k',.02,.10,.06,x,.20,ZN+.12);                                                           // …sur ses deux jambes
  // LA GRANDE ÉCOPE DU CAPOT : un coin noir qui sort du capot, la bouche tournée vers le pare-brise
  P.prism('K',[[2.06,yC(2.06)-.01],[1.50,yC(1.50)-.01],[1.50,yC(1.50)+.075],[1.66,yC(1.66)+.07]],.62,0);
  P.sym(sd=>{
    for(const [y,l] of [[.30,.18],[.42,.15]])JDM.canard(P,'K',sd,.74,y,2.17,l,.14);                                       // LES DOUBLES CANARDS
    for(let i=0;i<4;i++){const z=ZF-R-.16-i*.07;P.box('k',.03,.20,.035,sd*(xW(z)-.004),.68,z,0,0,0);}                    // LES OUÏES derrière la roue avant
    P.box('K',.07,.09,1.22,sd*(xW(0)+.01),.24,0);                                                                          // les bas de caisse…
    P.box('K',.16,.015,.14,sd*(xW(-.62)+.07),.30,-.62,.20,0,sd*.18);                                                       // …et leurs ailettes
  });
  P.box('K',1.56,.14,.28,0,.25,ZT+.10);for(const x of [-.60,-.30,0,.30,.60])P.box('K',.02,.17,.36,x,.215,ZT+.03);        // LE DIFFUSEUR à cinq ailettes
  // LE GRAND AILERON EN COL DE CYGNE : perché haut, ses joues, son volet
  JDM.aileron(P,{z:-2.08,y:1.40,l:1.74,c:.36,inc:.10,ep:.04,kP:'K',kV:'K',kJ:'K',kM:'k',volet:1,joue:[.12,.09],cygne:1,pieds:[.40],base:[yC(-1.86)-.01,-1.86]});
  K.commit(P);
  {const mP=K.mats&&K.mats.k;if(mP){mP.reflectivity=.38;mP.shininess=100;}}   /* LE MÉTALLISÉ : le reflet prend la couleur de la laque (la nuit, la caisse brille bleu) */
  return {hl:[.56,.72,2.25],tl:[.54,.865,-2.31],wx:.82,wzF:ZF,wzR:-ZR,
          lpw:{R:R,w:.27,style:'rayons',n:6,jante:0xb0843a,accent:0xb0843a,branches:1,ecrous:5}};
};
ECH_POTS.foudre={p:[{t:'rond',r:.074,k:'h',dbl:1,k2:'C',len:.28,pts:[[-.60,.40,-2.33]]}]};
Object.assign(I18N,{'LA FOUDRE BLEUE':'THE BLUE LIGHTNING','Quatre roues motrices, quatre feux ronds, et la nuit lui appartient. Quand elle passe, tout le parking se retourne.':'All-wheel drive, four round taillights, and the night is hers. When she rolls by, the whole car park turns around.'});
// >>> fin SHAPES.foudre (LA FOUDRE BLEUE)
