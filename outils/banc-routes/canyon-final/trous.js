/* les TROUS des ouvrages (pour lot-oeil.cjs, ou `oeil.cjs dedans --f`) : le ciel en magenta, tout caché sauf la roche (relief et pièces du canyon) ; dans chaque tube, porte, galerie et tunnel d'arrivée, depuis
   les deux bords de la route, la caméra regarde de côté, en haut et en bas — jamais vers une bouche. Un pixel magenta = on voit le ciel à travers la roche. La galerie est ouverte côté vide : on ne
   regarde que sa falaise et son toit. Rend, par ouvrage, « fermé » ou le nombre de vues trouées et la pire. */
(async function(){const out=[],cv=[renderer.getClearColor(new THREE.Color()).getHex(),renderer.getClearAlpha(),scene.background,renderer.getRenderTarget()],zones=[];
 for(const v of CY.vouT||[])zones.push(['tube',v.s0+90,v.s1-90,0]);for(const T of CY.toits||[])if(T.t==='bouchon'&&T.s1-T.s0<400)zones.push(['porte',T.s0+38,T.s1-38,0]);else if(T.t==='galerie')zones.push(['galerie',T.s0+60,T.s1-60,T.cs]);
 if(CY.tunT&&CY.tunT.s0)zones.push(['arrivée',CY.tunT.s0+70,L-90,0]);
 const W=240,H=135,rt=new THREE.WebGLRenderTarget(W,H),px=new Uint8Array(W*H*4),cam=new THREE.PerspectiveCamera(60,W/H,.5,20000),garde=new Set([CY.mesh]);if(CY.grp)CY.grp.traverse(function(o){garde.add(o);});
 const vu=[];scene.traverse(function(o){if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&!garde.has(o)&&o.visible){vu.push(o);o.visible=false;}else if(garde.has(o)&&o.isMesh&&o.material&&o.material.transparent&&o.visible){vu.push(o);o.visible=false;}});
 renderer.setClearColor(0xff00ff,1);scene.background=null;const F9={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},cs=CY.mesh.frustumCulled;
 try{for(const z of zones){const l=z[2]-z[1];let pire=0,ou=null,n=0,nb=0;if(l<8){out.push(z[0]+' trop court');continue;}
   for(const u of [0,.25,.5,.75,1]){const s9=z[1]+l*u;frameAt(s9,F9);for(const lat of [-24,24])for(const co of [-1,1])for(const e of [-50,-20,10,45,80]){if(z[3]&&co!==z[3])continue;
       const c=Math.cos(e/57.3),q=Math.sin(e/57.3),d=new THREE.Vector3().addScaledVector(F9.b,co*c).addScaledVector(F9.n,q),o=F9.p.clone().addScaledVector(F9.n,5).addScaledVector(F9.b,lat);
       cam.position.copy(o);cam.up.copy(F9.t);cam.lookAt(o.x+d.x,o.y+d.y,o.z+d.z);cam.updateMatrixWorld();renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam);renderer.readRenderTargetPixels(rt,0,0,W,H,px);nb++;
       let m=0;for(let k=0;k<px.length;k+=4)if(px[k]>200&&px[k+1]<70&&px[k+2]>200)m++;if(m>0){n++;if(m>pire){pire=m;ou='s'+Math.round(s9)+' lat '+lat+' vers '+(co>0?'+':'−')+' '+e+'°';}}}
     await new Promise(function(r){setTimeout(r,0);});}
   out.push(z[0]+' '+Math.round(z[1])+'-'+Math.round(z[2])+(n?' : '+n+'/'+nb+' vues trouées, pire '+(pire/(W*H)*100).toFixed(2)+' % ('+ou+')':' : fermé ('+nb+' vues)'));}}
 finally{renderer.setRenderTarget(cv[3]);rt.dispose();renderer.setClearColor(cv[0],cv[1]);scene.background=cv[2];for(const o of vu)o.visible=true;}
 return out.join(' | ');})()
