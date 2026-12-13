#!/usr/bin/env node
/* ===== L'EXPERT, UNE MOLETTE A LA FOIS : CHAQUE PILOTE CONTRE LE PILOTE MACHINE (29/11/2026, session principale) =====
   Ecrit pendant que les premieres epreuves tournaient, avant d'en lire une. Applique prediction.md § 4 a la lettre, sans rien jouer :
   pour chaque pilote et chaque palier (30 puis 22), ses morts par minute apres l'horloge contre celles du pilote machine sur les memes graines.
     · valide : au moins 12 epreuves avec horloge sur 16 ;
     · « net » / « nuit » : test exact a un cote sur les deux comptes de morts, compte tenu des deux temps roules : si les deux pilotes mouraient
       au meme rythme, chaque mort tomberait chez le candidat avec la probabilite q = son temps / (les deux temps) ; p = P(Bin(n, q) <= ses morts)
       (ou >= pour « nuit ») ; seuil 0,01 ;
     · « candidat » : pas net, mais un rythme au plus egal a la moitie de celui du pilote machine ;
     · les morts pendant la montee en vitesse a part (signalees a 4 ou plus sur 16 au palier 30) ;
     · a cote, pour information (prediction.md § 6) : la part du temps avec la nitro et la vitesse mediane apres l'horloge rapportee a la
       vitesse du palier (journal de l'epreuve, une lecture toutes les 2 s), et les graines ou le candidat tient plus longtemps que le pilote machine.
   lit : <pilote>/resultats.json et <pilote>/sorties/impose-<N>-<graine>.json (analyser.js --dossier expert-une-molette/<pilote>), ../machine/…
   usage (depuis la racine du depot) : node ml/ecurie/etude/niveaux-par-palier/expert-une-molette/comparer.js     sortie : comparaison.json, stdout */
'use strict';
const fs=require('fs'),path=require('path');
const ICI=__dirname,NIV=path.join(ICI,'..'),TABLE=JSON.parse(fs.readFileSync(path.join(ICI,'variantes.json'),'utf8'));
const PARIS={'suit':[1.2,1.9],'bande-10':[.8,1.5],'nitro-decor-05':[1,1.6],'nitro-decor-0':[.6,1.3],'sans-racc':[1.3,1.9]};
const r2=x=>x==null?null:+x.toFixed(2),med=a=>{if(!a.length)return null;const b=a.slice().sort((x,y)=>x-y),n=b.length;return n%2?b[(n-1)/2]:(b[n/2-1]+b[n/2])/2;};
/* P(Bin(n,q) <= k), somme exacte en logarithmes */
function binCumul(k,n,q){if(n===0)return 1;let s=0;const lg=x=>{let r=0;for(let i=2;i<=x;i++)r+=Math.log(i);return r;};
  for(let i=0;i<=k;i++)s+=Math.exp(lg(n)-lg(i)-lg(n-i)+i*Math.log(q)+(n-i)*Math.log(1-q));return Math.min(1,s);}
function lot(dossier,N){
  const f=path.join(dossier,'resultats.json');if(!fs.existsSync(f))return null;
  const b=JSON.parse(fs.readFileSync(f,'utf8')).bras['impose-'+N];if(!b||!b.tenue||!b.tenue.courses)return null;
  const S=path.join(dossier,'sorties'),parGraine={},nitro=[],vit=[];
  for(const x of fs.readdirSync(S).filter(x=>x.indexOf('impose-'+N+'-')===0&&/^impose-\d+-\d+\.json$/.test(x))){
    const j=JSON.parse(fs.readFileSync(path.join(S,x),'utf8'));if(!j.valide||!j.horloge||j.phaseFin!=='tenue')continue;
    parGraine[j.graine]=j.tenu_s;
    const ap=(j.journal||[]).filter(e=>e.t>=j.horloge.t&&e.mode==='drive'&&e.vPalier>0);
    if(ap.length){vit.push(med(ap.map(e=>e.vSol/e.vPalier)));nitro.push(ap.filter(e=>e.nitroOn).length/ap.length);}}
  const t=b.tenue;
  return {lancees:b.lancees,epreuves:b.epreuves,mortesEnMontee:b.mortesPendantLaMontee.n,tenues:t.courses,morts:t.morts,secondes:t.tempsTotal_s,minutes:r2(t.tempsTotal_s/60),
    parMin:r2(t.morts/(t.tempsTotal_s/60)),ic95:[t.mortsParMinute.bas,t.mortsParMinute.haut],vieMoyenne_s:t.vieMoyenne_s.moyenne,vivantesA300s:t.vivantesA300s,causes:t.causes,
    nitroAuSol:r2(med(nitro)),vitesseSurPalier:r2(med(vit)),parGraine};}
