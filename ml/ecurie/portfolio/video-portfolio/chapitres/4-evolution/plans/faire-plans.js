#!/usr/bin/env node
/* ===== LES PLANS DU STUDIO POUR LE CHAPITRE 4 (2026-12-06, session ch4 : « écris tes plans JSON… fais ta planche avec de vraies images du jeu ») =====
   Un seul tableau de plans (DECOUPAGE.md § 2), deux sorties :
     · final/     : les plans du chapitre, 60 i/s, rendu 4K, 5 sous-images, avec les vrais pilotes (noms de rejeux du casting, demande v3) ;
                    tant que le casting n'a pas livre, un nom de rejeu en MAJUSCULES est a remplacer (liste dans final/A-REMPLACER.txt) ;
     · brouillon/ : les memes plans, memes cameras et memes temps, a 2 i/s, rendu 1920x1080, 1 sous-image, avec les DOUBLURES disponibles
                    cette nuit (rejeux du studio m1-m8 sur la graine 6000740, regime max, et le meneur de la gen. 215 refait en regime max) :
                    de quoi faire la planche (une image par seconde) avec de vraies images du jeu.
   Usage : node faire-plans.js   (ecrit a cote de lui ; les plans finaux sont aussi copies dans $VIDEO_LABO/demandes/ch4-plans-pour-studio/ si VIDEO_LABO) */
