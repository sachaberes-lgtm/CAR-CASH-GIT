#!/usr/bin/env node
/* ===== LES MESURES DE LA QUESTION 1, AVEC LEUR INTERVALLE (29/11/2026, etude « le delai de la main ») =====
   Lit sorties/extrait.json (fait par extraire.js). Pour chaque pilote et chaque tranche de paliers, calcule les mesures de chaque explication
   et un intervalle a 95 % par tirage des parties avec remise (1000 tirages ; 16 parties seulement pour Sacha : l'intervalle est large).
   usage : node mesurer.js [--voir avance|virage|placement|vitesse|dosage|rattrapage|morts]   (ecrit sorties/mesures.json et sorties/mesures.txt) */
'use strict';
const fs=require('fs'),path=require('path');const D=require('./commun-delai');
const X=JSON.parse(fs.readFileSync(path.join(__dirname,'sorties','extrait.json'),'utf8'));const LAGS=X.lags;
const A=process.argv.slice(2),VOIR=(A.indexOf('--voir')>=0?A[A.indexOf('--voir')+1]:'morts');
const TRS=['1-3','4-6','7-9','10-12','13-15','16-20','4-15'];
/* la tranche 4-15 : les quatre tranches du milieu mises ensemble, partie par partie */
function fusion(A){const P=['4-6','7-9','10-12','13-15'].map(k=>A[k]).filter(Boolean);if(!P.length)return null;const o=JSON.parse(JSON.stringify(P[0]));
  for(const q of P.slice(1)){for(const k of Object.keys(o)){if(typeof o[k]==='number')o[k]+=q[k];}o.vir=o.vir.concat(q.vir);o.lag.forEach((l,j)=>l.forEach((_,i)=>l[i]+=q.lag[j][i]));}return o;}
for(const PP of Object.values(X.pilotes))for(const A of PP)A['4-15']=fusion(A);
const somme=(L,f)=>L.reduce((a,o)=>a+(o?f(o):0),0);
const med=a=>{a=a.filter(x=>x!=null).sort((p,q)=>p-q);return a.length?a[Math.floor(a.length/2)]:null;};
const moy=a=>{a=a.filter(x=>x!=null);return a.length?a.reduce((p,q)=>p+q,0)/a.length:null;};
/* le decalage ou la correlation volant / courbure est la plus forte (interpolation parabolique entre les decalages voisins) */
function pic(L){const r=LAGS.map((_,j)=>{let n=0,sx=0,sy=0,sxx=0,syy=0,sxy=0;for(const o of L){if(!o)continue;const q=o.lag[j];n+=q[0];sx+=q[1];sy+=q[2];sxx+=q[3];syy+=q[4];sxy+=q[5];}
  if(n<50)return null;const cv=sxy/n-sx*sy/n/n,vx=sxx/n-sx*sx/n/n,vy=syy/n-sy*sy/n/n;return cv/Math.sqrt(vx*vy);});
  if(r.some(x=>x==null))return null;let j=0;r.forEach((x,i)=>{if(x>r[j])j=i;});
  let d=0;if(j>0&&j<r.length-1){const a=r[j-1],b=r[j],c=r[j+1],den=a-2*b+c;if(den<0)d=.5*(a-c)/den;}
  return {lag:LAGS[j]+d*.05,r:r[j],r0:r[20]};}
