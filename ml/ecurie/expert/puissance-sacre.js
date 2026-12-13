#!/usr/bin/env node
/* ===== LA PUISSANCE DE LA REGLE DU SACRE, par tirage (12/12/2026) =====
   Ne joue rien. Tire des duels « pretendant contre champion » ou l'on CONNAIT le vrai rythme de chacun, leur applique la regle du sacre
   (celle de expert.js : test exact sur les morts, plusieurs regards, abandon, rapport maximal) et compte : combien de fois un pretendant
   EGAL au champion est sacre (la fausse alerte), combien de fois un pretendant qui meurt 10, 20, 30, 50 % moins l'est, et ce que ca coute.
   Une epreuve : la mort suit une loi exponentielle au rythme du pilote (morts/min), coupee a « apres » secondes (en vie).
   Deux regles comparees :
     · « paire »   : la regle d'avant le 12/12. A chaque regard le pretendant ET le champion jouent les memes graines neuves.
     · « dossier » : le pretendant joue seul ; il est compare au DOSSIER du champion (ses epreuves jouees depuis son sacre, jamais choisies).
   usage : node ml/ecurie/expert/puissance-sacre.js [--tirages 20000] [--rythme 0.41] [--apres 520] [--dossier-min 300]
           [--paire 16,3,0.05,0.6] [--dossier 16,6,0.012,0.6]      (graines par regard, regards, alpha, abandon)
   La regle « paire » par defaut redonne les chiffres du diagnostic du 11/12 (2,9 % ; 13,9 % ; 27,7 % ; 74,1 %). */
'use strict';
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const N=+opt('tirages',20000),R0=+opt('rythme',0.41),APRES=+opt('apres',520),DMIN=+opt('dossier-min',300),RMAX=+opt('rapport-max',0.95);
const regle=(s,d)=>{const p=String(opt(s,d)).split(',').map(Number);return {graines:p[0],regards:p[1],alpha:p[2],abandon:p[3]};};
const PAIRE=regle('paire','16,3,0.05,0.6'),DOSSIER=regle('dossier','16,6,0.012,0.6');
let s=(+opt('graine',20261212))>>>0;const rnd=()=>{s=(s+0x6D2B79F5)>>>0;let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
/* une epreuve : {mort, minutes} */
const epreuve=r=>{const t=-Math.log(1-rnd())/r*60;return t>=APRES?{d:0,m:APRES/60}:{d:1,m:t/60};};
const lot=(r,n)=>{let d=0,m=0;for(let i=0;i<n;i++){const e=epreuve(r);d+=e.d;m+=e.m;}return {d,m};};
/* le test exact de expert.js (pMoins) */
function pMoins(dA,tA,dB,tB){const D=dA+dB;if(D===0||!(tA>0)||!(tB>0))return 1;const q=tA/(tA+tB);let p=0,lc=0;
  for(let x=0;x<=dA;x++){if(x>0)lc+=Math.log(D-x+1)-Math.log(x);p+=Math.exp(lc+x*Math.log(q)+(D-x)*Math.log(1-q));}return Math.min(1,p);}
/* un duel ; rend {sacre, epreuves} */
function duel(R,q,dossier){
  let a={d:0,m:0},b=dossier?lot(R0,Math.round(DMIN/ (lot(R0,400).m/400))):{d:0,m:0},cout=0;
  for(let k=0;k<R.regards;k++){
    const x=lot(R0*q,R.graines);a.d+=x.d;a.m+=x.m;cout+=R.graines;
    if(!dossier){const y=lot(R0,R.graines);b.d+=y.d;b.m+=y.m;cout+=R.graines;}
    const p=pMoins(a.d,a.m,b.d,b.m),rap=b.d>0?(a.d/a.m)/(b.d/b.m):null;
    if(p<=R.alpha&&rap!=null&&rap<=RMAX)return {sacre:1,cout};
    if(k+1>=R.regards||p>R.abandon)return {sacre:0,cout};
  }
}
const Q=[1.1,1,0.9,0.8,0.7,0.5],pc=x=>(100*x).toFixed(1).replace('.',',')+' %';
console.log('rythme du champion '+R0+' mort/min, epreuve coupee a '+APRES+' s, '+N+' duels par case ; dossier du champion : '+DMIN+' min');
console.log('rapport = rythme du pretendant / rythme du champion (1 = egal ; 0,8 = meurt 20 % moins)');
for(const [nom,R,dos] of [['paire  ',PAIRE,false],['dossier',DOSSIER,true]]){
  console.log('\nregle « '+nom.trim()+' » : '+R.graines+' graines par regard, '+R.regards+' regards au plus, alpha '+R.alpha+', abandon si p > '+R.abandon+', rapport <= '+RMAX);
  for(const q of Q){let n=0,c=0;for(let i=0;i<N;i++){const r=duel(R,q,dos);n+=r.sacre;c+=r.cout;}
    console.log('  rapport '+String(q).padEnd(4)+' : sacre '+pc(n/N).padStart(7)+' ; '+(c/N).toFixed(1).padStart(5)+' epreuves par tentative');}
}
