#!/usr/bin/env node
/* ===== LES CAISSES QUI SE TRAVERSENT (6/12/2026, session ch1 : verdict du chef, « aucun bloc de caisses », 0 m d'écart) =====
   Lit le camera.json du studio : deux voitures dont les boîtes (LA HONTE, la caisse des bots : 4,0 × 1,90 × 0,75 m, axe = sens de marche)
   se coupent à une image = elles se traversent. Donne, paire par paire, les images et les instants de course. Code de sortie 1 s'il y en a
   plus de N d'affilée (défaut 2 : une image en limite de boîte ne se voit pas).
   usage : node traversees.js <camera.json> [N=2] [longueur largeur hauteur] */
'use strict';
const k=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8')),N=+(process.argv[3]||2);
const [LO,LA,HA]=[+(process.argv[4]||4.0),+(process.argv[5]||1.9),+(process.argv[6]||0.75)],V=k.voitures;
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.sqrt(dot(a,a)),norm=a=>a.map(v=>v/(len(a)||1)),
  cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const r={};let mauvais=0;
for(let i=1;i<k.cam.length-1;i++)for(let a=0;a<V.length;a++)for(let z=a+1;z<V.length;z++){const p=V[a].poses[i],q=V[z].poses[i];
  if(!p||!q||!p[6]||!q[6])continue;const D=sub(q.slice(0,3),p.slice(0,3));if(len(D)>6)continue;
  let f=sub(V[a].poses[i+1].slice(0,3),V[a].poses[i-1].slice(0,3));if(len(f)<1e-3)f=sub(V[a].poses[Math.min(i+30,k.cam.length-1)].slice(0,3),p.slice(0,3));
  f=norm(f);const u=norm(p.slice(3,6)),s=norm(cross(f,u));
  if(Math.abs(dot(D,f))<LO&&Math.abs(dot(D,s))<LA&&Math.abs(dot(D,u))<HA){const c=V[a].rejeu.split('-')[0]+'/'+V[z].rejeu.split('-')[0];(r[c]=r[c]||[]).push(i);}}
for(const c in r){const im=r[c];let suite=1,max=1;for(let j=1;j<im.length;j++){suite=im[j]===im[j-1]+1?suite+1:1;max=Math.max(max,suite);}
  if(max>N)mauvais++;console.log(max>N?'TRAVERSEE':'limite   ',c,im.length+' images, '+max+' d\'affilée, de '+im[0]+' ('+k.quel[im[0]].tc.toFixed(2)+' s) à '+im[im.length-1]+' ('+k.quel[im[im.length-1]].tc.toFixed(2)+' s)');}
if(!Object.keys(r).length)console.log('aucune caisse ne traverse une autre');
process.exitCode=mauvais?1:0;
