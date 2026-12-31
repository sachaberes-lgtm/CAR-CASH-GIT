/* ===== LE STUDIO, LES MOMENTS (2026-12-30) =====
   À l'ouverture, les notes (studio/note.js) sont lues d'un trait : chaque vol posé devient un moment à rejouer, de 2,5 s avant l'envol à
   2,5 s après la pose, jamais au-delà d'une casse, d'un portail ou d'un saut de place (seconde chance). Un petit rebond ne coupe pas un vol.
   Les instants marqués par le joueur passent devant, puis les plus beaux vols (durée, tours, hauteur) ; les petits sauts ne comptent que
   s'il y a moins de trois vrais vols. Sans aucun saut : les dernières secondes de la dernière course. Un moment : {a,z} ses bords, p0 l'élan du film, {d0,z0} l'envol et la pose, i0,i1 ses lignes, r sa route, run sa course. */
const STM={AV:2.5,AP:2.5,MAX:10,CONTACT:.4};
/* les tronçons : lignes qui se suivent sur la même route, dans la même course, sans casse ni saut de place */
function stuTroncons(){const L=[],n=STNO.i;let c=null,x=0,y=0,z=0,t=0;
  for(let i=stnDebut();i<n;i++){const m=stnV(i,0),r=stnV(i,29),u=stnV(i,30),X=stnV(i,7),Y=stnV(i,8),Z=stnV(i,9),T=stnT(i);
    if(m===2||!Number.isFinite(X+Y+Z)){c=null;continue;}
    const dd=c?(X-x)*(X-x)+(Y-y)*(Y-y)+(Z-z)*(Z-z):0,dm=Math.max(30,(T-t)*700);
    if(!c||c.r!==r||c.run!==u||dd>dm*dm||T-t>.25){c={i0:i,i1:i,r:r,run:u};L.push(c);}
    c.i1=i;x=X;y=Y;z=Z;t=T;}
  return L.filter(function(c){return stnT(c.i1)-stnT(c.i0)>1.2;});}
function stuVols(c){const V=[];let v=null;
  for(let i=c.i0;i<=c.i1;i++){const m=stnV(i,0);
    if(m===1){if(!v){const p=V[V.length-1];if(p&&stnT(i)-stnT(p.b)<STM.CONTACT){v=V.pop();}else v={a:i,b:i,pose:false};}v.b=i;v.pose=false;}
    else if(v){while(i<c.i1&&stnV(i,38)>.03&&stnV(i+1,0)===0)i++;v.b=i;v.pose=true;V.push(v);v=null;}} /* la pose se déclare jusqu'à trois mètres au-dessus de la route : le vol finit quand les roues touchent */
  if(v)V.push(v);
  /* une vraie pose est suivie de route : un tiers de seconde au moins. Sinon (remise en place, fin de course), le vol s'arrête à sa dernière ligne en l'air */
  const p=V[V.length-1];if(p&&p.pose&&stnT(c.i1)-stnT(p.b)<.33){p.pose=false;while(p.b>p.a&&stnV(p.b,0)!==1)p.b--;p.fin=stnT(p.b);}return V;}
function stuMesure(v){let h=0,k=0,tour=0,dh=0;const q=function(i){return [stnV(i,10),stnV(i,11),stnV(i,12),stnV(i,13)];};let p=q(v.a);const y0=stnV(v.a,8);
  for(let i=v.a;i<=v.b;i++){k=Math.max(k,stnV(i,20));h=Math.max(h,Math.abs(stnV(i,33)));dh=Math.max(dh,Math.abs(stnV(i,8)-y0));
    if(i>v.a){const n=q(i),d=Math.min(1,Math.abs(p[0]*n[0]+p[1]*n[1]+p[2]*n[2]+p[3]*n[3])),g=2*Math.acos(d);if(g>.012)tour+=g;p=n;}}
  return {kmh:Math.round(k),haut:Math.round(Math.max(Math.min(h,400),dh)),tours:Math.max(0,tour/(2*Math.PI)-.25)};}
