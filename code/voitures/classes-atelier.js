/* ===== LES VOITURES DES CLASSES DU MULTIJOUEUR, L'ATELIER COMMUN (2026-12-12, Sacha : « pour le mode multijoueur, il faudra des récompenses pour chaque
   classe : E, D, C, B, A, S […] l'échelle sportive des voitures japonaises des années 90, plusieurs marques […] on sent vraiment la progression entre chaque
   voiture ; tu peux les faire un peu moins belles ou plus belles qu'elles le sont dans la vraie vie, légèrement ») =====
   Six japonaises, une par classe, de la plus modeste à la plus rare. Elles ne s'achètent pas (ni à l'argent du jeu, ni en euros) : on les GAGNE par
   les missions des ligues du multijoueur (voir LES LIGUES DU MULTIJOUEUR, plus bas). La progression se voit à six choses, qui montent d'une classe à l'autre :
     1. la caisse : citadine → berline de rallye → coupé → GT → GT de course → supercar ;
     2. la laque : laque simple (E, D, C), laque profonde (B), MÉTALLISÉ (A), NACRE et OR (S) ;
     3. les roues : jantes d'usine (E) → blanches de rallye (D) → … → bronze forgé (A) → OR forgé (S) ;
     4. les feux : feux d'usine (E) → … → quatre feux ronds (A) → lames de LED (S) ;
     5. le pot : un tube (E) → un gros canon (C, D) → titane (B, A) → le TRIANGLE de trois sorties (S) ;
     6. la traînée de nitro (`fx` de la fiche) : de plus en plus vive, la S a les couleurs de la marque (rose et or).
   Les six gabarits sont au kit poli de LÉONIE (une coque en loft à facettes, puis les pièces posées) : même repère que partout — nez en +Z,
   conducteur à GAUCHE (+X), y = 0 au sol. ⚠ la laque est la clé 'p' (la peinture de la boutique la remplace) ; les feux rouges 'L' sont posés à la poupe
   (les traînées de lumière y naissent, voir CAR_FEUX) ; chaque pot est déclaré dans ECH_POTS (la flamme de la nitro naît dans sa bouche).
   Pas une marque, pas un logo, pas une lettre de constructeur : la règle du 26/11 (LA PISTARDE). */
/* <<<JDM>>> */
const JDM={
  mix:(a,b,t)=>a+(b-a)*t,
  /* L'ARCHE D'UNE ROUE : [écart au centre de la roue, hauteur du bas de caisse] — ronde, à peine évasée */
  arche(R,jeu){const j=jeu==null?.03:jeu;return [[0,2*R+j],[R*.62,2*R+j-.035],[R*.93,R*1.18],[R+.10,.21]];},
  /* les stations du loft : celles du dessin, plus trois de chaque côté de chaque essieu (les arches se dessinent sans marche) */
  stations(zs,ZF,RF,ZR,RR){const o=zs.slice();for(const [w,r] of [[ZF,RF],[ZR,RR]])for(const d of [r*.62,r*.93,r+.10])o.push(+(w-d).toFixed(3),+(w+d).toFixed(3));
    o.sort((a,b)=>a-b);return o.filter((z,i)=>i===0||z-o[i-1]>.004);},
  /* UNE SECTION PROPRE : les hauteurs montent toujours du bas de caisse au toit (une section qui redescend retourne ses facettes) — jusqu'au point `n`
     seulement quand une aile est plus haute que le capot (C, B, S : la crête de l'aile, puis le capot qui redescend entre les deux) */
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
  /* UNE FORME À COINS : 4 coins [x,y,z] (3 = un triangle) à peu près sur la tôle, dans l'ordre du tour ; rend son centre projeté */
  forme(P,Co,k,coins,d,o){o=o||{};const R9=JDM.rep(d),off=o.off||.010,n=o.n||14,m=o.m||9,C=coins.map(R9.ab);if(C.length===3)C.push(C[2]);
    const G=[];for(let i=0;i<=n;i++){G[i]=[];const u=i/n;for(let j=0;j<=m;j++){const v=j/m,w=[(1-u)*(1-v),u*(1-v),u*v,(1-u)*v];
      G[i][j]=JDM.vise(Co,R9,w[0]*C[0][0]+w[1]*C[1][0]+w[2]*C[2][0]+w[3]*C[3][0],w[0]*C[0][1]+w[1]*C[1][1]+w[2]*C[2][1]+w[3]*C[3][1],off);}}
    JDM.tisse(P,k,G,R9);return G[n>>1][m>>1];},
  /* UNE FORME RONDE (ou ovale : r, ry) autour du point c [x,y,z] ; rend son centre projeté */
  rond(P,Co,k,c,r,d,o){o=o||{};const R9=JDM.rep(d),off=o.off||.010,n=o.n||20,m=o.m||5,ry=o.ry||r,c0=R9.ab(c),G=[];
    for(let i=0;i<=n;i++){G[i]=[];const an=i/n*Math.PI*2;for(let j=0;j<=m;j++){const q=j/m;G[i][j]=JDM.vise(Co,R9,c0[0]+Math.cos(an)*r*q,c0[1]+Math.sin(an)*ry*q,off);}}
    JDM.tisse(P,k,G,R9);return G[0][0];},
  /* UNE LAMPE : le boîtier noir MAT (la forme du feu, posée sur la tôle ; un noir verni y reflétait le ciel en traits clairs) et sa lentille allumée, la MÊME forme un peu plus petite — un feu se lit sur
     toutes les peintures de la boutique (un phare blanc sur la caisse blanche disparaissait). `o.s` : la taille de la lentille dans son boîtier. */
  lampe(P,Co,kL,coins,d,o){o=o||{};const R9=JDM.rep(d),s=o.s||.74,C=coins.map(R9.ab),cx=C.reduce((t,p)=>t+p[0],0)/C.length,cy=C.reduce((t,p)=>t+p[1],0)/C.length,
      n=o.n||14,m=o.m||9,sx=o.sx||s,sy=o.sy||s;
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
};
/* <<<FIN JDM>>> */
/* ===== LES LIGUES DU MULTIJOUEUR, LA RÉCOMPENSE (2026-12-12 ; refaite le même jour, Sacha : « elles doivent s'afficher dans la boutique, dans le grade, mission ;
   la mission, c'est atteindre la Ligue E, atteindre la Ligue B… la voiture E, tu la débloques lors de ta première partie en rang E ») =====
   Chaque japonaise est la récompense d'une MISSION (missions/table.js, famille MULTIJOUEUR) : `ligue1` LANCE UNE PARTIE MULTIJOUEUR → LA GAMINE, `ligue2` à
   `ligue6` ATTEINS LA LIGUE D… S → la caisse de la ligue. Comme toute caisse de mission : la boutique la montre avec VOIR LA MISSION, le garage la range dans
   sa famille de rareté (E et D rares, C et B épiques, A légendaire, S la seule MYTHIQUE), la mission réussie se RÉCUPÈRE et l'écran de révélation la fête à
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
window.dbgLigue=function(l){if(l!=null)ligueAtteinte(l);const r=(SAVE.d.ex&&SAVE.d.ex.classe)|0,s=m2Etat();
  return {ligue:classeLettre(r)||'aucune',caisses:'EDCBAS'.split('').map(function(c,k){const i=caisseDeClasse(c),id='ligue'+(k+1);
    return c+' '+(i<0?'?':CARS[i].name+(carUnlockedVrai(i)?' (à toi)':s.ok.indexOf(id)>=0?' (mission réussie : à récupérer)':' — '+carUnlockText(i)));})};};
