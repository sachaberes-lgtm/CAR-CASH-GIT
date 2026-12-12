/* ===== LA LIGUE E AU PREMIER DÉPART À PLUSIEURS (2026-12-12, Sacha : « la voiture E, tu la débloques lors de ta première partie en rang E : c'est lancer
   une partie multijoueur, la mission ») =====
   Au FEU (le serveur donne l'heure du départ : la course à plusieurs est lancée, tout le monde a bâti sa piste), le joueur entre en ligue E :
   ligueAtteinte('E') (voitures/classes-atelier.js) fait tomber la mission `ligue1` (missions/table.js), qui donne LA GAMINE. Une fois pour toutes : le
   record ne baisse jamais, les départs suivants ne font rien. Les ligues D à S, elles, viennent du classement du multijoueur (le même appel, plus haut).
   Le crochet enveloppe MULTI.appel (multi/multi-coeur.js, le seul passage de tous les événements du serveur vers les écrans) sans toucher au cœur :
   l'événement suit son chemin d'avant, intact, même si la ligue échoue. */
{const appel0=MULTI.appel;
  MULTI.appel=function(n,a){if(n==='feu'&&MULTI.course)try{ligueAtteinte('E');}catch(e){console.warn('ligue E',e);}return appel0.apply(this,arguments);};}
