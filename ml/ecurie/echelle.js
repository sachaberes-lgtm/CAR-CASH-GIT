#!/usr/bin/env node
/* ===== L'ECHELLE DES BOTS, VERSION 0 (30/11/2026, session principale — etape D du plan, ml/ecurie/ETAPES.md) =====
   Le controle surprise du 30/11 : « sept jours de travail, aucun bot livre ». Voici la premiere echelle, faite avec CE QUI EXISTE : des pilotes
   deja ecrits, deja joues sur LES MEMES 48 graines naturelles (6 000 000 + 37 x i, i = 0 a 47, jusqu'a 900 s). Aucune course n'est jouee ici.
   Chaque barreau est mesure par les fonctions du depot (ml/bot/mesures.js), les memes que pour les joueurs de l'etalon (ml/bot/etalon/).
   Le « niveau » d'un barreau suit la definition du plan : son MEILLEUR palier sur 20 parties (ici deux lots de 20 : i = 0 a 19 et i = 20 a 39).
   Figures EN L'AIR et bumps sont comptes a part (les « figures payees » du jeu melangent les deux).
   usage (racine du depot) : node ml/ecurie/echelle.js        ecrit ml/ecurie/echelle.json et ml/ecurie/ECHELLE.md, affiche le tableau */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const RACINE=process.cwd(),M=require(path.join(RACINE,'ml','bot','mesures.js'));
const ET=path.join('ml','ecurie','etude','echelle-de-bots');
/* les barreaux, du plus faible au plus fort ; main : ce que la main a d'humain (la regle de Sacha : « pas de reflexes surhumains », sauf l'expert) */
const BARREAUX=[
  {nom:'main-lente',dossier:path.join(ET,'handicap-essai','parties','main-lente'),pilote:path.join(ET,'handicap-essai','pilotes','main-lente.js'),
    dit:'le cerveau du temoin, une main plus lente que celle d\'un joueur',humain:'oui'},
  {nom:'temoin',dossier:path.join(ET,'handicap-essai','parties','temoin'),pilote:path.join(ET,'handicap-essai','pilotes','temoin.js'),
    dit:'le bot actuel (c0025), main aux delais d\'un joueur au clavier',humain:'oui'},
  {nom:'champion-ryzen',dossier:path.join('ml','ecurie','echelle','parties','champion-ryzen'),pilote:path.join('ml','ecurie','echelle','pilotes','champion-ryzen.js'),
    dit:'le champion de la selection du Ryzen (f2eca54ee99c), meme main que le temoin',humain:'oui'},
  {nom:'sans-coups',dossier:path.join(ET,'main-decomposee','parties','sans-coups'),pilote:path.join(ET,'main-decomposee','pilotes','sans-coups.js'),
    dit:'le temoin, la fleche tenue au lieu de petits coups',humain:'oui (une facon de tenir le clavier)'},
  {nom:'reaction-50',dossier:path.join(ET,'main-decomposee','parties','reaction-50'),pilote:path.join(ET,'main-decomposee','pilotes','reaction-50.js'),
    dit:'le temoin, temps de reaction divise par deux (100 ms au volant)',humain:'limite : plus vif qu\'un joueur'},
  {nom:'reaction-0',dossier:path.join(ET,'main-decomposee','parties','reaction-0'),pilote:path.join(ET,'main-decomposee','pilotes','reaction-0.js'),
    dit:'le temoin, aucun temps de reaction',humain:'non : reflexes surhumains'},
  {nom:'machine',dossier:path.join(ET,'handicap-essai','parties','machine'),pilote:path.join(ET,'handicap-essai','pilotes','machine.js'),
    dit:'le pilote d\'elite : la main de machine, aucun delai',humain:'non : c\'est l\'expert'}];
const graines=[];for(let i=0;i<48;i++)graines.push(6000000+37*i);
const med=(a,p)=>{const s=a.slice().sort((x,y)=>x-y);return s.length?s[Math.floor((s.length-1)*(p==null?.5:p))]:null;};
const r2=x=>Math.round(x*100)/100,r1=x=>Math.round(x*10)/10;
function resumer(ms){
  const min=ms.reduce((s,m)=>s+m.duree_s,0)/60,som=k=>ms.reduce((s,m)=>s+(m[k]||0),0),pal=ms.map(m=>m.palier);
  const fins={};for(const m of ms)fins[m.cause]=(fins[m.cause]||0)+1;
  return {parties:ms.length,minutes:r1(min),palier:{mediane:med(pal),q1:med(pal,.25),q3:med(pal,.75),min:Math.min(...pal),max:Math.max(...pal),tous:pal},
    survie_mediane_s:r1(med(ms.map(m=>m.duree_s))),
    par_minute:{figures_en_l_air:r2(som('figures_lancees')/min),bumps:r2(som('bumps')/min),raccourcis:r2(som('raccourcis')/min),vols:r2(som('vols')/min)},
    air_pct:r1(100*som('air_s')/(min*60)),fins:Object.entries(fins).sort((a,b)=>b[1]-a[1]).map(e=>e[0]+' '+e[1]).join(', ')};}
