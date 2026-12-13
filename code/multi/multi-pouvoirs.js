/* ===== LE MULTIJOUEUR, LES FRUITS-POUVOIRS CONTRE LES AUTRES (2026-12-12, Sacha : « que des fruits », « pas de contrôle en plus », « cohérent avec la DA du reste du jeu ») =====
   Les règles validées par Sacha (note de passation 21, « Pouvoirs contre les autres ») :
     · GRENADE  : elle éclate, ses grains repoussent les voitures autour de soi (onde de choc) ;
     · ANANAS   : une armure d'écailles qui encaisse UN coup, n'importe lequel (choc, grenade, flaque, mûre, durian) ;
     · PASTÈQUE : une flaque de jus derrière soi, qui roule dedans glisse ;
     · MÛRE     : tache l'écran de TOUS les autres joueurs, 5 s ;
     · DURIAN   : ralentit TOUS les autres joueurs, 3 s.
   Aucun bouton : le pouvoir part tout seul quand on prend le fruit. Aucun fruit ne tue : il pousse, fait glisser, ralentit ou tache ; le vide fait le reste.
   Les pouvoirs du solo restent, chacun les siens (piment, citron, raisin, pomme dorée) ; le FRUIT DU DRAGON (AURA ×2) n'est pas en multi.

   OÙ SONT LES FRUITS. Là où le solo pose un fruit-pouvoir (spawnPickupsG, mêmes tirages du flux seedé : la piste et les courses enregistrées des bots ne bougent
   pas), une course à plusieurs pose une RANGÉE de 3 fruits en travers de la route. Leur nature sort d'un hachage de la graine de la salle, de la zone et de la
   place (pas du `rnd` de la piste) : la même rangée chez tous, au même endroit.
   QUI PREND QUOI. Un fruit du solo se prend chacun pour soi, comme avant. Un des cinq fruits contre les autres est UNIQUE : le toucher le cache chez soi et le
   réclame au serveur (« fruit ») ; le serveur le donne au premier, et dit à toute la salle ce qu'il fait (« pouvoir » : qui, quoi, sur qui). Chacun le cache alors.
   QUI EST TOUCHÉ. Le serveur choisit les cibles (grenade : les joueurs à moins de 14 m de leurs dernières poses ; mûre et durian : tous les autres) ; la flaque est
   posée à une place de la route (piste, distance, travers, face) : chacun la voit au même endroit, et c'est SA caisse qui y entre ou pas — aucun retard réseau en jeu.
   Une cible qui porte l'ANANAS l'use et le dit (« pare ») : toute la salle voit les écailles voler. Les bots enregistrés ne sentent rien et ne prennent rien.

   LA DA. Les fruits sont dessinés avec le kit des fruits du jeu (lpKit, facettes colorées une à une, palette sombre : le studio éclaire fort) et portent une aura en
   MINI CUBES comme les fruits-pouvoirs du solo (fruits-auras.js : tout le mouvement dans le vertex shader, une matière par usage, un seul programme). L'ananas sur
   une caisse : ses écailles qui tournent autour d'elle ; le durian : son nuage autour de la caisse ralentie ; la mûre : des taches de PIXELS sur l'écran ; la grenade :
   un anneau de grains qui court au sol. Le HUD reprend les LIGNES des pouvoirs (icône pixel, barre fine, secondes) et les bords d'écran battent comme #pwrFx.
   LES CROCHETS DANS LE JEU, tous muets hors course à plusieurs : spawnPickupsG (la rangée), ramassage (P.prend), vitMult (le durian), boucle-6-hud (les lignes).
   (2026-12-12 nuit, Sacha : « enlève les pouvoirs en mode multi, on laisse que des fruits qui donnent du nitro ») LES POUVOIRS SONT ÉTEINTS. À la place de la
   rangée, trois FRUITS ORDINAIRES aux mêmes places (P.semerNitro) : chacun rend sa dose de nitro, chacun les siens, rien ne part au serveur ; les pouvoirs du solo
   (piment, citron, raisin, pomme dorée) ne sont plus posés non plus. Tout le reste de ce fichier dort. C'est le SERVEUR qui décide, pour toute la salle
   (depart{pouvoirs}, réglage `pouvoirs` de serveur-multi/serveur.cjs, POUVOIRS=1 pour les rallumer) : P.actifs().
   Banc : window.dbgPouvoirs() rend l'état ; window.dbgPouvoir(k,{s,lat}) prend un fruit fictif (tests). Serveur : serveur-multi/tests/pouvoirs.cjs, pouvoirs-reels.cjs. */
