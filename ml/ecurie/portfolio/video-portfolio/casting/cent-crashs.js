/* (6/12/2026, casting de la video portfolio, demande du chapitre 5 : « 100 morts VRAIES et variees, plusieurs maps, plusieurs bots, les plus
   spectaculaires d'abord ») CENT CRASHS : lit toutes les parties deja jouees des pilotes de l'echelle (13 pilotes x 48 graines, jeu cashcar-v1627,
   une course par processus), y prend chaque mort (evenement 'mort' : temps, cause) et ce qui l'entoure (la map, la vitesse, la hauteur, en l'air
   ou au sol, une figure en cours), puis en choisit N : une note de SPECTACLE (choix du casting, pas une mesure : vitesse, en l'air, hauteur,
   figure en cours, cause rare) et des quotas pour varier (pas plus de N/6 par cause, N/5 par map, N/6 par pilote).
   usage : node ml/ecurie/portfolio/video-portfolio/casting/cent-crashs.js <pilotes.json> [--n 100] [--sortie f.json]
   pilotes.json : comme pour classer-graines.js. La sortie dit, pour chaque mort : pilote, graine, temps de la mort (enregistrement), image de la
   mort dans le rejeu (a refaire : jouer-lot.js donne les rejeux et leur controle), cause, map, vitesse, en l'air. */
'use strict';
const fs=require('fs'),path=require('path'),M=require('./moments');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const C=JSON.parse(fs.readFileSync(A[0],'utf8')),NB=+opt('n',100);
/* --avant 85 : seulement les morts d'avant 85 s de course. MESURE du 6/12 (casting/CONSTATS.md) : les parties de l'echelle, jouees sous Node 24,
   ne se refont sous Node 26 qu'a l'identique jusqu'a ~90 s ; une mort plus tardive ne se rejoue pas telle quelle. */
const AVANT=+opt('avant',1e9);
const morts=[];
for(const p of C.pilotes)for(const f of fs.readdirSync(p.parties).filter(f=>/\.json\.gz$/.test(f)&&!(p.sauf&&new RegExp(p.sauf).test(f)))){
  const P=M.charger(path.join(p.parties,f)),c=P.partie,col={};c.cols.forEach((n,i)=>col[n]=i);const E=c.ech,ev=c.ev||[];
  for(const e of ev){if(e[1]!=='mort'||e[0]>=AVANT)continue;const t=e[0];
    /* l'etat juste avant la mort : le dernier echantillon a moins de 1 s avant */
    let q=null,fig=false;for(let i=E.length-1;i>=0;i--){if(E[i][col.t]<=t-0.05){q=E[i];break;}}
    if(!q||t-q[col.t]>1)continue;
    for(let i=E.length-1;i>=0;i--){const u=E[i][col.t];if(u>t)continue;if(u<t-1.5)break;if(E[i][col.m]===2)fig=true;}
    const r=q[col.r],route=c.routes[r]||{},air=q[col.m]===1||q[col.m]===2;
    morts.push({pilote:p.nom||f.replace(/-g\d+\.json\.gz$/,''),fichier_pilote:p.pilote||null,rejeu:p.rejeux?p.rejeux+'/'+f.replace(/\.json\.gz$/,'.json'):undefined,graine:c.bot.graine,t:t,cause:e[2],carte:route.carte,meteo:route.meteo,route:r,kmh:q[col.kmh],
      en_air:air,haut_m:Math.round(q[col.h]),figure_en_cours:fig,mode_jeu:e[5]||null,
      premiere:!ev.some(x=>x[1]==='mort'&&x[0]<t),chance_apres:ev.some(x=>x[1]==='seconde_chance'&&x[0]>=t&&x[0]<t+0.5),duree_course_s:c.fin&&c.fin.t});}
}
const parCause={};for(const m of morts)parCause[m.cause]=(parCause[m.cause]||0)+1;
const rare=c=>1/Math.sqrt(parCause[c]);
for(const m of morts)m.spectacle=+(m.kmh/400+(m.en_air?1:0)+Math.min(2,m.haut_m/30)+(m.figure_en_cours?1.5:0)+3*rare(m.cause)+(m.t>20?0.3:0)).toFixed(2);
morts.sort((a,b)=>b.spectacle-a.spectacle);
const qC={},qM={},qP={},pris=[],vus=new Set();
for(const m of morts){if(pris.length>=NB)break;const k=m.pilote+m.graine+m.t;if(vus.has(k))continue;
  if((qC[m.cause]||0)>=Math.ceil(NB/6)||(qM[m.carte]||0)>=Math.ceil(NB/5)||(qP[m.pilote]||0)>=Math.ceil(NB/6))continue;
  /* une meme graine et une meme map au meme endroit : pas deux fois le meme decor */
  if(pris.some(x=>x.graine===m.graine&&x.carte===m.carte&&Math.abs(x.t-m.t)<20))continue;
  vus.add(k);pris.push(m);qC[m.cause]=(qC[m.cause]||0)+1;qM[m.carte]=(qM[m.carte]||0)+1;qP[m.pilote]=(qP[m.pilote]||0)+1;}
/* s'il en manque (les quotas sont serres) : un second passage sans quota de cause ni de map, le quota par pilote garde */
for(const m of morts){if(pris.length>=NB)break;const k=m.pilote+m.graine+m.t;if(vus.has(k)||(qP[m.pilote]||0)>=Math.ceil(NB/6))continue;
  if(pris.some(x=>x.graine===m.graine&&x.carte===m.carte&&Math.abs(x.t-m.t)<20))continue;
  vus.add(k);pris.push(m);qC[m.cause]=(qC[m.cause]||0)+1;qM[m.carte]=(qM[m.carte]||0)+1;qP[m.pilote]=(qP[m.pilote]||0)+1;}
const sortie={scene:'cent-crashs',avant_s:AVANT<1e9?AVANT:null,jeu:'cashcar-v1627',source:'parties deja jouees : '+C.pilotes.map(p=>p.parties).join(', '),
  regle:'note de spectacle = vitesse/400 + 1 en l\'air + hauteur/30 (2 au plus) + 1,5 figure en cours + 3/racine(nombre de morts de cette cause) + 0,3 apres 20 s ; quotas : cause <= n/6, map <= n/5, pilote <= n/6 ; choix du casting',
  morts_lues:morts.length,causes_lues:parCause,choisies:pris.length,
  compte:{causes:qC,maps:qM,pilotes:qP},morts:pris.map((m,i)=>Object.assign({rang:i+1},m))};
if(opt('sortie',null))fs.writeFileSync(opt('sortie'),JSON.stringify(sortie,null,1));
console.log(morts.length+' morts lues ; causes '+JSON.stringify(parCause));
console.log('choisies '+pris.length+' ; causes '+JSON.stringify(qC)+' ; maps '+JSON.stringify(qM)+' ; pilotes '+JSON.stringify(qP));
for(const m of pris.slice(0,12))console.log(m.spectacle,m.pilote,m.graine,m.t,m.cause,m.carte,m.kmh+' km/h',m.en_air?'air '+m.haut_m+' m':'sol',m.figure_en_cours?'FIGURE':'');
