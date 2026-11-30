#!/usr/bin/env node
/* ===== LE TABLEAU DES NIVEAUX : A QUEL RYTHME CHAQUE PILOTE MEURT A CHAQUE PALIER (29/11/2026, session principale) =====
   Aucune course jouee. Met cote a cote, pour chaque palier impose :
     · le rythme des morts de c0025 (main clavier) a l'epreuve (resultats.json, ecrit par analyser.js) ;
     · celui du pilote « machine » a l'epreuve, aux quatre paliers ou il a ete mesure (machine/resultats.json) ;
     · le rythme au naturel des deux pilotes dans la tranche du palier (48 courses chacun, essai du handicap :
       ../echelle-de-bots/main-decomposee/analyse/vie-par-palier-temoin.json et -machine.json) ;
     · le rythme de Sacha dans la tranche (sorties/humain.json, 16 parties).
   Le repere « au rythme de Sacha » = 0,4 mort par minute au plus (le haut de ce que Sacha fait aux paliers 1 a 12 : 0,09 a 0,37). CE SEUIL A
   ETE CHOISI APRES AVOIR VU LES CHIFFRES : c'est une aide de lecture, pas un verdict ecrit d'avance ; c'est a Sacha de le fixer.
   usage (depuis la racine du depot) : node ml/ecurie/etude/niveaux-par-palier/niveaux.js      sortie : niveaux.json et stdout */
'use strict';
const fs=require('fs'),path=require('path'),lire=f=>JSON.parse(fs.readFileSync(path.join(__dirname,f),'utf8'));
const C=lire('resultats.json'),Mc=lire('machine/resultats.json'),H=lire('sorties/humain.json');
const VT=lire('../echelle-de-bots/main-decomposee/analyse/vie-par-palier-temoin.json'),VM=lire('../echelle-de-bots/main-decomposee/analyse/vie-par-palier-machine.json');
const TR=[[1,3],[4,6],[7,9],[10,12],[13,15],[16,20],[21,25],[26,29],[30,30]],SEUIL=0.4;
const nomT=N=>{const t=TR.find(([a,b])=>N>=a&&N<=b);return t[0]===t[1]?String(t[0]):t[0]+'-'+t[1];};
const r2=x=>x==null?null:+x.toFixed(2);
const epreuve=(R,N)=>{const b=R.bras['impose-'+N];if(!b||!b.tenue||!b.tenue.courses)return null;const t=b.tenue;
  return {epreuves:t.courses,lancees:b.lancees,sansEpreuve:b.lancees-b.epreuves,mortesEnMontee:b.mortesPendantLaMontee.n,morts:t.morts,minutes:r2(t.tempsTotal_s/60),parMin:r2(t.morts/(t.tempsTotal_s/60)),bas:t.mortsParMinute.bas,haut:t.mortsParMinute.haut,vie_s:t.vieMoyenne_s.moyenne};};
const naturel=(V,N)=>{const t=V.tranches.find(x=>x.tranche===nomT(N));return t&&t.minutes>0?{tranche:t.tranche,minutes:t.minutes,morts:t.morts,parMin:t.morts_par_min,bas:t.bas,haut:t.haut}:null;};
const sacha=N=>{const t=H.tranches.find(x=>{const [a,b]=x.tranche.split('-').map(Number);return N>=a&&N<=(b||a);});return t?{tranche:t.tranche,minutes:t.minutes,morts:t.morts,parMin:t.morts_par_min,bas:t.bas,haut:t.haut}:null;};
const f=x=>x?x.parMin+' ('+x.bas+'-'+x.haut+')':'-';
const paliers=Object.keys(C.bras).filter(k=>/^impose-/.test(k)).map(k=>+k.slice(7)).sort((a,b)=>a-b),out=[];
console.log('palier | c0025 epreuve (n) | c0025 naturel | machine epreuve (n) | machine naturel | Sacha | c0025 <= '+SEUIL+' ? | machine <= '+SEUIL+' ?');
for(const N of paliers){const ce=epreuve(C,N),me=epreuve(Mc,N),cn=naturel(VT,N),mn=naturel(VM,N),s=sacha(N);
  const lu=x=>!x?null:x.haut<=SEUIL?'oui, meme a la borne haute':x.parMin<=SEUIL?'oui (la borne haute depasse)':x.bas>SEUIL?'non, meme a la borne basse':'non (la borne basse est dessous)';
  out.push({palier:N,c0025:{epreuve:ce,naturel:cn,lecture:lu(ce)},machine:{epreuve:me,naturel:mn,lecture:lu(me)},sacha:s});
  console.log([N,f(ce)+(ce?' ('+ce.epreuves+')':''),f(cn),f(me)+(me?' ('+me.epreuves+')':''),f(mn),f(s),lu(ce)||'-',lu(me)||'-'].join(' | '));}
fs.writeFileSync(path.join(__dirname,'niveaux.json'),JSON.stringify({seuilDeLecture:SEUIL,seuilChoisiApresLesChiffres:true,paliers:out},null,1)+'\n');
