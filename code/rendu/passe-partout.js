/* ===== LES PROGRAMMES PASSE-PARTOUT (26/12/2026, Sacha : « le temps de chargement de lancement… il est trop long, essaye de le réduire au maximum » ; app iPhone seulement) =====
   Juste après une installation, la puce prépare chaque programme en 0,5 à 0,8 s, et les plus lourds sont ceux de la peinture (MESURÉ dans le vrai WebKit : 870 ms pour un Phong, 270 pour un Basic).
   Or l'écran titre en demandait TREIZE presque pareils : sept Phong (avec ou sans reflet, couleur par sommet, deux faces, image, instances…) et six Basic (avec ou sans image, brouillard…).
   three r128 fait un programme par combinaison ; ici DEUX programmes savent tout faire, un Phong et un Basic, et chaque matière leur dit par ses réglages (des uniformes) ce qu'elle est :
   · pas d'image → une image blanche d'un point ; pas de couleur par sommet → uVC9 à 0 ; pas de reflet → réflectivité 0 ; pas de brouillard → un brouillard qui commence à l'infini ;
   · pas de vernis, de liseré, de lueur des feux → leurs réglages à zéro ; une seule face → le test « face avant » vaut toujours 1 ; facettes → uPlat9 ;
   · pas d'instances → la matrice d'instance vaut l'identité et sa couleur le blanc (deux attributs à place fixe, 12 et 11, que rien d'autre n'écrit).
   Chaque terme neutre est exact (x1, +0) : l'image est la même. PREUVE : `dbgPasse('compare')` dessine la scène avec les passe-partout puis avec les programmes d'origine et compare tous les points.
   PAS DE RELAIS : les programmes d'origine ne sont plus préparés du tout. MESURÉ (`dbgPasse('cout')`, 1170 x 2532, menu et course, Canyon et nuages) : l'image coûte de -5 % à +1 % de ce qu'elle coûtait
   (un peu plus de calcul par point, mais bien moins de changements de programme) ; les fabriquer quand même aurait pris la puce 10 s de plus, juste quand elle doit préparer la course et les autres maps.
   Une matière qui a une image spéciale, un seuil de transparence, un autre texte de shader… garde son programme, comme avant (ppaGenre).
   Les accroches sont dans vendor/three.min.js (__ccPasse, __ccPasseU) : sans ce morceau, elles ne font rien. `?sans=vitepasse` : comme avant. `dbgPasse()` : l'état.
   LES TRAITS DE LA ROUTE (26/12/2026, « quand on lance une partie en mode solo, c'était trop lent »). Les rails, la nappe de lueur, la ligne du milieu et les traits du pays : trois programmes, que TOUTE
   course attend, pour un seul et même calcul (traitMat, rendu/bitume-beton.js). Un troisième passe-partout, 'T', les fait tous : l'épaisseur mini, la sorte (rail, lueur, peinture) et « traits du pays »
   sont des réglages. Son texte n'est pas recopié : il est tiré de celui des traits du pays (arpLignesMat), et si une phrase attendue n'y est plus, chacun reprend son programme.
   L'ombre de contact sous la caisse passe au Basic : sa couleur multipliée par son opacité (premultipliedAlpha) devient un réglage, uPma9. `?sans=vitetrait` : comme avant. */
const PPA={on:false,tNon:false,O:new Map(),blanc:null,f0:THREE.Material.prototype.onBeforeCompile,force:false,n:0,T:{}}; /* O : les programmes d'origine qu'on n'a pas eu à préparer (clé → demandes) ; force : les programmes d'origine quand même (la preuve) */
/* les réglages neutres : ceux d'une matière sans rien */
function ppaNeutre(){return {uVC9:{value:0},uPlat9:{value:0},uPma9:{value:0},uGlow:{value:0},uRimC:{value:new THREE.Color(0,0,0)},uRimStr:{value:0},uRimPow:{value:3},uSunV:{value:new THREE.Vector3(0,0,1)},uVern:{value:new THREE.Vector4(1,1,1,0)},
  uCj:{value:0},uRimK:{value:0},uStuHdr:{value:0},uFvA:{value:new THREE.Vector4(0,0,0,1)},uFvB:{value:new THREE.Vector4(0,0,0,1)},uFvC:{value:new THREE.Color(0,0,0)},uFvK:{value:0},uPotV:{value:new THREE.Vector4(0,0,0,0)},uPotF:{value:new THREE.Vector3(0,0,-1)}};}
