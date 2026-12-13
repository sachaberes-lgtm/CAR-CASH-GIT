#!/usr/bin/env node
/* ===== LA REFERENCE HUMAINE : A QUEL RYTHME SACHA MEURT-IL A CHAQUE PALIER ? (28/11/2026, etude « niveaux-par-palier ») =====
   Aucune course jouee. Lit (sans rien y ecrire) les parties de Sacha :
     · ml/bot/etalon/ : les fichiers des 23 et 24/11 que ml/bot/etalon/LISEZ-MOI.md et JOUEURS (ml/bot/etalon.js) donnent a Sacha ;
     · ml/ecurie/etude/echelle-de-bots/parties-28-11/ : les 2 exports du 28/11 (6 parties, toutes a lui).
   Les parties sont comptees par partiesJoueurs (ml/bot/mesures.js) : doublons ecartes, morceaux d'une seconde chance recolles (une partie).
   LE PALIER A CHAQUE INSTANT : les pieces de la course = la somme des evenements « piece » (l'enregistreur note chaque hausse de coinsGot) ;
   palierDe(pieces) (meme fichier, seuils SEUILS lus dans le jeu). Apres une SECONDE CHANCE, le jeu retire des paliers (code/gameplay/seconde-chance.js:188)
   et remet les pieces au seuil : les pieces du morceau d'apres repartent de (pieces finales - pieces ramassees apres la reprise).
   UNE MORT = chaque evenement « mort », y compris celle qu'une seconde chance a rattrapee. Elle est comptee au palier de cet instant.
   Sortie : sorties/humain.json et un tableau sur stdout.
   usage : node ml/ecurie/etude/niveaux-par-palier/humain.js */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const M=require(path.join(RACINE,'ml','bot','mesures'));
const F=['ml/bot/etalon/cashcar-parties-2026-11-23-1950.json','ml/bot/etalon/cashcar-parties-2026-11-23-2020.json','ml/bot/etalon/cashcar-parties-2026-11-24-1213.json',
  'ml/ecurie/etude/echelle-de-bots/parties-28-11/cashcar-parties-2026-11-28-1715.json','ml/ecurie/etude/echelle-de-bots/parties-28-11/cashcar-parties-2026-11-28-1731.json'];
const R=M.partiesJoueurs(F.map(f=>({nom:f,j:JSON.parse(fs.readFileSync(path.join(RACINE,f),'utf8'))})));
const TR=[[1,3],[4,6],[7,9],[10,12],[13,15],[16,20],[21,30]];
/* chi2 et intervalle exact de Poisson (Garwood) */
function lnG(z){const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.001208650973866179,-.000005395239384953];let x=z,y=z,t=x+5.5;t-=(x+.5)*Math.log(t);let s=1.000000000190015;for(let j=0;j<6;j++)s+=c[j]/++y;return -t+Math.log(2.5066282746310005*s/x);}
function P(a,x){if(x<=0)return 0;if(x<a+1){let ap=a,s=1/a,d=s;for(let n=0;n<500;n++){ap++;d*=x/ap;s+=d;if(Math.abs(d)<Math.abs(s)*1e-12)break;}return s*Math.exp(-x+a*Math.log(x)-lnG(a));}
  let b=x+1-a,c=1e300,d=1/b,h=d;for(let i=1;i<500;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const de=d*c;h*=de;if(Math.abs(de-1)<1e-12)break;}
  return 1-Math.exp(-x+a*Math.log(x)-lnG(a))*h;}
