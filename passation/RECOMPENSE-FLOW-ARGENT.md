# Flow et argent, ajoutés à la note (13/12/2026)

La note n'est pas réécrite. On lui ajoute deux termes, plafonnés, pour que les bots cherchent les trois à la fois : survivre, faire du flow, gagner de l'argent.

## L'expert (morts par minute, plus bas = mieux)

`note = note de morts − bonus`, `bonus = min(0,04 ; 0,025×flow/4 + 0,025×argent par minute/20 000)`.

Sans flow ni argent mesurés, le bonus vaut 0 et la note est celle d'avant, au chiffre près. Deux fois plus de morts (0,74 contre 0,37) restent pire même avec le bonus au maximum (0,70). Le sacre regarde toujours les morts, pas le bonus.

## Le Ryzen (F = palier + spectacle − écart, plus haut = mieux)

`F = F d'avant + bonus`, plafond **0,25** de palier (poids 0,15 et 0,15). Les figures et les raccourcis du spectacle ne sont pas touchés. Sans les mesures, le bonus vaut 0.

## Mesure, même budget (8 jours de Xeon, 2 graines, épreuve simulée)

Départ : 0,41 mort/min, flow 1 (sur 4), 5 000 d'argent/min. Le plein possible des morts est 0,20 dans le monde riche et 0,37 dans le monde pauvre.

| | morts/min riche | flow du champion | argent/min | morts/min pauvre | argent/min |
|---|---|---|---|---|---|
| avant (morts seules) | 0,333 (0,296 / 0,370) | 1,35 | 3 040 | 0,416 (0,403 / 0,429) | 3 306 |
| après (morts + flow + argent) | 0,357 (0,349 / 0,365) | 1,00 | 4 993 | 0,410 (0,408 / 0,412) | 4 957 |

La population, à la fin, argent/min : 2 970 avant, 4 184 après (monde riche) ; 3 292 avant, 4 857 après (monde pauvre). Le flow de la population : 0,95 avant, 1,02 après (riche).

Figures et raccourcis ne sont pas dans la note. Monde riche, figures du champion : 1,25 → 0,65 (avant) et 1,25 → 0,97 (après). Effet de bord.

Deux graines : l'écart de morts du monde riche (0,333 contre 0,357) est dans la dispersion des graines. Ce qui se voit, c'est l'argent, qui ne s'effondre plus quand la sélection ne regarde que les morts.

## La boucle, mesurée et laissée éteinte

Mémoire du sacre (192 graines), souche, note hors validation, phase B dès la génération 8 : au même budget, aucun ne bat la boucle actuelle (monde riche, champion à 0,333 mort/min ; les leviers finissent entre 0,341 et 0,370). Le code est là. Les clés ne sont pas dans `config.json`.

## Époque

**Oui, une nouvelle époque, des deux côtés.** La population est gardée. Les épreuves déjà jouées ne comptent plus.

- Expert : `epreuve.js` écrit l'argent (`money`). Le flow (`FLOW.lv`) était déjà dans le journal.
- Ryzen : `enfant.js` est dans l'époque des courses. Il note le flow toutes les 5 s et l'argent par minute déjà calculé par le bilan. `cfg.note` change aussi : l'époque des notes recalcule les scores.

`modele.js`, `yeux.js`, `doigts.js` ne sont pas touchés.

## Relancer

Ne rien arrêter sur les PC avant d'avoir lu ça. Ne pas arrêter `projection.js`. Ne pas fusionner dans `main`.

Xeon, `C:\Users\sacha\code\CASH-CAR-bots-ecurie` :

```
ml\usine.cmd arreter expert
```

Attendre que `ml\usine.cmd tableau` dise l'expert arrêté.

```
git fetch origin
git merge --no-edit origin/cursor/plateau-selection-2d87
ml\usine.cmd expert --nouvelle-epoque
```

Ryzen, `C:\code\CASH-CAR-evolution` :

```
ml\evolution\arreter.cmd
git fetch origin
git merge --no-edit origin/cursor/plateau-selection-2d87
ml\evolution\lancer.cmd
```

Le relancement ouvre l'époque tout seul (les fichiers ont changé). `--nouvelle-epoque` sur le Xeon évite le blocage « BLOQUÉE : nouvelle époque » de l'usine.
