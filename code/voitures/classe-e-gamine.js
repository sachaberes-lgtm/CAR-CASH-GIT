// <<< SHAPES.gamine (LA GAMINE, classe E) — début >>>
/* ===== LA GAMINE, LA CITADINE DE LA CLASSE E (2026-12-12, Sacha : récompense de la classe E du multijoueur, voir classes-atelier.js) =====
   La petite traction japonaise de 1997, trois portes (4,18 m, empattement 2,62 m, roues de 15 pouces), préparée comme celles qui tournent la nuit sur le
   périphérique d'Osaka : la plus modeste des six, mais déjà PRÉPARÉE. Ce qui la fait reconnaître : le hayon presque droit, le long toit, les phares en
   goutte, les feux arrière hauts aux coins du hayon.
   (2026-12-12, 3e passe, Sacha : « elles sont nulles […] on avait un aspect beaucoup plus poli, avec beaucoup moins de facettes […] mets-les en mode
   tuning […] chaque voiture doit avoir des éléments de tuning un peu différents ») la coque au STYLE POLI (16 tranches, 7 pans par section, arches en
   trapèze), et SON KIT : le capot carbone, l'aileron de toit levé sur deux pattes au-dessus du hayon, la lèvre avant en coin et ses deux canards, les élargisseurs
   noirs vissés, les bas de caisse, le crochet de remorquage rouge, le gros canon à droite, les jantes bronze à six branches. */
