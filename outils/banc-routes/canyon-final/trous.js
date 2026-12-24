/* ⚠ JAMAIS PASSÉ (le Chrome s'était fermé) : les trous des ouvrages, ciel magenta, 80 vues par ouvrage (pour lot-oeil.cjs) */
(async function(){ /* DANS la fermeture : un ciel magenta, la caméra dans chaque ouvrage, tout autour et vers le haut ; aucun pixel magenta ne doit rester loin des bouches */
 const O=window.__oeil,out=[],cv=[renderer.getClearColor(new THREE.Color()).getHex(),renderer.getClearAlpha(),skyDome.visible,scene.background];
 const zones=[];for(const v of CY.vouT||[])zones.push(['tube',v.s0,v.s1]);for(const T of CY.toits||[])if(T.t==='bouchon'&&T.s1-T.s0<400)zones.push(['porte',T.s0,T.s1]);else if(T.t==='galerie')zones.push(['galerie',T.s0,T.s1]);if(CY.tunT&&CY.tunT.v2)zones.push(['arrivée',CY.tunT.s0,L-10]);
 const rt=new THREE.WebGLRenderTarget(320,180),px=new Uint8Array(320*180*4),cam=new THREE.PerspectiveCamera(72,16/9,.5,20000);
 const vu=[];scene.traverse(o=>{if(o.isMesh&&o!==skyDome&&(o.material&&o.material.transparent)){vu.push([o,o.visible]);o.visible=false;}});
 renderer.setClearColor(0xff00ff,1);skyDome.visible=false;scene.background=null;const f0=scene.fog;
 try{for(const z of zones){const l=z[2]-z[1];let pire=0,ou=null,n=0;
   for(const u of [.12,.3,.5,.7,.88]){const s=z[1]+l*u,F={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()};frameAt(s,F);
     const o=F.p.clone().addScaledVector(F.n,8);
     for(let k=0;k<8;k++)for(const e of [15,55]){const a=k*Math.PI/4,c=Math.cos(e/57.3),d=new THREE.Vector3().addScaledVector(F.t,Math.cos(a)*c).addScaledVector(F.b,Math.sin(a)*c).addScaledVector(F.n,Math.sin(e/57.3));
       cam.position.copy(o);cam.up.copy(F.n);cam.lookAt(o.x+d.x,o.y+d.y,o.z+d.z);cam.updateMatrixWorld();renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam);renderer.readRenderTargetPixels(rt,0,0,320,180,px);
       let m=0;for(let q=0;q<px.length;q+=4)if(px[q]>200&&px[q+1]<60&&px[q+2]>200)m++;if(m>8){n++;if(m>pire){pire=m;ou=[Math.round(s),k*45,e];}}}
     await new Promise(r=>setTimeout(r,0));}
   out.push(z[0]+' '+Math.round(z[1])+'-'+Math.round(z[2])+(n?' : '+n+' vues trouées, pire '+(pire/576).toFixed(1)+' % à '+ou:' : fermé'));}}
 finally{renderer.setRenderTarget(null);rt.dispose();renderer.setClearColor(cv[0],cv[1]);skyDome.visible=cv[2];scene.background=cv[3];for(const v of vu)v[0].visible=v[1];}
 return out.join(' | ');})()
