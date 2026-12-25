/* LES FACES QUI SE BATTENT (25/12/2026) : pour chaque voiture, les triangles de couleurs différentes posés dans le même plan (moins de window.__ep m, 1,5 mm par défaut) et qui se recouvrent.
   `banc.cjs js --f faces.js` ; window.__cars=[…] pour n'en faire que quelques-unes. Rend, par voiture, les zones de plus de 6 cm² : aire (cm²), centre (m, repère caisse), couleurs, matières. */
(async function(){
  const EP=window.__ep||.0015,out={},T=__ev('THREE'),C0=__ev('CARS'),L0=__ev('level'),liste=window.__cars||C0.map((c,i)=>i).filter(i=>C0[i]&&!C0[i].retire&&C0[i].shape);
  const clip=(P,Q)=>{let S=P;for(let i=0;i<3;i++){const a=Q[i],b=Q[(i+1)%3],ex=b[0]-a[0],ey=b[1]-a[1],R=[];for(let j=0;j<S.length;j++){const p=S[j],q=S[(j+1)%S.length],dp=ex*(p[1]-a[1])-ey*(p[0]-a[0]),dq=ex*(q[1]-a[1])-ey*(q[0]-a[0]);
      if(dp>=0)R.push(p);if((dp>=0)!==(dq>=0)){const t=dp/(dp-dq);R.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);}}S=R;if(S.length<3)return 0;}
    let A=0;for(let j=0;j<S.length;j++){const p=S[j],q=S[(j+1)%S.length];A+=p[0]*q[1]-p[1]*q[0];}return A/2;};
  for(const car of liste){try{__ev('level='+car+';buildCar(CARS['+car+'])');}catch(e){out[car]='ERREUR '+e.message;continue;}
    const G=__ev('carGroup');G.updateMatrixWorld(true);const I=new T.Matrix4().copy(G.matrixWorld).invert(),M=new T.Matrix4(),va=new T.Vector3(),vb=new T.Vector3(),vc=new T.Vector3(),n=new T.Vector3(),e1=new T.Vector3(),e2=new T.Vector3(),H=new Map();let nt=0;
    G.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.geometry||!o.geometry.attributes.position||(o.userData&&(o.userData.mobaOmbre||o.userData.sol)))return;let v=true,p=o;while(p&&p!==G){if(!p.visible)v=false;p=p.parent;}if(!v)return;
      const g=o.geometry,ps=g.attributes.position,cl=g.attributes.color,ix=g.index,N=ix?ix.count:ps.count;M.multiplyMatrices(I,o.matrixWorld);
      const mats=Array.isArray(o.material)?o.material:[o.material],gr=g.groups&&g.groups.length&&Array.isArray(o.material)?g.groups:[{start:0,count:N,materialIndex:0}];
      for(const q of gr){const m=mats[q.materialIndex||0];if(!m||m.visible===false||(m.transparent&&(m.opacity<.3||!m.depthWrite))||m.colorWrite===false||m.polygonOffset)continue;
        for(let i=q.start;i<Math.min(N,q.start+q.count);i+=3){const a=ix?ix.getX(i):i,b=ix?ix.getX(i+1):i+1,c=ix?ix.getX(i+2):i+2;
          va.fromBufferAttribute(ps,a).applyMatrix4(M);vb.fromBufferAttribute(ps,b).applyMatrix4(M);vc.fromBufferAttribute(ps,c).applyMatrix4(M);
          n.crossVectors(e1.subVectors(vb,va),e2.subVectors(vc,va));const ar=n.length();if(ar<1e-5)continue;n.multiplyScalar(1/ar);nt++;
          const k=m.color?m.color:{r:1,g:1,b:1},vk=m.vertexColors&&cl?[cl.getX(a),cl.getY(a),cl.getZ(a)]:[1,1,1],col=[k.r*vk[0],k.g*vk[1],k.b*vk[2]],d=n.dot(va),K=[Math.round(n.x*50),Math.round(n.y*50),Math.round(n.z*50)].join()+'|'+Math.round(d/.01);
          let l=H.get(K);if(!l)H.set(K,l=[]);l.push({n:[n.x,n.y,n.z],d,p:[va.toArray(),vb.toArray(),vc.toArray()],col,m:(m.userData&&m.userData.g)||m.type.replace('Mesh','').replace('Material',''),id:m.id,ds:m.side===2});}}});
    const Z={};for(const l of H.values()){if(l.length<2||l.length>900)continue;const N0=l[0].n,ax=Math.abs(N0[0])>.7?0:Math.abs(N0[1])>.7?1:2,u=(ax+1)%3,w=(ax+2)%3,f=Math.abs(N0[ax])||1;
      for(const t of l){t.q=t.p.map(p=>[p[u],p[w]]);if((t.q[1][0]-t.q[0][0])*(t.q[2][1]-t.q[0][1])-(t.q[1][1]-t.q[0][1])*(t.q[2][0]-t.q[0][0])<0)t.q.reverse();t.b=[Math.min(...t.q.map(x=>x[0])),Math.max(...t.q.map(x=>x[0])),Math.min(...t.q.map(x=>x[1])),Math.max(...t.q.map(x=>x[1]))];}
      for(let i=0;i<l.length;i++)for(let j=i+1;j<l.length;j++){const A=l[i],B=l[j];if(A.b[0]>=B.b[1]||B.b[0]>=A.b[1]||A.b[2]>=B.b[3]||B.b[2]>=A.b[3])continue;const dc=Math.abs(A.col[0]-B.col[0])+Math.abs(A.col[1]-B.col[1])+Math.abs(A.col[2]-B.col[2]);if(dc<.12&&A.m===B.m)continue;
        let ec=0;for(const p of B.p)ec=Math.max(ec,Math.abs(p[0]*A.n[0]+p[1]*A.n[1]+p[2]*A.n[2]-A.d));if(ec>EP)continue;const s=clip(A.q,B.q)/f;if(s<2e-5)continue;
        const h=c=>c.map(x=>Math.round(Math.min(1,x)*255).toString(16).padStart(2,'0')).join(''),c=[0,1,2].map(k=>((A.p[0][k]+A.p[1][k]+A.p[2][k]+B.p[0][k]+B.p[1][k]+B.p[2][k])/6)),k=[A.m+' #'+h(A.col),B.m+' #'+h(B.col)].sort().join(' × ')+' @'+c.map(x=>Math.round(x*3)/3).map(x=>x.toFixed(1)).join();
        const z=Z[k]||(Z[k]={cm2:0,c:c.map(x=>+x.toFixed(2)),n:A.n.map(x=>+x.toFixed(1)),q:k.split(' @')[0]});z.cm2+=s*1e4;}}
    const r=Object.values(Z).filter(z=>z.cm2>=6).sort((a,b)=>b.cm2-a.cm2);out[car+' '+C0[car].name]={triangles:nt,zones:r.length,cm2:Math.round(r.reduce((s,z)=>s+z.cm2,0)),pires:r.slice(0,window.__detail||4).map(z=>[Math.round(z.cm2),z.c.join('/'),z.n.join('/'),z.q].join(' · '))};
    await new Promise(r=>setTimeout(r,0));}
  __ev('level='+L0+';buildCar(CARS['+L0+'])');return JSON.stringify(out,null,1);})()
