// <<< SHAPES.indestructible (L'INDESTRUCTIBLE, classe B) — début >>>
/* ===== L'INDESTRUCTIBLE, LA GT DE LA CLASSE B (2026-12-12, Sacha : récompense de la classe B du multijoueur, voir classes-atelier.js) =====
   La grande GT à six cylindres en ligne de 1993, celle que les préparateurs poussent à mille chevaux sans ouvrir le moteur, sur ses cotes réelles (4,52 × 1,81 ×
   1,28 m, empattement 2,55 m, roues de 18 pouces). La première des six à avoir une LAQUE PROFONDE (un orange bonbon, verni épais) et un pot en TITANE.
   Ce qui la fait reconnaître : le long nez arrondi, le capot plus bas que les ailes, les phares étirés sur le haut des ailes, la grande
   bouche du bouclier entre deux prises, la bulle du toit, LE GRAND AILERON EN ANSE qui naît des hanches et passe haut au-dessus de la malle, les DEUX FEUX
   RONDS par côté, LE gros canon de titane.
   (2026-12-12, 2e passe, Sacha : « pas des carrés dessinés sur des plaques ») les feux, les bouches et les prises sont des FORMES DE LA TÔLE (JDM.lampe, JDM.forme) :
   plus de boîtes posées devant, plus de traits ni de lames dessinés. */
