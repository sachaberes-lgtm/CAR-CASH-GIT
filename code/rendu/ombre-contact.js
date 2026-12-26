/* ===== L'OMBRE DE CONTACT (25/12/2026, VU : la présentation du Survivant, ville sous l'orage ; la demande : « les plus beaux graphismes possibles ») =====
   Une caisse n'avait que l'ombre du soleil. La nuit, sous l'orage, dans les grottes et les tunnels il n'y en a pas : elle semblait flotter au-dessus du bitume, les rivaux surtout, vus de côté sur
   la grille. Ici, une tache douce et sombre sous chaque caisse posée : plus dense sous le châssis, fondue au bord, effacée en 0,1 s dès qu'elle quitte la route, et au loin (70 à 130 m).
   UN maillage instancié pour tout le monde (la mienne et les sept autres) : un appel de dessin, 18 triangles au plus, un programme préparé au chargement. Elle suit la caisse là où elle est
   dessinée (posée juste avant le rendu, comme les flammes de multi-trainees.js), dans le plan de la route, loopings et tunnels compris. `?sans=contact` = avant ; `dbgContact()`. */
const CONTACT={on:!/[?&]sans=([^&]*,)?contact(,|&|$)/.test(location.search),m:null,n:0,f:.8,t:0,moi:{k:0}};
if(CONTACT.on){(function(){
  const CAP=9,g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);
  const mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,uniforms:{uF:{value:CONTACT.f}},
    vertexShader:'uniform float uF;varying vec2 vP;varying float vK;void main(){vP=uv*2.-1.;vec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);vK=uF*instanceColor.r*(1.-smoothstep(70.,130.,-mv.z));gl_Position=projectionMatrix*mv;}',
    fragmentShader:'varying vec2 vP;varying float vK;void main(){vec2 q=max(abs(vP)-vec2(.42,.62),0.)/vec2(.58,.38);float a=1.-min(1.,dot(q,q));gl_FragColor=vec4(.012,.010,.024,vK*a*a);}'});
  const m=CONTACT.m=new THREE.InstancedMesh(g,mat,CAP),c=new THREE.Color(0,0,0),Z=new THREE.Matrix4().makeScale(0,0,0),A=new THREE.Matrix4(),B=new THREE.Matrix4();
  m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<CAP;i++){m.setMatrixAt(i,Z);m.setColorAt(i,c);}m.instanceColor.setUsage(THREE.DynamicDrawUsage);
  m.count=1;m.frustumCulled=false;m.renderOrder=-1;m.matrixAutoUpdate=false;m.userData.noShadow=true;m.name='ombre de contact';scene.add(m);
  const pose=function(o,f,w,h){ /* o : le groupe de la caisse, à plat sur la route ; f : ce qu'il en reste (0..1) */
    if(f<.02||CONTACT.n>=CAP)return;const i=CONTACT.n++;B.makeScale(w*1.5,1,h*1.18);B.elements[13]=.07;A.multiplyMatrices(o.matrixWorld,B);m.setMatrixAt(i,A);c.setRGB(f,f,f);m.setColorAt(i,c);};
  CONTACT.image=function(){
    const t=performance.now(),dt=Math.min(.1,(t-CONTACT.t)/1000);CONTACT.t=t;CONTACT.n=0;
    if(started&&!garageOn){
      const f=CARS[carGroup.userData.lvl]||CARS[level]||CARS[0],M=CONTACT.moi;M.k+=((mode==='drive'?1:0)-M.k)*Math.min(1,dt*22);if(carGroup.visible)pose(carGroup,M.k,f.w||1.9,f.l||4.2);
      if(MULTI.on)for(const id in MULTI.autres){const a=MULTI.autres[id],o=a.maille;if(!o||!o.visible||o.userData.lodBrume)continue;const e=MULTI.eDe(a),v=o.userData.vraie,q=CARS[v]||f;
        a.sol9=(a.sol9||0)+((e&&e[10]===1?0:1)-(a.sol9||0))*Math.min(1,dt*22);pose(o,a.sol9,q.w||1.9,q.l||4.2);}
    }
    m.count=Math.max(1,CONTACT.n);if(!CONTACT.n)m.setMatrixAt(0,Z);const vu=CONTACT.n>0||(t<30000&&!VITE.oeil);if(m.visible!==vu)m.visible=vu;
    if(vu){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;}};
  const av=scene.onBeforeRender;scene.onBeforeRender=function(a,b,k,d,e,f){if(av)av.call(this,a,b,k,d,e,f);if(k===camera)try{CONTACT.image();}catch(x){if(!CONTACT.err){CONTACT.err=String(x);console.warn('ombre de contact',x);}}}; /* ⚠ chaîné, jamais réassigné */
  window.dbgContact=function(f){if(f!=null)mat.uniforms.uF.value=+f;return {n:CONTACT.n,f:mat.uniforms.uF.value,moi:+CONTACT.moi.k.toFixed(2),err:CONTACT.err||''};};
})();}