/* 'P' (Phong), 'B' (Basic) ou '' : cette matière garde son programme */
function ppaGenre(P,m){
  const f=m.onBeforeCompile,nu=f===PPA.f0&&!Object.prototype.hasOwnProperty.call(m,'customProgramCacheKey');
  const g=m.isMeshPhongMaterial&&(nu||f.pp9)?'P':m.isMeshBasicMaterial&&nu?'B':m.isMeshBasicMaterial&&f.tr9&&VITE.trait&&ppaTraits()?'T':'';
  if(!g||P.defines&&Object.keys(P.defines).length)return '';
  if(P.fogExp2||P.vertexAlphas||P.premultipliedAlpha&&!(g==='B'&&VITE.trait)||P.alphaTest||P.flipSided||P.alphaMap||P.specularMap||P.bumpMap||P.normalMap||P.lightMap||P.aoMap||P.displacementMap||P.skinning||P.morphTargets||P.morphNormals||
     P.dithering||P.numClippingPlanes||P.numClipIntersection||P.logarithmicDepthBuffer||P.physicallyCorrectLights||P.map&&P.mapEncoding!==THREE.LinearEncoding||P.emissiveMap&&P.emissiveMapEncoding!==THREE.LinearEncoding)return '';
  if(P.envMap&&(g!=='P'||P.combine!==THREE.MixOperation||P.envMapMode!==THREE.CubeReflectionMapping||P.envMapEncoding!==THREE.LinearEncoding||m.reflectivity>1))return '';
  return g;}
/* (three, getParameters) P : les paramètres du programme de la matière m portée par l'objet o dans la scène sc. Les réécrit pour le passe-partout de sa famille */
function ppaParam(P,m,o,R,W){
  if(!PPA.on||PPA.force||R!==renderer)return;
  const g=ppaGenre(P,m);if(!g)return;
  const cle=W.getProgramCacheKey(P);PPA.O.set(cle,(PPA.O.get(cle)||0)+1);
  const S={vc:P.vertexColors?1:0,map:!!P.map,emi:!!P.emissiveMap,env:!!P.envMap,fog:!!(P.fog&&P.useFog),plat:P.flatShading?1:0,pma:P.premultipliedAlpha?1:0};
  if(g==='T'&&P.instancing)return;
  P.__ins=P.instancing;P.instancing=false;P.instancingColor=false;P.premultipliedAlpha=false; /* (le texte déclare lui-même les deux attributs) */
  P.map=true;P.mapEncoding=THREE.LinearEncoding;P.vertexUvs=true;P.uvsVertexOnly=false;P.vertexColors=true;P.fog=true;P.useFog=true;P.fogExp2=false;P.flatShading=false;P.doubleSided=g==='P';
  if(g==='P'){P.emissiveMap=true;P.emissiveMapEncoding=THREE.LinearEncoding;P.envMap=true;P.envMapMode=THREE.CubeReflectionMapping;P.envMapEncoding=THREE.LinearEncoding;P.envMapCubeUV=false;P.combine=THREE.MixOperation;}
  P.customProgramCacheKey='passe-partout '+g;P.__pp=W.getProgramCacheKey(P);P.__ppS=S;P.__ppG=g;
  const U=R.properties.get(m).uniforms;if(U){if(!U.uVC9)ppaAjoute(U,m);ppaRegle(U,S);}}
