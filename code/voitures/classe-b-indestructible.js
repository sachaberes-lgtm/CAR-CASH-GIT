// <<< SHAPES.indestructible (L'INDESTRUCTIBLE, classe B) — début >>>
/* ===== L'INDESTRUCTIBLE, LA GT DE LA CLASSE B (2026-12-12, Sacha : récompense de la classe B du multijoueur, voir classes-atelier.js) =====
   La grande GT à six cylindres en ligne de 1993 (4,52 m, empattement 2,55 m, roues de 18 pouces), celle que les préparateurs poussent à mille chevaux
   sans ouvrir le moteur. Ce qui la fait reconnaître : le long capot, la bulle du toit, les phares étirés le long des ailes, la grande bouche, les QUATRE
   FEUX RONDS, le gros canon en titane. L'orange bonbon.
   (2026-12-12, 3e passe, Sacha : « moins de facettes […] chaque voiture doit avoir des éléments de tuning un peu différents […] plus extravagantes ») la coque
   au STYLE POLI (arches en trapèze, 7 pans par section), et SON KIT, celui des rois de la rue : L'AILERON EN ANSE GÉANT couleur caisse, planté sur les
   hanches et plus haut que le toit, les ailes GONFLÉES d'un seul bloc (pas vissées : la caisse elle-même s'élargit), les deux écopes du capot, la grande
   lame et ses deux déflecteurs, les bas de caisse, le grand diffuseur à ailettes, les jantes chromées à dix rayons. */
