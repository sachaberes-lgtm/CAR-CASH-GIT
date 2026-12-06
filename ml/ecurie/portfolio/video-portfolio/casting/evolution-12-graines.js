/* (6/12/2026, casting de la video portfolio, demande ch4 v4 et verdict de la chef sur la planche ch4 v2b : « une mesure sur la COURSE ENTIERE,
   regime max, pour chaque generation sur 12 graines ; la mediane ; et la course la plus proche de la mediane pour le plan C ») Lit un lot joue
   par jouer-lot.js (tmax long : la course va jusqu'a la mort) et rend, pour chaque generation et chaque graine : duree, cause, palier, distance
   (somme, route par route, de l'abscisse la plus loin atteinte), figures payees, raccourcis, seconde chance, rejeu ; puis par generation la mediane
   de la duree, du palier et de la distance, combien de courses atteignent tmax (non finies : la mediane est alors une borne basse), et la course
   la plus proche de la mediane (ecart relatif de duree + ecart relatif de distance, le plus petit).
   usage : node ml/ecurie/portfolio/video-portfolio/casting/evolution-12-graines.js --lot <jsonl> --labo <dossier> --ids meneur-g1,meneur-g10,...
             [--graines a,b] [--sortie f.json] [--copie f2.json] */
'use strict';
const fs=require('fs'),path=require('path'),M=require('./moments');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const LABO=opt('labo'),IDS=opt('ids').split(',');
/* le chemin publie : $VIDEO_LABO/<labo relatif> (le labo du lot long est casting/max-entiere : un dossier par lot, voir jouer-lot.js) */
const PUB='$VIDEO_LABO/'+path.relative(process.env.VIDEO_LABO||path.resolve(LABO,'..','..'),path.resolve(LABO))+'/';
const lig=fs.readFileSync(opt('lot'),'utf8').trim().split('\n').map(l=>JSON.parse(l)).filter(x=>IDS.includes(x.id)&&!x.erreur);
/* --graines a,b,... : seulement ces graines (l'expert a 14 courses, la mediane se prend sur les 12 de l'evolution) */
const GR=opt('graines',null)?opt('graines').split(',').map(Number):null;
if(GR)for(let i=lig.length-1;i>=0;i--)if(!GR.includes(lig[i].graine))lig.splice(i,1);
const med=v=>{const s=v.slice().sort((a,b)=>a-b),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):null;};
const gens=[];
for(const id of IDS){
  const C=lig.filter(x=>x.id===id).sort((a,b)=>a.graine-b.graine).map(x=>{
    const c=M.charger(path.join(LABO,x.trajectoire)).partie,col={};c.cols.forEach((n,i)=>col[n]=i);
    const loin={};for(const e of c.ech){const r=e[col.r];loin[r]=Math.max(loin[r]||0,e[col.s]);}
    const morts=(c.ev||[]).filter(e=>e[1]==='mort').map(e=>({t:e[0],cause:e[2]}));
    const fini=x.duree_s<x.tmax-0.5;
    return {graine:x.graine,duree_s:x.duree_s,fini:fini,cause:fini?x.cause:'tmax atteint ('+x.tmax+' s)',palier:x.palier,
      distance_m:Math.round(Object.values(loin).reduce((a,b)=>a+b,0)),routes:Object.keys(loin).length,cartes:x.cartes,
      figures_payees:x.figures_payees,raccourcis:x.raccourcis,seconde_chance:!!x.chancePrise,morts:morts,exacte:x.exacte,
      rejeu:PUB+x.rejeu,trajectoire:PUB+x.trajectoire};});
  const mD=med(C.map(c=>c.duree_s)),mP=med(C.map(c=>c.palier)),mX=med(C.map(c=>c.distance_m));
  const proche=C.slice().sort((a,b)=>(Math.abs(a.duree_s-mD)/mD+Math.abs(a.distance_m-mX)/mX)-(Math.abs(b.duree_s-mD)/mD+Math.abs(b.distance_m-mX)/mX))[0];
  const x0=lig.find(x=>x.id===id);
  gens.push({id:id,nom:x0&&x0.nom,generation:+(id.match(/g(\d+)$/)||[0,0])[1],courses:C.length,exactes:C.filter(c=>c.exacte).length,
    non_finies:C.filter(c=>!c.fini).length,mediane:{duree_s:mD,palier:mP,distance_m:mX},
    stats:Object.fromEntries(['duree_s','distance_m','palier','figures_payees','raccourcis'].map(k=>{const v=C.map(c=>c[k]||0);return [k,{mediane:med(v),min:Math.min(...v),max:Math.max(...v)}];})),
    finissent_la_route0:C.filter(c=>c.routes>1).length,
    moyenne:{distance_m:Math.round(C.reduce((a,c)=>a+c.distance_m,0)/C.length),duree_s:+(C.reduce((a,c)=>a+c.duree_s,0)/C.length).toFixed(1),palier:+(C.reduce((a,c)=>a+c.palier,0)/C.length).toFixed(2)},
        la_plus_proche_de_la_mediane:proche&&{graine:proche.graine,duree_s:proche.duree_s,palier:proche.palier,distance_m:proche.distance_m,cause:proche.cause,rejeu:proche.rejeu},
    par_graine:C});
}
const x0=lig[0]||{};
const sortie={scene:'evolution-12-graines',demande:'demandes/ch4-pour-casting-v4.md ; validation/ch4-animatique-v2b-VERDICT.md',
  regime:[...new Set(lig.map(x=>x.regime))].join(','),jeu:x0.jeu,jeu_sha:x0.jeu_sha,main:[...new Set(lig.map(x=>x.main))].join(','),tmax:x0.tmax,
  graines:[...new Set(lig.map(x=>x.graine))].sort(),
  regle:'une course par generation et par graine, du depart a la mort (seconde chance comprise, si le jeu la donne) ; mediane sur les graines ; distance = somme, route par route, de l abscisse la plus loin atteinte ; la plus proche de la mediane = plus petit ecart relatif de duree + ecart relatif de distance (choix du casting)',
  generations:gens.map(g=>{const o=Object.assign({},g);return o;})};
for(const f of [opt('sortie',null),opt('copie',null)])if(f)fs.writeFileSync(f,JSON.stringify(sortie,null,1));
console.log('regime',sortie.regime,'| tmax',sortie.tmax,'|',sortie.graines.length,'graines');
for(const g of gens)console.log(('g'+g.generation).padEnd(5),g.courses+' courses ('+g.exactes+' exactes, '+g.non_finies+' a tmax)','| mediane duree',g.mediane.duree_s,'s, palier',g.mediane.palier,', distance',g.mediane.distance_m,'m | moyenne',g.moyenne.duree_s,'s | proche :',g.la_plus_proche_de_la_mediane&&(g.la_plus_proche_de_la_mediane.graine+' '+g.la_plus_proche_de_la_mediane.duree_s+' s'));
