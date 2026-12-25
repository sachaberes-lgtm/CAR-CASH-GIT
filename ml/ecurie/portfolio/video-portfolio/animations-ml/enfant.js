/* ===== UN ENFANT : UNE COPIE UN PEU CHANGEE (25/12/2026) =====
   Un vrai parent de la generation 1 et un vrai enfant de la generation 2 (outils/evolution-24.js) : le reseau entier, 15 entrees, 16 neurones, 4 touches, ses 304 liaisons ;
   l'epaisseur = la force de la liaison. L'enfant commence identique, puis les liaisons vraiment modifiees passent en or et prennent leur nouvelle force.
   Simplifie : on ne montre pas les 20 reglages propres aux neurones, ni le signe des liaisons. */
'use strict';
const F=require('./outils/film.js'),{cl,lisse,mel,mc,GRIS,OR,TXT,FOND}=F,fs=require('fs'),path=require('path');
const DUREE=12,NI=15,NH=16,NO=4;
function scene(dir){
  const D=JSON.parse(fs.readFileSync(path.join(dir,'enfant.json'),'utf8')),P=D.parent,E=D.enfant,b2=NI*NH+NH,L=[];
  const col=(n,x,h)=>Array.from({length:n},(_,i)=>[x,580+(i-(n-1)/2)*h]),I=col(NI,-270,42),H=col(NH,0,42),S=col(NO,270,120);
  for(let j=0;j<NH;j++)for(let i=0;i<NI;i++)L.push({a:I[i],b:H[j],k:j*NI+i});for(let o=0;o<NO;o++)for(let j=0;j<NH;j++)L.push({a:H[j],b:S[o],k:b2+o*NH+j});
  for(const l of L){l.p=Math.abs(P[l.k]);l.e=Math.abs(E[l.k]);l.ch=Math.abs(P[l.k]-E[l.k])>1e-5;}const C=L.filter(l=>l.ch).sort((x,y)=>x.a[0]-y.a[0]||x.b[1]-y.b[1]||x.a[1]-y.a[1]);C.forEach((l,i)=>{l.r=i/C.length;});
  if(process.env.VOIR)console.log(L.length+' liaisons, '+C.length+' changees');const ep=w=>.35+2.2*Math.min(1,w/1.2),al=w=>.10+.55*Math.min(1,w/1.0);
  return function dessiner(T,t){
    F.fond(T,.4);const part=lisse(2.2,4,t),xp=mel(960,520,part),xe=mel(960,1400,part),app=lisse(.2,1.2,t);
    const reseau=(x,enf,i)=>{for(const l of L){let w=l.p,o=0;if(enf&&l.ch){o=lisse(0,.5,t-4.9-l.r*3.2);w=mel(l.p,l.e,o);}T.seg(x+l.a[0],l.a[1],x+l.b[0],l.b[1],ep(w)+o*.5,mc(GRIS,OR,o),(al(w)*(1-o)+o*(.45+.45*Math.min(1,w)))*i*(enf&&!l.ch?mel(1,.6,lisse(5,8,t)):1));}
      for(const n of [...I,...H,...S]){T.disque(x+n[0],n[1],10,FOND,i,i);T.anneau(x+n[0],n[1],10,1.4,GRIS,.95*i);}};
    reseau(xp,0,app);if(part>0)reseau(xe,1,lisse(0,.12,part));
    F.texte(T,'LE PARENT',xp,130,5,TXT,.95*app,.5);F.texte(T,"L'ENFANT",xe,130,5,TXT,.95*lisse(.6,1,part),.5);
    F.texte(T,'LA MÊME CHOSE...',xe,985,3,GRIS,lisse(3.6,4.2,t)*(1-lisse(4.8,5.2,t)),.5);F.texte(T,'... UN PEU CHANGÉE',xe,985,3,OR,.95*lisse(5.4,6,t),.5);
    return F.finir(T,t);
  };
}
F.lancer(__filename,DUREE,scene);
