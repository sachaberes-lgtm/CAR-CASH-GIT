/* ---- LE TRI : à chaque rendu (chaîné sur scene.onBeforeRender), les quartiers dans le champ et en deçà de la brume, chacun à sa BANDE
   de distance (jadeBande) ; chaque famille dessine les bandes qui sont les siennes. Les tampons ne repartent que si la liste a changé. ---- */
const JT={fr:new THREE.Frustum(),pv:new THREE.Matrix4(),vis:null,ms:0,n:0,up:0,fam:0};
/* (v8) LES MONTAGNES PROCHES (≤ FIN.D, +25 m pour en sortir) passent aux cubes minuscules — rend une signature (le tri ne recopie que si elle change) */
function jtCroiss(a,b){return a-b;}
function finProches(cp){
  if(!FIN.on||!JADE.col||!FIN.stamp)return 7;FIN.veut.clear();
  const C=JADE.col,P=C.P,D=FIN.D,r=Math.ceil((D+110)/C.CG),bx=Math.floor(cp.x/C.CG),bz=Math.floor(cp.z/C.CG),gen=++FIN.gen,o=FIN.near,par=FIN.par||(FIN.par=[]);
  o.length=0;par.length=0;
  for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){const a=C.g.get((bx+dx)*100003+(bz+dz));if(!a)continue;
    for(let j=0;j<a.length;j++){const k=a[j];if(k<0||FIN.stamp[k]===gen)continue;FIN.stamp[k]=gen;const q=P[k];if(!FIN.fam[q[5]]){FIN.veut.add(q[5]);continue;}
      const dh=Math.max(0,Math.hypot(q[0]-cp.x,q[1]-cp.z)-q[2]),dv=cp.y<q[3]?q[3]-cp.y:cp.y>q[4]?cp.y-q[4]:0;
      if(Math.hypot(dh,dv)<(FIN.was[k]?D+25:D))o.push(k);}}
  for(const k of FIN.dans)FIN.was[k]=0;FIN.dans.clear();
  o.sort(jtCroiss);const n9=FIN.n9||(FIN.n9=new Map());n9.clear();let sg=7; /* (2026-11-03) le compte par gabarit et le tri : réutilisés, rien d'alloué par image */
  for(const k of o){const t=P[k][5],c=n9.get(t)||0;if(c>=FIN.fam[t].cap)continue;n9.set(t,c+1);FIN.dans.add(k);FIN.was[k]=1;sg=(Math.imul(sg,31)+k+1)|0;}
  return sg;}
function finFamille(t){const T9=JADE.geos.p[t],cap=FIN.cap&&FIN.cap[t];if(!T9||!T9.fin||!cap||!JADE.root||FIN.fam[t])return; // la famille fine d'un gabarit (quand il est prêt)
  const M9=jadeMats(),g=jadeVueGeo(T9.fin),aJ=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);aJ.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aJ',aJ);
  const mk=(mat,ro)=>{const im=new THREE.InstancedMesh(g,mat,cap);im.frustumCulled=false;im.matrixAutoUpdate=false;im.renderOrder=ro;im.count=0;im.visible=false;JADE.root.add(im);return im;};
   // (v10) les ÉCAILLES du vitrail : une passe opaque
  const im=mk(M9.vr,JADE_RO[2]),im2=mk(M9.vrX,JADE_RO[0]),im3=mk(M9.vrP,JADE_RO[1]);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im2.instanceMatrix=im.instanceMatrix;im3.instanceMatrix=im.instanceMatrix;
  FIN.fam[t]={t:t,im:im,im2:im2,im3:im3,aJ:aJ,cap:cap,tri:T9.fin.index.count/3};}
function finTravail(budget){ // (v8) les gabarits fins se bâtissent À LA VOLÉE, quelques ms par image (le départ n'attend pas) — d'abord ceux qu'on approche
  if(!FIN.on||!JADE.geos||!JADE.root)return;const P9=JADE.geos.p,t0=performance.now();let env=0;
  while(performance.now()-t0<budget){
    if(!FIN.job){let t=-1;for(const k of FIN.veut)if(P9[k]&&!P9[k].fin&&!P9[k].finX){t=k;break;}
      if(t<0)for(let k=0;k<P9.length;k++)if(P9[k]&&!P9[k].fin&&!P9[k].finX&&FIN.cap&&FIN.cap[k]){t=k;break;}
      if(t<0)return;FIN.job={t:t,it:voxPilierFin(P9[t]),t0:performance.now(),ms:0};}
    const j9=FIN.job,a9=performance.now();let r;
    try{r=j9.it.next();}catch(e){P9[j9.t].finX=1;FIN.job=null;console.warn('cubes fins',e);continue;}
    j9.ms+=performance.now()-a9;
    if(r.done){P9[j9.t].fin=jadeGeoCompacte(r.value); /* (2026-11-14) en entiers, comme les gabarits */P9[j9.t].finMs=Math.round(j9.ms);FIN.job=null;finFamille(j9.t);if(FIN_TR)JADE.sale=true;else JADE.sig=0;} /* (24/12/2026) sale : seules les familles dont la liste change se réécrivent (sig=0 renvoyait TOUS les tampons, les 60 000 arbres compris) */
    else if(r.value==='env'&&++env>=FIN_ENV&&!paused)return;}}
function finMat(pi){let m=FIN.mats.get(pi);if(m)return m;const q=JADE.col.P[pi],T9=JADE.geos.p[q[5]],K=FIN.k;
  if(q.inv){m=new Float32Array(new THREE.Matrix4().makeTranslation(q[0],q[4],q[1]).multiply(new THREE.Matrix4().makeRotationX(Math.PI)).multiply(new THREE.Matrix4().makeRotationY(q[6]*Math.PI/2)).multiply(new THREE.Matrix4().makeScale(VX/K*(q.sc||1),VX/K*(q.sc||1),VX/K*(q.sc||1))).multiply(new THREE.Matrix4().makeTranslation(-T9.M*K,0,-T9.M*K)).elements);FIN.mats.set(pi,m);return m;} /* la renversée (voir jadeMatPilier) */
  m=new Float32Array(new THREE.Matrix4().makeTranslation(q[0],q[3],q[1]).multiply(new THREE.Matrix4().makeRotationY(q[6]*Math.PI/2)).multiply(new THREE.Matrix4().makeScale(VX/K*(q.sc||1),VX/K*(q.sc||1),VX/K*(q.sc||1))).multiply(new THREE.Matrix4().makeTranslation(-T9.M*K,0,-T9.M*K)).elements);
  FIN.mats.set(pi,m);return m;}
/* LE FEUILLAGE EN UNE PASSE (2026-12-24, téléphone, `?feuil=2`) : un bord fondu qui écrit la profondeur cache ce qui est dessiné après lui. Les quartiers partent donc du plus loin au plus
   près (tri par insertion dans un tableau gardé, au changement de liste seulement) ; dans un quartier, l'ordre est posé une fois pour toutes : du bout de la route vers son début
   (jadeArbTri, jade-3.js), puisqu'on avance toujours dans ce sens. La signature reçoit le cap et la place, au pas de 80 m : l'ordre suit la caméra. */
function jadeLoinDabord(F,cam,fs){const e=cam.matrixWorld.elements,fx=-e[8],fy=-e[9],fz=-e[10],Qs=JADE.quart,RK=F.rK,n=RK.length;
  if(!JT.or||JT.or.length<Qs.length){JT.or=new Int32Array(Qs.length);JT.pr=new Float32Array(Qs.length);}
  let m=0;for(let i=0;i<n;i++){const k=RK[i],v=JT.vis[k];if(v<F.b0||v>F.b1)continue;const c=Qs[k].c,d=c.x*fx+c.y*fy+c.z*fz;let j=m++;while(j>0&&JT.pr[j-1]<d){JT.pr[j]=JT.pr[j-1];JT.or[j]=JT.or[j-1];j--;}JT.pr[j]=d;JT.or[j]=i;}
  JT.no=m;return (Math.imul(Math.imul(fs,31)+Math.round(fx*6)*13+Math.round(fz*6),31)+Math.floor(e[12]/80)*7+Math.floor(e[14]/80))|0;}
/* L'ALLER-RETOUR DES NIVEAUX DE DÉTAIL (2026-12-24, Sacha : « elles clignotent ») : les limites (220, 750, 900 m…) étaient des lignes nettes. Une caméra qui tremble (choc, nitro, virage) juste
   dessus faisait passer tout un quartier de montagnes d'un niveau de cubes à l'autre, aller et retour, à chaque image — et renvoyait ses tampons à chaque fois. Un quartier garde son niveau
   tant qu'il n'a pas dépassé la limite de 12 m. `?sans=jadehyst` = l'avant. */
