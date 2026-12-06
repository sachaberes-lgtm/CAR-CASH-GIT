#!/usr/bin/env node
/* ===== CHAPITRE 6 : LES TOUCHES D'UNE COURSE, POUR L'ANIMATIQUE (6/12/2026, session ch6) =====
   Lit deux traces de ml/ecurie/etude/trajectoire-dans-le-s/epreuve-trace.js (--trace) et leurs sorties (--sortie), une par main, et ecrit
   touches-<graine>.js : par image depuis l'entree dans la grotte, les touches tenues (bits : 1 gauche, 2 droite, 4 bas, 8 nitro ; la fleche haut
   n'est pas dans la trace) et la vitesse ; les images des decisions ; l'image ou l'horloge de l'epreuve part ; l'image de la mort.
   usage : node extraire-touches.js <dossier des traces> <graine humaine> [<graine robot>]   (attend trace-humaine-<g>.json, humaine-<g>.json, trace-robot-<g>.json, robot-<g>.json)
   ecrit touches-partie1.js (lu par index.html). */
'use strict';
const fs=require('fs'),path=require('path');
const [DOS,G,GR0]=process.argv.slice(2),GR=GR0||G;
if(!DOS||!G){console.error('usage : node extraire-touches.js <dossier> <graine>');process.exit(1);}
const out={source:'ml/ecurie/etude/trajectoire-dans-le-s/epreuve-trace.js --graine '+G+' --palier 30 --carte grotte --pilote ml/ecurie/etude/trajectoire-dans-le-s/pilotes/champion.js --traceS 99999 [--robot 3,2] (session ch6) ; bits : 1 gauche, 2 droite, 4 bas, 8 nitro',courses:{}};
for(const n of ['humaine','robot']){
  const G1=n==='robot'?GR:G;
  const a=JSON.parse(fs.readFileSync(path.join(DOS,'trace-'+n+'-'+G1+'.json'))),s=JSON.parse(fs.readFileSync(path.join(DOS,n+'-'+G1+'.json')));
  const im=a.images,i0=im[0][0];
  for(let i=1;i<im.length;i++)if(im[i][0]!==im[i-1][0]+1)throw new Error(n+' : trou dans les images a '+im[i][0]);
  out.courses[n]={graine:+G1,pilote:a.pilote,main:s.robot||'humaine (6,4)',tenuGrotte_s:s.tenu_s,cause:s.cause,image0:i0,
    horloge:s.horloge?s.horloge.image-i0:0,mortImage:s.mort?s.mort.image-i0:null,
    touches:im.map(r=>(r[7]|r[8]<<1|r[9]<<2|r[10]<<3).toString(16)).join(''),
    vitesse:im.map(r=>Math.round(r[6])),
    decisions:a.decisions.map(d=>Math.round(d.t*60)-i0)};
  console.log(n,'images',im.length,'decisions',a.decisions.length,'horloge',out.courses[n].horloge,'mort',out.courses[n].mortImage,'tenu',s.tenu_s,s.cause);
}
fs.writeFileSync(path.join(__dirname,'touches-partie1.js'),'/* donnees reelles des touches (genere par extraire-touches.js, ne pas editer) */\nwindow.TOUCHES='+JSON.stringify(out)+';\n');
