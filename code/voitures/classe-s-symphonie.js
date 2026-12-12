// <<< SHAPES.symphonie (LA SYMPHONIE, classe S) — début >>>
/* ===== LA SYMPHONIE, LA SUPERCAR DE LA CLASSE S (2026-12-12, Sacha : récompense de la classe S du multijoueur, voir classes-atelier.js) =====
   La supercar japonaise à V10 de 2010, tirée à cinq cents exemplaires (4,51 m, empattement 2,61 m, roues de 20 pouces), EN VERSION CIRCUIT — le sommet
   de l'échelle, la seule MYTHIQUE du jeu. Ce qui la fait reconnaître : le long capot, la cabine reculée, la grande prise d'air creusée dans les hanches,
   le capot moteur vitré, les phares en lame, les feux en lame, LE TRIANGLE DES TROIS SORTIES. La nacre rose, le carbone, L'OR.
   (2026-12-12, 3e passe, Sacha : « moins de facettes […] chaque voiture doit avoir des éléments de tuning un peu différents […] plus extravagantes ») la coque
   au STYLE POLI (arches en trapèze, 7 pans par section), et LE KIT LE PLUS FOU DES SIX : l'aileron à DEUX PLANS en col de cygne, le plus haut et le plus
   large, sur ses joues D'OR ; L'AILERON DE REQUIN sur le toit ; les grands élargisseurs en carbone vissés sur les quatre roues ; le toit carbone ; la lame
   géante ; les DÉRIVES D'OR des coins du nez ; les bas de caisse et leurs ailettes d'or ; le grand diffuseur ; les jantes OR forgées. */
