// <<< SHAPES.rotative (LA ROTATIVE, classe C) — début >>>
/* ===== LA ROTATIVE, LE COUPÉ DE LA CLASSE C (2026-12-12, Sacha : récompense de la classe C du multijoueur, voir classes-atelier.js) =====
   Le coupé à moteur rotatif de 1992 (4,29 m, empattement 2,43 m, roues de 17 pouces), EN KIT LARGE DE DRIFT : la première vraie sportive, toute en courbes,
   plus basse que tout ce qui précède. Ce qui la fait reconnaître : le nez bas et pointu, la bouche ovale, les ailes avant PLUS HAUTES que le capot, le toit à
   double bosse, la grande lunette bombée, la barre fumée des feux arrière et ses feux RONDS, les deux sorties. Le jaune de compétition.
   (2026-12-12, 3e passe, Sacha : « moins de facettes […] chaque voiture doit avoir des éléments de tuning un peu différents […] plus extravagantes ») la coque
   au STYLE POLI (17 tranches, 7 pans par section, arches en trapèze), et SON KIT : LES PHARES ESCAMOTABLES LEVÉS (deux blocs couleur caisse sortis des
   ailes), les GRANDS ÉLARGISSEURS couleur caisse vissés sur les quatre roues, la lèvre noire et ses DOUBLES canards, la queue de canard, le grand aileron
   noir bas et large sur ses deux pattes, les jantes anthracite. */
