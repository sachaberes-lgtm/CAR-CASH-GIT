#!/usr/bin/env node
/* ===== LE TEMOIN HAUT : LE PILOTE « MACHINE » A PALIER IMPOSE CONTRE SES COURSES NATURELLES (29/11/2026, session principale) =====
   Applique prediction-machine.md § 4 a la lettre, sans rien jouer : pour chaque palier impose N (16, 22, 26, 30), le rapport
     morts par minute a l'epreuve (apres l'horloge)  /  morts par minute au naturel dans la tranche de N (compte final, 48 courses)
   passe s'il est entre 0,4 et 2,5 avec au moins 6 epreuves valides. Les paris du § 5 sont relus a cote.
   lit : machine/resultats.json (analyser.js --dossier machine) et ../echelle-de-bots/main-decomposee/analyse/vie-par-palier-machine.json
   usage (depuis la racine du depot) : node ml/ecurie/etude/niveaux-par-palier/temoin-haut.js     sortie : machine/temoin-haut.json et stdout */
'use strict';
const fs=require('fs'),path=require('path');
const R=JSON.parse(fs.readFileSync(path.join(__dirname,'machine','resultats.json'),'utf8'));
const V=JSON.parse(fs.readFileSync(path.join(__dirname,'..','echelle-de-bots','main-decomposee','analyse','vie-par-palier-machine.json'),'utf8'));
const TRANCHE={16:'16-20',22:'21-25',26:'26-29',30:'30'},PARI={16:[.3,.8],22:[.5,1.3],26:[.8,2],30:[1.2,3]},PARI_MONTEE={16:[0,.10],22:[0,.15],26:[.05,.25],30:[.10,.30]};
const r2=x=>+x.toFixed(2),out={naturel:{courses:V.courses,minutes:V.minutes,morts:V.morts},paliers:[]};
console.log('naturel : '+V.courses+' courses, '+V.minutes+' min, '+V.morts+' morts');
console.log('palier | epreuves | morts/min epreuve (95 %) | tranche naturelle | morts/min naturel (95 %) | rapport | temoin | pari morts/min | pari montee');
for(const N of [16,22,26,30]){
  const b=R.bras['impose-'+N],t=V.tranches.find(x=>x.tranche===TRANCHE[N]),e=b.tenue.mortsParMinute;
  /* le rapport est refait ici sur les comptes bruts (morts et temps), pas sur les valeurs arrondies */
  const tauxE=b.tenue.morts/(b.tenue.tempsTotal_s/60),tauxN=t.morts/t.minutes,rapport=tauxE/tauxN,passe=rapport>=.4&&rapport<=2.5&&b.tenue.courses>=6;
  const pm=b.mortesPendantLaMontee.part,pariTenu=tauxE>=PARI[N][0]&&tauxE<=PARI[N][1],pariM=pm>=PARI_MONTEE[N][0]&&pm<(N<=22?PARI_MONTEE[N][1]:PARI_MONTEE[N][1]+1e-9);
  out.paliers.push({palier:N,epreuves:b.tenue.courses,mortsEpreuve:b.tenue.morts,minutesEpreuve:r2(b.tenue.tempsTotal_s/60),parMinEpreuve:r2(tauxE),ic95Epreuve:[e.bas,e.haut],
    tranche:t.tranche,mortsNaturel:t.morts,minutesNaturel:t.minutes,parMinNaturel:r2(tauxN),ic95Naturel:[t.bas,t.haut],rapport:r2(rapport),passe,
    vieMoyenneEpreuve_s:b.tenue.vieMoyenne_s.moyenne,vieMoyenneNaturel_s:t.vieMoyenne_s,mortesPendantLaMontee:b.mortesPendantLaMontee.n,pariMortsParMin:PARI[N],pariTenu,pariMontee:PARI_MONTEE[N],pariMonteeTenu:pariM,causes:b.tenue.causes});
  console.log([N,b.tenue.courses,r2(tauxE)+' ('+e.bas+' a '+e.haut+')',t.tranche,r2(tauxN)+' ('+t.bas+' a '+t.haut+')',r2(rapport),passe?'PASSE':'NE PASSE PAS',PARI[N].join(' a ')+(pariTenu?' : tenu':' : NON'),
    Math.round(pm*100)+' % ('+PARI_MONTEE[N].map(x=>Math.round(x*100)).join(' a ')+' %)'+(pariM?' : tenu':' : NON')].join(' | '));}
out.tousPassent=out.paliers.every(p=>p.passe);
fs.writeFileSync(path.join(__dirname,'machine','temoin-haut.json'),JSON.stringify(out,null,1)+'\n');
console.log(out.tousPassent?'Les quatre temoins hauts passent.':'Au moins un temoin haut ne passe pas.');
