#!/usr/bin/env node
/* ===== L'ANIMATIQUE DU CHAPITRE 4 EN UNE PAGE (2026-12-06, session ch4) =====
   Colle en un seul fichier (police, donnees, ch4.js) une page qui joue le chapitre en temps reel, avec une barre de temps.
   ?rendu=1 : sans interface, window.image(n) rend l'image n en JPEG (pour rendre.cjs). Sortie : $VIDEO_LABO/ch4/animatique/animatique.html */
'use strict';
const fs=require('fs'),path=require('path');
const ICI=__dirname, RACINE=path.resolve(ICI,'../../../../../../..');
const LABO=process.env.VIDEO_LABO;if(!LABO)throw new Error('VIDEO_LABO manquant');
const police=fs.readFileSync(path.join(RACINE,'VERSION PRINCIPALE/assets/fonts/pressstart2p.woff2')).toString('base64');
const donnees=fs.readFileSync(path.join(ICI,'donnees-anim.js'),'utf8'), code=fs.readFileSync(path.join(ICI,'ch4.js'),'utf8');
const PLANS=[[0,'A1 entrée, titre'],[150,"A2 l'ADN"],[300,'A3 se placer'],[412,'A4 nitro'],[525,'A5 voler'],
  [600,'B1 génération 1'],[900,'B2 au ras du sol'],[1200,'B3 sélection'],[1350,'C1 gén. 1'],[1575,'C2 gén. 10'],[1725,'C3 gén. 51'],
  [1838,'C4 gén. 100'],[1913,'C5 gén. 215'],[2100,'D1 les cinq'],[2400,'D2 la montée'],[2550,'E1 la pose longue'],[3000,"E2 l'œuvre"]];
const html=`<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Chapitre 4 animatique</title>
<style>
@font-face{font-family:"Press Start 2P";src:url(data:font/woff2;base64,${police}) format("woff2");}
:root{--fond:#05030c;--texte:#f4f0ff;--doux:#8c87a3;--accent:#ff2e88;}
html,body{margin:0;background:var(--fond);color:var(--texte);font:14px/1.4 system-ui,sans-serif;}
#scene{display:block;width:100%;max-width:1600px;aspect-ratio:16/9;margin:0 auto;background:#000;}
#barre{max-width:1600px;margin:0 auto;padding:12px 16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;box-sizing:border-box;}
button{background:#1a1430;color:var(--texte);border:1px solid #3a2f60;border-radius:6px;padding:6px 12px;font:inherit;cursor:pointer;}
input[type=range]{flex:1;min-width:200px;accent-color:var(--accent);}
#info{font-variant-numeric:tabular-nums;color:var(--doux);min-width:290px;}
#plans{max-width:1600px;margin:0 auto 24px;padding:0 16px;display:flex;flex-wrap:wrap;gap:6px;box-sizing:border-box;}
#plans button{font-size:12px;padding:4px 8px;}
.rendu #barre,.rendu #plans{display:none;}.rendu #scene{width:1920px;max-width:none;}
</style></head><body>
<canvas id="scene" width="1920" height="1080"></canvas>
<div id="barre"><button id="jouer">▶ Jouer</button><input id="temps" type="range" min="0" max="3299" value="0"><span id="info"></span></div>
<div id="plans"></div>
<script>${donnees}</script><script>${code}</script>
<script>
const P=${JSON.stringify(PLANS)};
const cv=document.getElementById('scene'),ctx=cv.getContext('2d'),A=window.CH4ANIM;
const rendu=/rendu=1/.test(location.search),couches=/couches=1/.test(location.search);
if(rendu)document.body.className='rendu';
let f=0,joue=false,t0=0,f0=0;
function tc(n){const s=n/60;return Math.floor(s/60)+':'+(s%60).toFixed(2).padStart(5,'0');}
function plan(n){let p=P[0][1];for(const[a,b]of P)if(n>=a)p=b;return p;}
function montrer(n){f=Math.max(0,Math.min(3299,n|0));A.dessiner(ctx,f,{couches,leger:joue});
  if(!rendu){document.getElementById('temps').value=f;document.getElementById('info').textContent='image '+f+' · '+tc(f)+' · vidéo '+tc(f+5400)+' · '+plan(f);}}
function boucle(ts){if(!joue)return;const n=f0+Math.floor((ts-t0)*60/1000);if(n>=3300){joue=false;document.getElementById('jouer').textContent='▶ Jouer';montrer(3299);return;}montrer(n);requestAnimationFrame(boucle);}
document.getElementById('jouer').onclick=()=>{joue=!joue;document.getElementById('jouer').textContent=joue?'❚❚ Pause':'▶ Jouer';if(joue){if(f>=3299)f=0;t0=performance.now();f0=f;requestAnimationFrame(boucle);}};
document.getElementById('temps').oninput=e=>{joue=false;document.getElementById('jouer').textContent='▶ Jouer';montrer(+e.target.value);};
document.addEventListener('keydown',e=>{if(e.code==='Space'){e.preventDefault();document.getElementById('jouer').click();}if(e.code==='ArrowRight')montrer(f+1);if(e.code==='ArrowLeft')montrer(f-1);});
const pl=document.getElementById('plans');for(const[a,b]of P){const bt=document.createElement('button');bt.textContent=b;bt.onclick=()=>{joue=false;montrer(a);};pl.appendChild(bt);}
const petit=document.createElement('canvas');
window.image=function(n,q,l){A.dessiner(ctx,n,{couches,film:true});let c=cv;if(l&&l<1920){petit.width=l;petit.height=Math.round(l*9/16);const p=petit.getContext('2d');p.imageSmoothingQuality='high';p.drawImage(cv,0,0,petit.width,petit.height);c=petit;}
  return c.toDataURL('image/jpeg',q||.92);};
document.fonts.load('16px "Press Start 2P"').then(()=>{window.__pret=true;montrer(0);});
</script></body></html>`;
const sortie=path.join(LABO,'ch4','animatique');fs.mkdirSync(sortie,{recursive:true});
fs.writeFileSync(path.join(sortie,'animatique.html'),html);
console.log(path.join(sortie,'animatique.html'),html.length,'octets');
