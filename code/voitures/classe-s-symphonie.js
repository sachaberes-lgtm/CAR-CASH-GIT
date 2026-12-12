// <<< SHAPES.symphonie (LA SYMPHONIE, classe S) — début >>>
/* ===== LA SYMPHONIE, LA SUPERCAR DE LA CLASSE S (2026-12-12, Sacha : récompense de la classe S du multijoueur, voir classes-atelier.js) =====
   La supercar japonaise à V10 de 2010, tirée à cinq cents exemplaires, dont le moteur chante si haut qu'on l'a accordé comme un instrument ; sur ses cotes
   réelles (4,51 × 1,90 × 1,22 m, empattement 2,61 m, roues de 20 pouces). LE SOMMET de l'échelle, et la seule caisse MYTHIQUE du jeu. Elle porte les trois
   couleurs de la marque : un ROSE NACRÉ (le néon du logo), le CARBONE noir (le toit, les prises, l'aileron) et l'OR (les jantes forgées, les jambes de
   l'aileron, les trois sorties). Ce qui la fait reconnaître : le long capot qui plonge entre les ailes, les phares en lame, la bouche du nez, les GRANDES PRISES D'AIR des hanches, le toit noir, la poupe haute et ouverte, LES TROIS SORTIES EN TRIANGLE au milieu, l'aileron
   actif levé sur ses deux jambes d'or.
   (2026-12-12, 2e passe, Sacha : « pas des carrés dessinés sur des plaques ») les feux, les bouches et les prises sont des FORMES DE LA TÔLE (JDM.lampe, JDM.forme) :
   plus de boîtes posées devant, plus de traits ni de lames dessinés. */
