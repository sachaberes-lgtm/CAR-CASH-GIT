/* LA HAUTEUR DU RELIEF — la même que la puce (cyHt du shader), lue dans les mêmes données. `o` (facultatif) reçoit la roche, l'eau, le fond.
   `sans` : sans les corniches (le balayage de l'ombre). */
const CY_O9={};
function cyBil(d,nx,nz,stride,ch,px,pz){const qx=px-.5,qz=pz-.5,i=Math.floor(qx),j=Math.floor(qz),fx=qx-i,fz=qz-j,c=(a,b)=>d[(Math.max(0,Math.min(nz-1,b))*nx+Math.max(0,Math.min(nx-1,a)))*stride+ch];
  const A=c(i,j),B9=c(i+1,j),C9=c(i,j+1),D9=c(i+1,j+1);return (A+(B9-A)*fx)*(1-fz)+(C9+(D9-C9)*fx)*fz;}
function cyNiveauEau(F,px,pz){const qx=px-.5,qz=pz-.5,i=Math.floor(qx),j=Math.floor(qz),fx=qx-i,fz=qz-j;let s=0,ws=0; /* (2026-11-12) la cote de l'eau sur les seules cases mouillées — le pendant de cyWL du shader */
  for(let k=0;k<4;k++){const ox=k&1,oz=k>>1,a=Math.max(0,Math.min(F.nx-1,i+ox)),b=Math.max(0,Math.min(F.nz-1,j+oz)),d=F.m[(b*F.nx+a)*4]/10,wt=(ox?fx:1-fx)*(oz?fz:1-fz);if(d>.03){s+=wt*(F.c[(b*F.nx+a)*2]+d);ws+=wt;}}
  return ws>0?s/ws:-1e5;}
function cyHauteur(x,z,o,sans){const Z=CY.Z,F=CY.F;o=o||CY_O9;
  const zx=(x-(Z.x0-Z.ts*.5))/Z.ts,zz=(z-(Z.z0-Z.ts*.5))/Z.ts,P0=cyBil(Z.d,Z.nx,Z.nz,4,0,zx,zz);o.fond=cyBil(Z.d,Z.nx,Z.nz,4,1,zx,zz);
  let P=P0+(16*(cyNz(x/620,z/620,2)-.5)+6*(cyNz(x/190,z/190,3)-.5))*Math.max(0,Math.min(1,(P0-o.fond)/200)),rk=cyBil(Z.d,Z.nx,Z.nz,4,3,zx,zz);o.plat=P;o.eau=0;
  if(cyBil(Z.d,Z.nx,Z.nz,4,2,zx,zz)>.003){const r9={rk:rk};P+=cyButtesH(x,z,r9);rk=r9.rk;}
  let h=P,dep=0,cb=1e5;
  const fx=(x-(F.x0-F.ts*.5))/(F.nx*F.ts),fz=(z-(F.z0-F.ts*.5))/(F.nz*F.ts);
  if(fx>0&&fz>0&&fx<1&&fz<1){const px=fx*F.nx,pz=fz*F.nz,c=cyBil(F.c,F.nx,F.nz,2,0,px,pz),g=cyBil(F.c,F.nx,F.nz,2,1,px,pz);
    if(c<P+8||g>P-8){const mg=cyBil(F.m,F.nx,F.nz,4,1,px,pz)/255;
      if(c<P+8){const k=Math.max(0,Math.min(1,(P-c)/6+.5));rk=rk+(mg-rk)*k;h=Math.min(P,c);dep=cyBil(F.m,F.nx,F.nz,4,0,px,pz)/10*k;cb=c;}
      if(g>h){h=g;rk=mg;dep=0;}}}
  if(!sans&&rk>.01){const n0=cyNz(x/2300,z/2300,0),n1=cyNz(x/2300,z/2300,1),S9=15+11*n0,of=70*n1,u=(h+of)/S9,f=u-Math.floor(u),e=f<.5?0:f>.93?1:((f-.5)/.43)*((f-.5)/.43)*(3-2*(f-.5)/.43);
    h=h+(((Math.floor(u)+e)*S9-of)-h)*rk;}
  if(dep>.03){const W=cyNiveauEau(F,(x-(F.x0-F.ts*.5))/F.ts,(z-(F.z0-F.ts*.5))/F.ts);if(W>h){o.eau=1;h=W;}}
  o.rk=rk;return h;}
function cyHauteurVite(x,z){const Z=CY.Z,F=CY.F,zx=(x-(Z.x0-Z.ts*.5))/Z.ts,zz=(z-(Z.z0-Z.ts*.5))/Z.ts;let P=cyBil(Z.d,Z.nx,Z.nz,4,0,zx,zz);
  if(cyBil(Z.d,Z.nx,Z.nz,4,2,zx,zz)>.003)P+=cyButtesH(x,z,CY_O9);
  const px=(x-(F.x0-F.ts*.5))/F.ts,pz=(z-(F.z0-F.ts*.5))/F.ts;if(px>0&&pz>0&&px<F.nx&&pz<F.nz){const i=Math.floor(px),j=Math.floor(pz),o=(j*F.nx+i)*2,c=F.c[o],g=F.c[o+1];if(c<P)P=c;if(g>P)P=g;}
  return P;}
function cyButtesH(x,z,o){const CS=760,c0x=Math.floor(x/CS),c0z=Math.floor(z/CS),BG=CY.bg;let hb=0;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const gx=c0x+i-BG.cx0,gz=c0z+j-BG.cz0;if(gx<0||gz<0||gx>=BG.nx||gz>=BG.nz)continue;const bi=BG.i[gz*BG.nx+gx];if(bi<0)continue;const b=CY.buttes[bi];
    const qx=x-b.x,qz=z-b.z,an=Math.atan2(qz,qx);let d=Math.hypot(qx,qz)/b.rad;d*=1+.10*Math.sin(an*3+b.p3*6.2832)+.05*Math.sin(an*7+b.p4*6.2832);
    const bb=d<.9?1:(d<1.05?1-.72*(d-.9)/.15:.28*Math.pow(Math.max(0,1-(d-1.05)/.85),2)),hh=bb*b.ht;
    if(hh>hb){hb=hh;o.rk=Math.max(o.rk,d<.86?.2:(d<1.12?1:.45));}}
  return hb;}
/* (2026-10-15, Sacha : « retravaille les textures du canyon, des trucs plus lisses avec des couleurs plus saturées ») LA ROCHE LISSE :
   le grain fin (5 m), le bruit de 31 m et le litage sombre tous les 2,4 m faisaient du SABLE à l'écran — ils sont ramenés à un souffle, la
   variation passe au bruit large (170 m) ; les bruits et les strates ont leurs MIPMAPS (plus de scintillement au loin) ; la pierre et le
   sable sont SATURÉS (×1,32 autour de la luminance), le maquis plus vert. Les hauteurs ne bougent pas (le sommet lit toujours le niveau 0).
   */
/* ---- LE TERRAIN À LA PUCE : la grille (G × G cases), ses instances (x0, z0, taille, niveau), sa matière ---- */
/* ===== LES PAROIS SANS TROUS (2026-11-14, Sacha : « la map canyon est ultra buguée, des pans de mur non générés ») =====
   Le relief est un quadtree (CDLOD) : chaque nœud se « morphe » vers le niveau plus grossier à partir de mS. Un nœud fin s'étend jusqu'à sa portée + sa diagonale
   (118 + 90 m × 2^l au palier 2) ; son voisin grossier commençait à se morpher dès 0,72 × sa portée (170 m × 2^l) : sur l'arête commune, le côté fin (déjà au bout de
   son morph) et le côté grossier (en train de se morpher) ne tombaient plus sur les mêmes sommets — une fissure. Sur un sol doux elle ne se voit pas ; sur les parois
   à 85° du canyon V3 (137 m de dénivelé par case de 12 m) elle s'ouvre en trous par où l'on voit le ciel ou le dos de la roche. MESURÉ (graine 3, s 2040, palier 2) :
   les trous sont des faces vues de dos (en double face ils deviennent sombres), et ils étaient déjà là avant la v1587. Le morph commence maintenant après la
   portée du niveau fin + sa diagonale (0,5 × mE + 0,72 × S), borné à 0,97 × mE ; la portée R0 ne descend plus sous 1,6 × S0 (le palier 0 avait 85 m : un nœud fin pouvait toucher un nœud
   deux niveaux plus grossier). `?sans=cylod` = l'ancien morph. */
const CY_LODF=!/[?&]sans=([^&]*,)?cylod(,|&|$)/.test(location.search);
/* ===== LES BORDS SOUDÉS (24/12/2026, Sacha : « il y a toujours plusieurs bugs dans la map canyon […] sur la génération des parois ») =====
   VU (balaye.mjs, graine 3, téléphone, l'œil du joueur : s 4700, 6940, 7100, 8500, 12100) : des fentes claires de 50 à 150 m de haut dans les falaises, le ciel à travers.
   CAUSE : la correction du 14/11 bornait le cas du nœud fin seul (portée + SA diagonale). Mais un nœud fin est aussi dessiné quand il est le FRÈRE d'un nœud proche (le parent
   est coupé en quatre) : ses points vont jusqu'à la portée + la diagonale du PARENT, bien après le début du morph du voisin grossier — au téléphone (portée 103 m, nœuds de 64 m)
   presque toutes les frontières de niveau sont dans ce cas. Repousser encore le morph est impossible (il faudrait une portée de 182 m : deux fois plus de triangles).
   LE REMÈDE : un nœud fin arrivé au bout de son morph CONTINUE avec celui du niveau au-dessus (même distance, même formule, mêmes sommets), puis du suivant : sur l'arête
   commune les deux côtés calculent les mêmes points, quel que soit l'écart de niveau. 0 triangle, 0 lecture de texture, 0 appel ; une à deux longueurs de plus par sommet lointain.
   Le bord étant soudé par construction, le morph peut repartir plus tôt (82 % de la portée au lieu de 95 % au téléphone) : la roche change de maille en 3 fois plus de distance, elle saute moins.
   `dbgCyFentes()` compte les fentes (la puce émulée) ; `?sans=cysoude` = l'avant. */
const CY_SOUD=CY_LODF&&!/[?&]sans=([^&]*,)?cysoude(,|&|$)/.test(location.search);
/* ===== LA MAILLE QUI FOND AU LIEU DE GLISSER (25/12/2026, Sacha : « il y a du popping ») =====
   MESURÉ (banc de l'iPhone, même œil, le centre du détail avancé d'une seule image à 1 550 km/h ; graine 3, 16 vues) : 4,2 ‰ des pixels changent d'un coup, jusqu'à 10 ‰ — un pan de falaise entier.
   CAUSE : pour passer à la maille double, un point sur deux GLISSAIT vers son voisin en relisant la hauteur en route ; quand il passe le bord d'une falaise, la hauteur saute de 100 à 300 m en une image.
   Étaler ce glissement n'y change rien (mesuré : 4,1 ‰).
   LE REMÈDE : le point reste où il est et c'est sa HAUTEUR qui fond vers celle de la maille double (le milieu de ses deux voisins dans la maille double, dans le sens des triangles). Au bout du fondu il se pose
   sur son voisin, ce qui ne change plus rien à l'image. Les bords restent SOUDÉS : au bout du fondu les deux côtés calculent le même point, comme avant. Le fondu prend 40 % de la portée au lieu de 18 %, et la
   portée du téléphone récent passe de 118 à 140 m (+13 % de morceaux, la même finesse moyenne) : 1,25 ‰, plus aucun pan entier. Coût : deux hauteurs de plus pour les points en train de fondre, aucun appel,
   aucune texture. `?sans=cymaille` = l'avant ; `?cymaille=.6` : la part de la portée où la maille reste entière. */
const CY_MAILLE=CY_SOUD&&!/[?&]sans=([^&]*,)?cymaille(,|&|$)/.test(location.search)?Math.max(.5,Math.min(.95,+(/[?&]cymaille=([\d.]+)/.exec(location.search)||[0,.6])[1]||.6)):0;
/* ===== LA ROCHE QUI NE MORD PLUS LA ROUTE (25/12/2026, Sacha : « dans le tunnel, des fois, la route, elle traverse les parois ») =====
   VU (graine 3, soir, s 8800 à 9000, à 400-600 m de l'entrée) : des dents de roche rouge en travers de la chaussée, des éclats de falaise en plein jour dans le trou du tunnel. Le relief lointain est dessiné par
   grandes cases : il déborde de quelques mètres sur ce qui passe tout près de lui. Il est maintenant reculé de quatre crans de profondeur : 15 cm à 50 m, 60 cm à 100 m, 5 m à 300 m, 15 m à 500 m — la route, le
   tube et ses bouches gardent la main. Un réglage fixe de la carte graphique : aucun calcul. 386 → 113 pixels mordus par vue, et rien ne transparaît. `?sans=cyrecul` = l'avant ; `?cyrecul=n`. */
const CY_RECUL=/[?&]sans=([^&]*,)?cyrecul(,|&|$)/.test(location.search)?0:+(/[?&]cyrecul=([\d.]+)/.exec(location.search)||[0,4])[1];
/* ===== L'EAU NE GRIMPE PLUS AUX FALAISES (25/12/2026) ===== VU (graine 3, soir, s 8900 à 9170) : une tache bleue aux bords nets sur la falaise, à gauche de l'entrée du tunnel. L'eau se lit par sommet : entre un sommet
   mouillé au fond et un sommet sec en haut de la falaise, la cote de l'eau montait avec la roche. Un sommet sec bien au-dessus du fond (25 à 60 m) rend maintenant la cote du fond : l'eau s'arrête à 5 m de haut.
   Les rives, elles, ne changent pas (l'eau est à 16 m du fond au plus, mesuré). `?sans=cyeaumur` = l'avant. */
const CY_EAUMUR=!/[?&]sans=([^&]*,)?cyeaumur(,|&|$)/.test(location.search);
function cyMorphe(x0,z0,S,l,i,j,G,R0,cx,cz,o){const c=S/G;let gx=i,gz=j,mE=R0*Math.pow(2,l),K=1; /* le jumeau JS du morph de CY_VS : o = [x, z, facteur de case] (bancs seulement) ; avec CY_MAILLE + [part du fondu, dx, dz : ses deux voisins, à ± (dx, dz), et leur case] */
  if(CY_MAILLE){let kL=0,q=1;for(let m=0;m<3;m++){const k=Math.max(0,Math.min(1,(Math.hypot(x0+gx*c-cx,z0+gz*c-cz)-mE*CY_MAILLE)/(mE*(1-CY_MAILLE)))),h=q*2;K*=1+k;if(k<1){kL=k;break;}gx-=(gx/h-Math.floor(gx/h))*h;gz-=(gz/h-Math.floor(gz/h))*h;q*=2;mE*=2;}
    const ix=(gx/q)%2,iz=(gz/q)%2;o[0]=x0+gx*c;o[1]=z0+gz*c;o[2]=K;o[3]=ix||iz?kL:0;o[4]=ix*c*q;o[5]=(ix&&iz?-iz:iz)*c*q;o[6]=2*c*q;return o;}
  if(CY_SOUD){for(let m=0,q=1;m<3;m++){const k=Math.max(0,Math.min(1,(Math.hypot(x0+gx*c-cx,z0+gz*c-cz)-mE*.82)/(mE*.18))),h=q*2;gx-=(gx/h-Math.floor(gx/h))*h*k;gz-=(gz/h-Math.floor(gz/h))*h*k;K*=1+k;if(k<1)break;q*=2;mE*=2;}}
  else{const mS=CY_LODF?Math.min(mE*.97,Math.max(mE*.72,.5*mE+.72*S)):mE*.72,k=Math.max(0,Math.min(1,(Math.hypot(x0+i*c-cx,z0+j*c-cz)-mS)/(mE-mS)));gx-=(i%2)*k;gz-=(j%2)*k;K=1+k;}
  o[0]=x0+gx*c;o[1]=z0+gz*c;o[2]=K;return o;}
const CY_OMBD=!/[?&]sans=([^&]*,)?cyombre(,|&|$)/.test(location.search); /* (2026-11-17, le canyon final) les escaliers d'ombre : voir `lit` dans CY_VS */
const CY_VS=['attribute vec4 aN;uniform sampler2D uTC,uTM,uTZ,uTS,uRND,uNZ;uniform vec4 uFD,uZD,uSD;uniform vec2 uFN,uZN,uSN;uniform vec3 uCam;uniform float uG,uR0;',
  'varying vec3 vW,vN;varying vec4 vA,vB;varying float vWL;','#include <fog_pars_vertex>',
  'vec4 tB(sampler2D t,vec2 p,vec2 N){vec2 q=p-.5,i=floor(q),f=q-i,a=(i+.5)/N,e=1./N;return mix(mix(texture2D(t,a),texture2D(t,a+vec2(e.x,0.)),f.x),mix(texture2D(t,a+vec2(0.,e.y)),texture2D(t,a+e),f.x),f.y);}',
  'float gF,gP,gV,gO;',
  'float cyButte(vec2 x,inout float rk){const float CS=760.;vec2 c0=floor(x/CS);float hb=0.;',
  '  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=c0+vec2(float(i),float(j));vec4 R=texture2D(uRND,(mod(c,256.)+.5)/256.);',
  '    vec2 ct=(c+.22+.56*R.yz)*CS;vec2 zq=clamp(floor((ct-uZD.xy)*uZD.zw*uZN),vec2(0.),uZN-1.);float dc=texture2D(uTZ,(zq+.5)/uZN).b;',
  '    if(dc<.01||R.x>dc*.85)continue;vec4 R2=texture2D(uRND,(mod(c+vec2(101.,37.),256.)+.5)/256.);',
  '    float rad=70.+200.*R2.x*R2.x,ht=(150.+300.*R2.y)*(rad<115.?1.3:1.);vec2 q=x-ct;float an=atan(q.y,q.x),d=length(q)/rad;',
  '    d*=1.+.10*sin(an*3.+R2.z*6.2832)+.05*sin(an*7.+R2.w*6.2832);',
  '    float b=d<.9?1.:(d<1.05?1.-.72*(d-.9)/.15:.28*pow(max(0.,1.-(d-1.05)/.85),2.));float hh=b*ht;if(hh>hb){hb=hh;rk=max(rk,d<.86?.2:(d<1.12?1.:.45));}}',
  '  return hb;}',
  'float cyWL(vec2 p,vec2 N){vec2 q=p-.5,i=floor(q),f=q-i,a=(i+.5)/N,e=1./N;float s=0.,ws=0.;for(int j=0;j<4;j++){vec2 o=vec2(float(j-2*(j/2)),float(j/2)),uv=a+o*e;float d=texture2D(uTM,uv).r*25.5,wt=mix(1.-f.x,f.x,o.x)*mix(1.-f.y,f.y,o.y);if(d>.03){s+=wt*(texture2D(uTC,uv).r+d);ws+=wt;}}return ws>0.?s/ws:-1e5;}', /* (2026-11-12, Sacha : « bug de texture récurrent sur les parois du canyon ») LA COTE DE L'EAU, lue sur les seules cases mouillées : « fond lissé + profondeur lissée » montait avec la paroi (le fond y grimpe de 40 m d'une case à l'autre quand la profondeur s'éteint), et chaque sommet de la falaise près de la rivière recevait une pellicule d'eau — des voiles bleus striés (la cascade) collés aux parois. La surface est plate : la moyenne des cases mouillées */
  'vec4 cyHt(vec2 x){vec4 Z=tB(uTZ,(x-uZD.xy)*uZD.zw*uZN,uZN);float rk=Z.a,P=Z.r+(16.*(texture2D(uNZ,x/620.).b-.5)+6.*(texture2D(uNZ,x/190.).a-.5))*clamp((Z.r-Z.g)/200.,0.,1.);if(Z.b>.003)P+=cyButte(x,rk);',
  '  float h=P,dep=0.,cb=1e5;gF=Z.g;gP=Z.r;gV=0.;gO=0.;vec2 fp=(x-uFD.xy)*uFD.zw;',
  '  if(fp.x>0.&&fp.y>0.&&fp.x<1.&&fp.y<1.){vec4 C=tB(uTC,fp*uFN,uFN);',
  '    if(C.r<P+8.||C.g>P-8.){vec4 M=tB(uTM,fp*uFN,uFN);',
  '      if(C.r<P+8.){float k=clamp((P-C.r)/6.+.5,0.,1.);rk=mix(rk,M.g,k);h=min(P,C.r);dep=M.r*25.5*k;cb=C.r;gV=M.b*k;gO=M.a*k;}',
  '      if(C.g>h){h=C.g;rk=M.g;dep=0.;}}}',
  '  if(rk>.01){vec4 n=texture2D(uNZ,x/2300.);float S=15.+11.*n.r,o=70.*n.g,u=(h+o)/S,f=fract(u);h=mix(h,(floor(u)+smoothstep(.50,.93,f))*S-o,rk);}',
  '  float w=0.;if(dep>.03){float W=cyWL(fp*uFN,uFN);if(W>h){w=clamp((W-h)*3.,0.,1.);h=W;}}',
  '  return vec4(h,rk,w,dep);}',
  ...(CY_EAUMUR?['float cyEau(vec4 q,float ny,float fd){return q.z>0.?q.x:min(q.x-80.*(1.-ny),mix(q.x,fd+4.,smoothstep(25.,60.,q.x-fd)));}']:[]),
  'void main(){float S=aN.z;vec2 gp=position.xz,p0=aN.xy+gp*(S/uG);',
  ...(CY_MAILLE?['  float mE=uR0*exp2(aN.w),c9=1.,K9=1.,kL=0.;vec2 g9=gp;for(int m=0;m<3;m++){float k=clamp((length(aN.xy+g9*(S/uG)-uCam.xz)-mE*'+CY_MAILLE.toFixed(3)+')/(mE*'+(1-CY_MAILLE).toFixed(3)+'),0.,1.);K9*=1.+k;if(k<1.){kL=k;break;}g9-=fract(g9*.5/c9)*2.*c9;c9*=2.;mE*=2.;}']:
    CY_SOUD?['  float mE=uR0*exp2(aN.w),c9=1.,K9=1.;vec2 g9=gp;for(int m=0;m<3;m++){float k=clamp((length(aN.xy+g9*(S/uG)-uCam.xz)-mE*.82)/(mE*.18),0.,1.);g9-=fract(g9*.5/c9)*2.*c9*k;K9*=1.+k;if(k<1.)break;c9*=2.;mE*=2.;}']:
    ['  float mE=uR0*exp2(aN.w),mS='+(CY_LODF?'min(mE*.97,max(mE*.72,.5*mE+.72*S))':'mE*.72')+',k=clamp((length(p0-uCam.xz)-mS)/(mE-mS),0.,1.),K9=1.+k;vec2 g9=gp-fract(gp*.5)*2.*k;']),
  '  vec2 x=aN.xy+g9*(S/uG);',
  '  vec4 A=cyHt(x);float fl=gF,pl=gP,vg=gV,fo=gO,e=S/uG*K9*'+('2.2')+';',
  '  float hx=cyHt(x+vec2(e,0.)).x,hz=cyHt(x+vec2(0.,e)).x;vN=normalize(vec3(A.x-hx,e,A.x-hz));'+(CY_EAUMUR?'float wE=cyEau(A,vN.y,fl);':''),
  /* (CY_MAILLE) la hauteur, la roche, l'eau et le fond du point fondent vers le milieu de ses deux voisins de la maille double ; `od` : le point est-il entre deux points de cette maille, et dans quel sens */
  ...(CY_MAILLE?['  float hA=A.x;if(kL>0.){vec2 od=fract(g9*.5/c9)*2.;if(od.x+od.y>.5){float cD=S/uG*c9;vec2 D=vec2(od.x,od.x*od.y>.5?-od.y:od.y)*cD;',
    '    vec4 Ba=cyHt(x+D),Ga=vec4(gF,gP,gV,gO),Bb=cyHt(x-D),Gb=vec4(gF,gP,gV,gO);A=mix(A,.5*(Ba+Bb),kL);'+(CY_EAUMUR?'wE=mix(wE,.5*(cyEau(Ba,vN.y,Ga.x)+cyEau(Bb,vN.y,Gb.x)),kL);':'')+'Ga=.5*(Ga+Gb);fl=mix(fl,Ga.x,kL);pl=mix(pl,Ga.y,kL);vg=mix(vg,Ga.z,kL);fo=mix(fo,Ga.w,kL);hx+=A.x-hA;hz+=A.x-hA;}}']:[]),
  '  vW=vec3(x.x,A.x,x.y);',
  '  float lit=1.;vec2 sp=(x-uSD.xy)*uSD.zw;if(sp.x>0.&&sp.y>0.&&sp.x<1.&&sp.y<1.){float hs=tB(uTS,sp*uSN,uSN).r;'+(CY_OMBD?'float ow=min(.55*max(abs(A.x-hx),abs(A.x-hz)),45.);lit=smoothstep(hs-4.-ow,hs+10.+ow,A.x);':'lit=smoothstep(hs-4.,hs+10.,A.x);')+'}', /* (2026-11-17, le canyon final : LES ESCALIERS D'OMBRE) l'ombre des parois se lit PAR SOMMET, sur 14 m de hauteur : sur une falaise, deux sommets voisins sont à 30-200 m de hauteur l'un de l'autre (la maille du relief au loin) — l'un au soleil, l'autre à l'ombre, et la limite sortait en grands rectangles nets (la maille elle-même). La bande du fondu s'élargit de la dénivelée de la maille (hx, hz : déjà lus pour la normale — aucune lecture de plus), 45 m au plus de chaque côté (au-delà, toute la falaise prenait un demi-jour) : les bords des rectangles se fondent, ils ne disparaissent pas. ?sans=cyombre = l'avant */
  '  vA=vec4(A.z,A.w,A.y,lit);vB=vec4(vg,fo,clamp((pl-A.x)/max(pl-fl,40.),0.,1.),fl);'+(CY_EAUMUR?'vWL=wE;':'vWL=A.z>0.?A.x:A.x-80.*(1.-vN.y);'), /* (2026-11-12, Sacha : « bug de texture récurrent sur les parois du canyon ») LA COTE DE L'EAU : l'eau se lit par sommet, et un grand triangle qui monte de la rivière en haut de la paroi la traînait en voiles bleus striés (la cascade) jusqu'au sommet. Au sommet mouillé : la surface ; au sommet sec, d'autant plus bas que la pente est raide (une rive plate garde son fondu) — CY_FS coupe l'eau à 1,5-5 m au-dessus */
  '  vec4 mvPosition=viewMatrix*vec4(vW,1.);gl_Position=projectionMatrix*mvPosition;','#include <fog_vertex>','}'].join('\n');
/* ===== LA ROCHE VIVANTE (2026-10-21, Sacha : « apporter des améliorations visuelles à chaque map ») ===== le relief gagne, dans CE MÊME programme (aucun de plus), de la matière,
   de la lumière et de la profondeur — le niveau de détail CYD vient du palier [ANCIEN, MOYEN, RÉCENT] (le RÉCENT est ce qui est conçu) :
   · 0 : la LUEUR D'ALTITUDE seule (de l'arithmétique : le haut des parois attrape le soleil rasant, le bas reste dans le violet — deux températures) ;
   · 1 : + la dérive de teinte de la roche (chaude ↔ froide, au km), les CANNELURES verticales des falaises (une lecture de bruit de plus) et les FILONS D'OR rares ;
   · 2 : + le relief fin (la normale tordue par ces cannelures : la lumière rasante y accroche des arêtes), les FISSURES sombres et l'air d'ÉLOIGNEMENT (le lointain plus clair et plus froid). */
/* ===== LES TEXTURES DU CANYON (2026-11-14, Sacha : « canyon est très buggé dans les textures ») =====
   MESURÉ (banc canyon-textures, graine 7, 12 vues) : le soir 7,7 % des pixels de roche étaient NOIRS (20 % dans la pire vue), 12,6 % la nuit, 14,9 % sous l'orage. Les causes, une par une :
   · les lits minces brique et lie-de-vin, mis au carré puis saturés ×1,32, n'avaient plus ni vert ni bleu (0,49 / 0,07 / 0,02) : à l'ombre (une lumière bleue) puis dans l'étalonnage
     (saturation, contraste) ils tombaient au noir, avec une frange rouge. L'albédo garde maintenant un plancher de vert et de bleu (une part de sa luminance), le plancher de
     l'ombre est à demi neutre, et une couleur à l'ombre ne descend plus sous la moitié de sa luminance dans aucun canal ;
   · les arbres et la ripisylve (verts à 5-10 % d'albédo, sans plancher de lumière) sortaient en silhouettes et en cases noires : même plancher, verts remontés ;
   · les filons d'or (un terme ajouté, 30 % d'éclat à l'ombre, ni nuit ni orage) se lisaient comme de la lave : ils suivent le soleil chaud, s'éteignent la nuit et sous la pluie ;
   · le tube de la phrase du mur (canyon-voute.js) ignorait la lumière : voir là-bas ; l'écume de l'eau moirait (voir « L'ÉCUME SANS MOIRÉ ») ;
   · la roche lisait l'ombre de la CAISSE (canyonTick, « LA ROCHE NE LIT PLUS L'OMBRE DE LA CAISSE ») : c'était la première cause du noir.
   `?sans=cytex` = tout comme avant. */
const CY_TEX=!/[?&]sans=([^&]*,)?cytex(,|&|$)/.test(location.search),CY_JOINT=CY_TEX&&!/[?&]sans=([^&]*,)?cyjoint(,|&|$)/.test(location.search),CY_PHARE=CY_TEX&&!/[?&]sans=([^&]*,)?cyphare(,|&|$)/.test(location.search),CY_SOLK=+(/[?&]cyk=([0-9.]+)/.exec(location.search)||[0,.55])[1];
const CY_V3SH=!/[?&]sans=([^&]*,)?canyonv3(,|&|$)/.test(location.search); /* (LE CANYON V3, l'image) le même interrupteur que CY_V3.on — ce morceau se charge avant canyon-v3.js */
/* (2026-11-12, ios-ultime, Sacha : « beaucoup de freeze dans la map canyon ») LE DÉTAIL DE LA ROCHE SUIT LA CHALEUR. MESURÉ (13 Pro, vols 63, 67 et 73 du 12/11) : à chaud le canyon coûte 20 à 40 ms
   par image (9 à 19 i/s) quand Jade, une minute plus tôt et au même état thermique, en coûte 4 — c'est la matière du relief, plein écran, qui pèse sur une puce bridée. Le programme se fabrique
   désormais par niveau (`cyFS(d)`) ; à l'ENTRÉE du canyon (cyMondePose → cyDetPose) l'app prend le niveau 0 (la lueur d'altitude seule : ni cannelures, ni filons, ni fissures) si iOS dit
   serious ou critical, sinon celui du palier. Un seul changement de programme par entrée, jamais en pleine gorge. `?cydet=0|1|2` force un niveau ; `?sans=cychaud` = toujours celui du palier. */
