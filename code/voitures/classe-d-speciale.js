// <<< SHAPES.speciale (LA SPÉCIALE, classe D) — début >>>
/* ===== LA SPÉCIALE, LA BERLINE DE RALLYE DE LA CLASSE D (2026-12-12, Sacha : récompense de la classe D du multijoueur, voir classes-atelier.js) =====
   La quatre-portes de rallye de 1999 (4,35 m, empattement 2,51 m, roues de 17 pouces), EN TENUE DE SPÉCIALE : une marche au-dessus de LA GAMINE.
   Ce qui la fait reconnaître : la grande bouche du bouclier et son échangeur, les phares rectangulaires, la malle haute, les jantes blanches.
   (2026-12-12, 3e passe, Sacha : « moins de facettes […] mets-les en mode tuning, comme les voitures de rallye japonaises ») la coque au STYLE POLI
   (15 tranches, 7 pans par section, arches en trapèze), et SON KIT, celui du rallye : LA RAMPE DE QUATRE PROJECTEURS devant la calandre, le blindage
   alu sous le nez, les BAVETTES blanches derrière chaque roue, l'écope de toit, la prise du capot, les élargisseurs noirs, l'aileron À DEUX ÉTAGES. */
SHAPES.speciale=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.315,J=.04,ZF=1.245,ZR=-1.265,ZN=2.175,ZT=-2.175;
  const P=K.kit({p:{g:'p',c:0xb30c24},S:{g:'p',c:0xf4f4f2,f:0},k:{g:'m',c:0x141518},K:{g:'g',c:0x0b0c10},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},
    i:{g:'k',c:0x464a52},g:{g:'g',c:0x1c2733},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  const ar=JDM.arche(R,J),zs=JDM.stations([ZT,-2.10,-2.02,.30,2.02,2.10,ZN],ZF,R,ZR,R);
  // le dessus : la malle haute, la lunette, le toit, le pare-brise, le capot long qui descend vers la bouche
  const yC=z=>L([[ZT,.98],[-2.10,1.02],[-2.02,1.035],[-1.46,1.065],[-.80,1.375],[.30,1.37],[1.05,.99],[1.44,.96],[1.71,.925],[2.02,.83],[2.10,.76],[ZN,.60]],z),
        xW=z=>L([[ZT,.80],[-2.10,.84],[-1.73,.865],[1.71,.865],[2.02,.835],[2.10,.81],[ZN,.78]],z),
        yS=z=>L([[ZT,.92],[-2.02,.95],[-1.46,.97],[0,.97],[1.05,.95],[1.71,.88],[2.02,.80],[ZN,.56]],z),
        yBas=z=>Math.max(U.arch(z,[ZF],ar,0),U.arch(z,[ZR],ar,0),L([[ZT,.32],[-2.08,.22],[2.08,.20],[ZN,.26]],z)),
        cab=z=>z>-1.47&&z<1.06,av=z=>z>=1.06;
  const S=z=>{
    const yb=yBas(z),xw=xW(z),c=yC(z),y2=Math.max(.28,yb+.04),y3=Math.max(.55,yb+.10),ys=Math.min(Math.max(yS(z),y3+.06),c-.03);
    let p4,p5;
    if(cab(z)){p4=[xw-.10,ys+.03];p5=[L([[-1.46,.66],[-.80,.64],[.30,.64],[1.05,.72]],z),c-.03];}
    else if(av(z)){p4=[xw-.08,ys+.02];p5=[xw*.66,c-.006];}
    else{p4=[xw-.09,ys+.03];p5=[xw*.70,c-.005];}                                                                 // la malle
    return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.045,ys],p4,p5,[0,c]]);
  };
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if(j===1&&z>ZR+R+.15&&z<ZF-R-.15)return 'k';                                                                  // le bas de caisse noir
    if(j===5&&cab(z))return z>-1.07?'g':'p';                                                                      // les vitres (le montant arrière, plein)
    if(j===6&&z>.30&&z<1.05)return 'g';                                                                           // le pare-brise
    if(j===6&&z>-1.46&&z<-.80)return 'g';                                                                         // la lunette
    return 'p';});
  // LES FEUX ET LES BOUCHES : des formes de la tôle (voir JDM.forme, JDM.lampe) — de face (un peu d'en haut : le nez plonge), d'en haut, de dos
  const CoF=JDM.coque(zs,S,1.05,ZN),CoR=JDM.coque(zs,S,ZT,-1.73),DF=[0,-.40,-.92],DF0=[0,0,-1],DH=[0,-1,0],DR=[0,-.20,.98],DR0=[0,0,1];
  P.sym(sd=>{
    JDM.lampe(P,CoF,'W',[[sd*.30,.605,2.17],[sd*.76,.585,2.12],[sd*.79,.72,2.05],[sd*.32,.74,2.10]],DF,{sx:.86,sy:.62});          // les phares
    JDM.feu(P,JDM.lampe(P,CoR,'L',[[sd*.36,.80,ZT],[sd*.76,.80,ZT],[sd*.75,.93,-2.13],[sd*.36,.945,-2.15]],DR,{sx:.88,sy:.62}),.40,.13);   // les feux en long
    JDM.retro(P,sd,xW(.88),yS(.88),.88);
  });
  JDM.forme(P,CoF,'k',[[-.25,.625,ZN],[.25,.625,ZN],[.26,.71,2.12],[-.26,.71,2.12]],DF);                                   // la calandre étroite entre les phares
  JDM.lampe(P,CoF,'i',[[-.50,.28,ZN],[.50,.28,ZN],[.54,.50,ZN],[-.54,.50,ZN]],DF0,{sx:.88,sy:.68});                       // LA GRANDE BOUCHE, et l'échangeur gris au fond
  JDM.forme(P,CoF,'k',[[-.19,yC(1.62),1.62],[.19,yC(1.62),1.62],[.21,yC(1.36),1.36],[-.21,yC(1.36),1.36]],DH);            // la prise du capot
  JDM.forme(P,CoR,'k',[[.76,.32,ZT],[-.76,.32,ZT],[-.76,.45,ZT],[.76,.45,ZT]],DR0);                                       // le bas du bouclier, noir (le pot y sort)
  CoF.fin();CoR.fin();
  // ===== LE KIT DU RALLYE =====
  P.box('k',1.12,.10,.06,0,.53,ZN+.02);                                                                                     // LA RAMPE : la barre noire…
  for(const x of [-.42,-.14,.14,.42])JDM.projecteur(P,x,.55,ZN+.07,.072);                                                  // …et ses quatre projecteurs
  P.box('C',1.24,.03,.26,0,.235,ZN-.02,-.14);                                                                               // LE BLINDAGE alu sous le nez
  P.sym(sd=>{
    for(const W of [ZF,ZR])JDM.elargi(P,'k',sd,W,R,J,xW(W),.05,.07);                                                       // les élargisseurs noirs
    for(const W of [ZF,ZR])JDM.bavette(P,'S',sd,.72,W-R-.09,.27);                                                          // LES BAVETTES blanches
  });
  // L'ÉCOPE DE TOIT (l'air frais de l'habitacle) : un coin couleur caisse, sa bouche noire
  P.prism('p',[[.24,yC(.24)],[-.36,yC(-.36)],[-.36,yC(-.36)+.025],[.16,yC(.16)+.075],[.24,yC(.24)+.07]],.36,0);
  P.box('k',.30,.05,.02,0,yC(.24)+.04,.245);
  // L'AILERON À DEUX ÉTAGES : le grand plan sur ses pieds, le petit plan dessous, les joues
  JDM.aileron(P,{z:-1.98,y:1.32,l:1.58,c:.32,inc:.08,kP:'p',kJ:'p',joue:[.20,.07],pieds:[.52],base:[1.03,-1.86]});
  P.box('p',1.50,.03,.22,0,1.15,-1.96,.05);
  K.commit(P);
  {const mP=K.mats&&K.mats.p;if(mP){mP.reflectivity=.30;mP.shininess=82;}}
  return {hl:[.54,.66,2.15],tl:[.56,.87,-2.18],wx:.79,wzF:ZF,wzR:-ZR,
          lpw:{R:R,w:.23,style:'rayons',n:5,jante:0xf1f1ee,accent:0xf1f1ee,branches:1}};
};
ECH_POTS.speciale={p:[{t:'rond',r:.058,k:'c',dbl:1,k2:'C',len:.24,pts:[[-.50,.385,-2.20]]}]};
Object.assign(I18N,{'LA SPÉCIALE':'THE SPECIAL STAGE','Quatre portes, quatre roues motrices et un aileron de spéciale. Elle sort de la boue et elle veut la route.':'Four doors, four-wheel drive and a rally wing. She came out of the mud and she wants the road.'});
// >>> fin SHAPES.speciale (LA SPÉCIALE)
