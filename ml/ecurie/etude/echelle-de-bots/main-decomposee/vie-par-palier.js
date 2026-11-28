#!/usr/bin/env node
/* ===== A QUEL RYTHME UN PILOTE MEURT-IL A CHAQUE PALIER, DANS SES COURSES NATURELLES ? (28/11/2026 au soir, session principale) =====
   Aucune course jouee. Le meme compte que ml/ecurie/etude/niveaux-par-palier/humain.js fait pour Sacha, applique aux parties gardees d'un bot
   (les .json.gz d'un dossier parties/<variante>/, ecrits par course.js) : le palier a chaque instant = palierDe(somme des evenements « piece »),
   ml/bot/mesures.js ; apres une seconde chance les pieces repartent de (pieces finales - pieces ramassees apres la reprise) ; une mort = chaque
   evenement « mort », y compris celle qu'une seconde chance a rattrapee, comptee au palier de cet instant.
   « palier final different du recalcul » (verifie le 29/11 sur les 48 courses de la main machine) : ce n'est pas une erreur de compte. Le
   resultat d'une course garde le SOMMET (palier 30 atteint avant une seconde chance), le recalcul donne le palier A LA FIN (29 apres la
   reprise, qui fait perdre des pieces) : 4 courses sur 48 pour la main machine, 3 pour le temoin.
   L'intervalle a 95 % sur les morts par minute est celui de Poisson (approximation de Byar).
   usage (depuis la racine du depot) :
     node ml/ecurie/etude/echelle-de-bots/main-decomposee/vie-par-palier.js --nom machine --parties ml/ecurie/etude/echelle-de-bots/handicap-essai/parties/machine
   sortie : un tableau sur stdout et analyse/vie-par-palier-<nom>.json */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const RACINE=path.resolve(__dirname,'..','..','..','..','..');
const M=require(path.join(RACINE,'ml','bot','mesures'));
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const NOM=opt('nom',null),DOS=opt('parties',null);
if(!NOM||!DOS){console.log('usage : node vie-par-palier.js --nom <nom> --parties <dossier de .json.gz>');process.exit(1);}
const TR=[[1,3],[4,6],[7,9],[10,12],[13,15],[16,20],[21,25],[26,29],[30,30]];
const r2=x=>x==null?null:+x.toFixed(2);
function byar(d,min){const z=1.96;if(!(min>0))return {morts_par_min:null,bas:null,haut:null};
  const bas=d?d*Math.pow(1-1/(9*d)-z/(3*Math.sqrt(d)),3):0,e=d+1,haut=e*Math.pow(1-1/(9*e)+z/(3*Math.sqrt(e)),3);
  return {morts_par_min:r2(d/min),bas:r2(Math.max(0,bas)/min),haut:r2(haut/min)};}
const fichiers=fs.readdirSync(path.join(RACINE,DOS)).filter(f=>/\.json\.gz$/.test(f)).sort();
const parPalier={},courses=[];
for(const f of fichiers){
  const j=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(RACINE,DOS,f))).toString('utf8')),c=j.partie;
  const ev=c.ev.slice().sort((a,b)=>a[0]-b[0]),T=c.fin.t;
  const iC=ev.findIndex(e=>e[1]==='seconde_chance');
  let depart2=null;if(iC>=0)depart2=c.fin.pieces-ev.slice(iC).filter(e=>e[1]==='piece').reduce((a,e)=>a+e[2],0);
  let pieces=0,t0=0,pal=1;const temps={},morts={};
  const avance=t=>{temps[pal]=(temps[pal]||0)+Math.max(0,Math.min(T,t)-t0);t0=Math.min(T,t);};
  for(const e of ev){
    if(e[0]>T+1e-6)break;
    if(e[1]==='piece'){avance(e[0]);pieces+=e[2];pal=M.palierDe(pieces);}
    else if(e[1]==='seconde_chance'){avance(e[0]);pieces=depart2;pal=M.palierDe(pieces);}
    else if(e[1]==='mort'){avance(e[0]);morts[pal]=(morts[pal]||0)+1;}
  }
  avance(T);
  /* une course arretee par le temps (tmax) ne finit pas par une mort : rien a ajouter */
  courses.push({graine:j.resultat.graine,duree_s:T,palierFin:j.resultat.palier,palierRecalcule:pal,cause:c.fin.cause,morts:Object.values(morts).reduce((a,b)=>a+b,0)});
  for(const k of Object.keys(temps)){const p=parPalier[k]=parPalier[k]||{s:0,morts:0,courses:0};p.s+=temps[k];if(temps[k]>0)p.courses++;}
  for(const k of Object.keys(morts)){const p=parPalier[k]=parPalier[k]||{s:0,morts:0,courses:0};p.morts+=morts[k];}
}
const tranches=TR.map(([a,b])=>{let s=0,d=0,n=0;for(let k=a;k<=b;k++){const p=parPalier[k];if(!p)continue;s+=p.s;d+=p.morts;n=Math.max(n,p.courses);}
  return Object.assign({tranche:a===b?String(a):a+'-'+b,minutes:r2(s/60),morts:d,coursesAuPlus:n},byar(d,s/60),{vieMoyenne_s:d?r2(s/d):null});});
const ecartPalier=courses.filter(c=>c.palierFin!==c.palierRecalcule).length;
const out={nom:NOM,dossier:DOS,courses:courses.length,minutes:r2(courses.reduce((a,c)=>a+c.duree_s,0)/60),morts:courses.reduce((a,c)=>a+c.morts,0),
  palierFinDifferentDuRecalcul:ecartPalier,tranches:tranches,
  parPalier:Object.keys(parPalier).map(Number).sort((a,b)=>a-b).map(k=>({palier:k,secondes:r2(parPalier[k].s),morts:parPalier[k].morts,courses:parPalier[k].courses}))};
fs.mkdirSync(path.join(__dirname,'analyse'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'analyse','vie-par-palier-'+NOM+'.json'),JSON.stringify(out,null,1)+'\n');
console.log(NOM+' : '+out.courses+' courses, '+out.minutes+' min, '+out.morts+' morts ; palier final different du recalcul : '+ecartPalier+' course(s)');
console.log('tranche | minutes | morts | courses (au plus) | morts/min (95 %) | vie moyenne');
for(const t of tranches)console.log(t.tranche+' | '+t.minutes+' | '+t.morts+' | '+t.coursesAuPlus+' | '+(t.morts_par_min==null?'-':t.morts_par_min+' ('+t.bas+' a '+t.haut+')')+' | '+(t.vieMoyenne_s==null?'-':t.vieMoyenne_s+' s'));
