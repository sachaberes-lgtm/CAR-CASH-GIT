/* ===== LE FILM ET LA COURSE REJOUEE ICI SONT-ILS LA MEME COURSE ? (25/12/2026) =====
   Un film tourne ailleurs arrive avec camera.json (la place de la voiture a chaque image) mais sans la trajectoire, donc sans l'instant des pieces.
   On rejoue la course ici, sans ecran, et on compare avant de s'en servir pour les sons : place, km/h, sol ou vol, image par image.
   usage : node meme-course.js <dossier du film> <labo de la course rejouee>     (sort en erreur si ce n'est pas la meme course) */
'use strict';
const fs=require('fs'),zlib=require('zlib'),path=require('path'),[FILM,LABO]=process.argv.slice(2),lire=f=>JSON.parse(fs.readFileSync(path.join(FILM,f),'utf8'));
const S=lire('sons.json'),I=lire('images.json').images,C=lire('camera.json').voitures;let mal=0;
S.voitures.forEach((v,q)=>{
  const T=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(LABO,'trajectoires',v.rejeu+'.json.gz')))),c=n=>T.cols.indexOf(n),P=C[q].poses,E=T.ech;
  const E2=[],K=[];let modes=0,j=0;
  I.forEach((im,k)=>{while(j<E.length-1&&Math.abs(E[j+1][0]-im.course)<=Math.abs(E[j][0]-im.course))j++;const r=E[j];if(Math.abs(r[0]-im.course)>.009||!P[k])return;
    E2.push(Math.hypot(P[k][0]-r[c('x')],P[k][1]-r[c('y')],P[k][2]-r[c('z')]));const sol=r[c('m')]===0;if(sol!==(v.images[k][0]===1))modes++;if(sol&&v.images[k][0]===1)K.push(Math.abs(Math.round(r[c('kmh')]*r[c('vm')])-v.images[k][3]));});
  const med=L=>L.slice().sort((a,b)=>a-b)[L.length>>1],max=L=>Math.max(...L),de=I[0].course,a=I[I.length-1].course,n=T.ev.filter(e=>e[1]==='piece'&&e[0]>=de&&e[0]<=a).length;
  const ok=E2.length>I.length/20&&med(E2)<3&&modes<=2&&med(K)<=3;if(!ok)mal++;
  console.log(`${v.rejeu} : ${ok?'MEME COURSE':'PAS LA MEME'} ; ${E2.length} images comparees, ecart de place median ${med(E2).toFixed(2)} m (max ${max(E2).toFixed(2)}), km/h a ${med(K)} pres (max ${max(K)}), sol ou vol different ${modes} fois ; ${n} pieces dans le film`);});
process.exit(mal?1:0);
