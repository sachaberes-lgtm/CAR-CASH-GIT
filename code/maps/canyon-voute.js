/* ===== LA VOÛTE (2026-11-13, Sacha : « la route pourrait être torsadée et longer les parois des canyons par moments, jouer sur le côté sans dessus dessous ») =====
   Le relief du canyon est un TERRAIN (une hauteur par point) : il ne sait pas faire un plafond. La route ne peut donc passer à l'envers que dans une STRUCTURE — un TUBE de grès cuit autour d'elle,
   comme la mine, l'arche ou le tunnel d'arrivée. Ici le tube TOURNE AVEC LA DALLE : sa section (un rectangle arrondi, une super-ellipse de 44 m de demi-largeur et 26 m de demi-hauteur, son fond à 2 m
   sous la surface de la route) est fixe dans le repère de la route — quand la dalle fait un tour complet (cyVouBank : 0 → 360°, 10 s de route), le tube tourne autour d'elle : on roule sur le fond,
   sur une paroi, au plafond, sur l'autre paroi, et de nouveau sur le fond. Le chemin, lui, reste droit (c'est le « coucher de la dalle » : la route ne dérive pas).
   · `cyVoute([s0, s1])` bâtit le maillage (cuit, sans éclairage : couleurs de sommet — le dedans est sombre, les deux bouches éclairées, le dehors au soleil) : une peau intérieure, une peau
     extérieure à 14 m, un anneau de façade à chaque bout. Il se pose dans CY.grp (libéré avec le reste) et se relit dans CY.vouT = {s0, s1}.
   · `cyVouteHeurt(p, V)` : en vol, la roche tue — un point dont la section (g > 1) sort du creux sans sortir de la coque (g < 5,5). Les deux bouches sont ouvertes (rien à s < s0 ni à s > s1).
   · le gabarit `tonneau` de cyBatitG écarte le relief (parois à 170 m, rivière à 120 m) et coupe le plan de roche des murs (S.mu = 0) ; `?sans=canyonvoute` retire la pièce.
   Console : `dbgCanyonVoute()` (où, combien) · `dbgCanyonVoute('test')` (les points de la section contre le creux) · `dbgCanyonVoute('vue', k)` (une photo de l'intérieur, au tiers k/4 du tube). */
const CY_VOU={A:44,B:26,hc:20,p:4,ep:14,R:40,G2:5.5,m:null};
/* (2026-11-15, le vérificateur : « le tube rouge saturé, une zigzag noire du haut de l'image jusqu'à la route » — g1 soir s6000, g4 pluie s6000) REPRODUIT : depuis la première passe, le tube
   prenait le CARRÉ des strates (l'albédo du relief) mais pas ses deux planchers : un lit sombre (lie-de-vin, ardoise) au carré tombait vers 0,01 et sortait noir sur toute la hauteur,
   et les lits clairs, au carré sans plancher de vert et de bleu, sortaient rouge pur (violet vif sous la pluie). Le tube reprend les planchers de la roche (cyFS) : vert ≥ 0,5 et bleu
   ≥ 0,42 × la luminance, puis les lits sombres relevés (pow(0,42/L, 0,75), comme l'ombre de la roche) et un plancher de luminance (0,15) : l'étalonnage écrase au noir tout
   canal sous ~0,09, et la lumière du tube (cyVouLum, 0,4-0,6) × la bouche (~0,5) y menait les lits sombres. Le carré lui-même était de trop : la roche le compense par son
   soleil et son rebond, que le tube (sans éclairage, à l'ombre) n'a pas → exposant 1,15, saturation 0,62. ESSAYÉ en photo (g1 soir et g4 pluie s6000, g11 nuit et orage
   s10150/10250) : carré + planchers → la zigzag reste noire ; exposant 1 → plus de noir mais rouge vif ; 1,15/0,62 → brun-rouge et violet de la roche, la nuit violet sombre
   lisible (ni beige ni noir). Aucun coût : les couleurs sont cuites une fois au tirage. `?sans=cyvoualb` = le tube de la première passe. */
const CY_VOUALB=!/[?&]sans=([^&]*,)?cyvoualb(,|&|$)/.test(location.search);
/* (2026-11-16, Sacha : « la map canyon est assez buggée, surtout au niveau des parois et des tunnels ») LE TUBE SANS FISSURE NI APLAT. REPRODUIT (soir, graines 1, 3 et 5, à l'entrée de
   chaque tunnel) : une zigzag sombre en V courait du plafond jusqu'au bout du tube, et les deux bouches sortaient en aplat saumon pâle (« un autocollant »). Les causes :
   · le tube lit les strates à la HAUTEUR de chaque case ; à l'entrée la dalle est couchée à 85°, le creux s'étend donc sur ~90 m de haut et coupe un lit mince lie-de-vin le long de
     deux lignes qui fuient vers le bout du tube — la zigzag. ESSAYÉ d'abord : les strates lissées sur ±16 m à la hauteur de chaque case → la zigzag s'adoucit mais reste (la zone
     sombre est plus large). Le DEDANS lit maintenant la strate de son ANNEAU (à la hauteur de la route, lissée sur ±16 m) : le grès change de teinte le long du tube, en anneaux qui
     se lisent dans la vitesse, et plus aucun lit ne fuit vers le bout ; le dehors et la lèvre gardent les strates de la falaise (ils se voient contre elle) ;
   · aux bouches la lumière du jour (1,05 à 1,37 × l'albédo au soir) rendait le dedans PLUS clair que la roche du dehors, et elle était plafonnée canal par canal : le rouge saturait
     à 1, puis le vert, et toutes les cases tombaient sur le même saumon. Le jour des bouches passe de 0,70 à 0,40 (la lueur de la sortie de 0,30 à 0,22, sa couleur mêlée à 28 % au
     lieu de 50 %), et le haut est comprimé d'un même facteur sur les trois canaux (la teinte et la nuance des cases restent). Aucun coût : les couleurs sont cuites une fois au
     tirage. `?sans=cyvoulisse` = le tube d'avant. */
const CY_VOULISSE=!/[?&]sans=([^&]*,)?cyvoulisse(,|&|$)/.test(location.search);
/* (2026-11-15, le critique du tour 1 : « des programmes de shader en plus, non attribués ») ATTRIBUÉ : clés de programme comparées une à une à v1596 (g6 soir ordi, g12 orage
   téléphone, g11 nuit) ; le seul programme propre au canyon en plus était celui du tube (`customProgramCacheKey` « cyVouIn » : la lumière du dedans = celle du dehors + aIn ×
   le filet de phares). Les autres écarts (Phong, Lambert, Sprite des étiquettes de pouvoirs…) changent d'un passage à l'autre, des deux côtés : l'état de la page, pas la carte.
   TROUVÉ en le retirant : depuis le passage de `aIn` en Uint8 normalisé (passe 2), le dedans valait 1/255 et non 1 — le filet de phares du dedans était déjà ÉTEINT (photos :
   deux passages du programme cyVouIn identiques entre eux, et identiques au tube sans programme). Le programme ne servait donc plus à rien : le tube reprend la matière blanche à
   couleurs de v1596 (son programme est déjà celui d'autres objets) — même image, 0 programme et 0 appel en plus, l'attribut aIn en moins (1 octet par sommet, ~66 Ko à g11).
   `?cyvouin=1` : le filet de phares du dedans d'origine (reprise 2), CUIT dans les couleurs du dedans par météo (il ne bouge pas pendant une course : LVL.nuit et le soleil de
   l'heure ; seul le « boom » l'éteint), MESURÉ à g11 s10150 (1 + 0,03 × uPhC / la lumière du tube) : le dedans de nuit +27 %, plus clair — une affaire de DA, à juger par Sacha.
   `?sans=cyvouin1` = le programme cyVouIn (avec son aIn à 1/255). */
