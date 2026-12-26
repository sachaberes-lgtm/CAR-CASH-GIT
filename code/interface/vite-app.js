/* ===== LES CHARGEMENTS PLUS COURTS DE L'APP (2026-12-25, Sacha : « le temps de chargement de lancement, et quand on lance des parties, il est trop long, essaye de le réduire au maximum » ;
   puis : « tu fais que sur l'application mobile, tu fais pas sur le Vercel ») =====
   Une correction = un nom dans la liste. VITE.<nom> est vrai SEULEMENT dans l'app iPhone (EN_APP) : le site, ordinateur et téléphone, ne passe jamais par ces chemins.
   `?sans=vite` éteint tout ; `?sans=vitefilm` (ou deux à la fois : `?sans=vitefilm,viteguichet`) éteint une seule correction. Au banc, l'app se simule par `?app=1` (en local).
   · film : le film d'intro part dès que la page est lue, dessiné par un Worker ; le jeu charge dessous (moteur/film-worker.js, moteur/intro-161.js) ;
   · menu : le menu n'attend plus que ce qu'il montre — ni la ville (gameplay/ligne-parfaite.js), ni ce qu'aucune de ses images ne dessine (guichetRecule, rendu/guichet-puce.js) ;
   · halo : le halo de l'image naît avec UN programme au lieu de 9, les rapides prennent le relais au menu (haloUn, rendu/triptyque-bloom.js) ;
   · passe : deux programmes « passe-partout » remplacent les treize variantes de peinture et de petits objets du menu, et leurs semblables en course (rendu/passe-partout.js) ;
   · lecture : les programmes de l'écran titre partent à la puce dès la première image, pendant que les étapes tournent (moteur/des-la-lecture.js) ;
   · ordre : le voile du départ n'attend plus ce qui ne se voit pas, et la puce prépare d'abord ce que la première image de la course montre (moteur/monde-pret.js) ;
   · suite : la puce ne se repose plus entre le film et la première course, et la map du prochain départ naît d'avance (moteur/suite-puce.js) ;
   · oeil : l'écran titre n'attend plus les programmes d'objets qu'il ne montre pas (moteur/oeil-menu.js). */
const VITE=(function(){const q=location.search,sans=function(n){return new RegExp('[?&]sans=([^&]*,)?'+n+'(,|&|$)').test(q);},V={on:EN_APP&&!sans('vite')};
  for(const n of ['film','menu','halo','passe','lecture','ordre','suite','oeil'])V[n]=V.on&&!sans('vite'+n);
  return V;})();
window.dbgVite=function(){return Object.assign({},VITE);};
