/* ===== L'INTRO DU JEU, VERSION FINALE (2026-10-23, validée par Léo : « c'est exactement ça ») =====
   Un seul film. Noir, puis une boule de « 1 . 6 1 » (quatre couleurs qui changent) se dessine point après point, tourne sans s'arrêter, pulse, et se tourne au doigt.
   Derrière : un pad infini (Ré, Si mineur, Sol, La) qui bat avec la boule, et des cloches pentatoniques qui suivent la couleur. Dès que la page est prête (≥ 4,6 s), un accord s'ouvre.
   L'APPUI (un vrai tap, pas un glissement) : la boule explose, CASH CAR claque (dActe3), le jeu se prépare dessous, puis le voile fond vers le jeu (fonduDoux).
   `?intro=ancien` = l'intro d'avant (init.js) · `?intro=muet` = sans son. Les anciens films (feu d'artifice, néon, poussière, luxe, hype, caisse, pluie, route, spirale PlayStation, sphère qui s'écroule) sont retirés
   de ce fichier : ils restent dans l'historique git (commit 254157dc). Ce qui suit, avant « LA BOULE », est l'ancien commentaire du film à calendrier (le gros logo, la casse en tuiles, l'horloge `TL`). */
/* ===== L'INTRO DU STUDIO 1.61, VERSION CONSOLE (2026-10-21, Léo : « une nouvelle intro beaucoup plus moderne et stylée pour le label 1.61, du style
   Xbox ou PlayStation : le logo qui apparaît avec une animation, des bruits intenses qui font blip blip blip, puis un silence, un fondu noir ;
   le gros logo CASH CAR doré qui se secoue, se casse en morceaux, casse l'écran noir et laisse voir le jeu ») =====
   L'ATTENTE (22/10, Léo : « le logo cash car tout début sur écran noir complet sans lumière, puis l'animation 1.61, puis cash car apparaît et n'explose pas :
   c'est l'écran qui s'explose quand je le touche ») : au chargement, le titre CASH CAR sur NOIR COMPLET (ni halo ni poussière ni lueur), AUCUN toucher demandé ;
   le film part TOUT SEUL (page chargée, police prête, fenêtre visible, ≥ 1,7 s ; `autoLance`). Le navigateur refuse le son sans toucher : le film passe alors
   MUET (la casse, elle, sonnera au toucher : le contexte attend, déjà construit) ; s'il l'autorise, ou si l'on touche l'écran avant, le film sonne en entier.
   LE FILM. Tout est piloté par UNE horloge, `t` en secondes depuis le départ ; chaque instant est dans `TL` (le son et l'image s'y lisent) :
     0,00  le titre s'éteint en un trait de lumière (le titre de l'attente s'aplatit dedans) ;
     0,30  LES BLIPS : « 1.61 », se dessine en dix temps, un par blip, de CINQ manières au choix :
           FEU D'ARTIFICE (défaut : deux têtes en spirale d'or qui sèment des pixels, explosion en « 1.61 » de petits cubes d'or qui tombent ensuite), NÉON (un tube que les blips allument), POUSSIÈRE (des grains qui affluent),
           LUXE (un trait fin qu'un fil de lumière révèle), HYPE (des coupes sèches sur des chiffres lourds) ;
     1,85  le coup final : le nombre claque ; il reste net un instant ;
     2,80  il S'ÉTEINT (fondu, ou les cubes qui tombent) et le SON COUPE ; 3,55 : noir complet ; SILENCE complet jusqu'à 3,95 (le jeu dessine quelques images dans ce noir) ;
     3,95  le gros logo CASH CAR claque (or métallique / coucher de soleil, comme celui de l'accueil), puis il ATTEND : un frémissement léger, un reflet qui repasse
           toutes les 2,8 s, et dès 5,15 s un « TOUCHE » très discret SOUS le logo (« TAP » en anglais) ; il peut attendre indéfiniment (le jeu est en pause dessous) ;
     AU TOUCHER  l'écran noir et le logo se brisent en ~80 tuiles carrées (petites autour du DOIGT, grandes aux bords) qui volent vers la caméra ; chacune est une
           LOUPE : le logo en gros pixels, puis le jeu agrandi et pixelisé — le voile ne prend plus les touchers, le jeu est jouable dessous. Un toucher PENDANT le 1.61
           coupe au noir : le logo claque aussitôt (`sauterAuLogo`).
   Tout est dessiné dans le canvas de l'écran titre (#fxCv) à la résolution de l'appareil ; rien n'est animé « au pas à pas » : chaque image se
   calcule d'après `t` seul (`window.dbgIntro.voir(t)` montre n'importe quel instant, sans son). Le son est fabriqué ici (WebAudio) : des blips
   de MÊME hauteur (aucune mélodie : toujours aucune musique avant le ciel, Léo 6/10 et 16/10), un grondement, des craquements, la casse.
   Réglages : `?label=neon|feu|poussiere|luxe|hype` choisit le « 1.61 » (par défaut feu), `?label=demo` les enchaîne en boucle (un toucher pour jouer) · `?depart=toucher` = l'ancien départ (le film attend un toucher, avec le son) ·
   `?intro=ancien` = l'intro d'avant (init.js) · `?intro=muet` = sans aucun son · « réduire les animations » = sans secousse ni
   éclats (le voile s'efface) · quelqu'un qui a déjà fini la leçon (SAVE.d.tuto) voit le même film en 20 % plus court · un 2e toucher passe. */