SHAPES.gamine=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.31,J=.03,ZF=1.25,ZR=-1.37,ZN=2.09,ZT=-2.09;
  const P=K.kit({p:{g:'p',c:0xf1efe6},k:{g:'m',c:0x16171a},K:{g:'g',c:0x0b0c10},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},H:{g:'k',c:0xd01e2a},
    g:{g:'g',c:0x1c2733},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  const ar=JDM.arche(R,J),zs=JDM.stations([ZT,-2.04,-1.99,-.40,.30,1.92,2.02,ZN],ZF,R,ZR,R);
  // le dessus : le hayon presque droit, le long toit plat, le pare-brise, le capot court qui plonge
  const yC=z=>L([[ZT,.88],[-2.04,.94],[-1.99,.985],[-1.556,1.29],[-.40,1.315],[.30,1.28],[.80,.925],[1.064,.90],[1.70,.85],[1.92,.785],[2.02,.71],[ZN,.56]],z),
        xW=z=>L([[ZT,.77],[-2.04,.80],[-1.82,.83],[ZR,.845],[ZF,.845],[1.70,.835],[1.92,.80],[2.02,.76],[ZN,.70]],z),
        yS=z=>L([[ZT,.83],[-1.99,.86],[-1.556,.89],[0,.90],[.80,.885],[1.436,.86],[1.70,.83],[1.92,.77],[2.02,.69],[ZN,.52]],z),          // la ceinture
        yBas=z=>Math.max(U.arch(z,[ZF],ar,0),U.arch(z,[ZR],ar,0),L([[ZT,.30],[-2.0,.21],[1.98,.20],[ZN,.27]],z)),
        cab=z=>z>-1.56&&z<.79,av=z=>z>=.79;
  const S=z=>{
    const yb=yBas(z),xw=xW(z),c=yC(z),y2=Math.max(.28,yb+.04),y3=Math.max(.48,yb+.10),ys=Math.min(Math.max(yS(z),y3+.06),c-.03);
    let p4,p5;
    if(cab(z)){p4=[xw-.09,ys+.03];p5=[L([[-1.556,.57],[-.40,.63],[.30,.63],[.80,.70]],z),c-.028];}
    else if(av(z)){p4=[xw-.07,ys+.02];p5=[xw*.66,c-.006];}                                                       // l'aile, puis le capot presque plat
    else{p4=[xw-.08,ys+.02];p5=[L([[ZT,.58],[-1.99,.58],[-1.556,.56]],z),c-.02];}                                  // le hayon
    return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.04,ys],p4,p5,[0,c]]);};
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if(j===5&&cab(z))return z>-1.184?'g':'p';                                                                     // les vitres (le montant arrière, plein)
    if(j===6&&z>.30&&z<.80)return 'g';                                                                            // le pare-brise
    if(j===6&&z>-1.99&&z<-1.556)return 'g';                                                                       // la vitre du hayon
    if(j===6&&z>.80&&z<2.02)return 'K';                                                                           // LE CAPOT CARBONE
    return 'p';});
  // LES FEUX ET LES BOUCHES : des formes de la tôle (voir JDM.forme) — vues de face (un peu d'en haut : le nez plonge), de dos
  const CoF=JDM.coque(zs,S,1.436,ZN),CoR=JDM.coque(zs,S,ZT,-1.82),DF=[0,-.42,-.91],DF0=[0,0,-1],DR=[0,-.20,.98],DR0=[0,0,1];
  P.sym(sd=>{
    JDM.lampe(P,CoF,'W',[[sd*.26,.545,2.09],[sd*.67,.495,2.07],[sd*.75,.645,2.0],[sd*.28,.63,2.05]],DF,{sx:.84,sy:.62});          // les phares en goutte
    JDM.feu(P,JDM.lampe(P,CoR,'L',[[sd*.47,.66,ZT],[sd*.73,.66,ZT],[sd*.75,.94,-2.02],[sd*.49,.94,-2.04]],DR,{sx:.80,sy:.84}),.26,.28);  // les feux hauts
    JDM.retro(P,sd,xW(.80),yS(.80),.80);
  });
  JDM.forme(P,CoF,'k',[[-.22,.555,ZN],[.22,.555,ZN],[.22,.605,ZN],[-.22,.605,ZN]],DF0);    // la calandre, une fente
  JDM.forme(P,CoF,'k',[[-.40,.31,ZN],[.40,.31,ZN],[.46,.45,ZN],[-.46,.45,ZN]],DF0);        // la bouche du bas
  JDM.forme(P,CoR,'k',[[.76,.30,ZT],[-.76,.30,ZT],[-.76,.43,ZT],[.76,.43,ZT]],DR0);        // le bas du bouclier, noir (le canon y sort)
  CoF.fin();CoR.fin();
  // ===== LE KIT : la lèvre en coin, les canards, les élargisseurs, les bas de caisse, le crochet rouge, l'aileron de toit =====
  P.prism('k',[[ZN+.10,.17],[1.86,.17],[1.86,.215],[ZN-.01,.30],[ZN+.10,.215]],1.50,0);                                       // LA LÈVRE AVANT, en coin
  P.sym(sd=>{
    JDM.canard(P,'k',sd,.72,.42,1.99,.15);                                                                                     // les canards
    for(const W of [ZF,ZR])JDM.elargi(P,'k',sd,W,R,J,xW(W),.05,.075);                                                          // les élargisseurs vissés
    P.box('k',.05,.08,1.68,sd*(xW(0)-.005),.25,-.06);                                                                          // les bas de caisse
  });
  P.box('H',.05,.11,.07,-.52,.30,ZN+.03);                                                                                      // LE CROCHET DE REMORQUAGE rouge
  P.box('k',1.30,.08,.16,0,.25,ZT+.05);                                                                                        // le diffuseur
  P.prism('p',[[-1.48,yC(-1.48)],[-1.48,yC(-1.48)+.05],[-1.66,yC(-1.48)+.035],[-1.70,yC(-1.70)-.02]],1.10,0);                                               // le bout du toit
  JDM.aileron(P,{z:-1.80,y:yC(-1.5)+.17,l:1.22,c:.32,inc:.10,ep:.045,kP:'k',joue:[.07,.10],pieds:[.36],base:[yC(-1.5)+.01,-1.50]});                 // L'AILERON DE TOIT, levé
  K.commit(P);
  {const mP=K.mats&&K.mats.p;if(mP){mP.reflectivity=.30;mP.shininess=82;}}   /* LE VERNIS POLI : le reflet court d'un seul trait sur les grands pans */
  return {hl:[.50,.58,2.08],tl:[.61,.80,-2.10],wx:.765,wzF:ZF,wzR:-ZR,
          lpw:{R:R,w:.23,style:'rayons',n:6,jante:0xb0843a,accent:0xb0843a,branches:1}};
};
// UN SEUL POT, LE GROS CANON, à droite, dans le bas noir du bouclier (pas dessous : il pendait)
ECH_POTS.gamine={p:[{t:'rond',r:.056,k:'c',dbl:1,k2:'C',len:.24,pts:[[-.46,.365,-2.11]]}]};
Object.assign(I18N,{'LA GAMINE':'THE KID','Petite, blanche, nerveuse : elle hurle dans les tours et ne lâche rien. Toutes les grandes ont commencé comme elle.':'Small, white, wired: she screams up the revs and never lets go. Every great one started out like her.'});
// >>> fin SHAPES.gamine (LA GAMINE)
