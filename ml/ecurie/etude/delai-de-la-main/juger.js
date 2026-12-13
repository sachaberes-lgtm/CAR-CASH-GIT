#!/usr/bin/env node
/* ===== LE VERDICT DE LA QUESTION 3 (29/11/2026, etude « le delai de la main ») : applique prediction.md, sans rien jouer =====
   Relance ../niveaux-par-palier/analyser.js sur chacun des quatre dossiers de l'essai (essai/<pilote>-a : paliers 5 et 7 ; -b : 9 et 11), puis
   met ensemble les morts et le temps roule apres l'horloge des paliers 5, 7, 9 et 11 et les compare au repere c0025
   (../niveaux-par-palier/resultats.json, non rejoue) : test exact a un cote. « net » si p < 0,01 ; « candidat » si p < 0,05 et rythme plus bas
   d'au moins 20 % ; sinon « rien de net » (et « NET : meurt plus » si le test dans l'autre sens donne p < 0,01).
   Si un dossier n'est pas fini, le dit (epreuves comptees / 32) et juge ce qui est la, marque PROVISOIRE.
   usage (depuis n'importe ou) : node ml/ecurie/etude/delai-de-la-main/juger.js      sortie : sorties/verdict.json et stdout */
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process');
const ICI=__dirname,NPP=path.join(ICI,'..','niveaux-par-palier'),r2=x=>x==null?null:+x.toFixed(2);
const PILOTES=['prevoit-20','prevoit-40'],PALIERS=[5,7,9,11];
function binCumul(k,n,q){if(n===0)return 1;let s=0;const lg=x=>{let r=0;for(let i=2;i<=x;i++)r+=Math.log(i);return r;};
  for(let i=0;i<=k;i++)s+=Math.exp(lg(n)-lg(i)-lg(n-i)+i*Math.log(q)+(n-i)*Math.log(1-q));return Math.min(1,s);}
const lireBras=f=>fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')).bras||{}:{};
const tenue=(B,N)=>{const b=B['impose-'+N];if(!b||!b.tenue||!b.tenue.courses)return null;return {morts:b.tenue.morts,secondes:b.tenue.tempsTotal_s,tenues:b.tenue.courses,lancees:b.lancees};};
const REF=lireBras(path.join(NPP,'resultats.json'));
const out={repere:{},pilotes:{}};let ref={morts:0,secondes:0};
for(const N of PALIERS){const t=tenue(REF,N);out.repere[N]=t;ref.morts+=t.morts;ref.secondes+=t.secondes;}
console.log('repere c0025, paliers 5, 7, 9, 11 : '+ref.morts+' morts en '+r2(ref.secondes/60)+' min = '+r2(ref.morts/(ref.secondes/60))+' /min');
for(const p of PILOTES){const B={};let lignes=0;
  for(const x of ['a','b']){const rel='../delai-de-la-main/essai/'+p+'-'+x,D=path.join(ICI,'essai',p+'-'+x);
    if(!fs.existsSync(path.join(D,'courses.jsonl')))continue;lignes+=fs.readFileSync(path.join(D,'courses.jsonl'),'utf8').split('\n').filter(Boolean).length;
    try{cp.execFileSync(process.execPath,[path.join(NPP,'analyser.js'),'--dossier',rel],{cwd:path.join(ICI,'..','..','..','..'),stdio:'ignore'});}catch(e){console.log(p+'-'+x+' : analyser.js a echoue ('+e.message.slice(0,80)+')');}
    Object.assign(B,lireBras(path.join(D,'resultats.json')));}
  const o={courses_finies:lignes,sur:64,paliers:{}};let s={morts:0,secondes:0},manque=[];
  for(const N of PALIERS){const t=tenue(B,N);o.paliers[N]=t?Object.assign({parMin:r2(t.morts/(t.secondes/60))},t):null;if(t){s.morts+=t.morts;s.secondes+=t.secondes;}else manque.push(N);}
  if(s.secondes>0){const n=s.morts+ref.morts,q=s.secondes/(s.secondes+ref.secondes),rapport=(s.morts/s.secondes)/(ref.morts/ref.secondes);
    const pMieux=binCumul(s.morts,n,q),pPire=1-(s.morts>0?binCumul(s.morts-1,n,q):0);
    o.principal={morts:s.morts,minutes:r2(s.secondes/60),parMin:r2(s.morts/(s.secondes/60)),rapport:r2(rapport),pMieux:+pMieux.toPrecision(2),pPire:+pPire.toPrecision(2),
      verdict:pMieux<.01?'net':(pMieux<.05&&rapport<=.8)?'candidat':pPire<.01?'NET : meurt plus':'rien de net',provisoire:lignes<64||manque.length>0,paliersManquants:manque};}
  out.pilotes[p]=o;
  console.log(p+' : '+lignes+'/64 courses ; '+PALIERS.map(N=>N+': '+(o.paliers[N]?o.paliers[N].morts+' morts/'+r2(o.paliers[N].secondes/60)+' min':'-')).join(' ; '));
  if(o.principal)console.log('   MESURE PRINCIPALE : '+o.principal.morts+' morts en '+o.principal.minutes+' min = '+o.principal.parMin+' /min ; rapport '+o.principal.rapport+' ; p (mieux) '+o.principal.pMieux+' ; p (pire) '+o.principal.pPire+' => '+o.principal.verdict.toUpperCase()+(o.principal.provisoire?' (PROVISOIRE)':''));}
fs.mkdirSync(path.join(ICI,'sorties'),{recursive:true});fs.writeFileSync(path.join(ICI,'sorties','verdict.json'),JSON.stringify(out,null,1)+'\n');
