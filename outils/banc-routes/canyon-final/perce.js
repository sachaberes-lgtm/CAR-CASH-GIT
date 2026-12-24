/* la dalle contre tube, bouchons, galeries, pont et tunnel d'arrivée (pour lot-oeil.cjs) : passé sur 24 graines le 24/12 */
(function(){
 const F={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},q=new THREE.Vector3(),R={},f9={};
 const note=(k,s,lat,up,v)=>{const r=R[k]||(R[k]={n:0,s0:s,s1:s,pire:0,ou:null});r.n++;r.s1=s;if(v>r.pire){r.pire=v;r.ou=[Math.round(s),lat,up];}};
 for(let s=0;s<L;s+=4){frameAt(s,F);const inc=Math.round(Math.asin(Math.max(-1,Math.min(1,F.b.y)))*57.3);
  for(const lat of [-28,-14,0,14,28])for(const up of [.3,-2.6,-5.2]){q.copy(F.p).addScaledVector(F.b,lat).addScaledVector(F.n,up);
   for(const T of CY.toits||[]){const L0=CY.toits;CY.toits=[T];const h=cyToitHeurt(q);CY.toits=L0;if(h)note(T.t+' '+Math.round(T.s0)+'-'+Math.round(T.s1)+(up>0?' DESSUS':' dessous'),s,lat,up,Math.abs(inc)+1);}
   for(const v of CY.vouT||[])if((s<v.s0-6||s>v.s1+6)&&cyVouteHeurt(q,v))note('tube '+Math.round(v.s0),s,lat,up,1);
   const C=CY.tunT;if(C&&C.v2&&s>=C.s0&&up===.3){const o=cyT2Fr(s,f9),a=Math.abs(-(q.x-o.x)*o.tz+(q.z-o.z)*o.tx),h=q.y-o.y;cyT2Prof(cyT2k(s),T2P);const sol=T2P[1];
     /* la dalle contre le sol de la galerie (−0,4 m) : elle s'y enfonce, ou elle flotte */
     if(cyT2k(s)<.02){if(h-.3<-.4)note('arrivée : bord SOUS le sol',s,lat,up,+(-.4-(h-.3)).toFixed(1));else if(h-.3>1.5)note('arrivée : bord en l air',s,lat,up,+(h-.3).toFixed(1));}
     if(cyTun2Heurt(q,C)==='paroi')note('arrivée : dans la roche',s,lat,up,1);}}}
 const o={};for(const k in R)o[k]=R[k].n+'× '+R[k].s0+'-'+R[k].s1+' pire '+R[k].pire+' à '+R[k].ou;return JSON.stringify(o);})()
