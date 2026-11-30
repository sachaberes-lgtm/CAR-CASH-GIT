#!/usr/bin/env node
/* ===== COMMENT LA CAISSE ARRIVE AU BORD (29/11/2026, etude « murs des maps fermees ») =====
   Aucune course jouee. Complete sorties/autopsie.json : pour chaque mort cible partie du sol, l'angle de la caisse au moment de franchir
   le bord (vitesse laterale / vitesse, sur les deux derniers echantillons au sol), le volant des 0,3 s d'avant compte + s'il ramene vers
   l'axe, le temps passe pres du bord (|lat| > 0,7 demi-largeur) avant de sortir, l'ecart a l'axe 1 s et 2 s avant, et le cote du virage
   (sur canyon et ville seulement : la grotte se tord, son cap horizontal ne dit rien ; gauche = cap qui augmente, verifie sur les x,y,z).
   usage : node approche-bord.js -> sorties/approche-bord.json et stdout */
'use strict';
const fs=require('fs'),path=require('path');const C=require('./commun');
const A=require('./sorties/autopsie.json');const out=[];
const parGraine={};for(const p of ['machine','temoin'])for(const q of C.partiesDe(p))parGraine[p+q.graine]=q.partie;
for(const x of A){const c=parGraine[x.pilote+x.graine],col={};c.cols.forEach((k,i)=>col[k]=i);const E=c.ech,g=(e,k)=>e[col[k]];
  const ev=c.ev.slice().sort((a,b)=>a[0]-b[0]);
  const dec=ev.filter(e=>e[1]==='decol'&&e[0]<=x.t).pop();if(!dec){out.push({...x});continue;}
  const td=dec[0],cote=Math.sign(dec[4])||1;
  const sol=E.filter(e=>g(e,'t')<=td&&g(e,'t')>td-3&&g(e,'m')===0);
  let angle=null;if(sol.length>=2){const a=sol[sol.length-2],b=sol[sol.length-1],dt=g(b,'t')-g(a,'t');const v=Math.max(10,g(b,'kmh')/3.6);
    if(dt>0)angle=Math.atan(((g(b,'lat')-g(a,'lat'))/dt*cote)/v);}
  const der=sol.filter(e=>g(e,'t')>td-.35);const volAxe=der.length?der.reduce((s,e)=>s-g(e,'steer')*cote,0)/der.length:null;
  let tPres=0;for(let i=sol.length-1;i>=0;i--){if(Math.abs(g(sol[i],'lat'))/x.rh_||0)break;}
  const rh=(c.routes[g(E[0],'r')]||{}).rh||28;
  let iP=sol.length-1;while(iP>=0&&g(sol[iP],'lat')*cote>.7*rh)iP--;tPres=iP>=0?td-g(sol[iP],'t'):3;
  const latA=dt=>{const e=E.filter(e=>g(e,'t')<=td-dt).pop();return e&&g(e,'m')===0?+(g(e,'lat')*cote/rh).toFixed(2):null;};
  let virage=null;if(x.carte!=='grotte'&&x.dcap100!=null&&Math.abs(x.dcap100)>5)virage=Math.sign(x.dcap100)===-cote?'dehors':'dedans';
  out.push({...x,angle_sortie:angle!=null?+angle.toFixed(3):null,volant_vers_axe_03:volAxe!=null?+volAxe.toFixed(2):null,
    pres_bord_s:+tPres.toFixed(2),lat_1s:latA(1),lat_2s:latA(2),virage});}
fs.writeFileSync(path.join(__dirname,'sorties','approche-bord.json'),JSON.stringify(out).replace(/\},\{/g,'},\n{')+'\n');
const med=a=>{a=a.filter(v=>v!=null).sort((p,q)=>p-q);return a.length?a[Math.floor(a.length/2)]:null;};
for(const p of ['machine','temoin'])for(const m of ['grotte','canyon','ville']){const X=out.filter(x=>x.pilote===p&&x.carte===m&&x.decol);if(!X.length)continue;
  console.log(p.padEnd(8),m.padEnd(7),'n',X.length,'| angle sortie med',med(X.map(x=>x.angle_sortie)),'>0,52 :',X.filter(x=>x.angle_sortie>.52).length,
   '| volant vers axe med',med(X.map(x=>x.volant_vers_axe_03)),'(>0,5 :',X.filter(x=>x.volant_vers_axe_03>.5).length+', <0 :',X.filter(x=>x.volant_vers_axe_03<0).length+')',
   '| pres du bord med',med(X.map(x=>x.pres_bord_s)),'s | lat 1 s avant med',med(X.map(x=>x.lat_1s)),'2 s',med(X.map(x=>x.lat_2s)),
   '| virage dehors/dedans',X.filter(x=>x.virage==='dehors').length+'/'+X.filter(x=>x.virage==='dedans').length);}