const JADE_HYST=/[?&]sans=([^&]*,)?jadehyst(,|&|$)/.test(location.search)?0:12;
function jadeTri(cam){
  if(!JADE.root||!JADE.quart||!JADE.fam.length)return;const t0=performance.now();
  JT.fr.setFromProjectionMatrix(JT.pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  const f=scene.fog,ff=(f&&f.isFog)?f.far:9000,cp=cam.position,Qs=JADE.quart,S=JT._s||(JT._s=new THREE.Sphere());
  if(!JT.vis||JT.vis.length!==Qs.length)JT.vis=new Int8Array(Qs.length);
  let sig=finProches(cp);
  for(let k=0;k<Qs.length;k++){const q=Qs[k];S.center.copy(q.c);S.radius=q.r;let v=-1;
    if(JT.fr.intersectsSphere(S)){const b=q.b,ex=Math.max(b[0]-cp.x,0,cp.x-b[1]),ey=Math.max(b[2]-cp.y,0,cp.y-b[3]),ez=Math.max(b[4]-cp.z,0,cp.z-b[5]),d=Math.sqrt(ex*ex+ey*ey+ez*ez);if(d<ff+60){v=jadeBande(d);const v0=JT.vis[k];if(JADE_HYST&&v0>=0&&v0!==v&&jadeBande(v>v0?d-JADE_HYST:d+JADE_HYST)===v0)v=v0;}} // (v17) la distance à la BOÎTE du quartier (la sphère comptait la hauteur des montagnes : tout restait en détail max à 700 m)
    JT.vis[k]=v;if(v>=0)sig=(Math.imul(sig,31)+k*8+v+1)|0;}
  /* (v17, Léo : « ça bugue énormément ») — MESURÉ : un tiers du temps de l'image partait dans bufferSubData — à chaque quartier qui changeait de
     bande, TOUTES les familles renvoyaient TOUT leur tampon (les 60 000 arbres compris). Désormais une famille ne se réécrit que si SA liste
     change (sa signature : ses quartiers retenus + ses montagnes cédées) ou si l'effondrement l'a salie, et n'envoie que la partie utile
     (updateRange). Les montagnes cédées aux cubes fins sont RETIRÉES de la liste (l'ordre des instances ne compte pas : multiplier, ajouter,
     écrire la profondeur ne dépendent pas de l'ordre) — écrasées en un point, leurs sommets passaient encore trois fois par le GPU. */
  if(sig!==JADE.sig||JADE.sale){const tout=JADE.sig===0;JADE.sig=sig;JADE.sale=false;JT.up++;
    for(const F of JADE.fam){let fs=7;
      const RK=F.rK,RA=F.rA,RB=F.rB,nR=RK.length; /* (2026-10-14, passe mobile) MESURÉ (échantillonneur du tas, course au pilote) : jadeTri jetait ~7 Mo/s — `for(const [k,r] of F.r)`
         fabrique un tableau [clé, valeur] par quartier, pour chaque famille, à chaque changement de signature. Le ramasse-miettes passait
         sans cesse (des à-coups). Mêmes quartiers, même ordre (celui de la Map), lus dans trois tableaux d'entiers. */
      for(let i=0;i<nR;i++){const k=RK[i],v=JT.vis[k];if(v<F.b0||v>F.b1)continue;fs=(Math.imul(fs,31)+k+1)|0;}
      if(F.pidx&&FIN.dans.size)for(const pi of FIN.dans)if(F.pidx.has(pi))fs=(Math.imul(fs,17)+pi+3)|0;
      if(F.loin1)fs=jadeLoinDabord(F,cam,fs); /* (2026-12-24) le feuillage en une passe : ses quartiers du plus loin au plus près */
      if(!tout&&!F.sale&&fs===F.sig)continue;F.sig=fs;F.sale=false;JT.fam++;
      let w=0;const A=F.im.instanceMatrix.array,J=F.aJ.array;
      for(let i9=0,n9=F.loin1?JT.no:nR;i9<n9;i9++){const i=F.loin1?JT.or[i9]:i9,k=RK[i],v=JT.vis[k];if(v<F.b0||v>F.b1)continue;if(F.dst)F.dst.set(k,w);const r0=RA[i],r1=RB[i];
        A.set(F.M.subarray(r0*16,r1*16),w*16);J.set(F.J.subarray(r0*4,r1*4),w*4);w+=r1-r0;}
      if(F.pidx&&FIN.dans.size){const ds=JT.ds||(JT.ds=[]);ds.length=0;
        for(const pi of FIN.dans){const si=F.pidx.get(pi);if(si===undefined)continue;const k=F.qk[si],v=JT.vis[k];if(v<F.b0||v>F.b1)continue;const d0=F.dst.get(k);if(d0===undefined)continue;ds.push(d0+si-F.r.get(k)[0]);}
        ds.sort(function(a,b){return b-a;});
        for(const d of ds){w--;if(d!==w){A.copyWithin(d*16,w*16,w*16+16);J.copyWithin(d*4,w*4,w*4+4);}}}
      F.im.count=w;if(F.im2){F.im2.count=w;F.im3.count=w;}if(F.imB){F.imB.count=w;F.imB.visible=w>0&&!F.coupe;}
      /* (2026-10-14, passe mobile) VIDE = INVISIBLE. MESURÉ (dbgAppels, départ du Soleil de jade) : 47 des 269 appels de dessin de l'image
         étaient des familles à ZÉRO montagne — three les prépare quand même (programme, uniformes, tampons) et lance un dessin de 0 exemplaire :
         17 % du travail de rendu du processeur pour rien. Les cubes fins (FIN, plus bas) le faisaient déjà. F.coupe = les bancs dbgJadePoste. */
      F.im.visible=w>0&&!F.coupe;if(F.imL){F.imL.count=w;F.imL.visible=F.im.visible;}if(F.im2)F.im2.visible=F.im3.visible=w>0&&!F.coupe&&!F.coupeV;
      if(w){F.im.instanceMatrix.updateRange.offset=0;F.im.instanceMatrix.updateRange.count=w*16;F.im.instanceMatrix.needsUpdate=true;F.aJ.updateRange.offset=0;F.aJ.updateRange.count=w*4;F.aJ.needsUpdate=true;}}
    for(const FF of FIN.fam){if(!FF)continue;let n=0,fs=7;for(const pi of FIN.dans)if(JADE.col.P[pi][5]===FF.t)fs=(Math.imul(fs,31)+pi+1)|0; // les CUBES MINUSCULES
      if(!tout&&!FIN.sale&&fs===FF.sig)continue;FF.sig=fs;const A=FF.im.instanceMatrix.array,J=FF.aJ.array;
      for(const pi of FIN.dans){const q=JADE.col.P[pi];if(q[5]!==FF.t)continue;A.set(finMat(pi),n*16);J[n*4]=q[7];J[n*4+1]=q[8]<2000||q[8]===1e9?1:.85;J[n*4+2]=0;J[n*4+3]=0;n++;}
      FF.im.count=FF.im2.count=FF.im3.count=n;FF.im.visible=FF.im2.visible=FF.im3.visible=n>0;
      if(n){FF.im.instanceMatrix.updateRange.offset=0;FF.im.instanceMatrix.updateRange.count=n*16;FF.im.instanceMatrix.needsUpdate=true;FF.aJ.updateRange.offset=0;FF.aJ.updateRange.count=n*4;FF.aJ.needsUpdate=true;}}
    FIN.sale=false;}
  JT.ms+=performance.now()-t0;JT.n++;
}
/* ===== LE PLAN PROCHE DE JADE (2026-12-24, Sacha : « les montagnes chinoises sont très mal définies, elles clignotent ») =====
   La cible de la scène a une profondeur de 16 bits (three r128, rendu/triptyque-bloom.js) et la caméra un plan proche à 0,1 m : le plus petit écart qu'elle distingue vaut z² / (proche × 65 536),
   soit 14 m à 300 m, 24 m à 400 m, 97 m à 800 m. Les gradins, les arbres et les lianes d'une montagne se départageaient donc au hasard de l'arrondi, qui bouge avec la caméra : ils
   clignotaient. Rien ne s'approche à moins d'un mètre de l'objectif en course (la caisse est à plus de 4 m, la mort garde 1,3 m) : le plan proche passe à 1 m sur Jade, l'écart tombe à
   1,4 m à 300 m et 10 m à 800 m, pour rien (aucun appel, aucun pixel). 0,1 m partout ailleurs (garage, menus, autres maps). `?jadenear=n` : l'essayer · `?sans=jadenear` = l'avant. */
const JADE_NEAR=(function(){const m=/[?&]jadenear=([\d.]+)/.exec(location.search);return m?Math.max(.1,Math.min(4,+m[1])):/[?&]sans=([^&]*,)?jadenear(,|&|$)/.test(location.search)?.1:1;})();
/* ===== LE PLAN PROCHE DU CANYON (25/12/2026, Sacha : « dans le tunnel, des fois, la route, elle traverse les parois ») ===== même mal que Jade, vu au banc de l'iPhone (graine 3, s 9922 et 10027) : au fond du
   tunnel la roche mordait la route en dents de scie et un rail fantôme courait au milieu de la chaussée ; la roche du sol passe à 35 cm sous la route, et à 0,1 m du plan proche deux surfaces écartées de
   35 cm se confondent dès 48 m. À 1 m : 150 m, et dix fois plus fin partout. À 2 m la route était coupée sous la caméra (bas de l'écran) : 1 m n'y touche pas. `?cynear=n` : l'essayer · `?sans=cynear` = l'avant. */
const CY_NEAR=(function(){const m=/[?&]cynear=([\d.]+)/.exec(location.search);return m?Math.max(.1,Math.min(4,+m[1])):/[?&]sans=([^&]*,)?cynear(,|&|$)/.test(location.search)?.1:1;})();
function jadeNear(cam){if(cam!==camera)return;const id9=started&&!garageOn&&LVL.cur?LVL.cur.id:'',n=id9==='jade'&&JADE.root&&JADE.root.parent&&JADE.root.visible?JADE_NEAR:id9==='canyon'&&CY.on?CY_NEAR:.1;if(cam.near!==n){cam.near=n;cam.updateProjectionMatrix();}}
{const ob9=scene.onBeforeRender;scene.onBeforeRender=function(r9,s9,cam,rt){ob9.call(this,r9,s9,cam,rt);try{jadeNear(cam);jadeTri(cam);if(JADE.root&&NUVOX.L)nuvoxTri(cam);}catch(e){window.__jadeErr=e;}};} // CHAÎNÉ (jamais réassigné)
/* ---- LA LUMIÈRE FANTÔME (v5) ----
   · LES RAYONS : de longs pans de lumière pâle qui tombent en biais à travers la brume entre les montagnes (additifs, tournés vers la
     caméra autour de leur axe, effilés aux deux bouts, qui ondulent lentement) — posés le long de la route à chaque vallée (`jadeRayons`).
   · LES ESPRITS : des poussières de lumière qui flottent et montent doucement autour de la caméra, scintillent, s'éteignent près de
     l'objectif (un nuage de points qui se replie autour d'elle : l'espace en est rempli sans en poser des millions). */
const JADE_RAYON_M=(function(){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  uniforms:{uTime:JADE_U.uTime,uAx:{value:new THREE.Vector3(SUN_DIR.x,.55,SUN_DIR.z).normalize()},uCol:{value:new THREE.Color(1,.96,.86)}},
  vertexShader:['attribute vec3 aC;attribute vec4 aW;uniform vec3 uAx;varying vec2 vP;varying vec4 vWw;varying float vF;',
    'void main(){vec3 tc=normalize(cameraPosition-aC),W=normalize(cross(uAx,tc)+vec3(1e-4,0.,0.));',
    '  vec3 wp=aC+uAx*position.y*aW.y+W*position.x*aW.x*(1.+.6*(position.y+.5));vP=position.xy;vWw=aW;',
    '  float d=length(cameraPosition-wp);vF=smoothstep(2600.,900.,d)*smoothstep(40.,220.,d);',
    '  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}'].join('\n'),
  fragmentShader:['uniform float uTime;uniform vec3 uCol;varying vec2 vP;varying vec4 vWw;varying float vF;',
    'void main(){float ac=1.-abs(vP.x*2.),al=sin((vP.y+.5)*3.1416);float n=.55+.45*sin(vP.y*6.+uTime*.25+vWw.z*20.)*sin(vP.x*9.+vWw.z*7.+uTime*.15);',
    '  float a=ac*ac*al*n*vWw.w*vF;gl_FragColor=vec4(mix(vec3(1.,.62,.84),uCol,smoothstep(0.,.55,ac))*a,a);}'].join('\n')});m.dispose=function(){};return m;})(); /* (2026-10-21, embellie) deux températures : le cœur du rai prend la couleur du soleil (jadeTick : doré au soir, bleu pâle la nuit), ses franges le rose */
function jadeRayons(L9){ // [x, y, z, largeur, longueur, graine, intensité]
  const P=[],C=[],W=[],I=[];
  for(let k=0;k<L9.length;k++){const q=L9[k],b=P.length/3;for(const v of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){P.push(v[0],v[1],0);C.push(q[0],q[1],q[2]);W.push(q[3],q[4],q[5],q[6]);}I.push(b,b+1,b+2,b,b+2,b+3);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('aC',new THREE.Float32BufferAttribute(C,3));
  g.setAttribute('aW',new THREE.Float32BufferAttribute(W,4));g.setIndex(I);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e7);return g;}
const JADE_ESPRITS=(function(){const N=TEL_NATIF?900:2400,S=700,P=new Float32Array(N*3),A=new Float32Array(N),rg=mulberry32(0xE5B1);
  for(let k=0;k<N;k++){P[k*3]=(rg()-.5)*S;P[k*3+1]=(rg()-.5)*S;P[k*3+2]=(rg()-.5)*S;A[k]=rg();}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aS',new THREE.BufferAttribute(A,1));g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1e7);
  /* (2026-10-21, embellie — le DÉTAIL VIVANT de Jade) la même volée de points, trois genres : les lucioles d'avant (elles montent, rondes) ; des PÉTALES rose et or
     (aS < .16 : ils TOMBENT en tournoyant, ovales) ; des ÉCLATS DE JADE CARRÉS (aS > .90 : de petits pixels de lumière verte, l'écho des cubes). Aucun point de plus,
     aucun programme de plus, aucun travail par point côté processeur : tout est dans le vertex shader (le genre sort de aS). */
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{uTime:JADE_U.uTime,uCam:{value:new THREE.Vector3()},uPx:{value:1},uK:{value:0}},
    vertexShader:['attribute float aS;uniform vec3 uCam;uniform float uTime,uPx;varying float vA,vG,vR;varying vec3 vC;',
      'void main(){vec3 p=position;float pe=step(aS,.16),px=step(.90,aS);',
      '  p.y+=uTime*mix(1.5+aS*3.5,-(1.1+aS*6.),pe);p.x+=sin(uTime*.3+aS*30.)*14.*(1.+pe*.9);p.z+=cos(uTime*.25+aS*20.)*14.*(1.+pe*.9);',
      '  vec3 rel=mod(p-uCam+350.,700.)-350.;vec4 mv=viewMatrix*vec4(uCam+rel,1.);float d=-mv.z;',
      '  vA=(.35+.65*(.5+.5*sin(uTime*(.8+aS*2.)+aS*50.)))*smoothstep(345.,140.,length(rel))*smoothstep(3.,14.,d);',
      '  float h9=fract(aS*7.31);vC=h9<.45?vec3(1.,.82,.45):h9<.75?vec3(1.,.60,.86):vec3(.62,.96,1.);', // (v17) FÉERIQUE : des lucioles d or, de rose et de turquoise
      '  if(pe>.5)vC=h9<.5?vec3(1.,.60,.80):vec3(1.,.84,.46);if(px>.5)vC=vec3(.40,1.,.72);',                // les pétales : le rose et l or de la marque ; les éclats : le vert jade
      '  vG=pe+2.*px;vR=uTime*(.7+aS*2.2)+aS*40.;',
      '  gl_PointSize=uPx*(1.9+aS*3.2)*(1.+pe*.7)*min(8.,340./max(d,1.));gl_Position=projectionMatrix*mv;}'].join('\n'),
    fragmentShader:['uniform float uK;varying float vA,vG,vR;varying vec3 vC;void main(){vec2 q=gl_PointCoord-.5;float a;',
      '  if(vG>1.5){q=abs(q)*2.;float r=max(q.x,q.y);a=(smoothstep(1.,.6,r)*.8+exp(-r*r*3.)*.25)*vA*uK;}',                                  // l éclat : un carré net
      '  else if(vG>.5){float c=cos(vR),s=sin(vR);q=vec2(c*q.x-s*q.y,s*q.x+c*q.y)*2.;q.y*=2.3;float r=length(q);a=(exp(-r*r*3.5)+.3*exp(-r*r*20.))*vA*uK;}', // le pétale : un ovale qui tourne
      '  else{float r=length(q)*2.;a=(exp(-r*r*4.5)+.35*exp(-r*r*40.))*vA*uK;}',
      '  gl_FragColor=vec4(vC*a*1.25,a);}'].join('\n')});
  const pt=new THREE.Points(g,m);pt.frustumCulled=false;pt.renderOrder=6;pt.visible=false;scene.add(pt);return pt;})();
const JADE_C9=new THREE.Color();
const JADE_NUAGE_M=(function(){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,
  uniforms:{uTex:{value:null},uTime:JADE_U.uTime,uTeinte:{value:new THREE.Color(1,1,1)},uFogC:{value:new THREE.Color(.8,.86,.88)},uSunD:JADE_U.uSunDir,uSunC:JADE_U.uSunC},
  vertexShader:['attribute vec4 aJ;uniform float uTime;varying vec2 vUv;varying float vD,vFl,vC;varying vec3 vR,vU,vF;',
    'void main(){vec3 c=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float sd=fract(aJ.w);vC=floor(aJ.w);', // la graine ; la couche (0 devant, 1 le voile de derrière)
    '  c.y+=sin(uTime*.07+sd*40.)*aJ.y*.03;c.x+=sin(uTime*.013+sd*9.)*40.;',
    '  vec3 f=normalize(c-cameraPosition),R=normalize(cross(f,vec3(0.,1.,0.))+vec3(1e-4,0.,0.)),U=cross(R,f);vR=R;vU=U;vF=-f;', // face à la caméra, debout
    '  vec3 wp=c+R*position.x*aJ.x+U*position.y*aJ.y;vD=length(wp-cameraPosition);',
    '  float k=aJ.z,col=mod(k,4.),row=floor(k/4.),u=position.x+.5;vFl=1.;if(sd>.5){u=1.-u;vFl=-1.;}',
    '  vUv=vec2((col+u)*.25,1.-(row+1.)*.25+(position.y+.5)*.25);',
    '  gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}'].join('\n'),
  fragmentShader:['uniform sampler2D uTex;uniform vec3 uTeinte,uFogC,uSunD,uSunC;varying vec2 vUv;varying float vD,vFl,vC;varying vec3 vR,vU,vF;',
    'void main(){vec4 t=texture2D(uTex,vUv);if(t.a<.01)discard;',
    '  vec2 e=vec2(1.5/2048.,1.5/1024.);',
    '  float hx=(texture2D(uTex,vUv+vec2(e.x,0.)).r-texture2D(uTex,vUv-vec2(e.x,0.)).r)*vFl,hy=texture2D(uTex,vUv+vec2(0.,e.y)).r-texture2D(uTex,vUv-vec2(0.,e.y)).r;',
    '  vec3 n=normalize(vec3(-hx*18.,-hy*18.,1.)),L=normalize(vec3(dot(uSunD,vR),dot(uSunD,vU),dot(uSunD,vF)));', // la normale du relief, le soleil dans le repère du panneau
    '  float h=t.r,dif=max((dot(n,L)+.3)/1.3,0.);',
    '  vec3 amb=mix(vec3(.50,.64,.70),vec3(.93,.96,.97),n.y*.5+.5);',                     // l ombre jade-bleue dessous, le ciel dessus
    '  vec3 col=vec3(.97,.97,.94)*(amb*.62+uSunC*dif*.48);',
    '  col*=1.-t.g*.2;col+=uSunC*pow(1.-h,3.)*max(-L.z,0.)*.22;',                        // la spirale un peu plus sombre ; le contre-jour dans les bords minces
    '  col*=uTeinte;col=mix(col,uFogC,smoothstep(1500.,7500.,vD)*.55+vC*.2);',
    '  float a=t.a*(.22+.58*smoothstep(0.,.45,h))*(1.-vC*.5);',                          // l opacité suit l épaisseur ; le voile de derrière à moitié
    '  gl_FragColor=vec4(col,a*smoothstep(80.,320.,vD)*(1.-smoothstep(7800.,9400.,vD)));}'].join('\n')});m.dispose=function(){};return m;})();
