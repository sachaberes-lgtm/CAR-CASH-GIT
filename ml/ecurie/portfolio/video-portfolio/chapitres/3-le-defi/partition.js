/* ===== LA PARTITION DU CHAPITRE 3 (6/12/2026, session ch3 : « le défi, 1:00 – 1:30 ») =====
   Version 3, le jeu d'abord (Sacha, 6/12 : « il faut qu'on montre le jeu, des visuels », « pas trop de générations 3D ») : tous les plans
   sont de vraies parties filmées dans le jeu ; les textes et une petite échelle de 3 s se posent dessus. DECOUPAGE.md en est la lecture.
   Toutes les images du chapitre, calées sur garage-lofi (82 temps par minute : 30 s = 41 temps tout juste).
   Navigateur : window.CH3 ; node : require('./partition.js'). Ne dépend de rien (l'échelle est construite par Echelle.suite dans la page). */
(function(racine){
'use strict';
const IPS=60,IMAGES=1800,TEMPS=41;
/* le décalage du premier temps fort de la boucle, en images (0 : la boucle part à l'image 0 du chapitre ; à corriger d'après la carte des temps de charte-son) */
const DECALAGE=0;
/* l'image du temps n°b (b peut être fractionnaire : 8,5 = la croche après le temps 8) */
const T=b=>DECALAGE+Math.round(b*IMAGES/TEMPS);

const C={IPS:IPS,IMAGES:IMAGES,TEMPS:TEMPS,DECALAGE:DECALAGE,T:T,BPM:82,boucle:'garage-lofi',version:3};

/* les plans : [premier, dernier + 1) ; tous tournés dans le vrai jeu par le studio */
C.plans=[
  {id:'A1',debut:T(0),fin:T(8),nom:'voiture seule',vue:'poursuite latérale basse, une voiture seule de nuit'},
  {id:'A2',debut:T(8),fin:T(14),nom:'les fantômes',vue:'drone qui s\'élève derrière elle ; les fantômes la rejoignent'},
  {id:'B1',debut:T(14),fin:T(24),nom:'les niveaux',vue:'la meute de niveaux différents décolle et se croise ; travelling latéral ; ralenti au sommet',
    ralenti:{debut:T(18),fin:T(22),vitesse:0.35}},
  {id:'B2',debut:T(24),fin:T(28),nom:"l'expert",vue:"l'expert passe plein cadre, caméra au ras de la route",silence:[T(23),T(24)]},
  {id:'C1',debut:T(28),fin:T(32),nom:'le jeu',vue:'une voiture vole de nuit, orbite lente'},
  {id:'C2',debut:T(32),fin:T(36),nom:'les bots',vue:"les traînées de la meute vues d'en haut"},
  {id:'C3',debut:T(36),fin:T(41),nom:'le raccord',vue:'la caméra monte : la route devient un trait rose horizontal (vers ch4)'}
];

/* les fantômes : 1 à 4 sur les temps 4 à 7, 5 à 12 sur les croches de 8 à 11,5 */
C.fantomes=[4,5,6,7].map(b=>T(b)).concat([8,8.5,9,9.5,10,10.5,11,11.5].map(b=>T(b)));
C.dureeApparition=12;

/* la petite échelle (composant commun echelle/), en surimpression dans le coin bas droit pendant 4 temps (2,9 s) du plan B1 :
   les 30 marches se posent en contour, une par triple-croche (les places à remplir), puis tout se défait. Aucun chiffre de niveau sur les voitures. */
C.echelle={
  barreaux:30,
  debut:T(16),fin:T(20.5),
  barreau:n=>T(16.25)+Math.round((n-1)*IMAGES/TEMPS/8),
  /* B2 (version de secours tant que le génome de l'expert n'est pas là) : la petite échelle revient, toute en contour, et le socle d'or de
     l'expert s'allume sur le temps 24 (l'expert existe : d1760aa670de). Aucune voiture n'est présentée comme l'expert. */
  expert:{debut:T(23.75),allume:T(24),fin:T(27.75)},
  cadre:{x:960,y:520,l:920,h:517}
};

/* les textes : [entrée, sortie) ; frappe = images par lettre ; zone = 'bas' | 'bas2' (verdict du 6/12 : au moins 32 px, tous en bas à gauche,
   l'ancrage commun ; la charte remplacera la police et la grille quand CHARTE-PRETE arrivera) */
C.textes=[
  {id:'titre',texte:'3 · LE DÉFI',debut:T(0),fin:60,zone:'titre'},
  /* la phrase clé (verdict A1+A2 v2) : 56 px, en haut à gauche sur deux lignes, la 2e se tape quand la 1re est finie (entière en 22 images) */
  {id:'a',texte:"DES BOTS QU'ON NE DISTINGUE",debut:T(9),fin:T(13.5),zone:'cle',frappe:0.5},
  {id:'a2',texte:"PAS D'UN JOUEUR",debut:T(9)+14,fin:T(13.5),zone:'cle2',frappe:0.5},
  {id:'b1',texte:'UN BOT PAR NIVEAU',debut:T(15),fin:T(27.75),zone:'bas',frappe:0.5},
  {id:'b2',texte:'+ UN EXPERT',debut:T(24),fin:T(27.75),zone:'bas2',frappe:0,couleur:'or'},
  {id:'c1',texte:"JEU : CODÉ PAR LE COLLECTIF, ASSISTÉ PAR L'IA",debut:T(28.5),fin:T(39),zone:'bas',frappe:0.5},
  {id:'c2',texte:'MACHINE LEARNING : AVEC CLAUDE FABLE',debut:T(32),fin:T(39),zone:'bas2',frappe:0.5}
];

/* le raccord vers ch4 : la route vue de très haut devient un trait rose ; le décor s'éteint, le trait se couche à l'horizontale (100 % jeu) */
C.raccord={debut:T(39),fin:T(41),
  /* le quart de tour qui couche la route à l'horizontale (fait au montage : la caméra « montee » du studio a un roulis fixe) ; pas de fondu au
     noir (verdict du 6/12) : la dernière image est la route vue de très haut, un trait horizontal au milieu de l'écran */
  roulis:{debut:T(37.5),fin:T(40.5),degres:90}};

/* les notes de la petite échelle, pour le son (une par marche posée) : [{image, note}] ; la note en demi-tons au-dessus de la tonique */
C.notes=function(){const gamme=[0,2,3,5,7,9,10];/* mi dorien, la tonalité de garage-lofi */const o=[];
  for(let n=1;n<=30;n++){const d=n-1;o.push({image:C.echelle.barreau(n),barreau:n,demiTons:12*Math.floor(d/7)+gamme[d%7]});}
  o.push({image:C.echelle.expert.allume,expert:true});return o;};

if(typeof module!=='undefined'&&module.exports)module.exports=C;else racine.CH3=C;
})(typeof window!=='undefined'?window:globalThis);