const CYD0=(function(){const m9=/[?&]cydet=([012])\b/.exec(location.search);return m9?+m9[1]:PAL.b('cyDet',2);})(),CY_FSM=[];
/* (2026-11-15, le critique du tour 1 : « mosaïque de gros carrés sur les parois proches, surtout au téléphone » — 25 à 30 px contre ~12 dans v1596) LA CASE FINE D'ABORD.
   REPRODUIT (g12 orage téléphone s9000, g18 matin ordi s9000). CAUSE : les cases ont la même taille que dans v1596 (0,012 × la distance, par paliers doublés), mais la case vue
   est un fondu de la grille fine (c0) et de la double (c1) selon wq ; v1596 traçait le JOINT de la fine à 16 % d'ombre, on lisait donc la fine partout. Le joint ramené à 5 %
   (reprise 2, le carrelage) laisse voir la nuance de la DOUBLE dès le milieu du palier : des pavés deux fois plus gros. Le fondu suit maintenant wq² (la fine domine les trois
   quarts du palier, la double ne prend la main qu'à la fin ; continu aux deux bouts, donc rien ne saute en roulant) : position lue, bord, nuance et facette. La lecture des
   textures (gCs, le niveau de mip) ne change pas. ESSAYÉS en photo : wq³ (plus fin encore, mais une bascule plus raide : risque de « nager » en roulant), la position lue moins
   quantifiée (Pc à 0,5 : presque rien). Coût : une multiplication par pixel, 0 programme, 0 triangle. `?sans=cyfin` = l'avant. Les gros pixels lisses (Sacha, 25/10) restent. */
const CY_FIN=!/[?&]sans=([^&]*,)?cyfin(,|&|$)/.test(location.search);
/* ===== LES GRIFFURES DE L'ORDINATEUR (2026-11-24, Sacha : « il y a toujours des bugs de texture sur canyon ») =====
   REPRODUIT (banc canyon-textures, ordinateur au maximum, graine 12 matin, s 1001 et 1703 ; graines 2 et 7, les quatre météos) : au détail 2 de la roche (le seul que
   l'ordinateur au maximum joue ; le téléphone et l'app sont au détail 1 ou 0), les parois se couvrent de GRIFFURES NOIRES EN BLOCS, de près comme de loin.
   ISOLÉ à chaud, une ligne à la fois : elles partent toutes avec la ligne des « fissures », et aucune avec la normale tordue (qui reste). CAUSE : les « fines lignes
   verticales » sont l'isoligne d'un bruit lu AU MIP DE LA CASE (les gros pixels) : un champ en blocs de 0,6 × 3 m au contact, de 2,4 × 12 m à 200 m ; l'isoligne en
   couvre 14 % de la surface à 20 m et 36 % à 200 m, à 30 % d'ombre : des cases noires, pas des lignes. CORRIGÉ : l'ombre des fissures passe de 30 à 10 % (une nuance
   de la case, comme les cannelures) et s'éteint entre 90 et 220 m (là où le texel lu dépasse le mètre). Le relief fin (la normale tordue) et l'air d'éloignement
   du détail 2 ne changent pas. Aucune lecture de texture en plus ; rien ne change aux détails 0 et 1. `?sans=cyfiss` = l'avant.
   LE DOSAGE (contrôle du lot : à 10 % la paroi du milieu, 70-200 m, perd aussi son grain sombre et paraît plus lisse — c'est le défaut lui-même qui part, mais c'est un
   choix de goût) : `?cyfiss=N` règle l'ombre des fissures en pour cent, de 0 à 30 (10 par défaut ; 18 = entre les deux, les griffures reviennent à demi), pour que
   Sacha juge sur sa machine sans nouvelle publication. ESSAYÉ à l'image et NON gardé : une ombre plus forte de près seulement (24 % sous 20 m, 10 % à 70 m) — les
   parois photographiées sont presque toutes au-delà de 70 m, l'image ne change pas. */
/* ===== LES PAROIS GRISES (2026-12-24, Sacha : « et puis il y a toujours des grisonnements ») =====
   REPRODUIT (graines 1 et 3, matin, sortie du tunnel et montée sur la paroi) et ISOLÉ à chaud, une ligne du shader à la fois : la brume du FOND DE LA GORGE se posait à 35 % au moins sur
   tout ce qui est en bas, même à 20 m de la caisse. Quand la route se couche sur la paroi, ce fond devient le MUR de gauche ou de droite : un voile gris-rose délavé, face à une paroi
   orange vive. La brume ne commence plus qu'à 90 m et se remplit à 900 m : le lointain garde sa profondeur, ce qui est près garde sa couleur. Deux compléments au même endroit : le sol a du
   grain (il était uni : ±16 % par le bruit de 31 m, des nappes de gravier), et le maquis pousse par TOUFFES vertes — son voile vert sauge à 72 % sur du sable orange donnait du gris.
   L'ARDOISE du fond (le froid voulu de la piste A) ne vient elle aussi qu'avec la distance (150 → 520 m) : sous la route à plat elle reste, sur le fond couché contre la caisse elle grisait le sable.
   Aucune lecture de texture de plus. `?sans=cybrume` = l'avant. */
/* (25/12/2026, Sacha : « il y a des transparences sur le tunnel, et une mauvaise connexion entre le tunnel et le reste des parois ») LE JOINT DU TUNNEL. REPRODUIT (g4 matin, s 5300-5600) et
   ISOLÉ pièce par pièce : une bande pâle, comme un voile, courait sur la roche là où la falaise rejoint le front du tunnel. Aucun objet transparent : le terrain lui-même. Sa pente se lit entre
   deux points voisins ; à cet angle la paroi se retourne d'un coup, les deux côtés s'annulent, et la roche se croyait À PLAT : du sable, de l'herbe et la lumière du ciel sur une paroi droite.
   Près d'une bouche seulement (uBo = la bouche la plus proche, w = son rayon, 0 ailleurs : un test et rien d'autre), quand la pente du TRIANGLE dessiné dit « paroi », c'est elle qui compte.
   Et la bouche elle-même : route couchée, un côté du creux est le BAS du monde, et les 60 premiers mètres recevaient sable et buissons (un côté beige taché de noir, l'autre rouge) : plus que la
   roche, la même des deux côtés et la même que dehors (g3 soir s 9312).
   Et de NUIT, un rectangle plus sombre (ou plus clair) entourait l'entrée : même couleur, même ombre, mais trois pièces (le front du tube, le bouchon, la falaise) tournées un peu autrement,
   donc trois lumières (mesuré, g1 s 5640 : la normale seule saute). Autour d'une ENTRÉE (uBn = la direction qui regarde celui qui arrive, w = 1), ce qui lui fait face prend la même
   orientation et s'en éloigne en douceur, de 230 à 360 m de l'axe (le bouchon monte à 250 m).
   `?sans=cyjonc` = avant. */
const CY_JONC=!/[?&]sans=([^&]*,)?cyjonc(,|&|$)/.test(location.search),CY_BOF={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()};
function cyJonc(U){if(!CY_JONC)return;let b=-1,d=1800,en=0;const v=(x,E9)=>{const e=x-s;if(e>-150&&Math.abs(e)<d){d=Math.abs(e);b=x;en=E9;}}; /* la prochaine bouche (jusqu'à 1,8 km : on la voit de loin), ou celle qu'on vient de passer */
  if(CY.vouT)for(let k=0;k<CY.vouT.length;k++){v(CY.vouT[k].s0,1);v(CY.vouT[k].s1,0);}if(CY.tunT&&CY.tunT.v2)v(CY.tunT.s0,0);
  if(b<0){U.uBo.value.w=0;CY_BOF.s=-1;return;}if(CY_BOF.s!==b){CY_BOF.s=b;CY_BOF.e=en;frameAt(b,CY_BOF);}U.uBo.value.set(CY_BOF.p.x,CY_BOF.p.y,CY_BOF.p.z,240);U.uBn.value.set(-CY_BOF.t.x,-CY_BOF.t.y,-CY_BOF.t.z,CY_BOF.e?1:0);}
const CY_BRU=!/[?&]sans=([^&]*,)?cybrume(,|&|$)/.test(location.search);
/* (24/12/2026, passe de sortie — VU en portrait, graine 3, s 9000) LE FOND DES TUNNELS : vue du dehors, la roche du dedans d'un tube qui tourne était aussi claire que la falaise ; la bouche se lisait
   comme un BOUCHON de pierre brune. Au-delà de 50 m du regard, ce qui n'a pas de jour s'enfonce dans le noir (−66 % à 230 m) ; autour de la caisse rien ne change. `?sans=cyfond` = l'avant. */
/* (25/12/2026) LA NUIT DANS LE TUBE : à l'ordinateur, au milieu d'un tube, la nuit, l'écran était noir pur hors des phares (vu, graine 7, s 9900 à 10500). Une faible clarté froide sur la roche, là où
   le jour n'entre pas : on lit les murs et le virage. Le jour elle ne se voit pas. Le téléphone l'a aussi depuis le 25/12/2026 (CY_TOUS). `?sans=cytubnuit` = l'avant ; `?cytubn=.05,.06,.09` : l'essayer. */
const CY_TUBN=!CY_TOUS||/[?&]sans=([^&]*,)?cytubnuit(,|&|$)/.test(location.search)?'':(/[?&]cytubn=([\d.]+,[\d.]+,[\d.]+)/.exec(location.search)||[0,'.075,.090,.125'])[1];
const CY_FOND=!/[?&]sans=([^&]*,)?cyfond(,|&|$)/.test(location.search);
/* LA BOUCHE A UNE ÉPAISSEUR DE LOIN (25/12/2026, revue du rendu) : CY_FOND assombrissait dès le bord ; à 250 m l'entrée était un aplat noir découpé dans la falaise (soir graine 14 s 6454, matin graine 73 s 3636).
   Le noir ne commence plus qu'au fond, et les premiers mètres du tube, encore au jour, prennent un peu de lumière : un bord clair, un dégradé, puis le noir. Rien ne change dehors (jour ≥ .80), ni à moins de 50 m.
   Une multiplication de plus, le même programme. `?sans=cybouche` = l'avant. */
/* ===== L'ENTRÉE EST UN TROU, PLUS UNE VITRE (25/12/2026, Sacha : « il y a des transparences sur le tunnel, et une mauvaise connexion entre le tunnel et le reste des parois ») =====
   VU (graine 3, soir, à 70 m et à 130 m de l'entrée) : une arche nette posée sur la falaise, et derrière elle la même roche, aussi claire, mais brun-gris — exactement ce qu'on voit à travers une vitre.
   Aucun objet transparent. Deux causes : le bord du tube recevait 93 % du jour (aucune marche de clarté entre dehors et dedans), et la route est couchée devant l'entrée, donc une paroi du tube est le BAS du monde
   et l'autre le haut : éclairées par le sol et par le ciel, elles prenaient une autre teinte que la falaise.
   LE REMÈDE : dans les premiers mètres (jusqu'à 170 m), toute la roche du dedans reçoit la lumière de la FALAISE (la même teinte, tout autour), et le jour y tombe d'un coup à la moitié dès l'arête, puis s'éteint
   avec la profondeur. Le bord du front, dehors, reste en plein jour : l'arête est franche. Aucun triangle, aucun appel, aucune lecture de plus. `?sans=cyseuil` = l'avant ; `?cyseuil=.19` : la part de jour au bord. */
const CY_SEUIL=CY_JONC&&!/[?&]sans=([^&]*,)?cyseuil(,|&|$)/.test(location.search)?+(/[?&]cyseuil=([\d.]+)/.exec(location.search)||[0,.19])[1]:0;
const CY_BOUCHE=/[?&]sans=([^&]*,)?cybouche(,|&|$)/.test(location.search)?0:+(/[?&]cybouche=([\d.]+)/.exec(location.search)||[0,CY_SEUIL?1.2:3])[1]; /* (CY_SEUIL) 3 rendait le bord presque aussi clair que la falaise, de loin */
/* ===== L'INTÉRIEUR DU TUNNEL (25/12/2026, Sacha : « dans le tunnel, des fois, la route, elle traverse les parois », « il y a des transparences sur le tunnel ») =====
   VU (graine 3, soir, tout le tube, tous les 70 m) :
   · LA ROUTE QUI TRAVERSE : elle est à sa place, et la paroi qui la cache au virage aussi — mais cette paroi était peinte en NOIR dès 200 m (CY_FOND, fait pour la bouche vue du dehors). On voyait la route,
     claire, coupée net dans le vide. Quand la caméra est DEDANS, le fond ne perd plus que 40 % : les parois se lisent jusqu'au virage. Vue du dehors, la bouche reste noire comme avant ;
   · LES TRANSPARENCES : la couleur d'une couche se lit à la hauteur ; sur un plafond ou un sol à plat, une seule couche couvre des dizaines de mètres, au contour flou. La couche BLEUE y dessinait un trou vers le
     ciel. Dedans, une surface à plat prend la couleur moyenne de la roche, et la couche froide devient du grès. Dehors et sur la façade, rien ne change.
   Aucune lecture de texture de plus. `?sans=cydedans` = l'avant. */
const CY_DEDANS=CY_JONC&&!/[?&]sans=([^&]*,)?cydedans(,|&|$)/.test(location.search);
/* ===== L'OURLET DU TUNNEL (25/12/2026, Sacha : « il y a des transparences sur le tunnel », « une mauvaise connexion entre le tunnel et le reste des parois ») =====
   VU (graine 3 matin s 9290, graine 9 soir s 11650, gros plans) : l'entrée se lisait encore comme une BOÎTE EN VERRE FUMÉ posée sur la falaise. CAUSE : une couche de roche se peint à sa hauteur dans le monde ; la
   bande orange de la façade passait donc l'arête et continuait dedans, au même endroit de l'image, simplement plus sombre — trait pour trait ce que montre une vitre teintée. CY_SEUIL (plus sombre dès l'arête)
   ne pouvait pas suffire : il assombrissait la vitre. REMÈDE, trois choses au même endroit :
   · les couches s'effacent sur les quinze derniers mètres de la façade (la couleur moyenne de la roche) et ne reviennent pas dans le tube : aucune bande ne passe l'arête. Dedans, une roche pleine, ses stries et ses gros pixels ;
   · l'arête est RONDE et épaisse (canyon-voute.js : la lèvre avance en quart de rond ; aOc y descend de 1 à .9765, l'épaisseur de l'ourlet) : elle prend un peu de lumière puis tourne à l'ombre ;
   · vu du dehors le dedans perd encore 22 % (l'œil n'est pas encore fait à l'ombre) ; il les retrouve en entrant.
   Le tunnel d'arrivée suit la même règle : ses bandes passaient à travers les arceaux de lumière (graine 3, s 13900), et son arche prend le même ourlet sur 30 m au lieu d'une ombre plate.
   Aucun triangle, aucune lecture de plus. `?sans=cyourlet` = l'avant. */
const CY_OURLET=!!(CY_DEDANS&&CY_SEUIL)&&!/[?&]sans=([^&]*,)?cyourlet(,|&|$)/.test(location.search);
/* ===== LA PENTE QU'ON VOIT (25/12/2026, Sacha : « il y a des transparences », « les textures clignotent ») =====
   VU (graines 1 et 3) : des voiles roses et bruns, plus clairs que le mur, tombaient du haut des falaises en rideaux droits, et les couches de la roche passaient derrière : on croyait voir au travers.
   CAUSE : la pente d'un point vient du relief exact, pris au sommet du triangle ; quand un bord de plateau tombe entre deux points de la grille, un sommet « à plat » prête son sol — son sable, son ciel —
   à tout un pan vertical. Et ce rideau sautait d'un cran à l'autre quand la maille changeait. REMÈDE : là où le triangle dessiné est nettement plus raide que cette pente, c'est lui qui compte (la règle des
   bouches de tunnel, CY_JONC, étendue à tout le relief ; les ouvrages, eux, gardent leurs normales lisses). Aucune lecture de texture. `?sans=cypente` = l'avant. */
const CY_PENTE=CY_JONC&&CY_TOUS&&!/[?&]sans=([^&]*,)?cypente(,|&|$)/.test(location.search);
/* ===== LE PIED DES PAROIS SANS PLAQUES DE VERRE (25/12/2026, Sacha : « il y a des transparences ») =====
   VU (graine 9 soir, s 12860 à 13041 ; graine 3 matin, s 10590 ; gros plans) : au pied des falaises, des plaques pâles aux bords droits, posées sur les couches comme des morceaux de vitre. ISOLÉ terme par
   terme, sur la même image figée : la couleur de la roche est continue, c'est la LUMIÈRE qui saute d'un triangle à l'autre. La maille y enjambe l'angle entre le sol et le mur : un triangle prend une part de
   la pente du sol (donc sa lumière de ciel et sa brume, pâles) ; et l'orientation propre du triangle tourne de 45° au gré de la grille. REMÈDE : la pente reste celle du triangle, mais la paroi garde sa vraie
   orientation (celle du relief exact) ; et pour la lumière et la brume, tout ce qui est plus raide que 50° compte comme un mur (60° au premier essai : les éboulis gardaient des éclats pâles, graine 7, s 6800 à 6960).
   AU LOIN (graine 9, s 340 à 400) le même voile couvrait la moitié d'une montagne : la maille de 16 à 32 m saute par-dessus la crête, l'orientation y passe d'un versant à l'autre au milieu de la face, et la moitié
   du mur que l'on voit prenait la lumière du versant caché. Une face ne tourne plus jamais le dos à son triangle (60° d'écart au plus, sur ce qui penche). Une douzaine d'opérations en tout, aucune lecture. `?sans=cypied` = l'avant. */
const CY_PIED=CY_PENTE&&!/[?&]sans=([^&]*,)?cypied(,|&|$)/.test(location.search);
/* ===== LES FILONS D'OR, ÉTEINTS (25/12/2026, Sacha : « les textures clignotent ») =====
   MESURÉ (graine 1, soir, même œil, seul le temps avance) : la roche ne bouge plus d'un pixel, sauf ses filons d'or — des traits d'un pixel de large, hachés au bord des cases, dont l'éclat montait et descendait
   toutes les trois secondes : 2,1 ‰ de l'image à s 4927, 0 sans eux. De près, des griffures jaunes sur les murs du tunnel. Ils ne se dessinent plus. `?cyfilon=1` les rallume. */
const CY_FILON=/[?&]cyfilon=1\b/.test(location.search);
/* ===== LA RIVE AU PIXEL (25/12/2026) =====
   VU (graine 1, s 5186 et 6976 à 7146, à la sortie du tunnel) : la rivière du fond en taches bleues baveuses et en zigzag, qui changeaient de forme en approchant. CAUSE : l'eau se lisait aux sommets de la maille ; la
   rivière fait 24 à 36 m de large, la maille du lointain 8 à 32 m. Elle se lit maintenant au pixel, dans la même carte (cases de 12 m, lissées) : une rive nette, qui ne bouge plus. Seulement au fond de la gorge
   (moins de 20 m au-dessus : l'eau est à 16 m au plus, mesuré), et pas sur un pan raide (là, la règle des sommets reste : CY_EAUMUR). Quatre petites lectures pour ces pixels-là, aucune ailleurs.
   Et L'EAU EST PLATE (graine 9, s 12892 ; graine 3, s 10565) : au bord de la berge elle prenait la pente du sol, donc le reflet du ciel tout entier — un éclat pêche ou blanc, net comme un bout de verre. Son reflet se
   calcule à plat ; seules les cascades (plus de 45°) gardent la pente du mur. Et l'écume des rapides est en FILETS (10 % entre eux, 55 % avant) : de loin c'était une plaque blanche unie posée sur la rivière.
   `?sans=cyrive` = l'avant. */
const CY_RIVE=CY_TOUS&&!/[?&]sans=([^&]*,)?cyrive(,|&|$)/.test(location.search);
/* ===== LA PLUIE SANS VERRE NI BARRES (25/12/2026, Sacha : « il y a des transparences ») =====
   VU (graine 12, pluie, s 5660, 8639, 10426 et 14000) : sous la pluie, le bord des falaises devenait pâle et translucide comme une vitre, un liseré blanc cernait les bosses du sol, et des barres bleu clair
   barraient les parois, jusque sur la façade du tunnel et dedans. CAUSES : le reflet du ciel sur la pierre mouillée se posait aussi sur les parois vues de biais — qui reflètent la paroi d'en face, pas le ciel ;
   les filets d'eau de l'averse étaient des colonnes de 4 m de rayon coupées par le mur : des ovales et des barres, pas des filets. REMÈDE : le reflet ne vient plus que sur le plat, deux fois et demie plus
   doux ; les filets ne se dessinent plus ; les coulées sombres de la pierre mouillée restent dehors, mais plus dans le tunnel (mo9), où elles faisaient des rangées de taches au plafond (graine 12, s 8639), ni sous aucun surplomb (graine 6, orage, le plafond de la galerie).
   `?sans=cymouille` = l'avant. */
const CY_MOUILLE=CY_TOUS&&!/[?&]sans=([^&]*,)?cymouille(,|&|$)/.test(location.search);
const CY_FISS=!/[?&]sans=([^&]*,)?cyfiss(,|&|$)/.test(location.search);
const CY_FISSK=(function(){const m=/[?&]cyfiss=([0-9.]+)/.exec(location.search),v=m?parseFloat(m[1]):10;return (Math.max(0,Math.min(30,isFinite(v)?v:10))/100).toFixed(3);})(); /* l'ombre des fissures, en nombre du shader ('0.100') */
/* ===== LE RENDU FINAL DU CANYON (2026-11-17, Sacha : « retravailler les graphismes de la map… les couleurs et le rendu général ») =====
   MESURÉ sur les photos du jeu (graine 3, matin et soir) : la gorge est presque toujours à l'ombre (soleil à 13° le matin, 6° le soir), et l'ombre de la roche tirait à
   l'ardoise bleutée (×.86,.88,1.04 puis un gris bleu jusqu'à 60 %) sous un ciel d'hémisphère bleu : des lits lie-de-vin et crème à l'ombre → un canyon LAVANDE et CRAMOISI
   (la charte : « jamais de violet en dominante de jour »), une brume de fond violette au pied des parois. Une PISTE = des constantes seulement (zéro instruction de plus
   dans le fragment, zéro texture, zéro uniforme) : la saturation des lits (`sat`), la teinte de l'ombre (`omb`), l'ardoise (sa part à l'ombre `ardK`, au fond `ardF`, sa teinte `ard`), le rebond des
   parois (`bnc`), la palette des lits posée PAR-DESSUS celle de la graine à luminance égale (`pal` : m = grès massifs, n = lits minces ; [r, v, b, part, gain]), la brume
   du fond (`cyF` des retouches : la valeur qui, fondue à 45 % vers l'ardoise comme toujours, donne la teinte voulue), et des retouches d'ambiance par météo (`bio`, appliquées après l'équilibre des maps).
   `?cypiste=A|B|C` : une piste · `?cypiste=0` ou `?sans=cyfinal` : le canyon d'avant, au bit près. */
const CY_LOOKS={
  A:{sat:'.96',omb:'.95,.94,.95',ardK:'.22',ardF:'.46',ard:'.72,.90,1.06',bnc:1.25,pal:{m:[.96,.72,.44,.62,1.0],n:[.82,.56,.36,.80,.88],f:[.44,.66,.69,.87,.83]}, /* (25/12/2026, Sacha : « il y a toujours des grisonnements ») f, le lit froid : .60,.69,.66 était presque un GRIS — bleu à l'ombre, gris clair au soleil, gris brun le soir, et ce lit tient tout le bas de la paroi. Vu en photo matin, soir, nuit (graines 3, 6, 9) : un BLEU CANARD minéral. `?cyfroid=.60,.69,.66,.80,1.0` = avant */
     maq:/[?&]sans=([^&]*,)?cybrume(,|&|$)/.test(location.search)?'vec3(.13,.26,.17),smoothstep(.54,.80,n1.a)*top*.72':'mix(vec3(.13,.27,.12),vec3(.27,.38,.15),n2.r),smoothstep(.48,.60,n2.a)*smoothstep(.42,.66,n1.a)*top*.82',rip:'mix(vec3(.10,.24,.15),vec3(.22,.40,.26),n1.r),veg*smoothstep(.30,.60,n2.g)', /* (2026-11-17, Sacha : « grès doré, mais rajoute des éléments moins chauds, pour équilibrer ») LES FROIDS de la piste A : le fond de la gorge et la brume en bleu ardoise, le maquis et la ripisylve en vert sauge (un peu plus présents), un lit gris-bleu parmi les strates (`f` : le lit gris-violet de la palette d'origine), le ciel et l'eau plus turquoise */
     bio:{canyonMatin:{hemiS:[.48,.54,.66],fillC:[.46,.54,.70],cyF:[0.907,0.969,0.945],cyZ:[.05,.34,.66],jZen:[.05,.34,.66],cyW:[.10,.66,.64],cyX:[.02,.26,.36]},canyonMidi:{hemiS:[.52,.62,.84],cyF:[0.98,1.005,0.945]},canyonSoir:{hemiS:[.36,.42,.56],fillC:[.40,.44,.62],rtT:[.78,.98,1.0],cyF:[0.835,0.733,0.727],cyW:[.10,.52,.56],cyX:[.02,.18,.28]}}},
  B:{sat:'1.08',omb:'.93,.93,.98',ardK:'.30',ardF:'.44',ard:'.76,.90,1.06',bnc:1,pal:{m:[.98,.80,.50,.72,1.04],n:[.82,.58,.38,.78,.95]},
     bio:{canyonMatin:{hemiS:[.40,.56,.82],fillC:[.40,.56,.84],cyF:[0.98,0.987,0.909]},canyonMidi:{hemiS:[.42,.62,.94],cyF:[1.016,1.024,0.945]},canyonSoir:{hemiS:[.30,.40,.62],fillC:[.32,.42,.72],rtT:[.78,.98,1.0],cyF:[0.835,0.769,0.764]}}},
  C:{sat:'.92',omb:'.92,.84,.86',ardK:'.14',ardF:'.38',ard:'.98,.88,.92',bnc:1,pal:{m:[.92,.54,.36,.75,.90],n:[.62,.30,.22,.82,.84]},
     bio:{canyonMatin:{hemiS:[.50,.50,.60],cyF:[1.053,0.66,0.436],cyZ:[.04,.36,.62],jZen:[.04,.36,.62]},canyonMidi:{cyZ:[.03,.34,.66],jZen:[.03,.34,.66],cyF:[0.998,0.751,0.6]},canyonSoir:{hemiS:[.38,.36,.50],rtT:[.78,.98,1.0],cyF:[0.98,0.551,0.4]}}}};
const CY_PISTE=(function(){if(/[?&]sans=([^&]*,)?cyfinal(,|&|$)/.test(location.search))return '0';const m=/[?&]cypiste=([^&]*)/.exec(location.search);return m?m[1]:'A';})(),CY_LOOK=Object.prototype.hasOwnProperty.call(CY_LOOKS,CY_PISTE)?CY_LOOKS[CY_PISTE]:null;
{const m9=/[?&]cyfroid=([\d.,]+)/.exec(location.search);if(m9&&CY_LOOK){const q9=m9[1].split(',').map(Number);if(q9.length===5&&q9.every(isFinite))CY_LOOK.pal.f=q9;}} /* (25/12/2026) `?cyfroid=r,v,b,part,gain` : essayer une teinte des lits froids sans toucher au code */
/* ===== LE CANYON FINI (2026-11-18, finition des maps : « le plus jolies possible tout en restant aussi optimisées qu'elles le sont ») =====
   Sur la piste A (« grès doré équilibré par des froids », le choix de Sacha du 17/11), des NOMBRES d'ambiance seulement, posés avec les retouches de la piste (lumiere-design.js,
   après l'équilibre et le plan de feu) : zéro instruction de shader, zéro texture, zéro appel, zéro triangle. `?sans=canyonfini` = l'image d'avant. Valeurs et mesures : CY_FINI_R. Nuit, pluie et orage seulement. */
const CY_FINI=!/[?&]sans=([^&]*,)?canyonfini(,|&|$)/.test(location.search);
const CY_FINI_R={
  /* LE SOIR n'est PAS dans le lot (20/11) : six essais pour le rendre moins rouge ont tous été refusés au banc (roche délavée, puis kaki, puis ombres vert mousse sur g17).
     Le soir reste donc celui d'avant ; les jeux de nombres essayés et leurs mesures sont dans passation/photos/finition-maps/canyon/NOTE.md et sur la branche finition-maps-canyon. */
  /* LA NUIT : la route bleu électrique est GARDÉE (rtT d'avant). Seuls l'ombre (hemiS [.28,.32,.64] → [.30,.27,.66]) et le remplissage glissent du bleu vers le bleu-violet,
     à luminance égale (le tour 1 assombrissait la nuit de 20 % : retiré). */
  canyonNuit:{hemiS:[.30,.27,.66],fillC:[.34,.28,.74]},
  /* LA PLUIE (hors tirage) : le ciel gris bleu passe au bleu canard, la brume ardoise turquoise, les nuages un cran plus froids, le rebond de la roche mouillée terre cuite.
     Tour 3 (« plus fun ») : la route mouillée prend le bleu (rtT [1.05,1,.86] → [.82,1,1.14]) au lieu du gris ; tour 4 : vers le CANARD, plus vert ([.76,1.04,1.10]).
     Chroma Lab de la route (bas de l'image) : avant → tour 4, 7,8 → 24,5 en course, 10,9 → 29,3 vue figée. */
  /* (25/12/2026) la brume reprend la couleur de l'horizon : turquoise ([.34,.46,.52]), elle découpait les montagnes du fond en plaques bleu clair, comme des trous dans le décor */
  canyonPluie:{fog:[.40,.44,.50],fogCj:[.46,.52,.56],fogIn:[.50,.58,.62],hemiS:[.44,.56,.70],cyF:[.42,.54,.60],cyL:[.72,.46,.36],rtT:[.76,1.04,1.10],sat:1.12,
    cyZ:[.10,.24,.36],jZen:[.10,.24,.36],cyM:[.20,.36,.44],jMid:[.20,.36,.44],cyC:[.46,.52,.58],cyD:[.15,.20,.27]},
  /* L'ORAGE (hors tirage) : la nuit d'orage bleu-noir passe à l'indigo-violet, à luminance d'avant (l'ombre [.28,.36,.54] → [.30,.28,.60]), le ciel et les mesas au violet. */
  canyonOrage:{fog:[.07,.07,.17],fogCj:[.20,.16,.34],fogIn:[.22,.20,.36],hemiS:[.30,.28,.60],fillC:[.38,.32,.74],cyF:[.17,.16,.30],
    cyZ:[.03,.02,.09],jZen:[.03,.02,.09],cyM:[.08,.05,.15],jMid:[.08,.05,.15],cyH:[.16,.10,.24],jHor:[.16,.10,.24],cyC:[.18,.15,.28],cyR:[.10,.08,.17]}};
