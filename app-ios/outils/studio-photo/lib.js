(function(){
 const V3=THREE.Vector3;
 const U={extras:[],h0:null,ds:0,lat:0};
 U.pause=function(){if(started&&!gameOver&&!paused)togglePause();return paused;};
 U.repart=function(){U.vide();if(started&&!gameOver&&paused)togglePause();return paused;};
 U.repere=function(ss){const o={p:new V3(),t:new V3(),n:new V3(),b:new V3()};frameAt(THREE.MathUtils.clamp(ss,1,L-1),o);return o;};
 U.pose=function(g,ss,la,o){o=o||{};const f=U.repere(ss),x=new V3().crossVectors(f.n,f.t).normalize(),m=new THREE.Matrix4().makeBasis(x,f.n,f.t);
  g.position.copy(f.p).addScaledVector(x,la).addScaledVector(f.n,(U.h0||0)+(o.haut||0));g.quaternion.setFromRotationMatrix(m);g.userData.q0=g.quaternion.clone();
  const e=new THREE.Quaternion().setFromEuler(new THREE.Euler(o.pique||0,o.cap||0,o.roulis||0,'YXZ'));g.quaternion.multiply(e);g.updateMatrixWorld(true);return g;};
 U.mesure=function(){const f=U.repere(s);U.h0=carGroup.position.clone().sub(f.p).dot(f.n);return U.h0;};
 U.moi=function(i,h){MULTI.avecHabit(h?{peinture:h.p|0,aile:h.a|0,trainee:h.t|0}:null,function(){buildCar(CARS[i]);});U.i=i;return CARS[i].name;};
 U.ailes=function(on){[carWingL,carWingR].forEach(function(w){if(w){w.visible=!!on;}});return !!carWingL;};
 U.plus=function(i,h,ss,la,o){const T=MULTI.D.vraie(i,h?{peinture:h.p|0,aile:h.a|0,trainee:0}:null);if(!T)return 'raté';const g=T.clone(true);scene.add(g);U.extras.push(g);U.pose(g,ss,la,o);g.traverse(function(q){q.visible=q.visible;q.frustumCulled=false;});return CARS[i].name;};
 U.vide=function(){U.extras.forEach(function(g){scene.remove(g);});U.extras.length=0;};
 /* az : 0 derrière, PI devant ; d distance ; h hauteur ; v : visée [côté, haut, avant] ; fov ; pen : roulis de l'appareil (rad) */
 U.cam=function(o){carGroup.updateMatrixWorld(true);let q;const g=o.sur||carGroup,p=new V3().setFromMatrixPosition(g.matrixWorld);q=(o.route&&g.userData.q0?g.userData.q0:new THREE.Quaternion().setFromRotationMatrix(g.matrixWorld));if(o.plat){const f=new V3(0,0,1).applyQuaternion(q);f.y=0;f.normalize();q=new THREE.Quaternion().setFromUnitVectors(new V3(0,0,1),f);if(f.z<-.9999)q=new THREE.Quaternion(0,1,0,0);}
  const az=o.az*Math.PI/180,off=new V3(Math.sin(az)*o.d,o.h,-Math.cos(az)*o.d).applyQuaternion(q),v=new V3().fromArray(o.v||[0,.8,0]).applyQuaternion(q),up=new V3(0,1,0).applyQuaternion(q);
  camera.fov=o.fov||40;camera.near=.1;camera.position.copy(p).add(off);camera.up.copy(up);camera.lookAt(p.clone().add(v));if(o.pen)camera.rotateZ(o.pen);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);camera.up.set(0,1,0);
  skyDome.position.copy(camera.position);skyU.uCam.value.copy(camera.position);try{RIM_U.uSunV.value.copy(RIM_DIR).transformDirection(camera.matrixWorldInverse);}catch(e){}};
 U.net=function(k){LOUPE.force=0;loupeToile(renderer,false);curDPR=k;FLOU_OK=false;applyDPR();const g=renderer.getContext();return [g.drawingBufferWidth,g.drawingBufferHeight];};
 U.photo=function(q){if(acesPass)acesPass.uniforms.uSpeed.value=0;renderer.shadowMap.needsUpdate=true;if(sun&&sun.target){const p=carGroup.position,d=sun.position.clone().sub(sun.target.position);sun.target.position.copy(p);sun.position.copy(p).add(d);sun.target.updateMatrixWorld();}
  if(POST_ON&&composer)composer.render();else renderer.render(scene,camera);return renderer.domElement.toDataURL('image/jpeg',q||.95);};
 window.STU=U;return 'studio '+Object.keys(U).length;})()
