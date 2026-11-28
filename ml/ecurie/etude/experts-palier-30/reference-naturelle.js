#!/usr/bin/env node
/* ===== LA REFERENCE NATURELLE DU TEMOIN (28/11/2026, etude « experts-palier-30 ») =====
   Lit (sans rien y ecrire) les courses du temoin c0025 du banc des genes, ml/evolution/banc/etat/courses-2026-48.jsonl, en garde une copie figee
   ici (reference-banc-temoin.jsonl : le banc tourne encore, son fichier grandit) et calcule ce que c0025 vaut NATURELLEMENT une fois au palier 7.
   Le banc ne garde que la fin de chaque course (pieces, survie, palier) : l'instant ou les 400 pieces du palier 7 sont atteintes n'y est pas.
   Deux estimations de la vie restante apres le palier 7, qui l'encadrent :
     · « lineaire » : survie x (1 - 400 / pieces), comme si les pieces tombaient a debit constant (le debit grandit avec la course : cette
       estimation place le palier 7 trop tot, donc donne une vie restante trop LONGUE) ;
     · « a 105 s » : la vie restante des courses encore en vie a 105 s (400 pieces au debit moyen de 227 par minute), quel que soit leur palier.
   La seconde chance : le temoin du banc la prend au palier 12 et plus (13 courses) ; l'epreuve la refuse. Chiffres donnes avec et sans ces courses.
   usage : node ml/ecurie/etude/experts-palier-30/reference-naturelle.js [--relire] (--relire : recalcule depuis la copie figee, sans relire le banc) */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..'),BANC=path.join(RACINE,'ml','evolution','banc','etat','courses-2026-48.jsonl'),COPIE=path.join(__dirname,'reference-banc-temoin.jsonl');
const SHA='6d76492dc893f368c66e53324314b209f8c13d9b';
if(process.argv.indexOf('--relire')<0||!fs.existsSync(COPIE)){
  const l=fs.readFileSync(BANC,'utf8').trim().split('\n').filter(x=>{try{const j=JSON.parse(x);return j.id==='temoin'&&j.pilote===SHA&&j.mesuree&&j.tmax===900;}catch(e){return false;}});
  fs.writeFileSync(COPIE,l.join('\n')+'\n');}
const L=fs.readFileSync(COPIE,'utf8').trim().split('\n').map(x=>JSON.parse(x));
const moy=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN,med=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length?(b.length%2?b[(b.length-1)/2]:(b[b.length/2-1]+b[b.length/2])/2):NaN;},a1=x=>+x.toFixed(1);
const R=L.filter(l=>l.pieces>=400),Rs=R.filter(l=>!l.chancePrise);
const lin=l=>l.survie_s*(1-400/l.pieces);
const S105=L.filter(l=>l.survie_s>=105),S105s=S105.filter(l=>!l.chancePrise);
const gains={};for(const l of R){const g=l.chancePrise?'5 ou plus (seconde chance prise)':String(l.palier-7);gains[g]=(gains[g]||0)+1;}
const out={source:'ml/evolution/banc/etat/courses-2026-48.jsonl (id temoin, pilote '+SHA.slice(0,12)+', tmax 900)',courses:L.length,graines:[Math.min(...L.map(l=>l.graine)),Math.max(...L.map(l=>l.graine))],
  jeu:[...new Set(L.map(l=>l.jeu+'/'+l.jeu_sha+'/'+l.simulateur))],survieMoyenne_s:a1(moy(L.map(l=>l.survie_s))),palierMoyen:+moy(L.map(l=>l.palier)).toFixed(2),secondeChancePrise:L.filter(l=>l.chancePrise).length,
  atteignentLePalier7:R.length,
  vieRestanteLineaire_s:{toutes:{n:R.length,moyenne:a1(moy(R.map(lin))),mediane:a1(med(R.map(lin)))},sansSecondeChance:{n:Rs.length,moyenne:a1(moy(Rs.map(lin))),mediane:a1(med(Rs.map(lin)))}},
  vieRestanteA105s_s:{toutes:{n:S105.length,moyenne:a1(moy(S105.map(l=>l.survie_s-105))),mediane:a1(med(S105.map(l=>l.survie_s-105)))},sansSecondeChance:{n:S105s.length,moyenne:a1(moy(S105s.map(l=>l.survie_s-105))),mediane:a1(med(S105s.map(l=>l.survie_s-105)))}},
  paliersGagnesApresLe7:gains,
  cartesVuesParLesCoursesFiniesAuPalier7ou8:a1(moy(L.filter(l=>l.palier===7||l.palier===8).map(l=>l.cartes.length))),
  causes:L.reduce((o,l)=>{const c=l.causesMorts[0];o[c]=(o[c]||0)+1;return o;},{})};
fs.writeFileSync(path.join(__dirname,'reference-naturelle.json'),JSON.stringify(out,null,1)+'\n');
console.log(JSON.stringify(out,null,1));
