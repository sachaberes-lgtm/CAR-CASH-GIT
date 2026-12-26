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
   · oeil : l'écran titre n'attend plus les programmes d'objets qu'il ne montre pas (moteur/oeil-menu.js) ;
   · vue : le voile du départ n'attend plus ce qui est derrière l'horizon — tunnels du canyon, tours et réclames au loin, portail du bout, auras lointaines (mprTard, moteur/monde-pret.js) ;
   · file : dès que JOUER est tapé, la pluie de cœurs et de billets de l'écran titre ne passe plus avant la route (mprMenu, moteur/monde-pret.js) ;
   · loupe : la loupe s'allume quand la puce l'a rendue, sans figer la première image de la course (rendu/loupe-caisse.js) ;
   · trait : rails, lueur et traits de la route en un seul programme, l'ombre de contact dans un programme du menu (rendu/passe-partout.js) ;
   · leger : tant que la puce prépare encore ses programmes après une installation, une partie ne COMMENCE pas par la jade ni par la ville, les deux maps les plus longues à préparer
     (tirageLeger, moteur/suite-puce.js) ; on y va toujours par un portail, et dès que la puce a fini elles reviennent au tirage ;
   · avant : le film d'intro part de la page de l'app, avant que le script du jeu soit lu ; le jeu le reprend en route (app-ios/natif/film-avant.js, moteur/film-worker.js) ;
   · grotte : le menu, JOUER et REJOUER n'attendent plus que la grotte soit taillée jusqu'au portail, seulement ce que le départ en montre (maps/grotte-tot.js). */
const VITE=(function(){const q=location.search,sans=function(n){return new RegExp('[?&]sans=([^&]*,)?'+n+'(,|&|$)').test(q);},V={on:EN_APP&&!sans('vite')};
  for(const n of ['film','menu','halo','passe','lecture','ordre','suite','oeil','vue','file','loupe','trait','leger','avant','grotte'])V[n]=V.on&&!sans('vite'+n);
  return V;})();
window.dbgVite=function(){return Object.assign({},VITE);};