(function(){
if(typeof MULTI!=='object'||!MULTI||!MULTI.recu)return;
const P=MULTI.P={
  K:{
    BOUCLIER_T:15,          /* l'ananas s'use seul au bout de ce temps s'il n'a rien encaissé (s) */
    DURIAN_T:3,DURIAN_V:.6, /* ralenti 3 s, à 60 % de son avance */
    MURE_T:5,               /* l'écran taché (s) */
    FLAQUE_T:10,FLAQUE_R:3.2,FLAQUE_RECUL:9, /* la flaque : sa durée (s), son rayon (m), posée à ce recul derrière la caisse (m) */
    ONDE_POUSSE:12,ONDE_AMORTI:3.5,ONDE_SAUT:5,ONDE_FREIN:.9,ONDE_R:14, /* la grenade : poussée en travers (m/s, ~3,4 m en tout), petit saut, vitesse gardée, portée (m) */
    SUITE:45,               /* la distance le long de la route entre deux fruits d'un même groupe (m) */
    ECART:9                 /* l'écart en travers entre deux fruits d'une rangée (m), resserré sur une route étroite */
  },
  /* les cinq fruits contre les autres : couleur (bords, gerbes), échelle sur la route (comme PWR_ECH), icône pixel */
  F:{
    grenade:{n:'GRENADE',col:'#ff3a55',ech:3.2,fx:'rgba(255,58,85,.8)',px:'mpfGrenade'},
    ananas:{n:'ANANAS',col:'#ffd23a',ech:3.0,fx:'rgba(255,210,58,.8)',px:'mpfAnanas'},
    pasteque:{n:'PASTÈQUE',col:'#ff5a6e',ech:3.1,fx:'rgba(255,90,110,.75)',px:'mpfPasteque'},
    mure:{n:'MÛRE',col:'#b04cff',ech:2.9,fx:'rgba(176,76,255,.8)',px:'mpfMure'},
    durian:{n:'DURIAN',col:'#a8c83a',ech:3.2,fx:'rgba(168,200,58,.75)',px:'mpfDurian'}
  },
  /* le tirage d'une place de la rangée (poids sur 100) : les fruits contre les autres, et les fruits-pouvoirs du solo sans le dragon */
  TIRAGE:[['grenade',18],['ananas',15],['pasteque',15],['mure',9],['durian',9],['n',10],['v',8],['a',8],['m',8]],
  fruits:{},pris:{},bouclier:0,lentT:0,lentE:0,tacheT:0,pousse:0,flaques:[],ondes:[],autres:{},_imgA:0,_pret:false,_dbg:0,
  mes:{semes:0,pris:0,recus:0,pares:0,coups:0,refus:0}
};
const FR=P.F;

/* ----- LES CINQ FRUITS, au kit des fruits du jeu (rayon ~0,8 à 1 ; posés sur la route à × ech) ----- */
const PAL={
  Qg1:0x7a0a1a,Qg2:0x8e1526,Qg3:0x4a0610,QgH:0xa83a44,QgB:0x7e3a1a,Qg4:0x5a0a14,QgW:0xa89878,QgR:0x6a0e1e,QgA:0xd01434,QgS:0xe85a78,
  Qa1:0x9a6a12,Qa2:0x7a4a0a,Qa3:0x3e2206,QaH:0xb8902a,QaL:0x2a6a2a,Qal:0x1a4a1c,QaB:0x24401a,
  Qp1:0xb0142a,Qp2:0xc42838,QpW:0xb8b494,QpV:0x2a6a1e,QpS:0x163e12,QpK:0x140808,
  Qm1:0x1e0626,Qm2:0x300a3e,Qm3:0x46145a,QmH:0x9a6ab8,QmL:0x2a5a1e,Qml:0x1a3e14,QmT:0x3a2a10,
  Qd1:0x5e6a16,Qd2:0x4a5410,Qd3:0x727e22,QdS:0x3a420c,QdB:0x4a2e0e
};
/* une facette tournée vers `n` (le sens du dessin ne compte plus) */
const tri9=function(K,k,a,b,c,n){ const u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],x=u[1]*v[2]-u[2]*v[1],y=u[2]*v[0]-u[0]*v[2],z=u[0]*v[1]-u[1]*v[0];
  if(x*n[0]+y*n[1]+z*n[2]<0)K.tri(k,a,c,b); else K.tri(k,a,b,c); };
/* LA GRENADE : ronde à six pans à peine marqués, une joue brunie, la couronne de six dents, et un QUARTIER RETIRÉ face à soi qui montre ses grains de rubis */
const FRM_GRENADE=function(K){ const H=frH(K),T=H.T,R=.86,C0=-.46,C1=.46,YC=.6;
  const rr=function(y){ const q=y/(R*.94); return R*Math.sqrt(Math.max(0,1-q*q)); };
  const g=H.D(new T.SphereGeometry(1,24,16),function(v){ const a=Math.atan2(v.z,v.x),k=1+.035*Math.cos(a*6); v.x*=R*k; v.z*=R*k; v.y*=R*.94; });
  H.P(g,function(x,y,z,nx,ny,nz){ const a=Math.atan2(z,x); if(a>C0&&a<C1&&Math.abs(y)<YC)return 'Qx'; /* le quartier retiré : pas de facette */
    const h=H.hs(x*7,y*7,z*7),joue=.55*nx-.35*nz+.3*ny; return y>.62?'Qg3':joue>.5?(h>.4?'QgB':'Qg2'):h>.72?'QgH':h>.36?'Qg1':'Qg2'; });
  /* les deux faces de la coupe : la membrane, l'écorce au bord, des grains posés dessus */
  const N=8;
  for(const a of [C0,C1]){ const ca=Math.cos(a),sa=Math.sin(a),nr=a<0?[-Math.sin(a),0,Math.cos(a)]:[Math.sin(a),0,-Math.cos(a)];
    for(let i=0;i<N;i++){ const y0=-YC+2*YC*i/N,y1=-YC+2*YC*(i+1)/N,r0=rr(y0),r1=rr(y1);
      const A=[0,y0,0],B=[r0*.86*ca,y0,r0*.86*sa],C=[r1*.86*ca,y1,r1*.86*sa],D=[0,y1,0],E=[r0*ca,y0,r0*sa],G=[r1*ca,y1,r1*sa];
      tri9(K,'QgR',A,B,C,nr); tri9(K,'QgR',A,C,D,nr); tri9(K,'QgW',B,E,G,nr); tri9(K,'QgW',B,G,C,nr); }
    for(let j=0;j<5;j++)for(let i=0;i<3;i++){ const y=-YC*.8+j*YC*.4,r=rr(y)*(.22+i*.24),k=(i+j)%3===0?'QgS':'QgA';
      K.put(k,new T.OctahedronGeometry(1,0),r*ca+nr[0]*.03,y+(i%2)*.06,r*sa+nr[2]*.03,0,-a,0,.075,.09,.06); } }
  /* le plafond et le plancher du quartier : la peau blanche */
  for(const sg of [1,-1]){ const y=sg*YC,r=rr(y),n=[0,-sg,0];
    for(let i=0;i<6;i++){ const a0=C0+(C1-C0)*i/6,a1=C0+(C1-C0)*(i+1)/6; tri9(K,'QgW',[0,y,0],[r*Math.cos(a0),y,r*Math.sin(a0)],[r*Math.cos(a1),y,r*Math.sin(a1)],n); } }
  /* la couronne */
  K.put('Qg4',new T.CylinderGeometry(.17,.21,.2,6),0,.84,0);
  for(let i=0;i<6;i++){ const a=i/6*Math.PI*2+.3; K.put(i%2?'Qg4':'Qg3',new T.ConeGeometry(.075,.32,4),Math.cos(a)*.15,1.02,Math.sin(a)*.15,Math.sin(a)*.55,0,-Math.cos(a)*.55); }
};
/* L'ANANAS : un fût ventru en losanges or et ambre, un œil sombre au cœur de chaque losange, la couronne de feuilles en deux étages */
const FRM_ANANAS=function(K){ const H=frH(K),T=H.T,prof=function(u){ return .6*Math.pow(Math.sin(Math.PI*(.04+.92*u)),.75)*(1-.08*u); };
  const pts=[]; for(let i=0;i<=16;i++){ const u=i/16; pts.push(new T.Vector2(Math.max(.03,prof(u)),-.92+u*1.7)); }
  H.P(new T.LatheGeometry(pts,24),function(x,y,z,nx,ny,nz){ const a=Math.atan2(z,x)/(Math.PI*2)*12,q1=Math.floor(a+y*4.4),q2=Math.floor(a-y*4.4),h=H.hs(x*9,y*9,z*9);
    if(ny<-.55)return 'Qa3'; return ((q1+q2)&1)?(h>.8?'QaH':'Qa1'):'Qa2'; });
  for(let j=0;j<7;j++)for(let i=0;i<12;i++){ const a=(i+(j%2)*.5)/12*Math.PI*2,y=-.68+j*.22,u=(y+.92)/1.7,r=prof(u)*1.01;
    K.put('Qa3',new T.OctahedronGeometry(1,0),Math.cos(a)*r,y,Math.sin(a)*r,0,-a,0,.03,.045,.045); }
  K.put('QaB',new T.CylinderGeometry(.12,.16,.12,7),0,.82,0);
  for(let i=0;i<5;i++){ const a=i/5*Math.PI*2; H.LF('QaL','Qal',.85+.08*(i%2),.085,.22,.12,Math.cos(a)*.04,.86,Math.sin(a)*.04,0,-a,1.32,6); }
  for(let i=0;i<8;i++){ const a=i/8*Math.PI*2+.35; H.LF(i%2?'QaL':'Qal',i%2?'Qal':'QaL',.6,.09,.24,.16,Math.cos(a)*.1,.84,Math.sin(a)*.1,0,-a,.92+.08*(i%3),6); }
};
/* LA PASTÈQUE : la tranche en triangle, pointe en bas — la chair rouge, le liseré blanc, l'écorce verte rayée, des pépins des deux côtés */
const FRM_PASTEQUE=function(K){ const T=THREE,R=1.45,A0=Math.PI/2-.56,A1=Math.PI/2+.56,Y0=-.78,E=.24,N=14;
  const pt=function(r,a,z){ return [Math.cos(a)*r,Y0+Math.sin(a)*r,z]; };
  const bande=function(r){ return r>.93*R?'QpV':r>.87*R?'QpW':null; };
  for(const z of [E,-E]){ const n=[0,0,z>0?1:-1];
    for(let i=0;i<N;i++){ const a0=A0+(A1-A0)*i/N,a1=A0+(A1-A0)*(i+1)/N;
      const cut=[0,.87*R,.93*R,R],k=['Qp1','QpW','QpV'];
      for(let b=0;b<3;b++){ const ra=cut[b],rb=cut[b+1],kk=b===0?((i%3===1)?'Qp2':'Qp1'):k[b];
        if(ra===0)tri9(K,kk,[0,Y0,z],pt(rb,a0,z),pt(rb,a1,z),n);
        else{ tri9(K,kk,pt(ra,a0,z),pt(rb,a0,z),pt(rb,a1,z),n); tri9(K,kk,pt(ra,a0,z),pt(rb,a1,z),pt(ra,a1,z),n); } } }
    for(let i=0;i<9;i++){ const a=A0+.12+(A1-A0-.24)*((i%5)/4),r=(i<5?.5:.7)*R+(i%2)*.05;
      if(i>=5&&i%2)continue; const p=pt(r,a+(i>=5?.06:0),z+(z>0?.012:-.012)); K.put('QpK',new T.OctahedronGeometry(1,0),p[0],p[1],p[2],0,0,a,.045,.075,.02); } }
  /* l'écorce dehors : des rayures vert sombre */
  for(let i=0;i<N;i++){ const a0=A0+(A1-A0)*i/N,a1=A0+(A1-A0)*(i+1)/N,am=(a0+a1)/2,n=[Math.cos(am),Math.sin(am),0],k=(i>>1)%2?'QpS':'QpV';
    tri9(K,k,pt(R,a0,E),pt(R,a0,-E),pt(R,a1,-E),n); tri9(K,k,pt(R,a0,E),pt(R,a1,-E),pt(R,a1,E),n); }
  /* les deux flancs coupés : la chair jusqu'au liseré */
  for(const a of [A0,A1]){ const n=a<Math.PI/2?[Math.sin(a),-Math.cos(a),0]:[-Math.sin(a),Math.cos(a),0],cut=[0,.87*R,.93*R,R];
    for(let b=0;b<3;b++){ const kk=b===0?'Qp1':b===1?'QpW':'QpV',ra=cut[b],rb=cut[b+1];
      tri9(K,kk,pt(ra,a,E),pt(rb,a,E),pt(rb,a,-E),n); tri9(K,kk,pt(ra,a,E),pt(rb,a,-E),pt(ra,a,-E),n); } }
  void bande;
};
/* LA MÛRE : une grappe serrée de petites drupes noires-violettes qui brillent, la collerette de sépales et la queue */
const FRM_MURE=function(K){ const H=frH(K),T=H.T,NB=36;
  for(let i=0;i<NB;i++){ const y=1-(i+.5)/NB*2,r=Math.sqrt(1-y*y),a=i*2.39996,x=Math.cos(a)*r*.56,z=Math.sin(a)*r*.56,yy=y*.74,h=H.hs(i,3,7),rb=.17+.03*H.hs(i,9,1);
    K.put(h>.66?'Qm3':h>.3?'Qm2':'Qm1',new T.IcosahedronGeometry(1,1),x,yy,z,0,0,0,rb,rb*1.05,rb);
    K.put('QmH',new T.OctahedronGeometry(1,0),x-rb*.3+(x>0?rb*.2:0),yy+rb*.5,z+rb*.45,0,0,0,rb*.2,rb*.14,rb*.12); }
  for(let i=0;i<5;i++){ const a=i/5*Math.PI*2; H.LF('QmL','Qml',.42,.13,.2,.06,0,.7,0,0,-a,.28,5); }
  K.put('QmT',new T.CylinderGeometry(.04,.055,.32,5),.02,.88,0,0,0,.12);
};
/* LE DURIAN : un gros œuf olive couvert de pointes en pyramide, la tige brune */
const FRM_DURIAN=function(K){ const H=frH(K),T=H.T,SY=1.12,RD=.76;
  const g=H.D(new T.IcosahedronGeometry(1,2),function(v){ v.x*=RD; v.y*=RD*SY; v.z*=RD; });
  H.P(g,function(x,y,z,nx,ny,nz){ const h=H.hs(x*8,y*8,z*8); return ny<-.5?'Qd2':h>.7?'Qd3':h>.3?'Qd1':'Qd2'; });
  const ic=new T.IcosahedronGeometry(1,1),pos=ic.attributes.position,vu={},up=new T.Vector3(0,1,0),n=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler();
  for(let i=0;i<pos.count;i++){ const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),c=x.toFixed(2)+','+y.toFixed(2)+','+z.toFixed(2); if(vu[c]||y>.9)continue; vu[c]=1;
    n.set(x,y/SY,z).normalize(); q.setFromUnitVectors(up,n); e.setFromQuaternion(q);
    K.put('QdS',new T.ConeGeometry(.12,.34,4),x*RD+n.x*.13,y*RD*SY+n.y*.13,z*RD+n.z*.13,e.x,e.y,e.z); }
  ic.dispose();
  K.put('QdB',new T.CylinderGeometry(.05,.1,.34,5),0,RD*SY+.12,0,0,0,.1);
};
const FRM={grenade:FRM_GRENADE,ananas:FRM_ANANAS,pasteque:FRM_PASTEQUE,mure:FRM_MURE,durian:FRM_DURIAN};
const GEO={};
P.geo=function(k){
  if(!GEO[k]){ for(const c in PAL)if(!FRUIT_PAL[c])FRUIT_PAL[c]={g:'f',c:PAL[c]}; const K=lpKit(FRUIT_PAL); FRM[k](K); GEO[k]=K.done().f; GEO[k].computeBoundingBox(); }
  if(!FRUIT_MAT){ FRUIT_MAT=lpMat('f'); FRUIT_MAT.userData.lp=0; }
  return GEO[k];
};