/* (v13, Léo : « les nuages en cubes minuscules ») LES VOLUTES EN CUBES — les seize dessins en relief deviennent de vrais VOLUMES de petits
   cubes : la grille 96 × 48 relit la carte de hauteur (épaisseur = la hauteur, de part et d'autre d'un plan médian : des lobes ronds, la
   base en coussins, la queue en tube), les spirales creusées gardent leur ombre (matière 2), le maillage glouton pose l'ombre aux coins
   (`aAO`). Un cube = la largeur du nuage ÷ 96 (8-20 m). Chaque nuage est TOURNÉ vers la route (sa face large vers qui passe) ; le
   « miroir » d'un dessin, c'est le même vu de l'autre côté (le volume est symétrique). Éclairés au soleil de la map, une ombre jade-lavande,
   chaque cube sa nuance, la perspective aérienne du loin. */
const NUVOX={GX:96,GY:48,geos:null};
/* (2026-10-14, passe perf mobile) LES VOLUTES PAR PALIER — MESURÉ (iPhone 7 émulé, Soleil de jade) : 353 000 triangles par image rien que
   pour les nuages en cubes (un tiers de l'image ; la puce d'un iPhone 7 souffre au-delà de ~300 000 en tout). On garde TOUS les nuages, à
   la même place et à la même taille ; seuls leurs cubes grossissent sur les vieux appareils (chaque cran = ¼ des triangles) :
     jadeNuvoxPres  : en deçà, les petits cubes (avant : 2 500 m). De là à 2 500 m, les cubes DOUBLES posés à l'échelle ×2 (même volume).
     jadeNuvoxQuart : au-delà, les cubes QUADRUPLES (grille ÷ 4, posés ×2 : la carrure exacte du nuage lointain d'avant, 1/16 des triangles).
   Palier 2 : 2 500 / jamais = le tri d'avant, au triangle près (le 3e jeu de maillages n'est même pas construit). */
PAL.B.jadeNuvoxPres=[0,1500,2500];PAL.B.jadeNuvoxQuart=[2500,5000,1e9];
NUVOX.pres=PAL.b('jadeNuvoxPres',2500);NUVOX.qd=PAL.b('jadeNuvoxQuart',1e9);NUVOX.pas=NUVOX.qd<1e8?3:2; // pas = maillages par dessin (petits, doubles[, quadruples])
/* LE TRI DES VOLUTES (à chaque rendu, chaîné sur jadeTri) : seules celles dans le champ partent au GPU, de près en petits cubes, de loin en gros */
function nuvoxM2(n){const m=n.m2=Float32Array.from(n.m);for(let i=0;i<12;i++)m[i]*=2;return m;} // la même pose, les trois axes doublés (la grille ÷ 2 retrouve sa taille) — fait une fois par nuage, à la demande
function nuvoxTri(cam){const N9=NUVOX.L;if(!N9||!N9.length)return;let sg=7;
  for(let i=0;i<N9.length;i++){const n=N9[i];NUVOX.S.center.copy(n.c);NUVOX.S.radius=n.r;let v=0;if(JT.fr.intersectsSphere(NUVOX.S)){const d9=cam.position.distanceTo(n.c);v=d9<NUVOX.pres?1:d9<2500?(NUVOX.pres<2500?3:1):d9<NUVOX.qd?2:4;}n.v=v;sg=(Math.imul(sg,31)+v)|0;}
  if(sg===NUVOX.sig)return;NUVOX.sig=sg;
  for(const im of NUVOX.ims){im.count=0;}
  for(const n of N9){if(!n.v)continue;const v=n.v,im=NUVOX.ims[n.t*NUVOX.pas+(v===1?0:v===4?2:1)];im.instanceMatrix.array.set(v>2?(n.m2||nuvoxM2(n)):n.m,im.count*16);im.count++;} // (2026-10-14, passe perf mobile) v : 1 petits cubes · 2 doubles (le lointain d'avant) · 3 doubles à l'échelle ×2 · 4 quadruples à l'échelle ×2
  for(const im of NUVOX.ims){imEnvoi(im,im.count);im.visible=im.count>0;}} // (2026-10-14, passe perf mobile) [0,count) vient d'être réécrit : seul ce bout part (et rien pour un jeu vide)
const JADE_NUVOX_M=(function(){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:true,
  uniforms:{uTeinte:JADE_NUAGE_M.uniforms.uTeinte,uFogC:JADE_NUAGE_M.uniforms.uFogC,uSunD:JADE_U.uSunDir,uSunC:JADE_U.uSunC},
  vertexShader:['attribute float aM,aAO;varying vec3 vO,vNo,vN;varying float vM,vAO,vD;',
    'void main(){mat4 mw=modelMatrix*instanceMatrix;vec4 wp=mw*vec4(position,1.);vO=position;vNo=normal;vN=normalize(mat3(mw)*normal);vM=aM;vAO=aAO;',
    '  vD=length(wp.xyz-cameraPosition);gl_Position=projectionMatrix*viewMatrix*wp;}'].join('\n'),
  fragmentShader:['uniform vec3 uTeinte,uFogC,uSunD,uSunC;varying vec3 vO,vNo,vN;varying float vM,vAO,vD;',
    'void main(){vec3 N=normalize(vN);float dif=max((dot(N,uSunD)+.35)/1.35,0.);',
    '  vec3 c=mix(vec3(.62,.68,.78),vec3(1.,.98,.94)*uTeinte,dif)*mix(.72,1.,vAO);',                    // (v17) féerique : le ventre lilas, le dessus crème doré                   // la lumière dessus, l ombre jade-lavande dessous, l ombre des coins
    '  vec3 q=floor(vO-vNo*.5+.001);c*=.95+.09*fract(sin(dot(q,vec3(12.9898,78.233,37.719)))*43758.5453);', // chaque cube sa nuance
    '  if(vM>1.5)c*=.80;c*=mix(vec3(1.),uSunC*.6+.4,.25);',                               // la spirale creusée ; le soleil de la map
    '  c+=vec3(.06,.01,.05)*(1.-dif)*(1.-dif);',                                                       // une pointe de rose dans l ombre
    '  c=mix(c,uFogC,smoothstep(1500.,7500.,vD)*.55);',
    '  gl_FragColor=vec4(c,.88*smoothstep(80.,320.,vD)*(1.-smoothstep(7800.,9400.,vD)));}'].join('\n')});m.dispose=function(){};return m;})();
/* ---- CHAQUE IMAGE : les lumières du niveau dans la matière (une Lambert les lirait d'elle-même), l'horloge, la brume ---- */
/* LES MONTAGNES SOUS L'ORAGE (2026-12-24, l'équipe Jade) : la lumière de l'orage, multipliée par la pierre sombre puis par l'opacité du verre, ne laissait que des taches noires sans arête
   ni relief. La lumière du CIEL (pas le soleil, pas la route, pas le ciel lui-même) compte davantage pour les seules montagnes et leurs arbres : les blocs, la mousse et les strates se relisent,
   l'orage reste sombre. Trois couleurs déjà envoyées à chaque image : aucun coût. ÉTEINT PAR DÉFAUT : l'avant/après n'a pas été photographié. `?jadeorage=2` l'allume (2 = le réglage essayé). */
const JADE_ORAGE_K=(function(){const m=/[?&]jadeorage=([\d.]+)/.exec(location.search);return m?Math.max(.5,Math.min(5,+m[1])):1;})();
function jadeTick(dt){
  {const on=!!JADE.root&&LVL.cur&&LVL.cur.id==='jade'&&!JADE_SOBRE;if(JADE_ESPRITS.visible!==on)JADE_ESPRITS.visible=on;if(on){const u=JADE_ESPRITS.material.uniforms;u.uCam.value.copy(camera.position);u.uPx.value=renderer.getPixelRatio();u.uK.value=Math.min(1,u.uK.value+dt*.5);}}
  if(!JADE.root)return;
  if(JADE.photo&&paused&&acesPass){acesPass.uniforms.uSpeed.value=0;loop._sfx=0;}
  if(BALADE&&running&&!gameOver){
    {const m9=Math.min(ENGINE_TIERS.length-1,BALADE_MOTEUR);if(engTier!==m9){engTier=m9;coinsGot=ENGINE_TIERS[m9].coins;}} // le moteur de la balade, posé tel quel (sans la scène du palier)
    if(!nitroOn)nitroR=Math.min(nitroCap(),nitroR+.30*dt);} // sans pièces ni fruits, la nitro se recharge seule // (dev) dbgJadeVue : une image NETTE (le flou de vitesse figé par la pause)
  {if(!JADE.rt0)JADE.rt0=ROUTE_JADE.slice();const t9=BIO.cur.rtT||JADE.rt0,r0=JADE.rt0;ROUTE_JADE[0]=r0[0]*t9[0];ROUTE_JADE[1]=r0[1]*t9[1];ROUTE_JADE[2]=r0[2]*t9[2];} /* (2026-11-03, passe « maps cohérentes ») LE BITUME COMMUN AUX PICS DE JADE — routeTick ne lit `rtT` (la teinte du béton par temps, voir CONTI) que sur les maps de la recette ; la jade la reçoit ici, dans SA teinte (ROUTE_JADE, fondue par LVL.jade au portail) : trois flottants, rien d'alloué */
  JADE_U.uTime.value+=dt;if(!paused)skyU.uEauT.value+=dt;
  finTravail(paused?12:4);
  if(!paused){try{jadeChuteTick(dt);jadeCascRoute();}catch(e){window.__jadeErr=e;}}
  if(!JADE.t0&&started)JADE.t0=performance.now();
  if(JADE.monu)for(const o of JADE.monu)if(o.loIt){jadeMonuLoinPas(o);break;} // (2026-10-14, passe perf mobile) une tranche du monument de loin par image (voir jadeMonuLoinPas)
  /* ===== L'HABIT ET LE VERRE DÉCIDÉS ENSEMBLE (2026-11-11, Sacha : « bug de texture récurrent dans la map jade sur l'arche ») =====
     Deux bascules écrivaient `visible` sur les mêmes maillages : l'habit (cubes fins de près / cubes de 5 m de loin, 780 et 650 m du centre) et le
     verre (trois passes à moins de 450 m de la SPHÈRE, une passe opaque au-delà). L'habit fin arrivait le premier ; 20 m plus loin le verre
     rallumait l'ombre et la profondeur de l'habit de LOIN, pourtant rangé, sans sa lumière : des pans noirs et un semis de points noirs sur
     l'arche, jusqu'à la sortie. Désormais l'habit ne fait que se déclarer (o.hab), et une seule ligne, plus bas, allume les passes. */
  for(let i9J=0;i9J<2;i9J++){const M9=i9J?JADE.pont:JADE.porte;/* (2026-10-14, passe perf mobile) même ordre (porte, pont), sans tableau neuf par image */if(!M9||!M9.mF)continue;const d=camera.position.distanceTo(M9.c),n=d<(M9===JADE.porte?780:650)+(M9.pres?40:0); // (v8) de près, les cubes fins
    if(n!==M9.pres||!M9.habFait){M9.pres=n;M9.habFait=true;if(JADE.monu)for(const o of JADE.monu){if(o.L===M9.mF)o.hab=n;else if(o.L===M9.mL)o.hab=!n;}}}
  if(JADE.monu){const ff=(scene.fog&&scene.fog.far)||2600;for(const o of JADE.monu){const d9=camera.position.distanceTo(o.c)-o.r,v=d9<ff+80;if(o.g.visible!==v)o.g.visible=v; // (v17) au-delà de la brume : pas dessinés…
    let dv9=d9;if(o.dP){const P9=o.dP,cp=camera.position,u9=(cp.x-P9.c.x)*P9.t.x+(cp.z-P9.c.z)*P9.t.z;dv9=Math.max(d9,u9<0?-u9-P9.D/2:(u9-P9.D/2>30?1e9:0));} /* (2026-10-14, passe perf mobile) la Porte allégée : la distance à sa façade, et rien derrière soi (voir jadePorteVerre) */
    const lo=dv9>(JADE_LOD.mv||450),hab=o.hab!==false;if(o.L&&(lo!==o.loin||hab!==o.habV)){o.loin=lo;o.habV=hab;o.L[1].visible=o.L[2].visible=hab&&!lo;o.L[0].material=lo?JADE_M.vrOM:JADE_M.vrM;o.L[0].renderOrder=lo?0:JADE_RO[2];o.L[0].visible=hab&&!(lo&&o.lo);if(o.lo)o.lo.visible=hab&&lo;/* (2026-10-14, passe perf mobile) de loin, le maillage allégé à la place du plein (jadeMonuLoin) */}}} // …et à plus de 450 m, une seule passe opaque (le verre en trois passes, de près)
  JADE_U.uSunC.value.copy(sun.color).multiplyScalar(sun.intensity);
  {const rc=JADE_RAYON_M.uniforms.uCol.value,v9=JADE_U.uSunC.value,m9=Math.max(v9.r,v9.g,v9.b,1e-3),k9=Math.min(1,.5+.5*m9)/m9;rc.setRGB(v9.r*k9,v9.g*k9,v9.b*k9);} /* (2026-10-21, embellie) les rais prennent la couleur du soleil du moment (doré au soir, bleu pâle la nuit) — trois flottants, rien d'alloué */
  JADE_U.uSky.value.copy(hemi.color).multiplyScalar(hemi.intensity);JADE_U.uGnd.value.copy(hemi.groundColor).multiplyScalar(hemi.intensity);
  JADE_U.uFillC.value.copy(fill.color).multiplyScalar(fill.intensity);JADE_U.uFillD.value.copy(fill.position).normalize().negate();
  if(JADE_ORAGE_K!==1&&LVL.cur&&LVL.cur.meteo==='orage'){JADE_U.uSky.value.multiplyScalar(JADE_ORAGE_K);JADE_U.uGnd.value.multiplyScalar(JADE_ORAGE_K);JADE_U.uFillC.value.multiplyScalar(JADE_ORAGE_K);}
  JADE_U.uMist.value.fromArray(BIO.cur.jdB||[.86,.87,.82]);
  {const b=JADE_U.uMist.value,fc=scene.fog&&scene.fog.color;if(fc)b.lerp(fc,.25);}
  {const h=BIO.cur.jdH||[.9,.9,.85],z=BIO.cur.jdZ||[.48,.66,.8];JADE_VIT_U.uCielH.value.setRGB(h[0],h[1],h[2]);JADE_VIT_U.uCielZ.value.setRGB(z[0],z[1],z[2]);} // (v10) le ciel qui se reflète dans la peau de verre
  {const u=JADE_NUAGE_M.uniforms,h=BIO.cur.jdH||[.9,.9,.85],sc=BIO.cur.jdS||[1,.95,.85],fc=scene.fog&&scene.fog.color; // les volutes suivent le ciel du niveau
   u.uTeinte.value.setRGB(.42+.58*(h[0]*.45+sc[0]*.55),.42+.58*(h[1]*.45+sc[1]*.55),.42+.58*(h[2]*.45+sc[2]*.55)); /* (v17) plus blanc : le ciel rose-or teintait les nuages en saumon */if(fc)u.uFogC.value.copy(fc).lerp(JADE_C9.setRGB(h[0],h[1],h[2]),.4);}
}
/* LES GRUES (2026-10-09) — l'oiseau des rouleaux peints : des vols de grues du Japon (blanches, rémiges noires, calotte rouge, pattes
   tendues derrière) qui traversent la vallée en V, battent lentement puis planent. Lambert à couleurs par sommet sur des facettes (géométrie
   sans index : normales plates), trois maillages par oiseau, au plus deux vols à la fois. Hors des PICS DE JADE : rien. */
