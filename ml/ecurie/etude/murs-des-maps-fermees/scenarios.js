#!/usr/bin/env node
/* ===== LES SCENARIOS DES MORTS CONTRE LES MURS (29/11/2026, etude « murs des maps fermees ») =====
   Aucune course jouee. Ecrits APRES avoir lu autopsie.json, approche-bord.json et les sondes ; appliques dans cet ordre (le premier qui
   convient gagne) aux 97 morts cibles :
     A « sortie de sous la dalle » : la caisse roulait SOUS la dalle dans les 0,5 s avant de decoller (colonne dessous) ;
     B « raccourci voulu en ville » : ville, et le volant tire VERS le bord (moyenne > 0,5 dans les 0,35 s d'avant) ;
     C « saut » : decollage de type saut (pas par le bord) ;
     D « rebond » : le decollage fatal suit une pose de moins de 1 s ;
     E « embardee » : plus de 1 s au sol, la caisse passe le bord avec un angle de 0,3 rad (17 degres) ou plus ;
     F « sortie rasante » : plus de 1 s au sol, angle de moins de 0,3 rad ;
     sinon « aucun ».
   Pour chaque scenario : le compte par pilote et par map, les paliers, la vitesse / croisiere, la nitro, le volant a fond, le cote du virage.
   usage : node scenarios.js -> stdout et sorties/scenarios.json */
'use strict';
const fs=require('fs'),path=require('path');const C=require('./commun');
const A=require('./sorties/approche-bord.json');
const P={};for(const p of ['machine','temoin'])for(const q of C.partiesDe(p))P[p+q.graine]=q.partie;
const NOMS={A:'sortie de sous la dalle',B:'raccourci voulu en ville',C:'saut',D:'rebond (moins de 1 s apres une pose)',E:'embardee (angle >= 0,3 rad)',F:'sortie rasante (angle < 0,3 rad)',Z:'aucun'};
for(const x of A){const c=P[x.pilote+x.graine],col={};c.cols.forEach((k,i)=>col[k]=i);const g=(e,k)=>e[col[k]];
  const dec=c.ev.filter(e=>e[1]==='decol'&&e[0]<=x.t).pop();const td=dec?dec[0]:x.t;
  const sous=c.ech.some(e=>g(e,'t')>td-.5&&g(e,'t')<=td&&g(e,'m')===0&&g(e,'dessous')===1);
  x.sous=sous;
  x.sc=!x.decol?'Z':sous?'A':(x.carte==='ville'&&x.volant_vers_axe_03!=null&&x.volant_vers_axe_03<-.5)?'B':x.decol==='saut'?'C':(x.sol_avant_s!=null&&x.sol_avant_s<1)?'D':
    x.angle_sortie==null?'Z':x.angle_sortie>=.3?'E':'F';}
fs.writeFileSync(path.join(__dirname,'sorties','scenarios.json'),JSON.stringify(A.map(x=>({pilote:x.pilote,graine:x.graine,t:x.t,carte:x.carte,palier:x.palier,scenario:x.sc}))).replace(/\},\{/g,'},\n{')+'\n');
const med=a=>{a=a.filter(v=>v!=null&&isFinite(v)).sort((p,q)=>p-q);return a.length?+a[Math.floor(a.length/2)].toFixed(2):'-';};
console.log('scenario'.padEnd(40)+'total | machine g/c/v (pal 21+) | temoin g/c/v | v/croisiere med | nitro tenue* | volant a fond* | angle med | virage dehors/dedans** | apres pose');
for(const k of Object.keys(NOMS)){const X=A.filter(x=>x.sc===k);if(!X.length){console.log(NOMS[k].padEnd(40)+'0');continue;}
  const cnt=(p)=>['grotte','canyon','ville'].map(m=>X.filter(x=>x.pilote===p&&x.carte===m).length).join('/');
  console.log(NOMS[k].padEnd(40)+String(X.length).padStart(3)+'   | '+cnt('machine')+' ('+X.filter(x=>x.pilote==='machine'&&x.palier>=21).length+') | '+cnt('temoin')+
    ' | '+med(X.map(x=>x.v_sur_croisiere))+' | '+X.filter(x=>x.nitro_avant>=.5).length+' | '+X.filter(x=>x.volant_plein_avant>=.3).length+' | '+med(X.map(x=>x.angle_sortie))+
    ' | '+X.filter(x=>x.virage==='dehors').length+'/'+X.filter(x=>x.virage==='dedans').length+' | '+X.filter(x=>x.sol_avant_s!=null&&x.sol_avant_s<1).length);}
console.log('* nitro tenue = la moitie au moins des echantillons au sol des 1,5 s avant la sortie ; volant a fond = |volant| >= 0,95 sur 30 % au moins de ces echantillons');
console.log('** canyon et ville seulement, virage de plus de 5 degres par 100 m au point de sortie (le cap horizontal ne dit rien dans la grotte qui se tord)');
