/* ===== LE LISSAGE TEMPOREL (24/12/2026, Sacha : « les montagnes chinoises sont mal définies, elles clignotent… il faut que ça soit magnifique ») =====
   MESURÉ (outils/banc-clignote, Jade, 1920×1080, la caméra qui avance) : 22 à 38 pixels sur mille s'allument et s'éteignent d'une image à l'autre — arêtes de cubes, feuilles, barrières, fenêtres
   plus fines qu'un pixel. Le FXAA ne lisse que l'image du moment : il ne sait pas qu'un détail existait à l'image d'avant ; le MSAA (×4) n'en retirait que 5 %.
   Ici chaque image est décalée d'une fraction de pixel (huit positions), puis mêlée à la précédente REPLACÉE : la profondeur de la scène dit où était chaque point du décor à l'image d'avant (la
   caisse suit sa propre matrice). En huit images chaque pixel a donc vu son contenu huit fois : bords nets et détails fins stables, à toute vitesse. Ce que la nouvelle image ne confirme pas (un objet
   qui passe, ce qu'on découvre) est ramené aux couleurs de ses voisins : pas de fantôme.
   L'ORDINATEUR QUI TIENT SES IMAGES seulement (ni ALLEGE ni téléphone : leur programme de sortie ne change pas d'un caractère) ; le pilote de qualité peut le couper (LISSE.coupe). Il remplace le FXAA.
   L'HISTOIRE SÛRE (25/12/2026, Jade au réglage maximum) : l'alpha de l'histoire garde l'inverse de la profondeur. Au-delà de 80 m, si le point d'avant et celui d'ici ont le même déplacement à 0,4 pixel près,
   rien n'a pu être découvert : l'image du moment n'y compte que pour moitié. Les bornes des voisins restent strictes : les élargir calmait encore plus, mais les lucioles et les pétales (sans profondeur)
   laissaient des traînées de comète. ?sans=lissefoi = l'avant.
   ?sans=lisse = l'avant · console : dbgLissage({on,a,g,net,foi}) ; {brut:1} rend l'objet (banc) */
if(!TEL_NATIF)try{const gl9=renderer.getContext(),r9=gl9.renderbufferStorage; /* la profondeur de la 3D : three r128 demande 16 bits ; sur une puce qui les prend au mot (Mac), deux surfaces à moins de 14 m se mélangent à 300 m. 24 bits partout sur ordinateur */
  if(renderer.capabilities.isWebGL2&&gl9.DEPTH_COMPONENT24)gl9.renderbufferStorage=function(t,f,w,h){return r9.call(gl9,t,f===gl9.DEPTH_COMPONENT16?gl9.DEPTH_COMPONENT24:f,w,h);};}catch(e){}
function lisseCourse(){try{return !!started;}catch(e){return false;}} /* `started` naît plus loin que les premiers rendus de préparation */
const LISSE={menu:false,permis:!!composer&&W2_POST&&!LISSE_NON&&!TEL_NATIF&&FXAA_ON&&composer.renderTarget2.texture.type===THREE.HalfFloatType&&!/[?&]sans=([^&]*,)?lisse(,|&|$)/.test(location.search),
  on:true,coupe:0,a:.09,g:1.15,net:.38,foi:/[?&]sans=([^&]*,)?lissefoi(,|&|$)/.test(location.search)?0:1,actif:false,raz:true,k:0,i:0,images:0,razs:0,jx:0,jy:0,h:null,pass:null,
  suite:[[.5,1/3],[.25,2/3],[.75,1/9],[.125,4/9],[.625,7/9],[.375,2/9],[.875,5/9],[.0625,8/9]].map(function(p){return [p[0]-.5,p[1]-.5];}),
  Pv:new THREE.Matrix4(),Cp:new THREE.Matrix4(),pos:new THREE.Vector3(),fov:0,t1:new THREE.Matrix4(),t2:new THREE.Matrix4()};
