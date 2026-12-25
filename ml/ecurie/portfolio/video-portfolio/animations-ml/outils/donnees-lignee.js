/* La lignee du champion (ses 129 reglages, pilote apres pilote) et le compte des courses, tires des journaux de l'evolution du Ryzen (branche evolution-ryzen, ml/evolution/etat/).
   usage : node donnees-lignee.js <genome.js> <population.json> <morts.jsonl> <generations.jsonl> <sortie.json> */
'use strict';const fs=require('fs'),path=require('path'),[gf,pf,mf,nf,sortie]=process.argv.slice(2),B=require(path.resolve(gf)).BORNES,lignes=f=>fs.readFileSync(f,'utf8').trim().split('\n').map(l=>JSON.parse(l));
const pop=JSON.parse(fs.readFileSync(pf,'utf8')),T=new Map();for(const m of lignes(mf))T.set(m.id,m);for(const v of pop.vivants)T.set(v.id,v);
const L=[];for(let id=pop.champion.id;id;){const d=T.get(id);L.push(d);id=(d.parents||[])[0];}L.reverse();
const pas=L.map(d=>({g:d.ne||0,v:B.map(b=>{const x=d.genome.A[b.cle];return +(((x===undefined?b.naissance:x)-b.min)/((b.max-b.min)||1)).toFixed(4);})}));
const G=lignes(nf),r={pas,courses:G.map(g=>g.courses.jouees),jours:G.reduce((a,g)=>a+g.duree_s,0)/86400};fs.writeFileSync(sortie,JSON.stringify(r));
const a=pas[0].v,z=pas[pas.length-1].v;console.log(pas.length+' pilotes, '+a.length+' reglages, '+z.filter((x,i)=>x!==a[i]).length+' changes ; '+r.courses.reduce((x,y)=>x+y,0)+' courses en '+r.jours.toFixed(1)+' jours ; generations '+pas.map(p=>p.g).join(' '));
