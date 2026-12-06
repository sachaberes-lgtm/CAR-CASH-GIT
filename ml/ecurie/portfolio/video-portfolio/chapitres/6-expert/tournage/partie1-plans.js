#!/usr/bin/env node
/* ===== CHAPITRE 6, PARTIE 1 : LES DEUX PLANS DU STUDIO (6/12/2026, session ch6 ; chef : « deux vraies courses filmees sous le meme plan ») =====
   Deux epreuves a palier impose 30 dans la grotte (regime allege, celui de l'epreuve), graine 7000129 :
     main humaine : le champion c1f50ef15e62 (donnees-xeon), 12,11 s tenues, mort « roche » ;
     main de robot : le champion d1760aa670de, --robot 3,2 (tournage/main-robot.cjs), 106,5 s tenues.
   Enregistrees par casting/mine-enregistre.js + ml/ecurie/etude/entree-de-la-grotte/epreuve-grotte.js (inchanges), rejeux dans $VIDEO_LABO/ch6/epreuves.
   Les deux plans ont la MEME camera et la MEME loi des temps image par image (celle de l'animatique : titre en temps reel, ralenti x 0,25, rampe,
   temps reel ; la course humaine prise en route pour que sa vraie mort tombe a l'image 600 du chapitre), les deux horloges de l'epreuve calees
   ensemble (meme chrono des deux cotes). Apres la mort humaine, sa course reste figee (le temps arrete : 2 images apres le choc).
   usage : node partie1-plans.js <dossier des epreuves> → ecrit partie1-humaine.json et partie1-robot.json a cote de ce fichier. */
'use strict';
const fs=require('fs'),path=require('path');
const DOS=process.argv[2];if(!DOS){console.error('usage : node partie1-plans.js <dossier des epreuves>');process.exit(1);}
global.window={};require('../animatique/decoupage.js');const D=window.DECOUPAGE;
const lire=n=>JSON.parse(fs.readFileSync(path.join(DOS,'sorties',n+'.json'),'utf8'));
const H=lire('h-7000129'),R=lire('r-7000129');
const hH=H.horloge.image,mH=H.mort.image,hR=R.horloge.image;
/* la loi des temps de l'animatique (animatique.js, VIT/GT), en images de course depuis l'horloge humaine */
const t01=(x,a,b)=>Math.max(0,Math.min(1,(x-a)/(b-a))),eInOut=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const N=D.tempsFort,GT=[];let g=0;
for(let f=0;f<N;f++){let v=0;
  if(f>=D.titre[0]&&f<D.ralenti[0])v=1;else if(f>=D.ralenti[0]&&f<D.rampe[0])v=D.vRalenti;
  else if(f>=D.rampe[0]&&f<D.rampe[1])v=D.vRalenti+(1-D.vRalenti)*eInOut(t01(f,D.rampe[0],D.rampe[1]));else if(f>=D.rampe[1])v=1;
  GT[f]=g;g+=v;}
const G0=(mH-hH)-GT[D.mortVoulue];                     /* images de course (depuis l'horloge) a l'image 0 du chapitre */
if(G0<-hH)throw new Error('la course humaine commence trop tard');
const tableH=[],tableR=[];
for(let f=0;f<N;f++){const depuis=G0+GT[f];
  tableH.push(+((Math.min(hH+depuis,mH+2))/60).toFixed(5));
  tableR.push(+((hR+depuis)/60).toFixed(5));}
/* 6/12 matin : la poursuite d'avant (recul 9, vise 8, lissage 9) perdait la voiture dans les virages de la grotte (robot hors cadre 409 images sur 860) ;
   celle-ci la tient (cadrage.js --toujours : medianes 343 et 347 px, seules les images 7-13, sous les gros pixels, la perdent) */
const camera=[{de:0,a:N/60,camera:'poursuite',cible:null,recul:7,hauteur:2.6,vise:2,fov:62,lissage:3}];
/* verdict partie 1 v1, point 1 : le robot atterrit AU PLAFOND de la grotte a l'image 437 (demi-tonneau en 5 images, haut de la caisse y = -0,98
   jusqu'a la fin) ; la poursuite tient le haut du MONDE, donc la camera passait cote dessous de caisse (on voyait le dessous, roues en l'air).
   A partir de 442 (le demi-tonneau est a 437-441) la camera prend le haut de la caisse : le toit est en haut de l'image (cadrage.js
   --toujours, critere du toit a +-60 degres). La transition : voir cameraR. */
const FLIP_A=442;
/* les coupes au milieu de deux images ((n - 0,5)/60 : l'image n ouvre le plan ; regle de la chef, etat/studio.md : une coupe pile sur une image
   peut l'envoyer au plan d'avant, une secousse d'une image) */
