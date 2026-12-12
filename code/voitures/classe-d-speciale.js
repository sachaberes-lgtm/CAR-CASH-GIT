// <<< SHAPES.speciale (LA SPÉCIALE, classe D) — début >>>
/* ===== LA SPÉCIALE, LA BERLINE DE RALLYE DE LA CLASSE D (2026-12-12, Sacha : récompense de la classe D du multijoueur, voir classes-atelier.js) =====
   La quatre-portes de rallye de 1999 (4,35 m, empattement 2,51 m, roues de 17 pouces), EN TENUE DE SPÉCIALE : une marche au-dessus de LA GAMINE.
   Ce qui la fait reconnaître : la grande bouche du bouclier et son échangeur, les phares rectangulaires, la malle haute, les jantes blanches.
   (2026-12-12, 3e passe, Sacha : « moins de facettes […] mets-les en mode tuning, comme les voitures de rallye japonaises ») la coque au STYLE POLI
   (15 tranches, 7 pans par section, arches en trapèze), et SON KIT, celui du rallye : LA RAMPE DE QUATRE PROJECTEURS devant la calandre, le blindage
   alu sous le nez, les BAVETTES blanches derrière chaque roue, l'écope de toit, la prise du capot, les élargisseurs noirs, l'aileron À DEUX ÉTAGES.
   (2026-12-12, 4e passe, Sacha : « les gens ils aiment toujours pas, inspire-toi des autres voitures […] débug-les ») comme LÉONIE et LE TORO NOIR :
   de grandes roues sous une caisse large et basse (JDM.tasse), l'arche qui suit le pneu, les cases à plat, les phares en MÈCHE ; les élargisseurs
   laissent place à LA BANDE BLANCHE du flanc (les roues rentrent sous la caisse). */
