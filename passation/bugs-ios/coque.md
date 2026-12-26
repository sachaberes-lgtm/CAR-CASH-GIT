# Chasse aux bugs iOS, zone coque : état au 26/12/2026, 14 h 50

**Pas terminé.** Arrêté par la limite d'utilisation, pas parce que tout est vu. 12 bugs corrigés sur `bugs-ios-coque` (base v1828), 2 bugs de pub corrigés par la zone image-son, 1 correction sans preuve laissée de côté.

## Corrigés

| Gravité | Ce que voit le joueur (ou Sacha) | Commit | Preuve |
|---|---|---|---|
| A | « Préparer » une mise à jour en direct l'envoyait déjà à tous les iPhone | `cd6f84e2a` | `publier-maj-depot-test.cjs`, avant et après |
| A/B | Une vraie mise à jour en direct partait avec les pubs de test | `2958219a1` | essais de publication, avant et après |
| B | Répondre à un message en course : la mise à jour s'appliquait, la course était perdue | `32f88547d` | Node, et simulateur avant et après |
| A/B | Téléchargement coupé : une version à moitié reçue pouvait être lancée | `32f88547d` | Node avant et après ; simulateur : après seulement |
| B | Un seul démarrage interrompu faisait refuser la mise à jour pour toujours | `32f88547d` | Node, avant et après |
| B | « Le jeu a calé » s'affichait parce que l'app avait dormi en arrière-plan | `d00600244` | `garde-depart-test.cjs` : 2 échecs sur 5, puis 5 sur 5 |
| A, rare | iOS tue la page en pleine course : tout l'argent de la course perdu | `5dc197cb3` | simulateur : 2 000 gagnés, 0 retrouvé ; après, tout est là |
| B | Page rechargée : la musique du jeu repartait par-dessus celle du joueur | `2dc205532` | simulateur, avant et après |
| B | Mise à jour qui plante : une minute sur l'écran de panne | `0a095182e` | Node : 1 échec, puis 12 sur 12 ; simulateur : avant seulement (63 s) |
| C | Stockage plein : RESTAURER et EFFACER ne tenaient pas au lancement suivant | `ce30b41ae` | vrai jeu sans navigateur, avant et après ; torture 53 sur 53 |
| C | EFFACER MA PROGRESSION gardait le pseudo et les rivaux du SURVIVANT | `74f5793d3` | vrai code du bouton, avant et après |
| C | Page Confidentialité : « : » seul en début de ligne | `9729fc06e` | vrai code de la page, avant et après ; pas revu en photo |

Dans `bugs-ios-image-son`, trouvés ici et posés là-bas : la course repartait sous la pub au retour de l'App Store, et le son du jeu se rallumait sous la vidéo (essai : 5 échecs sur 10, puis 10 sur 10).

## Soupçons, sans preuve
- **Écran qui reste allumé au menu** après une page tuée en course. La retouche est écrite, pas committée. Le seul essai fait (contexte 3D perdu) n'a pas montré le bug ; il faut tuer la page (`veille.mjs`).
- Copie du téléphone plus récente que celle de la page : la plus ancienne gagne (`plein.cjs`). Pas vu arriver sur iOS ; `veille.mjs` doit le dire.
- Prix d'Apple : si la demande ne répond jamais, elle n'est pas refaite avant le prochain lancement ; le jeu montre son prix en euros.
- Rotation au menu : mes deux échecs viennent d'une mesure prise pendant le chargement. À refaire avec `rota.mjs`.

## Vérifié sans bug
Contexte 3D perdu (le jeu se relance, l'argent est versé), alerte mémoire en course, rotation en course, en pause et à la reprise, écriture puis app fermée aussitôt, copier la sauvegarde. Relecture : achats Swift et JavaScript, aucune valeur forcée dans le Swift, fonctions et CSS absents d'iOS 16.4, Info.plist, manifeste de confidentialité, longueurs des textes de la fiche.

## Pas fait
- Arrière-plan puis retour dans chaque écran (`cycle.mjs`, écrit, jamais lancé).
- Bancs navigateur sortie, fond-solo, pub, integrite et adversaire : restés dans la file, aucun résultat. Le banc pause n'a pas été mis en file.
- Longue partie au hasard ; les deux passes complètes sans nouveau bug ; `temoin-test.cjs` et `publier-maj-test.cjs` sur le code final ; page d'essai refaite avec toutes les corrections.
- (Fait : `achats-test.cjs` et `garde-depart-test.cjs` sont bons sur le code des corrections, avant le dernier commit de `natif.js`.)
- Impossible ici : vrai iPhone, vrai achat, vraie pub, appel ou Siri, iOS 16.4 en vrai (simulateur en 26.5).

**Conditions d'arrêt :** la première est remplie (fichiers de la zone lus), la cinquième en partie. Les 2, 3 et 4 ne le sont pas : la certitude de 90 % n'est pas atteinte.