/* ----- LES AURAS EN MINI CUBES (le langage de fruits-auras.js : FCUB_FS, FAURAU.uT, FAURAU.uPx), une seule source donc un seul programme -----
   uKind : 0 grenade (des grains de rubis jaillissent par salves) · 1 ananas (des écailles d'or en deux anneaux qui tournent) · 2 pastèque (le jus goutte,
   une couronne de gouttes s'étale au sol) · 3 mûre (l'encre gicle et retombe) · 4 durian (un nuage olive qui monte en ondulant) · 5 l'onde de la grenade (uA : 0 → 1).
   Repère : le centre du fruit à l'origine, le sol à uG, rayon de base 4,4 (le fruit × 4,8 de fauraCubes) multiplié par uR. */
const MPF_VS=`uniform float uT,uPx,uG,uKind,uR,uA;attribute vec4 aSeed;varying vec4 vCol;varying float vShape;
float h(float x){return fract(sin(x*127.1)*43758.5453);}
void main(){vec3 p=vec3(0.);float size=0.;vec4 col=vec4(0.);float shape=0.;vec4 s=aSeed;
  if(uKind<.5){ /* GRENADE */
    float life=fract(uT*.62+s.w*.16);float t=life*1.6;float a=s.x*6.2832;
    float r=uR*(3.3+(5.+4.*s.y)*t);float y=(s.z*2.-1.)*1.6+(7.+5.*s.y)*t-13.*t*t;y=max(y,uG+.2);
    p=vec3(cos(a)*r,y,sin(a)*r);size=(.6-.28*life)*(.7+.6*s.z);float k=h(s.x*91.);
    vec3 c=k<.6?vec3(.95,.08,.22):k<.86?vec3(1.,.45,.62):vec3(1.,.84,.4);col=vec4(c,1.-smoothstep(.72,1.,life));}
  else if(uKind<1.5){ /* ANANAS : une couronne d'écailles d'or au ras du sol, qui tourne lentement (sur une caisse : une ellipse qui la serre à ~1 m) */
    vec2 el=uR<.9?vec2(.75,1.2):vec2(.85,.85);float a=s.y*6.2832+uT*1.1;float R=uR*(4.2+.25*sin(uT*3.+s.y*25.));
    p=vec3(cos(a)*R*el.x,uG+.35+.3*s.z+.12*sin(uT*4.+s.y*40.),sin(a)*R*el.y);
    size=(.34+.2*s.z)*(.85+.15*uR);float k=h(s.y*57.);float tw=.72+.28*sin(uT*8.+s.z*40.);
    vec3 c=k<.5?vec3(1.,.8,.24):k<.85?vec3(.95,.58,.1):vec3(1.,.95,.7);col=vec4(c*tw,1.);}
  else if(uKind<2.5){ /* PASTÈQUE */
    if(s.x<.72){float life=fract(uT*(.5+.3*s.z)+s.w);float a=s.y*6.2832;float r=uR*(2.4+1.6*s.z);float y0=(s.z-.3)*2.2;
      p=vec3(cos(a)*r,mix(y0,uG+.15,life*life),sin(a)*r);size=.42*(.7+.6*s.y);float k=h(s.y*33.);
      vec3 c=k<.7?vec3(.95,.16,.26):k<.86?vec3(.25,.62,.28):vec3(.1,.05,.05);col=vec4(c,1.-smoothstep(.85,1.,life));}
    else{float life=fract(uT*.45+s.w);float a=s.y*6.2832;float r=uR*(3.+life*3.5);p=vec3(cos(a)*r,uG+.12,sin(a)*r);size=.36;col=vec4(1.,.35,.45,(1.-life)*.85);}}
  else if(uKind<3.5){ /* MÛRE */
    float life=fract(uT*(.42+.3*s.z)+s.w);float a=s.x*6.2832+uT*.2;float r=uR*(3.6+s.y*1.8+life*1.2);
    float y=uG+.2+(9.*life-9.*life*life)*(1.+s.z)*mix(1.,.55,step(uR,.8));p=vec3(cos(a)*r,y,sin(a)*r);
    float k=h(s.x*71.);shape=k>.7?3.:0.;size=(shape>2.5?.9:.48)*(1.-.4*life);
    vec3 c=k<.45?vec3(.34,.06,.52):k<.85?vec3(.6,.2,.9):vec3(1.,.38,.78);col=vec4(c,shape>2.5?.8:1.);}
  else if(uKind<4.5){ /* DURIAN */
    float life=fract(uT*(.18+.12*s.z)+s.w);float a=s.x*6.2832+sin(uT*.7+s.y*9.)*.8;float r=uR*(3.5+s.y*2.+.5*sin(uT*1.3+s.x*20.));
    p=vec3(cos(a)*r,uG+.3+life*6.*mix(1.,.6,step(uR,.8)),sin(a)*r);shape=step(.25,s.z)*3.;
    size=shape>2.5?(1.+.9*life)*(.7+.3*uR):.34;float k=h(s.x*13.);
    vec3 c=k<.5?vec3(.62,.72,.2):k<.8?vec3(.74,.7,.34):vec3(.5,.62,.16);col=vec4(c,shape>2.5?.34*sin(life*3.1416):.85*(1.-life));}
  else{ /* L'ONDE DE LA GRENADE */
    float a=s.x*6.2832;float r=mix(1.5,uR*14.,sqrt(uA))+s.y*1.4;float y=uG+.3+s.z*1.6*(1.-uA)+abs(sin(a*7.+uT*4.))*.4*(1.-uA);
    p=vec3(cos(a)*r,y,sin(a)*r);size=(.7-.35*uA)*(.7+.6*s.w);float k=h(s.x*29.);
    vec3 c=k<.55?vec3(.95,.1,.24):k<.85?vec3(1.,.5,.66):vec3(1.,.9,.6);col=vec4(c,1.-uA*uA);}
  vCol=col;vShape=shape;vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
  if(col.a<.02||size<.01)gl_Position=vec4(9.,9.,9.,1.);
  gl_PointSize=clamp(size*uPx/max(.1,-mv.z),1.5,70.);}`;
/* le fragment : celui des mini cubes du solo (FCUB_FS, fruits-auras.js) — un cube net cerné d'un bord plus sombre, ou une bouffée douce (vShape 3) */
const AN={0:130,1:40,2:110,3:100,4:110,5:150},AGEO={},AMAT={};
const aGeo=function(k){
  if(AGEO[k])return AGEO[k];
  const n=AN[k],pos=new Float32Array(n*3),sd=new Float32Array(n*4); let q=k*7919+57; const r=function(){ q=(q*16807)%2147483647; return q/2147483647; };
  for(let i=0;i<n*4;i++)sd[i]=r();
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(pos,3)); g.setAttribute('aSeed',new THREE.BufferAttribute(sd,4));
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,2,0),16); return AGEO[k]=g;
};
const aMat=function(k,uG,uR,seul){ /* `seul` : une matière à part (l'onde, son âge uA lui est propre) — le même programme */
  const c=k+':'+uG.toFixed(2)+':'+uR.toFixed(2);
  if(!seul&&AMAT[c])return AMAT[c];
  const m=new THREE.ShaderMaterial({uniforms:{uT:FAURAU.uT,uPx:FAURAU.uPx,uG:{value:uG},uKind:{value:k},uR:{value:uR},uA:{value:0}},vertexShader:MPF_VS,fragmentShader:FCUB_FS,transparent:true,depthWrite:false});
  if(!seul)AMAT[c]=m; return m;
};
P.aura=function(k,uG,uR,seul){ const o=new THREE.Points(aGeo(k),aMat(k,uG,uR,seul)); o.renderOrder=22; o.frustumCulled=false; return o; };
const KIND={grenade:0,ananas:1,pasteque:2,mure:3,durian:4};

