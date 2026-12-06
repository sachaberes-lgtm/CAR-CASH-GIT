/* (6/12/2026, casting de la video portfolio) LA VUE DU DESSUS d'une scene : la route 0 et les trajectoires de toutes les voitures, vues du ciel,
   avec les moments trouves par moments.js, pour que Sacha voie la meute avant le tournage. Une page HTML seule (SVG, aucune bibliotheque) :
   la route entiere a gauche, la meute suivie de pres a droite, un curseur de temps, la liste des moments (un clic = on y va).
   usage : node ml/ecurie/portfolio/video-portfolio/casting/vue-dessus.js <scene.json> --labo <labo> --sortie <page.html>
   (scene.json : la sortie de choisir-meute.js ; les trajectoires sont lues dans le labo) */
'use strict';
const fs=require('fs'),path=require('path'),M=require('./moments');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const S=JSON.parse(fs.readFileSync(A[0],'utf8')),LABO=path.resolve(opt('labo','.'));
const trajet=p=>path.join(LABO,p.rejeu.replace(/^.*?rejeux\//,'trajectoires/').replace(/\.json$/,'.json.gz'));
const P=S.pilotes.map(p=>M.charger(trajet(p))),pistes=M.poser(P,{route:0,noms:S.pilotes.map(p=>p.id)});
const route=P[0].partie.routes[0].P.filter((_,i)=>i%2===0).map(q=>[Math.round(q[0]),Math.round(q[2])]);
/* les voitures, une case sur deux (0,2 s) : [x, z, mode] ou 0 (absente) */
const voitures=pistes.map(p=>{const a=[];for(let i=0;i<p.cases.length;i+=2){const q=p.cases[i];a.push(q?[Math.round(q.x),Math.round(q.z),q.m,Math.round(q.h)]:0);}return a;});
const COUL=['#ff3ea5','#36e0ff','#ffd23f','#b06bff','#7dff8a','#ff8a3d','#ff6b6b','#5aa9ff','#f5f5f5','#ff9fd6','#9effff','#ffe98a','#d7a8ff','#c2ffc8','#ffc29e','#a0c4ff'];
const nomType={depassement:'dépassement',depassement_serre:'dépassement serré',vol_groupe:'vol groupé',decol_ensemble:'décollage ensemble',croisement_air:'croisement en l\'air',
  dessus:'passe au-dessus',raccourci:'raccourci',figure:'figure',figure_payee:'figure payée',atterrissage:'atterrissage',mort:'mort'};
const garder=new Set(['vol_groupe','croisement_air','dessus','decol_ensemble','depassement_serre','raccourci','figure_payee','mort']);
const momentsVus=S.moments.filter(m=>garder.has(m.type));
const donnees={titre:S.scene,graine:S.graine,carte:S.carte,meteo:S.meteo,L:S.longueur_route0_m,note:S.note,route:route,
  pilotes:S.pilotes.map((p,k)=>({id:p.id,nom:p.nom,palier:p.course_jouee.palier,sortie:p.sortie_route0,coul:COUL[k%COUL.length]})),voitures:voitures,
  moments:momentsVus.map(m=>({t:m.t,type:nomType[m.type]||m.type,qui:m.qui,info:m.gain_m?m.gain_m+' m gagnés':m.n_max?m.n_max+' voitures, '+m.duree_s+' s':m.ecart_m!=null?m.ecart_m+' m':m.haut_m?m.haut_m+' m plus haut':m.cause||m.nom||''}))};
const html=`<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Meute vue du ciel</title>
<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Grotesk:wght@400;600&display=swap" rel="stylesheet">
<style>
/* VOICE : un carnet de reperage avant tournage, nuit et neons du jeu.
   IDEA : la feuille de route du realisateur, la course vue du ciel.
   PICTURE : la route 0 en trait de lumiere, 16 traces colorees, la meute en gros plan.
   COLOUR and TYPE : nuit #0a0716, rose neon, cyan, or ; titres Press Start 2P, texte Space Grotesk.
   LAYOUT : la route et le gros plan cote a cote, curseur dessous, moments en liste. */
:root{color-scheme:dark;--bg:#0a0716;--panel:#140f27;--ink:#efeaff;--dim:#9b93c4;--rose:#ff3ea5;--cyan:#36e0ff;--or:#ffd23f}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 'Space Grotesk',system-ui,sans-serif;overflow-x:clip}
.band{padding:clamp(20px,3vw,40px) max(4vw,16px);max-width:1400px;margin:auto}
h1{font:400 clamp(16px,2.4vw,24px)/1.4 'Press Start 2P',monospace;margin:0 0 10px;color:var(--rose);text-shadow:0 0 14px #ff3ea588}
.sous{color:var(--dim);margin:0 0 18px;max-width:70ch}
.cartes{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}
@media(max-width:760px){.cartes{grid-template-columns:minmax(0,1fr)}}
.fig{position:relative;background:var(--panel);border-radius:10px;aspect-ratio:1/1;overflow:hidden}
.fig svg{position:absolute;inset:0;width:100%;height:100%}
.leg{position:absolute;left:10px;top:8px;font-size:13px;color:var(--dim)}
.temps{display:flex;gap:12px;align-items:center;margin:16px 0}
.temps input{flex:1;accent-color:var(--rose);height:44px}
.temps b{font:400 14px 'Press Start 2P',monospace;color:var(--or);white-space:nowrap}
button{background:var(--rose);color:#fff;border:0;border-radius:8px;min-height:44px;padding:0 16px;font:600 15px 'Space Grotesk';cursor:pointer}
button:focus-visible,li:focus-visible{outline:2px solid var(--cyan);outline-offset:2px}
.bas{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:24px;margin-top:10px}
@media(max-width:760px){.bas{grid-template-columns:minmax(0,1fr)}}
h2{font:400 13px/1.6 'Press Start 2P',monospace;color:var(--cyan);margin:6px 0 10px}
ul{list-style:none;margin:0;padding:0;max-height:420px;overflow:auto}
li{padding:6px 8px;border-radius:6px;cursor:pointer;display:flex;gap:10px;font-size:15px}
li:hover,li.on{background:#2a2050}
li .t{color:var(--or);width:4.2em;flex:none;text-align:right;font-variant-numeric:tabular-nums}
.pts{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:2px;vertical-align:middle}
table{width:100%;border-collapse:collapse;font-size:14px}td{padding:4px 6px;border-bottom:1px solid #2a2050}td.n{text-align:right;font-variant-numeric:tabular-nums}
.note{color:var(--dim);font-size:13px;margin-top:14px}
</style></head><body><div class="band">
<h1 id="titre">La meute vue du ciel</h1><p class="sous" id="sous"></p>
<div class="cartes"><div class="fig"><svg id="tout"></svg><span class="leg">la route 0 entière</span></div>
<div class="fig"><svg id="pres"></svg><span class="leg">la meute de près (400 m)</span></div></div>
<div class="temps"><button id="jouer">Lecture</button><input id="cur" type="range" min="0" step="1" value="0" aria-label="temps"><b id="tt">0,0 s</b></div>
<div class="bas"><div><h2>Les moments</h2><ul id="mom"></ul></div><div><h2>Les pilotes</h2><table id="pil"></table></div></div>
<p class="note" id="note"></p></div>
<script>{
const D=${JSON.stringify(donnees)};
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
$('titre').textContent='La meute vue du ciel · graine '+D.graine;
$('sous').textContent=D.pilotes.length+' bots à main humaine sur la même route ('+D.carte+', '+D.meteo+', '+(D.L/1000).toFixed(1).replace('.',',')+' km). Seule cette première route est commune : une voiture qui part vers la route suivante sort de la scène. Points pleins : au sol ; cercles : en l\\'air.';
const xs=D.route.map(p=>p[0]),zs=D.route.map(p=>p[1]);
for(const v of D.voitures)for(const q of v)if(q){xs.push(q[0]);zs.push(q[1]);}
const x0=Math.min(...xs)-60,x1=Math.max(...xs)+60,z0=Math.min(...zs)-60,z1=Math.max(...zs)+60,cote=Math.max(x1-x0,z1-z0);
const poly=D.route.map(p=>p[0]+','+p[1]).join(' ');
const traces=D.voitures.map((v,k)=>{let s='',d=[];for(const q of v){if(q)d.push(q[0]+','+q[1]);else if(d.length){s+='<polyline points="'+d.join(' ')+'" fill="none" stroke="'+D.pilotes[k].coul+'" stroke-width="W" stroke-opacity=".55"/>';d=[];}}
  if(d.length)s+='<polyline points="'+d.join(' ')+'" fill="none" stroke="'+D.pilotes[k].coul+'" stroke-width="W" stroke-opacity=".55"/>';return s;}).join('');
const fond=(w)=>'<defs><filter id="lum"><feGaussianBlur stdDeviation="'+w*2+'"/></filter></defs><polyline points="'+poly+'" fill="none" stroke="#6a4cff" stroke-width="'+w*14+'" stroke-opacity=".18" stroke-linejoin="round"/><polyline points="'+poly+'" fill="none" stroke="#b9a8ff" stroke-width="'+w*1.5+'" stroke-opacity=".7"/>'+traces.replace(/W/g,w);
$('tout').setAttribute('viewBox',x0+' '+z0+' '+cote+' '+cote);
const tout=$('tout'),pres=$('pres'),wT=cote/700;
tout.innerHTML=fond(wT)+'<g id="vt"></g>';pres.innerHTML=fond(0.6)+'<g id="vp"></g><rect id="cadre" fill="none"/>';
tout.insertAdjacentHTML('beforeend','<rect id="zone" fill="none" stroke="#ffd23f" stroke-width="'+wT*2+'"/>');
const N=Math.max(...D.voitures.map(v=>v.length));$('cur').max=N-1;
function voir(i){
  const vt=[],vp=[],ici=[];
  D.voitures.forEach((v,k)=>{const q=v[i];if(!q)return;ici.push(q);const c=D.pilotes[k].coul,air=q[2]===1||q[2]===2;
    vt.push(air?'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+wT*7+'" fill="none" stroke="'+c+'" stroke-width="'+wT*2.5+'"/>':'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="'+wT*5+'" fill="'+c+'"/>');
    vp.push(air?'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="5" fill="none" stroke="'+c+'" stroke-width="2"/><text x="'+(q[0]+7)+'" y="'+(q[1]-6)+'" font-size="9" fill="'+c+'">'+q[3]+' m</text>':'<circle cx="'+q[0]+'" cy="'+q[1]+'" r="3.5" fill="'+c+'"/>');});
  $('vt').innerHTML=vt.join('');$('vp').innerHTML=vp.join('');
  if(ici.length){const sx=ici.map(q=>q[0]).sort((a,b)=>a-b),sz=ici.map(q=>q[1]).sort((a,b)=>a-b),cx=sx[sx.length>>1],cz=sz[sz.length>>1];
    pres.setAttribute('viewBox',(cx-200)+' '+(cz-200)+' 400 400');const z=$('zone');z.setAttribute('x',cx-200);z.setAttribute('y',cz-200);z.setAttribute('width',400);z.setAttribute('height',400);}
  const t=i*0.2;$('tt').textContent=t.toFixed(1).replace('.',',')+' s';$('cur').value=i;
  for(const li of document.querySelectorAll('#mom li'))li.classList.toggle('on',Math.abs(+li.dataset.t-t)<0.6);}
$('mom').innerHTML=D.moments.map(m=>'<li tabindex="0" data-t="'+m.t+'"><span class="t">'+m.t.toFixed(1).replace('.',',')+' s</span><span>'+m.qui.map(q=>{const k=D.pilotes.findIndex(p=>p.id===q);return '<i class="pts" style="background:'+(D.pilotes[k]||{}).coul+'"></i>';}).join('')+' <b>'+esc(m.type)+'</b> '+esc(m.info)+'</span></li>').join('');
for(const li of document.querySelectorAll('#mom li')){const go=()=>voir(Math.round(+li.dataset.t/0.2));li.addEventListener('click',go);li.addEventListener('keydown',e=>{if(e.key==='Enter')go();});}
$('pil').innerHTML='<tr><td></td><td>pilote</td><td class="n">palier</td><td>quitte la route 0</td></tr>'+D.pilotes.map(p=>'<tr><td><i class="pts" style="background:'+p.coul+'"></i></td><td>'+esc(p.nom)+'</td><td class="n">'+p.palier+'</td><td>'+(p.sortie.t==null?'—':p.sortie.t.toFixed(1).replace('.',',')+' s, ')+esc(p.sortie.comment)+'</td></tr>').join('');
const c=D.note.compte||{};$('note').textContent='Note du détecteur : '+D.note.note+' ; meilleure fenêtre de 6 s à '+D.note.fenetre6.t0+' s, de 20 s à '+D.note.fenetre20.t0+' s ; '+((c.depassement||0)+(c.depassement_serre||0))+' dépassements, '+(c.vol_groupe||0)+' vols groupés, '+(c.croisement_air||0)+' croisements en l\\'air, '+(c.dessus||0)+' passages au-dessus, '+(c.raccourci||0)+' raccourcis. Palier : celui de la course jouée (120 s), pas le palier habituel du pilote. Temps de l\\'enregistrement.';
$('cur').addEventListener('input',e=>voir(+e.target.value));
let anim=null;$('jouer').addEventListener('click',()=>{if(anim){clearInterval(anim);anim=null;$('jouer').textContent='Lecture';return;}
  $('jouer').textContent='Pause';anim=setInterval(()=>{const i=+$('cur').value+1;if(i>=N){clearInterval(anim);anim=null;$('jouer').textContent='Lecture';return;}voir(i);},100);});
voir(Math.round((D.note.fenetre6.t0||0)/0.2));
}</script></body></html>`;
fs.writeFileSync(opt('sortie','vue.html'),html);console.log('ecrit '+opt('sortie','vue.html')+' ('+Math.round(html.length/1024)+' Ko)');
