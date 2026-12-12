// <<< SHAPES.gamine (LA GAMINE, classe E) — début >>>
/* ===== LA GAMINE, LA CITADINE DE LA CLASSE E (2026-12-12, Sacha : récompense de la classe E du multijoueur, voir classes-atelier.js) =====
   La petite traction japonaise de 1997, trois portes (4,18 m, empattement 2,62 m, roues de 15 pouces), préparée comme celles qui tournent la nuit sur le
   périphérique d'Osaka : la plus modeste des six, mais déjà PRÉPARÉE. Ce qui la fait reconnaître : le hayon presque droit, le long toit, les phares en
   goutte, les feux arrière hauts aux coins du hayon.
   (2026-12-12, 3e passe, Sacha : « elles sont nulles […] on avait un aspect beaucoup plus poli, avec beaucoup moins de facettes […] mets-les en mode
   tuning […] chaque voiture doit avoir des éléments de tuning un peu différents ») la coque au STYLE POLI (16 tranches, 7 pans par section, arches en
   trapèze), et SON KIT : le capot carbone, l'aileron de toit levé sur deux pattes au-dessus du hayon, la lèvre avant en coin et ses deux canards, les élargisseurs
   noirs vissés, les bas de caisse, le crochet de remorquage rouge, le gros canon à droite, les jantes bronze à six branches.
   (2026-12-12, 4e passe, Sacha : « les gens ils aiment toujours pas, inspire-toi des autres voitures […] débug-les ») comme LÉONIE et LE TORO NOIR :
   de grandes roues sous une caisse large et basse (JDM.tasse), l'arche qui suit le pneu, les cases à plat, les phares en MÈCHE ; les élargisseurs
   laissent place à LA BANDE ROUGE du flanc (les roues rentrent sous la caisse), les jantes d'usine argent à cinq branches. */
