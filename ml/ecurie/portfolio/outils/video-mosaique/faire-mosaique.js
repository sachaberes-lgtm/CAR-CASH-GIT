/* (5/12/2026) LA MOSAIQUE, etape 3 : prepare les chiffres affiches sous chaque film (le palier, les pieces, le rang, la mort), image par image.
   Lit, dans le labo a part, pour chaque course de la liste : le rejeu (rejeux/), sa trajectoire (trajectoires/, les evenements « piece »,
   « seconde_chance », « mort »), le controle de la salle de projection (tampon/projection-*.json : REFUSE si le film n'est pas la meme course que
   sans ecran, ecart 0 m) et la serie (tampon/serie-*.json : le mode a chaque dixieme de seconde ; « boom » hors de la fin = l'ecran de la seconde
   chance, pendant lequel l'horloge de la course s'arrete alors que le film continue).
   Ecrit <dossier>/mosaique.json, que lit mosaique.html.
   usage (racine du depot) : node ml/ecurie/portfolio/outils/video-mosaique/faire-mosaique.js <liste.json> <labo> <dossier> */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const A=process.argv.slice(2);if(A.length<3){console.error('usage : faire-mosaique.js <liste.json> <labo> <dossier>');process.exit(1);}
const LISTE=JSON.parse(fs.readFileSync(A[0],'utf8')),LABO=path.resolve(A[1]),DOS=path.resolve(A[2]);fs.mkdirSync(DOS,{recursive:true});
const M=require(path.resolve('ml','bot','mesures.js'));
const lire=f=>JSON.parse(fs.readFileSync(path.join(LABO,f),'utf8'));
const bots=[];let refus=0;
for(const b of LISTE.bots){
  const course=b.id+'-g'+b.graine;
  if(!fs.existsSync(path.join(LABO,'tampon','projection-'+course+'.json'))){console.log('REFUS '+course+' : pas encore filmee');refus++;continue;}
  const R=lire('rejeux/'+course+'.json'),C=lire('tampon/projection-'+course+'.json'),S=lire('tampon/serie-'+course+'.json').serie;
  const T=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(LABO,'trajectoires',course+'.json.gz'))).toString('utf8'));
  /* la regle des films : « la meme course que sans ecran, a chaque decision » (exact), ecart 0 m, autant de decisions des deux cotes. Un compteur
     d'argent qui differe est le signe d'une sauvegarde du jeu qui n'etait pas vierge au tournage (filmer.js) : la course peut alors finir a un
     autre moment meme avec « ecart 0 m ». On refuse. */
  if(!(C.exact===true&&C.ecartMaxMetres===0&&C.decisions&&C.decisions[0]===C.decisions[1]&&!C.imageCoupee&&C.film&&C.film.mode==='exact')){console.log('REFUS '+course+' : exact '+C.exact+', ecart '+C.ecartMaxMetres+' m, decisions '+JSON.stringify(C.decisions)+', image coupee '+C.imageCoupee);refus++;continue;}
  if(!fs.existsSync(path.join(LABO,'videos',course+'.webm'))){console.log('REFUS '+course+' : pas de film');refus++;continue;}
  /* les ecrans de seconde chance : des suites de « boom » dans la serie ; la derniere suite, qui va jusqu'au bout, est la mort */
  const booms=[];for(let k=0;k<S.length;k++){if(S[k][1]!=='boom')continue;let e=k;while(e+1<S.length&&S[e+1][1]==='boom')e++;booms.push([S[k][0],e+1<S.length?S[e+1][0]:null]);k=e;}
  const fin=booms.length&&booms[booms.length-1][1]===null?booms.pop():null;
  if(!fin){console.log('REFUS '+course+' : la serie ne finit pas par la mort');refus++;continue;}
  /* la serie et le controle doivent etre ceux de CE rejeu (jouer.js relance reecrit le rejeu sans toucher au tampon ni au film) */
  if(S[S.length-1][0]!==R.images||C.decisions[0]!==S.length){console.log('REFUS '+course+' : la serie ('+S[S.length-1][0]+' images, '+S.length+' decisions) ou le controle ('+C.decisions[0]+') ne sont pas ceux de ce rejeu ('+R.images+' images) : refilmer');refus++;continue;}
  const imgMort=fin[0],brut=n=>{let p=0;for(const q of booms){if(n>=q[1])p+=q[1]-q[0];else if(n>q[0])p+=n-q[0];}return (Math.min(n,imgMort)-p)/60;},tempsDe=n=>Math.min(T.fin.t,brut(n));
  /* l'horloge, des DEUX cotes : le temps non plafonne a la derniere image doit tomber sur la fin de la trajectoire (a 0,35 s) */
  const ecartFin=Math.abs(brut(R.images)-T.fin.t);
  if(ecartFin>0.35){console.log('REFUS '+course+' : l\'horloge du film finit a '+brut(R.images).toFixed(2)+' s, la course a '+T.fin.t+' s');refus++;continue;}
  /* les pieces : le cumul des evenements ; a la seconde chance le jeu en retire (meme compte que ml/ecurie/echelle.js). L'evenement porte l'heure de
     la mort (l'horloge est figee pendant l'ecran) mais le jeu ne retire les pieces qu'a la REPRISE : on attend que le film soit sorti de l'ecran. */
  const ev=T.ev.slice().sort((x,y)=>x[0]-y[0]),iC=ev.findIndex(e=>e[1]==='seconde_chance');
  const depart2=iC>=0?T.fin.pieces-ev.slice(iC).filter(e=>e[1]==='piece').reduce((a,e)=>a+e[2],0):null;
  const pas=[];{let p=0,c=0;for(const e of ev){if(e[1]==='piece'){p+=e[2];pas.push([e[0],p,-1]);}else if(e[1]==='seconde_chance'){p=depart2;pas.push([e[0],p,c++]);}}}
  const J=Math.ceil(R.images/2)+1,pc=new Array(J),pm=new Array(J),pal=new Array(J);let k=0,cur=0,max=0;
  for(let j=0;j<J;j++){const t=tempsDe(2*j);
    while(k<pas.length&&pas[k][0]<=t+1e-9){const c=pas[k][2];if(c>=0&&booms[c]&&2*j<booms[c][1])break;cur=pas[k][1];if(cur>max)max=cur;k++;}
    pc[j]=cur;pm[j]=max;pal[j]=M.palierDe(max);}
  const o={id:b.id,nom:b.nom,graine:b.graine,film:course+'.webm',images:R.images,J:J,palier:M.palierDe(max),cause:T.fin.cause,duree:T.fin.t,cartes:R.cartes,
    jMort:Math.floor(imgMort/2),chances:booms.map(q=>[Math.floor(q[0]/2),Math.ceil(q[1]/2)]),pal:pal,pc:pc,pm:pm};
  bots.push(o);
  console.log(course+' ('+b.nom+') : palier '+o.palier+', '+o.duree+' s, '+o.cause+', '+R.images+' images, '+booms.length+' seconde(s) chance(s) ('
    +booms.map(q=>((q[1]-q[0])/60).toFixed(1)+' s').join(', ')+'), horloge a la fin : ecart '+ecartFin.toFixed(2)+' s ; '+R.cartes.join(' > '));
}
/* le rang final : par pieces au sommet de toute la course, puis par ordre de la liste (le rang du moment, lui, se calcule dans la page, avec pm) */
const JM=Math.max(0,...bots.map(b=>b.J));
{const v=bots.map((b,i)=>[b.pm[b.J-1],i]).sort((x,y)=>y[0]-x[0]||x[1]-y[1]);v.forEach((x,r)=>{bots[x[1]].rang=r+1;});}
fs.writeFileSync(path.join(DOS,'mosaique.json'),JSON.stringify({titre:LISTE.titre,sousTitre:LISTE.sousTitre,piedClassement:LISTE.piedClassement||'',nom:LISTE.nom,seuils:M.SEUILS,bots:bots}));
const pals=bots.map(b=>b.palier);
console.log((refus?'⚠ '+refus+' course(s) refusee(s) ; ':'')+bots.length+' bots ; paliers '+pals.join(', ')+' ; moyenne '+(pals.reduce((a,x)=>a+x,0)/Math.max(1,pals.length)).toFixed(2)
  +' ; la plus longue : '+(JM/30).toFixed(1)+' s de film ; ecrit '+path.join(path.basename(DOS),'mosaique.json'));
