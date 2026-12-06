/* ===== ÉCRIT DECOUPAGE.md DEPUIS decoupage.js (6/12/2026, session ch5) =====
   node ml/ecurie/portfolio/video-portfolio/chapitres/5-galeres/faire-decoupage.js */
'use strict';
const fs=require('fs'),path=require('path'),D=require('./decoupage.js');
const fr=x=>String(Math.round(x*1000)/1000).replace('.',',');
const tc=i=>{const s=i/D.IPS;return Math.floor(s)+' s '+String(i%D.IPS).padStart(2,'0');}; /* secondes et image dans la seconde */
const abs=i=>{const s=145+i/D.IPS;return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')+'.'+String(i%D.IPS).padStart(2,'0');};
const L=[];
L.push('# Chapitre 5 — Les galères : le découpage à l\'image près','');
L.push('Fabriqué par `node ml/ecurie/portfolio/video-portfolio/chapitres/5-galeres/faire-decoupage.js` depuis `decoupage.js` (ne pas éditer à la main).','');
L.push('- Durée : **'+D.TOTAL+' images** à '+D.IPS+' i/s = 55 s (2:25 → 3:20 dans la vidéo).');
L.push('- Grille : **'+D.BPM+' BPM** (la boucle `niv-altitude`, 4 mesures en 7,5 s) ; un temps = '+fr(D.IT)+' images, une mesure = '+fr(D.IT*4)+' images ; '+fr(D.FIN)+' temps dans le chapitre.');
L.push('- Phase : le premier temps tombe à l\'image **'+D.PHASE+'** du chapitre. **Provisoire** : à recaler sur la carte des temps de `charte-son` (une seule valeur à changer dans `decoupage.js`).');
L.push('- **Le jeu d\'abord** (Sacha, 6/12) : chaque plan est une vraie partie filmée ; le graphisme n\'est qu\'une surimpression légère (colonne « surimpression »).');
L.push('- Colonnes « images » : [début, fin) en images du chapitre ; « vidéo » : le temps dans la vidéo complète (m:ss.image).','');
L.push('| plan | partie | temps | images | durée | vidéo | ce qu\'on voit | surimpression | texte à l\'écran (temps) | son | fabriqué par |');
L.push('|---|---|---|---|---|---|---|---|---|---|---|');
for(const p of D.PLANS){const a=D.img(p.de),b=D.img(p.a);
  const tx=(p.texte||[]).map(t=>'« '+t.t+' » ('+fr(t.b)+', img '+D.img(t.b)+')').join('<br>')||'—';
  L.push('| '+[p.id,p.partie,fr(p.de)+' → '+fr(p.a),a+' → '+b,(b-a)+' img ('+fr((b-a)/D.IPS)+' s)',abs(a),p.quoi,p.sur||'—',tx,p.son||'—',p.type].join(' | ')+' |');}
const G=D.grille();
L.push('','## La grille des cent morts','');
L.push('Une case par crash filmé. Rythme : 1 case par temps pendant 6 temps, puis 2 par temps (6 temps), 4 par temps (6 temps), 8 par temps (4 temps), puis 16 par temps. Les 6 premiers crashs passent en plein écran (un chasse l\'autre) ; puis la caméra recule au rythme des crashs (côté visible = √ des cases posées, l\'écran reste plein) jusqu\'à 10 × 10.','');
L.push('| cases | arrivent du temps | au temps | images | côté visible à la fin du lot |','|---|---|---|---|---|');
const lots=[[0,6],[6,18],[18,42],[42,74],[74,100]];
for(const [i,j] of lots)L.push('| '+(i+1)+' à '+j+' | '+fr(G[i])+' | '+fr(G[j-1])+' | '+D.img(G[i])+' → '+D.img(G[j-1])+' | '+fr(D.coteGrille(j))+' × '+fr(D.coteGrille(j))+' |');
L.push('','## Contrôles','');
let ok=true,prev=0;for(const p of D.PLANS){if(Math.abs(p.de-prev)>1e-9){ok=false;L.push('- ⚠ trou ou chevauchement avant '+p.id);}prev=p.a;}
L.push('- Plans bout à bout, sans trou : **'+(ok?'oui':'non')+'** ; dernière image : '+D.img(D.PLANS[D.PLANS.length-1].a)+' (attendu '+D.TOTAL+').');
fs.writeFileSync(path.join(__dirname,'DECOUPAGE.md'),L.join('\n')+'\n');
console.log('DECOUPAGE.md écrit,',D.PLANS.length,'plans, bout à bout :',ok);
