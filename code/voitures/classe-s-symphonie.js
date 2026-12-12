// <<< SHAPES.symphonie (LA SYMPHONIE, classe S) — début >>>
/* ===== LA SYMPHONIE, LA SUPERCAR DE LA CLASSE S (2026-12-12, Sacha : récompense de la classe S du multijoueur, voir classes-atelier.js) =====
   La supercar japonaise à V10 de 2010, tirée à cinq cents exemplaires (4,51 m, empattement 2,61 m, roues de 20 pouces), EN VERSION CIRCUIT — le sommet
   de l'échelle, la seule MYTHIQUE du jeu. Ce qui la fait reconnaître : le long capot, la cabine reculée, la grande prise d'air creusée dans les hanches,
   le capot moteur vitré, les phares en lame, les feux en lame, LE TRIANGLE DES TROIS SORTIES. La nacre rose, le carbone, L'OR.
   (2026-12-12, 3e passe, Sacha : « moins de facettes […] chaque voiture doit avoir des éléments de tuning un peu différents […] plus extravagantes ») la coque
   au STYLE POLI (arches en trapèze, 7 pans par section), et LE KIT LE PLUS FOU DES SIX : l'aileron à DEUX PLANS en col de cygne, le plus haut et le plus
   large, sur ses joues D'OR ; L'AILERON DE REQUIN sur le toit ; les grands élargisseurs en carbone vissés sur les quatre roues ; le toit carbone ; la lame
   géante ; les DÉRIVES D'OR des coins du nez ; les bas de caisse et leurs ailettes d'or ; le grand diffuseur ; les jantes OR forgées.
   (2026-12-12, 4e passe, Sacha : « les gens ils aiment toujours pas, inspire-toi des autres voitures […] débug-les ») comme LÉONIE et LE TORO NOIR :
   de grandes roues sous une caisse large et basse (JDM.tasse), l'arche qui suit le pneu, les cases à plat, les phares en MÈCHE ; les élargisseurs
   carbone laissent place aux ailes GONFLÉES (de profil, ils faisaient des équerres).
   (2026-12-12, 5e passe, Sacha : « elles se ressemblent toutes trop […] rajoute des jantes, des espacements, des ailerons différents […] on dirait pas qu'on
   débloque des nouvelles voitures ») chacune sa discipline. LE PROTOTYPE DU MANS : les jantes à turbine or et noir, la prise d'air de toit d'où sort le requin, l'aileron tendu entre deux grandes dérives plantées sur les hanches. */