(function(){
  try{if(qDev(/[?&]lecon=non\b/)&&SAVE&&SAVE.d)SAVE.d.tuto=1;}catch(e){} /* (2026-11-05, Opus : HYG-10) en DEV seulement : sur le site il écrivait la sauvegarde (INT-45) */ /* (réglage de TEST, 2026-11-02) `?lecon=non` : la leçon est comptée comme faite (SAVE.d.tuto) : le menu joue alors le lobby lié (le morceau du niveau, en ambiance), pas « Premier matin » */
  if(!INTRO_NEUVE)return;
  const sp=document.getElementById('splash'),cv=document.getElementById('fxCv');
  if(!sp||!cv)return;
  const ttl=document.getElementById('spTitle'),g=cv.getContext('2d');
  sp.classList.add('spNoir'); /* l'attente : NOIR COMPLET, sans lumière : le titre posé, ni halo ni lueur (Léo, 22/10) */
  {const st=document.createElement('style');st.textContent='html #splash.spNoir{background:#000}html #splash.spNoir::before{display:none}';document.head.appendChild(st);}
  if(ttl){ttl.classList.remove('tease');ttl.style.cssText+=';animation:none;filter:none;opacity:.92;transform:translateY('+(innerWidth<innerHeight*1.15?-.05*innerHeight:0).toFixed(1)+'px) scale(.88) skewX(var(--sk,0deg))';} /* (le titre se pose à la hauteur où le film dessine : 45 % de l'écran en portrait) */
  if(!/[?&]label=(?!boule)/.test(location.search)&&ttl)ttl.style.display='none'; /* plus de CASH CAR sur noir pendant le chargement : seule la boule */
  window.__intro='attente'; /* (la mise à jour toute seule) l'écran titre attend son toucher : rien n'a sonné, on peut recharger */
  const SANS_SON=/[?&]intro=muet\b/.test(location.search);
  const borne=(x,a,b)=>x<a?a:x>b?b:x;
  const lisse=(a,b,x)=>{x=borne((x-a)/(b-a),0,1);return x*x*(3-2*x);};
  const entre=(a,b,k)=>a+(b-a)*k;
  const sort3=x=>1-Math.pow(1-borne(x,0,1),3);
  const hasard=s=>function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  const pique=(i,j)=>{let h=Math.imul(i|0,374761393)+Math.imul(j|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;}; /* un hasard FIXE par (i,j) : le scintillement d'une case */

  /* ---- LE CALENDRIER. Les heures de TL sont celles du film ; K les resserre pour qui a déjà fini la leçon. ---- */
  const tuto=!!(SAVE&&SAVE.d&&SAVE.d.tuto),K=tuto?.8:1;
  const BOULE=true; /* (un seul film depuis le 23/10 soir, validé par Léo : « c'est exactement ça ») */
  const TL=(function(k){const T=x=>x*k;return{
    blips:[.30,.544,.766,.959,1.118,1.252,1.349,1.422,1.495,1.556].map(T), /* (gardés : l'ancien code lit blips[0] et blips[9]) */
    plein:T(1.85),
    fondu:T(5.95),noir:T(6.55),slam:T(7.55),casse:T(9.2)};})(K); /* casse : l'instant NOMINAL (le banc) ; la vraie casse est celle du TOUCHER */
  const DUREE_CASSE=1.45; /* secondes d'éclats en vol avant d'ôter le voile */
  const reduit=()=>document.documentElement.getAttribute('data-reduced-motion')==='1'||(typeof REDUCED_MOTION!=='undefined'&&REDUCED_MOTION);

  let W=0,H=0,S=1,ku=1; /* taille logique du voile, échelle du canvas (pixels de l'appareil), unité d'écran (390 px = 1) */
  let pretT=null,tapT=null; /* la boule : l'instant où c'est prêt (elle s'arrête), l'instant de l'appui (elle explose) */
  /* ===== L'INTRO NE COMMENCE QUE QUAND TOUT EST PRÊT (INTRO_APRES, 2026-11-08, Sacha sur le 13 Pro : « l'animation du début a toujours des latences ; rallonge le temps de chargement s'il le faut ») =====
     INTRO_AP (voir soleil-planete.js) : 0 = comme main (le film part dès que la page est calme : `pageCalme`) ; 1 = TÉLÉPHONE : tout le travail du jeu se fait AVANT le film, sous le serpent (étapes, liaison des programmes, chauffe du menu,
     départ d'avance, photos, et la chauffe de l'intro de main : son, boule), le film part seul quand `introPrete` ne manque plus rien, et RIEN ne travaille pendant qu'il joue (window.__introPause) ; 2 = comme 1, le film attend un toucher. */
  const INTRO_AP=INTRO_APRES;
  try{if(window.__ccNote)window.__ccNote('chargement','introapres '+INTRO_AP+' · TEL_NATIF '+(typeof TEL_NATIF!=='undefined'&&TEL_NATIF?1:0)+' · ALLEGE '+(typeof ALLEGE!=='undefined'&&ALLEGE?1:0)+' · Capacitor '+(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform()?1:0));}catch(e){} /* le mode qui tourne, écrit dès le démarrage */
  if(INTRO_AP)window.__guetTient=true; /* la sonde du serpent ne s'arrête pas 10 s après le démarrage du jeu : le chargement qui précède le film est plus long (voir debut-corps.html) */
  /* ===== LE FILM CHARGE LE RESTE (2026-11-15, qualité · lot lancement2, Sacha : « le film d'intro permet de charger le reste, ce qui prend du temps c'est le serpent avant le film ») =====
     Depuis le 8/11 (INTRO_AP = 1) RIEN ne travaillait pendant le film : tout le chargement se payait sous le serpent, départ d'avance compris (la piste de la 1re course : 0,4 à 4 s au banc ×4,
     selon la map tirée), alors que la boule tourne 4,6 s au moins avant d'accepter le toucher. Désormais, sur le chemin du téléphone seulement (INTRO_AP = 1 et le chargement dense : TEL_NATIF / ALLEGE) :
       · le film part dès que tout est prêt SAUF le départ d'avance déjà en route (`introPrete` ne l'attend plus) ; tout ce qui est indécoupable (étapes, liaison, chauffe, tôles, le début du
         départ d'avance) reste AVANT le film, sous le serpent, comme avant ;
       · pendant la boule, AVANT le toucher, le départ d'avance continue par tranches courtes, APRÈS le dessin de chaque image du film : `FILM_MS` ms au plus par image (`?filmtranche=<ms>`),
         et aucune tranche dans une image déjà en retard ;
       · la 2e banque de sons (tardive dans l'app depuis le lot LANCEMENT) : son fichier est lu pendant l'arrêt d'avant-film, ses sons relevés par tranches pendant le film (CCSON.filmDebut / filmTranche, sfx.js ; `?sans=filmbanque`) ;
       · la boule n'est « prête » (le toucher accepté, l'invite affichée) que lorsque le départ d'avance est fini (`filmReste`) ; plafond : 20 s de boule, comme avant ;
       · au toucher, plus aucune tranche : l'explosion joue seule, comme avant. Ce qui resterait (plafond) se finit au menu, comme quand le plafond de 30 s tombait.
     Deux retouches du même lot, mêmes bornes : la chauffe de l'intro (vignettes de la boule) part sans son minuteur de 900 ms (`?sans=filmchauffe`), et le calme exigé avant le film passe de 40 à
     24 images (`?filmcalme=40` = avant). ESSAYÉ puis retiré : `ouvrir()` (le son du jeu) dès la liaison finie — son coût se déplaçait sous le serpent sans rien gagner (banc ×4). `?sans=filmcharge` = le chemin d'avant, exact. L'ordinateur (INTRO_AP = 0) ne passe par aucune de ces lignes. `dbgIntro.film()`. */
  const FILM_CH=(function(){try{return INTRO_AP===1&&DENSE.ok&&!/[?&]sans=[^&]*filmcharge/.test(location.search);}catch(e){return false;}})();
  const FILM_MS=(function(){const m=/[?&]filmtranche=(\d+(?:\.\d+)?)/.exec(location.search);return m?Math.max(.01,Math.min(30,+m[1])):4;})(); /* le budget d'une image de la boule ; 4 ms choisi au banc ×4 (8 ms : des images de 50 ms ; 4 et 6 : aucune au-delà de 33 ms) ; `?filmtranche=0` = un seul pas par image */
  const FILM_NOIR=(function(){const m=/[?&]filmnoir=(\d+(?:\.\d+)?)/.exec(location.search);return m?Math.min(40,+m[1]):DENSE_MS;})(),NOIR_FIN=.66,NOIR_VU=.8; /* le NOIR D'OUVERTURE : jusqu'à 0,7 s le film ne montre que du noir et le serpent (chCl), le 1er point de la boule naît à 0,8 s — les tranches y sont celles du serpent (DENSE_MS), aucune image ne s'y voit */
  const FILM_CALME=(function(){const m=/[?&]filmcalme=(\d+)/.exec(location.search);return m?Math.max(1,Math.min(40,+m[1])):24;})(); /* les images calmes d'affilée exigées avant le film (`pageCalme`) : 24 au lieu de 40 — le temps de l'arrêt INTRO_DRAIN, et les 0,8 premières secondes du film sont noires ; `?filmcalme=40` = avant */
  const FILM_CHAUFFE=FILM_CH&&!/[?&]sans=[^&]*filmchauffe/.test(location.search); /* `?sans=filmchauffe` : la chauffe de l'intro garde son minuteur de 900 ms, le reste du lot inchangé */
  const FILM_BANQUE=!/[?&]sans=[^&]*filmbanque/.test(location.search); /* `?sans=filmbanque` : la 2e banque de sons reste tardive (menu + 1,2 s), le reste du lot inchangé */
  const FILM_GAB=FILM_CH&&!/[?&]sans=[^&]*filmgab/.test(location.search); /* `?sans=filmgab` : la boule ne taille pas les gabarits de la jade (voir filmGab) */
  const FC={repos:0,serp:0,part:0,restait:'',fin:0,pret:0,n:0,ms:0,pire:0,sautees:0,banque:0,k34:0,tap:0,long:0,nN:0,msN:0,kN:0,k34N:0,h:[0,0,0,0,0],gN:0,gMs:0,gFin:0,longs:[]};
  let pretIntro=false,touchRetenu=false,IK={n:0,mx:0,k:0,prev:0,l:[],pn:0,rd:0}; /* tout est-il prêt ; un toucher venu avant ; les images du film : nombre, pire intervalle, > 20 ms, la durée du rendu de l'image d'avant */
  let lance=false,fini=false,casse=false,doux=false,manuel=false,passee=false,ouvert=false,revele=false,RM=false;
  let TOUCH=null,preAC=null,filmMuet=false,tLance=0,latV=0,tCasse=0,raf=0,sonCasseFait=false,t0a=0,iAC=null,SON=null,SK0={x:0,y:0};
  let GAMECV=null,SNAPPIX=null,GLOSS=null,priseFaite=false; /* la photo du jeu et celle de la scène, en gros pixels ; le reflet des lentilles ; la photo est-elle demandée */
  let LOGO=null,MESH=null,SNAP=null,ECL=null,ETC=null,PXC=null,RAY=null,VIG=null;
  const SPR={};

  function tailleEcran(){return[Math.min(sp.clientWidth||1e5,innerWidth||1e5)||390,Math.min(sp.clientHeight||1e5,innerHeight||1e5)||844];}
  /* ===== LE FILM SANS TRAVAIL REFAIT (2026-10-24, passe perf PC : « le démarrage sur ordinateur ») =====
     Le film tourne PENDANT que le jeu se construit dessous : chaque ms qu'il prend par image retarde la construction. Trace du chef (Mac M4, cadre bureau,
     rechargement à chaud, 36 s) : 295 ms de temps propre dans `tailleEcran`, 672 ms dans `dBoule`.
     · LA TAILLE : `boucle` relisait sp.clientWidth/Height + innerWidth/Height à CHAQUE image, une mise en page FORCÉE de toute la page en construction.
       Elle n'est plus relue que si elle a pu changer (ResizeObserver du voile, `resize`) et, par prudence, une fois par seconde (le cas « sans que resize
       nous le dise » reste attrapé, en ≤ 1 s au lieu d'une image).
     · LA BOULE (`dBoule`) : même dessin au bit près, moins de calcul — l'heure d'apparition de chaque point est calculée une fois (plus de 1 040 Math.pow
       par image), la rotation une fois au lieu de deux (une par passe), et les 96 vignettes de « 1 . 6 1 » sont dessinées depuis des ImageBitmap (les mêmes
       pixels, sans la photo de la toile source que Chrome refait à chaque drawImage d'un canvas : ~520 par image).
     · LA CADENCE (`?pci60=0` pour l'ôter seule) : sur un écran de plus de ~110 Hz (MacBook Pro 120 Hz), la boule qui tourne au ralenti (0,5 rad/s, < 1 px par
       image) est redessinée une image d'écran sur deux, soit 60 i/s, jusqu'à l'appui ; chaque image dessinée est celle de son instant, à 60 Hz rien ne change.
     `?pcintro=0` = tout l'ancien comportement. `window.dbgPciIntro` : les compteurs (lectures de taille, images dessinées / sautées, pas d'écran). */
  const PCI_ON=!/[?&]pcintro=0\b/.test(location.search),PCI_60=PCI_ON&&!/[?&]pci60=0\b/.test(location.search);
  const PCI_N={lectures:0,rendus:0,sautees:0,ecranMs:0,pas:1,prepares:0,prepEvitees:0};window.dbgPciIntro=PCI_N;
  let pciSale=true,pciLu=-1e9,pciPrec=0,pciMin=99,pciNm=0,pciDer=-1e9,pciCourts=0;
  if(PCI_ON){try{new ResizeObserver(function(){pciSale=true;}).observe(sp,{box:'border-box'});}catch(e){} addEventListener('resize',function(){pciSale=true;});}
  function pciTaille(now){ /* la taille du voile, relue seulement si elle a pu changer (sinon : celle qu'on a, donc « rien n'a changé ») */
    if(pciSale||!(now-pciLu<1000)){pciSale=false;pciLu=now;PCI_N.lectures++;return tailleEcran();}
    return[W,H];
  }
  function pciSaute(now){ /* true = cette image d'écran garde le dessin de la précédente (écran de ~110 Hz et plus, régulier : une sur deux, jamais moins ; 60, 75, 90, 100 Hz : rien ne change) */
    const d=now-pciPrec;pciPrec=now;if(d>1&&d<9.4){pciCourts++;if(d<pciMin)pciMin=d;} /* un intervalle d'écran rapide (< 9,4 ms : plus de ~106 Hz) */
    if(++pciNm>=60){PCI_N.pas=pciCourts>=40?2:1;PCI_N.ecranMs=pciCourts?+pciMin.toFixed(2):0;pciNm=0;pciMin=99;pciCourts=0;} /* les deux tiers des 60 derniers intervalles : l'écran est rapide ET la page respire (sous la charge, tout est dessiné comme avant) */
    if(PCI_N.pas>1&&now-pciDer<1.5*PCI_N.ecranMs){PCI_N.sautees++;return true;}
    pciDer=now;PCI_N.rendus++;return false;
  }
  /* ===== LE FILM PART TOUT DE SUITE, LE JEU CHARGE DESSOUS (2026-12-25, Sacha : « le temps de chargement de lancement, il est trop long, essaye de le réduire au maximum » — l'app iPhone seulement : VITE.film) =====
     MESURÉ sur l'iPhone 13 Pro (sa boîte noire du 25/12) : l'app déjà lancée une fois, le serpent tient 4,2 s, puis le film (menu à 15,5 s) ; juste après une installation, le serpent tient 20,6 s
     (menu à 32,2 s). Tout se faisait l'un APRÈS l'autre : dessiné par le fil du jeu, le film saccade dès que le jeu travaille (8/11 : « l'animation du début a toujours des latences »), donc il attendait.
     Désormais c'est un Worker qui le dessine (moteur/film-worker.js) : il ne dépend plus du fil du jeu. Il part dès que la page est lue, et le jeu charge DESSOUS exactement comme sous le serpent
     (mêmes étapes, mêmes images cachées, mêmes conditions : `introPrete`). Le menu ne s'ouvre toujours que lié et dessiné en entier.
     · Le toucher répond TOUJOURS (16/12 : « quand tu tapes dessus il se passe rien ») : la planète explose, dès 1 s de film ; si le jeu n'a pas fini, « 1.61 INTERACTIVE » tient avec ses trois carrés
       d'or jusqu'au menu. Qui ne touche pas voit le même film, à la même vitesse.
     · `pretIntro` = le menu est prêt. Avant : le jeu travaille (ni __introCouvre, ni __introPause, ni __ccFilmPart). Après : il se tait comme avant, et ce qui reste du départ d'avance se finit
       à côté du film (`filmDessous`).
     · Worker refusé ou en panne AVANT le film : le chemin d'avant, exact (`filmRepli`). En panne PENDANT le film : le fil du jeu reprend le dessin.
     `?sans=vitefilm` : comme avant. `dbgIntro.film().vite`, `dbgFilmW.etat()`. */
  const FILMV={on:false,main:false,avant:false,t0:0,part:0,pret:0,son:0,repli:''}; /* avant (VITE.avant) : le film est parti de la page, avant ce script */
  try{FILMV.on=FILMW.vite&&FILM_CH&&PCI_ON;}catch(e){}
  /* (2026-11-07, OPTI ULTIME : « étape rendu 326 ms = le 1er dessin du canevas 2D plein écran ») sur TÉLÉPHONE (TEL_NATIF), le film se dessine à 1,5 pixel de canevas par point d'écran au lieu de 2 : 44 % de pixels en moins
     sur le canevas plein écran (iPhone 13 Pro : 585 × 1 266 au lieu de 780 × 1 688). Plafond FIXE (pas « bas puis haut » : changer de taille referait `prepare` — logo, fracture — au milieu du film). `?intros=2` = comme avant, `?intros=N` règle le plafond (banc). */
  const INTRO_S_MAX=(function(){const m=/[?&]intros=([\d.]+)/.exec(location.search);return m?Math.max(.6,+m[1]):(typeof TEL_NATIF!=='undefined'&&TEL_NATIF?1.5:(typeof ALLEGE!=='undefined'&&ALLEGE)?2:3);})(); /* (2026-12-10, passe debug Vercel) l'ordinateur non allégé : plafond 3 (la colonne d'un 1440p voit une densité de 3,03 ; à 2 le film était étiré ×1,5) */
  function mesure(){
    const t=tailleEcran();W=t[0];H=t[1]; /* ce qui se VOIT (la fenêtre du cadre), jamais plus : un voile plus large que la fenêtre décalait tout le dessin (vu le 23/10 : logo énorme, coupé à droite) */
    S=Math.max(.6,Math.min(devicePixelRatio||1,INTRO_S_MAX,Math.sqrt(((typeof TEL_NATIF!=='undefined'&&TEL_NATIF)||(typeof ALLEGE!=='undefined'&&ALLEGE)?2.2e6:3.2e6)/(W*H)))); /* (2026-12-10, passe debug Vercel) le budget du film sur l'ordinateur = celui de sa 3D (3,2 Mpx, PC_PX) ; téléphone et poste allégé : 2,2 Mpx, inchangé */ /* net sur un téléphone, borné en pixels : un grand écran ne coûte pas plus */
    cv.width=Math.round(W*S);cv.height=Math.round(H*S);cv.style.width=W+'px';cv.style.height=H+'px';cv.style.left='0';cv.style.top='0'; /* le dessin et l'écran font EXACTEMENT la même taille */
    ku=Math.max(.75,Math.min(W,H)/390);
    try{if(window.__ccSondeCrea)window.__ccSondeCrea('#toile S='+S.toFixed(2)+' '+cv.width+'x'+cv.height+' cap '+INTRO_S_MAX,performance.now(),0);}catch(e){} /* (2026-11-07) la sonde du serpent note la taille réelle de la toile du film (le plafond a-t-il agi ?) */
  }

  /* ---- LES PETITS OUTILS DE DESSIN ---- */
  function lueur(r,v,b){const n=128,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),d=x.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);
    d.addColorStop(0,'rgba('+r+','+v+','+b+',1)');d.addColorStop(.22,'rgba('+r+','+v+','+b+',.5)');d.addColorStop(.55,'rgba('+r+','+v+','+b+',.14)');d.addColorStop(1,'rgba('+r+','+v+','+b+',0)');
    x.fillStyle=d;x.fillRect(0,0,n,n);return c;}
  function halo(c,s,x,y,rx,ry,a){if(a<=.004)return;c.globalAlpha=a;c.drawImage(s,x-rx,y-ry,2*rx,2*ry);} /* une lueur douce, étirable en ellipse (à poser en `lighter`) */
  function silhouette(src,couleur){const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const x=c.getContext('2d');x.drawImage(src,0,0);x.globalCompositeOperation='source-in';x.fillStyle=couleur;x.fillRect(0,0,c.width,c.height);return c;}
  function faitRessources(){
    SPR.bl=lueur(255,255,255);SPR.or=lueur(255,190,80);SPR.ch=lueur(255,238,196);
    {const c2=document.createElement('canvas');c2.width=c2.height=64;const x=c2.getContext('2d'),d=x.createLinearGradient(0,0,64,64);d.addColorStop(0,'rgba(255,255,255,.65)');d.addColorStop(.5,'rgba(255,255,255,0)');d.addColorStop(1,'rgba(255,255,255,.18)');x.fillStyle=d;x.fillRect(0,0,64,64);GLOSS=c2;} /* le reflet d'une lentille */
    {const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),d=x.createRadialGradient(48,48,20,48,48,70);d.addColorStop(0,'rgba(0,0,0,0)');d.addColorStop(1,'rgba(0,0,0,.62)');x.fillStyle=d;x.fillRect(0,0,96,96);VIG=c;}
    {const n=512,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),R=hasard(11);x.translate(n/2,n/2);x.globalCompositeOperation='lighter'; /* les rayons : dix-huit coins de lumière, une seule fois */
      for(let i=0;i<18;i++){const a=i*Math.PI*2/18+(R()-.5)*.25,w=.05+R()*.07,len=n/2*(.7+R()*.3),d=x.createRadialGradient(0,0,0,0,0,len);
        d.addColorStop(0,'rgba(255,225,150,.55)');d.addColorStop(.5,'rgba(255,190,80,.16)');d.addColorStop(1,'rgba(255,170,60,0)');
        x.fillStyle=d;x.beginPath();x.moveTo(0,0);x.arc(0,0,len,a-w,a+w);x.closePath();x.fill();}
      RAY=c;}
  }

  /* ---- LES LABELS : CINQ MANIÈRES D'ÉCRIRE « 1.61 » (2026-10-22, Léo : « regarde en ligne une série d'intro luxueuse ou hype minimaliste de truc très connu avec des designers identitaires de renom, et propose plusieurs 1.61 »).
     Ce que disent les cas lus : Pentagram pour MTV World (des logos en formes d'onde, étirées sur les battements, en noir et blanc), Netflix (un zoom sur le N qui ouvre un spectre, fond noir, le son en deux notes),
     Wolff Olins (une identité née du mouvement), FIFA 2026 (32 carrés en orbite qui se verrouillent), PlayStation (le son posé sur un logo animé déjà fini) : le mouvement sort de l'identité, une seule action majeure à la fois,
     la version muette tient déjà seule, le son tombe quand le logo se fige, la fin est figée et lisible. Et le nom du studio EST le nombre d'or (φ ≈ 1,618).
     ?label=neon · or · poussiere · luxe · hype ; ?label=demo les enchaîne en boucle (un toucher pour jouer le jeu). Tous partagent le même calendrier (`TL`) et le même son. ---- */
  const PENTE=.194; /* tan(11°) : la pente du logo de l'accueil */
  const LAB_ID='boule',DEMO=false;
  const ORDRE_LABELS=['feu','poussiere','luxe','hype','neon'],NOMS_LABELS={feu:"FEU D'ARTIFICE",poussiere:'POUSSIERE',luxe:'LUXE',hype:'HYPE',neon:'NEON'}; /* l'ordre de la démo, les noms à l'écran (la police pixel n'a pas d'accents) */
  const ETS={}; /* les données de chaque label, calculées à la taille de l'écran */
  function bez(p0,p1,p2,p3,n){const o=[];for(let i=0;i<=n;i++){const t=i/n,u=1-t;o.push({x:u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],y:u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]});}return o;}
  function lig(p0,p1,n){const o=[];for(let i=0;i<=n;i++){const t=i/n;o.push({x:p0[0]+(p1[0]-p0[0])*t,y:p0[1]+(p1[1]-p0[1])*t});}return o;}
  function ell(cx,cy,rx,ry,a0,a1,n){const o=[];for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;o.push({x:cx+Math.cos(a)*rx,y:cy+Math.sin(a)*ry});}return o;}
  /* (2026-11-05, jury HYG-12) glyphes : fonction jamais appelée, retirée */
  function morceau(sg,a,b,P,h,sw){ /* le bout de tracé entre les fractions a et b de sa longueur, en pixels : un Path2D, son point d'arrivée, deux jeux de taches de lumière (serrées, larges) et des points serrés avec leur normale (pour les grains) */
    const pl=sg.pl,cum=sg.cum,d0=a*sg.L,d1=b*sg.L,p=new Path2D();
    const pt=function(d){let i=0;while(i<cum.length-2&&cum[i+1]<d)i++;const k=(d-cum[i])/Math.max(1e-9,cum[i+1]-cum[i]);return P(pl[i].x+(pl[i+1].x-pl[i].x)*k,pl[i].y+(pl[i+1].y-pl[i].y)*k);};
    let q=pt(d0);p.moveTo(q[0],q[1]);
    for(let i=1;i<pl.length-1;i++)if(cum[i]>d0&&cum[i]<d1){q=P(pl[i].x,pl[i].y);p.lineTo(q[0],q[1]);}
    q=pt(d1);p.lineTo(q[0],q[1]);
    const tache=function(pas,avecN){const o=[],n=Math.max(1,Math.ceil((d1-d0)*h/pas));for(let i=0;i<=n;i++){const d=d0+(d1-d0)*i/n,r=pt(d);o.push(r[0],r[1]);
      if(avecN){const r2=pt(Math.min(sg.L,d+.004)),r1=pt(Math.max(0,d-.004)),tx=r2[0]-r1[0],ty=r2[1]-r1[1],l=Math.hypot(tx,ty)||1;o.push(-ty/l,tx/l);}}return o;};
    return{p:p,x:q[0],y:q[1],k:1,m:1,len:(d1-d0)*h,s1:tache(sw*h*.7),s2:tache(sw*h*1.6),ech:tache(2.4,true)};
  }
  function etoile(c,x,y,r,a){ /* une étoile à quatre branches effilées */
    const v=r*.62,q=r*.07;c.globalAlpha=a;c.fillStyle='#fff';c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x-q,y-q,x,y-v);c.quadraticCurveTo(x+q,y-q,x+r,y);c.quadraticCurveTo(x+q,y+q,x,y+v);c.quadraticCurveTo(x-q,y+q,x-r,y);c.fill();
  }
  /* (2026-11-05, jury HYG-12) allumage : fonction jamais appelée, retirée */

  /* ---- 1. NÉON : le tube blanc que les blips allument morceau après morceau, dans le sens de l'écriture ---- */

  /* ---- 2. FEU D'ARTIFICE EN PIXELS (2026-10-22, Léo : « garde la rotation circulaire… au lieu d'un fil banal, un feu d'artifice qui suit le mouvement, un jaillissement de petits pixels minuscules colorés ; à la fin
     du mouvement ça explose et ça donne 1.61 en pixels ; puis les petits cubes se déconstruisent et tombent petit à petit, et ça laisse apparaître le gros logo CASH CAR qui explose » · puis : « le début de la spirale un tout petit
     peu plus lent, 1.61 plus petit, des pixels plus nobles, moins jouet »).
     DEUX têtes descendent en spirale d'or vers le centre (à chaque quart de tour le rayon est divisé par φ), comme avant ; mais plus de trait : elles SEMENT des étincelles (de petits carrés, snappés sur une grille de pixels,
     aux teintes douces : blanc chaud, or, glace, corail, lavande) qui jaillissent et retombent, et chaque blip fait éclater un cercle d'étincelles sur chaque tête. Au coup final le centre EXPLOSE : des centaines de cubes minuscules,
     d'un or champagne, partent du centre en arc et se posent en « 1.61 » (un trait fin, en pixels : 3 × 3 cubes par pixel) ; ils tiennent un instant, puis tombent un à un (au fondu, en silence) ; puis le noir, puis CASH CAR.
     Tout est une fonction de `t` (étincelles et cubes tirés d'avance), une poignée de carrés par image. ---- */
  const PHI=1.6180339887,PAL_FEU=['#fff1cf','#f4d27c','#e3a93c','#ffffff','#8fd4ff','#ff9f8a','#b79cff']; /* blanc chaud, or pâle, or, blanc, glace, corail, lavande */
  const MOTIFS={'1':['..#..','.##..','#.#..','..#..','..#..','..#..','..#..','..#..','.###.'],'.':['#'],'6':['..##.','.#...','#....','#....','####.','#...#','#...#','#...#','.###.']}; /* « 1.61 » en pixels, au trait d'un pixel */

  /* ---- 3. POUSSIÈRE : des milliers de grains de lumière affluent et se posent au rythme des blips ; au coup final ils se figent en trait plein ; au fondu le nombre repart en poussière ---- */

  /* ---- 4. LUXE : un trait fin, droit, très espacé ; un fil de lumière avance d'un cran à chaque blip et laisse le nombre derrière lui ; au coup final un reflet le traverse, un filet se tire dessous ---- */

  /* ---- 5. HYPE : des chiffres lourds, penchés ; à chaque blip une COUPE sèche sur un autre morceau du nombre, de plus en plus large (écho, tranches décalées, traits de vitesse) ; au coup final l'image se pose en grand avec un éclair ---- */

  /* ---- 6-8. LES TROIS FILMS MOTEUR (2026-10-23, Léo : « refonte de toute l'intro du studio : luxe et cinéma, ~8 s, un toucher la saute, plus de wahou, plus cohérent avec le jeu, le son du moteur » ; « fais les trois »).
     `?label=caisse|pluie|route`. Même fin que les autres (le nombre en cubes d'or, le coup final, le fondu, le noir, CASH CAR), mais une montée de ~5 s sous un moteur qui prend des tours (trois changements de vitesse), coupée net par un freinage :
     CAISSE (des passages éclair d'une caisse dorée sur un filet d'or, puis elle freine en dévoilant « 1.61 » à mesure que ses phares passent), PLUIE (des pièces et des billets d'or tombent et s'empilent en « 1.61 », du bas vers le haut),
     ROUTE (la route suspendue file vers l'horizon, les étoiles s'étirent, la vitesse monte ; au freinage « 1.61 » se lève de l'horizon dans le ciel). ---- */

  /* 6. CAISSE */

  /* 7. PLUIE */

  /* 8. ROUTE */

  /* 9. SPHÈRE (2026-10-23, Léo : « l'effet éclaboussure étincelle artifice qui fait la courbe φ, explose et laisse paraître 1.61 en sphère, écrit en masse pour former une boule qui tourne sur elle-même, se désintègre, et toutes les lettres tombent, effet terre qui s'écroule ; puis CASH CAR surgit de l'ombre, zoom, et boom : ça explose en écran ciel »).
     Le feu d'artifice en spirale (dLabFeu, sans son nombre en cubes), puis les caractères « 1 . 6 1 » en masse jaillissent du centre et se posent en sphère (spirale de Fibonacci) qui tourne, penchée ; elle tremble, puis lâche : le bas d'abord, tout choit. */
  /* LA BOULE EST LA SUITE DU NOMBRE D'OR (2026-11-02, Léo : « ça ne va plus être que 1.61, la boule : la boule, c'est la suite du chiffre d'or ; ensuite, il y aura 1.61 PRESENTS ») : au lieu de « 1 . 6 1 » répété, chaque point de la sphère porte
     le chiffre suivant de φ = 1,6180339887498948… (560 signes, plus qu'aucune taille d'écran n'en demande), dans l'ordre de la spirale de Fibonacci qui dessine la boule : de la tête à la base, la boule s'écrit. */
  const PHI_CH="1.618033988749894848204586834365638117720309179805762862135448622705260462818902449707207204189391137484754088075386891752126633862223536931793180060766726354433389086595939582905638322661319928290267880675208766892501711696207032221043216269548626296313614438149758701220340805887954454749246185695364864449241044320771344947049565846788509874339442212544877066478091588460749988712400765217057517978834166256249407589069704000281210427621771117778053153171410117046665991466979873176135600670874807101317952368942752194843530567830022878569978297783478458782";
  const GLYPHES='0123456789.';
  /* ===== LA BOULE NAÎT DU PÔLE, AU RYTHME DE FIBONACCI (2026-11-16, Sacha : « retravaille l'animation du début avec la Terre : que les chiffres apparaissent du haut de la sphère et se génèrent en suivant la suite de Fibonacci ») =====
     Les chiffres de la boule sont ceux de la suite de Fibonacci mis bout à bout (1 1 2 3 5 8 13 21 34 55 89 144…, dont le rapport de deux voisins tend vers φ = 1,618…), écrits dans l'ordre de la spirale qui dessine la boule, en partant du pôle du HAUT de l'écran.
     Chaque chiffre naît à ce pôle et glisse le long de son méridien jusqu'à sa place. Ils sortent par paquets de 1, 1, 2, 3, 5, 8, 13, 21… (un paquet par battement, chacun en vague) : la boule pousse comme la suite, de plus en plus vite.
     Rien d'autre ne change (couleurs, lumière, pouls, explosion à l'appui). `?boule=ancien` : la boule d'avant (les chiffres de φ, construite de l'équateur, jaillie du centre). */
  const BOULE_ANCIEN=/[?&]boule=ancien\b/.test(location.search);
  const FIB_CH=(function(){ /* « 1123581321345589144233377… » : addition en chaînes (les termes dépassent vite les entiers exacts) */
    const ad=function(x,y){let r='',c=0;for(let i=x.length-1,j=y.length-1;i>=0||j>=0||c;i--,j--){const v=(i>=0?+x[i]:0)+(j>=0?+y[j]:0)+c;r=(v%10)+r;c=v>9?1:0;}return r;};
    let a='0',b='1',s='';while(s.length<600){s+=b;const c=ad(a,b);a=b;b=c;}return s;
  })();
  const FIB_GLISSE=1.3,FIB_DUREE=4.4; /* le temps qu'un chiffre met à glisser du pôle à sa place ; l'écart entre le premier et le dernier paquet (2026-11-16, Sacha : « plus lente » : 0,8 et 2,8 s avant) */
  /* ===== LA PLANÈTE ENTIÈRE AU PIVOT (2026-11-17, Sacha, build 119 : « l'animation de la planète bug toujours quand on passe du mode horizontal au mode vertical : il y a un temps où la planète est à moitié coupée ») =====
     La CAUSE : la place de la boule (centre, rayon, taille des chiffres) était calculée UNE fois, dans sa géométrie (`geoLabSphere`, gardée dans ETS.boule). Au pivot, la toile passait
     tout de suite à la nouvelle taille (LE PIVOT DE L'INTRO, 13/11), mais la boule restait dessinée à son ANCIENNE place jusqu'à ce que la préparation étalée refasse sa géométrie
     (2e tâche, et 660 vignettes refaites puis reconverties en ImageBitmap) : couché, le centre d'avant (195, 388) tombait au ras du bas d'un écran haut de 390 → la moitié du bas coupée ;
     debout, le centre d'avant (422, 195) sortait à droite d'un écran large de 390. Désormais `dBoule` replace la boule à CHAQUE image où la taille a changé (quatre nombres, même formule
     que `geoLabSphere`) et la géométrie n'est plus refaite au pivot quand seul le cadre change (même nombre de points) : la boule reste entière et centrée dès la première image à la
     nouvelle taille, sans le coût de 660 vignettes refaites. Et le sens de l'écran est relu à chaque image (une requête média, sans mise en page forcée) : s'il change, la taille est relue tout de suite, même si WKWebView
     livre `resize` et le ResizeObserver en retard. Le Worker du film (`?plus=filmworker`) reçoit la même règle (constante BOULE_PLACE, dBoule copiée). `?sans=pivotplanete` = avant. */
  const BOULE_PLACE=!/[?&]sans=[^&]*pivotplanete/.test(location.search);
  const MQ_COUCHE=(function(){try{return BOULE_PLACE&&window.matchMedia?matchMedia('(orientation: landscape)'):null;}catch(e){return null;}})(); /* le sens de l'écran, lu sans mise en page forcée */
  let mqCouche=MQ_COUCHE?MQ_COUCHE.matches:false; /* le dernier sens vu (une relecture par CHANGEMENT, jamais à chaque image : le cadre téléphone de l'ordinateur reste plus étroit que sa fenêtre couchée) */
  function bouleNb(){return Math.round(Math.max(260,Math.min(520,W*H/420)));} /* le nombre de points de la boule pour cette taille (le même que `geoLabSphere`) */
  function etiquettes(){const ids=DEMO?ORDRE_LABELS:[LABELS[LAB_ID]?LAB_ID:'neon'];for(const k of ids){if(BOULE_PLACE&&k==='boule'&&ETS.boule&&ETS.boule.n===bouleNb())continue; /* la boule se replace seule (dBoule) : rien à refaire */ETS[k]=LABELS[k].geo();}}
  const BOULE_PRET_T=BOULE_ANCIEN?4.6:.8+FIB_DUREE*1.1+FIB_GLISSE; /* la boule n'est prête au toucher (et le grave du chargement ne finit de monter) qu'une fois écrite : ≈ 6,9 s, 4,6 s avant */
  function bouleDepart(n){ /* l'heure de départ de chaque point : r = son rang depuis le pôle du haut ; son paquet j (tailles de Fibonacci), puis sa place dans le paquet */
    let J=0;{let x=1,y=1,s=0;while(s<n){s+=x;const z=x+y;x=y;y=z;J++;}}
    const pas=FIB_DUREE/Math.max(1,J-1),T=new Float32Array(n);
    let a=1,b=1,c0=0,j=0;
    for(let r=0;r<n;r++){if(r>=c0+a){c0+=a;const c=a+b;a=b;b=c;j++;}T[n-1-r]=.8+j*pas+((r-c0)/a)*pas*.85;}
    return T;
  }
  /* LES COULEURS FORMENT UNE PLANÈTE, ET TOURNENT AUTOUR DE SES TONS (2026-11-02, Léo : « les couleurs forment la couleur du globe, on reconnaît une planète ; encore un peu abstrait : que ça tourne vraiment autour des tons de la planète ») :
     la couleur d'un chiffre ne dépend pas de sa valeur mais de SA ZONE sur la sphère : un bruit de valeur à basse fréquence (PLANETE_BRUIT) sépare des océans profonds, des côtes, des terres (forêts ou déserts), des glaces aux pôles, et des nuages qui passent par-dessus ;
     la sphère tourne, les continents défilent. Une seule planète, la TERRE : chaque zone ONDULE autour de son ton (le bleu de l'océan va du marine à l'azur, la forêt du vert franc au vert-jaune…), chacune à son rythme, comme la lumière sur l'eau : la planète change
     de couleur sans jamais cesser d'en être une. NPAS pas par tour (2,2 pas par seconde : 5,5 s), une onde fermée : le dernier pas rejoint le premier. Le pouls (rayon, lueur) est celui de dBoule, inchangé. */
  /* LA TERRE, SES TEINTES FIXES ET SA LUMIÈRE (2026-11-02, Léo : « retire les blancs et les marrons en trop ; amplifie la lueur et les nuances de bleu et de vert qui tirent vers le jaune, l'effet Terre ; pendant que la planète tourne et que je la manipule, ne change pas les couleurs :
     fais varier l'éclat, l'ombre et le contraste de chaque teinte selon l'angle ») : plus d'onde de couleurs, plus de glaces ni de nuages blancs, plus de déserts bruns. Chaque zone a UNE teinte qui ne bouge jamais ; seule sa clarté (et un peu sa saturation) suit l'angle
     de la surface à une lumière fixe, en haut à gauche : NLUM paliers, de l'ombre profonde à l'éclat. Chaque teinte a son propre contraste (gamma) et son propre éclat : l'océan est profond et brille en miroir, les terres jaunes restent claires dans l'ombre (un jaune sombre vire au brun). */
  const NLUM=10;
  const ZONES=[ /* [teinte, saturation d'ombre %, saturation d'éclat %, clarté d'ombre %, clarté d'éclat %, gamma (contraste)] */
    [224,96,90,9,50,1.5],   /* 0 océan profond : du bleu nuit saturé à l'azur vif, sans blanc */
    [208,98,92,14,54,1.3],  /* 1 azur : mers claires et pôles */
    [176,96,88,15,52,1.2],  /* 2 turquoise : côtes, lagons */
    [128,92,88,12,48,1.35], /* 3 vert franc : forêts, du vert bouteille au vert vif */
    [96,94,90,15,52,1.2],   /* 4 vert-jaune : prairies */
    [76,96,92,24,54,1.05]]; /* 5 vert-jaune doré : terres sèches (un jaune sombre vire au brun : sa teinte reste verte, son ombre reste claire) */
  function couleurPlanete(z,u){ /* la couleur de la zone z au palier de lumière u (0 ombre … NLUM−1 éclat) : sa teinte ne change pas, sa clarté et sa saturation si */
    const Z=ZONES[z],t=Math.pow(u/(NLUM-1),Z[5]);
    return[Z[0],Math.round(Z[1]+(Z[2]-Z[1])*t),Math.round(Z[3]+(Z[4]-Z[3])*t)];
  }
  const PLANETE_BRUIT=(function(){ /* un bruit de valeur en 3D, lisse (courbe en S entre les sommets d'une grille) */
    const h3=function(i,j,k){let h=Math.imul(i|0,374761393)+Math.imul(j|0,668265263)+Math.imul(k|0,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;};
    return function(x,y,z){const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=x-i,v=y-j,w=z-k,su=u*u*(3-2*u),sv=v*v*(3-2*v),sw=w*w*(3-2*w),L=function(a,b,t){return a+(b-a)*t;};
      return L(L(L(h3(i,j,k),h3(i+1,j,k),su),L(h3(i,j+1,k),h3(i+1,j+1,k),su),sv),L(L(h3(i,j,k+1),h3(i+1,j,k+1),su),L(h3(i,j+1,k+1),h3(i+1,j+1,k+1),su),sv),sw);};
  })();
  function vignettePeint(cc,z,gi,st){ /* (2026-12-25, sorti de geoLabSphere tel quel : le Worker du film l'appelle aussi) une vignette de la boule : le signe `gi`, dans la teinte de la zone `z`, au palier de lumière `st` */
    const c=couleurPlanete(z,st);cc.width=48;cc.height=64;const x=cc.getContext('2d'),d=x.createLinearGradient(0,8,0,56);
    d.addColorStop(0,'hsl('+c[0]+','+c[1]+'%,'+Math.min(70,c[2]+14)+'%)');d.addColorStop(1,'hsl('+c[0]+','+c[1]+'%,'+c[2]+'%)');
    x.font='44px "Press Start 2P",monospace';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=4;x.strokeStyle='hsl('+c[0]+','+c[1]+'%,'+Math.max(4,Math.round(c[2]*.35))+'%)';x.save();x.globalAlpha=.55;x.fillStyle=x.strokeStyle;x.strokeText(GLYPHES[gi],26,37);x.fillText(GLYPHES[gi],26,37);x.restore(); /* l'ombre portée, vers le bas à droite : le chiffre se détache */
    x.strokeText(GLYPHES[gi],24,34);x.fillStyle=d;x.fillText(GLYPHES[gi],24,34);
    x.globalCompositeOperation='source-atop';{const sh=x.createLinearGradient(6,8,34,50);sh.addColorStop(0,'rgba(255,255,255,.55)');sh.addColorStop(.38,'rgba(255,255,255,.08)');sh.addColorStop(.62,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.38)');x.fillStyle=sh;x.fillRect(0,0,48,64);} /* le reflet en haut à gauche et l'ombre en bas à droite, dans le chiffre : du volume, comme un métal poli */
    x.globalCompositeOperation='source-over'; /* contour sombre de la teinte : le chiffre a du corps et de la forme (comme les dorés) */
  }
  function geoLabSphere(){
    const land=W>H*1.15,R=Math.min(W*.24,H*(land?.27:.19)),cx=W/2,cy=H*(land?.5:.46),n=Math.round(Math.max(260,Math.min(520,W*H/420))),Rn=hasard(161),ga=Math.PI*(3-Math.sqrt(5));
    const F=()=>new Float32Array(n),px=F(),py=F(),pz=F(),dl=F(),tf=F(),fx=F(),gk=new Uint8Array(n);
    for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),th=i*ga;px[i]=r*Math.cos(th);py[i]=y;pz[i]=r*Math.sin(th);dl[i]=Rn()*.4;gk[i]=GLYPHES.indexOf(BOULE_ANCIEN?PHI_CH[i%PHI_CH.length]:FIB_CH[(n-1-i)%FIB_CH.length]); /* (2026-11-16) i = n−1 est le pôle du haut de l'écran (y vers le bas) : la suite commence là */
      tf[i]=TL.fondu-.95+(1-(y+1)/2)*.4+Rn()*.18;fx[i]=(Rn()-.5)*120*ku;}
    const nv=new Float32Array(n),nd=new Float32Array(n),nn=new Float32Array(n); /* les zones : trois bruits posés sur la sphère. nv : les continents (les 38 % les plus hauts sont des terres, les 12 % d'après des côtes, le reste de l'océan) ; nd : forêt ou désert ; nn : les nuages (étirés en bandes) */
    for(let i=0;i<n;i++){nv[i]=PLANETE_BRUIT(px[i]*1.15+4.1,py[i]*1.15+1.7,pz[i]*1.15+9.3)*.72+PLANETE_BRUIT(px[i]*2.5+8.2,py[i]*2.5+2.9,pz[i]*2.5+5.5)*.28;
      nd[i]=PLANETE_BRUIT(px[i]*1.9+13.7,py[i]*1.9+6.3,pz[i]*1.9+2.1);nn[i]=PLANETE_BRUIT(px[i]*2.3+21.4,py[i]*3.9+9.1,pz[i]*2.3+17.8);}
    const tri=Float32Array.from(nv).sort(),sTerre=tri[Math.floor(n*.62)],sCote=tri[Math.floor(n*.5)],sNuage=Float32Array.from(nn).sort()[Math.floor(n*.86)]; /* nn ne sert plus qu'à nuancer l'océan */
    for(let i=0;i<n;i++){const ay=Math.abs(py[i]);
      const z=ay>.89-.06*(nv[i]-.5)?1:nv[i]>=sTerre?(nd[i]>.62&&ay<.62?5:nd[i]>.38?4:3):nv[i]>=sCote?2:nn[i]>=sNuage?1:0; /* pôles en azur (plus de glace blanche), terres (forêt, prairie, terre dorée), côtes turquoise, océan (avec des plaques d'azur à la place des nuages) */
      gk[i]+=z*GLYPHES.length;} /* gk : zone × 11 + signe */
    const sprH=[]; /* la boule : NLUM paliers de lumière par signe et par zone, une teinte fixe par zone */
    for(let k9=0;k9<ZONES.length*GLYPHES.length;k9++)sprH.push([]);
    let sk=0;const spr1=function(){const z=Math.floor(sk/GLYPHES.length),gi=sk%GLYPHES.length,Lg=sprH[sk++]; /* (2026-12-15, lot B) les vignettes d'UN signe d'une zone (ses NLUM paliers) — le même ordre qu'avant, voir sprFait plus bas */
      for(let st=0;st<NLUM;st++){const cc=document.createElement('canvas');vignettePeint(cc,z,gi,st);Lg.push(cc);}};
    const th=F(),ca=F(),sa=F(); /* (2026-11-16) pour la glissade depuis le pôle du haut (0,−1,0) : l'angle au pôle de chaque point et la direction de son méridien */
    for(let i=0;i<n;i++){const r=Math.sqrt(Math.max(1e-9,1-py[i]*py[i]));th[i]=Math.acos(borne(-py[i],-1,1));ca[i]=px[i]/r;sa[i]=pz[i]/r;}
    const E9={W:W,H:H,sprH:sprH,R:R,cx:cx,cy:cy,n:n,px:px,py:py,pz:pz,dl:dl,tf:tf,fx:fx,gk:gk,spr:[],gs:Math.max(9*ku,R*.2),th:th,ca:ca,sa:sa,t0:BOULE_ANCIEN?null:bouleDepart(n)};
    /* (2026-12-15, retour-iphone-fable, lot B) LES 660 VIGNETTES PAR PAQUETS. `sprFait(ms)` en dessine pendant `ms` millisecondes et rend vrai quand tout y est (puis s'efface : sprFait = null).
       D'un trait par défaut (comme avant) ; la chauffe étalée du téléphone (chauffeEtalee) pose `geoEtale` et les mène tâche après tâche. Tout lecteur des vignettes finit d'abord (bouleInit, dBoule). */
    E9.sprFait=function(ms){const t0=performance.now();while(sk<sprH.length&&performance.now()-t0<ms)spr1();if(sk<sprH.length)return false;E9.sprFait=null;return true;};
    if(!geoEtale)E9.sprFait(1e9);
    return E9;
  }
  /* 10. BOULE (2026-10-23 soir) : seulement la sphère de « 1.61 » ; elle tourne lentement tant que ça charge, s'arrête quand c'est prêt ; l'appui la fait exploser en CASH CAR (dActe3), puis le voile fond vers le jeu. */
  let pasSon=-1;
  const GLISSE_ANCIEN=/[?&]glisse=ancien\b/.test(location.search);
  let bYaw=0,bPit=0,bVy=0,bVp=0,bDown=false,bMove=0,bLx=0,bLy=0,bLt=0,bTP=null,bGlisse=false; /* la boule se tourne au doigt : angle et pente ajoutés, vitesse (inertie), le doigt est-il posé, la distance parcourue, un glissement vient-il d'avoir lieu */
  function boulePointeur(){
    if(!BOULE)return;
    sp.style.touchAction='none';
    sp.addEventListener('pointerdown',function(ev){
      bDown=true;bMove=0;bLx=ev.clientX;bLy=ev.clientY;bLt=performance.now();bVy=0;bVp=0;
      sonDuGeste(); /* (2026-12-10, passe debug Vercel) le contexte du film parti muet naît ici, dans le geste */
      try{if(SON&&filmMuet&&iAC&&!SON.dr){ /* le film partait muet : ce premier geste libère le son, la suite sonne */
        acReveil(iAC);filmMuet=false;SON.suite();SON.charge(iAC.currentTime+.05,(performance.now()-tLance)/1000-latV,pretT!==null);}}catch(x){}
    },true);
    addEventListener('pointermove',function(ev){
      if(!bDown)return;
      const dx=ev.clientX-bLx,dy=ev.clientY-bLy,now=performance.now(),dtt=Math.max(.008,(now-bLt)/1000);
      bMove+=Math.abs(dx)+Math.abs(dy);bYaw+=dx*.012;bPit=borne(bPit+dy*.008,-1.1,1.1);bVy=borne(dx*.012/dtt,-8,8);bVp=borne(dy*.008/dtt,-5,5);bLx=ev.clientX;bLy=ev.clientY;bLt=now;
    });
    const lache=function(){if(!bDown)return;bDown=false;if(bMove>(GLISSE_ANCIEN?12:32)){bGlisse=true; /* (2026-11-05, Opus : jury DIR-45) un doigt qui TOUCHE bouge de quelques pixels : à 12 px, 3 touchers sur 4 passaient pour un glissement (le film ne partait pas) ; 32 px — `?glisse=ancien` : 12 */setTimeout(function(){bGlisse=false;},400);}if(performance.now()-bLt>120){bVy=0;bVp=0;}};
    addEventListener('pointerup',lache);addEventListener('pointercancel',lache);
  }
  /* LA GRAINE (2026-11-02, Léo : « l'écran noir au début donne l'impression que ça bug ; trouve un truc à mettre pendant le chargement ») : un point d'or au centre de la future boule, qui respire, et des ondes
     qui s'en écartent comme un sonar. C'est de LUI que la boule naît (elle se construit du milieu). Dessiné dès l'attente, avant que le film parte (`attente`), puis jusqu'à ce que les premiers points de la boule
     l'éteignent (`rendu`) : il ne dépend que de l'heure réelle, donc il continue sans à-coup à travers le départ du film. « Réduire les animations » : un point fixe, sans ondes. */
  /* (2026-11-05, jury HYG-12) dGraine : fonction jamais appelée, retirée */
  function crea(nom,f){const a=performance.now();try{return f();}finally{try{if(window.__ccSondeCrea)window.__ccSondeCrea(nom,a,performance.now()-a);}catch(_){}}} /* (2026-11-07, OPTI ULTIME) chronomètre une création pour la sonde du serpent (debut-corps.html) : transparent */
  function chCl(a){ /* l'anneau de chargement du HTML (spCharge) : visible jusqu'à ce que les premiers points de la boule se dessinent, puis il fond et disparaît (Léo, 02/11) */
    const el=chCl.el===undefined?(chCl.el=document.getElementById('spCharge')):chCl.el;if(!el||chCl.fini)return;
    if(window.__serpentNatif&&a<.999&&!chCl.nat){chCl.nat=1;try{window.Capacitor.Plugins.SerpentNatif.fondu({duree:.5});}catch(_){}} /* (2026-11-06) le serpent d'iOS fond à son tour (voir debut-corps.html) */
    if(a<=.004){chCl.fini=1;el.remove();return;}el.style.opacity=a;
  }
  /* (16/12 après-midi, v1779 — Sacha sur l'iPhone : « le lancement c'est un écran noir et il y a plus le serpent ») LE SERPENT REVIENT AVEC L'APP. La boîte noire
     du téléphone : le lancement de 12:55 est passé en arrière-plan à 1,7 s et y est resté 201 s ; le filet natif (JeuViewController.swift, SerpentVue : 120 s
     d'horloge, temps caché compris) avait retiré le serpent, et le retour dans l'app a montré 13 s de NOIR avant le film. Au retour au premier plan, tant que le film
     n'est pas parti et que la page n'a pas elle-même fondu le serpent, on le redemande (`SerpentNatif.montre` = remontre : sans effet s'il est encore là, et il
     reprend un filet neuf de 120 s). `?sans=serpentretour` : comme avant. */
  if(window.__serpentNatif&&!/[?&]sans=[^&]*serpentretour/.test(location.search))document.addEventListener('visibilitychange',function(){
    if(document.hidden||chCl.nat||chCl.fini||window.__ccFilmPart)return;
    try{const P=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.SerpentNatif;if(P&&P.montre){const pm=P.montre();if(pm&&pm.catch)pm.catch(function(){});}}catch(_){}
  });
  function attente(){ /* avant le départ du film (page en chargement, police, fenêtre) : du noir, et la graine qui respire */
    if(!W||!H)return;
    g.setTransform(S,0,0,S,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,W,H);
  }
  function bouleT0(e){const T0=new Float64Array(e.n);for(let i=0;i<e.n;i++)T0[i]=e.t0?e.t0[i]:.8+Math.pow(Math.abs(e.py[i]),.9)*3.2;return T0;} /* l'heure de départ de chaque point de la boule */
  function bouleInit(e){ /* (2026-11-08) sorti de dBoule pour pouvoir être fait AVANT le film (voir bouleChauffe) : les tableaux de la boule et ses vignettes en ImageBitmap */
    if(e.sprFait)e.sprFait(1e9); /* (2026-12-15, lot B) des vignettes encore à dessiner (la chauffe étalée n'a pas fini) : d'un trait, maintenant */
    e.pciT0=bouleT0(e);e.pciQ=new Float64Array(e.n*4);e.pciZ=new Int8Array(e.n);e.pciL=new Uint8Array(e.n);e.pciP=[];
    if(typeof createImageBitmap==='function')e.sprH.forEach(function(L,ci){L.forEach(function(cc,st){if(typeof ImageBitmap==='function'&&cc instanceof ImageBitmap)return; /* (2026-12-15, lot B) déjà convertie par la chauffe étalée */try{e.pciP.push(createImageBitmap(cc).then(function(b){if(e.sprH[ci][st]===cc)e.sprH[ci][st]=b;},function(){}));}catch(x){}});});
  }
  function bouleInitEtale(e,fin){ /* (2026-12-15, lot B) la même chose, les 660 conversions en ImageBitmap par tâches de CHAUFFE_MS. RIEN n'est posé sur la boule avant la fin (pciT0, pciP) :
       le film-ouvrier (film-worker.js, `attend`) démarre dès qu'il les voit, et il lui faut TOUTES les vignettes converties. Le film parti entre-temps, ou la boule initialisée par un
       autre chemin (dBoule) : bouleInit d'un trait, comme avant. */
    if(e.sprFait)e.sprFait(1e9);
    if(typeof createImageBitmap!=='function'){bouleInit(e);fin();return;}
    const P=[];let ci=0,st=0;
    const pas=function(){
      if(e.pciT0){fin();return;}
      if(lance||fini||casse){bouleInit(e);fin();return;}
      const t0=performance.now();
      while(ci<e.sprH.length&&performance.now()-t0<CHAUFFE_MS){const L9=e.sprH[ci];if(st>=L9.length){ci++;st=0;continue;}const c9=ci,s9=st++,cc=L9[s9];
        try{P.push(createImageBitmap(cc).then(function(b){if(e.sprH[c9][s9]===cc)e.sprH[c9][s9]=b;},function(){}));}catch(x){}}
      if(ci<e.sprH.length){setTimeout(pas,0);return;}
      const T0=bouleT0(e);
      e.pciQ=new Float64Array(e.n*4);e.pciZ=new Int8Array(e.n);e.pciL=new Uint8Array(e.n);e.pciP=P;e.pciT0=T0;fin();};
    pas();
  }
  function bouleChauffe(fin){ /* (2026-11-08, Sacha : « pas de latence au lancement ») les 660 vignettes de la boule passent en ImageBitmap puis sont dessinées UNE fois (envoi à la carte graphique), dans le noir de l'attente : au film, plus d'envoi ni de conversion à la volée */
    try{
      const e=ETS.boule||(ETS.boule=geoLabSphere());if(!PCI_ON){fin();return;}
      const dessine=function(){ /* (2026-12-15, lot B : sorti pour passer après la conversion étalée) */
      Promise.all(e.pciP||[]).then(function(){try{
        if(lance||fini||casse){fin();return;}
        g.setTransform(1,0,0,1,0,0);g.globalAlpha=.02;
        e.sprH.forEach(function(L){L.forEach(function(sp9){g.drawImage(sp9,0,0,2,2);});});
        g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,cv.width,cv.height);
      }catch(x){}fin();},function(){fin();});};
      if(!e.pciT0&&CHAUFFE_TR&&!lance)bouleInitEtale(e,function(){try{dessine();}catch(x){fin();}});else{if(!e.pciT0)bouleInit(e);dessine();}
    }catch(x){fin();}
  }
  function cloche(t,tp){if(pasSon!==Math.floor(t*2.2)){pasSon=Math.floor(t*2.2);if(t>3&&tp===null&&pasSon%2===0){try{if(SON&&!filmMuet&&iAC&&SON.dr)SON.note(iAC.currentTime+.02,pasSon>>1);}catch(x){}}}} /* une cloche tous les deux pas (le tempo de l'ancienne onde de couleurs) */
  function dBoule(c,t,e){
    if(e.sprFait&&!e.leger)e.sprFait(1e9); /* (2026-12-15, lot B) jamais une boule aux vignettes incomplètes */
    if(BOULE_PLACE&&(e.W!==W||e.H!==H)){const l9=W>H*1.15;e.R=Math.min(W*.24,H*(l9?.27:.19));e.cx=W/2;e.cy=H*(l9?.5:.46);e.gs=Math.max(9*ku,e.R*.2);e.W=W;e.H=H;} /* (LA PLANÈTE ENTIÈRE AU PIVOT) la place de la boule suit la taille de l'écran, dès cette image */
    const dtf=bTP===null?0:borne(t-bTP,0,.1);bTP=t;
    if(!bDown){bYaw+=bVy*dtf;bPit+=bVp*dtf;const f=Math.exp(-dtf*2.5);bVy*=f;bVp*=f;bPit*=Math.exp(-dtf*.8);}
    if(e.leger){cloche(t,tapT);return;} /* (FILMV) le Worker dessine : ici, l'état seul (l'élan du doigt, les cloches) */
    const LX=-.52,LY=-.5,LZ=.69; /* la lumière : en haut à gauche, devant ; elle ne tourne pas avec la planète */
    const W0=.5,tau=.7,pt=pretT,tp=tapT,KG=e.t0?FIB_GLISSE:.55;
    const rot=.6+bYaw+W0*t; /* elle tourne sans jamais s'arrêter */
    const cr=Math.cos(rot),sr=Math.sin(rot),ct=Math.cos(.38+bPit),st=Math.sin(.38+bPit),pls=Math.sin(t*3.2),R=e.R*(1+.06*pls),gs=e.gs*(1+.05*pls),s=tp===null?-1:Math.max(0,t-tp); /* elle respire : un léger pouls */
    const ex=s>0?9*(1-Math.pow(1-borne(s/.7,0,1),3)):0,ea=s>0?1-lisse(.15,.75,s):1;
    c.save();
    c.globalCompositeOperation='lighter';
    if(!SPR.atmB){SPR.atmB=lueur(40,140,255);SPR.atmV=lueur(110,255,150);SPR.atmJ=lueur(235,255,90);} /* la lueur de la Terre : l'atmosphère bleue au large, une brume verte, et un cœur vert-jaune du côté du soleil */
    const ga=lisse(.8,3.5,t)*ea,gp=ga*(.8+.2*pls);
    halo(c,SPR.atmV,e.cx,e.cy,R*1.7,R*1.7,(.2*lisse(.8,4,t)+.08*pls)*ea); /* le halo du fond était d'or : sur le noir il brunissait (2026-11-02) */
    if(s>0)halo(c,SPR.atmB,e.cx,e.cy,R*1.7,R*1.7,.9*Math.exp(-s*7)); /* l'éclat de l'explosion passe au bleu */
    halo(c,SPR.atmB,e.cx,e.cy,R*2.25,R*2.25,.5*gp);halo(c,SPR.atmV,e.cx,e.cy,R*1.55,R*1.55,.3*gp);halo(c,SPR.atmJ,e.cx+R*LX*.35,e.cy+R*LY*.35,R*1.15,R*1.15,.2*gp);halo(c,SPR.bl,e.cx,e.cy,R*.95,R*.95,.11*gp); /* un tout petit peu de lueur blanche au cœur du globe (2026-11-02, Léo) */
    c.globalCompositeOperation='source-over';
    cloche(t,tp);
    if(PCI_ON){if(ea>0){ /* (passe perf PC, voir LE FILM SANS TRAVAIL REFAIT) le même dessin au bit près : mêmes expressions, même ordre (les points de derrière, puis ceux de devant, par i croissant) */
      if(!e.pciT0)bouleInit(e); /* les vignettes en ImageBitmap (mêmes pixels) dès qu'elles sont prêtes */
      const T0=e.pciT0,Q=e.pciQ,Z=e.pciZ,LV=e.pciL,gr=1+.6*borne(s/.7,0,1);
      for(let i=0;i<e.n;i++){
        const k=borne((t-T0[i])/KG,0,1);if(k<=0){Z[i]=-1;continue;}
        let b=(1-Math.pow(1-k,3))*(1+ex),X=e.px[i],Y=e.py[i],Zs=e.pz[i];if(e.t0){b=1+ex;if(k<1){const a=e.th[i]*(1-Math.pow(1-k,3)),sa=Math.sin(a);X=sa*e.ca[i];Y=-Math.cos(a);Zs=sa*e.sa[i];}} /* (2026-11-16) du pôle du haut à sa place, sur la surface */
        const x1=X*cr+Zs*sr,z1=-X*sr+Zs*cr,y2=Y*ct-z1*st,z2=Y*st+z1*ct;
        const sx=e.cx+x1*R*b,sy=e.cy+y2*R*b;if(sx<-gs||sx>W+gs||sy<-gs||sy>H+gs){Z[i]=-1;continue;}
        const dp=z2*.5+.5,sz=gs*(.55+.45*dp)*gr;Z[i]=z2>=0?1:0;LV[i]=Math.round(borne((x1*LX+y2*LY+z2*LZ+.3)/1.3,0,1)*(NLUM-1));Q[4*i]=sx-sz*.35;Q[4*i+1]=sy-sz*.5;Q[4*i+2]=sz;Q[4*i+3]=(.42+.58*dp*dp)*lisse(0,.15,k)*ea;
      }
      for(let pass=0;pass<2;pass++)for(let i=0;i<e.n;i++)if(Z[i]===pass){c.globalAlpha=Q[4*i+3];c.drawImage(e.sprH[e.gk[i]][LV[i]]||e.vign(e.gk[i],LV[i]),Q[4*i],Q[4*i+1],Q[4*i+2]*.7,Q[4*i+2]);}
    }}else
    if(ea>0)for(let pass=0;pass<2;pass++)for(let i=0;i<e.n;i++){
      const k=borne((t-(e.t0?e.t0[i]:.8+Math.pow(Math.abs(e.py[i]),.9)*3.2))/KG,0,1);if(k<=0)continue; /* noir d'abord, puis la boule se dessine point après point, du MILIEU (l'équateur) vers le haut et vers le bas en même temps (2026-11-02, Léo : « qu'il se construise du milieu et s'étende en haut et en bas ») ; même durée qu'avant, mais chaque front ne parcourt que la moitié de la hauteur : il avance deux fois moins vite à l'œil */
      let b=(1-Math.pow(1-k,3))*(1+ex),X=e.px[i],Y=e.py[i],Zs=e.pz[i];if(e.t0){b=1+ex;if(k<1){const a=e.th[i]*(1-Math.pow(1-k,3)),sa=Math.sin(a);X=sa*e.ca[i];Y=-Math.cos(a);Zs=sa*e.sa[i];}}
      const x1=X*cr+Zs*sr,z1=-X*sr+Zs*cr,y2=Y*ct-z1*st,z2=Y*st+z1*ct;
      if((z2>=0?1:0)!==pass)continue;
      const sx=e.cx+x1*R*b,sy=e.cy+y2*R*b;if(sx<-gs||sx>W+gs||sy<-gs||sy>H+gs)continue;
      const dp=z2*.5+.5,sz=gs*(.55+.45*dp)*(1+.6*borne(s/.7,0,1));c.globalAlpha=(.42+.58*dp*dp)*lisse(0,.15,k)*ea;c.drawImage(e.sprH[e.gk[i]][Math.round(borne((x1*LX+y2*LY+z2*LZ+.3)/1.3,0,1)*(NLUM-1))],sx-sz*.35,sy-sz*.5,sz*.7,sz);
    }
    c.globalAlpha=1;c.restore();
  }
  const LABELS={boule:{geo:geoLabSphere,dessin:dBoule}};

  /* ---- LE GROS LOGO CASH CAR : chaque lettre est peinte une fois (extrusion brune, face dorée ou couchant), puis posée/secouée à volonté ---- */
  function peintLettre(c,ch,mot,fs,dp,mg){
    c.setTransform(S,0,0,S,0,0);
    const base=mg+fs*.88,capH=fs*.875,cxm=(fs+2*mg)/2,cym=base-capH/2;
    c.translate(cxm,cym);c.transform(1,0,-.1944,1,0,0);c.translate(-cxm,-cym); /* la pente de la vitesse, −11° : celle du logo de l'accueil */
    c.font=fs+'px "Press Start 2P",monospace';c.textAlign='center';c.textBaseline='alphabetic';
    for(let k=dp;k>=1;k--){const q=dp>1?(k-1)/(dp-1):0;c.fillStyle='rgb('+Math.round(entre(110,42,q))+','+Math.round(entre(63,21,q))+',0)';c.fillText(ch,cxm,base+k);} /* l'épaisseur */
    c.lineJoin='miter';c.lineWidth=Math.max(1.5,fs*.045);c.strokeStyle='rgba(58,26,0,.95)';c.strokeText(ch,cxm,base);
    const d=c.createLinearGradient(0,base-capH,0,base);
    const st=mot===0?[[0,'#fffef6'],[.16,'#fff2bd'],[.34,'#ffd84f'],[.48,'#ffb000'],[.60,'#8f4c00'],[.70,'#c57800'],[.84,'#ffcf48'],[1,'#fff1ba']] /* CASH : l'or métallique, une bande ambrée à l'horizon */
      :[[0,'#fff5c8'],[.2,'#ffd75e'],[.4,'#ff9d3a'],[.58,'#ff5d5a'],[.76,'#ff2f8e'],[1,'#b13cff']]; /* CAR : le coucher de soleil */
    st.forEach(s=>d.addColorStop(s[0],s[1]));
    c.fillStyle=d;c.fillText(ch,cxm,base);
  }
  function faitLogo(){
    const lg0=W>H*1.15,fs=Math.min(.80*W/4,(lg0?.26:.32)*H),dp=Math.max(3,Math.round(fs*.09)),mg=Math.ceil(fs*.5),lw=fs+2*mg,lh=fs+dp+2*mg,cyL=H*(lg0?.43:.47),lg=fs*1.22,lettres=[];
    [['CASH',0],['CAR',1]].forEach(function(m,li){
      const yc=cyL+(li-.5)*lg,dx=-.1944*(yc-cyL); /* l'inclinaison décale la ligne du haut à droite, celle du bas à gauche */
      for(let i=0;i<m[0].length;i++){
        const c=document.createElement('canvas');c.width=Math.ceil(lw*S);c.height=Math.ceil(lh*S);
        peintLettre(c.getContext('2d'),m[0][i],li,fs,dp,mg);
        lettres.push({cv:c,sr:silhouette(c,'rgb(255,50,70)'),sc:silhouette(c,'rgb(40,210,255)'),x:W/2+dx+(i-(m[0].length-1)/2)*fs,y:yc,ox:-lw/2,oy:-(mg+fs*.4425),w:lw,h:lh,ph:lettres.length*1.9,mot:li,sw:null});
      }
    });
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    for(const l of lettres){x0=Math.min(x0,l.x+l.ox);y0=Math.min(y0,l.y+l.oy);x1=Math.max(x1,l.x+l.ox+l.w);y1=Math.max(y1,l.y+l.oy+l.h);}
    const gm=fs*.5,gx=x0-gm,gy=y0-gm,gw=x1-x0+2*gm,gh=y1-y0+2*gm,glow=document.createElement('canvas');glow.width=Math.ceil(gw*S);glow.height=Math.ceil(gh*S);
    const gc=glow.getContext('2d'),BIG=6000; /* le halo : l'ombre portée d'un logo posé HORS du canvas (seule son ombre y retombe) */
    for(const l of lettres){gc.save();gc.shadowOffsetX=BIG;gc.shadowColor=l.mot?'rgba(255,100,170,.95)':'rgba(255,190,70,.95)';gc.shadowBlur=fs*.3*S;
      gc.drawImage(l.cv,(l.x+l.ox-gx)*S-BIG,(l.y+l.oy-gy)*S,l.cv.width,l.cv.height);gc.restore();}
    const gt=document.createElement('canvas');gt.width=lettres[0].cv.width;gt.height=lettres[0].cv.height; /* la feuille où un reflet est découpé dans la lettre */
    for(const l of lettres)l.sw=silhouette(l.cv,'#fff');
    LOGO={lettres:lettres,glow:glow,gx:gx,gy:gy,gw:gw,gh:gh,cy:cyL,fs:fs,bw:x1-x0,bh:y1-y0,gt:gt};
  }

  /* ---- LES FISSURES ET LES ÉCLATS : une toile d'araignée (rais + anneaux, bosselée), clippée à l'écran ---- */
  function fracture(px,py){ /* l'écran se brise en TUILES carrées de tailles inégales (petites près du logo), comme une mosaïque de pixels : le style du jeu */
    const R=hasard(Math.floor(Math.random()*1e9)),cx=Math.round(px!=null?px:W/2),cy=Math.round(py!=null?py:LOGO.cy);
    const dMax=Math.max(Math.hypot(cx,cy),Math.hypot(W-cx,cy),Math.hypot(cx,H-cy),Math.hypot(W-cx,H-cy));
    const base=Math.max(64,Math.round(Math.max(W,H)/6.5/8)*8),tuiles=[];
    const decoupe=function(x,y,s,lv){
      const d=Math.hypot(x+s/2-cx,y+s/2-cy)/dMax,p=lv>=3?0:Math.max(0,1.05-d*2.2)*(1-.18*lv);
      if(s>=32&&R()<p){const h=s/2;decoupe(x,y,h,lv+1);decoupe(x+h,y,h,lv+1);decoupe(x,y+h,h,lv+1);decoupe(x+h,y+h,h,lv+1);}
      else tuiles.push({x:x,y:y,s:s,cx:x+s/2,cy:y+s/2,dn:d});
    };
    const gx0=cx-Math.ceil(cx/base)*base,gy0=cy-Math.ceil(cy/base)*base; /* le centre du logo est un sommet de la grille */
    for(let y=gy0;y<H;y+=base)for(let x=gx0;x<W;x+=base)decoupe(x,y,base,0);
    tuiles.sort((a,b)=>b.dn-a.dn); /* les plus éloignées d'abord : celles du centre passent par-dessus */
    MESH={tuiles:tuiles,cx:cx,cy:cy,dMax:dMax};
  }
  function dEtincelles(c,L,t){
    c.globalCompositeOperation='lighter';c.fillStyle='rgb(255,214,120)';
    for(let i=0;i<L.length;i++){const s=L[i],a=t-s.tb;if(a<0||a>s.life)continue;const k=a/s.life,al=(1-k)*(1-k),x=s.x+s.vx*a,y=s.y+s.vy*a+.5*520*ku*a*a,z=s.sz*(1-.5*k)*ku;
      c.globalAlpha=al;c.fillRect(x,y,z,z);if(s.w>.7)halo(c,SPR.or,x,y,z*5,z*5,.4*al);}
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
  }

  /* ---- ACTE 3 : le logo (mode 1 = la photo, sans secousse ni fissures, pour les éclats) ---- */
  function secousse(t){ /* le logo ATTEND qu'on le touche : un frémissement léger, après le coup du claquement */
    const u=t-TL.slam;
    if(RM)return{x:0,y:0,r:0,k:.2,a:0};
    const k=.2+.05*Math.sin(u*2.1),a=(.4+.9*lisse(.3,1.4,u))*ku;
    let jx=0,jy=0;
    if(u>=0){const e=Math.exp(-u*14);jx+=Math.cos(.7)*16*e*ku;jy+=Math.sin(.7)*11*e*ku;}
    const f1=Math.sin(u*97+1.3)+Math.sin(u*151+.4)*.6+Math.sin(u*233+2.1)*.35,f2=Math.sin(u*89+2.2)+Math.sin(u*167+1.1)*.6+Math.sin(u*251+.7)*.35;
    return{x:f1*a*.5+jx,y:f2*a*.5+jy,r:(Math.sin(u*71)+Math.sin(u*123+1))*.5*(.003+.006*k),k:k,a:a};
  }
  function dLettres(c,t,u,s,alpha,sk,fantomes,reflet){
    const L=LOGO,cxL=W/2,cyL=L.cy,k=sk.k;
    c.save();c.translate(cxL,cyL);c.scale(s,s);c.translate(-cxL,-cyL);
    const ca=(1.2+sk.a*.8+16*Math.exp(-u*9))*ku;
    for(let i=0;i<L.lettres.length;i++){const l=L.lettres[i],ui=u-i*.004;if(ui<0)continue;
      const a=lisse(0,.05,ui)*alpha,jx=(Math.sin(u*61+l.ph)+Math.sin(u*107+l.ph*2))*sk.a*.45,jy=(Math.sin(u*67+l.ph*1.5)+Math.sin(u*113+l.ph))*sk.a*.45,jr=Math.sin(u*83+l.ph*3)*.012*k;
      c.save();c.translate(l.x+jx,l.y+jy);c.rotate(jr);
      if(fantomes){c.globalCompositeOperation='lighter';c.globalAlpha=.5*a*Math.max(Math.exp(-u*5),.2+.8*k);c.drawImage(l.sr,l.ox-ca,l.oy,l.w,l.h);c.drawImage(l.sc,l.ox+ca,l.oy,l.w,l.h);c.globalCompositeOperation='source-over';}
      c.globalAlpha=a;c.drawImage(l.cv,l.ox,l.oy,l.w,l.h);
      if(reflet>0&&reflet<1){ /* le reflet : la silhouette de la lettre, éclairée par une bande qui passe (découpée dans la feuille de travail) */
        const gt=L.gt,x=gt.getContext('2d'),bx=entre(L.gx,L.gx+L.gw,reflet)-(l.x+jx+l.ox),bw=L.fs*.55;
        x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,gt.width,gt.height);x.drawImage(l.sw,0,0);
        x.globalCompositeOperation='source-in';x.setTransform(S,0,0,S,0,0);
        const d=x.createLinearGradient(bx-bw,0,bx+bw,bw*.5);d.addColorStop(0,'rgba(255,255,255,0)');d.addColorStop(.5,'rgba(255,255,255,.95)');d.addColorStop(1,'rgba(255,255,255,0)');
        x.fillStyle=d;x.fillRect(0,0,l.w,l.h);x.globalCompositeOperation='source-over';
        c.globalCompositeOperation='lighter';c.globalAlpha=.85*a;c.drawImage(gt,l.ox,l.oy,l.w,l.h);c.globalCompositeOperation='source-over';}
      c.restore();}
    c.restore();
  }
  /* ===== « TOUCHE » SOUS LA BOULE (2026-11-05, Opus : jury INT-06 / DIR-45) =====
     L'intro BOULE attendait son toucher sans jamais le dire (dIndice ne vit que dans le film du logo) : un testeur qui ne touche pas voit une
     planète qui tourne, sans fin. 2 s après que tout est prêt (pretT), le même « TOUCHE » discret que le logo, sous la boule. `?touche=ancien` : sans. */
  const TOUCHE_BOULE=!/[?&]touche=ancien\b/.test(location.search);
  const INV_GESTE9=LANG==='fr'?(PC_CLAVIER?'CLIQUE':'TOUCHE'):(PC_CLAVIER?'CLICK':'TAP'); /* (2026-12-10, passe debug Vercel) sur l'ORDINATEUR on clique : « TOUCHE » sous la boule et sous le logo disait le geste du téléphone */
  function dToucheBoule(c,u){const a=lisse(2,2.8,u)*(.45+.25*Math.sin(u*3.1));if(a<=.01)return;
    c.save();c.globalAlpha=a;c.fillStyle='#fff1cf';c.textAlign='center';c.textBaseline='middle';c.font=Math.max(9,Math.round(11*ku))+'px "Press Start 2P",monospace';
    c.fillText(INV_GESTE9,W/2,Math.min(H-24*ku,H/2+Math.min(W,H)*.40));c.restore();}
  function dIndice(c,t){ /* l'invitation, très discrète : le logo attend qu'on le touche */
    const a=lisse(0,.8,t-TL.slam-1.2)*(.45+.25*Math.sin((t-TL.slam)*3.1));if(a<=.01)return;
    c.save();c.globalAlpha=a;c.fillStyle='#fff1cf';c.textAlign='center';c.textBaseline='middle';c.font=Math.max(9,Math.round(11*ku))+'px "Press Start 2P",monospace';
    c.fillText(INV_GESTE9,W/2,Math.min(H-16*ku,LOGO.cy+1.55*LOGO.fs));c.restore();
  }
  function dActe3(c,t,mode){
    const u=t-TL.slam,L=LOGO,cxL=W/2,cyL=L.cy,sk=mode?{x:0,y:0,r:0,k:1,a:0}:secousse(t),k=sk.k,ap=lisse(0,.2,u);
    c.save();c.translate(cxL,cyL);c.rotate(sk.r);c.translate(-cxL+sk.x,-cyL+sk.y);
    c.globalCompositeOperation='lighter';
    const pulse=1+.08*Math.sin(u*38)*k;
    halo(c,SPR.or,cxL,cyL,W*.95*pulse,Math.max(H*.4,W*.8)*pulse,(.30+.34*k)*ap); /* la lumière derrière */
    {const rr=Math.hypot(W,H)*.62;c.save();c.translate(cxL,cyL);c.rotate(RM?0:u*.16);c.globalAlpha=(.10+.32*k)*lisse(0,.25,u);c.drawImage(RAY,-rr,-rr,2*rr,2*rr);c.restore();}
    c.globalAlpha=(.55+.4*k)*ap;c.drawImage(L.glow,L.gx,L.gy,L.gw,L.gh);
    c.globalCompositeOperation='source-over';
    const sl=u<.2?1+.16*(1-sort3(u/.2)):1+(u<.8?.035*Math.sin((u-.26)*26)*Math.exp(-(u-.26)*8):0);
    if(u<.2&&!mode){for(let m=4;m>=1;m--)dLettres(c,t,u,sl*(1+.03*m),.2/m,sk,false);} /* le claquement : les images de l'approche, en traînée */
    dLettres(c,t,u,sl,1,sk,!mode,mode?-1:((u-.42)%2.8)/.6); /* un reflet traverse le logo après le claquement, puis toutes les 2,8 s */
    /* l'éclair du claquement et son onde de choc */
    c.globalCompositeOperation='lighter';
    const rf=Math.hypot(W,H)*.5;halo(c,SPR.bl,cxL,cyL,rf,rf,Math.exp(-u*12)*.8*(u>=0?1:0));
    if(u<.55){c.globalAlpha=Math.max(0,.7-u*1.3);c.strokeStyle='rgb(255,224,150)';c.lineWidth=(6-9*u)*ku;c.beginPath();c.arc(cxL,cyL,u*W*1.2,0,6.2832);c.stroke();}
    c.restore();
  }

  /* LE « PRESENTS » (2026-10-24, Léo : « enlève le premier CASH CAR ; après l'explosion, PRESENTS, puis l'écran menu ciel avec la musique qui apparaît ») : la boule explose, le mot s'écrit
     lettre à lettre sur le noir (or, interlettrage qui se resserre), tient, s'éteint ; PUIS le voile fond sur le ciel, et c'est là, là seulement, que la musique du lobby démarre (`reveler`).
     Le gros logo CASH CAR du film (`dActe3`) n'est plus montré après l'appui : le premier CASH CAR du jeu est celui du menu. s = secondes depuis l'appui. */
  const PRES_FIN=4.1; /* l'instant (s après l'appui) où le texte est éteint ; le voile fond juste après (2026-10-24 : 2,5 → 4,1 s, Léo : « laisse le temps d'apprécier ») */
  let presFin=PRES_FIN,tenuJeu=false; /* l'instant où le texte s'éteint : PRES_FIN, ou plus tard tant que le jeu gèle dessous (voir `ouvreQuandPret`) ; tenuJeu : le voile a dû attendre le jeu */
  function dAttenteJeu(c,s,e){ /* le jeu se prépare encore dessous : trois petits carrés d'or s'allument tour à tour sous « PRESENTS », le seul signe de vie pendant que l'image se fige */
    const a=lisse(PRES_FIN-.7,PRES_FIN,s)*(1-lisse(presFin-.7,presFin,s));if(a<=.004)return;
    const px=Math.max(9,Math.round(Math.min(W/23,H/9,30))),px2=Math.max(8,Math.round(px*.5)),y=e.cy+px*.62+px2*5.3,p=Math.max(3,Math.round(4*ku)),gp=p*2.6,tt=performance.now()/1000;
    c.save();c.fillStyle='#ffd75e';
    for(let i=0;i<3;i++){c.globalAlpha=a*(.22+.78*Math.max(0,Math.sin(tt*4.2-i*1.1)));c.fillRect(Math.round(W/2+(i-1)*gp-p/2),Math.round(y),p,p);}
    c.restore();
  }
  function dPresente(c,s,e){
    const sor=1-lisse(presFin-.7,presFin,s);if(sor<=.004)return;
    /* (2026-10-26, Sacha : « 1.61 Studio » → « 1.61 Game ») deux lignes : « 1.61 GAME » en grand (le « 1.61 » blanc chaud, GAME en or), un filet d'or qui s'ouvre depuis le centre,
       puis « PRESENTS » plus petit, très espacé, crème. La ligne du haut s'écrit lettre à lettre (0,7 s), le filet suit, le mot du bas arrive en dernier.
       (2026-11-02 nuit, Léo : « enlève le GAME, c'est juste 1.61 ») la ligne du haut n'est plus que « 1.61 ». */
    /* (2026-11-05, Sacha : « le mot du bas doit être en anglais ») PRESENTS en dur, même en français */
    /* (2026-11-16, Sacha : « change 1.61 présents par : 1.61 interactive ») INTERACTIVE, 11 lettres : sur un iPhone portrait (W≈390) la ligne fait ~315 px au plus large, elle tient */
    const t1='1.61',t2='INTERACTIVE',n1=t1.length,n2=t2.length;
    const px=Math.max(9,Math.round(Math.min(W/23,H/9,30))),px2=Math.max(8,Math.round(px*.5)),k=sort3((s-.7)/1.5),esp=px*(.95-.5*k);
    const tot=n1*px+(n1-1)*esp,y1=e.cy-px*.1,yR=e.cy+px*.62,y2=yR+px2*2.1;
    c.save();c.textAlign='left';c.textBaseline='alphabetic';c.font=px+'px "Press Start 2P",monospace';
    const grO=c.createLinearGradient(0,y1-px,0,y1);grO.addColorStop(0,'#fff2be');grO.addColorStop(.5,'#ffd75e');grO.addColorStop(1,'#e8a53a');
    const grB=c.createLinearGradient(0,y1-px,0,y1);grB.addColorStop(0,'#ffffff');grB.addColorStop(1,'#ffe9b8');
    let x=W/2-tot/2;
    for(let i=0;i<n1;i++){
      const la=lisse(.7+i*.07,1.15+i*.07,s)*sor;
      if(la>.004){c.globalAlpha=la;c.fillStyle='#1c0430';c.fillText(t1[i],x+px*.12,y1+px*.12);c.fillStyle=i<4?grB:grO;c.fillText(t1[i],x,y1);}
      x+=px+esp;
    }
    /* le filet d'or : il s'ouvre depuis le centre */
    const fl=sort3((s-1.55)/.9);
    if(fl>.004){const wl=tot*.62*fl,g=c.createLinearGradient(W/2-wl/2,0,W/2+wl/2,0);g.addColorStop(0,'rgba(255,215,94,0)');g.addColorStop(.5,'rgba(255,226,150,1)');g.addColorStop(1,'rgba(255,215,94,0)');
      c.globalAlpha=sor*.9;c.fillStyle=g;c.fillRect(W/2-wl/2,yR,wl,Math.max(1,Math.round(px*.1)));}
    /* « PRESENTS » : plus petit, l'interlettrage se resserre doucement */
    const k2=sort3((s-1.9)/1.5),esp2=px2*(2.4-1.3*k2),tot2=n2*px2+(n2-1)*esp2;
    c.font=px2+'px "Press Start 2P",monospace';x=W/2-tot2/2;
    for(let i=0;i<n2;i++){
      const la=lisse(1.9+i*.09,2.4+i*.09,s)*sor;
      if(la>.004){c.globalAlpha=la*.92;c.fillStyle='#1c0430';c.fillText(t2[i],x+px2*.12,y2+px2*.12);c.fillStyle='#ffe9c4';c.fillText(t2[i],x,y2);}
      x+=px2+esp2;
    }
    c.restore();
  }

  /* ---- LA CASSE : la photo de la scène, découpée en éclats qui volent (position = fonction du temps) ---- */
  function prepSnap(){ /* la photo du logo « au repos » (celle que les tuiles montrent) et sa version en gros pixels : prises un peu AVANT la casse, pour que l'image de l'impact n'ait pas à les fabriquer */
    if(SNAP)return;
    const sn=document.createElement('canvas');sn.width=cv.width;sn.height=cv.height;
    const sg=sn.getContext('2d');sg.setTransform(S,0,0,S,0,0);sg.fillStyle='#000';sg.fillRect(0,0,W,H);dActe3(sg,TL.casse,1);
    SNAP=sn;SNAPPIX=pixelise(sn,Math.max(4,Math.round(5*ku)));
  }
  function casser(tc,muet){
    if(casse)return;
    casse=true;tCasse=tc;
    try{
    SK0=muet?{x:0,y:0}:secousse(tc);
    if(TOUCH)fracture(TOUCH.x,TOUCH.y); /* la casse part de l'endroit TOUCHÉ */
    prepSnap(); /* la scène « au repos » (déjà prise un peu avant, sinon ici) */
    const R=hasard(Math.floor(Math.random()*1e9)),ku2=Math.hypot(W,H)/2/465,L=[];
    for(const s of MESH.tuiles){
      const dx=s.cx-MESH.cx,dy=s.cy-MESH.cy,d=Math.hypot(dx,dy),dn=d/MESH.dMax,ang=d>1?Math.atan2(dy,dx):R()*6.28;
      const vr=ku2*(1000/(1+3*dn)+140+R()*160),life=.8+R()*.45;
      L.push({x:s.x,y:s.y,s:s.s,cx:s.cx,cy:s.cy,dl:dn*.06+R()*.015,vx:Math.cos(ang)*vr,vy:Math.sin(ang)*vr,zs:.5+3.2*(1-dn)*(.6+.4*R()),Z:1.5+1.4*(1-dn),life:life,g:ku2*800}); /* Z : l'agrandissement de la loupe */
    }
    ECL=L;
    const E2=[],R2=hasard(21);for(let i=0;i<120;i++){const a=R2()*6.2832,v=(200+R2()*700)*ku;E2.push({tb:0,x:MESH.cx+(R2()-.5)*60,y:MESH.cy+(R2()-.5)*40,vx:Math.cos(a)*v,vy:Math.sin(a)*v-80*ku,life:.5+R2()*.9,sz:1.2+R2()*3,w:R2()});}ETC=E2;
    const R3=hasard(61),uu=Math.max(2,Math.round(2.2*ku)),P3=[];for(let i=0;i<190;i++){const a=R3()*6.2832,v=(260+R3()*950)*ku;P3.push({x:MESH.cx+(R3()-.5)*50,y:MESH.cy+(R3()-.5)*30,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120*ku,sz:(1+Math.floor(R3()*3))*uu,col:R3()<.35?2:R3()<.6?1:R3()<.75?0:Math.floor(R3()*7),zs:1+R3()*3.2,life:.7+R3()*.85,dl:R3()*.05});}PXC=P3;
    }catch(e){window.__introErr=String(e&&e.stack||e).slice(0,400);if(!muet)secours();return;} /* les éclats n'ont pas pu se préparer : le jeu s'ouvre, sans casse */
    if(muet)return;
    ouvrir();reveler();
    programmerCasse(true); /* (le son de la casse : tout de suite, c'est le toucher) */
    setTimeout(finir,(DUREE_CASSE+.15)*1000);
  }
  function dEclats(c,t4){
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.setTransform(S,0,0,S,0,0);
    const gk=Math.exp(-t4*18),gx=SK0.x*gk,gy=SK0.y*gk;
    c.globalCompositeOperation='lighter'; /* le souffle de lumière, DERRIÈRE les éclats */
    const rr=entre(.18,1.25,sort3(t4/.55))*MESH.dMax;halo(c,SPR.ch,MESH.cx,MESH.cy,rr,rr,.85*(1-lisse(.05,.75,t4)));
    c.globalCompositeOperation='source-over';c.globalAlpha=1;
    const pq=Math.max(4,Math.round(5*ku)),fg=GAMECV?GAMECV.width/W:0;
    for(const s of ECL){ /* chaque tuile : la photo du logo, nette puis en gros pixels, et par-dessus une LOUPE sur le jeu (agrandi, en gros pixels) */
      const tt=Math.max(0,t4-s.dl);if(tt>=s.life)continue;
      const tm=tt<.03?0:tt-.03,a=1-lisse(.42*s.life,s.life,tt),sc=1+s.zs*tm*(1+.8*tm),w=s.s*sc,x=gx+s.cx+s.vx*tm,y=gy+s.cy+s.vy*tm+.5*s.g*tm*tm,l=x-w/2,tp=y-w/2;
      const ka=lisse(0,.2,tm),kb=lisse(.05,.3,tm)*a;
      if(a*(1-ka)>.01){c.imageSmoothingEnabled=true;c.globalAlpha=a*(1-ka);c.drawImage(SNAP,s.x*S,s.y*S,s.s*S,s.s*S,l,tp,w,w);}
      c.imageSmoothingEnabled=false;
      if(ka>.01&&SNAPPIX){c.globalAlpha=a*ka;c.drawImage(SNAPPIX,s.x/pq,s.y/pq,s.s/pq,s.s/pq,l,tp,w,w);}
      if(GAMECV&&kb>.02){const sw_=w/s.Z;c.globalAlpha=kb;c.drawImage(GAMECV,(x-sw_/2)*fg,(y-sw_/2)*fg,sw_*fg,sw_*fg,l,tp,w,w);}
      if(GLOSS){c.globalAlpha=.22*a;c.drawImage(GLOSS,l,tp,w,w);}
      c.globalAlpha=.75*a;c.strokeStyle='rgb(255,226,160)';c.lineWidth=ku;c.strokeRect(Math.round(l)+.5,Math.round(tp)+.5,Math.round(w)-1,Math.round(w)-1);
    }
    c.imageSmoothingEnabled=true;
    c.globalAlpha=1;
    dEtincelles(c,ETC,t4);
    if(PXC){c.imageSmoothingEnabled=false; /* les cubes-pixels de la casse */
      for(const q of PXC){const tt=t4-q.dl;if(tt<0||tt>q.life)continue;const f=tt/q.life,z=q.sz*(1+q.zs*tt),x=Math.round(MESH.cx+q.vx*tt-z/2),y=Math.round(MESH.cy+q.vy*tt+.5*900*ku*tt*tt-z/2);
        c.globalAlpha=f<.6?1:1-(f-.6)/.4;c.fillStyle=PAL_FEU[q.col];c.fillRect(x,y,z,z);}
      c.globalAlpha=1;}
    const fa=.9*Math.exp(-t4*9); /* le flash de l'impact */
    if(fa>.02){c.globalCompositeOperation='lighter';halo(c,SPR.bl,MESH.cx,MESH.cy,W*.7,H*.55,fa);c.globalCompositeOperation='source-over';}
    c.globalAlpha=1;
  }

  /* ---- LE SON : tout est fabriqué ici (WebAudio) ; `A` peut être un AudioContext ou un OfflineAudioContext (le banc de mesure).
     Le travail est ÉTALÉ, pour qu'aucune image ne soit sacrifiée : au toucher seulement l'allumage ; `suite()` juste après (réverbération, blips,
     coup final) ; `acte3()` dans le noir complet (claquement, tension) ; `casse(q)` à l'instant de la casse. ---- */
  /* LA NAPPE DU CIEL SOUS LA BOULE (2026-11-02, Léo : « une ancienne musique calme du ciel s'est mise par erreur pendant que la boule se construit : une erreur heureuse, le son était pas mal. Enlève-la, mais retouche le son de l'animation avec ce son ») :
     la fuite est supprimée (voir musicDeverrouille) ; à sa place, le pad de l'attente est RETOUCHÉ avec la nappe du lobby du ciel, le palier 1 de CIEL · 30 (une nappe vapeur filtrée et une sous-basse tenue, en MI♭ MAJEUR) : elle monte avec la boule derrière un filtre qui s'ouvre,
     bat avec son pouls, et se coupe à l'appui comme avant. Tout le reste du son de l'intro (cloches, étincelles, accord de la marque, coup de l'explosion) est TRANSPOSÉ d'un demi-ton vers le haut (TR : Ré → Mi♭) pour s'accorder avec elle.
     Elle se charge au démarrage, avant le film (`essaiAuto` l'attend 3,5 s au plus) ; sans elle (réseau, bloqueur), l'ancien pad synthétique joue seul, transposé lui aussi. */
  /* (2026-11-02, Léo : « je voulais que le pad du début soit touché par le son du ciel que j'ai appelé une erreur heureuse ») LA VRAIE NAPPE : la musique ancienne qui s'entendait par erreur pendant la construction de la boule était le DÉBUT d'un des trois morceaux de lobby du ciel
     (le premier toucher en chargeait un au hasard : nuages, altitude, apesanteur). La nappe de l'intro est donc leur début, 8 mesures en boucle (assets/audio/music/intro/pad-*.m4a, 0,5 Mo chacun, coupés dans les originaux) ; `?lit=nuages|altitude|apesanteur` en choisit une pour comparer à l'oreille,
     `?lit=p1` rend la nappe d'avant (le palier 1 de CIEL · 30). Chaque morceau a sa tonalité : tout le son synthétique de l'intro (cloches, étincelles, accord de la marque, coup de l'explosion), écrit en Ré majeur, est TRANSPOSÉ de LIT_DEMI demi-tons pour s'y accorder
     (nuages : ré majeur, 0 ; altitude : si♭ majeur, −4 ; apesanteur : fa majeur, +3 ; p1 : mi♭ majeur, +1). Par défaut : NUAGES, qui joue dans la tonalité d'origine du pad. */
  const LITS={nuages:['assets/audio/music/intro/pad-nuages.m4a',0],altitude:['assets/audio/music/intro/pad-altitude.m4a',-4],apesanteur:['assets/audio/music/intro/pad-apesanteur.m4a',3],p1:['assets/audio/music/paliers/rendus/ciel-30/p1.m4a',1]};
  const LIT_ID=(function(){const m=/[?&]lit=(nuages|altitude|apesanteur|p1)\b/.exec(location.search);return m?m[1]:'nuages';})(),LIT_URL=LITS[LIT_ID][0],LIT_DEMI=LITS[LIT_ID][1];
  let LIT=null,litEnCours=false;
  function chargeLit(){
    if(LIT||litEnCours||SANS_SON||!SND.sfx||!(VOL.sfx>0))return;litEnCours=true; /* (2026-12-09, passe debug Vercel) son coupé (même test que son()) : la nappe n'est ni téléchargée ni décodée, et le film ne l'attend plus */
    try{fetch(LIT_URL).then(function(r){return r.arrayBuffer();}).then(function(ab){
      const C=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,44100,44100);
      return new Promise(function(ok,ko){const pr=C.decodeAudioData(ab,ok,ko);if(pr&&pr.then)pr.then(ok,ko);});
    }).then(function(b){LIT=b;litEnCours=false;},function(){litEnCours=false;});}catch(e){litEnCours=false;}
  }
  let IR48=null; /* la réponse de la réverbération, calculée À L'ATTENTE du toucher (10 ms), à 48 kHz */
  function pixelise(src,pq){ /* une copie en petit (1 pixel pour pq × pq) : redessinée sans lissage, elle donne de gros pixels */
    const c2=document.createElement('canvas');c2.width=Math.max(1,Math.ceil(W/pq));c2.height=Math.max(1,Math.ceil(H/pq));const x=c2.getContext('2d');x.imageSmoothingEnabled=true;x.drawImage(src,0,0,c2.width,c2.height);return c2;
  }
  function demanderPrise(){ /* l'intro demande une photo de la scène 3D du jeu : la boucle du jeu la prend juste après son rendu (voir boucle-6-hud.js) ; on la verra, agrandie, à travers les tuiles */
    if(priseFaite)return;priseFaite=true;
    window.__introPrise=function(src){try{GAMECV=pixelise(src,Math.max(4,Math.round(5*ku)));}catch(e){GAMECV=null;}}; /* (aucune lecture de pixel : elle forcerait le processeur graphique à finir son image, un accroc juste avant la casse) */
  }
  function irPret(){
    if(IR48)return;
    const sr=48000,n=Math.floor(sr*2.4),c=[new Float32Array(n),new Float32Array(n)];
    for(let ch=0;ch<2;ch++){const d=c[ch];let y=0;for(let i=0;i<n;i++){const k=i/n,a=.9-.8*Math.pow(k,.35);y+=a*((Math.random()*2-1)-y);d[i]=y*Math.pow(1-k,2.4)*(k<.004?k/.004:1);}}
    IR48=c;
  }
  function construitSon(A,t0,dest){
    const comp=A.createDynamicsCompressor();comp.threshold.value=-11;comp.knee.value=10;comp.ratio.value=6;comp.attack.value=.003;comp.release.value=.2;
    const trim=A.createGain();trim.gain.value=.38;comp.connect(trim);trim.connect(dest); /* −8,4 dB APRÈS le compresseur : mesuré au banc, le claquement et la casse montaient à −0,1 dBFS (RMS −9,6 dB) ; ils tiennent maintenant vers −7,5, comme le plus fort de l'ancienne intro (la fission : −8,4 / −16,9) */
    const master=A.createGain();master.gain.value=1;master.connect(comp);
    const busB=A.createGain();busB.gain.value=1;busB.connect(master); /* la tension (grondement, craquements) : un seul fader pour la couper si on passe */
    const nz=A.createBuffer(1,A.sampleRate*2,A.sampleRate);{const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
    const send=A.createGain();send.connect(master); /* (branché à la réverbération par `suite`) */
    const eco=A.createGain();eco.gain.value=1; /* l'écho en ping-pong des blips */
    {const dL=A.createDelay(.5),dR=A.createDelay(.5),fL=A.createGain(),fR=A.createGain(),lp=A.createBiquadFilter(),mg=A.createChannelMerger(2);
      dL.delayTime.value=.085;dR.delayTime.value=.127;fL.gain.value=.32;fR.gain.value=.32;lp.type='lowpass';lp.frequency.value=3200;
      eco.connect(lp);lp.connect(dL);lp.connect(dR);dL.connect(fL);fL.connect(dL);dR.connect(fR);fR.connect(dR);dL.connect(mg,0,0);dR.connect(mg,0,1);mg.connect(master);}
    const env=(t,pk,atk,dec)=>{const x=A.createGain();x.gain.setValueAtTime(.0001,t);x.gain.exponentialRampToValueAtTime(Math.max(.0003,pk),t+atk);x.gain.exponentialRampToValueAtTime(.0002,t+atk+dec);return x;};
    const pan=x=>{if(A.createStereoPanner){const p=A.createStereoPanner();p.pan.value=x||0;return p;}return A.createGain();};
    function oscil(sortie,type,f0,f1,t,d,pk,atk,dec,x,w){ /* un ton qui glisse de f0 à f1 en d secondes, enveloppé ; w = part envoyée à la réverbération */
      const o=A.createOscillator(),e=env(t,pk,atk,dec),p=pan(x);
      o.type=type;o.frequency.setValueAtTime(f0,t);if(f1&&f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+d);
      o.connect(e);e.connect(p);p.connect(sortie);
      if(w){const s=A.createGain();s.gain.value=w;p.connect(s);s.connect(send);}
      o.start(t);o.stop(t+atk+dec+.05);
    }
    function souffle(sortie,t,d,type,f0,f1,q,pk,atk,dec,x,w){ /* un souffle de bruit filtré, dont le filtre glisse de f0 à f1 */
      const s=A.createBufferSource();s.buffer=nz;s.loop=true;
      const fl=A.createBiquadFilter(),e=env(t,pk,atk,dec),p=pan(x);
      fl.type=type;fl.Q.value=q||1;fl.frequency.setValueAtTime(f0,t);if(f1)fl.frequency.exponentialRampToValueAtTime(f1,t+d);
      s.connect(fl);fl.connect(e);e.connect(p);p.connect(sortie);
      if(w){const m=A.createGain();m.gain.value=w;p.connect(m);m.connect(send);}
      s.start(t,Math.random()*1.5);s.stop(t+atk+dec+.05);
    }
    function blip(t,f,pk,x,court){ /* LE BLIP : deux carrés filtrés qui montent d'un bond, un clic ; même hauteur à chaque fois (pas une note) */
      const d=court?.04:.07;
      for(const dt of [1,1.006]){
        const o=A.createOscillator(),e=env(t,pk*.5,.0015,d),fl=A.createBiquadFilter(),p=pan(x);
        o.type='square';o.frequency.setValueAtTime(f*.78*dt,t);o.frequency.exponentialRampToValueAtTime(f*dt,t+.012);
        fl.type='lowpass';fl.frequency.value=f*4.2;fl.Q.value=.8;
        o.connect(fl);fl.connect(e);e.connect(p);p.connect(master);p.connect(eco);
        const s=A.createGain();s.gain.value=.16;p.connect(s);s.connect(send);
        o.start(t);o.stop(t+d+.03);
      }
      souffle(master,t,.006,'highpass',4500,0,1,pk*.45,.0008,.005,x,0);
    }
    const T=x=>t0+x;
    /* le silence : le son coupe quand le label se dissout, et ne revient qu'avec le claquement du logo */
    /* 0. l'allumage : un coup sourd, un souffle qui monte, un tic */
    const R={ctx:A,master:master,busB:busB,fait:{suite:false,acte3:false}};
    R.suite=function(){
      if(R.fait.suite)return;R.fait.suite=true;
      irPret();const rev=A.createConvolver(); /* un grand hall sombre : du bruit qui s'éteint en s'étouffant */
      {const n=Math.floor(IR48[0].length*A.sampleRate/48000),b=A.createBuffer(2,n,A.sampleRate);
        for(let ch=0;ch<2;ch++){if(A.sampleRate===48000)b.copyToChannel(IR48[ch],ch);else{const d=b.getChannelData(ch),src=IR48[ch],r=48000/A.sampleRate;for(let i=0;i<n;i++){const p=i*r,j=Math.floor(p),f=p-j;d[i]=src[j]*(1-f)+(src[j+1]||0)*f;}}}
        rev.buffer=b;}
      const revOut=A.createGain();revOut.gain.value=.62;rev.connect(revOut);revOut.connect(master);send.connect(rev);
    };
    R.acte3=function(){}; /* (plus de claquement programmé : il sonne à l'appui, `boum`) */
    const TR=Math.pow(2,LIT_DEMI/12),ACC=[73.42,110,146.83,220,293.66,440].map(function(f){return f*TR;}); /* l'accord de la marque : Ré, transposé de LIT_DEMI demi-tons pour s'accorder à la nappe (voir LITS), quintes et octaves, net et ouvert (pas de notes serrées) */
    function accord(q,pk,att,dec,w){for(let i=0;i<ACC.length;i++){oscil(master,'sine',ACC[i],ACC[i],q,0,pk*(i<2?1.5:1),att,dec,(i-4)*.12,w);oscil(master,'triangle',ACC[i]*1.003,ACC[i]*1.003,q,0,pk*.6,att,dec,(4-i)*.12,w);}}
    R.charge=function(q,el,pret){ /* le chargement : un grave qui monte avec la boule, mais VIVANT : il bat au rythme du pouls de la boule (3,2 rad/s), un pad dont le filtre respire, un chœur de médiums qui s'ouvre en tremblant, un souffle, un voile qui scintille, et des étincelles à mesure que les chiffres apparaissent */
      el=el||0;const dur=Math.max(.8,BOULE_PRET_T-el),top=pret?.45:1,gs=[],oc=[];
      const P=A.createGain();P.gain.value=.78;P.connect(master); /* le pouls : tout le chargement passe là, et la boule le fait battre */
      const lf=A.createOscillator(),lg=A.createGain();lf.type='sine';lf.frequency.value=3.2/6.2832;lg.gain.value=.22;lf.connect(lg);lg.connect(P.gain);lf.start(q);oc.push(lf);
      const sub=A.createOscillator(),sg=A.createGain(),s2=A.createOscillator(),s2g=A.createGain();sub.type='sine';sub.frequency.setValueAtTime(41.2*TR,q);sub.frequency.exponentialRampToValueAtTime(73.42*TR,q+dur);
      s2.type='triangle';s2.frequency.setValueAtTime(82.4*TR,q);s2.frequency.exponentialRampToValueAtTime(146.83*TR,q+dur);s2g.gain.value=.22;s2.connect(s2g);s2g.connect(sg); /* l'octave au-dessus, pour que le grave sonne aussi sur un petit haut-parleur */
      sg.gain.setValueAtTime(.0003,q);sg.gain.exponentialRampToValueAtTime(.4*top*(LIT?.12:1),q+dur); /* (avec la nappe : son grave est le sien, le sub synthétique n'est plus qu'un soutien) */sub.connect(sg);sg.connect(P);sub.start(q);s2.start(q);gs.push(sg);oc.push(sub,s2);
      const lp=A.createBiquadFilter(),pg=A.createGain(),pr=A.createGain();lp.type='lowpass';lp.Q.value=2.5;lp.frequency.setValueAtTime(180,q);lp.frequency.exponentialRampToValueAtTime(2600,q+dur);
      const fl=A.createOscillator(),fg=A.createGain();fl.type='sine';fl.frequency.value=.11;fg.gain.value=320;fl.connect(fg);fg.connect(lp.frequency);fl.start(q);oc.push(fl); /* le filtre respire, lentement */
      pg.gain.setValueAtTime(.0003,q);pg.gain.exponentialRampToValueAtTime(.12*top*(LIT?.15:1),q+dur);pr.gain.value=.5;lp.connect(pg);pg.connect(P);pg.connect(pr);pr.connect(send);gs.push(pg);
      const CH=[{b:73.42,u:[146.83,220,293.66,369.99]},{b:61.74,u:[123.47,185,246.94,293.66]},{b:98,u:[196,246.94,293.66,392]},{b:55,u:[164.81,220,277.18,329.63]}].map(function(c){return{b:c.b*TR,u:c.u.map(function(f){return f*TR;})};}); /* la progression du pad : Ré, Si mineur, Sol, La, en boucle sans fin */
      const vo=[];CH[0].u.forEach(function(f,i){const o=A.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=[5,-8,6,-5][i];o.connect(lp);o.start(q);oc.push(o);vo.push(o);});
      let ci=0,iv=0;const suivant=function(){ /* l'accord suivant arrive en glissant (un cycle toutes les 7,85 s = quatre pulsations de la boule) */
        try{if(A.state==='closed'){clearInterval(iv);return;}ci=(ci+1)%CH.length;const tt=A.currentTime+.05,c=CH[ci];
          sub.frequency.setTargetAtTime(c.b,tt,.8);s2.frequency.setTargetAtTime(c.b*2,tt,.8);vo.forEach(function(o,i){o.frequency.setTargetAtTime(c.u[i],tt,.7);});}catch(x){clearInterval(iv);}};
      if(!LIT&&!(typeof OfflineAudioContext!=='undefined'&&A instanceof OfflineAudioContext))iv=setInterval(suivant,7850); /* (avec la nappe du ciel, la progression de l'ancien pad ne change plus : la nappe tient sa tonalité) */
      const sh=A.createBufferSource(),bp=A.createBiquadFilter(),hg=A.createGain();sh.buffer=nz;sh.loop=true;bp.type='bandpass';bp.Q.value=2;bp.frequency.setValueAtTime(3500,q);bp.frequency.exponentialRampToValueAtTime(9000,q+dur);
      hg.gain.setValueAtTime(.0003,q);hg.gain.exponentialRampToValueAtTime(.035*top,q+dur);sh.connect(bp);bp.connect(hg);hg.connect(P);sh.start(q);oc.push(sh);gs.push(hg);
      /* le chœur : les notes hautes de l'accord (Ré, La, Ré, La), chacune doublée et désaccordée, qui s'ouvrent en tremblant, de gauche à droite */
      const cg=A.createGain(),cr=A.createGain();cg.gain.setValueAtTime(.0003,q);cg.gain.exponentialRampToValueAtTime(.045*top,q+dur*1.1);cr.gain.value=.55;cg.connect(P);cg.connect(cr);cr.connect(send);gs.push(cg);
      [293.66,440,587.33,880].forEach(function(f,k){f*=TR;for(const dc of [-6,6]){const o=A.createOscillator(),pn=pan(dc>0?.6-k*.2:-.6+k*.2),tg=A.createGain(),tl=A.createOscillator(),tq=A.createGain();
        o.type=k%2?'triangle':'sine';o.frequency.value=f;o.detune.value=dc;tg.gain.value=.5;tl.type='sine';tl.frequency.value=.23+.07*k+(dc>0?.04:0);tq.gain.value=.4;tl.connect(tq);tq.connect(tg.gain);
        o.connect(tg);tg.connect(pn);pn.connect(cg);o.start(q);tl.start(q);oc.push(o,tl);}});
      const br=A.createBufferSource(),bb=A.createBiquadFilter(),bg=A.createGain();br.buffer=nz;br.loop=true;bb.type='bandpass';bb.Q.value=.8;bb.frequency.setValueAtTime(600,q);bb.frequency.exponentialRampToValueAtTime(1500,q+dur);
      bg.gain.setValueAtTime(.0003,q);bg.gain.exponentialRampToValueAtTime(.035*top,q+dur);br.connect(bb);bb.connect(bg);bg.connect(P);br.start(q);oc.push(br);gs.push(bg); /* le souffle du médium : de l'air autour du grave */
      const PF=[1174.7,1318.5,1480,1760,2349.3,2960].map(function(f){return f*TR;});
      for(let i=0;i<64;i++){const te=.8+Math.pow(i/64,.9)*3.2;if(te<el)continue;const f=PF[(i*5)%PF.length];oscil(master,'sine',f,f,q+(te-el),0,.03,.002,.35,(Math.random()-.5)*1.4,.55);}
      let iv2=0;
      if(LIT){ /* la nappe du ciel : un filtre qui s'ouvre, le même pouls que la boule (elle passe par P), et une boucle SANS COUPURE : des voix qui se chevauchent de 0,35 s (fondu croisé), programmées au fil de l'eau */
        const lb=A.createBiquadFilter(),bg2=A.createGain();lb.type='lowpass';lb.Q.value=.7;lb.frequency.setValueAtTime(300,q);lb.frequency.exponentialRampToValueAtTime(1100,q+dur*1.6); /* (2026-11-02 soir, Léo : « la musique lobby qu'on est censé avoir enlevée joue en même temps que le nouveau pad, extrêmement dérangeant ») le morceau du ciel n'est plus JOUÉ, il est TRANSFORMÉ en nappe : ralenti de moitié (une octave plus bas : la mélodie s'étire en brume), filtré à 1 100 Hz au plus (plus d'attaque de piano ni de vibraphone), noyé dans la réverbération */
        bg2.gain.setValueAtTime(.0003,q);bg2.gain.exponentialRampToValueAtTime(.28*top,q+Math.min(dur,FILMV.avant?Math.max(1,2.6-el):2.6)); /* (VITE.avant) le son a rejoint le film en route : la nappe est pleine au même instant du film s'il est là avant 1,6 s, sinon 1 s après son entrée */ /* la nappe est là dès le début de la construction et elle ENTRE doucement (2026-11-02 : « un peu violent » → .34 en 3,4 s, puis « je n'entends pas le pad du début » : mesuré avec un vrai contexte audio, −40 dBFS à 2 s, trop bas → .46 en 2,2 s ; avant tout : .6 en 1,6 s) */lb.connect(bg2);bg2.connect(P);gs.push(bg2);const sw=A.createGain();sw.gain.value=.5;bg2.connect(sw);sw.connect(send); /* sw : la moitié de la nappe va à la salle */
        const RATE=.5,D=LIT.duration/RATE,X=1.2,pas=D-X;let k=0; /* RATE .5 : deux fois plus lent, une octave plus bas ; X : un fondu croisé de 1,2 s entre deux tours */
        const voix=function(){const t=q+k*pas,sv=A.createBufferSource(),gv=A.createGain();sv.buffer=LIT;sv.playbackRate.value=RATE;
          gv.gain.setValueAtTime(k?.0001:1,t);if(k)gv.gain.linearRampToValueAtTime(1,t+X);gv.gain.setValueAtTime(1,t+pas);gv.gain.linearRampToValueAtTime(.0001,t+D);
          sv.connect(gv);gv.connect(lb);sv.start(t);sv.stop(t+D+.05);oc.push(sv);k++;};
        if(typeof OfflineAudioContext!=='undefined'&&A instanceof OfflineAudioContext){for(let j=0;j<3;j++)voix();}
        else{const prog=function(){try{if(A.state==='closed'){clearInterval(iv2);return;}while(q+k*pas<A.currentTime+10)voix();}catch(x){clearInterval(iv2);}};prog();iv2=setInterval(prog,2000);}
      }
      R.dr={g:gs,o:oc,get iv(){return iv;},get iv2(){return iv2;}};
    };
    const PENTA=[587.33,659.25,739.99,880,987.77,1174.66,987.77,880,739.99,659.25].map(function(f){return f*TR;}); /* Ré majeur pentatonique, montée puis descente : jamais fausse avec l'accord */
    R.note=function(q,k){ /* une cloche douce à chaque pas de couleur de la boule */
      const f=PENTA[k%PENTA.length],x=((k*7)%5-2)*.3;
      oscil(master,'sine',f,f,q,0,.036,.004,1.1,x,.7);oscil(master,'triangle',f*2,f*2,q,0,.008,.004,.5,x,.7);
    };
    R.pret=function(q){ /* c'est prêt : l'accord de la marque s'ouvre en grand, un grave l'ancre, puis le chargement retombe en nappe douce */
      accord(q,.026,.35,1.8,.5);oscil(master,'sine',55*TR,36*TR,q,1,.16,.03,1,0,.3);oscil(master,'sine',2349.3*TR,2349.3*TR,q+.05,0,.026,.01,.6,0,.6);
      souffle(master,q,.6,'highpass',2000,9000,1,.05,.12,.6,0,.5);
    };
    R.finChargement=function(q){ /* l'appui : le lit du chargement (le grave qui bat, le pad, le chœur) s'éteint — la moitié légère de `boum` (2026-11-08 : le reste peut être pré-rendu, voir BUM) */
      if(R.dr){clearInterval(R.dr.iv);clearInterval(R.dr.iv2);for(const g of R.dr.g){g.gain.cancelScheduledValues(q);g.gain.setTargetAtTime(0,q,.08);}R.dr.o.forEach(function(o){try{o.stop(q+.5);}catch(e){}});R.dr=null;}
    };
    R.boum=function(q){ /* l'appui : la boule explose en CASH CAR : un coup de grave énorme, un métal qui sonne, un grand souffle, et l'accord de la marque en pleine puissance */
      R.finChargement(q);
      oscil(master,'sine',70,28,q,1.8,1.4,.003,1.8,0,.45);oscil(master,'sine',140,50,q,.4,.7,.003,.4,0,.2);
      souffle(master,q,.7,'lowpass',12000,300,.8,.6,.001,.7,0,.4);souffle(master,q,.02,'highpass',3000,0,1,.4,.001,.015,0,0);
      [1,2.76,5.4,8.93].forEach(function(r,i){oscil(master,'sine',190*r,190*r,q,0,.16/(i+1),.002,1.7-.3*i,i%2?.4:-.4,.5);});
      souffle(master,q,.6,'bandpass',500,9000,1.4,.28,.01,.6,0,.5);souffle(master,q+.05,1,'highpass',5000,0,.8,.08,.05,1,0,.6);
      accord(q+.02,.13,.004,2.2,.6);
    };
    /* LE SCINTILLEMENT D'OR (2026-11-02 nuit, Léo : « rajoute un sound effect au 1.61 PRESENTS », choisi : « un scintillement doré ») : chaque lettre qui s'allume tinte (une clochette de verre, très haut,
       tirée au hasard dans l'accord de MI♭ de la nappe : pas une mélodie), le filet d'or souffle un air fin, « PRESENTS » scintille plus bas et plus doux. Calé sur dPresente : « 1.61 » de 0,7 s, le filet 1,55 s, PRESENTS 1,9 s. */
    R.scintille=function(q){
      const F=[1245,1568,1865,2489,3136];let der=-1;
      const tinte=function(t,pk,x){let i=Math.floor(Math.random()*F.length);if(i===der)i=(i+2)%F.length;der=i;const f=F[i];
        oscil(master,'sine',f,f,t,0,pk,.002,.9,x,.6);oscil(master,'sine',f*2.01,f*2.01,t,0,pk*.35,.001,.35,-x,.5);
        souffle(master,t,.01,'highpass',7000,0,1,pk*.5,.0008,.03,x,.3);};
      for(let i=0;i<4;i++)tinte(q+.72+i*.07,.05,(i-1.5)*.35);
      souffle(master,q+1.55,.9,'bandpass',6000,9500,2,.035,.25,.8,0,.6);
      for(let i=0;i<11;i++)tinte(q+1.92+i*.09,.022,(i-5)*.13);
    };
    /* 5. LA CASSE (programmée au dernier moment par `programmerCasse` : on peut passer le film) */
    R.casse=function(q){
      souffle(master,q,.34,'lowpass',16000,900,.8,.80,.001,.32,0,.25);
      oscil(master,'sine',92,21,q,1.5,.85,.004,1.45,0,.35);oscil(master,'triangle',230,62,q,.3,.34,.003,.28,0,.2);
      souffle(master,q,.9,'bandpass',360,3800,1.1,.30,.12,.80,0,.3);
      for(let i=0;i<64;i++){const k=i/64;souffle(master,q+.02+Math.pow(k,1.6)*1.4,.03,'bandpass',2600+Math.random()*6800,0,14,.11*(1-.72*k)*(.45+.55*Math.random()),.0008,.028+Math.random()*.04,(Math.random()-.5)*1.6,.35);} /* la pluie de verre */
      master.gain.setTargetAtTime(0,q+2.2,.3);
    };
    return R;
  }
  /* ===== LE COUP DE L'APPUI PRÉ-RENDU (2026-11-08, OPTI ULTIME : « le toucher à 167 ms : SON.suite/boum/scintille ») =====
     `boum` + `scintille` fabriquent ~150 nœuds audio au moment de l'appui (167 ms sur le Mac ×4) : l'image du film saute. En INTRO_AP, ils sont RENDUS HORS LIGNE dans la phase chargement (OfflineAudioContext, la même construction, le même bus
     compresseur → réglage), l'appui ne fait plus que couper le lit du chargement (`finChargement`) et lancer UN tampon. `BUM.buf` prêt ; BUM.err : repli sur l'ancien chemin (nœuds au toucher). */
  const BUM={pr:false,buf:null,err:false};
  function bumPrerend(){
    if(BUM.pr||!INTRO_AP||SANS_SON||!SND.sfx||!(VOL.sfx>0)||typeof OfflineAudioContext==='undefined')return;
    BUM.pr=true;const a9=performance.now();
    const sr=((preAC||(FILMV.on&&iAC))||{}).sampleRate||48000,O=new OfflineAudioContext(2,Math.ceil(sr*6),sr),r=construitSon(O,0,O.destination);
    r.suite();r.boum(.02);r.scintille(.02); /* (2026-11-09, debug) r.suite() : LA SALLE (la réverbération) n'est branchée que par `suite` — sans elle, ce que boum et scintille envoient au bus `send` (la queue du hall) se perdait et l'appui sonnait sec au téléphone, pas à l'ordinateur ; 6 s : le dernier tintement (~3,4 s) + 2,4 s de salle */
    const fin=function(b){BUM.buf=b;try{if(window.__ccNote)window.__ccNote('chargement','coup de l\'appui pré-rendu en '+Math.round(performance.now()-a9)+' ms ('+b.duration.toFixed(1)+' s)');}catch(e){}};
    const ko=function(){BUM.err=true;};
    try{const pr=O.startRendering();if(pr&&pr.then)pr.then(fin,ko);else O.oncomplete=function(ev){fin(ev.renderedBuffer);};}catch(e){BUM.err=true;}
  }
  let dSon=.2; /* la marge (s) entre le toucher et le départ du son : de quoi construire le son sans que l'image ne saccade (réglée sur la durée mesurée) */
  function sansGesteSon(){try{if(!navigator.userActivation&&navigator.getAutoplayPolicy)return navigator.getAutoplayPolicy('audiocontext')!=='allowed'; /* (2026-12-10, passe debug Vercel) Firefox 112 à 119 : getAutoplayPolicy sans navigator.userActivation (arrivé en 120), le film créait son AudioContext avant tout geste et Firefox écrivait « An AudioContext was prevented from starting automatically… » */ return !!(navigator.userActivation&&!navigator.userActivation.hasBeenActive)&&!(navigator.getAutoplayPolicy&&navigator.getAutoplayPolicy('audiocontext')==='allowed');}catch(e){return false;}} /* (2026-12-10, passe debug Vercel) vrai = un AudioContext créé maintenant naîtrait suspendu (personne n'a touché la page) : Chrome écrit alors « The AudioContext was not allowed to start » en jaune dans la console, à la création ET à chaque resume() */
  function sonDuGeste(){ /* (2026-12-10, passe debug Vercel) DANS le premier geste : le contexte que le film parti muet n'a pas créé (voir son), et le son du film construit dessus (~22 ms mesurés sur l'ordi) ; la suite (suite, charge, casse) ne change pas */
    if(!filmMuet||SON||iAC||SANS_SON||!SND.sfx||!(VOL.sfx>0))return;
    try{iAC=new (window.AudioContext||window.webkitAudioContext)();const v9=iAC.createGain();v9.gain.value=(typeof sfxVol==='function'?sfxVol():VOL.sfx);v9.connect(iAC.destination);VOL9=v9;SON=construitSon(iAC,0,v9);latV=0;}catch(e){}
  }
  function son(geste){
    if(SANS_SON||!SND.sfx||!(VOL.sfx>0))return; /* mute SON ou curseur EFFETS à zéro : l'intro reste muette */
    if(!geste&&!preAC&&sansGesteSon()){filmMuet=true;return;} /* (2026-12-10, passe debug Vercel) le film part tout seul et personne n'a encore touché la page : aucun contexte audio maintenant (deux avertissements jaunes dans la console PC) ; il naît au premier toucher (sonDuGeste), le film reste muet jusque-là, comme avant */
    try{iAC=preAC||new (window.AudioContext||window.webkitAudioContext)();}catch(e){iAC=null;preAC=null;return;}
    preAC=null;
    try{acReveil(iAC);}catch(e){}
    const vol9=iAC.createGain();vol9.gain.value=(typeof sfxVol==='function'?sfxVol():VOL.sfx);vol9.connect(iAC.destination); /* le curseur EFFETS, après le compresseur */
    if(!geste&&iAC.state!=='running'){ /* le film part SANS toucher et le navigateur refuse le son : il passe muet ; la casse, elle, sonnera au toucher (le contexte attend, déjà construit) */
      filmMuet=true;VOL9=vol9;SON=construitSon(iAC,0,vol9);latV=0;return;}
    if(FILMV.avant){sonEnRoute(vol9);return;} /* (VITE.avant) le film joue déjà : c'est le son qui se cale sur l'image */
    t0a=iAC.currentTime+dSon;latV=.05+Math.min(.25,iAC.outputLatency||iAC.baseLatency||0); /* l'image attend le son : elle part quand on l'ENTEND */
    const b0=performance.now();
    VOL9=vol9;SON=construitSon(iAC,t0a,vol9);SONS_DEMO[0]=SON;
    SON.suite();if(BOULE)SON.charge(t0a,0,false); /* tout le premier acte se fabrique MAINTENANT, avant que l'image ne parte : plus d'à-coup pendant les blips */
    dSon=Math.min(.6,Math.max(.12,(performance.now()-b0)/1000*1.6));
    tLance=performance.now()+Math.max(0,t0a-iAC.currentTime)*1000; /* le film part quand le son part : l'horloge de l'image est calée sur celle de l'AudioContext */
  }
  /* ===== LE SON REJOINT LE FILM (26/12/2026, app : VITE.avant) =====
     Le film part maintenant de la page (app-ios/natif/film-avant.js), avant que ce script soit lu ; son son, lui, se fabrique ici. Il le prend en route, à l'heure exacte où il en est : `charge(q, el)`
     savait déjà le faire (le film muet du site libéré par un toucher). La nappe entre doucement en 2,6 s de film : elle est pleine au même instant qu'avant si le son est là avant 1,6 s, sinon 1 s après son entrée. */
  function sonEnRoute(vol9){
    const b0=performance.now(),q=iAC.currentTime+dSon,en=Math.max(0,(b0-tLance)/1000-latV+dSon+Math.min(.25,iAC.outputLatency||iAC.baseLatency||0));
    t0a=q-en;VOL9=vol9;SON=construitSon(iAC,t0a,vol9);SONS_DEMO[0]=SON;SON.suite();
    if(tapT===null&&!bPasse)SON.charge(q,en,pretT!==null); /* un toucher est déjà là : la planète explose, pas de nappe */
    dSon=Math.min(.6,Math.max(.12,(performance.now()-b0)/1000*1.6));FILMV.son=Math.round(b0);
  }
  function sonRejoint(vite){ /* la nappe décodée (3,5 s au plus, comme avant) et le contexte audio réveillé (0,4 s au plus) ; `vite` : un toucher, tout de suite */
    if(!FILMV.avant||SON||fini||doux)return;clearTimeout(sonRejoint.to);
    if(!vite){
      if(document.hidden||(litEnCours&&!LIT&&performance.now()-FILMV.t0<3500)){sonRejoint.to=setTimeout(sonRejoint,30);return;}
      if(preAC&&preAC.state!=='running'&&(sonRejoint.n=(sonRejoint.n|0)+1)<13){sonRejoint.to=setTimeout(sonRejoint,30);return;}}
    try{crea('son',function(){son(!!vite);});}catch(e){} /* le son ne doit JAMAIS bloquer les visuels */
  }
  function programmerCasse(vite){
    if(!SON||sonCasseFait)return;sonCasseFait=true;
    try{const A=iAC;if(vite)SON.busB.gain.setTargetAtTime(0,A.currentTime,.03);SON.casse(vite?A.currentTime+.02:Math.max(A.currentTime+.01,t0a+TL.casse));}catch(e){}
    const A2=iAC;setTimeout(function(){try{A2.close();}catch(e){}},4200);
  }

  /* ---- LE RACCORD AVEC LE JEU (celui de l'ancienne intro : voir `hide()` dans init.js) ---- */
  function ouvrir(){ /* à l'instant du noir complet, sous le voile : le jeu se prépare sans qu'on le voie (et se remet à dessiner : voir `loop`) */
    if(ouvert)return;ouvert=true;
    try{if(!AC&&typeof initAudio==='function')initAudio();}catch(e){}
    try{if(typeof openGarage==='function'&&!IS_MOBILE)openGarage();}catch(e){}
  }
  function reveler(){ /* à l'instant où l'écran noir casse : le voile n'est plus l'écran titre, il ne prend plus les touchers */
    window.__introCouvre=false;window.__introPause=false;window.__guetTient=false;if(revele)return;revele=true;
    try{if(window.__ccLance)window.__ccLance('menu');}catch(e){} /* (2026-12-15, lot E) le résumé du lancement : le menu s'ouvre */ introLigne('à l\'ouverture du menu'); /* (2026-11-08) le critère de Sacha : K = 0 */
    filmLigne();
    if(FILM_CH&&!/[?&]sans=[^&]*filmentree/.test(location.search))window.__ccEntree={t:-1e9,n:0,t1:0,ok:0,dur:670,K:['lune','eng','vif']}; /* (2026-11-16) l'entrée du menu étalée : voir entreeTour (boucle-1.js) */
    try{if(window.__ccChargeTout)window.__ccChargeTout();}catch(e){} /* (2026-11-05, passe perf mobile 2, A2.b) ce qui reste du chargement se fait d'un trait avant que le jeu paraisse */
    sp.id=''; /* ⚠ retire l'id AVANT tout : start() et les écrans d'accueil se gardent par `getElementById('splash')` ; et la règle CSS #splash part avec lui. z-index 1000 : les éclats volent PAR-DESSUS tout (la plaque du 1er accueil s'ouvre ~0,85 s après, à 200+) */
    sp.style.cssText='position:fixed;inset:0;z-index:1000;display:block;pointer-events:none;overflow:hidden;background:transparent';
    setTimeout(function(){try{window.dispatchEvent(new Event('resize'));}catch(e){}},30); /* le jeu était en pause sous le film : s'il a été retaillé entre-temps (cadre tourné, volet agrandi), il recalcule sa taille (un bandeau blanc à droite, vu le 23/10) */
    setTimeout(function(){try{document.dispatchEvent(new Event('cc:revele'));}catch(e){}},60); /* le menu joue son entrée dessous */
    if(INTROSON.on){INTROSON.t0=performance.now();setTimeout(function(){INTROSON.on=false;},INTROSON.d*1000+500);} /* l'accueil apparaît : le vent monte et la musique recule vers son niveau de ciel (voir INTROSON) */
    setTimeout(function(){try{if(!started&&!musIntro){if(musicEl&&musicEl.paused&&musicMenuUrl()&&musicEl.src.indexOf(musicMenuUrl())>=0)musicEl.currentTime=0;musicMenu();}}catch(e){}},260); /* la musique du ciel part avec le ciel (sauf si l'intro l'a déjà lancée : c'est la même, elle continue sans couture) */
    setTimeout(function(){window.__intro=null;},1500); /* (le voile s'ouvre : on ne recharge pas encore) */
  }
  function finir(){
    if(fini)return;fini=true;
    window.__introCouvre=false;window.__introPause=false;cancelAnimationFrame(raf);removeEventListener('keydown',kd);removeEventListener('resize',remesure);document.removeEventListener('visibilitychange',introVis);
    try{sp.remove();}catch(e){}
    SNAP=null;SNAPPIX=null;GAMECV=null;ECL=null;ETC=null;PXC=null;LOGO=null;MESH=null;RAY=null;
    /* (2026-11-13, finition · mémoire) le film fini rend ses gros objets : la nappe décodée (~11 Mo), la réponse de la réverbération (irPret la refait si besoin) et la toile du film ; remesureRot n'était jamais retiré */
    LIT=null;IR48=null;try{cv.width=cv.height=0;}catch(e){}try{removeEventListener('resize',remesureRot);}catch(e){}
    /* (2026-12-09, passe debug Vercel) les données des labels aussi : la boule et ses 660 vignettes (~8 Mo) restaient tenues par les écouteurs de la page (pointermove, resize) et window.__ccIntroAuto ; qui les lit les refait au besoin (ETS.x||(ETS.x=…)) */
    for(const k in ETS)delete ETS[k];
  }
  function secours(){ /* l'intro a planté : le jeu s'ouvre sur-le-champ, quoi qu'il arrive (sans casse, sans fondu) */
    if(fini)return;
    try{ouvrir();}catch(e){}
    try{reveler();}catch(e){}
    try{if(SON){SON.master.gain.cancelScheduledValues(0);SON.master.gain.setTargetAtTime(0,iAC.currentTime,.05);}}catch(e){}
    finir();
  }
  function finRapide(){ /* qui passe avant le claquement du logo (ou le mode balade) : un fondu court, sans casse */
    if(fini||casse)return;
    ouvrir();reveler();
    if(SON){try{SON.master.gain.cancelScheduledValues(0);SON.master.gain.setTargetAtTime(0,iAC.currentTime,.05);const A2=iAC;setTimeout(function(){try{A2.close();}catch(e){}},500);}catch(e){}}
    sp.style.transition='opacity .4s ease-out';sp.style.opacity='0';
    setTimeout(finir,450);
  }
  function fonduDoux(){ /* « réduire les animations » : ni secousse ni éclats, le voile s'efface simplement */
    if(doux||fini)return;doux=true;
    ouvrir();reveler();
    sp.style.transition='opacity .7s ease-out';sp.style.opacity='0';
    if(SON){try{SON.master.gain.setTargetAtTime(0,iAC.currentTime+.3,.3);const A2=iAC;setTimeout(function(){try{A2.close();}catch(e){}},2500);}catch(e){}}
    setTimeout(finir,800);
  }
  /* ===== UN SIMPLE TOUCHER PASSE L'INTRO (25/12/2026, équipe démarrage) =====
     MESURÉ sur l'iPhone 13 Pro (relevés du matin) : le film part vers 3,8 s et ne refusait plus rien… sauf le doigt. Toucher la planète pendant qu'elle s'écrit (7 s) ne faisait RIEN, et rien ne
     passait « 1.61 INTERACTIVE » (4 s) : 11 s imposées à CHAQUE lancement, tout chargé ou non (Sacha, 16/12 : « quand tu tapes dessus il se passe rien » ; l'en-tête de ce fichier promettait
     « un 2e toucher passe », perdu avec la boule). Qui ne touche pas voit le même film, à l'image près. Qui touche :
     · la planète s'écrit encore : elle explose tout de suite (PASSE_T0 s de film au moins, qu'il y ait quelque chose à voir) SI le jeu est prêt dessous — mêmes conditions que la boule finie,
       moins la fin du `load` (une image ou une police qui traîne ne tient plus le joueur) ; sinon le toucher est gardé et le reste du chargement prend le budget de la boule qui attend ;
     · après l'explosion (PASSE_EXPLO s, elle se voit toujours en entier), un toucher de plus ouvre le menu sans attendre la fin du texte, dès que l'image est calme ;
       le 2e coup d'un double toucher (< 0,35 s) ne compte pas. Un glissement qui tourne la planète n'est pas un toucher (bGlisse).
     `?sans=passeboule` : comme avant. */
  const PASSE_B=BOULE&&!/[?&]sans=[^&]*passeboule/.test(location.search),PASSE_T0=1,PASSE_EXPLO=.95;
  let bPasse=false,presPasse=false; /* le toucher venu avant la boule finie est gardé ; le toucher venu sur « 1.61 INTERACTIVE » */
  function passeBoule(){ /* rend true si ce toucher est pris ici */
    if(!PASSE_B||!lance||fini||doux)return false;
    if(tapT!==null){if((performance.now()-tLance)/1000-latV-tapT>=.35)presPasse=true;return true;}
    if(pretT!==null)return false; /* la boule est prête : l'appui de toujours */
    bPasse=true;try{if(iAC&&iAC.state!=='running')acReveil(iAC);}catch(e){} /* le son se libère DANS le geste : l'explosion, elle, viendra d'une image */
    sonRejoint(true); /* (VITE.avant) le son n'avait pas encore rejoint le film : il naît ici, l'explosion sonne */
    return true;
  }
  function tapBoule(){ /* l'appui, une fois que c'est prêt : la boule explose en CASH CAR, le jeu se prépare dessous, puis le voile fond */
    if(!lance||fini||tapT!==null||pretT===null)return;
    sonRejoint(true); /* (VITE.avant) */
    tapT=(performance.now()-tLance)/1000-latV;passee=true;FC.tap=performance.now();
    try{if(iAC&&iAC.state!=='running')acReveil(iAC);}catch(e){}
    try{if(SON){SON.suite();
      if(INTRO_AP&&BUM.buf&&VOL9){SON.finChargement(iAC.currentTime+.02);const sb=iAC.createBufferSource();sb.buffer=BUM.buf;sb.connect(VOL9);sb.start(iAC.currentTime+.02);} /* (INTRO_AP) le coup pré-rendu : UN nœud */
      else{SON.boum(iAC.currentTime+.02);SON.scintille(iAC.currentTime+.02);}}}catch(e){}
    INTROSON.on=true;INTROSON.t0=0; /* le ciel, dessous, reste sans vent jusqu'à l'accueil */
    /* (2026-11-02 nuit, Léo : « la musique commence trop tôt et se coupe direct, puis une autre démarre au ciel » puis « elle ne se lance qu'en fondu à partir du moment où le menu ciel a chargé ») la musique ne part plus pendant « PRESENTS » :
       là, seuls les morceaux en fichiers pouvaient partir, les autres étaient mis en attente (pbjLobby, `fixes`) puis un autre partait à l'accueil. Elle part UNE fois, au ciel (`reveler`), avec le fondu du lobby (4 s) et la montée d'INTROSON. */
    if(!INTRO_AP)setTimeout(function(){try{ouvrir();}catch(e){}window.__introCouvre=false;},950); /* (2026-11-08, Sacha : « surtout l'explosion de la planète ») le jeu ne reprend la main (ni son réveil, ni le garage) qu'APRÈS l'explosion (0,7 s) : avant, il se remettait à dessiner à 150 ms, en plein dedans */
    else if(!ouvert)setTimeout(function(){if(!fini)try{ouvrir();}catch(e){}},950); /* (2026-12-14, CHARGE_ORDI) le son du jeu n'a pas pu naître avant le film (aucun clic) : après l'explosion, comme avant */
    if(FILMW.tient)try{FILMW.image(tapT);}catch(e){} /* (FILMV) l'appui part au Worker tout de suite, sans attendre l'image suivante du jeu */
    ouvreQuandPret();
  }
  /* (2026-11-02, Léo : « ça saccade ») LE VOILE S'OUVRE QUAND LE JEU EST CALME. Mesuré sur son Mac (Safari, cadre 1226 × 566) : de l'appui à +10 s, le ciel se construit sous le voile par images de 0,2 à 1,3 s, puis ~20 i/s ;
     le voile s'ouvrait à +4,2 s, en plein dans ces gels (rien avant l'appui : la boule y tourne fluide). « 1.61 PRESENTS » TIENT donc tant que le jeu gèle, avec ses trois carrés d'or qui s'allument, et le voile ne
     fond qu'après 25 images d'affilée sous 100 ms (plafond : 15 s après l'appui). Sur une machine rapide les images sont courtes dès l'appui : le voile s'ouvre à l'heure d'avant (PRES_FIN), rien ne change. */
  /* (2026-11-05, Sacha : « des fois il y a ce genre de bug visuel sur vercel » — le menu sur un écran NOIR, ni ciel ni caisse) MESURÉ sur le site, profil de navigateur neuf, vrai processeur graphique :
     l'appui à 69 s, le voile retiré à 73 s (PRES_FIN), et le jeu ne dessine RIEN (0 appel de dessin par seconde, contre ~8 500) de 66 s à 78 s : sa 1re image attend la liaison de ses programmes (`lierDemarrage`,
     20 s au plus) pendant que l'intro, elle, tourne à 60 i/s « calmes » — la mesure d'avant (« 25 images sous 100 ms ») ne disait rien du jeu. Le voile ne compte plus une image pour calme que si le jeu a
     DESSINÉ au moins 3 images depuis l'appui (`window.__imagesJeu`, voir boucle-6-hud.js) ; plafond 15 → 26 s (la liaison s'arrête à 20 s). */
  let imgBase=0;
  function menuPret9(){return pretIntro&&(!window.__ccCharge||window.__ccCharge())&&!filmReste()&&!froidFilmAttend()&&!paqBouleAttend();} /* (FILMV) le menu est lié et dessiné, le départ d'avance fini : les conditions que la boule attendait avant d'accepter le toucher */
  function ouvreQuandPret(){
    let prev=performance.now(),calmes=0,tenu=false;imgBase=window.__imagesJeu|0;const CAL=FILMV.on?2:25; /* (FILMV) le Worker dessine le film : ce qui compte n'est plus le calme des images, c'est que le menu soit prêt (menuPret9) */
    (function pas(now){
      if(fini||doux)return;
      const d=now-prev;prev=now;calmes=(FILMV.on?menuPret9():d<100&&(INTRO_AP||(window.__imagesJeu|0)-imgBase>=3))?calmes+1:0;
      const s=(now-tLance)/1000-latV-tapT;
      if(presPasse&&s>=PASSE_EXPLO&&calmes>=CAL){fonduDoux();return;} /* (25/12, UN SIMPLE TOUCHER PASSE L'INTRO) le voile s'efface avec son texte */
      if(!tenu&&s<PRES_FIN-.7){requestAnimationFrame(pas);return;} /* le texte ne commence à s'éteindre qu'à PRES_FIN − 0,7 : c'est là qu'on décide */
      if(FILMV.on&&tenu&&calmes>=CAL){fonduDoux();return;} /* le texte attendait le menu : le voile s'efface avec lui, tout de suite */
      if(!tenu){
        if(calmes>=CAL){setTimeout(fonduDoux,Math.max(0,(PRES_FIN-s)*1000+80));return;} /* le jeu est calme : l'horaire d'avant */
        tenu=true;tenuJeu=true;presFin=1e9; /* il gèle encore : le texte reste affiché */
      }
      if(calmes>=CAL||(s>=26&&!FILMV.on)){presFin=s+.7;setTimeout(fonduDoux,780);return;} /* calme (ou plafond) : le texte s'éteint en 0,7 s, puis le voile fond */
      requestAnimationFrame(pas);
    })(performance.now());
  }
  let musIntro=false; /* (plus rien ne la lance avant le ciel : voir tapBoule) */
  function passer(){
    sonDuGeste(); /* (2026-12-10, passe debug Vercel) une touche du clavier (kd) ou un clic est aussi un premier geste : la casse y trouve son contexte */
    if(BOULE){if(!passeBoule())tapBoule();return;}
    if(!lance||fini||casse||passee)return;passee=true;
    try{if(iAC&&iAC.state!=='running')acReveil(iAC);}catch(e){} /* le toucher libère le son (film muet) : la casse sonne */
    const t=(performance.now()-tLance)/1000-latV;
    if(!DEMO&&!RM&&t>=TL.slam+.3){programmerCasse(true);casser(t,false);}
    else if(!DEMO&&!RM&&t<TL.noir-.1){passee=false;sauterAuLogo(t);} /* pendant le 1.61 : on saute au noir juste avant le logo */
    else if(!DEMO&&!RM)passee=false; /* le logo claque : trop tôt pour casser */
    else finRapide();
  }
  function sauterAuLogo(t){
    const cible=TL.noir+.02;
    tLance=performance.now()-(cible+latV)*1000;
    if(SON&&!filmMuet&&iAC){ /* le son : l'ancien se tait, un neuf est calé sur la nouvelle heure (le claquement sonne à l'heure du logo) */
      try{SON.master.gain.cancelScheduledValues(0);SON.master.gain.setTargetAtTime(0,iAC.currentTime,.02);}catch(e){}
      try{t0a=iAC.currentTime-cible-latV;SON=construitSon(iAC,t0a,VOL9);}catch(e){}
    }
  }

  /* ---- LA BOUCLE, l'attente du toucher, et le lancement ---- */
  let TPS=[]; /* (banc) la durée de chaque étape de `prepare`, en ms */
  function etape(nom,f){const a=performance.now();f();TPS.push(nom+' '+(performance.now()-a).toFixed(1));}
  let chauffeOk=false,chauffeEnCours=false; /* la chauffe de l'intro (son, boule) est-elle finie */
  let prepEn='',prepGen=0,prepVise=''; /* la taille pour laquelle tout est prêt ; le numéro de la préparation en cours (LE PIVOT) */
  function prepVite(){ /* (FILMV) la géométrie de la boule, rien d'autre : le Worker peint les vignettes et les lueurs ; le gros logo et ses tuiles ne servent pas à la boule */
    prepGen++;prepVise='';const g9=geoEtale;geoEtale=true;try{etiquettes();}catch(e){}finally{geoEtale=g9;}if(ETS.boule&&!FILMV.main)ETS.boule.leger=true;prepEn=W+'x'+H+'x'+S;}
  function prepare(){ /* les ressources qui dépendent de la taille ; la police pixel pour le gros logo (apresPolice redessine quand elle est chargée) */
    if(FILMV.on){prepVite();return;}
    prepGen++;prepVise=''; /* (LE PIVOT) une préparation étalée en cours est annulée : celle-ci refait tout */
    TPS=[];SNAP=null;SNAPPIX=null;PCI_N.prepares++; /* (la photo du logo se refait à la nouvelle taille) */
    etape('ressources',function(){if(!SPR.bl)faitRessources();});
    etape('etiquette',etiquettes);
    etape('logo',function(){try{apresPolice(function(){faitLogo();});}catch(e){faitLogo();}});
    etape('fracture',fracture);
    prepEn=W+'x'+H+'x'+S;
  }
  let forceId=null; /* (banc) un label précis, quel que soit celui de l'adresse */
  const PERIODE_DEMO=()=>TL.noir+.55; /* la durée d'un tour de la démo */
  const SONS_DEMO={};let VOL9=null;
  function sonDemo(idx,tl){ /* la démo : le son de chaque tour est fabriqué juste avant (le tour suivant à 1,4 s du tour en cours) */
    if(!iAC||!VOL9||SANS_SON)return;
    for(const k of [idx,idx+1]){if(SONS_DEMO[k]||(k>idx&&tl<1.4))continue;try{const r=construitSon(iAC,t0a+k*PERIODE_DEMO(),VOL9);r.suite();SONS_DEMO[k]=r;}catch(e){}}
  }
  function rendu(t){const a9=performance.now();try{rendu0(t);}finally{const d9=performance.now()-a9;IK.rd=d9;if(d9>=40&&window.__ccSondeTache){try{window.__ccSondeTache('rendu',a9,d9);}catch(_){}}}} /* (2026-11-07, OPTI ULTIME : « image boucle 373 ms : quelle étape ? ») la sonde du serpent nomme l'image du film qui dépasse 40 ms */
  function rendu0(t){
    if(FILMW.on&&FILMW.image(t))return; /* (2026-11-15, lot SONDEOC, `?plus=filmworker`, éteint par défaut) le film est dessiné par un Worker : rien à peindre ici (voir film-worker.js) */
    g.setTransform(S,0,0,S,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
    if(casse){dEclats(g,t-tCasse);return;}
    g.fillStyle='#000';g.fillRect(0,0,W,H);
    if(BOULE){const e=ETS.boule||(ETS.boule=crea('boule-geo',geoLabSphere));chCl(1-lisse(.7,1.25,t));dBoule(g,t,e);if(tapT===null&&pretT!==null&&TOUCHE_BOULE)dToucheBoule(g,t-pretT);if(tapT!==null){g.globalCompositeOperation='source-over';g.globalAlpha=1;dPresente(g,Math.max(0,t-tapT),e);if(tenuJeu)dAttenteJeu(g,Math.max(0,t-tapT),e);}g.globalCompositeOperation='source-over';g.globalAlpha=1;return;}
    let tl=t,id=forceId||(LABELS[LAB_ID]?LAB_ID:'neon'),idx=0;
    if(DEMO){const T=PERIODE_DEMO(),n=ORDRE_LABELS.length;idx=Math.floor(Math.max(0,t)/T);tl=Math.max(0,t)-idx*T;id=forceId||ORDRE_LABELS[idx%n];} /* la démo : les labels s'enchaînent en boucle */
    if(tl<TL.noir){const e=ETS[id]||(ETS[id]=LABELS[id].geo());LABELS[id].dessin(g,tl,e);}else if(!DEMO&&t>=TL.slam)dActe3(g,t,0);;
    g.globalCompositeOperation='source-over';g.globalAlpha=1;if(!DEMO&&t>=TL.slam){g.drawImage(VIG,0,0,W,H);if(!casse)dIndice(g,t);}
    if(DEMO&&!forceId){g.textAlign='center';g.textBaseline='alphabetic';g.fillStyle='#fff';g.font='9px "Press Start 2P",monospace';g.globalAlpha=.55;g.fillText((idx%ORDRE_LABELS.length+1)+'/'+ORDRE_LABELS.length+'  '+NOMS_LABELS[id],W/2,H-36*ku);g.font='7px "Press Start 2P",monospace';g.globalAlpha=.3;g.fillText('TOUCHE = JOUER',W/2,H-20*ku);g.globalAlpha=1;}
  }
  let erreurs=0;
  function boucle(now){
    if(fini)return;
    raf=requestAnimationFrame(boucle);
    if(manuel)return;
    if(lance&&!revele&&!doux){const d9=now-IK.prev;if(IK.prev&&d9<2000){IK.n++;if(d9>IK.mx)IK.mx=d9;if(d9>34)FC.k34++;if(d9>20){IK.k++;if(now-d9-tLance<NOIR_VU*1000){FC.kN++;if(d9>34)FC.k34N++;}else if(IK.l.length<6)IK.l.push(((now-tLance)/1000).toFixed(1)+'s '+Math.round(d9)+' (rendu d\'avant '+Math.round(IK.rd||0)+')');}}IK.prev=now;} /* (2026-11-08) les images du film : le pire intervalle, combien dépassent 20 ms (écrit par `introLigne`) */
    if(MQ_COUCHE&&!casse&&MQ_COUCHE.matches!==mqCouche){mqCouche=MQ_COUCHE.matches;pciSale=true;} /* (LA PLANÈTE ENTIÈRE AU PIVOT) le sens de l'écran a changé : la taille est relue À CETTE IMAGE, sans attendre `resize` ni le ResizeObserver (WKWebView peut les livrer après) */
    if(!casse){const t=PCI_ON?pciTaille(now):tailleEcran();if(t[0]!==W||t[1]!==H)remesure();} /* l'écran a changé de taille sans que `resize` nous le dise (cadre du volet, rotation) : tout se refait à la bonne taille (vu le 23/10 : logo énorme, coupé à droite) */
    if(!lance){try{attente();}catch(e){}return;}
    try{
      const t=(now-tLance)/1000-latV;
      if(BOULE){const pb9=bPasse&&t>=PASSE_T0;if(pretT===null&&(t>=BOULE_PRET_T||pb9)&&(FILMV.on||(t>=20&&!paqBouleTient())||((pb9||(document.readyState==='complete'&&(!document.fonts||document.fonts.status!=='loading')))&&(!window.__ccCharge||window.__ccCharge())&&(!FILM_CH||!filmReste())&&!froidFilmAttend()&&!paqBouleAttend()))){FC.pret=performance.now(); /* (2026-12-16, lot H) le film parti avant la fin du paquet « menu » : la boule l'attend (paqBouleAttend) ; passé 20 s, seulement l'indispensable (paqBouleTient) */ /* (2026-12-10, LE FILM LIE LE RESTE) à froid : ni avant la fin estimée de la liaison */ /* (2026-11-15, LE FILM CHARGE LE RESTE) le toucher n'est accepté que le départ d'avance fini */ /* (2026-11-07, chasse SON-N02) une ressource du load qui traîne (police, image, 3G) laissait la boule tourner sans fin, le toucher ignoré : à 20 s elle est prête quoi qu'il arrive */pretT=t;introLigne('à la boule prête');try{if(SON&&!filmMuet&&!pb9)SON.pret(iAC.currentTime+.02);}catch(e){}if(pb9)tapBoule();}if(PCI_60&&tapT===null&&pciSaute(now))return;rendu(t);if(FILMV.on){if(pretIntro)filmDessous(now);}else if(tapT===null&&froidTranche(now,!(FILM_CH&&(!FC.fin||FC.banque===1)))){} /* (2026-12-13, LE FILM DESSINE LE RESTE) à froid : les premiers dessins de ce qui vient d'être lié, peu à la fois, hors écran — appelée à chaque image de la boule (elle mesure le pas du film), elle ne prend l'image que si le départ d'avance ne la demande pas — voir interface/vignette-moteur.js */else if(FILM_CH&&tapT===null&&!FC.fin)filmTranche(now);else if(FILM_CH&&tapT===null&&FC.banque===1)filmBanque(now,performance.now()+FILM_MS);else if(FILM_GAB&&tapT===null&&!FC.gFin)filmGab(now);return;} /* la boule : prête dès que la page est chargée (et après 2,6 s au moins) */
      if(DEMO){const T=PERIODE_DEMO(),idx=Math.floor(Math.max(0,t)/T);if(idx>0)sonDemo(idx,t-idx*T);else sonDemo(0,t);rendu(t);return;}
      if(!ouvert&&t>=TL.noir)crea('ouvrir',ouvrir);
      if(!revele&&!doux&&!passee){ /* le jeu ne dessine rien derrière le film (voir `loop`), SAUF quelques images dans le NOIR COMPLET : ses accrocs du premier dessin (relecture du ciel, compilations) ne se voient pas là, et il reprend à chaud 0,5 s avant la casse */
        if(t>=TL.noir+.08&&t<TL.noir+.22){if(window.__introCouvre)window.__introCouvre=false;}
        else if(t>=TL.noir+.22){if(!window.__introCouvre)window.__introCouvre=true;} /* puis il se tait jusqu'au toucher */
      }
      if(!SNAP&&t>=TL.noir+.30)crea('prepSnap',prepSnap); /* (le logo au repos, pour les tuiles) */
      if(!priseFaite&&t>=TL.noir+.14)crea('demanderPrise',demanderPrise); /* une photo du jeu, juste avant la casse : les tuiles en feront des loupes */ /* le jeu se remet à dessiner, juste avant que l'écran casse (il faut qu'il y ait une image dessous) */
      if(SON&&!filmMuet&&!SON.fait.acte3&&t>=TL.noir-.15)SON.acte3(); /* le claquement et la tension se fabriquent dans le noir complet */
      rendu(t);
    }catch(e){window.__introErr=String(e&&e.stack||e).slice(0,400);if(!erreurs)console.warn('intro',e); /* (2026-12-15, lot B) dite une fois : une image du film qui plante ne se voyait nulle part */if(++erreurs>2)secours();} /* une image qui plante ne doit jamais laisser l'écran noir : on ouvre le jeu */
  }
  function eteintTitre(){ /* le titre faible de l'attente s'aplatit en trait, dans le trait de lumière de l'allumage */
    if(!ttl)return;
    ttl.classList.remove('tease');ttl.style.animation='none';ttl.style.transition='transform .15s cubic-bezier(.6,0,1,.4),opacity .15s linear';ttl.style.opacity='0';ttl.style.transform='scale(1.15,.02)';
    setTimeout(function(){ttl.style.display='none';},180);
  }
  function lancer(geste){
    if(lance||fini)return;lance=true;RM=reduit();tLance=FILMV.avant?FILMW.avant.t0:performance.now();window.__intro='joue'; /* l'intro passe : pas de rechargement */ /* (VITE.avant) le film joue depuis la page : son heure de départ est la sienne */
    eteintTitre();
    FC.part=tLance;if(FILM_CH){FC.restait=filmReste();if(!FC.restait)FC.fin=tLance;} /* (2026-11-16) l'instant du départ du film, noté partout (un horodatage : la ligne « chargement2 » le donne aussi pour `?sans=filmcharge` et l'ordinateur) */
    if(window.__ccSondeTache)try{const a9=performance.now();void document.body.offsetHeight;if(window.__ccSondeCrea)window.__ccSondeCrea('layout-lancer',a9,performance.now()-a9);}catch(e){} /* (2026-11-07, OPTI ULTIME) pendant le guet seulement : un layout forcé au départ du film, chronométré (le style + layout du DOM entier, natif, est-il le trou de 1,1 s ?) */
    const dessous=FILMV.on&&!pretIntro;if(FILMV.on)FILMV.part=tLance; /* (FILMV) le jeu n'a pas fini : il continue de charger sous le film, comme sous le serpent */
    if(!dessous)window.__introCouvre=true; /* le film couvre l'écran : le jeu ne calcule ni ne dessine plus rien dessous, jusqu'à 0,5 s avant la casse (voir `boucle`) */
    if(INTRO_AP){if(!dessous)window.__introPause=true;setTimeout(function(){try{if(window.__ccGuetFin)window.__ccGuetFin();}catch(e){}},3000);} /* (2026-11-08) et RIEN d'autre ne travaille : photos, pré-bâti… (jusqu'à `reveler`) ; la sonde du serpent écrit sa ligne 3 s après le départ du film */
    try{if(prepEn!==W+'x'+H+'x'+S)crea('prepare',prepare);}catch(e){} /* (déjà prêt si on a attendu un peu sur l'écran titre) */
    if(!FILMV.avant){
    try{crea('son',function(){son(geste);});}catch(e){} /* le son ne doit JAMAIS bloquer les visuels */
    if(!iAC)tLance=performance.now(); /* (sans son : le film part tout de suite) */
    }
    if(FILMV.on)setTimeout(function(){try{bumPrerend();}catch(e){BUM.err=true;}},80); /* le coup de l'appui, dans le noir d'ouverture : le premier toucher compte à 1 s */
  }
  /* ===== LE PIVOT PENDANT L'INTRO (2026-11-13, Sacha : « horizontal / vertical, il faut que ça marche même au démarrage ») =====
     Tourner le téléphone pendant le film appelait `prepare()` d'un bloc (étiquette, logo, fracture : un trou de 1,3 s mesuré sur l'iPhone le 12/11). Sur un vrai téléphone la
     préparation à la nouvelle taille est ÉTALÉE : une étape par tâche, le film continue de se dessiner entre deux (avec l'ancien logo pendant deux ou trois images) ; une
     nouvelle rotation ou un `prepare()` direct annule la série en cours (prepGen). Et AVANT le film (l'attente sous le serpent), une rotation refait la préparation tout de
     suite, étalée, au lieu de la laisser tomber d'un bloc au moment du toucher. `?sans=rotation` = comme avant. */
  const ROT_ETALE=TEL_NATIF&&!/[?&]sans=[^&]*rotation/.test(location.search);
  /* ===== LA CHAUFFE DU FILM EN TRANCHES (2026-12-15, retour-iphone-fable, lot B) =====
     MESURÉ au banc ralenti (--cpu 5, profil du processeur) : `chauffe` tenait le fil 2,4 s d'un bloc dans le plus long trou du démarrage (la lecture du script) — les 660 vignettes de la
     boule 1,3 s (geoLabSphere), leur conversion en ImageBitmap 0,66 s (bouleInit), puis le son hors ligne et le coup de l'appui. Au téléphone la chauffe est une suite de TÂCHES : la
     préparation étalée qui servait déjà au pivot (prepareEtale : ressources, étiquette, logo, fracture), les vignettes et leur conversion par tâches de CHAUFFE_MS, puis une tâche par
     morceau (le son, la boule, le contexte audio, le coup de l'appui). Mêmes calculs, même ordre. Le film lancé avant la fin (le plafond) : la suite s'arrête, et le film fait ce qui
     manque comme il l'a toujours fait quand la chauffe n'avait pas eu lieu (prepare dans lancer, bouleInit dans dBoule). `?sans=filmtranches` : d'un bloc, comme avant. L'ordinateur : comme avant. */
  const CHAUFFE_TR=(TEL_NATIF||ALLEGE)&&!/[?&]sans=[^&]*filmtranches/.test(location.search),CHAUFFE_MS=24;
  let geoEtale=false,chauffeEt=0;
  function chauffeEtalee(){if(chauffeEt)return;chauffeEt=1;let tours=0;
    const S9=[
      function(){try{irPret();const b0=performance.now(),A=new OfflineAudioContext(2,4800,48000),r=construitSon(A,0,A.destination);r.suite();r.acte3();dSon=Math.min(.6,Math.max(.12,(performance.now()-b0)/1000*.8));}catch(e){}},
      function(){if(!chauffeOk&&!chauffeEnCours){chauffeEnCours=true;bouleChauffe(function(){chauffeOk=true;});}else if(!chauffeEnCours)chauffeOk=true;},
      function(){if(INTRO_AP)try{if(!preAC&&!SANS_SON&&SND.sfx&&VOL.sfx>0)preAC=crea('AudioContext',function(){return new (window.AudioContext||window.webkitAudioContext)();});}catch(e){preAC=null;}},
      function(){if(INTRO_AP)try{bumPrerend();}catch(e){BUM.err=true;}}];
    const pas=function(){if(lance||fini){chauffeEt=0;return;}
      if(prepVise&&prepEn!==W+'x'+H+'x'+S&&++tours<600){setTimeout(pas,0);return;} /* la préparation étalée n'a pas fini */
      const q=S9.shift();if(!q){chauffeEt=0;return;}try{q();}catch(e){}setTimeout(pas,0);};
    try{if(!SPR.bl||prepEn!==W+'x'+H+'x'+S)prepareEtale();}catch(e){}
    setTimeout(pas,0);}
  function prepareEtale(){if(FILMV.on){prepVite();return;}const k9=W+'x'+H+'x'+S;if(prepVise===k9)return; /* la même taille est déjà en préparation (iOS envoie deux `resize` par rotation) */prepVise=k9;const g=++prepGen;TPS=[];SNAP=null;SNAPPIX=null;PCI_N.prepares++;PCI_N.etalees=(PCI_N.etalees|0)+1;
    const L=[['ressources',function(){if(!SPR.bl)faitRessources();}],
      ['etiquette',function(){geoEtale=CHAUFFE_TR&&!lance;try{etiquettes();}finally{geoEtale=false;}}], /* (2026-12-15, lot B) avant le film, au téléphone : les vignettes de la boule restent à dessiner… */
      ['vignettes',function(){const e9=ETS.boule;if(e9&&e9.sprFait&&!lance&&!e9.sprFait(CHAUFFE_MS))encore=true;}], /* …par tâches de CHAUFFE_MS (la même étape rappelée) */
      ['logo',function(){try{apresPolice(function(){if(g===prepGen)faitLogo();});}catch(e){faitLogo();}}],
      ['fracture',fracture]];let i=0,encore=false;
    const pas=function(){if(g!==prepGen||fini||casse)return;
      if(i<L.length){const q=L[i++];try{etape(q[0],q[1]);}catch(e){}if(encore){encore=false;i--;}setTimeout(pas,0);}else{prepEn=k9;prepVise='';PCI_N.tps=TPS.join(' · ');}};
    setTimeout(pas,0);}
  function chauffeVite(){ /* (FILMV) ce que le fil du jeu prépare encore pour le film : la salle (la réverbération) et le contexte audio ; tout le reste est chez le Worker */
    chauffeOk=true;try{irPret();}catch(e){}
    try{if(!preAC&&!SANS_SON&&SND.sfx&&VOL.sfx>0)preAC=crea('AudioContext',function(){return new (window.AudioContext||window.webkitAudioContext)();});}catch(e){preAC=null;}
    if(FILMV.avant)sonRejoint();else filmVitePart();}
  function filmRepris(a){ /* (VITE.avant) le film joue depuis la page de l'app : le jeu le prend en route. Le serpent d'iOS fond déjà ; un toucher venu pendant la lecture du script est gardé */
    FILMV.avant=true;chCl.nat=1;lancer(false);if(a.tap)bPasse=true;}
  function filmVitePart(){ /* (FILMV) le film part : le Worker a sa police, la page est là, la nappe du son est décodée (3,5 s au plus, comme avant) */
    if(!FILMV.on||lance||fini)return;clearTimeout(filmVitePart.to);
    if(document.hidden||document.readyState==='loading'||!FILMW.pret()||(litEnCours&&!LIT&&performance.now()-FILMV.t0<3500)){filmVitePart.to=setTimeout(filmVitePart,16);return;}
    FILMV.pret=performance.now();
    if(touchRetenu)lancer(!!(preAC&&preAC.state==='running'));else autoLance();}
  function filmMain(b){FILMV.main=b;try{if(b&&!SPR.bl)faitRessources();}catch(e){}if(ETS.boule)ETS.boule.leger=!b;} /* (FILMV) la page dessine le film elle-même (repli, banc) : ses lueurs naissent là, dBoule finit les vignettes à sa première image */
  function filmRepli(pq){ /* (film-worker.js, abandon) le Worker du film n'est plus là. Le film tourne : le fil du jeu reprend le dessin. Pas encore parti : le chemin d'avant, en entier */
    if(!FILMV.on)return;FILMV.repli=String(pq||'?');filmMain(true);if(lance)return;
    FILMV.on=false;chauffeOk=false;chauffeEnCours=false;prepEn='';prepVise='';setTimeout(chauffe,0);
    if(pretIntro)setTimeout(function(){essaiAuto(0);},60);}
  function filmDessous(now){if(VITE.suite&&GUI.suite&&!FILMV.main){const r9=GUI.rang;GUI.rang=1;try{mprMenu();}catch(x){}finally{GUI.rang=r9;}} /* (26/12/2026) la route et la map du prochain départ, derrière le film (moteur/suite-puce.js) */ /* (FILMV, boucle) le menu est prêt, le film joue encore : le départ d'avance finit à côté, par tranches de 24 ms, puis la 2e banque de sons */
    if(!FC.fin){const a=performance.now();
      if(filmReste()){FILM_TR.fin=a+24;try{filmPiste(now);}catch(x){}finally{FILM_TR.fin=0;}FC.n++;const d=performance.now()-a;FC.ms+=d;if(d>FC.pire)FC.pire=d;}
      if(!filmReste())FC.fin=performance.now();return;}
    if(prebAssez(1)){FILM_TR.fin=performance.now()+12;try{filmPiste(now);}catch(x){}finally{FILM_TR.fin=0;}return;} /* (26/12/2026) la grotte que le départ montre est prête ; le reste arrive de l'ouvrier (maps/grotte-tot.js) */
    if(FC.banque===1){filmBanque(now,performance.now()+8);return;}
    if(FILM_GAB&&!FC.gFin)filmGab(now);}
  function chauffe(){ /* pendant l'attente du toucher, hors de vue : tout ce qui est lourd la première fois (le calcul du film, le code du son) se fait maintenant, pas au toucher */
    if(FILMV.avant){if(!fini&&!chauffeOk)chauffeVite();return;} /* (VITE.avant) le film joue déjà : reste la salle, le contexte audio, et le son qui le rejoint */
    if(lance||fini)return;
    if(FILMV.on){chauffeVite();return;}
    if(CHAUFFE_TR){chauffeEtalee();return;}
    try{if(!SPR.bl||prepEn!==W+'x'+H+'x'+S)prepare();}catch(e){}
    try{irPret();const b0=performance.now(),A=new OfflineAudioContext(2,4800,48000),r=construitSon(A,0,A.destination);r.suite();r.acte3();dSon=Math.min(.6,Math.max(.12,(performance.now()-b0)/1000*.8));}catch(e){} /* (la 1re construction est la plus lente : la marge en tient compte) */
    if(!chauffeOk&&!chauffeEnCours){chauffeEnCours=true;bouleChauffe(function(){chauffeOk=true;});}else if(!chauffeEnCours)chauffeOk=true;
    if(INTRO_AP){ /* (2026-11-08) ce que le film paierait à son départ se paie ICI, sous le serpent : le contexte audio (créé d'avance), le coup de l'appui (rendu hors ligne) */
      try{if(!preAC&&!SANS_SON&&SND.sfx&&VOL.sfx>0&&!(CHARGE_ORDI&&sansGesteSon()))preAC=crea('AudioContext',function(){return new (window.AudioContext||window.webkitAudioContext)();});}catch(e){preAC=null;}
      try{bumPrerend();}catch(e){BUM.err=true;}
    }
  }
  function retient(){touchRetenu=true;try{if(preAC&&preAC.state!=='running')acReveil(preAC);}catch(e){}} /* (2026-11-09, debug) le toucher retenu RÉVEILLE le contexte audio DANS le geste : Safari iOS refuse resume() hors d'un geste, et le film lancé plus tard (minuterie) programmait tout son son sur une horloge figée, qui partait d'un bloc au toucher de la boule */
  function kd(e){if(e&&(e.ctrlKey||e.metaKey||e.altKey||/^(Control|Shift|Alt|AltGraph|Meta|OS|Escape|CapsLock)$/.test(e.key)))return; /* (2026-12-10, passe debug Vercel) une touche qui n'est pas un geste pour le navigateur (Ctrl, Maj, Alt, Cmd, Échap, et les raccourcis Ctrl+Maj+I / Cmd+Opt+I qui ouvrent les outils de développement) ne lance plus le film ni la casse : la boule explosait MUETTE et Chrome écrivait 91 avertissements « AudioContext was not allowed to start » dans la console de qui ouvrait l'inspecteur */
    if(!lance&&!fini){if(INTRO_AP&&!pretIntro){retient();return;}lancer(true);}else if(lance&&performance.now()-tLance>600)passer();}
  function pose(e){try{const r=cv.getBoundingClientRect();TOUCH={x:e.clientX-r.left,y:e.clientY-r.top};}catch(x){TOUCH=null;}}
  function remesure(){pciDer=-1e9;if(fini||casse)return;mesure();if(lance){if(PCI_ON&&prepEn===W+'x'+H+'x'+S){PCI_N.prepEvitees++;return;}try{if(ROT_ETALE)prepareEtale();else prepare();}catch(e){}}else if(ROT_ETALE&&prepEn&&prepEn!==W+'x'+H+'x'+S){try{prepareEtale();}catch(e){}}} /* (LE PIVOT PENDANT L'INTRO) étalée sur le téléphone, et refaite aussi AVANT le film */ /* (passe perf PC) un `resize` qui ne change ni la taille ni l'échelle (le zoom du cadre bureau en envoie) ne refait plus tout le film : boule, logo, fracture étaient refaits À L'IDENTIQUE (même règle que `lancer` et `chauffe`) */

  mesure();
  chargeLit();
  const tot9=FILM_CHAUFFE||(!INTRO_AP&&!BALADE&&!SIMU_JEU); /* (2026-12-09, passe debug Vercel) sur l'ordinateur aussi, la chauffe se paie juste après le script, avant l'étape piste : armée à 900 ms, elle tombait dans la fenêtre de calme (40 images sous 40 ms) et la remettait à zéro — le film ne pouvait pas partir avant ~1,8 s */
  setTimeout(irPret,tot9?0:500); /* pendant l'attente du toucher : 10 ms de calcul, hors de vue */
  setTimeout(chauffe,tot9?0:900); /* puis le reste (quelques dizaines de ms, hors de vue) */ /* (2026-11-15, LE FILM CHARGE LE RESTE) sur le téléphone : tout de suite, les vignettes de la boule se convertissent à côté pendant les étapes */
  let remesureTO=0;
  function remesureGroupee(){clearTimeout(remesureTO);remesureTO=setTimeout(remesure,120);} /* (2026-10-26, Sacha : « petites latences au lancement ») sur mobile, la barre d'adresse qui se rétracte envoie plusieurs `resize` d'affilée PENDANT le film : chacun relançait `remesure` (donc `prepare`, synchrone : logo, fracture) tout de suite, ça saccadait ; groupés en un seul passage 120 ms après la dernière secousse */
  /* (2026-11-13, Sacha, build 100 : « l'écran d'accueil avec la planète : quand on retourne l'écran, la moitié du rectangle est noire, et après ça se met normal — ça dure 1 seconde mais c'est chiant »)
     LE PIVOT DE L'INTRO SANS MOITIÉ NOIRE. La toile du film gardait sa taille d'avant (390 × 844 dans un écran devenu 844 × 390) jusqu'à la remesure groupée, 120 ms plus tard, puis le temps
     de la refaire. Quand le téléphone CHANGE DE SENS (vrai téléphone), la toile est étirée tout de suite à la nouvelle fenêtre (plus aucune bande noire) et remesurée dans la même tâche ;
     la remesure groupée repasse derrière (iOS envoie sa taille finale un peu après). Un `resize` sans changement de sens (barre d'adresse) reste groupé comme avant. `?sans=rotation` = avant. */
  let rotSens=innerWidth>innerHeight;
  function remesureRot(){if(ROT_ETALE&&!fini&&!casse&&innerWidth>0&&innerHeight>0){const p9=innerWidth>innerHeight;if(p9!==rotSens){rotSens=p9;
      try{cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px';}catch(e){}
      clearTimeout(remesureTO);try{remesure();}catch(e){}}}
    remesureGroupee();}
  addEventListener('keydown',kd);addEventListener('resize',remesureRot);
  /* ===== L'INTRO SE TAIT EN ARRIÈRE-PLAN (24/10, relecture : « l'appli passe derrière pendant l'intro ») =====
     Le jeu endort SON contexte audio quand la page est cachée (voir init.js), pas celui de l'intro : la boule attend le toucher indéfiniment,
     son pad tourne en boucle — sur le site (Chrome Android), il continuait de jouer dans la poche. Caché : le contexte de l'intro s'endort ;
     revenu : il se réveille (le film muet, lui, attend toujours son toucher). */
  function introVis(){if(!document.hidden)FC.repos=performance.now()+500; /* (2026-11-16) revenu d'arrière-plan : 0,5 s sans tranche, le film reprend son pas d'abord (banc --fond : une image > 34 ms de plus sinon) */try{if(fini||!iAC||iAC.state==='closed')return;if(document.hidden){if(iAC.state==='running')iAC.suspend();}else if(lance&&!filmMuet&&iAC.state!=='running')acReveil(iAC);}catch(e){}}
  document.addEventListener('visibilitychange',introVis);
  sp.addEventListener('pointerdown',pose,true);boulePointeur();
  sp.addEventListener('click',function(){
    if(BOULE&&bGlisse){bGlisse=false;return;} /* un glissement qui tourne la boule n'est pas un appui */
    try{musicDeverrouille();}catch(e){} /* ⚠ LE geste qui libère la musique pour toute la session (voir le lecteur unique) */
    if(!lance){if(INTRO_AP&&!pretIntro){retient();return;}lancer(true);}else if(performance.now()-tLance>600)passer(); /* le logo attend : le toucher CASSE l'écran (avant le logo : le film passe) */ /* (INTRO_AP) un toucher avant « tout prêt » est retenu : le film part dès que c'est prêt, avec le son */
  });
  /* ===== L'ENTRÉE DIRECTE DANS LE SURVIVANT (2026-12-12, Sacha : « quand on se connecte, on arrive directement sur le mode survivant ») =====
     en DEV, `?survivant=1` : pas de film, le jeu s'ouvre seul une seconde après le chargement (la sortie de secours de l'intro) ; multi-ecrans.js ouvre alors l'écran SURVIVANT. */
  if(qDev(/[?&]survivant=1\b/)){const direct=function(){setTimeout(function(){try{secours();}catch(e){}},1000);};if(document.readyState==='complete')direct();else addEventListener('load',direct);}
  function autoLance(){ /* le film part TOUT SEUL : le navigateur dit si le son est permis sans toucher (sinon le film passe muet, la casse sonnera au toucher) */
    if(lance||fini)return;
    let A=null;if(!SANS_SON&&SND.sfx&&VOL.sfx>0&&((INTRO_AP&&preAC)||!sansGesteSon())){try{A=(INTRO_AP&&preAC)||crea('AudioContext',function(){return new (window.AudioContext||window.webkitAudioContext)();});}catch(e){A=null;}}
    if(!A){lancer(false);return;}
    preAC=A;let fait=false;const go=function(){if(fait)return;fait=true;if(lance){if(A!==iAC)try{A.close();}catch(e){}return;}lancer(false);}; /* (24/10, relecture : « le son de l'intro coupé net ») un toucher pendant l'attente de A.resume() (≤ 0,3 s) lance le film SUR A (son() prend preAC) : A n'est fermé que s'il n'a pas servi — avant, le film tapé tôt passait muet */
    try{if(!DEPART_LENT&&(A.state==='running'||(navigator.userActivation&&!navigator.userActivation.hasBeenActive))){go();return;}A.resume().then(go,go);}catch(e){go();} /* (2026-11-05) le navigateur le laisse sonner d'emblée, ou personne n'a encore touché la page (resume() ne répondrait jamais) : on part tout de suite, muet dans ce second cas (son() le voit), le toucher libérera le son */
    setTimeout(go,DEPART_LENT?300:120); /* sans geste, resume() ne répond jamais : 300 ms de noir pour rien, 120 suffisent à un navigateur qui l'accepte */
  }
  /* ===== LE DÉPART SANS ATTENDRE `load` (2026-11-05, Sacha : « l'animation du début a des latences sur la version Vercel, rends les titres de début plus rapides ») =====
     Sur le site, `readyState==='complete'` n'arrive qu'APRÈS que tout ce que le jeu va chercher en arrivant a fini de descendre (ciel-*.jpg, mer-cumulus.png 850 Ko, 4 polices pixel, la boucle audio) :
     de 2 à 3 s de noir en plus de la construction du script, mesurées sur le site (DOM prêt à 46,4 s, `load` à 48,8 s). Le film n'a besoin que de SA police (Press Start 2P, préchargée dans la page)
     et du DOM : il part dès qu'elles sont là. L'attente se sonde toutes les 60 ms (au lieu de 250) et le premier essai tombe à 40 ms (au lieu de 500). `?depart=lent` = l'ancien départ (attend `load`). */
  const DEPART_LENT=/[?&]depart=lent\b/.test(location.search);
  const policeFilm=function(){try{return !document.fonts||document.fonts.check('44px "Press Start 2P"');}catch(e){return true;}}; /* SA police seule : les autres polices du jeu n'ont rien à faire dans le film */
  /* ===== LE FILM NE PART QUE QUAND LA PAGE EST CALME (2026-11-08, Sacha : « les animations au lancement ont encore de la latence : ça peut charger plus longtemps au début, mais pas de latence ») =====
     Le film partait 40 ms après le DOM, PENDANT que le jeu finissait de se construire dessous (décodage des images, polices, calcul du son) : chaque tâche longue faisait sauter une image de la boule.
     Désormais il attend, derrière le noir et l'anneau de chargement : la page chargée (`load`), la chauffe du son et de la boule faite, puis 40 images de suite sans accroc (< 26 ms chacune). Plafond 14 s (réseau lent : on part quand même). `?calme=0` = l'ancien départ. */
  const CALME_ON=!/[?&]calme=0\b/.test(location.search)&&!DEPART_LENT;
  let calmeBons=0,calmePrec=0,calmeT0=performance.now();
  if(CALME_ON){const echant=function(now){if(lance||fini)return;if(calmePrec&&!document.hidden&&now-calmePrec<40)calmeBons++;else calmeBons=0;calmePrec=document.hidden?0:now;requestAnimationFrame(echant);};requestAnimationFrame(echant);}
  function pageCalme(){
    if(!CALME_ON||performance.now()-calmeT0>14000)return true;
    if(document.readyState!=='complete'||!chauffeOk)return false;
    return ((window.__imagesJeu|0)>=3||(FROID.on&&!FROID.fini))&&calmeBons>=(FILM_CH?FILM_CALME:40); /* (2026-12-10, LE FILM LIE LE RESTE) à froid : les premières images du jeu se dessinent SOUS le film, tout lié, avant que la boule soit prête (froidFilmAttend, froidVraie) */ /* le jeu a lié ses programmes ET dessiné ses premières images (c'est ça, la chauffe qui gelait l'explosion) */
  }
  function essaiAuto(n){ /* attendre que le DOM soit prêt, la police du film chargée et la fenêtre visible */
    if(lance||fini)return;
    const dom=DEPART_LENT?document.readyState==='complete':document.readyState!=='loading';
    if(document.hidden||!dom||!pageCalme()||(n<100&&!(DEPART_LENT?!(document.fonts&&document.fonts.status==='loading'):policeFilm()))||(n<58&&litEnCours&&!LIT)){setTimeout(function(){essaiAuto(n+1);},DEPART_LENT?250:60);return;}
    autoLance();
  }
  /* ===== LE FILM PART QUAND TOUT EST PRÊT (INTRO_AP, 2026-11-08) =====
     `introPrete` rend le nom de ce qui manque (« » si tout est prêt) : la chauffe de l'intro (`chauffeOk` : son, boule, de main), les étapes du chargement, la liaison des programmes, la chauffe du menu (moteurs, scène entière, tôles des voitures),
     le départ d'avance, la file des photos, le coup de l'appui pré-rendu. Plafond : 30 s (une chauffe qui ne finit jamais ne retient pas le joueur : la boîte noire dit ce qui manquait). Les lignes de la boîte noire : « chargement | mode N · prêt en … »,
     « attente | … » toutes les 5 s, « intro | … ». Le film part ensuite par `essaiAuto` (donc `pageCalme`, de main). */
  const INTRO_PLAFOND=CHARGE_ORDI?20000:30000; /* (2026-12-14) l'ordinateur : 20 s — un PC lent ne reste pas plus longtemps devant le serpent ; ce qui manque se finit au menu, comme avant */
  /* ===== LE PREMIER LANCEMENT SANS FILM (2026-12-14, demarrage-iphone-fable, lot 4 — à l'essai, ÉTEINT par défaut) =====
     Au tout premier lancement (cache de la puce vide), le joueur attend d'abord le paquet « menu » sous le serpent (19 s au banc à 350 ms par programme), PUIS le film écrit sa boule
     (BOULE_PRET_T, ~7 s) et attend son toucher. `?premier=fondu` : quand la puce est lente (même le programme le plus vite rendu a pris au moins PREMIER_MS ms : GUI.msMin, rendu/guichet-puce.js), le film ne passe pas — le voile
     s'efface en fondu sur l'écran titre (fonduDoux : une transition CSS d'opacité, qu'iOS anime sans la page), dès que le menu est prêt. Cache chaud : le film d'origine, toujours.
     ⚠ C'est un choix artistique de Sacha : rien ne change sans le paramètre. MESURÉ au banc : passation/RESULTATS-FABLE.md. */
  const PREMIER_FONDU=/[?&]premier=fondu\b/.test(location.search),PREMIER_MS=100;
  const INTRO_DRAIN=(function(){const m=/[?&]introdrain=(\d+)/.exec(location.search);return m?+m[1]:400;})();
  function introPrete(){
    try{
      if(!chauffeOk&&!CTX_RELANCE)return 'chauffe-intro';
      if(!CHARGEMENT.fini||(FILMV.on&&document.readyState!=='complete'&&performance.now()<14000))return 'etapes'; /* (FILMV) la page entière, que l'ancien départ du film attendait (pageCalme) */
      if(CTX_RELANCE)return (PAQ.on?(!paqMenuPret()&&performance.now()<25000):(LIER.dem!==2&&performance.now()<15000))?'lier':''; /* (lot 8) avec les paquets (une coupure isolée : la chauffe est gardée), le menu attend d'être lié ET dessiné en entier, comme au lancement — 25 s au plus : un seul programme en vol */ /* (2026-12-14, lot 2) relancé après une coupure de la 3D : ni film ni chauffe à attendre — la première image du menu liée (15 s au plus), on ouvre */
      if(!(FROID.on&&!FROID.fini)&&(LIER.dem!==2||(PAQ.on?!paqFilmPret():(LIER.X&&!lierPret()))))return 'lier'; /* (2026-12-16, lot H) au téléphone : l'indispensable du paquet « menu » suffit (paqFilmPret, interface/vignette-moteur.js) ; `?sans=filmtot` : tout le paquet, comme avant */ /* (2026-12-14, LES PAQUETS) au téléphone : le paquet « menu » lié ET dessiné en entier (deux vraies images complètes) */ /* (2026-12-10, LE FILM LIE LE RESTE, vignette-moteur.js) à froid : la 1re image liée suffit, la puce lie le reste pendant le film */
      if(!PAQ.on&&!(engChaudI>ENGINE_TIERS.length&&(CHAUFFE_R.fait||FROID.lance)))return 'chauffe'; /* (2026-12-14, LES PAQUETS, interface/vignette-moteur.js) au téléphone : la chauffe se fait au menu ; le film n'attend que le paquet « menu » (« lier », au-dessus) */ /* à froid : tout LANCÉ (FROID.lance) ; la scène entière passe par la puce au menu */
      if(CHAUFFE_R.ap>=0)return 'tôles';
      if(froidVif()||ordiVif())return 'moteur-vif'; /* à froid : le second contexte (liaison synchrone) finit sous le serpent */
      if(!FILM_CH&&PREB.on&&PREB.W&&PREB.dep&&!PREB.fait)return 'depart-avance'; /* (2026-11-15, LE FILM CHARGE LE RESTE) en route : le film le finit lui-même, par tranches (filmTranche) ; pas encore commencé : toujours attendu ici (son début est un bloc) */
      if(FILM_CH&&filmPasLong())return 'depart-avance'; /* (2026-11-16, 3e passe) le pas long connu du départ d'avance se fait encore sous le serpent (voir filmPasLong) */
      if(DENSE.ok&&PREB.on&&!PREB.W&&!PREB.fait&&PREB.echecs<3){const c9=prebDepCible();if(c9&&c9.t!==PREB.non)return 'depart-avance';} /* (2026-11-13, LE CHARGEMENT DENSE) les tôles n'attendent plus le départ d'avance : c'est le film qui l'attend (avant, il partait après les tôles, donc après lui) */
      if(typeof PHQ!=='undefined'&&PHQ.q.length&&garageOn&&!gEl.classList.contains('quiet')&&!PHOTO_VUE)return 'photos'; /* (2026-11-13) PHOTO_VUE : les photos attendent d'être en vue, plus le film */ /* la file des photos ne se vide que garage ouvert (photoTour) : sinon elle attend le menu, pas le film */
      if(FILMV.on)return ''; /* la nappe et le coup de l'appui sont l'affaire du film, plus du menu */
      if(litEnCours&&!LIT)return 'lit';
      if(BUM.pr&&!BUM.buf&&!BUM.err)return 'coup-appui';
      return '';
    }catch(x){return '';}
  }
  function filmReste(){try{return (PREB.on&&PREB.W&&PREB.dep&&!PREB.fait&&!prebAssez(1))?'depart-avance':'';}catch(x){return '';}} /* ce que le film doit encore charger avant d'accepter le toucher */
  /* (2026-11-16, lot lancement2, 3e passe) LES PAS LONGS CONNUS RESTENT SOUS LE SERPENT. MESURÉ (profil du banc ×4, grotte) : le décor de la grotte a des pas indivisibles
     (maps/ interdit) — l'entrée (grtEchantillons, grtGaleries, grtMonde : 44-58 ms ×4), les piliers (grtPiliers, grtBouche : 21-50 ms), puis décors, lumières, grwMailleInit ; tombé dans
     la boule visible, c'était une image de 50 ms (contrôle adverse : 1,33 s ; reproduit sans ce correctif : 1,43 s). Le film attend donc ces pas sous le serpent : niveau 3 (défaut) =
     jusqu'au maillage des tronçons (`file` posé dans l'état de travail du module, W.mods[0][1], voir prebObj) ; après lui, des tranches de tronçon (≤ 25 ms relevées dans la boule).
     `?filmpas=1` : l'entrée seulement (W.mods posé dans le même pas) ; `?filmpas=2` : jusqu'aux piliers ; `?sans=filmpas` : rien (la 2e passe). Les autres maps : rien d'attendu en plus. */
  const FILM_PAS=/[?&]sans=[^&]*filmpas/.test(location.search)?0:(function(){const m=/[?&]filmpas=(\d)/.exec(location.search);return m?+m[1]:3;})();
  function filmPasLong(){try{const W=PREB.W;if(!FILM_PAS||!PREB.on||!W||!PREB.dep||PREB.fait||W.piste!=='grotte')return false;
    if(!W.mods)return true; /* l'entrée du décor pas encore passée */
    const V9=W.mods[0]&&W.mods[0][1];if(!V9)return false;
    return FILM_PAS===2?!V9.piliers:FILM_PAS>2?!V9.file:false;}catch(x){return false;}} /* les piliers pas encore posés (l'état de travail du module entre deux tranches : W.mods[0][1], voir prebObj) */
  function filmPhase(){try{const W=PREB.W;return W?(W.piste||'route')+(W.mods?':decor':':route'):'';}catch(x){return '?';}}
  function filmBanque(now,lim){try{if(FC.banque===1&&window.CCSON&&window.CCSON.filmTranche){if(performance.now()<lim-1&&!window.CCSON.filmTranche(lim))FC.banque=2;}}catch(x){FC.banque=3;}}
  /* ===== LE DÉPART D'AVANCE NE MEURT PLUS DE FAIM SOUS LE FILM (2026-12-15, retour-iphone-fable, lot D — Sacha : « la boule vers 49 s » sur l'iPhone chaud) =====
     MESURÉ (banc ralenti ×5, v1767 comme v1768) : un passage sur trois, la boule n'est prête que 20 s après le départ du film, au lieu de 7. Le film était parti à son plafond
     (INTRO_PLAFOND), le départ d'avance pas fini ; or filmTranche ne lui donne une tranche que si l'image du film n'est PAS en retard — et sur un téléphone chaud elles le sont
     toutes (banc : 622 images sur 673 au-delà de 20 ms, « tranches 4 ms : 0 »). Il n'avançait plus du tout, et la boule tournait jusqu'à son propre plafond (20 s de film).
     Désormais, au téléphone :
     · la boule ÉCRITE (BOULE_PRET_T passé) qui n'attend plus que le départ d'avance : chaque image lui donne FAIM_MS ms, en retard ou non — une boule qui tourne un peu moins
       vite quelques secondes vaut mieux qu'une boule qui attend treize secondes de plus ;
     · avant (le film qui s'écrit) : la règle d'avant, sauf quand aucune tranche n'est passée depuis FAIM_TROU ms — alors une, au budget normal (FILM_MS).
     L'ordinateur : comme avant. `?sans=filmfaim` : comme avant. Relevé : dbgIntro.film().faim, et « faim N » dans la ligne « chargement2 ». */
  const FILM_FAIM=(TEL_NATIF||ALLEGE)&&!/[?&]sans=[^&]*filmfaim/.test(location.search),FAIM_MS=(function(){const m=/[?&]filmfaim=(\d+)/.exec(location.search);return m?Math.max(2,Math.min(40,+m[1])):14;})(),FAIM_TROU=180, /* `?filmfaim=20` : le budget d'une image de la boule qui attend, à régler sur l'iPhone sans refaire l'app */
    FAIM_AV=(function(){const m=/[?&]filmfaimavant=(\d+)/.exec(location.search);return m?Math.min(40,+m[1]):0;})(); /* (2026-12-15, lot F, le contrôle) `?filmfaimavant=14` : le film QUI S'ÉCRIT donne lui aussi N ms par image au départ d'avance, en retard ou non.
       ÉTEINT par défaut (0) : c'est un choix d'image (le film perd des images par seconde, la boule attend moins sur une carte longue à bâtir, la grotte) — à essayer sur l'iPhone, voir RESULTATS-RETOUR-IPHONE.md, lot F */
  function filmTranche(now){ /* (boucle du film, APRÈS le dessin de l'image) une tranche du départ d'avance ; jamais dans une image déjà en retard (sauf la faim : voir ci-dessus) */
    const a=performance.now(),tf=(a-tLance)/1000-latV,noir=tf<NOIR_FIN;
    if(noir&&FC.banque===1)filmBanque(now,a+4); /* la 2e banque : quelques ms en tout, dans le noir si son fichier est déjà lu */
    if(!filmReste()){FC.fin=performance.now();return;}
    const attend=FILM_FAIM&&BOULE&&pretT===null&&(tf>=BOULE_PRET_T||(bPasse&&!noir)); /* la boule est écrite : elle n'attend plus que le départ d'avance */
    const avant=FAIM_AV>0&&FILM_FAIM&&BOULE&&pretT===null&&!noir&&!attend; /* (`?filmfaimavant=`) le film s'écrit encore */
    const ms=noir?Math.min(FILM_NOIR,(NOIR_FIN-tf)*1000):attend?FAIM_MS:avant?FAIM_AV:FILM_MS;
    if(!(ms>0))return;
    if(a<FC.repos){FC.sautees++;return;}
    if(!noir&&(a-now>FILM_MS+6||FC.long)){const lg9=FC.long;FC.long=0;
      if((attend||avant)&&lg9&&FC.dernD>50){FC.sautees++;return;} /* un pas indécoupable vient de déborder de loin : cette image-ci reste libre, la boule tourne */
      if(!(attend||avant||(FILM_FAIM&&a-(FC.dernT||tLance)>FAIM_TROU))){FC.sautees++;return;}FC.faim=(FC.faim|0)+1;} /* le rappel est arrivé tard, le dessin a été long, ou la tranche d'avant a débordé (un pas indécoupable) : cette image ne charge rien, le film reprend son pas */
    FILM_TR.fin=performance.now()+ms;try{filmPiste(now);}catch(x){}finally{FILM_TR.fin=0;}
    const d=performance.now()-a;FC.dernT=a+d;FC.dernD=d;
    if(d>ms+6&&FC.longs.length<16)FC.longs.push([+tf.toFixed(2),Math.round(d),filmPhase()]); /* (3e passe) les tranches qui débordent : quand, combien, dans quelle phase du départ d'avance (dbgIntro.film().longs) */
    if(noir){FC.nN++;FC.msN+=d;}else{FC.n++;FC.ms+=d;if(d>FC.pire)FC.pire=d;if(d>ms+6)FC.long=1;FC.h[d<8?0:d<12?1:d<20?2:d<34?3:4]++;}
    if(!filmReste())FC.fin=performance.now();
  }
  /* (2026-11-16, lot lancement2, 2e passe) LES GABARITS DE LA JADE PENDANT LA BOULE. MESURÉ (profil, banc ×4, grotte) : avec le lot, le film part avant la fin du départ d'avance, et les gabarits de la jade
     (jadeGabFond : ils attendent le départ d'avance) ne se taillaient plus sous le serpent mais AU MENU, dès la casse (voxMeshG, voxPilierG : 5 à 8 ms par image à l'entrée du menu ; l'image de la casse
     passait de 33 à 50 ms). Le départ d'avance fini, la boule leur donne donc ses tranches, avant le toucher, au même budget (FILM_MS, posé le temps de l'appel sur leur palier `gabFondMs`).
     Le toucher ne les attend pas : ce qui reste se taille au menu, comme avant. `?sans=filmgab` : la boule ne les taille pas. */
  function filmGab(now){
    try{
      if(JADE.geos||GAB_FOND.fini){FC.gFin=performance.now();return;}
      const a=performance.now();
      if(a<FC.repos||a-now>FILM_MS+6||FC.long){FC.long=0;FC.sautees++;return;}
      const n0=GAB_FOND.n,s9=PAL.B.gabFondMs;PAL.B.gabFondMs=[FILM_MS,FILM_MS,FILM_MS,FILM_MS,FILM_MS,FILM_MS];
      try{froidFait(jadeGabFond);}finally{PAL.B.gabFondMs=s9;}
      if(GAB_FOND.n===n0)return; /* refusé (chauffe, volet…) : rien de fait, l'image suivante réessaie */
      const d=performance.now()-a;FC.gN++;FC.gMs+=d;if(d>FC.pire)FC.pire=d;if(d>FILM_MS+6)FC.long=1;FC.h[d<8?0:d<12?1:d<20?2:d<34?3:4]++;
      if(JADE.geos||GAB_FOND.fini)FC.gFin=performance.now();
    }catch(x){FC.gFin=-1;}
  }
  /* (2026-11-16, lot lancement2, 2e passe) LA LIGNE « chargement » ÉTAIT COUPÉE : __ccNote garde 240 signes, elle en faisait ~330 (et la ligne du film ~600).
     Deux lignes qui tiennent chacune : « chargement » (au départ du film : prêt en, lier, chauffe, étapes, libérés, programmes, dense) et « chargement2 » (à l'ouverture du menu :
     le départ du film, ce qui restait, tout prêt, boule prête, toucher, images du film > 20 et > 34 ms et la pire, puis l'état du téléphone et les tranches).
     Les morceaux s'ajoutent dans l'ordre tant que la ligne tient ; l'obligatoire d'abord. Écrites dans les deux chemins (`?sans=filmcharge` aussi) : l'A/B se lit pareil. Le détail : dbgIntro.film(). */
  const LIGNE_MAX=240;
  function ligneTient(L){let s='';for(let i=0;i<L.length;i++){if(!L[i])continue;const x=(s?' · ':'')+L[i];if(s&&s.length+x.length>LIGNE_MAX)continue;s+=x;}return s.slice(0,LIGNE_MAX);}
  let etatTel='';
  function filmLigne(){ /* la ligne « chargement2 » : écrite à l'ouverture du menu */
    try{if(!window.__ccNote||!FC.part)return;const s9=function(x){return x?(Math.round(x/100)/10)+' s':'-';},s1=function(x){return x?String(Math.round(x/100)/10):'-';};
      const fin=FILM_CH?(FC.fin?s1(FC.fin):'PAS FINI ('+filmReste()+')'):s1(FC.serp);
      window.__ccNote('chargement2',ligneTient([
        'film parti à '+s9(FC.part)+(FILM_CH?'':' (sans filmcharge)'),
        'restait '+(FILM_CH?(FC.restait||'rien')+(FC.banque?'+banque2':''):'rien'),
        'tout prêt '+fin,
        'boule prête '+s1(FC.pret)+', toucher '+s1(FC.tap),
        'images '+IK.n+' : >20 ms '+IK.k+' (noir '+FC.kN+'), >34 ms '+FC.k34+' (noir '+FC.k34N+'), pire '+Math.round(IK.mx),
        etatTel,
        FILM_CH?'tranches '+FILM_MS+' ms : '+FC.n+' pire '+Math.round(FC.pire)+', noir '+FC.nN+', sautées '+FC.sautees+(FC.faim?', faim '+FC.faim:''):'',
        FILM_GAB?'gab '+(FC.gFin>0?s1(FC.gFin):FC.gFin<0?'erreur':'menu'):'',
        FILM_CH&&FC.banque?'banque2 '+(['-','pas finie','finie','erreur'][FC.banque]||'-'):''
      ]));}catch(x){}
  }
  function introLigne(quand){ /* la ligne « intro » de la boîte noire : les images du film jusqu'ici (à la boule prête, avant tout toucher ; puis à l'ouverture du menu) */
    try{if(window.__ccNote&&IK.n)window.__ccNote('intro','mode '+INTRO_AP+' · '+quand+' : '+IK.n+' images, pire '+Math.round(IK.mx)+' ms, images > 20 ms : '+IK.k+(IK.l.length?' ('+IK.l.join(' · ')+')':''));}catch(x){}
  }
  /* ===== LA LIGNE « chargement » COMPLÈTE (2026-11-15, qualité · lot LANCEMENT : « deux lancements ne sont pas comparables aujourd'hui ») =====
     `introPoll` regarde toutes les 100 ms ce qui retient le film (`introPrete`, dans l'ordre d'INTRO_ORDRE). Chaque étape qui a retenu le film au moins une fois
     note l'instant (s depuis l'origine de la page) où elle s'est libérée ; la DERNIÈRE de la liste désigne le chantier suivant. La ligne dit aussi le nombre de programmes
     liés, le chargement dense (images, pas, tôles, ms : DENSE, vignette-moteur.js) et l'état du téléphone : économie d'énergie (`__ccEco`), thermique (`__ccThermique`
     0 nominal … 3 critical), branché (`__ccBranche` : 1 non · 2 en charge · 3 plein ; « ? » hors de l'app). Lecture seule : rien ne change dans le jeu. */
  const INTRO_ORDRE=['chauffe-intro','etapes','lier','chauffe','tôles','moteur-vif','depart-avance','photos','lit','coup-appui'],INTRO_LIB={},INTRO_VU={};
  function introLibere(manque,t){const i=manque?INTRO_ORDRE.indexOf(manque):INTRO_ORDRE.length;if(manque)INTRO_VU[manque]=1;
    for(let k=0;k<i;k++)if(INTRO_LIB[INTRO_ORDRE[k]]==null)INTRO_LIB[INTRO_ORDRE[k]]=t;}
  function introDetail(){const L=[]; /* (2026-11-16) en morceaux : « chargement » les prend tant qu'elle tient (voir ligneTient) ; l'état du téléphone part sur « chargement2 » */
    try{const l=INTRO_ORDRE.filter(function(k){return INTRO_VU[k]&&INTRO_LIB[k]!=null;}).map(function(k){return k+' '+(Math.round(INTRO_LIB[k]/100)/10);});L.push('libérés : '+(l.length?l.join(', '):'-'));}catch(x){}
    try{L.push('programmes '+((renderer.info&&renderer.info.programs)?renderer.info.programs.length:'-'));}catch(x){}
    try{L.push('dense '+(DENSE.ok?DENSE.img+' im, '+DENSE.pas+' pas, '+DENSE.toles+' tôles, '+Math.round(DENSE.ms)+' ms':'non'));}catch(x){}
    try{if(FROID.on)L.unshift('FROID '+Math.round(FROID.msP)+' ms/programme, reste '+(Math.round(FROID.reste/100)/10)+' s au film');}catch(x){}
    return L;}
  function introEtat(){try{const e=window.__ccEco,th=window.__ccThermique,b=window.__ccBranche|0;
      return 'éco '+(e==null?'?':(e|0))+', thermique '+(th==null?'?':(th|0))+', branché '+(b===1?'non':b===2?'en charge':b===3?'plein':'?');}catch(x){return '';}}
  function introNote(manque){try{if(window.ccNatifNote)window.ccNatifNote();}catch(x){} /* (2026-11-15, lot natif) le chrono du lancement de l'app, sur SA ligne « natif » (natif-lancement.js) : rien hors de l'app */
    try{if(!window.__ccNote)return;const t=performance.now();
      FC.serp=t;etatTel=introEtat();if(window.__ccLance)window.__ccLance('pret',{t:t,manque:manque,plafond:(PAQ.on&&manque==='lier'?paqPlafond():INTRO_PLAFOND),lib:INTRO_LIB,vu:INTRO_VU}); /* (2026-12-15, lot E) le résumé du lancement */
      window.__ccNote('chargement',ligneTient(['mode '+INTRO_AP+(manque?' · PLAFOND '+Math.round((PAQ.on&&manque==='lier'?paqPlafond():INTRO_PLAFOND)/1000)+' s, manque « '+manque+' »':'')+' · prêt en '+(Math.round(t/100)/10)+' s : lier '+(LIER.msDem|0)+' ms, chauffe '+(CHAUFFE_R.ms|0)+' ms, photos '+((typeof PHQ!=='undefined'&&PHQ.q)?PHQ.q.length:'-')+' restantes, étapes '+(CHARGEMENT.ms.length),touchRetenu?'toucher retenu':''].concat(introDetail())));}catch(x){}
  }
  function introPartir(manque){
    if((lance&&!FILMV.on)||fini||revele||pretIntro)return;pretIntro=true;try{froidFilm();}catch(e){} /* (2026-12-10, LE FILM LIE LE RESTE) à froid : ce que la puce doit encore lier pendant le film (la dernière question qu'on lui pose avant le menu) */try{paqFilmPart();}catch(e){}try{cielPleinLance();}catch(e){} /* (2026-12-24) le ciel complet, derrière tout le reste : voir cielApres (rendu/ciel2.js) */ window.__ccFilmPart=true;introNote(manque);try{guichetNoteProg('prêt');}catch(e){} /* (2026-12-15, lot C) la ligne « programmes » : nés, envoyés, en file, par demandeur (rendu/guichet-puce.js) */ /* (2026-11-13) __ccFilmPart : le chargement dense s'arrête (voir DENSE) */
    if(CHARGE_ORDI&&sansGesteSon()){try{gomAvance(48000);}catch(e){}}else try{ouvrir();}catch(e){} /* (2026-12-14) sur l'ordinateur, personne n'a encore cliqué : le son attend le clic sur la boule (tapBoule), sinon Chrome le fait naître endormi et l'écrit dans la console */ /* le son du jeu (initAudio) se prépare ICI, sous le serpent : plus au toucher */
    if(FILM_CH&&FILM_BANQUE){try{if(window.CCSON&&window.CCSON.filmDebut)FC.banque=window.CCSON.filmDebut()?1:0;}catch(e){}} /* (2026-11-15, LE FILM CHARGE LE RESTE) la 2e banque de sons : son fichier est LU ici (l'arrêt d'avant-film, sous le serpent : rien d'autre ne travaille), le film n'aura qu'à relever ses sons, par tranches */
    if(FILMV.on){window.__introCouvre=true;window.__introPause=true;FC.restait=filmReste();FC.fin=FC.restait?0:performance.now();if(VITE.suite&&!manque)suiteOuvre(); /* (26/12/2026) le menu est prêt : la puce passe à la suite derrière le film (moteur/suite-puce.js) */return;} /* le film joue déjà : le menu est prêt, le jeu se tait jusqu'à l'ouverture (menuPret9) */
    /* LE JEU SE TAIT UN INSTANT AVANT LE FILM : sa boucle (donc ses rendus 3D, mis en file au processeur graphique) s'arrête INTRO_DRAIN ms avant que le film ne dessine sa 1re image — mesuré sur le Mac ×4 :
       400-500 ms d'intervalle entre la 1re et la 2e image du film (rendu d'avant : 3 ms ; sans le son : le même), le temps que la file graphique se vide. `?introdrain=0` = sans cet arrêt. */
    const go=function(){if(CTX_RELANCE){try{finRapide();}catch(e){try{secours();}catch(e2){}}return;} /* (2026-12-14, lot 2) relancé après une coupure de la 3D : pas de film, le menu par un fondu court */
      if(PREMIER_FONDU&&GUI.on&&GUI.msMin<1e8&&GUI.msMin>=PREMIER_MS){try{if(window.__ccNote)window.__ccNote('intro','premier lancement (le programme le plus vite rendu : '+Math.round(GUI.msMin)+' ms) : pas de film, le menu par un fondu');}catch(e){}try{fonduDoux();}catch(e){try{secours();}catch(e2){}}return;} /* (2026-12-14, lot 4, `?premier=fondu`) voir LE PREMIER LANCEMENT SANS FILM */
      if(INTRO_AP===2&&!touchRetenu)return; /* mode 2 : le film attend le toucher (le clic ou une touche appelle lancer) */
      if(touchRetenu)lancer(!!(preAC&&preAC.state==='running'));else essaiAuto(0);}; /* (2026-11-09, debug) hors du geste : « avec son » seulement si le contexte tourne vraiment ; sinon le film passe muet et la casse sonne au toucher (son(false)) */
    if(INTRO_DRAIN>0){window.__introCouvre=true;setTimeout(go,INTRO_DRAIN);}else go();
  }
  function introPoll(){
    if((lance&&!FILMV.on)||fini||revele||pretIntro)return;
    const manque=introPrete();
    try{introLibere(manque,performance.now());if(window.__ccLance)window.__ccLance('lib',{lib:INTRO_LIB,vu:INTRO_VU,manque:manque});}catch(x){} /* (2026-12-15, lot E) le résumé du lancement : moteur/resume-lancement.js */
    if(!manque){introPartir('');return;}
    if((window.__ccTempsVu?window.__ccTempsVu():performance.now())>(PAQ.on&&manque==='lier'?paqPlafond():INTRO_PLAFOND)){introPartir(manque);return;} /* (2026-12-15, lot E, ?sans=tempsvu) le temps passé page cachée ne compte plus dans le plafond : voir LE TEMPS VU, page/debut-corps.html */ /* (2026-12-14, LES PAQUETS) le film ne part plus au plafond quand le menu n'est pas lié : il tournerait sur une puce qui compile (audit P5). Le serpent tient jusque-là (47 s au plus) */
    const t9=performance.now();if(t9-IK.pn>5000){IK.pn=t9;try{if(window.__ccNote)window.__ccNote('attente','mode '+INTRO_AP+' · attend « '+manque+' » à '+(Math.round(t9/100)/10)+' s');}catch(e){}} /* où en est le chargement, toutes les 5 s : si l'app est tuée avant « prêt », la dernière ligne dit ce qui retenait le film */
    setTimeout(introPoll,FILMV.on?30:100);
  }
  if(INTRO_AP&&!DEMO&&!BALADE&&!SIMU_JEU&&!/[?&]depart=toucher\b/.test(location.search))setTimeout(introPoll,300);
  else if(!DEMO&&!BALADE&&!SIMU_JEU&&!/[?&]depart=toucher\b/.test(location.search))setTimeout(function(){essaiAuto(0);},BOULE?(DEPART_LENT?500:40):1700); /* (?depart=toucher : l'ancien départ au toucher) */
  if(BALADE||SIMU_JEU)setTimeout(finRapide,80); /* (atelier des nuages, simulateur) droit au jeu, sans l'intro */
  raf=requestAnimationFrame(boucle);
  let vuRev=false;
  window.__ccIntroAuto={lancer:lancer,tapBoule:tapBoule,lance:function(){return lance;},pret:function(){return pretT!==null;},fini:function(){return fini;}}; /* (2026-11-07, banc iPhone automatique : banc-iphone.js touche l'écran titre tout seul ; inerte sinon) */
  FILMV.t0=performance.now();
  if(FILMW.on&&(!FILMW.vite||FILMV.on))try{FILMW.accroche({cv:cv,sp:sp,SPR:SPR,chCl:chCl,geo:function(){prepVite();return ETS.boule;},T0:bouleT0,repli:filmRepli,main:filmMain,e:function(){return ETS.boule;},boule:function(c,t){dBoule(c,t,ETS.boule||(ETS.boule=geoLabSphere()));},lit:function(){return[tLance,latV,pretT,tapT,presFin,tenuJeu?1:0,bYaw,bPit,bVy,bVp,bDown?1:0,W,H,S,ku,lance?1:0,fini?1:0,casse?1:0,manuel?1:0,bTP];},K:{BOULE_PLACE:BOULE_PLACE,NLUM:NLUM,ZONES:ZONES,GLYPHES:GLYPHES,PRES_FIN:PRES_FIN,TOUCHE_BOULE:TOUCHE_BOULE,INV_GESTE9:INV_GESTE9,PCI_ON:PCI_ON,PCI_60:PCI_60,FIB_GLISSE:FIB_GLISSE,BOULE_ANCIEN:BOULE_ANCIEN,BOULE_PRET_T:BOULE_PRET_T},src:{borne:borne,lisse:lisse,sort3:sort3,halo:halo,pciSaute:pciSaute,lueur:lueur,couleurPlanete:couleurPlanete,vignettePeint:vignettePeint,cloche:cloche,dBoule:dBoule,dToucheBoule:dToucheBoule,dAttenteJeu:dAttenteJeu,dPresente:dPresente,rendu0:rendu0}});}catch(e){} /* (2026-11-15, lot SONDEOC, `?plus=filmworker`) le Worker du film reçoit l'état et le TEXTE des fonctions de dessin (voir film-worker.js) */
  if(FILMW.avant){if(FILMV.on&&!FILMW.avant.mort&&FILMW.avant.repris)try{filmRepris(FILMW.avant);}catch(e){}else FILMW.avant.arrete('refusé par l\'intro');} /* (26/12/2026, app) LE FILM AVANT LE JEU : voir film-worker.js */
  window.dbgIntro={TL:TL,construitSon:function(A,t0,d){const r=construitSon(A,t0,d);r.suite();r.acte3();return r;},
    voir:function(t,id){manuel=true;forceId=id||null;if(!lance){lance=true;RM=reduit();eteintTitre();}if(!LOGO||!Object.keys(ETS).length){mesure();prepare();}
      if(t<TL.casse){casse=false;ECL=null;if(vuRev){vuRev=false;sp.id='splash';sp.style.cssText='';}}else if(!casse)casser(TL.casse,true);
      if(casse&&!vuRev){vuRev=true;sp.id='';sp.style.cssText='position:fixed;inset:0;z-index:1000;display:block;pointer-events:none;overflow:hidden;background:transparent';} /* (banc) le voile transparent : on voit le jeu dessous */
      rendu(t);return{W:W,H:H,S:S};},
    mesure:function(){mesure();prepare();return{W:W,H:H,S:S,etapes:TPS};},
    calme:function(){return{bons:calmeBons,chauffeIntro:chauffeOk,rs:document.readyState,ms:Math.round(performance.now()-calmeT0)};}, /* (2026-11-08) pourquoi le film attend encore */
    film:function(){return{on:FILM_CH,ms:FILM_MS,part:Math.round(FC.part),restait:FC.restait,fin:Math.round(FC.fin),pret:Math.round(FC.pret),tap:Math.round(FC.tap),noir:{tranches:FC.nN,ms:Math.round(FC.msN),sup20:FC.kN,sup34:FC.k34N},tranches:FC.n,msTranches:Math.round(FC.ms),pire:Math.round(FC.pire*10)/10,histo:FC.h.slice(),sansTranche:FC.sautees,faim:FC.faim|0,gabarits:{on:FILM_GAB,tranches:FC.gN,ms:Math.round(FC.gMs),fin:Math.round(FC.gFin)},banque:FC.banque,images:IK.n,sup20:IK.k,sup34:FC.k34,pireImage:Math.round(IK.mx),reste:filmReste(),longs:FC.longs.slice(),vite:Object.assign({menu:Math.round(FC.serp)},FILMV)};}, /* (2026-11-15) LE FILM CHARGE LE RESTE */
    labels:Object.keys(LABELS),
    boule:function(o){if(o.pret!==undefined)pretT=o.pret;if(o.tap!==undefined)tapT=o.tap;}, /* (banc) l'instant où c'est prêt / où l'on appuie */
    toucher:function(x,y){TOUCH=x==null?null:{x:x,y:y};}, /* (banc) l'endroit où l'écran casse */
    prise:function(){priseFaite=false;GAMECV=null;demanderPrise();}, /* (banc) la photo du jeu pour les loupes : la boucle la prend à sa prochaine image */
    etat:function(){return{muet:filmMuet,label:LAB_ID,lentille:!!GAMECV,tuiles:MESH&&MESH.tuiles?MESH.tuiles.length:0,lance:lance,fini:fini,casse:casse,doux:doux,RM:RM,manuel:manuel,erreurs:erreurs,t:lance?(performance.now()-tLance)/1000-latV:null,K:K,son:iAC?iAC.state+'@'+iAC.currentTime.toFixed(2)+' lat='+latV.toFixed(3):null};}};
})();