if(CY_FINI&&CY_PISTE==='A')for(const k in CY_FINI_R)CY_LOOK.bio[k]=Object.assign(CY_LOOK.bio[k]||{},CY_FINI_R[k]);
/* ===== LES GROS PIXELS SANS GRÉSILLEMENT (2026-12-24, Sacha : « magnifique, sans bug ni clignotement ») =====
   MESURÉ (oeil.cjs mesure, la roche seule, graine 3 matin, caméra avancée de 0,4 m par image) : 8,9 à 12,8 ‰ des pixels de roche montent puis redescendent sur trois images de suite.
   ISOLÉ à chaud, une ligne à la fois : la NUANCE de chaque case (±10 % de clarté) et son joint font tout (sans elle 0,7 ‰) ; les facettes, les cannelures et la position lue, presque rien.
   CAUSE : la case est un tirage au sort net (floor), sans fondu ; sur une paroi rasante elle devient plus étroite qu'un pixel et l'image grésille ; de près, un pixel saute d'une case à
   l'autre à chaque image. LE REMÈDE : quatre cases voisines fondues l'une dans l'autre (un « plus proche voisin » lissé : le plat de la case reste, son bord s'étale sur 60 % de la case, et
   au moins sur l'empreinte du pixel), dans le plan du mur ; la force s'éteint quand la case passe sous le pixel. La nuance passe de ±10 à ±8 %, la facette de ,20 à ,15, le joint s'en va.
   ESSAYÉS et non gardés : un bord qui s'éteint sans regarder la voisine (0,9 ‰, mais des points isolés, une passoire), un fondu de 24 % (2,1 à 4,1 ‰). Même nombre de tirages (8),
   aucune lecture de texture, aucun programme en plus. L'ordinateur d'abord ; le téléphone aussi depuis le 25/12/2026 (CY_TOUS). `?sans=cylisse` = l'avant. */
const CY_LISSE=CY_TOUS&&!/[?&]sans=([^&]*,)?cylisse(,|&|$)/.test(location.search);
/* ===== TOUTE PAROI RAIDE EST DE LA ROCHE (2026-12-25, Sacha : « magnifique ») ===== sous la porte de la graine 9 un mur entier était un aplat orange : le champ du relief y dit « terre » (part de roche
   nulle), et sans elle ni cannelures, ni facettes, ni ombre froide. La part de roche monte maintenant avec la pente (de 46° à 68°), dans la couleur seulement : le relief ne bouge pas. `?sans=cyraide` = l'avant. */
const CY_RAIDE=CY_TOUS&&!/[?&]sans=([^&]*,)?cyraide(,|&|$)/.test(location.search);
/* ===== LA ROCHE DES TUNNELS (2026-12-24, Sacha : « la texture du tunnel n'est pas celle des parois ») =====
   REPRODUIT (matin, graines 6, 7, 8, 9 et 24) : le tube de la phrase du mur sortait en facettes beiges et brunes, une couleur unie par case de 6 × 9 m ; le tunnel d'arrivée en dégradés lisses, sa
   façade en grandes bandes plates entre deux parois pleines de détail. CAUSE : trois matières à part (deux sans éclairage, une à couleurs de sommet) qui imitaient la roche par une couleur
   cuite. LE REMÈDE : la matière des parois elle-même (cyFS, variante T9), avec un attribut par sommet, aJ : rvb = la lumière cuite du dedans (les anneaux, le portail), a = la part du dehors.
   À a = 1 et rvb = 0 c'est la paroi, au bit près ; dedans (a < .9) ni soleil, ni brume de fond, ni sable, ni maquis, ni averse, et la brume d'horizon s'éteint avec a (celle du soir noyait
   le tunnel de rouge). Un plafond se lit par-dessus (x·z), plus de traînées. La variante REMPLACE la matière double face des ouvrages (`.b`, à qui il ne manque que l'attribut : sa valeur par
   défaut est « dehors ») : aucun programme de plus, et les deux matières sans éclairage s'en vont. L'ordinateur seulement ; `?sans=cyroche` = l'avant. */
const CY_ROCHE=!ALLEGE&&CY_TEX&&!/[?&]sans=([^&]*,)?cyroche(,|&|$)/.test(location.search);
/* PAS DE PIXEL NOIR (2026-12-24) : le produit de deux directions normées dépasse 1 d'un rien quand on regarde une face bien en face ; `pow` d'un nombre négatif n'est pas défini, la carte graphique rend NaN
   (même multiplié par 0 : le terme de la pluie se calcule aussi par temps sec) et le halo l'étale en tache noire. Vu et mesuré sur les nuages par une autre session ; ici, la base est bornée PAR
   PRÉCAUTION, sur toutes les versions : la valeur ne change nulle part ailleurs. `?sans=cynunoir` = l'avant. */
const CY_COULEE=CY_TOUS&&!/[?&]sans=([^&]*,)?cycoulee(,|&|$)/.test(location.search); /* (24/12) LES COULÉES DE L'AVERSE DEBOUT : lues dans un bruit deux fois plus large que haut, elles sortaient en taches couchées ; le bruit des cannelures (17 m de large, 89 de haut) les fait couler */
const CY_NUNOIR=!/[?&]sans=([^&]*,)?cynunoir(,|&|$)/.test(location.search);
/* ===== LES PAROIS NE GRISONNENT PLUS (2026-12-24, Sacha : « les parois grisonnent ») =====
   MESURÉ sur la roche seule (Lab, graine 7, matin, 16 points) : 11,6 % de pixels gris (chroma < 16), jusqu'à 51 %. TROIS CAUSES, chacune éteinte seule :
   · L'ARDOISE se comptait depuis la CAMÉRA (tout ce qui est 40 à 380 m plus bas qu'elle) : la même paroi virait au gris quand la route montait (s 7400 : 17,7 % de gris, 5,6 % sans elle). Elle se compte
     maintenant dans la gorge (dk : le tiers du bas) et sur le sol seulement ; une roche presque sans couleur (les lits crème) ne reçoit plus celle de l'ombre : le mélange en faisait du béton ;
   · LA BRUME DU FOND, froide, montait sur le pied des murs et couvrait dès le premier mètre (s 9000 : 15,8 % → 1,7 % sans elle) : elle reste au sol et vient avec la distance. Le sol compte : quand la route roule sur la paroi, il se voit comme un mur ;
   · LE LIT GRIS-BLEU de la piste A faisait 15 à 26 m de haut : une route qui le longe n'avait plus que du béton autour d'elle (s 13960 : 51 %). Il devient un LISERÉ de 7 m (cyStratesDonnees),
     ses voisins prennent la place : le froid voulu par Sacha (17/11) reste, en filet.
   L'ordinateur d'abord ; le téléphone aussi depuis le 25/12/2026 (CY_TOUS). `?sans=cygris` = l'avant. */
const CY_GRISK={omb:CY_PC?'.32':'.10', /* (25/12/2026) au téléphone, toute la falaise est maintenant de la roche (CY_RAIDE) : à .32 le grès doré de Sacha virait au saumon ; à .10 il garde sa couleur, et le tunnel la même que la falaise */fond:'.06',sat:'.12,.45',br:'.55',mur:'.30'}; /* omb : l'ombre fraîche des lits vifs · fond : l'ardoise du sol · sat : à partir de quelle couleur un lit la reçoit · br, mur : la brume au loin, sa part sur les murs */
const CY_TUNK={sat:'.70',bas:'.80',rel:'.24',pou:'.40',pouC:'.74,.56,.42'}; /* la lumière cuite sur le grès : sa part de couleur (la chaîne de l'image sature déjà), son fond, l'accroche du relief fin · pou, pouC : la poussière claire du dedans, qui rapproche les lits (dans la pénombre, un lit d'ardoise devenait un trou noir) */
/* LE PLAFOND DES OUVRAGES (24/12/2026, avec CY_ENVERS, canyon-v3.js) : hors des tunnels, une face tournée vers le bas était lue comme une PAROI — les cannelures verticales s'y étiraient en
   traînées qui partaient en éventail dans les phares, la nuit. Elle se lit à plat, et reste 40 % plus sombre que la paroi d'à côté : elle ne voit que le sol. Le relief, lui, n'a aucune
   face vers le bas : rien ne change pour lui. `?sans=cyplafond` = avant. */
const CY_PLAFOND=!/[?&]sans=([^&]*,)?cyplafond(,|&|$)/.test(location.search);
function cyFS(CYD,T9){return ['uniform sampler2D uNZ,uSTR;uniform vec3 uCam,uSunD,uSunC,uSky,uGnd,uFillC,uFillD,uBnc,uRkT,uWS,uWD,uSkH,uSkZ,uMist,uMud,uPhP,uPhD,uPhC;uniform vec4 uQ,uBo,uBn;uniform float uTime,uFlash,uWet;',
  'varying vec3 vW,vN;varying vec4 vA,vB;varying float vWL;'+(T9?'varying vec4 vJ;':''),'#ifdef CY_OCC','varying float vOc;','#define CY_JOUR vOc','#else','#define CY_JOUR 1.','#endif', /* CY_JOUR : le jour qui arrive là (1 dehors). L'ombre du dehors vire à l'ardoise et perd la moitié de sa couleur ; dans un tunnel tout est à l'ombre : la roche y sortait gris-beige à côté d'une paroi rouge */'#ifdef CY_LUM','varying vec3 vCol;','#endif','#include <fog_pars_fragment>',
  ...(CY_RIVE?['#ifdef CY_SOL9','uniform sampler2D uTM;uniform vec4 uFD;uniform vec2 uFN;','float rive9(vec2 p){vec2 q=p*uFN-.5,i=floor(q),f=q-i,u=1.-f,f2=f*f,w0=u*u*u/6.,w1=(4.-6.*f2+3.*f2*f)/6.,w3=f2*f/6.,g0=w0+w1,g1=1.-g0,a=(i-.5+w1/g0)/uFN,b=(i+1.5+w3/g1)/uFN;return g0.y*(g0.x*texture2DLodEXT(uTM,a,0.).r+g1.x*texture2DLodEXT(uTM,vec2(b.x,a.y),0.).r)+g1.y*(g0.x*texture2DLodEXT(uTM,vec2(a.x,b.y),0.).r+g1.x*texture2DLodEXT(uTM,b,0.).r);}','#endif']:[]), /* (CY_RIVE) la carte de l'eau, lissée sur 4 × 4 cases en quatre lectures */
  'float gCs;', /* (2026-10-25, Sacha : « retravaille les textures, inspire-toi de la forêt : des gros pixels, mais lisses ») LES GROS PIXELS DE LA ROCHE : gCs = la case sous ce pixel (~10 px d'écran, par paliers doublés fondus l'un dans l'autre) */
  'vec4 tl(sampler2D t,vec2 uv,float sh){return texture2DLodEXT(t,uv,max(log2(gCs*256.*sh),0.));}', /* une lecture au niveau de mip de la case : elle montre la MOYENNE de ce qu'elle couvre (pas de trait aux arêtes, pas de grésillement) */
  HLW_GLSL,CY_LISSE?'vec4 h42(vec2 p){vec4 q=fract(p.xyxy*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}'+ /* un tirage : la nuance et les trois axes de la facette */
    'vec4 cas(vec2 p,vec2 f){p-=.5;vec2 i=floor(p),w=clamp(f*.5,.30,.5),t=smoothstep(.5-w,.5+w,p-i);return mix(mix(h42(i),h42(i+vec2(1.,0.)),t.x),mix(h42(i+vec2(0.,1.)),h42(i+vec2(1.)),t.x),t.y)-.5;}'+ /* quatre cases fondues (f : l'empreinte du pixel, en cases) */
    'vec3 gro(vec3 p,vec3 f){p-=.5;vec3 i=floor(p),w=clamp(f*.5,.30,.5);return i+.5+smoothstep(.5-w,.5+w,p-i);}': /* la position lue : le centre de la case, rejoint en douceur */
    'float dhc(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}',
  'vec4 twp(sampler2D t,vec3 w,float k,float sh,float sv){return mix(tl(t,vec2(w.x*sh,w.y*sv),sh),tl(t,vec2(w.z*sh,w.y*sv),sh),k);}', /* une paroi lue par ses deux plans fixes (x·y et z·y), mélangés selon la normale */
  'void main(){vec3 N=normalize(vN),Vv=uCam-vW;float dist=length(Vv);vec3 V=Vv/max(dist,.001);',
  '  float wat=vA.x*(1.-smoothstep(1.5,5.,vW.y-vWL)),dep=vA.y,rk=clamp(vA.z,0.,1.),'+(T9?'jr=clamp(vJ.a,0.,1.),dh=smoothstep(.90,1.,jr),lit=clamp(vA.w,0.,1.)*dh,':'lit=clamp(vA.w,0.,1.),')+'veg=vB.x,fo=vB.y,dk=clamp(vB.z,0.,1.),fl=vB.w,stp=clamp(1.-N.y,0.,1.);',
  ...(CY_RIVE?['#ifdef CY_SOL9','  {vec2 px9=fwidth(vW.xz);if(vW.y<fl+20.){float d9=rive9((vW.xz-uFD.xy)*uFD.zw)*25.5,w9=clamp((px9.x+px9.y)*.05,.10,.45),m9=smoothstep(.55-w9,.55+w9,d9);wat=m9*mix(1.,wat,smoothstep(.30,.60,stp));dep=max(dep,d9*1.3);fo*=m9;}}','#endif']:[]), /* (CY_RIVE) l'eau de plus de 55 cm ; le bord fond sur la largeur d'un pixel */
  ...(CY_JONC?['#if __VERSION__>=300',...(CY_PENTE?['#ifdef CY_SOL9','  {vec3 Ng=cross(dFdx(vW),dFdy(vW));Ng*=(dot(Ng,V)<0.?-1.:1.)/max(length(Ng),1e-6);float kj=smoothstep(.12,.45,N.y-Ng.y);'+(CY_PIED?'float lg9=length(Ng.xz);vec2 dg9=Ng.xz/max(lg9,1e-4);N.xz+=dg9*(max(.5*length(N.xz)-dot(N.xz,dg9),0.)*smoothstep(.2,.5,lg9));N=normalize(N);vec2 hz9=N.xz+Ng.xz*.15;Ng=vec3(hz9/max(length(hz9),1e-4)*sqrt(max(1.-Ng.y*Ng.y,0.)),Ng.y).xzy;':'')+'N=normalize(mix(N,Ng,kj)+vec3(0.,1e-5,0.));stp=clamp(1.-N.y,0.,1.);rk=max(rk,kj);veg*=1.-kj;fo*=1.-kj;}','#endif']:[]),'  if(uBo.w>0.){vec3 Ng=cross(dFdx(vW),dFdy(vW));Ng*=(dot(Ng,V)<0.?-1.:1.)/max(length(Ng),1e-6);float kj=smoothstep(.12,.45,N.y-Ng.y)*(1.-smoothstep(uBo.w*.75,uBo.w,distance(vW,uBo.xyz)));N=normalize(mix(N,Ng,kj)+vec3(0.,1e-5,0.));vec3 dB=vW-uBo.xyz;float hB=dot(dB,uBn.xyz),rB=length(dB-uBn.xyz*hB),kf=uBn.w*(1.-smoothstep(45.,95.,abs(hB)))*smoothstep(40.,64.,rB)*(1.-smoothstep(230.,360.,rB))*smoothstep(.12,.42,dot(N,uBn.xyz));N=normalize(mix(N,uBn.xyz,kf*.85));stp=clamp(1.-N.y,0.,1.);rk=max(rk,kj);veg*=1.-kj;fo*=1.-kj;}','#endif']:[]),
  ...(CY_RAIDE&&!T9?['  rk=max(rk,smoothstep(.30,.62,stp)*(1.-wat));']:[]),
  '  float Lq=log2(max(dist*.012,.6)/.6),lq=floor(Lq),wq=Lq-lq,s0=.6*exp2(lq),wc='+(CY_FIN?'wq*wq':'wq')+';gCs=s0*(1.+wq);'+(CY_LISSE?'vec3 fw=fwidth(vW)/s0,Wq=mix(gro(vW/s0,fw)*s0,gro(vW/(s0*2.),fw*.5)*s0*2.,wc),Pc=Wq+(vW-Wq)*.3;':'vec3 c0=floor(vW/s0),c1=floor(vW/(s0*2.)),Wq=mix((c0+.5)*s0,(c1+.5)*s0*2.,wc),Pc=Wq+(vW-Wq)*.3;'), /* la position lue AU CENTRE de sa case (aux 3/10 près : lisse) ; deux grilles, la fine et la double, fondues */
  CY_LISSE?'  vec3 aN9=abs(N);vec2 pl=aN9.y>.8?vW.xz:(aN9.x>aN9.z?vW.zy:vW.xy),fp=aN9.y>.8?fw.xz:(aN9.x>aN9.z?fw.zy:fw.xy);vec4 hq=mix(cas(pl/s0,fp),cas(pl/(s0*2.)+57.,fp*.5),wc)*(1.-smoothstep(.35,1.,max(fp.x,fp.y)/(1.+wq)));': /* les cases dans le plan du mur (x·y, z·y, ou x·z sur les replats) ; éteintes sous le pixel */
    '  vec3 f0=fract(vW/s0),f1=fract(vW/(s0*2.)),e0=min(f0,1.-f0),e1=min(f1,1.-f1);float eg=mix(smoothstep(0.,.16,min(e0.x,min(e0.y,e0.z))),smoothstep(0.,.16,min(e1.x,min(e1.y,e1.z))),wc),hq=mix(dhc(c0),dhc(c1+57.),wc);', /* le bord de la case (un peu dans l'ombre) · sa nuance */
  '  float wX=abs(N.x)/(abs(N.x)+abs(N.z)+.001),wl=smoothstep(.10,.30,stp);',
  CY_PLAFOND?'  wl=smoothstep(.10,.30,1.-abs(N.y));':'#ifdef CY_OCC\n  wl=smoothstep(.10,.30,1.-abs(N.y));\n#endif', /* un plafond se lit à plat, comme un sol */
  '  vec4 n0=tl(uNZ,Pc.xz/2600.,1./2600.),n1=mix(tl(uNZ,Pc.xz/170.,1./170.),twp(uNZ,Pc,wX,1./170.,1./170.),wl),n2=mix(tl(uNZ,Pc.xz/31.,1./31.),twp(uNZ,Pc,wX,1./31.,1./31.),wl),nv=twp(uNZ,Pc,wX,1./140.,1./70.);', /* sur une paroi le bruit se déroule le long du mur : plus de fenêtres étirées. (2026-10-25, Sacha : « la texture grésille, des spirales, des traits ») l'ancien axe `dot(position, tangente de la normale)` tournait d'un pixel à l'autre (spirales) et partait au hasard sur les surfaces presque plates (grésillement) : on mélange maintenant les LECTURES des deux plans fixes x/z */
  ...(CYD>=1?['  vec4 nf=mix(tl(uNZ,vec2(Pc.x/17.,Pc.y/89.),1./17.),tl(uNZ,vec2(Pc.z/17.,Pc.y/89.),1./17.),wX);float fx=wl*rk*(1.-smoothstep(200.,700.,dist));vec3 Tg=normalize(vec3(-N.z,0.,N.x)+vec3(1e-4,0.,1e-4));'+'']:[]),
  /* LES STRATES : la colonne relue à la hauteur, gondolée par deux bruits (les couches ondulent et plongent doucement) */
  ...(CY_DEDANS?['#ifdef CY_OCC','  float dd9=1.-smoothstep(.90,.975,vOc),pl9=smoothstep(.45,.95,abs(N.y));',...(CY_OURLET?['#ifndef CY_LUM','  float ou9=(1.-dd9)*clamp((1.-vOc)*42.5,0.,1.),oe9=uBn.w*smoothstep(-90.,10.,dot(uCam-uBo.xyz,uBn.xyz));','#define CY_PLAT9 max(dd9*max(pl9*6.,5.),smoothstep(0.,.6,ou9)*4.7)','#else','#define CY_PLAT9 dd9*max(pl9*6.,5.)','#endif']:['#define CY_PLAT9 dd9*pl9*6.']),'#else','#define CY_PLAT9 '+(CY_OURLET&&T9?'(1.-dh)*5.':'0.'),'#endif']:[]), /* (CY_DEDANS) dd9 : dans le tube, jusqu'au bord de la bouche (la façade est à .98 et plus) ; pl9 : à plat (sol, plafond) — la couche s'y lit floue (la moyenne de 240 m) */
  '  float sy=(Pc.y+34.*(n0.r-.5)+4.*(n1.g-.5))/'+('3.7')+';vec4 st=texture2DLodEXT(uSTR,vec2(.5,sy/1024.),max(log2(gCs/3.7),'+(CY_DEDANS?'CY_PLAT9':'0.')+'));'+('vec3 rc=st.rgb*st.rgb*(.95+.10*n1.b);rc=max(mix(vec3(dot(rc,vec3(.3,.55,.15))),rc,'+(CY_LOOK?CY_LOOK.sat:'1.32')+'-.22*uWet),0.);'+(CY_TEX?'{float Lr=dot(rc,vec3(.3,.55,.15));rc=max(rc,vec3(Lr)*vec3(.6,.5,.42));}':'')), /* (2026-11-03) sous la pluie la roche perd un peu de son éclat (la charte : saturation ≤ 1,05 sous la pluie) */
  ...(CYD>=1?['  rc*=vec3(1.+.35*(n0.g-.5),1.,1.-.42*(n0.g-.5));rc*=1.+(nf.g-.5)*.62*fx;']:[]), /* la dérive de teinte au kilomètre (chaud ↔ froid) · les cannelures : des bandes verticales plus claires, plus sombres */
  ...(CYD>=2&&!CY_LISSE?[CY_FISS?'  rc*=1.-'+CY_FISSK+'*(1.-smoothstep(0.,.03,abs(nf.b-.5)))*fx*(1.-smoothstep(90.,220.,dist));':'  rc*=1.-.30*(1.-smoothstep(0.,.03,abs(nf.b-.5)))*fx;']:[]), /* les fissures : de fines lignes sombres, verticales — adoucies et fondues au loin (CY_FISS, « LES GRIFFURES DE L'ORDINATEUR ») */
  ...(CY_LISSE?[]:['  float lb=fract(Pc.y*.42+n1.b*.6);rc*=1.-'+('(.025+.035*st.a)*smoothstep(.65,1.,lb)*(1.-smoothstep(120.,420.,dist))')+'*rk;']), /* (24/12, CY_LISSE) ni litage ni fissures : entre deux cases la lecture va vite d'un centre à l'autre, tout trait fin s'y écrasait en une ligne le long du bord — un quadrillage */ // le litage des grès, horizontal (fondu au loin : des rayures de 2,4 m moiraient)
  ...(CY_DEDANS?['#ifdef CY_OCC','  {float fr9=dd9*max(smoothstep(.15,.35,rc.b/max(rc.r,.03))*smoothstep(.60,.78,rc.b/max(rc.g,.03)),pl9*.85);rc=mix(rc,vec3(dot(rc,vec3(.3,.55,.15)))*vec3(1.62,.80,.44),fr9);}','#endif']:[]), /* (CY_DEDANS) la couche froide devient du grès de la même clarté. Froid = autant de bleu que de vert, et plus du tiers du rouge : aucun lit chaud des six palettes ne passe ce seuil, et le bord flou d'un lit bleu le passe */
  '  float vr=smoothstep(.55,.82,nv.r)*smoothstep(.35,.8,stp)*rk;rc=mix(rc,rc*vec3(.74,.62,.60),vr*.28);', // le VERNIS du désert
  '  vec3 sab='+('vec3(.95,.50,.29)*(.96+.08*n1.r)')+';float top=smoothstep(.72,.9,N.y)'+(T9?'*dh;rc=mix(rc,vec3('+CY_TUNK.pouC+')*(.92+.16*n1.r),'+CY_TUNK.pou+'*(1.-dh))':'')+';','#ifdef CY_OCC','  top*=smoothstep('+(CY_JONC?'.985':'.86')+',1.,vOc);','#endif','  vec3 col=mix(rc,mix(rc,sab,.62),top*rk);', /* (24/12/2026) rien ne pousse et pas de sable dans un tunnel */
  '  col=mix(col,'+(CY_LOOK&&CY_LOOK.maq?CY_LOOK.maq:'vec3(.10,.19,.03),smoothstep(.64,.86,n1.a)*top*.55')+');', // le maquis sur les replats
  '  float bas=(1.-smoothstep(.2,.5,rk))'+(CY_SOL?'*(1.-wl)':'')+';vec3 sol=sab*'+(CY_BRU?'(.84+.32*n2.b)*mix(vec3(1.),vec3(.80,.68,.60),smoothstep(.42,.72,n1.g)*.55)*':'')+'('+('.98+.03*(1.-smoothstep(60.,240.,dist))')+'*sin(dot(Pc.xz,vec2(.83,.41))*1.6+n2.g*5.));col=mix(col,sol,bas*(1.-wat));',
  '  col=mix(col,'+(CY_TEX?(CY_LOOK&&CY_LOOK.rip?CY_LOOK.rip:'mix(vec3(.12,.21,.06),vec3(.24,.35,.11),n1.r),veg*smoothstep(.36,.64,n2.g)'):'mix(vec3(.05,.10,.03),vec3(.16,.24,.06),n1.r),veg*smoothstep(.42,.58,n2.g)')+'*(1.-wat)'+(CY_SOL?'*(1.-wl)':'')+');', // la ripisylve — (24/12) jamais sur une paroi (wl : 0 à plat, 1 au-delà de 45°)
  '  col*=uRkT*(1.-.22*uWet*(1.-wat));', /* (2026-11-03) la pierre mouillée, assombrie de 22 % (35 % avant : sous la pluie et l'orage la gorge tombait au noir) */
  CY_LISSE?'  col*=1.+vec3(.18,.10,.04)*mix(.7,1.,lit)*hq.x;': /* la nuance de la case passe par la TEINTE plus que par la clarté, et moins à l'ombre : on lit les gros pixels, la lumière saute d'un tiers de moins */
'  col*=(.90+.20*hq)*mix('+(CY_JOINT?'.95':'.84')+',1.,eg);', /* (2026-11-14, les textures : le bord à 16 % d'ombre traçait un JOINT net autour de chaque case, un carrelage — surtout la nuit et sous la pluie ; « des gros pixels, mais lisses » : 5 %, la nuance de la case reste ; ?sans=cyjoint = l'avant) chaque case sa nuance (±10 %), son bord un peu dans l'ombre : on lit les gros pixels, comme les mini-cubes de la forêt */
  ...(CYD>=2?['  vec3 Nb=normalize(N+fx*((nf.g-.5)*1.4*Tg+(nf.r-.5)*.8*vec3(0.,1.,0.)));']:['  vec3 Nb=N;']), /* le relief fin : la normale tordue par les cannelures (la lumière rasante y accroche des arêtes) */
  CY_LISSE?'  Nb=normalize(Nb+hq.yzw*.15*rk);':'  Nb=normalize(Nb+(mix(vec3(dhc(c0+3.1),dhc(c0+7.7),dhc(c0+11.3)),vec3(dhc(c1+60.),dhc(c1+64.),dhc(c1+68.)),wc)-.5)*.2*rk);', // chaque case sa facette : elle attrape la lumière à sa façon
  ...(CY_SEUIL?['#ifdef CY_OCC','  vec3 Nt=N;float sT=stp;if(uBn.w>0.){float kd=(1.-smoothstep(.74,.86,vOc))*(1.-smoothstep(40.,170.,-dot(vW-uBo.xyz,uBn.xyz)))*.95;N=normalize(mix(N,uBn.xyz,kd));Nb=normalize(mix(Nb,uBn.xyz,kd));stp=clamp(1.-N.y,0.,1.);}','#endif']:[]), /* (CY_SEUIL) le dedans tourné vers le jour, comme la falaise : pour la lumière seulement (les textures gardent leur mur) */
  ...(CY_PIED?['#ifdef CY_SOL9','  float sq9=stp;{float yq9=mix(.14,N.y,smoothstep(.64,.96,N.y));vec3 Nq9=normalize(vec3(N.x,0.,N.z)/max(length(N.xz),1e-4)*sqrt(max(1.-yq9*yq9,0.))+vec3(0.,yq9,0.));Nb=normalize(Nb+Nq9-N);N=Nq9;stp=1.-yq9;rk=max(rk,smoothstep(.30,.62,stp)*(1.-wat));}','#endif']:[]), /* (CY_PIED) la pente lue par la lumière et la brume ; l'ombre fraîche des parois (rk) la suit, sinon la crête des talus sortait en liseré orange vif sur l'ordinateur */
  '  float ndl=max(dot(Nb,uSunD),0.);',
  '  vec3 Lc=uSunC*ndl*lit+mix(uGnd,uSky,N.y*.5+.5)*(1.-.5*dk)+uBnc*(1.-.65*lit)*(.35+.65*dk)*(.55+.45*stp)+uFillC*max(dot(N,uFillD),0.)*.6+(uSunC*.10+uSky*.22+uBnc*.18)*(.55+.45*stp);', /* le plancher : l'ombre d'un désert reste claire (ciel + rebond), jamais noire */
  '  Lc+=uSunC*vec3(1.,1.1,1.2)*(1.-smoothstep(.04,.5,uSunD.y))*pow(1.-smoothstep(.1,.9,dk),1.4)*(1.-lit)*(.4+.6*stp)*rk*'+(CYD>=1?'.42':'.26')+';', /* LA LUEUR D'ALTITUDE : le soleil rasant n'atteint pas le fond, mais le HAUT des parois en garde la lueur (dorée, un peu rose) ; le bas reste dans le violet */
  ...(CY_SEUIL?['#ifdef CY_OCC','  N=Nt;stp=sT;','#endif']:[]),
  ...(CY_PIED?['#ifdef CY_SOL9','  stp=sq9;','#endif']:[]),
  '  if(dist<220.){float gr=twp(uNZ,Pc,wX,1./5.3,1./5.3).g*wl+tl(uNZ,Pc.xz/5.3,1./5.3).g*(1.-wl);col*=1.+(gr-.5)*'+('.06')+'*(1.-smoothstep(90.,220.,dist));}',
  (CY_TEX?'  vec3 Am=uSky+uGnd+uSunC*.5;float Lk=dot(col,vec3(.3,.55,.15)),Am1=dot(Am,vec3(.3333)),Wf=clamp(.48+.55*Am1,.5,1.);vec3 cN=mix(col,vec3(Lk),.10+.40*CY_JOUR)*pow(.42/clamp(Lk,.10,.42),.75),c=max(col*Lc,cN*mix(vec3(1.),Am/max(Am1,.05),.6)*(.41*Wf*(.86+.22*dot(Nb,vec3(.37,.56,.74)))));{float Lo=dot(c,vec3(.3,.55,.15));c=max(c,vec3(Lo)*vec3(.5,.44,.34)*(1.-.7*lit));}':'  vec3 c=max(col*Lc,col*vec3(.36,.26,.25)*(.5+.5*lit)+col*uSky*.22);'), /* jamais de noir franc : un grès à l'ombre reste brun */
  '  c*=mix(vec3(1.),vec3('+(CY_LOOK?CY_LOOK.omb:'.86,.88,1.04')+'),(1.-lit)*.55*rk);', /* l'ombre de la roche tire au FROID (la bible) — (2026-11-03, passe maps cohérentes) ardoise et non plus magenta : `.80,.70` coupait le vert, l'ombre des gorges sortait mauve (la charte : jamais de violet en dominante de jour) */
  ...(CY_GRIS?(CY_V3SH?['  {float om=clamp((1.-lit)*rk*'+(CY_GRIS?CY_GRISK.omb:CY_LOOK?CY_LOOK.ardK:'.34')+'+'+(CY_GRIS?'smoothstep(.60,1.,dk)*smoothstep(.30,.80,N.y)*'+CY_GRISK.fond:'smoothstep(40.,380.,uCam.y-vW.y)*'+(CY_LOOK?CY_LOOK.ardF:'.40'))+'*(1.-wat),0.,.6);'+(CY_GRIS?'float mx=max(st.r,max(st.g,st.b)),mn=min(st.r,min(st.g,st.b));om*=smoothstep('+CY_GRISK.sat+',1.-mn*mn/max(mx*mx,.0004));':'')+'c=mix(c,vec3(dot(c,vec3(.30,.55,.15)))*vec3('+(CY_LOOK?CY_LOOK.ard:'.82,.90,1.08')+'),om);}']:[]):(CY_V3SH?['  {float om=clamp((1.-lit)*rk*'+(CY_LOOK?CY_LOOK.ardK:'.34')+'+smoothstep(40.,380.,uCam.y-vW.y)*'+(CY_LOOK?CY_LOOK.ardF:'.40')+(CY_BRU?'*smoothstep(150.,520.,dist)':'')+'*(1.-wat),0.,.6)*CY_JOUR;c=mix(c,vec3(dot(c,vec3(.30,.55,.15)))*vec3('+(CY_LOOK?CY_LOOK.ard:'.82,.90,1.08')+'),om);}']:[])), /* (V3, évaluation de Sacha : « l'image est monochrome ») l'ombre de la roche et le fond de la gorge (sous la caméra) perdent leur rouge vers l'ARDOISE — un gris bleu de même lumière, jamais du violet (la charte) : le soleil chaud contre l'ombre froide */
  ...(CYD>=1&&CY_FILON?['  {float vz=smoothstep(.60,.80,n0.b)*(1.-smoothstep(0.,'+(CY_TEX?'.010':'.014')+',abs(n1.r-.5)))*fx;c+=vec3(1.,.72,.22)*vz*(.55+.45*sin(uTime*2.1+n1.g*40.))*'+(CY_TEX?'(.12+.88*lit)*clamp((uSunC.r-uSunC.b)*2.,0.,1.)*(1.-uWet)':'(.30+.70*lit)')+';}']:[]), /* LES FILONS D'OR : de rares veines (un cinquième des falaises, une ligne tous les 40 m) qui brillent par moments — éteints le 25/12/2026 (CY_FILON) */
  ...(T9?['  c=c*jr+mix(vec3(dot(col,vec3(.3,.55,.15))),col,'+CY_TUNK.sat+')*vJ.rgb*4.*('+CY_TUNK.bas+'+'+CY_TUNK.rel+'*dot(Nb,vec3(.37,.56,.74)));']:[]), /* dedans : ce qui reste du dehors + la lumière cuite sur le même grès (le relief fin y accroche encore) */
  '  if(wat>.01){vec4 nw=texture2D(uNZ,vW.xz/16.+uTime*vec2(.021,.033)),nw2=texture2D(uNZ,vW.xz/41.-uTime*vec2(.013,.008));',
  '    vec3 Nw=normalize('+(CY_RIVE?'mix(vec3(0.,1.,0.),N,smoothstep(.30,.60,stp))':'N')+'*3.+vec3(nw.r+nw2.g-1.,0.,nw.g+nw2.r-1.)*(1.-stp));vec3 wc=mix(uWS,uWD,1.-exp(-dep/4.5));wc=mix(wc,uMud,uQ.w);',
  '    float fr=.02+.98*'+(CY_NUNOIR?'pow(clamp(1.-dot(V,Nw),0.,1.),5.)':'pow(1.-max(dot(V,Nw),0.),5.)')+';vec3 R=reflect(-V,Nw),sk=mix(uSkH,uSkZ,smoothstep(0.,.5,R.y));sk=mix(sk,uBnc*1.6+col*.4,dk*.55);',
  '    vec3 cw=wc*(uSunC*(.25+.75*ndl)*lit+mix(uGnd,uSky,.7))*.9+sk*fr+uSunC*pow(max(dot(R,uSunD),0.),180.)*2.*lit;',
  '    float ec=max(fo,smoothstep(.22,.55,stp)),sk2=smoothstep(.35,.75,'+(CY_TEX?'mix(tl(uNZ,vW.xz/23.+uTime*vec2(.05,.03),1./23.).r,twp(uNZ,vW+vec3(0.,uTime*17.05,0.),wX,1./23.,1./31.).r,wl)':'texture2D(uNZ,vec2(dot(vW.xz,normalize(vec2(-N.z,N.x)+1e-4))/23.,vW.y/31.+uTime*.55)).r')+');', /* (2026-11-14, les textures) L'ÉCUME SANS MOIRÉ. MESURÉ (graine 7, s 3150, variante « sansecume ») : la nappe d'eau du fond sortait en empreintes digitales — l'écume se lisait le long de `dot(position, tangente de la normale)`, un axe qui tourne d'un pixel à l'autre quand la surface est plate (la normale ≈ verticale : sa tangente est du bruit). Le même mal que les spirales de la roche du 25/10, le même remède : deux plans fixes mélangés sur les pentes (les cascades coulent toujours vers le bas), le plan horizontal sur l'eau plate, lus au niveau de la case */
  '    cw=mix(cw,vec3(.92,.94,.95)*(mix(uGnd,uSky,.6)+uSunC*.7*lit),clamp(ec*'+(CY_RIVE?'(.10+.90*sk2)':'(.55+.45*sk2)')+'+smoothstep(1.2,.2,dep)*.25,0.,1.));c=mix(c,cw,wat);}',
  ...(CY_MOUILLE?[...(CY_DEDANS?['#ifdef CY_OCC','  float mo9=1.-dd9;','#else','  const float mo9=1.;','#endif']:['  const float mo9=1.;']),'  if(uWet>.01&&'+(T9?'dh>.5':'wat<.5')+')c*=1.-.25*uWet*mo9*smoothstep(-.6,-.1,N.y)*smoothstep(.55,.8,'+(CY_COULEE&&CYD>=1?'nf.r':'nv.g')+')*stp*rk;']:[
  '  if(uWet>.01&&'+(T9?'dh>.5':'wat<.5')+'){vec2 ce=floor(vW.xz/40.),cc=(ce+.2+.6*vec2(fract(sin(dot(ce,vec2(12.9,78.2)))*43758.5),fract(sin(dot(ce,vec2(39.3,11.7)))*43758.5)))*40.;',
  '    float hf=fract(sin(dot(ce,vec2(7.1,113.3)))*43758.5),dd=length(vW.xz-cc),cf=step(hf,.20*uWet)*(1.-smoothstep(1.8,4.5,dd))*smoothstep(.45,.75,stp)*rk;',
  '    float fs=smoothstep(.30,.80,texture2D(uNZ,vec2(dd*.09+hf,vW.y/38.+uTime*1.25)).g);c=mix(c,vec3(.80,.84,.88)*(mix(uGnd,uSky,.6)*1.2+uSunC*.4),cf*(.45+.55*fs));',
  '    c*=1.-.25*uWet*smoothstep(.55,.8,'+(CY_COULEE&&CYD>=1?'nf.r':'nv.g')+')*stp*rk;}']), // et les coulées sombres de l'averse sur la pierre
      '  c+=uFlash*'+(T9?'jr*':'')+'col*vec3(.70,.76,1.)*(.35+.65*max(N.y,0.));',
      (CY_PHARE?'  c+=mix(col,vec3(dot(col,vec3(.3,.55,.15))),.45)*hlMonde(vW,N);':'  c+=col*hlMonde(vW,N);'), /* (2026-11-14, les textures : sur le grès orange du pied de paroi, le faisceau blanc sortait en BANDE ORANGE VIF la nuit ; la force du faisceau reste celle du bitume, seule la teinte qu'il révèle est désaturée de 45 % ; ?sans=cyphare = l'avant) */ // les PHARES sur la roche — (2026-11-10, Léo : « oui, partout ») le faisceau du bitume au chiffre près (HLW_GLSL)
  '  c*=1.-.24*smoothstep(.45,.85,uSunD.y)*smoothstep(.55,1.3,max(c.r,max(c.g,c.b)));', /* le plein midi : les hautes lumières crème des parois sont rabattues vers l'ocre (le soleil bas, lui, n'est pas touché) */
  ...(CYD>=2?['  {float lo=smoothstep(700.,5200.,dist);c=mix(c,c*vec3(.80,.86,1.10)+uSkH*.07,lo*.38'+(T9?'*jr':'')+');}']:[]), /* trois plans : le proche chaud et contrasté, le lointain plus clair et plus froid, fondu dans la brume pêche */
  '  c=mix(c,uMist,'+(T9?'dh*':'')+'uQ.x*(1.-smoothstep(fl+4.,fl+uQ.y,vW.y))*'+(CY_GRIS?CY_GRISK.br+'*smoothstep(60.,900.,dist)*mix('+CY_GRISK.mur+',1.,smoothstep(.30,.80,N.y))':(CY_BRU?'smoothstep(90.,900.,dist)':'(.35+.65*smoothstep(0.,450.,dist))'))+');',
  '  c+='+(T9?'dh*':'')+'uWet*(1.-wat)*mix(uSkH,uSkZ,.5)*'+(CY_NUNOIR?'pow(clamp(1.-dot(V,N),0.,1.),4.)':'pow(1.-max(dot(V,N),0.),4.)')+(CY_MOUILLE?'*.10*smoothstep(.35,.85,N.y);':'*.25;'),
  '#ifdef CY_LUM','  c=mix(vec3(dot(col,vec3(.3,.55,.15))),col,.78)*vCol*2.;','#elif defined(CY_OCC)','  c*=.34+.66*vOc;',CY_OURLET?'  c*=(1.+.05*smoothstep(0.,.35,ou9)*(1.-smoothstep(.35,.8,ou9))-.42*smoothstep(.30,1.,ou9))*(1.-.22*dd9*oe9);':'',CY_TUBN?'  c+=col*vec3('+CY_TUBN+')*(1.-vOc);':'',CY_FOND?(CY_BOUCHE?'  {float jo9=smoothstep(.30,.80,vOc);c*=1.+smoothstep(50.,230.,dist)*(1.-jo9)*('+CY_BOUCHE.toFixed(2)+'*jo9-'+(CY_DEDANS?'mix(.40,.66,uBn.w*smoothstep(-90.,10.,dot(uCam-uBo.xyz,uBn.xyz)))':'.66')+');}':'  c*=1.-.66*smoothstep(50.,230.,dist)*(1.-smoothstep(.55,.95,vOc));'):'',CY_PLAFOND?'#else\n  c*=1.-.40*'+(T9?'dh*':'')+'smoothstep(.30,.90,-N.y);':'','#endif', /* CY_FOND, CY_PLAFOND (24/12/2026) : voir plus haut */ /* CY_LUM : la même roche, sous la lumière cuite du tunnel d'arrivée (les anneaux d'or, le jour de la bouche, le portail) */
  '  gl_FragColor=vec4(c,1.);','#include <fog_fragment>',...(T9?['  gl_FragColor.rgb=mix(c,gl_FragColor.rgb,jr);']:[]),'}'].join('\n');}
