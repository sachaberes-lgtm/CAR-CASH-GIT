// <<< SHAPES.indestructible (L'INDESTRUCTIBLE, classe B) — début >>>
/* ===== L'INDESTRUCTIBLE, LA GT DE LA CLASSE B (2026-12-12, Sacha : récompense de la classe B du multijoueur, voir classes-atelier.js) =====
   La grande GT à six cylindres en ligne de 1993 (4,52 m, empattement 2,55 m, roues de 18 pouces), celle que les préparateurs poussent à mille chevaux
   sans ouvrir le moteur. Ce qui la fait reconnaître : le long capot, la bulle du toit, les phares étirés le long des ailes, la grande bouche, les QUATRE
   FEUX RONDS, le gros canon en titane. L'orange bonbon.
   (2026-12-12, 3e passe, Sacha : « moins de facettes […] chaque voiture doit avoir des éléments de tuning un peu différents […] plus extravagantes ») la coque
   au STYLE POLI (arches en trapèze, 7 pans par section), et SON KIT, celui des rois de la rue : L'AILERON EN ANSE GÉANT couleur caisse, planté sur les
   hanches et plus haut que le toit, les ailes GONFLÉES d'un seul bloc (pas vissées : la caisse elle-même s'élargit), les deux écopes du capot, la grande
   lame et ses deux déflecteurs, les bas de caisse, le grand diffuseur à ailettes, les jantes chromées à dix rayons.
   (2026-12-12, 4e passe, Sacha : « les gens ils aiment toujours pas, inspire-toi des autres voitures […] débug-les ») comme LÉONIE et LE TORO NOIR :
   de grandes roues sous une caisse large et basse (JDM.tasse), l'arche qui suit le pneu, les cases à plat, les phares en MÈCHE ; les bas de
   caisse couleur caisse.
   (2026-12-12, 5e passe, Sacha : « elles se ressemblent toutes trop […] rajoute des jantes, des espacements, des ailerons différents […] on dirait pas qu'on
   débloque des nouvelles voitures ») chacune sa discipline. LE DRAG : petites roues fines devant, gros pneus derrière sous de grosses hanches, jantes pleines percées, la grande prise du capot, le parachute rouge sur la malle, les roulettes anti-cabrage, plus de grand aileron (une queue de canard). */
