#!/usr/bin/env node
/* ===== LA PREDICTION CONTRE LA MESURE, PAR PAIRES DE GRAINES (29/11/2026, etude « murs des maps fermees », ecrit par le second agent) =====
   Complement de analyser-essai.js (qui n'est pas modifie) : memes mesures, course par course, puis pour chaque ligne chiffree de prediction.md :
   le rapport variante / temoin (totaux des 12 courses), son intervalle a 95 %, et sur combien de graines la variante fait mieux.
   Intervalles : pour un compte d'evenements (morts mur, sorties par le bord), le rapport de deux taux de Poisson, exact conditionnel
   (Clopper-Pearson sur la part de la variante dans le total) ; pour une part de temps ou des pieces par minute, un bootstrap des 12 paires de
   graines (5000 tirages, generateur a graine fixe). Les sorties par le bord se groupent par course : l'intervalle de Poisson est trop etroit,
   le bootstrap des paires est donne a cote. Aucune course jouee. usage : node juger-prediction.js -> stdout et sorties/essai/juge.json */
'use strict';
const fs=require('fs'),path=require('path');const C=require('./commun');const DE=path.join(__dirname,'sorties','essai');
/* une course : minutes, morts contre le mur de la map, sorties par le bord, temps au sol et en travers (meme regle que analyser-essai.js), pieces */
function mesurer(f,cible){const X=C.lire(f),c=X.partie,col={};c.cols.forEach((k,i)=>col[k]=i);const E=c.ech,g=(e,k)=>e[col[k]];
  let mur=0,bords=0,sol=0,trav=0;for(const e of c.ev){if(e[1]==='mort'&&e[2]===cible)mur++;if(e[1]==='decol'&&e[2]==='bord')bords++;}
  for(let i=1;i<E.length;i++){const a=E[i-1],b=E[i];if(g(a,'m')!==0||g(b,'m')!==0)continue;const dt=g(b,'t')-g(a,'t');if(dt<.05||dt>.2)continue;
    const v=g(b,'kmh')/3.6;if(v<30)continue;const cap=Math.abs(g(b,'lat')-g(a,'lat'))/dt/v;if(cap>1.5)continue;sol+=dt;if(cap>.35)trav+=dt;}
  return {min:c.fin.t/60,mur,bords,sol,trav,pieces:X.resultat.pieces};}
/* quantile de la loi beta par la loi binomiale (Clopper-Pearson), par dichotomie */
const lnC=(n,k)=>{let s=0;for(let i=1;i<=k;i++)s+=Math.log(n-k+i)-Math.log(i);return s;};
const cdf=(k,n,p)=>{let s=0;for(let i=0;i<=k;i++)s+=Math.exp(lnC(n,i)+i*Math.log(p)+(n-i)*Math.log(1-p));return s;};
function cp(k,n){const bas=k===0?0:(()=>{let lo=0,hi=1;for(let j=0;j<60;j++){const m=(lo+hi)/2;if(1-cdf(k-1,n,m)>.025)hi=m;else lo=m;}return lo;})();
  const haut=k===n?1:(()=>{let lo=0,hi=1;for(let j=0;j<60;j++){const m=(lo+hi)/2;if(cdf(k,n,m)>.025)lo=m;else hi=m;}return hi;})();return [bas,haut];}
/* rapport de taux variante / temoin : k1 evenements en m1 minutes (temoin), k2 en m2 (variante) */
function rapportPoisson(k1,m1,k2,m2){const n=k1+k2;if(!n)return [0,Infinity];const [a,b]=cp(k2,n);const r=p=>p>=1?Infinity:p/(1-p)*m1/m2;return [r(a),r(b)];}
let s0=20261129;const alea=()=>{s0=(s0*1103515245+12345)%2147483648;return s0/2147483648;};
function boot(P,f){const R=[];for(let b=0;b<5000;b++){const T=[],V=[];for(let i=0;i<P.length;i++){const p=P[Math.floor(alea()*P.length)];T.push(p.t);V.push(p.v);}const r=f(V)/f(T);if(isFinite(r))R.push(r);}
  R.sort((x,y)=>x-y);return [R[Math.floor(.025*R.length)],R[Math.floor(.975*R.length)]];}
const somme=(L,k)=>L.reduce((s,x)=>s+x[k],0);
const F={mur:L=>somme(L,'mur')/somme(L,'min'),bords:L=>somme(L,'bords')/somme(L,'min'),trav:L=>somme(L,'trav')/somme(L,'sol'),pieces:L=>somme(L,'pieces')/somme(L,'min')};
const out={};const f2=x=>x==null?'-':(+x).toFixed(3);
for(const [carte,va] of [['ville','ville0'],['grotte','cap15']]){const cible=C.CIBLES[carte],P=[];
  for(const f of fs.readdirSync(path.join(DE,carte+'-temoin')).filter(f=>/\.json\.gz$/.test(f)).sort()){const fv=path.join(DE,carte+'-'+va,f);if(!fs.existsSync(fv))continue;
    P.push({graine:+f.split('.')[0],t:mesurer(path.join(DE,carte+'-temoin',f),cible),v:mesurer(fv,cible)});}
  const T=P.map(p=>p.t),V=P.map(p=>p.v),o=out[carte]={paires:P.length,mesures:{}};
  console.log('== '+carte+' : temoin contre '+va+', '+P.length+' paires de graines');
  for(const k of ['mur','bords','trav','pieces']){const t=F[k](T),v=F[k](V),r=v/t;
    const ic=k==='mur'?rapportPoisson(somme(T,'mur'),somme(T,'min'),somme(V,'mur'),somme(V,'min')):boot(P,F[k]);
    const icP=k==='bords'?rapportPoisson(somme(T,'bords'),somme(T,'min'),somme(V,'bords'),somme(V,'min')):null;
    const unite=x=>k==='trav'?x.sol>0?x.trav/x.sol:null:x[k==='mur'?'mur':k]/x.min;
    const mieux=P.filter(p=>unite(p.v)<unite(p.t)).length,pire=P.filter(p=>unite(p.v)>unite(p.t)).length;
    o.mesures[k]={temoin:t,variante:v,rapport:r,ic95:ic,ic95_poisson:icP,variante_plus_bas:mieux,variante_plus_haut:pire,
      comptes:k==='mur'||k==='bords'?[somme(T,k),somme(V,k)]:null};
    console.log('  '+k.padEnd(7)+' temoin '+f2(t)+' | '+va+' '+f2(v)+' | rapport '+f2(r)+' [IC95 '+f2(ic[0])+' ; '+f2(ic[1])+']'+(icP?' (Poisson '+f2(icP[0])+' ; '+f2(icP[1])+')':'')+
      (o.mesures[k].comptes?' | comptes '+o.mesures[k].comptes.join(' / '):'')+' | par graine : '+va+' plus bas '+mieux+', plus haut '+pire+' sur '+P.length);}
  o.minutes=[somme(T,'min'),somme(V,'min')];console.log('  minutes '+o.minutes.map(x=>x.toFixed(1)).join(' / '));}
fs.writeFileSync(path.join(DE,'juge.json'),JSON.stringify(out,null,1)+'\n');
