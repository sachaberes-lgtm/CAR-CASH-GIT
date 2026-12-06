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
| meute tout public (ch1, ch7) | **prête** : `scenes/meute-tout-public.json` — 6000740 (nuages, nuit), 16 pilotes à main humaine sans clones, 528 moments ; vue du dessus faite |
| voiture seule et 12 fantômes (ch3, A1–A2) | **prête** : `scenes/seule-et-fantomes.json` — 6000740, g215-1221f707 de 0,5 à 10,75 s ; la meute décolle à 6,4 s |
| la mine (ch5) | **prête** : `scenes/la-mine.json` — naturelle (machine 6000037, palier 30, mort dans le S à 394,65 s) ; épreuve 7000645 (machine meurt image 3007, frein-60 passe), rejouable avec ses écritures |
| l'expert contre la meute (ch1, ch6) | **prête** : `scenes/expert-contre-meute.json` — 6000481, d1760aa670de à main de robot, cinq bots doublés un par un de 11 à 27,5 s |
| l'évolution en un plan (ch4) | `scenes/evolution-un-plan.json` : 6001517 presque dans l'ordre ; recherche sur dix graines en cours |
| meute d'une génération, pose longue (ch4) | lot `lot-generations-meute.json` (six générations × 25-26 vivants sur 6000740) dans la file |
| cent crashs (ch5) | liste de 83 morts d'avant 85 s (`scenes/cent-crashs.json`) ; rejeux dans la file |
| maps une par une (ch2, ch7) | candidats lus dans les anciennes parties ; à refaire sur les courses contrôlées du casting (`maps-une-par-une.js` lit aussi les labos) |
| palier 1 → 30 | machine 6000037 (la mine naturelle) monte au palier 30 ; `paliers.js` lira la montée |
| Sacha et Léo | ne se rejouent pas (ni graine ni touches, autres versions du jeu) : `scenes/sacha-leo.json` |

## Constats
- Une course par processus, et un contrôle dans un processus neuf : sinon la sauvegarde du jeu passe d'une course à l'autre.
- Les parties anciennes de l'échelle (Node 24) ne se refont pas toujours sous Node 26 (6000925 s'écarte à 92 s ; 6000037 se refait jusqu'à 394 s).
- Les longues courses risquent un écart entre Node et le V8 de Chrome ; les scènes de route 0 (< 70 s) n'en ont montré aucun.
