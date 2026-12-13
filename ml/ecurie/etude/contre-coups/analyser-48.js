#!/usr/bin/env node
/* ===== LES DEUX PILOTES « COPIE » SUR 48 GRAINES, CONTRE LE TEMOIN : LE COMPTE DES SORTIES DE ROUTE (30/11/2026, session principale ; copie de ../delai-de-la-main/naturel/analyser-naturel.js, noms et chemins changes, rien d'autre ; le verdict du travers est celui de juger.js) =====
   Ecrit pendant que les courses tournaient, avant d'en lire une. Applique prediction-naturel.md, sans rien jouer.
   Pour chaque partie (le temoin : celles de l'essai du handicap ; prevoit-20 et prevoit-40 : parties/<pilote>/<graine>.json.gz) :
     · le palier atteint (resultat.palier) ;
     · aux paliers 4 a 15 : le temps au sol et le temps au sol EN TRAVERS (|d lat / dt| > 0,35 x la vitesse), les sorties par le bord
       (« decol » de type « bord »), celles qui sont MORTELLES (une « mort » avant la « pose » suivante, dans les 8 s), et parmi elles celles
       des maps fermees (grotte, canyon, ville). Les memes comptes que ../controle.js.
   Les differences sont prises contre le temoin sur les graines communes ; l'intervalle est a 99 %, par 2 000 tirages des graines avec remise
   (les deux pilotes d'une meme graine sont tires ensemble ; generateur fixe : le tableau se refait a l'identique).
   Verdicts : travers « la regle reduit le travers » si l'intervalle de la difference est tout entier sous zero ; palier « compte » si
   l'intervalle est tout entier d'un cote de zero.
   usage (depuis la racine du depot) : node ml/ecurie/etude/delai-de-la-main/naturel/analyser-naturel.js    sortie : analyse.txt, analyse.json, stdout */
'use strict';
const fs=require('fs'),path=require('path');
const ICI=__dirname,D=require('../delai-de-la-main/commun-delai'),C=D.C;
const TEMOIN=path.join(C.RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','parties','temoin');
const FERMEES={grotte:1,canyon:1,ville:1,crypto:1},NOMS=['copie-15','copie-30'];
const graines=[];for(let i=0;i<48;i++)graines.push(6000000+37*i);
function compter(f){
  if(!fs.existsSync(f))return null;const j=C.lire(f),c=j.partie,col={};c.cols.forEach((k,i)=>col[k]=i);
  const pal=C.palierAuTemps(c),ev=c.ev.slice().sort((a,b)=>a[0]-b[0]),E=c.ech;
  const o={palier:j.resultat.palier,survie:j.resultat.survie_s,sol:0,travers:0,sorties:0,mortelles:0,mortellesFermees:0,sortiesFermees:0};
  const carteA=t=>{let e0=E[0];for(const e of E){if(e[col.t]>t)break;e0=e;}return ((c.routes||[])[e0[col.r]]||{}).carte;};
  for(let i=0;i<ev.length;i++){const x=ev[i];if(x[1]!=='decol'||x[2]!=='bord')continue;const n=pal(x[0]);if(n<4||n>15)continue;
    let tue=false;for(let k=i+1;k<ev.length;k++){if(ev[k][0]-x[0]>8)break;if(ev[k][1]==='pose')break;if(ev[k][1]==='mort'){tue=true;break;}}
    const f=FERMEES[carteA(x[0])];o.sorties++;if(tue)o.mortelles++;if(f){o.sortiesFermees++;if(tue)o.mortellesFermees++;}}
  for(let i=1;i<E.length;i++){const a=E[i-1],b=E[i],dt=b[col.t]-a[col.t];if(dt<=0||dt>.5||a[col.m]!==0||b[col.m]!==0||a[col.r]!==b[col.r])continue;
    const n=pal(b[col.t]);if(n<4||n>15)continue;const v=Math.max(1,b[col.kmh]/3.6);o.sol+=dt;if(Math.abs(b[col.lat]-a[col.lat])/dt>.35*v)o.travers+=dt;}
  return o;}
function alea(g){let x=g>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296;};}
const som=(L,k)=>L.reduce((a,o)=>a+o[k],0);
const mesures={
  palier:L=>som(L,'palier')/L.length,
  travers:L=>100*som(L,'travers')/Math.max(1e-9,som(L,'sol')),
  sortiesParMin:L=>som(L,'sorties')/Math.max(1e-9,som(L,'sol')/60),
  partMortelle:L=>100*som(L,'mortelles')/Math.max(1,som(L,'sorties'))};
