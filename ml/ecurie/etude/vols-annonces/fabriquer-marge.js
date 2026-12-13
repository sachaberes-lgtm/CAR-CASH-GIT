#!/usr/bin/env node
/* ===== QUESTION 3 : LA REGLE « MARGE D'AIR AVANT LA FIGURE » (30/11/2026, agent de la session principale) =====
   Ce que les questions 1 et 2 designent : la seconde perdue d'une sortie voulue vient de la figure (ses deux appuis NITRO font monter la
   caisse ; la pose prevue recule ; une fois sur trois le retour manque d'air et le pilote tient le reacteur, ce qui allonge encore le vol).
   Aujourd'hui une figure part si l'air restant depasse la duree restante de la facon tenue de 0,8 s. MESURE (q3-marge.js, 30 premieres
   figures de sorties voulues, 6 courses) : marge sous 2 s, bascule au reacteur 8 sur 17 et depassement median 1,2 a 1,5 s ; marge de 2 s ou
   plus, 3 sur 13 et 0,32 s.
   UNE REGLE, DEUX DOSES : dans une sortie voulue de la regle « voltige » SEULEMENT (note V|E ; pas les raccourcis, qui tiennent leur duree),
   la figure exige une marge de 2,0 s (voltige-marge-20) ou 1,6 s (voltige-marge-16) au lieu de 0,8 s. Rien d'autre ne change : base =
   pilotes/voltige-3-trace.js (voltige-3 + les notes, meme course), la main ne change pas.
   Le pilote retient « sortie de la regle » par un champ neuf (m.sortie.e9 a l'engagement, m.volE au decollage).
   usage (racine du depot) : node ml/ecurie/etude/vols-annonces/fabriquer-marge.js   (ecrit pilotes/voltige-marge-20.js, -16.js, sorties/fabriquer-marge.txt) */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const {charger}=require(path.join(RACINE,'ml','bot','piloter'));
const SRC=fs.readFileSync(path.join(__dirname,'pilotes','voltige-3-trace.js'),'utf8');
const combien=(t,a)=>t.split(a).length-1,L=[];let faute=0;
function remplacer(t,a,b,nom){if(combien(t,a)!==1){L.push('ECHEC '+nom+' : '+JSON.stringify(a.slice(0,50))+' apparait '+combien(t,a)+' fois');faute++;return t;}return t.replace(a,()=>b);}
const ref=charger('voltige-3-trace.js',{source:SRC}).profil;
for(const [nom,marge] of [['voltige-marge-20','2.0'],['voltige-marge-16','1.6']]){let t=SRC;
  t=remplacer(t,"m.nRacc=(m.nRacc|0)+1;m.nEnnui=(m.nEnnui|0)+1;","m.nRacc=(m.nRacc|0)+1;m.nEnnui=(m.nEnnui|0)+1;m.sortie.e9=1;",nom);
  t=remplacer(t,"m.t0v=m.sortie?","m.volE=!!(m.sortie&&m.sortie.e9);m.t0v=m.sortie?",nom);
  t=remplacer(t,"&&(!f.air||f.air.reste>(+tenuPose.t||0)+.8)","&&(!f.air||f.air.reste>(+tenuPose.t||0)+(m.volE?"+marge+":.8))   /* (vols-annonces, 30/11) MARGE AVANT LA FIGURE : "+marge+" s dans une sortie voulue de la regle */\n     ",nom);
  fs.writeFileSync(path.join(__dirname,'pilotes',nom+'.js'),t);
  const p=charger(nom+'.js',{source:t}),meme=JSON.stringify(p.profil)===JSON.stringify(ref);if(!meme)faute++;
  const a=SRC.split('\n'),b=t.split('\n');
  L.push('== '+nom+' : '+b.length+' lignes ('+a.length+' pour voltige-3-trace) ; profil de la main '+(meme?'IDENTIQUE':'DIFFERENT')+' ('+p.profilSha+')');}
L.push('RESULTAT : '+(faute?faute+' ECHEC(S)':'deux pilotes ecrits ; la main est celle de voltige-3'));
fs.writeFileSync(path.join(__dirname,'sorties','fabriquer-marge.txt'),L.join('\n')+'\n');console.log(L.join('\n'));process.exit(faute?1:0);
