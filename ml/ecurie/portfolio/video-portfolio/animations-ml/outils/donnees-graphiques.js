/* ===== LES CHIFFRES DES GRAPHIQUES DE L'INVENTAIRE (25/12/2026) =====
   Lit les fichiers d'origine (sortis de git, voir la liste) et ecrit un seul graphiques.json pour les clips de graphiques.js. Rien n'est invente ni lisse ici.
   usage : node donnees-graphiques.js <dossier des fichiers sortis de git> <sortie.json>
     r1000.json r1101.json (5799d5bb1:ml/train/results/runs), reel.json (ml/reel/results/pop-reel-g1), coffre.jsonl (evolution-ryzen:ml/evolution/etat), mort.csv duel.csv
     (kit-portfolio:portfolio-kit/ml/donnees), lignee.json bruit.json etalon.json ref.json cerveaux.jsonl depenses.jsonl traj.json.gz radar.json.gz just1.json just2.json, main.svg (bots-ecurie) */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib'),D=process.argv[2],L=f=>{const b=fs.readFileSync(path.join(D,f));return /\.gz$/.test(f)?zlib.gunzipSync(b).toString():b.toString();},J=f=>JSON.parse(L(f)),N=f=>L(f).split('\n').filter(x=>x.trim()).map(x=>JSON.parse(x)),csv=f=>{const l=L(f).trim().split('\n').map(x=>x.split(',')),t=l.shift();return l.map(x=>Object.fromEntries(t.map((k,i)=>[k,isNaN(+x[i])?x[i]:+x[i]])));},med=v=>{v=v.slice().sort((a,b)=>a-b);const n=v.length;return n%2?v[n>>1]:(v[n/2-1]+v[n/2])/2;};
const O={};
O.zero={a:J('r1000.json').courbe,b:J('r1101.json').courbe,reel:J('reel.json').hist};
O.coffre=N('coffre.jsonl').map(x=>({g:x.generation,champion:x.champion.palierMoyen,depart:x.temoin.palierMoyen,n:x.graines}));
O.mort=[1,10,51,100,215].map(g=>({g,t:csv('mort.csv').filter(x=>x.generation===g).map(x=>x.premiere_mort_s)})).map(x=>({...x,med:med(x.t)}));
O.duel=csv('duel.csv').map(x=>[x.expert_premiere_mort_s,x.g215_premiere_mort_s]);
{const q=J('lignee.json');O.lignee={gen:q.generations.map(g=>({g:g.generation,sacre:g.sacre,champion_avant:g.champion_avant})),pilotes:q.pilotes};}
{const c=N('cerveaux.jsonl').find(x=>x.id==='c0003');O.paliers={joueurs:J('etalon.json').parties.map(p=>p.palier),pilote:c.courses.map(x=>x.palier),reference:J('ref.json').courses.map(x=>x.palier)};}
{const m={};for(const x of J('bruit.json')){const k=x.fichier.replace(/^mes-|(-930000)?\.json$/g,'');for(const c of x.courses)(m[k]=m[k]||{})[c.graine]=c.palier;}
  const P=Object.entries(m).filter(([,v])=>Object.keys(v).length===24).map(([k,v])=>({k,c:v,moy:Object.values(v).reduce((a,b)=>a+b)/24})).sort((a,b)=>a.moy-b.moy);const lo=P[0],hi=P[P.length-1];O.bruit={n:P.length,bas:lo.moy,haut:hi.moy,paires:Object.keys(lo.c).sort().map(g=>[lo.c[g],hi.c[g]])};}
{const p={};for(const d of N('depenses.jsonl')){const k=[d.poste,d.quoi,d.tache,d.etape,d.usage].find(x=>x)||'?';p[k]=(p[k]||0)+d.euros;}O.depensesBrut=p;O.depenses0=N('depenses.jsonl')[0];}
{const T=J('traj.json.gz'),c={};T.cols.forEach((n,i)=>c[n]=i);O.course={routes:T.routes.map(r=>({id:r.id,rh:r.rh,P:r.P.map(p=>[p[0],p[1],p[2]])})),ech:T.ech.map(e=>[e[c.t],e[c.r],e[c.x],e[c.y],e[c.z],e[c.kmh],e[c.m]]),fin:T.fin};}
{const R=J('radar.json.gz'),V=R.vols.find(v=>v.image0/60>=150&&v.rayons&&v.radar),par={};for(const y of V.rayons)if(y.p)par[y.m]=y.p;O.radar={route:V.route,rayons:V.radar.rayons.map(y=>{const r=V.rayons.find(q=>q.m===y.m);return {m:y.m,issue:y.issue,t:y.t,p:r&&r.p?r.p:par[r&&r.copie]||[]};}),vrai:V.places,depart:V.depart};}
O.justesse=['just1.json','just2.json'].map(f=>{const o=[];for(const v of J(f).vols){const vus=new Set();for(const k of ['a','a2','b']){const j=v[k];if(!j||j.ds==null)continue;const c=j.avant+'|'+j.ds;if(vus.has(c))continue;vus.add(c);o.push([j.avant,j.ds]);}}return o;});
{const s=L('main.svg'),r=[...s.matchAll(/<rect ([^>]*)>/g)].map(m=>Object.fromEntries([...m[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(x=>[x[1],x[2]])));O.mainBrut=r.filter(x=>+x.x>=150&&+x.x<560&&+x.height<14).map(x=>[+x.x,+x.y,+x.width,+x.height,x.fill]);}
O.cerveaux=N('cerveaux.jsonl').map(c=>({id:c.id,p:c.parents,etape:c.etape,g:c.generation,date:c.date,modele:c.modele,pal:c.note&&c.note.palier_median}));
fs.writeFileSync(process.argv[3],JSON.stringify(O));
if(process.env.VOIR){const V=(k,n=300)=>console.log(k,JSON.stringify(O[k]).slice(0,n));V('coffre',900);V('mort',200);V('lignee',1500);V('paliers',400);V('bruit',500);V('depensesBrut',900);V('depenses0',500);console.log('course',O.course.routes.map(r=>r.id+r.P.length),O.course.ech.length);console.log('radar',JSON.stringify(O.radar.rayons.map(r=>[r.m,r.issue,r.t,r.p.length/3])),O.radar.vrai.length/3,Object.keys(O.radar.route),O.radar.depart);console.log('justesse',O.justesse.map(x=>[x.length,med(x.map(y=>Math.abs(y[1])))]));console.log('main',O.mainBrut.length,JSON.stringify(O.mainBrut.slice(0,3)),[...new Set(O.mainBrut.map(x=>x[1]+x[4]))].join(' '));V('cerveaux',500);console.log([...new Set(O.cerveaux.map(c=>c.etape+'/'+c.g))].join(' '));}