const CY_VOUIN1=!/[?&]sans=([^&]*,)?cyvouin1(,|&|$)/.test(location.search),CY_VOUIN=/[?&]cyvouin=1\b/.test(location.search)?{nuit:[1.268,1.265,1.167],orage:[1.090,1.060,1.029],pluie:[1.028,1.022,1.014]}:{};
/* (2026-11-14, Sacha : « canyon est très buggé dans les textures ») LE TUBE SUIT LA LUMIÈRE. MESURÉ (graine 11, nuit et orage) : la bouche et la lèvre sortaient crème et jaune, comme en
   plein jour, contre une roche presque noire — la matière est sans éclairage, ses couleurs cuites prenaient l'octet des strates SANS le carré que fait le relief (bien plus pâle), le
   « dehors au soleil » était cuit à 0,70-1, et aucune météo n'entrait dans le calcul. Les sommets portent maintenant l'ALBÉDO du relief (le carré, la saturation ×1,32, le plancher de
   vert et de bleu : cyFS) × l'occlusion cuite (le dedans sombre, les bouches claires), et `material.color` porte la LUMIÈRE de l'heure, posée chaque image par canyonTick (soleil,
   ciel, sol, un peu des phares) : aucun programme en plus. Le DEDANS a sa matière à lui (le même programme, un appel de dessin de plus par tube) : la lumière du dehors, un fond qui ne
   s'éteint pas, et les phares la nuit et sous l'orage — sinon il tombait au noir. La couleur est un peu moins saturée que la paroi au soleil (0,86 autour de la luminance) : le tube
   est presque toujours à l'ombre, où le relief tire vers l'ardoise. Le damier du dedans (±15 % de hasard par facette, une rangée sur deux à 0,78) se lisait comme une texture
   manquante : ±8 %, rangées à 0,88. `?sans=cytex` = le tube d'avant. */
/* (2026-11-14, reprise après les vérificateurs : « la bouche du tube reste beige clair la nuit ») MESURÉ (graine 11, s 10150) : la lumière du tube valait 0,34/0,37/0,52 la nuit
   (dedans 0,47/0,50/0,66) contre 0,60/0,44/0,48 au soir — la nuit presque aussi claire que le soir. Les coupables : le fond fixe de 0,08 et les PHARES (uPhC ≈ 2,2 la nuit,
   ×0,04 dehors, ×0,10 dedans : la moitié de la lumière), alors que la roche ne les reçoit que dans leur cône. La lumière suit maintenant l'OMBRE de la roche (cyFS : le ciel
   et le sol, le plancher soleil/ciel/rebond) plus une part de soleil, sans fond fixe, et un filet de phares. Au soir elle ne bouge presque pas ; la nuit elle tombe de ~40 %.
   Le tube d'avant la V3 (?sans=canyonv3 : couleurs non cuites au carré) garde sa matière blanche. */
function cyVouLum(U){const m=CY_VOU.m;if(!m||!CY_TEX||!CY_V3.on)return;const S=U.uSunC.value,K=U.uSky.value,G=U.uGnd.value,P=U.uPhC.value,B=U.uBnc.value;
  const r=(G.r*.4+K.r*.6)*.9+S.r*.30+K.r*.22+B.r*.18+P.r*.015,g=(G.g*.4+K.g*.6)*.9+S.g*.30+K.g*.22+B.g*.18+P.g*.015,b=(G.b*.4+K.b*.6)*.9+S.b*.30+K.b*.22+B.b*.18+P.b*.015;
  m.color.setRGB(r,g,b);CY_VOU.uPhI.value.setRGB(P.r*.03,P.g*.03,P.b*.03);}
/* (2026-11-14, l'optimisation du canyon : le dedans avait sa matière, UN APPEL DE DESSIN DE PLUS par tube, au-dessus du budget de Sacha) UN SEUL MAILLAGE, UNE SEULE MATIÈRE : chaque sommet
   porte `aIn` (1 au dedans) et la lumière du dedans = celle du dehors + aIn × le filet de phares (uPhI) — la même couleur qu'avec deux matières, en un appel. */
CY_VOU.uPhI={value:new THREE.Color(0,0,0)};
function cyVouMat(){if(CY_VOU.m)return CY_VOU.m;const m=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:true});m.dispose=function(){};CY_VOU.m=m;
  if(CY_TEX&&CY_V3.on&&!CY_VOUIN1){m.onBeforeCompile=function(sh){const a='vec4 diffuseColor = vec4( diffuse, opacity );';if(sh.fragmentShader.split(a).length!==2){console.warn('canyon : tube, ancre absente');return;}
    sh.uniforms.uPhI=CY_VOU.uPhI;sh.vertexShader='attribute float aIn;\nvarying float vIn;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n\tvIn=aIn;');
    sh.fragmentShader='uniform vec3 uPhI;\nvarying float vIn;\n'+sh.fragmentShader.split(a).join('vec4 diffuseColor = vec4( diffuse+uPhI*vIn, opacity );');};m.customProgramCacheKey=function(){return 'cyVouIn';};}
  return m;}
