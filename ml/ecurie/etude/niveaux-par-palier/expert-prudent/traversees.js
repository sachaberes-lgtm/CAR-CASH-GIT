#!/usr/bin/env node
/* ===== LES TRAVERSEES DE CHAQUE MAP PAR LE PILOTE « PRUDENT », A PALIER TENU (29/11/2026, session principale ; la recopie de ../expert-une-molette/traversees.js, pour ce seul pilote) =====
   Aucune course jouee. Une « visite » = le passage d'une epreuve sur une route (entre deux portails), apres l'horloge. Elle finit par une
   traversee (la caisse passe au portail suivant, vivante), par une mort, ou par la fin des 300 s. Pour chaque mort : ou sur la route (s en
   metres depuis le debut de la route, lu sur la derniere lecture avant la mort ; L = la longueur de la route) et depuis combien de temps la
   caisse y etait (a 2 s pres : le journal lit toutes les 2 s).
   usage (depuis la racine du depot) : node ml/ecurie/etude/niveaux-par-palier/expert-une-molette/traversees.js   sortie : traversees.json */
'use strict';
const fs=require('fs'),path=require('path');
const ICI=__dirname,NIV=path.join(ICI,'..'),NOMS=[].concat(JSON.parse(fs.readFileSync(path.join(ICI,'variantes.json'),'utf8')).variantes.map(v=>v.nom));
const med=a=>{if(!a.length)return null;const b=a.slice().sort((x,y)=>x-y),n=b.length;return n%2?b[(n-1)/2]:(b[n/2-1]+b[n/2])/2;},r2=x=>x==null?null:+x.toFixed(2),out={};
for(const N of [30,22,16]){
  const V={},morts=[];
  for(const nom of NOMS){
    const S=path.join(nom==='machine'?path.join(NIV,'machine'):path.join(ICI,nom),'sorties');
    for(const x of fs.readdirSync(S).filter(x=>x.indexOf('impose-'+N+'-')===0&&/^impose-\d+-\d+\.json$/.test(x))){
      const j=JSON.parse(fs.readFileSync(path.join(S,x),'utf8'));if(!j.valide||!j.horloge||j.phaseFin!=='tenue')continue;
      /* une epreuve coupee a 300 s (censure) compte comme vivante : ce qui arrive apres les 300 s n'est pas lu */
      const tLim=j.horloge.t+300,morte=j.morte&&!j.censure,ap=(j.journal||[]).filter(e=>e.t>=j.horloge.t&&e.t<=tLim);let cur=null;
      const clore=fin=>{if(!cur)return;const o=V[cur.carte]=V[cur.carte]||{visites:0,traversees:0,mortes:0,coupees:0};o.visites++;o[fin]++;};
      for(const e of ap){if(!cur||e.zones!==cur.zones){clore('traversees');cur={carte:e.carte,zones:e.zones,t0:e.t};}}
      if(morte){const am=j.avantMort||[],d=am[am.length-1]||{},et=(j.mort&&j.mort.etat)||{};
        /* la mort peut tomber sur une route ou aucune lecture du journal n'a encore ete faite : on prend la map lue a la mort */
        if(!cur||(et.zones!==undefined&&et.zones!==cur.zones)){clore('traversees');cur={carte:et.carte,zones:et.zones,t0:j.tFin};}
        clore('mortes');morts.push({pilote:nom,graine:j.graine,carte:cur.carte,cause:j.cause,s:Math.round(d.s!==undefined?d.s:et.s),L:Math.round(d.L!==undefined?d.L:et.L),depuisEntree_s:r2(j.tFin-cur.t0),
          v:Math.round(et.vSol||0),vPalier:Math.round(et.vPalier||0)});}
      else clore('coupees');}}
  out[N]={parMap:V,morts};
  console.log('\nPALIER '+N+' — le pilote prudent seul');
  console.log('map | visites | traversees en vie | mortes | coupees par la fin des 300 s | a la mort : metres depuis le debut de la route (mediane ; 1er et 3e quart) | part des morts dans les 3 premiers km');
  for(const c of Object.keys(V).sort((a,b)=>V[b].mortes-V[a].mortes)){const m=morts.filter(x=>x.carte===c).map(x=>x.s).sort((a,b)=>a-b),q=p=>m.length?m[Math.min(m.length-1,Math.floor(p*m.length))]:null;
    console.log([c,V[c].visites,V[c].traversees,V[c].mortes,V[c].coupees,m.length?med(m)+' ; '+q(.25)+' a '+q(.75):'-',m.length?m.filter(s=>s<3000).length+' sur '+m.length:'-'].join(' | '));}}
fs.writeFileSync(path.join(ICI,'traversees.json'),JSON.stringify(out,null,1)+'\n');
