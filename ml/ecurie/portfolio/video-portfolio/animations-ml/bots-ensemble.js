/* ===== 26 BOTS, AUCUN JOUEUR (25/12/2026) =====
   26 pilotes automatiques differents sur la meme route (graine 6000740, les vraies courses du casting du 6/12/2026), poses sur la meme horloge : ils roulent en groupe, quittent la
   route, coupent la grande boucle par les airs et retombent dessus. Places relevees 9 fois par seconde par l'enregistreur du jeu, adoucies entre deux.
   Simplifie : ils ont couru chacun de leur cote (dans le jeu ils ne se touchent pas non plus), la voiture est dessinee 5 fois plus grande, le meme modele pour tous ; vrai temps. */
'use strict';
const F=require('./outils/film.js'),{cl,lisse,mel,mc,GRIS,OR,TXT,nor,sous,plus,vec}=F,fs=require('fs'),path=require('path');
const DUREE=15,T0=2.2,GROS=5;
function scene(dir){
  const O=JSON.parse(fs.readFileSync(path.join(dir,'meute.json'),'utf8')),P=O.route.P.map(p=>p.slice(0,3)),R={NP:P.length,L:O.route.pas*(P.length-1),rh:O.route.rh,pts:P,B:[],N:[]};
  for(let i=0;i<P.length;i++){const t=nor(sous(P[Math.min(P.length-1,i+1)],P[Math.max(0,i-1)])),dv=-(O.route.P[i][5]||0)*Math.PI/180,b0=nor([t[2],0,-t[0]]),n0=vec(t,b0),b=b0.map((x,k)=>x*Math.cos(dv)+n0[k]*Math.sin(dv)),n=vec(t,b);R.B.push(b);R.N.push(n[1]<0?n.map(x=>-x):n);}
  const M=new F.Monde(R),caisse=F.voiture(dir,900);
  /* chaque trajectoire remise a 30 points par seconde, adoucie */
  const V=O.pilotes.map(p=>{const E=p.p,n=Math.round(19*30),L=[[],[],[]],s=[];let k=0;for(let i=0;i<n;i++){const t=i/30;while(k+2<E.length&&E[k+1][0]<t)k++;const a=E[k],b=E[k+1],u=cl((t-a[0])/(b[0]-a[0]||1),0,1);for(let z=0;z<3;z++)L[z].push(mel(a[1+z],b[1+z],u));s.push(mel(a[4],b[4],u));}return {x:L.map(v=>F.adoucir(v,3)),s,fin:E[E.length-1][0]};});
  const place=(v,t)=>v.x.map(L=>F.lire(L,t*30)),cen=[0,1,2].map(z=>{const m=[];for(let i=0;i<19*30;i++){const q=V.map(v=>v.x[z][i]).sort((a,b)=>a-b);m.push(q.slice(6,20).reduce((a,b)=>a+b)/14);}return F.adoucir(m,14);});
  const cle=[[0,[-150,120,-110],[0,-30,60]],[4.5,[-170,130,-90],[30,-60,60]],[8,[-235,130,-10],[50,-70,40]],[11.5,[-205,125,-95],[55,-40,45]],[17.5,[-150,120,-160],[60,-30,65]]],bz=(k,z,t)=>{let i=0;while(i+2<cle.length&&cle[i+1][0]<t)i++;return mel(cle[i][k][z],cle[i+1][k][z],lisse(cle[i][0],cle[i+1][0],t));};
  const cam=[1,2].map(k=>[0,1,2].map(z=>F.adoucir(Array.from({length:570},(_,i)=>bz(k,z,i/30)),12)));
  return function dessiner(T,t){
    F.fond(T,.4);const c=T0+t,i=c*30,m=cen.map(L=>F.lire(L,i)),oe=m.map((x,z)=>x+F.lire(cam[0][z],i)),vi=m.map((x,z)=>x+F.lire(cam[1][z],i));M.camera(oe,vi,[0,1,0],1000,960,540);
    /* la route : du plus loin au plus pres, estompee avec la distance */
    const rh=R.rh,seg=[];for(let s=0;s<2700;s+=10){const a=M.pt(s,-rh,0),b=M.pt(s,rh,0),a2=M.pt(s+10,-rh,0),b2=M.pt(s+10,rh,0),q=[a,b,b2,a2].map(M.prc);if(q.some(z=>z[2]<=3))continue;seg.push([q[0][2],q,s]);}seg.sort((a,b)=>b[0]-a[0]);
    for(const [d,q,s] of seg){const f=lisse(1500,250,d)*lisse(40,130,d);if(f<=0)continue;T.quad(q.flatMap(z=>[z[0],z[1]]),[.021,.018,.038].map(x=>x*f),.93*f);for(const [a,b] of [[0,3],[1,2]])T.seg(q[a][0],q[a][1],q[b][0],q[b][1],cl(620/d,.7,3),GRIS,.85*f);if((s/10)%4===0){const u=M.prc(M.pt(s,0,0)),w=M.prc(M.pt(s+16,0,0));T.seg(u[0],u[1],w[0],w[1],cl(500/d,.5,2.4),GRIS,.4*f);}}
    /* les traits de lumiere : la derniere seconde de chacun */
    const L=V.map(v=>({v,p:place(v,c)})).filter(o=>o.v.fin>c-.2).map(o=>({...o,d:M.prc(o.p)[2]})).filter(o=>o.d>12).sort((a,b)=>b.d-a.d);
    for(const o of L){let a=null;for(let k=0;k<=14;k++){const q=M.prc(place(o.v,Math.max(0,c-1.1+1.1*k/14)));if(a&&q[2]>5&&a[2]>5)T.seg(a[0],a[1],q[0],q[1],cl(420/q[2],.7,2.6),OR,.42*(k/14)*lisse(900,300,q[2]),undefined);a=q;}}
    for(const o of L){const p=o.p,q=place(o.v,c+.08),r=place(o.v,Math.max(0,c-.08)),av=nor(sous(q,r)),dr=nor(vec([0,1,0],av)),h=vec(av,dr),k=GROS;M.auto(T,caisse,[...dr.map(x=>x*k),0,...h.map(x=>x*k),0,...av.map(x=>x*k),0,...p,1],{ombre:0,gain:1.5,lum:nor([-.4,1,-.3])});}
    F.texte(T,'26 BOTS, AUCUN JOUEUR',130,950,5,TXT,.95*lisse(.2,.9,t)*(1-lisse(6.2,7,t)));return F.finir(T,t);
  };
}
F.lancer(__filename,DUREE,scene);