'use strict';
const fs=require('fs'),path=require('path');
const ICI=__dirname;
/* les couleurs de generation (les memes que couleurGen de schemas/ch4.js : violet 1 -> rose -> cyan -> or 215) */
function couleurGen(g){const lin=(a,b,t)=>a+(b-a)*t,t=Math.min(1,Math.max(0,g/215)),cles=[[0,268,85,62],[.35,330,95,60],[.7,188,95,58],[1,44,100,60]];
  let i=0;while(i<cles.length-2&&t>cles[i+1][0])i++;const A=cles[i],B=cles[i+1],u=(t-A[0])/(B[0]-A[0]);let h1=A[1],h2=B[1];if(Math.abs(h2-h1)>180)h2+=h2<h1?360:-360;
  const h=((lin(h1,h2,u)%360)+360)%360,S=lin(A[2],B[2],u)/100,L=lin(A[3],B[3],u)/100;
  const f=n=>{const k=(n+h/30)%12,a=S*Math.min(L,1-L);return Math.round(255*(L-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16).padStart(2,'0');};
  return '#'+f(0)+f(8)+f(4);}
const GEN={};for(const g of [1,10,51,100,215])GEN[g]=couleurGen(g);
/* qui joue qui : [rejeu final, doublure de la nuit] */
const QUI={
  champion:['m3-g6000740','m3-g6000740'],   /* le champion a87c5c96 (champion-ryzen.js), rejeu du studio en regime max */
  /* l'evolution : livree par le casting (CASTING-evolution-PRET, 6/12 5 h 10, accorde) : le meilleur de chaque generation, graine 6000481
     (Crypto City au soir), regime max, controles exacts ; la 50 n'existe pas, c'est la 51. Plus de doublure pour eux. */
  g1:['meneur-g1-g6000481','meneur-g1-g6000481'], g10:['meneur-g10-g6000481','meneur-g10-g6000481'], g51:['meneur-g51-g6000481','meneur-g51-g6000481'],
  g100:['meneur-g100-g6000481','meneur-g100-g6000481'], g215:['meneur-g215-g6000481','meneur-g215-g6000481'],
  meute:[Array.from({length:26},(_,i)=>'CH4-G1-'+String(i+1).padStart(2,'0')),['m1','m2','m3','m4','m5','m6','m7','m8'].map(m=>m+'-g6000740')],
  /* les renvoyes de la generation 1 : 6 sur 26 (final) ; 2 sur 8 (doublure) */
  renvoyes:[['CH4-G1-RENVOYE-1','CH4-G1-RENVOYE-2','CH4-G1-RENVOYE-3','CH4-G1-RENVOYE-4','CH4-G1-RENVOYE-5','CH4-G1-RENVOYE-6'],['m4-g6000740','m7-g6000740']]
};
const COMMUN={trainee:{duree:0.6,largeur:0.2,eclat:2.2},ombres:{carte:4096,rayon:80},
  etalonnage:{exposition:1.0,contraste:1.08,noir:0.004,saturation:1.08,vignette:0.25,grain:1.2}};

/* chaque plan : debut dans le chapitre (image), duree (s), voitures, hote, temps, cameras ; q = 0 final, 1 doublure */
function plans(q){
  const r=k=>QUI[k][q];
  const L=[];
  /* A : le champion seul. Temps de course choisis sur sa course (graine 6000740) : decollage 6,5 s, au sol avec nitro 9,7-21,8 s,
     nitro coupee 23,4 puis rallumee 25,3 s, second decollage 51,9 s. UN PLAN PAR GESTE, chacun en temps reel continu : un saut de temps a
     l'interieur d'un plan faisait deborder la courbe du studio (temps de course negatifs, verdict chef 4 h 20). */
  const A=[['ch4-A12-titre-adn',0,5,3.5,"A1-A2 : le titre sur son passage, puis l'ADN en orbite (decollage a 6,5 s)",
      [{de:0,a:2.5,camera:'fixe',cible:r('champion'),decalage:[4.5,2.0,3],pris:0.8,fov:[24,42]}   /* essai 6/12 11 h 16 : 1,5 s sans voiture visible (28 px) et une piece en gros plan contre l'objectif : camera plus haute (2 m), hors de la ligne de pieces, longue focale au debut ; brouillon 1 : trop loin ([10,0.6,8], 0,55) ; brouillon 2 ([6,0.5,3], 0,5) encore petite : verdict v2b « la camera se rapproche » */,
       {de:2.5,a:5,camera:'orbite',cible:r('champion'),rayon:12,hauteur:2.5,angle:[200,290],fov:50}]],
    ['ch4-A3-placer',300,112/60,14.0,'A3 : SE PLACER, au sol avec nitro',[{de:0,a:112/60,camera:'poursuite',cible:r('champion'),recul:8,hauteur:1.6,vise:8,fov:58}]],
    ['ch4-A4-nitro',412,113/60,24.8,'A4 : NITRO, rallumee a 25,3 s',[{de:0,a:113/60,camera:'poursuite',cible:r('champion'),recul:[7,14],hauteur:[1.8,2.6],fov:[58,66]}]],
    ['ch4-A5-voler',525,75/60,51.4,'A5 : VOLER, decollage a 51,9 s',[{de:0,a:75/60,camera:'poursuite',cible:r('champion'),recul:10,hauteur:[2,6],fov:60}]]];
  for(const [nom,deb,d0,c0,note,cams] of A){const d=+d0.toFixed(3);cams.forEach(c=>{c.a=+(+c.a).toFixed(3);});
    L.push({nom,debut:deb,duree:d,note,voitures:[{rejeu:r('champion'),nom:'champion'}],hote:r('champion'),
      temps:[{a:0,course:c0},{a:d,course:+(c0+d).toFixed(3)}],plans:cams});}
  /* B : la generation 1 entiere, puis la selection (temps fige, les renvoyes se desagregent) */
  const ren=QUI.renvoyes[q];
  L.push({nom:'ch4-B-generation1',debut:600,duree:12.5,note:"B1-B3 : la generation 1 (26 bots), au ras du sol, puis la selection",
    /* B3 : au temps 2 (10,63 s du plan) les renvoyes se desagregent ; au temps 3 (11,25 -> 11,83 s) les survivants glissent de ~15 degres de teinte */
    voitures:QUI.meute[q].map(n=>ren.includes(n)?{rejeu:n,teinte:{mode:'desagrege',debut:10.63,duree:1.0}}:{rejeu:n,teinte:{couleur:GEN[1],force:0.25,vers:{couleur:couleurGen(18),de:11.25,a:11.83}}}),
    hote:QUI.meute[q][0],
    temps:[{a:0,course:4.0},{a:10,course:14.0},{a:12.5,gel:true}],
    plans:[{de:0,a:5,camera:'drone',cible:'groupe',hauteur:[60,18],recul:[-30,6],vise:12,fov:55},
      /* brouillon 1 : le travelling de cote perdait la meute, l'orbite de 28 m n'en montrait que 2-3 : poursuite basse DANS la meute, orbite plus large et plus haute */
      {de:5,a:10,camera:'poursuite',cible:'groupe',recul:[7,5],hauteur:[1.3,1.0],cote:[2,-2],vise:14,fov:62},
      {de:10,a:12.5,camera:'orbite',cible:'groupe',rayon:45,hauteur:24,angle:[30,100],fov:55}]});
  /* (verdicts v2b et CASTING-evolution-12-PRET, 6/12 ~10 h) C n'est plus la route 0 de 6000481 : pour chaque generation, LA COURSE LA PLUS PROCHE DE
     SA MEDIANE (casting, evolution-12-graines.json : g1 et g10 sur 6001517, g51, g100, g215 sur 6000888 ; rejeux de casting/max-entiere copies
     dans ch4/labo). Chaque plan finit sur la PREMIERE mort de cette course (0,6 s apres), et l'ecran dit « CETTE COURSE : 1RE MORT A t ».
     g215 prend ensuite la seconde chance (mort totale 200,35 s) : on ne montre et ne dit que la premiere (regle du chef : conditions egales). */
  const CMED={g1:['meneur-g1-g6001517',94.87],g10:['meneur-g10-g6001517',73.0],g51:['meneur-g51-g6000888',164.72],
    g100:['meneur-g100-g6000888',177.38],g215:['meneur-g215-g6000888',188.08]};
  const C=[['g1',1350,225],['g10',1575,150],['g51',1725,113],['g100',1838,75],['g215',1913,187]];
  for(const [k,deb,n] of C){const g=+k.slice(1),d=+(n/60).toFixed(3),[rj,mort]=CMED[k],c0=+(mort+0.6-d).toFixed(3);
    L.push({nom:'ch4-C-'+k,debut:deb,duree:d,note:'C : la course de la generation '+g+' la plus proche de sa mediane ('+rj+'), jusqu a sa premiere mort ('+mort+' s)',
      voitures:[{rejeu:rj,teinte:{couleur:GEN[g],force:0.35}}],hote:rj,
      temps:[{a:0,course:c0},{a:d,course:+(c0+d).toFixed(3)}],
      plans:[{de:0,a:d,camera:'poursuite',cible:rj,recul:11,hauteur:3,cote:2.5,vise:10,fov:56}]});}
  /* D-E : les cinq ensemble, la montee, puis la pose longue (le ciel, la camera redescend). La pose longue elle-meme (117 trainees)
     est une demande au studio (pas encore faite) : ce plan donne le mouvement de camera et les cinq, la pose s'y ajoutera.
     (6/12 ~11 h 30, essai DE sur 6000481 : TRAVERSEE g1/g10.) Les meneurs des generations 1 et 10 roulent EXACTEMENT la meme ligne au debut
     de chaque graine (6000481 : jusqu'a 17,4 s), donc deux caisses l'une dans l'autre. Banc des 12 graines (casting/max-entiere/trajectoires) :
     6000333 est la seule ou les cinq restent a moins de 150 m sans se chevaucher, de 10,4 a 13,2 s (la 1 et la 10 se separent a 10,2 s ;
     la 51 et la 215 se frolent a 13,3 s). D1 = ces 2,75 s de course au ralenti x0,55 (5 s de film) ; la montee repart a 13,6 s, apres le
     frolement, sur la coupe (deux images de file au changement de plan). Memes cerveaux, meme jeu v1627, regime max que les rejeux de C. */
  const cinq=['g1','g10','g51','g100','g215'],D1G='g6000333',rd=k=>'meneur-'+k+'-'+D1G;
  const ipsD=q?2:60,tD=[];for(let i=0;i<20*ipsD;i++)tD.push(+(i<5*ipsD?10.4+i*(2.75/(5*ipsD)):13.6+(i-5*ipsD)/ipsD).toFixed(5));
  L.push({nom:'ch4-DE-evolution',debut:2100,duree:20,note:"D1 les cinq ensemble (graine 6000333, 10,4-13,15 s au ralenti), D2 la montee, E la pose longue (camera qui redescend)",
    voitures:cinq.map(k=>({rejeu:rd(k),teinte:{couleur:GEN[+k.slice(1)],force:0.45},trainee:GEN[+k.slice(1)]})),
    hote:rd('g215'),
    temps:{table:tD},
    /* (camera seule, 11 h 10) derriere le barycentre, la camera passait devant la 51 et la 215 (en queue) : poursuite de la DERNIERE (la 51),
       la 215 a cote (55-100 px), les trois de tete 80-130 m devant (15-25 px, avec leurs trainees) : aucun cadrage ne les grossit plus */
    plans:[{de:0,a:5,camera:'poursuite',cible:rd('g51'),recul:16,hauteur:6,vise:60,fov:50},
      /* brouillon 1 : la montee ne prend que hauteur [h0, h1] et devant en nombre (des cles donnaient NaN : ecran noir). D2 monte, puis E
         un drone haut qui redescend lentement sur le groupe (« fais-la vivre ») */
      {de:5,a:7.5,camera:'montee',cible:rd('g51'),hauteur:[6,260],recul:16,devant:180,fov:[50,62]},
      {de:7.5,a:20,camera:'drone',cible:'barycentre',hauteur:[260,90],recul:[-80,-35],vise:40,fov:[62,58]}],
    trainee:{duree:0.8,largeur:0.12,eclat:1.8},
    poseLongue:{note:"a faire par le studio : les trainees de 117 courses (une par pilote de tete distinct, generations 1 a 215), visibles a partir de t(g) = 7.5 + 7.5 * ((g-1)/214)^(1/2.2) s du film, couleur par generation ; liste : schemas/donnees-anim.js suite[g][4..5]"}});
  return L;
}
function ecrire(q,dossier){
  fs.mkdirSync(dossier,{recursive:true});
  const out=[];
  for(const p of plans(q)){
    const j=Object.assign({nom:p.nom+(q?'-brouillon':''),note:p.note+(q?' — BROUILLON : doublures de la nuit, 2 i/s, pour la planche':''),
      debutDansLeChapitre:p.debut,ips:q?2:60,duree:p.duree,
      sortie:q?{largeur:1920,hauteur:1080,rendu:[1920,1080],sousImages:1,obturateur:0.5}:{largeur:1920,hauteur:1080,rendu:[3840,2160],sousImages:5,obturateur:0.5},
      voitures:p.voitures,hote:p.hote,temps:p.temps,plans:p.plans},COMMUN,p.trainee?{trainee:p.trainee}:{},p.poseLongue&&!q?{poseLongue:p.poseLongue}:{},q?{lissage:1}:{});
    fs.writeFileSync(path.join(dossier,j.nom+'.json'),JSON.stringify(j,null,1));out.push(j);
  }
  return out;
}
const F=ecrire(0,path.join(ICI,'final')),B=ecrire(1,path.join(ICI,'brouillon'));
const aRemplacer=[...new Set(F.flatMap(p=>p.voitures.map(v=>v.rejeu)).filter(n=>/^CH4-/.test(n)))];
fs.writeFileSync(path.join(ICI,'final','A-REMPLACER.txt'),'Rejeux attendus du casting (demande ch4-pour-casting.md v3), a remplacer par leurs vrais noms :\n'+aRemplacer.join('\n')+'\n');
if(process.env.VIDEO_LABO){const D=path.join(process.env.VIDEO_LABO,'demandes','ch4-plans-pour-studio');fs.mkdirSync(D,{recursive:true});
  for(const f of fs.readdirSync(path.join(ICI,'final')))fs.copyFileSync(path.join(ICI,'final',f),path.join(D,f));}
console.log('final',F.map(p=>p.nom+' '+p.duree+' s').join(', '));
console.log('brouillon',B.length,'plans ;',aRemplacer.length,'rejeux a remplacer');
