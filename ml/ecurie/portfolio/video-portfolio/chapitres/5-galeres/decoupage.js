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
/* chaque plan : [début, fin) en temps ; type : ce qui le fabrique ; texte : ce qui s'écrit à l'écran (et quand, en temps du chapitre) */
const PLANS=[
  {id:'P0',de:0,a:2,partie:'ouverture',type:'graphisme',quoi:'Transition depuis le chapitre 4 (sa dernière image se défait en gros pixels vers le noir), puis le titre pixel du chapitre.',
    texte:[{b:0.5,t:'05 · LES GALÈRES'}],son:'souffle court qui retombe'},
  /* ---------- GALÈRE 1 : les bots de l'automne ne savent pas revenir sur la route ---------- */
  {id:'P1',de:2,a:4,partie:'galère 1',type:'carton',quoi:'Carton pixel GALÈRE 1.',texte:[{b:2,t:'GALÈRE 1'}],son:'son d\'échec 8 bits (charte-son)'},
  {id:'P2',de:4,a:10,partie:'galère 1',type:'film-train',quoi:'La meute des 24 voitures du run de 300 générations (champion de 5799d5bb1, dans train.html, la copie du jeu de l\'époque) : ça roule bien, caméra de poursuite basse.',
    texte:[{b:4.5,t:'OCT. 2026',petit:1}],son:'moteurs'},
  {id:'P3',de:10,a:12,partie:'galère 1',type:'film-train',quoi:'Une voiture quitte la route par le bord : elle décolle.',son:'whoosh'},
  {id:'P4',de:12,a:14,partie:'galère 1',type:'film-train',quoi:'La jauge d\'air (6 s) se vide, la voiture ne revient pas : elle explose en l\'air. Silence d\'un temps avant l\'impact (13 → 14).',son:'silence, puis explosion'},
  {id:'P5',de:14,a:16,partie:'galère 1',type:'film-train',quoi:'Deuxième voiture, autre angle : explose en l\'air.',son:'explosion'},
  {id:'P6',de:16,a:18,partie:'galère 1',type:'film-train',quoi:'Troisième, de face : explose en l\'air.',son:'explosion'},
  {id:'P7',de:18,a:30,partie:'galère 1',type:'film-train',quoi:'Drone haut au-dessus de la meute : les voitures sortent et éclatent l\'une après l\'autre. Les deux lignes tombent sur les temps.',
    texte:[{b:18,t:'300 GÉNÉRATIONS'},{b:22,t:'FIGURES : 0',rouge:1}],son:'explosions lointaines, bip d\'échec sur le 0'},
  /* ---------- GALÈRE 2 : le frein ---------- */
  {id:'P8',de:30,a:32,partie:'galère 2',type:'carton',quoi:'Carton pixel GALÈRE 2.',texte:[{b:30,t:'GALÈRE 2'}],son:'son d\'échec 8 bits'},
  {id:'P9',de:32,a:38,partie:'galère 2',type:'film-studio',quoi:'Le pilote d\'élite sans frein entre dans la grotte au palier 30 (épreuve à palier imposé, graine 7 000 000 + 43 i) : caméra de poursuite, compteur de vitesse vivant (vers 536 m/s à l\'entrée du S).',
    texte:[{b:32.5,t:'PALIER 30',petit:1}],son:'moteur à fond'},
  {id:'P10',de:38,a:42,partie:'galère 2',type:'film-studio',quoi:'Ralenti au bord de la mine, silence d\'un temps (38 → 39), puis il s\'écrase contre la roche à pleine vitesse.',
    texte:[{b:40,t:'LE FREIN N\'EXISTAIT PAS'}],son:'silence, crash'},
  {id:'P11',de:42,a:48,partie:'galère 2',type:'graphisme',quoi:'Le clavier pixel : ← → et NITRO s\'allument au rythme des vraies touches du bot (les 3 s avant la mine, lues dans son rejeu) ; la touche FREIN (↓) reste grise, en pointillé. Sur le temps 46, elle s\'allume.',
    son:'tic de touche, puis « ding » au temps 46'},
  {id:'P12',de:48,a:54,partie:'galère 2',type:'film-studio',quoi:'Même graine, avec la règle du frein : la touche ↓ allumée en coin, la vitesse tombe vers 400 m/s avant le S, il passe la mine et file.',son:'freinage, moteur qui repart'},
  {id:'P13',de:54,a:62,partie:'galère 2',type:'graphisme',quoi:'Deux compteurs côte à côte : 16 petites mines chacun, cochées une par une sur les temps (passée en or, ratée en rouge).',
    texte:[{b:54,t:'SANS FREIN'},{b:54,t:'AVEC FREIN'},{b:60,t:'4/16  ·  12/16'}],son:'une note par case, « ding » final'},
  /* ---------- GALÈRE 3 : le juge ---------- */
  {id:'P14',de:62,a:64,partie:'galère 3',type:'carton',quoi:'Carton pixel GALÈRE 3.',texte:[{b:62,t:'GALÈRE 3'}],son:'son d\'échec 8 bits'},
  {id:'P15',de:64,a:76,partie:'galère 3',type:'graphisme+films',quoi:'Le juge pixel et sa loupe. Les sept bots de l\'échelle passent devant lui sur un tapis (chacun une vignette de sa vraie course) ; il tamponne BOT sur chacun, de plus en plus vite (temps 66, 68, 70, 71, 72, 73, 74).',
    texte:[{b:64,t:'LE JUGE RECONNAÎT TOUS LES BOTS'}],son:'un tampon par bot'},
  {id:'P16',de:76,a:82,partie:'galère 3',type:'graphisme+films',quoi:'Une vignette marquée LÉO · VRAI JOUEUR arrive. Le juge se penche, loupe collée. Silence (79 → 80). Tampon BOT au temps 80.',
    texte:[{b:80,t:'ET AUSSI LÉO',rouge:1}],son:'silence, tampon, son comique'},
  {id:'P17',de:82,a:96,partie:'galère 3',type:'graphisme (données vraies)',quoi:'Le fantôme de Sacha : vue de côté, la route en ligne néon ; Sacha (fantôme rose) décolle à 75 m avec trois figures, le bot témoin (cyan) reste collé à la route (5 m). Hauteurs réelles, 10 relevés par seconde, en temps réel (donnees/fantome.json).',
    texte:[{b:84,t:'SACHA'},{b:84,t:'BOT'},{b:90,t:'VOL MÉDIAN : 38 m  ·  5 m',petit:1}],son:'whoosh du vol, figures'},
  /* ---------- CENT MORTS EN DIX SECONDES ---------- */
  {id:'P18',de:96,a:114.5,partie:'cent morts',type:'grille de films',quoi:'La grille de crashs : 1 par temps (4), puis 2, 4, 8, et 16 par temps ; la caméra recule de 1 case à 2×2, 4×4 puis 10×10. Cent vrais crashs filmés, un compteur de morts qui suit.',
    texte:[{b:96,t:'MORTS : 0 → 100',petit:1}],son:'un crash par case, de plus en plus serrés'},
  {id:'P19',de:114.5,a:FIN,partie:'cent morts',type:'graphisme',quoi:'La grille pleine se fige, le compteur tamponne 100. Dernière image du chapitre (le chapitre 6 fait sa transition depuis elle).',
    texte:[{b:114.5,t:'100'}],son:'tampon, silence'}
];
/* LA GRILLE : à quel temps (du chapitre) chaque case apparaît */
function grille(){const T=[];let b=96;const rythme=[[4,1],[4,2],[4,4],[4,8],[2.5,16]];
  for(const [n,parTemps] of rythme){for(let k=0;k<n*parTemps;k++)T.push(b+k/parTemps);b+=n;}
  return T.slice(0,100);}
/* LE CÔTÉ DE LA GRILLE visible selon le nombre de cases posées */
const coteGrille=n=>n<=1?1:n<=4?2:n<=16?4:10;
const D={BPM,IPS,TOTAL,PHASE,IT,FIN,img,PLANS,grille,coteGrille};
if(typeof module!=='undefined')module.exports=D;else racine.DECOUPAGE=D;
})(typeof window!=='undefined'?window:this);
