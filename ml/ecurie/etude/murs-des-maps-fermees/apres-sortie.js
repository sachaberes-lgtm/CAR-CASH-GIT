#!/usr/bin/env node
/* ===== LES 0,5 PREMIERES SECONDES APRES LA SORTIE PAR LE BORD (29/11/2026, etude « murs des maps fermees ») =====
   Aucune course jouee. Sorties par le bord sur grotte, canyon, ville (machine, temoin, parties de Sacha) : la duree du vol et son issue,
   le volant tenu dans les 0,3 premieres secondes du vol (|steer| moyen, part a fond, signe : + = vers la route), la nitro, et la hauteur
   atteinte (colonne h). Par map et par lot, pour les sorties a angle 0,3 rad et plus (la ou Sacha survit et les bots non, voir letalite-angle).
   usage : node apres-sortie.js */
'use strict';
const C=require('./commun');const S=require('./sorties/sorties-de-route.json').concat(require('./sorties/sorties-de-route-sacha.json'));
const P={};for(const p of ['machine','temoin','sacha'])for(const q of C.partiesDe(p))P[p+q.graine]=q.partie;
const med=a=>{a=a.filter(v=>v!=null&&isFinite(v)).sort((p,q)=>p-q);return a.length?+a[Math.floor(a.length/2)].toFixed(2):null;};
for(const m of ['grotte','canyon','ville'])for(const p of ['machine','temoin','sacha']){
  const X=S.filter(x=>x.pilote===p&&x.carte===m&&x.type==='bord'&&x.angle>=.3);if(!X.length)continue;const R=[];
  for(const x of X){const c=P[p+x.graine],col={};c.cols.forEach((k,i)=>col[k]=i);const g=(e,k)=>e[col[k]];
    const ev=c.ev.find(e=>e[1]==='decol'&&Math.abs(e[0]-x.t)<1e-6),cote=ev?Math.sign(ev[4])||1:1;
    const F=c.ech.filter(e=>g(e,'t')>x.t&&g(e,'t')<=x.t+.33&&g(e,'m')!==0);
    R.push({x,steerAbs:F.length?F.reduce((s,e)=>s+Math.abs(g(e,'steer')),0)/F.length:null,versRoute:F.length?F.reduce((s,e)=>s-g(e,'steer')*cote,0)/F.length:null,
      nit:F.length?F.filter(e=>g(e,'nit')===1).length/F.length:null,h:F.length?Math.max(...F.map(e=>g(e,'h'))):null});}
  const M=R.filter(r=>r.x.issue==='mort_mur'),V=R.filter(r=>r.x.issue!=='mort_mur');
  const d=(L,k)=>med(L.map(r=>r[k]));
  console.log(m.padEnd(7)+p.padEnd(8)+' sorties >=0,3 rad : '+R.length+', mortelles '+M.length+' | vol med (s) mort '+med(M.map(r=>r.x.vol_s))+' survie '+med(V.map(r=>r.x.vol_s))+
    ' | issue des survivantes : pose '+V.filter(r=>r.x.issue==='pose').length+', autre '+V.filter(r=>r.x.issue!=='pose').length+
    ' | |volant| 0,3 s : mort '+d(M,'steerAbs')+' survie '+d(V,'steerAbs')+' | volant vers la route : mort '+d(M,'versRoute')+' survie '+d(V,'versRoute')+
    ' | nitro : '+d(M,'nit')+' / '+d(V,'nit')+' | h max : '+d(M,'h')+' / '+d(V,'h'));}