const vir=L=>[].concat(...L.filter(Boolean).map(o=>o.vir));
const MES={
  morts:{min:L=>somme(L,o=>o.t)/60,minSol:L=>somme(L,o=>o.sol)/60,morts:L=>somme(L,o=>o.morts),morts_min:L=>somme(L,o=>o.morts)/(somme(L,o=>o.t)/60)},
  avance:{lag_pic_s:L=>(pic(L)||{}).lag,r_pic:L=>(pic(L)||{}).r,r_a_0:L=>(pic(L)||{}).r0},
  virage:{virages:L=>vir(L).length,depart_med_s:L=>med(vir(L).map(v=>v[0])),depart_moy_s:L=>moy(vir(L).map(v=>v[0]).filter(x=>x!=null)),
    centre_moy_s:L=>moy(vir(L).map(v=>v[1])),part_sans_depart:L=>{const V=vir(L);return V.length?V.filter(v=>v[0]==null).length/V.length:null;},part_deja:L=>{const V=vir(L);return V.length?V.filter(v=>v[2]).length/V.length:null;}},
  placement:{lat_abs:L=>somme(L,o=>o.latAbs)/somme(L,o=>o.sol),lat_sup07:L=>somme(L,o=>o.lat07)/somme(L,o=>o.sol),
    avant_virage_interieur:L=>moy(vir(L).map(v=>v[3])),avant_virage_sup07:L=>moy(vir(L).map(v=>v[4]))},
  vitesse:{v_sur_croisiere:L=>somme(L,o=>o.vr)/somme(L,o=>o.sol),nitro_sol:L=>somme(L,o=>o.nit)/somme(L,o=>o.sol),drift_sol:L=>somme(L,o=>o.drift)/somme(L,o=>o.sol),
    avant_virage_v:L=>moy(vir(L).map(v=>v[5])),avant_virage_nitro:L=>moy(vir(L).map(v=>v[6])),avant_virage_drift:L=>moy(vir(L).map(v=>v[7])),variation_v_2s:L=>moy(vir(L).map(v=>v[8]))},
  dosage:{coups_min_sol:L=>somme(L,o=>o.coups)/(somme(L,o=>o.sol)/60),duree_coup_s:L=>somme(L,o=>o.coupsDur)/somme(L,o=>o.coups),
    part_inverses:L=>somme(L,o=>o.inv)/somme(L,o=>o.coups),sens_par_s:L=>somme(L,o=>o.basc)/somme(L,o=>o.sol),travers:L=>somme(L,o=>o.trav)/somme(L,o=>o.travSol)},
  rattrapage:{sorties_min_sol:L=>somme(L,o=>o.bords)/(somme(L,o=>o.sol)/60),sorties:L=>somme(L,o=>o.bords),sorties_mortelles:L=>somme(L,o=>o.bordsMort),
    part_mortelles:L=>somme(L,o=>o.bordsMort)/somme(L,o=>o.bords),morts_hors_sortie_min:L=>(somme(L,o=>o.morts)-somme(L,o=>o.bordsMort))/(somme(L,o=>o.t)/60),
    part_poses_mortelles:L=>somme(L,o=>o.mortsPose)/somme(L,o=>o.poses)}};
const r3=x=>x==null||!isFinite(x)?null:+x.toFixed(3);
const out={};const lignes=[];
for(const [gr,M] of Object.entries(MES)){out[gr]={};
  for(const tr of TRS){out[gr][tr]={};
    for(const [p,PP] of Object.entries(X.pilotes)){const L=PP.map(A=>A[tr]),sol=somme(L,o=>o.sol)/60,o={min_sol:r3(sol),parties:L.filter(Boolean).length};
      for(const [k,f] of Object.entries(M)){o[k]=r3(f(L));
        if(sol>=1&&gr!=='morts'||k==='morts_min'){const ic=D.intervalle(L.filter(Boolean),f,gr==='avance'?300:1000,tr.length*31+k.length);o[k+'_ic']=ic&&ic.map(r3);}}
      out[gr][tr][p]=o;}}}
fs.writeFileSync(path.join(__dirname,'sorties','mesures.json'),JSON.stringify(out,null,1)+'\n');
for(const [gr,T] of Object.entries(out)){lignes.push('== '+gr);for(const tr of TRS){lignes.push(' tranche '+tr);for(const [p,o] of Object.entries(T[tr])){
  lignes.push('  '+p.padEnd(12)+Object.entries(o).filter(([k])=>!/_ic$/.test(k)).map(([k,v])=>k+'='+v+(o[k+'_ic']?'['+o[k+'_ic'].join(';')+']':'')).join(' '));}}}
fs.writeFileSync(path.join(__dirname,'sorties','mesures.txt'),lignes.join('\n')+'\n');
let on=false,montre=true;for(const l of lignes){if(l.startsWith('== '))on=l==='== '+VOIR;if(/tranche/.test(l))montre=!/tranche (1-3|16-20)/.test(l);if(on&&montre)console.log(l.replace(/^  /,'').slice(0,330));}