/* un fruit sur la route, posé au sol comme ceux du solo (mkPower) : la forme, l'aura autour */
P.fruit=function(k){
  const geo=P.geo(k),ps=FR[k].ech,g=new THREE.Group();
  const m=new THREE.Mesh(geo,FRUIT_MAT); m.scale.setScalar(ps); g.add(m);
  g.userData.lev=-geo.boundingBox.min.y*ps+.08;
  const ka=ps/4.8,au=P.aura(KIND[k],-g.userData.lev/ka,1); const ga=new THREE.Group(); ga.scale.setScalar(ka); ga.add(au); g.add(ga);
  g.userData.fruit=true; g.userData.mpf=k; return g;
};

/* ----- LA RANGÉE (appelée par spawnPickupsG à la place d'un fruit-pouvoir du solo, une course à plusieurs seulement) ----- */
P.h=function(a,b,c){ let x=(MULTI.graine^Math.imul((a|0)+1,0x9E3779B1)^Math.imul((b|0)+7,0x85EBCA6B)^Math.imul((c|0)+13,0xC2B2AE35))>>>0;
  x=Math.imul(x^(x>>>16),0x7FEB352D)>>>0; x=Math.imul(x^(x>>>15),0x846CA68B)>>>0; x=(x^(x>>>16))>>>0; return x/4294967296; };
P.tire=function(r){ let acc=0; for(const e of P.TIRAGE){ acc+=e[1]/100; if(r<acc)return e[0]; } return 'grenade'; };
const FS={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},MS=new THREE.Matrix4(),VB=new THREE.Vector3(),VN=new THREE.Vector3();
/* les pouvoirs sont-ils allumés dans cette course ? Le serveur le dit au départ, le même oui ou non pour toute la salle */
P.actifs=function(){ return !!(MULTI.course&&MULTI.course.pouvoirs); };
/* POUVOIRS ÉTEINTS : trois fruits ordinaires aux places de la rangée (même hachage de la salle : les mêmes chez tous, sans toucher au flux seedé de la piste).
   La recette de ligneFruit (gameplay/ligne-parfaite.js) ; pris comme n'importe quel fruit (ramassage : 20 % de la jauge × la taille du fruit). */
P.semerNitro=function(ss){
  const z=runStats.zones|0,sq=Math.round(ss*10);
  for(let i=0;i<3;i++){
    const si=ss+i*P.K.SUITE; frameAt(si,FS);
    let n9=0; const fi=fruitPick(function(){ return P.h(z,sq,i+20+(n9++)*3); }),lv=fruitLeve(fi),lt=(P.h(z,sq,i+10)*2-1)*Math.max(2,ROAD_HALF-5),nid='n'+z+'.'+sq+'.'+i;
    if(P.prisN[nid]){ P.mes.nitro=(P.mes.nitro||0)+1; continue; } /* (44) déjà pris par un pilote qui roule devant, avant que ma piste ne soit bâtie */
    const L9=P.nitroF[nid]=[];
    for(const face of [1,-1]){
      const m=mkFruit(fi); m.position.copy(FS.p).addScaledVector(FS.b,lt).addScaledVector(FS.n,face>0?lv:-(THICK+lv));
      if(face<0)MS.makeBasis(VB.copy(FS.b).negate(),VN.copy(FS.n).negate(),FS.t); else MS.makeBasis(FS.b,FS.n,FS.t);
      m.quaternion.setFromRotationMatrix(MS); m.updateMatrix(); m.matrixAutoUpdate=false; scene.add(m);
      const pk9={s:si,lat:lt,face:face,nitro:true,fruit:fi,mesh:m,taken:false,ax:FS.n.clone().multiplyScalar(face),nid:nid}; L9.push(pk9); pickups.push(pk9);
    }
    P.mes.nitro=(P.mes.nitro||0)+1;
  }
};
P.semer=function(ss){
  if(!P.actifs()){ P.semerNitro(ss); return; }
  const z=runStats.zones|0,sq=Math.round(ss*10),ec=Math.max(4,Math.min(P.K.ECART,(ROAD_HALF-4)*.55)); let prec=null;
  /* (2026-12-12, Sacha : « les fruits, il faut pas qu'ils soient collés comme ça, c'est la même répartition que de base ») les 3 fruits ne sont plus côte à côte
     sur une ligne : ils se suivent à P.K.SUITE mètres, chacun à SA place en travers (hachage de la salle : la même chez tous). Le serveur admet 150 m d'écart. */
  for(let i=0;i<3;i++){
    const si=ss+i*P.K.SUITE; frameAt(si,FS);
    let k=P.tire(P.h(z,sq,i)); if(k===prec)k=P.TIRAGE[(P.TIRAGE.findIndex(function(e){ return e[0]===k; })+1)%P.TIRAGE.length][0];
    if(k==='v'&&LVL.cur&&LVL.cur.id==='canyon')k='n'; /* le canyon sans VITESSE ×2 (comme pwrPoids) */
    prec=k;
    const lt=(P.h(z,sq,i+10)*2-1)*Math.max(2,ROAD_HALF-5),id='z'+z+'.'+sq+'.'+i,mp=!!FR[k];
    if(mp&&P.pris[id])continue; /* déjà pris par un joueur qui roule devant, avant que ma piste ne soit bâtie */
    for(const face of [1,-1]){
      const m=mp?P.fruit(k):mkPower(k,face),lev9=m.userData.lev||2.1;
      m.position.copy(FS.p).addScaledVector(FS.b,lt).addScaledVector(FS.n,face>0?lev9:-(THICK+lev9));
      if(face<0&&m.userData.fruit)MS.makeBasis(VB.copy(FS.b).negate(),VN.copy(FS.n).negate(),FS.t); else MS.makeBasis(FS.b,FS.n,FS.t);
      m.quaternion.setFromRotationMatrix(MS); m.updateMatrix(); m.matrixAutoUpdate=false; scene.add(m);
      const pk={s:si,lat:lt,face:face,nitro:false,pow:k,mesh:m,taken:false,ax:FS.n.clone().multiplyScalar(face)};
      if(mp){ pk.mpf=true; pk.mid=id; let L9=P.fruits[id]; if(!L9||(face>0&&pickups.indexOf(L9[0])<0))L9=P.fruits[id]=[]; /* une piste rebâtie (le départ) : la liste d'avant est périmée */ L9.push(pk); }
      pickups.push(pk);
    }
    P.mes.semes++;
  }
};

/* ----- prendre, cacher ----- */
P.cacher=function(id){ P.pris[id]=1; const L=P.fruits[id]; if(!L)return; for(const p of L){ if(!p.taken){ p.taken=true; p.hk=0; scene.remove(p.mesh); } } };
P.prend=function(p){ /* (ramassage) ma caisse touche un fruit contre les autres : il disparaît chez moi, je le réclame */
  P.cacher(p.mid); P.mes.pris++;
  try{ if(!pnetCoupe('mpf.gerbe'))sparkBurst(sparkGold,p.mesh.position,8,8); }catch(e){} hap(10);
  P.reclamer(p.mid,p.pow,p.s,p.lat,p.face); /* la place du fruit lui-même (en vol, s et side ne suivent pas la caisse) */
};
P.reclamer=function(id,k,s9,l9,f9){ /* l9 : en travers, déjà dans le repère de la face f9 (comme p.lat d'un fruit : side*lat) */
  const o={t:'fruit',id:id,k:k};
  if(k==='pasteque'){ o.z=runStats.zones|0; o.s=Math.round((s9-P.K.FLAQUE_RECUL)*10)/10; o.lat=Math.round(l9*100)/100; o.face=f9<0?-1:1; }
  MULTI.dire(o);
};

/* ----- ce que dit le serveur ----- */
P.moi=function(){ return MULTI.moi&&MULTI.moi.id; };
P.vivant=function(){ return MULTI.on&&started&&!gameOver&&mode!=='boom'&&!MULTI._mortDite; };
P.autre=function(id){ return P.autres[id]||(P.autres[id]={bouclier:0,lent:0,tache:0,au:{}}); };
P.recu=function(m){
  if(!P.actifs())return; /* pouvoirs éteints : un joueur resté sur une vieille version ne touche personne */
  if(!MULTI.on||typeof m.k!=='string'||!FR[m.k])return;
  P.mes.recus++;
  if(typeof m.id==='string')P.cacher(m.id);
  const moi=P.moi(),k=m.k,de=m.de,C=Array.isArray(m.cibles)?m.cibles:[];
  if(de===moi)P.mien(k);
  if(k==='ananas'){ if(de!==moi)P.autre(de).bouclier=P.K.BOUCLIER_T; }
  else if(k==='grenade'){ P.onde(de); for(const c of C){ const id=Array.isArray(c)?c[0]:c; if(id===moi)P.subir('grenade',de,Array.isArray(c)?+c[1]||0:0); else{ P.vu(id,'grenade'); const X=MULTI.autres[id]; if(X&&X.bot)P.tombe(id,de); } } }
  else if(k==='pasteque')P.flaque(m);
  else if(k==='mure'||k==='durian'){ for(const c of C){ const id=Array.isArray(c)?c[0]:c; if(id===moi)P.subir(k,de,0); else if(k==='mure')P.autre(id).tache=P.K.MURE_T; else P.autre(id).lent=P.K.DURIAN_T; } }
  MULTI.appel('pouvoir',m);
};
P.pare=function(m){ /* un autre a usé son ananas */
  if(!MULTI.on||!P.actifs()||m.de===P.moi())return;
  const A=P.autre(m.de); A.bouclier=0; if(m.k==='mure')A.tache=0; if(m.k==='durian')A.lent=0;
  P.vu(m.de,'pare'); P.mes.pares++; MULTI.appel('pare',m);
};
/* LE FRUIT QUE J'AI PRIS (le serveur me l'a donné) : la prise se fait comme celle d'un fruit-pouvoir du solo (pwrPrend) — l'éclat aux couleurs du fruit, la gerbe,
   la secousse, le son ; le nom ne s'écrit qu'à l'ordinateur (showMsg / trickMsg, comme le solo) */
