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
RESULTATS_ICI