function chi2inv(p,k){let lo=0,hi=k*20+50;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(P(k/2,m/2)<p)lo=m;else hi=m;}return (lo+hi)/2;}
const r2=x=>x==null?null:+x.toFixed(2);
function taux(d,min){return {morts_par_min:min>0?r2(d/min):null,bas:min>0?r2((d?chi2inv(.025,2*d)/2:0)/min):null,haut:min>0?r2(chi2inv(.975,2*d+2)/2/min):null};}
const parPalier={},parties=[];
for(const c of R.parties){
  const ev=c.ev.slice().sort((a,b)=>a[0]-b[0]),T=c.fin.t;
  const iC=ev.findIndex(e=>e[1]==='seconde_chance');
  /* les pieces au depart du morceau d'apres la reprise */
  let depart2=null;if(iC>=0){const apres=ev.slice(iC).filter(e=>e[1]==='piece').reduce((a,e)=>a+e[2],0);depart2=c.fin.pieces-apres;}
  let pieces=0,t0=0,pal=1;const temps={},morts={},journal=[];
  const avance=t=>{temps[pal]=(temps[pal]||0)+Math.max(0,Math.min(T,t)-t0);t0=Math.min(T,t);};
  for(const e of ev){
    if(e[0]>T+1e-6)break;
    if(e[1]==='piece'){avance(e[0]);pieces+=e[2];const p=M.palierDe(pieces);if(p!==pal){pal=p;}}
    else if(e[1]==='seconde_chance'){avance(e[0]);pieces=depart2;const p=M.palierDe(pieces);journal.push({t:e[0],chance:true,palierAvant:pal,palierApres:p});pal=p;}
    else if(e[1]==='mort'){avance(e[0]);morts[pal]=(morts[pal]||0)+1;journal.push({t:e[0],mort:e[2],palier:pal});}
  }
  avance(T);
  const nMorts=Object.values(morts).reduce((a,b)=>a+b,0),finMorte=c.fin.cause&&c.fin.cause!=='quitte'&&c.fin.cause!=='temps';
  parties.push({debut:c.debut,duree_s:T,cause:c.fin.cause,piecesFin:c.fin.pieces,piecesFinRecalculees:pieces,secondesChances:c.chances|0,morts:nMorts,finMorte:finMorte,palierMax:Math.max(...Object.keys(temps).filter(k=>temps[k]>0).map(Number)),evenements:journal});
  for(const k of Object.keys(temps)){const p=parPalier[k]=parPalier[k]||{s:0,morts:0,parties:new Set()};p.s+=temps[k];if(temps[k]>0)p.parties.add(c.debut);}
  for(const k of Object.keys(morts)){const p=parPalier[k]=parPalier[k]||{s:0,morts:0,parties:new Set()};p.morts+=morts[k];}
}
const tranches=TR.map(([a,b])=>{let s=0,d=0;const pa=new Set();for(let k=a;k<=b;k++){const p=parPalier[k];if(!p)continue;s+=p.s;d+=p.morts;p.parties.forEach(x=>pa.add(x));}
  const min=s/60;return Object.assign({tranche:a+'-'+b,minutes:r2(min),morts:d,parties:pa.size},taux(d,min),{vieMoyenne_s:d?r2(s/d):null});});
const tot={minutes:r2(parties.reduce((a,p)=>a+p.duree_s,0)/60),morts:parties.reduce((a,p)=>a+p.morts,0)};
const out={source:F,parties:parties.length,lues:R.lues,doublons:R.doublons,recollees:R.recollees,ecartees:R.ecartees,total:tot,tranches:tranches,
  parPalier:Object.keys(parPalier).map(Number).sort((a,b)=>a-b).map(k=>({palier:k,secondes:r2(parPalier[k].s),morts:parPalier[k].morts,parties:parPalier[k].parties.size})),parties:parties};
fs.mkdirSync(path.join(__dirname,'sorties'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'sorties','humain.json'),JSON.stringify(out,null,1)+'\n');
console.log('parties de Sacha : '+parties.length+' (lues '+R.lues+', doublons '+R.doublons+', recollees '+R.recollees+', ecartees '+R.ecartees+') ; '+tot.minutes+' min ; '+tot.morts+' morts');
console.log('tranche | minutes | morts | parties | morts/min (95 %) | vie moyenne');
for(const t of tranches)console.log(t.tranche+' | '+t.minutes+' | '+t.morts+' | '+t.parties+' | '+t.morts_par_min+' ('+t.bas+' a '+t.haut+') | '+(t.vieMoyenne_s==null?'-':t.vieMoyenne_s+' s'));
for(const p of parties)console.log(p.debut+' '+p.duree_s+' s, palier max '+p.palierMax+', pieces '+p.piecesFin+' (recalc '+p.piecesFinRecalculees+'), chances '+p.secondesChances+' : '+JSON.stringify(p.evenements));
