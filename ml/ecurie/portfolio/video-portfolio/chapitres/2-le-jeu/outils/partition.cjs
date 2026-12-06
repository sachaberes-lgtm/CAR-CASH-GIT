/* ===== CHAPITRE 2 : LA PARTITION DES SONS DU JEU, DEPUIS LES PLANS DU STUDIO (6/12/2026, nuit, session ch2) =====
   Le studio ne garde pas le son ; il ecrit sons.json (par voiture, par image : mode 1 route 2 vol 3 explosion, nitro, argent, km/h, distance a
   la camera, visible). On en tire la partition de son/mixer.cjs (charte-son), en images du fichier colle, avec les sons de la banque du jeu
   ($VIDEO_LABO/charte-son/sons) : decollage (1 -> 2), pose.nette (2 -> 1), chute.vent pendant un vol long, piece (hausse de l'argent, une
   toutes les 4 images au plus, hauteur qui monte comme la serie du jeu), nitro.plein (0 -> 1), crash (-> 3). Niveau selon la distance a la
   camera (-6 dB par doublement au-dela de 15 m, au plus -18 dB), panoramique au centre. Pas de musique (chapitre sans musique, consigne).
   usage : node partition.cjs <sortie.json> <dossier du plan 1> <dossier du plan 2> … [--rogner 36]   (chaque dossier : la sortie de tourner.js, avec
           sons.json ; --rogner : les images d'avance coupees au debut de chaque plan ; un dossier ecrit « dossier::15::30 » a ses propres
           images d'elan coupees, 15 avant et 30 apres : plans.js, l'elan) */
'use strict';
const fs=require('fs'),path=require('path');
const A0=process.argv.slice(2),iR=A0.indexOf('--rogner'),ROG=iR>=0?+A0[iR+1]:0,A=iR>=0?A0.filter((_,i)=>i!==iR&&i!==iR+1):A0;if(A.length<2){console.error('usage : partition.cjs <sortie.json> <plan1/> <plan2/> …');process.exit(1);}
const sons=[];let base=0;
const niveau=d=>-Math.min(18,Math.max(0,6*Math.log2(Math.max(1,d)/15)));
for(const arg of A.slice(1)){
  const [dir,av,ap]=arg.split('::'),r0=av!=null?+av:ROG,r1=ap!=null?+ap:0;
  const S=JSON.parse(fs.readFileSync(path.join(dir,'sons.json'),'utf8')),tout=S.voitures[0].images,im=tout.slice(r0,tout.length-r1);
  let derPiece=-9,serie=0,volDepuis=-1;
  for(let i=1;i<im.length;i++){const p=im[i-1],q=im[i];if(!q||!p)continue;const db=niveau(q[4]),f=base+i;if(!q[5])continue;
    if(p[0]===1&&q[0]===2){sons.push({son:'decollage',image:f,db:db});volDepuis=i;}
    if(p[0]===2&&q[0]===1){sons.push({son:'pose.nette',image:f,db:db});volDepuis=-1;}
    if(q[0]===2&&volDepuis>=0&&i-volDepuis===40)sons.push({son:'chute.vent',image:f,db:db-6});
    if(p[0]!==3&&q[0]===3)sons.push({son:'pose.lourde',image:f,db:db});
    if(!p[1]&&q[1])sons.push({son:'nitro.plein',image:f,db:db-3});
    if(q[2]>p[2]){if(i-derPiece>=4){serie=i-derPiece<20?Math.min(serie+1,12):0;sons.push({son:'piece',image:f,db:db-4,st:serie,prise:'hasard'});derPiece=i;}}}
  base+=im.length;}
fs.writeFileSync(A[0],JSON.stringify({images:base,musique:[],sons:sons,creux:[],graine:2},null,1));
console.log('partition : '+base+' images, '+sons.length+' sons ('+[...new Set(sons.map(s=>s.son))].map(n=>n+' '+sons.filter(s=>s.son===n).length).join(', ')+')');
