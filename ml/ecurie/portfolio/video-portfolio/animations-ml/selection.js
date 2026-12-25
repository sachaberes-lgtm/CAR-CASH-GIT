/* ===== LA SELECTION, GENERATION APRES GENERATION (25/12/2026) =====
   24 voitures aux cerveaux tires au hasard, dans le vrai jeu : la recette d'octobre (ml/reel/entrainer.js) rejouee le 25/12/2026 avec 24 voitures et des courses de 15 secondes
   (outils/evolution-24.js). Une ligne = une voiture, sa longueur = la distance qu'elle a vraiment faite. La moitie la moins bonne s'arrete la ; l'autre moitie continue et
   fait 12 enfants, des copies un peu changees. Les parents sont les vrais.
   Simplifie : les generations 1 et 2 sont montrees en entier, les suivantes s'enchainent avec les voitures rangees de la meilleure a la moins bonne ; comme la route change a
   chaque generation, on lisse ces suites (moyenne glissante) pour montrer la tendance, pas le hasard d'une route. */
'use strict';
const F=require('./outils/film.js'),{cl,lisse,mel,mc,GRIS,OR,TXT}=F,fs=require('fs'),path=require('path');
const DUREE=19,X0=300,X1=1760,Y0=226,DY=34;
function scene(dir){
  const G=JSON.parse(fs.readFileSync(path.join(dir,'selection.json'),'utf8')),n=G.length,V=F.vignette(F.voiture(dir),62,[-1,.62,-.18],{gain:1.35,lum:[-.3,1,-.5]}),Y=r=>Y0+DY*r;
  const tri=G.map(g=>g.d.slice().sort((a,b)=>b-a)),lis=[...Array(24)].map((_,r)=>F.adoucir(tri.map(q=>q[r]),2.2)),MAX=Math.max(...lis.map(l=>Math.max(...l)),...G[0].d,...G[1].d)*1.03,X=d=>X0+(X1-X0)*Math.min(1,d/MAX);
  const ordre=g=>g.d.map((_,i)=>i).sort((a,b)=>g.d[b]-g.d[a]);
  /* un acte complet : la course, le tri, la place des gardees, les enfants */
  const actes=[{g:0,t0:.9,k:1},{g:1,t0:7.3,k:.62}],T3=11.4,T4=17.6;
  if(process.env.VOIR)console.log(n+' generations, echelle '+Math.round(MAX));
  const auto=(T,x,y,i,or,gris)=>{F.poser(T,V,x,y-3,i,gris?[GRIS,gris]:null);},ligne=(T,x,y,i,c)=>{if(x>X0+2)T.seg(X0,y+9,x,y+9,1.4,c,i);};
  return function dessiner(T,t){
    F.fond(T,.4);let gen=1;
    for(let q=0;q<2;q++){const A=actes[q],k=A.k,u=(t-A.t0)/k,fin=q?T3:actes[1].t0;if(t>=fin||(q&&t<A.t0))continue;gen=A.g+1;const D=G[A.g].d,O=ordre(G[A.g]),gard=new Set(O.slice(0,12)),front=MAX*1.0*cl(u/2.3,0,1),juge=lisse(2.4,3,u),part=lisse(3.2,3.8,u),range=lisse(3.7,4.5,u),nait=u-4.6,app=q?1:lisse(.1,.8,t);
      /* la ligne ou chaque gardee se rangera : son rang ; ses enfants apparaissent dans les lignes 13 a 24, avec leur vrai parent */
      const suiv=G[A.g+1].p;
      for(let i=0;i<24;i++){const d=Math.min(front,D[i]),garde=gard.has(i),r=O.indexOf(i),y=garde?mel(Y(i),Y(r),range):Y(i),x=mel(X(d),X0,garde?lisse(3.7,4.7,u):0),al=app*(garde?1:1-part);if(al<=.003)continue;
        ligne(T,x,y,(garde?mel(.55,.9,juge):.55)*al,garde?mc(GRIS,OR,juge):GRIS);auto(T,x,y,al*(garde?1:mel(1,.45,juge)),0,garde?0:juge*.9);}
      if(nait>0)for(let e=12;e<24;e++){const par=suiv[e],r=O.indexOf(par),a=lisse(0,.75,nait-(e-12)*.055);if(a<=0)continue;const y=mel(Y(r),Y(e),a),xx=X0-26-46*Math.sin(Math.PI*a*.5);
        let b=null;for(let z=0;z<=14;z++){const w=z/14*a,p=[X0-34-Math.sin(Math.PI*w)*(34+5*(e-12)),mel(Y(r),Y(e),w)];if(b)T.seg(b[0],b[1],p[0],p[1],1.2,OR,.55*(1-lisse(q?1.5:1.25,q?2:1.7,nait)));b=p;}auto(T,X0,y,a);}
    }
    if(t>=T3){const g=1+(n-2)*cl((t-T3)/(T4-T3),0,1),aa=lisse(T3,T3+.9,t);gen=Math.round(g)+1;for(let r=0;r<24;r++){const x=mel(X0,X(F.lire(lis[r],g)),aa),h=r<12;ligne(T,x,Y(r),h?.9:.55,h?OR:GRIS);auto(T,x,Y(r),h?1:.75,0,h?0:.35);}}
    F.texte(T,'GÉNÉRATION '+gen,130,104,5,TXT,.95*lisse(.1,.8,t));
    const mot=(m,a,b,c)=>F.texte(T,m,1790,112,4,c,.95*lisse(a,a+.5,t)*(1-lisse(b-.4,b,t)),1),a0=actes[0].t0;mot('24 VOITURES AU HASARD',.4,a0+2.3,GRIS);mot('ON GARDE LES MEILLEURES',a0+2.5,a0+4.5,OR);mot('LEURS ENFANTS, UN PEU CHANGÉS',a0+4.6,actes[1].t0,OR);mot('ON RECOMMENCE',actes[1].t0,T3+1.5,GRIS);
    return F.finir(T,t);
  };
}
F.lancer(__filename,DUREE,scene);
