/* ===== LES VOITURES DES CLASSES DU MULTIJOUEUR, L'ATELIER COMMUN (2026-12-12, Sacha : « pour le mode multijoueur, il faudra des récompenses pour chaque
   classe : E, D, C, B, A, S […] l'échelle sportive des voitures japonaises des années 90, plusieurs marques […] on sent vraiment la progression entre chaque
   voiture ; tu peux les faire un peu moins belles ou plus belles qu'elles le sont dans la vraie vie, légèrement ») =====
   Six japonaises, une par classe, de la plus modeste à la plus rare. Elles ne s'achètent pas (ni à l'argent du jeu, ni en euros) : on les GAGNE par
   les missions des ligues du multijoueur (voir LES LIGUES DU MULTIJOUEUR, plus bas). La progression se voit à six choses, qui montent d'une classe à l'autre :
     1. la caisse : citadine → berline de rallye → coupé → GT → GT de course → supercar ;
     2. la laque : la laque de la maison (E, D, C), laque profonde (B), MÉTALLISÉ (A), NACRE et OR (S) — jamais plus brillante que le TORO NOIR (JDM.vernis) ;
     3. les roues : jantes d'usine argent (E) → blanches de rallye (D) → … → bronze forgé (A) → OR forgé (S) ;
     4. les feux : des MÈCHES (des bandes fines, sans dessin — Sacha : « juste des mèches et on comprend la voiture ») ; les phares escamotables levés (C),
        quatre feux ronds (B, A), deux paires de ronds (C) ;
     5. le pot : un tube (E) → un gros canon (C, D) → titane (B, A) → le TRIANGLE de trois sorties (S) ;
     6. la traînée de nitro (`fx` de la fiche) : de plus en plus vive, la S a les couleurs de la marque (rose et or) ;
     7. LE KIT TUNING, un par caisse et de plus en plus fou (3e passe, 2026-12-12) : E l'aileron de toit levé et le capot carbone ; D la rampe de quatre
        projecteurs, les bavettes, la bande blanche et l'écope de toit du rallye ; C les phares escamotables levés, la queue de canard et les élargisseurs
        vissés ; B l'aileron en anse géant et les ailes gonflées ; A l'aileron en col de cygne, l'écope du capot et les ouïes ; S l'aileron à deux plans aux
        joues d'or, l'aileron de requin, la lame géante et les ailes gonflées.
     8. LA 4e PASSE (2026-12-12, Sacha : « les gens ils aiment toujours pas, inspire-toi des autres voitures, ils ont un truc chelou […] débug-les »),
        en regardant LÉONIE, LE TORO NOIR, LA PISTARDE : de GRANDES roues (R .35 à .39) sous une caisse LARGE et BASSE (JDM.tasse : tout ce qui est
        au-dessus des arches se tasse), l'arche qui suit le pneu en trois pans, les cases du loft à plat (JDM.cases : plus de dents de scie), les pièces
        du kit couleur caisse (le noir seulement pour les lèvres et les diffuseurs), les phares en mèche dans un fin cadre noir (JDM.phare).
   Les six gabarits sont au STYLE POLY du TORO NOIR (une coque en loft à grands pans, 7 pans par section, puis les pièces posées) : même repère que partout — nez en +Z,
   conducteur à GAUCHE (+X), y = 0 au sol. ⚠ la laque est la clé 'p' (la peinture de la boutique la remplace) ; les feux rouges 'L' sont posés à la poupe
   (les traînées de lumière y naissent, voir CAR_FEUX) ; chaque pot est déclaré dans ECH_POTS (la flamme de la nitro naît dans sa bouche).
   Pas une marque, pas un logo, pas une lettre de constructeur : la règle du 26/11 (LA PISTARDE). */