const GRUE={L:[],t:9,M:null,gC:null,gA:null};
function grueGeos(){if(GRUE.gC)return;
  const K=jadeKit(),bl=[.94,.94,.92],no=[.08,.08,.09],ro=[.85,.12,.10],be=[.62,.58,.42],pa=[.20,.20,.22];
  K.tube([0,0,-.55],[0,.02,.42],.16,.13,6,bl);K.tube([0,.01,-.56],[0,.03,-.98],.15,.02,6,no);   // le corps, la queue noire (les tertiaires) qui s'effile
  K.tube([0,.04,.40],[0,.13,.85],.07,.045,5,no);K.tube([0,.13,.85],[0,.15,1.05],.045,.05,5,no); // le cou noir
  K.tube([0,.15,1.05],[0,.16,1.17],.06,.05,5,bl);K.tube([0,.205,1.08],[0,.205,1.15],.03,.025,4,ro); // la tête, la calotte rouge
  K.tube([0,.15,1.17],[0,.13,1.42],.025,.006,4,be);                                            // le bec
  for(const sd of [-1,1])K.tube([sd*.05,-.08,-.35],[sd*.04,-.12,-1.15],.018,.012,4,pa);         // les pattes tendues
  const toC=g=>{g.setAttribute('color',g.getAttribute('aCol'));g.deleteAttribute('aCol');g.computeVertexNormals();return g;};
  GRUE.gC=toC(K.geo());
  const A=jadeKit(); // UNE AILE (le côté +x) : bras blanc, main aux rémiges noires — deux pans, une articulation
  A.tri([0,0,.18],[.75,.02,.12],[.75,.0,-.30],bl);A.tri([0,0,.18],[.75,0,-.30],[0,0,-.28],bl);
  A.tri([.75,.02,.12],[1.45,.03,-.08],[1.38,0,-.46],no);A.tri([.75,.02,.12],[1.38,0,-.46],[.75,0,-.30],no);
  A.tri([0,0,-.28],[.75,0,-.30],[.55,0,-.42],no);
  GRUE.gA=toC(A.geo());
  GRUE.M=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
  /* ===== LES GRUES EN TROIS APPELS (2026-11-03, passe « maps cohérentes », Sacha : « cohérentes et optimisées ») =====
     MESURÉ (lecture du code) : chaque grue était un Groupe de TROIS maillages (le corps, deux ailes) — un vol de 5 à 9 oiseaux, deux ou trois
     vols à la fois, soit 30 à 60 appels de dessin rien que pour les grues sur l'ordi (le téléphone ne les a pas : JADE_SOBRE). Désormais trois
     InstancedMesh (les corps, les ailes gauches, les ailes droites) : TROIS appels, la même image — chaque oiseau garde sa pose (un Object3D
     hors scène), ses ailes battent pareil. L'aile gauche n'est plus l'aile droite à l'échelle −1 (une instance ne retourne pas ses faces) :
     c'est son MIROIR taillé une fois (x opposé, ordre des sommets inversé : mêmes normales que le maillage retourné d'avant). */
  {const gL=GRUE.gA.clone(),P9=gL.attributes.position.array,C9=gL.attributes.color.array;
   for(let i=0;i<P9.length;i+=9){P9[i]=-P9[i];P9[i+3]=-P9[i+3];P9[i+6]=-P9[i+6];for(const A9 of [P9,C9])for(let k=0;k<3;k++){const x=A9[i+3+k];A9[i+3+k]=A9[i+6+k];A9[i+6+k]=x;}}
   gL.computeVertexNormals();GRUE.gAL=gL;}
  GRUE.im=[GRUE.gC,GRUE.gAL,GRUE.gA].map(function(g9){const im=new THREE.InstancedMesh(g9,GRUE.M,GRUE.CAP);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.frustumCulled=false;im.matrixAutoUpdate=false;im.count=0;im.visible=false;scene.add(im);return im;});}
GRUE.CAP=32;GRUE.mA=new THREE.Matrix4();GRUE.mW=new THREE.Matrix4(); // (au plus 19 + un vol de 9) · les matrices de travail : rien d'alloué par image
function grueChauffe(){const im=new THREE.InstancedMesh(GRUE.gC,GRUE.M,1);im.setMatrixAt(0,GRUE.mW.identity());im.frustumCulled=false;return im;} // une grue d'essai, du même genre que les vraies (les chauffes de programmes)
function grueVol(){grueGeos();
  const fw=new THREE.Vector3(0,0,1).applyQuaternion(carGroup.quaternion);fw.y=0;if(fw.lengthSq()<1e-4)fw.set(0,0,1);fw.normalize();
  const rt=new THREE.Vector3(fw.z,0,-fw.x),sg=Math.random()<.5?-1:1;
  const base=carGroup.position.clone().addScaledVector(fw,260+Math.random()*260).addScaledVector(rt,sg*(260+Math.random()*120));base.y+=10+Math.random()*70;
  const dir=rt.clone().multiplyScalar(-sg).addScaledVector(fw,(Math.random()-.3)*.6).normalize(),n=5+((Math.random()*5)|0),sp=15+Math.random()*5,S=5.5+Math.random()*1.5;
  const side=new THREE.Vector3(dir.z,0,-dir.x);
  for(let k=0;k<n;k++){const g=new THREE.Object3D(),rang=Math.ceil(k/2),cote=k%2?1:-1; // la pose de l'oiseau (hors scène : ses trois instances la lisent)
    g.scale.setScalar(S);
    g.position.copy(base).addScaledVector(dir,-rang*S*2.6).addScaledVector(side,cote*rang*S*2.2);g.position.y+=rang*S*.25;
    g.lookAt(g.position.clone().add(dir));
    GRUE.L.push({g:g,v:dir.clone().multiplyScalar(sp),ph:k*.35+Math.random()*.3,life:42});}
}
function grueTick(dt){
  const ici=!!JADE.root&&LVL.cur&&LVL.cur.id==='jade'&&mode!=='boom'&&!JADE_SOBRE;
  GRUE.t-=dt;if(ici&&GRUE.t<=0&&GRUE.L.length<20){grueVol();GRUE.t=16+Math.random()*16;}
  const t=JADE_U.uTime.value;
  for(let i=GRUE.L.length-1;i>=0;i--){const b=GRUE.L[i];b.life-=dt;if(!ici)b.life=0;
    b.g.position.addScaledVector(b.v,dt);b.g.position.y+=Math.sin(t*.6+b.ph)*.6*dt;
    const pl=Math.max(0,Math.sin(t*.35+b.ph*.5));b.a=(.15+.55*(1-pl))*Math.sin(t*5.2+b.ph*2.4)+.08*pl; // battements lents… puis le vol plané
    if(b.life<=0)GRUE.L.splice(i,1);}
  if(!GRUE.im)return;
  const n=Math.min(GRUE.L.length,GRUE.CAP),I9=GRUE.im,mA=GRUE.mA,mW=GRUE.mW;
  for(let i=0;i<n;i++){const b=GRUE.L[i],a=b.a||0;b.g.updateMatrix();I9[0].setMatrixAt(i,b.g.matrix);
    mW.makeRotationZ(-a).setPosition(-.12,.05,.2);I9[1].setMatrixAt(i,mA.multiplyMatrices(b.g.matrix,mW)); // l'aile gauche (le miroir)
    mW.makeRotationZ(a).setPosition(.12,.05,.2);I9[2].setMatrixAt(i,mA.multiplyMatrices(b.g.matrix,mW));}   // l'aile droite
  for(const im of I9){if(im.count!==n)im.count=n;if(im.visible!==(n>0))im.visible=n>0;if(n)im.instanceMatrix.needsUpdate=true;}
}
/* ---- EN VOL : les CUBES sont durs — la montagne et le rocher (la grille de leur gabarit, au quart de tour près), la muraille, l'arche.
   La caisse compte pour cinq points (son centre et ±1,4 m de chaque côté). ---- */
const JH=[[0,0],[1.4,0],[-1.4,0],[0,1.4],[0,-1.4]];
function jadePilierDans(q,x,y,z){if(q.inv){y=q[3]+q[4]-y;z=2*q[1]-z;} /* la renversée : le point est ramené dans le repère de la montagne à l'endroit (le demi-tour autour de x inverse y et z) */const T9=JADE.geos.p[q[5]],a=-q[6]*Math.PI/2,c=Math.round(Math.cos(a)),s=Math.round(Math.sin(a)),vx=VX*(q.sc||1),lx=(x-q[0])/vx,lz=(z-q[1])/vx; /* q.sc : l'île jumelle à son échelle (jade-formes.js) */
  return voxAt(T9.G,Math.floor(lx*c+lz*s+T9.M),Math.floor((y-q[3])/vx),Math.floor(-lx*s+lz*c+T9.M))>0;}
const V9J=new THREE.Vector3();
function jadeHeurt(p){
  const C=JADE.col;if(!C||!JADE.root)return false;
  for(const o of JH){const x=p.x+o[0],z=p.z+o[1];
    const a=C.g.get(Math.floor(x/C.CG)*100003+Math.floor(z/C.CG));
    if(a)for(let j=0;j<a.length;j++){if(C.mort&&C.mort.has(a[j]))continue;const q=C.P[a[j]];if(p.y<q[3]-1||p.y>q[4]+1)continue;const dx=x-q[0],dz=z-q[1];if(dx*dx+dz*dz>(q[2]+1)*(q[2]+1))continue;
      if(jadePilierDans(q,x,p.y,z))return true;}
    /* (2026-10-21, Léo : « on traverse les montagnes qui tombent ») les montagnes en chute gardent leur hitbox : le point est ramené dans leur repère d'origine */
    for(const c of JCH.L){if(!c.t0||c.fin||!c.inv)continue;const q=c.q;V9J.set(x,p.y,z).applyMatrix4(c.inv);
      if(V9J.y<q[3]-1||V9J.y>q[4]+1)continue;const dx=V9J.x-q[0],dz=V9J.z-q[1];if(dx*dx+dz*dz>(q[2]+1)*(q[2]+1))continue;
      if(jadePilierDans(q,V9J.x,V9J.y,V9J.z))return true;}
    V9J.set(x,p.y,z);
    if(JADE.porte&&jadeDansGrille(JADE.porte,V9J))return true;
    if(JADE.pont&&jadeDansGrille(JADE.pont,V9J))return true;}
  return false;
}
/* (2026-10-14, passe mobile) LE SOLEIL DE JADE NE COMPILE PLUS EN PLEINE COURSE. MESURÉ (dbgProgsListe, course au pilote) : un programme
   naissait vers 8 s (les GRUES, fabriquées à leur premier vol) et TROIS d'un coup vers 3 km (les matières du MONUMENT, cachées jusqu'à ce qu'on
   l'approche — `chauffeRendu` laisse caché ce qui n'a jamais été compilé). Sur iPhone, chacun fige l'image ~0,1-0,3 s. Au départ du niveau
   (avec la chauffe de la piste, 120 ms après newTrack) : tout le sous-arbre de la map, caché compris, plus une grue, compilé et dessiné une
   fois hors écran — sous l'éclairage de la course, donc les mêmes programmes. */
function jadeChauffeNiveau(){ if(!JADE.root||!JADE.root.parent)return;
  try{for(const o of JADE.monu||[])jadeMonuLoin(o);}catch(e){console.warn('monument de loin',e);} // (2026-10-14, passe perf mobile) le monument allégé de loin, paliers 0-1 (une fois par carte)
  let g=null;const eau=[],vu=[];
  try{grueGeos();g=new THREE.Group();g.add(grueChauffe()); /* (2026-11-03) la grue est INSTANCIÉE : son programme aussi (USE_INSTANCING) */
    const m0=JADE.monu&&JADE.monu.find(function(o){return o.L&&o.L[0];}); // les monuments changent de matière à 450 m (vrOM au loin → vrM de près) : la matière de PRÈS aussi
    if(m0)g.add(new THREE.Mesh(m0.L[0].geometry,m0.L[0].material===JADE_M.vrM?JADE_M.vrOM:JADE_M.vrM));
    scene.add(g);
    const haut=function(o){while(o&&o.parent&&o.parent!==scene)o=o.parent;return o&&o.parent===scene?o:null;},Q=[JADE.root,g];
    for(const o of eau){if(!o)continue;vu.push([o,o.visible]);o.visible=true;const h=haut(o);if(h&&Q.indexOf(h)<0)Q.push(h);}
    chauffeRendu(Q);}
  catch(e){console.warn('jadeChauffeNiveau',e);}
  finally{if(g){scene.remove(g);for(const o of g.children)if(o.isInstancedMesh)o.dispose();}for(const v of vu)v[0].visible=v[1];} }
/* (2026-10-14, passe perf mobile) LES PROGRAMMES DU SOLEIL DE JADE COMPILÉS AU MENU, SANS BÂTIR LA CARTE. MESURÉ (iPhone 7 émulé, ×4) : au
   portail ville → jade, 17 programmes naissaient d'un coup (163 → 180 liens, une image de ~580 ms ; 6,1 s vue au REJOUER tiré sur le jade) —
   jadeChauffeNiveau ne compile la carte qu'une fois BÂTIE, donc sous le voile du portail. Ici : les MÊMES instances de matière (jadeMats,
   JADE_*_M, la mer, la grue) posées sur de petits maillages du MÊME GENRE (instancié ou seul : USE_INSTANCING change le programme), compilées
   sous les lumières de la scène par chauffeRendu (comme cryptoChauffe) : au portail la clé est la même, le programme est déjà là. Quatre étapes
   de chauffeDivers (~4 programmes chacune). Les objets de la mer sont ceux que jadeChauffeNiveau fabrique (dans la scène, cachés : l'état
   d'après une course au jade). La Lambert de l'écume des effondrements (JCH.splash, instanciée sans teinte) : une jumelle gardée (jamais
   libérée : libérer une matière peut détruire son programme). `dbgJadeProgs()` (banc) : attendus, compilés, manquants. */