function stuMoments(){
  const C=stuTroncons(),R={};for(const r of STNO.routes)R[r.id]=r;let L=[];
  const pose=function(c,ta,tz,o){const t0=stnT(c.i0),t1=stnT(c.i1),a=Math.max(t0,ta),z=Math.min(t1-.02,tz);if(z-a<1.5)return null;
    const p0=Math.max(t0,a-.8),i0=Math.max(c.i0,stnCherche(p0)-2),i1=Math.min(c.i1,stnCherche(z)+3);return Object.assign({a:a,z:z,p0:p0,i0:i0,i1:i1,r:R[c.r],run:c.run,d0:0,z0:0,vol:0,note:0,marque:false},o);};
  for(const c of C){if(!R[c.r]||!R[c.r].t)continue; /* une route dont on ne sait plus rien ne se rebâtit pas */
    for(const v of stuVols(c)){const d0=stnT(v.a),z0=stnT(v.b),d=z0-d0;if(d<.35)continue;const g=stuMesure(v);
      const m=pose(c,d0-STM.AV,v.fin||z0+STM.AP,Object.assign({d0:d0,z0:z0,vol:d,pose:v.pose,note:d*(1+Math.min(3,g.tours))*Math.log(20+g.haut)*(v.pose?1:.25)},g));if(m)L.push(m);}
    for(const t of STNO.marq)if(t>=stnT(c.i0)&&t<=stnT(c.i1)+.3){const v=L.find(function(m){return m.run===c.run&&m.r.id===c.r&&t>=m.a-.5&&t<=m.z+1.5;});
      if(v)v.marque=true;else{const m=pose(c,t-6,t+2,{marque:true,t:t});if(m){const vu=stuVolDans(c,m);Object.assign(m,vu);L.push(m);}}}}
  const garde=function(mi){return L.filter(function(m){return m.marque||(m.vol>=mi&&(m.pose||(mi<1&&m.vol>1)));});};let bons=garde(1.2);if(bons.length<3)bons=garde(.7);if(bons.length<3)bons=garde(.35);L=bons;
  L.sort(function(a,b){return (b.marque-a.marque)||(!!b.pose-!!a.pose)||(b.note-a.note);});
  if(!L.length&&C.length){for(let j=C.length-1;j>=0&&!L.length;j--){const c=C[j];if(!R[c.r]||!R[c.r].t)continue;const z=stnT(c.i1),m=pose(c,z-8,z,{});if(m)L.push(m);}}
  L=L.slice(0,STM.MAX);
  /* ce que le ralenti ralentit : le vol ; sans vol, les deux secondes d'avant l'instant marqué ; sinon la fin */
  L.forEach(function(m,i){m.n=i+1;if(m.vol>0){m.r0=m.d0;m.r1=m.z0;}else{m.r1=Math.min(m.t||m.z,m.z)-.5;m.r0=Math.max(m.a+.2,m.r1-2);}});return L;}
/* un instant marqué peut contenir un bout de vol : le ralenti et les caméras le suivent aussi */
function stuVolDans(c,m){for(const v of stuVols(c)){const d0=stnT(v.a),z0=stnT(v.b);if(d0>m.a-.1&&d0<m.z&&z0-d0>.5)return {d0:d0,z0:Math.min(z0,m.z),vol:Math.min(z0,m.z)-d0,pose:v.pose};}return {};}
window.dbgMoments=function(){return stuMoments().map(function(m){return {n:m.n,vol:+m.vol.toFixed(2),pose:!!m.pose,haut:m.haut,tours:+(m.tours||0).toFixed(1),kmh:m.kmh,marque:m.marque,duree:+(m.z-m.a).toFixed(2),route:m.r.id,carte:m.r.nom,meteo:m.r.meteo,run:m.run};});};
