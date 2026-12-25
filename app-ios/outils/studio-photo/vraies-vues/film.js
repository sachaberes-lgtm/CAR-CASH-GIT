S.angle=()=>S.js(`carGroup.updateMatrixWorld(true);camera.updateMatrixWorld(true);const c=(typeof carBody!=='undefined'&&carBody)||carGroup;const v=camera.position.clone().applyMatrix4(c.matrixWorld.clone().invert());const P=new THREE.Vector3().setFromMatrixPosition(c.matrixWorld).project(camera);return JSON.stringify([Math.round(Math.atan2(v.x,-v.z)*57.3),Math.round(Math.atan2(v.y,Math.hypot(v.x,v.z))*57.3),+v.length().toFixed(1),+P.x.toFixed(2),+P.y.toFixed(2),mode,Math.round(s),Math.round(vA),Math.round(money)])`).then(JSON.parse);
S.bon=(g,o)=>{const a=Math.abs(g[0]);return a>=(o.az||60)&&a<=(o.azM||172)&&g[1]>=-12&&g[1]<=(o.elM||42)&&g[2]<=(o.dM||10)&&g[2]>=(o.dm||4.6)&&Math.abs(g[3])<.45;};
S.saut=async(nom,o)=>{const r=[];const q=await S.js(`if(mode!=='drive'||side<0)return 'pas prêt '+mode+side;startFall(${o.imp||21},1);return Math.round(s)+' v'+Math.round(vA)`);r.push(q);if(/pas/.test(q))return q;await S.pas(3,8,1);
 r.push(await S.js(`return dbgFigure('${o.f}')`));let n=0;
 for(let i=0;i<(o.n||45);i++){await S.pas(o.e||2,8,1);const g=await S.angle();if(g[5]!=='fall'){r.push('posé '+i);break;}
  if(S.bon(g,o)){await S.cap('f/'+nom+'-'+String(i).padStart(2,'0')+'_az'+g[0]+'_el'+g[1]+'_d'+g[2],o.q||95);n++;}}
 r.push(n+' photos',JSON.stringify(await S.angle()));return r.join(' ');};
S.pose=async()=>{for(let k=0;k<40;k++){await S.pas(12,12,1);if((await S.angle())[5]==='drive')break;}};