const CY_FS=cyFS(CYD0);
function cyDetPose(){ /* à l'entrée du canyon : le niveau de détail voulu MAINTENANT ; un autre programme seulement s'il change */
  let d=CYD0;try{if(TEL_NATIF&&MOB_S.capteur&&MOB_S.thermo>=2&&!/[?&]sans=[^&]*cychaud/.test(location.search)&&!/[?&]cydet=/.test(location.search))d=0;}catch(e){}
  if(d===(CY.det==null?CYD0:CY.det))return d;CY.det=d;const f=cyFS(d),f9=CY_ROCHE?cyFS(d,1):f;for(const m of CY_FSM){m.fragmentShader=m.userData.tun?f9:f;m.needsUpdate=true;}
  try{if(window.__ccNote)window.__ccNote('canyon','détail de la roche au niveau '+d);}catch(e){}return d;}
/* ===== LE COMPTE DES LAMES (2026-11-14, l'optimisation du canyon) : crochet de banc, rien n'en dépend =====
   Émule le relief tel que la puce le dessine (les nœuds choisis à la dernière image, la grille G, le morph, la hauteur de cyHauteur) sur la dalle entre s0 et s1 (défaut :
   de 40 m derrière la caméra à 300 m devant) : rend le nombre de points de la dalle (pas de 1 m) où la ROCHE INTERPOLÉE passe au-dessus du bitume, le pire dépassement,
   et des exemples. o = {s0, s1, G, ht (une hauteur de remplacement), ex (exemples)} */
window.dbgCyLames=function(o){o=o||{};if(!CY.on||!CY.aN)return 'pas de canyon';
  if(o.chrono){const T=[],F8={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()};for(let i=0;i<o.chrono;i++){const t0=performance.now();cyLameChamp();T.push(performance.now()-t0);}
    const t1=performance.now();for(let s9=0;s9<=L;s9+=16)frameAt(s9,F8);const tf=performance.now()-t1;T.sort((a,b)=>a-b);return {min:+T[0].toFixed(2),med:+T[T.length>>1].toFixed(2),frameAt16:+tf.toFixed(2),L:Math.round(L)};}
  const G=o.G||CY.G,R0=CY.R0,A=CY.aN.array,n=CY.n,cx=camera.position.x,cz=camera.position.z,F9={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},L9=L;
  const ht0=function(x,z){return cyHauteur(x,z);},memo=new Map();
  if(o.coupe!=null){frameAt(o.coupe,F9);let nx=F9.n.x,nz=F9.n.z;const nl=Math.hypot(nx,nz)||1;nx/=nl;nz/=nl;const r={n:[+F9.n.x.toFixed(2),+F9.n.y.toFixed(2),+F9.n.z.toFixed(2)],b:[+F9.b.x.toFixed(2),+F9.b.y.toFixed(2),+F9.b.z.toFixed(2)],route:[],roche:[]};
    for(let lt=-ROAD_HALF;lt<=ROAD_HALF;lt+=7){const dx=F9.b.x*lt,dz=F9.b.z*lt;r.route.push([+(dx*nx+dz*nz).toFixed(2),+(F9.b.y*lt).toFixed(1)]);}
    for(let d=-12;d<=12;d+=1){r.roche.push([d,+(cyHauteur(F9.p.x+nx*d,F9.p.z+nz*d)-F9.p.y).toFixed(1)]);}return r;}
  let sc=0,bd=1e18;for(let s9=0;s9<L9&&s9<4e4;s9+=4){frameAt(s9,F9);const d=(F9.p.x-cx)**2+(F9.p.z-cz)**2;if(d<bd){bd=d;sc=s9;}}
  const s0=o.s0!=null?o.s0:Math.max(0,sc-40),s1=o.s1!=null?o.s1:sc+300;
  const champ=CY.lame&&CY.lameD&&!o.sansChamp,o9=[0,0],ht=function(x,z,l,k){if(!champ)return ht0(x,z);cyLameDecale(x,z,CY.S0*Math.pow(2,l||0)/G*(1+(k||0)),o9);return ht0(x+o9[0],z+o9[1]);},m9=[0,0,0]; /* comme la puce (cyVSLame) */
  const vtx=function(q,i,j){const key=q*1e6+j*1000+i;let v=memo.get(key);if(v)return v;const l=A[q*4+3];cyMorphe(A[q*4],A[q*4+1],A[q*4+2],l,i,j,G,R0,cx,cz,m9);const x=m9[0],z=m9[1],k=m9[2]-1;
    v=[x,z,ht(x,z,l,k)];if(CY_MAILLE&&m9[3]>0){const f=m9[3],dx=m9[4],dz=m9[5],kD=m9[6]/(CY.S0*Math.pow(2,l)/G)-1;v[2]+=(.5*(ht(x+dx,z+dz,l,kD)+ht(x-dx,z-dz,l,kD))-v[2])*f;}memo.set(key,v);return v;};
  const tri=function(a,b,c,x,z){const d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(d)<1e-9)return null;const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(z-c[1]))/d,v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(z-c[1]))/d,w=1-u-v;
    return (u>=-1e-6&&v>=-1e-6&&w>=-1e-6)?u*a[2]+v*b[2]+w*c[2]:null;};
  let pts=0,lames=0,vrai=0,pire=0;const ex=[],rangs={};
  for(let s9=s0;s9<=s1;s9+=1){frameAt(s9,F9);for(let lt=-ROAD_HALF+.5;lt<ROAD_HALF;lt+=1){const x=F9.p.x+F9.b.x*lt,z=F9.p.z+F9.b.z*lt,y=F9.p.y+F9.b.y*lt;
    let q=-1;for(let k9=0;k9<n;k9++){const x0=A[k9*4],z0=A[k9*4+1],S=A[k9*4+2];if(x>=x0&&x<x0+S&&z>=z0&&z<z0+S){q=k9;break;}}if(q<0)continue;pts++;
    const S=A[q*4+2],c9=S/G,ci=Math.floor((x-A[q*4])/c9),cj=Math.floor((z-A[q*4+1])/c9);let h=-1e9,tv=null;
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){const i=ci+di,j=cj+dj;if(i<0||j<0||i>=G||j>=G)continue;const a=vtx(q,i,j),b=vtx(q,i+1,j),c=vtx(q,i,j+1),d=vtx(q,i+1,j+1);
      const h1=tri(a,c,b,x,z),h2=tri(b,c,d,x,z);if(h1!=null&&h1>h){h=h1;tv=[a,c,b];}if(h2!=null&&h2>h){h=h2;tv=[b,c,d];}}
    if(h<-1e8)continue;const e=h-y;if(e>.3){lames++;const l=A[q*4+3];rangs[l]=(rangs[l]||0)+1;if(e>pire)pire=e;if(ex.length<(o.ex||8))ex.push({s:s9,lt:lt,niv:l,taille:S,exces:+e.toFixed(1),
      v:o.det?tv.map(function(w){const dx=w[0]-F9.p.x,dz=w[1]-F9.p.z;return [+(dx*F9.b.x+dz*F9.b.z).toFixed(1),+(dx*F9.t.x+dz*F9.t.z).toFixed(1),+(w[2]-F9.p.y).toFixed(1)];}):undefined});}
    if(ht(x,z,0,0)>y+.3)vrai++;}}
  return {G:G,champ:champ?{cases:CY.lameD.W+'x'+CY.lameD.H,rect:CY.lameD.R.length,ech:CY.lameD.n,ms:CY.ms.lame}:false,s0:s0,s1:s1,pts:pts,lames:lames,parNiveau:rangs,pire:+pire.toFixed(1),vrai:vrai,ex:ex};};
/* `dbgCyFentes(o)` (24/12) — la puce émulée : le long de chaque arête commune à deux nœuds dessinés, les deux lignes de roche (une de chaque côté) sont comparées tous les
   quarts de case ; un écart de plus de 0,5 m est une FENTE. Rend les arêtes comparées, les fentes en mètres d'arête, la surface ouverte (m²), le pire écart et ses endroits. */
window.dbgCyFentes=function(o){o=o||{};if(!CY.on||!CY.aN)return 'pas de canyon';const G=CY.G,R0=CY.R0,A=CY.aN.array,n=CY.n,cx=CY.mat.uniforms.uCam.value.x,cz=CY.mat.uniforms.uCam.value.z,m9=[0,0,0],d9=[0,0],V={},H={};
  const hL=function(x,z,c){if(CY.lame&&CY.lameD)cyLameDecale(x,z,c,d9);else d9[0]=d9[1]=0;return cyHauteur(x+d9[0],z+d9[1]);};
  const arete=function(q,cote){const x0=A[q*4],z0=A[q*4+1],S=A[q*4+2],l=A[q*4+3],r=[];for(let t=0;t<=G;t++){const i=cote===0?0:cote===1?G:t,j=cote===2?0:cote===3?G:t;cyMorphe(x0,z0,S,l,i,j,G,R0,cx,cz,m9);const x=m9[0],z=m9[1];
      let h=hL(x,z,S/G*m9[2]);if(CY_MAILLE&&m9[3]>0)h+=(.5*(hL(x+m9[4],z+m9[5],m9[6])+hL(x-m9[4],z-m9[5],m9[6]))-h)*m9[3];r.push([cote<2?z:x,h]);}return r;},
    lit=function(P,u){for(let k=0;k<P.length-1;k++)if(u>=P[k][0]&&u<=P[k+1][0]&&P[k+1][0]>P[k][0])return P[k][1]+(P[k+1][1]-P[k][1])*(u-P[k][0])/(P[k+1][0]-P[k][0]);return null;};
  for(let q=0;q<n;q++)for(let c=0;c<4;c++){const T=c<2?V:H,cle=String(c===0?A[q*4]:c===1?A[q*4]+A[q*4+2]:c===2?A[q*4+1]:A[q*4+1]+A[q*4+2]);(T[cle]||(T[cle]=[[],[]]))[c%2].push([q,c,c<2?A[q*4+1]:A[q*4],A[q*4+2]]);}
  let ar=0,m=0,m2=0,pire=0;const ex=[],ecarts={};
  for(const T of [V,H])for(const cle in T)for(const a of T[cle][0])for(const b of T[cle][1]){const u0=Math.max(a[2],b[2]),u1=Math.min(a[2]+a[3],b[2]+b[3]);if(u1<=u0)continue;ar++;const P=arete(a[0],a[1]),Q=arete(b[0],b[1]),pas=Math.min(a[3],b[3])/G/4;let mm=0,p9=0,u9=0,h9=0;
      for(let u=u0+pas/2;u<u1;u+=pas){const p=lit(P,u),q=lit(Q,u);if(p==null||q==null)continue;const e=Math.abs(p-q);if(e>.5){mm+=pas;m2+=e*pas;if(e>p9){p9=e;u9=u;h9=(p+q)/2;}}}
      if(mm){m+=mm;const de=Math.abs(A[a[0]*4+3]-A[b[0]*4+3]);ecarts[de]=(ecarts[de]||0)+1;if(p9>pire)pire=p9;const w=T===V?[+cle,u9]:[u9,+cle];ex.push({e:+p9.toFixed(1),x:Math.round(w[0]),y:Math.round(h9),z:Math.round(w[1]),d:Math.round(Math.hypot(w[0]-cx,w[1]-cz)),niv:[A[a[0]*4+3],A[b[0]*4+3]]});}}
  ex.sort(function(a,b){return b.e/b.d-a.e/a.d;});return {soude:CY_SOUD,G:G,R0:R0,noeuds:n,aretes:ar,fentes:ex.length,metres:Math.round(m),m2:Math.round(m2),pire:+pire.toFixed(1),parEcartDeNiveau:ecarts,ex:ex.slice(0,o.ex||5)};};
/* ===== LES NŒUDS HORS DU CADRE (2026-11-14, l'optimisation du canyon : « aussi peu lourd que ce qu'on a actuellement, le maximum en rendu ») =====
   MESURÉ (dbgCyBornes, graine 7, téléphone palier 0, 6 vues) : la moitié à deux tiers des nœuds du relief envoyés à la puce étaient HORS DU CADRE — chaque nœud était testé contre
   le cadre avec une boîte qui allait du fond le plus bas au plateau le plus haut de TOUTE la carte (yMin..yMax, ~1 500 m) : un nœud du plateau au-dessus de la vue ou du fond sous
   la dalle passait toujours. Chacun de ses sommets lisait pourtant trois fois la hauteur (une quarantaine de lectures de texture) pour des triangles jetés au découpage.
   LE REMÈDE : chaque nœud a sa boîte à SA hauteur — une pyramide de bornes (cases de 128 m, puis ×2 jusqu'aux nœuds de 8 km ; un nœud de 64 m prend la case qui le contient), bâtie dans le travailleur à partir des données
   mêmes de la hauteur, avec des marges qui couvrent tout ce que cyHt peut y ajouter : le plateau (texels touchés par la bilinéaire) ± l'ondulation (11 m), la plus haute butte qui
   peut l'atteindre (2,25 × son rayon), le creux et le seuil de la taille fine, l'eau (+26 m), les terrasses (± 26 m), et 12 m de plus tout autour (le décalage des lames, la
   prudence). Hors de la pyramide : la boîte de toute la carte, comme avant. L'image ne change pas (seuls des nœuds invisibles tombent) ; `?sans=cybornes` = l'avant.
   `dbgCyBornes()` vérifie les bornes (la hauteur échantillonnée de chaque nœud dessiné doit y tenir). */
const CY_BORNON=!/[?&]sans=([^&]*,)?cybornes(,|&|$)/.test(location.search);
function cyBornesCalc(Z,F,bu,B,L9){const SR=B*Math.pow(2,L9),P2=Math.pow(2,L9),X0=Math.floor((Z.x0-2*Z.ts)/SR)*SR,Z0=Math.floor((Z.z0-2*Z.ts)/SR)*SR,
    nx=Math.ceil((Z.x0+(Z.nx+2)*Z.ts-X0)/SR)*P2,nz=Math.ceil((Z.z0+(Z.nz+2)*Z.ts-Z0)/SR)*P2,N=nx*nz,
    pLo=new Float32Array(N).fill(1e9),pHi=new Float32Array(N).fill(-1e9),fLo=new Float32Array(N).fill(1e9),fHi=new Float32Array(N).fill(-1e9),hb=new Float32Array(N);
  const M9=12,ci=(x)=>Math.max(0,Math.min(nx-1,Math.floor((x-X0)/B))),cj=(z)=>Math.max(0,Math.min(nz-1,Math.floor((z-Z0)/B))); /* M9 : la marge (le décalage des lames ≤ 8 m, et de la prudence) */ /* (des boucles à plat : une fermeture par texel coûtait une seconde au travailleur) */
  for(let j=0;j<Z.nz;j++){const z=Z.z0+j*Z.ts,j0=cj(z-Z.ts-M9),j1=cj(z+Z.ts+M9);for(let i=0;i<Z.nx;i++){const v=Z.d[(j*Z.nx+i)*4],x=Z.x0+i*Z.ts,i0=ci(x-Z.ts-M9),i1=ci(x+Z.ts+M9),a=v-11,c=v+11;
    for(let v9=j0;v9<=j1;v9++)for(let u=i0;u<=i1;u++){const o=v9*nx+u;if(a<pLo[o])pLo[o]=a;if(c>pHi[o])pHi[o]=c;}}}
  for(const b9 of bu){const r=2.25*b9.rad+M9,i0=ci(b9.x-r),i1=ci(b9.x+r),j0=cj(b9.z-r),j1=cj(b9.z+r);for(let v9=j0;v9<=j1;v9++)for(let u=i0;u<=i1;u++){const o=v9*nx+u;if(b9.ht>hb[o])hb[o]=b9.ht;}}
  for(let j=0;j<F.nz;j++){const z=F.z0+j*F.ts,j0=cj(z-F.ts-M9),j1=cj(z+F.ts+M9);for(let i=0;i<F.nx;i++){const o9=(j*F.nx+i)*2,c=F.c[o9],g=F.c[o9+1];if(c>=1e4&&g<=-1e4)continue;
    const x=F.x0+i*F.ts,i0=ci(x-F.ts-M9),i1=ci(x+F.ts+M9),a=c<1e4?(g>-1e4?Math.min(c,g):c):g,e=c<1e4?(g>-1e4?Math.max(c+26,g):c+26):g;
    for(let v9=j0;v9<=j1;v9++)for(let u=i0;u<=i1;u++){const o=v9*nx+u;if(a<fLo[o])fLo[o]=a;if(e>fHi[o])fHi[o]=e;}}}
  const lo=new Float32Array(N),hi=new Float32Array(N);
  for(let o=0;o<N;o++){if(pLo[o]>1e8){lo[o]=-1e9;hi[o]=1e9;continue;}lo[o]=Math.min(pLo[o],fLo[o])-28;hi[o]=Math.max(pHi[o]+hb[o],fHi[o])+28;}
  let off=[0],tot=N*2;for(let l=1;l<=L9;l++){off.push(tot);tot+=(nx>>l)*(nz>>l)*2;}const d=new Int16Array(tot); /* (2026-11-15) en mètres entiers, arrondis vers le dehors (le bas vers le bas, le haut vers le haut) : moitié moins de mémoire qu'en flottants, la boîte ne rétrécit jamais ; ±32 000 = pas de borne (la boîte de toute la carte) */
  for(let o=0;o<N;o++){d[o*2]=Math.max(-32000,Math.floor(lo[o]));d[o*2+1]=Math.min(32000,Math.ceil(hi[o]));}
  for(let l=1;l<=L9;l++){const w=nx>>l,h=nz>>l,w0=nx>>(l-1),p=off[l-1],q=off[l];
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){let a=1e9,b=-1e9;for(let v=0;v<2;v++)for(let u=0;u<2;u++){const o=p+((2*j+v)*w0+2*i+u)*2;if(d[o]<a)a=d[o];if(d[o+1]>b)b=d[o+1];}d[q+(j*w+i)*2]=a;d[q+(j*w+i)*2+1]=b;}}
  return {X0:X0,Z0:Z0,B:B,l0:Math.round(Math.log2(B/64)),nx:nx,nz:nz,off:off,d:d};}
function cyBorne(x0,z0,l,o){const bo=CY.bo;if(!bo)return false;l=Math.max(0,l-bo.l0);const cs=bo.B*Math.pow(2,l),i=Math.floor((x0-bo.X0)/cs+1e-6),j=Math.floor((z0-bo.Z0)/cs+1e-6),w=bo.nx>>l,h=bo.nz>>l; /* l0 : les cases de la pyramide sont celles des nœuds de niveau l0 (un nœud plus fin prend la case qui le contient) */
  if(i<0||j<0||i>=w||j>=h)return false;const k=bo.off[l]+(j*w+i)*2;o[0]=bo.d[k];o[1]=bo.d[k+1];return true;}
window.dbgCyBornes=function(k){if(!CY.on)return 'pas de canyon';if(k==='chrono'){const T=[];for(let i=0;i<5;i++){const t0=performance.now();cyBornesCalc(CY.Z,CY.F,CY.buttes,CY.S0*2,CY.lods-1);T.push(performance.now()-t0);}T.sort((a,b)=>a-b);return {min:+T[0].toFixed(1),med:+T[2].toFixed(1),Z:CY.Z.nx+'x'+CY.Z.nz,F:CY.F.nx+'x'+CY.F.nz,N:CY.bo&&CY.bo.nx+'x'+CY.bo.nz};}k=k||9;const A=CY.aN.array,o=[0,0];let n=0,sans=0,hors=0,pire=0,ech=0;
  for(let q=0;q<CY.n;q++){const x0=A[q*4],z0=A[q*4+1],S=A[q*4+2],l=A[q*4+3];n++;if(!cyBorne(x0,z0,l,o)){sans++;continue;}
    for(let j=0;j<=k;j++)for(let i=0;i<=k;i++){const h=cyHauteur(x0+S*i/k,z0+S*j/k);ech++;const e=Math.max(o[0]-h,h-o[1]);if(e>0){hors++;if(e>pire)pire=e;}}}
  return {pyramide:!!CY.bo,noeuds:n,sansBorne:sans,echantillons:ech,horsBornes:hors,pire:+pire.toFixed(1),ms:CY.ms.bornes};};