/* les uniformes du passe-partout, dans ceux de la matière : les neutres, puis ceux que SON texte pose (les mêmes objets que le jeu fait vivre : vernis, liseré, feux…) */
function ppaAjoute(U,m){
  const d=ppaNeutre();for(const k in d)U[k]=d[k];
  const f=m.onBeforeCompile;if(f.tr9){const t=f.tr9;U.uTr9={value:new THREE.Vector4(t.min,t.pal,t.pays,0)};U.uPx9=TRAIT_U.uPx;U.uRas9=TRAIT_U.uRas;U.uAA9=TRAIT_U.uAA;U.uArTrav=AR_U.uTrav;U.uArNuit=AR_U.uNuit;U.uArNoir={value:t.noir||new THREE.Color(0)};return;}
  if(!f.pp9)return;
  const b={uniforms:{},vertexShader:'',fragmentShader:''};f.call(m,b,renderer);Object.assign(U,b.uniforms);
  if(f.pp9==='l')U.uRimK={value:.6};else U.uCj={value:1};} /* lpMat : le liseré compte pour .6 · rimify : le contre-jour toujours */
function ppaRegle(U,S){
  U.uVC9.value=S.vc;U.uPlat9.value=S.plat;U.uPma9.value=S.pma;
  if(!S.map&&U.map)U.map.value=PPA.blanc;
  if(!S.emi&&U.emissiveMap)U.emissiveMap.value=PPA.blanc;
  if(!S.env&&U.reflectivity)U.reflectivity.value=0;
  if(!S.fog&&U.fogNear){U.fogNear.value=1e9;U.fogFar.value=2e9;}}
/* le texte : celui de three, avec les greffes de la peinture (lpMat, rimify), une seule fois */
const PPA_SOMMET='#ifndef USE_INSTANCING\n#define USE_INSTANCING\nattribute mat4 instanceMatrix;\n#endif\n#ifndef USE_INSTANCING_COLOR\n#define USE_INSTANCING_COLOR\nattribute vec3 instanceColor;\n#endif\nuniform float uVC9;\n',
  PPA_COULEUR='vColor=mix(vec3(1.),color,uVC9)*instanceColor;\n',
  PPA_NORMALE='float faceDirection=gl_FrontFacing?1.:-1.;\nvec3 normal=normalize(vNormal)*faceDirection;\n'+
    'if(uPlat9>.5){vec3 fdx=vec3(dFdx(vViewPosition.x),dFdx(vViewPosition.y),dFdx(vViewPosition.z));vec3 fdy=vec3(dFdy(vViewPosition.x),dFdy(vViewPosition.y),dFdy(vViewPosition.z));normal=normalize(cross(fdx,fdy));}\n'+
    'vec3 geometryNormal=normal;\n';
/* le texte des traits : celui des traits du pays, où l'épaisseur, la sorte et le pays deviennent des réglages (uTr9 : épaisseur mini, sorte 0 rail · 1 lueur · 2 peinture, 1 = traits du pays) */
function ppaTraits(){
  if(PPA.tNon)return false;if(PPA.T.T)return true;
  try{const L=THREE.ShaderLib.basic,b={uniforms:{},vertexShader:L.vertexShader,fragmentShader:L.fragmentShader},m=arpLignesMat();m.onBeforeCompile(b,renderer);
    const n=function(s,x,y){if(s.split(x).length!==2)throw new Error('traits : '+x);return s.split(x).join(y);};
    let v=b.vertexShader,f=b.fragmentShader;
    v=n(v,"w9=1.15*.5*uPx9*d9;","w9=uTr9.x*.5*uPx9*d9;");v=n(v,"max(1.,1.15*.5*uPx9*d9/hw9)","max(1.,uTr9.x*.5*uPx9*d9/hw9)");
    v='uniform float uVC9;uniform vec4 uTr9;\n'+n(v,'#include <color_vertex>','vColor=mix(vec3(1.),color,uVC9);\n');
    f=n(f,'{float per=vArM.x,','if(uTr9.z<.5)diffuseColor.rgb*=vColor;else{float per=vArM.x,');
    f='uniform vec4 uTr9;\n'+n(f,'gl_FragColor.a*=(.25+.75*vK9)*c9;','if(uTr9.y<.5){gl_FragColor.rgb*=.35+.65*sqrt(vK9);gl_FragColor.a=c9;}else if(uTr9.y<1.5)gl_FragColor.rgb*=vK9*vF9*c9;else gl_FragColor.a*=(.25+.75*vK9)*c9;');
    PPA.T.T={v:v,f:f};m.dispose();return true;}
  catch(e){PPA.tNon=true;console.warn('passe-partout',e);return false;}}