SHAPES.indestructible=function(K){
  const U=LPU,L=(t,z)=>U.lin(t,z),R=.37,RF=.31,RR=.39,J=.03,SB=.20,ZF=1.24,ZR=-1.31,ZN=2.26,ZT=-2.26,Y=JDM.tasse(R,J,.88);   /* (5e passe) LE DRAG : petites roues devant (RF), gros pneus derrière (RR) */
  const P=K.kit({p:{g:'p',c:0xff5e0c},k:{g:'m',c:0x141518},K:{g:'g',c:0x0b0c10},c:{g:'c',c:0xe9ecf0},C:{g:'k',c:0x9aa0a8},
    g:{g:'g',c:0x1c2733},r:{g:'m',c:0xd8202c},N:{g:'l',c:0x5cff4a},x:{g:'c',c:0xc89a52},W:{g:'l',c:0xf4f8ff},L:{g:'l',c:0xff1f2e},Q:{g:'l',c:0x8a0c18},w:{g:'l',c:0xd9dce0},O:{g:'l',c:0xffa21a}});
  // LES AILES : à peine gonflées devant, GROSSES HANCHES derrière (les pneus de drag) — la caisse s'élargit au-dessus de chaque roue et revient à sa largeur à R+.35 du moyeu
  const gonfle=z=>{let f=0;for(const [W,G,r] of [[ZF,.02,RF],[ZR,.10,RR]])f=Math.max(f,G*U.cl(1-(Math.abs(z-W)-r*.60)/(r*.40+.35),0,1));return f;};
  const arF=JDM.arche(RF,J,SB),arR=JDM.arche(RR,J,SB),zs=JDM.stations([ZT,-2.20,-2.10,-.55,.25,2.06,2.17,ZN,ZF-RF-.35,ZF+RF+.35,ZR-RR-.35],ZF,RF,ZR,RR);
  // le dessus (au milieu) : la poupe ronde, la lunette, la bulle du toit, le pare-brise couché, le long capot, le nez rond
  const yC=z=>Y(L([[ZT,.93],[-2.20,.98],[-2.10,1.00],[-1.79,1.01],[-1.532,1.035],[-.83,1.235],[-.55,1.27],[.25,1.275],[1.018,.90],[1.462,.86],[1.72,.82],[2.06,.68],[2.17,.60],[ZN,.50]],z)),
        xW=z=>L([[ZT,.80],[-2.20,.86],[-1.99,.895],[ZR,.905],[-.63,.875],[.40,.87],[ZF,.90],[1.92,.88],[2.06,.82],[2.17,.76],[ZN,.68]],z)+gonfle(z),
        yF=z=>Y(L([[1.018,.91],[ZF,.905],[1.72,.85],[2.06,.72],[2.17,.63],[ZN,.53]],z)),                            // la crête des ailes avant
        yS=z=>Y(L([[ZT,.88],[-2.10,.92],[-1.79,.94],[ZR,.93],[-.55,.89],[.60,.88],[1.018,.89]],z)),
        yBas=z=>Math.max(U.arch(z,[ZF],arF,0),U.arch(z,[ZR],arR,0),L([[ZT,.31],[-2.16,SB],[2.14,SB-.01],[ZN,.25]],z)),
        cab=z=>z>-1.54&&z<1.01,av=z=>z>=1.01;
  const S=z=>{
    const yb=yBas(z),xw=xW(z),c=yC(z),y2=Math.max(.28,yb+.04),y3=Math.max(.46,yb+.08);
    if(av(z)){const yf=yF(z),ys=Math.min(Math.max(yf-.10,y3+.06),yf-.03);
      return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.07-gonfle(z),ys],[xw-.18-gonfle(z),yf],[L([[1.018,.54],[1.80,.50],[ZN,.36]],z),c+.012],[0,c]],5);}
    const ys=Math.min(Math.max(yS(z),y3+.06),c-.03);
    let p4,p5;
    if(cab(z)){p4=[xw-.14-gonfle(z),ys+.03];p5=[L([[-1.532,.62],[-.83,.57],[-.55,.55],[.25,.55],[1.018,.68]],z),c-.035];}
    else{p4=[xw-.13-gonfle(z),ys+.03];p5=[(xw-gonfle(z))*.68,c-.012];}
    return JDM.sec([[0,yb],[xw-.06,yb],[xw-.01,y2],[xw,y3],[xw-.065-gonfle(z)*.5,ys],p4,p5,[0,c]]);
  };
  P.loft(zs,S,(j,z)=>{
    if(j===0)return 'k';
    if(j===5&&cab(z))return (z>-1.088&&z<.88)?'g':'p';                                                            // les vitres (jusqu'à la dernière tranche de l'habitacle)
    if(j===6&&z>.25&&z<1.01)return 'g';
    if(j===6&&z>-1.532&&z<-.83)return 'g';
    return 'p';});
  // LES FEUX ET LES BOUCHES : des formes de la tôle (voir JDM.forme, JDM.phare)
  const CoF=JDM.coque(zs,S,1.462,ZN),CoR=JDM.coque(zs,S,ZT,-1.79),DF=[0,-.68,-.73],DF0=[0,0,-1],DR=[0,-.12,.99],DR0=[0,0,1];
  let hl=null,tl=null;
  P.sym(sd=>{
    const h9=JDM.phare(P,CoF,[[sd*.42,.555,2.22],[sd*.70,.545,2.15],[sd*.75,.65,2.03],[sd*.50,.66,2.11]],DF);if(sd>0)hl=h9;          // les phares en mèche, tirés le long de l'aile
    JDM.forme(P,CoF,'k',[[sd*.47,.255,ZN],[sd*.61,.255,ZN],[sd*.62,.34,ZN],[sd*.49,.345,ZN]],DF0);                             // les prises des coins
    for(const [x,r] of [[.63,.068],[.44,.06]]){const t9=JDM.lampeRonde(P,CoR,'L',[sd*x,Y(.80),ZT],r,DR,{bord:.016});if(x>.5){JDM.feu(P,t9,r*2,r*2);if(sd>0)tl=t9;}}   // LES QUATRE FEUX RONDS (la traînée naît du feu extérieur)
    JDM.retro(P,sd,xW(.76),yS(.76),.76);
  });
  JDM.forme(P,CoF,'k',[[-.32,.27,ZN],[.32,.27,ZN],[.36,.39,ZN],[-.36,.39,ZN]],DF0);                                       // la bouche du bouclier, basse
  JDM.forme(P,CoR,'k',[[.72,.32,ZT],[-.72,.32,ZT],[-.74,.50,ZT],[.74,.50,ZT]],DR0);                                       // le bas du bouclier, noir (le canon y sort)
  CoF.fin();CoR.fin();
  // ===== LE KIT DU DRAG (5e passe, Sacha : « elles se ressemblent toutes trop […] rajoute des jantes, des espacements, des ailerons différents ») =====
  // la seule des six SANS grand aileron : elle ne tourne pas, elle va tout droit. Petites roues fines devant, gros pneus lisses derrière,
  // la grande prise du capot, le parachute sur la malle, les roulettes anti-cabrage qui dépassent derrière.
  P.prism('k',[[ZN+.06,.15],[1.98,.15],[1.98,.19],[ZN-.02,.24],[ZN+.06,.19]],1.50,0);                                    // la lame, courte
  /* (6e passe, Sacha : « inspiration Cars […] exubérants […] pousse ça plus loin ») LE COMPRESSEUR qui traverse le capot : le carter chromé et ses nervures, la
     poulie devant, la grande bouche à papillons noire au-dessus, son couvercle chromé — et de chaque aile avant sortent QUATRE COLLECTEURS courts, tournés
     vers le ciel (« zoomies »), le bout brûlé */
  const yH=yC(1.48);
  P.box('c',.40,.17,.54,0,yH+.05,1.48);for(let i=0;i<5;i++)P.box('C',.42,.018,.025,0,yH+.06,1.27+i*.105);
  P.cyl('k',.08,.05,10,0,yH+.06,1.77,'z');P.cyl('C',.045,.06,8,0,yH+.06,1.78,'z');
  P.box('K',.42,.22,.34,0,yH+.24,1.50);P.box('c',.46,.024,.38,0,yH+.36,1.50);P.box('k',.34,.12,.02,0,yH+.24,1.675);P.box('C',.02,.10,.02,0,yH+.24,1.69);
  P.sym(sd=>{const d=new THREE.Vector3(sd*.55,.66,-.52).normalize(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d),Mq=new THREE.Matrix4().makeRotationFromQuaternion(q);
    for(let i=0;i<4;i++){const z=1.22+i*.13,b=[sd*.64,yF(z)-.05,z];
      for(const [k,r,l9,t] of [['c',.032,.30,.15],['x',.036,.05,.28]]){const g=new THREE.CylinderGeometry(r,r,l9,8);g.applyMatrix4(Mq);
        g.translate(b[0]+d.x*t,b[1]+d.y*t,b[2]+d.z*t);P.put(k,g,0,0,0);}}});
  P.sym(sd=>{
    P.box('p',.07,.09,1.10,sd*(xW(-.05)+.005),SB+.04,-.05);                                                                 // les bas de caisse
    // LES ROULETTES ANTI-CABRAGE : deux longerons gris du bouclier vers l'arrière, une petite roue au bout
    P.box('C',.04,.04,.66,sd*.42,.25,ZT-.27,-.16);P.cyl('k',.065,.05,10,sd*.42,.075,ZT-.56,'x');P.cyl('C',.03,.06,8,sd*.42,.075,ZT-.56,'x');
  });
  P.box('C',.88,.035,.035,0,.20,ZT-.50);                                                                                   // leur traverse
  P.box('k',1.52,.15,.26,0,.26,ZT+.10);                                                                                    // le diffuseur
  JDM.neon(K,P,'N',{x:xW(-.05)+.045,y:SB+.01,z0:ZR+RR+.14,z1:ZF-RF-.14,c:0x5cff4a,w:2.4,l:4.8});                         // LE NÉON VERT
  // LE PARACHUTE : son sac rouge sanglé au bout de la malle, sa poignée chromée
  P.box('r',.40,.15,.24,0,yC(-2.12)+.06,-2.12);P.box('k',.42,.03,.26,0,yC(-2.12)+.10,-2.12);P.box('c',.05,.06,.04,0,yC(-2.12)+.10,-2.25);
  // LA QUEUE DE CANARD : une lèvre couleur caisse au bord de la malle, rien de plus
  P.prism('p',[[-1.86,yC(-1.86)-.03],[-2.20,yC(-2.20)-.03],[-2.22,yC(-2.20)+.06],[-1.84,yC(-1.84)+.01]],1.40,0);
  JDM.cases(P);K.commit(P);
  JDM.vernis(K,[],.26,52);   /* LA LAQUE PROFONDE (à peine plus que la maison) */
  return {hl:hl,tl:tl,wx:.845,wxF:.77,wRF:RF/RR,wzF:ZF,wzR:-ZR,
          lpw:{R:RR,w:.36,style:'cadran',jante:0xd6dae0}};   /* LES JANTES PLEINES PERCÉES de drag ; la roue avant = la même, à l'échelle RF/RR (et plus fine) */
};
ECH_POTS.indestructible={p:[{t:'rond',r:.07,ev:1.3,k:'h',dbl:1,k2:'C',lueur:'V',len:.26,pts:[[-.36,.40,-2.29],[.36,.40,-2.29]]}]};   /* (6e passe) DEUX gros pots en trompette, le feu vert au fond */
Object.assign(I18N,{"L'INDESTRUCTIBLE":'THE UNBREAKABLE','Six cylindres en ligne, mille chevaux en réserve et un parachute dans le coffre. On peut tout lui demander, elle ne casse jamais.':'Straight six, a thousand horsepower in reserve and a parachute in the trunk. Ask her anything, she never breaks.'});
// >>> fin SHAPES.indestructible (L'INDESTRUCTIBLE)