if(LISSE.permis)try{(function(){
  const L=LISSE,rt=composer.renderTarget2;
  /* LES LIGNES HORIZONTALES TREMBLAIENT (25/12/2026) : la cible garde sa taille à virgule (720 × 1,25 × 0,97 = 873,2) mais la carte la fait entière (873) ; l'image d'avant était relue jusqu'à 0,9 ligne trop loin, à chaque image.
     Tout écran dont hauteur × densité ne tombe pas juste (Windows à 125 ou 150 %, toute échelle réduite). `?sans=lisseent` = l'avant. */
  const ENT=!/[?&]sans=([^&]*,)?lisseent(,|&|$)/.test(location.search);
  const mat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tC:{value:null},tD:{value:null},tH:{value:null},uM:{value:new THREE.Matrix4()},uMc:{value:new THREE.Matrix4()},uVc:{value:new THREE.Matrix4()},
      uB0:{value:new THREE.Vector3()},uB1:{value:new THREE.Vector3()},uPr:{value:new THREE.Vector4()},uJ:{value:new THREE.Vector2()},uPx:{value:new THREE.Vector2()},uA:{value:.09},uG:{value:1.15},uRaz:{value:1},uF:{value:0}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:['uniform sampler2D tC,tH;uniform highp sampler2D tD;uniform mat4 uM,uMc,uVc;uniform vec3 uB0,uB1;uniform vec4 uPr;uniform vec2 uJ,uPx;uniform float uA,uG,uRaz,uF;',
      'vec3 tn(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}vec3 dt(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.002);}', /* les hautes lumières tassées le temps du mélange : un reflet d'une seule image ne scintille pas */
      'vec3 yc(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}vec3 cy(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}',
      'vec4 hist(vec2 uv){vec2 p=uv/uPx,c=floor(p-.5)+.5,f=p-c,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w9=w1+w2,t0=(c-1.)*uPx,t3=(c+2.)*uPx,t9=(c+w2/w9)*uPx;', /* l'histoire relue en Catmull-Rom (5 lectures) : elle ne se floute pas d'une image à l'autre */
      ' float a=w9.x*w0.y,b=w0.x*w9.y,m=w9.x*w9.y,e=w3.x*w9.y,g=w9.x*w3.y;',
      ' vec4 c9=textureLod(tH,t9,0.);return vec4(max((textureLod(tH,vec2(t9.x,t0.y),0.).rgb*a+textureLod(tH,vec2(t0.x,t9.y),0.).rgb*b+c9.rgb*m+textureLod(tH,vec2(t3.x,t9.y),0.).rgb*e+textureLod(tH,vec2(t9.x,t3.y),0.).rgb*g)/(a+b+m+e+g),0.),c9.a);}',
      'void main(){ivec2 ip=ivec2(gl_FragCoord.xy),tm=textureSize(tC,0)-1;vec3 c0=max(texelFetch(tC,ip,0).rgb,0.);',
      ' if(uRaz>.5){gl_FragColor=vec4(c0,0.);return;}',
      ' vec3 cc=yc(tn(c0)),m1=cc,m2=cc*cc,mn=cc,mx=cc;float dm=texelFetch(tD,ip,0).r;ivec2 dp=ivec2(0);',
      ' for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){if(x==0&&y==0)continue;ivec2 o=ivec2(x,y),q=clamp(ip+o,ivec2(0),tm);if(x*y!=0){float d=texelFetch(tD,q,0).r;if(d<dm){dm=d;dp=o;}continue;}vec3 s=yc(tn(max(texelFetch(tC,q,0).rgb,0.)));m1+=s;m2+=s*s;mn=min(mn,s);mx=max(mx,s);}', /* la profondeur aux quatre coins, la couleur en croix : 5 + 5 lectures au lieu de 9 + 5 (mesuré sur Intel HD P530 à 1080p : -2,7 ms par image, clignotement 1,95 contre 1,85 pour mille) */
      /* le plus proche des voisins donne le mouvement : le bord d'un objet suit l'objet */
      ' vec2 uv=(vec2(ip)+.5)*uPx,n=(vec2(ip+dp)+.5)*uPx*2.-1.-uJ;vec4 q4;float iz=0.,fi=uF;',
      ' if(dm>=1.)q4=uM*vec4(n*uPr.xy,-1.,0.);', /* le ciel : une direction */
      ' else{float z=2.*uPr.z*uPr.w/(uPr.w+uPr.z-(dm*2.-1.)*(uPr.w-uPr.z));iz=1./z;vec4 P=vec4(n*uPr.xy*z,-z,1.);q4=uM*P;vec3 k=(uVc*P).xyz;if(all(greaterThan(k,uB0))&&all(lessThan(k,uB1))){q4=uMc*vec4(k,1.);fi=0.;}}',
      ' vec2 v=(q4.xy/q4.w-n)*.5,hu=uv+v;',
      ' if(q4.w<=0.||any(lessThan(hu,vec2(0.)))||any(greaterThan(hu,vec2(1.)))){gl_FragColor=vec4(c0,iz);return;}',
      ' vec3 mu=m1/5.,sg=sqrt(max(m2/5.-mu*mu,0.))*uG,lo=max(mn,mu-sg),hi=min(mx,mu+sg);vec4 H4=hist(hu);vec3 h=clamp(yc(tn(H4.rgb)),min(lo,cc),max(hi,cc));',
      ' if(fi>0.){vec4 A9=uM*vec4(n*uPr.xy,-1.,0.),q0=A9+iz*uM[3],q1=A9+H4.a*uM[3];fi*=(1.-smoothstep(.4,1.5,length((q1.xy/max(q1.w,1e-4)-q0.xy/max(q0.w,1e-4))*.5/uPx)))*(1.-smoothstep(.0125,.05,max(iz,H4.a)));}', /* L'HISTOIRE SÛRE (plus haut) : l'écart, en pixels, entre le déplacement à la profondeur d'ici et à celle d'avant */
      ' float a=mix(uA,min(uA*2.2,.5),clamp(length(v/uPx)/40.,0.,1.));a=mix(a,uA*.5,fi);vec3 r=dt(cy(mix(h,cc,a)));',
      ' gl_FragColor=vec4(r.r>=0.&&r.g>=0.&&r.b>=0.?r:c0,iz);}'].join('\n')});
  const pass=L.pass=new THREE.Pass();pass.needsSwap=false;pass.enabled=false;pass.material=mat;pass.fsQuad=new THREE.FullScreenQuad(mat);
  const cible=function(w,h){const t=new THREE.WebGLRenderTarget(w,h,{format:THREE.RGBAFormat,type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false});t.texture.generateMipmaps=false;return t;};
  L.allume=function(){ /* la profondeur de la scène devient une texture ; les deux images d'histoire naissent à la première image lissée */
    if(!rt.depthTexture){const d=new THREE.DepthTexture(rt.width,rt.height);d.type=THREE.UnsignedIntType;d.format=THREE.DepthFormat;rt.depthTexture=d;rt.dispose();}
    if(!L.h){L.h=[cible(rt.width,rt.height),cible(rt.width,rt.height)];L.raz=true;}};
  L.eteint=function(){if(rt.depthTexture){const d=rt.depthTexture;rt.depthTexture=null;rt.dispose();d.dispose();}if(L.h){L.h[0].dispose();L.h[1].dispose();L.h=null;}L.raz=true;}; /* 50 Mo rendus à la carte à 1080p */
  pass.render=function(rd,wb,rb){
    camera.projectionMatrix.elements[8]-=L.dx;camera.projectionMatrix.elements[9]-=L.dy;L.dx=L.dy=0; /* la projection juste, pour tout ce qui suit la 3D */
    const w=ENT?Math.floor(rb.width):rb.width,h=ENT?Math.floor(rb.height):rb.height,U=mat.uniforms,p=camera.projectionMatrix.elements,H=L.h;
    if(H[0].width!==w||H[0].height!==h){H[0].setSize(w,h);H[1].setSize(w,h);L.raz=true;}
    const V=camera.matrixWorldInverse,W=camera.matrixWorld,x=W.elements,d2=(x[12]-L.pos.x)*(x[12]-L.pos.x)+(x[13]-L.pos.y)*(x[13]-L.pos.y)+(x[14]-L.pos.z)*(x[14]-L.pos.z);
    if(d2>14400||Math.abs(camera.fov-L.fov)>12)L.raz=true; /* un saut de caméra (120 m) : une autre vue, l'histoire ne vaut plus rien */
    U.tC.value=rb.texture;U.tD.value=rb.depthTexture;U.tH.value=H[L.k].texture;U.uPx.value.set(1/w,1/h);U.uJ.value.set(L.jx*2/w,L.jy*2/h);
    U.uPr.value.set(1/p[0],1/p[5],camera.near,camera.far);U.uA.value=L.a;U.uG.value=L.g;U.uF.value=L.foi;U.uRaz.value=L.raz?1:0;
    if(L.raz)L.razs++;
    U.uM.value.multiplyMatrices(L.Pv,W);
    const c=carGroup.matrixWorld,C=CARS[level]||{};L.t1.copy(c).invert();U.uVc.value.multiplyMatrices(L.t1,W);U.uMc.value.multiplyMatrices(L.Pv,L.Cp);
    if(carGroup.visible){const a=(C.w||2)*.5+.45,b=(C.l||4.4)*.5+.55;U.uB0.value.set(-a,.05,-b);U.uB1.value.set(a,(C.h||1.4)+.9,b);}else U.uB1.value.copy(U.uB0.value);
    L.k^=1;rd.setRenderTarget(H[L.k]);pass.fsQuad.render(rd);composer.readBuffer=H[L.k]; /* le halo et l'étalonnage lisent l'image lissée */
    L.Pv.multiplyMatrices(camera.projectionMatrix,V);L.Cp.copy(c);L.pos.set(x[12],x[13],x[14]);L.fov=camera.fov;L.raz=false;L.images++;};
  L.dx=L.dy=0;
  composer.passes.splice(1,0,pass);
  const r0=composer.render;
  composer.render=function(){
    composer.readBuffer=rt;
    const on=L.on&&!L.coupe&&POST_ON&&!renderer.xr.isPresenting&&(!LISSE_LEG||L.menu||lisseCourse()); /* (25/12) ordinateur allégé : en course seulement, le menu garde son coût */
    if(on!==L.actif){L.actif=on;pass.enabled=on;if(on)L.allume();else L.eteint();}
    acesPass.uniforms.uLT.value=on?L.net:0;
    if(!on)return r0.apply(this,arguments);
    const s=L.suite[L.i=(L.i+1)&7],e=camera.projectionMatrix.elements;L.jx=s[0];L.jy=s[1];L.dx=-2*s[0]/(ENT?Math.floor(rt.width):rt.width);L.dy=-2*s[1]/(ENT?Math.floor(rt.height):rt.height);e[8]+=L.dx;e[9]+=L.dy;
    try{return r0.apply(this,arguments);}finally{if(L.dx||L.dy){e[8]-=L.dx;e[9]-=L.dy;L.dx=L.dy=0;}composer.readBuffer=rt;}};
  })();}catch(e){LISSE.permis=false;if(LISSE.pass){const i=composer.passes.indexOf(LISSE.pass);if(i>=0)composer.passes.splice(i,1);}}
window.dbgLissage=function(o){if(o&&o.brut)return LISSE;if(o){for(const k of ['on','a','g','net','foi','coupe','menu'])if(o[k]!=null)LISSE[k]=o[k];if(o.raz)LISSE.raz=true;}return {permis:LISSE.permis,actif:LISSE.actif,on:LISSE.on,coupe:LISSE.coupe,a:LISSE.a,g:LISSE.g,net:LISSE.net,foi:LISSE.foi,images:LISSE.images,razs:LISSE.razs};};
