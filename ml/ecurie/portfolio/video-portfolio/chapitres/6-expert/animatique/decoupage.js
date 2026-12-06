/* ===== CHAPITRE 6, L'EXPERT : LE DECOUPAGE EN CODE, VERSION 2 (6/12/2026, session ch6 ; Sacha : « il faut qu'on montre le jeu, des visuels ») =====
   La meme chose que DECOUPAGE.md, lue par l'animatique et, plus tard, par le montage. Images du chapitre : 0 a 2 999 (60 i/s).
   La partie 2 est posee sur les temps d'hypervitesse : image(k) = arrondi(TEMPS_FORT + k x TEMPS). Changer TEMPS_FORT ou BPM quand la carte des
   temps de charte-son arrive : toutes les coupes suivent. La mort de la main humaine (partie 1) se calcule sur sa vraie course (animatique.js). */
'use strict';
(function(){
const BPM=174,TEMPS=60/BPM*60;        /* un temps = 20,69 images */
const TEMPS_FORT=860;                 /* PROVISOIRE : le premier temps fort d'hypervitesse (3:34,33) ; v2b : la partie 1 raccourcie a 14,3 s */
const k=n=>Math.round(TEMPS_FORT+n*TEMPS);
const D={
  images:3000,fps:60,debutGlobal:12000,
  bpm:BPM,temps:TEMPS,tempsFort:TEMPS_FORT,k:k,
  /* partie 1 : deux mains, deux vraies courses dans la grotte au palier 30 */
  transition:[0,10],titre:[10,70],partage:[70,130],ralenti:[130,250],rampe:[250,310],vRalenti:.25,
  mortVoulue:600,                                                /* la course est prise en route pour que la vraie mort tombe ici */
  apresMort:{fige:2,gris:20,attente:45,fermeture:40},           /* images apres la mort de la main humaine */
  moyenne:[690,830],silence1:[830,860],
  /* les moyennes de l'epreuve (grotte au palier 30), des deux champions reels : donnees-xeon/RESUME.md, « Les chiffres » (lu sur le Xeon le 6/12 a 2 h 44) */
  vieHumaine:30.9,vieRobot:142.0,heuresCalcul:302,
  /* verdict partie 1 v1, point 3 (chef, 6/12 11 h 35) : a l'ecran, le COFFRE (graines jamais utilisees pour choisir) : RESUME.md, « sur le coffre seul »,
     13 epreuves a main humaine (vie moyenne 18,7 s) contre 14 a main de robot (80,6 s). Deux pilotes differents (c1f50ef15e62, generation 1, 0 gene mute ;
     d1760aa670de, 16 genes mutes et d'autres reglages) : la ligne d'honnetete dit qu'il n'y a pas que la main. */
  coffreHumaine:18.7,coffreRobot:80.6,epreuvesCoffre:[13,14],
  /* partie 2 : l'expert, en temps d'hypervitesse */
  plans:[
    {de:0, a:4, nom:'L\'EXPERT LANCE',            cam:'poursuite basse',                 type:'lance'},
    {de:4, a:8, nom:'DEPASSEMENT 1',              cam:'travelling lateral',              type:'depasse'},
    {de:8, a:10,nom:'FIGURE',                     cam:'orbite',                          type:'figure'},
    {de:10,a:12,nom:'RACCOURCI',                  cam:'drone qui plonge',                type:'raccourci'},
    {de:12,a:16,nom:'DEPASSEMENT 2',              cam:'camera fixe au bord de la route', type:'defile'},
    {de:16,a:20,nom:'DEPASSEMENTS 3 ET 4, EN VOL',cam:'contre-plongee',                  type:'dessous'},
    {de:20,a:21,nom:'RAFALE : FIGURE',            cam:'embarquee',                       type:'figure'},
    {de:21,a:22,nom:'RAFALE : RACCOURCI',         cam:'drone',                           type:'raccourci'},
    {de:22,a:23,nom:'RAFALE : NITRO',             cam:'poursuite basse',                 type:'nitro'},
    {de:23,a:24,nom:'RAFALE : FIGURE',            cam:'orbite',                          type:'figure'},
    {de:24,a:28,nom:'DERNIER DEPASSEMENT',        cam:'embarquee, puis decroche',        type:'depasse'},
    {de:28,a:32,nom:'LE PORTAIL : IL QUITTE LA ROUTE 0, LA MEUTE RESTE DERRIERE',cam:'poursuite haute qui monte',type:'portail'},
    {de:32,a:40,nom:'SEUL DEVANT, VITESSE MAXIMALE',cam:'poursuite haute, tres large',   type:'seul'},
    {de:40,a:44,nom:'FIGURE HAUTE',               cam:'orbite large',                    type:'figure'},
    {de:44,a:48,nom:'RACCOURCI LONG',             cam:'drone',                           type:'raccourci'},
    {de:48,a:56,nom:'LA COURSE EN ACCELERE (maps qui changent)',cam:'poursuites variees, fondus d\'un temps',type:'seul'},
    {de:56,a:60,nom:'NITRO',                      cam:'poursuite basse',                 type:'nitro'},
    {de:60,a:64,nom:'JADE DE NUIT : LE DERNIER SAUT (770 s)',cam:'drone, plongee',       type:'tour'},
    {de:64,a:66,nom:'DEMI-SECONDE DE SILENCE',    cam:'poursuite basse, x 0,25',         type:'silence'},
    {de:66,a:80,nom:'LE CRASH EN L\'AIR CONTRE UN PIC (774,33 s), AU RALENTI, PUIS LE TEMPS ARRETE',cam:'orbite autour du choc',type:'crash'}
  ],
  finPartie2:2520,blanc:[2520,2520],                             /* verdict v2b : plus de coup de blanc ; coupe franche sur une demi-seconde de silence */
  silenceFin:[2490,2520],
  /* partie 3 : l'echelle, en surimpression sur le jeu */
  echelleVient:[2520,2580],barreaux:[2580,2700],expertAllume:[2700,2760],balayage:[2760,2880],fin:[2880,3000],
  texteNiveaux:2620,texteRien:2800,
  /* le pilote filme (verdict v2b) : 'secours' (celui de ch1, cette nuit) ou 'champion' (d1760aa670de, s'il arrive) ; ?pilote=champion pour voir l'autre */
  pilote:'champion',                                             /* 6/12, 4 h 25 : le vrai expert est arrive (chef) */
  nomTitre:{secours:'MAIN DE ROBOT',champion:'L\'EXPERT'},
  /* les chiffres de la partie 2 viennent UNIQUEMENT du rejeu filme ; null = pas encore lu (l'animatique montre des tirets) */
  chiffres:{
    /* (6/12, ~8 h, session ch6) l'expert SANS plafond, en max, graine 6000481 : $VIDEO_LABO/casting/expert-g6000481-complet.json (casting, commit
       aadde2323 ; rejeu exact 3/3 sans ecran) et sa trajectoire casting/max-expert/trajectoires/expert-g6000481.json.gz (figure_payee, mort).
       Regles du chef (demandes/chef-pour-tous-expert.md, 6 a 9) : ces chiffres ne s'affichent qu'avec « CETTE COURSE », sur le plan qui la montre
       (la fin du chapitre : sa vraie mort, en l'air contre un pic, a 774,33 s, choisie par ch6) ; un chiffre sur l'expert EN GENERAL = la mediane
       des 12 graines (expert-12-graines.json, a venir) : aucun d'ici la a l'ecran (l'etendue « SUR 3 GRAINES : 6 MIN A 12 MIN 54 » est permise,
       ch6 ne la montre pas : la place est gardee pour la mediane). La course a pris UNE seconde chance (mort « roche » a 459,38 s) : dit a l'ecran. */
    champion:{cetteCourse:true,chrono:774.33,figures:28,raccourcis:9,secondeChance:[459.38],cause:'pic',enLAir:true,kmhMort:3069,km:321,
      figuresT:[146.4,246.3,255.9,280.8,286.2,358.8,422.8,430.1,433.6,439.7,479.6,482.3,483.9,532.6,538.3,602.5,640.7,644.1,654.7,659.4,691.6,705.6,709.9,723.8,730.5,763.9,765.1,769.1],
      finRoute0:43.23,
      source:'casting/expert-g6000481-complet.json (duree, figures, raccourcis, seconde chance, mort, km/h du compteur a la mort) + trajectoire max-expert (instants des figures payees)'},
    mediane12:null,     /* expert-12-graines.json du casting : le seul chiffre permis sur l'expert en general */
    championMax:{chrono:70.0,cause:'temps',figures:0,pieces:461,argent:8469.14,vmax:722,vmaxUnite:'non verifiee (champ fin.vmax du rejeu ; peut differer du compteur du jeu) : jamais a l\'ecran',routes:1,source:'casting/max/rejeux/expert-g6000481.json (fin) + trajectoires/expert-g6000481.json.gz (ev), CASTING-expert-PRET v2'},
    championAllege:{chrono:699.6,figures:33,raccourcis:18,source:'donnees-xeon/RESUME.md : la course du 5/12 en regime allege ; a n\'afficher QUE sur un film de cette course'},
    secours:null
  }
};
if(typeof location!=='undefined'){const m=/[?&]pilote=(secours|champion)/.exec(location.search);if(m)D.pilote=m[1];}
D.fin=D.chiffres[D.pilote];
D.plans.forEach(p=>{p.i0=k(p.de);p.i1=Math.min(k(p.a),D.finPartie2);});
D.plans[D.plans.length-1].i1=D.blanc[0];
window.DECOUPAGE=D;
})();