const JADE_CHP={fait:0,lam:null,m:new THREE.Matrix4(),v:new THREE.Vector3()};
function jadeChauffeLots(){const M9=jadeMats();return [
  [['vr','I',M9.vr],['vrX','I',M9.vrX],['vrP','I',M9.vrP],['vrO','I',M9.vrO]].concat(ALLEGE||JADE_AIR?[['vrO1','I',M9.vrO1]]:[]), /* (2026-11-14) la bande 1 opaque du téléphone (jade-3.js, JADE_B1O) */                  // les familles des montagnes (verre en trois passes ; opaque au loin) et les cubes fins
  [['arb','I',M9.arb]].concat(M9.arbL?[['arbL','I',M9.arbL]]:[]).concat(M9.arbB?[['arbB','I',M9.arbB]]:[]).concat(JADE_V3?[]:[['vrM','M',M9.vrM],['vrXM','M',M9.vrXM],['vrPM','M',M9.vrPM]]), /* (2026-12-09, passe debug Vercel) la descente Alléluia (JADE_V3) ne bâtit ni la Porte ni le Pont du ciel : leurs programmes ne se compilent plus pour rien ; ?sans=jadev3 les garde */              // la forêt peinte ; la Porte du ciel et les monuments de près
  [['vrOM','M',M9.vrOM],['chute','M',JADE_CHUTE_M],['rayon','M',JADE_RAYON_M],['brume','I',JADE_BRUME_M]].concat(JADE_AV&&JADE_OPT?[['liane','M',JAV_MAT.liane()],['eau','M',JAV_MAT.eau()]]:[]), /* (2026-11-17, L'OPTIMISATION iPHONE) les deux matières des verbes (jade-avatar.js) : sans elles, leurs programmes naissaient au portail */ // le monument de loin, les cascades, les rayons, la brume
  [['grue','E',null]]];}                                                                          // la grue, l'écume des chutes (la mer est retirée)
function jadeChauffeProgs(k,j){const lots=jadeChauffeLots();if(k>=lots.length)return false; /* (2026-11-09, les programmes d'en face en course, voir PLIE) `j` : UN morceau du lot (un élément, ou l'un des 4 morceaux de la mer) — absent : le lot entier, comme au menu ; rend vrai s'il reste un morceau après celui-ci */
  const L9=[],tmp=[],vu=[],tout=j==null;let box=null;
  try{box=new THREE.BoxGeometry(1,1,1);
    if(lots[k][0][1]==='E'){
      if(tout||j===0){try{grueGeos();tmp.push(grueChauffe());}catch(e){}
        try{if(!JADE_CHP.lam)JADE_CHP.lam=new THREE.MeshLambertMaterial({color:0xf4f8fa,emissive:0x2a3238});const im=new THREE.InstancedMesh(box,JADE_CHP.lam,1);im.setMatrixAt(0,JADE_CHP.m.identity());tmp.push(im);}catch(e){}}
}
    else for(const q of (tout?lots[k]:[lots[k][j]])){if(!q||!q[2])continue;let o;
      if(q[1]==='I'){o=new THREE.InstancedMesh(box,q[2],1);o.setMatrixAt(0,JADE_CHP.m.identity());}else o=new THREE.Mesh(box,q[2]);tmp.push(o);}
    camera.getWorldDirection(JADE_CHP.v);
    for(const o of tmp){o.frustumCulled=false;o.position.copy(camera.position).addScaledVector(JADE_CHP.v,30);scene.add(o);L9.push(o);}
    if(L9.length)chauffeRendu(L9);}
  catch(e){console.warn('jadeChauffeProgs',e);}
  finally{for(const o of tmp){scene.remove(o);if(o.isInstancedMesh&&o.dispose)o.dispose();}if(box)box.dispose();for(const v of vu)v[0].visible=v[1];
    if(tout)JADE_CHP.fait=Math.max(JADE_CHP.fait,k+1);}
  return !tout&&lots[k][0][1]!=='E'&&j+1<lots[k].length;}
window.dbgJadeProgs=function(){ // (banc) les programmes du jade attendus et déjà compilés — au portail ville → jade, `liens` ne doit pas bouger
  const L=[],nb=function(m){const p=m&&renderer.properties.get(m);return p&&p.programs?(p.programs.size!==undefined?p.programs.size:1):0;};
  try{for(const lot of jadeChauffeLots())for(const q of lot)if(q[1]!=='E')L.push({nom:q[0],genre:q[1]==='I'?'instancie':'seul',programmes:nb(q[2])});
    for(const q of [['grue',GRUE.M&&{material:GRUE.M}],['ecumeChute',JADE_CHP.lam&&{material:JADE_CHP.lam}]])
      L.push({nom:q[0],genre:'grue',programmes:nb(q[1]&&q[1].material)});}catch(e){L.push({nom:'erreur',programmes:0,e:String(e)});}
  return {liens:renderer.info.programs?renderer.info.programs.length:-1,etapes:JADE_CHP.fait+'/4',attendus:L.length,manquants:L.filter(function(o){return !o.programmes;}).map(function(o){return o.nom;}),liste:L};};
window.dbgFin=function(v,nu){ // (banc) v : les cubes minuscules on/off ; nu : les nuages en volutes on/off
  if(v!==undefined&&v!==null){FIN.on=!!v&&!TEL_NATIF;if(!FIN.on){FIN.dans.clear();for(const FF of FIN.fam)if(FF)FF.im.visible=FF.im2.visible=FF.im3.visible=false;}JADE.sig=0;}
  if(nu!==undefined&&JADE.root)for(const o of JADE.root.children)if(o.material===JADE_NUAGE_M)o.visible=!!nu;
  return {on:FIN.on,dans:FIN.dans.size,D:FIN.D};};
window.dbgJadePoste=function(k,on){if(!JADE.root)return 'pas de map';on=!!on;
  if(k==='bandes'){const o={};for(const F of JADE.fam){const kk=F.b0+'-'+F.b1+(F.im2?'v':'');o[kk]=(o[kk]||0)+F.im.count*F.tri*(F.im2?3:1);}for(const FF of FIN.fam)if(FF)o.fins=(o.fins||0)+FF.im.count*FF.tri*3;for(const kk in o)o[kk]=Math.round(o[kk]/1000)+'k';return o;}
  if(k==='ramasse'){const o={pieces:0,fruits:{},pouvoirs:0};for(const p of pickups){if(p.pow)o.pouvoirs++;else if(p.nitro){const n9=(FRUIT_DEFS[p.fruit]||{}).n||'?';o.fruits[n9]=(o.fruits[n9]||0)+1;}else o.pieces++;}o.pads=PADS.length;o.flaques=OILS.length;o.coinIM=coinIM.count;o.fruitsS=pickups.filter(function(p){return p.nitro&&p.face===1;}).map(function(p){return [Math.round(p.s),+p.lat.toFixed(1),(FRUIT_DEFS[p.fruit]||{}).n];});o.coinVis=coinIM.visible;o.s=Math.round(s);o.prochaines=pickups.filter(function(p){return p.s>s;}).slice(0,4).map(function(p){const m=p.mesh;return {s:Math.round(p.s),lat:+p.lat.toFixed(1),vis:m&&m.visible,par:!!(m&&m.parent),y:m?Math.round(m.position.y):null,sc:m?+m.scale.x.toFixed(2):null};});const P9=new THREE.Vector3();frameAt(s,F);o.routeY=Math.round(F.p.y);return o;}
  if(k==='bitume'){scene.traverse(function(o){if(o.isMesh&&o.material&&o.material.userData&&o.material.userData.bitume)o.visible=on;});return 'bitume '+on;}
  if(k==='lod'){JADE_LOD.r0=+arguments[1];JADE.sig=0;return JADE_LOD.r0;}
  if(k==='gros'){const o=[],seuil=+arguments[1]||20000;scene.traverse(function(x){if(!(x.isMesh||x.isPoints||x.isLine)||!x.geometry)return; // (banc, 2026-10-22) les plus gros objets VISIBLES de la scène : triangles, nom, genre, matière, parent
    let v=true,p=x;while(p){if(!p.visible){v=false;break;}p=p.parent;}if(!v)return;const g=x.geometry,n=(g.index?g.index.count:(g.attributes.position?g.attributes.position.count:0))/3*(x.isInstancedMesh?x.count:1);if(n<seuil)return;
    o.push([Math.round(n/1000)+'k',x.name||'',x.type+(x.isInstancedMesh?'[I'+x.count+']':''),x.material&&(x.material.type+(x.material.name?':'+x.material.name:'')),x.parent===scene?'scène':x.parent===JADE.root?'jade':(x.parent&&x.parent.name)||'sous',x.frustumCulled?'cull':'-',x.castShadow?'ombre':'',(function(){const ch=[];let q=x.parent;while(q&&q!==scene){ch.push((q.name||q.type)+(q.children?'('+q.children.length+')':''));q=q.parent;}return ch.join('<');})(),Object.keys(x.userData||{}).join(','),x.geometry.attributes?Object.keys(x.geometry.attributes).join(','):'',x.geometry.boundingSphere?Math.round(x.geometry.boundingSphere.radius):'',[x.position.x,x.position.y,x.position.z].map(Math.round).join(','),x.renderOrder]);});
    o.sort(function(a,b){return parseFloat(b[0])-parseFloat(a[0]);});return o.slice(0,40);}
  if(k==='temps'){const n=+arguments[1]||20,gl=renderer.getContext(),px=new Uint8Array(4); // (banc, 2026-10-22) ms d'une image de la scène (sans post), la puce attendue par une lecture d'un pixel : à faire sur une image figée, un poste éteint puis rallumé
    renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const t0=performance.now();for(let i=0;i<n;i++)renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return +((performance.now()-t0)/n).toFixed(2);}
  if(k==='monu'){const t9=function(m){return m&&m.geometry?Math.round((m.geometry.index?m.geometry.index.count:m.geometry.attributes.position.count)/3/1000)+'k'+(m.visible?'+':'-'):'∅';},d9=function(o){return o?Math.round(camera.position.distanceTo(o.c)):null;}; // (banc, 2026-10-22) la Porte et le Pont : leurs maillages, leur taille, lequel est dessiné
    return {monu:(JADE.monu||[]).map(function(o){return {d:Math.round(camera.position.distanceTo(o.c)),g:o.g.visible,loin:!!o.loin,L:o.L&&o.L.map(t9),lo:o.lo?t9(o.lo):null,r:Math.round(o.r||0)};}),
      porte:JADE.porte&&{d:d9(JADE.porte),pres:!!JADE.porte.pres,mL:(JADE.porte.mL||[]).map(t9),mF:(JADE.porte.mF||[]).map(t9)},pont:JADE.pont&&{d:d9(JADE.pont),pres:!!JADE.pont.pres,mL:(JADE.pont.mL||[]).map(t9),mF:(JADE.pont.mF||[]).map(t9)}};}
  if(k==='liste'){const o=[];JADE.root.traverse(function(x){if(!x.visible||!x.isMesh||x.isInstancedMesh)return;const g=x.geometry;const n=(g.index?g.index.count:g.attributes.position.count)/3;if(n>5000)o.push([x.name||(x.material&&x.material.type),Math.round(n/1000)+'k',x.frustumCulled,x.parent===JADE.root?'root':'sous',JADE.porte&&JADE.porte.mF&&JADE.porte.mF.indexOf(x)>=0?'porteF':JADE.porte&&JADE.porte.mL&&JADE.porte.mL.indexOf(x)>=0?'porteL':JADE.pont&&JADE.pont.mF&&JADE.pont.mF.indexOf(x)>=0?'pontF':JADE.pont&&JADE.pont.mL&&JADE.pont.mL.indexOf(x)>=0?'pontL':'']);});return o;}
  if(k==='scene'){const o={};scene.traverse(function(x){if(!x.visible||!(x.isMesh||x.isPoints||x.isLine))return;const g=x.geometry;if(!g)return;const n=(g.index?g.index.count:(g.attributes.position?g.attributes.position.count:0))/3*(x.isInstancedMesh?x.count:1);const kk=(x.material&&x.material.type)+(x.isInstancedMesh?'I':'')+(x.parent===JADE.root?'J':'');o[kk]=(o[kk]||0)+n;});for(const kk in o)o[kk]=Math.round(o[kk]/1000)+'k';return o;}
  if(k==='cout'){const r=renderer.info;r.autoReset=false;r.reset();renderer.render(scene,camera);r.autoReset=true;return [r.render.calls,r.render.triangles];}
  if(k==='coutOmbre'){const r=renderer.info,au=renderer.shadowMap.autoUpdate;r.autoReset=false;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;r.reset();renderer.render(scene,camera);const sans=[r.render.calls,r.render.triangles];renderer.shadowMap.needsUpdate=true;r.reset();renderer.render(scene,camera);const avec=[r.render.calls,r.render.triangles];renderer.shadowMap.autoUpdate=au;r.autoReset=true;const L={};scene.traverse(function(o){if(!o.visible||!o.castShadow||!(o.isMesh))return;const g=o.geometry;const n=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);const kk=(o.name||o.material&&o.material.type||'?')+(o.isInstancedMesh?'I':'')+(o.parent===JADE.root?'J':'');L[kk]=(L[kk]||0)+Math.round(n);});return {passeOmbre:[avec[0]-sans[0],avec[1]-sans[1]],ecran:sans,lanceurs:L};} // (2026-10-14, banc) ce que coûte la passe d'ombre, et qui y jette son ombre // (banc) éteindre un poste pour mesurer ce qu'il coûte
  if(k==='ciel'){skyDome.visible=on;}
  else if(k==='verre'){for(const F of JADE.fam){F.coupeV=!on;if(F.im2){F.im2.visible=on&&F.im.count>0;F.im3.visible=on&&F.im.count>0;}}}
  else if(k==='piliers'){for(const F of JADE.fam){F.coupe=!on;F.im.visible=on&&F.im.count>0;if(F.imB)F.imB.visible=on&&F.im.count>0;if(F.im2){F.im2.visible=on&&F.im.count>0&&!F.coupeV;F.im3.visible=on&&F.im.count>0&&!F.coupeV;}}}
  else if(k==='fins')dbgFin(on);
  else if(k==='nuages'){JADE_NUVOX_M.visible=on;JADE.root.children.forEach(function(o){if(o.material===JADE_NUAGE_M)o.visible=on;});}
  else if(k==='brume'){if(JADE.brume)JADE.brume.visible=on;}
  else if(k==='rayons'||k==='chutes'){const M=k==='rayons'?JADE_RAYON_M:JADE_CHUTE_M;JADE.root.children.forEach(function(o){if(o.material===M)o.visible=on;});}
  else if(k==='esprits'){JADE_ESPRITS.material.visible=on;}
  else if(k==='monuments'){for(const o of JADE.monu||[])o.g.visible=on;} // (banc) la Porte et le Pont (jadeTick les remet à chaque image : éteindre et mesurer dans le même appel)
  else if(k==='coton'){if(typeof COTON!=='undefined'&&COTON.root)COTON.root.visible=on;} // (banc) le coton des nuages
  else if(k==='singes'){JSG.node.visible=on&&!!JSG.cur;} // (banc) la rencontre de singe en cours
  return k+' '+on;};
