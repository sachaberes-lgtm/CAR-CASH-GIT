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
| `evolution-12-graines.js` | une course entière par génération et par graine : première mort, total, deux médianes, la course la plus proche de la médiane ; `--a-part` pour des graines hors médiane |
| `repartir.sh` | lance les courses d'un lot une par une quand une place est libre (1 place si la file de tournage dépasse 5 tickets) |
| `cent-crashs.js` | cent morts vraies et variées (note de spectacle + quotas par cause, map, pilote) |
| `maps-une-par-une.js` | pour chaque map, les plus belles fenêtres de 10 s (toutes routes, une voiture) |
| `doubler-un-par-un.js` | l'expert et 4 à 6 bots : une avance au départ pour chacun, qu'il les double un par un |
| `mine-enregistre.js`, `mine-rejouer.js` | l'épreuve « palier imposé, grotte tenue » gardée en rejeu avec ses écritures, et son contrôle |

## RÈGLE : régime MAX (6/12, 4 h 15, session chef)
Le tournage se fait en régime MAX (le studio : `ouvrir({regime:'max'})`, `faire-rejeu.js --regime max`). La route et les maps tirées dépendent du
régime : un rejeu en allégé ne vaut rien pour le tournage. `jouer-lot.js` joue en max par défaut ; chaque liste JSON porte un champ `regime` et
le régime lu dans chaque rejeu (`regime_du_rejeu`, `regime_verifie` N/N) ; chaque signal PRET l'écrit. Les labos en allégé (`casting/meute`,
`mine`, `expert`, `generations`) ne servent plus qu'à l'étude. Les rejeux du tournage sont dans `$VIDEO_LABO/casting/max/`.
Plafond : 3 courses sans écran à la fois.

## Les scènes
| scène | état |
|---|---|
| meute de niveaux (studio, ch3 B1, ch7) | **prête, max 7/7** : `scenes/meute-niveaux.json` — 6001147, 7 pilotes, décollage à 6,9 s, séparés 1,6 s en vol |
| meute tout public (ch1, ch7) | **prête, max 16/16** : `scenes/meute-tout-public.json` — 6000740, le décollage de 6,4 s existe en max |
| voiture seule et 12 fantômes (ch3, A1–A2) | **prête, max** : `scenes/seule-et-fantomes.json` — même réponse qu'en allégé |
| l'évolution en un plan (ch4) | **prête, max 5/5** : `scenes/evolution-un-plan.json` — 6000481 (Crypto City) : g1 et g10 tombent, g51, g100, g215 finissent ; accordée comme image (D1), PAS comme preuve |
| évolution sur 12 graines, course entière (ch4) | **prête, max 60/60** : `scenes/evolution-12-graines.json` — 1re mort médiane g1 98,1 · g10 68,9 · g51 148,2 · g100 159,6 · g215 193,5 s ; g10 sous g1, écrit tel quel |
| l'expert sur les 12 mêmes graines (ch6, écran de fin) | **accordée, max 12/12 sans écran** (validation/casting-expert-12-VERDICT.md : comparer la 1re mort seulement ; filmer seulement une graine exacte au navigateur) : `scenes/expert-12-graines.json` (`evolution-12-graines.js --a-part`) — 1re mort médiane 316,2 s, total 493,7 s (seconde chance 12/12) ; proche médiane 6001628 ; 6001184 et 6001221 à part, pas encore exactes au navigateur |
| l'expert contre la meute (ch1, ch6) | **accordée, max 7/7** : `scenes/expert-contre-meute.json` — d1760aa670de sur 6000481, six dépassements ; à l'écran : « les bots partent avec de l'avance » |
| la mine (ch5) | **max 2/2, exacts 2/2** : épreuve palier 30 sur 7000172 (`scenes/la-mine.json`, signal CASTING-mine-PRET) ; l'allégée 7000645 est gardée dans `la-mine-allege.json` ; la mine naturelle reste à chercher en max |
| cent crashs (ch5) | liste lue dans les anciennes parties (allégé) : à refaire en max |
| maps une par une, palier 1 → 30 (ch2) | ch2 les joue lui-même |
| meute d'une génération, pose longue (ch4) | lot `lot-generations-meute.json` à rejouer en max |
| Sacha et Léo | ne se rejouent pas (ni graine ni touches, autres versions du jeu) : `scenes/sacha-leo.json` |

## Constats
- Une course par processus, et un contrôle dans un processus neuf : sinon la sauvegarde du jeu passe d'une course à l'autre.
- Les parties anciennes de l'échelle (Node 24) ne se refont pas toujours sous Node 26 (6000925 s'écarte à 92 s ; 6000037 se refait jusqu'à 394 s).
- meneur-g1 fait au mètre près la course du témoin (même cerveau) : ne pas les mettre ensemble.
- Les longues courses risquent un écart entre Node et le V8 de Chrome ; les scènes de route 0 (< 70 s) n'en ont montré aucun.
