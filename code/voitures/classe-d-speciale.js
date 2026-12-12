// <<< SHAPES.speciale (LA SPÉCIALE, classe D) — début >>>
/* ===== LA SPÉCIALE, LA BERLINE DE RALLYE DE LA CLASSE D (2026-12-12, Sacha : récompense de la classe D du multijoueur, voir classes-atelier.js) =====
   La quatre-portes de rallye de 1999, sur ses cotes réelles (4,35 × 1,77 × 1,41 m, empattement 2,51 m, roues de 17 pouces). Une marche au-dessus de LA GAMINE :
   une berline de série que la spéciale a durcie. Ce qui la fait reconnaître : la grande bouche du bouclier et son échangeur, les deux antibrouillards ronds
   aux coins, la prise du capot, les ailes élargies, L'AILERON À DEUX ÉTAGES sur ses pieds, les jantes blanches à cinq branches, LE gros canon à droite.
   (2026-12-12, 2e passe, Sacha : « pas des carrés dessinés sur des plaques ») les feux, les bouches et les prises sont des FORMES DE LA TÔLE (JDM.lampe, JDM.forme) :
   plus de boîtes posées devant, plus de traits ni de lames dessinés. */
SHAPES.speciale=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.315,ZF=1.245,ZR=-1.265,ZN=2.175,ZT=-2.175;
  const P=K.kit({p:{g:'p',c:0xb30c24},S:{g:'p',c:0xf4f4f2,f:0},k:{g:'m',c:0x141518},K:{g:'g',c:0x0b0c10},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},
    i:{g:'k',c:0x464a52},g:{g:'g',c:0x1c2733},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  const ar=JDM.arche(R,.04),zs=JDM.stations([ZT,-2.10,-2.02,-1.42,-1.30,-.75,.30,.62,1.05,1.15,1.70,2.02,2.10,ZN],ZF,R,ZR,R);
  // le dessus : la malle haute, la lunette, le toit, le pare-brise, le capot long qui descend vers la bouche
  const yC=z=>L([[ZT,.98],[-2.10,1.02],[-2.02,1.03],[-1.42,1.06],[-1.30,1.10],[-.75,1.40],[.30,1.395],[.62,1.24],[1.05,.99],[1.15,.975],[1.70,.92],[2.02,.83],[2.10,.76],[ZN,.60]],z),
        xW=z=>{const b=L([[ZT,.80],[-2.10,.84],[-1.90,.865],[1.90,.865],[2.08,.83],[ZN,.78]],z);   // la caisse de série…
               const f=Math.max(0,1-Math.abs(z-ZF)/.62,1-Math.abs(z-ZR)/.62);return b+.022*Math.min(1,f*1.6);},  // …et les ailes ÉLARGIES au-dessus des roues
        yS=z=>L([[ZT,.92],[-2.02,.95],[-1.30,.97],[0,.97],[1.05,.95],[1.70,.88],[2.02,.80],[ZN,.56]],z),
        yBas=z=>Math.max(U.arch(z,[ZF],ar,0),U.arch(z,[ZR],ar,0),L([[ZT,.32],[-2.08,.22],[2.08,.20],[ZN,.26]],z)),
        cab=z=>z>-1.31&&z<1.06,av=z=>z>=1.06;
  const S=z=>{
    const yb=yBas(z),xw=xW(z),c=yC(z),y2=Math.max(.28,yb+.04),y3=Math.max(.55,yb+.08),ys=Math.min(Math.max(yS(z),y3+.06),c-.03),
          yr=Math.min(y3+.085,JDM.mix(y3,ys,.55));
    let p4,p5;
    if(cab(z)){p4=[xw-.10,ys+.03];p5=[L([[-1.31,.66],[-.75,.64],[.30,.64],[1.06,.72]],z),c-.03];}
    else if(av(z)){p4=[xw-.08,ys+.02];p5=[xw*.66,c-.006];}
    else{p4=[xw-.09,ys+.03];p5=[xw*.70,c-.005];}                                                                 // la malle
    return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.012,yr],[xw-.045,ys],p4,p5,[0,c]]);
  };
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if(j===1&&z>ZR+R+.10&&z<ZF-R-.10)return 'k';                                                                  // le bas de caisse noir
    if(j===6&&cab(z)){if((z>-.06&&z<.04))return 'k';return (z>-1.08&&z<.94)?'g':'p';}                              // les vitres, le montant du milieu
    if(j===7&&z>.32&&z<1.03)return 'g';                                                                            // le pare-brise
    if(j===7&&z>-1.28&&z<-.78)return 'g';                                                                          // la lunette
    return 'p';});
  // LES FEUX ET LES BOUCHES : des formes de la tôle (voir JDM.forme, JDM.lampe) — de face (un peu d'en haut : le nez plonge), d'en haut, de dos
  const CoF=JDM.coque(zs,S,1.10,ZN),CoR=JDM.coque(zs,S,ZT,-1.60),DF=[0,-.40,-.92],DF0=[0,0,-1],DH=[0,-1,0],DR=[0,-.20,.98],DR0=[0,0,1];
  P.sym(sd=>{
    // LES PHARES : deux grands rectangles aux coins du nez
    JDM.lampe(P,CoF,'W',[[sd*.30,.605,2.17],[sd*.76,.585,2.12],[sd*.79,.72,2.05],[sd*.32,.74,2.10]],DF,{sx:.86,sy:.62});
    // LES ANTIBROUILLARDS RONDS, aux coins de la bouche
    JDM.lampeRonde(P,CoF,'W',[sd*.63,.40,ZN],.052,DF0);
    // LES FEUX ARRIÈRE en long, aux coins de la malle
    JDM.feu(P,JDM.lampe(P,CoR,'L',[[sd*.36,.80,ZT],[sd*.76,.80,ZT],[sd*.75,.93,-2.13],[sd*.36,.945,-2.15]],DR,{sx:.88,sy:.62}),.40,.13);
    JDM.retro(P,sd,xW(.88),yS(.88),.88);
  });
  JDM.forme(P,CoF,'k',[[-.25,.625,ZN],[.25,.625,ZN],[.26,.71,2.12],[-.26,.71,2.12]],DF);                                   // la calandre étroite entre les phares
  JDM.lampe(P,CoF,'i',[[-.46,.29,ZN],[.46,.29,ZN],[.50,.50,ZN],[-.50,.50,ZN]],DF0,{sx:.88,sy:.68});                       // LA GRANDE BOUCHE, et l'échangeur gris au fond
  JDM.forme(P,CoF,'k',[[-.19,yC(1.62),1.62],[.19,yC(1.62),1.62],[.21,yC(1.36),1.36],[-.21,yC(1.36),1.36]],DH);            // la prise du capot
  JDM.forme(P,CoR,'k',[[.76,.32,ZT],[-.76,.32,ZT],[-.76,.45,ZT],[.76,.45,ZT]],DR0);                                       // le bas du bouclier, noir (le pot y sort)
  CoF.fin();CoR.fin();
  P.box('k',1.48,.035,.16,0,.20,ZN-.05);                                                                                    // la lame
  // L'AILERON À DEUX ÉTAGES : les deux pieds plantés dans la malle, le grand plan, le petit plan dessous, les joues
  P.sym(sd=>{P.prism('k',[[-1.80,1.02],[-1.98,1.02],[-2.04,1.24],[-1.92,1.24]],.04,sd*.52);
             P.prism('p',[[-1.82,1.16],[-2.12,1.15],[-2.14,1.30],[-1.88,1.27]],.03,sd*.74);});
  P.box('p',1.50,.035,.30,0,1.255,-2.00,.08);
  P.box('p',1.44,.025,.20,0,1.125,-1.98,.05);
  K.commit(P);
  {const mP=K.mats&&K.mats.p;if(mP){mP.reflectivity=.22;mP.shininess=56;}}
  return {hl:[.54,.66,2.15],tl:[.56,.87,-2.18],wx:.75,wzF:ZF,wzR:-ZR,
          lpw:{R:R,w:.23,style:'rayons',n:5,jante:0xf1f1ee,accent:0xf1f1ee,branches:1}};
};
// LE GROS CANON, à droite, sous la poupe
ECH_POTS.speciale={p:[{t:'rond',r:.058,k:'c',dbl:1,k2:'C',len:.24,pts:[[-.50,.385,-2.20]]}]};
Object.assign(I18N,{'LA SPÉCIALE':'THE SPECIAL STAGE','Quatre portes, quatre roues motrices et un aileron de spéciale. Elle sort de la boue et elle veut la route.':'Four doors, four-wheel drive and a rally wing. She came out of the mud and she wants the road.'});
// >>> fin SHAPES.speciale (LA SPÉCIALE)
