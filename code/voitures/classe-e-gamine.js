// <<< SHAPES.gamine (LA GAMINE, classe E) — début >>>
/* ===== LA GAMINE, LA CITADINE DE LA CLASSE E (2026-12-12, Sacha : récompense de la classe E du multijoueur, voir classes-atelier.js) =====
   La petite traction japonaise de 1997, trois portes, sur ses cotes réelles (4,18 × 1,69 × 1,36 m, empattement 2,62 m, roues de 15 pouces). La plus modeste
   des six, et c'est voulu : une caisse d'usine, blanche, propre, qui ne demande qu'à monter. Ce qui la fait reconnaître : le hayon presque droit, le long
   toit qui finit en becquet, les phares en goutte étirés vers les ailes, la calandre en fente, la bouche du bas, les feux arrière en hauteur aux coins du hayon,
   UN pot, à droite. Jantes d'usine à cinq branches.
   (2026-12-12, 2e passe, Sacha : « pas des carrés dessinés sur des plaques ») les feux, les bouches et les prises sont des FORMES DE LA TÔLE (JDM.lampe, JDM.forme) :
   plus de boîtes posées devant, plus de traits ni de lames dessinés. */
SHAPES.gamine=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.30,ZF=1.25,ZR=-1.37,ZN=2.09,ZT=-2.09;
  const P=K.kit({p:{g:'p',c:0xf1efe6},k:{g:'m',c:0x16171a},K:{g:'g',c:0x0b0c10},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},H:{g:'k',c:0xd01e2a},
    g:{g:'g',c:0x1c2733},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  const ar=JDM.arche(R),zs=JDM.stations([ZT,-2.04,-1.99,-1.62,-1.45,-.40,.30,.62,1.00,1.10,1.60,1.92,2.02,ZN],ZF,R,ZR,R);
  // le dessus : le hayon presque droit, la vitre de hayon, le long toit plat, le pare-brise, le capot court qui plonge
  const yC=z=>L([[ZT,.90],[-2.04,.96],[-1.99,1.01],[-1.62,1.33],[-1.45,1.36],[-.40,1.37],[.30,1.335],[.62,1.15],[1.00,.94],[1.10,.92],[1.60,.86],[1.92,.79],[2.02,.72],[ZN,.56]],z),
        xW=z=>L([[ZT,.77],[-2.04,.80],[-1.90,.83],[ZR,.845],[ZF,.845],[1.80,.83],[1.98,.79],[ZN,.72]],z),
        yS=z=>L([[ZT,.84],[-1.99,.88],[-1.62,.92],[0,.93],[1.00,.90],[1.60,.84],[1.92,.78],[ZN,.52]],z),          // la ceinture (l'épaule de la caisse)
        yBas=z=>Math.max(U.arch(z,[ZF],ar,0),U.arch(z,[ZR],ar,0),L([[ZT,.30],[-2.0,.21],[1.98,.20],[ZN,.27]],z)),
        cab=z=>z>-1.63&&z<1.01,av=z=>z>=1.01;
  const S=z=>{
    const yb=yBas(z),xw=xW(z),c=yC(z),y2=Math.max(.28,yb+.04),y3=Math.max(.46,yb+.08),ys=Math.min(Math.max(yS(z),y3+.06),c-.03),
          yr=JDM.mix(y3,ys,.55);
    let p4,p5;
    if(cab(z)){p4=[xw-.08,ys+.03];p5=[L([[-1.63,.55],[-1.45,.60],[-.40,.625],[.30,.625],[1.00,.71]],z),c-.03];}
    else if(av(z)){p4=[xw-.07,ys+.02];p5=[xw*.66,c-.006];}                                                       // l'aile, puis le capot presque plat
    else{p4=[xw-.08,ys+.02];p5=[L([[ZT,.58],[-1.99,.58],[-1.63,.55]],z),c-.02];}                                   // le hayon
    return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.012,yr],[xw-.04,ys],p4,p5,[0,c]]);};
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if(j===6&&cab(z)){if(z>-.34&&z<-.24)return 'k';return (z>-1.42&&z<.90)?'g':'p';}                              // les vitres, le montant noir au milieu
    if(j===7&&z>.32&&z<.98)return 'g';                                                                            // le pare-brise
    if(j===7&&z>-1.98&&z<-1.64)return 'g';                                                                        // la vitre du hayon
    return 'p';});
  // LE BECQUET au bout du toit (il déborde sur la vitre du hayon)
  P.prism('p',[[-1.50,1.33],[-1.50,1.375],[-1.76,1.365],[-1.80,1.33]],1.10,0);
  // LES FEUX ET LES BOUCHES : des formes de la tôle (voir JDM.forme) — vues de face (un peu d'en haut : le nez plonge), de dos
  const CoF=JDM.coque(zs,S,1.60,ZN),CoR=JDM.coque(zs,S,ZT,-1.55),DF=[0,-.42,-.91],DF0=[0,0,-1],DR=[0,-.20,.98],DR0=[0,0,1];
  P.sym(sd=>{
    // LES PHARES EN GOUTTE : larges et hauts au coin de l'aile, plus fins vers la calandre
    JDM.lampe(P,CoF,'W',[[sd*.26,.545,2.09],[sd*.67,.495,2.07],[sd*.75,.645,2.0],[sd*.28,.63,2.05]],DF,{sx:.84,sy:.62});
    // LES FEUX ARRIÈRE, hauts, aux coins du hayon
    JDM.feu(P,JDM.lampe(P,CoR,'L',[[sd*.47,.66,ZT],[sd*.73,.66,ZT],[sd*.75,.94,-2.02],[sd*.49,.94,-2.04]],DR,{sx:.80,sy:.84}),.26,.28);
    JDM.retro(P,sd,xW(.80),yS(.80),.80);
  });
  JDM.forme(P,CoF,'k',[[-.22,.555,ZN],[.22,.555,ZN],[.22,.605,ZN],[-.22,.605,ZN]],DF0);    // la calandre, une fente
  JDM.forme(P,CoF,'k',[[-.38,.33,ZN],[.38,.33,ZN],[.44,.45,ZN],[-.44,.45,ZN]],DF0);        // la bouche du bas
  JDM.forme(P,CoR,'k',[[.76,.30,ZT],[-.76,.30,ZT],[-.76,.43,ZT],[.76,.43,ZT]],DR0);        // le bas du bouclier, noir (le pot y sort)
  CoF.fin();CoR.fin();
  K.commit(P);
  {const mP=K.mats&&K.mats.p;if(mP){mP.reflectivity=.20;mP.shininess=48;}}   /* une laque d'usine : propre, sans plus (la profondeur viendra avec les classes) */
  return {hl:[.50,.58,2.08],tl:[.61,.80,-2.10],wx:.72,wzF:ZF,wzR:-ZR,
          lpw:{R:R,w:.21,style:'rayons',n:5,jante:0xc3c7cd,accent:0xc3c7cd,branches:1}};
};
// UN SEUL POT, à droite, dans le bas noir du bouclier (pas dessous : il pendait)
ECH_POTS.gamine={p:[{t:'rond',r:.042,k:'c',len:.22,pts:[[-.46,.37,-2.11]]}]};
Object.assign(I18N,{'LA GAMINE':'THE KID','Petite, blanche, nerveuse : elle hurle dans les tours et ne lâche rien. Toutes les grandes ont commencé comme elle.':'Small, white, wired: she screams up the revs and never lets go. Every great one started out like her.'});
// >>> fin SHAPES.gamine (LA GAMINE)
