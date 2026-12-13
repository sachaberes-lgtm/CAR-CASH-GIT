# La main décomposée : la prédiction, écrite avant de jouer (28/11/2026, vers 22 h 30)

**Ce fichier est committé avant la première course** (`jouer.js` refuse de partir sinon). Après, on n'y touche plus : une correction s'écrit
dans `LISEZ-MOI.md`, datée.

Écrit par la session principale. Aucune course de cet essai n'a été jouée. **Ce que je savais en l'écrivant** : le dépouillement provisoire de
l'essai du handicap (21 graines complètes sur 48, `../handicap-essai/analyse/RAPPORT.md`) et les 27 premières courses de la main « machine ».

## 1. D'où vient la question

L'essai du handicap contient un pilote « machine » : le même cerveau que c0025 (mêmes gènes, mêmes réseaux), avec la main d'avant, sans aucune
limite humaine. Le concepteur avait parié + 1 à + 3 paliers. Mesuré sur 21 graines : **palier moyen 22,0 contre 6,8 pour le témoin**
(+ 15,3, intervalle à 99 % : 9,3 à 20,6), et le palier 30, le dernier, atteint dans 11 courses sur 27.

Donc ce n'est pas le cerveau de c0025 qui plafonne au palier 7 : c'est sa main. Mais la main « machine » change 17 réglages d'un coup.
**Question : lequel coûte les paliers ?** La réaction (200 ms au volant), le suivi (la main tient la ligne avec 150 ms de retard), les coups
de volant tirés, ou la nitro hachée ?

À quoi sert la réponse :
- **pour l'expert** (Sacha, 28/11 : il « peut avoir l'air robot ») : savoir quelle main lui donner ;
- **pour les bots qui doivent avoir l'air humain** : savoir ce que leur cerveau doit apprendre à compenser, puisque Sacha, avec une vraie main,
  atteint les paliers 15 à 20. Rappel de sa règle du 25/11, écrite dans `ml/bot/doigts.js` : « pas de reflexes surhumains ». **Aucune main plus
  rapide qu'un humain n'est candidate pour cette famille** ; cet essai ne valide aucun niveau.

## 2. Les six pilotes (`fabriquer.js`, un seul réglage changé chacun ; preuve dans `sortie-fabriquer.txt`)

| pilote | ce qui change | comparé à |
|---|---|---|
| `reaction-0` | main clavier, réaction des quatre canaux à zéro | témoin |
| `reaction-50` | main clavier, réaction divisée par deux (volant 100 ms au lieu de 200) | témoin |
| `sans-suivi` | main clavier, sans le suivi | témoin |
| `sans-coups` | main clavier, la flèche tenue au lieu des coups tirés | témoin |
| `nitro-tenue` | main clavier, la nitro tenue au lieu d'être hachée | témoin |
| `machine-reaction` | main machine, à laquelle on ajoute seulement la réaction du clavier | machine |

Le témoin, la main machine et `main-lente` (réaction × 1,5) ne sont pas rejoués : ce sont les courses de l'essai du handicap.

## 3. Ce qui sera joué

- 6 pilotes × 48 graines = **288 courses**, sur **les mêmes graines** que l'essai du handicap (6 000 000 + 37 × i, i = 0 à 47), `tmax` 900 s,
  régime allégé, 2 à la fois, graine par graine. Aucun jeton.
- **Contrôle avant tout** : le témoin rejoué sur la graine 6000000 doit rendre les empreintes de course, de vues et de touches écrites par
  l'essai du handicap. Sinon rien n'est joué.
- Pas d'arrêt en route sur les résultats. Si la nuit ne suffit pas, on ne lit que les graines où les six pilotes ont fini, et on le dit.

## 4. Ce qu'on mesure, et les règles écrites d'avance

Pour chaque pilote, la différence appariée (mêmes graines) du palier moyen et de la survie médiane, avec un intervalle à 99 % par tirage des
graines (2 000 tirages), comme dans l'essai du handicap.

- **« Compte »** : l'intervalle à 99 % sur le palier ne contient pas zéro **et** la différence vaut au moins 1,5 palier.
- **« La réaction fait l'essentiel »** si les deux sont vrais :
  (i) `reaction-0` − témoin ≥ la moitié de (machine − témoin) ;
  (ii) machine − `machine-reaction` ≥ la moitié de (machine − témoin).
- **« La réaction ne fait presque rien »** si `reaction-0` − témoin < 1,5 palier et machine − `machine-reaction` < 1,5 palier.
- Entre les deux : « la réaction compte, sans tout expliquer », et on nomme le réglage dont la différence est la plus grande.
- **L'ordre des doses de réaction** (0, 50 %, 100 % = témoin, 150 % = `main-lente`) : le palier moyen doit descendre à chaque dose. Test de
  tendance de Page sur les graines complètes, seuil 1 %. Si l'ordre n'est pas tenu, la réaction n'est pas une molette de niveau.
- Les additions ne sont pas exigées : la somme des cinq effets isolés peut ne pas faire machine − témoin (les réglages se combinent).

## 5. Mes paris (palier moyen, différence au pilote de comparaison)

| pilote | pari | pourquoi |
|---|---|---|
| `reaction-0` | + 3 à + 8 | le plus gros morceau, mais le suivi garde ses 150 ms |
| `reaction-50` | + 1 à + 4, entre le témoin et `reaction-0` | |
| `sans-suivi` | − 1 à + 2, signe incertain | le suivi est aussi une aide : sans lui la main lâche la ligne entre deux décisions |
| `sans-coups` | 0 à + 3 | |
| `nitro-tenue` | − 1 à + 1 | ne touche que la nitro |
| `machine-reaction` | − 8 à − 14 par rapport à machine (palier moyen 8 à 14) | la réaction seule reprend plus de la moitié de l'avance |

Pari d'ensemble : « la réaction fait l'essentiel », mais aucun réglage seul ne rend les 15 paliers.

## 6. Ce que l'essai ne dira pas

- Si un de ces pilotes ressemble à un joueur : le juge n'est pas lancé ici (les parties sont gardées, il pourra l'être).
- Ce que vaut chaque pilote à un palier donné : c'est le travail de l'épreuve à palier imposé (`ml/ecurie/etude/niveaux-par-palier`).
- Ce qui se passerait avec un autre cerveau que c0025 : la main et le cerveau ont été réglés ensemble.
- Pourquoi Sacha tient au palier 15 à 20 avec une vraie main : sans doute l'anticipation, non mesurée ici.