const C9=n=>(n-0.5)/60;
/* v4 (chef, 6/12 midi : « pas plus vite que ~3 degres par image », mal de mer) : la transition faite a la main tournait l'image de 36,7 degres
   par image (tournage/vitesse-roulis.cjs) ; le « haut »: "caisse" du studio (fad8f8808) aussi, 16 degres par image lisse sur 20, 13 sur 48 (il
   moyenne les vecteurs : un demi-tonneau de 5 images reste concentre au milieu). Donc UNE COUPE FRANCHE a 442, juste apres le demi-tonneau :
   avant, le haut du monde (on voit la caisse monter au plafond, la grotte immobile) ; a partir de 442, la camera cote toit, retournee
   (roulis ~180), la caisse a l'endroit. Aucune rotation continue de l'image. */
const cameraR=[{de:0,a:C9(FLIP_A),camera:'poursuite',cible:null,recul:7,hauteur:2.6,vise:2,fov:62,lissage:3},
  /* chef, 6/12 : la coupe doit changer d'axe d'au moins 30 degres (sans decalage : 22,7) ; la camera d'apres la coupe part de 4 m sur le cote
     et revient dans l'axe vers l'image 590 (cote en cles) */
  /* films v4, vus a l'image : la caisse reste sur la voute et les parois jusqu'apres 718 (haut de la caisse y de -1 a -0,5), elle roule
     LENTEMENT ; tenue au bas du monde, la camera la voyait de cote puis de dessous (91 a 99 degres entre la visee et le toit, 558-606, roues
     visibles). Donc, apres la coupe seulement (le lissage ne traverse jamais une coupe : le demi-tonneau de 437-441 n'y entre pas), le haut
     de la camera est celui de la caisse (« haut »: "caisse", studio fad8f8808, lisse sur 20 images) et la poursuite se compte dans ce repere :
     hauteur 2,6 au-dessus du toit, comme avant la coupe ; plus de cles de roulis. */
  {de:C9(FLIP_A),a:N/60,camera:'poursuite',cible:null,recul:7,hauteur:2.6,vise:2,fov:62,haut:'caisse',hautLissage:20,cote:{cles:[[0,4],[0.1,3.4],[0.22,1.2],[0.35,0],[1,0]]},lissage:3}];
/* verdict partie 1 v1, point 6 : a la mort de l'humaine (choc a l'image ~599) la caisse faisait ~170 px, floue. De 580 la poursuite se rapproche
   (recul 7 -> 5,5, hauteur 2,6 -> 2,1), presque sans lissage (la camera ne traine plus derriere la caisse qui s'arrete) et l'obturateur passe a 0,2. */
const cameraH=[{de:0,a:C9(580),camera:'poursuite',cible:null,recul:7,hauteur:2.6,vise:2,fov:62,lissage:3},
  {de:C9(580),a:C9(598),camera:'poursuite',cible:null,recul:[7,5.6],hauteur:[2.6,2.15],vise:2,fov:62,lissage:1,obturateur:0.2},
  /* films v4 : la poursuite entrait dans le mur avec la caisse (600 : un mur vert, la caisse cachee). A 598 (une image avant le choc) la camera S'ARRETE la ou elle est
     (fixe, prise au debut du plan, au meme decalage que la poursuite) et regarde la caisse aller au mur. */
  {de:C9(598),a:N/60,camera:'fixe',cible:null,pris:0,decalage:[0,2.15,-5.6],fov:62,lissage:1,obturateur:0.2}];
const plan=(nom,rejeu,teinte,table,note,cams)=>({nom:nom,note:note,ips:60,duree:+(N/60).toFixed(4),
  sortie:{largeur:1920,hauteur:1080,rendu:[3840,2160],sousImages:5,obturateur:0.5},
  voitures:[{rejeu:rejeu,nom:nom}],hote:rejeu, /* 6/12 matin : plus de teinte (on ne peint pas la voiture du jeu) ; « teinte » reste en argument, inutilise */
  temps:{table:table},plans:(cams||camera).map(c=>Object.assign({},c,{cible:rejeu})),
  ombres:{carte:4096,rayon:80},priorite:2});
const nH='Main humaine : champion c1f50ef15e62, epreuve grotte palier 30, graine 7000129 (12,11 s tenues). Etalonnage commun et trainees par defaut du studio. Sans teinte (on ne peint pas la voiture du jeu). Poursuite recul 7, hauteur 2,6, vise 2, fov 62, lissage 3 (cadrage.js --toujours).';
const nR='Main de robot 3,2 : champion d1760aa670de, epreuve grotte palier 30, graine 7000129 (106,5 s tenues). A tourner avec NODE_OPTIONS="-r <chemin>/tournage/main-robot.cjs" MAIN_ROBOT=3,2 (la reference sans ecran a la cadence de la main de robot).';
fs.writeFileSync(path.join(__dirname,'partie1-humaine.json'),JSON.stringify(plan('ch6-partie1-humaine','h-g7000129','#9fe8ff',tableH,nH,cameraH),null,1));
fs.writeFileSync(path.join(__dirname,'partie1-robot.json'),JSON.stringify(plan('ch6-partie1-robot','r-g7000129','#ffd75e',tableR,nR,cameraR),null,1));
console.log('images',N,'G0',G0,'humaine : course',tableH[0],'→',tableH[N-1],'(mort',(mH/60).toFixed(2),') ; robot :',tableR[0],'→',tableR[N-1]);
