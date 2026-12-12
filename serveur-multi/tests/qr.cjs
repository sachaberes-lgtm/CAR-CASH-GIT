/* ===== LE TEST DU QR CODE (jalon 6) : chaque dessin de qr.cjs est RELU par un décodeur indépendant (jsQR) =====
   Le décodeur n'est pas une dépendance du serveur : `npm install --no-save jsqr` dans serveur-multi/, puis `node tests/qr.cjs`.
   Des textes de 1 à 180 octets (toutes les versions 1 à 9, dont les longueurs limites), des adresses de tunnel, des accents ; le dessin est
   agrandi 4 fois avec sa marge blanche, comme à l'écran. Sort avec 0 si tout est relu à l'identique. */
'use strict';
const QR=require('../qr.cjs');
let jsQR; try{ jsQR=require('jsqr'); }catch(e){ console.log('décodeur absent : `npm install --no-save jsqr` dans serveur-multi/, puis relancer'); process.exit(2); }
const image=function(q,k,marge){
  const T=(q.N+2*marge)*k,px=new Uint8ClampedArray(T*T*4).fill(255);
  for(let y=0;y<q.N;y++)for(let x=0;x<q.N;x++)if(q.m[y][x])for(let dy=0;dy<k;dy++)for(let dx=0;dx<k;dx++){ const i=(((y+marge)*k+dy)*T+(x+marge)*k+dx)*4; px[i]=px[i+1]=px[i+2]=0; }
  return {px:px,T:T};
};
const textes=['A','https://leone-moves-invision-face.trycloudflare.com/?dev=1&lecon=non','https://a-b-c-d.trycloudflare.com/','http://localhost:8787/?dev=1&lecon=non','Répétition : téléphone + PC, été — €'];
for(const n of [14,15,26,27,42,43,62,63,84,85,106,107,122,123,152,153,179,180]){ let s=''; for(let i=0;i<n;i++)s+=String.fromCharCode(33+(i*7+n)%90); textes.push(s); }
let verts=0; const versions={};
for(const t of textes){
  let ok=false,v='?';
  try{ const q=QR.matrice(t),im=image(q,4,4),r=jsQR(im.px,im.T,im.T); v=q.version; versions[v]=1; ok=!!r&&r.data===t; }catch(e){ v='erreur : '+e.message; }
  if(ok)verts++; else console.log('  RATÉ ('+Buffer.byteLength(t)+' octets, version '+v+') : '+t.slice(0,60));
}
let refus=false; try{ QR.matrice('x'.repeat(181)); }catch(e){ refus=true; }
const svg=QR.svg(textes[1]);
console.log('QR CODE : '+verts+'/'+textes.length+' dessins relus à l\'identique par jsQR · versions '+Object.keys(versions).join(', ')+' · 181 octets '+(refus?'refusés':'ACCEPTÉS (devrait refuser)')+' · le SVG d\'une adresse de tunnel fait '+svg.length+' caractères');
process.exit(verts===textes.length&&refus&&/^<svg /.test(svg)?0:1);