window.dbgCyDet=function(d){if(d!=null){CY.det=+d;const f=cyFS(+d),f9=CY_ROCHE?cyFS(+d,1):f;for(const m of CY_FSM){m.fragmentShader=m.userData.tun?f9:f;m.needsUpdate=true;}}return {base:CYD0,pose:CY.det==null?CYD0:CY.det,matieres:CY_FSM.length};};
/* ===== LES LAMES DU TÉLÉPHONE (2026-11-14, Sacha : « canyon est très buggé dans les textures ») =====
   Au téléphone la grille du relief est de 16 (cases de 4 m au niveau 0) : le long des murs à rider, de longues pointes de roche traversent la route (pluie, graine 19,
   s 9560-9700). MESURÉ (photos zoomées) : 16 → lames, 20 → une petite, 24 et 32 → propres ; mais 24 coûte +14 à +27 % de triangles au téléphone, hors du budget
   de Sacha (« aussi peu lourd que ce qu'on a actuellement »). `?cygrille=N` impose la grille. → RÉSOLU sans triangle (le soir même) : voir LES LAMES CORRIGÉES SANS UN TRIANGLE, juste en dessous. */
/* ===== LES LAMES CORRIGÉES SANS UN TRIANGLE (2026-11-14, l'optimisation du canyon : « 0 lame et un coût ≤ référence ») =====
   MESURÉ (dbgCyLames, la puce émulée sur la dalle ; coupe en travers à g19 s 9931) : les lames ne naissent QUE là où la route est dressée sur la paroi (mur à rider, phrase du mur :
   roulis 55-86°), et seulement aux niveaux grossiers (cases de 8 à 16 m, au-delà de ~110 m de la caméra). Là, la dalle est un balcon vertical à ~7 m devant une falaise à 84° ; le pied
   de la falaise (concave : le fond plat devant, la paroi derrière) est juste sous la dalle. Une corde de 8-16 m tirée du fond (−60 m) au haut de la falaise (+60 m) passe À TRAVERS la
   dalle : la lame. Le vrai relief, lui, ne touche jamais la route (`vrai` = 0). Graines 3, 7, 19 (soir, pluie) : 35 à 194 points de dalle sous la roche par vue, 0 à la grille 24.
   LE REMÈDE : aux seuls niveaux grossiers, le relief est lu un peu PLUS LOIN DE LA PAROI — la falaise derrière la dalle recule de w = (case − 7,5) × 0,5 m (0 aux cases fines, 8 m au plus)
   — dans une bande de 12-20 m autour de la route dressée. Le décalage est une fonction continue de la position et de la case effective (morph compris) : les nœuds voisins
   lisent le même, le quadtree reste sans fissure. Le champ (direction × force, une texture RG8 de 8 m, en atlas) est bâti à la pose, sur les seules portions dressées. Coût : 0 triangle,
   0 appel, une lecture de texture par sommet ; mémoire : quelques dizaines de Ko. Seulement quand la grille est grossière (< 24 : le téléphone ; l'ordi à 32 est identique au bit
   près, son programme n'en contient rien). Au contact (cases de 4 m) le relief est le vrai : la collision n'a rien à savoir. `?sans=cylame` = l'avant. */
const CY_LAMEP={c0:7.5,g:.5,w:8,z0:12,z1:20,ts:8,nr:6},CY_LAMEON=!/[?&]sans=([^&]*,)?cylame(,|&|$)/.test(location.search);
function cyVSLame(vs){const R=[['attribute vec4 aN;','attribute vec4 aN;uniform sampler2D uTL;uniform vec4 uLR['+CY_LAMEP.nr+'],uLA['+CY_LAMEP.nr+'];uniform vec3 uLP;'],
    ['  vec2 x=aN.xy+g9*(S/uG);','  vec2 x=aN.xy+g9*(S/uG),xh=x;float wL=clamp((S/uG*K9-uLP.x)*uLP.y,0.,uLP.z);'+
      'if(wL>0.){for(int r=0;r<'+CY_LAMEP.nr+';r++){vec2 lq=(x-uLR[r].xy)*uLR[r].zw;if(lq.x>0.&&lq.y>0.&&lq.x<1.&&lq.y<1.){xh+=texture2D(uTL,uLA[r].xy+lq*uLA[r].zw).rg*wL;break;}}}'],
    ['  vec4 A=cyHt(x);','  vec4 A=cyHt(xh);'],['  float hx=cyHt(x+vec2(e,0.)).x,hz=cyHt(x+vec2(0.,e)).x;','  float hx=cyHt(xh+vec2(e,0.)).x,hz=cyHt(xh+vec2(0.,e)).x;'],
    ...(CY_MAILLE?[['void main(){float S=aN.z;','vec2 cyLd(vec2 x,float wL){if(wL>0.){for(int r=0;r<'+CY_LAMEP.nr+';r++){vec2 lq=(x-uLR[r].xy)*uLR[r].zw;if(lq.x>0.&&lq.y>0.&&lq.x<1.&&lq.y<1.)return x+texture2D(uTL,uLA[r].xy+lq*uLA[r].zw).rg*wL;}}return x;}\nvoid main(){float S=aN.z;'], /* (CY_MAILLE) les deux voisins se lisent là où la maille double les lira : avec SON décalage */
      ['    vec4 Ba=cyHt(x+D),Ga=vec4(gF,gP,gV,gO),Bb=cyHt(x-D),','    float wD=clamp((cD*2.-uLP.x)*uLP.y,0.,uLP.z);vec4 Ba=cyHt(cyLd(x+D,wD)),Ga=vec4(gF,gP,gV,gO),Bb=cyHt(cyLd(x-D,wD)),']]:[])];
  for(const r of R){if(vs.split(r[0]).length!==2)throw new Error('cyVSLame : ancre '+r[0].slice(0,30));vs=vs.split(r[0]).join(r[1]);}return vs;}
/* le champ : sur les échantillons de route dressés (|n.y| < 0,8, plein à 0,55), la normale horizontale de la dalle (vers le vide) × la force (pleine à 12 m de la route, nulle à 20 m) ;
   chaque case de 8 m prend l'échantillon le plus proche. Les portions dressées sont groupées en au plus 6 rectangles (leur boîte + 36 m), rangés côte à côte dans UNE texture
   (l'atlas) : quelques dizaines de Ko au lieu d'une texture qui couvrirait toute la carte. Rend null s'il n'y a rien de dressé. */
function cyLameChamp(){const P=CY_LAMEP,ts=P.ts,M=P.z1+2*ts,F9={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},E=[];let gr=[],g=null,sp=-1e9;
  const C9=[];for(let s9=0;s9<=L+16;s9+=16){frameAt(Math.min(s9,L),F9);C9.push(Math.abs(F9.n.y)<.86);} /* un premier passage tous les 16 m (le roulis varie lentement) : le pas fin de 4 m ne parcourt que les portions dressées et leurs abords */
  for(let s9=0;s9<=L;s9+=4){const c9=Math.floor(s9/16);if(!C9[c9]&&!C9[c9+1]&&!(c9>0&&C9[c9-1]))continue;frameAt(s9,F9);const ny=Math.abs(F9.n.y);if(ny>=.8)continue;const f=ny<=.55?1:(.8-ny)/.25,l9=Math.hypot(F9.n.x,F9.n.z)||1;
    if(s9-sp>40){g={x0:1e18,x1:-1e18,z0:1e18,z1:-1e18};gr.push(g);}sp=s9;E.push(F9.p.x,F9.p.z,F9.n.x/l9,F9.n.z/l9,f);
    if(F9.p.x<g.x0)g.x0=F9.p.x;if(F9.p.x>g.x1)g.x1=F9.p.x;if(F9.p.z<g.z0)g.z0=F9.p.z;if(F9.p.z>g.z1)g.z1=F9.p.z;}
  if(!E.length)return null;
  const aire=b=>(b.x1-b.x0+2*M)*(b.z1-b.z0+2*M),uni=(a,b)=>({x0:Math.min(a.x0,b.x0),x1:Math.max(a.x1,b.x1),z0:Math.min(a.z0,b.z0),z1:Math.max(a.z1,b.z1)});
  while(gr.length>P.nr){let bi=0,bc=1e30;for(let i=0;i+1<gr.length;i++){const c=aire(uni(gr[i],gr[i+1]))-aire(gr[i])-aire(gr[i+1]);if(c<bc){bc=c;bi=i;}}gr.splice(bi,2,uni(gr[bi],gr[bi+1]));} /* trop de portions : on fond les deux voisines qui coûtent le moins */
  const R=gr.map(b=>{const x0=b.x0-M,z0=b.z0-M,nx=Math.ceil((b.x1+M-x0)/ts)+1,nz=Math.ceil((b.z1+M-z0)/ts)+1;return {x0:x0,z0:z0,nx:nx,nz:nz,d:new Int8Array(nx*nz*2),bd:new Float32Array(nx*nz).fill(1e18)};}),rr=Math.ceil((P.z1+ts)/ts);
  for(let q=0;q<E.length;q+=5){const ex=E[q],ez=E[q+1],hx=E[q+2],hz=E[q+3],f=E[q+4];
    for(const r of R){const ci=Math.round((ex-r.x0)/ts),cj=Math.round((ez-r.z0)/ts);if(ci<-rr||cj<-rr||ci>r.nx+rr||cj>r.nz+rr)continue;
      for(let j=Math.max(0,cj-rr);j<=Math.min(r.nz-1,cj+rr);j++)for(let i=Math.max(0,ci-rr);i<=Math.min(r.nx-1,ci+rr);i++){const px=r.x0+i*ts-ex,pz=r.z0+j*ts-ez,d2=px*px+pz*pz,o=j*r.nx+i;if(d2>=r.bd[o])continue;r.bd[o]=d2;
        const a=Math.abs(px*hx+pz*hz),m=(a<=P.z0?1:a>=P.z1?0:1-(a-P.z0)/(P.z1-P.z0))*f;r.d[o*2]=Math.round(127*hx*m);r.d[o*2+1]=Math.round(127*hz*m);}}}
  let W=0,H=0;for(const r of R){r.ox=W;W+=r.nx;if(r.nz>H)H=r.nz;r.bd=null;} /* l'atlas : les rectangles côte à côte */
  const d=new Int8Array(W*H*2);for(const r of R)for(let j=0;j<r.nz;j++)d.set(r.d.subarray(j*r.nx*2,(j+1)*r.nx*2),(j*W+r.ox)*2);
  return {ts:ts,W:W,H:H,R:R,d:d,n:E.length/5};}
/* la pose (cyMondePose) : le champ dans sa texture, ou la texture vide ; et sa lecture côté processeur (dbgCyLames l'émule comme la puce : bilinéaire, centres des cases) */
function cyLamePose(){if(!CY.mat)return;const U=CY.mat.uniforms;if(CY.tL){CY.tL.dispose();CY.tL=null;}CY.lameD=null;U.uTL.value=CY.z1;for(const v of U.uLR.value)v.set(0,0,0,0);if(!CY.lame)return;
  const t0=performance.now(),D=cyLameChamp();CY.ms.lame=Math.round(performance.now()-t0);if(!D)return;CY.lameD=D;
  const t=new THREE.DataTexture(D.d,D.W,D.H,THREE.RGFormat,THREE.ByteType);t.internalFormat='RG8_SNORM';t.magFilter=t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;t.needsUpdate=true;CY.tL=t;
  U.uTL.value=t;D.R.forEach(function(r,i){U.uLR.value[i].set(r.x0-D.ts*.5,r.z0-D.ts*.5,1/(r.nx*D.ts),1/(r.nz*D.ts));U.uLA.value[i].set(r.ox/D.W,0,r.nx/D.W,r.nz/D.H);});}
function cyLameDecale(x,z,c,o){const D=CY.lameD,P=CY_LAMEP;o[0]=o[1]=0;if(!D)return o;const w=Math.max(0,Math.min(P.w,(c-P.c0)*P.g));if(w<=0)return o;
  for(const r of D.R){const u=(x-(r.x0-D.ts*.5))/(r.nx*D.ts),v=(z-(r.z0-D.ts*.5))/(r.nz*D.ts);if(!(u>0&&v>0&&u<1&&v<1))continue;
    o[0]=cyBil(r.d,r.nx,r.nz,2,0,u*r.nx,v*r.nz)/127*w;o[1]=cyBil(r.d,r.nx,r.nz,2,1,u*r.nx,v*r.nz)/127*w;return o;}
  return o;}
function cyTerrain(){ if(CY.mesh)return;
  cyBruits();
  const G=(function(){const m9=/[?&]cygrille=(\d+)/.exec(location.search);return m9?Math.max(8,2*Math.round(+m9[1]/2)):PAL.b('cyGrille',32);})(),P=new Float32Array((G+1)*(G+1)*3),I=[];CY.G=G;CY.R0=CY_LODF?Math.max(PAL.b('cyR0',118),Math.ceil(1.6*CY.S0)):PAL.b('cyR0',118);if(CY_MAILLE&&G<24&&CY.R0===118&&!/[?&]cyr0=/.test(location.search))CY.R0=140; /* (CY_MAILLE) le téléphone récent */
  for(let j=0;j<=G;j++)for(let i=0;i<=G;i++){const o=(j*(G+1)+i)*3;P[o]=i;P[o+1]=0;P[o+2]=j;}
  for(let j=0;j<G;j++)for(let i=0;i<G;i++){const a=j*(G+1)+i,b=a+1,c=a+G+1,d=c+1;I.push(a,c,b,b,c,d);}
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);
  CY.aN=new THREE.InstancedBufferAttribute(new Float32Array(CY.maxN*4),4);CY.aN.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aN',CY.aN);g.instanceCount=0;
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e7);CY.geo=g;
  const z1=new THREE.DataTexture(new Float32Array([0,0,0,0]),1,1,THREE.RGBAFormat,THREE.FloatType);z1.needsUpdate=true;CY.z1=z1; /* (2026-11-03) la texture vide : les uniformes y reviennent quand on quitte le canyon (cyLiberer) */
  const U=Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{uTC:{value:z1},uTM:{value:CY.tRnd},uTZ:{value:z1},uTS:{value:z1},uRND:{value:CY.tRnd},uNZ:{value:CY.tNz},uSTR:{value:CY.tStr},
    uFD:{value:new THREE.Vector4(0,0,1,1)},uZD:{value:new THREE.Vector4(0,0,1,1)},uSD:{value:new THREE.Vector4(0,0,1,1)},uFN:{value:new THREE.Vector2(1,1)},uZN:{value:new THREE.Vector2(1,1)},uSN:{value:new THREE.Vector2(1,1)},
    uTL:{value:z1},uLR:{value:Array.from({length:CY_LAMEP.nr},()=>new THREE.Vector4())},uLA:{value:Array.from({length:CY_LAMEP.nr},()=>new THREE.Vector4())},uLP:{value:new THREE.Vector3(CY_LAMEP.c0,CY_LAMEP.g,CY_LAMEP.w)},uCam:{value:new THREE.Vector3()},uG:{value:G},uR0:{value:CY.R0},uTime:{value:0},uFlash:{value:0},uWet:{value:0},uBo:{value:new THREE.Vector4()},uBn:{value:new THREE.Vector4()},uSunD:{value:SUN_DIR},
    uSunC:{value:new THREE.Color()},uSky:{value:new THREE.Color()},uGnd:{value:new THREE.Color()},uFillC:{value:new THREE.Color()},uFillD:{value:new THREE.Vector3(0,-1,0)},
    uBnc:{value:new THREE.Color()},uRkT:{value:new THREE.Color(1,1,1)},uWS:{value:new THREE.Color()},uWD:{value:new THREE.Color()},uSkH:{value:new THREE.Color()},uSkZ:{value:new THREE.Color()},
    uMist:{value:new THREE.Color()},uMud:{value:new THREE.Color(.42,.27,.17)},uQ:{value:new THREE.Vector4()},...HLW_U,uPhP:{value:new THREE.Vector3()},uPhD:{value:new THREE.Vector3(0,0,1)},uPhC:{value:new THREE.Color(0,0,0)}});
  CY.lame=CY_LAMEON&&G<24;CY.mat=new THREE.ShaderMaterial({uniforms:U,vertexShader:CY.lame?cyVSLame(CY_VS):CY_VS,fragmentShader:CY_FS,fog:true,polygonOffset:CY_RECUL>0,polygonOffsetFactor:0,polygonOffsetUnits:CY_RECUL});if(CY_PENTE||CY_RIVE)CY.mat.defines={CY_SOL9:1};CY.mat.dispose=function(){};CY_FSM.push(CY.mat);
  const m=new THREE.Mesh(g,CY.mat);m.frustumCulled=false;m.matrixAutoUpdate=false;m.visible=false;m.name='canyon';m.renderOrder=-1;scene.add(m);CY.mesh=m;
  const gr=new THREE.Group();gr.name='canyon décor';gr.matrixAutoUpdate=false;gr.visible=false;scene.add(gr);CY.grp=gr;
}
/* LE QUADTREE (CDLOD), à chaque rendu (scene.onBeforeRender, chaîné) : un nœud se dessine à son niveau s'il est hors de la portée du niveau
   plus fin ; sinon il descend dans ses quatre enfants — un enfant hors de SA portée se dessine au niveau de l'enfant, entièrement morphé
   (il a alors la densité de son parent : pas de fissure). Portée du niveau l : R0·2^l (2D) ; nœuds de 64 m au niveau 0. */
const CY_B9=[0,0]; /* (les bornes du nœud : cyBorne) */
/* ===== LA ROCHE EN DERNIER (2026-12-25, Sacha : « magnifique, sans lag ») =====
   La roche du dehors se peignait AVANT la route, la caisse et le tube, qui la recouvraient ensuite : calculée pour rien sous la moitié de l'image, et deux fois dans le tube.
   La carte graphique ne calcule pas un pixel déjà caché : la roche passe maintenant après eux (avant le ciel, ordre 20) ; un tunnel, une porte, une galerie passent avant elle
   quand la caméra est dessous, après elle sinon. À profondeur égale la route garde la main, comme avant (la roche ne se pose que strictement devant) : c'est la même image.
   MESURÉ (graine 7, matin, 1920×1080, W4100, avant / après en alternant, 9 tours, médianes) : 51,3 → 35,2 ms par image en moyenne sur 8 abscisses, 63,2 → 34,8 dans le tube ;
   image identique au pixel à 10 abscisses sur 12, 5 et 52 pixels sur 2 millions aux deux autres. L'ordinateur seulement ; `?sans=cyordre` = l'avant. */
const CY_ORDRE={on:!/[?&]sans=([^&]*,)?cyordre(,|&|$)/.test(location.search)};
function cyOrdre(c){const S=CY.S,on=CY_ORDRE.on,L=CY.grp?CY.grp.children:[];CY.mesh.renderOrder=on?9:-1;CY.mat.depthFunc=on?THREE.LessDepth:THREE.LessEqualDepth;
  for(let q=0;q<L.length;q++){const o=L[q],T=o.userData.abri;if(!T)continue;let d=false; /* sous l'ouvrage : à moins de 30 m de l'axe de la route, entre ses deux bouts */
    if(on&&S)for(let i=Math.ceil(T[0]/S.ds),j=Math.min(S.n-1,Math.floor(T[1]/S.ds));i<=j&&!d;i++){const x=S.x[i]-c.x,y=S.y[i]-c.y,z=S.z[i]-c.z;d=x*x+y*y+z*z<900;}
    o.renderOrder=on?(d?8:10):0;}}
/* ===== LE PLUS PROCHE D'ABORD (2026-12-25, Sacha : « magnifique, sans lag ») ===== les morceaux du relief partaient à la carte graphique dans l'ordre de la grille : une paroi lointaine était calculée, puis
   recouverte par celle d'à côté. Rangés du plus proche au plus lointain (64 paniers de distance, un tri sans allocation), le mur proche passe en premier et la carte saute ce qu'il cache : c'est la même
   image. L'ordinateur (CY_PC) ; `?sans=cytri` = l'avant. */
const CY_TRI={on:CY_PC&&!/[?&]sans=([^&]*,)?cytri(,|&|$)/.test(location.search),B:null,k:null,c:new Uint16Array(66)};
function cyTri(A,n,cx,cz){const T=CY_TRI,c=T.c;if(!T.B||T.B.length<A.length){T.B=new Float32Array(A.length);T.k=new Uint8Array(A.length>>2);}const B=T.B,k=T.k;c.fill(0);
  for(let i=0,o=0;i<n;i++,o+=4){const s=A[o+2],dx=Math.max(A[o]-cx,0,cx-A[o]-s),dz=Math.max(A[o+1]-cz,0,cz-A[o+1]-s);c[(k[i]=Math.min(63,Math.floor(Math.log2(1+Math.sqrt(dx*dx+dz*dz)/32)*8)))+1]++;}
  for(let b=1;b<65;b++)c[b]+=c[b-1];
  for(let i=0,o=0;i<n;i++,o+=4){const j=c[k[i]]++*4;B[j]=A[o];B[j+1]=A[o+1];B[j+2]=A[o+2];B[j+3]=A[o+3];}
  for(let j=0;j<n*4;j++)A[j]=B[j];}
function cySelect(cam){const M=CY.mesh;if(!M||!M.visible)return;
  CY.pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);CY.fr.setFromProjectionMatrix(CY.pm);
  const b9=CY_B9,cx=cam.position.x,cz=cam.position.z,R0=CY.R0,A=CY.aN.array,MAX=CY.maxN,y0=CY.yMin,y1=CY.yMax,bx=CY.box,L9=CY.lods;let n=0;
  const dR=(x0,z0,s)=>{const dx=Math.max(x0-cx,0,cx-x0-s),dz=Math.max(z0-cz,0,cz-z0-s);return Math.sqrt(dx*dx+dz*dz);};
  const add=(x0,z0,s,l)=>{if(n>=MAX)return;const o=n*4;A[o]=x0;A[o+1]=z0;A[o+2]=s;A[o+3]=l;n++;};
  const sel=(x0,z0,s,l)=>{const d=dR(x0,z0,s);if(d>R0*Math.pow(2,l))return false;
    if(cyBorne(x0,z0,l,b9))bx.min.set(x0,Math.max(y0,b9[0]),z0),bx.max.set(x0+s,Math.min(y1,b9[1]),z0+s);else bx.min.set(x0,y0,z0),bx.max.set(x0+s,y1,z0+s);if(!CY.fr.intersectsBox(bx))return true;
    if(l===0||d>R0*Math.pow(2,l-1)){add(x0,z0,s,l);return true;}
    const h=s/2;for(let q=0;q<4;q++){const qx=x0+(q&1)*h,qz=z0+(q>>1)*h;if(!sel(qx,qz,h,l-1))add(qx,qz,h,l-1);}return true;};
  const SR=CY.S0*Math.pow(2,L9),reach=Math.min(R0*Math.pow(2,L9),(cam.far||9800)+400);
  for(let ix=Math.floor((cx-reach)/SR);ix<=Math.floor((cx+reach)/SR);ix++)for(let iz=Math.floor((cz-reach)/SR);iz<=Math.floor((cz+reach)/SR);iz++){
    if(dR(ix*SR,iz*SR,SR)>reach)continue;if(!sel(ix*SR,iz*SR,SR,L9))add(ix*SR,iz*SR,SR,L9);}
  if(CY_TRI.on&&n>2)cyTri(A,n,cx,cz);
  CY.n=n;CY.geo.instanceCount=n;CY.aN.updateRange.offset=0;CY.aN.updateRange.count=n*4;CY.aN.needsUpdate=true;
  CY.mat.uniforms.uCam.value.copy(cam.position);if(CY_PC)cyOrdre(cam.position);}
{const ob9=scene.onBeforeRender;scene.onBeforeRender=function(r9,s9,cam,rt){ob9.call(this,r9,s9,cam,rt);try{if(CY.on)cySelect(cam);}catch(e){window.__cyErr=e;}};} // CHAÎNÉ (jamais réassigné)
/* LE SOLEIL DE L'HEURE — dans la boucle, avant les ombres : SUN_DIR = SUN_DIR0 → la direction de `cyA` (hauteur, azimut depuis +z vers +x),
   au fondu du niveau. Hors du canyon : SUN_DIR0 recopié au bit près (et ses deux vecteurs de base recalculés par les MÊMES opérations). */
function canyonSoleil(){const k=LVL.canyon||0,kv=VIT.solK||0; // (2026-10-17) + LA VILLE VITRÉE : le soleil de son heure (VIT_MET.sol) ; ailleurs, inchangé au bit près
  if(k<.001&&kv<.001){if(!SUN_DIR.equals(SUN_DIR0)){SUN_DIR.copy(SUN_DIR0);SUN_PERP.crossVectors(SUN_DIR,CY_UP).normalize();SUN_UP.crossVectors(SUN_PERP,SUN_DIR).normalize();
    RIM_DIR.copy(SUN_DIR).lerp(KICK_DIR,BIO.cur.rimK).normalize();}return;}
  const a=k>=kv?(BIO.cur.cyA||[6,-110,0,0]):VIT.sol,el=a[0]*Math.PI/180,az=a[1]*Math.PI/180;CY_SD.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));
  SUN_DIR.copy(SUN_DIR0).lerp(CY_SD,Math.max(k,kv)).normalize();SUN_PERP.crossVectors(SUN_DIR,CY_UP).normalize();SUN_UP.crossVectors(SUN_PERP,SUN_DIR).normalize();
  RIM_DIR.copy(SUN_DIR).lerp(KICK_DIR,BIO.cur.rimK).normalize();}
/* chaque image : les lumières de la scène dans la matière du relief, l'ambiance du canyon (BIO.cur.cy*), l'éclair — et l'ombre des parois
   SUR LA CAISSE (la clé baisse quand on passe dans l'ombre, le ciel quand on s'enfonce : seuls écrits du soleil et de l'hémisphère hors de
   bioApply, et seulement dans le canyon — rendus à leur valeur d'ambiance en sortant). */
/* ===== LA RIVIÈRE DE NUIT (2026-12-25, Sacha : « magnifique, sans bug ») ===== l'eau de la nuit n'avait presque pas de couleur (.008, .02, .04) : au fond de la gorge elle sortait en noir pur, bords
   en dents de scie, comme un trou dans le sol (graines 5, 8 et 12). Elle prend le bleu du ciel qu'elle reflète ; deux couleurs changées, aucun calcul en plus. L'ordinateur d'abord ; le téléphone aussi depuis le 25/12/2026 (CY_TOUS). `?sans=cyeaunuit` = l'avant. */
const CY_EAUN=CY_TOUS&&!/[?&]sans=([^&]*,)?cyeaunuit(,|&|$)/.test(location.search)?[new THREE.Color(.36,.52,.66),new THREE.Color(.16,.30,.46)]:null;
/* ===== LES LISERÉS DE NUIT, VERSION DOUCE (2026-12-25, au goût de Sacha : ÉTEINTE par défaut, `?cynuitdouce=1` pour la voir) ===== sous la lune bleue, le lit froid des parois (un liseré bleu canard de 7 m)
   sort en ruban bleu vif, comme peint sur la roche. Ici, la nuit seulement, il devient une veine de lavande pâle : 85 % de la clarté des lits d'à côté, mêlée à 80 % avec eux, et à 30 % sur ses bords, qui se fondent.
   Ce sont des octets de la colonne des strates, réécrits une fois par piste : aucun calcul de plus par image. */
const CY_NUITD=/[?&]cynuitdouce=1(&|$)/.test(location.search)?{c:[.78,.66,.70],g:.85,k:.8,b:.3,v:-1,n:-1}:null;
function cyLitsNuit(){const q=CY_NUITD,t=CY.tStr,n9=(LVL.nuit||0)>.5?1:0;if(!t||(t.version===q.v&&n9===q.n))return;
  if(t.version===q.v)cyStratesTeinte(CY.deco&&CY.deco.strates); /* la météo a changé sur place : on repart des lits du jour */
  if(n9){const d=t.image.data,s0=d.slice(),N=s0.length/4,lu=function(o){return s0[o]*.3+s0[o+1]*.55+s0[o+2]*.15;},lc=q.c[0]*.3+q.c[1]*.55+q.c[2]*.15;
    const met=function(y,v,k){const m=lu(v*4)*q.g/lc;for(let i=0;i<3;i++)d[y*4+i]=Math.min(255,Math.round(s0[v*4+i]*(1-k)+q.c[i]*m*k));};
    for(let y=0;y<N;y++){if(s0[y*4+2]<=s0[y*4]*.98)continue;let b=y;while(b+1<N&&s0[b*4+6]>s0[b*4+4]*.98)b++; /* un lit froid : du premier texel bleu au dernier */
      const A=Math.max(0,y-1),B=Math.min(N-1,b+1);for(let i=y;i<=b;i++)met(i,i<=(y+b)/2?A:B,q.k);if(A<y)met(A,A,q.b);if(B>b)met(B,B,q.b);y=b;}
    t.needsUpdate=true;}
  q.v=t.version;q.n=n9;}
