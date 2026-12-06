/* ===== LA PARTITION DU CHAPITRE 3 (6/12/2026, session ch3 : « le défi, 1:00 – 1:30 ») =====
   Toutes les images du chapitre, calées sur garage-lofi (82 temps par minute : 30 s = 41 temps tout juste). DECOUPAGE.md en est la lecture.
   Navigateur : window.CH3 ; node : require('./partition.js'). Ne dépend de rien (l'échelle est construite par Echelle.suite dans la page). */
(function(racine){
'use strict';
const IPS=60,IMAGES=1800,TEMPS=41;
/* le décalage du premier temps fort de la boucle, en images (0 : la boucle part à l'image 0 du chapitre ; à corriger d'après la carte des temps de charte-son) */
const DECALAGE=0;
/* l'image du temps n°b (b peut être fractionnaire : 8,5 = la croche après le temps 8) */
const T=b=>DECALAGE+Math.round(b*IMAGES/TEMPS);

const C={IPS:IPS,IMAGES:IMAGES,TEMPS:TEMPS,DECALAGE:DECALAGE,T:T,BPM:82,boucle:'garage-lofi'};

/* les plans : [premier, dernier + 1) */
C.plans=[
  {id:'A1',debut:T(0),fin:T(8),nom:'voiture seule'},
  {id:'A2',debut:T(8),fin:T(14),nom:'les fantômes'},
  {id:'B1',debut:T(14),fin:T(23),nom:"l'échelle se bâtit"},
  {id:'B2',debut:T(23),fin:T(28),nom:"l'expert"},
  {id:'C1',debut:T(28),fin:T(32),nom:'les mains'},
  {id:'C2',debut:T(32),fin:T(36),nom:'les écrans'},
  {id:'C3',debut:T(36),fin:T(41),nom:'la machine, raccord réel → jeu'}
];

/* les fantômes : 1 à 4 sur les temps 4 à 7, 5 à 12 sur les croches de 8 à 11,5 */
C.fantomes=[4,5,6,7].map(b=>T(b)).concat([8,8.5,9,9.5,10,10.5,11,11.5].map(b=>T(b)));
C.dureeApparition=12;

/* l'échelle : un barreau par double-croche à partir du temps 14 ; l'expert sur le temps 24 (après une demi-mesure de silence) */
C.echelle={
  barreaux:30,
  debut:T(14),
  barreau:n=>T(14+(n-1)/4),
  expert:T(24),
  silence:[T(23),T(24)],
  sortie:T(27.75),
  /* serrée sur le barreau 1, elle recule en suivant la montée ; immobile pendant le silence ; puis une poussée lente vers le haut de
     l'échelle et l'expert (aucun plan figé) */
  camera:[{image:T(14),zoom:2.6,cible:1},{image:T(18),zoom:1.55,cible:12,courbe:'entree'},{image:T(22),zoom:1,cible:'tout',courbe:'sortie'},
    {image:T(24),zoom:1,cible:'tout',courbe:'lin'},{image:T(28),zoom:1.32,cible:{x:1240,y:420},courbe:'entree'}]
};

/* les textes : [entrée, sortie) ; frappe = images par lettre ; zone = 'bas' | 'haut' (la grille de la charte, provisoire) */
C.textes=[
  {id:'titre',texte:'3 · LE DÉFI',debut:T(0),fin:60,zone:'titre'},
  {id:'a',texte:"DES BOTS QU'ON NE DISTINGUE PAS D'UN JOUEUR",debut:T(9),fin:T(13.5),zone:'bas',frappe:0.5},
  {id:'b1',texte:'UN BOT PAR NIVEAU',debut:T(16),fin:T(27.75),zone:'haut',frappe:0.5},
  {id:'b2',texte:'+ UN EXPERT',debut:T(24),fin:T(27.75),zone:'haut2',frappe:0,couleur:'or'},
  {id:'c1',texte:"JEU : CODÉ PAR LE COLLECTIF, ASSISTÉ PAR L'IA",debut:T(28.5),fin:T(39),zone:'bas',frappe:0.5},
  {id:'c2',texte:'MACHINE LEARNING : AVEC CLAUDE FABLE',debut:T(32),fin:T(39),zone:'bas2',frappe:0.5}
];

/* C : la ville du code (Sacha, 6/12 : pas de plans réels). La caméra : entrée au ras de l'avenue rose, vol entre les façades de code, montée
   qui découvre l'îlot d'or du machine learning, puis la verticale au-dessus de toute la ville, et un quart de tour (l'avenue devient horizontale).
   pos / vise en unités de la ville (une tour = 1 de côté ; le jeu de z 0 à 61, l'îlot de z 77 à 148). */
C.ville={
  ml:[T(32),T(34)],
  camera:[
    {image:T(28),pos:[0,1.3,-7],vise:[0,2.4,12],focale:64},
    {image:T(32),pos:[0,2.1,25],vise:[0,3.4,44],focale:60},
    {image:T(34),pos:[0,13,8],vise:[0,1,62],focale:58},
    {image:T(36),pos:[0,48,-22],vise:[0,0,70],focale:55},
    {image:T(39),pos:[0,92,24],vise:[0,0,78],focale:55,roulis:-Math.PI/2*.3},
    {image:T(41),pos:[0,150,74],vise:[0,0,74.5],focale:55,roulis:-Math.PI/2}
  ]
};
/* le raccord : la ville s'éteint, il ne reste que l'avenue rose, horizontale, qui ouvre le chapitre 4 (raccord de couleur et de mouvement, 100 % jeu) */
C.raccord={debut:T(39),fin:T(41)};

/* les notes de l'échelle, pour le son (une par barreau, puis l'impact de l'expert) : [{image, note}] ; la note en demi-tons au-dessus de la tonique */
C.notes=function(){const gamme=[0,2,3,5,7,9,10];/* mi dorien, la tonalité de garage-lofi */const o=[];
  for(let n=1;n<=30;n++){const d=n-1;o.push({image:C.echelle.barreau(n),barreau:n,demiTons:12*Math.floor(d/7)+gamme[d%7]});}
  o.push({image:C.echelle.expert,expert:true});return o;};

if(typeof module!=='undefined'&&module.exports)module.exports=C;else racine.CH3=C;
})(typeof window!=='undefined'?window:globalThis);