SHAPES.symphonie=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.35,ZF=1.315,ZR=-1.29,ZN=2.25,ZT=-2.25;
  const P=K.kit({p:{g:'n',c:0xb0145f},k:{g:'m',c:0x121316},K:{g:'g',c:0x0a0b0e},o:{g:'o',c:0xe0b04a},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},
    g:{g:'g',c:0x1c2733},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  const ar=JDM.arche(R,.025),zs=JDM.stations([ZT,-2.18,-2.08,-1.60,-1.45,-.95,-.85,-.60,-.40,-.05,.35,.78,1.20,1.70,2.02,2.15,ZN],ZF,R,ZR,R);
  // le dessus (au milieu) : la poupe haute, le capot moteur vitré, le toit, le pare-brise couché, le long capot qui plonge vers le nez
  const yC=z=>L([[ZT,.96],[-2.18,1.00],[-2.08,1.02],[-1.60,1.03],[-1.45,1.05],[-.85,1.19],[-.40,1.22],[-.05,1.215],[.35,1.07],[.78,.885],[1.20,.82],[1.70,.74],[2.02,.63],[2.15,.56],[ZN,.47]],z),
        xW=z=>L([[ZT,.83],[-2.18,.89],[-2.0,.93],[ZR,.945],[-.70,.92],[-.10,.885],[.50,.885],[ZF,.93],[1.80,.91],[2.05,.85],[2.15,.79],[ZN,.70]],z),
        yF=z=>L([[.78,.915],[ZF,.895],[1.80,.815],[2.05,.69],[2.15,.62],[ZN,.52]],z),                             // la crête des ailes avant
        yS=z=>L([[ZT,.90],[-2.08,.94],[-1.60,.96],[ZR,.95],[-.85,.91],[-.40,.88],[.35,.87],[.78,.89]],z),          // les hanches
        yBas=z=>Math.max(U.arch(z,[ZF],ar,0),U.arch(z,[ZR],ar,0),L([[ZT,.30],[-2.18,.18],[2.12,.15],[ZN,.22]],z)),
        cab=z=>z>-1.46&&z<.79,av=z=>z>=.79,
        prise=z=>U.cl(Math.min((z+1.02)/.20,(-.50-z)/.14),0,1);                                                    // LA GRANDE PRISE D'AIR des hanches : la tôle se creuse devant la roue arrière (la forme seule la dit, pas de noir)
  const S=z=>{
    const yb=yBas(z),xw=xW(z),c=yC(z),y2=Math.max(.26,yb+.04),y3=Math.max(.45,yb+.08);
    if(av(z)){const yf=yF(z),ys=Math.min(Math.max(yf-.10,y3+.06),yf-.03),yr=JDM.mix(y3,ys,.5);
      return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.02,yr],[xw-.07,ys],[xw-.19,yf],[L([[.78,.52],[1.60,.46],[ZN,.36]],z),c+.012],[0,c]],6);}
    const ys=Math.min(Math.max(yS(z),y3+.06),c-.03),yr=JDM.mix(y3,ys,.5),k=prise(z);
    let p4,p5;
    if(cab(z)){p4=[xw-.15,ys+.03];p5=[L([[-1.46,.60],[-.85,.56],[-.40,.53],[-.05,.53],[.35,.58],[.79,.66]],z),c-.035];}
    else{p4=[xw-.13,ys+.03];p5=[xw*.70,c-.012];}
    return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw-.01*k,y3],[xw-.02-.075*k,yr],[xw-.065-.02*k,ys],p4,p5,[0,c]]);
  };
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if(j===1&&z>ZR+R+.10&&z<ZF-R-.10)return 'k';                                                                  // les bas de caisse en carbone
    if(j===6&&cab(z))return (z>-.82&&z<.70)?'g':'p';
    if(j===7&&z>.37&&z<.76)return 'g';                                                                            // le pare-brise
    if(j===7&&z>-.86&&z<=.37)return 'K';                                                                          // LE TOIT NOIR (carbone verni)
    if(j===7&&z>-1.42&&z<-.88)return 'g';                                                                         // le capot moteur vitré
    return 'p';});
  // LES FEUX ET LES BOUCHES : des formes de la tôle (voir JDM.forme, JDM.lampe)
  const CoF=JDM.coque(zs,S,1.40,ZN),CoR=JDM.coque(zs,S,ZT,-1.55),DF=[0,-.62,-.78],DF0=[0,0,-1],DR=[0,-.12,.99],DR0=[0,0,1];
  P.sym(sd=>{
    // LES PHARES EN LAME, tirés vers l'arrière sur le bout des ailes
    JDM.lampe(P,CoF,'W',[[sd*.40,.54,2.22],[sd*.76,.55,2.13],[sd*.82,.75,1.87],[sd*.68,.72,1.96]],DF,{sx:.82,sy:.58});
    // LES GRANDES PRISES TRIANGULAIRES aux coins du nez
    JDM.forme(P,CoF,'k',[[sd*.36,.215,ZN],[sd*.66,.215,ZN],[sd*.66,.42,ZN]],DF0);
    // LES FEUX ARRIÈRE : une lame rouge à chaque coin haut de la poupe
    JDM.feu(P,JDM.lampe(P,CoR,'L',[[sd*.34,.845,ZT],[sd*.76,.83,ZT],[sd*.76,.895,-2.22],[sd*.36,.925,-2.23]],DR,{sx:.92,sy:.45}),.40,.06);
    JDM.retro(P,sd,xW(.62),yS(.62),.62);
  });
  JDM.forme(P,CoF,'k',[[-.27,.235,ZN],[.27,.235,ZN],[.29,.38,ZN],[-.29,.38,ZN]],DF0);                                     // la bouche du nez
  JDM.forme(P,CoR,'k',[[.56,.40,ZT],[-.56,.40,ZT],[-.62,.78,ZT],[.62,.78,ZT]],DR0);                                       // LA POUPE OUVERTE : les trois sorties y sont
  CoF.fin();CoR.fin();
  P.box('k',1.60,.03,.24,0,.15,ZN-.09);                                                                                     // la lame de carbone
  P.box('k',1.60,.16,.30,0,.25,ZT+.12);                                                                                     // le diffuseur de carbone
  // L'AILERON ACTIF, LEVÉ : le plan de carbone sur ses deux jambes d'or
  P.sym(sd=>P.prism('o',[[-1.84,1.02],[-1.96,1.02],[-2.02,1.17],[-1.94,1.17]],.035,sd*.42));
  P.box('k',1.54,.035,.30,0,1.175,-1.98,.06);
  K.commit(P);
  {const mN=K.mats&&K.mats.n;if(mN){mN.reflectivity=.36;mN.shininess=96;}}   /* LA NACRE ROSE vernie : le voile de ciel glisse sur les courbes */
  return {hl:[.62,.65,2.04],tl:[.56,.875,-2.26],wx:.79,wzF:ZF,wzR:-ZR,
          lpw:{R:R,w:.27,style:'multi',n:10,jante:0xe2b04a}};
};
// LES TROIS SORTIES EN TRIANGLE, en or, au milieu de la poupe ouverte (une en haut, deux en bas)
ECH_POTS.symphonie={p:[{t:'rond',r:.055,n:6,rz:Math.PI/6,k:'o',dbl:1,k2:'C',len:.24,pts:[[0,.60,-2.28],[.12,.46,-2.28],[-.12,.46,-2.28]]}]};
Object.assign(I18N,{'LA SYMPHONIE':'THE SYMPHONY','Cinq cents exemplaires, un V10 accordé comme un orchestre. Rose, noire et or : la seule mythique, et elle se mérite.':'Five hundred made, a V10 tuned like an orchestra. Pink, black and gold: the only mythic one, and you have to earn her.'});
// >>> fin SHAPES.symphonie (LA SYMPHONIE)
