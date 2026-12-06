# Casting de la vidéo portfolio — suivi

Le casting joue les courses sans écran (une course par processus, rejeu contrôlé : même empreinte, même nombre d'images), y cherche les beaux
moments et dit, pour chaque scène, la graine, les pilotes, la main et les moments avec leurs temps. Les rejeux vivent dans le labo (`$VIDEO_LABO`,
hors du dépôt) ; ici, les outils et les listes de scènes (`scenes/`).

## Les outils
| fichier | ce qu'il fait |
|---|---|
| `moments.js` | le détecteur : pose des courses sur une grille de 0,1 s (route 0 ou toutes), trouve dépassements, vols en groupe, croisements en l'air, voiture au-dessus d'une autre, raccourcis, figures, atterrissages, morts ; note une graine |
| `classer-graines.js` | le détecteur sur les parties déjà jouées : classe les 48 graines de l'échelle |
| `ryzen-pilotes.js` | refait les pilotes d'une génération du Ryzen (branche `evolution-ryzen`) et vérifie qu'ils sont identiques |
| `jouer-lot.js` | joue un lot de courses (4 à la fois au plus), garde rejeu + partie, contrôle chaque course dans un processus neuf |
| `choisir-meute.js` | choisit N pilotes d'un lot pour une meute (fenêtre de 20 s la plus riche, pas de clones) |
| `vue-dessus.js` | la page « vue du dessus » d'une scène : trajectoires, zoom qui suit la meute, liste des moments |
| `cent-crashs.js` | cent morts vraies et variées (note de spectacle + quotas par cause, map, pilote) |
| `maps-une-par-une.js` | pour chaque map, les plus belles fenêtres de 10 s (toutes routes, une voiture) |
| `doubler-un-par-un.js` | l'expert et 4 à 6 bots : une avance au départ pour chacun, qu'il les double un par un |
| `mine-enregistre.js`, `mine-rejouer.js` | l'épreuve « palier imposé, grotte tenue » gardée en rejeu avec ses écritures, et son contrôle |

## Les scènes
| scène | état |
|---|---|
| meute tout public (ch1, ch7) | vivier en cours (26 pilotes × 3 graines, 6000740 d'abord) |
| maps une par une (ch2, ch7) | `scenes/maps-une-par-une.json` : 5 fenêtres par map, sur les parties de l'échelle (jeu v1627) ; à rejouer en rejeux contrôlés |
| la mine (ch5) | le studio préfère une course NATURELLE : machine meurt au palier 30 dans le S d'une grotte sur 6000925 et 6000037 ; lot `lot-mine-naturelle.json` (machine contre frein-60) à jouer |
| cent crashs (ch5) | `scenes/cent-crashs.json` (100 morts sur 756, 13 pilotes, 6 maps) ; rejeux à faire |
| meute d'une génération, évolution en un plan, pose longue (ch4) | pilotes du Ryzen prêts (gén. 1, 10, 51, 100, 208, 215) |
| l'expert contre la meute (ch1, ch6) | `doubler-un-par-un.js` prêt ; le génome attendu de Sacha |
| Sacha et Léo | ne se rejouent pas (ni graine ni touches, autres versions du jeu) : `scenes/sacha-leo.json` |
