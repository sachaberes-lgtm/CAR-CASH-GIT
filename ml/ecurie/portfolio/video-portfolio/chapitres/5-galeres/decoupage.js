/* ===== LE DÉCOUPAGE DU CHAPITRE 5, LES GALÈRES (6/12/2026, session ch5) =====
   LA source unique des temps : DECOUPAGE.md (node faire-decoupage.js) et l'animatique (animatique/index.html) la lisent.
   Tout est compté en TEMPS de la boucle (128 BPM, « niv-altitude », VERSION PRINCIPALE/assets/audio/music/boucles/boucles-donnees.js :
   bpm 128, 4 mesures, 7,5 s), puis converti en images à 60 i/s : un temps = 28,125 images, une mesure = 112,5 images.
   PHASE : l'image du chapitre où tombe le premier temps. 0 en attendant la carte des temps de `charte-son` (demande posée) : quand elle
   arrive, on change PHASE (et BPM si la musique du chapitre change) ; toutes les coupes suivent.
   Le chapitre dure 55 s = 3 300 images, quoi qu'il arrive : la dernière coupe est fixée à l'image 3 300. */
(function(racine){
'use strict';
const BPM=128,IPS=60,TOTAL=3300,PHASE=0;
const IT=IPS*60/BPM; /* images par temps : 28,125 */
const img=b=>Math.min(TOTAL,Math.max(0,Math.round(PHASE+b*IT)));
const FIN=(TOTAL-PHASE)/IT; /* 117,33 temps */
/* chaque plan : [début, fin) en temps ; type : ce qui le fabrique (« jeu » = de vraies parties filmées ; le graphisme n'est jamais qu'une
   surimpression légère, décision de Sacha du 6/12 : « il faut qu'on montre le jeu ») ; sur : les surimpressions ; texte : ce qui s'écrit (temps du chapitre) */
const PLANS=[
  {id:'P0',de:0,a:2,partie:'ouverture',type:'jeu (train.html, graine 44)',quoi:'Depuis le chapitre 4, coupe franche sur la meute d\'octobre : 24 voitures, toutes le MÊME cerveau (le champion du run de 300 générations, 5799d5bb1, gén. 290), sur leur route (train.html de son commit, graine 44, manche au sol). Toute la galère 1 est UNE course en temps réel (course 29,46 → 39,30 s), coupée entre plusieurs caméras.',
    sur:'titre pixel du chapitre',texte:[{b:0.25,t:'05 · LES GALÈRES'}],son:'moteurs'},
  /* ---------- GALÈRE 1 : les bots d'octobre ne savent pas revenir sur la route (une vraie course, dans la copie du jeu de leur commit) ---------- */
  {id:'P1',de:2,a:6,partie:'galère 1',type:'jeu (train.html, graine 44)',quoi:'Caméra posée au bord gauche de la route, la meute arrive : la première voiture (n° 20, course 31,10 s, temps 3,5) glisse hors du bord et tombe. « GALÈRE 1 » sur les deux premiers temps.',
    sur:'bandeau GALÈRE 1 (2 temps), date',texte:[{b:2,t:'GALÈRE 1'},{b:4,t:'OCT. 2026',petit:1}],son:'son d\'échec 8 bits, whoosh'},
  {id:'P2',de:6,a:8,partie:'galère 1',type:'jeu (train.html, graine 44)',quoi:'Autre angle : les autres la suivent, une à une, au même endroit (même cerveau, même erreur ; 10 voitures entre 31,1 et 32,3 s).',son:'whoosh × 3'},
  {id:'P3',de:8,a:12,partie:'galère 1',type:'jeu (train.html, graine 44)',quoi:'Poursuite d\'une voiture qui tombe dans le vide sous la route ; sa jauge d\'air (6 s, la règle de l\'entraînement, AIR_MAX) se vide en surimpression.',
    sur:'jauge d\'air (vraie valeur du rejeu)',son:'vent, bip de la jauge'},
  {id:'P4',de:12,a:21,partie:'galère 1',type:'jeu (train.html, graine 44)',quoi:'Caméra haute au-dessus du vide : la meute tombe ; à 6 s d\'air, les voitures disparaissent l\'une après l\'autre (mort « airtime », course 37,12 → 38,28 s, temps 16,3 → 18,8 ; le jeu d\'entraînement les efface, sans explosion), chacune marquée d\'une petite bouffée pixel. Ciel vide.',
    sur:'deux lignes de texte, bouffées pixel aux morts',texte:[{b:12,t:'300 GÉNÉRATIONS'},{b:19,t:'FIGURES : 0',rouge:1}],son:'un « pop » par voiture, bip d\'échec sur le 0'},
  /* ---------- GALÈRE 2 : le frein (la même graine pour les deux pilotes, machine puis frein-60 ; choix du casting) ---------- */
  {id:'P5',de:21,a:29,partie:'galère 2',type:'jeu (studio)',quoi:'machine, le pilote d\'élite SANS frein, dans l\'ÉPREUVE de la mine (épreuve 7 000 645, palier 30 imposé, régime allégé de l\'épreuve : PLAN PRINCIPAL, décision de la session chef le 6/12 ; 7 000 172 abandonnée) : poursuite basse vers la mine ; il entre dans le S à 1857 km/h, décolle ; caméra fixe 15 m avant la roche, un peu de côté, la voiture arrive vers nous ; ralenti ×0,25 juste avant l\'impact ; la roche sur le temps 29.',
    sur:'carton GALÈRE 2, mention ÉPREUVE · PALIER 30, compteur KM/H du jeu (éteint à la mort)',texte:[{b:21,t:'GALÈRE 2'},{b:23.5,t:'ÉPREUVE · PALIER 30',petit:1}],son:'conduite du jeu, 0,5 s de silence avant la roche'},
  {id:'P6',de:29,a:31,partie:'galère 2',type:'jeu (studio)',quoi:'La vraie explosion du jeu contre la roche ; la caméra recule et monte.',
    sur:'une ligne',texte:[{b:29,t:'IL NE FREINAIT JAMAIS'}],son:'crash'},
  {id:'P7',de:31,a:32,partie:'galère 2',type:'jeu (studio)',quoi:'Coupe : frein-60, le même cerveau plus la règle du frein, même épreuve, même graine, quelques secondes avant la mine. En coin, la touche FREIN ↓ grise.',
    sur:'touche ↓ grise',son:'conduite du jeu'},
  {id:'P8',de:32,a:47,partie:'galère 2',type:'jeu (studio)',quoi:'Premier frein sur le temps 32 (vraies touches du rejeu : la touche ↓ s\'allume à chaque coup) ; il entre dans le S à 1289 km/h (en regard : SANS FREIN, ICI : 1857), passe l\'endroit de la mort (IL PASSE., temps ~39) et file dans la grotte.',
    sur:'touche ↓ allumée, compteur KM/H, comparaison SANS FREIN, ICI',texte:[{b:33,t:'LE MÊME, AVEC UN FREIN'},{b:39,t:'IL PASSE.'}],son:'conduite du jeu, freinage'},
  {id:'P9',de:47,a:53,partie:'galère 2',type:'jeu (studio)',quoi:'Il sort de la mine, caméra qui monte au-dessus de la grotte. En bas, les deux compteurs (16 mines chacun) se remplissent sur les temps.',
    sur:'deux rangées de 16 cases en bas',texte:[{b:47,t:'SANS FREIN 4/16'},{b:49,t:'AVEC FREIN 12/16'}],son:'une note par case'},
  /* ---------- GALÈRE 3 : le juge, puis le fantôme (graine 6000740, nuages, route 0 commune) ---------- */
  {id:'P10',de:53,a:61,partie:'galère 3',type:'jeu (studio)',quoi:'Sept vraies courses, une par barreau de l\'échelle (casting), une coupe par temps : sur chacune un tampon BOT s\'abat. « GALÈRE 3 » sur les deux premiers temps.',
    sur:'bandeau GALÈRE 3, tampon BOT (×7)',texte:[{b:53,t:'GALÈRE 3'},{b:55,t:'LE JUGE RECONNAÎT TOUS LES BOTS'}],son:'son d\'échec, un tampon par coupe'},
  {id:'P11',de:61,a:69,partie:'galère 3',type:'jeu (studio, fantôme)',quoi:'Léo, un vrai joueur : sa course du 24/11 (nuages), posée sur la route 0 de la graine 6000740, voiture fantôme ; il décolle (75 m). Silence (67 → 68), tampon BOT au temps 68.',
    sur:'étiquette LÉO, tampon BOT',texte:[{b:62,t:'LÉO · VRAI JOUEUR',petit:1},{b:68,t:'ET AUSSI LÉO',rouge:1}],son:'silence, tampon, son comique'},
  {id:'P12',de:69,a:87,partie:'galère 3',type:'jeu (studio, fantôme)',quoi:'Route 0 de 6000740, les deux voitures aux MÊMES secondes de course (départ commun), caméra de côté puis drone qui suit : le fantôme de Sacha (sa course du 23/11 à 19 h 44, nuages) décolle vers 8,8 s, monte à 221 m et coupe 3,2 km en 4,5 s (vol posé à 13,25 s) ; le bot témoin fait un saut de 54 m avec la meute (9 s), puis reste collé à la route (h = 0 pendant 21 s, de 1 800 à 4 200 m). Sacha se pose 2,3 km devant. Hauteurs vivantes au-dessus des deux voitures.',
    sur:'deux étiquettes de hauteur, une ligne',texte:[{b:70,t:'SACHA  n M'},{b:70,t:'BOT  n M'},{b:81,t:'+2,3 KM'},{b:83,t:'VOL MÉDIAN : 38 m · 5 m',petit:1}],son:'whoosh du vol'},
  /* ---------- CENT MORTS EN DIX SECONDES (100 vrais crashs, casting/scenes/cent-crashs.json) ---------- */
  {id:'P13',de:87,a:110.75,partie:'cent morts',type:'jeu (studio, grille)',quoi:'Cent vrais crashs filmés : 1 par temps (les 6 plus beaux en plein écran), puis 2, 4, 8 et 16 par temps ; puis, dès le temps 93, la caméra recule au rythme des crashs (côté visible = √ des cases posées : l\'écran reste plein) jusqu\'à 10 × 10. Le compteur de morts suit.',
    sur:'compteur de morts',texte:[{b:87,t:'MORTS',petit:1}],son:'un crash par case, de plus en plus serrés'},
  {id:'P14',de:110.75,a:FIN,partie:'cent morts',type:'jeu (studio, grille)',quoi:'La grille pleine continue de vivre, le compteur tamponne 100. Dernière image du chapitre (le chapitre 6 fait sa transition depuis elle).',
    sur:'tampon 100',texte:[{b:110.75,t:'100'}],son:'tampon, silence'}
];
/* LA GRILLE : à quel temps (du chapitre) chaque case apparaît */
const DEBUT_GRILLE=87,PLEIN=6; /* les 6 premiers crashs en plein écran */
function grille(){const T=[];let b=DEBUT_GRILLE;const rythme=[[6,1],[6,2],[6,4],[4,8],[2,16]];
  for(const [n,parTemps] of rythme){for(let k=0;k<n*parTemps;k++)T.push(b+k/parTemps);b+=n;}
  return T.slice(0,100);}
/* LE CÔTÉ DE LA GRILLE visible selon le nombre de cases posées */
const coteGrille=n=>n<=PLEIN?1:Math.min(10,Math.round(Math.sqrt(n)*10)/10); /* les 4 premiers en plein écran, puis √n */
const D={BPM,IPS,TOTAL,PHASE,IT,FIN,img,PLANS,grille,coteGrille,DEBUT_GRILLE,PLEIN};
if(typeof module!=='undefined')module.exports=D;else racine.DECOUPAGE=D;
})(typeof window!=='undefined'?window:this);