SHAPES.rotative=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.31,J=.03,ZF=1.18,ZR=-1.245,ZN=2.14,ZT=-2.14;
  const P=K.kit({p:{g:'p',c:0xf7bd14},k:{g:'m',c:0x141518},K:{g:'g',c:0x0b0c10},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},
    g:{g:'g',c:0x1c2733},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  const ar=JDM.arche(R,J),zs=JDM.stations([ZT,-2.08,-1.98,-.30,.15,.50,1.98,2.07,ZN],ZF,R,ZR,R);
  // le dessus (au milieu) : la poupe courte, la lunette bombée, la double bosse du toit, le pare-brise, le capot bas qui plonge vers le nez pointu
  const yC=z=>L([[ZT,.92],[-2.08,.97],[-1.98,.99],[-1.705,1.00],[-1.437,1.03],[-1.053,1.15],[-.785,1.19],[-.30,1.215],[.15,1.20],[.50,1.07],[.988,.84],[1.372,.79],[1.64,.74],[1.98,.63],[2.07,.57],[ZN,.48]],z),
        xW=z=>L([[ZT,.78],[-2.08,.83],[-1.705,.875],[ZR,.88],[-.785,.865],[-.30,.835],[.50,.835],[.72,.85],[ZF,.88],[1.64,.85],[1.98,.76],[2.07,.70],[ZN,.62]],z),
        yF=z=>L([[.988,.885],[ZF,.875],[1.64,.82],[1.98,.70],[2.07,.62],[ZN,.52]],z),                             // la CRÊTE des ailes avant
        yS=z=>L([[ZT,.86],[-1.98,.90],[-1.437,.92],[ZR,.91],[-.785,.88],[-.30,.85],[.50,.83],[.988,.84]],z),          // l'épaule des hanches, la ceinture
        yBas=z=>Math.max(U.arch(z,[ZF],ar,0),U.arch(z,[ZR],ar,0),L([[ZT,.30],[-2.04,.19],[2.02,.17],[ZN,.24]],z)),
        cab=z=>z>-1.44&&z<.98,av=z=>z>=.98;
  const S=z=>{
    const yb=yBas(z),xw=xW(z),c=yC(z),y2=Math.max(.27,yb+.04),y3=Math.max(.44,yb+.10);
    if(av(z)){const yf=yF(z),ys=Math.min(Math.max(yf-.10,y3+.06),yf-.03);                                        // l'aile monte en galet jusqu'à sa crête…
      return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.07,ys],[xw-.17,yf],[L([[.988,.50],[1.40,.46],[2.0,.40],[ZN,.34]],z),c+.006],[0,c]],5);} // …puis le capot plus bas
    const ys=Math.min(Math.max(yS(z),y3+.06),c-.03);
    let p4,p5;
    if(cab(z)){p4=[xw-.13,ys+.03];p5=[L([[-1.437,.60],[-1.053,.57],[-.30,.52],[.15,.52],[.50,.58],[.988,.66]],z),c-.035];}
    else{p4=[xw-.12,ys+.03];p5=[xw*.66,c-.01];}                                                                  // les hanches qui roulent sur la poupe
    return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.06,ys],p4,p5,[0,c]]);
  };
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if(j===5&&cab(z))return (z>-.785&&z<.90)?'g':'p';                                                             // les vitres
    if(j===6&&z>.15&&z<.98)return 'g';                                                                            // le pare-brise
    if(j===6&&z>-1.44&&z<-.785)return 'g';                                                                        // LA GRANDE LUNETTE BOMBÉE
    return 'p';});
  // LES FEUX ET LES BOUCHES : des formes de la tôle (voir JDM.forme, JDM.lampe)
  const CoF=JDM.coque(zs,S,1.64,ZN),CoR=JDM.coque(zs,S,ZT,-1.705),DF0=[0,0,-1],DR=[0,-.12,.99],DR0=[0,0,1];
  P.sym(sd=>{
    JDM.lampeRonde(P,CoF,'O',[sd*.45,.425,ZN],.09,DF0,{ry:.022,bord:.016});                                       // les clignotants ovales du nez
    for(const [x,r] of [[.56,.060],[.38,.054]])JDM.feu(P,JDM.rond(P,CoR,'L',[sd*x,.815,ZT],r,DR,{off:.016}),r*2,r*2);   // DEUX FEUX RONDS par côté
    JDM.retro(P,sd,xW(.72),yS(.72),.72);
  });
  JDM.forme(P,CoR,'k',[[.70,.755,ZT],[-.70,.755,ZT],[-.62,.875,ZT],[.62,.875,ZT]],DR);                                    // LA BARRE FUMÉE d'un bout à l'autre
  JDM.rond(P,CoF,'k',[0,.33,ZN],.30,DF0,{ry:.062});                                                                         // LA BOUCHE OVALE du nez
  JDM.forme(P,CoR,'k',[[.72,.30,ZT],[-.72,.30,ZT],[-.72,.44,ZT],[.72,.44,ZT]],DR0);                                       // le bas du bouclier, noir (les pots y sortent)
  CoF.fin();CoR.fin();
  // ===== LE KIT LARGE =====
  P.sym(sd=>{
    // LES PHARES ESCAMOTABLES, LEVÉS : le bloc couleur caisse sorti de l'aile, sa glace allumée devant
    const zP=1.84,yP=yF(zP);
    P.box('p',.30,.15,.13,sd*.53,yP+.035,zP,-.05);P.box('k',.27,.10,.02,sd*.53,yP+.05,zP+.066,-.05);P.box('W',.23,.075,.02,sd*.53,yP+.05,zP+.072,-.05);
    for(const W of [ZF,ZR])JDM.elargi(P,'p',sd,W,R,J,xW(W),.085,.11);                                                     // LES GRANDS ÉLARGISSEURS couleur caisse
    for(const [y,l] of [[.28,.17],[.39,.14]])JDM.canard(P,'k',sd,.69,y,2.02,l,.13);                                      // LES DOUBLES CANARDS
    P.box('k',.06,.08,1.42,sd*(xW(0)+.01),.24,-.03);                                                                     // les bas de caisse
  });
  P.prism('k',[[ZN+.11,.15],[1.86,.15],[1.86,.20],[ZN-.02,.26],[ZN+.11,.20]],1.56,0);                                    // LA LÈVRE AVANT, en coin
  P.prism('p',[[-1.92,yC(-1.92)-.01],[-2.18,yC(ZT)-.01],[-2.20,yC(ZT)+.075],[-1.90,yC(-1.90)+.02]],1.42,0);               // LA QUEUE DE CANARD
  P.box('k',1.36,.10,.18,0,.25,ZT+.07);                                                                                      // le diffuseur
  JDM.aileron(P,{z:-1.94,y:1.20,l:1.78,c:.32,inc:.12,kP:'k',joue:[.11,.10],pieds:[.46],base:[yC(-1.80),-1.80]});      // LE GRAND AILERON, bas et large
  K.commit(P);
  {const mP=K.mats&&K.mats.p;if(mP){mP.reflectivity=.30;mP.shininess=84;}}
  return {hl:[.53,yF(1.84)+.05,1.92],tl:[.48,.815,-2.15],wx:.835,wzF:ZF,wzR:-ZR,
          lpw:{R:R,w:.25,style:'rayons',n:5,jante:0x4d5159,accent:0x4d5159,branches:1}};
};
ECH_POTS.rotative={p:[{t:'rond',r:.05,k:'c',dbl:1,k2:'C',len:.24,pts:[[.46,.37,-2.17],[-.46,.37,-2.17]]}]};
Object.assign(I18N,{'LA ROTATIVE':'THE ROTARY','Pas de pistons, juste un triangle qui tourne à neuf mille tours. Jaune, basse, et elle ne demande jamais pardon.':'No pistons, just a triangle spinning at nine thousand rpm. Yellow, low, and she never says sorry.'});
// >>> fin SHAPES.rotative (LA ROTATIVE)
