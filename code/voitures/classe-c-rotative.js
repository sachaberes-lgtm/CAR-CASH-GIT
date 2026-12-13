// <<< SHAPES.rotative (LA ROTATIVE, classe C) — début >>>
/* ===== LA ROTATIVE, LE COUPÉ DE LA CLASSE C (2026-12-12, Sacha : récompense de la classe C du multijoueur, voir classes-atelier.js) =====
   Le coupé à moteur rotatif de 1992 (4,29 m, empattement 2,43 m, roues de 17 pouces), EN KIT LARGE DE DRIFT : la première vraie sportive, toute en courbes,
   plus basse que tout ce qui précède. Ce qui la fait reconnaître : le nez bas et pointu, la bouche ovale, les ailes avant PLUS HAUTES que le capot, le toit à
   double bosse, la grande lunette bombée, la barre fumée des feux arrière et ses feux RONDS, les deux sorties. Le jaune de compétition.
   (2026-12-12, 3e passe, Sacha : « moins de facettes […] chaque voiture doit avoir des éléments de tuning un peu différents […] plus extravagantes ») la coque
   au STYLE POLI (17 tranches, 7 pans par section, arches en trapèze), et SON KIT : LES PHARES ESCAMOTABLES LEVÉS (deux blocs couleur caisse sortis des
   ailes), les GRANDS ÉLARGISSEURS couleur caisse vissés sur les quatre roues, la lèvre noire et ses DOUBLES canards, la queue de canard, le grand aileron
   noir bas et large sur ses deux pattes, les jantes anthracite.
   (2026-12-12, 4e passe, Sacha : « les gens ils aiment toujours pas, inspire-toi des autres voitures […] débug-les ») comme LÉONIE et LE TORO NOIR :
   de grandes roues sous une caisse large et basse (JDM.tasse), l'arche qui suit le pneu, les cases à plat, les phares en MÈCHE ; les élargisseurs
   ne gardent que l'arc du dessus (de profil, les pans du bas faisaient des équerres), les clignotants ovales s'en vont.
   (2026-12-12, 5e passe, Sacha : « elles se ressemblent toutes trop […] rajoute des jantes, des espacements, des ailerons différents […] on dirait pas qu'on
   débloque des nouvelles voitures ») chacune sa discipline. STREET DRIFT : plus d'aileron, LES POTS EN BAMBOU qui montent plus haut que le toit, le menton avancé et son crochet rouge, de gros élargisseurs rivetés, des cales de 6 cm et des jantes à grand bol (lèvre polie, huit branches noires). */