/* la section du creux : g(lat, up) ≤ 1 dedans (lat : en travers, up : le long de la normale de la dalle, 0 = la surface de la route) */
function cyVouG(lat,up){const V=CY_VOU;return Math.pow(Math.abs(lat)/V.A,V.p)+Math.pow(Math.abs(up-V.hc)/V.B,V.p);}
/* ===== LE TUBE DANS LA MÊME ROCHE QUE LES PAROIS (2026-12-24, Sacha : « il y a des transparences sur le tunnel, une mauvaise connexion entre le tunnel et le reste des parois, ça se voit
   que c'est pas la même texture, et dans le tunnel la route passe à travers ») =====
   REPRODUIT (graines 1, 3 et 6, la caméra du jeu). Trois causes :
   · LA MATIÈRE : le tube était en couleurs de sommet, une teinte unie par facette, devant des falaises aux strates, au grain et à la lumière calculés au pixel. Il prend la matière des
     autres ouvrages (cyMonuMats().r = le shader du relief, cyFS) avec une ombre cuite par sommet (aOc : 1 au jour, ~0,3 au fond) ;
   · LE VIDE : la collerette s'arrêtait à 70 m de l'axe et les parois commencent à 72 m : on voyait le fond de la gorge entre les deux. Elle devient un FRONT de roche jusqu'à ~165 m,
     pris dans les parois et dans le bouchon ;
   · LE SOL : la section passait SOUS la dalle (−4,9 m au bord, quand le dessous de la dalle est à −5,2 m depuis qu'elle a épaissi le 15/10) : la dalle perçait la roche, et rien ne
     séparait la route du mur. La roche arrive maintenant au ras de la route par une BANQUETTE (35 cm plus bas, de la dalle au pied du mur, sombre au contact), et le dessous,
     invisible, n'est plus dessiné.
   Les parois du dedans ondulent (0 à 3 m, toujours vers l'extérieur : le passage ne se resserre jamais). Au volant on frotte au bord, comme dans les Étroits, la mine et le tunnel
   d'arrivée (cyTubeIci → cyCouloirIci) : on ne tombe plus entre la route et la roche. `?sans=cyvouroche` = le tube d'avant. */