function ppaTexte(g,v,f){
  const c=PPA.T[g];if(c)return c;
  const n=function(s,a,b){if(s.indexOf(a)<0)throw new Error('passe-partout : '+a);return s.replace(a,function(){return b;});};
  v=PPA_SOMMET+n(v,'#include <color_vertex>',PPA_COULEUR);
  if(g==='B')f='uniform float uPma9;\n'+n(f,'#include <premultiplied_alpha_fragment>','gl_FragColor.rgb*=uPma9>.5?gl_FragColor.a:1.;');
  if(g==='P'){
    f=n(f,'#include <common>','#include <common>\nuniform float uPlat9;uniform float uGlow;uniform vec3 uRimC;uniform vec3 uSunV;uniform float uRimStr;uniform float uRimPow;uniform vec4 uVern;uniform float uCj;uniform float uRimK;\n'+FEU_GLSL+FSTU_HDR);
    f=n(f,'#include <normal_fragment_begin>',PPA_NORMALE);
    f=n(f,'#include <envmap_fragment>',n(ENV_VERNIS,'envColor.xyz*mix(vec3(1.),diffuseColor.rgb,uVern.w)','fstuHdr(envColor.xyz)*mix(vec3(1.),diffuseColor.rgb,uVern.w)'));
    f=n(f,'#include <lights_fragment_begin>',LFB_CAISSE);
    f=n(f,'#include <dithering_fragment>',RIM_GLSL('uCj')+'gl_FragColor.rgb+=uRimC*rimF*uRimStr*uRimK+vColor*uGlow;\n'+FEU_APPEL+'#include <dithering_fragment>');}
  return PPA.T[g]={v:v,f:f};}
function ppaTexteU(o,m){ /* (three, à la naissance d'un programme) le texte et les uniformes du passe-partout, à la place du onBeforeCompile de la matière */
  ppaAjoute(o.uniforms,m);ppaRegle(o.uniforms,o.__ppS);
  const t=ppaTexte(o.__ppG,o.vertexShader,o.fragmentShader);o.vertexShader=t.v;o.fragmentShader=t.f;PPA.n++;}
/* ---------- la preuve et l'état ---------- */
function ppaCompare(){ /* la même image, immobile, dessinée quatre fois : passe-partout (deux fois : le bruit), programmes d'origine, passe-partout de nouveau */
  const w=Math.max(64,Math.round(innerWidth)),h=Math.max(64,Math.round(innerHeight)),rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.FloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});
  const dem=LIER.dem,garde=LIERC.on,rt0=renderer.getRenderTarget();
  const tous=function(){const V=new Set();scene.traverse(function(o){const L=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of L)if((m.isMeshPhongMaterial||m.isMeshBasicMaterial)&&!V.has(m)){V.add(m);m.needsUpdate=true;}});return V.size;};
  const dessine=function(){renderer.setRenderTarget(rt);renderer.clear(true,true,true);renderer.render(scene,camera);const b=new Float32Array(w*h*4);renderer.readRenderTargetPixels(rt,0,0,w,h,b);return b;};
  const ecart=function(a,b){let n=0,n1=0,mx=0,ou=-1;for(let i=0;i<a.length;i+=4){let e=0;for(let k=0;k<3;k++){const d=Math.abs(Math.min(1,a[i+k])-Math.min(1,b[i+k]));if(!(d<=e))e=d===d?d:9;}if(e>0)n++;if(e>1/255)n1++;if(e>mx){mx=e;ou=i/4;}}
    return {points:a.length/4,differents:n,plusDe1sur255:n1,max255:+(mx*255).toFixed(3),ou:ou<0?null:[ou%w,(ou/w)|0]};};
  const cles=function(){let p=0;const V=new Set();scene.traverseVisible(function(o){const L=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of L){const q=renderer.properties.get(m).currentProgram;if(q&&!V.has(q)){V.add(q);if(/passe-partout/.test(q.cacheKey))p++;}}});return {programmes:V.size,passePartout:p};};
  const h9=performance.now();performance.now=function(){return h9;}; /* l'horloge arrêtée : ce qui bouge tout seul (scintillements, oiseaux) ne compte pas */
  let r=null;LIER.dem=1;LIERC.on=false; /* (renderer.render de three, tout de suite, sans aucun garde : chaque programme est attendu) */
  try{const nM=tous(),A=dessine(),kA=cles(),A2=dessine();PPA.force=true;tous();const B=dessine(),kB=cles();PPA.force=false;tous();const A3=dessine();
    r={matieres:nM,avecPassePartout:kA,origine:kB,bruit:ecart(A,A2),ecart:ecart(A,B),retour:ecart(A,A3)};}
  finally{PPA.force=false;tous();delete performance.now;LIER.dem=dem;LIERC.on=garde;renderer.setRenderTarget(rt0);rt.dispose();}
  return r;}
