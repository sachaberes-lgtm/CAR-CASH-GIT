/* ===== LES CAMÉRAS DE LA GALÈRE 1, dans la page de train.html (6/12/2026, ch5) =====
   Évalué par tournage.cjs ; passe par __ev pour voir l'intérieur du jeu (frameAt, camera, TRAIN). La caméra ne touche pas à la course.
   c = {bot (index, sinon le meneur), type:'suit'|'fixe', recul, h, cote, vise, leve, doux (lissage par image), fov}
   'suit' : derrière la voiture, dans le repère de la route ; 'fixe' : posée au premier image du plan, elle tourne la tête vers la voiture.
   Après la mort de la voiture suivie, la caméra garde son dernier point (on voit la place vide). */
__ev(`window.__camera=(function(){
  const F={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()};
  const corps=new THREE.Vector3(),pos=new THREE.Vector3(),vise=new THREE.Vector3(),L={p:new THREE.Vector3(),c:new THREE.Vector3(),fixe:new THREE.Vector3(),ok:false,fov0:camera.fov};
  return function(c,k){
    const T=TRAIN;const b=(c.bot!=null&&T.bots[c.bot])||T.bestAlive()||T.bots[0];T.camBot=T.bots.indexOf(b);
    if(k===0)L.ok=false;
    frameAt(b.s,F);
    if(b.alive||!L.ok){if(b.mode==='fall')corps.copy(b.fallPos);else corps.copy(F.p).addScaledVector(F.b,b.lat).addScaledVector(F.n,.6);}
    if(c.type==='fixe'){if(k===0)L.fixe.copy(corps).addScaledVector(F.t,c.recul!=null?-c.recul:-8).addScaledVector(F.n,c.h!=null?c.h:4).addScaledVector(F.b,c.cote||0);pos.copy(L.fixe);}
    else pos.copy(corps).addScaledVector(F.t,-(c.recul!=null?c.recul:8)).addScaledVector(F.n,c.h!=null?c.h:4.5).addScaledVector(F.b,c.cote||0);
    vise.copy(corps).addScaledVector(F.t,c.vise!=null?c.vise:12).addScaledVector(F.n,c.leve!=null?c.leve:1);
    if(!L.ok){L.p.copy(pos);L.c.copy(vise);L.ok=true;}else{const d=c.doux||.15;L.p.lerp(pos,d);L.c.lerp(vise,d);}
    camera.position.copy(L.p);camera.up.copy(F.n);camera.lookAt(L.c);
    const fov=c.fov||L.fov0;if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
  };
})();`);
