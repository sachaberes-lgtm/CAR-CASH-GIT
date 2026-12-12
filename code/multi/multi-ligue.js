/* ===== LES LIGUES DU MULTIJOUEUR, BRANCHÉES SUR LA CLASSE DE PILOTE (2026-12-12, Sacha : « la voiture E, tu la débloques lors de ta première partie en
   rang E : c'est lancer une partie multijoueur, la mission » ; refait à la fusion sur main, Sacha : « oui, fusionne sur main ») =====
   La ligue du joueur (SAVE.d.ex.classe, voitures/classes-atelier.js) suit la PLUS HAUTE classe de pilote jamais atteinte (PILOTE.etat().max,
   multi/multi-recompenses.js : 0 = E … 5 = S). ligueAtteinte(lettre) fait tomber les missions `ligue1`…`ligue6` (missions/table.js), qui donnent
   les six japonaises ; une classe sautée compte, et le record ne baisse jamais (une descente de classe ne reprend rien).
   · au FEU (le serveur donne l'heure du départ : la course à plusieurs est lancée) : la ligue de la classe atteinte, au moins la E — le premier départ
     donne LA GAMINE, et un pilote déjà monté avant cette mise à jour reçoit ses ligues dès sa course suivante ;
   · après chaque course JUGÉE (PILOTE.juger, à ma mort ou à la fin) : une montée de classe ouvre la ligue tout de suite.
   Deux crochets qui enveloppent MULTI.appel et PILOTE.juger sans toucher au cœur : l'appel d'origine suit son chemin, intact, même si la ligue échoue. */
function ligueDuPilote(){try{const P=PILOTE.etat();ligueAtteinte(PILOTE.nom(P.max|0));}catch(e){console.warn('ligue',e);}}
{const appel0=MULTI.appel;
  MULTI.appel=function(n,a){if(n==='feu'&&MULTI.course)ligueDuPilote();return appel0.apply(this,arguments);};
 const juger0=PILOTE.juger;
  PILOTE.juger=function(){const r=juger0.apply(this,arguments);if(r&&!r.prive)ligueDuPilote();return r;};}
