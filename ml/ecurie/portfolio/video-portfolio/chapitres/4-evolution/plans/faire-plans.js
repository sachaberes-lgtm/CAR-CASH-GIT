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
const GEN={};for(const g of [1,10,50,100,215])GEN[g]=couleurGen(g);
/* qui joue qui : [rejeu final, doublure de la nuit] */
const QUI={
  champion:['CH4-CHAMPION-a87c5c96','m3-g6000740'],
  g1:['CH4-G1-MEILLEUR','m2-g6000740'], g10:['CH4-G10-MEILLEUR','m4-g6000740'], g50:['CH4-G50-MEILLEUR','m6-g6000740'],
  g100:['CH4-G100-MEILLEUR','m1-g6000740'], g215:['CH4-G215-MEILLEUR','p26f6e3b2-g6000740'],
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
      [{de:0,a:2.5,camera:'fixe',cible:r('champion'),decalage:[10,0.6,8],pris:0.55,fov:35},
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
      {de:5,a:10,camera:'travelling',cible:'groupe',cote:[12,8],hauteur:0.8,avance:[-10,10],fov:42},
      {de:10,a:12.5,camera:'orbite',cible:'groupe',rayon:28,hauteur:14,angle:[30,110],fov:50}]});
  /* C : le meme passage de la route 0 (le premier decollage et sa reception), la meme camera, une generation apres l'autre */
  const C=[['g1',1350,225],['g10',1575,150],['g50',1725,113],['g100',1838,75],['g215',1913,187]];
  for(const [k,deb,n] of C){const g=+k.slice(1),d=+(n/60).toFixed(3);
    L.push({nom:'ch4-C-'+k,debut:deb,duree:d,note:'C : le meilleur de la generation '+g+', le meme passage',
      voitures:[{rejeu:r(k),teinte:{couleur:GEN[g],force:0.35}}],hote:r(k),
      temps:[{a:0,course:5.2},{a:d,course:5.2+d}],
      plans:[{de:0,a:d,camera:'poursuite',cible:r(k),recul:11,hauteur:3,cote:2.5,vise:10,fov:56}]});}
  /* D-E : les cinq ensemble, la montee, puis la pose longue (le ciel, la camera redescend). La pose longue elle-meme (117 trainees)
     est une demande au studio (pas encore faite) : ce plan donne le mouvement de camera et les cinq, la pose s'y ajoutera. */
  const cinq=['g1','g10','g50','g100','g215'];
  L.push({nom:'ch4-DE-evolution',debut:2100,duree:20,note:"D1 les cinq ensemble, D2 la montee, E la pose longue (camera qui redescend)",
    voitures:cinq.map(k=>({rejeu:r(k),teinte:{couleur:GEN[+k.slice(1)],force:0.45},trainee:GEN[+k.slice(1)]})),
    hote:q?'m1-g6000740':r('g215'),
    temps:[{a:0,course:3.0},{a:20,course:23.0}],
    plans:[{de:0,a:5,camera:'poursuite',cible:'groupe',recul:[14,10],hauteur:[1.8,2.6],vise:12,fov:52},
      {de:5,a:20,camera:'montee',cible:'groupe',hauteur:{cles:[[0,3],[0.167,260],[1,90]]},recul:10,devant:[150,220],fov:[55,62]}],
    trainee:{duree:1.5,largeur:0.25,eclat:2.4},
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