SHAPES.rotative=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.35,J=.04,SB=.19,ZF=1.18,ZR=-1.245,ZN=2.14,ZT=-2.14,Y=JDM.tasse(R,J,.90);
  const P=K.kit({p:{g:'p',c:0xf7bd14},k:{g:'m',c:0x141518},K:{g:'g',c:0x0b0c10},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},
    g:{g:'g',c:0x1c2733},r:{g:'m',c:0xd8202c},N:{g:'l',c:0xa64dff},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  const ar=JDM.arche(R,J,SB),zs=JDM.stations([ZT,-2.08,-1.98,-.30,.15,.50,1.98,2.07,ZN],ZF,R,ZR,R);
  // le dessus (au milieu) : la poupe courte, la lunette bombée, la double bosse du toit, le pare-brise, le capot bas qui plonge vers le nez pointu
  const yC=z=>Y(L([[ZT,.92],[-2.08,.97],[-1.98,.99],[-1.705,1.00],[-1.455,1.03],[-1.035,1.15],[-.785,1.19],[-.30,1.215],[.15,1.20],[.50,1.07],[.97,.845],[1.39,.79],[1.64,.74],[1.98,.63],[2.07,.57],[ZN,.48]],z)),
        xW=z=>L([[ZT,.78],[-2.08,.83],[-1.705,.875],[ZR,.88],[-.785,.865],[-.30,.835],[.50,.835],[.72,.85],[ZF,.88],[1.64,.85],[1.98,.76],[2.07,.70],[ZN,.62]],z),
        yF=z=>Y(L([[.97,.885],[ZF,.875],[1.64,.82],[1.98,.70],[2.07,.62],[ZN,.52]],z)),                             // la CRÊTE des ailes avant
        yS=z=>Y(L([[ZT,.86],[-1.98,.90],[-1.455,.92],[ZR,.91],[-.785,.88],[-.30,.85],[.50,.83],[.97,.84]],z)),          // l'épaule des hanches, la ceinture
        yBas=z=>Math.max(U.arch(z,[ZF],ar,0),U.arch(z,[ZR],ar,0),L([[ZT,.30],[-2.04,SB],[2.02,SB-.01],[ZN,.24]],z)),
        cab=z=>z>-1.46&&z<.96,av=z=>z>=.96;
  const S=z=>{
    const yb=yBas(z),xw=xW(z),c=yC(z),y2=Math.max(.27,yb+.04),y3=Math.max(.44,yb+.08);
    if(av(z)){const yf=yF(z),ys=Math.min(Math.max(yf-.10,y3+.06),yf-.03);                                        // l'aile monte en galet jusqu'à sa crête…
      return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.07,ys],[xw-.17,yf],[L([[.97,.50],[1.40,.46],[2.0,.40],[ZN,.34]],z),c+.006],[0,c]],5);} // …puis le capot plus bas
    const ys=Math.min(Math.max(yS(z),y3+.06),c-.03);
    let p4,p5;
    if(cab(z)){p4=[xw-.13,ys+.03];p5=[L([[-1.455,.60],[-1.035,.57],[-.30,.52],[.15,.52],[.50,.58],[.97,.66]],z),c-.035];}
    else{p4=[xw-.12,ys+.03];p5=[xw*.66,c-.01];}                                                                  // les hanches qui roulent sur la poupe
    return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.06,ys],p4,p5,[0,c]]);
  };
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if(j===5&&cab(z))return (z>-.785&&z<.84)?'g':'p';                                                             // les vitres (jusqu'à la dernière tranche de l'habitacle)
    if(j===6&&z>.15&&z<.96)return 'g';                                                                            // le pare-brise
    if(j===6&&z>-1.46&&z<-.785)return 'g';                                                                        // LA GRANDE LUNETTE BOMBÉE
    return 'p';});
  // LES FEUX ET LES BOUCHES : des formes de la tôle (voir JDM.forme, JDM.lampe)
  const CoF=JDM.coque(zs,S,1.64,ZN),CoR=JDM.coque(zs,S,ZT,-1.705),DF0=[0,0,-1],DR=[0,-.12,.99],DR0=[0,0,1];
  let tl=null;
  P.sym(sd=>{
    for(const [x,r] of [[.56,.056],[.39,.05]]){const t9=JDM.rond(P,CoR,'L',[sd*x,Y(.815),ZT],r,DR,{off:.016});if(x>.5){JDM.feu(P,t9,r*2,r*2);if(sd>0)tl=t9;}}   // DEUX FEUX RONDS par côté (la traînée naît du feu extérieur : CAR_FEUX fait la moyenne des feux d'un côté, elle naissait ENTRE les deux)
    JDM.retro(P,sd,xW(.72),yS(.72),.72);
  });
  JDM.forme(P,CoR,'k',[[.70,Y(.755),ZT],[-.70,Y(.755),ZT],[-.62,Y(.875),ZT],[.62,Y(.875),ZT]],DR);                         // LA BARRE FUMÉE d'un bout à l'autre
  JDM.forme(P,CoF,'k',[[-.30,.27,ZN],[.30,.27,ZN],[.34,.37,ZN],[-.34,.37,ZN]],DF0);                                       // la bouche du nez, basse
  JDM.forme(P,CoR,'k',[[.70,.31,ZT],[-.70,.31,ZT],[-.72,.45,ZT],[.72,.45,ZT]],DR0);                                       // le bas du bouclier, noir (les pots y sortent)
  CoF.fin();CoR.fin();
  // ===== LE KIT LARGE =====
  const zP=1.84,yP=yF(zP);
  P.sym(sd=>{
    // LES PHARES ESCAMOTABLES, LEVÉS : le bloc couleur caisse sorti de l'aile (son pied plonge dans le capot), sa mèche allumée devant
    P.box('p',.30,.22,.13,sd*.53,yP,zP,-.05);P.box('K',.27,.085,.02,sd*.53,yP+.055,zP+.066,-.05);P.box('W',.23,.04,.02,sd*.53,yP+.055,zP+.072,-.05);
    for(const W of [ZF,ZR]){JDM.elargi(P,'p',sd,W,R,J,xW(W),.13,.09,SB,1);                                              // LES GROS ÉLARGISSEURS VISSÉS (les cales de roue les exigent)…
      const ar=JDM.arche(R,J,SB);for(const [z,y] of [[-ar[2][0],ar[2][1]],[-ar[1][0],ar[1][1]],[0,ar[0][1]],[ar[1][0],ar[1][1]],[ar[2][0],ar[2][1]]])
        P.box('c',.03,.026,.026,sd*(xW(W)+.135),y+.035,W+z);}                                                              // …et leurs rivets chromés
    for(const [y,l] of [[.28,.17],[.39,.14]])JDM.canard(P,'k',sd,.69,y,2.02,l,.13);                                      // LES DOUBLES CANARDS
    P.box('p',.06,.08,1.30,sd*(xW(0)+.01),SB+.04,-.03);                                                                   // les bas de caisse
  });
  P.prism('k',[[ZN+.22,.14],[1.86,.14],[1.86,.20],[ZN-.02,.27],[ZN+.22,.18]],1.50,0);                                    // LE MENTON qui avance loin devant le nez
  P.box('r',.05,.10,.10,-.30,.20,ZN+.10);                                                                                  // le crochet de remorquage rouge
  P.prism('p',[[-1.92,yC(-1.92)-.03],[-2.18,yC(ZT)-.03],[-2.20,yC(ZT)+.075],[-1.90,yC(-1.90)+.02]],1.20,0);               // LA QUEUE DE CANARD
  P.box('k',1.36,.10,.18,0,.25,ZT+.07);                                                                                      // le diffuseur
  /* (5e passe) PAS d'aileron. (6e passe, Sacha : « inspiration Cars […] des pots d'échappement stylés […] pousse ça plus loin ») LES QUATRE POTS EN BAMBOU
     sont maintenant ses VRAIS pots (ECH_POTS.rotative, plus bas) : ils montent des coins du bouclier plus haut que le toit, et LA FLAMME DU NITRO sort
     de leur bout. Ici : leurs colliers au pied, et LE NÉON VIOLET. */
  P.sym(sd=>{for(const x of [.70,.82])P.box('k',.11,.07,.10,sd*x,.44,ZT+.03);});
  JDM.neon(K,P,'N',{x:xW(0)+.02,y:SB+.01,z0:ZR+R+.14,z1:ZF-R-.14,c:0xa64dff,w:2.3,l:4.6});
  JDM.cases(P);K.commit(P);
  return {hl:[.53,yP+.055,zP+.08],tl:tl,wx:.87,wzF:ZF,wzR:-ZR,
          lpw:{R:R,w:.31,style:'rayons',n:8,jante:0xe9ecf0,accent:0x17181c,creux:.10,ecrous:4}};   /* (5e passe) LES JANTES À GRAND BOL : la lèvre polie, huit branches noires au fond, sorties de 6 cm par les cales */
};
/* (6e passe) LES QUATRE POTS EN BAMBOU : quatre longs tubes chromés, la bouche tournée vers le ciel et l'arrière (rx), un manchon de titane brûlé au bout, le
   feu au fond ; `enc:0` : ils sortent à l'air libre, rien à percer. Chaque bouche est une tuyère : le nitro crache par les quatre. */
ECH_POTS.rotative={enc:0,p:[{t:'rond',r:.052,ev:1.15,k:'c',bout:'x',lueur:'g',len:1.00,rx:.95,pts:[[.86,1.24,-2.74,{ry:-.30}],[-.86,1.24,-2.74,{ry:.30}],[1.00,1.12,-2.66,{ry:-.36,len:.90}],[-1.00,1.12,-2.66,{ry:.36,len:.90}]]}]};
Object.assign(I18N,{'LA ROTATIVE':'THE ROTARY','Pas de pistons, juste un triangle qui tourne à neuf mille tours. Jaune, basse, et elle ne demande jamais pardon.':'No pistons, just a triangle spinning at nine thousand rpm. Yellow, low, and she never says sorry.'});
// >>> fin SHAPES.rotative (LA ROTATIVE)