/* (2026-11-14, optimiseur, banc) LA BANDE 1 (220-750 m) EN VERRE OU EN OPAQUE, dans la MÊME image : 'verre' (les trois passes), 'opaque' (vrO1, réglée),
   'ancien' (vrO, l'opaque d'avant le réglage), 'u' x y z w (JADE_B1U), 'ecart' : l'image rendue (sans post) en verre puis dans le mode courant, l'écart pixel à pixel
   là où elles diffèrent (part des pixels, écart moyen signé par canal, écart absolu moyen) — de quoi régler l'opaque sur le verre sans recharger. */
window.dbgJadeB1=function(k,a,b,c,d){if(!JADE.root)return 'pas de map';const M9=jadeMats();
  const mode=function(m){for(const F of JADE.fam){if(F.b0!==1||F.b1!==1||F.im.material===M9.arb)continue;
    if(m==='verre'){if(!F.im2){const g=F.im.geometry,n=F.im.instanceMatrix.count;F.im2=new THREE.InstancedMesh(g,M9.vrX,n);F.im2.instanceMatrix=F.im.instanceMatrix;F.im2.frustumCulled=false;F.im2.matrixAutoUpdate=false;F.im2.renderOrder=JADE_RO[0];JADE.root.add(F.im2);
        F.im3=new THREE.InstancedMesh(g,M9.vrP,n);F.im3.instanceMatrix=F.im.instanceMatrix;F.im3.frustumCulled=false;F.im3.matrixAutoUpdate=false;F.im3.renderOrder=JADE_RO[1];JADE.root.add(F.im3);}
      F.im.material=M9.vr;F.im.renderOrder=JADE_RO[2];F.coupeV=false;F.im2.count=F.im3.count=F.im.count;F.im2.visible=F.im3.visible=F.im.visible;}
    else{F.im.material=m==='ancien'?M9.vrO:M9.vrO1;F.im.renderOrder=0;F.coupeV=true;if(F.im2)F.im2.visible=F.im3.visible=false;}}
    JADE.b1mode=m;return m;};
  if(k==='verre'||k==='opaque'||k==='ancien')return mode(k);
  if(k==='u'){JADE_B1U.value.set(+a,+b,+c,+(d||0));return JADE_B1U.value.toArray();}
  if(k==='ecart'){const gl=renderer.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight,A=new Uint8Array(W*H*4),B=new Uint8Array(W*H*4),m0=JADE.b1mode||'opaque';
    mode('verre');renderer.render(scene,camera);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,A);mode(m0);renderer.render(scene,camera);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,B);
    let n=0,sr=0,sg=0,sb=0,ab=0,lA=0,lB=0;for(let i=0;i<W*H*4;i+=4){const dr=B[i]-A[i],dg=B[i+1]-A[i+1],db=B[i+2]-A[i+2];if(Math.abs(dr)+Math.abs(dg)+Math.abs(db)<4)continue;n++;sr+=dr;sg+=dg;sb+=db;ab+=Math.abs(dr)+Math.abs(dg)+Math.abs(db);lA+=A[i]+A[i+1]+A[i+2];lB+=B[i]+B[i+1]+B[i+2];}
    return {mode:m0,part:+(n/(W*H)).toFixed(4),moy:n?[+(sr/n).toFixed(1),+(sg/n).toFixed(1),+(sb/n).toFixed(1)]:[0,0,0],abs:n?+(ab/n/3).toFixed(1):0,lumVerre:n?+(lA/n/3).toFixed(1):0,lumMode:n?+(lB/n/3).toFixed(1):0,u:JADE_B1U.value.toArray()};}
  return {mode:JADE.b1mode||(ALLEGE?'opaque':'verre'),u:JADE_B1U.value.toArray()};};
window.dbgTemps=function(n){const gl=renderer.getContext(),px=new Uint8Array(4);n=n||20; // (banc, 2026-10-22) ms d'une image de la scène (sans post), la puce attendue par une lecture d'un pixel : à faire sur une image figée (n'importe quelle map)
  renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const t0=performance.now();for(let i=0;i<n;i++)renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return +((performance.now()-t0)/n).toFixed(2);};
window.dbgAppels=function(n){ // (2026-10-14, banc) QUI fait les appels de dessin d'une image : chaque appel compté par objet (nom, matière, parent) — n = combien en rendre
  const o=renderer.renderBufferDirect,C={};let tot=0,tri=0;
  renderer.renderBufferDirect=function(cam,sc,geo,mat,obj,grp){tot++;const g=geo.index?geo.index.count:(geo.attributes.position?geo.attributes.position.count:0);const t=g/3*(obj.isInstancedMesh?obj.count:1);tri+=t;
    let p=obj.parent,ch=obj.name||'';for(let k=0;k<3&&p&&!ch;k++){ch=p.name||'';p=p.parent;}
    if(!ch&&typeof JADE!=='undefined'&&JADE.fam){for(const F of JADE.fam){if(F.im===obj||F.im2===obj||F.im3===obj||F.imB===obj){ch='jade '+F.b0+'-'+F.b1+(F.im2===obj?' absorption':F.im3===obj?' profondeur':F.imB===obj?' feuillage, le bord':'');break;}}if(!ch&&typeof NUVOX!=='undefined'&&NUVOX.ims&&NUVOX.ims.indexOf(obj)>=0)ch='nuages-cubes';if(!ch&&typeof FIN!=='undefined'&&FIN.fam&&FIN.fam.some(function(F){return F&&F.im===obj;}))ch='cubes-fins';}
    if(obj.isInstancedMesh&&obj.count===0)ch+=' VIDE';
    if(window.__appelsDetail&&obj.parent===scene)ch+=' {'+(geo.type||'')+' ro'+obj.renderOrder+(mat.transparent?' T':'')+(mat.blending===THREE.AdditiveBlending?' add':'')+' '+Object.keys(obj.userData||{}).join(',')+' '+(mat.color?mat.color.getHexString():'')+'}';
    const kk=(mat.type||'?')+(mat.name?':'+mat.name:'')+(obj.isInstancedMesh?'[I]':'')+(ch?' <'+ch+'>':'')+(obj.parent===scene?' (scène)':'');const e=C[kk]||(C[kk]={n:0,tri:0});e.n++;e.tri+=t;
    return o.apply(this,arguments);};
  try{renderer.render(scene,camera);}finally{renderer.renderBufferDirect=o;}
  const L=Object.keys(C).map(function(k){return [C[k].n,Math.round(C[k].tri/1000)+'k',k];}).sort(function(a,b){return b[0]-a[0];});
  return {appels:tot,triangles:Math.round(tri/1000)+'k',liste:L.slice(0,n||40)};};
window.dbgAppelsBrut=function(){ /* (2026-11-07, passe perf 3, P3, banc) CHAQUE appel de dessin d'une image SANS regroupement : objet, ancêtres, géométrie, matière, drapeaux, position — qui se cache derrière les familles sans nom */
  const o=renderer.renderBufferDirect,R=[];
  renderer.renderBufferDirect=function(cam,sc,geo,mat,obj,grp){const ch=[];let p=obj;for(let k=0;k<6&&p;k++){ch.push((p.name||p.type||'?')+(p===scene?'#scène':''));p=p.parent;}
    const t=(geo.index?geo.index.count:(geo.attributes.position?geo.attributes.position.count:0))/3*(obj.isInstancedMesh?obj.count:1),w=obj.getWorldPosition(new THREE.Vector3());
    R.push({o:obj.type+(obj.name?'<'+obj.name+'>':''),ch:ch.join('<'),g:geo.type,m:(mat.type||'?')+(mat.name?':'+mat.name:''),tri:Math.round(t),ro:obj.renderOrder,T:!!mat.transparent,add:mat.blending===THREE.AdditiveBlending,ud:Object.keys(obj.userData||{}).join(','),cs:!!obj.castShadow,rs:!!obj.receiveShadow,vc:!!mat.vertexColors,map:!!mat.map,fog:mat.fog,pos:[w.x|0,w.y|0,w.z|0],id:obj.id,col:mat.color?mat.color.getHexString():null,dep:!!mat.isMeshDepthMaterial,inst:!!obj.isInstancedMesh,gp:geo.parameters?JSON.stringify(geo.parameters):null,tx:mat.map?((mat.map.image&&mat.map.image.width)||0)+'x'+((mat.map.image&&mat.map.image.height)||0):null,sc:[+obj.scale.x.toFixed(2),+obj.scale.y.toFixed(2),+obj.scale.z.toFixed(2)],cnt:obj.isInstancedMesh?obj.count:null,fc:obj.frustumCulled,br:geo.boundingSphere?+geo.boundingSphere.radius.toFixed(1):null});
    return o.apply(this,arguments);};
  try{renderer.render(scene,camera);}finally{renderer.renderBufferDirect=o;}
  return R;};
window.dbgImgEmpreinte=function(){ /* (2026-11-07, passe perf 3, P3, banc) L'IMAGE FINALE telle que la boucle la dessine (composer ou scène), relue pixel par pixel dans la MÊME tâche : empreinte FNV-1a de tous les octets + celle de la passe d'ombre seule. Deux appels de suite dans le même état doivent rendre la même chose (témoin de déterminisme). */
  const gl=renderer.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight;if(POST_ON&&composer)composer.render();else renderer.render(scene,camera);
  const px=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px);let h=0x811c9dc5;for(let i=0;i<px.length;i++){h^=px[i];h=Math.imul(h,16777619);}
  const sm=sun&&sun.shadow&&sun.shadow.map&&sun.shadow.map.texture?sun.shadow.map:null;let hs=null;if(sm){const w=sm.width,hh=sm.height,sp=new Uint8Array(w*hh*4);try{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);const tx=renderer.properties.get(sm.texture).__webglTexture;gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tx,0);gl.readPixels(0,0,w,hh,gl.RGBA,gl.UNSIGNED_BYTE,sp);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);let g=0x811c9dc5;for(let i=0;i<sp.length;i++){g^=sp[i];g=Math.imul(g,16777619);}hs=(g>>>0).toString(16);}catch(e){hs='err '+e.message;}}
  (dbgImgEmpreinte.px=dbgImgEmpreinte.px||[]).push(px);if(dbgImgEmpreinte.px.length>4)dbgImgEmpreinte.px.shift();
  return {w:W,h:H,img:(h>>>0).toString(16),ombre:hs};};
window.dbgImgDiff=function(i,j){ /* (banc P3) les deux dernières lectures i et j (0 = la plus ancienne gardée) : nombre de pixels qui diffèrent, plus grand écart d'un canal, premier pixel différent */
  const P=dbgImgEmpreinte.px,a=P[i],b=P[j];let n=0,mx=0,f=-1;for(let k=0;k<a.length;k+=4){const d=Math.max(Math.abs(a[k]-b[k]),Math.abs(a[k+1]-b[k+1]),Math.abs(a[k+2]-b[k+2]));if(d){n++;if(d>mx)mx=d;if(f<0)f=k/4;}}return {n:n,max:mx,premier:f};};
window.dbgChamp=function(){ /* (2026-11-07, passe perf 3, P3, banc) LE CHAMP : pour chaque appel de dessin de la scène, les triangles DESSINÉS contre ceux qui sont DANS le champ de la caméra (maillage : sa sphère coupe le tronc ; instancié : chaque instance dont le centre, élargi du rayon de la géométrie, est dans le tronc) et, pour un instancié, combien d'instances sont DERRIÈRE la caméra. Rend les familles (nom ou matière) triées par triangles gaspillés. */
  const fr=new THREE.Frustum(),m4=new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);fr.setFromProjectionMatrix(m4);
  const e=camera.matrixWorld.elements,fx=-e[8],fy=-e[9],fz=-e[10],px=e[12],py=e[13],pz=e[14],o=renderer.renderBufferDirect,F={},sp=new THREE.Sphere(),v=new THREE.Vector3(),M=new THREE.Matrix4();let tot=0,dans=0,ap=0,derT=0,loinT=0;const BIN=[500,1000,2000,3500,1e9],PB=[0,0,0,0,0],bin=function(pr,t){let b=0;while(pr>BIN[b])b++;PB[b]+=t;};const FG=scene.fog&&scene.fog.isFog?scene.fog.far:Infinity;
  renderer.renderBufferDirect=function(cam,sc,geo,mat,obj,grp){ap++;const tpi=(geo.index?geo.index.count:(geo.attributes.position?geo.attributes.position.count:0))/3;let dr=tpi,di=tpi,der=0,n=1;
    if(obj.isInstancedMesh){n=obj.count;dr=tpi*n;di=0;const R=geo.boundingSphere?geo.boundingSphere.radius:1,A=obj.instanceMatrix.array,sx=obj.matrixWorld;
      for(let i=0;i<n;i++){M.fromArray(A,i*16);v.setFromMatrixPosition(M).applyMatrix4(sx);const sc9=Math.max(M.getMaxScaleOnAxis(),1e-6);sp.center.copy(v);sp.radius=R*sc9;if(fr.intersectsSphere(sp)){di+=tpi;bin((v.x-px)*fx+(v.y-py)*fy+(v.z-pz)*fz,tpi);}const pr=(v.x-px)*fx+(v.y-py)*fy+(v.z-pz)*fz;if(pr<-sp.radius){der++;derT+=tpi;}else if(pr-sp.radius>FG)loinT+=tpi;}}
    else{if(geo.boundingSphere===null)geo.computeBoundingSphere();if(geo.boundingSphere){sp.copy(geo.boundingSphere).applyMatrix4(obj.matrixWorld);di=fr.intersectsSphere(sp)?tpi:0;if(di)bin(Math.max(0,(sp.center.x-px)*fx+(sp.center.y-py)*fy+(sp.center.z-pz)*fz-sp.radius),tpi);const pr=(sp.center.x-px)*fx+(sp.center.y-py)*fy+(sp.center.z-pz)*fz;if(pr<-sp.radius){der=1;derT+=tpi;}else if(pr-sp.radius>FG)loinT+=tpi;}}
    tot+=dr;dans+=di;const k=(obj.name||(obj.parent&&obj.parent.name)||'')+' | '+(mat.type||'?')+(mat.name?':'+mat.name:'')+(obj.isInstancedMesh?'[I]':'');const q=F[k]||(F[k]={n:0,dr:0,di:0,der:0,fc:obj.frustumCulled});q.n++;q.dr+=dr;q.di+=di;q.der+=der;
    return o.apply(this,arguments);};
  try{renderer.render(scene,camera);}finally{renderer.renderBufferDirect=o;}
  return {appels:ap,dessines:Math.round(tot),dansLeChamp:Math.round(dans),derriere:Math.round(derT),auDelaDuBrouillard:Math.round(loinT),parDistance:PB.map(Math.round),brouillard:FG,fam:Object.keys(F).map(function(k){const q=F[k];return {k:k,n:q.n,dr:Math.round(q.dr),di:Math.round(q.di),gaspi:Math.round(q.dr-q.di),derriere:q.der,fc:q.fc};}).sort(function(a,b){return b.gaspi-a.gaspi;}).slice(0,25)};};
