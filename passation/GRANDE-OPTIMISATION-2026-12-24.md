# GRANDE OPTIMISATION (branche `grande-optimisation-multi`, 24/12/2026) — où en est-on

RIEN N'EST POUSSÉ : ni `main`, ni le serveur Render, ni Apple. Sacha doit dire oui avant.
Worktree : `~/cash-car/grande-optimisation-multi`. Mesures iPhone : app **CC BANC** seulement (`com.sachaberes.carcash.banc`), jamais la vraie app.

## Fait et commité
- v1782 / v1783 : le SURVIVANT (bots, écrans, récompenses), boutique, ICEBERG, départ.
- v1784 : LES TROIS COFFRES à la place de la machine à sous ; passe de tous les sons.
- v1785 : le SURVIVANT en anglais (`multi/multi-langue.js`, `?sans=mulangue` = avant), petits écrans ; connexion plus tenace.
- Bancs : `outils/nav.cjs` (dont `neuf`, `relais`, `gele`), `outils/multi/banc-coupures.cjs`, `outils/banc-pause/fond-solo.cjs`,
  `outils/banc-coffres/`, `outils/banc-son/{parcours,sonde-jeu,telephone}.cjs`.

## Vérifié
- Coupures du SURVIVANT (connexion, recherche, grille, course, mort ; fermé net, muet, arrière-plan 6 à 40 s) : retour en course ou message clair.
- Arrière-plan en solo (menu, garage, course, coffres) : 7 contrôles sur 7.
- Nouveau joueur, pause, mort, podium et coffres en anglais, 667×375 et 375×667.
- iPhone 13 Pro (mesures d'avant ce lot) : 60 i/s de médiane, 2,4 à 2,6 ms de JavaScript par image, N1 en 585×1266.

## Reste
1. Graphismes au maximum à performances égales (avant / après sur l'iPhone).
2. Dernier tour sur la chauffe (passages longs, CC BANC).
3. Équilibrage, sauvegarde, premier écran de mort d'un nouveau joueur.
4. Points Apple (jeu d'argent simulé, « d'où viennent les codes ? », note au testeur).
5. App d'essai refaite et vérifiée sur l'iPhone, tous les contrôles, puis l'accord de Sacha.

## Jamais écouté à l'oreille
Tous les sons ont été vérifiés par mesure seulement.
