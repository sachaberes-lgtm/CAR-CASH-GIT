// <<< SHAPES.foudre (LA FOUDRE BLEUE, classe A) — début >>>
/* ===== LA FOUDRE BLEUE, LA GT DE COURSE DE LA CLASSE A (2026-12-12, Sacha : récompense de la classe A du multijoueur, voir classes-atelier.js) =====
   Le coupé à quatre roues motrices de 1999, la reine des courses de nuit, sur ses cotes réelles (4,60 × 1,79 × 1,36 m, empattement 2,67 m, roues de 18 pouces).
   L'avant-dernière marche : la première des six en LAQUE MÉTALLISÉE (le bleu de baie), avec du CARBONE et des jantes FORGÉES BRONZE. Ce qui la fait
   reconnaître : la caisse carrée et musclée, les ailes gonflées, la bouche géante et l'échangeur, les prises de frein, la prise du capot, les phares en lame qui
   pincent vers la calandre, LES QUATRE FEUX RONDS, le grand aileron réglable, le diffuseur en carbone, le canon de titane.
   (2026-12-12, 2e passe, Sacha : « pas des carrés dessinés sur des plaques ») les feux, les bouches et les prises sont des FORMES DE LA TÔLE (JDM.lampe, JDM.forme) :
   plus de boîtes posées devant, plus de traits ni de lames dessinés. */