window.dbgOmbre=function(){ /* (2026-11-07, passe perf 3, P3, banc) LA PASSE D'OMBRE SEULE : une image rendue avec la carte d'ombre forcée ; seuls les appels à matière de profondeur (la passe d'ombre) sont relevés : triangles et appels par famille, et par DISTANCE à la caisse (≤ 50 · 50-150 · 150-500 · 500+ m) du centre de l'objet (instancié : de chaque instance) */
  const o=renderer.renderBufferDirect,F={},B=[0,0,0,0],BC=[0,0,0,0],c0=carGroup.getWorldPosition(new THREE.Vector3()),v=new THREE.Vector3(),M=new THREE.Matrix4(),sp=new THREE.Sphere();let ap=0,tri=0,tot=0,totT=0;
  const bn=function(d){return d<=50?0:d<=150?1:d<=500?2:3;};
  renderer.renderBufferDirect=function(cam,sc,geo,mat,obj,grp){
    if(mat&&mat.isMeshDepthMaterial){const tpi=(geo.index?geo.index.count:(geo.attributes.position?geo.attributes.position.count:0))/3;ap++;let t=tpi;
      if(obj.isInstancedMesh){t=tpi*obj.count;const A=obj.instanceMatrix.array;for(let i=0;i<obj.count;i++){v.set(A[i*16+12],A[i*16+13],A[i*16+14]).applyMatrix4(obj.matrixWorld);const b=bn(v.distanceTo(c0));B[b]+=tpi;}}
      else{if(!geo.boundingSphere)geo.computeBoundingSphere();sp.copy(geo.boundingSphere).applyMatrix4(obj.matrixWorld);const b=bn(Math.max(0,sp.center.distanceTo(c0)-sp.radius));B[b]+=tpi;BC[b]++;}
      tri+=t;const k=(obj.name||(obj.parent&&obj.parent.name)||obj.type)+(obj.isInstancedMesh?'[I]':'')+(obj.frustumCulled?'':' fc=0');const q=F[k]||(F[k]={n:0,t:0});q.n++;q.t+=t;}
    return o.apply(this,arguments);};
  const sa=renderer.shadowMap.autoUpdate;renderer.shadowMap.needsUpdate=true;
  try{renderer.render(scene,camera);}finally{renderer.renderBufferDirect=o;renderer.shadowMap.autoUpdate=sa;}
  return {appels:ap,triangles:Math.round(tri),parDistance:B.map(Math.round),maillagesParDistance:BC,fam:Object.keys(F).map(function(k){return {k:k,n:F[k].n,t:Math.round(F[k].t)};}).sort(function(a,b){return b.t-a.t;}).slice(0,12)};};
window.dbgRemplissage=function(){ /* (2026-11-07, passe perf 3, P3, banc) LE REMPLISSAGE D'UNE IMAGE : chaque passe (appel à renderer.render du compositeur : scène, ciel, halo à ses échelles, écran) avec la taille de sa cible, en multiples de l'écran ; la passe d'ombre (carte²) ; et pour la scène les objets TRANSPARENTS dessinés avec une estimation de leur surface à l'écran (disque de la sphère englobante projetée, plafonné à un écran, par instance pour les instanciés) : pixels écrits ≈ somme, recouvrement compris */
  const rr=renderer.render,rb=renderer.renderBufferDirect,cv=renderer.domElement,W=cv.width,H=cv.height,SC=W*H,P=[],V=new THREE.Vector3(),sp=new THREE.Sphere(),e5=camera.projectionMatrix.elements[5],e0=camera.projectionMatrix.elements[0];let cur=null;
  const PV=new THREE.Matrix4(),Q=[new THREE.Vector4(),new THREE.Vector4(),new THREE.Vector4()];const triAire=function(obj,geo,mat){const pa=geo.attributes.position;if(!pa||pa.isInterleavedBufferAttribute)return -1;const ix=geo.index,nT=(ix?ix.count:pa.count)/3;if(nT>40000)return -1;PV.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(obj.matrixWorld);let t=0,z=0;const dbl=mat.side===THREE.DoubleSide,hx=W/2,hy=H/2,ca=mat.vertexColors?geo.attributes.color:null,add=mat.blending===THREE.AdditiveBlending,lim=geo.drawRange.count===Infinity?nT:Math.min(nT,geo.drawRange.count/3);const clip=function(poly,e){/* Sutherland-Hodgman contre un côté du rectangle écran */const out=[];for(let k=0;k<poly.length;k++){const a=poly[k],b=poly[(k+1)%poly.length],da=e(a),db=e(b);if(da>=0)out.push(a);if((da>=0)!==(db>=0)){const u=da/(da-db);out.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]);}}return out;};for(let f=0;f<lim;f++){let ok=true;for(let j=0;j<3;j++){const v=ix?ix.getX(f*3+j):f*3+j;Q[j].set(pa.getX(v),pa.getY(v),pa.getZ(v),1).applyMatrix4(PV);if(Q[j].w<.1){ok=false;break;}}if(!ok)continue;const x0=Q[0].x/Q[0].w*hx,y0=Q[0].y/Q[0].w*hy,x1=Q[1].x/Q[1].w*hx,y1=Q[1].y/Q[1].w*hy,x2=Q[2].x/Q[2].w*hx,y2=Q[2].y/Q[2].w*hy,ar=((x1-x0)*(y2-y0)-(x2-x0)*(y1-y0))/2;if(!dbl&&ar<=0)continue;const mnx=Math.min(x0,x1,x2),mxx=Math.max(x0,x1,x2),mny=Math.min(y0,y1,y2),mxy=Math.max(y0,y1,y2);if(mxx<-hx||mnx>hx||mxy<-hy||mny>hy)continue;let P2=[[x0,y0],[x1,y1],[x2,y2]];P2=clip(P2,function(p){return p[0]+hx;});if(P2.length)P2=clip(P2,function(p){return hx-p[0];});if(P2.length)P2=clip(P2,function(p){return p[1]+hy;});if(P2.length)P2=clip(P2,function(p){return hy-p[1];});if(P2.length<3)continue;let A=0;for(let k=0;k<P2.length;k++){const a=P2[k],b=P2[(k+1)%P2.length];A+=a[0]*b[1]-b[0]*a[1];}A=Math.abs(A)/2;t+=A;if(ca&&add){let mx=0;for(let j=0;j<3;j++){const v=ix?ix.getX(f*3+j):f*3+j;mx=Math.max(mx,ca.getX(v),ca.getY(v),ca.getZ(v));}if(mx<1/255)z+=A;}}triAire.zero=z;return t;};
  const aire=function(c,R){V.copy(c).applyMatrix4(camera.matrixWorldInverse);const d=-V.z;if(d<-R)return 0;const dd=Math.max(d,.5),rpx=R*e5/dd*(H/2),cx=V.x*e0/dd*(W/2),cy=V.y*e5/dd*(H/2),ow=Math.min(cx+rpx,W/2)-Math.max(cx-rpx,-W/2),oh=Math.min(cy+rpx,H/2)-Math.max(cy-rpx,-H/2);if(ow<=0||oh<=0)return 0;return ow*oh*Math.PI/4;}; /* disque de la sphère projetée, recoupé au rectangle écran (carré de côté 2r × π/4) */
  renderer.render=function(sc,cam){const t=renderer.getRenderTarget(),e={w:t?t.width:W,h:t?t.height:H,main:sc===scene,tri:0,calls:0,ombreTri:0,T:{},aireT:0,nT:0,cible:t?'rt':'ecran'};P.push(e);const pv=cur;cur=e;try{return rr.apply(this,arguments);}finally{cur=pv;}};
  renderer.renderBufferDirect=function(cam,sc,geo,mat,obj,grp){if(cur){const tpi=(geo.index?geo.index.count:(geo.attributes.position?geo.attributes.position.count:0))/3,n=obj.isInstancedMesh?obj.count:1;
    if(mat.isMeshDepthMaterial){cur.ombreTri+=tpi*n;}else{cur.calls++;cur.tri+=tpi*n;
      if(cur.main&&mat.transparent){let a=0;if(obj.isInstancedMesh){if(!geo.boundingSphere)geo.computeBoundingSphere();const A=obj.instanceMatrix.array,M=new THREE.Matrix4();for(let i=0;i<n;i++){M.fromArray(A,i*16);M.premultiply(obj.matrixWorld);V.copy(geo.boundingSphere.center).applyMatrix4(M);a+=aire(V.clone(),geo.boundingSphere.radius*M.getMaxScaleOnAxis());}}
        else if(obj.isSprite){obj.getWorldPosition(sp.center);a=aire(sp.center,Math.max(obj.scale.x,obj.scale.y)*.5);}
        else if(obj.isPoints){a=0;}
        else{try{triAire.zero=0;a=triAire(obj,geo,mat);cur.zeroT=(cur.zeroT||0)+triAire.zero/SC;}catch(e9){a=-1;}if(a<0){if(!geo.boundingSphere)geo.computeBoundingSphere();sp.copy(geo.boundingSphere).applyMatrix4(obj.matrixWorld);a=aire(sp.center,sp.radius);}}
        if(!isFinite(a))a=0;const k=(obj.name||(obj.parent&&obj.parent.name)||obj.type)+(obj.isInstancedMesh?'[I]':'')+' | '+mat.type+(mat.blending===THREE.AdditiveBlending?' add':'');const q=cur.T[k]||(cur.T[k]={n:0,a:0});q.n++;q.a+=a/SC;cur.aireT+=a/SC;cur.nT++;}}}
    return rb.apply(this,arguments);};
  const sa=renderer.shadowMap.autoUpdate,sn=renderer.shadowMap.needsUpdate;renderer.shadowMap.needsUpdate=true;
  try{if(POST_ON&&composer)composer.render();else renderer.render(scene,camera);if(!P.some(function(e){return e.main&&e.calls>0;})){const e={w:W,h:H,main:true,tri:0,calls:0,ombreTri:0,T:{},aireT:0,nT:0,cible:'direct'};P.push(e);cur=e;try{rr.call(renderer,scene,camera);}finally{cur=null;}}}
  finally{renderer.render=rr;renderer.renderBufferDirect=rb;renderer.shadowMap.autoUpdate=sa;}
  const mp=renderer.shadowMap.enabled?sun.shadow.mapSize.x:0;
  return {ecran:[W,H],mpx:+(SC/1e6).toFixed(2),ombre:{carte:mp,ecrans:+(mp*mp/SC).toFixed(2)},passes:P.map(function(e){return {w:e.w,h:e.h,ecrans:+(e.w*e.h/SC).toFixed(2),scene:e.main,cible:e.cible,appels:e.calls,tri:Math.round(e.tri),ombreTri:Math.round(e.ombreTri),transparents:e.nT,aireTransparents:+e.aireT.toFixed(2),aireCouleurNulle:+(e.zeroT||0).toFixed(2)};}),
    transp:(function(){const m=P.filter(function(e){return e.main&&e.calls>0;})[0];if(!m)return [];return Object.keys(m.T).map(function(k){return {k:k,n:m.T[k].n,ecrans:+m.T[k].a.toFixed(2)};}).sort(function(a,b){return b.ecrans-a.ecrans;}).slice(0,12);})()};};
window.dbgJadeRegle=function(){if(!JADE.root)return null;const ds=L/(NP-1),st=Math.max(1,Math.round(5/ds)),V9=new THREE.Vector3();let n=0,t=0;const ex=[]; /* (2026-10-20, banc) LA RÈGLE D'OR : aucun pilier ni rocher sur la route — la caisse tous les 5 m, à 3 places de la largeur, à 0,5 et 3 m */
  for(let i=0;i<NP;i+=st)for(const f of [-.9,0,.9])for(const h of [.5,3]){V9.copy(pts[i]).addScaledVector(B[i],f*ROAD_HALF).addScaledVector(Nn[i],h);t++;if(jadeHeurt(V9)){n++;if(ex.length<6)ex.push([Math.round(i*ds),f,h]);}}
  return {essais:t,heurts:n,ex:ex};};
/* ===== L'AUDIT DE LA VALLÉE (2026-11-07, Sacha : « génération aléatoire parfaite ») =====
   (banc, lecture seule) `dbgJadeAudit()` relit la vallée bâtie contre le COULOIR de conduite (demi-largeur + 1 m, de 0,3 à 7 m au-dessus de la dalle) :
   · couloir : la caisse tous les 2 m, à 5 places de la largeur et 5 hauteurs, contre les cubes des montagnes, des rochers, de la Porte et du Pont (`jadeHeurt` sans
     son pied de 1,4 m) — `frole` : les mêmes essais à 1 à 3 m au-delà du bord ;
   · arbres, lianes, cristaux (`JADE.audit`) : leur panneau (largeur aJ.x, hauteur aJ.y, vers le bas pour une liane) contre le couloir, et leur PIED (la case
     sous un arbre, au-dessus d'une liane : pleine dans sa montagne, sinon il flotte) ; cascades : leur nappe (le chemin du shader) contre le couloir ;
   · l'eau : la dalle au plus bas au-dessus de la mer (`eauMin`) ; les monuments : l'écart de la route au milieu de la Porte et du Pont ;
   · `emp` : une empreinte des montagnes posées (le déterminisme : même graine, même empreinte). */