function canyonTick(dt){
  if(!CY.mat)return;const U=CY.mat.uniforms,c=BIO.cur,k=LVL.canyon||0;
  if(CY.on&&!paused)U.uTime.value=(U.uTime.value+dt)%4096;
  /* (2026-11-14, les textures) LA ROCHE NE LIT PLUS L'OMBRE DE LA CAISSE. Plus bas, cette fonction baisse `sun.intensity` de 72 % (et l'hémisphère de 28 %) quand la CAISSE passe à l'ombre —
     c'est sa lumière à elle. Mais la matière du relief relisait ces mêmes valeurs à l'image suivante : MESURÉ (sonde des uniformes, graine 7, matin et soir) uSunC valait 0,29 × le soleil
     de l'heure sur toute la gorge (la caisse y est toujours à l'ombre), 1 × au départ sur le plateau. Le soleil des parois, mais aussi le REBOND (uBnc) et la part de soleil du plancher
     d'ombre tombaient donc de 72 % dès que la caisse entrait dans la gorge : l'ombre « claire » d'un désert passait sous le point noir de l'étalonnage (roche rouge-noir le soir, noire
     la nuit et sous l'orage), et toute la roche changeait d'éclat d'un coup quand la caisse croisait une ombre. Le relief lit la lumière de l'HEURE (BIO.cur), à une part FIXE du soleil
     (CY_SOLK = 0,55 ; `?cyk=` pour essayer) : à 1 le soir sortait rouge fluo (9 % des pixels de roche), à 0,29 il était noir ; 0,55 garde le soleil chaud contre l'ombre froide, sans noir. */
  const sI9=CY_TEX&&c.sunI!=null?c.sunI*CY_SOLK:sun.intensity,hI9=CY_TEX&&c.hemiI!=null?c.hemiI:hemi.intensity;
  if(CY.on){U.uSunC.value.copy(sun.color).multiplyScalar(sI9);U.uSky.value.copy(hemi.color).multiplyScalar(hI9);U.uGnd.value.copy(hemi.groundColor).multiplyScalar(hI9);
    U.uFillC.value.copy(fill.color).multiplyScalar(fill.intensity);U.uFillD.value.copy(fill.position).normalize();
    const q=c.cyL||[1,.6,.4];U.uBnc.value.setRGB(q[0],q[1],q[2]).multiplyScalar(sI9*(CY_LOOK?.16*CY_LOOK.bnc:.16)); /* (le rendu final) le rebond de la piste : dans l'uniforme, pas dans le fragment */
    if(c.cyT)U.uRkT.value.fromArray(c.cyT);if(c.cyW)U.uWS.value.fromArray(c.cyW);if(c.cyX)U.uWD.value.fromArray(c.cyX);if(CY_EAUN&&LVL.nuit>0){U.uWS.value.lerp(CY_EAUN[0],LVL.nuit);U.uWD.value.lerp(CY_EAUN[1],LVL.nuit);}if(c.cyH)U.uSkH.value.fromArray(c.cyH);if(c.cyZ)U.uSkZ.value.fromArray(c.cyZ);if(c.cyF){U.uMist.value.fromArray(c.cyF);if(CY_V3.on)U.uMist.value.lerp(CY_V3_ARD,.45);} /* (V3) la brume du fond tire vers l'ardoise : orange, elle noyait tout */
    const Q9=c.cyQ||[0,100,0,0];U.uQ.value.set(Q9[0]*(CY.deco?CY.deco.brume:1)*(CY_V3.on?.5:1),Q9[1],Q9[2],Q9[3]); /* (V3) la brume du fond divisée par deux : elle noyait le bas de l'image (la rivière, les cascades de la grande chute) */ /* (2026-10-20) × la brume du fond tirée */U.uWet.value=Q9[2];cyJonc(U);U.uFlash.value=CAMP_FLASH||0;skyU.uCyF.value=U.uFlash.value; /* l'éclair allume aussi le plafond du ciel */
    {const nu=(LVL.nuit||0)*(mode==='boom'?0:1),sh=c.sunI<.9?1-c.sunI/.9:0,k9=Math.max(nu,sh*.6)*2.4;U.uPhC.value.copy(headSpot.color).multiplyScalar(k9); // les phares, la nuit et sous l'orage
     if(k9>.001){U.uPhP.value.copy(carGroup.position);U.uPhP.value.y+=1.2;if(LUM.actif)U.uPhD.value.copy(LUM.hF);else U.uPhD.value.set(0,0,1).applyQuaternion(carGroup.quaternion); /* (2026-11-09) le repère des phares, à niveau en vol (voir PH_VOL) */U.uPhD.value.y-=.08;U.uPhD.value.normalize();}}
    cyVouLum(U); /* (2026-11-14, les textures) la lumière de l'heure sur le tube de la phrase (canyon-voute.js) */
    if(CY.rais){const N9=c.cyN||[0,1,1,0],ru=CY_RAI_M.uniforms;ru.uC.value.copy(sun.color).multiplyScalar(.10*sun.intensity*Math.max(0,SUN_DIR.y-.2)*(1-N9[3]));if(!paused)ru.uT.value=(ru.uT.value+dt)%4096;}}
  // l'ombre des parois sur la caisse
  let ombre=1,prof=0;
  if(CY.on&&CY.O&&started&&!gameOver){const p=carGroup.position,O=CY.O,px=(p.x-(O.x0-O.ts*.5))/O.ts,pz=(p.z-(O.z0-O.ts*.5))/O.ts;
    if(px>0&&pz>0&&px<O.nx&&pz<O.nz){const hs=cyBil(O.h,O.nx,O.nz,1,0,px,pz);ombre=Math.max(0,Math.min(1,(p.y-hs+3)/14));}
    const Z=CY.Z,zx=(p.x-(Z.x0-Z.ts*.5))/Z.ts,zz=(p.z-(Z.z0-Z.ts*.5))/Z.ts,pl=cyBil(Z.d,Z.nx,Z.nz,4,0,zx,zz),fo=cyBil(Z.d,Z.nx,Z.nz,4,1,zx,zz);prof=Math.max(0,Math.min(1,(pl-p.y)/Math.max(60,pl-fo)));}
  if(CY.mineT&&cyMineIci()){const M9=CY.mineT,d9=Math.min(s-M9.i0*CY.S.ds,M9.i1*CY.S.ds-s);if(d9>25){ombre=Math.min(ombre,.08);prof=1;}} // dans la MINE : le soleil et le ciel s'éteignent sur la caisse (passé 25 m de la bouche)
  if(CY.vouT)for(const V9 of CY.vouT)if(s>=V9.s0+30&&s<=V9.s1-30){ombre=Math.min(ombre,.22);prof=Math.max(prof,.8);} // (LA VOÛTE) dans le tube : à l'abri du soleil, sauf aux deux bouches
  if(CY.toits&&CY.toits.length){const k9=cyToitOmbre(s);if(k9<1){ombre=Math.min(ombre,k9);prof=Math.max(prof,1-k9);}} // (LE CANYON V3) sous les ouvrages : à l'abri du soleil
  if(CY.tunT&&CY.tunT.v2&&s>=CY.tunT.s0+25){ombre=Math.min(ombre,.3);prof=1;} // (2026-10-19) dans le TUNNEL DE GRÈS : à l'abri du soleil, sous ses anneaux
  CY.ombre+=(ombre-CY.ombre)*Math.min(1,dt*5);CY.prof+=(prof-CY.prof)*Math.min(1,dt*2);
  if(k>.001||CY.ecrit){const e=CY.on?k:0;sun.intensity=c.sunI*(1-.72*(1-CY.ombre)*e);hemi.intensity=c.hemiI*(1-.28*CY.prof*e);CY.ecrit=e>.001;}
  if(CY_NUITD&&CY.on)cyLitsNuit();
  cyPousTick(dt,c); /* (2026-10-21) la poussière dorée (canyon-embellie.js) */
}
/* EN VOL : la roche, l'eau et le fond tuent (5 points de caisse, comme les piliers de jade) — renvoie la cause, ou '' */
const CY_H9={};
function canyonHeurt(p){if(!CY.on||!CY.Z)return '';
  for(const o of JH){const x=p.x+o[0],z=p.z+o[1],h=cyHauteur(x,z,CY_H9);if(p.y<h+.7)return CY_H9.eau?'riviere':CY_H9.rk>.35?'paroi':'canyon';}
  if(CY.monu&&cyMonuHeurt(p))return 'paroi';
  if(CY.couT&&cyCouloirHeurt(p,CY.couT))return 'paroi';
  if(CY.tunT){if(CY.tunT.v2){const c9=cyTun2Heurt(p,CY.tunT);if(c9)return c9;}else if(cyCouloirHeurt(p,CY.tunT))return 'paroi';} // (2026-10-19) le tunnel de grès : murs, voûte, dôme, fond du gouffre
  if(CY.mineT&&cyMineHeurt(p,CY.mineT))return 'paroi';
  if(CY.vouT){for(const V9 of CY.vouT)if(cyVouteHeurt(p,V9))return 'paroi';} /* (2026-11-13, LA VOÛTE) le tube de grès : sa roche est dure, de tous les côtés (il tourne avec la dalle) */
  if(CY.toits&&CY.toits.length&&cyToitHeurt(p))return 'paroi'; /* (LE CANYON V3) le bouchon des portes, le toit, les piliers et le seuil de la galerie, le pont naturel */
  return '';}
/* ---- LES MONUMENTS (2026-10-14, CANYON) — ce que le relief seul ne sait pas faire : LES MITAINES (les deux buttes à pouce de Monument
   Valley, de part et d'autre de la route au départ : des EMPREINTES dans la taille fine, canal G — elles montent du sol de la vallée), L'ARCHE
   (un pont naturel de grès qui enjambe la gorge, 120 m au-dessus de la dalle au plus bas) et LES CHEMINÉES DE FÉES (des centaines de
   colonnes à chapeau sur les gradins de l'amphithéâtre, en instances). Arche et cheminées prennent la MÊME matière que le relief (CY_FS,
   uniformes partagés) avec leur propre sommet (CY_MVS) : mêmes strates, même lumière, même ombre. Leur hauteur entre dans le balayage de
   l'ombre (elles ombrent la route), et elles TUENT en vol (cyMonuHeurt). Règle d'or : rien ne touche la dalle (vérifié par dbgCanyon('test')). */
function cyMitaines(S,F,sQ,K,r,D){
  const a=sQ.depart!=null?sQ.depart:0,b=sQ.breche0!=null?sQ.breche0:Math.min(L,600);if(b-a<120)return;
  const s9=a+(b-a)*.55,i=Math.min(S.n-1,Math.round(s9/S.ds)),tx=S.tx[i],tz=S.tz[i],px=-tz,pz=tx,K4=Math.pow(K,.8);
  const th=Math.atan2(tx,tz),dA=Math.abs(th)>1e-6?th:0; // (2026-10-19, LE CANYON AU HASARD) le cap de la Route 67 : les Mitaines se tournent avec elle (plein nord : 0, rien ne change)
  const M=[]; // [x, z, axe x, axe z, rx, rz, hauteur, pouce : côté le long du grand axe]
  for(const sg of [-1,1]){const lat=(sg<0?430:390)*K4,av=(sg<0?40:-60)*K4,cx=S.x[i]+px*sg*lat+tx*av,cz=S.z[i]+pz*sg*lat+tz*av,an=(sg<0?.35:-.5)+(r()-.5)*.3-dA;
    M.push({x:cx,z:cz,ax:Math.cos(an),az:Math.sin(an),rx:(118+r()*20)*K4,rz:(64+r()*10)*K4,h:(320+r()*40)*K4,pouce:sg});}
  {const lat=820*K4,cx=S.x[i]+px*(r()<.5?-1:1)*lat+tx*260*K4,cz=S.z[i]+pz*lat*(r()<.5?-1:1)+tz*260*K4;M.push({x:cx,z:cz,ax:Math.cos(dA),az:-Math.sin(dA),rx:190*K4,rz:120*K4,h:280*K4,pouce:0});} // la troisième, massive (une mesa), plus loin
  /* (2026-10-19, LE CANYON AU HASARD) LA RÈGLE D'OR DES MITAINES : elles sont posées à côté de la Route 67, mais la route peut tourner ensuite vers elles (la brèche, une
     dérive, un coude : MESURÉ, 4 canyons sur 40 passaient DANS une butte, 360 à 830 m sous sa cime). Une butte dont le pied (1,65 × son grand rayon : là où
     son talus tombe sous ~15 m ; le pouce : rx + 100 m) approche une route s'écarte de 60 m en 60 m, au plus 12 fois — sinon elle n'est pas posée. Aucun tirage ;
     la recette d'avant n'en a jamais besoin (sa route file droit sous les Mitaines : 390 m et plus). */
  if(D){const m9=D.mit;for(const m of M){m.rx*=m9.k;m.rz*=m9.k;m.h*=m9.k;} // (2026-10-20, LE DÉCOR TIRÉ) les Mitaines : l'une, l'autre, les deux, aucune ; la mesa ; leur taille
    for(let k=M.length-1;k>=0;k--)if(k===0&&!m9.g||k===1&&!m9.d||k===2&&!m9.mesa)M.splice(k,1);}
  for(let k=M.length-1;k>=0;k--){const m=M[k],R9=Math.max(1.135*Math.max(m.rx,m.rz)*(1.04+.95*(1-Math.sqrt(Math.min(1,2/(.3*m.h))))),m.pouce?m.rx+48*K4+1.06*26*K4*(1.1+1.6*(1-Math.sqrt(Math.min(1,2/(.25*.93*m.h))))):0)+ROAD_HALF+10, /* (2026-11-07, Sacha : « génération aléatoire parfaite ») LA PORTÉE VRAIE : jusqu'où l'empreinte s'écrit (le talus ≥ 2 m, bosselé de 13,5 % ; le pouce et son talus) — 1,65 × le grand rayon n'en couvrait pas le pied : MESURÉ (graine 11, matin) le talus d'une Mitaine, à 420 m, levait le sol à la cote du plateau AU-DESSUS de la route plongée dans la brèche (s 1044-1092, 330 m de roche sur le bord gauche) */pres=()=>{for(let j=0;j<S.n;j+=2){const dx=S.x[j]-m.x,dz=S.z[j]-m.z;if(dx*dx+dz*dz<R9*R9)return true;}return false;};
    if(!pres())continue;let ux=m.x-S.x[i],uz=m.z-S.z[i];const ul=Math.hypot(ux,uz)||1;ux/=ul;uz/=ul;let n9=0;while(n9<12&&pres()){m.x+=ux*60;m.z+=uz*60;n9++;}if(pres())M.splice(k,1);}
  /* (2026-11-07, Sacha : « génération aléatoire parfaite ») LES MITAINES ENTIÈRES : leur empreinte s'écrit dans la taille fine, dont le domaine ne couvre que la portée
     de la route (+80 m) — MESURÉ (soir, graines 3, 6, 7 : 1 canyon sur 2) une butte en débordait de 140 à 365 m et en sortait COUPÉE au cordeau (un mur droit,
     le plateau plat derrière). Le domaine s'agrandit (en place, sur la même grille) jusqu'à les contenir : les cases neuves sont vides (ni creusées ni levées). */
  {const TF=F.ts;let ax=0,bx=0,az=0,bz=0;for(const m of M){const R9=Math.max(m.rx,m.rz)*2.1+60+TF;
     ax=Math.max(ax,F.x0-(m.x-R9));bx=Math.max(bx,m.x+R9-(F.x0+(F.nx-1)*TF));az=Math.max(az,F.z0-(m.z-R9));bz=Math.max(bz,m.z+R9-(F.z0+(F.nz-1)*TF));}
   const gx=Math.ceil(ax/TF),hx=Math.ceil(bx/TF),gz=Math.ceil(az/TF),hz=Math.ceil(bz/TF);
   if(gx+hx+gz+hz>0){const nx=F.nx+gx+hx,nz=F.nz+gz+hz,c2=new Float32Array(nx*nz*2),m2=new Uint8Array(nx*nz*4);for(let o=0;o<nx*nz;o++){c2[o*2]=1e5;c2[o*2+1]=-1e5;}
     for(let j=0;j<F.nz;j++){c2.set(F.c.subarray(j*F.nx*2,(j+1)*F.nx*2),((j+gz)*nx+gx)*2);m2.set(F.m.subarray(j*F.nx*4,(j+1)*F.nx*4),((j+gz)*nx+gx)*4);}
     F.c=c2;F.m=m2;F.x0-=gx*TF;F.z0-=gz*TF;F.nx=nx;F.nz=nz;F.grand=[gx,hx,gz,hz];}}
  const fc=F.c,fm=F.m,TF=F.ts;CY.mit=[];
  for(const m of M){const base=cyHauteurVite(m.x,m.z)-4,R9=Math.max(m.rx,m.rz)*2.1+60;CY.mit.push({x:m.x,z:m.z,r:Math.max(m.rx,m.rz)*1.1,y0:base,y1:base+m.h});
    const th={x:m.x+m.ax*(m.rx+48*K4)*(m.pouce||0),z:m.z+m.az*(m.rx+48*K4)*(m.pouce||0),r:26*K4,h:m.h*.93};
    const j0=Math.max(0,Math.floor((m.z-R9-F.z0)/TF)),j1=Math.min(F.nz-1,Math.ceil((m.z+R9-F.z0)/TF)),i0=Math.max(0,Math.floor((m.x-R9-F.x0)/TF)),i1=Math.min(F.nx-1,Math.ceil((m.x+R9-F.x0)/TF));
    for(let jz=j0;jz<=j1;jz++)for(let jx=i0;jx<=i1;jx++){const x=F.x0+jx*TF,z=F.z0+jz*TF,qx=x-m.x,qz=z-m.z,u=(qx*m.ax+qz*m.az)/m.rx,v=(-qx*m.az+qz*m.ax)/m.rz;
      let d=Math.sqrt(u*u+v*v);const an=Math.atan2(v,u);d*=1+.07*Math.sin(an*5+m.x*.01)+.04*Math.sin(an*11+m.z*.01)+.05*(cyNz(x/70,z/70,2)-.5);
      const prof=dd=>dd<.9?1:dd<1.04?1-.70*(dd-.9)/.14:.30*Math.pow(Math.max(0,1-(dd-1.04)/.95),2);
      let h=m.h*prof(d),rkm=d<.86?.25:d<1.1?1:.4;
      if(m.pouce){const tdx=x-th.x,tdz=z-th.z,dt=Math.sqrt(tdx*tdx+tdz*tdz)/th.r*(1+.06*Math.sin(Math.atan2(tdz,tdx)*4));const ht=th.h*(dt<.85?1:dt<1.1?1-.75*(dt-.85)/.25:.25*Math.pow(Math.max(0,1-(dt-1.1)/1.6),2));
        if(ht>h){h=ht;rkm=dt<.8?.3:1;}}
      if(h<2)continue;const o=jz*F.nx+jx,y=base+h;if(y>fc[o*2+1]){fc[o*2+1]=y;fm[o*4+1]=Math.round(rkm*255);if(y>CY.yMaxM)CY.yMaxM=y;}}}
}
// les données (avant le balayage de l'ombre) : l'ARCHE au milieu de sa droite, les CHEMINÉES sur les gradins de l'amphithéâtre
function cyMonuPrevoir(S,sQ,K,r,D){
  CY.arche=null;CY.chem=[];CY.yMaxM=-1e9;
  const a0=sQ.arche0,a1=sQ.arche1;
  if(a0!=null&&a1!=null&&a1-a0>200){const s9=(a0+a1)/2,i=Math.round(s9/S.ds),tx=S.tx[i],tz=S.tz[i],px=-tz,pz=tx,y=S.y[i],wF=S.wF[i],K4=Math.pow(K,.5);
    const Ua=wF*1.08+70*K4,clear=Math.max(118,S.D[i]*0)+120*(K4-1),rise=(70+r()*25)*K4,yb=y+clear; // l'intrados : 120 m au-dessus de la dalle au milieu
    const P=[];const NK=34;for(let k=0;k<=NK;k++){const u=-Ua+2*Ua*k/NK,e=u/Ua,ys=yb+rise*(1-Math.pow(Math.abs(e),2.2))-(1-Math.pow(1-Math.abs(e),.5))*20*K4;
      P.push({x:S.x[i]+px*u,z:S.z[i]+pz*u,y:ys,u:u,e:e});}
    CY.arche={P:P,tx:tx,tz:tz,px:px,pz:pz,W:(44+r()*10)*K4,T:(34+r()*8)*K4,cx:S.x[i],cz:S.z[i],yb:yb,rise:rise,Ua:Ua};}
  const h0=sQ.amphi0,h1=sQ.amphi1;
  const libre=(x,z,r9,top)=>{const R2=(r9*1.1+ROAD_HALF+8)**2;for(let j=0;j<S.n;j++){const dx=S.x[j]-x,dz=S.z[j]-z;if(dx*dx+dz*dz<R2&&top>S.y[j]-10)return false;}return true;}; /* (2026-11-07) rien sous aucune dalle de la route plus haut que 10 m sous son bitume (l'épaisseur 5,2 m + 4,8 m de garde) */
  if(h0!=null&&h1!=null){const N=Math.round(PAL.b('cyChem',300)*(D?D.chem:1));let n=0; // (2026-10-20) × le nombre de cheminées tiré
    const sol9=!!(D&&D.sol),oE={},pied=(x,z,rad,ht,hg)=>{let b=hg;for(let a=0;a<8;a++){const c=Math.cos(a*.7854),s=Math.sin(a*.7854),h1=cyHauteur(x+c*rad*1.15,z+s*rad*1.15);if(h1<hg-5||h1>hg+Math.min(12,ht*.2))return null; /* (24/12) le pied : plat à 5 m près, jamais avalé par une paroi (à 2,4 rayons, la roche reste sous la mi-hauteur) */
      if(h1<b)b=h1;if(cyHauteur(x+c*rad*2.4,z+s*rad*2.4)>hg+ht*.45)return null;}return b;};
    for(let k=0;k<4000&&n<N;k++){const s9=h0-120+r()*(h1-h0+380),i=Math.max(0,Math.min(S.n-2,Math.round(s9/S.ds))),sg=r()<.5?-1:1,tx=S.tx[i],tz=S.tz[i];
      if(S.zH[i]<.35)continue;const wF=S.wF[i]*(1-sg*S.as[i]),t=.08+r()*.82,lat=sol9&&t<.654?S.wR[i]+10+(t-.08)/.574*Math.max(10,wF-S.wR[i]-16):wF+t*S.wW[i]+(r()-.5)*30,x=S.x[i]-tz*sg*lat+tx*(r()-.5)*20,z=S.z[i]+tx*sg*lat+tz*(r()-.5)*20;
      const hg=cyHauteur(x,z,oE),ht=(28+r()*r()*95)*Math.pow(K,.3),rad=ht*(.15+r()*.09);let by=hg;
      if(hg+ht>S.y[i]-6&&lat<ROAD_HALF+rad+40)continue; // la règle d'or
      if(!libre(x,z,rad,hg+ht))continue; /* (2026-11-07, Sacha : « génération aléatoire parfaite ») la règle d'or contre TOUTE la route : l'échantillon i ne voit que sa route — MESURÉ (graine 8, soir) une cheminée de l'amphithéâtre perçait de 4 m la dalle du raccourci suivant (s 3210-3236), et tuait */
      if(sol9){if(oE.eau)continue;let pris=false;for(const c of CY.chem){const dx=c.x-x,dz=c.z-z,d=(c.r+rad)*1.35;if(dx*dx+dz*dz<d*d){pris=true;break;}}if(pris)continue;by=pied(x,z,rad,ht,hg);if(by==null)continue;}
      CY.chem.push({x:x,z:z,y:by-4,h:ht+4+hg-by,r:rad,a:r()*6.28,v:r()<.5?0:1});n++;}}
}
const CY_FALM=!/[?&]sans=([^&]*,)?cyfalaise(,|&|$)/.test(location.search); /* (25/12/2026, LA FALAISE ENTIÈRE, canyon-v3.js) une normale de longueur 2 = une paroi pleine : son ombre fond sur la même hauteur que celle du relief, et elle ne perd pas le tiers de soleil d'une arche */
const CY_MVS=['uniform sampler2D uTZ,uTS;uniform vec4 uZD,uSD;uniform vec2 uZN,uSN;varying vec3 vW,vN;varying vec4 vA,vB;varying float vWL;','#ifdef USE_COLOR','varying vec3 vCol;','#endif','#ifdef CY_OCC','attribute float aOc;varying float vOc;','#endif','#include <fog_pars_vertex>',
  'vec4 tB(sampler2D t,vec2 p,vec2 N){vec2 q=p-.5,i=floor(q),f=q-i,a=(i+.5)/N,e=1./N;return mix(mix(texture2D(t,a),texture2D(t,a+vec2(e.x,0.)),f.x),mix(texture2D(t,a+vec2(0.,e.y)),texture2D(t,a+e),f.x),f.y);}',
  'void main(){','#ifdef USE_INSTANCING','  mat4 mw=modelMatrix*instanceMatrix;','#else','  mat4 mw=modelMatrix;','#endif',
  '  vec4 wp=mw*vec4(position,1.);vW=wp.xyz;vN=normalize(mat3(mw)*normal);vec4 Z=tB(uTZ,(wp.xz-uZD.xy)*uZD.zw*uZN,uZN);',
  '#ifdef USE_COLOR','  vCol=color;','#endif',
  '  float lit=1.;vec2 sp=(wp.xz-uSD.xy)*uSD.zw;if(sp.x>0.&&sp.y>0.&&sp.x<1.&&sp.y<1.){float hs=tB(uTS,sp*uSN,uSN).r;float ow='+(CY_FALM?'45.*step(1.5,length(normal))':'0.')+';lit=smoothstep(hs-4.-ow,hs+10.+ow,wp.y);}',
  '  lit*='+(CY_FALM?'max(step(1.5,length(normal)),.55+.45*smoothstep(-.2,.6,dot(vN,vec3(0.,1.,0.))))':'.55+.45*smoothstep(-.2,.6,dot(vN,vec3(0.,1.,0.)))')+';', // le dessous d'une arche ne voit pas le soleil
  '  vA=vec4(0.,0.,1.,lit);vWL=wp.y;vB=vec4(0.,0.,clamp((Z.r-wp.y)/max(Z.r-Z.g,40.),0.,1.),Z.g);',
  '#ifdef CY_OCC','  vOc=aOc;vA.w*=smoothstep(.55,1.,aOc);vB.z=max(vB.z,1.-aOc);vB.w=-1e5;','#endif', /* (24/12/2026) LA ROCHE DU TUBE (canyon-voute.js) : aOc = le jour qui arrive là (1 dehors) ; dedans ni soleil ni ciel, et pas la brume du fond de la gorge */
  '  vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;','#include <fog_vertex>','}'].join('\n');
const CY_AFS=['uniform vec3 uSunD,uSunC,uSky,uGnd,uBnc;uniform float uWet;varying vec3 vW,vN,vCol;varying vec4 vA,vB;','#include <fog_pars_fragment>',
  'void main(){vec3 N=normalize(vN);float ndl=max(dot(N,uSunD),0.)*.75+.25;vec3 c=vCol*vCol*(1.-.25*uWet);'+('c=max(mix(vec3(dot(c,vec3(.3,.55,.15))),c,1.3),0.);'),
  (CY_TEX?'  vec3 Lt=uSunC*ndl*vA.w+mix(uGnd,uSky,N.y*.5+.5)*(1.-.45*vB.z)+uBnc*(1.-.6*vA.w)*.45,cN=mix(c,vec3(dot(c,vec3(.3,.55,.15))),.5);vec3 Am=uSky+uGnd+uSunC*.5;float vg=clamp((vCol.g-max(vCol.r,vCol.b))*8.,0.,1.),Am1=dot(Am,vec3(.3333)),Wf=clamp(.48+.55*Am1,.5,1.);c=max(c*Lt,mix(cN*mix(vec3(1.),Am/max(Am1,.05),.6)*.41,vCol*vec3(.45,.48,.45),vg)*Wf*(.72+.28*N.y));{float Lo=dot(c,vec3(.3,.55,.15));c=max(c,vec3(Lo)*vec3(.5,.44,.34)*(1.-.7*vA.w));}gl_FragColor=vec4(c,1.);':'  c*=uSunC*ndl*vA.w+mix(uGnd,uSky,N.y*.5+.5)*(1.-.45*vB.z)+uBnc*(1.-.6*vA.w)*.45;gl_FragColor=vec4(c,1.);'),'#include <fog_fragment>','}'].join('\n');
/* le sommet de la roche des tunnels : celui des monuments + aJ (voir CY_ROCHE). rvb est rangé au quart (jusqu'à 4 fois la lumière d'un grès blanc) */
const CY_TVS=CY_ROCHE?CY_MVS.replace('varying vec3 vW,vN;','attribute vec4 aJ;varying vec4 vJ;varying vec3 vW,vN;').replace('vWL=wp.y;','vWL=wp.y;vJ=aJ;'):'';
/* une pièce double face sans lumière cuite (portes, galerie, couloir, façade de la mine) : « dehors » partout, écrit dans SA géométrie — la valeur par défaut d'un attribut est un état de tout le
   contexte WebGL, une autre matière peut l'écraser entre deux images */
function cyPlein(g){if(CY_ROCHE&&!g.attributes.aJ){const u=new Uint8Array(g.attributes.position.count*4);for(let i=3;i<u.length;i+=4)u[i]=255;g.setAttribute('aJ',new THREE.BufferAttribute(u,4,true));}return g;}
function cyMonuMats(){if(CY.mm)return CY.mm;const U=CY.mat.uniforms;
  const mk=()=>{const m=new THREE.ShaderMaterial({uniforms:U,vertexShader:CY_MVS,fragmentShader:CY.det!=null?cyFS(CY.det):CY_FS,fog:true});m.dispose=function(){};CY_FSM.push(m);return m;};
  const mt=()=>{const m=new THREE.ShaderMaterial({uniforms:U,vertexShader:CY_MVS,fragmentShader:CY_AFS,fog:true,vertexColors:true});m.dispose=function(){};return m;};
  CY.mm={a:mk(),i:mk(),b:(function(){const m=mk();m.side=THREE.DoubleSide;if(CY_ROCHE){m.vertexShader=CY_TVS;m.fragmentShader=cyFS(CY.det!=null?CY.det:CYD0,1);m.userData.tun=1;m.defaultAttributeValues={aJ:[0,0,0,1]};}return m;})(),t:mt(),g:(function(){const m=mt();m.side=THREE.DoubleSide;return m;})(),
    r:(function(){const m=mk();m.side=THREE.DoubleSide;m.defines={CY_OCC:1};return m;})(),
    l:(function(){const m=mk();m.side=THREE.DoubleSide;m.defines={CY_OCC:1,CY_LUM:1};m.vertexColors=true;m.fog=false;return m;})()};return CY.mm;} /* r (24/12/2026) : la roche des parois, avec l'ombre cuite d'un tunnel (attribut aOc) */
function cyArbreGeo(V){V=V||[[.40,.58,.18],[.34,.52,.14],[.46,.62,.22]];const P=[],C=[],I=[], /* V : les trois verts du houppier (2026-10-20 : le tirage en a d'autres, CY_ARB) */ad=(g,col,tx,ty,tz,sx,sy,sz)=>{const b=P.length/3,p=g.attributes.position,n=g.index;for(let k=0;k<p.count;k++){const v=.88+.24*Math.abs(Math.sin(k*12.9898));P.push(p.getX(k)*sx+tx,p.getY(k)*sy+ty,p.getZ(k)*sz+tz);C.push(col[0]*v,col[1]*v,col[2]*v);}
    if(n)for(let k=0;k<n.count;k++)I.push(b+n.getX(k));else for(let k=0;k<p.count;k++)I.push(b+k);g.dispose();};
  ad(new THREE.CylinderGeometry(.05,.09,1,5),[.42,.33,.24],0,.5,0,1,1,1);
  ad(new THREE.IcosahedronGeometry(1,0),V[0],0,1.05,0,.42,.34,.42);ad(new THREE.IcosahedronGeometry(1,0),V[1],.22,.86,.12,.30,.26,.30);ad(new THREE.IcosahedronGeometry(1,0),V[2],-.18,.92,-.16,.28,.24,.28);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();return g;}