SHAPES.foudre=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.33,ZF=1.33,ZR=-1.335,ZN=2.30,ZT=-2.30;
  const P=K.kit({p:{g:'k',c:0x1d58c8},k:{g:'m',c:0x141518},K:{g:'g',c:0x0b0c10},x:{g:'g',c:0x16181d},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},
    i:{g:'k',c:0x4c5159},g:{g:'g',c:0x1c2733},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  const ar=JDM.arche(R,.035),zs=JDM.stations([ZT,-2.24,-2.16,-1.42,-1.30,-.72,.30,.62,1.10,1.20,1.80,2.12,2.22,ZN],ZF,R,ZR,R);
  // le dessus : la malle haute et plate, la lunette, le toit, le pare-brise, le long capot plat, le nez carré
  const yC=z=>L([[ZT,1.00],[-2.24,1.04],[-2.16,1.05],[-1.42,1.07],[-1.30,1.11],[-.72,1.355],[.30,1.35],[.62,1.20],[1.10,.985],[1.20,.97],[1.80,.92],[2.12,.84],[2.22,.77],[ZN,.62]],z),
        xW=z=>{const b=L([[ZT,.82],[-2.24,.86],[-2.05,.88],[2.05,.88],[2.22,.85],[ZN,.80]],z),
               f=Math.max(0,1-Math.abs(z-ZF)/.66,1-Math.abs(z-ZR)/.66);return b+.026*Math.min(1,f*1.6);},       // les ailes GONFLÉES
        yS=z=>L([[ZT,.94],[-2.16,.97],[-1.30,.99],[0,.98],[1.10,.96],[1.80,.90],[2.12,.84],[ZN,.60]],z),           // la ceinture, une arête vive
        yBas=z=>Math.max(U.arch(z,[ZF],ar,0),U.arch(z,[ZR],ar,0),L([[ZT,.30],[-2.20,.20],[2.20,.17],[ZN,.22]],z)),
        cab=z=>z>-1.31&&z<1.11,av=z=>z>=1.11;
  const S=z=>{
    const yb=yBas(z),xw=xW(z),c=yC(z),y2=Math.max(.27,yb+.04),y3=Math.max(.50,yb+.08),ys=Math.min(Math.max(yS(z),y3+.06),c-.03),
          yr=JDM.mix(y3,ys,.6);
    let p4,p5;
    if(cab(z)){p4=[xw-.12,ys+.025];p5=[L([[-1.31,.66],[-.72,.64],[.30,.64],[1.11,.73]],z),c-.03];}
    else if(av(z)){p4=[xw-.06,ys+.015];p5=[xw*.70,c-.004];}                                                       // l'aile carrée, le capot plat
    else{p4=[xw-.08,ys+.02];p5=[xw*.72,c-.004];}
    return JDM.sec([[0,yb],[xw-.05,yb],[xw-.008,y2],[xw,y3],[xw-.006,yr],[xw-.03,ys],p4,p5,[0,c]]);              // le flanc droit, l'épaule vive
  };
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if(j===1&&z>ZR+R+.10&&z<ZF-R-.10)return 'k';                                                                  // les bas de caisse en carbone
    if(j===6&&cab(z)){if(z>-.10&&z<0)return 'x';return (z>-1.08&&z<1.00)?'g':'p';}
    if(j===7&&z>.32&&z<1.08)return 'g';
    if(j===7&&z>-1.28&&z<-.75)return 'g';
    return 'p';});
  // LES FEUX ET LES BOUCHES : des formes de la tôle (voir JDM.forme, JDM.lampe)
  const CoF=JDM.coque(zs,S,1.50,ZN),CoR=JDM.coque(zs,S,ZT,-1.60),DF=[0,-.42,-.91],DF0=[0,0,-1],DH=[0,-1,0],DR=[0,-.12,.99],DR0=[0,0,1];
  P.sym(sd=>{
    // LES PHARES EN LAME : un trapèze qui pince vers la calandre
    JDM.lampe(P,CoF,'W',[[sd*.34,.655,2.29],[sd*.78,.67,2.25],[sd*.80,.79,2.16],[sd*.38,.77,2.23]],DF,{sx:.86,sy:.60});
    // LES PRISES DE FREIN aux coins du bouclier
    JDM.forme(P,CoF,'k',[[sd*.58,.27,ZN],[sd*.78,.27,ZN],[sd*.78,.44,ZN],[sd*.60,.44,ZN]],DF0);
    // LES QUATRE FEUX RONDS : deux par côté
    for(const x of [.64,.43])JDM.feu(P,JDM.lampeRonde(P,CoR,'L',[sd*x,.865,ZT],.078,DR),.16,.16);
    JDM.retro(P,sd,xW(.94),yS(.94),.94);
  });
  JDM.forme(P,CoF,'k',[[-.29,.655,ZN],[.29,.655,ZN],[.31,.77,2.235],[-.31,.77,2.235]],DF);                                 // la calandre noire entre les phares
  JDM.lampe(P,CoF,'i',[[-.44,.28,ZN],[.44,.28,ZN],[.46,.54,ZN],[-.46,.54,ZN]],DF0,{sx:.90,sy:.72});                       // LA BOUCHE GÉANTE, et l'échangeur argent au fond
  JDM.forme(P,CoF,'k',[[-.25,yC(2.05),2.05],[.25,yC(2.05),2.05],[.25,yC(1.86),1.86],[-.25,yC(1.86),1.86]],DH);           // la prise d'air du capot
  JDM.forme(P,CoR,'k',[[.78,.30,ZT],[-.78,.30,ZT],[-.78,.48,ZT],[.78,.48,ZT]],DR0);                                       // le bas du bouclier, noir (le canon y sort)
  CoF.fin();CoR.fin();
  P.box('k',1.62,.035,.22,0,.17,ZN-.08);                                                                                    // la lame de carbone
  P.box('k',1.52,.13,.26,0,.25,ZT+.10);                                                                                     // le diffuseur de carbone
  // LE GRAND AILERON RÉGLABLE : les deux pieds, le plan en carbone, le volet couleur caisse, les joues
  P.sym(sd=>{P.prism('k',[[-1.86,1.06],[-2.04,1.06],[-2.10,1.26],[-1.98,1.26]],.045,sd*.55);
             P.prism('k',[[-1.88,1.21],[-2.20,1.20],[-2.22,1.34],[-1.93,1.32]],.025,sd*.80);});
  P.box('k',1.60,.04,.32,0,1.285,-2.04,.08);P.box('p',1.56,.025,.12,0,1.33,-2.20,.40);
  K.commit(P);
  {const mP=K.mats&&K.mats.k;if(mP){mP.reflectivity=.38;mP.shininess=100;}}   /* LE MÉTALLISÉ : le reflet prend la couleur de la laque (la nuit, la caisse brille bleu) */
  return {hl:[.56,.72,2.25],tl:[.54,.865,-2.31],wx:.78,wzF:ZF,wzR:-ZR,
          lpw:{R:R,w:.26,style:'rayons',n:6,jante:0xb0843a,accent:0xb0843a,branches:1,ecrous:5}};
};
// LE CANON DE TITANE, à droite, dans le diffuseur
ECH_POTS.foudre={p:[{t:'rond',r:.074,k:'h',dbl:1,k2:'C',len:.28,pts:[[-.60,.40,-2.33]]}]};
Object.assign(I18N,{'LA FOUDRE BLEUE':'THE BLUE LIGHTNING','Quatre roues motrices, quatre feux ronds, et la nuit lui appartient. Quand elle passe, tout le parking se retourne.':'All-wheel drive, four round taillights, and the night is hers. When she rolls by, the whole car park turns around.'});
// >>> fin SHAPES.foudre (LA FOUDRE BLEUE)