const sortie={format:'echelle-0',date:'2026-11-30',graines:'6000000 + 37 x i, i = 0 a 47, courses naturelles jusqu\'a 900 s',barreaux:[],joueurs:{}};
for(const B of BARREAUX){
  const ms=[],parGraine={};
  for(const g of graines){const f=path.join(RACINE,B.dossier,g+'.json.gz');if(!fs.existsSync(f))continue;
    const d=JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString('utf8')),m=M.mesures(d.partie);
    m.palier=d.resultat.palier;   /* le palier de la course est celui du resultat (le sommet des pieces) */
    ms.push(m);parGraine[g]=m.palier;}
  if(!ms.length){console.log(B.nom+' : aucune course (pas encore jouee)');continue;}
  const R=resumer(ms),lot=(a,b)=>{const p=graines.slice(a,b).map(g=>parGraine[g]).filter(x=>x!=null);return p.length===b-a?Math.max(...p):null;};
  R.record_sur_20=[lot(0,20),lot(20,40)];
  sortie.barreaux.push(Object.assign({nom:B.nom,dit:B.dit,main_humaine:B.humain,pilote:B.pilote.split(path.sep).join('/')},R));}
/* les joueurs de l'etalon, mesures par le meme code */
{const E=path.join(RACINE,'ml','bot','etalon');
  const QUI={sacha:['cashcar-parties-2026-11-23-1950.json','cashcar-parties-2026-11-23-2020.json','cashcar-parties-2026-11-24-1213.json','cashcar-parties-2026-11-28-1715.json','cashcar-parties-2026-11-28-1731.json'],
    leo:['cashcar-parties-2026-11-24-11-05.json']};   /* la meme liste que ml/bot/etalon.js (JOUEURS) */
  for(const q of Object.keys(QUI)){const lus=QUI[q].map(n=>({nom:n,j:JSON.parse(fs.readFileSync(path.join(E,n),'utf8'))}));
    const P=M.partiesJoueurs(lus).parties,ms=P.map(c=>M.mesures(c));sortie.joueurs[q]=resumer(ms);}}
fs.writeFileSync(path.join(RACINE,'ml','ecurie','echelle.json'),JSON.stringify(sortie,null,1)+'\n');
/* le tableau */
const L=[];
L.push('# L\'échelle des bots, version 0 (30/11/2026)','');
L.push('Fabriquée par `node ml/ecurie/echelle.js` à partir de courses déjà jouées : sept pilotes, les mêmes 48 graines naturelles pour tous. Les chiffres');
L.push('sont dans `ml/ecurie/echelle.json`. Le « niveau » est le meilleur palier sur 20 parties (la définition du plan), donné pour deux lots de 20.','');
L.push('| barreau | ce que c\'est | main humaine ? | niveau (record sur 20) | palier médian (quart bas – quart haut) | figures en l\'air / min | raccourcis / min | bumps / min | en l\'air | fins |');
L.push('|---|---|---|---|---|---|---|---|---|---|');
const ligne=(n,d,h,rec,R)=>'| '+[n,d,h,rec,R.palier.mediane+' ('+R.palier.q1+' – '+R.palier.q3+')',String(R.par_minute.figures_en_l_air).replace('.',','),String(R.par_minute.raccourcis).replace('.',','),
  String(R.par_minute.bumps).replace('.',','),String(R.air_pct).replace('.',',')+' %',R.fins].join(' | ')+' |';
for(const b of sortie.barreaux)L.push(ligne('`'+b.nom+'`',b.dit,b.main_humaine,b.record_sur_20.join(' et '),b));
L.push(ligne('**Sacha**','ses '+sortie.joueurs.sacha.parties+' parties au clavier','—','record '+sortie.joueurs.sacha.palier.max,sortie.joueurs.sacha));
L.push(ligne('**Léo**','ses '+sortie.joueurs.leo.parties+' parties au doigt','—','record '+sortie.joueurs.leo.palier.max,sortie.joueurs.leo));
L.push('','Le temps passé en frénésie n\'est pas dans ce tableau : ni les parties des bots ni celles des joueurs ne l\'enregistrent.');
fs.writeFileSync(path.join(RACINE,'ml','ecurie','ECHELLE.md'),L.join('\n')+'\n');
for(const l of L.slice(4))console.log(l.slice(0,330));
