/* (6/12/2026) LES PHOTOS « MULTIJOUEUR » : le code evalue DANS LE JEU (porte __EV de la salle de projection), une fois la course arretee sur
   l'image voulue. Il ne touche a aucun fichier du jeu : il ajoute a la scene des COPIES de caisses du garage (buildCar), posees aux positions
   que les autres bots avaient a la meme seconde sur la meme route (leurs trajectoires du simulateur), redessine l'image avec le rendu du jeu,
   et pose par-dessus l'habillage « course en ligne » (pseudos, classement). Rien de tout ca n'existe dans le jeu : c'est une mise en scene.
   window.__MISE(P) : P = { principale:{voiture, pseudo, rang, d:[dx,dy,dz]}, fantomes:[{voiture, pseudo, rang, x,y,z, d:[dx,dy,dz]}],
                            camera:'jeu'|'drone'|'face'|'cote'|'basse', classement:[{pseudo, ecart, moi}], titre, sousTitre }
   rend { ecran:[[x,y] par voiture], principale:[x,y,z] } */
(function(){
  const NOMS=()=>CARS.map(c=>c&&c.name);
  const specDe=n=>{const i=NOMS().indexOf(n);return i>=0?CARS[i]:null;};
  const S=window.__MISE_ETAT=window.__MISE_ETAT||{fantomes:[],camera0:null,spec0:null};
  function copieCaisse(spec){
    buildCar(spec);
    const g=carGroup.clone(true);
    /* la geometrie est copiee ; les MATIERES restent celles du jeu (leurs retouches de lumiere ne survivent pas a une copie : MESURE le 6/12,
       des caisses noires de face). buildCar les libere a la construction suivante : le moteur les recompile simplement au dessin d'apres. */
    g.traverse(o=>{if(o.geometry&&!o.isSprite)o.geometry=o.geometry.clone();});
    g.position.set(0,0,0);g.quaternion.identity();g.scale.set(1,1,1);
    return g;
  }
  function vider(){for(const g of S.fantomes){scene.remove(g);}S.fantomes.length=0;}
  function rendre(){if(POST_ON&&composer)composer.render();else renderer.render(scene,camera);}
  window.__MISE=function(P){
    if(!S.camera0)S.camera0={p:camera.position.clone(),q:camera.quaternion.clone(),fov:camera.fov};
    if(!S.posee){
      vider();
      const p0=carGroup.position.clone(),q0=carGroup.quaternion.clone();
      for(const f of P.fantomes){const sp=specDe(f.voiture);if(!sp)continue;const g=copieCaisse(sp);
        g.position.set(f.x,f.y,f.z);const d=new THREE.Vector3(f.d[0],f.d[1],f.d[2]);
        if(d.lengthSq()>1e-6){g.lookAt(g.position.clone().add(d));}
        g.updateMatrixWorld(true);scene.add(g);S.fantomes.push(g);}
      const spP=specDe(P.principale.voiture);if(spP)buildCar(spP);
      carGroup.position.copy(p0);carGroup.quaternion.copy(q0);carGroup.updateMatrixWorld(true);
      S.posee=true;
    }
    /* la camera */
    camera.position.copy(S.camera0.p);camera.quaternion.copy(S.camera0.q);camera.fov=S.camera0.fov;
    if(P.ratio&&renderer.getPixelRatio()!==P.ratio){renderer.setPixelRatio(P.ratio);if(composer&&composer.setPixelRatio)composer.setPixelRatio(P.ratio);}
    /* le repere de la route : f (le sens de la course, AVEC la pente), r (la droite), u (le haut de la route) ; centre = la voiture principale,
       ou le centre du groupe (les voitures a moins de 60 m d'elle) */
    const m0=carGroup.position.clone(),f=new THREE.Vector3(P.principale.d[0],P.principale.d[1],P.principale.d[2]);
    if(f.lengthSq()<1e-6)f.set(0,0,1);f.normalize();
    const r=new THREE.Vector3().crossVectors(f,new THREE.Vector3(0,1,0)).normalize(),u=new THREE.Vector3().crossVectors(r,f).normalize();
    const grp=[m0].concat(S.fantomes.map(g=>g.position).filter(p=>p.distanceTo(m0)<60)),cg=new THREE.Vector3();grp.forEach(p=>cg.add(p));cg.multiplyScalar(1/grp.length);
    const pose=(o,av,haut,cote,cAv,cHaut,cCote,fov)=>{camera.position.copy(o).addScaledVector(f,av).addScaledVector(u,haut).addScaledVector(r,cote);
      camera.up.copy(u);camera.lookAt(o.clone().addScaledVector(f,cAv).addScaledVector(u,cHaut).addScaledVector(r,cCote||0));if(fov)camera.fov=fov;};
    const cam=P.camera||'jeu',K=P.cadre||{};
    if(cam==='drone')pose(cg,-26+(K.av||0),15+(K.haut||0),0,8,0,0,58);
    else if(cam==='face')pose(cg,22+(K.av||0),9+(K.haut||0),11,-4,0,0,56);
    else if(cam==='cote')pose(cg,2+(K.av||0),5+(K.haut||0),27,2,0,0,56);
    else if(cam==='basse')pose(m0,-6.5+(K.av||0),1.0+(K.haut||0),2.2,30,1.2,0,64);
    else if(cam==='haut')pose(cg,-8+(K.av||0),42+(K.haut||0),0,6,0,0,58);
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    rendre();
    /* l'habillage */
    const W=renderer.domElement.clientWidth||1280,H=renderer.domElement.clientHeight||720;
    const ecran=v=>{const q=v.clone().project(camera);return q.z>1||q.z<-1?null:[(q.x+1)/2*W,(1-q.y)/2*H,camera.position.distanceTo(v)];};
    let h=document.getElementById('__mise_hud');if(h)h.remove();
    h=document.createElement('div');h.id='__mise_hud';
    h.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:2147483647;font-family:"Arial Black","Segoe UI Black",Impact,sans-serif;color:#fff;';
    const voitures=[{o:carGroup,f:P.principale,moi:true}].concat(S.fantomes.map((g,i)=>({o:g,f:P.fantomes[i],moi:false})));
    const pts=[];
    for(const v of voitures){
      const p=ecran(v.o.position.clone().add(new THREE.Vector3(0,2.6,0)));pts.push(p);
      if(!p||p[0]<-50||p[0]>W+50||p[1]<-30||p[1]>H+30||p[2]>420)continue;
      if(P.classement&&p[0]>W-330&&p[1]<330)continue;   /* sous le classement : on ne voit pas le pseudo */
      const k=Math.max(.55,Math.min(1.15,40/p[2]));
      const e=document.createElement('div');
      e.style.cssText='position:absolute;left:'+p[0]+'px;top:'+p[1]+'px;transform:translate(-50%,-100%) scale('+k.toFixed(2)+');transform-origin:50% 100%;display:flex;align-items:center;gap:6px;'+
        'padding:4px 10px 4px 4px;border-radius:14px;background:'+(v.moi?'rgba(255,200,0,.92)':'rgba(10,16,32,.72)')+';color:'+(v.moi?'#1a1200':'#fff')+';font-size:15px;letter-spacing:.5px;white-space:nowrap;'+
        'box-shadow:0 2px 10px rgba(0,0,0,.35);border:2px solid '+(v.moi?'#fff3a8':'rgba(255,255,255,.35)')+';';
      e.innerHTML='<span style="display:inline-block;min-width:24px;height:24px;line-height:24px;text-align:center;border-radius:12px;background:'+(v.moi?'#1a1200':'#ffcc00')+';color:'+(v.moi?'#ffcc00':'#111')+';font-size:14px">'+v.f.rang+'</span>'+v.f.pseudo;
      const fl=document.createElement('div');fl.style.cssText='position:absolute;left:50%;bottom:-9px;width:0;height:0;margin-left:-7px;border-left:7px solid transparent;border-right:7px solid transparent;border-top:9px solid '+(v.moi?'rgba(255,200,0,.92)':'rgba(10,16,32,.72)')+';';
      e.appendChild(fl);h.appendChild(e);
    }
    if(P.classement){
      const b=document.createElement('div');
      b.style.cssText='position:absolute;right:18px;top:64px;width:290px;background:rgba(8,12,26,.66);border-radius:14px;padding:10px 12px;font-size:14px;box-shadow:0 4px 18px rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.18)';
      let s='<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-size:13px;letter-spacing:1px"><span style="white-space:nowrap"><span style="display:inline-block;width:9px;height:9px;border-radius:5px;background:#ff3b3b;margin-right:6px;box-shadow:0 0 8px #ff3b3b"></span>EN LIGNE</span><span style="opacity:.75;white-space:nowrap">'+P.classement.length+' JOUEURS</span></div>';
      P.classement.forEach((r,i)=>{s+='<div style="display:flex;align-items:center;gap:8px;padding:3px 6px;margin:2px 0;border-radius:8px;'+(r.moi?'background:#ffcc00;color:#1a1200':'')+'">'+
        '<span style="width:18px;text-align:right;opacity:'+(r.moi?1:.8)+'">'+(i+1)+'</span><span style="flex:1;overflow:hidden;text-overflow:ellipsis">'+r.pseudo+'</span><span style="font-family:Consolas,monospace;font-weight:700;font-size:13px;opacity:.9">'+(r.ecart||'')+'</span></div>';});
      b.innerHTML=s;h.appendChild(b);
    }
    if(P.titre){const t=document.createElement('div');
      t.style.cssText='position:absolute;left:50%;bottom:26px;transform:translateX(-50%);text-align:center;text-shadow:0 2px 12px rgba(0,0,0,.6)';
      t.innerHTML='<div style="display:inline-block;padding:6px 18px;border-radius:20px;background:rgba(8,12,26,.6);font-size:22px;letter-spacing:2px">'+P.titre+'</div>'+(P.sousTitre?'<div style="margin-top:6px;font-size:13px;letter-spacing:1.5px;opacity:.9">'+P.sousTitre+'</div>':'');
      h.appendChild(t);}
    document.body.appendChild(h);
    return {ecran:pts,principale:carGroup.position.toArray(),camera:camera.position.toArray(),voitures:NOMS().length};
  };
  window.__MISE_NOMS=NOMS;
})();
