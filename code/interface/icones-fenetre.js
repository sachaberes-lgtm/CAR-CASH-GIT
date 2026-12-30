(function(){
'use strict';
if(window.CC_COLONNE)return; // (2026-09-28) sur l'ordi cette page n'est que le CADRE : le jeu tourne dans la colonne (voir <head>)
/* ===== L'APP ET LE MODE DÉVELOPPEUR (2026-11-05, Opus : « dans l'app, plus aucun mot PUB » · HYG-10 « un seul drapeau DEV ») =====
   EN_APP : le jeu tourne dans l'app iPhone (la coquille Capacitor pose window.Capacitor AVANT le jeu). ⚠ Pas TEL_NATIF : lui est vrai aussi
   dans Safari sur iPhone (le site). `?app=1` simule l'app au navigateur, pour les bancs. La classe `ccApp` sur <html> sert au CSS.
   DEV : les paramètres d'adresse qui donnent un avantage ou faussent la partie (?pub=0 ?chance=0 ?spin=0 ?cadeau=1 ?lecon=non ?eco=ancien,
   et ceux des autres zones : ?carte= ?niveau= ?simu=1) ne comptent que sur une copie LOCALE (localhost, 127.0.0.1, réseau privé, fichier)
   ou avec `?dev=…` dans l'adresse. Sur le site public, ils sont ignorés. (Dans l'app, l'hôte est `localhost` : DEV y est VRAI, mais personne n'y écrit d'adresse.) `qDev(/re/)` = « ce paramètre ET le mode DEV ». */
const DEV=location.protocol==='file:'||/[?&]dev=/.test(location.search)||
  /^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)$|\.(local|localhost|test)$/.test(location.hostname);
const EN_APP=!!window.Capacitor||(DEV&&/[?&]app=1\b/.test(location.search)); /* (2026-12-09, passe debug Vercel) ?app=1 en DEV seulement (DEV est donc posé avant) : sur le site public il coupait la pub et rendait la seconde chance gratuite, comme ?pub=0 ; les bancs tournent en local */
function qDev(re){return DEV&&re.test(location.search);}
if(EN_APP)try{document.documentElement.classList.add('ccApp');}catch(e){}
/* ===== LA BARRE D'AIR TIME REVIENT SUR LE SITE (2026-11-24, Sacha : « remets la barre de air time sur le Vercel ») =====
   BARRE_AIR : le bloc AIR de la colonne de droite (#airHud : les secondes de vol, la barre, la 2e barre du raisin) se voit de nouveau sur TOUT le site (ordinateur et téléphone au navigateur).
   L'app iPhone (EN_APP) reste sans barre, comme depuis le HUD léger du 12/11. La classe `barreAir` sur <html> sert au CSS (css/hud-leger.css §1) : sans elle, le bloc reste caché.
   `?sans=barreair` = l'état d'avant (cachée partout).
   LE DOUBLON DU RAISIN (Sacha, 12/11, sur photo : « pourquoi y a une grosse barre blanche et la même en petit en bas ») : en vol, le raisin se lit déjà dans le bloc AIR (sa 2e barre, rose et blanche) ;
   sa ligne de pouvoir AIR MAX, juste dessous (la même aile, une barre blanche plus fine), disait deux fois la même chose. Tant que le bloc AIR est à l'écran, cette ligne s'efface (classe `airSeul`,
   css/hud-leger.css §1) ; au sol elle revient, avec les secondes qui restent au pouvoir. `?sans=airseul` = la ligne reste en vol. */
const BARRE_AIR=!EN_APP&&!/[?&]sans=([^&]*,)?barreair(,|&|$)/.test(location.search);
if(BARRE_AIR)try{document.documentElement.classList.add('barreAir');if(!/[?&]sans=([^&]*,)?airseul(,|&|$)/.test(location.search))document.documentElement.classList.add('airSeul');}catch(e){}
window.CC_DEV=DEV;window.CC_EN_APP=EN_APP;
/* ===== LA PASSE DES ÉCRANS (2026-12-24) : SES INTERRUPTEURS =====
   Chaque retouche visible de la passe se coupe seule à l'adresse (`?sans=ecrfin`, `?sans=ecrconf,ecrpause`…) ; `?sans=ecrans` les coupe toutes.
   `sans-<nom>` sur <html> éteint les règles de css/passe-ecrans.css ; ecrSans('nom') sert au JS. */
const ECR_OFF=(function(){const m=/[?&]sans=([^&]*)/.exec(location.search);return m?m[1].split(','):[];})();
/* ÉTEINTES PAR DÉFAUT (25/12) : écrites, pas encore vérifiées par une photo. `?avec=<nom>` les allume une à une, `?avec=ecrans` toutes ; une fois vues, les retirer d'ECR_ATT.  (0 h 25 : sept des huit vues en 430x932 FR et EN, 375x667, 844x390 et 1440x900, 0 erreur : allumées) */
const ECR_ATT=[],ECR_AVEC=(function(){const m=/[?&]avec=([^&]*)/.exec(location.search);return m?m[1].split(','):[];})();
function ecrSans(n){return ECR_OFF.indexOf('ecrans')>=0||ECR_OFF.indexOf(n)>=0||(ECR_ATT.indexOf(n)>=0&&ECR_AVEC.indexOf(n)<0&&ECR_AVEC.indexOf('ecrans')<0);}
for(const n of ['ecrconf','ecrprofil','ecrmort','ecrpause','ecrinv','ecrfig','ecrfin','ecrprix','ecraband','ecrmis','ecrserie','ecrnoms','ecrnom','ecrregl','ecrrev','ecrbal','ecroffre','ecrrayons','ecrcarte','ecrgris','ecrrang','ecrprixl','ecrgeste','ecrserq','pconglet','pcretour','pcregl','pcachat','pcsurvol','pcfleches','pcdefile'])if(ecrSans(n))try{document.documentElement.classList.add('sans-'+n);}catch(e){}
/* COUCHÉ, UNE SEULE DÉFINITION (2026-11-05, Opus : jury INT-26) : le CSS dit « couché » quand l'écran est en paysage ET bas (≤ 540 px), ou en
   paysage large (≥ 3/2) jusqu'à 820 px de haut ; le JS avait deux autres règles (ratio > 1,25 aux missions, > 1 au HUD des figures). estCouche()
   lit la MÊME requête que le CSS (et que GT_COUCHE du garage). `?couche=ancien` : les anciennes règles. */
const COUCHE_MQ=(function(){try{return matchMedia('(orientation:landscape) and (max-height:540px),(orientation:landscape) and (min-aspect-ratio:3/2) and (max-height:820px)');}catch(e){return null;}})();
const COUCHE_ANCIEN=/[?&]couche=ancien\b/.test(location.search);
function estCouche(){return COUCHE_MQ?COUCHE_MQ.matches:innerWidth>innerHeight;}
/* ACHAT_EUR (2026-11-05, Opus : jury INT-01 / INT-20, décision D3 « masquer partout tant que StoreKit n'existe pas ») : faux = ni l'écran ACHAT
   (#mShop), ni ses portes (la tuile de l'accueil, la BOUTIQUE du bas du garage, la porte des offres éphémères), ni le rayon ACHAT de la boutique.
   shopPaye reste, inerte. Les caisses en € ne comptent plus nulle part (caisse équipée, étage, missions « toutes »). `?achat=ancien` : l'ancien. */
/* (2026-11-05, Sacha : « remet le, c'est tout, je m'en fous du jury ») ACHAT REVIENT SUR LE SITE : seule l'app iPhone (EN_APP) le garde coupé (preparer-www l'y cache aussi) ; `?achat=non` : la coupe du jury. */
/* (2026-11-07, Sacha : « les achats en vrai argent, via StoreKit ») ACHAT REVIENT DANS L'APP, mais SEULEMENT si le pont des achats existe : achats.js (chargé avant le jeu) pose window.ccAchat quand le plugin natif StoreKit est là. Une app sans le plugin (pas de ccAchat) garde ACHAT caché : on ne vend rien qu'on ne peut pas encaisser. Le site ne change pas. */
const ACHAT_EUR=((!EN_APP||!!window.ccAchat)&&!/[?&]achat=non\b/.test(location.search))||/[?&]achat=ancien\b/.test(location.search);
if(!ACHAT_EUR)try{const s9=document.createElement('style');s9.id='sansAchat';
  s9.textContent='html:not(#ccA):not(#ccB) :is([data-m="shop"],[data-go="shop"],#mShop,#bdShop,.fnPorte){display:none!important}';
  document.head.appendChild(s9);}catch(e){}
/* ================= LES ICÔNES PIXEL (2026-09-24) =================
   ⚠ POURQUOI : la police pixel du jeu n'a AUCUN des symboles d'interface (✕ ◀ ▶ ⚙ ⏸ ↻ ★ ✓ — mesuré) ; ils
   tombaient dans la police du système ou en EMOJI, chacun avec sa facture, ses couleurs, son épaisseur —
   l'exact contraire du titre CASH CAR, où chaque pixel est posé. Ici, chaque icône est une grille 9 × 9
   dessinée à la main, convertie UNE fois en SVG et posée en MASQUE CSS : elle prend la couleur de son
   bouton (`currentColor`), reste nette à toutes les tailles (`crispEdges`) et ne coûte aucun fichier.
   Usage : `<i class="pxi pxi-croix"></i>` dans le HTML, `pxi('croix')` dans le JS. */
const PXI_G={coeur:'.........|.##...##.|####.####|#########|#########|.#######.|..#####..|...###...|....#....',vibre:'..#####..|#.#...#.#|#.#...#.#|..#...#..|#.#...#.#|#.#...#.#|..#...#..|..#.#.#..|..#####..',aimant:'##.....##|.........|##.....##|##.....##|##.....##|###...###|.#######.|..#####..|.........',bouclier:'#########|##.....##|##.....##|##.....##|.##...##.|.##...##.|..##.##..|...###...|....#....',nuage:'.........|.........|....##...|...####..|.##.####.|#########|#########|.#######.|.........',immeuble:'....#....|...###...|...###.##|##.###.##|##.###.##|#########|#########|#########|.........',flamme:'....#....|...##....|...###...|..####.#.|..######.|.###.###.|.##...##.|.##...##.|..#####..',pinceau:'......###|.....####|....####.|...####..|..####...|.#.##....|###......|###......|.#.......',aile:'.........|#........|##.......|###......|#####....|.#######.|..#######|....#####|.......##',trainee:'.........|##.......|.###.....|..####...|...######|..####...|.###.....|##.......|.........',pouce:'...##....|...##....|...##....|...####..|.#######.|.########|.#######.|..#####..|..#####..',cadeau:'.##...##.|#..#.#..#|.#######.|#########|#...#...#|####.####|.#..#..#.|.#..#..#.|.#######.',cible:'..#####..|.#.....#.|#..###..#|#.#...#.#|#.#.#.#.#|#.#...#.#|#..###..#|.#.....#.|..#####..',croix:'##.....##|###...###|.###.###.|..#####..|...###...|..#####..|.###.###.|###...###|##.....##',gauche:'....##...|...###...|..####...|.#####...|######...|.#####...|..####...|...###...|....##...',droite:'...##....|...###...|...####..|...#####.|...######|...#####.|...####..|...###...|...##....',haut:'.........|....#....|...###...|..#####..|.#######.|#########|...###...|...###...|...###...',bas:'...###...|...###...|...###...|#########|.#######.|..#####..|...###...|....#....|.........',lecture:'##.......|####.....|######...|########.|#########|########.|######...|####.....|##.......',pause:'.........|###...###|###...###|###...###|###...###|###...###|###...###|###...###|.........',son:'....#....|...##..#.|####.#..#|####.#..#|####.#..#|####.#..#|...##..#.|....#....|.........',muet:'....#....|...##....|####..#.#|####...#.|####..#.#|####.....|...##....|....#....|.........',musique:'...######|...#....#|...#....#|...#....#|.###..###|####.####|####.####|.##...##.|.........',volant:'..#####..|.#.....#.|#.......#|#..###..#|#########|#...#...#|#...#...#|.#..#..#.|..#####..',fleches:'.........|..#...#..|.##...##.|###...###|###...###|###...###|.##...##.|..#...#..|.........',eclair:'.....###.|....###..|...###...|..######.|.....##..|....##...|...##....|..##.....|.#.......',drapeau:'#.#.#.#.#|##.#.#.#.|#.#.#.#.#|##.#.#.#.|#.#.#.#.#|#........|#........|#........|#........',voiture:'.........|.........|..####...|.#..#.#..|########.|#########|#########|.##...##.|.##...##.',rampe:'.........|.........|........#|......###|.....####|...######|.########|#########|.........',brique:'#########|#...#...#|#########|..#...#..|#########|#...#...#|#########|..#...#..|#########',copier:'...###...|.##...##.|.#######.|.#.....#.|.#.###.#.|.#.....#.|.#.###.#.|.#.....#.|.#######.',importer:'....#....|....#....|..#.#.#..|...###...|....#....|#.......#|#.......#|#########|.........',corbeille:'...###...|#########|.#.....#.|.#.#.#.#.|.#.#.#.#.|.#.#.#.#.|.#.#.#.#.|.#.....#.|..#####..',rejouer:'..#####..|.#.....##|#.....###|#........|#........|#.......#|#.......#|.#.....#.|..#####..',quitter:'#####....|#...#....|#...#.#..|#...#.##.|#..######|#...#.##.|#...#.#..|#...#....|#####....',verrou:'..#####..|.#.....#.|.#.....#.|#########|#########|####.####|####.####|#########|#########',coche:'.........|........#|.......##|#.....##.|##...##..|.##.##...|..###....|...#.....|.........',etoile:'....#....|....#....|...###...|#########|.#######.|..#####..|..##.##..|.##...##.|.#.....#.',trophee:'#########|#.#####.#|#.#####.#|.#######.|..#####..|...###...|....#....|..#####..|.#######.',rotation:'..#####..|.#.....##|#.....###|#........|#..###...|#..#.#..#|#..###..#|.#.....#.|..#####..',panier:'.........|#........|.#######.|.#.#.#.#.|.#######.|..#.#.#..|..#####..|..#...#..|.........',bulle:'.#######.|#.......#|#.#.#.#.#|#.......#|.###.###.|...#.#...|...##....|...#.....|.........',piece:'..#####..|.#.....#.|#..###..#|#.#.....#|#..###..#|#.....#.#|#..###..#|.#.....#.|..#####..',maison:'....#....|...###...|..#####..|.#######.|#########|.#######.|.##...##.|.##...##.|.##...##.',horloge:'..#####..|.#..#..#.|#...#...#|#...#...#|#...###.#|#.......#|#.......#|.#.....#.|..#####..',triade:'....#....|...###...|...###...|..##.##..|.##.#.##.|.###.###.|#########|#########|.........'};
PXI_G.reglages='....###....|.##.###.##.|.#########.|..#######..|####...####|####...####|####...####|..#######..|.#########.|.##.###.##.|....###....'; // (2026-10-15, Sacha : « fais un truc qui ressemble vraiment à un engrenage ») l'ancien 9 × 9 lisait un SOLEIL (huit rayons d'un pixel) ; un rouage, ce sont des DENTS carrées séparées par des creux et un MOYEU percé — il faut 11 × 11 pour que les trois tiennent
PXI_G.coffre='.#######.|#.......#|#.......#|#########|#...#...#|#..###..#|#...#...#|#.......#|#########'; // (2026-10-05) le COFFRE : l'inventaire (le coffre de la caisse)
PXI_G.cle='..###....|.#####...|##...##..|##...##..|.#####...|..###....|...##....|...####..|...###...'; /* (24/12) la CLÉ des coffres (série de sept jours) */
PXI_G.gd='.........|...#.#...|..##.##..|.###.###.|####.####|.###.###.|..##.##..|...#.#...|.........'; /* (2026-11-09, Sacha : « les flèches sont mal gérées ») le geste de CÔTÉ : deux vraies flèches ◄ ► (le dessin `fleches` en lisait deux demi-disques ◖◗ dans la pastille du dock) */
PXI_G.troisLosanges='.................|.................|..#.....#.....#..|.###...###...###.|#####.#####.#####|.###...###...###.|..#.....#.....#..|.................|.................'; /* (2026-11-07, Sacha : « le bouton inventaire est toujours buggé ») dans le cadre 17 × 17, les losanges ne prenaient que 5 lignes : trois points de 1,6 px la case, flous, à côté de la cible de MISSIONS — la grille passe à 17 × 9 : la boîte a la HAUTEUR des autres icônes (le mot reste aligné sur celui de MISSIONS) et s'élargit (voir le rendu des icônes plus bas), une case = un pixel net */ /* (2026-10-25, Sacha : « les trois petits losanges pour choisir les figures ») l'inventaire : les trois EMPLACEMENTS de figures — (2026-10-26, Sacha : « les trois carrés du bouton inventaire doivent être alignés, pas en triangle ») sur une seule ligne, en 17 × 17 (même cadre, pixels plus fins) */
PXI_G.roue='..#####..|.#.....#.|#..###..#|#.#...#.#|#.#.#.#.#|#.#...#.#|#..###..#|.#.....#.|..#####..'; // (2026-10-09) la famille COMMUNE : la roue
PXI_G.gemme='.........|..#####..|.#..#..#.|#########|.#.....#.|..#...#..|...#.#...|....#....|.........'; // (2026-10-09) la famille RARE : la gemme taillée
PXI_G.couronne='.........|#...#...#|#..###..#|##.###.##|#########|#########|.........|#########|.........'; // (2026-10-09) la famille LÉGENDAIRE : la couronne
PXI_G.rond='.........|...###...|..#####..|.#######.|.#######.|.#######.|..#####..|...###...|.........'; // (2026-10-10) COMMUNE : un simple rond
PXI_G.infini='.........|.........|.##...##.|#..#.#..#|#...#...#|#..#.#..#|.##...##.|.........|.........'; // (2026-10-10) INFINI : le signe ∞
PXI_G.palmier='.###.###.|#...#...#|...###...|..#.#.#..|.#..#..#.|....#....|....#....|...#.....|.#####...'; // (2026-10-10) EXOTIQUE : le palmier
PXI_G.oeil='.........|.........|..#####..|.#.....#.|#..###..#|#..###..#|.#.....#.|..#####..|.........'; // (2026-10-09) CACHER / VOIR la console — (2026-10-11, Léo : « remets comme avant ») le dessin d'origine revient ; de la passe UX de Sacha, l'œil ne garde que le recentrage de la vue
PXI_G.tour='....#....|....#....|...###...|...#.#...|..#####..|..#...#..|.#######.|.#.....#.|##.....##'; // (2026-09-28) la Dame de fer
Object.assign(PXI_G,{ // (2026-10-14) LES TRAÎNÉES ET LES AILES POP : un pictogramme chacune (la vignette montre le dessin, le nom dit le reste)
  tr_grille:'..#...#..|..#...#..|#########|..#...#..|..#...#..|#########|..#...#..|..#...#..|.........',
  tr_matrice:'#.#..#...|#.##.#.#.|#..#.#.#.|#.#..#.#.|..#.##.#.|#.#....#.|#...#.#..|....#.#..|....#....',
  tr_anneaux:'..#####..|.##...##.|##.....##|#.......#|#.......#|#.......#|##.....##|.##...##.|..#####..',
  tr_glouton:'.........|..###....|.#####...|###......|##....#.#|###......|.#####...|..###....|.........',
  tr_hyper:'#####....|.........|...######|.........|#######..|.........|..#######|.........|######...',
  tr_sakura:'....#....|...###...|##.###.##|###.#.###|.##...##.|..#####..|.##.#.##.|.#..#..#.|.........',
  tr_billets:'#########|#.......#|#..###..#|#.##....#|#..###..#|#....##.#|#..###..#|#.......#|#########',
  ai_xwing:'#.......#|##.....##|.##...##.|..##.##..|...###...|..##.##..|.##...##.|##.....##|#.......#',
  ai_baron:'.........|#########|.#.....#.|.#.....#.|#########|....#....|...###...|.........|.........',
  ai_monarque:'##.....##|###...###|####.####|.###.###.|..##.##..|.###.###.|.##.#.##.|.#.....#.|.........',
  ai_air:'..#####..|.##...##.|##....###|#....##.#|#...##..#|#..##...#|###....##|.##...##.|..#####..', // (2026-10-18) SANS AILES : le panneau INTERDIT
  ai_dragon:'#........|##.......|###....#.|####..##.|#########|#.#######|#..#.####|#...#.#.#|.........',
  ai_fee:'##.....##|###...###|.###.###.|...#.#...|....#....|...#.#...|.##...##.|.##...##.|.........',
  ai_rouages:'...#.#...|.#######.|.##...##.|###.#.###|.#.###.#.|###.#.###|.##...##.|.#######.|...#.#...',
  ai_pixel:'.......##|.....####|...######|.########|#########|.#######.|..##.##..|...#..#..|.........',
  ai_pigeon:'.........|#.......#|##.....##|.##...##.|..#####..|...###...|....#....|.........|.........',
  ai_origami:'........#|......###|....####.|..######.|#######..|..##.#...|....##...|....#....|.........'});
Object.assign(PXI_G,{ // (2026-10-15, Sacha : « les traînées, les ailes et les figures, il n'y a pas les images » — L'INVENTAIRE ILLUSTRÉ, voir ILLU_COS / ILLU_FIG)
  // les quatre ailes et les six traînées d'origine, qui n'avaient pas de dessin ; la caisse vue de DOS (le tonneau tourne autour de son axe long) ;
  // les ANNEAUX des figures (12 × 12 : la caisse, en calque, se pose au milieu) — rond = salto ou tonneau, à plat = toupie, penché = vrille sur deux axes
  ai_panneaux:'.........|.........|...###...|..#...#..|#########|#########|..#####..|..#...#..|.........',
  ai_helices:'#.#...#.#|.#.....#.|#.#...#.#|...###...|..#####..|...###...|#.#...#.#|.#.....#.|#.#...#.#',
  ai_plumes:'#.......#|##.....##|#.#...#.#|##.#.#.##|#.##.##.#|.###.###.|..##.##..|...#.#...|.........',
  ai_chauve:'.........|#.......#|##.....##|###.#.###|#########|#.##.##.#|#..#.#..#|.........|.........',
  tr_nitro:'.........|......##.|..#######|.########|#########|.########|..#######|......##.|.........',
  tr_rose:'.........|.##...##.|#..#.#..#|#...#...#|#.......#|.#.....#.|..#...#..|...#.#...|....#....',
  tr_or:'....#....|...###...|....#....|.#.....#.|###.#.###|.#.###.#.|....#....|..#...#..|.........',
  tr_arc:'.........|..#####..|.#######.|##.....##|#..###..#|#.#...#.#|#.#...#.#|.........|.........',
  tr_wow:'#.......#|##.....##|#########|#.##.##.#|#########|##..#..##|.#.###.#.|..#####..|.........',
  cv_dos:'.........|..#####..|.#.....#.|.#######.|#########|#.##.##.#|#########|##.....##|##.....##',
  fg_rond:'....####....|..##....#...|.#.....#####|.#......###.|#........#..|#...........|#..........#|#..........#|.#........#.|.#........#.|..##....##..|....####....',
  fg_rond2:'....####....|..##....#...|.#.....#####|.#......###.|#........#..|#...........|...........#|..#........#|.###......#.|#####.....#.|...#....##..|....####....',
  fg_arc:'...####.....|.......##...|.........#..|..........#.|..........#.|..........#.|.........###|..........#.|............|............|............|............',
  fg_ovale:'............|.......####.|.....##....#|...##.....##|..#.......#.|.#..........|#..........#|#.........#.|.#......##..|..######....|............|............',
  fg_danse:'............|............|.#........#.|#..........#|#.#......#.#|#..........#|#..........#|#.#......#.#|#..........#|.#........#.|............|............',
  fg_plat:'............|............|............|............|............|...######...|.##......##.|#..........#|#..........#|.##....#..#.|...######...|.......#....',
  fg_plat2:'............|............|............|............|.#..........|.#.######...|###......##.|#..........#|#..........#|.##....#..#.|...######...|.......#....',
  fg_demi:'............|............|............|............|............|...###......|.##.........|#...........|#...........|.##..#......|...####.....|.....#......'});
/* (2026-11-01, Léo : « changer l'icône en haut aussi… oui, partout ») LA FLAMME REMPLACE L'ÉCLAIR dans toute l'interface (barre de boost, réglages, auto-école, orbe de vitesse…) ; l'éclair d'avant reste sous le nom `foudre` (la FOUDRE DIVINE) et revient partout avec ?boost=eclair */
PXI_G.info='...###...|...###...|.........|..####...|...###...|...###...|...###...|..#####..|.........'; /* (24/12/2026, passe des écrans) les règles du Survivant : leur bouton portait un CADENAS, on le croyait verrouillé. `?sans=ecrregles` */
PXI_G.camera='...........|...........|#######...#|########.##|###########|###########|########.##|#######...#|...........'; /* (2026-12-30) LE STUDIO : la caméra */
PXI_G.foudre=PXI_G.eclair;if(!/[?&]boost=eclair/.test(location.search))PXI_G.eclair=PXI_G.flamme;
(function(){
  let css='',vars='';
  for(const k in PXI_G){
    const rows=PXI_G[k].split('|');let r='';
    const n=rows.length; // 9 × 9 d'ordinaire ; une grille plus fine (l'engrenage, 11 × 11) garde le même cadre, ses pixels sont juste plus petits
    const w=rows[0].length; /* (2026-11-07) une icône plus LARGE que haute (les trois losanges d'INVENTAIRE, 17 × 9) : sa boîte prend sa forme, une case = un pixel d'icône (--pxs) */
    for(let y=0;y<n;y++)for(let x=0;x<w;x++)if(rows[y][x]==='#')r+='<rect x="'+x+'" y="'+y+'" width="1" height="1"/>';
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+n+'" shape-rendering="crispEdges">'+r+'</svg>';
    vars+='--pxi-'+k+':url("data:image/svg+xml,'+encodeURIComponent(svg)+'");'; // aussi pour les ::before du CSS
    css+='.pxi-'+k+'{--pxi:var(--pxi-'+k+')}';
    if(w!==n)css+='.pxi.pxi-'+k+'{width:calc('+w+'px*var(--pxs,2));height:calc('+n+'px*var(--pxs,2))}';
  }
  const st=document.createElement('style');st.id='pxiCss';st.textContent=':root{'+vars+'}'+css;document.head.appendChild(st);
  if(!ecrSans('ecrregles')){const r9=document.querySelector('#muRegles .pxi');if(r9)r9.className='pxi pxi-info';}
})();
function pxi(n){return '<i class="pxi pxi-'+n+'" aria-hidden="true"></i>';}
/* LA FENÊTRE DU JEU (2026-09-24) : remplace prompt()/confirm() — les boîtes GRISES du navigateur cassaient l'immersion
   pile sur les gestes les plus graves (sauvegarde, effacement). Même charte que le reste : cadre, titre or, plaques. */
/* LES FEUILLES SE REFERMENT (2026-09-25, transitions App Store) : un panneau ne CLAQUE plus — il redescend et
   s'efface en --t-fast. Il garde sa classe d'ouverture pendant l'animation (sinon `display:none` la couperait net),
   puis la perd. Rouvrir pendant la sortie l'annule simplement. */
function feuilleOuvre(el,cls){ if(!el)return; try{uiGarde();}catch(e){} clearTimeout(el._fermeT); const deja=el.classList.contains(cls)&&!el.classList.contains('sortant');
  el.classList.remove('sortant'); el.classList.add(cls); if(!deja&&el.id!=='modale')try{typeof sfx==='function'&&sfx('ui.feuille');}catch(e){} } // (2026-09-28) la fenêtre a son propre son (ui.modale) ; une feuille déjà ouverte qui change de page (carrière) ne resonne pas
function feuilleFerme(el,cls){ if(!el||!el.classList.contains(cls))return; try{uiGarde();}catch(e){} clearTimeout(el._fermeT);
  try{typeof sfx==='function'&&sfx('ui.feuilleFerme');}catch(e){}
  if(document.documentElement.getAttribute('data-reduced-motion')==='1'){el.classList.remove(cls,'sortant');return;}
  el.classList.add('sortant'); el._fermeT=setTimeout(function(){el.classList.remove(cls,'sortant');},el._sortMs||170); }
/* ===== CE QUI VA ENSEMBLE RESTE SUR LA MÊME LIGNE (2026-12-24, passe des écrans — vu 390 × 844 : « POURQUOI LE SIGNALER » / « ? », « 24 » / « h ») =====
   Une fenêtre ou un toast coupe ses lignes où il peut : le « ? » du français (précédé d'une espace), l'unité d'un nombre et les tranches d'une somme
   passaient seuls à la ligne. Leur espace devient insécable ; les mots ne changent pas. `?sans=ecrmots` = les coupures d'avant. */
function colleTypo(t){t=String(t);if(ecrSans('ecrmots'))return t;if(LANG==='en')t=t.replace(/ +(?=[?!:;](?!\S))/g,'');return t.replace(/ (?=[?!:;»%€])/g,'\u00a0').replace(/([«€]) (?=\S)/g,'$1\u00a0').replace(/(\d) (?=\d{3}(?!\d))/g,'$1\u00a0').replace(/(\d) (?=(?:h|s|min|km|k|M)(?![a-zà-ÿ])|H(?![A-Z])|S(?![A-Z])|MIN(?![A-Z])|KM)/g,'$1\u00a0');}
function modale(o){return new Promise(function(res){
  const m=document.getElementById('modale'),c=document.getElementById('modC'),b=m.querySelector('.modB'),fo9=PC_CLAVIER?document.activeElement:null; /* (2026-12-10, passe debug Vercel) au clavier, l'élément qui avait le focus avant la fenêtre (la ligne de pause, la ligne des réglages) : il le retrouve quand la fenêtre se ferme */
  m.classList.toggle('facC6',!!o.cartes); // (2026-10-14, charte 6) les boutons en CARTES
  m.classList.toggle('bienv',o.cls==='bienv'); // (2026-10-16) LA QUESTION DE BIENVENUE (bienvMontre) a son habillage
  let ck=m.querySelector('.modCoche');if(ck)ck.remove();ck=null; // (2026-10-16) `o.coche` : une case « NE PLUS ME DEMANDER » sous les cartes, rendue dans `coche`
  if(o.coche){ck=document.createElement('div');ck.className='modCoche';ck.setAttribute('role','checkbox');ck.setAttribute('aria-checked','false');
    ck.innerHTML='<i class="mcBox">'+pxi('coche')+'</i><span>'+TR(o.coche)+'</span>';
    ck.addEventListener('click',function(ev){ev.stopPropagation();const on=!ck.classList.contains('on');ck.classList.toggle('on',on);ck.setAttribute('aria-checked',on?'true':'false');uiClic(on?'on':'off');});
    m.querySelector('.modIn').appendChild(ck);}
  document.getElementById('modT').textContent=colleTypo(TR(o.titre));document.getElementById('modX').textContent=o.texte?colleTypo(TR(o.texte)):'';
  c.style.display=o.champ!=null?'':'none';c.value=o.champ||'';c.readOnly=!!o.lecture;
  b.innerHTML='';
  for(const k of o.boutons){const e=document.createElement('div');e.className='pbtn '+(k.cls||'pb-cyan');e.setAttribute('role','button');if(PC_CLAVIER){e.tabIndex=0;e.addEventListener('keydown',function(ev){if(ev.code!=='Enter'&&ev.code!=='Space')return;ev.preventDefault();ev.stopPropagation();if(!ev.repeat)e.click();});} /* (2026-12-10, passe debug Vercel) LES BOUTONS DE LA FENÊTRE AU CLAVIER : sans tabindex ni écouteur, seul Échap (le dernier bouton, l'annulation) répondait ; VALIDER, QUITTER, RECOMMENCER, EFFACER restaient à la souris. Entrée ou Espace pressent le bouton focalisé, une seule fois (la garde « arme » des boutons rouges reste celle du clic) *//* (2026-12-10, passe debug Vercel) le second écouteur Entrée (le même correctif posé deux fois, html.pcClavier = PC_CLAVIER) est retiré : Entrée pressait chaque bouton DEUX fois (deux clics sonores, deux fermetures) */
    e.innerHTML=(k.ic?pxi(k.ic):'')+'<span>'+TR(k.l)+'</span>'+(k.sous?'<small>'+TR(k.sous)+'</small>':''); // (2026-10-14) k.sous : la promesse d'une carte
    const arme=k.cls==='pb-red'; // (2026-09-26, charte v4) EFFACER / QUITTER / RECOMMENCER s'arment après 420 ms : le 2e tap d'un double appui tombe dans le vide
    if(arme){e.classList.add('arme');setTimeout(function(){e.classList.remove('arme');},420);}
    e.addEventListener('click',function(ev){ev.stopPropagation();if(e.classList.contains('arme')){hap(6);return;}uiClic(k.cls==='pb-red'?'danger':(k.v||o.cls==='bienv')?'':'retour');try{c.blur();}/* (2026-10-16) un bouton v:0 de la question de bienvenue est un CHOIX, pas un ANNULER */catch(_){}feuilleFerme(m,'on');if(fo9&&fo9!==document.body)setTimeout(function(){try{const a9=document.activeElement;if((!a9||a9===document.body||m.contains(a9))&&fo9.isConnected&&fo9.getClientRects().length)fo9.focus({preventScroll:true});}catch(_){}},(m._sortMs||170)+40); /* (2026-12-10, passe debug Vercel) rendu APRÈS l'animation de fermeture : essayé dans le clic, la ligne de pause encore cachée sous la fenêtre refusait le focus (constaté au banc : le focus restait sur la page) ; seulement si rien d'autre ne l'a pris entre-temps */res({v:k.v,texte:c.value,coche:!!(ck&&ck.classList.contains('on'))});});b.appendChild(e);}
  feuilleOuvre(m,'on');try{typeof sfx==='function'&&sfx('ui.modale');}catch(e){}if(PC_CLAVIER&&o.champ==null)setTimeout(function(){try{const bs=b.querySelectorAll('.pbtn');if(m.classList.contains('on')&&bs.length)bs[bs.length-1].focus({preventScroll:true});}catch(_){}},60); /* (2026-12-10, passe debug Vercel) au clavier, le focus va au DERNIER bouton, l'annulation (comme Échap) : Entrée n'efface ni ne quitte jamais par mégarde, Maj+Tab atteint le bouton qui confirme */
  if(o.champ!=null)setTimeout(function(){try{c.focus();if(o.lecture)c.select();if(!ecrSans('ecrcode'))c.scrollTop=0;}catch(e){}},60); /* (2026-12-24) select() faisait défiler le code jusqu'à sa fin : la 1re ligne visible était tranchée en deux (`?sans=ecrcode`) */
  else if(document.documentElement.classList.contains('pcClavier')){try{const bs9=b.querySelectorAll('.pbtn');if(bs9.length)bs9[bs9.length-1].focus({preventScroll:true});}catch(e){}} /* (2026-12-10, passe debug Vercel) au clavier, la fenêtre s'ouvre le focus sur son DERNIER bouton, l'annulation (comme Échap) : Maj+Tab mène à QUITTER ou RECOMMENCER, et le focus ne reste plus sur la ligne de pause cachée dessous */
});}
/* (2026-10-16, Léo : « premier niveau apprentissage : tu mets un message à la première ouverture, bien designé, en cohérence avec le reste du
   jeu, avec une option ne plus répéter ; et seulement si on dit que c'est la première fois qu'on joue, ça lance la partie guidée pour
   beginner — sinon on peut enlever ce truc pour toujours ») LA QUESTION DE BIENVENUE. Avant : le 1er JOUER d'une sauvegarde neuve lançait
   D'OFFICE l'auto-école (la leçon), même pour qui avait déjà joué sur un autre téléphone. Désormais, à l'ouverture, sur l'accueil, une fenêtre
   (les deux CARTES de la charte 6) demande : PREMIÈRE FOIS ICI ?
   · OUI, GUIDE-MOI → la leçon part tout de suite (le JOUER de l'accueil, son chemin et sa musique : voir ECOLE_MUS) ;
   · J'AI DÉJÀ JOUÉ → pas de leçon pour cette ouverture (SAVE.d.tuto = 1, `tutoProv` : la question revient à la prochaine ouverture) ;
   · la case NE PLUS ME DEMANDER (SAVE.d.bienv) : la question ne revient plus — avec J'AI DÉJÀ JOUÉ, la leçon est enlevée pour toujours
     (REVOIR L'AUTO-ÉCOLE, dans les réglages, la rend quand on veut).
   Posée UNE fois par ouverture, seulement à qui n'a jamais passé ni sauté la leçon (une sauvegarde qui a déjà des parties : jamais).
   `?bienvenue=0` la tait (bancs), `?bienvenue=1` la pose à chaque ouverture (essai), `dbgBienvenue()` la montre. Le doigt TAPE TA CAISSE attend qu'elle soit refermée (BIENV.on). */
var BIENV={on:false,fait:false,t0:0,iv:0};
function bienvI18n(){Object.assign(I18N,{'PREMIERE FOIS ICI ?':'FIRST TIME HERE?','OUI, GUIDE-MOI':'YES, GUIDE ME',"J'AI DEJA JOUE":"I'VE PLAYED BEFORE",'Une course guidée':'A guided run','Direct en course':'Straight to the race','NE PLUS ME DEMANDER':"DON'T ASK AGAIN",
  'Une minute en roulant pour apprendre, et ton PERMIS rapporte € 500.':'One minute on the road to learn, and your LICENSE pays €500.'});} // (I18N naît plus bas dans le script : les mots sont posés au démarrage du guet)
function bienvVeut(){/* (2026-10-22, Sacha : « enlève ça du jeu ») la question de bienvenue n'est plus posée */ return false;const d=SAVE.d;if(/[?&]bienvenue=1\b/.test(location.search))return !BALADE; /* (essai) `?bienvenue=1` la pose quelle que soit la sauvegarde */ return !BALADE&&!SIMU_JEU&&!SANDBOX&&!PARK.on&&!d.tuto&&!d.permis&&!d.bienv&&!/[?&]bienvenue=0\b/.test(location.search);}
function bienvPret(){const sp=document.getElementById('splash'),md=document.getElementById('modale');
  return !sp&&!!overlay&&overlay.getAttribute('data-ecran')==='home'&&!(MULTI&&(MULTI.on||(MULTI.E&&MULTI.E.ouvert)))&&!(started&&!gameOver)&&!(garageOn&&!document.body.classList.contains('titreCiel'))&&!(GAR&&GAR.go)&&!ecranWipe._on&&!(md&&md.classList.contains('on'))&&!document.body.classList.contains('play')&&!(PLQ&&PLQ.on);} /* (2026-10-17) LA PLAQUE se choisit d'abord (voir plqGuette) */
function bienvGuette(){if(BIENV.iv)return;try{bienvI18n();}catch(e){}BIENV.iv=setInterval(function(){try{
  if(BIENV.fait||!bienvVeut()){clearInterval(BIENV.iv);return;}
  if(!bienvPret()){BIENV.t0=0;return;}
  if(!BIENV.t0){BIENV.t0=performance.now();return;}
  if(performance.now()-BIENV.t0>700){clearInterval(BIENV.iv);bienvMontre();}}catch(e){}},250);} // l'accueil a fini d'entrer (700 ms) : la question se pose
function bienvMontre(force){if(BIENV.on||(!force&&(BIENV.fait||!bienvVeut())))return;BIENV.fait=true;BIENV.on=true;
  try{chuteDoigtMontre(false);}catch(e){}
  modale({titre:'PREMIERE FOIS ICI ?',texte:'Une minute en roulant pour apprendre, et ton PERMIS rapporte € 500.',cartes:true,cls:'bienv',coche:'NE PLUS ME DEMANDER',
    boutons:[{l:'OUI, GUIDE-MOI',ic:'volant',cls:'pb-gold',sous:'Une course guidée',v:1},{l:"J'AI DEJA JOUE",ic:'eclair',cls:'c6Neutre',sous:'Direct en course',v:0}]}).then(function(r){
    BIENV.on=false;
    if(r.coche)SAVE.d.bienv=1;
    if(r.v){SAVE.d.tuto=0;SAVE.d.tutoProv=0;SAVE.flush();bienvJoue();}
    else{SAVE.d.tuto=1;SAVE.d.tutoProv=r.coche?0:1;SAVE.flush();}});}
function bienvJoue(){ // la leçon part par le JOUER de l'accueil : le même chemin (piqué, voile, piste d'école, musique de la leçon)
  setTimeout(function(){const b=document.querySelector('#mHome [data-m="play"]');if(b)b.click();else try{playViaGarage(true);}catch(e){}},180);}
window.dbgBienvenue=function(k){if(k==='raz'){SAVE.d.tuto=0;SAVE.d.permis=0;SAVE.d.bienv=0;SAVE.d.tutoProv=0;SAVE.flush();BIENV.fait=false;return 'remis à neuf';}bienvMontre(true);return {on:BIENV.on,tuto:SAVE.d.tuto,bienv:SAVE.d.bienv,prov:SAVE.d.tutoProv};};
let toastT=0;
function toast(h,muet){const t=document.getElementById('toast');if(!t)return;
  /* (2026-11-10, debug HUD H-01) EN COURSE SUR TÉLÉPHONE, LE TOAST PASSE PAR LE FIL : sa plaque (haut, centre, 88 vw) se posait SUR le compteur d'aura et sur l'argent
     (« CLÉ DE COFFRE ×1 » (alors « JETON SPIN ×1 ») mesuré au banc chevauche.cjs, 390 × 844 : 1 480 px² sur #auraV2, 664 sur #cashHud), et toute la colonne de droite est sous elle. En course,
     un seul système dit les choses sans prendre l'écran : le FIL, en bas au centre. Aux menus, au garage, sur l'ordinateur : le toast d'avant. */
  try{const B9=document.body.classList;if(B9.contains('touch')&&B9.contains('play')&&LEFIL.on&&!(LEFIL.muet&&paused)){ /* (2026-12-09, passe debug Vercel) EN PAUSE sous le HUD léger, le toast d'avant revient : le fil muet avalait COPIE !, CODE INCONNU… En course rien ne change */const x9=String(h).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
    if(x9&&fil(x9,/pxi-croix/.test(h)?'#ff5a6a':'#ffd75e',2)){try{if(SONV2&&!muet){if(/pxi-coche/.test(h))sfx('ui.ok');else if(/pxi-croix/.test(h))sfx('ui.erreur');}}catch(e){}return;}}}catch(e){}
  const deja=t.classList.contains('on');t.innerHTML=String(h).replace(/(^|>)([^<]+)/g,function(m,a9,b9){return a9+colleTypo(b9);}).replace(/ · /g,' · ');t.classList.add('on'); /* (2026-11-13, passe des détails) le « · » colle au mot d'avant : un toast sur deux lignes ne commence plus sa 2e ligne par un point (« PEINTURE GAGNEE / · VERT BILLET ») */
  if(deja&&!REDUCED_MOTION&&t.animate)try{t.animate([{translate:'0 -7px'},{translate:'0 0'}],{duration:180,easing:'ease-out'});}catch(e){} /* (2026-11-07) un 2e toast pendant que le 1er est visible : il re-claque au lieu de changer de texte sans bouger */
  try{if(SONV2&&!muet){if(/pxi-coche/.test(h))sfx('ui.ok');else if(/pxi-croix/.test(h))sfx('ui.erreur');}}catch(e){} /* (2026-09-28) session SON */ /* (2026-10-14, session SON) `muet` : l'appelant a DÉJÀ sonné ce que le toast dit (refus, déblocage, achat) — pas de 2e « non-non » ni de ui.ok sous une récompense */ clearTimeout(toastT);toastT=setTimeout(function(){t.classList.remove('on');},Math.max(1900,document.documentElement.classList.contains('pcClavier')&&t.textContent.length>60?t.textContent.length*70:0)); /* (2026-12-25, finale ordinateur) sur l'ordinateur, une phrase de plus de 60 signes (deux onglets, sauvegarde refusée : ~100) restait 1,9 s, illisible : 70 ms par signe */}
// une ligne de panneau : icône · libellé · pastille d'état (l'ÉTAT se lit dans la pastille, la plaque ne se grise plus)
function tpLbl(ic,txt,etat,on){const tg=(etat==='ON'||etat==='OFF'); // ON/OFF → un INTERRUPTEUR pixel ; une valeur → une étiquette or à chevron
  return pxi(ic)+'<span class="tpL">'+TR(txt)+'</span>'+(etat==null?'':tg?'<b class="bascule'+(on?'':' ko')+'">'+etat+'</b>':'<b class="valeur">'+TR(etat)+'</b>');}
if(DEV)addEventListener('error',function(e){try{document.title='ERR:'+e.message+' @'+e.lineno;}catch(_){}}); /* capteur d'init (les erreurs top-level échappent à la console headless) — (2026-12-09, passe debug Vercel) en développement seulement : en production il renommait l'onglet du joueur pour de bon */
if(typeof THREE==='undefined'){ // CDN indisponible : un message clair plutôt qu'un écran noir muet
  document.body.insertAdjacentHTML('beforeend','<div style="position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#12081f;color:#ffd75e;font:10px var(--pix);text-align:center;padding:20px;z-index:99">'+((function(){var l='';try{l=localStorage.ccLang;}catch(e){}/* (2026-12-09, passe debug Vercel) stockage refusé (cookies bloqués) : on passe quand même à la langue de l'appareil, comme LANG du jeu, au lieu du français d'office */if(l==='fr'||l==='en')return l==='en';try{var L=(navigator.languages&&navigator.languages.length)?navigator.languages:[navigator.language||''];for(var i=0;i<L.length;i++){var k=String(L[i]).toLowerCase().slice(0,2);if(k==='fr')return false;if(k==='en')return true;}}catch(e){}return true;/* (2026-12-09, passe debug Vercel) la langue comme langAuto du jeu : ccLang seulement s'il vaut fr ou en (un ancien 'zh' n'y compte plus), sinon la 1re langue de l'appareil que le jeu parle, l'anglais à défaut (un appareil allemand puis français jouait en français avec ce texte en anglais) */})()?'CASH CAR couldn&#39;t load its 3D engine.<br>Check your internet connection, then reload the page.':'CASH CAR n&#39;a pas pu charger son moteur 3D.<br>V&eacute;rifie ta connexion internet puis recharge la page.')+'</div>'); // (2026-10-14, textes) bilingue
  return;
}