SHAPES.symphonie=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.39,J=.04,SB=.17,ZF=1.315,ZR=-1.29,ZN=2.25,ZT=-2.25,G=.065,Y=JDM.tasse(R,J,.92);
  const P=K.kit({p:{g:'n',c:0xb0145f},k:{g:'m',c:0x121316},K:{g:'g',c:0x0a0b0e},o:{g:'o',c:0xe0b04a},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},
    g:{g:'g',c:0x1c2733},Y:{g:'l',c:0xffc84a},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  // LES AILES GONFLÉES (comme L'INDESTRUCTIBLE et LA FOUDRE) : la caisse s'élargit de G au-dessus de chaque roue, et revient à sa largeur à .64 du moyeu
  const gonfle=z=>{let f=0;for(const W of [ZF,ZR])f=Math.max(f,U.cl(1-(Math.abs(z-W)-R*.60)/(R*.40+.25),0,1));return G*f;};
  const ar=JDM.arche(R,J,SB),zs=JDM.stations([ZT,-2.18,-2.08,-.55,-.40,-.05,.35,.70,2.02,2.15,ZN,ZF-.64,ZF+.64,ZR-.64],ZF,R,ZR,R);
  // le dessus (au milieu) : la poupe haute, le capot moteur vitré, le toit, le pare-brise couché, le long capot qui plonge vers le nez
  const yC=z=>Y(L([[ZT,.96],[-2.18,1.00],[-2.08,1.02],[-1.524,1.04],[-.79,1.20],[-.40,1.22],[-.05,1.215],[.35,1.07],[.815,.88],[1.081,.84],[1.549,.78],[1.815,.72],[2.02,.63],[2.15,.56],[ZN,.47]],z)),
        xW=z=>L([[ZT,.83],[-2.18,.89],[-1.79,.93],[ZR,.945],[-.79,.925],[-.05,.885],[.35,.885],[ZF,.93],[1.815,.91],[2.02,.86],[2.15,.79],[ZN,.70]],z)+gonfle(z),
        yF=z=>Y(L([[.815,.915],[ZF,.895],[1.815,.815],[2.02,.70],[2.15,.62],[ZN,.52]],z)),                             // la crête des ailes avant
        yS=z=>Y(L([[ZT,.90],[-2.08,.94],[-1.524,.96],[ZR,.95],[-.79,.91],[-.40,.88],[.35,.87],[.815,.89]],z)),          // les hanches
        yBas=z=>Math.max(U.arch(z,[ZF],ar,0),U.arch(z,[ZR],ar,0),L([[ZT,.29],[-2.18,SB],[2.12,SB-.02],[ZN,.21]],z)),
        cab=z=>z>-1.53&&z<.81,av=z=>z>=.81,
        prise=z=>U.cl(Math.min((z+1.056)/.266,(-.40-z)/.15),0,1);                                                  // LA GRANDE PRISE D'AIR des hanches : la tôle se creuse devant la roue arrière
  const S=z=>{
    const yb=yBas(z),xw=xW(z),c=yC(z),y2=Math.max(.25,yb+.04),y3=Math.max(.45,yb+.08);
    if(av(z)){const yf=yF(z),ys=Math.min(Math.max(yf-.10,y3+.06),yf-.03);
      const g9=gonfle(z);return JDM.sec([[0,Math.min(yb,c-.05)],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.07-g9,ys],[xw-.19-g9,yf],[L([[.815,.52],[1.60,.46],[ZN,.36]],z),c+.012],[0,c]],5);}
    const ys=Math.min(Math.max(yS(z),y3+.06),c-.03),k=prise(z),g9=gonfle(z);
    let p4,p5;
    if(cab(z)){p4=[xw-.15-g9,ys+.03];p5=[L([[-1.524,.60],[-.79,.56],[-.40,.53],[-.05,.53],[.35,.58],[.815,.66]],z),c-.035];}
    else{p4=[xw-.13-g9,ys+.03];p5=[(xw-g9)*.70,c-.012];}
    return JDM.sec([[0,Math.min(yb,c-.05)],[xw-.06,yb],[xw-.01-.03*k,y2],[xw-.10*k,y3],[xw-.065-.03*k-g9*.5,ys],p4,p5,[0,c]]);
  };
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if((j===2||j===3)&&prise(z)>.5)return 'k';                                                                    // la prise d'air, noire au fond
    if(j===5&&cab(z))return (z>-.79&&z<.70)?'g':'p';                                                              // les vitres (jusqu'à la dernière tranche de l'habitacle)
    if(j===6&&z>.35&&z<.81)return 'g';                                                                            // le pare-brise
    if(j===6&&z>-.79&&z<=.35)return 'K';                                                                          // LE TOIT CARBONE
    if(j===6&&z>-1.524&&z<-.79)return 'g';                                                                        // le capot moteur vitré
    return 'p';});
  // LES FEUX ET LES BOUCHES : des formes de la tôle (voir JDM.forme, JDM.phare)
  const CoF=JDM.coque(zs,S,1.549,ZN),CoR=JDM.coque(zs,S,ZT,-1.79),DF=[0,-.62,-.78],DF0=[0,0,-1],DR=[0,-.12,.99],DR0=[0,0,1];
  let hl=null,tl=null;
  P.sym(sd=>{
    const h9=JDM.phare(P,CoF,[[sd*.40,.555,2.22],[sd*.74,.56,2.14],[sd*.79,.66,1.99],[sd*.62,.65,2.07]],DF);if(sd>0)hl=h9;          // les phares en mèche, tirés sur le bout des ailes
    JDM.forme(P,CoF,'k',[[sd*.36,.235,ZN],[sd*.63,.235,ZN],[sd*.64,.40,ZN]],DF0);                                             // les prises triangulaires
    const t9=JDM.meche(P,CoR,'L',[[sd*.34,Y(.845),ZT],[sd*.76,Y(.83),ZT],[sd*.76,Y(.89),-2.22],[sd*.36,Y(.92),-2.23]],DR);JDM.feu(P,t9,.40,.06);if(sd>0)tl=t9;  // les feux en mèche
    JDM.retro(P,sd,xW(.62),yS(.62),.62);
  });
  JDM.forme(P,CoF,'k',[[-.27,.235,ZN],[.27,.235,ZN],[.29,.36,ZN],[-.29,.36,ZN]],DF0);                                     // la bouche du nez
  JDM.forme(P,CoR,'k',[[.56,.40,ZT],[-.56,.40,ZT],[-.62,.78,ZT],[.62,.78,ZT]],DR0);                                       // LA POUPE OUVERTE : les trois sorties y sont
  CoF.fin();CoR.fin();
  // ===== LE KIT LE PLUS FOU =====
  P.prism('K',[[ZN+.20,.12],[1.90,.12],[1.90,.165],[ZN-.02,.21],[ZN+.20,.165]],1.86,0);                                   // LA LAME GÉANTE en carbone
  P.sym(sd=>{
    P.box('o',.025,.12,.34,sd*.92,.18,ZN+.02);                                                                               // ses joues d'or
    for(const [y,l] of [[.28,.20],[.39,.16]])JDM.canard(P,'o',sd,.77,y,2.08,l,.16);                                       // LES DÉRIVES D'OR des coins du nez
    P.box('p',.08,.09,1.00,sd*(xW(.10)+.005),SB+.05,.10);                                                                    // les bas de caisse…
    P.box('o',.18,.015,.14,sd*(xW(-.40)+.08),SB+.11,-.40,.20,0,sd*.18);                                                    // …et leurs ailettes d'or
  });
  // L'AILERON DE REQUIN : une dérive couleur caisse qui court du toit au bout du capot moteur, collée à lui
  P.prism('p',[[-.30,yC(-.30)-.01],[-.79,yC(-.79)-.01],[-1.524,yC(-1.524)-.01],[-1.80,yC(-1.80)-.01],[-1.80,yC(-1.80)+.16],[-.70,yC(-.70)+.05]],.04,0);
  // (5e passe, Sacha : « elles se ressemblent toutes trop ») LE PROTOTYPE DU MANS : LA PRISE D'AIR DE TOIT, couleur caisse, sa bouche noire — le requin en sort
  P.prism('p',[[.12,yC(.12)-.01],[-.52,yC(-.52)-.01],[-.52,yC(-.52)+.13],[.06,yC(.06)+.075]],.30,0);P.box('K',.24,.05,.02,0,yC(.06)+.045,.067);
  P.box('K',1.62,.17,.30,0,.24,ZT+.12);for(const x of [-.66,-.40,.40,.66])P.box('K',.02,.13,.26,x,.225,ZT+.09);   /* (7e passe) ses ailettes plus courtes : elles pendaient en dents */           // LE GRAND DIFFUSEUR
  // L'AILERON DU MANS : pas de pattes — DEUX GRANDES DÉRIVES couleur caisse plantées sur les hanches, qui filent derrière la poupe, et le plan carbone à deux
  // étages tendu ENTRE elles, son volet rose ; les bouts des dérives en or
  const yW=Y(1.30);
  P.sym(sd=>{P.prism('p',[[-1.30,yS(-1.30)-.03],[-2.20,yS(-2.20)-.03],[-2.44,yW+.06],[-2.02,yW+.10],[-1.66,yS(-1.66)+.12]],.035,sd*.80);
    P.prism('o',[[-2.44,yW+.06],[-2.40,yW-.05],[-2.10,yW+.06],[-2.02,yW+.10]],.04,sd*.80);});
  JDM.aileron(P,{z:-2.24,y:yW,l:1.56,c:.40,inc:.10,ep:.04,kP:'K',kV:'p',volet:1,pieds:[],base:[0,0]});
  /* (6e passe, Sacha : « inspiration Cars […] exubérants […] plus artistique ») LA REINE : un second plan d'or tendu plus haut entre les dérives (elles montent pour
     le tenir), le bord d'attaque des dérives en mèche d'or, LE NÉON D'OR, et les trois TUYÈRES d'or de la poupe (ECH_POTS.symphonie) */
  P.sym(sd=>P.prism('p',[[-2.02,yW+.09],[-2.44,yW+.05],[-2.40,yW+.30],[-2.18,yW+.30]],.035,sd*.80));
  P.box('o',1.56,.035,.20,0,yW+.27,-2.30,.12);
  P.sym(sd=>{const E=[[-1.30,yS(-1.30)-.03],[-1.66,yS(-1.66)+.12],[-2.02,yW+.10],[-2.18,yW+.30]];          /* l'arête du dessus des dérives, tronçon par tronçon */
    for(let i=0;i<3;i++){const a=E[i],b=E[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
      P.box('Y',.042,.02,l+.02,sd*.80,(a[1]+b[1])/2+.004,(a[0]+b[0])/2,Math.atan2(b[1]-a[1],a[0]-b[0]));}});
  JDM.neon(K,P,'Y',{x:xW(.10)+.04,y:SB+.02,z0:ZR+R+.14,z1:ZF-R-.14,c:0xffc84a,w:2.4,l:4.9});
  JDM.cases(P);K.commit(P);
  JDM.vernis(K,['n'],.28,60);   /* LA NACRE ROSE vernie */
  return {hl:hl,tl:tl,wx:.845,wxF:.83,wzF:ZF,wzR:-ZR,
          lpw:{R:R,w:.31,style:'plis',n:7,jante:0xe2b04a,accent:0x17181c}};   /* (5e passe) LES JANTES À TURBINE des prototypes : sept pales or et noir */
};
ECH_POTS.symphonie={p:[{t:'cloche',r:.085,n:12,k:'x',kb:'o',lueur:'Y',pts:[[0,.62,-2.30],[.17,.47,-2.30],[-.17,.47,-2.30]]}]};   /* (6e passe) TROIS TUYÈRES d'or, le cœur doré */
Object.assign(I18N,{'LA SYMPHONIE':'THE SYMPHONY','Cinq cents exemplaires, un V10 accordé comme un orchestre. Rose, noire et or : la seule mythique, et elle se mérite.':'Five hundred made, a V10 tuned like an orchestra. Pink, black and gold: the only mythic one, and you have to earn her.'});
// >>> fin SHAPES.symphonie (LA SYMPHONIE)
