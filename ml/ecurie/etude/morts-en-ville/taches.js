#!/usr/bin/env node
/* ===== LA LISTE DES EPREUVES D'UN BRAS (12/12/2026, etude « morts-en-ville ») =====
   Ecrit les taches que lot.js jouera : --n graines de la famille de l'epreuve, 7 000 000 + 43 x i, i a partir de --depart. La selection de
   l'expert prend ses graines a i = 1 000 (entrainement), 500 000 (validation) et 900 000 (coffre) ; le banc de l'usine a 2 000 000 ; les essais
   de l'usine a 2 500 000 : cette etude prend i = 3 000 000 et plus (banc general) et 3 100 000 et plus (ville tenue), que personne ne joue.
   usage : node taches.js --bras <nom> --pilote <fichier depuis la racine> --depart 3000000 --n 48 [--carte ville] [--trace] --sortie <f.jsonl> */
'use strict';
const fs=require('fs');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;},drapeau=k=>A.indexOf('--'+k)>=0;
const BRAS=opt('bras'),PILOTE=opt('pilote'),DEPART=+opt('depart'),N=+opt('n'),CARTE=opt('carte',null),SORTIE=opt('sortie');
if(!BRAS||!PILOTE||!(DEPART>=0)||!(N>0)||!SORTIE){process.stderr.write('usage : node taches.js --bras nom --pilote f --depart i --n k [--carte ville] [--trace] --sortie f.jsonl\n');process.exit(1);}
const L=[];
for(let k=0;k<N;k++){const g=7000000+43*(DEPART+k);
  const t={cle:BRAS+(CARTE?'-'+CARTE:'')+'-'+g,bras:BRAS,graine:g,pilote:PILOTE};
  if(CARTE){t.carte=CARTE;t.epreuve='epreuve-carte.js';}
  if(drapeau('trace'))t.trace='ml/ecurie/etude/morts-en-ville/traces/'+BRAS+(CARTE?'-'+CARTE:'')+'/'+g+'.json';
  L.push(JSON.stringify(t));}
fs.writeFileSync(SORTIE,L.join('\n')+'\n');
console.log(N+' taches ecrites dans '+SORTIE+' (graines '+(7000000+43*DEPART)+' a '+(7000000+43*(DEPART+N-1))+')');