/* <<<JDM>>> */
const JDM={
  mix:(a,b,t)=>a+(b-a)*t,
  /* ===== LE STYLE POLI (2026-12-12, Sacha : « on avait un aspect beaucoup plus poli, avec beaucoup moins de facettes […] toutes plus extravagantes, mais avec
     moins de facettes : trouve l'entre-deux ») ===== la coque à la manière du TORO NOIR : peu de tranches, de GRANDS PANS NETS, l'arche qui suit le pneu (trois pans, 4e passe) ;
     l'extravagance vient des pièces du kit (LE KIT TUNING, plus bas), en boîtes et en prismes — des volumes francs, jamais un dessin. */
  /* L'ARCHE D'UNE ROUE (4e passe, 2026-12-12 : l'arche « en tente » faisait un passage de roue de pick-up) : trois pans qui SUIVENT le pneu, comme celles
     de LÉONIE — le plat au-dessus, l'épaule, le pan qui descend au bas de caisse. [écart au centre de la roue, hauteur du bas de caisse]
     (2e vérification : l'épaule à (.97R, 1.10R) tombait DANS le pneu, de 2 cm ; à (.98R, 1.50R) le jeu est de 19 à 24 mm tout autour) */
  arche(R,jeu,seuil){const j=jeu==null?.03:jeu;return [[0,2*R+j],[R*.44,2*R+j-.01],[R*.98,R*1.50],[R+.11,seuil||.22]];},
  /* les stations du loft : celles du dessin, plus trois de chaque côté de chaque essieu (les coins de l'arche) */
  stations(zs,ZF,RF,ZR,RR){const o=zs.slice();for(const [w,r] of [[ZF,RF],[ZR,RR]])for(const d of [r*.44,r*.98,r+.11])o.push(+(w-d).toFixed(3),+(w+d).toFixed(3));
    o.sort((a,b)=>a-b);return o.filter((z,i)=>i===0||z-o[i-1]>.004);},
  /* UNE SECTION PROPRE : les hauteurs montent toujours du bas de caisse au toit (une section qui redescend retourne ses facettes) — jusqu'au point `n`
     seulement quand une aile est plus haute que le capot (C, B, S : la crête de l'aile, puis le capot qui redescend entre les deux) */
  /* LE TASSEMENT (4e passe : « elles ont un truc chelou » — de petites roues sous une haute tôle, des airs de fourgonnette) : tout ce qui est AU-DESSUS du
     haut de l'arche (2R+J) se rapproche d'elle (× KY) — la ceinture, le toit, l'aileron et les feux descendent ensemble, la caisse s'assoit sur ses roues */
  tasse(R,J,KY){const Y0=2*R+J;return y=>y>Y0?Y0+(y-Y0)*KY:y;},
  sec(S,n){const m=n==null?S.length:Math.min(S.length,n+1);for(let i=1;i<m;i++){if(S[i][1]<S[i-1][1]+.002)S[i][1]=S[i-1][1]+.002;if(S[i][0]<0)S[i][0]=0;}return S;},
  /* ===== LES FEUX SONT DES FORMES DE LA TÔLE (2026-12-12, Sacha : « j'aime pas les phares comme ça, dessinés […] faut que ça soit des formes plus simples,
     juste des mèches et on comprend la voiture, pas des carrés dessinés sur des plaques ») =====
     Un phare, un feu, une bouche n'est plus une boîte POSÉE devant la caisse (elle dépassait, elle flottait, elle se lisait comme un autocollant) : c'est un
     morceau de la coque elle-même, à quelques millimètres au-dessus d'elle, qui en suit chaque facette. On décrit sa SILHOUETTE (un quadrilatère, un
     triangle, un disque) vue d'une direction ; chaque point est projeté sur la coque le long de cette direction. Une seule couleur par forme, pas de dessin
     dedans. `coque(zs,S,z0,z1)` : la coque en un maillage qu'on vise (seulement les stations entre z0 et z1 : quelques centaines de triangles, les rayons
     coûtent peu). `d` : la direction du regard, VERS la caisse — de face [0,-sin θ,-cos θ], de dos [0,-sin θ,cos θ], de côté [∓1,0,0]. */
  coque(zs,S,z0,z1){
    const Z=zs.filter(z=>z>=z0-1e-6&&z<=z1+1e-6),sec=Z.map(z=>S(z)),N=sec[0].length,T=[];
    const q=(a,b,c)=>T.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
    for(let i=0;i<Z.length-1;i++){const A=sec[i],C=sec[i+1];
      for(let j=0;j<N-1;j++){const a=A[j],b=A[j+1],c=C[j+1],d=C[j];
        for(const s of [1,-1]){q([s*a[0],a[1],Z[i]],[s*b[0],b[1],Z[i]],[s*c[0],c[1],Z[i+1]]);q([s*a[0],a[1],Z[i]],[s*c[0],c[1],Z[i+1]],[s*d[0],d[1],Z[i+1]]);}}}
    for(const [s9,z] of [[sec[0],Z[0]],[sec[sec.length-1],Z[Z.length-1]]]){if(z!==zs[0]&&z!==zs[zs.length-1])continue;   // les bouchons : seulement au bout de la caisse
      const ct=[];for(let j=0;j<N;j++)ct.push(new THREE.Vector2(s9[j][0],s9[j][1]));for(let j=N-2;j>=1;j--)ct.push(new THREE.Vector2(-s9[j][0],s9[j][1]));
      for(const f of THREE.ShapeUtils.triangulateShape(ct,[])){const a=ct[f[0]],b=ct[f[1]],c=ct[f[2]];q([a.x,a.y,z],[b.x,b.y,z],[c.x,c.y,z]);}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(T,3));
    const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));m.updateMatrixWorld(true);
    return {m:m,rc:new THREE.Raycaster(),fin(){g.dispose();m.material.dispose();}};},
  /* le repère du regard : e1, e2 dans le plan de l'image, d vers la caisse */
  rep(d){const D=new THREE.Vector3(d[0],d[1],d[2]).normalize(),Y=new THREE.Vector3(0,1,0),
         e1=Math.abs(D.y)>.95?new THREE.Vector3(1,0,0):new THREE.Vector3().crossVectors(D,Y).normalize(),e2=new THREE.Vector3().crossVectors(e1,D).normalize();
    return {D:D,e1:e1,e2:e2,ab:p=>[p[0]*e1.x+p[1]*e1.y+p[2]*e1.z,p[0]*e2.x+p[1]*e2.y+p[2]*e2.z]};},
  /* LA VISÉE : le point de la coque derrière (a,b), relevé de `off` le long de la facette touchée (vers celui qui regarde) */
  vise(Co,R9,a,b,off){if(Math.abs(a)<2e-4)a=a<0?-2e-4:2e-4;   /* (pile sur l'axe, le rayon passait dans la fente entre les deux moitiés de la coque et touchait le fond : un trou dans la calandre) */
    const o=new THREE.Vector3().addScaledVector(R9.e1,a).addScaledVector(R9.e2,b).addScaledVector(R9.D,-8);
    Co.rc.set(o,R9.D);const h=Co.rc.intersectObject(Co.m,false)[0];if(!h)return null;
    const n=h.face.normal.clone();if(n.dot(R9.D)>0)n.negate();return [h.point.x+n.x*off,h.point.y+n.y*off,h.point.z+n.z*off];},
  /* tisse la grille de points projetés en facettes, toujours tournées vers celui qui regarde */
  tisse(P,k,G,R9){const D=R9.D;
    const t=(a,b,c)=>{if(!a||!b||!c)return;const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
      const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;if(nx*D.x+ny*D.y+nz*D.z>0)P.tri(k,a,c,b);else P.tri(k,a,b,c);};
    for(let i=0;i<G.length-1;i++)for(let j=0;j<G[i].length-1;j++){t(G[i][j],G[i+1][j],G[i+1][j+1]);t(G[i][j],G[i+1][j+1],G[i][j+1]);}},
  /* LA MAILLE d'une forme projetée : une case tous les 9 cm environ (de 2 à 8 par côté) — la forme suit la tôle sans semer de petites facettes */
  maille(C){const d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),f=l=>Math.max(2,Math.min(8,Math.ceil(l/.09)));
    return [f(Math.max(d(C[0],C[1]),d(C[3],C[2]))),f(Math.max(d(C[0],C[3]),d(C[1],C[2])))];},
  /* UNE FORME À COINS : 4 coins [x,y,z] (3 = un triangle) à peu près sur la tôle, dans l'ordre du tour ; rend son centre projeté */
  forme(P,Co,k,coins,d,o){o=o||{};const R9=JDM.rep(d),off=o.off||.010,C=coins.map(R9.ab);if(C.length===3)C.push(C[2]);
    const nm=JDM.maille(C),n=o.n||nm[0],m=o.m||nm[1];
    const G=[];for(let i=0;i<=n;i++){G[i]=[];const u=i/n;for(let j=0;j<=m;j++){const v=j/m,w=[(1-u)*(1-v),u*(1-v),u*v,(1-u)*v];
      G[i][j]=JDM.vise(Co,R9,w[0]*C[0][0]+w[1]*C[1][0]+w[2]*C[2][0]+w[3]*C[3][0],w[0]*C[0][1]+w[1]*C[1][1]+w[2]*C[2][1]+w[3]*C[3][1],off);}}
    JDM.tisse(P,k,G,R9);return G[n>>1][m>>1];},
  /* UNE FORME RONDE (ou ovale : r, ry) autour du point c [x,y,z] ; rend son centre projeté */
  rond(P,Co,k,c,r,d,o){o=o||{};const R9=JDM.rep(d),off=o.off||.010,n=o.n||12,m=o.m||2,ry=o.ry||r,c0=R9.ab(c),G=[];
    for(let i=0;i<=n;i++){G[i]=[];const an=i/n*Math.PI*2;for(let j=0;j<=m;j++){const q=j/m;G[i][j]=JDM.vise(Co,R9,c0[0]+Math.cos(an)*r*q,c0[1]+Math.sin(an)*ry*q,off);}}
    JDM.tisse(P,k,G,R9);return G[0][0];},
  /* UNE MÈCHE (4e passe, Sacha : « juste des mèches et on comprend la voiture ») : la lumière en BANDE FINE, sans cadre — une forme de la tôle allumée,
     relevée de 1,4 cm (au-dessus de toute autre forme : pas de scintillement), sa maille serrée en hauteur (2 cases : la bande ne passe jamais sous la tôle) */
  meche(P,Co,k,coins,d,o){o=o||{};return JDM.forme(P,Co,k,coins,d,{off:o.off||.014,n:o.n,m:o.m||2});},
  /* UN PHARE EN MÈCHE : la bande allumée dans un FIN boîtier noir verni (2 cm de noir autour : sans lui, un phare blanc disparaît sur la caisse blanche) */
  phare(P,Co,coins,d,o){o=o||{};const R9=JDM.rep(d),C=coins.map(R9.ab),nm=JDM.maille(C),nP=Math.min(12,2*nm[0]),mP=Math.min(6,2*nm[1]);JDM.forme(P,Co,o.kB||'K',coins,d,{off:.010,n:nP,m:mP});
    const cx=C.reduce((t,p)=>t+p[0],0)/C.length,cy=C.reduce((t,p)=>t+p[1],0)/C.length,
          hx=Math.max(...C.map(p=>Math.abs(p[0]-cx))),hy=Math.max(...C.map(p=>Math.abs(p[1]-cy))),sx=Math.max(.5,1-.04/Math.max(hx,.02)),sy=Math.max(.3,1-.04/Math.max(hy,.02));
    const I=coins.map((q,i)=>{const t=[cx+(C[i][0]-cx)*sx,cy+(C[i][1]-cy)*sy];return t;});
    const G=[],n=nP,m=mP;for(let i=0;i<=n;i++){G[i]=[];const u=i/n;for(let j=0;j<=m;j++){const v=j/m,w=[(1-u)*(1-v),u*(1-v),u*v,(1-u)*v];
      G[i][j]=JDM.vise(Co,R9,w[0]*I[0][0]+w[1]*I[1][0]+w[2]*I[2][0]+w[3]*I[3][0],w[0]*I[0][1]+w[1]*I[1][1]+w[2]*I[2][1]+w[3]*I[3][1],.016);}}
    JDM.tisse(P,o.kL||'W',G,R9);return G[n>>1][m>>1];},
  /* UNE LAMPE : le boîtier noir MAT (la forme du feu, posée sur la tôle ; un noir verni y reflétait le ciel en traits clairs) et sa lentille allumée, la MÊME forme un peu plus petite — un feu se lit sur
     toutes les peintures de la boutique (un phare blanc sur la caisse blanche disparaissait). `o.s` : la taille de la lentille dans son boîtier. */
  lampe(P,Co,kL,coins,d,o){o=o||{};const R9=JDM.rep(d),s=o.s||.74,C=coins.map(R9.ab),cx=C.reduce((t,p)=>t+p[0],0)/C.length,cy=C.reduce((t,p)=>t+p[1],0)/C.length,
      nm=JDM.maille(C.length===3?C.concat([C[2]]):C),n=o.n||nm[0],m=o.m||nm[1],sx=o.sx||s,sy=o.sy||s;
    JDM.forme(P,Co,o.kB||'k',coins,d,{off:.010,n:n,m:m});
    const I=C.map(p=>[cx+(p[0]-cx)*sx,cy+(p[1]-cy)*sy]);if(I.length===3)I.push(I[2]);
    const G=[];for(let i=0;i<=n;i++){G[i]=[];const u=i/n;for(let j=0;j<=m;j++){const v=j/m,w=[(1-u)*(1-v),u*(1-v),u*v,(1-u)*v];
      G[i][j]=JDM.vise(Co,R9,w[0]*I[0][0]+w[1]*I[1][0]+w[2]*I[2][0]+w[3]*I[3][0],w[0]*I[0][1]+w[1]*I[1][1]+w[2]*I[2][1]+w[3]*I[3][1],.016);}}
    JDM.tisse(P,kL,G,R9);return G[n>>1][m>>1];},
  /* UNE LAMPE RONDE : le boîtier, la lentille */
  lampeRonde(P,Co,kL,c,r,d,o){o=o||{};JDM.rond(P,Co,o.kB||'k',c,r+(o.bord||.022),d,{off:.010,ry:o.ry?o.ry+(o.bord||.022):0});return JDM.rond(P,Co,kL,c,r,d,{off:.016,ry:o.ry||0});},
  /* LE RELEVÉ D'UN FEU ARRIÈRE : buildCar fait naître la traînée de lumière sur les pièces rouges de la poupe (voir CAR_FEUX) — une forme projetée
     n'est pas une « pièce », on la déclare donc à sa place (son centre, sa taille) */
  feu(P,c,w,h){if(c&&P.prims)P.prims.push({t:'box',g:'l',c:0xff1f2e,w:w,h:h,d:.02,x:c[0],y:c[1],z:c[2]+.01,rot:false});},
  /* LE RÉTROVISEUR : un bloc couleur caisse au pied de la vitre, À CHEVAL sur l'épaule de la portière (xw, ys : le flanc et l'épaule à cette station) —
     il mord dans la tôle et dans le bas de la vitre, et déborde à peine du flanc : d'un seul tenant avec la caisse (posé AU-DESSUS de l'épaule, celui
     du côté opposé flottait au-dessus de l'aile dans la révélation) */
  retro(P,sd,xw,ys,z,kc){P.box(kc||'p',.16,.08,.12,sd*(xw-.06),ys+.035,z,0,sd*.10,0);},
  /* ===== LES CASES PLATES (le damier ; 4e passe, 2026-12-12, l'agent de vérification de la coque) ===== le loft pose chaque case en deux triangles (a,b,c)(a,c,d), puis leur miroir (−a,−c,−b)(−a,−d,−c) ; sur une tôle
     qui se tord, les deux ne sont pas dans le même plan et prennent deux lumières (des dents de scie claires et sombres). Comme KELLY CHERRY (mx5naCases),
     chaque case reçoit UNE normale — mais pondérée par l'AIRE (une case presque triangle, au-dessus d'une arche, garde la lumière de son grand triangle),
     seulement si elle est pliée de moins de 45° (au-delà c'est une vraie arête), et on ne reconnaît QUE le motif du loft, miroir compris : la caisse et ses
     pièces partagent ici un seul chantier, et deux flancs voisins d'un prisme ont le même motif de deux triangles (mx5naCases les moyennait). Avant K.commit(P). */
  cases(P){const d0=P.done;P.done=()=>{const gs=d0();
    for(const g in gs){const G=gs[g],p=G.attributes.position.array,n=G.attributes.normal.array,
        eq=(i,j)=>p[i]===p[j]&&p[i+1]===p[j+1]&&p[i+2]===p[j+2],mi=(i,j)=>p[i]===-p[j]&&p[i+1]===p[j+1]&&p[i+2]===p[j+2],
        cr=b=>{const ux=p[b+3]-p[b],uy=p[b+4]-p[b+1],uz=p[b+5]-p[b+2],vx=p[b+6]-p[b],vy=p[b+7]-p[b+1],vz=p[b+8]-p[b+2];return [uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx];};
      for(let t=0;t+36<=p.length;){const u=t+9,v=t+18,w=t+27;
        if(!(eq(t,u)&&eq(t+6,u+3)&&mi(v,t)&&mi(v+3,t+6)&&mi(v+6,t+3)&&mi(w,t)&&mi(w+3,u+6)&&mi(w+6,t+6))){t+=9;continue;}
        const a=cr(t),b=cr(u),la=Math.hypot(a[0],a[1],a[2]),lb=Math.hypot(b[0],b[1],b[2]);
        if(la&&lb&&a[0]*b[0]+a[1]*b[1]+a[2]*b[2]>.707*la*lb){const x=a[0]+b[0],y=a[1]+b[1],z=a[2]+b[2],h=Math.hypot(x,y,z);
          for(let q=t;q<t+18;q+=3){n[q]=x/h;n[q+1]=y/h;n[q+2]=z/h;n[q+18]=-x/h;n[q+19]=y/h;n[q+20]=z/h;}}
        t+=36;}
      G.attributes.normal.needsUpdate=true;}
    return gs;};},
  /* LE VERNIS (4e passe) : une laque polie mais sans éblouir (la laque de la maison est à 44/.24 ; le TORO NOIR à 90/.33) — réglé sur TOUTES les familles
     de la tôle d'origine ET sur 'p' : une peinture de la boutique passe la tôle en famille 'p' (l'agent de la boutique : repeintes, la A et la S perdaient leur vernis) */
  vernis(K,gs,rf,sh){for(const g in (K.mats||{}))if(gs.indexOf(g)>=0||g==='p'||g.indexOf('pm:')===0){const m=K.mats[g];m.reflectivity=rf;m.shininess=sh;}},   /* 'pm:<id>' : la tôle sous une peinture À MOTIF (carbone, galaxie…) */
  /* ===== LE KIT TUNING (2026-12-12, Sacha : « mets-les en mode tuning, comme les voitures de rallye japonaises. Chaque voiture doit avoir des éléments de
     tuning un peu différents pour qu'elle soit vraiment épique et stylée à gagner […] qu'elles soient toutes plus extravagantes ») =====
     Des pièces en boîtes et en prismes : de grands pans nets qui accrochent la lumière d'un seul reflet. Chaque caisse en choisit et les règle à sa façon. */
  /* LE GRAND AILERON. o = {z : milieu de la corde · y : hauteur du plan · l : envergure · c : corde · inc : incidence (le bord d'attaque plus bas) · ep : épaisseur ·
     kP, kV, kJ, kM : les clés du plan, du volet, des joues, des montants · lp : l'épaisseur des montants · volet : 1 = un second plan, relevé, derrière · joue : [sous le plan, au-dessus] ·
     pieds : les x des deux montants · base : [y, z] du pied des montants (planté dans la malle) · cygne : 1 = montants en COL DE CYGNE (ils passent derrière
     le plan et le tiennent PAR LE DESSUS, comme sur les voitures de course)} */
  aileron(P,o){
    const kP=o.kP||'k',kJ=o.kJ||kP,kM=o.kM||'k',inc=o.inc==null?.10:o.inc,l=o.l,c=o.c,z=o.z,y=o.y,ep=o.ep||.04,yb=o.base[0],zb=o.base[1],lp=o.lp||.032;
    P.box(kP,l,ep,c,0,y,z,inc);
    if(o.volet)P.box(o.kV||kP,l-.03,ep*.75,c*.40,0,y+c*.17,z-c*.50,inc+.42);
    if(o.joue){const hb=o.joue[0],ht=o.joue[1];
      for(const sd of [1,-1])P.prism(kJ,[[z+c*.62,y-hb],[z-c*.78,y-hb-.02],[z-c*.86,y+ht],[z+c*.28,y+ht*.50]],.024,sd*(l/2+.012));}
    for(const x of o.pieds)for(const sd of [1,-1]){
      if(o.cygne){const zt=z-c*.5,yh=y+ep*.5+c*.5*Math.sin(inc)*.6;
        P.prism(kM,[[zb+.05,yb],[zb-.07,yb],[zt-.10,yh+.07],[zt+c*.40,yh+.07],[zt+c*.40,yh-.005],[zt-.02,yh-.005]],lp,sd*x);}
      else P.prism(kM,[[zb+.07,yb],[zb-.07,yb],[z-c*.30,y],[z+c*.18,y]],lp,sd*x);}
  },
  /* LES ÉLARGISSEURS VISSÉS (« over-fenders ») : une bande épaisse qui suit l'arche, posée sur le flanc et qui le déborde de `ep` —
     W : le centre de la roue (z), R, j : son rayon et le jeu de l'arche (ceux de JDM.arche), x0 : le flanc à cette roue, h : la largeur de la bande */
  elargi(P,k,sd,W,R,j,x0,ep,h,seuil,haut){
    const ar=JDM.arche(R,j,seuil).slice(1,haut?3:4),A=ar.slice().reverse().map(p=>[-p[0],p[1]]).concat(ar);    /* la bande suit l'arche, pan par pan ; `haut` : seulement l'arc du dessus (sans les pans qui descendent au seuil : de profil, ils faisaient des équerres) */
    for(let i=0;i<A.length-1;i++){const a=A[i],b=A[i+1],dz=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dz,dy),nz=-dy/L,ny=dz/L;
      P.box(k,ep+.085,h,L+h*.75,sd*(x0+ep/2-.0275+(i%2)*.002), /* (25/12/2026) un pan sur deux ressort de 2 mm : aux joints, deux pans dans le même plan grésillaient */(a[1]+b[1])/2+ny*h*.32,W+(a[0]+b[0])/2+nz*h*.32,-Math.atan2(dy,dz));}
  },
  /* UN CANARD : l'ailette plantée dans le coin du bouclier avant, relevée vers l'arrière, l'extrémité qui remonte */
  canard(P,k,sd,x,y,z,l,c){P.box(k,l,.016,c||.15,sd*(x+l/2-.03),y,z,.24,sd*.18,sd*.16);},
  /* UNE BAVETTE de rallye, derrière la roue */
  bavette(P,k,sd,x,z,l){P.box(k,l||.22,.27,.02,sd*x,.20,z,.10,0,0);},
  /* LE NÉON SOUS CAISSE (2026-12-12, 6e passe, Sacha : « inspiration Cars […] des trucs vraiment exacerbants et exubérants […] pousse ça plus loin ») :
     une mèche de lumière le long de chaque bas de caisse (clé `k` du kit, une lumière 'l' de la couleur du néon — jamais rouge : CAR_FEUX la prendrait
     pour un feu) et LA FLAQUE au sol, un plan additif qui épouse le bitume (`sol` : il ne penche pas avec la caisse, comme les faisceaux des phares).
     o = {x : le flanc · y : la hauteur de la mèche · z0, z1 : de l'arrière à l'avant · c : la couleur · w, l : la flaque · op : son intensité} */
  neon(K,P,k,o){
    P.sym(sd=>P.box(k,.03,.034,o.z1-o.z0,sd*o.x,o.y,(o.z0+o.z1)/2));
    if(!JDM.neonTx){const cv=document.createElement('canvas');cv.width=64;cv.height=128;const g=cv.getContext('2d'),im=g.createImageData(64,128);
      for(let j=0;j<128;j++)for(let i=0;i<64;i++){const u=Math.abs(i-31.5)/32,v=Math.abs(j-63.5)/64,d=Math.max(0,1-Math.pow(Math.pow(u,4)+Math.pow(v,4),.25)),a=Math.pow(d,1.6);
        const q=(j*64+i)*4;im.data[q]=im.data[q+1]=im.data[q+2]=255;im.data[q+3]=Math.round(255*a);}
      g.putImageData(im,0,0);JDM.neonTx=new THREE.CanvasTexture(cv);}   /* (la texture est partagée ; la matière, une par caisse : buildCar libère les matières de la caisse d'avant) */
    const M=new THREE.MeshBasicMaterial({map:JDM.neonTx,color:o.c,transparent:true,opacity:o.op||.55,blending:THREE.AdditiveBlending,depthWrite:false,fog:false});
    const m=new THREE.Mesh(new THREE.PlaneGeometry(o.w,o.l),M);m.rotation.x=-Math.PI/2;m.position.set(0,.064,(o.z0+o.z1)/2);
    m.userData.noShadow=true;m.userData.sol=1;m.renderOrder=2;K.add(m);
  },
  /* UN PROJECTEUR rond (la rampe de rallye) : le boîtier, la glace allumée devant */
  projecteur(P,x,y,z,r,kL){P.cyl('k',r+.014,.07,10,x,y,z,'z');P.cyl(kL||'W',r,.012,10,x,y,z+.036,'z');},
};
/* <<<FIN JDM>>> */
/* ===== LES LIGUES DU MULTIJOUEUR, LA RÉCOMPENSE (2026-12-12 ; refaite le même jour, Sacha : « elles doivent s'afficher dans la boutique, dans le grade, mission ;
   la mission, c'est atteindre la Ligue E, atteindre la Ligue B… la voiture E, tu la débloques lors de ta première partie en rang E ») =====
   Chaque japonaise est la récompense d'une MISSION (missions/table.js, famille MULTIJOUEUR) : `ligue1` LANCE UNE PARTIE MULTIJOUEUR → LA GAMINE, `ligue2` à
   `ligue6` ATTEINS LA LIGUE D… S → la caisse de la ligue. Comme toute caisse de mission : la boutique la montre avec VOIR LA MISSION, le garage la range dans
   sa famille de rareté (E et D rares, C et B épiques, A et S légendaires), la mission réussie se RÉCUPÈRE et l'écran de révélation la fête à
   sa rareté. Elle ne s'achète jamais ; ni le vieil étage (`floor`) ni la collection « toutes les voitures » ne la comptent (une récompense de mission).
   Le record du joueur : `SAVE.d.ex.classe`, la plus haute ligue jamais atteinte (0 = aucune, 1 = E … 6 = S ; borné à 6 par la sauvegarde). Il ne baisse jamais.
   ⚠ LE BRANCHEMENT, CÔTÉ MULTIJOUEUR : la ligue E tombe seule au départ de la 1re course à plusieurs (multi/multi-ligue.js). Les suivantes : quand le
   classement du multijoueur fait MONTER le joueur, appeler  ligueAtteinte('D')  (… 'S'). Une ligue sautée compte (de E à B, les missions D, C et B tombent) ;
   en course, la mission s'annonce sur la ligne du bas au quart de seconde suivant (m2Tick), au menu par le toast. Banc : window.dbgLigue('S') ; dbgLigue() = l'état. */