const out={date:new Date().toISOString(),paliers:{}};
for(const N of [30,22]){
  const M=lot(path.join(NIV,'machine'),N);if(!M)continue;
  const P={machine:Object.assign({},M,{parGraine:undefined}),pilotes:{}};
  console.log('\nPALIER '+N+' — le pilote machine : '+M.morts+' morts en '+M.minutes+' min = '+M.parMin+' /min ('+M.ic95.join(' a ')+') ; nitro '+M.nitroAuSol+' ; vitesse / palier '+M.vitesseSurPalier);
  console.log('pilote | epreuves avec horloge | mortes en montee | morts | minutes | morts/min (95 %) | rapport | p (mieux) | p (pire) | verdict | vivantes a 300 s | nitro | vitesse/palier | graines ou il tient plus longtemps'+(N===30?' | pari':''));
  for(const v of TABLE.variantes){
    const X=lot(path.join(ICI,v.nom),N);if(!X){console.log(v.nom+' | pas encore joue');continue;}
    const n=X.morts+M.morts,q=X.secondes/(X.secondes+M.secondes),pMieux=binCumul(X.morts,n,q),pPire=1-(X.morts>0?binCumul(X.morts-1,n,q):0);
    const communes=Object.keys(X.parGraine).filter(g=>M.parGraine[g]!=null),plus=communes.filter(g=>X.parGraine[g]>M.parGraine[g]).length,egal=communes.filter(g=>X.parGraine[g]===M.parGraine[g]).length;
    const valide=X.tenues+X.mortesEnMontee>=12&&X.epreuves>=12,rapport=X.parMin!=null&&M.morts?(X.morts/X.secondes)/(M.morts/M.secondes):null;
    const verdict=!valide?'trop d\'epreuves perdues':pMieux<.01?'NET : aide':pPire<.01?'NET : nuit':rapport<=.5?'candidat':'rien de net';
    const pari=N===30?PARIS[v.nom]:null,pariTenu=pari?X.parMin>=pari[0]&&X.parMin<=pari[1]:null;
    P.pilotes[v.nom]=Object.assign({},X,{parGraine:undefined,rapport:r2(rapport),pMieux:+pMieux.toPrecision(2),pPire:+pPire.toPrecision(2),verdict,valide,
      signaleMontee:N===30&&X.mortesEnMontee>=4,grainesCommunes:communes.length,tientPlusLongtemps:plus,egalite:egal,pari,pariTenu});
    console.log([v.nom,X.epreuves+'/'+X.lancees,X.mortesEnMontee+(N===30&&X.mortesEnMontee>=4?' (SIGNALE)':''),X.morts,X.minutes,X.parMin+' ('+X.ic95.join(' a ')+')',r2(rapport),+pMieux.toPrecision(2),+pPire.toPrecision(2),verdict,
      X.vivantesA300s,X.nitroAuSol,X.vitesseSurPalier,plus+' sur '+communes.length+(egal?' ('+egal+' egalites)':'')].concat(pari?[pari.join(' a ')+(pariTenu?' : tenu':' : NON')]:[]).join(' | '));}
  out.paliers[N]=P;}
fs.writeFileSync(path.join(ICI,'comparaison.json'),JSON.stringify(out,null,1)+'\n');
