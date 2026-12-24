/* ===== LE MULTIJOUEUR, LES CHOCS ENTRE VOITURES (2026-12-10, jalon 5 — Sacha : « vraies collisions ») — COUPÉS PAR DÉFAUT =====
   C'est le SERVEUR qui dit si une salle a des chocs (REGLAGES.chocs, donné dans « depart »). Sans lui rien ici ne tourne : les caisses se traversent.

   QUI VOIT LE CHOC. Les autres sont montrés ~120 ms en retard (MULTI.RETARD). Comparer MA caisse de maintenant à LEUR caisse du passé donnerait
   un choc à l'un et pas à l'autre (à 200 km/h, 120 ms = 7 m). Chacun compare donc sa caisse d'IL Y A UN INSTANT à celle des autres AU MÊME INSTANT :
   les deux joueurs jugent la même scène. Deux caisses dans la même boîte, au sol → « choc » dit au serveur.
   QUI DÉCIDE. Le serveur : les deux en vie, sur la même piste, proches, et UN SEUL choc par paire et par contact. Il renvoie « choc » aux deux.
   CE QU'IL FAIT. Chacun est poussé de son côté, en travers de la route (la suite est celle du jeu : un bord sans mur, c'est la chute) ; celle de
   derrière perd de la vitesse, celle de devant en prend un peu. Un bot rejoué ne dévie pas (sa course est enregistrée) : seul le joueur est poussé.
   UNE PAIRE NE SE TOUCHE QU'APRÈS S'ÊTRE ÉCARTÉE : au départ tout le monde est au même endroit, et après un choc on ne re-choque pas sur place.

   (2026-12-12) LES AUTRES SONT MONTRÉS AU PRÉSENT (M22, MULTI.montrer) : le contact est jugé sur ce que le joueur voit (C.contacts). Règles posées le
   12/12, à valider par Sacha au banc (`?banc=chocs`, multi-banc.js) : force moyenne (FORCE), la plus rapide gagne (GAGNE), 3 s sans choc au départ et 1 s
   après chaque choc (PROTEGE_DEPART, PROTEGE ; le serveur fait les mêmes). L'IMAGE du choc est à la session esthétique : MULTI.sur.choc(MULTI.C.dernier).
   (2026-12-12, Sacha) L'AUTO-TAMPONNEUSE et LE COUP DE BÉLIER : voir REBOND, CAP et BELIER_* ; le genre du choc (épaule, arrière, bélier) et le rôle sont dans
   MULTI.C.dernier, avec une intensité de 0 à 1, pour l'image.
   window.dbgChocs() rend l'état. */