function classeLettre(v){return 'EDCBAS'.charAt((v|0)-1)||'';}
function classeRang(l){const i='EDCBAS'.indexOf(String(l||'').toUpperCase().charAt(0));return i<0?0:i+1;}
function carClasse(i){const c=typeof CARS!=='undefined'&&CARS[i];return !!(c&&c.classe);} /* une japonaise des ligues ? (sa fiche le dit ; sa condition, elle, est devenue la mission) */
function caisseDeClasse(l){const L=classeLettre(classeRang(l));if(!L)return -1;for(let i=0;i<CARS.length;i++){const c=CARS[i];if(c&&c.classe===L&&!carRetiree(i))return i;}return -1;}
function ligueAtteinte(l){
  const r=classeRang(l);if(!r||typeof SAVE==='undefined'||!SAVE.d)return 0;
  const ex=SAVE.d.ex||(SAVE.d.ex={});
  if(r>(ex.classe|0)){ex.classe=r;SAVE.mark();if(!m2EnC())try{m2Verifie(false);}catch(e){console.warn('ligue',e);}}
  return ex.classe|0;}
/* ===== LA MONTÉE DE LIGUE (2026-12-12, Sacha : « une animation spéciale pour ces voitures-là ») =====
   Une japonaise des ligues ne s'obtient pas comme les autres : sa mission réussie joue l'avant-première de missions/ecran-revelation.js
   (m2RevScene), à la manière d'un DÉPART DE COURSE. Elle se joue quand on la RÉCUPÈRE (boutique, garage, écran MISSIONS), à l'ouverture
   de l'écran MISSIONS et à la fin d'une course (m2RevFile). Le déroulé :
   · la silhouette noire, cernée du NÉON de la caisse (--lc ; la rareté garde sa couleur pour son nom) ;
   · la charge = trois FEUX qui s'allument au rouge dans le bandeau du haut, un par battement (le son du compte à rebours) ;
   · l'éclat = tous les feux au VERT (« GO ») puis « LIGUE A ATTEINTE » s'écrit à leur place, la PLAQUE de la ligue (sa lettre dans un carré de course au néon) tombe en tournant et frappe le coin de la caisse, le néon s'allume sous elle,
     des FILÉS de vitesse traversent l'écran ;
   · puis le nom, l'intitulé, RÉCUPÈRE (l'avant-première de sa rareté).
   Banc : dbgRevelation('ligue a') (… 'ligue e' ; 'ligue' seul = la S), sans rien gagner. CSS : « LA MONTÉE DE LIGUE », css/missions.css. */
