/* ===== OUTILS COMMUNS DE L'ETUDE « ENTREE DE LA GROTTE » (29/11/2026, session principale) =====
   Lecture seule. Charge les epreuves a palier impose deja jouees (niveaux-par-palier : le pilote machine, les cinq variantes a une molette, et
   c0025 avec sa propre main) et rend, pour chaque epreuve, ses « visites » (passage sur une route apres l'horloge) et sa mort, avec l'abscisse
   de la sortie : s = la derniere lecture AU SOL avant la mort (l'anneau avantMort lit toutes les 10 images, 1/6 s). */
'use strict';
const fs=require('fs'),path=require('path');
const ETUDE=path.resolve(__dirname,'..'),NIV=path.join(ETUDE,'niveaux-par-palier'),EUM=path.join(NIV,'expert-une-molette');
const VARIANTES=JSON.parse(fs.readFileSync(path.join(EUM,'variantes.json'),'utf8')).variantes.map(v=>v.nom);
/* les dossiers de sorties : nom du pilote -> dossier */
const DOSSIERS=Object.assign({machine:path.join(NIV,'machine','sorties'),c0025:path.join(NIV,'sorties')},
  Object.fromEntries(VARIANTES.map(n=>[n,path.join(EUM,n,'sorties')])));
const med=a=>{if(!a.length)return null;const b=a.slice().sort((x,y)=>x-y),n=b.length;return n%2?b[(n-1)/2]:(b[n/2-1]+b[n/2])/2;};
const quart=(a,p)=>{const b=a.slice().sort((x,y)=>x-y);return b.length?b[Math.min(b.length-1,Math.floor(p*b.length))]:null;};
/* une epreuve -> {pilote, graine, palier, visites:[{carte, zones, t0, fin:'traversee'|'morte'|'coupee', sMort, L, ...}]} ;
   meme regle que expert-une-molette/traversees.js (300 s apres l'horloge, la censure compte comme vivante) */
function visites(j,pilote){
  if(!j.valide||!j.horloge||j.phaseFin!=='tenue')return null;
  const tLim=j.horloge.t+300,morte=j.morte&&!j.censure,ap=(j.journal||[]).filter(e=>e.t>=j.horloge.t&&e.t<=tLim),V=[];let cur=null;
  const clore=fin=>{if(cur){cur.fin=fin;V.push(cur);}cur=null;};
  for(const e of ap){if(!cur||e.zones!==cur.zones){clore('traversee');cur={carte:e.carte,zones:e.zones,t0:e.t,L:e.L,lectures:[]};}cur.lectures.push(e);}
  if(morte){const am=j.avantMort||[],et=(j.mort&&j.mort.etat)||{};
    if(!cur||(et.zones!==undefined&&et.zones!==cur.zones)){clore('traversee');cur={carte:et.carte,zones:et.zones,t0:j.tFin,L:et.L,lectures:[]};}
    const sol=am.filter(e=>e.mode==='drive'&&e.zones===cur.zones),d=sol[sol.length-1]||am[am.length-1]||et;
    cur.sMort=Math.round(d.s);cur.L=Math.round(d.L||et.L);cur.cause=j.cause;cur.avantMort=am;cur.tMort=j.tFin;clore('morte');}
  else clore('coupee');
  /* la route de chaque visite : sa fiche dans j.routes (vitesse a l'entree) */
  for(const v of V){const r=(j.routes||[]).find(x=>x.zones===v.zones);if(r){v.entree={t:r.t,v:r.vSol,routeEng:r.routeEng,courbure:r.courbure};}}
  return {pilote,graine:j.graine,palier:j.palierImpose,visites:V,j};
}
function epreuves(pilotes,paliers){const out=[];
  for(const p of pilotes){const D=DOSSIERS[p];if(!fs.existsSync(D))continue;
    for(const f of fs.readdirSync(D).filter(x=>/^impose-\d+-\d+\.json$/.test(x))){const N=+f.split('-')[1];if(paliers&&paliers.indexOf(N)<0)continue;
      const j=JSON.parse(fs.readFileSync(path.join(D,f),'utf8')),e=visites(j,p);if(e)out.push(e);}}
  return out;}
module.exports={ETUDE,NIV,EUM,VARIANTES,DOSSIERS,med,quart,visites,epreuves};