(function(){
if(typeof MULTI!=='object'||!MULTI||!MULTI.recu)return;
const C=MULTI.C={
  on:false,                 /* cette course a des chocs (dit par le serveur au départ ; allumés par défaut depuis le 12/12) */
  LONG:4.2,LARG:1.9,HAUT:1.6, /* la boîte de contact entre deux centres de caisse (m) : en long, en travers, en hauteur */
  MARGE:1,                  /* écartées = hors de la boîte agrandie d'autant (m) */
  /* LA SENSATION (2026-12-12, session des chocs — à faire valider par Sacha au banc, `?banc=chocs`) */
  FORCE:2.5,                /* m : le déport en travers d'un choc égal (« moyenne » : on peut sortir quelqu'un qui roule au bord ; 1 m jusqu'au 12/12)… */
  AMORTI:5,                 /* …donné en une demi-seconde : la vitesse de travers s'éteint à ce rythme (1/s) */
  GAGNE:1,                  /* LA PLUS RAPIDE GAGNE : 1 oui (la plus rapide est moins poussée, l'autre plus), 0 non (poussée égale) */
  DV:25,                    /* m/s (90 km/h) d'écart de vitesse pour l'avantage complet : la plus rapide ×0,4, la plus lente ×1,6 */
  FREIN:.88,ELAN:1.03,      /* la vitesse de celle de derrière, de celle de devant (un coup par l'arrière SANS nitro) */
  /* L'AUTO-TAMPONNEUSE (2026-12-12, Sacha : « les impacts, ça fait auto-tamponneuse, un bon effet jouissif ») : chaque choc fait aussi sautiller la caisse
     et lui donne un coup de cap du côté où elle part (elle « rebondit », elle ne glisse pas seulement de côté) */
  REBOND:2.6,               /* m/s : le petit saut d'un choc ordinaire (~13 cm) */
  CAP:.05,                  /* rad : le coup de cap d'un choc ordinaire (~3°) */
  /* LE COUP DE BÉLIER (2026-12-12, Sacha : « à grande vitesse, nitro activée depuis au moins 1 seconde, tu tapes dans l'arrière d'une voiture : tu la propulses,
     assez fort, elle décolle un peu sur le côté et elle peut sortir de la route ») */
  BELIER_NITRO:1,           /* s : la nitro de celle de derrière, tenue sans interruption depuis au moins ce temps */
  BELIER_DV:3,              /* m/s : et elle arrive au moins aussi vite que ça de plus que celle de devant */
  BELIER_FORCE:4.5,         /* m : la victime est éjectée de côté d'autant… */
  BELIER_SAUT:6.5,          /* m/s : …elle décolle (~0,8 m, une demi-seconde en l'air)… */
  BELIER_CAP:.22,           /* rad : …son nez part vers l'extérieur (~13°) : à 200 km/h elle file au bord si elle ne contre-braque pas… */
  BELIER_GLISSE:.8,         /* s : …et ses pneus ne mordent plus pendant ce temps (la glisse de la flaque d'huile du jeu : slipT) */
  BELIER_ELAN:1.08,         /* propulsée : sa vitesse ×1,08 au moins… */
  BELIER_TRANSFERT:.3,      /* …et elle prend 30 % de l'écart de vitesse avec celle qui la frappe (comme une plaque de boost : au plus BELIER_ELAN_MAX) */
  BELIER_ELAN_MAX:14,       /* m/s (50 km/h) affichés */
  BELIER_FREIN:.94,         /* celle qui frappe ne perd que 6 % (contre 12 % sans nitro) : le coup est récompensé */
  /* LE COUP VU TOUT DE SUITE (2026-12-12) : chez celle qui frappe, l'autre part dès l'image du contact (sans attendre le serveur puis ses états) ; on
     n'ajoute que l'AVANCE de son mouvement prévu sur son mouvement réel, qui arrive un aller-retour plus tard : l'avance fond d'elle-même */
  AVANCE:true,
  ROULIS:.35,               /* rad : la caisse éjectée par un bélier penche en partant (vu chez celle qui frappe, le temps que ses vrais états arrivent) */
  /* LE CORPS SOLIDE (2026-12-12, Sacha : « il n'y a pas de collision entre les joueurs […] je traverse tout le temps ») : le choc n'était qu'une secousse, une fois
     par contact ; entre deux secousses on passait À TRAVERS l'autre. Maintenant, tant que ma caisse chevauche celle d'un autre (ce que je vois), elle est
     écartée de côté et ne peut pas rouler plus vite que lui s'il est devant : on bute, on glisse le long, on ne traverse plus. Jugé chez moi, à chaque image,
     sans le serveur (comme un mur) ; jamais poussé hors de la route par ça (les sorties de route restent le fait des vrais chocs). `?solide=0` le coupe. */
  SOLIDE:!/[?&]solide=0\b/.test(location.search),
  S_LONG:4.0,S_LARG:1.75,   /* m : la boîte pleine entre deux centres de caisse (un peu sous la boîte de contact) */
  S_VIT:9,                  /* m/s : la vitesse d'écartement en travers, à chevauchement complet */
  S_VIT_MAX:24,             /* m/s : le mur de côté ressort la caisse à cette vitesse au plus (12/12 soir) */
  S_DEPART:1200,            /* ms : pas de corps solide pendant ce temps après le feu (les caisses quittent la grille) */
  solides:0,                /* images où ma caisse a été écartée ou retenue (banc) */
  PROTEGE_DEPART:3000,      /* ms : aucun choc pendant ce temps après le départ */
  PROTEGE:1000,             /* ms : après un choc, on ne peut plus être choqué pendant ce temps (le serveur fait la même règle) */
  /* (2026-12-12, DA, M24) UN BOT ÉJECTÉ PAR UN BÉLIER : le serveur l'élimine (« chute ») et chaque jeu le montre partir dans le vide */
  CHUTE_LAT:24,             /* m/s : il file en travers, à l'opposé de celui qui l'a frappé (le bord est à 28 m du milieu)… */
  CHUTE_MS:2200,            /* …décolle, retombe sous la route et disparaît au bout de ce temps */
  BOT_K:.5,                 /* (13/12/2026, pistes SURVIVANT 38) la poussée d'un coup ordinaire contre un bot, chez moi (×) */
  BOT_REACT:.6,             /* (38) le déport montré du bot touché, en part d'un coup ordinaire */
  CLIGNE:/[?&]avec=[^&]*cligne/.test(location.search), /* (41) la caisse protégée après un choc clignotait. (24/12/2026, Sacha : « les bots des fois ils clignotent ») ÉTEINT par défaut : à l'écran c'était un défaut d'affichage, pas une protection (6 coupures par seconde pendant 1 s, irrégulières à 30 images/s ; les flammes, la traînée et le nom repartaient de zéro à chaque coupure, la lanterne des grottes s'éteignait). `?avec=cligne` : comme avant */
  classe:'',                /* la classe de la salle (dite au départ) : en E, pas de bélier (le serveur fait la même règle) */
  hist:[],paires:{},pousse:0,dits:0,recus:0,traverses:0,dernier:null,dernierA:0,_imgA:0,F:null,chutes:{}
};
C.remise=function(on){ C.on=!!on; C.chutes={}; C.hist.length=0; C.paires={}; for(const id in MULTI.autres){ const A=MULTI.autres[id]; A.coup=null; if(A.pivot)A.pivot.quaternion.set(0,0,0,1); } C.pousse=0; C.dits=0; C.recus=0; C.dernier=null; C.dernierA=0; };
/* protégé (pas de choc à juger) : avant la fin de la protection du départ, ou juste après un choc */
C.protege=function(t){ const t0=MULTI.course&&MULTI.course.t0; return !t0||t<t0+C.PROTEGE_DEPART||t-C.dernierA<C.PROTEGE; };
C.paire=function(id){ return C.paires[id]||(C.paires[id]={libre:false,ditA:0}); };

/* à chaque image d'une course : la poussée en cours, puis la recherche d'un contact */
C.image=function(){
  const n=performance.now(),dt=Math.min(.05,Math.max(0,(n-C._imgA)/1000)); C._imgA=n;
  if(!MULTI.on||!C.on)return;
  C.chuter();
  if(C.pousse){
    if(mode==='drive'&&!paused&&!gameOver)lat+=C.pousse*dt;
    C.pousse*=Math.exp(-dt*C.AMORTI); if(Math.abs(C.pousse)<.05)C.pousse=0;
  }
  if(MULTI.PRESENT&&C.AVANCE)C.avances();
  if(MULTI._retenue||MULTI._mortDite||paused)return;
  if(MULTI.PRESENT)return C.contacts();
  const t=MULTI.heure(),H=C.hist,z=runStats.zones|0;
  H.push({t:t,s:s,lat:lat,sol:mode==='drive',z:z,cote:side<0?-1:1});
  while(H.length>2&&H[1].t<t-600)H.shift();
  /* ma caisse à l'instant où les autres sont montrés */
  const T=t-MULTI.RETARD; let a=null,b=null;
  for(let i=H.length-2;i>=0;i--)if(H[i].t<=T){ a=H[i]; b=H[i+1]; break; }
  if(!a||!a.sol||!b.sol||a.z!==z||b.z!==z)return;
  const u=b.t>a.t?(T-a.t)/(b.t-a.t):0,sT=a.s+(b.s-a.s)*u,lT=a.lat+(b.lat-a.lat)*u;
  if(!C.F)C.F={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()};
  const F=C.F; frameAt(sT,F); if(a.cote<0){ F.n.multiplyScalar(-1); F.b.multiplyScalar(-1); }
  const px=F.p.x+F.b.x*lT,py=F.p.y+F.b.y*lT,pz=F.p.z+F.b.z*lT;
  for(const id in MULTI.autres){
    const A=MULTI.autres[id];
    if(!A.vivant||!A.aff||Math.abs(A.affT-T)>60||!A.tampon.length)continue;
    const e0=A.tampon[0].e; if(e0[0]!==z||e0[10])continue; /* une autre piste, ou en l'air */
    const dx=A.aff[0]-px,dy=A.aff[1]-py,dz=A.aff[2]-pz;
    const lg=dx*F.t.x+dy*F.t.y+dz*F.t.z,tr=dx*F.b.x+dy*F.b.y+dz*F.b.z,ht=dx*F.n.x+dy*F.n.y+dz*F.n.z;
    const P=C.paire(id),al=Math.abs(lg),at=Math.abs(tr);
    if(al>C.LONG+C.MARGE||at>C.LARG+C.MARGE){ P.libre=true; continue; }
    if(!C.protege(t)&&P.libre&&al<C.LONG&&at<C.LARG&&Math.abs(ht)<C.HAUT&&t-P.ditA>400){
      P.ditA=t; C.dits++;
      MULTI.dire({t:'choc',avec:id,cote:tr>=0?1:-1,long:Math.round(lg*10)/10});
    }
  }
};

/* LE CONTACT JUGÉ SUR CE QUE LE JOUEUR VOIT (2026-12-12, M22) : les autres sont montrés à leur place du moment (MULTI.montrer) ; on compare donc MA caisse
   de maintenant à LEUR caisse montrée maintenant. Ce que l'on voit se toucher, se touche. Chacun juge chez soi (l'autre voit la même scène, à l'erreur de
   prolongement près, mesurée sous le mètre) et le serveur ne garde qu'un choc par paire. */
C.contacts=function(){
  if(mode!=='drive'){ C._solA=0; return; }
  const t=MULTI.heure(),z=runStats.zones|0,prot=C.protege(t);
  if(!C.F)C.F={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()};
  const F=C.F; frameAt(s,F); if(side<0){ F.n.multiplyScalar(-1); F.b.multiplyScalar(-1); }
  const p=carGroup.position;
  for(const id in MULTI.autres){
    const A=MULTI.autres[id],B=A.tampon;
    if(!A.vivant||!A.vu||!A.aff||Math.abs(A.affT-(MULTI._tA!=null?MULTI._tA:t))>60||!B.length)continue; /* (14/12, relecture) A.affT est l'heure de l'IMAGE (botslisses, lissée de 1 ms par image) : la comparer à l'heure brute coupait les chocs 1 à 8 s après un recalage d'horloge (4G) */
    /* (13/12, DEBUG MULTI 3) au départ, un bot encore sur sa case ou qui glisse vers sa trace est DESSINÉ ailleurs que sa trace (A.aff) : on le traversait,
       et on butait sur une caisse invisible là où roule sa trace. Pas de choc avec lui tant qu'il n'a pas rejoint sa trace (le serveur juge sur la trace). */
    { const G9=MULTI.D&&MULTI.D.grille&&MULTI.D.grille[id]; if(G9&&G9.bot&&!G9.fini)continue; }
    /* (13/12, DEBUG MULTI 3) plus d'état neuf depuis longtemps (lien qui tousse) : sa caisse montrée est figée, la vraie roule ailleurs ; on ne bute pas sur un fantôme */
    if(t-(B[B.length-1].ts||0)>MULTI.PROLONGE+200)continue;
    const e=MULTI.eDe(A); if(e[0]!==z||e[10])continue; /* une autre piste, ou en l'air */
    const dx=A.aff[0]-p.x,dy=A.aff[1]-p.y,dz=A.aff[2]-p.z;
    const lg=dx*F.t.x+dy*F.t.y+dz*F.t.z,tr=dx*F.b.x+dy*F.b.y+dz*F.b.z,ht=dx*F.n.x+dy*F.n.y+dz*F.n.z;
    const P=C.paire(id),al=Math.abs(lg),at=Math.abs(tr),prec=P.tA&&t-P.tA<150;
    /* (12/12 nuit, Sacha : « le système de collision est bof, surtout à grande vitesse ») LE PASSAGE À TRAVERS : à 300-500 km/h on rattrape une caisse de
       plusieurs mètres par image ; d'une image à l'autre il était devant moi, le voilà derrière, et à l'image du milieu on n'était jamais « dedans ». On suit
       donc le trajet : il était devant (dans ma largeur au moment où on s'est croisés) → je suis remise derrière son pare-chocs, à sa vitesse. */
    let trav=false;
    const solOk=C.SOLIDE&&!paused&&!gameOver&&Math.abs(ht)<C.HAUT&&MULTI.course&&MULTI.course.t0>0&&t>MULTI.course.t0+C.S_DEPART;
    if(solOk&&prec&&P.lgA>0&&lg<=0){ const u=P.lgA/(P.lgA-lg),tx=P.trA+(tr-P.trA)*u;
      if(Math.abs(tx)<C.S_LARG*.9){ C.recule(C.S_LONG-lg); const k9=Math.max(1e-3,SPD*vitMult()),vL=(e[9]||0)/k9; if(vL>0&&vA>vL)vA=vL*.98; C.traverses++; C.solides++; C._solide=t; trav=true; } }
    /* LE CORPS SOLIDE : je chevauche sa caisse */
    if(!trav&&solOk&&al<C.S_LONG&&at<C.S_LARG){
      const dt9=Math.min(.05,Math.max(.001,(t-(C._solA||t-16))/1000));
      /* (12/12 nuit) LA SORTIE LA PLUS COURTE : je suis entrée par son pare-chocs arrière (moins enfoncée en long qu'en travers) → je recule derrière lui au lieu
         d'être jetée de côté ; entrée par le flanc → le mur de côté, comme avant */
      const penL=C.S_LONG-al,penT=C.S_LARG-at,parLong=lg>0&&(penL<penT||at<C.S_LARG*.5);
      if(parLong){ C.recule(penL); const k9=Math.max(1e-3,SPD*vitMult()),vL=(e[9]||0)/k9; if(vA>vL&&vL>0)vA=vL*.98; C.solides++; C._solide=t; }
      else{
      /* de côté : je m'écarte de lui (dans l'axe exact : du côté où je braque, sinon vers le milieu de la route) */
      const dir=at>.08?(tr>0?-1:1):(Math.abs(psi)>.02?Math.sign(psi):(lat>0?-1:1)),pen=1-at/C.S_LARG,bord=Math.max(2,ROAD_HALF-1.2);
      /* (12/12 soir, « toujours des problèmes de collision ») un vrai MUR de côté : on ressort de toute la pénétration, au plus S_VIT_MAX par seconde
         (avant : une poussée douce, qu'un coup de volant suffisait à vaincre — on traversait encore en forçant) */
      const l1=lat+dir*Math.min(C.S_LARG-at,Math.max(C.S_VIT*(.35+.65*pen),C.S_VIT_MAX)*dt9);
      if(Math.abs(l1)<=bord||Math.abs(l1)<Math.abs(lat))lat=l1;
      /* en long : il est devant moi et je vais plus vite, je bute sur son pare-chocs tant que je suis dans sa largeur */
      { const k9=Math.max(1e-3,SPD*vitMult()),vL=(e[9]||0)/k9;
        if(lg>0&&at<C.S_LARG*.8){ if(vA>vL&&vL>0)vA=vL*.98; } /* tout de suite à sa vitesse (avant : en 70 ms, le temps d'entrer de 2 m dans sa caisse) */
        /* il est DERRIÈRE moi, dans ma largeur, et va plus vite (un bot ne freine pas) : il me pousse — je prends sa vitesse au lieu qu'il me traverse */
        else if(lg<0&&at<C.S_LARG*.8&&vL>vA&&vL>0)vA+=(Math.min(vL,vA*1.35+2/k9)-vA)*Math.min(1,dt9*12); }
      C.solides++; C._solide=t;
      }
    }
    let lgC=null,trC=tr;
    if(!prot&&P.libre&&Math.abs(ht)<C.HAUT&&t-P.ditA>400){
      /* À TRÈS GRANDE VITESSE (la nitro monte à 500 km/h) une caisse peut passer à travers l'autre d'une image à l'autre : on regarde aussi le trajet */
      if(prec&&P.lgA*lg<0){ const u=P.lgA/(P.lgA-lg),tx=P.trA+(tr-P.trA)*u; if(Math.abs(tx)<C.LARG){ lgC=Math.sign(P.lgA)*C.LONG*.9; trC=tx; } }
      /* dans la boîte : arrivée par l'avant ou l'arrière (l'image d'avant, elle était devant ou derrière dans ma ligne) = un coup par l'arrière, sinon par le côté */
      /* (13/12, DEBUG MULTI 3) arrivée par le côté : un frottement en décalé (2 m devant, 1,7 m en travers) était un coup PAR L'ARRIÈRE (> 1,5 m : frein, « frappe ») ;
         il reste un coup d'ÉPAULE tant que le travers domine (la même règle que le bélier, C.estBelier) */
      if(lgC===null&&al<C.LONG&&at<C.LARG)lgC=(prec&&Math.abs(P.lgA)>=C.LONG&&Math.abs(P.trA)<C.LARG)?Math.sign(P.lgA)*Math.max(al,2.6):(al<at*1.3?Math.sign(lg||1)*Math.min(al,1.4):lg);
    }
    P.lgA=trav?C.S_LONG:lg; P.trA=tr; P.tA=t; /* remise derrière lui : l'image suivante part de là */
    if(al>C.LONG+C.MARGE||at>C.LARG+C.MARGE)P.libre=true;
    if(lgC===null)continue;
    P.ditA=t; C.dits++;
    const bel=C.estBelier(lgC,trC,e),cote=trC>=0?1:-1;
    P.vu={t:t,point:[(A.aff[0]+p.x)/2,(A.aff[1]+p.y)/2,(A.aff[2]+p.z)/2]};
    MULTI.dire({t:'choc',avec:id,cote:cote,long:Math.round(lgC*10)/10,belier:bel?1:0});
    if(C.AVANCE)C.coup(A,cote,lgC,bel,e,F,t);
  }
  C._solA=t;
};
/* (12/12 nuit) reculer ma caisse de d mètres le long de la piste (le sens de conduite) : la sortie d'un chevauchement par l'arrière de l'autre. Bornée à 6 m :
   au-delà, c'est une erreur de prolongement de sa place, pas un vrai contact. La distance de la course (MULTI._sMax) garde son maximum : le classement ne saute pas. */
C.recule=function(d){ if(!(d>0))return; s-=Math.min(6,d)*(typeof driveDir==='number'&&driveDir<0?-1:1); };
/* LE COUP VU TOUT DE SUITE : l'autre (A) est poussé, chez moi, dès l'image du contact. Son mouvement prévu (la même règle que C.recu chez lui) moins celui
   qu'il aura réellement chez moi (le même, un aller-retour D plus tard, puisque ses états arrivent au présent) : cette AVANCE est ajoutée à sa place montrée
   et fond d'elle-même. Si le serveur refuse le choc (rare), la caisse revient en une demi-seconde. */
C.coup=function(A,cote,lg,bel,e,F,t){
  const vMoi=vKmh()/3.6,vAutre=e[9]||vMoi,part=C.GAGNE?1+.6*Math.max(-1,Math.min(1,(vMoi-vAutre)/C.DV)):1;
  const victime=bel&&lg>0; /* je frappe en bélier : il est éjecté */
  A.coup={t0:t,signe:cote,F:victime?C.BELIER_FORCE:bel?C.FORCE*part*.5:C.FORCE*part,saut:victime?C.BELIER_SAUT:C.REBOND,cap:victime?C.BELIER_CAP:C.CAP*part,
    roulis:victime?C.ROULIS:0,D:victime&&A.bot?1:Math.max(.03,Math.min(.4,(MULTI.rtt<5000?MULTI.rtt:150)/1000)),
    b:[F.b.x,F.b.y,F.b.z],n:[F.n.x,F.n.y,F.n.z],t:[F.t.x,F.t.y,F.t.z]};
};
C.avances=function(){
  const t=MULTI.heure();
  for(const id in MULTI.autres){
    const A=MULTI.autres[id],K=A.coup; if(!K)continue;
    const tau=(t-K.t0)/1000,D=K.D;
    if(tau>D+1.2||!A.vivant){ A.coup=null; if(A.pivot)A.pivot.quaternion.set(0,0,0,1); continue; }
    if(!A.aff||!A.vu)continue;
    const P=function(x){ return x<=0?0:K.F*(1-Math.exp(-C.AMORTI*x)); },H=function(x){ return x<=0?0:Math.max(0,K.saut*x-13*x*x); };
    const lat9=K.signe*(P(tau)-P(tau-D)),haut=H(tau)-H(tau-D);
    const dx=K.b[0]*lat9+K.n[0]*haut,dy=K.b[1]*lat9+K.n[1]*haut,dz=K.b[2]*lat9+K.n[2]*haut;
    A.aff[0]+=dx; A.aff[1]+=dy; A.aff[2]+=dz;
    if(A.maille){
      A.maille.position.set(A.aff[0],A.aff[1],A.aff[2]);
      /* le coup de cap (en avance, comme le reste) et, pour un bélier, le roulis : sur un pivot à l'intérieur de la caisse montrée, que l'orientation reçue ne touche pas */
      if(!A.pivot){ const g=new THREE.Group(); while(A.maille.children.length)g.add(A.maille.children[0]); A.maille.add(g); A.pivot=g; }
      const avance=tau<D?1:Math.max(0,1-(tau-D)/.12),rl=K.roulis*Math.sin(Math.PI*Math.min(1,tau/.6));
      /* le sens : l'axe x de la caisse montrée (n × avant) est-il mon b ou son contraire ? */
      const nx=K.n[1]*K.t[2]-K.n[2]*K.t[1],ny=K.n[2]*K.t[0]-K.n[0]*K.t[2],nz=K.n[0]*K.t[1]-K.n[1]*K.t[0],sb=(nx*K.b[0]+ny*K.b[1]+nz*K.b[2])>=0?1:-1;
      if(!C._e)C._e=new THREE.Euler(0,0,0,'YZX');
      C._e.set(0,K.signe*sb*K.cap*avance,-K.signe*sb*rl); A.pivot.quaternion.setFromEuler(C._e);
    }
  }
};
/* UN COUP DE BÉLIER ? Par l'arrière (l'écart en long l'emporte sur l'écart en travers), celle de derrière a la nitro tenue depuis BELIER_NITRO s et arrive plus vite
   que l'autre d'au moins BELIER_DV. lg > 0 : l'autre est devant moi (c'est moi qui frappe). e = le dernier état de l'autre (e[11] : sa nitro tenue, en s). */
C.estBelier=function(lg,tr,e){
  if(C.classe==='E')return false;
  if(Math.abs(lg)<2.2||Math.abs(lg)<Math.abs(tr)*1.3)return false;
  const moiV=vKmh()/3.6,moiN=nitroOn?nitroHeldT:0,autreV=e[9]||0,autreN=e[11]||0;
  return lg>0?(moiN>=C.BELIER_NITRO&&moiV-autreV>=C.BELIER_DV):(autreN>=C.BELIER_NITRO&&autreV-moiV>=C.BELIER_DV);
};

/* le serveur a retenu un choc entre a et b : `cote` = de quel côté b est vu par a (en travers de la route), `long` = b devant a (m) */
C.recu=function(m){
  if(!MULTI.moi||!C.on)return;
  const moi=MULTI.moi.id; let autre,signe,lg;
  if(m.a===moi){ autre=m.b; signe=-m.cote; lg=m.long; }
  else if(m.b===moi){ autre=m.a; signe=m.cote; lg=-m.long; }
  else return;
  C.paire(autre).libre=false; C.recus++;
  /* LA PLUS RAPIDE GAGNE : chacun compare sa vitesse (celle du compteur) à celle que l'autre a dite dans son dernier état ; les deux font le même calcul */
  const A=MULTI.autres[autre],eA=A?MULTI.eDe(A):null;
  const vMoi=vKmh()/3.6,vAutre=eA?eA[9]:vMoi;
  const part=C.GAGNE?1+.6*Math.max(-1,Math.min(1,(vAutre-vMoi)/C.DV)):1,force=C.FORCE*part;
  const t=MULTI.heure(); C.dernierA=t;
  const vu=C.paires[autre]&&C.paires[autre].vu,point=vu&&t-vu.t<1500?vu.point:A&&A.aff?[(A.aff[0]+carGroup.position.x)/2,(A.aff[1]+carGroup.position.y)/2,(A.aff[2]+carGroup.position.z)/2]:[carGroup.position.x,carGroup.position.y,carGroup.position.z];
  /* le genre du choc : un coup de BÉLIER (dit par le serveur), un coup par l'ARRIÈRE, un coup d'ÉPAULE ; et mon rôle : celle qui frappe (derrière) ou qui est frappée */
  const belier=!!m.belier&&Math.abs(lg)>1.5,genre=belier?'belier':Math.abs(lg)>1.5?'arriere':'epaule',role=lg>1.5?'frappe':lg<-1.5?'frappee':'cote';
  const victime=belier&&role==='frappee';
  /* (13/12/2026, pistes SURVIVANT 38 : « contre un bot, le choc est injuste : le bot ne bouge pas ») un coup ordinaire contre un BOT pousse ma caisse moitié moins (C.BOT_K) */
  let fF=victime?C.BELIER_FORCE:belier?force*.5:force; if(A&&A.bot&&!victime)fF*=C.BOT_K;
  C.dernier={avec:autre,signe:signe,long:lg,genre:genre,role:role,force:Math.round(fF*100)/100,intensite:victime?1:belier?.9:Math.min(1,fF/5),dv:Math.round((vAutre-vMoi)*10)/10,point:point,bot:!!(A&&A.bot),a:t};
  if(mode==='drive'&&!gameOver&&!MULTI._mortDite){
    const P0=fF*C.AMORTI; /* déport total = vitesse de travers ÷ amorti */
    C.pousse=Math.max(-2.5*P0,Math.min(2.5*P0,C.pousse+signe*P0));
    if(victime){
      /* LE BÉLIER, côté victime : propulsée, éjectée de côté, elle décolle, son nez part dehors et ses pneus ne mordent plus un instant */
      const k9=Math.max(1e-3,SPD*vitMult()),kick=Math.min(C.BELIER_ELAN_MAX,Math.max(0,C.BELIER_TRANSFERT*(vAutre-vMoi)))/k9;
      vA=Math.max(vA*C.BELIER_ELAN,vA+kick*Math.sign(vA||1)); psi=THREE.MathUtils.clamp(psi+signe*C.BELIER_CAP,-1.2,1.2);
      if(hopY<=0)hopV=Math.max(hopV,C.BELIER_SAUT); slipT=Math.max(slipT,C.BELIER_GLISSE);
    }else{
      if(belier)vFrein(C.BELIER_FREIN); else if(lg>1.5)vFrein(C.FREIN); else if(lg<-1.5)vA*=C.ELAN; /* l'autre est devant moi : je tape, je perds de la vitesse (le frein étalé du jeu, ~0,2 s) */
      /* l'auto-tamponneuse : un petit saut et un coup de cap du côté où je pars */
      psi=THREE.MathUtils.clamp(psi+signe*C.CAP*part,-1.2,1.2); if(hopY<=0)hopV=Math.max(hopV,C.REBOND);
    }
    try{ hap(victime?[20,30,40]:30); }catch(e){}
  }
  /* (38) …et le bot BOUGE à l'image : il part de son côté, un peu, puis revient sur sa ligne (sa course est enregistrée) */
  if(A&&A.bot&&A.aff&&!A.coup&&eA&&!victime){ try{
    if(!C.F)C.F={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()};
    frameAt(s,C.F); if(side<0){ C.F.n.multiplyScalar(-1); C.F.b.multiplyScalar(-1); }
    C.coup(A,-signe,lg,false,eA,C.F,t); if(A.coup){ A.coup.F*=C.BOT_REACT; A.coup.D=.6; }
  }catch(e){} }
  if(A)A.protA=t; /* (41) il est protégé lui aussi : il clignote */
  MULTI.appel('choc',C.dernier);
};

/* LA CHUTE D'UN BOT ÉJECTÉ (elimine{ejecte:{par}}) : depuis sa dernière place montrée, il garde son avance, file en travers à l'opposé de celui qui l'a frappé,
   décolle, tourne sur lui-même et tombe sous la route ; puis il disparaît. Chaque jeu le voit, comme la chute d'un vrai joueur. */
C.ejecte=function(m){
  const A=MULTI.autres[m.id]; if(!A||!A.aff||!A.maille||!A.vu)return; /* (13/12, DEBUG MULTI 3) jamais vu (autre piste, pas encore montré) : pas de chute qui surgit de nulle part */
  if(!C.F)C.F={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()};
  const F=C.F; frameAt(s,F); if(side<0){ F.n.multiplyScalar(-1); F.b.multiplyScalar(-1); }
  const moi=MULTI.moi&&MULTI.moi.id,Q=m.ejecte.par===moi?[carGroup.position.x,carGroup.position.y,carGroup.position.z]:(MULTI.autres[m.ejecte.par]&&MULTI.autres[m.ejecte.par].aff);
  /* en travers : du côté où il est par rapport à celui qui l'a frappé (sinon le côté de la poussée déjà montrée) */
  let cote=A.coup?A.coup.signe:1;
  if(Q){ const tr=(A.aff[0]-Q[0])*F.b.x+(A.aff[1]-Q[1])*F.b.y+(A.aff[2]-Q[2])*F.b.z; if(Math.abs(tr)>.3)cote=tr>0?1:-1; }
  const R=A.traj;
  C.chutes[m.id]={t0:MULTI.heure(),p:A.aff.slice(),v:R?[R.vx,R.vy,R.vz]:[F.t.x*40,F.t.y*40,F.t.z*40],b:[F.b.x*cote,F.b.y*cote,F.b.z*cote],n:[F.n.x,F.n.y,F.n.z],cote:cote};
  A.coup=null;
};
C.chuter=function(){
  const t=MULTI.heure();
  for(const id in C.chutes){
    const K=C.chutes[id],A=MULTI.autres[id],tau=(t-K.t0)/1000;
    if(!A||!A.maille||tau*1000>C.CHUTE_MS){ if(A&&A.maille){ A.maille.visible=false; if(A.pivot)A.pivot.quaternion.set(0,0,0,1); } delete C.chutes[id]; continue; }
    /* la hauteur : il monte (~3,4 m à 0,75 s), passe le bord, puis tombe */
    const h=tau<.75?9*tau-6*tau*tau:3.375-13*(tau-.75)*(tau-.75),l=C.CHUTE_LAT*tau,a=.85*tau;
    A.maille.position.set(K.p[0]+K.v[0]*a+K.b[0]*l+K.n[0]*h,K.p[1]+K.v[1]*a+K.b[1]*l+K.n[1]*h,K.p[2]+K.v[2]*a+K.b[2]*l+K.n[2]*h);
    A.maille.visible=true; A.aff=null;
    if(!A.pivot){ const g=new THREE.Group(); while(A.maille.children.length)g.add(A.maille.children[0]); A.maille.add(g); A.pivot=g; }
    if(!C._e)C._e=new THREE.Euler(0,0,0,'YZX');
    C._e.set(K.cote*2.4*tau,0,-K.cote*4.2*tau); A.pivot.quaternion.setFromEuler(C._e); /* il tourne et part en tonneau */
  }
};

/* branché sur le cœur sans le modifier : les messages et l'image passent d'abord par ici */
const recu0=MULTI.recu,image0=MULTI.image;
MULTI.recu=function(m){
  if(m.t==='choc'){ try{ C.recu(m); }catch(e){ console.warn('MULTI.C.recu',e); } return; }
  if(m.t==='depart'){ C.remise(m.chocs); C.classe=m.classe||''; }
  if(m.t==='elimine'&&m.ejecte&&C.on)try{ C.ejecte(m); }catch(e){ console.warn('MULTI.C.ejecte',e); }
  else if(m.t==='elimine')try{ /* (24/12/2026) toutes les causes (chute, mur, inactif, coupé) : un rival éliminé disparaissait net, sauf au couperet et à l'abandon */  const A=MULTI.autres[m.id]; if(A&&A.vu&&A.aff&&!(MULTI.moi&&m.id===MULTI.moi.id))C.boum(A.aff.slice(),A.maille&&A.maille.userData.couleur); }catch(e){}
  return recu0(m);
};
MULTI.image=function(nr){ image0(nr); /* (24/12) nr : l'heure de l'image, que cette enveloppe perdait (heureImage retombait sur performance.now : les rivaux tremblaient) */ try{ C.image(); }catch(e){ console.warn('MULTI.C.image',e); } try{ C.cligner(); C.boums(); }catch(e){} };
/* ===== LA PROTECTION SE VOIT (13/12/2026, pistes SURVIVANT 41 : « on comprend pourquoi le 2e coup ne passe pas ») =====
   Pendant la seconde de protection après un choc, ma caisse et celle que j'ai touchée clignotent (vite, discrètement : 2 images sur 3 visibles). */
C._cligne=false;
C.cligner=function(){
  if(!C.CLIGNE)return;
  const t=MULTI.heure(),ph=((t/55)|0)%3!==0;
  const moiP=C.on&&C.dernierA&&t-C.dernierA<C.PROTEGE&&mode==='drive'&&!gameOver&&!(CHANCE.inv>0);
  if(moiP){ carGroup.visible=ph; C._cligne=true; } else if(C._cligne){ C._cligne=false; if(mode!=='boom'&&!gameOver&&!(CHANCE.inv>0))carGroup.visible=true; /* (24/12) aussi en vol : décoller dans la seconde du choc laissait la caisse invisible jusqu'à l'atterrissage */ }
  for(const id in MULTI.autres){ const A=MULTI.autres[id]; if(A.protA&&t-A.protA<C.PROTEGE&&A.maille&&A.maille.visible&&!ph)A.maille.visible=false; }
};
/* ===== UN RIVAL EXPLOSE À L'IMAGE (13/12/2026, pistes SURVIVANT 5 : « aujourd'hui ils disparaissent d'un coup ») =====
   Le couperet (ou un abandon) : là où on le voyait, une boule de lumière à la couleur de sa caisse grossit et s'éteint en 0,7 s, avec une gerbe d'or et de rose.
   Une seule sphère partagée (géométrie), une matière par explosion, rangée à la fin. */
C.leger=function(){ return typeof ALLEGE!=='undefined'&&!!ALLEGE; };
C.BOUMS=[]; C._boumG=null;
C.boum=function(p,coul){
  if(!p)return;
  try{ sparkBurst(sparkGold,new THREE.Vector3(p[0],p[1]+.8,p[2]),C.leger()?18:36,26); sparkBurst(sparkPink,new THREE.Vector3(p[0],p[1]+.8,p[2]),C.leger()?8:16,20); }catch(e){}
  try{
    if(!C._boumG)C._boumG=new THREE.SphereGeometry(1,C.leger()?10:16,C.leger()?8:12);
    const m=new THREE.MeshBasicMaterial({color:coul!=null?coul:0xffb04a,transparent:true,opacity:.9,depthWrite:false,blending:THREE.AdditiveBlending});
    const g=new THREE.Mesh(C._boumG,m); g.position.set(p[0],p[1]+1,p[2]); g.scale.setScalar(.5); scene.add(g); C.BOUMS.push({g:g,m:m,t0:performance.now()});
  }catch(e){}
};
C.boums=function(){
  const n=performance.now();
  for(let i=C.BOUMS.length-1;i>=0;i--){ const b=C.BOUMS[i],u=(n-b.t0)/700;
    if(u>=1||!MULTI.on){ scene.remove(b.g); b.m.dispose(); C.BOUMS.splice(i,1); continue; }
    b.g.scale.setScalar(.5+7.5*Math.sqrt(u)); b.m.opacity=.9*(1-u)*(1-u); }
};
/* (13/12, DEBUG MULTI 3) la course s'arrête (fin, perdu, quitter) : les boules en cours sont rangées (C.boums ne tourne plus après) et ma caisse,
   si elle clignotait (protection), redevient visible */
(function(){ const a0=MULTI.arreter; MULTI.arreter=function(){
  try{ for(const b of C.BOUMS){ scene.remove(b.g); b.m.dispose(); } C.BOUMS.length=0; }catch(e){}
  try{ if(C._cligne){ C._cligne=false; if(!(CHANCE.inv>0)&&mode!=='boom')carGroup.visible=true; } }catch(e){}
  return a0.apply(this,arguments); }; })();
window.dbgBoumRival=function(id){ const A=id?MULTI.autres[id]:Object.values(MULTI.autres).find(function(X){ return X.aff&&X.vu; }); if(!A||!A.aff)return 'personne en vue'; C.boum(A.aff.slice(),A.maille&&A.maille.userData.couleur); return A.id; };
/* (12/12 nuit, banc) LE CHOC À GRANDE VITESSE : dbgChocsEssai(450) pose ma caisse 14 m derrière l'adversaire le plus proche, dans sa ligne, lancée à 450 km/h
   (vitesse tenue 0,2 s, puis la conduite du jeu), et rend, image par image, l'écart en long avec lui (lg > 0 : il est devant) — une traversée se voit à un lg qui passe sous 0. */
window.dbgChocsEssai=function(kmh){
  if(!MULTI.on||mode!=='drive')return 'pas en course';
  if(!C.F)C.F={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()};
  const F=C.F; frameAt(s,F); if(side<0){ F.n.multiplyScalar(-1); F.b.multiplyScalar(-1); }
  const p=carGroup.position; let best=null;
  for(const id in MULTI.autres){ const A=MULTI.autres[id]; if(!A.vivant||!A.aff)continue; const dx=A.aff[0]-p.x,dy=A.aff[1]-p.y,dz=A.aff[2]-p.z,lg=dx*F.t.x+dy*F.t.y+dz*F.t.z,tr=dx*F.b.x+dy*F.b.y+dz*F.b.z;
    if(Math.abs(lg)<400&&(!best||Math.abs(lg)<Math.abs(best.lg)))best={id:id,lg:lg,tr:tr}; }
  if(!best)return 'personne';
  s+=best.lg-14; lat+=best.tr; const k9=Math.max(1e-3,SPD*vitMult()),v=(+kmh||450)/3.6/k9; vA=v;
  const r={avec:best.id,lg:[],traverses0:C.traverses,solides0:C.solides},t0=performance.now();
  return new Promise(function(fin){ (function suit(){ const A=MULTI.autres[best.id]; if(A&&A.aff){ frameAt(s,F); if(side<0){ F.t.multiplyScalar(1); } const pp=carGroup.position; r.lg.push(Math.round(((A.aff[0]-pp.x)*F.t.x+(A.aff[1]-pp.y)*F.t.y+(A.aff[2]-pp.z)*F.t.z)*10)/10); }
    if(performance.now()-t0<1500){ if(performance.now()-t0<200)vA=Math.max(vA,v); requestAnimationFrame(suit); } else { r.traverses=C.traverses-r.traverses0; r.solides=C.solides-r.solides0; r.min=Math.min.apply(null,r.lg); fin(r); } })(); });
};
/* (banc) dbgChocsSaut() : le pire cas d'une image lente à pleine vitesse — ma caisse 6 m derrière lui, puis, à l'image suivante, 2 m DEVANT son centre (passée à
   travers). Rend l'écart en long trois images plus tard (> 0 : remise derrière lui) et le compte des traversées rattrapées. */
window.dbgChocsSaut=function(){
  if(!MULTI.on||mode!=='drive')return 'pas en course';
  const F={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()};
  const ecart=function(id){ frameAt(s,F); if(side<0){ F.n.multiplyScalar(-1); F.b.multiplyScalar(-1); } const A=MULTI.autres[id],pp=carGroup.position; if(!A||!A.aff)return null;
    const dx=A.aff[0]-pp.x,dy=A.aff[1]-pp.y,dz=A.aff[2]-pp.z; return {lg:dx*F.t.x+dy*F.t.y+dz*F.t.z,tr:dx*F.b.x+dy*F.b.y+dz*F.b.z}; };
  let best=null,bid=null; for(const id in MULTI.autres){ const A=MULTI.autres[id]; if(!A.vivant||!A.aff)continue; const x=ecart(id); if(x&&Math.abs(x.lg)<400&&(!best||Math.abs(x.lg)<Math.abs(best.lg))){ best=x; bid=id; } }
  if(!best)return 'personne';
  s+=best.lg-6; lat+=best.tr; const tr0=C.traverses,img=function(){ return new Promise(function(r){ requestAnimationFrame(function(){ r(); }); }); };
  return img().then(img).then(function(){ const x=ecart(bid); s+=x.lg+2; lat+=x.tr; return img(); }).then(img).then(img).then(img).then(function(){ const x=ecart(bid); return {avec:bid,lg:Math.round(x.lg*10)/10,traverses:C.traverses-tr0}; });
};
window.dbgChocs=function(){ return {on:C.on,solide:C.SOLIDE,solides:C.solides,traverses:C.traverses,dits:C.dits,recus:C.recus,pousse:Math.round(C.pousse*100)/100,dernier:C.dernier,lat:Math.round(lat*100)/100}; };
})();
