#!/usr/bin/env node
/* ===== LA CONFIRMATION DU PILOTE « PRUDENT » SUR DES GRAINES NEUVES (29/11/2026, session principale) =====
   Ecrit avant la premiere epreuve de la confirmation. Applique prediction-confirmation.md, sans rien jouer : palier 30, graines 7 000 000 + 43 i,
   i = 16 a 47 (jamais jouees par aucun pilote), le pilote machine et le pilote prudent ; morts et temps roule apres l'horloge, lus dans les
   sorties de chaque epreuve (valide, phase « tenue » ; une epreuve coupee a 300 s compte son temps et aucune mort) ; UN SEUL test : exact, un
   cote, sur les deux comptes de morts compte tenu des deux temps roules ; « confirme » si p < 0,05.
   Controle du compte : --controle relit les 16 premieres graines (../machine et prudent/) et doit retrouver 16 morts en 9,58 min et 16 en 19,85.
   usage (depuis la racine du depot) : node ml/ecurie/etude/niveaux-par-palier/expert-prudent/confirmer.js [--controle]   sortie : confirmation.json */
'use strict';
const fs=require('fs'),path=require('path');
const ICI=__dirname,CONTROLE=process.argv.indexOf('--controle')>=0,r2=x=>+x.toFixed(2);
function binCumul(k,n,q){if(n===0)return 1;let s=0;const lg=x=>{let r=0;for(let i=2;i<=x;i++)r+=Math.log(i);return r;};
  for(let i=0;i<=k;i++)s+=Math.exp(lg(n)-lg(i)-lg(n-i)+i*Math.log(q)+(n-i)*Math.log(1-q));return Math.min(1,s);}
function compte(dossiers){const o={lancees:0,avecHorloge:0,mortesEnMontee:0,sansEpreuve:0,morts:0,secondes:0,vivantesA300s:0,parGraine:{}};
  for(const d of dossiers){const S=path.join(d,'sorties');if(!fs.existsSync(S))continue;
    for(const x of fs.readdirSync(S).filter(x=>/^impose-30-\d+\.json$/.test(x))){const j=JSON.parse(fs.readFileSync(path.join(S,x),'utf8'));o.lancees++;
      if(!j.valide||!j.horloge){if(j.phaseFin==='montee')o.mortesEnMontee++;else o.sansEpreuve++;continue;}
      if(j.phaseFin!=='tenue'){o.mortesEnMontee++;continue;}
      o.avecHorloge++;o.secondes+=j.tenu_s;o.parGraine[j.graine]=j.tenu_s;if(j.morte&&!j.censure)o.morts++;else o.vivantesA300s++;}}
  o.minutes=r2(o.secondes/60);o.parMin=o.secondes?r2(o.morts/(o.secondes/60)):null;return o;}
const M=compte(CONTROLE?[path.join(ICI,'..','machine')]:[path.join(ICI,'confirmation','machine-a'),path.join(ICI,'confirmation','machine-b')]);
const X=compte(CONTROLE?[path.join(ICI,'prudent')]:[path.join(ICI,'confirmation','prudent-a'),path.join(ICI,'confirmation','prudent-b')]);
const n=X.morts+M.morts,q=X.secondes/(X.secondes+M.secondes||1),p=binCumul(X.morts,n,q),rapport=M.morts&&X.secondes?(X.morts/X.secondes)/(M.morts/M.secondes):null;
const communes=Object.keys(X.parGraine).filter(g=>M.parGraine[g]!=null),plus=communes.filter(g=>X.parGraine[g]>M.parGraine[g]).length;
const f=o=>o.lancees+' lancees, '+o.avecHorloge+' avec horloge, '+o.mortesEnMontee+' mortes en montee, '+o.sansEpreuve+' sans epreuve ; '+o.morts+' morts en '+o.minutes+' min = '+o.parMin+' /min ; '+o.vivantesA300s+' en vie a 300 s';
console.log((CONTROLE?'CONTROLE (les 16 premieres graines)':'CONFIRMATION (graines neuves)')+'\n  machine : '+f(M)+'\n  prudent : '+f(X));
console.log('  rapport '+(rapport==null?'-':r2(rapport))+' ; p (un cote) '+(+p.toPrecision(2))+' ; prudent tient plus longtemps sur '+plus+' graines sur '+communes.length+(CONTROLE?'':' -> '+(M.lancees<32||X.lancees<32?'INCOMPLET ('+M.lancees+' et '+X.lancees+' epreuves sur 32)':p<.05?'CONFIRME':'NON CONFIRME')));
if(!CONTROLE)fs.writeFileSync(path.join(ICI,'confirmation.json'),JSON.stringify({machine:Object.assign({},M,{parGraine:undefined}),prudent:Object.assign({},X,{parGraine:undefined}),rapport:rapport==null?null:r2(rapport),p:+p.toPrecision(2),tientPlusLongtemps:plus,grainesCommunes:communes.length,complet:M.lancees>=32&&X.lancees>=32,confirme:M.lancees>=32&&X.lancees>=32&&p<.05},null,1)+'\n');
