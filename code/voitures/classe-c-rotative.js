// <<< SHAPES.rotative (LA ROTATIVE, classe C) — début >>>
/* ===== LA ROTATIVE, LE COUPÉ DE LA CLASSE C (2026-12-12, Sacha : récompense de la classe C du multijoueur, voir classes-atelier.js) =====
   Le coupé à moteur rotatif de 1992, sur ses cotes réelles (4,29 × 1,76 × 1,23 m, empattement 2,43 m, roues de 17 pouces). Le milieu de l'échelle : la première
   vraie sportive, toute en courbes, plus basse que tout ce qui précède. Ce qui la fait reconnaître : le nez bas et pointu, la bouche ovale, les ailes avant PLUS
   HAUTES que le capot (les phares escamotables dorment dedans), le toit à double bosse, la grande lunette bombée, les hanches, L'AILERON EN ARCEAU, la barre
   fumée des feux arrière et ses feux RONDS, les deux sorties. Le jaune de compétition.
   (2026-12-12, 2e passe, Sacha : « pas des carrés dessinés sur des plaques ») les feux, les bouches et les prises sont des FORMES DE LA TÔLE (JDM.lampe, JDM.forme) :
   plus de boîtes posées devant, plus de traits ni de lames dessinés. */
SHAPES.rotative=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.31,ZF=1.18,ZR=-1.245,ZN=2.14,ZT=-2.14;
  const P=K.kit({p:{g:'p',c:0xf7bd14},k:{g:'m',c:0x141518},K:{g:'g',c:0x0b0c10},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},
    g:{g:'g',c:0x1c2733},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  const ar=JDM.arche(R,.03),zs=JDM.stations([ZT,-2.08,-1.98,-1.56,-1.40,-.95,-.58,-.30,.15,.50,.96,1.30,1.72,1.98,2.07,ZN],ZF,R,ZR,R);
  // le dessus (au milieu) : la poupe courte, la lunette bombée, la double bosse du toit, le pare-brise, le capot bas qui plonge vers le nez pointu
  const yC=z=>L([[ZT,.92],[-2.08,.97],[-1.98,.99],[-1.56,1.00],[-1.40,1.04],[-.95,1.15],[-.58,1.205],[-.30,1.215],[.15,1.20],[.50,1.07],[.96,.855],[1.30,.80],[1.72,.73],[1.98,.63],[2.07,.57],[ZN,.48]],z),
        xW=z=>L([[ZT,.78],[-2.08,.83],[-1.90,.865],[ZR,.88],[-.70,.86],[-.20,.835],[.50,.835],[.90,.85],[ZF,.88],[1.72,.84],[1.98,.76],[2.07,.70],[ZN,.62]],z),
        yF=z=>L([[.96,.885],[ZF,.87],[1.72,.81],[1.98,.70],[2.07,.62],[ZN,.52]],z),                               // la CRÊTE des ailes avant
        yS=z=>L([[ZT,.86],[-1.98,.90],[-1.56,.92],[ZR,.90],[-.58,.86],[.50,.83],[.96,.84]],z),                       // l'épaule des hanches, la ceinture
        yBas=z=>Math.max(U.arch(z,[ZF],ar,0),U.arch(z,[ZR],ar,0),L([[ZT,.30],[-2.04,.19],[2.02,.17],[ZN,.24]],z)),
        cab=z=>z>-1.57&&z<.97,av=z=>z>=.97;
  const S=z=>{
    const yb=yBas(z),xw=xW(z),c=yC(z),y2=Math.max(.27,yb+.04),y3=Math.max(.44,yb+.08);
    if(av(z)){const yf=yF(z),ys=Math.min(Math.max(yf-.10,y3+.06),yf-.03),yr=JDM.mix(y3,ys,.5);              // l'aile monte en galet jusqu'à sa crête…
      return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.02,yr],[xw-.07,ys],[xw-.17,yf],[L([[.96,.50],[1.40,.46],[2.0,.40],[ZN,.34]],z),c+.006],[0,c]],6);} // …puis le capot plus bas
    const ys=Math.min(Math.max(yS(z),y3+.06),c-.03),yr=JDM.mix(y3,ys,.5);
    let p4,p5;
    if(cab(z)){p4=[xw-.13,ys+.03];p5=[L([[-1.57,.60],[-.95,.56],[-.30,.52],[.15,.52],[.50,.58],[.97,.66]],z),c-.035];}
    else{p4=[xw-.12,ys+.03];p5=[xw*.66,c-.01];}                                                                  // les hanches qui roulent sur la poupe
    return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.02,yr],[xw-.06,ys],p4,p5,[0,c]]);
  };
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if(j===6&&cab(z))return (z>-.60&&z<.88)?'g':'p';                                                              // les vitres (le petit carreau de custode compris)
    if(j===7&&z>.17&&z<.94)return 'g';                                                                            // le pare-brise
    if(j===7&&z>-1.52&&z<-.60)return 'g';                                                                         // LA GRANDE LUNETTE BOMBÉE
    return 'p';});
  // LES FEUX ET LES BOUCHES : des formes de la tôle (voir JDM.forme, JDM.lampe)
  const CoF=JDM.coque(zs,S,1.60,ZN),CoR=JDM.coque(zs,S,ZT,-1.55),DF0=[0,0,-1],DR=[0,-.12,.99],DR0=[0,0,1];
  P.sym(sd=>{
    // LES FEUX DE NEZ : une lampe ovale de chaque côté de la bouche (les vrais phares dorment fermés sous la crête des ailes)
    JDM.lampeRonde(P,CoF,'W',[sd*.45,.425,ZN],.10,DF0,{ry:.022,bord:.016});
    // LES FEUX ARRIÈRE : DEUX FEUX RONDS par côté, dans la barre fumée
    for(const [x,r] of [[.56,.060],[.38,.054]])JDM.feu(P,JDM.rond(P,CoR,'L',[sd*x,.815,ZT],r,DR,{off:.016}),r*2,r*2);
    JDM.retro(P,sd,xW(.72),yS(.72),.72);
  });
  JDM.forme(P,CoR,'k',[[.70,.755,ZT],[-.70,.755,ZT],[-.62,.875,ZT],[.62,.875,ZT]],DR);                                    // LA BARRE FUMÉE d'un bout à l'autre
  JDM.rond(P,CoF,'k',[0,.33,ZN],.30,DF0,{ry:.062});                                                                         // LA BOUCHE OVALE du nez
  JDM.forme(P,CoR,'k',[[.72,.30,ZT],[-.72,.30,ZT],[-.72,.44,ZT],[.72,.44,ZT]],DR0);                                       // le bas du bouclier, noir (les pots y sortent)
  CoF.fin();CoR.fin();
  P.box('k',1.36,.03,.16,0,.17,ZN-.08);                                                                                     // la lame
  // L'AILERON EN ARCEAU : il naît des hanches, monte, et passe en pont au-dessus de la malle
  P.sym(sd=>P.prism('p',[[-1.70,.99],[-1.92,.99],[-2.02,1.10],[-1.86,1.10]],.05,sd*.70));
  P.box('p',1.44,.032,.24,0,1.105,-1.94,.08);
  K.commit(P);
  {const mP=K.mats&&K.mats.p;if(mP){mP.reflectivity=.25;mP.shininess=64;}}
  return {hl:[.45,.425,2.15],tl:[.48,.815,-2.15],wx:.75,wzF:ZF,wzR:-ZR,
          lpw:{R:R,w:.23,style:'rayons',n:6,jante:0xa9afb7,accent:0xa9afb7,branches:1}};
};
// LES DEUX SORTIES, une de chaque côté sous le pare-chocs
ECH_POTS.rotative={p:[{t:'rond',r:.05,k:'c',dbl:1,k2:'C',len:.24,pts:[[.46,.37,-2.17],[-.46,.37,-2.17]]}]};
Object.assign(I18N,{'LA ROTATIVE':'THE ROTARY','Pas de pistons, juste un triangle qui tourne à neuf mille tours. Jaune, basse, et elle ne demande jamais pardon.':'No pistons, just a triangle spinning at nine thousand rpm. Yellow, low, and she never says sorry.'});
// >>> fin SHAPES.rotative (LA ROTATIVE)