SHAPES.indestructible=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.33,J=.03,ZF=1.24,ZR=-1.31,ZN=2.26,ZT=-2.26,G=.06;
  const P=K.kit({p:{g:'p',c:0xff5e0c},k:{g:'m',c:0x141518},K:{g:'g',c:0x0b0c10},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},
    g:{g:'g',c:0x1c2733},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  // LES AILES GONFLÉES : la caisse s'élargit de G au-dessus de chaque roue (le plat de l'arche), et revient à sa largeur à R+.35 du moyeu
  const gonfle=z=>{let f=0;for(const W of [ZF,ZR])f=Math.max(f,U.cl(1-(Math.abs(z-W)-R*.62)/(R*.38+.35),0,1));return G*f;};
  const ar=JDM.arche(R,J),zs=JDM.stations([ZT,-2.20,-2.10,-.55,.25,2.06,2.17,ZN,ZF-R-.35,ZF+R+.35,ZR-R-.35,ZR+R+.35],ZF,R,ZR,R);
  // le dessus (au milieu) : la poupe ronde, la lunette, la bulle du toit, le pare-brise couché, le long capot, le nez rond
  const yC=z=>L([[ZT,.93],[-2.20,.98],[-2.10,1.00],[-1.79,1.01],[-1.515,1.035],[-.83,1.235],[-.55,1.27],[.25,1.275],[1.035,.90],[1.445,.86],[1.72,.82],[2.06,.68],[2.17,.60],[ZN,.50]],z),
        xW=z=>L([[ZT,.80],[-2.20,.86],[-1.99,.895],[ZR,.905],[-.63,.875],[.40,.87],[ZF,.90],[1.92,.88],[2.06,.82],[2.17,.76],[ZN,.68]],z)+gonfle(z),
        yF=z=>L([[1.035,.91],[ZF,.905],[1.72,.85],[2.06,.72],[2.17,.63],[ZN,.53]],z),                              // la crête des ailes avant
        yS=z=>L([[ZT,.88],[-2.10,.92],[-1.79,.94],[ZR,.93],[-.55,.89],[.60,.88],[1.035,.89]],z),
        yBas=z=>Math.max(U.arch(z,[ZF],ar,0),U.arch(z,[ZR],ar,0),L([[ZT,.30],[-2.16,.19],[2.14,.17],[ZN,.24]],z)),
        cab=z=>z>-1.52&&z<1.03,av=z=>z>=1.03;
  const S=z=>{
    const yb=yBas(z),xw=xW(z),c=yC(z),y2=Math.max(.27,yb+.04),y3=Math.max(.46,yb+.10);
    if(av(z)){const yf=yF(z),ys=Math.min(Math.max(yf-.10,y3+.06),yf-.03);
      return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.07-gonfle(z),ys],[xw-.18-gonfle(z),yf],[L([[1.035,.54],[1.80,.50],[ZN,.36]],z),c+.012],[0,c]],5);}
    const ys=Math.min(Math.max(yS(z),y3+.06),c-.03);
    let p4,p5;
    if(cab(z)){p4=[xw-.14-gonfle(z),ys+.03];p5=[L([[-1.515,.62],[-.83,.57],[-.55,.55],[.25,.55],[1.035,.68]],z),c-.035];}
    else{p4=[xw-.13-gonfle(z),ys+.03];p5=[(xw-gonfle(z))*.68,c-.012];}
    return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.065-gonfle(z)*.5,ys],p4,p5,[0,c]]);
  };
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if(j===5&&cab(z))return (z>-1.105&&z<.95)?'g':'p';
    if(j===6&&z>.25&&z<1.03)return 'g';
    if(j===6&&z>-1.515&&z<-.83)return 'g';
    return 'p';});
  // LES FEUX ET LES BOUCHES : des formes de la tôle (voir JDM.forme, JDM.lampe)
  const CoF=JDM.coque(zs,S,1.445,ZN),CoR=JDM.coque(zs,S,ZT,-1.79),DF=[0,-.68,-.73],DF0=[0,0,-1],DR=[0,-.12,.99],DR0=[0,0,1];
  P.sym(sd=>{
    JDM.lampe(P,CoF,'W',[[sd*.43,.53,2.23],[sd*.70,.53,2.15],[sd*.76,.76,1.88],[sd*.58,.79,1.92]],DF,{sx:.78,sy:.74});           // les phares étirés
    JDM.forme(P,CoF,'k',[[sd*.47,.23,ZN],[sd*.66,.23,ZN],[sd*.64,.34,ZN],[sd*.49,.35,ZN]],DF0);                                 // les prises des coins
    for(const [x,r] of [[.63,.072],[.44,.062]])JDM.feu(P,JDM.lampeRonde(P,CoR,'L',[sd*x,.80,ZT],r,DR),r*2,r*2);               // LES QUATRE FEUX RONDS
    JDM.retro(P,sd,xW(.76),yS(.76),.76);
  });
  JDM.rond(P,CoF,'k',[0,.33,ZN],.27,DF0,{ry:.082,n:14});                                                                     // LA GRANDE BOUCHE du bouclier
  JDM.forme(P,CoR,'k',[[.74,.30,ZT],[-.74,.30,ZT],[-.74,.47,ZT],[.74,.47,ZT]],DR0);                                       // le bas du bouclier, noir (le canon y sort)
  CoF.fin();CoR.fin();
  // ===== LE KIT DES ROIS DE LA RUE =====
  P.prism('k',[[ZN+.13,.14],[1.92,.14],[1.92,.19],[ZN-.02,.25],[ZN+.13,.19]],1.64,0);                                    // LA GRANDE LAME
  P.sym(sd=>{
    P.box('k',.025,.13,.30,sd*.82,.21,ZN-.02);                                                                               // ses déflecteurs
    // LES DEUX ÉCOPES DU CAPOT : un coin couleur caisse qui monte vers le pare-brise, sa bouche noire
    P.prism('p',[[1.92,yC(1.92)-.01],[1.48,yC(1.48)-.01],[1.48,yC(1.48)+.065],[1.62,yC(1.62)+.06]],.22,sd*.27);
    P.box('k',.19,.05,.02,sd*.27,yC(1.48)+.03,1.47);
    P.box('k',.07,.09,1.20,sd*(xW(-.05)+.005),.235,-.05);                                                                   // les bas de caisse
  });
  P.box('k',1.52,.15,.26,0,.25,ZT+.10);for(const x of [-.54,-.18,.18,.54])P.box('k',.02,.16,.34,x,.21,ZT+.03);           // LE GRAND DIFFUSEUR et ses ailettes
  // L'AILERON EN ANSE GÉANT : deux montants épais couleur caisse plantés sur les hanches, le plan PLUS HAUT QUE LE TOIT
  JDM.aileron(P,{z:-2.06,y:1.37,l:1.58,c:.36,inc:.10,ep:.05,kP:'p',kM:'p',lp:.06,pieds:[.76],base:[yC(-1.92)-.01,-1.92]});
  P.box('k',1.50,.03,.04,0,1.42,-2.24,.6);                                                                                   // le volet du bord de fuite
  K.commit(P);
  {const mP=K.mats&&K.mats.p;if(mP){mP.reflectivity=.33;mP.shininess=92;}}   /* LA LAQUE PROFONDE : un vernis épais, le reflet dessine les courbes */
  return {hl:[.60,yF(1.98)+.02,2.06],tl:[.54,.80,-2.27],wx:.825,wzF:ZF,wzR:-ZR,
          lpw:{R:R,w:.27,style:'multi',n:10,jante:0xd6dae0}};
};
ECH_POTS.indestructible={p:[{t:'rond',r:.068,k:'h',dbl:1,k2:'C',len:.26,pts:[[-.52,.40,-2.29]]}]};
Object.assign(I18N,{"L'INDESTRUCTIBLE":'THE UNBREAKABLE','Six cylindres en ligne, mille chevaux en réserve et un aileron en anse. On peut tout lui demander, elle ne casse jamais.':'Straight six, a thousand horsepower in reserve and a hoop wing. Ask her anything, she never breaks.'});
// >>> fin SHAPES.indestructible (L'INDESTRUCTIBLE)
