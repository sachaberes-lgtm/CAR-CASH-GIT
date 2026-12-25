/* rechargé en tête de chaque prise */
const ST=process.env.CC_STUDIO;
S.prepare=async(c,m,g,w,o)=>{o=o||{};await api.charger({carte:c,meteo:m,graine:g,q:'app=1',taille:o.t||[402,874,3],attente:w==null?5:w,vraiDepart:1});
 await api.ev("dbgImmortel&&dbgImmortel(true)");await api.ev('__S('+JSON.stringify(fs.readFileSync(ST+'/lib.js','utf8'))+')');
 if(o.nitro!==0)await api.ev("dbgAuto(1,0,{nit:1"+(o.vol?",vol:1,saut:"+o.vol+",imp:"+(o.imp||16):"")+"})");
 await S.js(`STU.L0={i:sun.intensity,c:sun.color.getHex(),h:hemi.intensity,hc:hemi.color.getHex(),hs:hemi.groundColor.getHex()};
 STU.lum=function(o){const g=o.sur||carGroup,q=new THREE.Quaternion().setFromRotationMatrix(g.matrixWorld),a=(o.az==null?145:o.az)*Math.PI/180,e=(o.el==null?40:o.el)*Math.PI/180,L=STU.L0;
  const d=new THREE.Vector3(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e)).applyQuaternion(q).multiplyScalar(260);sun.target.position.copy(g.position);sun.target.updateMatrixWorld();sun.position.copy(g.position).add(d);sun.updateMatrixWorld();
  sun.color.set(o.c==null?0xfff2e0:o.c);sun.intensity=L.i*(o.i==null?1:o.i);hemi.intensity=L.h*(o.h==null?1.2:o.h);if(o.hc!=null)hemi.color.set(o.hc);if(o.hs!=null)hemi.groundColor.set(o.hs);};return 1;`);
 return 'ok';};
S.stop=()=>S.js('STU.pause();STU.mesure();STU.net(3);return [Math.round(s),mode,+nitroR.toFixed(2)].join(" ")').catch(e=>S.js('STU.pause();STU.net(3);return String(mode)'));
S.va=ms=>S.js('STU.repart();return 1').then(()=>api.dort(ms));
/* LA PRISE EN TROIS POSES : le décor dans la lumière du jeu, les caisses dans la lumière du studio, le pochoir des caisses */
S.outils=()=>S.js(`const U=STU,V3=THREE.Vector3;
 U.D0=U.D0||sun.position.clone().sub(sun.target.position);
 U.jour=function(k){const L=U.L0;sun.color.setHex(L.c);sun.intensity=L.i*(k||1);hemi.color.setHex(L.hc);hemi.groundColor.setHex(L.hs);hemi.intensity=L.h*(k||1);sun.target.position.copy(carGroup.position);sun.target.updateMatrixWorld();sun.position.copy(carGroup.position).add(U.D0);sun.updateMatrixWorld();};
 U.cars=function(){return [carGroup].concat(U.extras);};
 U.dureter=function(m){return !m||m.transparent&&(m.blending===THREE.AdditiveBlending||m.opacity<.5||m.depthWrite===false);};
 U.plate=function(o){if(!o.isMesh||!o.geometry)return false;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();const v=new V3();o.geometry.boundingBox.getSize(v);v.multiply(o.getWorldScale(new V3()));return Math.min(v.x,v.y,v.z)<.02&&Math.max(v.x,v.y,v.z)>2.4;};
 U.pochoir=function(){const mis=[],cam0=camera.layers.mask;U.cars().forEach(function(g){g.updateMatrixWorld(true);g.traverse(function(o){if(o.isMesh&&!U.dureter(Array.isArray(o.material)?o.material[0]:o.material)&&!U.plate(o)){mis.push([o,o.layers.mask]);o.layers.enable(7);}});});
  const bg=scene.background,fo=scene.fog,om=scene.overrideMaterial,cc=new THREE.Color();renderer.getClearColor(cc);const ca=renderer.getClearAlpha();scene.background=null;scene.fog=null;scene.overrideMaterial=U.blanc=U.blanc||new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide,fog:false});camera.layers.set(7);renderer.setClearColor(0x000000,1);renderer.setRenderTarget(null);renderer.clear();renderer.render(scene,camera);const u=renderer.domElement.toDataURL('image/png');
  camera.layers.mask=cam0;scene.overrideMaterial=om;scene.background=bg;scene.fog=fo;renderer.setClearColor(cc,ca);mis.forEach(function(m){m[0].layers.mask=m[1];});return u;};
 U.phares=function(on){let n=0;U.cars().forEach(function(g){g.traverse(function(o){const m=Array.isArray(o.material)?o.material[0]:o.material;if(o.isMesh&&m&&m.blending===THREE.AdditiveBlending&&U.plate(o)){o.visible=!!on;n++;}});});return n;};
 return 1;`);
