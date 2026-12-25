/* ===== L'ARBRE GENEALOGIQUE QUI POUSSE (25/12/2026) =====
   Le vrai arbre de l'evolution du PC Ryzen (28 novembre - 16 decembre 2026) : 2 534 pilotes nes en 419 generations, tous descendants du meme pilote. Le temps
   monte ; chaque trait est la vie d'un pilote, de sa naissance a son renvoi ; il part de son parent. A la fin, la lignee du champion : 64 pilotes.
   Simplifie : un pilote ne d'un croisement a deux parents, on ne trace que le premier ; une vie tres courte est dessinee un peu plus longue pour se voir ;
   la place a gauche ou a droite ne veut rien dire : la lignee du champion est mise au milieu, les autres s'ecartent sans jamais se croiser. */
'use strict';
const F=require('./outils/film.js'),{cl,lisse,mel,mc,GRIS,OR,TXT}=F,fs=require('fs'),path=require('path');
const DUREE=16,YB=1000,YH=120,X0=960,MIN=7;
function scene(dir){
  const A=JSON.parse(fs.readFileSync(path.join(dir,'arbre-court.json'),'utf8')),G=A.generations,N=A.noeuds.map((n,i)=>({i,ne:n[0],fin:n[1]<0?G:n[1],p:n[2],e:[]}));
  for(const n of N){n.vu=Math.min(G,Math.max(n.fin,n.ne+MIN));if(n.p>=0)N[n.p].e.push(n.i);}
  for(let i=N.length-1;i>=0;i--){const n=N[i];n.nb=1;n.poids=n.vu-n.ne;for(const e of n.e){n.nb+=N[e].nb;n.poids+=N[e].poids;}}
  const lig=[];for(let c=A.champion;c>=0;c=N[c].p)lig.unshift(c);const suiv=new Map();lig.forEach((c,k)=>suiv.set(c,lig[k+1]));
  /* l'ordre de gauche a droite : un enfant nait contre son parent ; les enfants nes tot sont donc plus loin. Les cotes sont choisis pour equilibrer. */
  const pop=(n,q)=>{const v=new Float32Array(G+2),pile=[n];while(pile.length){const m=N[pile.pop()];for(let g=m.ne;g<=m.vu;g++)v[g]++;if(!q)for(const e of m.e)pile.push(e);}return v;};
  const bal=new Float32Array(G+2);for(const n of N){let s=0;for(const j of n.e.slice().sort((a,b)=>N[b].poids-N[a].poids)){if(suiv.has(n.i)){if(j===suiv.get(n.i))continue;continue;}N[j].cote=s<=0?1:-1;s+=N[j].cote*N[j].poids;}}
  for(const c of lig){const n=N[c],q=suiv.get(c),aut=n.e.filter(j=>j!==q).sort((a,b)=>N[b].poids-N[a].poids);const juge=v=>{let s=0;for(let g=0;g<v.length;g++)s+=v[g]*bal[g];return s;};
    if(q!==undefined){const v=pop(c,1);for(let g=0;g<N[q].ne;g++)v[g]=0;const s=juge(v)<=0?1:-1;N[q].cote=-s;for(let g=0;g<v.length;g++)bal[g]+=s*v[g];}
    for(const j of aut){const v=pop(j),s=q!==undefined&&N[j].ne>=N[q].ne?-N[q].cote:(juge(v)<=0?1:-1);N[j].cote=s;for(let g=0;g<v.length;g++)bal[g]+=s*v[g];}}
  const ordre=[],visite=i=>{const pile=[[i,0]];while(pile.length){const [k,f]=pile.pop();if(f){ordre.push(k);continue;}const n=N[k],gch=n.e.filter(j=>N[j].cote<0).sort((a,b)=>N[a].ne-N[b].ne||a-b),drt=n.e.filter(j=>N[j].cote>0).sort((a,b)=>N[b].ne-N[a].ne||b-a);for(const j of drt.reverse())pile.push([j,0]);pile.push([k,1]);for(const j of gch.reverse())pile.push([j,0]);}};visite(0);ordre.forEach((k,r)=>{N[k].r=r;});
  /* a chaque generation, les vivants se rangent cote a cote autour de la lignee ; puis chaque trajet est adouci */
  const viv=[...Array(G+1)].map(()=>[]);for(const k of ordre)for(let g=N[k].ne;g<=N[k].vu&&g<=G;g++)viv[g].push(k);
  const env=g=>(.10+.90*lisse(-10,150,g))*(1-.42*lisse(250,G+40,g));let large=0;const tronc=g=>{let c=lig[0];for(const k of lig)if(N[k].ne<=g)c=k;return c;};
  for(const n of N)n.X=[];for(let g=0;g<=G;g++){const L=viv[g],c=L.indexOf(tronc(g)),b=1;large=Math.max(large,c,L.length-1-c);L.forEach((k,r)=>{const e=r-c;N[k].X.push(Math.sign(e)*Math.pow(Math.abs(e),.92)*env(g));});}
  const ech=680/Math.pow(large,.92),sway=g=>26*Math.sin(g/61)+14*Math.sin(g/27+1);
  for(const n of N){n.X=F.adoucir(n.X,3.2);}
  const Xde=(n,g)=>F.lire(n.X.length>1?n.X:[n.X[0],n.X[0]],g-n.ne),px=(n,g)=>{const u=lisse(0,6,g-n.ne),x=n.p>=0&&u<1?mel(px(N[n.p],Math.min(g,N[n.p].vu)),Xde(n,g),u):Xde(n,g);return x;},Y=g=>YB-(YB-YH)*g/G;
  const trace=(n,jus)=>{const L=[];for(let g=n.ne;;g+=1.5){const q=Math.min(g,jus);L.push([X0+px(n,q)*ech+sway(q),q]);if(q>=jus)break;}return L;};
  for(const n of N){n.L=trace(n,n.vu);n.ep=.62+.5*Math.log2(1+Math.min(300,n.nb))/4;n.cl=.17+.10*Math.min(1,Math.log2(n.nb)/6);n.court=n.fin-n.ne<MIN;}
  const or=lig.map((c,k)=>trace(N[c],k+1<lig.length?N[lig[k+1]].ne:G)).flat().filter((p,i,L)=>!i||p[1]>L[i-1][1]);{const x=F.adoucir(or.map(p=>p[0]),5);or.forEach((p,i)=>{p[0]=x[i];});}
  if(process.env.VOIR)console.log('au plus',large,'traits d\'un cote ; lignee',lig.length);
  const NA=60,naissances=new Uint32Array(G+2);for(const n of N)naissances[n.ne]++;for(let g=1;g<=G+1;g++)naissances[g]+=naissances[g-1];
  return function dessiner(T,t){
    F.fond(T,.4);const g=G*lisse(.3,10.4,t),fin=lisse(10.8,12,t),av=lisse(11.2,14.4,t)*G;
    for(const n of N){if(n.ne>g)continue;const L=n.L,mort=n.fin<g?lisse(0,NA,g-n.fin):0,i=n.cl*mel(1.7,.95,mort)*mel(1,.5,fin),z=L.length-1;
      for(let k=0;k<z;k++){const a=L[k],b=L[k+1];if(a[1]>g)break;const u=b[1]>g?(g-a[1])/(b[1]-a[1]||1):1,f=n.court?1-.75*k/z:1,f2=n.court?1-.75*(k+1)/z:1;T.seg(a[0],Y(a[1]),mel(a[0],b[0],u),Y(mel(a[1],b[1],u)),n.ep,GRIS,i*f,i*f2);}}
    if(av>0){let bout=null;for(let k=0;k+1<or.length;k++){const a=or[k],b=or[k+1];if(a[1]>av)break;const u=b[1]>av?(av-a[1])/(b[1]-a[1]||1):1;bout=[mel(a[0],b[0],u),Y(mel(a[1],b[1],u))];T.seg(a[0],Y(a[1]),bout[0],bout[1],1.9,OR,.85);}
      if(bout){T.disque(bout[0],bout[1],7,OR,1,1);F.texte(T,'LE CHAMPION',bout[0],bout[1]-52,3,TXT,.95*lisse(14.1,14.7,t),.5);}}
    const xb=or[0][0];T.disque(xb,YB,7,mc(GRIS,OR,lisse(11.2,11.6,t)),1,lisse(0,.4,t));F.texte(T,'LE PREMIER',xb+26,YB+6,3,TXT,.9*lisse(.1,.7,t));
    F.texte(T,'GÉNÉRATION',130,130,3,TXT,.85*lisse(.2,.8,t));F.texte(T,Math.round(g),130,170,6,TXT,.95*lisse(.2,.8,t));
    F.texte(T,'PILOTES NÉS',130,260,3,GRIS,.95*lisse(.2,.8,t));F.texte(T,naissances[Math.round(g)],130,298,4,GRIS,1*lisse(.2,.8,t));
    return F.finir(T,t);
  };
}
F.lancer(__filename,DUREE,scene);
