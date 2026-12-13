#!/usr/bin/env node
/* ===== LE CHAMPION DU RYZEN CONTRE c0025, A PALIER TENU (29/11/2026, session principale) =====
   Ecrit pendant que les epreuves tournaient, avant d'en lire une. Applique prediction.md, sans rien jouer :
     · la mesure principale : les morts et le temps roule apres l'horloge, mis ensemble sur les paliers 5, 7, 9 et 11 ; test exact a un cote
       (si les deux pilotes mouraient au meme rythme, chaque mort tomberait chez le champion avec la probabilite q = son temps / les deux temps) ;
       « net » si p < 0,01 ; « va dans le bon sens » si le rythme est plus bas d'au moins 20 % ; sinon « rien de visible » ;
     · palier par palier (3, 5, 7, 9, 11, 13) : le tableau, sans verdict ;
     · le niveau au repere de lecture 0,4 mort par minute : le plus haut palier, en partant du bas, ou le rythme reste a 0,4 ou moins.
   lit : a/, b/, c/ (resultats.json ecrits par analyser.js --dossier champion-ryzen/<x>) et ../resultats.json (le lot de c0025).
   usage (depuis la racine du depot) : node ml/ecurie/etude/niveaux-par-palier/champion-ryzen/comparer.js    sortie : comparaison.json, stdout */
'use strict';
const fs=require('fs'),path=require('path');
const ICI=__dirname,r2=x=>x==null?null:+x.toFixed(2);
const lire=f=>fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')).bras:{};
const C=lire(path.join(ICI,'..','resultats.json')),R=Object.assign({},lire(path.join(ICI,'a','resultats.json')),lire(path.join(ICI,'b','resultats.json')),lire(path.join(ICI,'c','resultats.json')));
function binCumul(k,n,q){if(n===0)return 1;let s=0;const lg=x=>{let r=0;for(let i=2;i<=x;i++)r+=Math.log(i);return r;};
  for(let i=0;i<=k;i++)s+=Math.exp(lg(n)-lg(i)-lg(n-i)+i*Math.log(q)+(n-i)*Math.log(1-q));return Math.min(1,s);}
const un=(B,N)=>{const b=B['impose-'+N];if(!b||!b.tenue||!b.tenue.courses)return null;const t=b.tenue;
  return {lancees:b.lancees,epreuves:b.epreuves,mortesEnMontee:b.mortesPendantLaMontee.n,tenues:t.courses,morts:t.morts,secondes:t.tempsTotal_s,parMin:r2(t.morts/(t.tempsTotal_s/60)),ic95:[t.mortsParMinute.bas,t.mortsParMinute.haut],vie_s:t.vieMoyenne_s.moyenne};};
const test=(x,m)=>{const n=x.morts+m.morts,q=x.secondes/(x.secondes+m.secondes);return {rapport:r2((x.morts/x.secondes)/(m.morts/m.secondes)),pMieux:+binCumul(x.morts,n,q).toPrecision(2),pPire:+(1-(x.morts>0?binCumul(x.morts-1,n,q):0)).toPrecision(2)};};
const out={paliers:[]};
console.log('palier | champion : epreuves avec horloge, mortes en montee, morts, minutes, morts/min (95 %) | c0025 : idem | rapport | p (mieux) | p (pire)');
for(const N of [3,5,7,9,11,13]){const x=un(R,N),m=un(C,N);if(!x||!m){console.log(N+' | '+(x?'':'champion pas encore joue ')+(m?'':'c0025 absent'));continue;}
  const t=test(x,m);out.paliers.push({palier:N,champion:x,c0025:m,rapport:t.rapport,pMieux:t.pMieux,pPire:t.pPire});
  const f=o=>o.epreuves+'/'+o.lancees+', '+o.mortesEnMontee+', '+o.morts+', '+r2(o.secondes/60)+', '+o.parMin+' ('+o.ic95.join(' a ')+')';
  console.log([N,f(x),f(m),t.rapport,t.pMieux,t.pPire].join(' | '));}
const P=[5,7,9,11],ok=P.every(N=>out.paliers.some(p=>p.palier===N));
if(ok){const s=k=>({morts:P.reduce((a,N)=>a+out.paliers.find(p=>p.palier===N)[k].morts,0),secondes:P.reduce((a,N)=>a+out.paliers.find(p=>p.palier===N)[k].secondes,0)});
  const x=s('champion'),m=s('c0025'),t=test(x,m),verdict=t.pMieux<.01?'NET : le champion meurt moins':t.rapport<=.8?'va dans le bon sens, sans etre net':t.pPire<.01?'NET : le champion meurt plus':'rien de visible';
  out.principal={paliers:P,champion:{morts:x.morts,minutes:r2(x.secondes/60),parMin:r2(x.morts/(x.secondes/60))},c0025:{morts:m.morts,minutes:r2(m.secondes/60),parMin:r2(m.morts/(m.secondes/60))},rapport:t.rapport,pMieux:t.pMieux,pPire:t.pPire,verdict};
  console.log('\nMESURE PRINCIPALE (paliers 5, 7, 9, 11 ensemble) : champion '+x.morts+' morts en '+r2(x.secondes/60)+' min = '+out.principal.champion.parMin+' /min ; c0025 '+m.morts+' morts en '+r2(m.secondes/60)+' min = '+out.principal.c0025.parMin+' /min ; rapport '+t.rapport+' ; p (mieux) '+t.pMieux+' ; p (pire) '+t.pPire+' -> '+verdict);}
else console.log('\nmesure principale : il manque des paliers');
const niveau=k=>{let n=0;for(const p of out.paliers){if(p[k].parMin<=.4)n=p.palier;else break;}return n;};
out.niveauAuRepere04={champion:niveau('champion'),c0025:niveau('c0025')};
console.log('niveau au repere 0,4 mort par minute (paliers joues : '+out.paliers.map(p=>p.palier).join(', ')+') : champion '+out.niveauAuRepere04.champion+' ; c0025 '+out.niveauAuRepere04.c0025);
fs.writeFileSync(path.join(ICI,'comparaison.json'),JSON.stringify(out,null,1)+'\n');