function intervalle(paires,f){const r=alea(20261129),v=[];
  for(let b=0;b<2000;b++){const A=[],B=[];for(let i=0;i<paires.length;i++){const p=paires[Math.floor(r()*paires.length)];A.push(p[0]);B.push(p[1]);}v.push(f(A)-f(B));}
  v.sort((a,b)=>a-b);return [v[Math.floor(v.length*.005)],v[Math.floor(v.length*.995)]];}
const r2=x=>+x.toFixed(2),lignes=[],dire=x=>{console.log(x);lignes.push(x);},out={pilotes:{}};
const T={};for(const g of graines)T[g]=compter(path.join(TEMOIN,g+'.json.gz'));
const Tl=graines.map(g=>T[g]).filter(Boolean);
dire('temoin (48 parties de l essai du handicap) : '+Tl.length+' lues ; palier moyen '+r2(mesures.palier(Tl))+' ; travers '+r2(mesures.travers(Tl))+' % du sol aux paliers 4 a 15 ; sorties par minute de sol '
  +r2(mesures.sortiesParMin(Tl))+' ; sorties mortelles '+som(Tl,'mortelles')+'/'+som(Tl,'sorties')+' ('+r2(mesures.partMortelle(Tl))+' %), dont maps fermees '+som(Tl,'mortellesFermees')+'/'+som(Tl,'sortiesFermees'));
out.temoin={parties:Tl.length,palier:r2(mesures.palier(Tl)),travers:r2(mesures.travers(Tl)),sortiesParMin:r2(mesures.sortiesParMin(Tl)),mortelles:som(Tl,'mortelles'),sorties:som(Tl,'sorties'),
  mortellesFermees:som(Tl,'mortellesFermees'),sortiesFermees:som(Tl,'sortiesFermees')};
for(const nom of (process.argv.indexOf('--temoin-seul')>=0?[]:NOMS)){   /* --temoin-seul : essayer l outil sans lire une course des pilotes */
  const paires=[];for(const g of graines){const p=compter(path.join(ICI,'parties',nom,g+'.json.gz'));if(p&&T[g])paires.push([p,T[g]]);}
  if(!paires.length){dire(nom+' : aucune partie');continue;}
  const P=paires.map(p=>p[0]),R=paires.map(p=>p[1]),o={graines:paires.length,complet:paires.length===48};
  dire('');dire('== '+nom+' : '+paires.length+' graines sur 48'+(o.complet?'':' (INCOMPLET : verdicts provisoires)'));
  for(const k of Object.keys(mesures)){const a=mesures[k](P),b=mesures[k](R),ic=intervalle(paires,mesures[k]);
    o[k]={pilote:r2(a),temoin:r2(b),difference:r2(a-b),ic99:[r2(ic[0]),r2(ic[1])]};
    let v='';if(k==='travers')v=ic[1]<0?'LA REGLE REDUIT LE TRAVERS':ic[0]>0?'ELLE L AUGMENTE':'rien de net';
    if(k==='palier')v=(ic[0]>0||ic[1]<0)?'COMPTE':'ne compte pas';o[k].verdict=v||null;
    dire('   '+k.padEnd(14)+' : '+r2(a)+' contre '+r2(b)+' ; difference '+r2(a-b)+' ['+r2(ic[0])+' ; '+r2(ic[1])+']'+(v?' => '+v:''));}
  o.mortelles=som(P,'mortelles');o.sorties=som(P,'sorties');o.mortellesFermees=som(P,'mortellesFermees');o.sortiesFermees=som(P,'sortiesFermees');o.minutesSol=r2(som(P,'sol')/60);
  dire('   sorties mortelles '+o.mortelles+'/'+o.sorties+', dont maps fermees '+o.mortellesFermees+'/'+o.sortiesFermees+' ; '+o.minutesSol+' minutes de sol aux paliers 4 a 15 ; mieux que le temoin sur '
    +paires.filter(p=>p[0].palier>p[1].palier).length+' graines, moins bien sur '+paires.filter(p=>p[0].palier<p[1].palier).length);
  out.pilotes[nom]=o;}
fs.writeFileSync(path.join(ICI,'sorties','analyse-48.txt'),lignes.join('\n')+'\n');fs.writeFileSync(path.join(ICI,'sorties','analyse-48.json'),JSON.stringify(out,null,1)+'\n');
