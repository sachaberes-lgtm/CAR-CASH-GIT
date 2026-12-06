#!/usr/bin/env node
/* ===== CHAPITRE 6 : OU LA MAIN DE ROBOT DEPASSE LA MEUTE (6/12/2026, session ch6 ; chef : « l'essai de 10 s des depassements, filme dans le vrai jeu ») =====
   Lit les trajectoires sans ecran (cashcar-jeurec-1 : colonnes t, r, s…) de la voiture a main de robot et de la meute, sur la meme graine, et
   donne chaque depassement sur la route commune (r = 0) : l'instant ou la distance parcourue s du robot passe celle d'une voiture de la meute,
   l'ecart lateral a cet instant, et la meilleure fenetre de N secondes (le plus de depassements, voitures encore en vie).
   usage : node depassements.js --labo <labo> --robot <id-graine> --meute m1-g6000740,m2-g6000740,… [--fenetre 10]
   (les trajectoires sont dans <labo>/trajectoires/<id>.json.gz ; un --meute peut venir d'un autre labo : chemin complet du .json.gz) */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const LABO=opt('labo','.'),FEN=+opt('fenetre',10);
const lire=id=>{const f=id.endsWith('.gz')?id:path.join(LABO,'trajectoires',id+'.json.gz');const t=JSON.parse(zlib.gunzipSync(fs.readFileSync(f)));
  const c=n=>t.cols.indexOf(n);return {id:path.basename(id).replace(/\.json\.gz$/,''),fin:t.fin,
    e:t.ech.map(r=>({t:r[c('t')],r:r[c('r')],s:r[c('s')],lat:r[c('lat')],h:r[c('h')],kmh:r[c('kmh')]}))};};
/* s a l'instant t, sur la route 0 seulement (null ailleurs) */
const a=(T,t)=>{const e=T.e;if(t<e[0].t||t>e[e.length-1].t)return null;let lo=0,hi=e.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(e[m].t<=t)lo=m;else hi=m;}
  const p=e[lo],q=e[hi];if(p.r!==0||q.r!==0)return null;const u=q.t>p.t?(t-p.t)/(q.t-p.t):0;return {s:p.s+(q.s-p.s)*u,lat:p.lat+(q.lat-p.lat)*u,h:p.h+(q.h-p.h)*u,kmh:p.kmh};};
const R=lire(opt('robot')),M=opt('meute').split(',').map(lire);
const dep=[];
for(const m of M){let avant=null;
  for(let t=0;t<=R.e[R.e.length-1].t;t+=1/60){const x=a(R,t),y=a(m,t);if(!x||!y){avant=null;continue;}const d=x.s-y.s;
    if(avant!==null&&avant<0&&d>=0)dep.push({t:+t.toFixed(3),qui:m.id,ecartLat:+(x.lat-y.lat).toFixed(1),hRobot:+x.h.toFixed(1),hAutre:+y.h.toFixed(1),kmhRobot:x.kmh,kmhAutre:y.kmh});
    if(avant!==null&&avant>=0&&d<0)dep.push({t:+t.toFixed(3),qui:m.id,repasse:true});
    avant=d;}}
dep.sort((p,q)=>p.t-q.t);
const vrais=dep.filter(d=>!d.repasse);
let best=null;for(const d of vrais){const n=vrais.filter(e=>e.t>=d.t-1&&e.t<d.t-1+FEN).length;if(!best||n>best.n)best={de:Math.max(0,d.t-1),n:n};}
const finR0=R.e.find(p=>p.r!==0);
console.log(JSON.stringify({robot:R.id,finRobot:R.fin,robotQuitteRoute0:finR0?finR0.t:null,depassements:dep,fenetre:best},null,1));
