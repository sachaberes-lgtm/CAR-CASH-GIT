#!/usr/bin/env node
/* ===== OU MEURENT LES SIX PILOTES A MAIN MACHINE, A PALIER TENU ? (29/11/2026, session principale) =====
   Aucune course jouee. Pour le pilote machine et ses cinq variantes, aux paliers 30 et 22 : le temps roule apres l'horloge sur chaque map
   (journal de l'epreuve, une lecture toutes les 2 s : chaque lecture compte pour 2 s sur la map lue) et les morts qui y tombent (la map de la
   derniere lecture avant la mort). Les lectures toutes les 2 s rendent les minutes par map approximatives ; les morts, elles, sont exactes.
   usage (depuis la racine du depot) : node ml/ecurie/etude/niveaux-par-palier/expert-une-molette/ou-ils-meurent.js    sortie : ou-ils-meurent.json */
'use strict';
const fs=require('fs'),path=require('path');
const ICI=__dirname,NIV=path.join(ICI,'..'),NOMS=['machine'].concat(JSON.parse(fs.readFileSync(path.join(ICI,'variantes.json'),'utf8')).variantes.map(v=>v.nom));
const r2=x=>+x.toFixed(2),out={};
for(const N of [30,22]){
  const tous={};out[N]={};
  console.log('\nPALIER '+N+' — minutes roulees et morts par map (apres l\'horloge)');
  for(const nom of NOMS){
    const S=path.join(nom==='machine'?path.join(NIV,'machine'):path.join(ICI,nom),'sorties'),T={};
    for(const x of fs.readdirSync(S).filter(x=>x.indexOf('impose-'+N+'-')===0&&/^impose-\d+-\d+\.json$/.test(x))){
      const j=JSON.parse(fs.readFileSync(path.join(S,x),'utf8'));if(!j.valide||!j.horloge||j.phaseFin!=='tenue')continue;
      /* une epreuve coupee a 300 s (censure) compte comme vivante : ce qui arrive apres les 300 s n'est pas lu */
      const tLim=j.horloge.t+300,morte=j.morte&&!j.censure,ap=(j.journal||[]).filter(e=>e.t>=j.horloge.t&&e.t<=tLim);let carte=j.horloge.etat.carte;
      for(const e of ap){carte=e.carte;const o=T[carte]=T[carte]||{s:0,morts:0,causes:{}};o.s+=2;}
      if(morte){const o=T[carte]=T[carte]||{s:0,morts:0,causes:{}};o.morts++;o.causes[j.cause]=(o.causes[j.cause]||0)+1;}}
    out[N][nom]=T;
    console.log('  '+nom.padEnd(15)+Object.keys(T).sort().map(c=>c+' '+r2(T[c].s/60)+' min '+T[c].morts+' m').join(' | '));
    for(const c of Object.keys(T)){const o=tous[c]=tous[c]||{s:0,morts:0,causes:{}};o.s+=T[c].s;o.morts+=T[c].morts;for(const k of Object.keys(T[c].causes))o.causes[k]=(o.causes[k]||0)+T[c].causes[k];}}
  out[N].tous=tous;
  console.log('  LES SIX ENSEMBLE :');
  for(const c of Object.keys(tous).sort((a,b)=>tous[b].morts-tous[a].morts))console.log('    '+c.padEnd(8)+String(r2(tous[c].s/60)).padStart(6)+' min '+String(tous[c].morts).padStart(3)+' morts '+String(tous[c].s>=60?r2(tous[c].morts/(tous[c].s/60)):'-').padStart(5)+' /min  '+Object.entries(tous[c].causes).map(e=>e[0]+' '+e[1]).join(', '));}
fs.writeFileSync(path.join(ICI,'ou-ils-meurent.json'),JSON.stringify(out,null,1)+'\n');
