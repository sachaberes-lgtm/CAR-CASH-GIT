#!/usr/bin/env node
/* ===== OU UN PILOTE MEURT-IL, PALIER PAR PALIER ? (29/11/2026, session principale) =====
   Aucune course jouee. Le meme compte que vie-par-palier.js (le palier a chaque instant d'apres les pieces, une mort rattrapee par la seconde
   chance est une mort), decoupe en plus par MAP : le temps passe sur chaque map dans chaque tranche de paliers, les morts qui y tombent, et
   leur cause. La map d'un instant est celle de la route de l'echantillon le plus proche avant lui (colonne « r » des echantillons).
   usage (depuis la racine du depot) :
     node ml/ecurie/etude/echelle-de-bots/main-decomposee/morts-par-map.js --nom machine --parties ml/ecurie/etude/echelle-de-bots/handicap-essai/parties/machine
   sortie : un tableau sur stdout et analyse/morts-par-map-<nom>.json */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const RACINE=path.resolve(__dirname,'..','..','..','..','..');
const M=require(path.join(RACINE,'ml','bot','mesures'));
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const NOM=opt('nom',null),DOS=opt('parties',null);
if(!NOM||!DOS){console.log('usage : node morts-par-map.js --nom <nom> --parties <dossier de .json.gz>');process.exit(1);}
const TR=[[1,9],[10,20],[21,29],[30,30]],tranche=p=>{const t=TR.find(([a,b])=>p>=a&&p<=b);return t[0]===t[1]?String(t[0]):t[0]+'-'+t[1];};
const T={};let courses=0,mortsTotal=0;
const caseDe=(b,carte)=>{const o=T[b]=T[b]||{};return o[carte]=o[carte]||{s:0,morts:0,causes:{}};};
for(const f of fs.readdirSync(path.join(RACINE,DOS)).filter(f=>/\.json\.gz$/.test(f)).sort()){
  const c=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(RACINE,DOS,f))).toString('utf8')).partie;courses++;
  const ev=c.ev.slice().sort((a,b)=>a[0]-b[0]),iC=ev.findIndex(e=>e[1]==='seconde_chance');
  let d2=null;if(iC>=0)d2=c.fin.pieces-ev.slice(iC).filter(e=>e[1]==='piece').reduce((a,e)=>a+e[2],0);
  const ir=c.cols.indexOf('r'),it=c.cols.indexOf('t'),carteDe=r=>((c.routes||[])[r]||{}).carte||'?';
  let k=0,pieces=0,tp=0,carte=c.ech.length?carteDe(c.ech[0][ir]):'?';
  const passer=e=>{if(e[1]==='piece')pieces+=e[2];else if(e[1]==='seconde_chance')pieces=d2;
    else if(e[1]==='mort'){const o=caseDe(tranche(M.palierDe(pieces)),carte);o.morts++;o.causes[e[2]]=(o.causes[e[2]]||0)+1;mortsTotal++;}};
  for(const s of c.ech){
    while(k<ev.length&&ev[k][0]<=s[it])passer(ev[k++]);
    carte=carteDe(s[ir]);caseDe(tranche(M.palierDe(pieces)),carte).s+=Math.max(0,s[it]-tp);tp=s[it];}
  while(k<ev.length){if(ev[k][0]<=c.fin.t+1e-6)passer(ev[k]);k++;} /* la derniere mort tombe apres le dernier echantillon */
}
const r2=x=>+x.toFixed(2),out={nom:NOM,dossier:DOS,courses,morts:mortsTotal,tranches:{}};
console.log(NOM+' : '+courses+' courses, '+mortsTotal+' morts');
for(const [a,b] of TR){const nomT=a===b?String(a):a+'-'+b,o=T[nomT];if(!o)continue;
  const L=Object.entries(o).sort((x,y)=>y[1].s-x[1].s).map(([carte,v])=>({carte,minutes:r2(v.s/60),morts:v.morts,morts_par_min:v.s>=60?r2(v.morts/(v.s/60)):null,causes:v.causes}));
  out.tranches[nomT]=L;console.log('paliers '+nomT+' : '+r2(L.reduce((s,l)=>s+l.minutes,0))+' min, '+L.reduce((s,l)=>s+l.morts,0)+' morts');
  for(const l of L)console.log('  '+l.carte.padEnd(8)+String(l.minutes).padStart(6)+' min '+String(l.morts).padStart(3)+' morts '+(l.morts_par_min==null?'     -':String(l.morts_par_min).padStart(6))+' /min  '+Object.entries(l.causes).map(e=>e[0]+' '+e[1]).join(', '));}
fs.mkdirSync(path.join(__dirname,'analyse'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'analyse','morts-par-map-'+NOM+'.json'),JSON.stringify(out,null,1)+'\n');