const LIGUE_NEON={E:'#ff3ea0',D:'#ffa21a',C:'#a64dff',B:'#5cff4a',A:'#2ee6ff',S:'#ffc84a'}; /* le néon sous chaque caisse (JDM.neon de son dessin) */
Object.assign(I18N,{'LIGUE % ATTEINTE':'LEAGUE % REACHED'});
function ligueDeCaisse(i){const c=CARS[i],l=c&&c.classe;return l&&LIGUE_NEON[l]&&caisseDeClasse(l)===i?{l:l,c:LIGUE_NEON[l]}:null;}
function ligRevT(P){return Object.assign({},P,{ch:Math.max(2100,P.ch),bat:[.18,.47,.76]});} /* trois feux, réguliers, puis le vert */
function ligRevHtml(lg){return '<b class="m2RvLg" aria-hidden="true">'+lg.l+'</b><i class="m2RvNeon"></i>';} /* les feux, eux, sont dans le bandeau (m2RevScene) */
function rvxFiles(){const R=RVX;if(!R.cv)return;const k9=Math.min(R.W,R.H)/420,N=rvxAl()?22:40; /* les filés : des traits horizontaux qui traversent l'écran derrière la caisse */
  for(let q=0;q<N;q++){const s=q%2?1:-1,v=(900+Math.random()*1400)*k9;
    rvxNe({k:'eti',x:R.x-s*R.w*(.2+Math.random()*.5),y:R.y+(Math.random()*2-1)*R.H*.42,vx:s*v,vy:0,g:0,v:.35+Math.random()*.45,V:.8,s:1.5+Math.random()*2,c:q%3?R.col[0]:'#fff'});}}
window.dbgLigue=function(l){if(l!=null)ligueAtteinte(l);const r=(SAVE.d.ex&&SAVE.d.ex.classe)|0,s=m2Etat();
  return {ligue:classeLettre(r)||'aucune',caisses:'EDCBAS'.split('').map(function(c,k){const i=caisseDeClasse(c),id='ligue'+(k+1);
    return c+' '+(i<0?'?':CARS[i].name+(carUnlockedVrai(i)?' (à toi)':s.ok.indexOf(id)>=0?' (mission réussie : à récupérer)':' — '+carUnlockText(i)));})};};