S.prise=async(nom,o)=>{ /* o.scene : pose tout ; o.cam ; o.jour : force du jour ; o.lum : lumière des caisses */
 const v=JSON.parse(await S.js(`${o.scene||''};const f=function(){${o.cam}};f();STU.jour(${o.jour||1});${o.avant||''};STU.net(3);f();const a=STU.photo(.96);STU.lum(${JSON.stringify(o.lum)});f();${o.avant||''};const b=STU.photo(.96);const c=STU.pochoir();STU.jour(1);return JSON.stringify([a,b,c,renderer.getContext().drawingBufferWidth]);`));
 ['bg.jpg','car.jpg','m.png'].forEach((e,i)=>fs.writeFileSync(ST+'/out/'+nom+'-'+e,Buffer.from(v[i].split(',')[1],'base64')));(S.vu=S.vu||[]).push(nom+":"+v[3]);return nom;};
S.spot=k=>S.js(`scene.traverse(function(m){if(m.isSpotLight){if(m.userData.i0==null)m.userData.i0=m.intensity;m.intensity=m.userData.i0*${k};}});return 1`);
S.decor=async(c,m,g,n)=>{await S.prepare(c,m,g,2,{t:[402,874,2]});const q=await S.stop();await S.outils();await S.js('STU.net('+(n||2)+');STU.pochoir();STU.photo();return 1');return q;};
S.une=(nom,o)=>{const g=o.az<180,ro=o.ro==null?.05:o.ro;return S.prise(nom,{jour:o.jour||1,scene:`STU.vide();${o.plus||''};STU.moi(${o.car},{p:${o.p||0},a:${o.a||0},t:0});STU.ailes(${o.a?'true':'false'});STU.pose(carGroup,${o.ss},${o.lat||0},{haut:${o.ha||0},pique:${o.pi||0},cap:${(g?1:-1)*(o.cap==null?.5:o.cap)},roulis:${(g?1:-1)*ro}})`,
 cam:`STU.ailes(${o.a?'true':'false'});STU.cam({route:1,az:${o.az},d:${o.d},h:${o.h},v:[${o.vx||0},${o.vy},${o.vz==null?-2:o.vz}],fov:${o.fov||76},pen:${(g?-1:1)*(o.pen==null?.1:o.pen)}})`,lum:Object.assign({az:g?125:235,el:44,i:1.15,h:1.05,hc:0xbfc8ff,hs:0xb06a80,c:0xfff0d8},o.lum||{})});};

const r=[await S.decor('nuages','soir',12,3)];await S.spot(0);await S.js('sun.shadow.mapSize.set(4096,4096);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}return 1');
const P=[[69,0,-3.3],[79,0,3.3],[34,-6.2,-3.3],[80,-6.2,0],[72,-6.2,3.3],[82,-12.4,-3.3],[66,-12.4,0],[81,-12.4,3.3],[41,-18.6,-3.3],[78,-18.6,0],[43,-18.6,3.3]];
const pl=ss=>P.map(([p,z,x])=>`STU.plus(43,{p:${p},a:0},${ss}+(${z}),${x},{cap:-.22});`).join('');
await S.js(`STU.vide();${pl(3650)}STU.moi(43,{p:77,a:0,t:0});STU.pose(carGroup,3650,0,{});STU.cam({route:1,az:180,d:12,h:10,v:[0,0,-8],fov:56});STU.photo();return 1`);await api.dort(4000);
const b={car:43,p:77,plus:pl(3650),ss:3650,az:181,cap:.22,ro:0,d:13.5,h:7.2,vx:0,vy:3.4,vz:-8,fov:62,pen:0,lum:{az:140,el:50,i:1.15,h:1,hc:0xffffff,hs:0xa090c0,c:0xfff6e6}};
await S.une('Q6',Object.assign({},b,{az:178,cap:-.22,d:16.6,h:8,vx:-.05,vy:3,fov:58}));return S.vu;