SHAPES.speciale=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.355,J=.04,SB=.25,ZF=1.245,ZR=-1.265,ZN=2.175,ZT=-2.175,Y=JDM.tasse(R,J,.84);
  const P=K.kit({p:{g:'p',c:0xb30c24},S:{g:'p',c:0xf4f4f2,f:0},k:{g:'m',c:0x141518},K:{g:'g',c:0x0b0c10},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},
    i:{g:'k',c:0x464a52},g:{g:'g',c:0x1c2733},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  const ar=JDM.arche(R,J,SB),zs=JDM.stations([ZT,-2.10,-2.02,.30,2.02,2.10,ZN],ZF,R,ZR,R);
  // le dessus : la malle haute, la lunette, le toit, le pare-brise, le capot long qui descend vers la bouche (tassé : la caisse assise sur ses roues)
  const yC=z=>Y(L([[ZT,.98],[-2.10,1.02],[-2.02,1.035],[-1.478,1.065],[-.80,1.375],[.30,1.37],[1.032,.99],[1.458,.96],[1.71,.925],[2.02,.83],[2.10,.76],[ZN,.60]],z)),
        xW=z=>L([[ZT,.87],[-2.10,.91],[-1.73,.935],[1.71,.935],[2.02,.905],[2.10,.88],[ZN,.85]],z),      // large : les roues rentrent SOUS la caisse
        yS=z=>Y(L([[ZT,.92],[-2.02,.95],[-1.478,.97],[0,.97],[1.032,.95],[1.71,.88],[2.02,.80],[ZN,.56]],z)),
        yBas=z=>Math.max(U.arch(z,[ZF],ar,0),U.arch(z,[ZR],ar,0),L([[ZT,.33],[-2.08,SB],[2.08,SB-.01],[ZN,.28]],z)),
        cab=z=>z>-1.48&&z<1.03,av=z=>z>=1.03;
  const S=z=>{
    const yb=yBas(z),xw=xW(z),c=yC(z),y2=Math.max(.30,yb+.04),y3=Math.max(.52,yb+.08),ys=Math.min(Math.max(yS(z),y3+.06),c-.03);
    let p4,p5;
    if(cab(z)){p4=[xw-.10,ys+.03];p5=[L([[-1.478,.68],[-.80,.66],[.30,.66],[1.032,.74]],z),c-.03];}
    else if(av(z)){p4=[xw-.08,ys+.02];p5=[xw*.66,c-.006];}
    else{p4=[xw-.09,ys+.03];p5=[xw*.70,c-.005];}                                                                 // la malle
    return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.045,ys],p4,p5,[0,c]]);
  };
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if(j===5&&cab(z))return (z>-1.052&&z<.90)?'g':'p';                                                            // les vitres (le montant arrière, plein ; elles s'arrêtent à la dernière tranche de l'habitacle)
    if(j===6&&z>.30&&z<1.03)return 'g';                                                                           // le pare-brise
    if(j===6&&z>-1.478&&z<-.80)return 'g';                                                                        // la lunette
    return 'p';});
  // LES FEUX : des mèches (bandes fines, formes de la tôle) — de face (un peu d'en haut : le nez plonge), d'en haut, de dos
  const CoF=JDM.coque(zs,S,1.0,ZN),CoR=JDM.coque(zs,S,ZT,-1.73),DF=[0,-.40,-.92],DF0=[0,0,-1],DH=[0,-1,0],DR=[0,-.20,.98],DR0=[0,0,1];
  let hl=null,tl=null;
  P.sym(sd=>{
    const h9=JDM.phare(P,CoF,[[sd*.31,.615,2.17],[sd*.72,.60,2.13],[sd*.74,.685,2.075],[sd*.32,.70,2.11]],DF);if(sd>0)hl=h9;            // les phares en mèche
    const t9=JDM.meche(P,CoR,'L',[[sd*.38,Y(.81),ZT],[sd*.73,Y(.81),ZT],[sd*.71,Y(.89),-2.14],[sd*.38,Y(.90),-2.15]],DR);JDM.feu(P,t9,.35,.07);if(sd>0)tl=t9;   // les feux en long
    JDM.retro(P,sd,xW(.88),yS(.88),.88);
  });
  JDM.forme(P,CoF,'K',[[-.25,.635,ZN],[.25,.635,ZN],[.26,.69,2.13],[-.26,.69,2.13]],DF);                                   // la calandre étroite entre les phares
  JDM.lampe(P,CoF,'i',[[-.48,.31,ZN],[.48,.31,ZN],[.52,.45,ZN],[-.52,.45,ZN]],DF0,{sx:.90,sy:.60});                       // la bouche et l'échangeur gris au fond
  JDM.forme(P,CoF,'k',[[-.19,yC(1.62),1.62],[.19,yC(1.62),1.62],[.21,yC(1.36),1.36],[-.21,yC(1.36),1.36]],DH);            // la prise du capot
  JDM.forme(P,CoR,'k',[[.73,.34,ZT],[-.73,.34,ZT],[-.76,.48,ZT],[.76,.48,ZT]],DR0);                                       // le bas du bouclier, noir (le pot y sort)
  CoF.fin();CoR.fin();
  // ===== LE KIT DU RALLYE =====
  P.box('k',1.12,.10,.06,0,.53,ZN+.02);                                                                                     // LA RAMPE : la barre noire…
  for(const x of [-.42,-.14,.14,.42])JDM.projecteur(P,x,.55,ZN+.07,.072);                                                  // …et ses quatre projecteurs
  P.box('C',1.24,.03,.26,0,.265,ZN-.02,-.14);                                                                               // LE BLINDAGE alu sous le nez
  P.sym(sd=>{
    P.box('S',.014,.06,ZF-ZR-2*R-.26,sd*(xW(0)-.0015),.58,(ZF+ZR)/2,0,0,sd*.108);                                                              // LA BANDE BLANCHE du flanc
    for(const W of [ZF,ZR])JDM.bavette(P,'S',sd,.785,W-R-.08,.28);                                                         // LES BAVETTES blanches
  });
  // L'ÉCOPE DE TOIT (l'air frais de l'habitacle) : un coin couleur caisse, sa bouche noire
  P.prism('p',[[.24,yC(.24)-.012],[-.36,yC(-.36)-.012],[-.36,yC(-.36)+.025],[.16,yC(.16)+.075],[.24,yC(.24)+.07]],.36,0);
  P.box('k',.30,.05,.02,0,yC(.24)+.04,.245);
  // L'AILERON À DEUX ÉTAGES : le grand plan sur ses pieds, le petit plan dessous, les joues
  /* (6e passe, Sacha : « inspiration Cars […] exubérants […] pousse ça plus loin ») LA BÊTE DE SPÉCIALE DE NUIT : une seconde rampe de quatre projecteurs SUR LE
     TOIT (huit feux en tout), l'aileron à deux étages monté plus haut, LE NÉON AMBRE, le pot en porte-voix au feu orange */
  const zB=.36,yB=yC(.24)+.10;
  P.box('k',1.12,.06,.08,0,yB,zB);for(const x of [-.40,.40])P.box('k',.04,yB-yC(.12)+.02,.04,x,(yB+yC(.12))/2,.12,-.5);
  for(const x of [-.42,-.14,.14,.42])JDM.projecteur(P,x,yB+.035,zB+.04,.062);
  JDM.neon(K,P,'O',{x:xW(0)+.012,y:SB+.01,z0:ZR+R+.14,z1:ZF-R-.14,c:0xffa21a,w:2.3,l:4.6});
  const yA=Y(1.44);
  JDM.aileron(P,{z:-1.98,y:yA,l:1.62,c:.32,inc:.08,kP:'p',kJ:'p',joue:[.20,.07],pieds:[.52],base:[yC(-1.86)-.02,-1.86]});
  P.box('p',1.62,.03,.22,0,yA-.20,-1.96,.05);P.box('S',1.62,.02,.05,0,yA+.045,-2.12,.5);
  JDM.cases(P);K.commit(P);
  return {hl:hl,tl:tl,wx:.785,wzF:ZF,wzR:-ZR,
          lpw:{R:R,w:.29,style:'rayons',n:5,jante:0xf1f1ee,accent:0xf1f1ee,branches:1}};
};
ECH_POTS.speciale={p:[{t:'rond',r:.06,ev:1.6,k:'c',dbl:1,k2:'C',lueur:'g',len:.30,pts:[[-.50,.385,-2.20]]}]};   /* (6e passe) LE PORTE-VOIX, le feu orange au fond */
Object.assign(I18N,{'LA SPÉCIALE':'THE SPECIAL STAGE','Quatre portes, quatre roues motrices et un aileron de spéciale. Elle sort de la boue et elle veut la route.':'Four doors, four-wheel drive and a rally wing. She came out of the mud and she wants the road.'});
// >>> fin SHAPES.speciale (LA SPÉCIALE)