const CY_VOUROC=!/[?&]sans=([^&]*,)?cyvouroche(,|&|$)/.test(location.search);
function cyTubeIci(){const T=CY.vouT;if(!T||!CY_VOUROC||!CY_TEX||!CY_V3.on)return false;for(let k=0;k<T.length;k++)if(s>=T[k].s0&&s<=T[k].s1)return true;return false;}
function cyVouteRoche(iv){
  const V=CY_VOU,len=iv[1]-iv[0];if(!(len>60)||!CY.grp)return null;
  const F9={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},step=Math.max(8,len/170),n=Math.ceil(len/step),P=[],O=[],I=[],SOL=-.35;
  const hsh=(i,k)=>{const x=Math.sin(i*12.9898+k*78.233)*43758.5453;return x-Math.floor(x);};
  /* LA SECTION, par angles : deux points cachés dans la dalle, la banquette (27 → 39 m), le pied arrondi, le mur, la clé ; puis l'autre côté. `om` : l'ombre de contact */
  const DEMI=[[-90,1],[-68,1],[-51.6,.46],[-48,.84],[-44.4,.92],[-41.4,.56],[-36,.80],[-28,.95],[-19,1],[-9,1],[0,1],[9,1],[18,1],[27,1],[36,.98],[45,.96],[54,.94],[64,.92],[76,.91],[90,.9]];
  const ANG=DEMI.concat(DEMI.slice(1,-1).reverse().map(a=>[180-a[0],a[1]])),R=ANG.length,ray=ANG.map(q=>{const a=q[0]*Math.PI/180,c=Math.cos(a),s9=Math.sin(a),m=1/Math.pow(Math.pow(Math.abs(c),V.p)+Math.pow(Math.abs(s9),V.p),1/V.p);
    const u0=V.hc+V.B*m*s9,sol=u0<SOL+.01;return {c:c*m,s:s9*m,om:q[1],f:sol?(V.hc-SOL)/(V.B*m*-s9):1,sol:sol,cache:q[0]<-60||q[0]>240,coin:Math.abs(q[0]+41.4)<.1||Math.abs(q[0]-221.4)<.1};});
  const vtx=(lat,up,fw,oc)=>{P.push(F9.p.x+F9.b.x*lat+F9.n.x*up+F9.t.x*fw,F9.p.y+F9.b.y*lat+F9.n.y*up+F9.t.y*fw,F9.p.z+F9.b.z*lat+F9.n.z*up+F9.t.z*fw);O.push(Math.max(0,Math.min(255,Math.round(oc*255))));};
  /* un point du creux : la banquette (presque plate), ou le mur poussé vers l'extérieur par un relief lent de deux tailles */
  const creux=(i,k,oc)=>{const y=ray[k],s9=len*i/n;if(y.sol){vtx(V.A*y.c*y.f,y.cache?SOL-1.2:SOL+(y.coin?.75:.22*(hsh(i,k)-.5)),0,oc*y.om);return;}
    const e=3*Math.min(1,Math.max(0,1.7*cyNz(s9/900+.13,k/R+.37,1)-.35))+1.2*cyNz(s9/260,k/R*2+.71,2);vtx((V.A+e)*y.c,V.hc+(V.B+(y.s>0?e:0))*y.s,0,oc*y.om);};
  const bande=(b0,b1,inv,dedans)=>{for(let k=0;k<R;k++){const k1=(k+1)%R;if(dedans&&(ray[k].cache||ray[k1].cache))continue;if(inv)I.push(b0+k,b0+k1,b1+k,b0+k1,b1+k1,b1+k);else I.push(b0+k,b1+k,b0+k1,b0+k1,b1+k,b1+k1);}};
  for(let i=0;i<=n;i++){frameAt(iv[0]+len*i/n,F9);const d0=len*i/n,jour=Math.exp(-Math.min(d0,len-d0)/60),an=.5+.5*Math.sin(d0*6.2832/72),oc=.26+.62*jour+.10*an;
    for(let k=0;k<R;k++)creux(i,k,oc*(.93+.14*hsh(i>>1,k>>1)));if(i)bande((i-1)*R,i*R,false,true);}
  /* LE FRONT : de la lèvre du creux aux parois (et, dessous, de la dalle au bas de la gorge). Un linteau plus épais en haut, puis la roche recule et s'enfonce dans la montagne */
  const U=CY_JONC?[[4,2],[11,6],[20,8],[31,11],[45,12],[62,11],[84,-10],[118,-58]]:[[4,2],[11,6],[20,8],[31,7],[45,2],[60,-6],[84,-24],[118,-58]]; /* (25/12/2026) le front reste DEVANT la face du bouchon jusqu'à 110 m de l'axe : il plongeait derrière elle à ~95 m, juste où le bouchon s'arrête, et sa tranche (tournée vers le bas, noire) dessinait une fissure verticale à côté de la bouche */ /* les deux dernières rangées filent en arrière, dans la montagne : là où la gorge est plus large, une fente laissait voir le plateau derrière (graine 1, s 5760) */
  for(const e of [0,1]){const i9=e?n:0,sg=e?1:-1;frameAt(iv[0]+len*i9/n,F9);let b0=P.length/3;for(let k=0;k<R;k++)creux(i9,k,.86);
    for(let r=0;r<U.length;r++){const b1=P.length/3,x=U[r];for(let k=0;k<R;k++){const y=ray[k],w=Math.min(1,r/2),j=(cyNz(k/R+e*.31,r*.17+.2,1)-.5)*(3+2.2*r),jf=(cyNz(k/R*2+e*.47,r*.23+.6,2)-.5)*(3+2.6*(CY_JONC&&r>1&&r<6?1.5:r)),up=y.s>.35?10*(y.s-.35)*w:0,d=x[0]+up+j*w;
        vtx((V.A+3+d)*y.c,V.hc+(V.B+3+d)*y.s,sg*(x[1]+jf*w),Math.min(1,.86+.05*r));}
      bande(b0,b1,!e,false);b0=b1;}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals(); /* les normales : vers l'axe au dedans, vers celui qui arrive sur le front */
  g.setAttribute('aOc',new THREE.BufferAttribute(new Uint8Array(O),1,true));g.computeBoundingSphere();const tri=I.length/3;
  if(typeof memLibere==='function')memLibere(g);
  const m=new THREE.Mesh(g,cyMonuMats().r);m.name='tube';m.userData.jeter=1;m.userData.abri=[iv[0],iv[1]];m.matrixAutoUpdate=false;m.updateMatrix();CY.grp.add(m);
  return {s0:iv[0],s1:iv[1],tri:tri};}
/* (V3, la supervision après les photos : « la bouche ressemble à un autocollant flou… l'intérieur est un flou olive et gris ») LE TUBE EN ROCHE : des FACETTES (une couleur par
   case : les gros pixels des parois), la couleur des STRATES à la hauteur de chaque case, des ANNEAUX (deux rangées sur quatre plus sombres : la vitesse et le sens du roulis
   se lisent), une LUEUR chaude qui monte vers la sortie (le soleil y entre), et à chaque bouche une LÈVRE de roche en relief — un collier déchiqueté qui déborde de la façade,
   plus épais en haut (le linteau), dans l'ombre vers le dedans. Une seule matière, sans lumière : les couleurs sont cuites. */
function cyVouteV3(iv){if(CY_VOUROC&&CY_TEX)return cyVouteRoche(iv);
  const V=CY_VOU,len=iv[1]-iv[0];if(!(len>60)||!CY.grp)return null;
  const F9={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},step=Math.max(9,len/220),n=Math.ceil(len/step),R=V.R,P=[],C=[],st=[0,0,0],TW=[1,.80,.50];
  const hsh=(i,k)=>{const x=Math.sin(i*12.9898+k*78.233)*43758.5453;return x-Math.floor(x);};
  const ray=[];for(let k=0;k<R;k++){const a=2*Math.PI*k/R,c=Math.cos(a),s=Math.sin(a);ray.push([c,s,1/Math.pow(Math.pow(Math.abs(c),V.p)+Math.pow(Math.abs(s),V.p),1/V.p)]);}
  const pt=(lat,up,fw)=>[F9.p.x+F9.b.x*lat+F9.n.x*up+F9.t.x*fw,F9.p.y+F9.b.y*lat+F9.n.y*up+F9.t.y*fw,F9.p.z+F9.b.z*lat+F9.n.z*up+F9.t.z*fw];
  const anneau=(i,m)=>{frameAt(iv[0]+len*i/n,F9);const o=[];for(let k=0;k<R;k++){const ry=ray[k],j=m?(hsh(i*.37+1,k*1.3)-.5)*5:0,A=V.A+m*V.ep+j,B=V.B+m*V.ep+j;o.push(pt(A*ry[2]*ry[0],V.hc+B*ry[2]*ry[1],0));}return o;};
  const KIN=CY_TEX&&CY_VOUIN1?(CY_VOUIN[LVL.cur&&LVL.cur.meteo]||null):null; /* le rapport dedans/dehors cuit (voir CY_VOUIN) */
  const AI=[],quad=(a,b,c,d,col,dd)=>{if(dd&&KIN)col=[Math.min(1,col[0]*KIN[0]),Math.min(1,col[1]*KIN[1]),Math.min(1,col[2]*KIN[2])];P.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],a[0],a[1],a[2],c[0],c[1],c[2],d[0],d[1],d[2]);for(let q=0;q<6;q++){C.push(col[0],col[1],col[2]);AI.push(dd?1:0);}}; /* dd : une face du DEDANS (sa lumière : aIn) */
  const met9=LVL.cur&&LVL.cur.meteo,JR=CY_TEX?(T2_JOUR[met9]!=null?T2_JOUR[met9]:.8):1; /* le jour qui entre par les bouches, selon l'heure (cuit, comme le tunnel d'arrivée) : la nuit, une bouche n'est pas plus claire que le fond */
  const TX=CY_TEX,LI=TX&&CY_VOULISSE,K0=TX?.55:.20,H0=TX?.92:.84,H1=TX?.16:.3,WK=TX?(LI?.28:.5):1,BD=TX?.88:.78,TL=[.85,.62,.40];
  const AL=CY_VOUALB,SA=AL?.62:.86,EX=AL?1.15:2,KL=.68,LF=.15;
  const st2=[0,0,0],strate=LI?y=>{st[0]=st[1]=st[2]=0;let sw=0;for(let q=-4;q<=4;q++){const w9=5-Math.abs(q);cyT2Strate(y+q*4,st2);st[0]+=st2[0]*w9;st[1]+=st2[1]*w9;st[2]+=st2[2]*w9;sw+=w9;}st[0]/=sw;st[1]/=sw;st[2]/=sw;return st;}:y=>cyT2Strate(y,st); /* LI : les strates lissées sur ±16 m (voir CY_VOULISSE) */
  const doux=LI?o=>{const m=Math.max(o[0],o[1],o[2]);if(m>.86){const k=(.86+.14*(1-Math.exp(-(m-.86)/.14)))/m;o[0]*=k;o[1]*=k;o[2]*=k;}return o;}:o=>o; /* LI : le haut des bouches compressé sans changer la teinte (au lieu d'un plafond par canal) */
  const teinte=TX?(y,br,w)=>{strate(y);let r=Math.pow(st[0],EX),g=Math.pow(st[1],EX),b=Math.pow(st[2],EX);
      if(AL){const L0=r*.3+g*.55+b*.15;g=Math.max(g,L0*.5);b=Math.max(b,L0*.42);r=Math.max(r,L0*.6);} /* le plancher de vert et de bleu de la roche */
      const m=r*.3+g*.55+b*.15;r=m+(r-m)*SA;g=m+(g-m)*SA;b=m+(b-m)*SA;
      if(AL){const k=Math.pow(.42/Math.min(.42,Math.max(m,.10)),.75)*KL;r=Math.max(r,(r+m)*.5*k);g=Math.max(g,(g+m)*.5*k);b=Math.max(b,(b+m)*.5*k);const m2=r*.3+g*.55+b*.15;if(m2<LF){const f=LF/Math.max(m2,.005);r=Math.min(1,r*f);g=Math.min(1,g*f);b=Math.min(1,b*f);}} /* les lits sombres relevés, comme l'ombre de la roche */ /* l'albédo du relief (le carré), un peu moins saturé : l'ombre */
      if(LI)return doux([(r*(1-w)+TL[0]*w)*br,(g*(1-w)+TL[1]*w)*br,(b*(1-w)+TL[2]*w)*br]);
      return [Math.min(1,(r*(1-w)+TL[0]*w)*br),Math.min(1,(g*(1-w)+TL[1]*w)*br),Math.min(1,(b*(1-w)+TL[2]*w)*br)];}
    :(y,br,w)=>{cyT2Strate(y,st);const o=[0,0,0];for(let c=0;c<3;c++){const v=st[c]*br;o[c]=Math.min(1,v*(1-w)+TW[c]*br*1.25*w);}return o;};
  let A0=[anneau(0,0),anneau(0,1)];const Z0=A0;let yR0=F9.p.y;
  const KJ=LI?.40:.70,KU=LI?.22:.30; /* LI : le jour des bouches ne rend plus le dedans plus clair que la roche du dehors */
  for(let i=1;i<=n;i++){const A1=[anneau(i,0),anneau(i,1)],yR1=F9.p.y,d0=len*(i-.5)/n,jour=Math.exp(-Math.min(d0,len-d0)/70),lueur=Math.exp(-(len-d0)/190),bande=((i>>1)&1)?BD:1;
    for(let k=0;k<R;k++){const k1=(k+1)%R,h=hsh(i,k);
      quad(A0[0][k],A1[0][k],A1[0][k1],A0[0][k1],teinte(LI?(yR0+yR1)/2:(A0[0][k][1]+A1[0][k1][1])/2,(K0+(KJ*jour+KU*lueur)*JR)*(H0+H1*h)*bande,Math.min(.8,lueur*.9)*WK),TX); /* le dedans — LI : la strate de l'ANNEAU (à la hauteur de la route), lissée : des anneaux, pas des lits qui fuient vers le bout */
      quad(A0[1][k],A0[1][k1],A1[1][k1],A1[1][k],teinte((A0[1][k][1]+A1[1][k1][1])/2,TX?.86+.14*h:.70+.3*h,0));} /* le dehors, au soleil */
    A0=A1;yR0=yR1;}
  const ZN=A0;
  for(const e of [0,1]){const iE=e?n:0,rin=e?ZN[0]:Z0[0],sgT=e?1:-1,NR=4,rows=[rin];frameAt(iv[0]+len*iE/n,F9); /* LA LÈVRE : quatre rangées de cases du creux au collier déchiqueté, en avant de la
       bouche, plus épaisse en haut (le linteau), plus sombre vers le dedans (l'ombre s'y enfonce) — d'une seule rangée, ses longs quartiers alternés se lisaient comme un soleil */
    for(let r9=1;r9<=NR;r9++){const u=r9/NR,o=[];for(let k=0;k<R;k++){const ry=ray[k],lin=ry[1]>.35?(12+14*(ry[1]-.35))*u:0,j=(hsh(iE*7+r9,k)-.5)*(3+6*u),A=V.A+(V.ep+12)*u+lin+j,B=V.B+(V.ep+12)*u+lin+j;
        o.push(pt(A*ry[2]*ry[0],V.hc+B*ry[2]*ry[1],sgT*(u*(4+hsh(iE+3,k)*6)+(hsh(iE+r9*3,k)-.5)*3)));}rows.push(o);}
    for(let r9=0;r9<NR;r9++){const a=rows[r9],b=rows[r9+1];for(let k=0;k<R;k++){const k1=(k+1)%R;quad(a[k],b[k],b[k1],a[k1],teinte((a[k][1]+b[k1][1])/2,(.34+.40*(r9+1)/NR)*(.86+.24*hsh(iE*13+r9,k)),0));}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',cyVouCoul(C));if(CY_TEX&&!CY_VOUIN1)g.setAttribute('aIn',new THREE.BufferAttribute(new Uint8Array(AI),1,true)); /* (2026-11-15) un octet par sommet (normalisé : 0 ou 1) au lieu de quatre */g.computeBoundingSphere();
  if(typeof memLibere==='function')memLibere(g); /* (2026-11-15, le budget mémoire de Sacha) la copie JavaScript du tube (positions, couleurs, aIn : ~1,26 Mo à g11) est jetée une fois envoyée
     à la puce, comme les géométries propres aux autres pistes (palier-appareil.js) : rien ne la relit (la collision du tube est analytique, cyVouteHeurt). Elle payait les bornes
     du relief (+262 Ko) côté processeur. `?memoire=ancien` = gardée. */
  const m=new THREE.Mesh(g,cyVouMat());m.userData.jeter=1;m.matrixAutoUpdate=false;m.updateMatrix();CY.grp.add(m);
  return {s0:iv[0],s1:iv[1],tri:P.length/9};}
/* ===== LE TUBE EN VRAIE ROCHE (2026-12-24, Sacha : « la texture du tunnel n'est pas celle des parois ») ===== voir CY_ROCHE (canyon-relief.js). La même forme que cyVouteV3 (mêmes anneaux, même
   creux, même lèvre, mêmes triangles), dans la matière des parois : ses strates, ses cannelures, ses gros pixels, à la hauteur de chaque pixel. Les sommets se partagent (~11 000 au lieu de
   ~65 000) et portent une normale, tournée vers le creux dedans, vers la montagne dehors. Le jour (aJ.a) : ouvert à la lèvre, 9/10 à la bouche, puis la moitié au cœur du tube
   (CY_VOJ : c, le cœur ; b, la bouche ; d, la portée du jour en mètres ; r, une rangée sur deux un peu plus sombre — la vitesse se lit) ; amb : la lumière chaude renvoyée de paroi en paroi ;
   n : la nuit et sous l'orage, une clarté froide au cœur du tube, rien à la bouche (on doit lire les murs sans les phares) ; l : la lueur qui monte vers la sortie. */
/* (25/12) ce tube-ci ne sert plus que derrière `?avec=cyroche` : la forme et la collision du tube sont celles du Mac (CY_VOUROC), les mêmes sur le téléphone et l'ordinateur */
const CY_VOJ={c:.50,b:.40,d:75,r:.93,amb:[.20,.155,.115],n:[.14,.18,.26],l:[.10,.068,.042],ld:170};
function cyVouteRocheO(iv){const V=CY_VOU,len=iv[1]-iv[0];if(!(len>60)||!CY.grp)return null;
  const F9={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},step=Math.max(9,len/220),n=Math.ceil(len/step),R=V.R,P=[],N=[],J=[],I=[],Q=CY_VOJ;
  const hsh=(i,k)=>{const x=Math.sin(i*12.9898+k*78.233)*43758.5453;return x-Math.floor(x);},met=LVL.cur&&LVL.cur.meteo,jr9=T2_JOUR[met]!=null?T2_JOUR[met]:.8;
  const ray=[];for(let k=0;k<R;k++){const a=2*Math.PI*k/R,c=Math.cos(a),s=Math.sin(a),q=1/Math.pow(Math.pow(Math.abs(c),V.p)+Math.pow(Math.abs(s),V.p),1/V.p);
    let nl=Math.sign(c)*Math.pow(Math.abs(q*c),V.p-1)/V.A,nu=Math.sign(s)*Math.pow(Math.abs(q*s),V.p-1)/V.B;const m=Math.hypot(nl,nu)||1;ray.push([c,s,q,nl/m,nu/m]);} /* la normale sortante du creux */
  const pt=(lat,up,fw)=>[F9.p.x+F9.b.x*lat+F9.n.x*up+F9.t.x*fw,F9.p.y+F9.b.y*lat+F9.n.y*up+F9.t.y*fw,F9.p.z+F9.b.z*lat+F9.n.z*up+F9.t.z*fw];
  const Z=[];for(let i=0;i<=n;i++){frameAt(iv[0]+len*i/n,F9);const d0=len*i/n,jo=Q.c+Q.b*Math.exp(-Math.min(d0,len-d0)/Q.d),lu=Math.exp(-(len-d0)/Q.ld)*jr9,a=jo*(((i>>1)&1)?Q.r:1),o=[];
    for(let m=0;m<2;m++)for(let k=0;k<R;k++){const ry=ray[k],j=m?(hsh(i*.37+1,k*1.3)-.5)*5:0,A=V.A+m*V.ep+j,B=V.B+m*V.ep+j,q=pt(A*ry[2]*ry[0],V.hc+B*ry[2]*ry[1],0),sg=m?1:-1;
      if(!m)o.push(q);P.push(q[0],q[1],q[2]);N.push(sg*(F9.b.x*ry[3]+F9.n.x*ry[4]),sg*(F9.b.y*ry[3]+F9.n.y*ry[4]),sg*(F9.b.z*ry[3]+F9.n.z*ry[4]));
      if(m)J.push(0,0,0,1);else{const h9=.72+.28*Math.max(0,1-Math.abs(ry[4]+.2)),am=jr9*h9,nu=Math.pow(1-jr9,1.5)*h9*(1-jo)/(1-Q.c);J.push((Q.amb[0]*am+Q.n[0]*nu+Q.l[0]*lu)/4,(Q.amb[1]*am+Q.n[1]*nu+Q.l[1]*lu)/4,(Q.amb[2]*am+Q.n[2]*nu+Q.l[2]*lu)/4,a);}}
    if(i===0||i===n)Z.push(o);
    if(i<n)for(let k=0;k<R;k++){const k1=(k+1)%R,a0=i*2*R,a1=a0+2*R;I.push(a0+k,a1+k,a1+k1,a0+k,a1+k1,a0+k1);I.push(a0+R+k,a0+R+k1,a1+R+k1,a0+R+k,a1+R+k1,a1+R+k);}}
  for(const e of [0,1]){const iE=e?n:0,sgT=e?1:-1,NR=4,rows=[Z[e]];frameAt(iv[0]+len*iE/n,F9); /* LA LÈVRE : les mêmes quatre rangées déchiquetées, chaque quartier à sa facette (la pierre cassée) */
    for(let r9=1;r9<=NR;r9++){const u=r9/NR,o=[];for(let k=0;k<R;k++){const ry=ray[k],lin=ry[1]>.35?(12+14*(ry[1]-.35))*u:0,j=(hsh(iE*7+r9,k)-.5)*(3+6*u),A=V.A+(V.ep+12)*u+lin+j,B=V.B+(V.ep+12)*u+lin+j;
        o.push(pt(A*ry[2]*ry[0],V.hc+B*ry[2]*ry[1],sgT*(u*(4+hsh(iE+3,k)*6)+(hsh(iE+r9*3,k)-.5)*3)));}rows.push(o);}
    for(let r9=0;r9<NR;r9++)for(let k=0;k<R;k++){const k1=(k+1)%R,q=[rows[r9][k],rows[r9+1][k],rows[r9+1][k1],rows[r9][k1]],u=q[2],v=q[1],w=q[0],z=q[3],
        ax=u[0]-w[0],ay=u[1]-w[1],az=u[2]-w[2],bx=z[0]-v[0],by=z[1]-v[1],bz=z[2]-v[2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const nl=(Math.hypot(nx,ny,nz)||1)*((nx*F9.t.x+ny*F9.t.y+nz*F9.t.z)*sgT<0?-1:1); /* les deux diagonales du quartier ; tournée vers celui qui regarde la bouche */
        nx/=nl;ny/=nl;nz/=nl;const b9=P.length/3;for(let c=0;c<4;c++){P.push(q[c][0],q[c][1],q[c][2]);N.push(nx,ny,nz);J.push(0,0,0,Math.min(1,.90+.04*(c===1||c===2?r9+1:r9)));}I.push(b9,b9+1,b9+2,b9,b9+2,b9+3);}}
  const g=cyRocheGeo(P,N,J,I);if(typeof memLibere==='function')memLibere(g);
  const m=new THREE.Mesh(g,cyMonuMats().b);m.name='tube';m.userData.jeter=1;m.userData.abri=[iv[0],iv[1]];m.matrixAutoUpdate=false;m.updateMatrix();CY.grp.add(m);return {s0:iv[0],s1:iv[1],tri:I.length/3};}
/* la géométrie d'une pièce en roche de tunnel : aJ en entiers de 16 bits normalisés (rvb au quart, voir CY_TVS) */
function cyRocheGeo(P,N,J,I){const g=new THREE.BufferGeometry(),u=new Uint16Array(J.length);for(let i=0;i<J.length;i++)u[i]=Math.round(Math.max(0,Math.min(1,J[i]))*65535);
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aJ',new THREE.BufferAttribute(u,4,true));g.setIndex(I);g.computeBoundingSphere();return g;}
/* (2026-11-15, l'optimisation du canyon : la mémoire) les couleurs du tube en entiers de 16 bits normalisés (6 octets par sommet au lieu de 12 ; un pas de 1/65 535, invisible) quand elles tiennent
   toutes entre 0 et 1 (le tube V3 : 0,06-0,98 mesuré) ; sinon en flottants comme avant. ~400 Ko de moins par tube, ce qui paie l'attribut aIn. */
function cyVouCoul(C){for(let i=0;i<C.length;i++)if(!(C[i]>=0&&C[i]<=1))return new THREE.Float32BufferAttribute(C,3);const u=new Uint16Array(C.length);for(let i=0;i<C.length;i++)u[i]=Math.round(C[i]*65535);return new THREE.BufferAttribute(u,3,true);}
function cyVoute(iv){
  if(CY_V3.on){if(CY.poseTard&&iv[1]-iv[0]>60&&CY.grp){const vouTard9={s0:iv[0],s1:iv[1],tri:0};CY.poseTard.push(function(){const vouFait9=(CY_ROCHE?cyVouteRocheO:cyVouteV3)(iv);if(vouFait9)vouTard9.tri=vouFait9.tri;});return vouTard9;} /* (2026-12-09, passe debug Vercel) en course allégée, le maillage du tube part dans les pièces étalées de cyMonuments (une par image) ; ses bornes (la collision, cyVouteHeurt) sont rendues tout de suite */
    return CY_ROCHE?cyVouteRocheO(iv):cyVouteV3(iv);}
  const V=CY_VOU,len=iv[1]-iv[0];if(!(len>60)||!CY.grp)return null;
  const F9={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},step=Math.max(10,len/200),n=Math.ceil(len/step),R=V.R,P=[],C=[],I=[];
  const hsh=(i,k)=>{const x=Math.sin(i*12.9898+k*78.233)*43758.5453;return x-Math.floor(x);};
  const ray=[];for(let k=0;k<R;k++){const a=2*Math.PI*k/R,c=Math.cos(a),s=Math.sin(a);ray.push([c,s,1/Math.pow(Math.pow(Math.abs(c),V.p)+Math.pow(Math.abs(s),V.p),1/V.p)]);}
  const roche=[.70,.44,.29],st9=[0,0,0],V3T=typeof CY_V3!=='undefined'&&CY_V3.on; /* le grès : un ocre rosé — (V3) la COULEUR DES STRATES du canyon à la hauteur de chaque sommet (cyT2Strate, comme le relief) : orange uni, le tube se lisait comme un objet posé là */
  for(let i=0;i<=n;i++){frameAt(iv[0]+len*i/n,F9);const d0=len*i/n,jour=Math.exp(-Math.min(d0,len-d0)/55);
    for(let k=0;k<R;k++){const ry=ray[k],bande=.9+.14*Math.sin(i*.55+ry[1]*5+hsh(Math.floor(i/3),k>>2)*3);
      for(let m=0;m<2;m++){const A=V.A+m*V.ep,B=V.B+m*V.ep,lat=A*ry[2]*ry[0],up=V.hc+B*ry[2]*ry[1],b=m?(.78+.3*hsh(i,k))*bande:(.30+.62*jour)*(.88+.24*hsh(i,k))*bande; /* dedans : sombre, clair aux bouches ; dehors : au soleil */
        const y9=F9.p.y+F9.b.y*lat+F9.n.y*up;P.push(F9.p.x+F9.b.x*lat+F9.n.x*up,y9,F9.p.z+F9.b.z*lat+F9.n.z*up);const rc=V3T?cyT2Strate(y9,st9):roche,k9=V3T?.82:1;C.push(Math.min(1,rc[0]*b*k9),Math.min(1,rc[1]*b*k9),Math.min(1,rc[2]*b*k9));}}}
  const id=(i,k,m)=>(i*R+(k%R))*2+m;
  for(let i=0;i<n;i++)for(let k=0;k<R;k++)for(let m=0;m<2;m++){const a=id(i,k,m),b9=id(i,k+1,m),c=id(i+1,k+1,m),d=id(i+1,k,m);I.push(a,b9,c,a,c,d);}
  for(const e of [0,n])for(let k=0;k<R;k++){const a=id(e,k,0),b9=id(e,k+1,0),c=id(e,k+1,1),d=id(e,k,1);I.push(a,b9,c,a,c,d);} /* l'anneau de façade : du creux à la coque */
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeBoundingSphere();
  const m=new THREE.Mesh(g,cyVouMat());m.userData.jeter=1;m.matrixAutoUpdate=false;m.updateMatrix();CY.grp.add(m);
  return {s0:iv[0],s1:iv[1],tri:I.length/3};}
const CY_VF={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},CY_VD=new THREE.Vector3();
function cyVouteHeurt(p,V){const S=CY.S;if(!V||!S)return false;
  const i0=Math.max(0,Math.floor(V.s0/S.ds)-1),i1=Math.min(S.n-1,Math.ceil(V.s1/S.ds)+1);let bi=-1,bd=1e18;
  for(let i=i0;i<=i1;i++){const d=(p.x-S.x[i])**2+(p.y-S.y[i])**2+(p.z-S.z[i])**2;if(d<bd){bd=d;bi=i;}}
  if(bi<0||bd>130*130)return false;const s9=bi*S.ds;if(s9<V.s0||s9>V.s1)return false;
  frameAt(s9,CY_VF);CY_VD.subVectors(p,CY_VF.p);if(CY_VOUROC&&CY_TEX){const l9=Math.abs(CY_VD.dot(CY_VF.b)),u9=CY_VD.dot(CY_VF.n);if(u9<-1.2&&u9>-14&&l9>ROAD_HALF+.4&&l9<42)return true;} /* sous la banquette : dans la roche */
  const g=cyVouG(CY_VD.dot(CY_VF.b),CY_VD.dot(CY_VF.n));return g>1&&g<(CY_VOUROC&&CY_TEX&&(s9<V.s0+14||s9>V.s1-14)?20:CY_VOU.G2);} /* aux deux bouches, le front de roche va jusqu'aux parois (~93 m) */
window.dbgCanyonVoute=function(k,a,c){ /* c : le numéro du tube (la phrase du mur en pose un par route, la voûte d'avant un) */
  if(!CY.on)return 'pas de canyon';
  if(k==='vueS'){ /* (V3) dbgCanyonVoute('vueS', s) : l'œil du joueur à l'abscisse s de la piste — derrière la caisse, dans le repère de la DALLE (sur la paroi, tête en bas) */
    if(started&&!gameOver&&!paused)togglePause();const F8={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()};frameAt(Math.max(0,Math.min(L-1,+a||0)),F8);
    camera.position.copy(F8.p).addScaledVector(F8.n,9).addScaledVector(F8.t,-34);camera.up.copy(F8.n);camera.lookAt(F8.p.x+F8.t.x*120+F8.n.x*6,F8.p.y+F8.t.y*120+F8.n.y*6,F8.p.z+F8.t.z*120+F8.n.z*6);camera.fov=60;camera.updateProjectionMatrix();camera.updateMatrixWorld();
    skyDome.position.copy(camera.position);skyU.uCam.value.copy(camera.position);if(acesPass)acesPass.uniforms.uSpeed.value=0;if(POST_ON&&composer)composer.render();else renderer.render(scene,camera);
    return {s:Math.round(+a||0),ny:+F8.n.y.toFixed(2),rouliDeg:Math.round(Math.atan2(F8.b.y,F8.n.y)*57.2958)};}
  if(k==='coupe'){ /* (24/12/2026, banc) les tunnels (tube, galerie, façade, voussoirs) contre TOUTE la route : combien de leurs triangles entrent dans le volume où l'on roule (de la dalle à 9 m au-dessus) — 0 attendu */
    const F8={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},R8=[],cas=24,G8=new Map(),cl=(x,z)=>Math.floor(x/cas)*100003+Math.floor(z/cas);
    for(let s8=0;s8<L;s8+=6){frameAt(s8,F8);const q8={s:s8,p:F8.p.clone(),t:F8.t.clone(),n:F8.n.clone(),b:F8.b.clone()};R8.push(q8);for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const c8=cl(q8.p.x+i*cas,q8.p.z+j*cas);let l8=G8.get(c8);if(!l8)G8.set(c8,l8=[]);l8.push(q8);}}
    const res={},v8=new THREE.Vector3(),d8=new THREE.Vector3();
    if(CY.grp)CY.grp.traverse(function(o){if(!o.isMesh||!/^tun|^tube/.test(o.name||''))return;const p8=o.geometry.attributes.position,x8=o.geometry.index;let n8=0,pire=0;const ex=[];
      for(let f=0;f<x8.count;f+=3){const a8=x8.getX(f),b8=x8.getX(f+1),c8=x8.getX(f+2);let hit=null;
        for(const w of [[1,0,0],[0,1,0],[0,0,1],[.5,.5,0],[0,.5,.5],[.5,0,.5],[.334,.333,.333]]){v8.set(p8.getX(a8)*w[0]+p8.getX(b8)*w[1]+p8.getX(c8)*w[2],p8.getY(a8)*w[0]+p8.getY(b8)*w[1]+p8.getY(c8)*w[2],p8.getZ(a8)*w[0]+p8.getZ(b8)*w[1]+p8.getZ(c8)*w[2]);
          const l8=G8.get(cl(v8.x,v8.z));if(!l8)continue;for(const q8 of l8){d8.subVectors(v8,q8.p);const al=d8.dot(q8.t);if(Math.abs(al)>3.1)continue;const lt=Math.abs(d8.dot(q8.b)),up=d8.dot(q8.n);if(lt<ROAD_HALF+.05&&up>.05&&up<9){const e=Math.min(ROAD_HALF+.05-lt,up);if(!hit||e>hit[1])hit=[q8.s,e,+lt.toFixed(1),+up.toFixed(1)];}}}
        if(hit){n8++;pire=Math.max(pire,hit[1]);if(ex.length<4)ex.push(hit.map(v=>+(+v).toFixed(1)));}}
      res[o.name]={tri:x8.count/3,dedans:n8,pire:+pire.toFixed(1),ex:ex};});return res;}
  const VL=CY.vouT||[],V=VL[Math.max(0,Math.min(VL.length-1,c|0))];if(!V)return {vou:CY.vou||null,tube:false};
  const F9={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},mid=(V.s0+V.s1)/2,q=new THREE.Vector3();
  const pt=(s9,lat,up)=>{frameAt(s9,F9);return q.copy(F9.p).addScaledVector(F9.b,lat).addScaledVector(F9.n,up).clone();};
  if(k==='point'){ /* (25/12/2026, banc) a = [x,y,z] : où est ce point du monde par rapport au tube, et le relief exact à cet endroit */
    const w9=new THREE.Vector3(a[0],a[1],a[2]);let b9=1e9,o9=null;for(let s8=0;s8<L;s8+=4){frameAt(s8,F9);const d9=w9.distanceTo(F9.p);if(d9<b9){b9=d9;const e9=w9.clone().sub(F9.p);o9={s:s8,d:Math.round(d9),lat:+e9.dot(F9.b).toFixed(1),up:+e9.dot(F9.n).toFixed(1),av:+e9.dot(F9.t).toFixed(1),ny:+F9.n.y.toFixed(2)};}}
    const S=CY.S,i9=Math.round(o9.s/S.ds);o9.G=+cyVouG(o9.lat,o9.up).toFixed(2);o9.relief=+(cyHauteur(w9.x,w9.z)-w9.y).toFixed(1);o9.wF=+S.wF[i9].toFixed(1);o9.fond=+(S.y[i9]-S.F[i9]).toFixed(0);o9.bordH=+(S.R[i9]-S.y[i9]).toFixed(0);return o9;}
  if(k==='roche'){ /* (25/12/2026, banc) le relief dans le creux : 48 rayons tous les 8 m, jusqu'au bord + 5 m (la paroi du tube ondule de 0 à 4 m vers l'extérieur) ; `pire` = de combien il entre, `ou` = où — 0 point attendu */
    let n9=0,pire=0;const ou={};for(let s8=V.s0+4;s8<V.s1-4;s8+=8)for(let a8=0;a8<48;a8++){const c9=Math.cos(a8*.1309),d9=Math.sin(a8*.1309),m9=1/Math.pow(Math.pow(Math.abs(c9),CY_VOU.p)+Math.pow(Math.abs(d9),CY_VOU.p),1/CY_VOU.p);
      const w8=pt(s8,(CY_VOU.A+5)*m9*c9,Math.max(-1,CY_VOU.hc+(CY_VOU.B+5)*m9*d9)),h8=cyHauteur(w8.x,w8.z)-w8.y;if(h8>0){const w7=pt(s8,CY_VOU.A*m9*c9*.8,Math.max(-1,CY_VOU.hc+CY_VOU.B*m9*d9*.8)),e8=cyHauteur(w7.x,w7.z)-w7.y;n9++;if(e8>0)pire++;const z8=Math.round(s8/40)*40;ou[z8]=(ou[z8]||0)+1;}}
    return {s0:Math.round(V.s0),s1:Math.round(V.s1),bord:n9,profond:pire,ou:ou};}
  if(k==='test'){const r={};for(const c of [['centre',0,2],['bord',26,2],['haut',0,40],['dans le mur',60,20],['sous la dalle',0,-12],['hors du tube',0,200]])r[c[0]]=cyVouteHeurt(pt(mid,c[1],c[2]),V);return r;}
  if(k==='vue'){ /* dbgCanyonVoute('vue', j) : l'œil dans la dalle, au quart j/4 du tube, regard vers l'avant — la section tourne avec le roulis, la caméra aussi */
    if(started&&!gameOver&&!paused)togglePause();const s9=V.s0+(V.s1-V.s0)*Math.max(0,Math.min(1,(a==null?2:a)/4));frameAt(s9,F9);
    camera.position.copy(F9.p).addScaledVector(F9.n,9).addScaledVector(F9.t,-34);camera.up.copy(F9.n);camera.lookAt(F9.p.x+F9.t.x*120+F9.n.x*6,F9.p.y+F9.t.y*120+F9.n.y*6,F9.p.z+F9.t.z*120+F9.n.z*6);camera.updateMatrixWorld();
    skyDome.position.copy(camera.position);skyU.uCam.value.copy(camera.position);if(acesPass)acesPass.uniforms.uSpeed.value=0;if(POST_ON&&composer)composer.render();else renderer.render(scene,camera);
    return {s:Math.round(s9),ny:+F9.n.y.toFixed(2),rouliDeg:Math.round(Math.atan2(F9.b.y,F9.n.y)*57.2958)};}
  /* l'état : les abscisses, le triangle, et le profil du roulis (ny de la dalle tous les dixièmes du tube) */
  const roulis=[];for(let j=0;j<=10;j++){frameAt(V.s0+(V.s1-V.s0)*j/10,F9);roulis.push(+F9.n.y.toFixed(2));}
  return {vou:CY.vou,tube:true,tubes:VL.map(function(v){return [Math.round(v.s0),Math.round(v.s1)];}),s0:Math.round(V.s0),s1:Math.round(V.s1),long:Math.round(V.s1-V.s0),tri:V.tri,nY:roulis};};
