# VÉRIF DES INTERRUPTEURS `?sans=` (13/12/2026, Ryzen, session verif-interrupteurs, tâche 18)

Base : `origin/optimisation-ultime` f08ad4a2d (v1740, `opti-restes-multi` fusionné ; il n'ajoute qu'un banc, `outils/multi/banc-restes-multi.cjs`, **aucun interrupteur**).
`opti-grotte` n'est pas fusionné (aucune trace dans `git log origin/optimisation-ultime`) : pas vérifié.
Rien n'a été corrigé.

## Comment
Banc : `outils/banc-interrupteurs/verif.cjs` (nouveau). Un Chrome sans fenêtre et muet (`--mute-audio`, `sfx`/`mus`/`vox` à false, contrôlé avant chaque course),
profil gardé, format iPhone (390×844, tactile, écran 390×844 : `TEL_NATIF` est donc VRAI, `?tel=1` = ALLEGE), une page neuve par cas,
le serveur de salles local (`serveur-multi/serveur.cjs`, port 18501) qui sert aussi le jeu. Verrou commun pris par lots de 4 cas.
- Survivant : `?dev=1&lecon=non&plaque=0&essai=1&palier=1&carte=nuages&bots=7&tel=1` + `&sans=<nom>`, tapes au centre jusqu'à `dbgMulti().on`, pilote auto, 30 s après le départ.
- Solo : `?colonne=0&tel=1&simu=1&garde=1&intro=ancien&attente=0` + `&sans=<nom>`, `dbgJouer()`, `dbgAuto(1,0,{nit:0})`, 30 s.
- Compté : exceptions JS (`Runtime.exceptionThrown`) et `console.error`, du chargement à la fin.
- PC saturé par l'évolution des bots : aucune mesure d'i/s ici, seulement « ça tourne sans erreur ».

## Où chaque interrupteur est lu
| interrupteur | fichier | mode testé | garde |
|---|---|---|---|
| lodloin | multi/multi-depart.js:312 | Survivant | ALLEGE (via LOD.on) |
| lodbrume | multi/multi-depart.js:364 | Survivant | ALLEGE |
| ombreloin | multi/multi-depart.js:365 | Survivant | ALLEGE |
| etiqlegere | multi/multi-depart.js:985 | Survivant | ALLEGE |
| horspiste | multi/multi-coeur.js:787 | Survivant | — |
| flammesvues | multi/multi-trainees.js:40 | Survivant | — |
| allocmulti | multi/multi-coeur.js:787 | Survivant | — |
| guettefruits | multi/multi-pouvoirs.js:567 | Survivant | — |
| murelente | multi/multi-pouvoirs.js:451 | Survivant | — |
| filetraf | multi/multi-coeur.js:787 | Survivant | — |
| partagebots | multi/multi-depart.js:218 | Survivant | — |
| videbots | multi/multi-depart.js:219 | Survivant | ALLEGE |
| hcclent | moteur/cadence.js:389 | solo | TEL_NATIF |
| ecolelente | interface/auto-ecole.js:150 | solo | TEL_NATIF ; ne joue qu'à l'auto-école |
| hudglisse | moteur/cadence.js:287 | solo | TEL_NATIF |

## Résultats
**Les 15 interrupteurs passent : 0 exception JS, 0 `console.error`, aucun écart avec la référence.**

| cas | mode | page charge | course 30 s | erreurs JS | état à la fin |
|---|---|---|---|---|---|
| (référence, sans rien) | Survivant | oui | oui | 0 | en course, 7 rivales, 358 km/h |
| (référence, sans rien) | solo | oui | oui | 0 | en course (drive) |
| lodloin | Survivant | oui | oui | 0 | en course, 7 rivales |
| lodbrume | Survivant | oui | oui | 0 | en course, 7 rivales |
| ombreloin | Survivant | oui | oui | 0 | en course, 7 rivales |
| etiqlegere | Survivant | oui | oui | 0 | en course, 7 rivales |
| horspiste | Survivant | oui | oui | 0 | en course, 7 rivales |
| flammesvues | Survivant | oui | oui | 0 | en course, 7 rivales |
| allocmulti | Survivant | oui | oui | 0 | en course, 7 rivales |
| guettefruits | Survivant | oui | oui | 0 | en course, 7 rivales |
| murelente | Survivant | oui | oui | 0 | en course, 7 rivales |
| filetraf | Survivant | oui | oui | 0 | en course, 7 rivales |
| partagebots | Survivant | oui | oui | 0 | en course, 7 rivales |
| videbots | Survivant | oui | oui | 0 | en course, 7 rivales |
| hcclent | solo | oui | oui | 0 | en course (drive) |
| ecolelente | solo | oui | oui | 0 | en course (drive) |
| hudglisse | solo | oui | oui | 0 | en course (drive) |

## Ce qui n'a PAS été vérifié
- `opti-grotte` : pas fusionné, pas vu.
- Seulement « ça charge et ça tourne 30 s sans erreur ». L'image n'a pas été comparée avec et sans l'interrupteur, et le gain n'a pas été mesuré (PC saturé par l'évolution des bots : i/s non fiables).
- Survivant : une seule carte (nuages, palier 1). Personne n'a été éliminé et la partie n'a pas été finie en 30 s : la fin de partie, le retour au menu et le vidage d'après la partie (`videbots`) n'ont pas été parcourus. `lodbrume` (au-delà de 220 m) et `ombreloin` (au-delà de 60 m) ne jouent que si des rivales s'éloignent assez, ce que 30 s n'assure pas.
- `ecolelente` ne joue qu'à l'auto-école : une course solo ne passe pas par son code. Il faudrait une leçon de l'auto-école pour le vérifier vraiment.
- `hcclent`/`hudglisse` : Chrome émulé (tactile, écran 390×844, donc TEL_NATIF vrai), pas un vrai iPhone ni l'app.
- `console.warn` non compté ; pas de photo d'écran.