// l'arche : un tube de grès à section arrondie qui suit sa courbe, plus épais aux culées, l'arête rongée
function cyArcheGeo(A){const P=A.P,NR=18,pos=[],idx=[],rg=mulberry32(0xA7C4E);
  for(let k=0;k<P.length;k++){const p=P[k],q=P[Math.min(P.length-1,k+1)],o=P[Math.max(0,k-1)];let ty=q.y-o.y,tu=q.u-o.u;const tl=Math.hypot(ty,tu)||1;ty/=tl;tu/=tl;
    const nu=-ty,ny=tu,ab=1+1.4*Math.pow(Math.abs(p.e),3);  // la normale de la courbe dans le plan de l'arche ; les culées s'épaississent
    for(let j=0;j<NR;j++){const an=j/NR*Math.PI*2,c=Math.cos(an),sn=Math.sin(an),sq=Math.pow(Math.abs(c),.55)*Math.sign(c),sq2=Math.pow(Math.abs(sn),.55)*Math.sign(sn);
      const w=A.W*.5*ab*(1+.10*(rg()-.5)),t=A.T*.5*ab*(1+.12*(rg()-.5)),ux=p.u+nu*t*sq2,uy=p.y+ny*t*sq2,al=w*sq;
      pos.push(A.cx+A.px*ux+A.tx*al,uy,A.cz+A.pz*ux+A.tz*al);}}
  for(let k=0;k<P.length-1;k++)for(let j=0;j<NR;j++){const a=k*NR+j,b=k*NR+(j+1)%NR,c=a+NR,d=b+NR;idx.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;}
// la cheminée de fée : un tour (lathe) — le pied évasé, deux renflements, le cou, le CHAPEAU plus large ; deux variantes
function cyChemGeo(v){const pts=[],N=18;for(let k=0;k<=N;k++){const y=k/N;let rr;
    if(v===0)rr=y<.12?.62-y*1.2:y<.86?.40+.07*Math.sin(y*9.5)+.04*Math.sin(y*23.):y<.9?.30:y<.97?.52:.40;
    else rr=y<.10?.55-y:y<.80?.34+.09*Math.sin(y*7.)-.05*y:y<.84?.26:y<.95?.46:.30;
    pts.push(new THREE.Vector2(Math.max(.05,rr),y));}
  const g=new THREE.LatheGeometry(pts,10);g.computeVertexNormals();return g;}
const CY_RAI_M=(function(){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:true,
  uniforms:Object.assign(THREE.UniformsUtils.clone(THREE.UniformsLib.fog),{uC:{value:new THREE.Color()},uT:{value:0}}),
  vertexShader:['varying vec2 vU;varying float vH;','#include <fog_pars_vertex>','void main(){vU=uv;vec4 wp=modelMatrix*vec4(position,1.);vH=wp.y;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;','#include <fog_vertex>','}'].join('\n'),
  fragmentShader:['uniform vec3 uC;uniform float uT;varying vec2 vU;varying float vH;','#include <fog_pars_fragment>',
    'void main(){float e=smoothstep(0.,.35,vU.x)*smoothstep(1.,.65,vU.x),v=smoothstep(0.,.25,vU.y)*smoothstep(1.,.7,vU.y),p=.75+.25*sin(vH*.08+uT*.7+vU.x*9.);',
    '  gl_FragColor=vec4(uC*e*e*v*p,1.);','#ifdef USE_FOG','  gl_FragColor.rgb*=1.-smoothstep(fogNear,fogFar,fogDepth);','#endif','}'].join('\n')});m.dispose=function(){};return m;})();
const CY_COU={g:3.5,T:14};
const CY_SERRE={pied:30,k:.22,pied2:24,k2:.06,raide:.38}; // le canyon serré (buildCanyon) · pied2/k2/raide : le 2e serrage (15/10), hors raccourcis
const CY_TUN={l:460,vh:34,ap:104,fw:520,fh:520};  // longueur, hauteur des murs droits, sommet de la voûte (au-dessus de la route), façade (demi-largeur, hauteur)
const TUN2_ON=!/[?&]sans=tunnelcanyon\b/.test(location.search); // (2026-10-19) LE TUNNEL DE GRÈS (voir cyTunnel2) — `?sans=tunnelcanyon` = le tunnel du 14/10
const CY_TUN2={hw:16,ha:46,ev0:190,ev1:110,fin:40,fond:-48,A:78,B:82,pas:4,an:36,rgF:55,NQ:16,fw:520,vs:4.3,vR:5,vP:2.2}; // galerie (murs, clé) · la salle (début et fin du fondu avant le bout, mur du fond après, gouffre, ellipse A × B) · pas des rangées, des anneaux, dernier anneau avant le bout · façade, voussoirs
const T2_JOUR={nuit:.12,orage:.42,pluie:.5,soir:.72,matin:.85,midi:1}; // la force du jour qui entre par la bouche (cuite : la matière est sans éclairage)
const T2F={x:0,y:0,z:0,tx:0,tz:1},T2P=new Float32Array((CY_TUN2.NQ+2)*2);
function cyCouloirIci(){return CY.on&&((!!CY.cou&&s>=CY.cou[0]&&s<=CY.cou[1])||(!!CY.tun&&s>=CY.tun[0])||(!!CY.mineT&&s>=CY.mine[0]&&s<=CY.mine[1])||cyTubeIci());} // (la MINE aussi : ses murs frôlent la route)
function cyCouloir(){CY.couT=CY.cou?cyBandes(CY.cou,false):null;CY.tunT=CY.tun?(TUN2_ON?cyTunnel2(CY.tun):cyBandes(CY.tun,true)):null;CY.vouT=null;try{const L9=CY.vou?(Array.isArray(CY.vou[0])?CY.vou:[CY.vou]):[],T9=L9.map(function(iv){return cyVoute(cyAvance(iv));}).filter(Boolean);CY.vouT=T9.length?T9:null;}catch(e){console.warn('canyon : voûte',e);} /* (V3) plusieurs tubes : la voûte d'avant, le tunnel de chaque phrase du mur */CY.mineT=null;try{CY.mineT=CY.mine?cyMine(CY.mine):null;}catch(e){console.warn('canyon : mine',e);}try{cyToits();}catch(e){console.warn('canyon : ouvrages',e);}}
function cyBandes(iv,tun){const S=CY.S;if(!S)return null;const i0=Math.max(0,Math.round(iv[0]/S.ds)),i1=Math.min(S.n-1,Math.round(iv[1]/S.ds));if(i1-i0<4)return null;
  const L0=ROAD_HALF+CY_COU.g,T=CY_COU.T,n=i1-i0+1,top=new Float32Array(n*2),bas=new Float32Array(n),o9={};
  for(let k=0;k<n;k++){const i=i0+k;bas[k]=Math.min(S.F[i],S.y[i]-THICK-8)-6;
    for(let c=0;c<2;c++){const sd=c?1:-1,l=sd*(L0+T+16),h=cyHauteur(S.x[i]-S.tz[i]*l,S.z[i]+S.tx[i]*l,o9);top[k*2+c]=tun?S.y[i]+CY_TUN.vh:Math.min(S.y[i]+420,Math.max(S.y[i]+50,h));}}
  if(!tun){const t2=top.slice();for(let k=0;k<n;k++)for(let c=0;c<2;c++){let a=0,m=0;for(let j=Math.max(0,k-4);j<=Math.min(n-1,k+4);j++){a+=t2[j*2+c];m++;}top[k*2+c]=a/m;}} // le haut lissé : pas de dents de scie
  const P=new Float32Array(n*2*4*3),N=new Float32Array(n*2*4*3),I=[];
  for(let c=0;c<2;c++){const sd=c?1:-1;for(let k=0;k<n;k++){const i=i0+k,nx=-S.tz[i]*sd,nz=S.tx[i]*sd,b=((c*n)+k)*4,t9=top[k*2+c];
    const V=(q,l,y,a,bb,cc)=>{const o=(b+q)*3;P[o]=S.x[i]+nx*l;P[o+1]=y;P[o+2]=S.z[i]+nz*l;N[o]=a;N[o+1]=bb;N[o+2]=cc;};
    V(0,L0,bas[k],-nx,0,-nz);V(1,L0,t9,-nx,0,-nz);V(2,L0,t9,0,1,0);V(3,L0+T,t9,0,1,0);  // la face (vers la route) et le dessus
    if(k<n-1){const b2=b+4;I.push(b,b2,b+1,b+1,b2,b2+1,b+2,b2+2,b+3,b+3,b2+2,b2+3);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setIndex(I);g.computeBoundingSphere();
  if(tun){cyRocheSombre(g);cyRocheNeon(g,function(v){return S.y[i0+Math.min(n-1,(v>>2)%n)];});}const m=new THREE.Mesh(tun?g:cyPlein(g),tun?cyMonuMats().g:cyMonuMats().b);m.userData.jeter=1;m.matrixAutoUpdate=false;m.updateMatrix();m.frustumCulled=true;CY.grp.add(m);
  if(tun)cyGalerie(i0,i1,L0);
  return {i0:i0,i1:i1,top:top,bas:bas,L0:L0,tun:tun};}
/* LA VOÛTE (une demi-ellipse de L0 à L0, de la tête des murs au sommet), LA FAÇADE (un mur de falaise percé d'une bouche en fer à cheval,
   tourné vers celui qui arrive) et LES NÉONS (deux filets rose au pied des murs, un filet or sous la clé, la bouche cerclée de rose) */
const CY_NEON={r:null,o:null};
function cyRocheSombre(g){const p=g.attributes.position,C=new Float32Array(p.count*3);for(let k=0;k<p.count;k++){const y=p.getY(k),b=.5+.5*Math.sin(y*.9+Math.sin(y*.23)*2.);
  C[k*3]=.36+.10*b;C[k*3+1]=.22+.05*b;C[k*3+2]=.30+.06*b;}g.setAttribute('color',new THREE.BufferAttribute(C,3));}
/* (la matière simple met la couleur au CARRÉ et la galerie est à l'ombre : il faut des teintes claires pour lire la roche) — la galerie
   prend le reflet de ses néons : ROSE au pied des murs, OR vers la clé de voûte */
function cyRocheNeon(g,yr){const p=g.attributes.position,C=g.attributes.color.array;for(let k=0;k<p.count;k++){const h=p.getY(k)-yr(k),u=Math.max(0,Math.min(1,(h-CY_TUN.vh)/(CY_TUN.ap-CY_TUN.vh))),r=Math.exp(-Math.max(0,h-6)*Math.max(0,h-6)/900);
  C[k*3]=Math.min(1,.78+.20*r+.12*u*u);C[k*3+1]=Math.min(1,.50+.06*r+.30*u*u);C[k*3+2]=Math.min(1,.66+.18*r-.20*u*u);}g.attributes.color.needsUpdate=true;}
function cyGalerie(i0,i1,L0){const S=CY.S,n=i1-i0+1,NA=14,vh=CY_TUN.vh,ap=CY_TUN.ap,P=[],I=[];
  const pt=(i,a)=>{const l=-L0*Math.cos(a),y=S.y[i]+vh+(ap-vh)*Math.sin(a);return [S.x[i]-S.tz[i]*l,y,S.z[i]+S.tx[i]*l];}; // a = 0 (un mur) → π (l'autre)
  for(let k=0;k<n;k++)for(let q=0;q<=NA;q++){P.push.apply(P,pt(i0+k,q/NA*Math.PI));if(k<n-1&&q<NA){const a=k*(NA+1)+q,b=a+NA+1;I.push(a,b,a+1,a+1,b,b+1);}}
  const gv=new THREE.BufferGeometry();gv.setAttribute('position',new THREE.Float32BufferAttribute(P,3));gv.setIndex(I);gv.computeVertexNormals();gv.computeBoundingSphere();
  cyRocheSombre(gv);cyRocheNeon(gv,function(v){return S.y[i0+Math.floor(v/(NA+1))];});const mv=new THREE.Mesh(gv,cyMonuMats().g);mv.userData.jeter=1;mv.matrixAutoUpdate=false;mv.updateMatrix();CY.grp.add(mv);
  // LA FAÇADE à la bouche : le contour de la bouche (murs + voûte) relié à un grand rectangle de falaise (en éventail)
  {const i=i0,tx=S.tx[i],tz=S.tz[i],W=CY_TUN.fw,H=Math.max(CY_TUN.fh,S.R[i]-S.y[i]+80),yb=Math.min(S.F[i],S.y[i]-40)-10,Q=[],J=[],B=[];
   const at=(l,y)=>[S.x[i]-tz*l,y,S.z[i]+tx*l];
   B.push([-L0,yb]);B.push([-L0,S.y[i]+vh]);for(let q=1;q<NA;q++){const a=q/NA*Math.PI;B.push([-L0*Math.cos(a),S.y[i]+vh+(ap-vh)*Math.sin(a)]);}B.push([L0,S.y[i]+vh]);B.push([L0,yb]); // le bord de la bouche
   const O=B.map(function(b){const l=b[0],y=b[1];const ang=Math.atan2(y-(S.y[i]+vh),l);const ex=Math.abs(Math.cos(ang))>1e-3?W/Math.abs(Math.cos(ang)):1e9,ey=Math.abs(Math.sin(ang))>1e-3?H/Math.abs(Math.sin(ang)):1e9,e=Math.min(ex,ey);
     return [Math.max(-W,Math.min(W,Math.cos(ang)*e)),Math.max(yb,Math.min(S.y[i]+vh+H,S.y[i]+vh+Math.sin(ang)*e))];}); // le même rayon, poussé jusqu'au cadre
   O[0]=[-W,yb];O[O.length-1]=[W,yb];
   for(let k=0;k<B.length;k++){Q.push.apply(Q,at(B[k][0],B[k][1]));Q.push.apply(Q,at(O[k][0],O[k][1]));if(k<B.length-1){const a=k*2;J.push(a,a+1,a+2,a+2,a+1,a+3);}}
   const nb=Q.length/3;Q.push.apply(Q,at(-W,S.y[i]+vh+H));Q.push.apply(Q,at(W,S.y[i]+vh+H));J.push(1,nb,3);for(let k=1;k<B.length-1;k++){const a=k*2+1;J.push(a,nb,a+2);}J.push((B.length-1)*2+1,nb,nb+1); // les coins du haut
   const gf=new THREE.BufferGeometry();gf.setAttribute('position',new THREE.Float32BufferAttribute(Q,3));gf.setIndex(J);gf.computeVertexNormals();gf.computeBoundingSphere();
   const mf=new THREE.Mesh(cyPlein(gf),cyMonuMats().b);mf.userData.jeter=1;mf.matrixAutoUpdate=false;mf.updateMatrix();CY.grp.add(mf);
   CY.tunF={x:S.x[i],y:S.y[i],z:S.z[i],tx:tx,tz:tz,B:B};}
  // LES NÉONS : des rubans additifs (deux filets rose au pied des murs, un filet or sous la clé, la bouche cerclée de rose)
  if(!CY_NEON.r){CY_NEON.r=new THREE.MeshBasicMaterial({color:0xff3fa6,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide});
    CY_NEON.o=new THREE.MeshBasicMaterial({color:0xffc24a,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide});CY_NEON.r.dispose=CY_NEON.o.dispose=function(){};}
  const ruban=(fn,w,mat)=>{const R=[],K=[];for(let k=0;k<n;k+=2){const a=fn(i0+k,-w),b=fn(i0+k,w);R.push.apply(R,a);R.push.apply(R,b);const m=R.length/3;if(m>=4)K.push(m-4,m-3,m-2,m-2,m-3,m-1);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R,3));g.setIndex(K);g.computeBoundingSphere();const me=new THREE.Mesh(g,mat);me.userData.jeter=1;me.matrixAutoUpdate=false;me.updateMatrix();me.renderOrder=3;CY.grp.add(me);};
  for(const sd of [-1,1])ruban(function(i,w){const l=sd*(L0-.3);return [S.x[i]-S.tz[i]*l,S.y[i]+6+w,S.z[i]+S.tx[i]*l];},.55,CY_NEON.r);
  ruban(function(i,w){return [S.x[i]-S.tz[i]*w*1.4,S.y[i]+ap-.6,S.z[i]+S.tx[i]*w*1.4];},1,CY_NEON.o);
  {const F9=CY.tunF,R=[],K=[];const at=(l,y,o)=>[F9.x-F9.tz*l-F9.tx*o,y,F9.z+F9.tx*l-F9.tz*o];
   for(let k=1;k<F9.B.length-1;k++){const b=F9.B[k],c=[b[0]*1.06,F9.y+CY_TUN.vh+(b[1]-F9.y-CY_TUN.vh)*1.06];R.push.apply(R,at(b[0],b[1],.8));R.push.apply(R,at(c[0],c[1]+(k===1||k===F9.B.length-2?0:0),.8));const m=R.length/3;if(m>=4)K.push(m-4,m-3,m-2,m-2,m-3,m-1);}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(R,3));g.setIndex(K);g.computeBoundingSphere();const me=new THREE.Mesh(g,CY_NEON.r);me.userData.jeter=1;me.matrixAutoUpdate=false;me.updateMatrix();me.renderOrder=3;CY.grp.add(me);}}
function cyCouloirHeurt(p,C){const S=CY.S;if(!C)return false;let bi=-1,bd=1e18;
  for(let i=C.i0;i<=C.i1;i+=2){const d=(p.x-S.x[i])**2+(p.z-S.z[i])**2;if(d<bd){bd=d;bi=i;}}
  if(bi<0||bd>(C.L0+CY_COU.T+40)**2)return false;{const al=(p.x-S.x[bi])*S.tx[bi]+(p.z-S.z[bi])*S.tz[bi];if((bi-C.i0<2&&al<0)||(C.i1-bi<2&&al>(C.i1-bi)*S.ds))return false;} /* (2026-10-18, DEBUGGING : un mur INVISIBLE sur la route) avant le 1er échantillon d'une bande (ou après le dernier), l'échantillon le plus proche est le bout et le test latéral se faisait dans SON repère : jusqu'à 85 m avant la bouche du TUNNEL et après la sortie des ÉTROITS, un vol bas au bord de la route mourait « ENCASTRÉ DANS LA PAROI » contre rien — la bande commence et finit à ses bouts */const lt=(p.x-S.x[bi])*-S.tz[bi]+(p.z-S.z[bi])*S.tx[bi],a=Math.abs(lt),k=bi-C.i0;
  if(C.tun){const yr=S.y[bi];if(p.y>yr+CY_TUN.vh&&a<C.L0){const u=a/C.L0;if(p.y>yr+CY_TUN.vh+(CY_TUN.ap-CY_TUN.vh)*Math.sqrt(Math.max(0,1-u*u))-1.5)return true;}}
  return a>C.L0-1.2&&a<C.L0+CY_COU.T+2&&p.y<C.top[k*2+(lt>0?1:0)]&&p.y>C.bas[k]-2;}
/* LE TUNNEL DE GRÈS (2026-10-19, Sacha : « le tunel d'arriver pour la map canyon est moche » — entre deux idées, le choix : « le tunnel de
   grès » : une galerie de grès à bandes, des anneaux de lumière dorée qui défilent, une grande salle en dôme où le portail tient en entier, une
   bouche en arc de pierre dans la falaise). Il remplace le TUNNEL D'ARRIVÉE du 14/10 (cyBandes/cyGalerie), sur les mêmes 460 derniers mètres.
   MESURÉ avant (banc photo, soir) : la façade était la matière du RELIEF posée sur un mur droit (strates et normales lues dans la grille du terrain :
   une tache rouge et noire baveuse) percée d'une fente de 104 m ; dedans, tout NOIR (la roche simple à l'ombre, la voûte à 104 m), deux bandes
   roses qui flottaient, un trait or ; et les murs, à 31,5 m de l'axe, COUPAIENT le portail de cubes (108 m de large, 17/10) : on n'en voyait qu'une tranche.
   · LA BOUCHE (`cyT2Facade`) : un arc rond net (le profil de la galerie) cerclé de VOUSSOIRS de grès, crème et terre cuite en alternance, une
     clé plus grosse ; la falaise autour en STRATES horizontales (les couleurs de cyStrates, à la hauteur où le relief les met), sculptée d'un
     relief doux loin de l'arc, éclairée comme les autres pièces du canyon (`.g` = CY_AFS : le soleil de l'heure, l'ombre des parois, la nuit).
   · LA GALERIE : murs droits de 16 m, clé de voûte à 46 m (cyT2Prof), le grès en lits pêche, crème et rose qu'on VOIT (les couleurs de cyStrates,
     serrées et adoucies dedans), des ANNEAUX de lumière dorée tous les 36 m (additifs, CY_T2M.o) dont la lumière est CUITE dans la roche
     (couleurs de sommet, une matière sans éclairage ni brume : `lum` dans cyTunnel2, réglages CY_T2L) — des flaques d'or, l'ombre violette entre
     deux anneaux ; le jour de la bouche entre sur ~30 m, à la force de l'heure (T2_JOUR). MESURÉ au banc : la chaîne de l'image sature déjà
     (CONTI) — le grès saturé et la lumière orangée faisaient un tube de lave ; les lits à leur vrai contraste, des rayures noires (con, sat).
   · LA SALLE DU PORTAIL : à 190 m du bout la galerie s'évase (fondu de 80 m, cyT2k) en un DÔME — une ellipse de 78 m de large × 82 m de haut
     autour du centre du portail — au-dessus d'un gouffre (fond à −48 m) : le portail (anneau de 54 m de rayon) y tient en entier ; les anneaux
     d'or continuent en grandes arches jusqu'à ~55 m du bout ; la salle prend la lumière de la fenêtre du portail (PCUBE.pal, la map d'en face,
     à moitié blanc chaud : le tilleul de la forêt sur le grès faisait du kaki) et un HALO de la couleur de ses cubes cerne l'anneau sur le mur
     du fond. Le relief s'écarte (buildCanyon : le pied des parois à 106 m de l'axe au
     bout de la route, sans asymétrie ni alcôve) et les arbres n'y poussent plus : rien ne traverse le dôme (`dbgTunnel('test')`).
   · Au volant rien ne change (on frotte au bord de la route : cyCouloirIci) ; EN VOL, murs, voûte, dôme et fond du gouffre sont durs
     (cyTun2Heurt → « ENCASTRÉ DANS LA PAROI », « AU FOND DU CANYON ») ; dedans, le soleil et le ciel baissent sur la caisse (canyonTick).
   Coût : trois maillages (la roche ~8,5 k triangles, les anneaux, la façade avec ses voussoirs : `dbgTunnel()` les compte), aucune lumière ; deux
   matières neuves chauffées au menu (canyonChauffe) + `.g` des pièces du canyon — MESURÉ : 0 programme compilé en course (211 au menu, 211 au
   fond de la salle ; couché, debout, dans le cadre de l'ordi). `?sans=tunnelcanyon` = le tunnel du 14/10, au bit près ; `dbgTunnel()`,
   `dbgTunnel('test')` (aucun relief dans la salle), `dbgTunnel('heurt',[[m avant le bout, côté, hauteur],…])`, `dbgTunnel('regle',{…})`. */
/* les deux matières du tunnel (chauffées au menu, canyonChauffe) : la roche en couleurs de sommet SANS brume (un tunnel n'a pas la brume du dehors :
   celle du soir la noyait de rouge), l'or additif des anneaux */
/* ===== LE TUNNEL D'ARRIVÉE DANS LA ROCHE DU CANYON (24/12/2026, Sacha : « ça se voit que c'est pas la même texture ») ===== VU en photo (graines 1 et 3) : la falaise percée était peinte en
   aplats orange, un par lit, entre deux parois au grain et à la lumière calculés au pixel, et le dedans était lisse. Les deux prennent maintenant le shader des parois : la façade par
   cyMonuMats().r (avec une ombre de contact autour de l'arc), le dedans par cyMonuMats().l — la même roche sous la même lumière cuite qu'avant (anneaux d'or, jour de la bouche, portail).
   Les voussoirs ne changent pas. Un programme de plus, chauffé au menu (canyonChauffe). `?sans=cyt2roche` = l'avant. */
const CY_T2ROC=CY_TEX&&!/[?&]sans=([^&]*,)?cyt2roche(,|&|$)/.test(location.search);
/* LE SOL DE LA GALERIE SUIT LA DALLE (24/12/2026, Sacha : « même dans le tunnel, la route elle passe à travers »). MESURÉ (graines 1 et 3) : la galerie est bâtie d'aplomb, la route y penche encore
   de 0,8 à 1,3° entre 395 et 345 m du bout : son bord descend de 0,6 m, SOUS le trottoir de la galerie (0,4 m plus bas que l'axe), et le trottoir mangeait le bord gauche et son rail. Le pied des
   murs prend maintenant la hauteur et le roulis exacts de la dalle (l'effet s'éteint à 16 m de haut, et dans la salle). `?sans=cyt2sol` = l'avant. */
const CY_T2SOL=!/[?&]sans=([^&]*,)?cyt2sol(,|&|$)/.test(location.search),T2G={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()};
const CY_T2M={m:null,o:null};
/* (25/12/2026) LES ANNEAUX D'OR DU TUNNEL D'ARRIVÉE NE SCINTILLENT PLUS : ils flottaient à 50 cm de la roche. Au loin, vus par la tranche, ils dépassaient du mur en un pointillé d'un pixel qui clignotait le long de la route.
   Posés à 12 cm, avec un décalage de profondeur à la place de l'écart. `?sans=cyanneau` = avant. */
const CY_ANNEAU=CY_TOUS&&!/[?&]sans=([^&]*,)?cyanneau(,|&|$)/.test(location.search);
function cyT2Mats(){if(!CY_T2M.m){CY_T2M.m=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false});
    CY_T2M.o=new THREE.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false,fog:false,side:THREE.DoubleSide});if(CY_ANNEAU){CY_T2M.o.polygonOffset=true;CY_T2M.o.polygonOffsetFactor=-1;CY_T2M.o.polygonOffsetUnits=-2;}CY_T2M.m.dispose=CY_T2M.o.dispose=function(){};}
  return CY_T2M;}
/* LES RÉGLAGES DE LA LUMIÈRE CUITE (dbgTunnel('regle',{…}) les change et rebâtit) : ambiance, couleur des anneaux, pic et lueur des anneaux,
   saturation du grès (la chaîne de l'image sature déjà), échelle des strates DEDANS (m par texel : plus serrées que dehors, pour voir des lits
   sur 46 m de voûte), lueur du portail (force, portée, fond), clarté de la façade */
const CY_T2L={amb:[.09,.07,.19],or:[1,.88,.72],kA:1.15,kB:.3,sat:.6,ech:2.4,con:.4,gl:1.6,glD:40,glB:.04,hal:1.1,fac:1.1}; // hal : le halo de la couleur du portail sur le mur du fond, autour de l'anneau // con : le contraste des lits DEDANS (1 = celui des falaises ; moins, des teintes douces autour du grès crème)
/* le repère de la route à l'abscisse s (échantillons de 8 m, interpolés) — au-delà du bout, la dernière tangente prolongée, à plat */
function cyT2Fr(s9,o){const S=CY.S,n=S.n,f=s9/S.ds,i=Math.min(n-2,Math.max(0,Math.floor(f))),u=Math.max(0,f-i),v=Math.min(1,u);
  o.x=S.x[i]+(S.x[i+1]-S.x[i])*u;o.z=S.z[i]+(S.z[i+1]-S.z[i])*u;o.y=S.y[i]+(S.y[i+1]-S.y[i])*v;
  const tx=S.tx[i]+(S.tx[i+1]-S.tx[i])*v,tz=S.tz[i]+(S.tz[i+1]-S.tz[i])*v,l=Math.hypot(tx,tz)||1;o.tx=tx/l;o.tz=tz/l;return o;}
function cyT2k(s9){const T=CY_TUN2,a=L-T.ev0,b=L-T.ev1;let u=(s9-a)/(b-a);u=u<0?0:u>1?1:u;return u*u*(3-2*u);} // 0 = la galerie, 1 = la salle
/* le DEMI-PROFIL (côté positif, l ≥ 0), fondu galerie → salle : [sous le bord de la route] puis la courbe du pied du mur à la clé (NQ+1 points).
   Galerie : le sol à −0,4 m (les trottoirs), le mur droit jusqu'à hw, la voûte en quart d'ellipse jusqu'à ha. Salle : l'ellipse (A, B) centrée sur
   le portail, coupée par le fond du gouffre (le sol court alors sous toute la largeur). */
function cyT2Prof(k,out){const T=CY_TUN2,W=ROAD_HALF+CY_COU.g,hc=PCUBE.H,f=-.4+(T.fond+.4)*k,p0=Math.asin(Math.max(-1,(T.fond-hc)/T.B));
  out[0]=(ROAD_HALF-1.5)*(1-k);out[1]=f;
  for(let q=0;q<=T.NQ;q++){const t=q/T.NQ;let gl,gh;
    if(t<.25){gl=W;gh=-.4+(T.hw+.4)*t/.25;}else{const a=(t-.25)/.75*Math.PI/2;gl=W*Math.cos(a);gh=T.hw+(T.ha-T.hw)*Math.sin(a);}
    const a2=p0+(Math.PI/2-p0)*t,sl=T.A*Math.cos(a2),sh=hc+T.B*Math.sin(a2);
    out[2+q*2]=gl+(sl-gl)*k;out[3+q*2]=gh+(sh-gh)*k;}
  return out;}
/* la couleur du grès à la hauteur y (cyStrates, lue comme le shader du relief : un texel = 3,7 m), en octets ramenés à 0..1 */
function cyT2Strate(y,o,e){const d=CY.tStr&&CY.tStr.image&&CY.tStr.image.data;if(!d){o[0]=.93;o[1]=.80;o[2]=.62;return o;}
  const v=y/(e||3.7)-.5,i=Math.floor(v),u=v-i,a=(((i%1024)+1024)%1024)*4,b=((((i+1)%1024)+1024)%1024)*4;
  for(let c=0;c<3;c++)o[c]=(d[a+c]+(d[b+c]-d[a+c])*u)/255;return o;}
