/* (6/12/2026) LES PHOTOS « MULTIJOUEUR » : les courses gardees d'un labo roulent-elles sur la MEME route ? Pour chaque route de la mer de nuages
   (la premiere de chaque course), compare les points de la route entre les courses, et dit jusqu'a quelle seconde chaque course y reste.
   usage : node comparer-routes.js <labo> <graine> */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const LABO=path.resolve(process.argv[2]),G=String(process.argv[3]);
const T=fs.readdirSync(path.join(LABO,'trajectoires')).filter(f=>f.endsWith('-g'+G+'.json.gz')).map(f=>({id:f.split('-g')[0],t:JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(LABO,'trajectoires',f))))}));
const ref=T[0];
for(const c of T){
  const r0=c.t.routes[0],ci=c.t.cols,iR=ci.indexOf('r'),iT=ci.indexOf('t'),iS=ci.indexOf('s');
  let ecart=0;const n=Math.min(r0.P.length,ref.t.routes[0].P.length);
  for(let i=0;i<n;i++){const a=r0.P[i],b=ref.t.routes[0].P[i];ecart=Math.max(ecart,Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]));}
  const sur=c.t.ech.filter(e=>e[iR]===0),der=sur[sur.length-1];
  console.log(c.id.padEnd(10)+' route0 '+r0.carte+' L '+r0.L+' ('+r0.P.length+' pts), ecart max a '+ref.id+' : '+ecart.toFixed(2)+' m ; sur la route 0 jusqu a '+(der?der[iT]:0)+' s (s = '+(der?der[iS]:0)+' m) ; routes : '+c.t.routes.map(r=>r.carte).join(' > ')+' ; fin '+JSON.stringify(c.t.fin));
}