window.dbgJadeAudit=function(){if(!JADE.root||!JADE.col)return null;
  const ds=L/(NP-1),C=JADE.col,V=new THREE.Vector3(),demi=ROAD_HALF,o={};
  const cube=function(p){const a=C.g.get(Math.floor(p.x/C.CG)*100003+Math.floor(p.z/C.CG));
    if(a)for(let j=0;j<a.length;j++){const q=C.P[a[j]];if(p.y<q[3]-1||p.y>q[4]+1)continue;const dx=p.x-q[0],dz=p.z-q[1];if(dx*dx+dz*dz>(q[2]+1)*(q[2]+1))continue;
      if(jadePilierDans(q,p.x,p.y,p.z))return jadeRocher(q[5])?'rocher':'montagne';}
    if(JADE.porte&&jadeDansGrille(JADE.porte,p))return 'porte';if(JADE.pont&&jadeDansGrille(JADE.pont,p))return 'pont';return null;};
  const st=Math.max(1,Math.round(2/ds)),hits=[],fro=[];let nH=0,nF=0;
  for(let i=Math.round(40/ds);i<NP;i+=st){
    for(const f of [-1,-.5,0,.5,1])for(const h of [.3,1.5,3,5,7]){V.copy(pts[i]).addScaledVector(B[i],f*(demi+1)).addScaledVector(Nn[i],h);const k=cube(V);if(k){nH++;if(hits.length<12)hits.push([Math.round(i*ds),f,h,k]);}}
    for(const f of [-1,1])for(const e of [1,2,3])for(const h of [.3,1.5,3,5]){V.copy(pts[i]).addScaledVector(B[i],f*(demi+1+e)).addScaledVector(Nn[i],h);const k=cube(V);if(k){nF++;if(fro.length<12)fro.push([Math.round(i*ds),f*(demi+1+e),h,k]);break;}}}
  o.couloir={heurts:nH,ex:hits};o.frole={n:nF,ex:fro};
  /* la grille de la route (cases de 40 m), pour les panneaux */
  /* (2026-11-14) LE COULOIR DANS LE REPÈRE DE LA DALLE (T, B, Nn). Avant : des hauteurs VERTICALES (p.y + 0,3 à p.y + 7) — dans un demi-tonneau le couloir part de côté, et le
     test annonçait des lianes dans le couloir qui n'y étaient pas (18, 3, 43, 53 et 11 sur cinq vallées ; 0 dans le repère de la dalle). Un panneau = un cylindre vertical
     de rayon r : son axe et 8 points de son bord, tous les 2 m de haut. */
  const K=40,gr=new Map(),loT=Math.max(2,ds*.6);for(let i=0;i<NP;i++){if(i*ds<40)continue;const p=pts[i],k=Math.floor(p.x/K)*100003+Math.floor(p.z/K);let a=gr.get(k);if(!a)gr.set(k,a=[]);a.push(i);}
  const dansC=function(x,y,z){const bx=Math.floor(x/K),bz=Math.floor(z/K);
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const c=gr.get((bx+a)*100003+bz+b);if(!c)continue;
      for(const i of c){const p=pts[i],dx=x-p.x,dy=y-p.y,dz=z-p.z,lo=dx*T[i].x+dy*T[i].y+dz*T[i].z;if(lo>loT||lo<-loT)continue;const la=dx*B[i].x+dy*B[i].y+dz*B[i].z;if(la>demi+1||la<-demi-1)continue;
        const h=dx*Nn[i].x+dy*Nn[i].y+dz*Nn[i].z;if(h<.3||h>7)continue;return Math.round(i*ds);}}return -1;};
  const coupe=function(x,z,r,y0,y1){for(let y=y0;y<=y1;y+=2){let s9=dansC(x,y,z);for(let k=0;k<8&&s9<0;k++)s9=dansC(x+Math.cos(k*.7854)*r,y,z+Math.sin(k*.7854)*r);if(s9>=0)return s9;}return -1;};
  const A=JADE.audit||{arb:[],cri:[],chu:[]},pan=[],flo=[];let nP=0,nFl=0;
  for(const [nom,L9] of [['arbre',A.arb],['cristal',A.cri]])for(const a of L9){const w=a.j[0],h=a.j[1],lia=h<0,y0=lia?a.y+h:a.y,y1=lia?a.y:a.y+h*1.1;
    const s9=coupe(a.x,a.z,w*.5,y0,y1);if(s9>=0){nP++;if(pan.length<12)pan.push([lia?'liane':nom,s9,Math.round(a.x),Math.round(a.y),Math.round(a.z),+w.toFixed(1),+h.toFixed(1)]);}
    if(a.pq){const q=a.pq,yy=lia?a.y+VX*.5:a.y-VX*.5;if(!jadePilierDans(q,a.x,yy,a.z)){nFl++;if(flo.length<8)flo.push([lia?'liane':nom,Math.round(a.x),Math.round(a.y),Math.round(a.z)]);}}}
  const cas=[];for(const c of A.chu){for(let t=0,dt9=Math.min(.05,5/Math.max(1,c[6]));t<=1;t+=dt9){ /* (2026-11-14) un point tous les 5 m de chute (avant : 20 points, jusqu'à 35 m entre deux) */const x=c[0]+c[3]*(c[5]*.4+t*t*c[6]*.07),z=c[2]+c[4]*(c[5]*.4+t*t*c[6]*.07),y=c[1]-t*c[6];
      const s9=coupe(x,z,c[5]*(.5+t*1.4)*.5,y-2,y+2);if(s9>=0){cas.push([s9,Math.round(x),Math.round(y),Math.round(z)]);break;}}}
  o.panneaux={n:nP,ex:pan};o.flottants={n:nFl,ex:flo};o.cascades={n:cas.length,ex:cas.slice(0,6)};
  let eMin=1e9,sMin=0,sous=0;for(let i=0;i<NP;i+=2){const d=pts[i].y-JADE.eauY;if(d<eMin){eMin=d;sMin=i*ds;}if(d<1.5)sous++;}
  o.eau={eauY:Math.round(JADE.eauY),eauMin:+eMin.toFixed(1),s:Math.round(sMin),sous:sous*2,ras:JADE.ras||null};
  const ecart=function(M){if(!M)return null;let mx=0,dy=0;const n=Math.round((M.D/2+40)/ds);for(let i=Math.max(0,M.i-n);i<=Math.min(NP-1,M.i+n);i++){const p=pts[i],dx=p.x-M.c.x,dz=p.z-M.c.z;mx=Math.max(mx,Math.abs(dx*M.b.x+dz*M.b.z));dy=Math.max(dy,Math.abs(p.y-M.c.y));}return {s:Math.round(M.i*ds),lat:+mx.toFixed(1),dy:+dy.toFixed(1)};};
  o.porte=JADE.porte?ecart(JADE.porte):'absente';o.pont=JADE.pont?ecart(JADE.pont):'absent';
  let h=0x811c9dc5;const mx=function(x){h=Math.imul(h^(Math.round(x*10)|0),16777619);};for(const q of C.P){mx(q[0]);mx(q[1]);mx(q[3]);mx(q[5]);mx(q[6]);}mx(A.arb.length);mx(A.cri.length);
  /* le témoin (l'audit voit-il les cubes ?) : le cœur de chaque montagne, aux 3/5 de sa hauteur, doit être plein ; et l'approche la plus courte (m) d'une montagne posée à hauteur de route — son cercle englobant, pas ses cubes */
  {let n=0,ok=0,dm=1e9,sm=0;for(const q of C.P){const T9=JADE.geos.p[q[5]];n++;
     if(T9.coeur){V.set(T9.coeur[0]+.5,T9.coeur[1]+.5,T9.coeur[2]+.5).applyMatrix4(jadeMatPilier(q,0));if(jadePilierDans(q,V.x,V.y,V.z))ok++;} /* (2026-11-14, LES FORMES) une case pleine CONNUE du gabarit, portée par la matrice de l'instance : le centre d'une arche est vide — et la matrice du dessin et le test des chocs se contrôlent l'un l'autre */
     else if(jadePilierDans(q,q[0],q[3]+T9.H*VX*.6,q[1]))ok++;}
   for(let i=0;i<NP;i+=4){const p=pts[i];for(const q of C.P){if(p.y+7<q[3]||p.y>q[4])continue;const d=Math.hypot(p.x-q[0],p.z-q[1])-q[2];if(d<dm){dm=d;sm=i*ds;}}}
   o.temoin={montagnes:n,coeursPleins:ok,approche:Math.round(dm),s:Math.round(sm),porte:!!JADE.porte,pont:!!JADE.pont};}
  o.emp=(h>>>0).toString(16);o.n=JADE.n&&{montagnes:JADE.n.montagnes,rochers:JADE.n.rochers,arbres:JADE.n.arbres,cristaux:JADE.n.cristaux,cascades:JADE.n.cascades,ms:JADE.n.ms};o.mods=JADE.mk;o.deco=JADE.deco;o.bank=JADE.bankMax;
  return o;};
window.dbgJadeRefaire=function(){ /* (2026-11-05, B2, banc) la MÊME vallée rebâtie sans la carte rangée : la Porte gardée doit se reposer à l'identique — renvoie les ms, les reprises et une empreinte (porte, montagnes) */
  if(!JADE.root||!JADE.cle)return 'pas de map';const sd=+JADE.cle.split(':')[0],cle0=JADE.cle,t=performance.now(),n0=JADE_PORTE_C.reprises;
  const emp=function(){let h=0x811c9dc5,tri=0;const mx=function(x){h=Math.imul(h^(x*1000|0),16777619);};
    for(const o of JADE.monu||[]){const g=o.L&&o.L[0].geometry;if(!g)continue;tri+=g.index.count/3;mx(g.index.count);const P=g.attributes.position.array;for(let i=0;i<P.length;i+=997)mx(P[i]);}
    for(const q of (JADE.col&&JADE.col.P)||[])for(let i=0;i<9;i++)mx(+q[i]||0);return [tri,(h>>>0).toString(16),(JADE.col&&JADE.col.P||[]).length];};
  const e0=emp();jadeRange();jadeEtatVide();jadeOublie();buildJade(sd);const e1=emp();
  return {ms:Math.round(performance.now()-t),reprises:JADE_PORTE_C.reprises-n0,memeCle:JADE.cle===cle0,avant:e0,apres:e1,egal:e0.join()===e1.join()};};
window.dbgJade=function(){let tri=0;for(const F of JADE.fam)tri+=F.im.count*F.tri;
  let triF=0;for(const FF of FIN.fam)if(FF)triF+=FF.im.count*FF.tri;
  return Object.assign({},JADE.n,{deco:JADE.deco||null,mods:JADE.mk||null,bank:JADE.bankMax||0,fins:FIN.dans.size,triFins:Math.round(triF),finPrets:JADE.geos?JADE.geos.p.filter(function(T9){return T9.fin;}).length+'/'+JADE.geos.p.length:0,finMs:JADE.geos&&JADE.geos.p.map(function(T9){return T9.finMs||0;}),triFinGab:JADE.geos&&JADE.geos.p.map(function(T9){return T9.fin?T9.fin.index.count/3:0;}),triangles:Math.round(tri+triF)+(JADE.porte?JADE.porte.tri:0)+(JADE.pont?JADE.pont.tri:0),porteFin:JADE.porte&&JADE.porte.triF,nuTri:JADE.nuTri,msPorte:JADE.msPorte,tPorte:JADE.tPorte,msPont:JADE.msPont,pontFin:JADE.pont&&JADE.pont.triF,appels:JADE.fam.filter(function(F){return F.im.count>0;}).length,
    tri:{ms:JT.n?+(JT.ms/JT.n).toFixed(3):0,envois:JT.up},garde:{reprises:JADE_GARDE.reprises,msReprise:JADE_GARDE.ms,rangee:!!JADE_GARDE.m},porteGardee:{reprises:JADE_PORTE_C.reprises,ms:JADE_PORTE_C.ms,cle:JADE_PORTE_C.cle},grues:GRUE.L.length,balade:BALADE,niveau:LVL.cur&&LVL.cur.id,err:window.__jadeErr?String(window.__jadeErr):null});};
window.dbgJadeAller=function(k,d){if(typeof k==='number'){if(!started||gameOver)return 'non';if(paused)togglePause();s=Math.max(0,Math.min(L-40,k));lat=0;psi=0;prevTvalid=false;mode='drive';return Math.round(s);} // (v14) un nombre : la caisse à s m
  const P=k==='pont'?JADE.pont:JADE.porte;if(!P||!started||gameOver)return 'non';if(paused)togglePause(); // (dev) la caisse d m avant un monument, sur la route
  s=Math.max(0,P.i/(NP-1)*L-(d||350));lat=0;psi=0;prevTvalid=false;mode='drive';return Math.round(s);};
// `dbgJadeVue(k,d,h)` (dev) : MODE PHOTO — 'route' (derrière la caisse, haut), 'porte', 'pont', 'haut' (vue plongeante), 'loin'
window.dbgJadeVue=function(k,d,h,cap){if(!JADE.root)return 'pas de map';
  if(started&&!gameOver&&!paused)togglePause();JADE.photo=true;
  const C=new THREE.Vector3(),V=new THREE.Vector3();
  if(k&&typeof k==='object'&&k.p){C.fromArray(k.p);V.fromArray(k.c);if(k.fov){camera.fov=k.fov;camera.updateProjectionMatrix();}} /* (2026-10-20, banc) un cadrage donné : {p, c, fov} (les photos du décor au hasard) */
  else if((k==='porte'&&JADE.porte)||(k==='pont'&&JADE.pont)){const P=k==='porte'?JADE.porte:JADE.pont,sP=P.i/(NP-1)*L; // depuis la ROUTE, d m avant le monument
    frameAt(Math.max(0,sP-(d||600)),F);C.copy(F.p).addScaledVector(F.n,h||12);V.copy(P.c);V.y+=k==='porte'?110:90;}
  else if(k==='grue'&&GRUE.L.length){const g=GRUE.L[0].g.position;V.copy(g);C.copy(g).addScaledVector(GRUE.L[0].v.clone().normalize(),-(d||120));C.y+=(h||25);}
  else if(k==='pres'&&JADE.col){frameAt(Math.min(L-10,s),F);const o9=F.p;let bq=null,bd=1e9;for(const q of JADE.col.P){if(jadeRocher(q[5]))continue;const e=Math.hypot(q[0]-o9.x,q[1]-o9.z)-q[2];if(e<bd&&o9.y>q[3]+20&&o9.y<q[4]-10){bd=e;bq=q;}} // (dev) la montagne la plus proche de la route, de près
    if(bq){const a9=(cap||0)+Math.atan2(o9.z-bq[1],o9.x-bq[0]);C.set(bq[0]+Math.cos(a9)*(bq[2]+(d||40)),o9.y+(h||0),bq[1]+Math.sin(a9)*(bq[2]+(d||40)));V.set(bq[0],C.y-(h||0)*.3,bq[1]);}}
  else if(k==='bord'){frameAt(Math.min(L-10,s+(d||0)),F);C.copy(F.p).addScaledVector(F.b,ROAD_HALF+(cap||6)).addScaledVector(F.n,h||3).addScaledVector(F.t,-6);V.copy(F.p).addScaledVector(F.b,ROAD_HALF-2).addScaledVector(F.t,30);} // (dev) le BORD de la route, de côté
  else if(k==='haut'){C.copy(carGroup.position);C.y+=(h||260);V.copy(carGroup.position).addScaledVector(new THREE.Vector3(Math.sin(cap||0),0,Math.cos(cap||0)),600);}
  else if(k==='loin'){C.copy(carGroup.position);C.y+=(h||30);V.copy(carGroup.position).addScaledVector(new THREE.Vector3(Math.sin(cap||0),0,Math.cos(cap||0)),1000);V.y+=(d||0);}
  else{frameAt(Math.min(L-10,s+(d||0)),F);C.copy(F.p).addScaledVector(F.t,-18).addScaledVector(F.n,(h||8));V.copy(F.p).addScaledVector(F.t,120);}
  camera.position.copy(C);camera.up.set(0,1,0);camera.lookAt(V);camera.updateMatrixWorld();skyDome.position.copy(camera.position);skyU.uCam.value.copy(camera.position);
  if(acesPass)acesPass.uniforms.uSpeed.value=0;if(POST_ON&&composer)composer.render();else renderer.render(scene,camera);return {cam:C.toArray().map(Math.round)};};
