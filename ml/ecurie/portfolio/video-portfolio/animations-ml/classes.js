/* ===== LES CLASSES, DE E A S (25/12/2026) =====
   Les 17 bots du paquet, dans leur ordre, avec leur vraie mesure (ml/paquet/echelle/classes.json, 12/12/2026) : le niveau du jeu qu'ils atteignent en moyenne
   sur 32 courses, de 3,13 a 28,47 sur 30. Une voiture par bot : elles partent ensemble, chacune s'arrete a son niveau moyen.
   Simplifie : la meme voiture pour tous, la meme vitesse pour tous, une route droite. */
'use strict';
const F=require('./outils/film.js'),{cl,lisse,mel,mc,GRIS,OR,TXT}=F,fs=require('fs'),path=require('path');
const DUREE=14,X0=330,PAS=47.5,Y0=968,DY=50;
function scene(dir){
  const B=JSON.parse(fs.readFileSync(path.join(dir,'classes.json'),'utf8')),V=F.vignette(F.voiture(dir),88,[-1,.62,-.18],{gain:1.35,lum:[-.3,1,-.5]});
  /* une ligne par bot, un peu d'air entre deux classes */
  let y=Y0,av=null;const L=B.map(b=>{if(av&&av!==b.classe)y-=17;const o={y,x:X0+b.palier*PAS,c:b.classe,p:b.palier};av=b.classe;y-=DY*.86;return o;}),CL=[...new Set(L.map(l=>l.c))].map(c=>{const q=L.filter(l=>l.c===c);return {c,y:(q[0].y+q[q.length-1].y)/2,ya:q[0].y,yb:q[q.length-1].y,x:Math.max(...q.map(l=>l.x))};});
  const T0=1.2,TV=6.8,av9=t=>X0+30*PAS*(1-Math.pow(1-cl((t-T0)/TV,0,1),1.35));   /* la meme avance pour toutes */
  const arrive=x=>{for(let t=T0;t<T0+TV;t+=.01)if(av9(t)>=x)return t;return T0+TV;};for(const l of L)l.t=arrive(l.x);for(const c of CL)c.t=Math.max(...L.filter(l=>l.c===c.c).map(l=>l.t))+.25;
  return function dessiner(T,t){
    F.fond(T,.3);const app=lisse(.1,.8,t),front=av9(t);
    for(let n=10;n<=30;n+=10){const x=X0+n*PAS;T.seg(x,Y0+26,x,150,1,GRIS,.16*app);F.texte(T,n,x,Y0+44,3,GRIS,.85*app,.5);}
    F.texte(T,'NIVEAU ATTEINT',X0,Y0+44,3,GRIS,.85*app,0);
    for(const l of L){const S9=l.c==='S'?lisse(l.t,l.t+.6,t):0,x=Math.min(l.x,front),sto=lisse(l.t,l.t+.5,t);
      T.seg(X0,l.y+13,l.x>front?front:l.x,l.y+13,1.5,mc(GRIS,OR,S9),(.42+.35*S9)*app);F.poser(T,V,x,l.y-4,app*mel(1,l.c==='S'?1:.72,sto));}
    for(const c of CL){const a=lisse(c.t,c.t+.6,t),s=c.c==='S'?1:0,col=mc(TXT,OR,s);T.seg(X0-52,c.ya+14,X0-52,c.yb-14,1.4,mc(GRIS,OR,s),.8*a);F.texte(T,c.c,X0-112,c.y-19,5,col,a,.5);}
    return F.finir(T,t);
  };
}
F.lancer(__filename,DUREE,scene);