/* (12/12 soir, Sacha : « les pouvoirs, quand on ramasse des fruits, doivent être affichés plus clairement ») LA CARTE DU POUVOIR : au centre haut de l'écran,
   l'icône pixel du fruit, son nom et CE QU'IL FAIT en quelques mots — à l'ordinateur comme au téléphone (avant : le nom seul, et seulement à l'ordinateur).
   genre 'mien' (je l'ai pris, aux couleurs du fruit), 'subi' (on me l'a fait : rouge, avec le pseudo de celui qui l'a lancé), 'pare' (mon ananas a encaissé). */
P.EFFET={grenade:'TU REPOUSSES LES VOITURES AUTOUR',ananas:'BOUCLIER : LE PROCHAIN COUP EST PARÉ',pasteque:'FLAQUE GLISSANTE DERRIÈRE TOI',mure:'ÉCRAN TACHÉ CHEZ LES AUTRES',durian:'TOUS LES AUTRES RALENTISSENT'};
P.SUBI={grenade:'T\'A REPOUSSÉ',pasteque:'TU GLISSES SUR SA FLAQUE',mure:'A TACHÉ TON ÉCRAN',durian:'T\'A RALENTI'};
P.annonce=function(k,genre,de){
  try{
    if(HUD_CALME.on)return; const d=FR[k]||(genre==='pare'?FR.ananas:null); if(!d)return; /* 'pare' : aussi un CHOC encaissé (k = 'choc') */
    let n=P._ann; if(!n){ n=P._ann=document.createElement('div'); n.id='mpAnn'; n.setAttribute('aria-live','polite'); n.innerHTML='<i></i><span><b></b><em></em></span>'; document.body.appendChild(n); }
    const A=de!=null?MULTI.autres[de]:null,qui=A&&A.pseudo?String(A.pseudo):'';
    let titre=TR(d.n),ligne='';
    if(genre==='mien')ligne=TR(P.EFFET[k]);
    else if(genre==='pare'){ titre=TR('ANANAS'); ligne=TR('COUP PARÉ !'); }
    else{ titre=qui||TR(d.n); ligne=TR(P.SUBI[k]||'')+(qui?' · '+TR(d.n):''); }
    n.className=genre; n.style.setProperty('--mpc',genre==='subi'?'#ff4a5a':genre==='pare'?FR.ananas.col:d.col);
    n.firstChild.style.setProperty('--mpi','var(--pxi-'+(genre==='pare'?'mpfAnanas':d.px)+')');
    n.querySelector('b').textContent=titre.toUpperCase(); n.querySelector('em').textContent=ligne.toUpperCase();
    n.classList.remove('on'); void n.offsetWidth; n.classList.add('on');
    clearTimeout(P._annT); P._annT=setTimeout(function(){ n.classList.remove('on'); },2600);
    P.mes.annonces=(P.mes.annonces|0)+1; P._annDit=[k,genre,titre,ligne];
  }catch(e){}
};
P.mien=function(k){
  const d=FR[k],cal9=HUD_CALME.on; /* au HUD calme, la prise se fait sans rien montrer (comme pwrPrend) */
  P.annonce(k,'mien');
  try{ if(!SONV2)boostSnd(); pwrPrisSnd('mpf.'+k); }catch(e){}
  if(!cal9){ shake=Math.max(shake,.35); try{ flashEcran(d.fx); }catch(e){} }
  hap([14,40,24]);
  if(!cal9)try{ if(!pnetCoupe('mpf.gerbe'))sparkBurst(k==='mure'||k==='grenade'?sparkPink:sparkGold,carGroup.position,14,9); }catch(e){}
  if(k==='ananas')P.bouclier=P.K.BOUCLIER_T;
};
Object.assign(I18N,{'TU REPOUSSES LES VOITURES AUTOUR':'YOU PUSH NEARBY CARS AWAY','BOUCLIER : LE PROCHAIN COUP EST PARÉ':'SHIELD: NEXT HIT IS BLOCKED','FLAQUE GLISSANTE DERRIÈRE TOI':'SLIPPERY PUDDLE BEHIND YOU','ÉCRAN TACHÉ CHEZ LES AUTRES':'RIVALS\' SCREENS ARE STAINED','TOUS LES AUTRES RALENTISSENT':'EVERYONE ELSE SLOWS DOWN',
  'T\'A REPOUSSÉ':'PUSHED YOU','TU GLISSES SUR SA FLAQUE':'YOU SLIP ON THEIR PUDDLE','A TACHÉ TON ÉCRAN':'STAINED YOUR SCREEN','T\'A RALENTI':'SLOWED YOU DOWN','COUP PARÉ !':'HIT BLOCKED!'});
Object.assign(I18N,{"GRENADE":"POMEGRANATE","ANANAS":"PINEAPPLE","PASTÈQUE":"WATERMELON","MÛRE":"BLACKBERRY","DURIAN":"DURIAN"});
/* L'ANANAS ENCAISSE : vrai si le coup est paré (et l'ananas usé) */
P.encaisse=function(quoi){
  if(!(P.bouclier>0)||!P.vivant())return false;
  P.bouclier=0; P.mes.pares++;
  MULTI.dire({t:'pare',k:quoi});
  try{ sparkBurst(sparkGold,carGroup.position,22,14); flashEcran('rgba(255,210,58,.55)'); }catch(e){} shake=Math.max(shake,.25); hap([10,30,10]);
  P.annonce(quoi,'pare');
  P.eclats(carGroup.position);
  return true;
};
/* LE COUP REÇU */
P.subir=function(k,de,d){
  if(!P.vivant())return;
  if(P.encaisse(k))return;
  P.mes.coups++; P.annonce(k,'subi',de);
  if(k==='grenade'){
    let cote=0; const A=MULTI.autres[de];
    if(A&&A.aff){ frameAt(s,FS); const sg=side<0?-1:1,cp=carGroup.position; cote=((A.aff[0]-cp.x)*FS.b.x+(A.aff[1]-cp.y)*FS.b.y+(A.aff[2]-cp.z)*FS.b.z)*sg; }
    let sens=Math.abs(cote)<.3?(P.h(MULTI.course&&MULTI.course.t0|0,String(de).length,P.mes.coups)<.5?-1:1):(cote>0?-1:1); /* poussé à l'écart de celui qui l'a fait éclater */
    const f=P.K.ONDE_POUSSE*(1-.45*Math.min(1,Math.max(0,d)/P.K.ONDE_R));
    P.pousse=Math.max(-2*P.K.ONDE_POUSSE,Math.min(2*P.K.ONDE_POUSSE,P.pousse+sens*f));
    if(mode==='drive'){ vA*=P.K.ONDE_FREIN; if(hopY<=0){ hopY=.05; hopV=P.K.ONDE_SAUT; } }
    shake=Math.max(shake,.45); hap([30,20,40]); try{ flashEcran(FR.grenade.fx); sparkBurst(sparkPink,carGroup.position,16,12); }catch(e){}
  }
  else if(k==='durian'){ P.lentT=P.K.DURIAN_T; hap([20,40,20]); try{ flashEcran(FR.durian.fx); }catch(e){} }
  else if(k==='mure'){ P.tacher(); hap([24,30,12]); }
};

/* ----- ce qui se voit ----- */
P.caisseDe=function(id){ /* la caisse d'un joueur à l'écran (ma caisse, ou la forme d'un adversaire) */
  if(id===P.moi())return carGroup;
  const A=MULTI.autres[id]; return A&&A.maille&&A.maille.visible?A.maille:null;
};
P.onde=function(de){ /* l'anneau de grains qui court au sol depuis la caisse de celui qui a pris la grenade */
  const c=P.caisseDe(de); if(!c)return;
  const g=new THREE.Group(),au=P.aura(5,0,1,true); g.add(au); g.position.copy(c.position); g.quaternion.copy(c.quaternion); scene.add(g);
  P.ondes.push({g:g,m:au.material,t:0});
  try{ if(!pnetCoupe('mpf.gerbe'))sparkBurst(sparkPink,c.position,18,13); }catch(e){}
};
P.eclats=function(pos){ try{ if(!pnetCoupe('mpf.gerbe')){ sparkBurst(sparkGold,pos,18,12); } }catch(e){} };
P.vu=function(id,quoi){ /* ce qu'un autre subit, vu de chez moi */
  const c=P.caisseDe(id); if(!c)return;
  try{ if(quoi==='pare')P.eclats(c.position); else if(quoi==='grenade')sparkBurst(sparkPink,c.position,10,9); }catch(e){}
};

