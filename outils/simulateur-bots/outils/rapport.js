/* Le rapport chiffre : node outils/rapport.js [etat/courses.jsonl]
   Moyennes par bot, sur les seules manches que TOUS les bots ont courues (meme route, meme voiture). */
const fs=require('fs'),path=require('path');
const f=process.argv[2]||path.join(__dirname,'..','etat','courses.jsonl');
const L=fs.readFileSync(f,'utf8').trim().split('\n').map(l=>JSON.parse(l));
const moteur=L[L.length-1].moteur, C=L.filter(c=>c.moteur===moteur);
const bots=[...new Set(C.map(c=>c.nom))], par={};
for(const c of C)(par[c.manche]=par[c.manche]||{})[c.nom]=c;
const pond=(c,k)=>c.reduce((s,x)=>s+x[k]*x.duree,0)/c.reduce((s,x)=>s+x.duree,0); /* selon la duree, comme la page */
const M=Object.keys(par).filter(m=>bots.every(b=>par[m][b]));
const moy=a=>a.reduce((s,x)=>s+x,0)/(a.length||1), r=(x,n=1)=>+x.toFixed(n);
console.log(C.length+' courses, '+bots.length+' bots, '+M.length+' manches communes');
console.table(bots.map(b=>{const c=M.map(m=>par[m][b]),min=moy(c.map(x=>x.duree))/60;
  return{bot:b,note:r(moy(c.map(x=>x.note))),'figures/min':r(moy(c.map(x=>x.figures))/min,2),'vols/min':r(moy(c.map(x=>x.vols))/min,2),
  'air %':r(pond(c,'air')),'raccourcis/min':r(moy(c.map(x=>x.raccourcis))/min,2),'pieces/min':r(moy(c.map(x=>x.pieces))/min,0),'boosts/min':r(moy(c.map(x=>x.boosts||0))/min,2),'boost %':r(pond(c,'boost_pct')),'km/h moyen':r(pond(c,'kmh'),0),
  'duree s':r(min*60,0),finies:c.filter(x=>x.cause==='temps').length+'/'+c.length,erreurs:c.reduce((s,x)=>s+(x.erreurs||0),0)}}).sort((a,b)=>b.note-a.note));
console.table(M.map(m=>{const o={manche:m,voiture:par[m][bots[0]].voiture,decors:par[m][bots[0]].cartes.join('>')};for(const b of bots)o[b]=par[m][b].note;return o}));