SHAPES.gamine=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.36,J=.03,SB=.23,ZF=1.25,ZR=-1.37,ZN=2.09,ZT=-2.09,Y=JDM.tasse(R,J,.82);
  const P=K.kit({p:{g:'p',c:0xf1efe6},k:{g:'m',c:0x16171a},K:{g:'g',c:0x0b0c10},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},H:{g:'k',c:0xd01e2a},
    g:{g:'g',c:0x1c2733},N:{g:'l',c:0xff3ea0},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  const ar=JDM.arche(R,J,SB),zs=JDM.stations([ZT,-2.04,-1.99,-1.40,-.40,.30,1.92,2.02,ZN],ZF,R,ZR,R);
  // le dessus : le hayon presque droit, le long toit plat, le pare-brise, le capot court qui plonge (tassé : la caisse assise sur ses grandes roues)
  const yC=z=>Y(L([[ZT,.88],[-2.04,.94],[-1.99,.975],[-1.40,1.29],[-.40,1.315],[.30,1.28],[.80,.925],[1.064,.90],[1.70,.85],[1.92,.785],[2.02,.71],[ZN,.56]],z)),
        xW=z=>L([[ZT,.835],[-2.04,.87],[-1.82,.90],[ZR,.915],[ZF,.915],[1.70,.905],[1.92,.87],[2.02,.83],[ZN,.77]],z),      // large : les roues rentrent SOUS la caisse (comme LÉONIE)
        yS=z=>Y(L([[ZT,.83],[-1.99,.86],[-1.40,.89],[0,.90],[.80,.885],[1.436,.86],[1.70,.83],[1.92,.77],[2.02,.69],[ZN,.52]],z)),          // la ceinture
        yBas=z=>Math.max(U.arch(z,[ZF],ar,0),U.arch(z,[ZR],ar,0),L([[ZT,.31],[-2.0,SB],[1.98,SB-.01],[ZN,.28]],z)),
        cab=z=>z>-1.41&&z<.785,av=z=>z>=.785;
  const S=z=>{
    const yb=yBas(z),xw=xW(z),c=yC(z),y2=Math.max(.29,yb+.04),y3=Math.max(.46,yb+.08),ys=Math.min(Math.max(yS(z),y3+.06),c-.03);
    let p4,p5;
    if(cab(z)){p4=[xw-.09,ys+.03];p5=[L([[-1.40,.58],[-.40,.64],[.30,.64],[.78,.71]],z),c-.028];}
    else if(av(z)){p4=[xw-.07,ys+.02];p5=[xw*.66,c-.006];}                                                       // l'aile, puis le capot presque plat
    else{p4=[xw-.08,ys+.02];p5=[L([[ZT,.59],[-1.99,.59],[-1.40,.58]],z),c-.02];}                                  // le hayon
    return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.04,ys],p4,p5,[0,c]]);};
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if(j===5&&cab(z))return (z>-1.154&&z<.70)?'g':'p';                                                 // (pas la dernière tranche : elle se couche sur l'aile)                                                                     // les vitres (le montant arrière, plein)
    if(j===6&&z>.30&&z<.80)return 'g';                                                                            // le pare-brise
    if(j===6&&z>-1.99&&z<-1.40)return 'g';                                                                       // la vitre du hayon
    if(j===6&&z>.80&&z<2.02)return 'K';                                                                           // LE CAPOT CARBONE
    return 'p';});
  // LES FEUX : DES MÈCHES (des bandes de lumière fines, formes de la tôle) — vues de face (un peu d'en haut : le nez plonge), de dos
  const CoF=JDM.coque(zs,S,1.70,ZN),CoR=JDM.coque(zs,S,ZT,-1.82),DF=[0,-.42,-.91],DF0=[0,0,-1],DR=[0,-.20,.98],DR0=[0,0,1];
  let hl=null,tl=null;
  P.sym(sd=>{
    const h9=JDM.phare(P,CoF,[[sd*.28,.575,ZN],[sd*.68,.545,2.07],[sd*.73,.625,2.03],[sd*.29,.65,2.08]],DF);if(sd>0)hl=h9;                        // les phares en mèche, tirés vers l'aile
    const t9=JDM.meche(P,CoR,'L',[[sd*.44,Y(.76),ZT],[sd*.74,Y(.76),ZT],[sd*.75,Y(.83),-2.06],[sd*.45,Y(.83),-2.07]],DR);JDM.feu(P,t9,.30,.07);if(sd>0)tl=t9;  // les feux en mèche, hauts
    JDM.retro(P,sd,xW(.80),yS(.80),.80);
  });
  JDM.forme(P,CoF,'K',[[-.26,.50,ZN],[.26,.50,ZN],[.27,.54,ZN],[-.27,.54,ZN]],DF0);         // la calandre, une fente
  JDM.forme(P,CoF,'k',[[-.42,.31,ZN],[.42,.31,ZN],[.48,.42,ZN],[-.48,.42,ZN]],DF0);         // la bouche du bas, en trapèze
  JDM.forme(P,CoR,'k',[[.70,.32,ZT],[-.70,.32,ZT],[-.74,.46,ZT],[.74,.46,ZT]],DR0);         // le bas du bouclier, noir (le canon y sort)
  CoF.fin();CoR.fin();
  // ===== LE KIT : la lèvre en coin, les canards, les élargisseurs, les bas de caisse, le crochet rouge, l'aileron de toit =====
  P.prism('k',[[ZN+.10,.18],[1.86,.18],[1.86,.225],[ZN-.01,.30],[ZN+.10,.225]],1.56,0);                                       // LA LÈVRE AVANT, en coin
  P.sym(sd=>{
    JDM.canard(P,'k',sd,.76,.42,1.99,.15);                                                                                     // les canards
    P.box('H',.012,.05,ZF-ZR-2*R-.24,sd*(xW(0)+.001),.50,(ZF+ZR)/2);                                                          // LA BANDE ROUGE du flanc
    P.box('p',.05,.08,1.52,sd*(xW(0)-.005),SB+.03,-.06);                                                                      // les bas de caisse
  });
  P.box('H',.05,.11,.07,-.52,.31,ZN+.03);                                                                                      // LE CROCHET DE REMORQUAGE rouge
  P.box('k',1.30,.08,.16,0,.26,ZT+.05);                                                                                        // le diffuseur
  P.prism('p',[[-1.30,yC(-1.30)-.03],[-1.30,yC(-1.30)+.04],[-1.50,yC(-1.30)+.025],[-1.54,yC(-1.54)-.03]],1.04,0);               // le bout du toit
  /* (6e passe, Sacha : « inspiration Cars […] des ailerons énormes, des pots d'échappement stylés […] pousse ça plus loin ») LA PETITE QUI CRÂNE : un aileron
     TROP GRAND pour elle, perché sur deux hautes pattes chromées plantées dans le hayon, plus large que la caisse, ses grandes joues et son volet rouges ;
     le canon géant au feu rose, LE NÉON ROSE, les branches roses des jantes */
  JDM.aileron(P,{z:-2.10,y:yC(-1.36)+.40,l:1.66,c:.38,inc:.12,ep:.045,kP:'k',kV:'H',kJ:'H',kM:'c',lp:.04,volet:1,joue:[.22,.14],pieds:[.36],base:[yC(-2.03)-.02,-2.03]});   /* (7e passe) les pattes plantées dans la tôle derrière la vitre du hayon, pas dans la vitre */
  JDM.neon(K,P,'N',{x:xW(0)+.012,y:SB+.01,z0:ZR+R+.14,z1:ZF-R-.14,c:0xff3ea0,w:2.2,l:4.4});
  JDM.cases(P);K.commit(P);
  return {hl:hl,tl:tl,wx:.76,wzF:ZF,wzR:-ZR,
          lpw:{R:R,w:.30,style:'rayons',n:5,jante:0xe9ecf0,accent:0xff3ea0,branches:1}};
};
// UN SEUL POT, LE GROS CANON, à droite, dans le bas noir du bouclier (pas dessous : il pendait)
ECH_POTS.gamine={p:[{t:'rond',r:.095,ev:1.3,k:'c',dbl:1,k2:'C',lueur:'P',len:.30,pts:[[-.44,.335,-2.11]]}]};   /* (6e passe) LE CANON GÉANT en trompette, le feu rose au fond */
Object.assign(I18N,{'LA GAMINE':'THE KID','Petite, blanche, nerveuse : elle hurle dans les tours et ne lâche rien. Toutes les grandes ont commencé comme elle.':'Small, white, wired: she screams up the revs and never lets go. Every great one started out like her.'});
// >>> fin SHAPES.gamine (LA GAMINE)
