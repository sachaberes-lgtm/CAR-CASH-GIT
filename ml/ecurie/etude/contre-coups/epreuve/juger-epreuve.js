#!/usr/bin/env node
/* ===== L'EPREUVE A PALIER IMPOSE DU PILOTE « COPIE-15 » SUR DES GRAINES NEUVES (30/11/2026, session principale) =====
   Ecrit avant la premiere epreuve. Applique prediction-epreuve.md, sans rien jouer : paliers 5, 7, 9 et 11 ensemble, graines 7 000 000 + 43 i,
   i = 16 a 47 (jamais jouees a ces paliers), le pilote temoin et le pilote copie-15 ; morts et temps roule apres l'horloge, lus dans les sorties
   de chaque epreuve (valide, phase « tenue » ; une epreuve coupee a 300 s compte son temps et aucune mort) ; UN SEUL test : exact, un cote, sur
   les deux comptes de morts compte tenu des deux temps roules. Le compte est celui de ../../niveaux-par-palier/expert-prudent/confirmer.js.
   Controle du compte : --controle relit les 16 premieres graines du temoin (c0025, ../../niveaux-par-palier/sorties) et doit retrouver
   44 morts en 50,6 minutes.
   usage (depuis la racine du depot) : node ml/ecurie/etude/contre-coups/epreuve/juger-epreuve.js [--controle]   sortie : verdict-epreuve.json */
'use strict';
const fs=require('fs'),path=require('path');
const ICI=__dirname,CONTROLE=process.argv.indexOf('--controle')>=0,r2=x=>+x.toFixed(2),PALIERS=[5,7,9,11],ATTENDU=128;
function binCumul(k,n,q){if(n===0)return 1;let s=0;const lg=x=>{let r=0;for(let i=2;i<=x;i++)r+=Math.log(i);return r;};
  for(let i=0;i<=k;i++)s+=Math.exp(lg(n)-lg(i)-lg(n-i)+i*Math.log(q)+(n-i)*Math.log(1-q));return Math.min(1,s);}
function compte(dossiers,de,a){const o={lancees:0,avecHorloge:0,mortesEnMontee:0,sansEpreuve:0,morts:0,secondes:0,vivantesA300s:0,parGraine:{},parPalier:{}};
  for(const d of dossiers){const S=path.join(d,'sorties');if(!fs.existsSync(S))continue;
    for(const x of fs.readdirSync(S)){const m=/^impose-(\d+)-(\d+)\.json$/.exec(x);if(!m||PALIERS.indexOf(+m[1])<0)continue;
      const i=(+m[2]-7000000)/43;if(i<de||i>a)continue;
      const j=JSON.parse(fs.readFileSync(path.join(S,x),'utf8')),P=o.parPalier[m[1]]=o.parPalier[m[1]]||{morts:0,secondes:0};o.lancees++;
      if(!j.valide||!j.horloge){if(j.phaseFin==='montee')o.mortesEnMontee++;else o.sansEpreuve++;continue;}
      if(j.phaseFin!=='tenue'){o.mortesEnMontee++;continue;}
      o.avecHorloge++;o.secondes+=j.tenu_s;P.secondes+=j.tenu_s;o.parGraine[m[1]+'-'+m[2]]=j.tenu_s;if(j.morte&&!j.censure){o.morts++;P.morts++;}else o.vivantesA300s++;}}
  o.minutes=r2(o.secondes/60);o.parMin=o.secondes?r2(o.morts/(o.secondes/60)):null;
  for(const k in o.parPalier){const P=o.parPalier[k];P.minutes=r2(P.secondes/60);P.parMin=P.secondes?r2(P.morts/(P.secondes/60)):null;delete P.secondes;}return o;}
/* les epreuves LANCEES se comptent dans courses.jsonl (une epreuve morte avant l'imposition du palier n'a pas de fichier dans sorties/) */
function lignes(dossiers){let n=0;for(const d of dossiers){const c=path.join(d,'courses.jsonl');if(!fs.existsSync(c))continue;for(const l of fs.readFileSync(c,'utf8').split(/\r?\n/)){if(!l.trim())continue;try{const j=JSON.parse(l);if(PALIERS.indexOf(+j.palier)>=0&&/^impose-/.test(j.bras||''))n++;}catch(e){}}}return n;}
const f=o=>o.lancees+' arrivees au palier, '+o.avecHorloge+' avec horloge, '+o.mortesEnMontee+' mortes en montee, '+o.sansEpreuve+' sans epreuve ; '+o.morts+' morts en '+o.minutes+' min = '+o.parMin+' /min ; '+o.vivantesA300s+' en vie a 300 s ; par palier '+JSON.stringify(o.parPalier);
if(CONTROLE){const T=compte([path.join(ICI,'..','..','niveaux-par-palier')],0,15);console.log('CONTROLE (c0025, les 16 premieres graines) : '+f(T)+'\n  attendu : 44 morts en 50,6 minutes');process.exit(0);}
const T=compte([path.join(ICI,'temoin-a'),path.join(ICI,'temoin-b')],16,47),X=compte([path.join(ICI,'copie-15-a'),path.join(ICI,'copie-15-b')],16,47);
const n=X.morts+T.morts,q=X.secondes/(X.secondes+T.secondes||1),p=binCumul(X.morts,n,q),rapport=T.morts&&X.secondes?(X.morts/X.secondes)/(T.morts/T.secondes):null;
const communes=Object.keys(X.parGraine).filter(g=>T.parGraine[g]!=null),plus=communes.filter(g=>X.parGraine[g]>T.parGraine[g]).length,moins=communes.filter(g=>X.parGraine[g]<T.parGraine[g]).length;
const nT=lignes([path.join(ICI,"temoin-a"),path.join(ICI,"temoin-b")]),nX=lignes([path.join(ICI,"copie-15-a"),path.join(ICI,"copie-15-b")]),complet=nT>=ATTENDU&&nX>=ATTENDU;
const verdict=!complet?'INCOMPLET ('+nT+' et '+nX+' epreuves lancees sur '+ATTENDU+')':p<.01?'NET':(p<.05&&rapport!=null&&rapport<=.8)?'CANDIDAT':'RIEN DE NET';
console.log('EPREUVE (graines neuves, paliers 5, 7, 9, 11)\n  temoin   : '+f(T)+'\n  copie-15 : '+f(X));
console.log('  rapport '+(rapport==null?'-':r2(rapport))+' ; p (un cote) '+(+p.toPrecision(2))+' ; copie-15 tient plus longtemps sur '+plus+' epreuves, moins longtemps sur '+moins+', sur '+communes.length+' communes -> '+verdict);
fs.writeFileSync(path.join(ICI,'verdict-epreuve.json'),JSON.stringify({temoin:Object.assign({},T,{parGraine:undefined}),copie15:Object.assign({},X,{parGraine:undefined}),rapport:rapport==null?null:r2(rapport),p:+p.toPrecision(2),tientPlusLongtemps:plus,tientMoinsLongtemps:moins,epreuvesCommunes:communes.length,complet:complet,verdict:verdict},null,1)+'\n');