SHAPES.indestructible=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.33,ZF=1.24,ZR=-1.31,ZN=2.26,ZT=-2.26;
  const P=K.kit({p:{g:'p',c:0xff5e0c},k:{g:'m',c:0x141518},K:{g:'g',c:0x0b0c10},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},
    g:{g:'g',c:0x1c2733},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  const ar=JDM.arche(R,.03),zs=JDM.stations([ZT,-2.20,-2.10,-1.70,-1.42,-1.00,-.55,.25,.60,1.00,1.40,1.80,2.06,2.17,ZN],ZF,R,ZR,R);
  // le dessus (au milieu) : la poupe ronde, la lunette, la bulle du toit, le pare-brise couché, le capot long et sa bosse, le nez rond
  const yC=z=>L([[ZT,.93],[-2.20,.98],[-2.10,1.00],[-1.70,1.01],[-1.42,1.04],[-1.00,1.17],[-.55,1.27],[.25,1.275],[.60,1.12],[1.00,.90],[1.40,.86],[1.80,.80],[2.06,.68],[2.17,.60],[ZN,.50]],z),
        xW=z=>L([[ZT,.80],[-2.20,.86],[-2.0,.895],[ZR,.905],[-.60,.875],[.40,.87],[ZF,.90],[1.80,.88],[2.06,.82],[2.17,.76],[ZN,.68]],z),
        yF=z=>L([[1.00,.91],[ZF,.905],[1.80,.84],[2.06,.72],[2.17,.63],[ZN,.53]],z),                               // la crête des ailes avant
        yS=z=>L([[ZT,.88],[-2.10,.92],[-1.70,.94],[ZR,.93],[-.55,.89],[.60,.88],[1.00,.89]],z),
        yBas=z=>Math.max(U.arch(z,[ZF],ar,0),U.arch(z,[ZR],ar,0),L([[ZT,.30],[-2.16,.19],[2.14,.17],[ZN,.24]],z)),
        cab=z=>z>-1.43&&z<1.01,av=z=>z>=1.01;
  const S=z=>{
    const yb=yBas(z),xw=xW(z),c=yC(z),y2=Math.max(.27,yb+.04),y3=Math.max(.46,yb+.08);
    if(av(z)){const yf=yF(z),ys=Math.min(Math.max(yf-.10,y3+.06),yf-.03),yr=JDM.mix(y3,ys,.5);
      return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.02,yr],[xw-.07,ys],[xw-.18,yf],[L([[1.00,.54],[1.80,.50],[ZN,.36]],z),c+.012],[0,c]],6);}
    const ys=Math.min(Math.max(yS(z),y3+.06),c-.03),yr=JDM.mix(y3,ys,.5);
    let p4,p5;
    if(cab(z)){p4=[xw-.14,ys+.03];p5=[L([[-1.43,.62],[-1.00,.58],[-.55,.55],[.25,.55],[.60,.60],[1.01,.68]],z),c-.035];}
    else{p4=[xw-.13,ys+.03];p5=[xw*.68,c-.012];}
    return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.02,yr],[xw-.065,ys],p4,p5,[0,c]]);
  };
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if(j===6&&cab(z))return (z>-.98&&z<.92)?'g':'p';
    if(j===7&&z>.27&&z<.98)return 'g';
    if(j===7&&z>-1.40&&z<-.58)return 'g';
    return 'p';});
  // LES FEUX ET LES BOUCHES : des formes de la tôle (voir JDM.forme, JDM.lampe)
  const CoF=JDM.coque(zs,S,1.40,ZN),CoR=JDM.coque(zs,S,ZT,-1.60),DF=[0,-.68,-.73],DF0=[0,0,-1],DR=[0,-.12,.99],DR0=[0,0,1];
  P.sym(sd=>{
    // LES PHARES ÉTIRÉS : ils partent du coin du bouclier et remontent le long de l'aile
    JDM.lampe(P,CoF,'W',[[sd*.43,.53,2.23],[sd*.70,.53,2.15],[sd*.76,.76,1.88],[sd*.58,.79,1.92]],DF,{sx:.78,sy:.74});
    // LES PRISES des coins du bouclier
    JDM.forme(P,CoF,'k',[[sd*.47,.23,ZN],[sd*.66,.23,ZN],[sd*.64,.34,ZN],[sd*.49,.35,ZN]],DF0);
    // LES FEUX ARRIÈRE : DEUX FEUX RONDS par côté (le grand dehors, le petit dedans)
    for(const [x,r] of [[.63,.072],[.44,.062]])JDM.feu(P,JDM.lampeRonde(P,CoR,'L',[sd*x,.80,ZT],r,DR),r*2,r*2);
    JDM.retro(P,sd,xW(.76),yS(.76),.76);
  });
  JDM.rond(P,CoF,'k',[0,.33,ZN],.27,DF0,{ry:.082});                                                                          // LA GRANDE BOUCHE du bouclier
  JDM.forme(P,CoR,'k',[[.74,.30,ZT],[-.74,.30,ZT],[-.74,.47,ZT],[.74,.47,ZT]],DR0);                                       // le bas du bouclier, noir (le canon y sort)
  CoF.fin();CoR.fin();
  P.box('k',1.50,.03,.18,0,.17,ZN-.08);                                                                                     // la lame
  P.box('k',1.44,.10,.20,0,.25,ZT+.08);                                                                                     // le diffuseur
  // LE GRAND AILERON EN ANSE : deux montants qui naissent des hanches, le plan haut au-dessus de la malle
  P.sym(sd=>P.prism('p',[[-1.78,1.00],[-2.02,1.00],[-2.12,1.17],[-1.98,1.19]],.055,sd*.76));
  P.box('p',1.58,.036,.30,0,1.185,-2.05,.08);
  K.commit(P);
  {const mP=K.mats&&K.mats.p;if(mP){mP.reflectivity=.32;mP.shininess=92;}}   /* LA LAQUE PROFONDE : un vernis épais, le reflet dessine les courbes */
  return {hl:[.60,yF(1.98)+.02,2.06],tl:[.54,.80,-2.27],wx:.76,wzF:ZF,wzR:-ZR,
          lpw:{R:R,w:.25,style:'multi',n:10,jante:0xd6dae0}};
};
// LE GROS CANON DE TITANE (l'acier bleui par la chaleur), à droite
ECH_POTS.indestructible={p:[{t:'rond',r:.068,k:'h',dbl:1,k2:'C',len:.26,pts:[[-.52,.40,-2.29]]}]};
Object.assign(I18N,{"L'INDESTRUCTIBLE":'THE UNBREAKABLE','Six cylindres en ligne, mille chevaux en réserve et un aileron en anse. On peut tout lui demander, elle ne casse jamais.':'Straight six, a thousand horsepower in reserve and a hoop wing. Ask her anything, she never breaks.'});
// >>> fin SHAPES.indestructible (L'INDESTRUCTIBLE)