function ppaCout(n){ /* le prix par image, au pixel de l'iPhone : la même image dessinée n fois avec les passe-partout, puis avec les programmes d'origine, en alternant */
  const w=1170,h=2532,rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType}),gl=renderer.getContext(),px=new Uint16Array(4),dem=LIER.dem,garde=LIERC.on,rt0=renderer.getRenderTarget();
  const tous=function(){scene.traverse(function(o){const L=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of L)if(m.isMeshPhongMaterial||m.isMeshBasicMaterial)m.needsUpdate=true;});};
  const tour=function(k){const t=performance.now();for(let i=0;i<k;i++){renderer.setRenderTarget(rt);renderer.clear(true,true,true);renderer.render(scene,camera);}gl.readPixels(0,0,1,1,gl.RGBA,gl.HALF_FLOAT,px);return (performance.now()-t)/k;};
  const med=function(L){L.sort(function(a,b){return a-b;});return +L[L.length>>1].toFixed(3);},A=[],B=[];LIER.dem=1;LIERC.on=false;
  try{for(let j=0;j<7;j++){PPA.force=false;tous();tour(2);A.push(tour(n||20));PPA.force=true;tous();tour(2);B.push(tour(n||20));}}
  finally{PPA.force=false;tous();LIER.dem=dem;LIERC.on=garde;renderer.setRenderTarget(rt0);rt.dispose();}
  const a=med(A),b=med(B);return {passePartout_ms:a,origine_ms:b,ecart_pct:+((a/b-1)*100).toFixed(1)};}
window.dbgPasse=function(quoi){if(quoi==='compare')return ppaCompare();if(quoi==='cout')return ppaCout();
  return {on:PPA.on,naissances:PPA.n,remplaces:PPA.O.size,liste:quoi==='liste'?Array.from(PPA.O.keys()):undefined};};
(function(){
  if(!VITE.passe||!GUI.on||!PAQ.on)return;
  try{const c=renderer.capabilities,gl=renderer.getContext();if(!c.isWebGL2||c.maxAttributes<16)return;
    if(LFB_CAISSE===THREE.ShaderChunk.lights_fragment_begin||ENV_VERNIS===THREE.ShaderChunk.envmap_fragment)return; /* une greffe de la peinture n'a pas pris : tout comme avant */
    PPA.blanc=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1,THREE.RGBAFormat);PPA.blanc.needsUpdate=true;
    const places=function(){gl.vertexAttrib3f(11,1,1,1);gl.vertexAttrib4f(12,1,0,0,0);gl.vertexAttrib4f(13,0,1,0,0);gl.vertexAttrib4f(14,0,0,1,0);gl.vertexAttrib4f(15,0,0,0,1);}; /* l'identité et le blanc, une fois pour toutes (l'état du contexte, pas du VAO) */
    places();gl.canvas.addEventListener('webglcontextrestored',function(){try{places();}catch(e){}},false);
    self.__ccPasse=ppaParam;self.__ccPasseU=ppaTexteU;PPA.on=true;}catch(e){console.warn('passe-partout',e);}})();
