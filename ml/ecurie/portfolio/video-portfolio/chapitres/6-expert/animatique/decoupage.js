/* ===== CHAPITRE 6, L'EXPERT : LE DECOUPAGE EN CODE (6/12/2026, session ch6 : « le decoupage precis, chaque plan a l'image pres ») =====
   La meme chose que DECOUPAGE.md, lue par l'animatique et, plus tard, par le montage. Images du chapitre : 0 a 2 999 (60 i/s).
   La partie 3 est posee sur les temps d'hypervitesse : image(k) = arrondi(TEMPS_FORT + k x TEMPS). Changer TEMPS_FORT ou BPM quand la carte des
   temps de charte-son arrive : toutes les coupes suivent. */
'use strict';
(function(){
const BPM=174,TEMPS=60/BPM*60;        /* un temps = 20,69 images */
const TEMPS_FORT=1440;                /* PROVISOIRE : le premier temps fort d'hypervitesse (3:44) */
const k=n=>Math.round(TEMPS_FORT+n*TEMPS);
const D={
  images:3000,fps:60,debutGlobal:12000,
  bpm:BPM,temps:TEMPS,tempsFort:TEMPS_FORT,k:k,
  /* partie 1 : les deux mains */
  transition:[0,10],titre:[10,70],partage:[70,130],ralenti:[130,400],rampe:[400,580],reel:[580,720],arretMains:700,
  /* partie 2 : les barres */
  grotteTexte:[720,780],barres:[780,1140],calcul:[1140,1260],tenue:[1260,1420],aspiration:[1420,1440],
  echelleJeu:24,                       /* 1 s a l'ecran = 24 s dans la grotte */
  vieHumaine:30,vieRobot:144,          /* s : PASSATION.md § 2 */
  /* partie 3 : l'expert, en temps d'hypervitesse */
  plans:[
    {de:0, a:4, nom:'L\'EXPERT LANCE',            cam:'poursuite basse',                 type:'lance'},
    {de:4, a:8, nom:'DEPASSEMENT 1',              cam:'travelling lateral',              type:'depasse',bots:1},
    {de:8, a:10,nom:'FIGURE',                     cam:'orbite',                          type:'figure'},
    {de:10,a:12,nom:'RACCOURCI',                  cam:'drone qui plonge',                type:'raccourci'},
    {de:12,a:16,nom:'DEPASSEMENT 2',              cam:'camera fixe au bord de la route', type:'defile',bots:1},
    {de:16,a:20,nom:'DEPASSEMENTS 3 ET 4, EN VOL',cam:'contre-plongee',                  type:'dessous',bots:2},
    {de:20,a:21,nom:'RAFALE : FIGURE',            cam:'embarquee',                       type:'figure'},
    {de:21,a:22,nom:'RAFALE : RACCOURCI',         cam:'drone',                           type:'raccourci'},
    {de:22,a:23,nom:'RAFALE : NITRO',             cam:'poursuite basse',                 type:'nitro'},
    {de:23,a:24,nom:'RAFALE : FIGURE',            cam:'orbite',                          type:'figure'},
    {de:24,a:28,nom:'DERNIER DEPASSEMENT',        cam:'embarquee, puis decroche',        type:'depasse',bots:1},
    {de:28,a:36,nom:'SEUL DEVANT, VITESSE MAXIMALE',cam:'poursuite haute, tres large',   type:'seul'},
    {de:36,a:38,nom:'LA TOUR',                    cam:'drone, plongee',                  type:'tour'},
    {de:38,a:40,nom:'DEMI-SECONDE DE SILENCE',    cam:'poursuite basse, x 0,25',         type:'silence'},
    {de:40,a:52,nom:'LE CRASH, AU RALENTI',       cam:'orbite autour du choc',           type:'crash'}
  ],
  finPartie3:2520,blanc:[2516,2520],
  /* partie 4 : l'echelle */
  echelleVient:[2520,2580],barreaux:[2580,2700],expertAllume:[2700,2760],balayage:[2760,2880],fin:[2880,3000],
  texteNiveaux:2620,texteRien:2800,
  /* la fin de la course de l'expert (video-neurones/LISEZ-MOI.md) */
  chronoFin:699.6,figuresFin:33,raccourcisFin:18
};
D.plans.forEach(p=>{p.i0=k(p.de);p.i1=Math.min(k(p.a),D.finPartie3);});
D.plans[D.plans.length-1].i1=D.blanc[0];
window.DECOUPAGE=D;
})();