function cyTunnel2(iv){const S=CY.S;if(!S||!(S.n>3))return null;
  CYT2_FAL=null;const T=CY_TUN2,s0=iv[0],s1=L+T.fin,NQ=T.NQ,NP=2*NQ+3,hc=PCUBE.H,sP=L-25,P=[],C=[],I=[],st=[0,0,0];
  const pal=PCUBE.pal||null,cP=new THREE.Color(pal?pal[2]:0xffe0b8).lerp(new THREE.Color(1,.85,.7),.5),cH=new THREE.Color(pal?pal[0]:0xffb060),met=LVL.cur&&LVL.cur.meteo,jour=T2_JOUR[met]!=null?T2_JOUR[met]:.8;
  const RG=[];for(let a=s0+12;a<=L-T.rgF;a+=T.an)RG.push(a); // les anneaux : à 12 m de la bouche, puis tous les 36 m — dans la salle aussi, jusqu'à ~55 m du bout : de grandes arches d'or autour du portail
  /* LA LUMIÈRE CUITE d'un sommet : l'ambiance (violette, l'ombre commune des maps), les anneaux d'or, le jour de la bouche, la fenêtre du portail */
  const Q=CY_T2L,lum=(s9,l,h,k,fl)=>{let gA=0,gB=0;for(const a of RG){const d=s9-a;if(d>70||d<-70)continue;gA+=Math.exp(-d*d/40);gB+=Math.exp(-d*d/400);} // sous l'anneau, puis la lueur qui s'étale
    const jo=Math.exp(-Math.max(0,s9-s0)/28)*jour,dP=Math.sqrt((s9-sP)*(s9-sP)+l*l+(h-hc)*(h-hc)),gl=k*(Q.gl*Math.exp(-dP/Q.glD)+Q.glB),rr=Math.sqrt(l*l+(h-hc)*(h-hc)),hz=k*Math.max(0,Math.min(1,(s9-sP)/40))*Math.exp(-(rr-58)*(rr-58)/1000)*Q.hal,kA=1-.5*k,kO=(gA*Q.kA+gB*Q.kB)*(fl?.6:1);
    return [Q.amb[0]*kA+Q.or[0]*kO+jo+cP.r*gl+cH.r*hz,Q.amb[1]*kA+Q.or[1]*kO+.92*jo+cP.g*gl+cH.g*hz,Q.amb[2]*kA+Q.or[2]*kO+.85*jo+cP.b*gl+cH.b*hz];};
  const RO=CY_ROCHE,RT=!RO&&CY_T2ROC,J=[],O=[]; /* (24/12) la vraie roche : aJ = la lumière cuite (sans le jour de la bouche) + la part du dehors (voir CY_ROCHE) */
  const coul=(s9,l,h,k,fl,y)=>{if(RO){const q=lum(s9,l,h,k,fl),jb=Math.exp(-Math.max(0,s9-s0)/28);J.push((q[0]-jb*jour)*CY_T2J/4,(q[1]-.92*jb*jour)*CY_T2J/4,(q[2]-.85*jb*jour)*CY_T2J/4,.9*jb);return;}
    if(RT){const q=lum(s9,l,h,k,fl);O.push(0);C.push(Math.min(1,q[0]*.5),Math.min(1,q[1]*.5),Math.min(1,q[2]*.5));return;} /* la lumière seule : la roche est lue par le shader des parois */
    cyT2Strate(y,st,Q.ech);st[0]=.92+(st[0]-.92)*Q.con;st[1]=.80+(st[1]-.80)*Q.con;st[2]=.62+(st[2]-.62)*Q.con;let r=st[0]*st[0],g=st[1]*st[1],b=st[2]*st[2];const m=r*.3+g*.55+b*.15; // le grès en linéaire (au carré, comme le relief), DÉSATURÉ (la chaîne de l'image sature déjà)
    r=m+(r-m)*Q.sat;g=m+(g-m)*Q.sat;b=m+(b-m)*Q.sat;const q=lum(s9,l,h,k,fl);
    C.push(Math.min(1,r*q[0]),Math.min(1,g*q[1]),Math.min(1,b*q[2]));};
  // ---- LA ROCHE : une rangée de NP sommets tous les 4 m, de la bouche au mur du fond ----
  const nR=Math.ceil((s1-s0)/T.pas)+1;
  for(let r=0;r<nR;r++){const s9=Math.min(s1,s0+r*T.pas),o=cyT2Fr(s9,T2F),k=cyT2k(s9);cyT2Prof(k,T2P);let d9=0,p9=0;if(CY_T2SOL&&s9<L-2){frameAt(s9,T2G);d9=(T2G.p.y-o.y)*(1-k);p9=-T2G.b.y*(1-k);} /* LE SOL SUIT LA DALLE (24/12/2026) : voir CY_T2SOL */
    for(let j=0;j<NP;j++){const hp=j<=NQ+1?j:2*NQ+2-j,sg=j<=NQ+1?-1:1,l=sg*T2P[hp*2],h=T2P[hp*2+1];
      const y9=o.y+h+(d9+p9*l)*Math.max(0,1-Math.max(0,h)/T.hw);P.push(o.x-o.tz*l,y9,o.z+o.tx*l);coul(s9,l,h,k,hp<=1,y9);}
    if(r<nR-1)for(let j=0;j<NP-1;j++){const a=r*NP+j,b=a+NP;I.push(a,b,a+1,a+1,b,b+1);}}
  { // LE MUR DU FOND : un éventail depuis le centre du portail (il prend sa lumière en plein)
    const o=cyT2Fr(s1,T2F),c=P.length/3,b=(nR-1)*NP;P.push(o.x,o.y+hc,o.z);coul(s1,0,hc,1,false,o.y+hc);
    for(let j=0;j<NP-1;j++)I.push(c,b+j,b+j+1);}
  let triF=0,tri9=I.length/3;const g=RO?(function(){const N=cyT2Normales(P,I,s0,hc);try{triF=cyT2Facade(s0,{P:P,N:N,J:J,I:I});}catch(e){console.warn('canyon : façade du tunnel',e);}return cyRocheGeo(P,N,J,I);})():new THREE.BufferGeometry(); /* la roche et sa façade : un seul maillage */
  if(!RO){g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeBoundingSphere();}
  if(RT){g.computeVertexNormals();g.setAttribute('aOc',new THREE.BufferAttribute(new Uint8Array(O.length),1,true));}
  const m=new THREE.Mesh(g,RO?cyMonuMats().b:RT?cyMonuMats().l:cyT2Mats().m);m.userData.jeter=1;m.matrixAutoUpdate=false;m.updateMatrix();m.name='tunnel';m.userData.abri=[s0,s1];CY.grp.add(m);
  // ---- LES ANNEAUX D'OR : un ruban de 2,2 m qui suit la voûte, d'un mur à l'autre (3 m au-dessus du sol), 0,5 m en retrait de la roche ----
  {const R=[],K=[];for(const a of RG){const k=cyT2k(a);cyT2Prof(k,T2P);const hm=T.hw*.5+(hc-T.hw*.5)*k;
     for(const e of [-1.1,1.1]){const o=cyT2Fr(a+e,T2F);
       for(let j=2;j<NP-2;j++){const hp=j<=NQ+1?j:2*NQ+2-j,sg=j<=NQ+1?-1:1;let l=sg*T2P[hp*2],h=T2P[hp*2+1];if(h<T2P[1]+3)h=T2P[1]+3; // au pied du mur, l'anneau s'arrête à 3 m du sol
         const dl=-l,dh=hm-h,dn=Math.hypot(dl,dh)||1,ec=CY_ANNEAU?.12:.5;l+=dl/dn*ec;h+=dh/dn*ec;R.push(o.x-o.tz*l,o.y+h,o.z+o.tx*l);}}
     const n9=NP-4,b0=R.length/3-2*n9;for(let j=0;j<n9-1;j++){const a0=b0+j,a1=b0+n9+j;K.push(a0,a1,a0+1,a0+1,a1,a1+1);}}
   const ga=new THREE.BufferGeometry();ga.setAttribute('position',new THREE.Float32BufferAttribute(R,3));ga.setIndex(K);ga.computeBoundingSphere();
   const ma=new THREE.Mesh(ga,cyT2Mats().o);ma.userData.jeter=1;ma.matrixAutoUpdate=false;ma.updateMatrix();ma.renderOrder=3;CY.grp.add(ma);}
  if(!RO)try{triF=cyT2Facade(s0);}catch(e){console.warn('canyon : façade du tunnel',e);}
  const i0=Math.max(0,Math.floor(s0/S.ds)),i1=S.n-1;
  return {v2:1,i0:i0,i1:i1,s0:s0,s1:s1,an:RG.length,tri:tri9,triA:RG.length*2*(NP-5),triF:triF,fal:CYT2_FAL};}
/* LA FAÇADE ET SES VOUSSOIRS (la matière `.g` des pièces du canyon : la couleur au carré, éclairée par l'heure). La falaise en tranches
   horizontales d'un texel de strate (3,7 m, la couleur nette d'un lit à l'autre), affinées à 1,2 m le long de la bouche ; un relief doux la creuse
   (jusqu'à 22 m, nul près de l'arc). Les voussoirs : des blocs de ~4,3 m le long du bord de la bouche, 5 m de large, 2,2 m en saillie. */
const CY_T2J=1.15; /* la lumière cuite du tunnel d'arrivée sur la vraie roche (plus sombre que le grès crème d'avant) */
/* les normales de la galerie et de la salle : la moyenne des faces, tournée vers l'axe de la route (à la hauteur du portail) */
function cyT2Normales(P,I,s0,hc){const N=new Float32Array(P.length),o=T2F;
  for(let q=0;q<I.length;q+=3){const a=I[q]*3,b=I[q+1]*3,c=I[q+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
    for(const i of [a,b,c]){N[i]+=nx;N[i+1]+=ny;N[i+2]+=nz;}}
  const S=CY.S,i0=Math.max(0,Math.floor(s0/S.ds)-1);let bi=i0;for(let i=0;i<P.length;i+=3){let bd=1e18;for(let k=Math.max(i0,bi-3);k<Math.min(S.n,bi+4);k++){const d=(P[i]-S.x[k])**2+(P[i+2]-S.z[k])**2;if(d<bd){bd=d;bi=k;}}
    const dx=S.x[bi]-P[i],dy=S.y[bi]+Math.min(hc,20)-P[i+1],dz=S.z[bi]-P[i+2],l=(Math.hypot(N[i],N[i+1],N[i+2])||1)*(N[i]*dx+N[i+1]*dy+N[i+2]*dz<0?-1:1);N[i]/=l;N[i+1]/=l;N[i+2]/=l;}
  return Array.from(N);}
/* ===== LA FALAISE DU TUNNEL D'ARRIVÉE, LISSE COMME LES AUTRES (25/12/2026, Sacha : « une mauvaise connexion entre le tunnel et le reste des parois ») =====
   Son relief se lisait dans un bruit à bosses de 4 à 32 m, avec un point tous les 20 à 70 m : chaque point prenait une pente au hasard. Au soleil on ne voyait rien ;
   la nuit, sous la lune rasante, la falaise sortait froissée comme du papier, et de loin (2 km) en taches de camouflage, à côté de parois lisses. Des bosses de 70 à 275 m,
   leur pente mesurée sur 24 m : le même creux (0 à 22 m), que ce maillage sait montrer. `?sans=cyfacn` = avant. */
const CY_FACN=CY_TOUS&&!/[?&]sans=([^&]*,)?cyfacn(,|&|$)/.test(location.search);
/* ===== LA FALAISE DE L'ARRIVÉE, TAILLÉE À LA GORGE (25/12/2026) ===== VU (graine 13, de 900 à 1 900 m avant l'arrivée) et MESURÉ : la façade était un panneau de 1 040 m de large, 170 m plus haut que le plateau, alors
   que la gorge fait 160 à 280 m de demi-largeur en haut. Il traversait la montagne et ressortait dans la gorge d'à côté : un mur plat au bord tout droit ; et là où il coupait un pic presque à plat, le raccord se
   dentelait en peigne qui scintillait (16 bits de profondeur : 12 m de grain à 900 m). CORRIGÉ : à chaque hauteur, la façade va d'une paroi à l'autre, y rentre de 40 m au plus sans ressortir, et s'arrête au
   plateau sur une crête inégale, comme le rideau du tunnel. Moins de triangles. `?sans=cyarrive` = avant. */
const CY_ARRIVE=CY_TOUS&&!/[?&]sans=([^&]*,)?cyarrive(,|&|$)/.test(location.search);
/* la roche au droit de la façade, tous les 4 m de chaque côté (la plus basse sur les 24 m où la façade se creuse) ; yr : le plateau (le plus bas des deux bords, aiguilles écartées) ; bord(h,q) : jusqu'où aller à la hauteur h */
function cyT2Bords(o,FW){if(!CY.Z)return null;const P9=[[],[]];for(const q of [0,1])for(let l=0;l<=FW;l+=4){let m=1e9;for(const f of [0,12,24])m=Math.min(m,cyHauteur(o.x-o.tz*(q?l:-l)+o.tx*f,o.z+o.tx*(q?l:-l)+o.tz*f)-o.y);P9[q].push(m);}
  let yr=1e9;for(const p of P9){const t=p.slice(15,106).sort((a,b)=>a-b);yr=Math.min(yr,t[Math.floor(t.length*.75)]);}if(!(yr>160))return null;
  return {yr:yr,roc:l=>P9[l>0?1:0][Math.min(P9[0].length-1,Math.round(Math.abs(l)/4))],
    bord:(h,q)=>{const p=P9[q],y=Math.min(h+1,yr-12);let i=1;while(i<p.length&&p[i]<y)i++;if(i>=p.length)return FW;let j=i;while(j<p.length-1&&j<i+10&&p[j+1]>=y)j++;return j*4;}};}
/* ===== LA FALAISE DE L'ARRIVÉE EST DURE (26/12/2026, chasse aux bugs iOS) ===== elle est dessinée jusqu'au plateau, mais le choc en vol s'arrêtait 12 m au-dessus de la voûte (cyTun2Heurt) : un saut dans la descente
   finale passait À TRAVERS la roche, volait dans la montagne vide et ne mourait que 60 à 400 m plus loin. CYT2_FAL garde ce que la façade a dessiné (son repère, sa crête, jusqu'où elle va de chaque côté, son relief) ;
   cyFalHeurt : de la surface à 46 m derrière (l'épaisseur du dessus de la crête). La bouche et la coque du tunnel gardent leur propre test. */
let CYT2_FAL=null;
function cyFalHeurt(p,W){const dx=p.x-W.o.x,dz=p.z-W.o.z,al=dx*W.o.tx+dz*W.o.tz;if(al<=0||al>46)return false;const l=dz*W.o.tx-dx*W.o.tz,a=Math.abs(l),h=p.y-W.o.y;
  if(h<W.bas||h>W.haut-14||(a<W.W+12&&h<CY_TUN2.ha+12))return false; /* −14 : la crête est inégale, on ne meurt jamais dans le vide au-dessus d'elle */
  return a<(W.bord?Math.max(W.W+30,W.bord(h,l>0?1:0)):CY_TUN2.fw)&&al>W.D(l,h);}
function cyT2Facade(s0,RO){const S=CY.S,T=CY_TUN2,W=ROAD_HALF+CY_COU.g,o=Object.assign({},cyT2Fr(s0,T2F)),i=Math.min(S.n-1,Math.round(s0/S.ds));
  const FW=T.fw,yb=Math.min(S.F[i],S.y[i]-40)-10,yt=o.y+34+Math.max(520,S.R[i]-S.y[i]+80),bx=-o.tz,bz=o.tx; // (les dimensions de la façade d'avant)
  const wM=h=>h<-.4||h>T.ha?0:h<=T.hw?W:W*Math.sqrt(Math.max(0,1-((h-T.hw)/(T.ha-T.hw))*((h-T.hw)/(T.ha-T.hw)))); // la demi-largeur de la bouche à la hauteur h
  const D=(l,h)=>{const a=Math.min(1,Math.max(0,(Math.abs(l)-W-14)/90)+Math.max(0,(h-T.ha-14)/90));return a*a*(3-2*a)*22*(CY_FACN?cyNz((l+713)/1100,(h+o.y)/900,0):cyNz((l+713)/260,(h+o.y)/210,1));}; // le recul de la roche (vers l'intérieur de la montagne)
  const P=[],N=[],C=[],I=[],O=[],st=[0,0,0],pt=(l,h,col)=>{const d=D(l,h),e=CY_FACN?12:1.5,dl=(D(l+e,h)-D(l-e,h))/(2*e),dh=(D(l,h+e)-D(l,h-e))/(2*e);
      P.push(o.x+bx*l+o.tx*d,o.y+h,o.z+bz*l+o.tz*d);const nx=-o.tx+bx*dl,ny=dh,nz=-o.tz+bz*dl,nl=Math.hypot(nx,ny,nz)||1;N.push(nx/nl,ny/nl,nz/nl);C.push(col[0],col[1],col[2]);const re=h<=T.hw?Math.abs(l)-W:(Math.hypot(l/W,(h-T.hw)/(T.ha-T.hw))-1)*W,u9=Math.max(0,Math.min(1,re/30));O.push(CY_OURLET?Math.round(65535*(.9765+.0235*u9*(2-u9))):Math.round(255*(.70+.30*u9*(2-u9))));}; /* O : l'ombre de contact autour de la bouche — (CY_OURLET) l'ourlet du tunnel, sur 30 m : en 16 bits, il n'occupe que les 2 derniers centièmes */
  // les colonnes : serrées près de la bouche, larges au loin
  const COL=[];for(let l=W+6;l<FW;l+=l<W+120?20:l<300?40:70)COL.push(l);COL.push(FW);
  // les tranches : un bord là où le lit change de couleur (ou tous les 24 m), plus un pas de 1,2 m dans la hauteur de la bouche
  const H=[];{let y=Math.floor(yb/3.7)*3.7,y0=y;const c0=[0,0,0],c1=[0,0,0];cyT2Strate(y+1.85,c0);H.push(y-o.y);
   while(y<yt){y+=3.7;cyT2Strate(y+1.85,c1);if(Math.max(Math.abs(c1[0]-c0[0]),Math.abs(c1[1]-c0[1]),Math.abs(c1[2]-c0[2]))>.03||y-y0>24){H.push(y-o.y);y0=y;c0[0]=c1[0];c0[1]=c1[1];c0[2]=c1[2];}}
   H.push(yt-o.y);for(let h=-.4;h<T.ha;h+=1.2)H.push(h);H.push(T.ha);H.sort((a,b)=>a-b);}
  let B9=null;if(CY_ARRIVE)try{B9=cyT2Bords(o,FW);}catch(e){console.warn('canyon : bords de la façade',e);}
  if(B9){while(H[H.length-1]>B9.yr-26)H.pop();H.push(B9.yr);}
  CYT2_FAL={o:o,W:W,bas:yb-o.y,haut:B9?B9.yr:yt-o.y,bord:B9?B9.bord:null,D:D};
  const cre=l=>{const r=B9.roc(l),y=B9.yr+10*(cyNz((o.x+bx*l)/190,(o.z+bz*l)/190,3)-.5)-4;return r<B9.yr-12?y:Math.min(y,r-2);}; /* la crête : inégale au-dessus du vide, sous la roche une fois dedans */
  const cou=(ls,m)=>{const r=ls.filter(l=>l<m-3);r.push(m);return r;}; /* des colonnes coupées au bord */
  const row=(h0,h1,ls,col)=>{const b=P.length/3;for(const l of ls){pt(l,h0,col);pt(l,B9&&h1===B9.yr?cre(l):h1,col);}for(let k=0;k<ls.length-1;k++){const a=b+k*2;I.push(a,a+1,a+2,a+2,a+1,a+3);}};
  for(let k=0;k<H.length-1;k++){const h0=H[k],h1=H[k+1];if(h1-h0<.05)continue;cyT2Strate(o.y+(h0+h1)/2,st);st[0]*=CY_T2L.fac;st[1]*=CY_T2L.fac;st[2]*=CY_T2L.fac; /* (la couleur passe au carré : ×1,2 de clarté, la falaise est à l'ombre au fond de la gorge) */
    const ouv=h1>-.4+.01&&h0<T.ha-.01,w0=ouv?Math.max(wM(h0),wM(h1)):0;
    if(!ouv){const ls=[];if(B9){const g=cou(COL,Math.max(W+30,B9.bord(h1,0))),d=cou(COL,Math.max(W+30,B9.bord(h1,1)));for(let j=g.length-1;j>=0;j--)ls.push(-g[j]);ls.push(0);for(const l of d)ls.push(l);}
      else{ls.push(-FW);for(let j=COL.length-2;j>=0;j--)ls.push(-COL[j]);ls.push(0);for(const l of COL)ls.push(l);}row(h0,h1,ls,st);
      if(B9&&h1===B9.yr){const b=P.length/3;for(const l of ls){const y=cre(l),d=D(l,y);for(const f of [0,46]){P.push(o.x+bx*l+o.tx*(d+f),o.y+y-f*.1,o.z+bz*l+o.tz*(d+f));N.push(-o.tx*.5,.87,-o.tz*.5);C.push(st[0],st[1],st[2]);O.push(CY_OURLET?65535:255);}}
        for(let k=0;k<ls.length-1;k++){const a=b+k*2;I.push(a,a+1,a+2,a+2,a+1,a+3);}}} /* le dessus de la crête, 46 m vers l'arrière */
    else{const ls=[w0];for(const l of COL)if(l>w0+2)ls.push(l);ls[ls.length-1]=FW;const lg=B9?cou(ls,Math.max(w0+30,B9.bord(h1,0))):ls,ld=B9?cou(ls,Math.max(w0+30,B9.bord(h1,1))):ls;row(h0,h1,ld,st);row(h0,h1,lg.map(v=>-v),st);
      // le bord de la bouche suit sa courbe : le coin de la tranche, côté bouche, à la largeur exacte de chaque hauteur
      const n0=P.length/3;for(const sd of [-1,1]){const bi=n0-2*lg.length-(sd<0?0:2*ld.length);P[bi*3]=o.x+bx*sd*wM(h0);P[bi*3+2]=o.z+bz*sd*wM(h0);P[(bi+1)*3]=o.x+bx*sd*wM(h1);P[(bi+1)*3+2]=o.z+bz*sd*wM(h1);}}}
  const nFal={p:P.length/3,i:I.length}; /* la falaise s'arrête ici : après, les voussoirs */
  let triR=0;if(CY_T2ROC&&!CY_ROCHE){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('aOc',new THREE.BufferAttribute(new (CY_OURLET?Uint16Array:Uint8Array)(O),1,true));g.setIndex(I);g.computeBoundingSphere();triR=I.length/3;
    const m=new THREE.Mesh(g,cyMonuMats().r);m.userData.jeter=1;m.matrixAutoUpdate=false;m.updateMatrix();m.name='tunnelRoche';CY.grp.add(m);P.length=N.length=C.length=I.length=0;} /* la falaise percée : la roche des parois elle-même (strates, grain, lumière), plus un aplat par lit ; il ne reste que les voussoirs dans l'autre maillage */
  // LES VOUSSOIRS : le bord de la bouche (de bas en haut, gauche → droite) découpé en blocs, crème et terre cuite en alternance, la clé en or pâle
  const B=[];{const NA=60;B.push([-W,-.4]);B.push([-W,T.hw]);for(let q=1;q<NA;q++){const a=q/NA*Math.PI;B.push([-W*Math.cos(a),T.hw+(T.ha-T.hw)*Math.sin(a)]);}B.push([W,T.hw]);B.push([W,-.4]);}
  const cum=[0];for(let k=1;k<B.length;k++)cum.push(cum[k-1]+Math.hypot(B[k][0]-B[k-1][0],B[k][1]-B[k-1][1]));const Lb=cum[cum.length-1];
  const at=u=>{u=Math.max(0,Math.min(Lb,u));let k=1;while(k<cum.length-1&&cum[k]<u)k++;const w=(u-cum[k-1])/Math.max(1e-6,cum[k]-cum[k-1]);
    const l=B[k-1][0]+(B[k][0]-B[k-1][0])*w,h=B[k-1][1]+(B[k][1]-B[k-1][1])*w,tl=B[k][0]-B[k-1][0],th=B[k][1]-B[k-1][1],tn=Math.hypot(tl,th)||1;
    return [l,h,-th/tn,tl/tn];}; // la normale SORTANTE (vers la falaise) : la tangente tournée d'un quart de tour
  const nb=Math.max(9,Math.round(Lb/T.vs)|1),CR=[1.2,1.12,.99],TC=[1.08,.64,.46],CLE=[1.3,1.1,.7]; // (au-delà de 1 : la couleur passe au carré, les voussoirs ressortent sur la falaise)
  const face=(A,col,nx,ny,nz)=>{const b=P.length/3;for(const v of A){P.push(v[0],v[1],v[2]);N.push(nx,ny,nz);C.push(col[0],col[1],col[2]);}I.push(b,b+1,b+2,b,b+2,b+3);};
  const W3=(l,h,av)=>[o.x+bx*l-o.tx*av,o.y+h,o.z+bz*l-o.tz*av]; // av : la saillie vers celui qui arrive
  for(let k=0;k<nb;k++){const cle=k===(nb>>1),u0=k/nb*Lb+.18,u1=(k+1)/nb*Lb-.18,R0=cle?T.vR*1.5:T.vR,pv=cle?T.vP*1.4:T.vP,col=cle?CLE:k%2?TC:CR;
    const a=at(u0),b=at(u1),ia=[a[0],a[1]],ib=[b[0],b[1]],oa=[a[0]+a[2]*R0,a[1]+a[3]*R0],ob=[b[0]+b[2]*R0,b[1]+b[3]*R0];
    face([W3(ia[0],ia[1],pv),W3(ib[0],ib[1],pv),W3(ob[0],ob[1],pv),W3(oa[0],oa[1],pv)],col,-o.tx,0,-o.tz); // la face
    {const nl=-(a[2]+b[2])/2,nh=-(a[3]+b[3])/2;face([W3(ia[0],ia[1],0),W3(ib[0],ib[1],0),W3(ib[0],ib[1],pv),W3(ia[0],ia[1],pv)],[col[0]*.86,col[1]*.86,col[2]*.86],bx*nl,nh,bz*nl);} // l'intrados (vers l'axe)
    {const nl=(a[2]+b[2])/2,nh=(a[3]+b[3])/2;face([W3(oa[0],oa[1],pv),W3(ob[0],ob[1],pv),W3(ob[0],ob[1],0),W3(oa[0],oa[1],0)],[col[0]*.9,col[1]*.9,col[2]*.9],bx*nl,nh,bz*nl);} // l'extrados
    for(const e of [[ia,oa,-1],[ib,ob,1]]){const tl=(b[0]-a[0]),th=(b[1]-a[1]),tn=Math.hypot(tl,th)||1;face([W3(e[0][0],e[0][1],0),W3(e[0][0],e[0][1],pv),W3(e[1][0],e[1][1],pv),W3(e[1][0],e[1][1],0)],[col[0]*.8,col[1]*.8,col[2]*.8],bx*tl/tn*e[2],th/tn*e[2],bz*tl/tn*e[2]);}} // les joints
  const iv9=RO?nFal.i:0,vv9=RO?nFal.p:0;if(RO){const b=RO.P.length/3;for(let q=0;q<vv9*3;q++){RO.P.push(P[q]);RO.N.push(N[q]);}for(let q=0;q<vv9;q++)RO.J.push(0,0,0,1);for(let q=0;q<iv9;q++)RO.I.push(I[q]+b);P.splice(0,vv9*3);N.splice(0,vv9*3);C.splice(0,vv9*3);I.splice(0,iv9);for(let q=0;q<I.length;q++)I[q]-=vv9;} /* (24/12) la falaise de la façade part dans le maillage du tunnel, en vraie roche ; il ne reste ici que les voussoirs */
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeBoundingSphere();
  const m=new THREE.Mesh(g,cyMonuMats().g);m.userData.jeter=1;m.matrixAutoUpdate=false;m.updateMatrix();m.name='tunnelFacade';CY.grp.add(m);return (I.length+iv9)/3+triR;}
/* EN VOL dans le tunnel de grès : '' (libre, ou loin de la coque), 'paroi' (murs, voûte, dôme) ou 'canyon' (le fond du gouffre de la salle).
   La coque est un VOLUME : à la distance a de l'axe, on est dedans entre le bas (le sol, ou le bas du dôme qui s'évase) et le haut (la voûte) ;
   on ne heurte que DEHORS et à moins de 12 m de la coque — une caisse sur un autre bout de route qui passe sous la salle ou loin de la galerie
   n'a rien à craindre d'elle (le relief s'en charge). Les marges : 1,2 m aux murs, 1,5 m sous la voûte, 0,8 m au-dessus du sol. */
const T2B={lo:0,hi:0,sol:false,max:0};
function cyT2Bornes(a){const n=CY_TUN2.NQ+2;let jm=0,mx=-1;for(let j=0;j<n;j++)if(T2P[j*2]>mx){mx=T2P[j*2];jm=j;}
  let lo=-1e9,hi=1e9,sol=false;
  for(let j=0;j<n-1;j++){const l0=T2P[j*2],h0=T2P[j*2+1],l1=T2P[j*2+2],h1=T2P[j*2+3];if((a-l0)*(a-l1)>0)continue;
    const w=Math.abs(l1-l0)>1e-6?(a-l0)/(l1-l0):1,h=h0+(h1-h0)*w;
    if(j<jm){if(h>lo){lo=h;sol=j===0;}}else if(h<hi)hi=h;} // avant le point le plus large : le bas (le sol, le bas du dôme) ; après : la voûte
  T2B.lo=lo;T2B.hi=hi;T2B.sol=sol;T2B.max=mx;return T2B;}
function cyTun2Heurt(p,C){const S=CY.S;if(!C||!S)return '';if(C.fal&&cyFalHeurt(p,C.fal))return 'paroi';let bi=-1,bd=1e18;
  for(let i=C.i0;i<=C.i1;i+=2){const d=(p.x-S.x[i])**2+(p.z-S.z[i])**2;if(d<bd){bd=d;bi=i;}}
  if(bi<0||bd>130*130)return '';
  const s9=bi*S.ds+(p.x-S.x[bi])*S.tx[bi]+(p.z-S.z[bi])*S.tz[bi];if(s9<C.s0||s9>C.s1)return '';
  const o=cyT2Fr(s9,T2F),a=Math.abs(-(p.x-o.x)*o.tz+(p.z-o.z)*o.tx),h=p.y-o.y;cyT2Prof(cyT2k(s9),T2P);
  const f=T2P[1],top=T2P[3+CY_TUN2.NQ*2],B=cyT2Bornes(a+1.2);
  if(a>B.max+12||h<f-12||h>top+12)return ''; // loin de la coque
  if(a+1.2<B.max&&h>B.lo+.8&&h<B.hi-1.5)return ''; // dedans
  if(a+1.2<B.max&&h<=B.lo+.8&&B.sol)return f<-8&&a>ROAD_HALF+.5?'canyon':''; // sous le sol : le fond du GOUFFRE tue ; les trottoirs de la galerie, non (une pose au ras du bord)
  return 'paroi';}
window.dbgTunnel=function(k,o){const C=CY.tunT;if(!C)return 'pas de tunnel';if(!C.v2)return {v2:0,i0:C.i0,i1:C.i1};
  if(k==='regle'){if(o)Object.assign(CY_T2L,o);cyMonuments(CY.seed>>>0);return {regle:Object.assign({},CY_T2L),tunnel:!!CY.tunT};} // (banc) changer la lumière cuite et tout rebâtir
  if(k==='heurt')return (o||[]).map(function(q){const f=cyT2Fr(L-q[0],{}),p={x:f.x-f.tz*q[1],y:f.y+q[2],z:f.z+f.tx*q[1]};return q.join('/')+' '+(cyTun2Heurt(p,C)||'libre');}); // (banc) [[m avant le bout, côté, hauteur], …] → ce que la coque fait d'une caisse en vol là
  if(k==='test'){ // LA SALLE : aucun relief au-dessus de la moitié basse de la coque (le sol du gouffre, le bas du dôme) — sinon il traverse
    let n=0,pire=-1e9,ou=[];for(let s9=L-CY_TUN2.ev0;s9<=C.s1;s9+=8){const o=cyT2Fr(s9,T2F),k9=cyT2k(s9);cyT2Prof(k9,T2P);
      const pts=[];for(let l=-T2P[2];l<=T2P[2];l+=6)pts.push([l,T2P[1]]);for(let q=0;q<=CY_TUN2.NQ;q++){const h=T2P[3+q*2];if(h<PCUBE.H*k9+CY_TUN2.hw*(1-k9))for(const sg of [-1,1])pts.push([sg*T2P[2+q*2],h]);}
      for(const q of pts){const x=o.x-o.tz*q[0],z=o.z+o.tx*q[0],hr=cyHauteur(x,z)-(o.y+q[1]);if(hr>pire)pire=hr;if(hr>.5){n++;if(ou.length<20)ou.push(Math.round(s9-L)+':'+Math.round(q[0])+'/'+Math.round(q[1])+'(+'+hr.toFixed(1)+')');}}}
    return {intrus:n,pire:+pire.toFixed(1),ou:ou.join(' ')};}
  return {v2:1,s0:Math.round(C.s0),s1:Math.round(C.s1),L:Math.round(L),anneaux:C.an,triangles:{roche:C.tri,anneaux:C.triA,facade:C.triF},pal:PCUBE.pal?PCUBE.pal.map(v=>v.toString(16)):null,meteo:LVL.cur&&LVL.cur.meteo};};
