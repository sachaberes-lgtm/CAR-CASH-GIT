#!/usr/bin/env node
/* ===== LA SORTIE PAR LE BORD TUE-T-ELLE SELON L'ANGLE ? (29/11/2026, etude « murs des maps fermees ») =====
   Aucune course jouee. Lit sorties/sorties-de-route.json (machine, temoin) et sorties-de-route-sacha.json : par map et par tranche d'angle de
   sortie (rad, l'angle de la caisse avec la route au moment de passer le bord), combien de sorties, combien finissent contre le decor, pour
   chacun des trois lots et pour tous ensemble ; puis les angles medians de chaque lot. usage : node letalite-angle.js */
'use strict';
const S=require('./sorties/sorties-de-route.json').concat(require('./sorties/sorties-de-route-sacha.json'));
const B=[[0,.15],[.15,.3],[.3,.45],[.45,.6],[.6,9]];
const med=a=>{a=a.filter(v=>v!=null).sort((p,q)=>p-q);return a.length?a[Math.floor(a.length/2)]:null;};
for(const m of ['grotte','canyon','ville']){console.log('== '+m+' (sorties par le bord ; mortelles / sorties)');
  const X=S.filter(x=>x.carte===m&&x.type==='bord'&&x.angle!=null);
  for(const [a,b] of B){const Y=X.filter(x=>x.angle>=a&&x.angle<b);
    console.log('  angle '+a+'-'+(b>5?'+':b)+' : '+['machine','temoin','sacha'].map(p=>{const Z=Y.filter(x=>x.pilote===p);return p+' '+Z.filter(x=>x.issue==='mort_mur').length+'/'+Z.length;}).join('  ')+
      '  | tous '+Y.filter(x=>x.issue==='mort_mur').length+'/'+Y.length+' ('+(Y.length?(100*Y.filter(x=>x.issue==='mort_mur').length/Y.length).toFixed(0):'-')+' %)');}
  console.log('  angle median : '+['machine','temoin','sacha'].map(p=>p+' '+med(X.filter(x=>x.pilote===p).map(x=>x.angle))).join('  ')+
    ' | part > 0,45 rad : '+['machine','temoin','sacha'].map(p=>{const Z=X.filter(x=>x.pilote===p);return p+' '+Z.filter(x=>x.angle>=.45).length+'/'+Z.length;}).join('  '));}