SHAPES.symphonie=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.35,J=.025,ZF=1.315,ZR=-1.29,ZN=2.25,ZT=-2.25;
  const P=K.kit({p:{g:'n',c:0xb0145f},k:{g:'m',c:0x121316},K:{g:'g',c:0x0a0b0e},o:{g:'o',c:0xe0b04a},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},
    g:{g:'g',c:0x1c2733},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  const ar=JDM.arche(R,J),zs=JDM.stations([ZT,-2.18,-2.08,-.55,-.40,-.05,.35,2.02,2.15,ZN],ZF,R,ZR,R);
  // le dessus (au milieu) : la poupe haute, le capot moteur vitré, le toit, le pare-brise couché, le long capot qui plonge vers le nez
  const yC=z=>L([[ZT,.96],[-2.18,1.00],[-2.08,1.02],[-1.507,1.04],[-.79,1.20],[-.40,1.22],[-.05,1.215],[.35,1.07],[.815,.88],[1.098,.84],[1.532,.78],[1.815,.72],[2.02,.63],[2.15,.56],[ZN,.47]],z),
        xW=z=>L([[ZT,.83],[-2.18,.89],[-1.79,.93],[ZR,.945],[-.79,.925],[-.05,.885],[.35,.885],[ZF,.93],[1.815,.91],[2.02,.86],[2.15,.79],[ZN,.70]],z),
        yF=z=>L([[.815,.915],[ZF,.895],[1.815,.815],[2.02,.70],[2.15,.62],[ZN,.52]],z),                             // la crête des ailes avant
        yS=z=>L([[ZT,.90],[-2.08,.94],[-1.507,.96],[ZR,.95],[-.79,.91],[-.40,.88],[.35,.87],[.815,.89]],z),          // les hanches
        yBas=z=>Math.max(U.arch(z,[ZF],ar,0),U.arch(z,[ZR],ar,0),L([[ZT,.30],[-2.18,.18],[2.12,.15],[ZN,.22]],z)),
        cab=z=>z>-1.51&&z<.81,av=z=>z>=.81,
        prise=z=>U.cl(Math.min((z+1.073)/.283,(-.40-z)/.15),0,1);                                                  // LA GRANDE PRISE D'AIR des hanches : la tôle se creuse devant la roue arrière
  const S=z=>{
    const yb=yBas(z),xw=xW(z),c=yC(z),y2=Math.max(.26,yb+.04),y3=Math.max(.45,yb+.10);
    if(av(z)){const yf=yF(z),ys=Math.min(Math.max(yf-.10,y3+.06),yf-.03);
      return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.07,ys],[xw-.19,yf],[L([[.815,.52],[1.60,.46],[ZN,.36]],z),c+.012],[0,c]],5);}
    const ys=Math.min(Math.max(yS(z),y3+.06),c-.03),k=prise(z);
    let p4,p5;
    if(cab(z)){p4=[xw-.15,ys+.03];p5=[L([[-1.507,.60],[-.79,.56],[-.40,.53],[-.05,.53],[.35,.58],[.815,.66]],z),c-.035];}
    else{p4=[xw-.13,ys+.03];p5=[xw*.70,c-.012];}
    return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01-.03*k,y2],[xw-.10*k,y3],[xw-.065-.03*k,ys],p4,p5,[0,c]]);
  };
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if(j===1&&z>ZR+R+.15&&z<ZF-R-.15)return 'k';                                                                  // les bas de caisse en carbone
    if((j===2||j===3)&&prise(z)>.5)return 'k';                                                                    // la prise d'air, noire au fond
    if(j===5&&cab(z))return (z>-.79&&z<.72)?'g':'p';
    if(j===6&&z>.35&&z<.81)return 'g';                                                                            // le pare-brise
    if(j===6&&z>-.79&&z<=.35)return 'K';                                                                          // LE TOIT CARBONE
    if(j===6&&z>-1.507&&z<-.79)return 'g';                                                                        // le capot moteur vitré
    return 'p';});
  // LES FEUX ET LES BOUCHES : des formes de la tôle (voir JDM.forme, JDM.lampe)
  const CoF=JDM.coque(zs,S,1.532,ZN),CoR=JDM.coque(zs,S,ZT,-1.79),DF=[0,-.62,-.78],DF0=[0,0,-1],DR=[0,-.12,.99],DR0=[0,0,1];
  P.sym(sd=>{
    JDM.lampe(P,CoF,'W',[[sd*.40,.54,2.22],[sd*.76,.55,2.13],[sd*.82,.75,1.87],[sd*.68,.72,1.96]],DF,{sx:.82,sy:.58});         // les phares en lame
    JDM.forme(P,CoF,'k',[[sd*.36,.215,ZN],[sd*.66,.215,ZN],[sd*.66,.42,ZN]],DF0);                                             // les prises triangulaires
    JDM.feu(P,JDM.lampe(P,CoR,'L',[[sd*.34,.845,ZT],[sd*.76,.83,ZT],[sd*.76,.895,-2.22],[sd*.36,.925,-2.23]],DR,{sx:.92,sy:.45}),.40,.06);  // les feux en lame
    JDM.retro(P,sd,xW(.62),yS(.62),.62);
  });
  JDM.forme(P,CoF,'k',[[-.27,.235,ZN],[.27,.235,ZN],[.29,.38,ZN],[-.29,.38,ZN]],DF0);                                     // la bouche du nez
  JDM.forme(P,CoR,'k',[[.56,.40,ZT],[-.56,.40,ZT],[-.62,.78,ZT],[.62,.78,ZT]],DR0);                                       // LA POUPE OUVERTE : les trois sorties y sont
  CoF.fin();CoR.fin();
  // ===== LE KIT LE PLUS FOU =====
  P.prism('K',[[ZN+.20,.12],[1.90,.12],[1.90,.165],[ZN-.02,.22],[ZN+.20,.165]],1.84,0);                                   // LA LAME GÉANTE en carbone
  P.sym(sd=>{
    P.box('o',.025,.12,.34,sd*.91,.18,ZN+.02);                                                                               // ses joues d'or
    for(const [y,l] of [[.28,.20],[.39,.16]])JDM.canard(P,'o',sd,.77,y,2.08,l,.16);                                       // LES DÉRIVES D'OR des coins du nez
    for(const W of [ZF,ZR])JDM.elargi(P,'K',sd,W,R,J,xW(W),.085,.11);                                                     // LES GRANDS ÉLARGISSEURS EN CARBONE
    P.box('K',.08,.09,1.12,sd*(xW(.10)+.01),.23,.10);                                                                       // les bas de caisse…
    P.box('o',.18,.015,.14,sd*(xW(-.40)+.08),.29,-.40,.20,0,sd*.18);                                                       // …et leurs ailettes d'or
  });
  // L'AILERON DE REQUIN : une dérive couleur caisse qui court du toit au bout du capot moteur
  P.prism('p',[[-.30,yC(-.30)-.01],[-1.80,yC(-1.80)-.01],[-1.80,yC(-1.80)+.16],[-.70,yC(-.70)+.05]],.04,0);
  P.box('K',1.62,.17,.30,0,.25,ZT+.12);for(const x of [-.66,-.40,.40,.66])P.box('K',.02,.20,.40,x,.20,ZT+.04);          // LE GRAND DIFFUSEUR
  // L'AILERON À DEUX PLANS en col de cygne, le plus haut et le plus large des six, ses joues d'or
  JDM.aileron(P,{z:-2.10,y:1.36,l:1.86,c:.40,inc:.10,ep:.04,kP:'K',kV:'p',kJ:'o',kM:'o',volet:1,joue:[.14,.12],cygne:1,pieds:[.36],base:[yC(-1.86)-.01,-1.86]});
  K.commit(P);
  {const mN=K.mats&&K.mats.n;if(mN){mN.reflectivity=.36;mN.shininess=96;}}   /* LA NACRE ROSE vernie : le voile de ciel glisse sur les courbes */
  return {hl:[.62,.65,2.04],tl:[.56,.875,-2.26],wx:.875,wzF:ZF,wzR:-ZR,
          lpw:{R:R,w:.28,style:'multi',n:10,jante:0xe2b04a}};
};
ECH_POTS.symphonie={p:[{t:'rond',r:.055,n:6,rz:Math.PI/6,k:'o',dbl:1,k2:'C',len:.24,pts:[[0,.60,-2.28],[.12,.46,-2.28],[-.12,.46,-2.28]]}]};
Object.assign(I18N,{'LA SYMPHONIE':'THE SYMPHONY','Cinq cents exemplaires, un V10 accordé comme un orchestre. Rose, noire et or : la seule mythique, et elle se mérite.':'Five hundred made, a V10 tuned like an orchestra. Pink, black and gold: the only mythic one, and you have to earn her.'});
// >>> fin SHAPES.symphonie (LA SYMPHONIE)