/* LA FLAQUE DE PASTÈQUE : une vraie flaque du jeu (OILS, la glisse de boucle-2-conduite.js : direction à 18 %, la caisse chasse), du jus au lieu de l'huile */
let JUS=null;
const jusMat=function(){
  if(!JUS)JUS={
    m:new THREE.MeshPhongMaterial({color:0x5a0814,shininess:320,specular:0xff9ab4,transparent:true,opacity:.92,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
    r:new THREE.MeshBasicMaterial({color:0xd8304e,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),
    k:new THREE.MeshBasicMaterial({color:0x140808,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),
    pg:new THREE.CircleGeometry(1,5)};
  return JUS;
};
P.flaque=function(m){
  const z=+m.z,s9=+m.s,l9=+m.lat,face=m.face<0?-1:1;
  if(!isFinite(s9)||!isFinite(l9)||z!==(runStats.zones|0)||s9<0||s9>L)return;
  const J=jusMat(),r9=P.K.FLAQUE_R; frameAt(s9,FS);
  const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(FS.b.clone(),FS.t.clone().negate().multiplyScalar(face),FS.n.clone().multiplyScalar(face)));
  const jm=J.m.clone(),rm=J.r.clone();
  const a=new THREE.Mesh(oilGeo,jm); a.scale.set(r9*1.35,r9,1); a.quaternion.copy(q); a.position.copy(FS.p).addScaledVector(FS.b,l9).addScaledVector(FS.n,face>0?.05:-THICK-.05);
  for(let i=0;i<6;i++){ const k=new THREE.Mesh(J.pg,J.k); k.scale.set(.07,.11,1); k.position.set(Math.cos(i*1.7)*.55,Math.sin(i*2.3)*.6,.01); k.rotation.z=i; a.add(k); }
  const b=new THREE.Mesh(oilGeo,rm); b.scale.set(r9*1.5,r9*1.12,1); b.quaternion.copy(q); b.position.copy(FS.p).addScaledVector(FS.b,l9).addScaledVector(FS.n,face>0?.04:-THICK-.04);
  scene.add(a); scene.add(b);
  const o={s:s9,lat:l9,r:r9,face:face,ms:[a,b],eau:true,mpf:true,face0:face,t:P.K.FLAQUE_T,z:z,mats:[jm,rm],id:String(m.id||''),vus:{}};
  o.de=m.de; OILS.push(o); P.flaques.push(o);
};
P.sansFlaque=function(o){ const i=OILS.indexOf(o); if(i>=0)OILS.splice(i,1); for(const m of o.ms)scene.remove(m); for(const m of o.mats)m.dispose(); o.t=0; };

/* UN BOT QUI TOMBE (2026-12-12, choix de la session des règles, note 21 : « une grenade ou une flaque qui touche un bot le fait tomber, éliminé "chute",
   comme un joueur » — sa course est enregistrée, il ne peut pas être seulement poussé). Sa forme part de côté, à l'écart de celui qui a fait éclater
   la grenade (ou de travers dans la flaque), en tournant, puis plonge ; le serveur l'élimine ~0,9 s plus tard et le cœur la cache. Posé après
   MULTI.montrer, qui replace la forme à chaque image. */
P.tombes={};
P.tombe=function(id,de,sens){
  if(P.tombes[id])return; const X=MULTI.autres[id]; if(!X||!X.maille)return;
  const c=de!=null?P.caisseDe(de):null,p=X.maille.position,dir=new THREE.Vector3();
  if(sens)dir.copy(sens); else if(c)dir.set(p.x-c.position.x,0,p.z-c.position.z); if(dir.lengthSq()<.01)dir.set(1,0,0);
  dir.normalize(); P.tombes[id]={t:0,dir:dir,q0:X.maille.quaternion.clone(),rot:(P.h(String(id).length,P.mes.recus,7)<.5?-1:1)};
  try{ if(!pnetCoupe('mpf.gerbe'))sparkBurst(sparkPink,p,12,10); }catch(e){}
};
const tombesImage=function(dt){
  for(const id in P.tombes){ const T=P.tombes[id],X=MULTI.autres[id];
    T.t+=dt; if(!X||!X.maille||T.t>3){ delete P.tombes[id]; continue; }
    const u=T.t,lat9=5*(1-Math.exp(-3*u)),bas=u>.3?6*(u-.3)*(u-.3):0;
    X.maille.position.addScaledVector(T.dir,lat9); X.maille.position.y-=bas;
    X.maille.quaternion.copy(T.q0); X.maille.rotateZ(T.rot*Math.min(1.4,u*2.2)); X.maille.rotateY(T.rot*u*1.5); } /* des angles comptés depuis le début : rien ne s'accumule d'une image à l'autre */
};
/* une flaque : un bot (sa forme à l'écran, au présent) qui roule dedans — je le dis au serveur, qui le fait tomber (une fois : le 1er qui le voit) */
const flaquesBots=function(){
  for(const o of P.flaques){ const c=o.ms[0].position;
    for(const id in MULTI.autres){ const X=MULTI.autres[id];
      if(!X.bot||!X.vivant||o.vus[id]||P.tombes[id]||!X.maille||!X.maille.visible||!X.tampon.length||X.tampon[X.tampon.length-1].e[0]!==o.z)continue;
      const q=X.maille.position,dx=q.x-c.x,dy=q.y-c.y,dz=q.z-c.z;
      if(dx*dx+dy*dy+dz*dz<(o.r+1.2)*(o.r+1.2)){ o.vus[id]=1; MULTI.dire({t:'glisse',id:id,f:o.id}); } } }
};
P.chute=function(m){ /* le serveur : ce bot est entré dans une flaque */
  if(!MULTI.on)return; const X=MULTI.autres[m.id]; if(!X)return;
  let sens=null; const o9=P.flaques.find(function(o){ return o.id===m.f; }); if(X.maille){ frameAt(Math.max(0,o9?o9.s:s),FS); sens=FS.b.clone().multiplyScalar(P.h(String(m.id).length,P.mes.recus,3)<.5?-1:1); }
  P.tombe(m.id,null,sens); MULTI.appel('chute',m);
};

/* LA MÛRE SUR L'ÉCRAN : une toile de ~100 px de large agrandie en gros pixels — des taches violettes cernées d'encre qui coulent */
let TC=null,TX=null,TACHES=[];
P.tacher=function(){
  if(!TC){ TC=document.createElement('canvas'); TC.id='mpfTache'; TC.setAttribute('aria-hidden','true'); document.body.appendChild(TC); TX=TC.getContext('2d'); }
  const W=100,H=Math.max(60,Math.min(260,Math.round(W*(window.innerHeight||700)/Math.max(1,window.innerWidth||400)))); TC.width=W; TC.height=H;
  TACHES=[]; const n=7+(P.mes.coups%3);
  for(let i=0;i<n;i++){ const r=function(){ return P.h(P.mes.coups,i,TACHES.length*7+Math.floor(performance.now()))%1; };
    TACHES.push({x:.1+.8*((i*.37+r())%1),y:.12+.62*((i*.53+r()*.7)%1),r:.09+.1*((i*.29+r())%1),ph:i*1.9,g:0,v:.03+.05*((i*.71)%1),n:2+(i%3)}); }
  P.tacheT=P.K.MURE_T; TC.classList.add('on');
};
/* ===== LA MÛRE AU PAS DE LA DA PIXEL (13/12/2026, petites pistes multi : « murelente », audit perf multi, piste 10) =====
   Au téléphone (ALLEGE), la toile de la mûre se redessine à 15 i/s (la coulure est lente : le temps passé s'additionne, rien ne se perd) et son opacité,
   arrondie au dixième, n'est écrite que quand elle change (avant : dessin 2D, texture renvoyée et restyle à chaque image). `?sans=murelente` : comme avant. */
const MURE_LENTE=!/[?&]sans=[^&]*murelente/.test(location.search); let mureAcc=0,mureOp='';
const tacheDessin=function(dt){
  if(!TC||!TX)return;
  if(!(P.tacheT>0)){ if(TC.classList.contains('on')){ TC.classList.remove('on'); TX.clearRect(0,0,TC.width,TC.height); } mureAcc=0; mureOp=''; return; }
  const lente=MURE_LENTE&&typeof ALLEGE!=='undefined'&&!!ALLEGE;
  if(lente){ mureAcc+=dt; if(mureAcc<1/15&&P.K.MURE_T-P.tacheT>.15)return; dt=mureAcc; mureAcc=0; }
  const W=TC.width,H=TC.height,age=P.K.MURE_T-P.tacheT,ent=Math.min(1,age/.14);
  TX.clearRect(0,0,W,H);
  { const op=lente?(Math.round(Math.min(1,P.tacheT/.8)*10)/10).toFixed(1):Math.min(1,P.tacheT/.8).toFixed(3); if(op!==mureOp){ mureOp=op; TC.style.opacity=op; } }
  for(const q of TACHES){ q.g+=q.v*dt;
    const X=q.x*W,Y=q.y*H,R=q.r*W*ent*(1+.08*Math.max(0,1-age*4));
    const blob=function(k,col){ TX.fillStyle=col; TX.beginPath(); for(let i=0;i<=18;i++){ const a=i/18*6.2832,rr=(R+k)*(.84+.22*Math.sin(a*5+q.ph)); TX.lineTo(X+Math.cos(a)*rr,Y+Math.sin(a)*rr); } TX.fill();
      for(let j=0;j<q.n;j++){ const dx=(j-(q.n-1)/2)*R*.55,Ld=R*(.5+.35*j)+q.g*H; TX.fillRect(Math.round(X+dx-R*.12-k),Math.round(Y),Math.round(R*.24+2*k),Math.round(Ld)); TX.beginPath(); TX.arc(X+dx,Y+Ld,R*.16+k,0,6.2832); TX.fill(); } };
    blob(1.2,'#1c0430'); blob(0,'#4a1270');
    TX.fillStyle='#6a2a9a'; TX.beginPath(); TX.arc(X-R*.18,Y-R*.18,R*.5,0,6.2832); TX.fill();
    TX.fillStyle='#b48ae0'; TX.fillRect(Math.round(X-R*.42),Math.round(Y-R*.42),Math.max(1,Math.round(R*.16)),Math.max(1,Math.round(R*.16))); }
};

/* LES BORDS DE L'ÉCRAN (comme #pwrFx) : or tant que l'ananas me garde, olive quand le durian me ralentit */
let BD=null,BDk='';
const bords=function(){
  const k=!P.vivant()?'':P.lentT>0?'L':P.bouclier>0?'A':'';
  if(k===BDk)return; BDk=k;
  if(!BD){ BD=document.createElement('div'); BD.id='mpfBord'; BD.setAttribute('aria-hidden','true'); document.body.appendChild(BD); }
  if(k==='A'){ BD.style.setProperty('--pf','rgba(255,210,58,.32)'); BD.style.setProperty('--pf2','rgba(255,176,0,.13)'); }
  if(k==='L'){ BD.style.setProperty('--pf','rgba(150,190,40,.42)'); BD.style.setProperty('--pf2','rgba(90,120,20,.2)'); }
  BD.classList.toggle('on',!!k);
};

/* LES AURAS SUR LES CAISSES : l'ananas (écailles), le durian (nuage), la mûre (encre) — un groupe par caisse et par état, calé à chaque image */
const AU={};
const auraCaisse=function(cle,c,kind,on){
  let a=AU[cle];
  if(!on||!c){ if(a&&a.g.visible)a.g.visible=false; return; }
  if(!a){ const g=new THREE.Group(); g.add(P.aura(kind,-1.1,kind===1?.68:.62)); scene.add(g); a=AU[cle]={g:g}; }
  a.g.visible=true; a.g.position.copy(c.position); a.g.quaternion.copy(c.quaternion); a.g.translateY(1.1);
};
const aurasVider=function(){ for(const c in AU){ scene.remove(AU[c].g); delete AU[c]; } };

/* ----- à chaque image d'une course ----- */
P.image=function(){
  const n=performance.now(),dt=Math.min(.05,Math.max(0,(n-P._imgA)/1000)); P._imgA=n;
  if(!MULTI.on)return;
  try{ P.guetteN(); }catch(e){}
  const marche=!paused&&!MULTI._retenue;
  const d9=marche?dt:0,vit=P.vivant();
  /* mes états */
  if(P.bouclier>0){ P.bouclier=Math.max(0,P.bouclier-d9); if(!vit)P.bouclier=0; }
  if(P.lentT>0){ P.lentT=Math.max(0,P.lentT-d9); if(!vit)P.lentT=0; }
  P.lentE+=((P.lentT>0?1:0)-P.lentE)*Math.min(1,d9*(P.lentT>0?8:5));
  if(P.tacheT>0){ P.tacheT=Math.max(0,P.tacheT-d9); if(!vit)P.tacheT=0; }
  if(P.pousse){ if(mode==='drive'&&marche&&!gameOver)lat+=P.pousse*d9; P.pousse*=Math.exp(-d9*P.K.ONDE_AMORTI); if(Math.abs(P.pousse)<.05)P.pousse=0; }
  /* les flaques : leur vie, et l'ananas qui en garde (cachée au test du jeu tant qu'il me garde : c'est lui qui l'encaisse) */
  for(let i=P.flaques.length-1;i>=0;i--){ const o=P.flaques[i];
    o.t-=d9; if(o.t<=0||o.z!==(runStats.zones|0)){ P.sansFlaque(o); P.flaques.splice(i,1); continue; }
    const al=Math.min(1,o.t); o.mats[0].opacity=.92*al; o.mats[1].opacity=.42*al;
    if(P.bouclier>0){ o.face=0;
      if(mode==='drive'&&o.face0===side&&Math.abs(s-o.s)<o.r+2&&Math.abs(lat-side*o.lat)<o.r+.6&&P.encaisse('pasteque')){ P.sansFlaque(o); P.flaques.splice(i,1); } }
    else{ o.face=o.face0; if(!o.dit&&mode==='drive'&&o.face0===side&&Math.abs(s-o.s)<o.r+1&&Math.abs(lat-side*o.lat)<o.r+.3&&P.vivant()){ o.dit=1; P.annonce('pasteque','subi',o.de!==P.moi()?o.de:null); } } }
  /* les ondes */
  for(let i=P.ondes.length-1;i>=0;i--){ const o=P.ondes[i]; o.t+=dt; o.m.uniforms.uA.value=Math.min(1,o.t/.6);
    if(o.t>.6){ scene.remove(o.g); o.m.dispose(); P.ondes.splice(i,1); } }
  /* les bots qui tombent, et ceux qui entrent dans une flaque */
  try{ tombesImage(dt); if(marche)flaquesBots(); }catch(e){}
  /* les états des autres */
  for(const id in P.autres){ const A=P.autres[id],X=MULTI.autres[id];
    if(X&&!X.vivant){ A.bouclier=A.lent=A.tache=0; }
    A.bouclier=Math.max(0,A.bouclier-d9); A.lent=Math.max(0,A.lent-d9); A.tache=Math.max(0,A.tache-d9);
    const c=P.caisseDe(id); auraCaisse(id+':A',c,1,A.bouclier>0); auraCaisse(id+':L',c,4,A.lent>0); auraCaisse(id+':M',c,3,A.tache>0); }
  /* sur ma caisse : les écailles de l'ananas seules (la mûre est sur l'écran, le durian aux bords) */
  auraCaisse('moi:A',carGroup,1,P.bouclier>0&&vit); /* le nuage du durian n'est PAS sur ma caisse : il couvrirait la route devant la caméra (les bords d'écran et la ligne du HUD le disent) */
  tacheDessin(d9); bords();
};

/* ----- LE HUD : les lignes des pouvoirs (boucle-6-hud.js), une pour l'ananas qui me garde, une pour le ralenti du durian ----- */
P.lignes=function(pwL,nPw){
  const ajoute=function(k,t,px,plq){ const r=pwL[nPw]||(pwL[nPw]=[0,0,0,0]); r[0]=k; r[1]=t; r[2]=px; r[3]=plq; nPw++; };
  if(P.bouclier>0)ajoute('A',P.bouclier,'mpfAnanas','ANANAS');
  if(P.lentT>0)ajoute('L',P.lentT,'mpfDurian','DURIAN');
  return nPw;
};
/* LE DURIAN dans l'avance (vitMult) : au sol seulement ; en vol la trajectoire n'est pas touchée */
P.lentK=function(){ const a9=(MULTI.ASPI&&MULTI.ASPI.on&&MULTI.aspK>0&&mode==='drive')?1+MULTI.ASPI.GAIN*MULTI.aspK:1; /* (13/12/2026, pistes SURVIVANT 42) l'aspiration (multi-coeur.js) passe par le même facteur que le durian */
  return a9*(mode==='drive'&&P.lentE>.001?1-(1-P.K.DURIAN_V)*P.lentE:1); };

/* ----- LES ICÔNES PIXEL (9 × 9, le dessin de PXI_G) et les fiches du HUD, posées à la 1re course ----- */
const ICO={
  mpfGrenade:'..#.#.#..|...###...|.#######.|##.######|#.#######|#########|#########|.#######.|..#####..',
  mpfAnanas:'...#.#...|..#.#.#..|...###...|..#####..|.#.#.#.#.|.##.#.##.|.#.#.#.#.|.##.#.##.|..#####..',
  mpfPasteque:'.........|#########|##.###.##|.#######.|.##.#.##.|..#####..|...###...|....#....|.........',
  mpfMure:'...#.#...|....#....|..##.##..|.#######.|##.###.##|#########|.##.#.##.|..#####..|...###...',
  mpfDurian:'#...#...#|.#.###.#.|..#####..|#########|.#######.|#########|..#####..|.#.###.#.|#...#...#'
};
P.preparer=function(){
  if(P._pret)return; P._pret=true;
  let css='',vars='';
  for(const k in ICO){ PXI_G[k]=ICO[k]; const rows=ICO[k].split('|'); let r='';
    for(let y=0;y<rows.length;y++)for(let x=0;x<rows[y].length;x++)if(rows[y][x]==='#')r+='<rect x="'+x+'" y="'+y+'" width="1" height="1"/>';
    vars+='--pxi-'+k+':url("data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9" shape-rendering="crispEdges">'+r+'</svg>')+'");';
    css+='.pxi-'+k+'{--pxi:var(--pxi-'+k+')}'; }
  try{ const st=document.createElement('style'); st.id='pxiCssMpf'; st.textContent=':root{'+vars+'}'+css; (document.head||document.body).appendChild(st); }catch(e){}
  const fiche=function(tint,t,px,plq){ return {tint:tint,t:t,px:px,plq:plq,hud:plq,icoDessine:function(){}}; };
  PWR_DEFS.A=fiche(FR.ananas.col,P.K.BOUCLIER_T,'mpfAnanas','ANANAS');
  PWR_DEFS.L=fiche(FR.durian.col,P.K.DURIAN_T,'mpfDurian','DURIAN');
};

/* ----- une course neuve, une course finie ----- */
/* ===== LES FRUITS DE NITRO SE PARTAGENT (13/12/2026, pistes SURVIVANT 44 : « le premier qui passe prend, on se dispute la trajectoire ») =====
   Pouvoirs éteints, chaque fruit de nitro a un id « n<piste>.<s×10>.<place> » (le même chez tous). Je le prends comme en solo (la nitro tout de suite, sans attendre
   le réseau) et je le dis au serveur (« fruitN ») ; le serveur garde le premier et le dit aux autres (« prisN ») : chez eux le fruit disparaît. Deux prises à la même
   image sont gardées toutes les deux (rare, et jamais injuste). Les bots ne prennent rien (leur course est enregistrée). */
P.nitroF={}; P.prisN={}; P.ditN={};
/* ===== LES FRUITS PRIS, SANS TOUT PARCOURIR (13/12/2026, petites pistes multi : « guettefruits », audit perf multi, piste 9) =====
   Avant : à chaque image, tous les fruits de nitro de la piste parcourus pour trouver, au plus, un fruit pris. Désormais le ramassage (gameplay/ramassage.js)
   range l'id du fruit pris (`nid`) dans P.filePrisN ; guetteN ne lit que cette petite file. `?sans=guettefruits` : le parcours d'avant. */
P.filePrisN=[];
const GUETTE_FILE=!/[?&]sans=[^&]*guettefruits/.test(location.search);
P.guetteN=function(){
  if(GUETTE_FILE){ const F=P.filePrisN; if(!F.length)return; if(P.actifs()){ F.length=0; return; }
    for(let i=0;i<F.length;i++){ const id=F[i]; if(P.ditN[id]||!P.nitroF[id])continue; P.ditN[id]=1; P.cacherN(id); MULTI.dire({t:'fruitN',id:id,z:runStats.zones|0}); P.mes.nitroPris=(P.mes.nitroPris|0)+1; }
    F.length=0; return; }
  if(P.actifs())return;
  for(const id in P.nitroF){ if(P.ditN[id])continue; const L=P.nitroF[id]; let pris=false; for(const p of L)if(p.taken&&!p.parN){ pris=true; break; }
    if(pris){ P.ditN[id]=1; P.cacherN(id); MULTI.dire({t:'fruitN',id:id,z:runStats.zones|0}); P.mes.nitroPris=(P.mes.nitroPris|0)+1; } }
};
P.cacherN=function(id,parN){ P.prisN[id]=1; const L=P.nitroF[id]; if(!L)return; for(const p of L){ if(!p.taken){ p.taken=true; p.parN=!!parN; p.hk=0; scene.remove(p.mesh); } } };
P.recuN=function(m){
  if(!MULTI.on||typeof m.id!=='string'||m.de===P.moi())return;
  /* sous mes yeux (à moins de 250 m sur ma face) : une petite gerbe à sa place, on voit qu'un autre l'a pris */
  try{ const L=P.nitroF[m.id],p0=L&&L.find(function(p){ return !p.taken&&p.face===side; }); if(p0&&p0.mesh&&Math.abs(p0.s-s)<250&&!pnetCoupe('mpf.gerbe'))sparkBurst(sparkBlue,p0.mesh.position,6,6); }catch(e){}
  P.ditN[m.id]=1; P.cacherN(m.id,true); P.mes.nitroVoles=(P.mes.nitroVoles|0)+1;
};
P.remise=function(){
  P.preparer(); try{ if(P._ann)P._ann.classList.remove('on'); }catch(e){}
  for(const o of P.flaques)P.sansFlaque(o); P.flaques.length=0;
  for(const o of P.ondes){ scene.remove(o.g); o.m.dispose(); } P.ondes.length=0;
  aurasVider();
  P.fruits={}; P.pris={}; P.nitroF={}; P.prisN={}; P.ditN={}; P.filePrisN.length=0; P.autres={}; P.tombes={}; P.bouclier=0; P.lentT=0; P.lentE=0; P.tacheT=0; P.pousse=0; TACHES=[];
  for(const k in P.mes)P.mes[k]=0;
  tacheDessin(0); bords();
};
P.vider=function(){ P.bouclier=0; P.lentT=0; P.lentE=0; P.tacheT=0; P.pousse=0; for(const o of P.flaques)P.sansFlaque(o); P.flaques.length=0; for(const o of P.ondes){ scene.remove(o.g); o.m.dispose(); } P.ondes.length=0; aurasVider(); tacheDessin(0); BDk='x'; bords(); };

/* L'ANANAS ENCAISSE AUSSI LES CHOCS ENTRE VOITURES (multi-chocs.js) : le choc reçu est rendu sans effet sur moi — l'autre, lui, rebondit */
if(MULTI.C&&typeof MULTI.C.recu==='function'){
  const choc0=MULTI.C.recu;
  MULTI.C.recu=function(m){
    const moi=P.moi(),touche=MULTI.C.on&&(m.a===moi||m.b===moi)&&P.bouclier>0&&P.vivant()&&mode==='drive'; /* en l'air, le choc ne fait rien : l'ananas reste */
    if(!touche)return choc0(m);
    const p0=MULTI.C.pousse,v0=vA,h0=hopY,hv0=hopV,ps0=psi,sl0=slipT,fr0=FREIN_L; const r=choc0(m); /* le choc joue en entier (compteurs, paire, l'écran des chocs)… */
    MULTI.C.pousse=p0; vA=v0; hopY=h0; hopV=hv0; psi=ps0; slipT=sl0; FREIN_L=fr0; P.encaisse('choc'); return r; /* …puis ma caisse est remise comme avant : poussée, élan, saut, cap, glisse, frein étalé */
  };
}

/* branché sur le cœur sans le modifier, comme les chocs */
const recu0=MULTI.recu,image0=MULTI.image,arret0=MULTI.arreter;
MULTI.recu=function(m){
  if(m.t==='pouvoir'){ try{ P.recu(m); }catch(e){ console.warn('MULTI.P.recu',e); } return; }
  if(m.t==='pare'){ try{ P.pare(m); }catch(e){ console.warn('MULTI.P.pare',e); } return; }
  if(m.t==='chute'){ try{ P.chute(m); }catch(e){ console.warn('MULTI.P.chute',e); } return; }
  if(m.t==='prisN'){ try{ P.recuN(m); }catch(e){ console.warn('MULTI.P.recuN',e); } return; }
  if(m.t==='depart')try{ P.remise(); }catch(e){ console.warn('MULTI.P.remise',e); }
  return recu0(m);
};
MULTI.image=function(){ image0(); try{ P.image(); }catch(e){ console.warn('MULTI.P.image',e); } };
MULTI.arreter=function(){ try{ P.vider(); }catch(e){} return arret0.apply(this,arguments); };

window.dbgAnnonce=function(k,genre,de){ P.preparer(); P.annonce(k||'grenade',genre||'mien',de); return P._annDit; }; /* banc : la carte du pouvoir sans courir */
window.dbgPouvoirs=function(){
  const a={}; for(const id in P.autres){ const A=P.autres[id]; a[id]={bouclier:+A.bouclier.toFixed(1),lent:+A.lent.toFixed(1),tache:+A.tache.toFixed(1)}; }
  let devant=0,f=0; for(const p of pickups)if(p.mpf&&p.face===1&&!p.taken){ f++; if(p.s>s&&p.s<s+600)devant++; }
  return {bouclier:+P.bouclier.toFixed(2),lent:+P.lentT.toFixed(2),lentK:+P.lentK().toFixed(3),tache:+P.tacheT.toFixed(2),pousse:+P.pousse.toFixed(2),flaques:P.flaques.length,
    fruits:f,devant:devant,mes:Object.assign({},P.mes),autres:a,lat:+lat.toFixed(2),slipT:+slipT.toFixed(2),kmh:Math.round(vKmh())};
};
/* (banc) prendre un fruit fictif `k` — `o.s`, `o.lat` : la place de la flaque d'une pastèque (sinon derrière ma caisse) */
window.dbgPouvoir=function(k,o){
  if(!FR[k]||!MULTI.on)return false; o=o||{};
  const id='dbg.'+(P.moi()||'x')+'.'+(++P._dbg);
  if(k==='pasteque'&&o.s!=null){ MULTI.dire({t:'fruit',id:id,k:k,z:runStats.zones|0,s:+o.s,lat:+(o.lat||0),face:side<0?-1:1}); return id; }
  P.reclamer(id,k,s,side*lat,side); return id;
};
/* (banc) la photo d'un fruit contre les autres, en situation (comme dbgPwrPhoto) */
window.dbgMpfPhoto=function(k,t,dist,haut){
  if(!FR[k])return null;
  if(window.__mpp){ scene.remove(window.__mpp); window.__mpp=null; }
  if(started&&!gameOver&&!paused)togglePause();
  const sp=s+20; frameAt(sp,FS); MS.makeBasis(FS.b,FS.n,FS.t);
  const m=P.fruit(k),lev9=m.userData.lev; m.position.copy(FS.p).addScaledVector(FS.n,lev9); m.quaternion.setFromRotationMatrix(MS); m.updateMatrixWorld(true); scene.add(m); window.__mpp=m;
  FAURAU.uT.value=t||0;
  camera.position.copy(FS.p).addScaledVector(FS.t,-(dist||14)).addScaledVector(FS.n,haut||4.5).addScaledVector(FS.b,2.5);
  camera.lookAt(FS.p.x+FS.n.x*3,FS.p.y+FS.n.y*3,FS.p.z+FS.n.z*3); camera.updateMatrixWorld();
  if(POST_ON&&composer)composer.render(); else renderer.render(scene,camera);
  return renderer.domElement.toDataURL('image/png');
};
})();
