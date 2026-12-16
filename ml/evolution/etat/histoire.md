# Le récit de la sélection naturelle des bots

*Écrit par la sélection elle-même (`ml/evolution/histoire.js`), à partir de ses journaux, à la fin de chaque génération. Rien n'y est ajouté à la main ; les identifiants entre guillemets inversés (`77ab12cd`) sont les huit premiers caractères du nom d'un pilote, comme dans l'arbre généalogique (`arbre.html`). Dernière mise à jour : 16/12/2026 à 17 h 00.*

Les mots : le **palier** dit jusqu'où un pilote va dans une course ; l'**écart aux joueurs** dit à quel point il conduit autrement que les vrais joueurs (0 = comme eux) ; la **note F** = palier − 4 × écart décide qui reste. Le **témoin** est le pilote de départ, écrit à la main, jamais modifié. Le **champion** est le meilleur pilote prouvé sur des courses neuves ; au début, c'est le témoin. Le **coffre** : 40 courses qui ne servent jamais à l'entraînement, le seul vrai juge. Le **meneur** est le mieux noté des autres ; il tente parfois un **sacre** (rejouer contre le champion sur des courses neuves). Un **immigré** est une copie très changée du champion, ajoutée pour garder de la variété. Une **nouvelle époque** commence quand le jeu ou le bot change : les notes repartent de zéro et le champion doit se **revalider** face au témoin.

## Où on en est

1. **419 générations finies** depuis le 28/11/2026 à 00 h 46 (18 jours et 15 h) ; phase C, 3e époque ; la génération 419 est en cours.
2. 2 534 pilotes sont nés (dont 20 au départ), 2 508 ont été renvoyés, 26 vivent.
3. Le champion en titre est **`41253822`**, sacré à la génération 401 (palier 12,63, écart aux joueurs 1,53, note F 13,9, 264 courses).
4. Le meneur de la dernière génération (le mieux noté après le champion) est `07224c04` : palier 13,82, écart aux joueurs 1,48, note F 15,0, 60 courses.
5. Le témoin, pilote-voltige (c0025), jamais modifié : palier 6,98, écart aux joueurs 0,68, note F 9,4, 4080 courses.
6. 71 tentatives de sacre, 4 réussies. En moyenne, l'avance du meneur fondait de 1,35 point de note sur les courses neuves : c'est la part de chance qu'il avait eue à l'entraînement.
7. Dernière mesure du coffre (génération 401) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `41253822` va 4,97 paliers plus loin que le témoin (au-delà du bruit des courses (1,5 palier sur 40 courses)) et ressemble moins aux joueurs (écart +0,81).
8. **La sélection apprend-elle vraiment ?** 4 champions autres que le témoin ont été mesurés au coffre. Le dernier, `41253822`, y va 4,97 paliers plus loin que le témoin, au-delà du bruit des courses (1,5 palier sur 40 courses). 3 sur 4 vont plus loin que le témoin au-delà du bruit : sur des courses qui n'ont jamais servi à l'entraînement, la sélection a trouvé mieux que le pilote de départ.
9. Diversité : la distance moyenne entre les pilotes vivants est passée de 0,023 (génération 0) à 0,060 (génération 418) (0 = tous pareils).
10. La machine : 135 379 courses jouées, 0,0 % non mesurées ; 4 arrêts de plus d'une heure entre deux générations.

## Les mutations comptent-elles ?

La sélection garde les enfants qui ont eu les meilleures courses ; ça ne sert que si un enfant « bon » l'est vraiment, et pas seulement chanceux. La mesure le vérifie sans jouer une course de plus : chaque enfant joue les routes de sa génération de naissance, puis celles de la suivante ; si les mutations comptent, un enfant bon sur les premières l'est aussi sur les secondes. **Aujourd'hui : pas mesuré ici : les journaux de courses dépassent 100 Mo (lancer à part : node ml/evolution/mesure-tau.js).**

## Génération par génération

*De la plus ancienne à la plus récente.*

### Génération 0 — 28/11/2026 à 01 h 26

La population de départ : 20 pilotes, le témoin (pilote-voltige (c0025)) et 19 mutants de départ, des copies du témoin aux réglages un peu changés. Aucun renvoi. 280 courses jouées en 40 min. Coffre (nouvelle époque) : le champion est encore le témoin ; palier moyen 6,15 sur les 40 courses du coffre.

- Premier lancement : la population de départ est née.
- Contrôle d'identité réussi : le pilote fabriqué à partir du génome du témoin conduit exactement comme le fichier écrit du témoin, au bit près.

### Génération 1 — 28/11/2026 à 02 h 15

6 naissances (1 immigré, 4 mutations, 1 croisement). 6 renvois : les notes F les plus basses. 312 courses jouées en 49 min.

### Génération 2 — 28/11/2026 à 03 h 04

6 naissances (1 immigré, 3 mutations, 2 croisements). 6 renvois : les notes F les plus basses. 312 courses jouées en 49 min.

### Génération 3 — 28/11/2026 à 03 h 52

6 naissances (1 immigré, 3 mutations, 2 croisements). 6 renvois : les notes F les plus basses. Le meneur est `bbd840aa` : palier 8,05, écart aux joueurs 0,82, note F 4,7, 48 courses. 312 courses jouées en 48 min.

### Génération 4 — 28/11/2026 à 04 h 30

6 naissances (1 immigré, 3 mutations, 2 croisements). 6 renvois : les notes F les plus basses. Le meneur est `bbd840aa` : palier 7,64, écart aux joueurs 0,77, note F 4,6, 60 courses. 312 courses jouées en 38 min.

### Génération 5 — 28/11/2026 à 05 h 25

6 naissances (1 immigré, 1 croisement, 4 mutations). 6 renvois : les notes F les plus basses. Le meneur est `d52d353b` : palier 8,16, écart aux joueurs 0,83, note F 4,8, 48 courses. 360 courses jouées en 55 min. Validation : le meneur `d52d353b` rejoue contre le champion `19e3767c` sur 24 courses neuves. Son avance de note y est de −0,57 ± 1,17 (elle était de +1,48 à l'entraînement). Il n'est pas sacré : avance de note pas assez nette (il faut plus de 2 fois l'incertitude).

### Génération 6 — 28/11/2026 à 06 h 11

6 naissances (1 immigré, 4 mutations, 1 croisement). 6 renvois : les notes F les plus basses. Le meneur est `92baca8c` : palier 8,09, écart aux joueurs 0,86, note F 4,7, 48 courses. 312 courses jouées en 46 min.

### Génération 7 — 28/11/2026 à 06 h 51

6 naissances (1 immigré, 2 mutations, 3 croisements). 6 renvois : les notes F les plus basses. Le meneur est `92baca8c` : palier 7,93, écart aux joueurs 0,84, note F 4,6, 60 courses. 312 courses jouées en 40 min.

### Génération 8 — 28/11/2026 à 07 h 41

6 naissances (1 immigré, 5 mutations). 6 renvois : les notes F les plus basses. Le meneur est `92baca8c` : palier 7,91, écart aux joueurs 0,84, note F 4,5, 72 courses. 312 courses jouées en 50 min.

### Génération 9 — 28/11/2026 à 08 h 26

6 naissances (1 immigré, 2 croisements, 3 mutations). 6 renvois : les notes F les plus basses. Le meneur est `61331402` : palier 7,75, écart aux joueurs 0,81, note F 4,5, 60 courses. 312 courses jouées en 45 min.

### Génération 10 — 28/11/2026 à 09 h 14

6 naissances (1 immigré, 5 mutations). 6 renvois : les notes F les plus basses. Le meneur est `61331402` : palier 7,55, écart aux joueurs 0,82, note F 4,3, 72 courses. 360 courses jouées en 48 min. Validation : le meneur `61331402` rejoue contre le champion `19e3767c` sur 24 courses neuves. Son avance de note y est de −0,54 ± 1,07 (elle était de +0,95 à l'entraînement). Il n'est pas sacré : avance de note pas assez nette (il faut plus de 2 fois l'incertitude).

### Génération 11 — 28/11/2026 à 10 h 03

6 naissances (1 immigré, 1 croisement, 4 mutations). 6 renvois : les notes F les plus basses. Le meneur est `167015a4` : palier 7,82, écart aux joueurs 0,81, note F 4,6, 48 courses. 312 courses jouées en 49 min.

### Génération 12 — 28/11/2026 à 10 h 42

6 naissances (1 immigré, 2 croisements, 3 mutations). 6 renvois : les notes F les plus basses. Le meneur est `a50c97b7` : palier 7,57, écart aux joueurs 0,79, note F 4,4, 84 courses. 312 courses jouées en 39 min.

### Génération 13 — 28/11/2026 à 11 h 23

6 naissances (1 immigré, 2 croisements, 3 mutations). 6 renvois : les notes F les plus basses. Le meneur est `c7dadd65` : palier 8,50, écart aux joueurs 0,81, note F 5,2, 48 courses. 312 courses jouées en 41 min.

### Génération 14 — 28/11/2026 à 12 h 01

6 naissances (1 immigré, 2 croisements, 3 mutations). 6 renvois : les notes F les plus basses. Le meneur est `c7dadd65` : palier 8,19, écart aux joueurs 0,82, note F 4,9, 60 courses. 312 courses jouées en 38 min.

### Génération 15 — 28/11/2026 à 12 h 49

6 naissances (1 immigré, 2 croisements, 3 mutations). 6 renvois : les notes F les plus basses. Le meneur est `a8df36fb` : palier 8,04, écart aux joueurs 0,81, note F 4,8, 72 courses. 360 courses jouées en 48 min. Validation : le meneur `a8df36fb` rejoue contre le champion `19e3767c` sur 24 courses neuves. Son avance de note y est de +0,03 ± 0,56 (elle était de +1,25 à l'entraînement). Il n'est pas sacré : avance de note pas assez nette (il faut plus de 2 fois l'incertitude).

### Génération 16 — 28/11/2026 à 13 h 54

6 naissances (1 immigré, 3 croisements, 2 mutations). 6 renvois : les notes F les plus basses. 352 courses jouées en 43 min. Coffre (nouvelle époque) : le champion est encore le témoin ; palier moyen 6,15 sur les 40 courses du coffre.

- Nouvelle époque : modele.js a changé (le jeu, les yeux ou la main du bot). Les notes repartent de zéro ; les pilotes restent.
- Contrôle d'identité réussi : le pilote fabriqué à partir du génome du témoin conduit exactement comme le fichier écrit du témoin, au bit près.

### Génération 17 — 28/11/2026 à 14 h 38

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `2e9b5cc4` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. 312 courses jouées en 44 min.

- Greffe : `2e9b5cc4` est né du champion `19e3767c`, copié tel quel, avec raccCartes_ville = 0 (rien d'autre ne change).

### Génération 18 — 28/11/2026 à 15 h 21

6 naissances (1 immigré, 4 mutations, 1 croisement). 6 renvois : les notes F les plus basses. 312 courses jouées en 43 min.

### Génération 19 — 28/11/2026 à 16 h 02

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `e0131036` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `22b93a03` : palier 7,73, écart aux joueurs 0,80, note F 4,5, 48 courses. 312 courses jouées en 41 min.

- Greffe : `e0131036` est né du champion `19e3767c`, copié tel quel, avec bordOn = 1 (rien d'autre ne change).
- Changement de phase : A → B (20 générations sans sacre, 19 générations dans la phase A). Les petits réseaux de neurones peuvent maintenant changer un peu à chaque naissance.

### Génération 20 — 28/11/2026 à 16 h 47

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `a886019a` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `3ee64f88` : palier 7,50, écart aux joueurs 0,79, note F 4,3, 60 courses. 312 courses jouées en 45 min.

- Greffe : `a886019a` est né du champion `19e3767c`, copié tel quel, avec slalomOn = 1 (rien d'autre ne change).

### Génération 21 — 28/11/2026 à 17 h 31

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `9c7a96ea` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `868d3eb7` : palier 8,16, écart aux joueurs 0,83, note F 4,8, 48 courses. 312 courses jouées en 43 min.

- Greffe : `9c7a96ea` est né du champion `19e3767c`, copié tel quel, avec bordOn = 1, slalomOn = 1 (rien d'autre ne change).

### Génération 22 — 28/11/2026 à 18 h 18

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `d6d8b9fa` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `868d3eb7` : palier 7,97, écart aux joueurs 0,83, note F 4,7, 60 courses. 312 courses jouées en 48 min.

- Greffe : `d6d8b9fa` est né du champion `19e3767c`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (rien d'autre ne change).

### Génération 23 — 28/11/2026 à 19 h 42

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `2909f294` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `f2eca54e` : palier 7,93, écart aux joueurs 0,81, note F 4,7, 84 courses. 544 courses jouées en 1 h 23. Validation : le meneur `f2eca54e` rejoue contre le champion `19e3767c` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +1,34 ± 0,53 (sur les 24 premières : +1,70) ; elle était de +1,01 à l'entraînement. **Il est sacré au 7e regard, sur 96 graines.** Coffre (après le sacre) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `f2eca54e` va 1,48 palier plus loin que le témoin (dans le bruit : sur 40 courses, moins de 1,5 palier d'écart peut venir du hasard des courses) et ressemble davantage aux joueurs (écart −0,09).

- Greffe : `2909f294` est né du champion `19e3767c`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Sacre : `f2eca54e` devient le champion, à la place de `19e3767c`. Son pilote est rangé dans `champions/g0023-b3e50c47.js`.

### Génération 24 — 28/11/2026 à 20 h 26

6 naissances (1 immigré, 4 mutations, 1 croisement). 6 renvois : les notes F les plus basses. Le meneur est `22b93a03` : palier 7,78, écart aux joueurs 0,81, note F 4,5, 108 courses. 312 courses jouées en 44 min.

### Génération 25 — 28/11/2026 à 21 h 02

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `e229a98b` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `5c24646e` : palier 8,67, écart aux joueurs 0,82, note F 5,4, 48 courses. 312 courses jouées en 36 min.

- Greffe : `e229a98b` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1 (rien d'autre ne change).

### Génération 26 — 28/11/2026 à 21 h 45

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `581ed506` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `5c24646e` : palier 8,61, écart aux joueurs 0,86, note F 5,2, 60 courses. 312 courses jouées en 43 min.

- Greffe : `581ed506` est né du champion `f2eca54e`, copié tel quel, avec slalomOn = 1 (rien d'autre ne change).

### Génération 27 — 28/11/2026 à 22 h 25

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `e860a6c0` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `5c24646e` : palier 8,76, écart aux joueurs 0,86, note F 5,3, 72 courses. 312 courses jouées en 39 min.

- Greffe : `e860a6c0` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, slalomOn = 1 (rien d'autre ne change).

### Génération 28 — 28/11/2026 à 23 h 12

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `4772c6dc` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `5c24646e` : palier 8,57, écart aux joueurs 0,86, note F 5,1, 84 courses. 312 courses jouées en 47 min.

- Greffe : `4772c6dc` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (rien d'autre ne change).

### Génération 29 — 29/11/2026 à 00 h 03

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `bc0d1ac6` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `f6b73228` : palier 7,81, écart aux joueurs 0,69, note F 5,0, 84 courses. 312 courses jouées en 51 min.

- Greffe : `bc0d1ac6` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 30 — 29/11/2026 à 00 h 55

6 naissances (1 immigré, 4 mutations, 1 croisement). 6 renvois : les notes F les plus basses. Le meneur est `e860a6c0` : palier 7,74, écart aux joueurs 0,61, note F 5,3, 48 courses. 312 courses jouées en 52 min.

### Génération 31 — 29/11/2026 à 01 h 43

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `f2f1aa48` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `9dda8f3b` : palier 8,96, écart aux joueurs 0,86, note F 5,5, 48 courses. 312 courses jouées en 49 min.

- Greffe : `f2f1aa48` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 32 — 29/11/2026 à 02 h 31

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `6ead93e4` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `03baaeb3` : palier 8,03, écart aux joueurs 0,62, note F 5,5, 48 courses. 312 courses jouées en 47 min.

- Greffe : `6ead93e4` est né du champion `f2eca54e`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 33 — 29/11/2026 à 03 h 20

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `a2f30aee` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `03baaeb3` : palier 7,92, écart aux joueurs 0,61, note F 5,5, 60 courses. 312 courses jouées en 49 min.

- Greffe : `a2f30aee` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 34 — 29/11/2026 à 04 h 31

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `671f9370` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `03baaeb3` : palier 7,91, écart aux joueurs 0,60, note F 5,5, 72 courses. 504 courses jouées en 1 h 11. Validation : le meneur `03baaeb3` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +0,27 ± 0,45 (sur les 24 premières : +0,52) ; elle était de +0,98 à l'entraînement. Il n'est pas sacré : au plafond (7e regard, 96 graines) ; avance de note pas assez nette (il fallait plus de 2,20 fois l'incertitude) ; il va moins loin.

- Greffe : `671f9370` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 35 — 29/11/2026 à 05 h 12

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `17f1e764` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `e626b1a7` : palier 8,45, écart aux joueurs 0,79, note F 5,3, 108 courses. 312 courses jouées en 41 min.

- Greffe : `17f1e764` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 36 — 29/11/2026 à 05 h 56

6 naissances (1 immigré, 4 mutations, 1 croisement). 6 renvois : les notes F les plus basses. Le meneur est `e626b1a7` : palier 8,38, écart aux joueurs 0,79, note F 5,2, 120 courses. 312 courses jouées en 44 min.

### Génération 37 — 29/11/2026 à 06 h 42

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `4b419c32` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `d705cdb7` : palier 8,53, écart aux joueurs 0,72, note F 5,6, 48 courses. 312 courses jouées en 47 min.

- Greffe : `4b419c32` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 38 — 29/11/2026 à 07 h 26

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `2328317b` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `d705cdb7` : palier 8,83, écart aux joueurs 0,71, note F 6,0, 60 courses. 312 courses jouées en 44 min.

- Greffe : `2328317b` est né du champion `f2eca54e`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 39 — 29/11/2026 à 08 h 17

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `b8e266c5` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `d705cdb7` : palier 8,77, écart aux joueurs 0,71, note F 5,9, 72 courses. 360 courses jouées en 51 min. Validation : le meneur `d705cdb7` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −0,08 ± 1,00 ; elle était de +1,32 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -0,08 sous 0,50).

- Greffe : `b8e266c5` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 40 — 29/11/2026 à 09 h 03

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `f9bef74e` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `d705cdb7` : palier 8,55, écart aux joueurs 0,70, note F 5,7, 84 courses. 312 courses jouées en 46 min.

- Greffe : `f9bef74e` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 41 — 29/11/2026 à 09 h 51

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `7d5263f2` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `d705cdb7` : palier 8,67, écart aux joueurs 0,72, note F 5,8, 96 courses. 312 courses jouées en 48 min.

- Greffe : `7d5263f2` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 42 — 29/11/2026 à 10 h 31

6 naissances (1 immigré, 3 croisements, 2 mutations). 6 renvois : les notes F les plus basses. Le meneur est `296054ce` : palier 8,46, écart aux joueurs 0,71, note F 5,6, 72 courses. 312 courses jouées en 41 min.

### Génération 43 — 29/11/2026 à 11 h 13

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `ef02ee1b` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `f9bef74e` : palier 8,76, écart aux joueurs 0,79, note F 5,6, 48 courses. 312 courses jouées en 41 min.

- Greffe : `ef02ee1b` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Changement de phase : B → C (20 générations sans sacre, 24 générations dans la phase B). Les petits réseaux de neurones peuvent maintenant changer plus profondément.

### Génération 44 — 29/11/2026 à 12 h 01

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `b06c936e` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `f9bef74e` : palier 8,87, écart aux joueurs 0,77, note F 5,8, 60 courses. 360 courses jouées en 48 min. Validation : le meneur `f9bef74e` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de +0,25 ± 1,27 ; elle était de +1,14 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z 0,20 sous 0,50).

- Greffe : `b06c936e` est né du champion `f2eca54e`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 45 — 29/11/2026 à 12 h 45

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `63a8a173` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `f9bef74e` : palier 8,83, écart aux joueurs 0,75, note F 5,8, 72 courses. 312 courses jouées en 44 min.

- Greffe : `63a8a173` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 46 — 29/11/2026 à 13 h 31

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `7f4096e7` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `f9bef74e` : palier 8,65, écart aux joueurs 0,73, note F 5,7, 84 courses. 312 courses jouées en 45 min.

- Greffe : `7f4096e7` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 47 — 29/11/2026 à 14 h 12

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `dc185043` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `f9bef74e` : palier 8,66, écart aux joueurs 0,75, note F 5,7, 96 courses. 312 courses jouées en 41 min.

- Greffe : `dc185043` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 48 — 29/11/2026 à 15 h 00

6 naissances (1 immigré, 2 croisements, 3 mutations). 6 renvois : les notes F les plus basses. Le meneur est `57d70612` : palier 9,03, écart aux joueurs 0,80, note F 5,8, 48 courses. 312 courses jouées en 48 min.

### Génération 49 — 29/11/2026 à 16 h 13

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `24f1034a` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `57d70612` : palier 8,99, écart aux joueurs 0,79, note F 5,9, 60 courses. 504 courses jouées en 1 h 13. Validation : le meneur `57d70612` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +0,95 ± 0,60 (sur les 24 premières : +2,87) ; elle était de +1,27 à l'entraînement. Il n'est pas sacré : au plafond (7e regard, 96 graines) ; avance de note pas assez nette (il fallait plus de 2,20 fois l'incertitude).

- Greffe : `24f1034a` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 50 — 29/11/2026 à 16 h 59

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `82bba15b` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `f9bef74e` : palier 8,63, écart aux joueurs 0,74, note F 5,7, 132 courses. 312 courses jouées en 46 min.

- Greffe : `82bba15b` est né du champion `f2eca54e`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 51 — 29/11/2026 à 17 h 42

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `7f6a1e06` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `d75ae14c` : palier 8,94, écart aux joueurs 0,79, note F 5,8, 48 courses. 312 courses jouées en 43 min.

- Greffe : `7f6a1e06` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 52 — 29/11/2026 à 18 h 27

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `546959ed` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `e7f5f89a` : palier 8,77, écart aux joueurs 0,71, note F 5,9, 72 courses. 312 courses jouées en 46 min.

- Greffe : `546959ed` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 53 — 29/11/2026 à 19 h 03

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `485e704d` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `010ada01` : palier 8,50, écart aux joueurs 0,64, note F 5,9, 48 courses. 312 courses jouées en 35 min.

- Greffe : `485e704d` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 54 — 29/11/2026 à 20 h 02

6 naissances (1 immigré, 2 croisements, 3 mutations). 6 renvois : les notes F les plus basses. Le meneur est `e7f5f89a` : palier 8,66, écart aux joueurs 0,71, note F 5,8, 96 courses. 408 courses jouées en 59 min. Validation : le meneur `e7f5f89a` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de −0,09 ± 0,87 (sur les 24 premières : +1,58) ; elle était de +1,32 à l'entraînement. Il n'est pas sacré : arrêté au 3e regard, sur 48 graines (z -0,10 sous 0,50). Coffre (la mesure du jour) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `f2eca54e` va 1,48 palier plus loin que le témoin (dans le bruit : sur 40 courses, moins de 1,5 palier d'écart peut venir du hasard des courses) et ressemble davantage aux joueurs (écart −0,09).

### Génération 55 — 29/11/2026 à 20 h 54

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `9a92d643` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `5becf863` : palier 8,79, écart aux joueurs 0,72, note F 5,9, 60 courses. 312 courses jouées en 52 min.

- Greffe : `9a92d643` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 56 — 29/11/2026 à 21 h 38

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0d27a62c` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `e7f5f89a` : palier 8,69, écart aux joueurs 0,70, note F 5,9, 120 courses. 312 courses jouées en 44 min.

- Greffe : `0d27a62c` est né du champion `f2eca54e`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 57 — 29/11/2026 à 22 h 23

6 naissances (1 immigré, 5 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `238606be` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `1ca69d90` : palier 8,76, écart aux joueurs 0,63, note F 6,2, 48 courses. 312 courses jouées en 45 min.

- Greffe : `238606be` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 58 — 29/11/2026 à 23 h 10

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `24863c17` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `9d407270` : palier 8,74, écart aux joueurs 0,69, note F 6,0, 60 courses. 312 courses jouées en 47 min.

- Greffe : `24863c17` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 59 — 30/11/2026 à 00 h 25

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `53a182e9` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `cdcfaba6` : palier 8,62, écart aux joueurs 0,61, note F 6,2, 48 courses. 504 courses jouées en 1 h 15. Validation : le meneur `cdcfaba6` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +0,61 ± 0,53 (sur les 24 premières : +2,65) ; elle était de +1,66 à l'entraînement. Il n'est pas sacré : au plafond (7e regard, 96 graines) ; avance de note pas assez nette (il fallait plus de 2,20 fois l'incertitude).

- Greffe : `53a182e9` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 60 — 30/11/2026 à 01 h 09

6 naissances (1 immigré, 4 mutations, 1 croisement). 6 renvois : les notes F les plus basses. Le meneur est `30b7fba7` : palier 9,31, écart aux joueurs 0,66, note F 6,7, 48 courses. 312 courses jouées en 44 min.

### Génération 61 — 30/11/2026 à 01 h 55

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `65737551` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `30b7fba7` : palier 9,41, écart aux joueurs 0,65, note F 6,8, 60 courses. 312 courses jouées en 46 min.

- Greffe : `65737551` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 62 — 30/11/2026 à 02 h 38

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `433224c1` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `30b7fba7` : palier 9,07, écart aux joueurs 0,64, note F 6,5, 72 courses. 312 courses jouées en 43 min.

- Greffe : `433224c1` est né du champion `f2eca54e`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 63 — 30/11/2026 à 03 h 23

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `1a354407` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `30b7fba7` : palier 8,84, écart aux joueurs 0,63, note F 6,3, 84 courses. 312 courses jouées en 45 min.

- Greffe : `1a354407` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 64 — 30/11/2026 à 04 h 36

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `6086086d` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `cf6b306c` : palier 8,98, écart aux joueurs 0,64, note F 6,4, 48 courses. 480 courses jouées en 1 h 13. Validation : le meneur `cf6b306c` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +0,23 ± 0,60 (sur les 24 premières : +2,29) ; elle était de +1,95 à l'entraînement. Il n'est pas sacré : arrêté au 6e regard, sur 84 graines (z 0,38 sous 0,50).

- Greffe : `6086086d` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 65 — 30/11/2026 à 05 h 21

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `80bf529e` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `cf6b306c` : palier 8,86, écart aux joueurs 0,66, note F 6,2, 60 courses. 312 courses jouées en 45 min.

- Greffe : `80bf529e` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 66 — 30/11/2026 à 06 h 04

6 naissances (1 immigré, 4 croisements, 1 mutation). 6 renvois : les notes F les plus basses. Le meneur est `cf6b306c` : palier 8,74, écart aux joueurs 0,65, note F 6,1, 72 courses. 312 courses jouées en 42 min.

### Génération 67 — 30/11/2026 à 06 h 53

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `cc619164` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `cf6b306c` : palier 8,93, écart aux joueurs 0,65, note F 6,3, 84 courses. 312 courses jouées en 49 min.

- Greffe : `cc619164` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 68 — 30/11/2026 à 07 h 41

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `3380e3ee` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `8f4b1494` : palier 8,89, écart aux joueurs 0,66, note F 6,3, 48 courses. 312 courses jouées en 48 min.

- Greffe : `3380e3ee` est né du champion `f2eca54e`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 69 — 30/11/2026 à 08 h 33

6 naissances (1 immigré, 4 croisements, 1 mutation). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `58ae62d7` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `cf6b306c` : palier 8,62, écart aux joueurs 0,65, note F 6,0, 108 courses. 360 courses jouées en 51 min. Validation : le meneur `cf6b306c` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −0,34 ± 0,94 ; elle était de +1,47 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -0,36 sous 0,50).

- Greffe : `58ae62d7` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 70 — 30/11/2026 à 09 h 14

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `7f6d067b` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `cf6b306c` : palier 8,60, écart aux joueurs 0,65, note F 6,0, 120 courses. 312 courses jouées en 42 min.

- Greffe : `7f6d067b` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 71 — 30/11/2026 à 10 h 01

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `a1871fe1` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `552181e4` : palier 8,61, écart aux joueurs 0,66, note F 6,0, 60 courses. 312 courses jouées en 47 min.

- Greffe : `a1871fe1` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 72 — 30/11/2026 à 10 h 42

6 naissances (1 immigré, 4 croisements, 1 mutation). 6 renvois : les notes F les plus basses. Le meneur est `b2e2d049` : palier 8,77, écart aux joueurs 0,66, note F 6,1, 48 courses. 312 courses jouées en 42 min.

### Génération 73 — 30/11/2026 à 11 h 27

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `fda07c16` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `56cbfccb` : palier 8,58, écart aux joueurs 0,67, note F 5,9, 216 courses. 312 courses jouées en 44 min.

- Greffe : `fda07c16` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 74 — 30/11/2026 à 12 h 19

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `e0252d5e` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `93ed9cce` : palier 8,48, écart aux joueurs 0,66, note F 5,8, 72 courses. 360 courses jouées en 52 min. Validation : le meneur `93ed9cce` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −0,21 ± 0,96 ; elle était de +1,32 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -0,22 sous 0,50).

- Greffe : `e0252d5e` est né du champion `f2eca54e`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 75 — 30/11/2026 à 12 h 59

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `27671d33` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `aa880a8d` : palier 8,72, écart aux joueurs 0,67, note F 6,0, 48 courses. 312 courses jouées en 40 min.

- Greffe : `27671d33` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 76 — 30/11/2026 à 14 h 56

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0d8c2970` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. 440 courses jouées en 1 h 09. Revalidation (le champion `f2eca54e` contre le témoin, sur 24 courses neuves) : avance de note +1,10 ± 1,07 ; il garde son titre. Coffre (nouvelle époque) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `f2eca54e` va 1,48 palier plus loin que le témoin (dans le bruit : sur 40 courses, moins de 1,5 palier d'écart peut venir du hasard des courses) et ressemble davantage aux joueurs (écart −0,06).

- Nouvelle époque : etalon, modele.js, enfant.js a changé (le jeu, les yeux ou la main du bot). Les notes repartent de zéro ; les pilotes restent.
- Contrôle d'identité réussi : le pilote fabriqué à partir du génome du témoin conduit exactement comme le fichier écrit du témoin, au bit près.
- Greffe : `0d8c2970` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Revalidation : après la nouvelle époque, le champion `f2eca54e` garde son titre face au témoin.

### Génération 77 — 30/11/2026 à 15 h 42

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0f96c8fd` (slalomOn = 1). 6 renvois : les notes F les plus basses. 312 courses jouées en 46 min.

- Greffe : `0f96c8fd` est né du champion `f2eca54e`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 78 — 30/11/2026 à 16 h 29

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `dbfd566a` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. 312 courses jouées en 47 min.

- Greffe : `dbfd566a` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 79 — 30/11/2026 à 17 h 19

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `24c7fa31` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `f06963dc` : palier 8,66, écart aux joueurs 0,52, note F 6,6, 48 courses. 312 courses jouées en 50 min.

- Greffe : `24c7fa31` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 80 — 30/11/2026 à 18 h 09

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c6336e1e` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `7bf8adab` : palier 8,71, écart aux joueurs 0,72, note F 10,3, 60 courses. 212 courses jouées en 33 min.

- Nouvelle époque de notes (noteCfg a changé) : les notes sont recalculées, les courses déjà jouées restent valables.
- Greffe : `c6336e1e` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 81 — 30/11/2026 à 19 h 02

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `6e25e326` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `7bf8adab` : palier 8,61, écart aux joueurs 0,73, note F 10,2, 72 courses. 312 courses jouées en 53 min.

- Greffe : `6e25e326` est né du champion `f2eca54e`, copié tel quel, avec sortieOn = 1 (rien d'autre ne change).

### Génération 82 — 30/11/2026 à 19 h 46

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `1d3c34eb` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `34a6c37d` : palier 8,73, écart aux joueurs 0,60, note F 10,7, 48 courses. 312 courses jouées en 44 min.

- Greffe : `1d3c34eb` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, sortieOn = 1 (rien d'autre ne change).

### Génération 83 — 30/11/2026 à 20 h 33

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `70d5e8c2` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `34a6c37d` : palier 8,39, écart aux joueurs 0,57, note F 10,4, 60 courses. 312 courses jouées en 48 min.

- Greffe : `70d5e8c2` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (rien d'autre ne change).

### Génération 84 — 30/11/2026 à 21 h 20

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `00acaf7c` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `7d4d0da5` : palier 9,13, écart aux joueurs 0,73, note F 10,8, 48 courses. 312 courses jouées en 47 min.

- Greffe : `00acaf7c` est né du champion `f2eca54e`, copié tel quel, avec secoursOn = 1 (rien d'autre ne change).

### Génération 85 — 30/11/2026 à 22 h 07

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0f0f3a8b` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `7d4d0da5` : palier 8,89, écart aux joueurs 0,72, note F 10,6, 60 courses. 312 courses jouées en 47 min.

- Greffe : `0f0f3a8b` est né du champion `f2eca54e`, copié tel quel, avec loiFidele = 2 (rien d'autre ne change).

### Génération 86 — 30/11/2026 à 22 h 47

6 naissances (1 immigré, 4 croisements, 1 mutation). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `5c1225fb` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `35423237` : palier 8,58, écart aux joueurs 0,54, note F 10,5, 48 courses. 312 courses jouées en 41 min.

- Greffe : `5c1225fb` est né du champion `f2eca54e`, copié tel quel, avec figMax = 3 (rien d'autre ne change).

### Génération 87 — 30/11/2026 à 23 h 28

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `f2aed524` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `d69c42c0` : palier 7,75, écart aux joueurs 0,63, note F 10,3, 60 courses. 312 courses jouées en 41 min.

- Greffe : `f2aed524` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_jade = 1 (rien d'autre ne change).

### Génération 88 — 01/12/2026 à 00 h 06

6 naissances (1 immigré, 4 croisements, 1 mutation). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `7a61b658` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `c94c06e1` : palier 8,71, écart aux joueurs 0,78, note F 10,6, 48 courses. 312 courses jouées en 38 min.

- Greffe : `7a61b658` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (rien d'autre ne change).

### Génération 89 — 01/12/2026 à 00 h 52

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `9013f315` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `c94c06e1` : palier 8,86, écart aux joueurs 0,80, note F 10,7, 60 courses. 312 courses jouées en 45 min.

- Greffe : `9013f315` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (rien d'autre ne change).

### Génération 90 — 01/12/2026 à 01 h 36

6 naissances (1 immigré, 3 mutations, 2 croisements). 6 renvois : les notes F les plus basses. Le meneur est `31c806cc` : palier 9,14, écart aux joueurs 0,66, note F 10,7, 48 courses. 312 courses jouées en 45 min.

### Génération 91 — 01/12/2026 à 02 h 21

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `5dbcbef5` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `7a61b658` : palier 8,57, écart aux joueurs 0,65, note F 10,7, 48 courses. 312 courses jouées en 44 min.

- Greffe : `5dbcbef5` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 92 — 01/12/2026 à 03 h 13

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `d088bf02` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `73cd7d9f` : palier 8,88, écart aux joueurs 0,74, note F 10,8, 48 courses. 360 courses jouées en 53 min. Validation : le meneur `73cd7d9f` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −0,23 ± 1,16 ; elle était de +1,26 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -0,20 sous 0,50).

- Greffe : `d088bf02` est né du champion `f2eca54e`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 93 — 01/12/2026 à 04 h 12

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `953817e5` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `6237470a` : palier 9,29, écart aux joueurs 0,75, note F 10,6, 60 courses. 43 courses jouées en 8 min.

- Greffe : `953817e5` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 94 — 01/12/2026 à 04 h 57

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `fc64e012` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `4b6c9764` : palier 8,83, écart aux joueurs 0,68, note F 10,9, 48 courses. 312 courses jouées en 46 min.

- Greffe : `fc64e012` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 95 — 01/12/2026 à 05 h 42

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `00dc08d9` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `6237470a` : palier 9,42, écart aux joueurs 0,76, note F 10,7, 84 courses. 312 courses jouées en 44 min.

- Greffe : `00dc08d9` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 96 — 01/12/2026 à 06 h 33

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `2a1185ca` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `4b6c9764` : palier 8,69, écart aux joueurs 0,69, note F 10,6, 72 courses. 312 courses jouées en 51 min.

- Greffe : `2a1185ca` est né du champion `f2eca54e`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 97 — 01/12/2026 à 07 h 21

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `85bdc3b7` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `b4c38f34` : palier 8,91, écart aux joueurs 0,87, note F 10,6, 48 courses. 312 courses jouées en 48 min.

- Greffe : `85bdc3b7` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 98 — 01/12/2026 à 08 h 12

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `57690ee7` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `00dc08d9` : palier 9,39, écart aux joueurs 0,66, note F 11,1, 48 courses. 360 courses jouées en 51 min. Validation : le meneur `00dc08d9` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −0,18 ± 1,03 ; elle était de +1,51 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -0,17 sous 0,50).

- Greffe : `57690ee7` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 99 — 01/12/2026 à 08 h 58

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `2e074abd` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `00dc08d9` : palier 9,33, écart aux joueurs 0,66, note F 11,1, 60 courses. 312 courses jouées en 46 min.

- Greffe : `2e074abd` est né du champion `f2eca54e`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 100 — 01/12/2026 à 09 h 43

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `ea12ba0f` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `7d19ef0f` : palier 9,24, écart aux joueurs 0,75, note F 11,0, 48 courses. 312 courses jouées en 45 min.

- Greffe : `ea12ba0f` est né du champion `f2eca54e`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 101 — 01/12/2026 à 10 h 33

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0b335546` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `0e287ba1` : palier 9,29, écart aux joueurs 0,83, note F 10,9, 48 courses. 312 courses jouées en 50 min.

- Greffe : `0b335546` est né du champion `f2eca54e`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 102 — 01/12/2026 à 11 h 22

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `eceefe68` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `5615496f` : palier 9,07, écart aux joueurs 0,72, note F 10,6, 48 courses. 312 courses jouées en 49 min.

- Greffe : `eceefe68` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 103 — 01/12/2026 à 12 h 12

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c83427d1` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `a7e7afb1` : palier 8,84, écart aux joueurs 0,65, note F 10,6, 48 courses. 312 courses jouées en 50 min.

- Greffe : `c83427d1` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 104 — 01/12/2026 à 13 h 06

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `39e015c2` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `d152a6fd` : palier 9,32, écart aux joueurs 0,83, note F 10,9, 60 courses. 360 courses jouées en 54 min. Validation : le meneur `d152a6fd` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de +0,26 ± 1,03 ; elle était de +1,28 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z 0,25 sous 0,50).

- Greffe : `39e015c2` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 105 — 01/12/2026 à 13 h 45

6 naissances (1 immigré, 2 mutations, 3 croisements). 6 renvois : les notes F les plus basses. Le meneur est `cd1fb6ff` : palier 9,51, écart aux joueurs 0,86, note F 11,4, 48 courses. 312 courses jouées en 39 min.

### Génération 106 — 01/12/2026 à 14 h 35

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `6a0da0d0` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `cd1fb6ff` : palier 9,23, écart aux joueurs 0,81, note F 11,1, 60 courses. 312 courses jouées en 50 min.

- Greffe : `6a0da0d0` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 107 — 01/12/2026 à 15 h 24

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `1e2f3166` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `d152a6fd` : palier 9,23, écart aux joueurs 0,87, note F 10,8, 96 courses. 312 courses jouées en 49 min. Coffre (la mesure du jour) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `f2eca54e` va 1,48 palier plus loin que le témoin (dans le bruit : sur 40 courses, moins de 1,5 palier d'écart peut venir du hasard des courses) et ressemble davantage aux joueurs (écart −0,06).

- Greffe : `1e2f3166` est né du champion `f2eca54e`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 108 — 01/12/2026 à 16 h 09

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `7eb7b19c` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `d152a6fd` : palier 9,27, écart aux joueurs 0,87, note F 10,8, 108 courses. 312 courses jouées en 45 min.

- Greffe : `7eb7b19c` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 109 — 01/12/2026 à 17 h 05

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0edcfa0c` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `c9241c97` : palier 8,92, écart aux joueurs 0,77, note F 10,8, 48 courses. 360 courses jouées en 56 min. Validation : le meneur `c9241c97` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −0,35 ± 1,30 ; elle était de +1,24 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -0,27 sous 0,50).

- Greffe : `0edcfa0c` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 110 — 01/12/2026 à 17 h 53

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `4e4b6ee1` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `1390229d` : palier 9,01, écart aux joueurs 0,68, note F 10,7, 48 courses. 312 courses jouées en 48 min.

- Greffe : `4e4b6ee1` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 111 — 01/12/2026 à 18 h 36

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `97122c65` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `9ded71ba` : palier 8,84, écart aux joueurs 0,75, note F 10,6, 48 courses. 312 courses jouées en 43 min.

- Greffe : `97122c65` est né du champion `f2eca54e`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 112 — 01/12/2026 à 19 h 31

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `fa3b6173` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `2e205ad1` : palier 9,53, écart aux joueurs 0,88, note F 11,1, 48 courses. 312 courses jouées en 55 min.

- Greffe : `fa3b6173` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 113 — 01/12/2026 à 20 h 24

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `303617d7` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `2e205ad1` : palier 9,41, écart aux joueurs 0,85, note F 11,0, 60 courses. 312 courses jouées en 53 min.

- Greffe : `303617d7` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 114 — 01/12/2026 à 21 h 49

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `f296b5b4` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `f7449792` : palier 9,38, écart aux joueurs 0,71, note F 11,1, 60 courses. 504 courses jouées en 1 h 25. Validation : le meneur `f7449792` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +0,47 ± 0,56 (sur les 24 premières : +2,03) ; elle était de +1,54 à l'entraînement. Il n'est pas sacré : au plafond (7e regard, 96 graines) ; avance de note pas assez nette (il fallait plus de 2,20 fois l'incertitude).

- Greffe : `f296b5b4` est né du champion `f2eca54e`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 115 — 01/12/2026 à 22 h 42

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `a1c0ec91` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `da968d09` : palier 9,26, écart aux joueurs 0,82, note F 11,1, 60 courses. 312 courses jouées en 53 min.

- Greffe : `a1c0ec91` est né du champion `f2eca54e`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 116 — 01/12/2026 à 23 h 28

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `03a9afcf` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `4a499ccb` : palier 9,14, écart aux joueurs 0,77, note F 11,0, 48 courses. 312 courses jouées en 46 min.

- Greffe : `03a9afcf` est né du champion `f2eca54e`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 117 — 02/12/2026 à 00 h 16

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c5934d1e` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `4a499ccb` : palier 9,06, écart aux joueurs 0,76, note F 10,8, 60 courses. 312 courses jouées en 48 min.

- Greffe : `c5934d1e` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 118 — 02/12/2026 à 01 h 06

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `74319787` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `e2144339` : palier 8,92, écart aux joueurs 0,87, note F 10,9, 48 courses. 312 courses jouées en 49 min.

- Greffe : `74319787` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 119 — 02/12/2026 à 02 h 08

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `1d94280f` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `f7449792` : palier 9,15, écart aux joueurs 0,72, note F 10,8, 120 courses. 360 courses jouées en 1 h 03. Validation : le meneur `f7449792` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −0,68 ± 1,05 ; elle était de +1,23 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -0,65 sous 0,50).

- Greffe : `1d94280f` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 120 — 02/12/2026 à 02 h 56

6 naissances (1 immigré, 2 croisements, 3 mutations). 6 renvois : les notes F les plus basses. Le meneur est `e8f71a7e` : palier 9,10, écart aux joueurs 0,80, note F 11,0, 48 courses. 312 courses jouées en 48 min.

### Génération 121 — 02/12/2026 à 03 h 50

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `a8d2401f` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `cbea918a` : palier 9,38, écart aux joueurs 0,82, note F 11,2, 60 courses. 312 courses jouées en 54 min.

- Greffe : `a8d2401f` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 122 — 02/12/2026 à 04 h 45

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `5094bbea` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `cbea918a` : palier 9,38, écart aux joueurs 0,83, note F 11,1, 72 courses. 312 courses jouées en 54 min.

- Greffe : `5094bbea` est né du champion `f2eca54e`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 123 — 02/12/2026 à 05 h 37

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `9eb51b91` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `e1ae1ccd` : palier 9,37, écart aux joueurs 0,88, note F 11,3, 48 courses. 312 courses jouées en 52 min.

- Greffe : `9eb51b91` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 124 — 02/12/2026 à 06 h 45

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0d2611a7` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `b74085a2` : palier 9,75, écart aux joueurs 0,90, note F 11,4, 48 courses. 408 courses jouées en 1 h 09. Validation : le meneur `b74085a2` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +0,07 ± 0,81 (sur les 24 premières : +1,58) ; elle était de +1,87 à l'entraînement. Il n'est pas sacré : arrêté au 3e regard, sur 48 graines (z 0,09 sous 0,50).

- Greffe : `0d2611a7` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 125 — 02/12/2026 à 07 h 35

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `97de3bea` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `02bcb66a` : palier 9,58, écart aux joueurs 0,86, note F 11,1, 60 courses. 312 courses jouées en 50 min.

- Greffe : `97de3bea` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 126 — 02/12/2026 à 08 h 31

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `b9179c74` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `257fe6c8` : palier 9,55, écart aux joueurs 0,80, note F 11,7, 48 courses. 312 courses jouées en 56 min.

- Greffe : `b9179c74` est né du champion `f2eca54e`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 127 — 02/12/2026 à 09 h 18

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `cbb046f4` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `02bcb66a` : palier 9,94, écart aux joueurs 0,84, note F 11,4, 84 courses. 312 courses jouées en 47 min.

- Greffe : `cbb046f4` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 128 — 02/12/2026 à 10 h 11

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `ae21b3bf` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `06b48f02` : palier 9,34, écart aux joueurs 0,72, note F 11,9, 48 courses. 312 courses jouées en 52 min.

- Greffe : `ae21b3bf` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 129 — 02/12/2026 à 11 h 11

6 naissances (1 immigré, 1 mutation, 4 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `1dbe8d13` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `06b48f02` : palier 9,16, écart aux joueurs 0,75, note F 11,6, 60 courses. 360 courses jouées en 1 h. Validation : le meneur `06b48f02` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −1,64 ± 1,28 ; elle était de +2,06 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -1,28 sous 0,50).

- Greffe : `1dbe8d13` est né du champion `f2eca54e`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 130 — 02/12/2026 à 12 h 02

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `b063a877` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `06b48f02` : palier 9,03, écart aux joueurs 0,74, note F 11,4, 72 courses. 312 courses jouées en 51 min.

- Greffe : `b063a877` est né du champion `f2eca54e`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 131 — 02/12/2026 à 12 h 51

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `5c4b9ae5` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `06b48f02` : palier 9,15, écart aux joueurs 0,73, note F 11,6, 84 courses. 312 courses jouées en 49 min.

- Greffe : `5c4b9ae5` est né du champion `f2eca54e`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 132 — 02/12/2026 à 13 h 39

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `90bfd695` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `a75a8bda` : palier 9,96, écart aux joueurs 0,77, note F 11,7, 48 courses. 312 courses jouées en 49 min.

- Greffe : `90bfd695` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 133 — 02/12/2026 à 14 h 25

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `86284633` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `56f28cb0` : palier 9,65, écart aux joueurs 0,87, note F 11,5, 48 courses. 312 courses jouées en 45 min.

- Greffe : `86284633` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 134 — 02/12/2026 à 15 h 54

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `835ced19` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `a75a8bda` : palier 9,74, écart aux joueurs 0,80, note F 11,3, 72 courses. 504 courses jouées en 1 h 29. Validation : le meneur `a75a8bda` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +0,85 ± 0,54 (sur les 24 premières : +2,69) ; elle était de +1,71 à l'entraînement. Il n'est pas sacré : au plafond (7e regard, 96 graines) ; avance de note pas assez nette (il fallait plus de 2,20 fois l'incertitude). Coffre (la mesure du jour) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `f2eca54e` va 1,48 palier plus loin que le témoin (dans le bruit : sur 40 courses, moins de 1,5 palier d'écart peut venir du hasard des courses) et ressemble davantage aux joueurs (écart −0,06).

- Greffe : `835ced19` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 135 — 02/12/2026 à 16 h 33

6 naissances (1 immigré, 5 mutations). 6 renvois : les notes F les plus basses. Le meneur est `56f28cb0` : palier 9,49, écart aux joueurs 0,84, note F 11,2, 72 courses. 312 courses jouées en 39 min.

### Génération 136 — 02/12/2026 à 17 h 23

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `f1d1edd3` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `56f28cb0` : palier 9,41, écart aux joueurs 0,82, note F 11,1, 84 courses. 312 courses jouées en 49 min.

- Greffe : `f1d1edd3` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 137 — 02/12/2026 à 18 h 12

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `40a0d670` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `56f28cb0` : palier 9,48, écart aux joueurs 0,82, note F 11,1, 96 courses. 312 courses jouées en 49 min.

- Greffe : `40a0d670` est né du champion `f2eca54e`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 138 — 02/12/2026 à 19 h 07

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `8040068c` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `56f28cb0` : palier 9,55, écart aux joueurs 0,79, note F 11,2, 108 courses. 312 courses jouées en 55 min.

- Greffe : `8040068c` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 139 — 02/12/2026 à 20 h 12

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `88a1aca8` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `dbeaf772` : palier 9,88, écart aux joueurs 0,76, note F 11,5, 48 courses. 384 courses jouées en 1 h 05. Validation : le meneur `dbeaf772` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +0,36 ± 1,06 (sur les 24 premières : +0,57) ; elle était de +1,90 à l'entraînement. Il n'est pas sacré : arrêté au 2e regard, sur 36 graines (z 0,34 sous 0,50).

- Greffe : `88a1aca8` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 140 — 02/12/2026 à 21 h 08

6 naissances (1 immigré, 4 croisements, 1 mutation). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `14d7b5d3` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `dbeaf772` : palier 10,02, écart aux joueurs 0,75, note F 11,7, 60 courses. 312 courses jouées en 56 min.

- Greffe : `14d7b5d3` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 141 — 02/12/2026 à 22 h 03

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `cff6e8fa` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `04683a9f` : palier 9,96, écart aux joueurs 0,76, note F 11,8, 48 courses. 312 courses jouées en 55 min.

- Greffe : `cff6e8fa` est né du champion `f2eca54e`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 142 — 02/12/2026 à 22 h 49

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0b7b8e7a` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `04683a9f` : palier 9,81, écart aux joueurs 0,77, note F 11,7, 60 courses. 312 courses jouées en 46 min.

- Greffe : `0b7b8e7a` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 143 — 02/12/2026 à 23 h 34

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `af5fa157` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `04683a9f` : palier 9,34, écart aux joueurs 0,77, note F 11,2, 72 courses. 312 courses jouées en 44 min.

- Greffe : `af5fa157` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 144 — 03/12/2026 à 01 h 04

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `03aeb0e9` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `04683a9f` : palier 9,29, écart aux joueurs 0,78, note F 11,1, 84 courses. 480 courses jouées en 1 h 30. Validation : le meneur `04683a9f` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +0,07 ± 0,52 (sur les 24 premières : +1,29) ; elle était de +1,49 à l'entraînement. Il n'est pas sacré : arrêté au 6e regard, sur 84 graines (z 0,13 sous 0,50).

- Greffe : `03aeb0e9` est né du champion `f2eca54e`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 145 — 03/12/2026 à 01 h 51

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0192841d` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `0315e858` : palier 9,49, écart aux joueurs 0,81, note F 11,1, 48 courses. 312 courses jouées en 48 min.

- Greffe : `0192841d` est né du champion `f2eca54e`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 146 — 03/12/2026 à 02 h 42

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `bd759f1b` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `f6198046` : palier 9,16, écart aux joueurs 0,68, note F 11,1, 60 courses. 312 courses jouées en 51 min.

- Greffe : `bd759f1b` est né du champion `f2eca54e`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 147 — 03/12/2026 à 03 h 36

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `6480d22b` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `f6198046` : palier 9,46, écart aux joueurs 0,69, note F 11,5, 72 courses. 312 courses jouées en 54 min.

- Greffe : `6480d22b` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 148 — 03/12/2026 à 04 h 27

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `2e4dd938` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `f6198046` : palier 9,45, écart aux joueurs 0,69, note F 11,5, 84 courses. 312 courses jouées en 51 min.

- Greffe : `2e4dd938` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 149 — 03/12/2026 à 05 h 26

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `1215bc04` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `964c13f4` : palier 10,05, écart aux joueurs 0,89, note F 11,7, 48 courses. 360 courses jouées en 59 min. Validation : le meneur `964c13f4` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −1,37 ± 1,25 ; elle était de +2,11 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -1,10 sous 0,50).

- Greffe : `1215bc04` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 150 — 03/12/2026 à 06 h 19

6 naissances (1 immigré, 4 mutations, 1 croisement). 6 renvois : les notes F les plus basses. Le meneur est `f6198046` : palier 9,50, écart aux joueurs 0,68, note F 11,5, 108 courses. 312 courses jouées en 53 min.

### Génération 151 — 03/12/2026 à 07 h 03

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `bbcabdc6` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `7ff81c29` : palier 9,52, écart aux joueurs 0,93, note F 11,4, 60 courses. 312 courses jouées en 44 min.

- Greffe : `bbcabdc6` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 152 — 03/12/2026 à 07 h 54

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `d4dbc756` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `fb8f6136` : palier 9,87, écart aux joueurs 0,93, note F 11,4, 48 courses. 312 courses jouées en 51 min.

- Greffe : `d4dbc756` est né du champion `f2eca54e`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 153 — 03/12/2026 à 08 h 45

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c9400ba3` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `7ff81c29` : palier 9,50, écart aux joueurs 0,92, note F 11,4, 84 courses. 312 courses jouées en 51 min.

- Greffe : `c9400ba3` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 154 — 03/12/2026 à 10 h 12

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `a548d28a` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `964c13f4` : palier 9,91, écart aux joueurs 0,92, note F 11,3, 108 courses. 504 courses jouées en 1 h 27. Validation : le meneur `964c13f4` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +0,75 ± 0,58 (sur les 24 premières : +1,58) ; elle était de +1,74 à l'entraînement. Il n'est pas sacré : au plafond (7e regard, 96 graines) ; avance de note pas assez nette (il fallait plus de 2,20 fois l'incertitude).

- Greffe : `a548d28a` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 155 — 03/12/2026 à 11 h 06

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `73cf65e9` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `9e0a78e9` : palier 9,69, écart aux joueurs 0,74, note F 11,7, 48 courses. 312 courses jouées en 54 min.

- Greffe : `73cf65e9` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 156 — 03/12/2026 à 12 h 01

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `f2885f9f` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `9e0a78e9` : palier 9,57, écart aux joueurs 0,73, note F 11,6, 60 courses. 312 courses jouées en 54 min.

- Greffe : `f2885f9f` est né du champion `f2eca54e`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 157 — 03/12/2026 à 12 h 58

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `109797a6` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `c04e8650` : palier 10,10, écart aux joueurs 0,87, note F 11,8, 72 courses. 312 courses jouées en 57 min.

- Greffe : `109797a6` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 158 — 03/12/2026 à 13 h 57

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `1a8dafd6` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `c04e8650` : palier 10,36, écart aux joueurs 0,85, note F 12,1, 84 courses. 312 courses jouées en 59 min.

- Greffe : `1a8dafd6` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 159 — 03/12/2026 à 15 h 36

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `09dd7c7a` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `c04e8650` : palier 10,46, écart aux joueurs 0,83, note F 12,3, 96 courses. 504 courses jouées en 1 h 39. Validation : le meneur `c04e8650` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +1,25 ± 0,68 (sur les 24 premières : +1,08) ; elle était de +2,70 à l'entraînement. Il n'est pas sacré : au plafond (7e regard, 96 graines) ; avance de note pas assez nette (il fallait plus de 2,20 fois l'incertitude).

- Greffe : `09dd7c7a` est né du champion `f2eca54e`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 160 — 03/12/2026 à 16 h 35

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `fe3323ac` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `c04e8650` : palier 10,28, écart aux joueurs 0,83, note F 12,1, 108 courses. 312 courses jouées en 59 min. Coffre (la mesure du jour) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `f2eca54e` va 1,48 palier plus loin que le témoin (dans le bruit : sur 40 courses, moins de 1,5 palier d'écart peut venir du hasard des courses) et ressemble davantage aux joueurs (écart −0,06).

- Greffe : `fe3323ac` est né du champion `f2eca54e`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 161 — 03/12/2026 à 17 h 31

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `e2d488f8` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `1e3a0473` : palier 10,50, écart aux joueurs 0,84, note F 11,9, 48 courses. 312 courses jouées en 56 min.

- Greffe : `e2d488f8` est né du champion `f2eca54e`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 162 — 03/12/2026 à 18 h 17

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `22238c99` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `48a13953` : palier 10,81, écart aux joueurs 1,05, note F 12,2, 48 courses. 312 courses jouées en 46 min.

- Greffe : `22238c99` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 163 — 03/12/2026 à 19 h 06

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `23bc6db7` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `1e3a0473` : palier 10,62, écart aux joueurs 0,83, note F 12,1, 72 courses. 312 courses jouées en 49 min.

- Greffe : `23bc6db7` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 164 — 03/12/2026 à 20 h 13

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `63d9b53b` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `1e3a0473` : palier 10,60, écart aux joueurs 0,83, note F 12,1, 84 courses. 360 courses jouées en 1 h 07. Validation : le meneur `1e3a0473` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de +0,14 ± 1,41 ; elle était de +2,47 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z 0,10 sous 0,50).

- Greffe : `63d9b53b` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 165 — 03/12/2026 à 21 h 07

6 naissances (1 immigré, 1 croisement, 4 mutations). 6 renvois : les notes F les plus basses. Le meneur est `963a4480` : palier 10,39, écart aux joueurs 0,92, note F 12,4, 48 courses. 312 courses jouées en 54 min.

### Génération 166 — 03/12/2026 à 22 h 01

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `879d2b41` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `33abaa4e` : palier 10,53, écart aux joueurs 0,81, note F 12,1, 48 courses. 312 courses jouées en 54 min.

- Greffe : `879d2b41` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 167 — 03/12/2026 à 22 h 57

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `4f2d8a99` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `33abaa4e` : palier 10,73, écart aux joueurs 0,83, note F 12,3, 60 courses. 312 courses jouées en 56 min.

- Greffe : `4f2d8a99` est né du champion `f2eca54e`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 168 — 03/12/2026 à 23 h 42

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `e358ba4a` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `20071645` : palier 9,96, écart aux joueurs 0,90, note F 11,9, 48 courses. 312 courses jouées en 45 min.

- Greffe : `e358ba4a` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 169 — 04/12/2026 à 00 h 49

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `7fbdb980` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `20071645` : palier 10,56, écart aux joueurs 0,90, note F 12,5, 60 courses. 360 courses jouées en 1 h 07. Validation : le meneur `20071645` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −0,11 ± 1,47 ; elle était de +2,88 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -0,07 sous 0,50).

- Greffe : `7fbdb980` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 170 — 04/12/2026 à 01 h 51

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `f5377204` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `20071645` : palier 10,39, écart aux joueurs 0,92, note F 12,1, 72 courses. 312 courses jouées en 1 h 02.

- Greffe : `f5377204` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 171 — 04/12/2026 à 02 h 47

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c7bd5648` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `20071645` : palier 10,44, écart aux joueurs 0,94, note F 12,1, 84 courses. 312 courses jouées en 56 min.

- Greffe : `c7bd5648` est né du champion `f2eca54e`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 172 — 04/12/2026 à 03 h 39

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `ca2d5e2e` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `5884f922` : palier 10,15, écart aux joueurs 0,98, note F 11,7, 60 courses. 312 courses jouées en 52 min.

- Greffe : `ca2d5e2e` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 173 — 04/12/2026 à 04 h 37

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0694993d` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `fbdfe4b8` : palier 10,35, écart aux joueurs 0,87, note F 11,9, 48 courses. 312 courses jouées en 57 min.

- Greffe : `0694993d` est né du champion `f2eca54e`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 174 — 04/12/2026 à 05 h 50

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0687ae62` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `fe61db0c` : palier 10,81, écart aux joueurs 0,67, note F 12,5, 48 courses. 408 courses jouées en 1 h 13. Validation : le meneur `fe61db0c` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +0,15 ± 0,83 (sur les 24 premières : +0,90) ; elle était de +2,86 à l'entraînement. Il n'est pas sacré : arrêté au 3e regard, sur 48 graines (z 0,19 sous 0,50).

- Greffe : `0687ae62` est né du champion `f2eca54e`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 175 — 04/12/2026 à 06 h 47

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `4db41903` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `bb7e1ab3` : palier 11,38, écart aux joueurs 0,86, note F 12,9, 48 courses. 312 courses jouées en 57 min.

- Greffe : `4db41903` est né du champion `f2eca54e`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 176 — 04/12/2026 à 07 h 43

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `52489a0a` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `bb7e1ab3` : palier 11,46, écart aux joueurs 0,87, note F 13,0, 60 courses. 312 courses jouées en 56 min.

- Greffe : `52489a0a` est né du champion `f2eca54e`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 177 — 04/12/2026 à 08 h 37

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `85de187f` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `5e79a6b1` : palier 10,81, écart aux joueurs 0,93, note F 13,0, 48 courses. 312 courses jouées en 54 min.

- Greffe : `85de187f` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 178 — 04/12/2026 à 09 h 37

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `67d7e94d` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `a87c5c96` : palier 10,94, écart aux joueurs 1,00, note F 12,9, 48 courses. 312 courses jouées en 59 min.

- Greffe : `67d7e94d` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 179 — 04/12/2026 à 10 h 56

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `9ac7803e` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `a87c5c96` : palier 11,12, écart aux joueurs 1,02, note F 13,2, 60 courses. 424 courses jouées en 1 h 20. Validation : le meneur `a87c5c96` rejoue contre le champion `f2eca54e` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +3,86 ± 1,04 (sur les 24 premières : +3,61) ; elle était de +3,54 à l'entraînement. **Il est sacré au 2e regard, sur 36 graines.** Coffre (après le sacre) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `a87c5c96` va 2,98 paliers plus loin que le témoin (au-delà du bruit des courses (1,5 palier sur 40 courses)) et ressemble moins aux joueurs (écart +0,38).

- Greffe : `9ac7803e` est né du champion `f2eca54e`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Sacre : `a87c5c96` devient le champion, à la place de `f2eca54e`. Son pilote est rangé dans `champions/g0179-b023a492.js`.

### Génération 180 — 04/12/2026 à 11 h 53

6 naissances (1 immigré, 3 mutations, 2 croisements). 6 renvois : les notes F les plus basses. Le meneur est `bb7e1ab3` : palier 11,19, écart aux joueurs 0,85, note F 12,7, 108 courses. 312 courses jouées en 56 min.

### Génération 181 — 04/12/2026 à 12 h 51

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `87ea4b33` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `e762eb2e` : palier 11,10, écart aux joueurs 0,91, note F 13,2, 48 courses. 312 courses jouées en 58 min.

- Greffe : `87ea4b33` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1 (rien d'autre ne change).

### Génération 182 — 04/12/2026 à 13 h 52

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `a6a9df9f` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `220c8cde` : palier 11,12, écart aux joueurs 0,99, note F 13,5, 60 courses. 312 courses jouées en 1 h 01.

- Greffe : `a6a9df9f` est né du champion `a87c5c96`, copié tel quel, avec slalomOn = 1 (rien d'autre ne change).

### Génération 183 — 04/12/2026 à 14 h 51

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0815d5e0` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `220c8cde` : palier 10,81, écart aux joueurs 0,98, note F 13,2, 72 courses. 312 courses jouées en 59 min.

- Greffe : `0815d5e0` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, slalomOn = 1 (rien d'autre ne change).

### Génération 184 — 04/12/2026 à 15 h 53

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `7e6c2de7` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `87ea4b33` : palier 11,02, écart aux joueurs 0,90, note F 13,0, 48 courses. 312 courses jouées en 1 h 02.

- Greffe : `7e6c2de7` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (rien d'autre ne change).

### Génération 185 — 04/12/2026 à 16 h 45

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `177d0140` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `a5133b69` : palier 11,06, écart aux joueurs 1,05, note F 13,0, 48 courses. 312 courses jouées en 51 min.

- Greffe : `177d0140` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 186 — 04/12/2026 à 17 h 48

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `45be6f9a` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `1d18a5ff` : palier 11,03, écart aux joueurs 1,24, note F 12,9, 48 courses. 312 courses jouées en 1 h 03.

- Greffe : `45be6f9a` est né du champion `a87c5c96`, copié tel quel, avec sortieOn = 1 (rien d'autre ne change).

### Génération 187 — 04/12/2026 à 18 h 47

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `caaf0634` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `1aee31bf` : palier 11,47, écart aux joueurs 1,11, note F 13,5, 48 courses. 312 courses jouées en 60 min.

- Greffe : `caaf0634` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1 (rien d'autre ne change).

### Génération 188 — 04/12/2026 à 19 h 49

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `fed0197e` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `ae9df4f4` : palier 11,86, écart aux joueurs 1,17, note F 13,4, 48 courses. 312 courses jouées en 1 h 02.

- Greffe : `fed0197e` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (rien d'autre ne change).

### Génération 189 — 04/12/2026 à 20 h 56

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `01c5d9d1` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `1aee31bf` : palier 11,65, écart aux joueurs 1,08, note F 13,6, 72 courses. 360 courses jouées en 1 h 06. Validation : le meneur `1aee31bf` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de +0,02 ± 0,94 ; elle était de +1,09 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z 0,02 sous 0,50).

- Greffe : `01c5d9d1` est né du champion `a87c5c96`, copié tel quel, avec secoursOn = 1 (rien d'autre ne change).

### Génération 190 — 04/12/2026 à 21 h 57

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `a1f0bd5c` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `4dd24b5f` : palier 11,73, écart aux joueurs 1,20, note F 13,5, 48 courses. 312 courses jouées en 1 h 02.

- Greffe : `a1f0bd5c` est né du champion `a87c5c96`, copié tel quel, avec loiFidele = 2 (rien d'autre ne change).

### Génération 191 — 04/12/2026 à 22 h 54

6 naissances (1 immigré, 1 mutation, 4 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c6d53bef` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `e54e2e2c` : palier 12,13, écart aux joueurs 0,91, note F 13,8, 48 courses. 312 courses jouées en 57 min.

- Greffe : `c6d53bef` est né du champion `a87c5c96`, copié tel quel, avec figMax = 3 (rien d'autre ne change).

### Génération 192 — 04/12/2026 à 23 h 58

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `d2e162e4` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `4dd24b5f` : palier 12,03, écart aux joueurs 1,21, note F 13,8, 72 courses. 312 courses jouées en 1 h 04.

- Greffe : `d2e162e4` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_jade = 1 (rien d'autre ne change).

### Génération 193 — 05/12/2026 à 00 h 51

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `dba87ba8` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `249682dd` : palier 12,70, écart aux joueurs 1,24, note F 14,5, 48 courses. 312 courses jouées en 53 min.

- Greffe : `dba87ba8` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (rien d'autre ne change).

### Génération 194 — 05/12/2026 à 01 h 59

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `60abc837` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `249682dd` : palier 12,08, écart aux joueurs 1,23, note F 13,8, 60 courses. 360 courses jouées en 1 h 07. Validation : le meneur `249682dd` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de +0,17 ± 1,28 ; elle était de +1,53 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z 0,13 sous 0,50).

- Greffe : `60abc837` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (rien d'autre ne change).

### Génération 195 — 05/12/2026 à 02 h 48

6 naissances (1 immigré, 4 croisements, 1 mutation). 6 renvois : les notes F les plus basses. Le meneur est `249682dd` : palier 11,91, écart aux joueurs 1,23, note F 13,7, 72 courses. 312 courses jouées en 50 min.

### Génération 196 — 05/12/2026 à 03 h 50

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `a2310f65` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `8105b818` : palier 11,21, écart aux joueurs 1,17, note F 13,7, 48 courses. 312 courses jouées en 1 h 02.

- Greffe : `a2310f65` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 197 — 05/12/2026 à 04 h 54

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `f77d5829` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `372c6a54` : palier 12,00, écart aux joueurs 1,06, note F 13,9, 48 courses. 312 courses jouées en 1 h 04.

- Greffe : `f77d5829` est né du champion `a87c5c96`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 198 — 05/12/2026 à 05 h 51

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `1387787f` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `372c6a54` : palier 11,88, écart aux joueurs 1,05, note F 13,8, 60 courses. 312 courses jouées en 57 min.

- Greffe : `1387787f` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 199 — 05/12/2026 à 07 h 10

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `68d76bbd` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `c9a2e8c9` : palier 11,62, écart aux joueurs 1,22, note F 14,2, 48 courses. 408 courses jouées en 1 h 19. Validation : le meneur `c9a2e8c9` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +0,19 ± 0,98 (sur les 24 premières : +2,11) ; elle était de +2,09 à l'entraînement. Il n'est pas sacré : arrêté au 3e regard, sur 48 graines (z 0,19 sous 0,50).

- Greffe : `68d76bbd` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 200 — 05/12/2026 à 08 h 11

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `46fb38cb` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `154830a4` : palier 11,59, écart aux joueurs 1,25, note F 13,7, 60 courses. 312 courses jouées en 1 h 01.

- Greffe : `46fb38cb` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 201 — 05/12/2026 à 09 h 10

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `af50c7f2` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `154830a4` : palier 11,56, écart aux joueurs 1,26, note F 13,7, 72 courses. 312 courses jouées en 59 min.

- Greffe : `af50c7f2` est né du champion `a87c5c96`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 202 — 05/12/2026 à 10 h 13

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c0644ab2` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `e13c5ad4` : palier 12,16, écart aux joueurs 1,13, note F 13,7, 48 courses. 312 courses jouées en 1 h 03.

- Greffe : `c0644ab2` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 203 — 05/12/2026 à 11 h 17

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `efa29099` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `e13c5ad4` : palier 12,34, écart aux joueurs 1,12, note F 13,9, 60 courses. 312 courses jouées en 1 h 04. Coffre (la mesure du jour) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `a87c5c96` va 2,98 paliers plus loin que le témoin (au-delà du bruit des courses (1,5 palier sur 40 courses)) et ressemble moins aux joueurs (écart +0,38).

- Greffe : `efa29099` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 204 — 05/12/2026 à 13 h 11

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `55afbd28` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `e13c5ad4` : palier 11,92, écart aux joueurs 1,14, note F 13,4, 72 courses. 504 courses jouées en 1 h 55. Validation : le meneur `e13c5ad4` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +0,33 ± 0,56 (sur les 24 premières : +1,58) ; elle était de +1,45 à l'entraînement. Il n'est pas sacré : au plafond (7e regard, 96 graines) ; avance de note pas assez nette (il fallait plus de 2,20 fois l'incertitude).

- Greffe : `55afbd28` est né du champion `a87c5c96`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 205 — 05/12/2026 à 14 h 15

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `aabcf2a9` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `155b8184` : palier 11,62, écart aux joueurs 1,06, note F 13,3, 60 courses. 312 courses jouées en 1 h 04.

- Greffe : `aabcf2a9` est né du champion `a87c5c96`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 206 — 05/12/2026 à 15 h 16

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `12558441` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `e13c5ad4` : palier 11,98, écart aux joueurs 1,11, note F 13,6, 96 courses. 312 courses jouées en 1 h.

- Greffe : `12558441` est né du champion `a87c5c96`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 207 — 05/12/2026 à 16 h 20

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `91407988` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `e13c5ad4` : palier 12,22, écart aux joueurs 1,11, note F 13,9, 108 courses. 312 courses jouées en 1 h 04.

- Greffe : `91407988` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 208 — 05/12/2026 à 17 h 19

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `9ef39926` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `e13c5ad4` : palier 12,10, écart aux joueurs 1,10, note F 13,7, 120 courses. 312 courses jouées en 59 min.

- Greffe : `9ef39926` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 209 — 05/12/2026 à 18 h 35

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `7bec04cb` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `e13c5ad4` : palier 12,06, écart aux joueurs 1,09, note F 13,7, 132 courses. 360 courses jouées en 1 h 16. Validation : le meneur `e13c5ad4` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −0,11 ± 1,66 ; elle était de +1,84 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -0,07 sous 0,50).

- Greffe : `7bec04cb` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 210 — 05/12/2026 à 19 h 35

6 naissances (1 immigré, 3 mutations, 2 croisements). 6 renvois : les notes F les plus basses. Le meneur est `e13c5ad4` : palier 11,86, écart aux joueurs 1,10, note F 13,5, 144 courses. 312 courses jouées en 60 min.

### Génération 211 — 05/12/2026 à 20 h 33

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `798caf97` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `e13c5ad4` : palier 11,78, écart aux joueurs 1,09, note F 13,4, 156 courses. 312 courses jouées en 58 min.

- Greffe : `798caf97` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 212 — 05/12/2026 à 21 h 33

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `d0c2d580` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `e13c5ad4` : palier 11,72, écart aux joueurs 1,09, note F 13,3, 168 courses. 312 courses jouées en 60 min.

- Greffe : `d0c2d580` est né du champion `a87c5c96`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 213 — 05/12/2026 à 22 h 35

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `eabc3e6a` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `90c6218e` : palier 11,94, écart aux joueurs 1,07, note F 13,8, 48 courses. 312 courses jouées en 1 h 02.

- Greffe : `eabc3e6a` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 214 — 05/12/2026 à 23 h 57

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0f8825ca` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `26f6e3b2` : palier 12,29, écart aux joueurs 1,14, note F 13,9, 48 courses. 384 courses jouées en 1 h 22. Validation : le meneur `26f6e3b2` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +0,13 ± 1,39 (sur les 24 premières : +0,98) ; elle était de +2,19 à l'entraînement. Il n'est pas sacré : arrêté au 2e regard, sur 36 graines (z 0,09 sous 0,50).

- Greffe : `0f8825ca` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 215 — 06/12/2026 à 01 h 04

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `b47721df` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `26f6e3b2` : palier 12,23, écart aux joueurs 1,10, note F 14,0, 60 courses. 312 courses jouées en 1 h 07.

- Greffe : `b47721df` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 216 — 06/12/2026 à 02 h 14

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `b464c56b` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `26f6e3b2` : palier 12,31, écart aux joueurs 1,08, note F 14,1, 72 courses. 312 courses jouées en 1 h 10.

- Greffe : `b464c56b` est né du champion `a87c5c96`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 217 — 06/12/2026 à 03 h 20

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `4d43b1b7` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `26f6e3b2` : palier 12,16, écart aux joueurs 1,08, note F 13,9, 84 courses. 312 courses jouées en 1 h 07.

- Greffe : `4d43b1b7` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 218 — 06/12/2026 à 04 h 23

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `d772497c` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `26f6e3b2` : palier 12,29, écart aux joueurs 1,09, note F 14,0, 96 courses. 312 courses jouées en 1 h 02.

- Greffe : `d772497c` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 219 — 06/12/2026 à 05 h 44

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `36397317` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `26f6e3b2` : palier 12,00, écart aux joueurs 1,09, note F 13,7, 108 courses. 384 courses jouées en 1 h 22. Validation : le meneur `26f6e3b2` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de −0,69 ± 1,01 (sur les 24 premières : +0,96) ; elle était de +1,92 à l'entraînement. Il n'est pas sacré : arrêté au 2e regard, sur 36 graines (z -0,68 sous 0,50).

- Greffe : `36397317` est né du champion `a87c5c96`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 220 — 06/12/2026 à 06 h 44

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `35e92ec9` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `70c4608b` : palier 11,67, écart aux joueurs 1,04, note F 13,6, 60 courses. 312 courses jouées en 59 min.

- Greffe : `35e92ec9` est né du champion `a87c5c96`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 221 — 06/12/2026 à 07 h 45

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `de214478` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `70c4608b` : palier 11,46, écart aux joueurs 1,04, note F 13,5, 72 courses. 312 courses jouées en 1 h 01.

- Greffe : `de214478` est né du champion `a87c5c96`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 222 — 06/12/2026 à 08 h 45

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `3c8fadc2` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `4be9a7b6` : palier 11,04, écart aux joueurs 1,03, note F 13,6, 96 courses. 312 courses jouées en 1 h.

- Greffe : `3c8fadc2` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 223 — 06/12/2026 à 09 h 51

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `ac71d895` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `7251cd63` : palier 11,74, écart aux joueurs 1,22, note F 13,4, 48 courses. 312 courses jouées en 1 h 06.

- Greffe : `ac71d895` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 224 — 06/12/2026 à 11 h 27

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c80333b6` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `0528b829` : palier 11,68, écart aux joueurs 1,03, note F 13,8, 48 courses. 408 courses jouées en 1 h 36. Validation : le meneur `0528b829` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de −0,18 ± 0,87 (sur les 24 premières : +0,82) ; elle était de +1,89 à l'entraînement. Il n'est pas sacré : arrêté au 3e regard, sur 48 graines (z -0,21 sous 0,50). Coffre (la mesure du jour) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `a87c5c96` va 2,98 paliers plus loin que le témoin (au-delà du bruit des courses (1,5 palier sur 40 courses)) et ressemble moins aux joueurs (écart +0,38).

- Greffe : `c80333b6` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 225 — 06/12/2026 à 12 h 55

Avant elle, 1 h 15 sans génération (arrêt, veille ou coupure). 6 naissances (1 immigré, 4 mutations, 1 croisement). 6 renvois : les notes F les plus basses. Le meneur est `0528b829` : palier 11,58, écart aux joueurs 1,05, note F 13,6, 60 courses. 59 courses jouées en 13 min.

### Génération 226 — 06/12/2026 à 14 h 07

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `111da7ee` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `00720ae3` : palier 11,70, écart aux joueurs 1,02, note F 13,7, 48 courses. 312 courses jouées en 1 h 12.

- Greffe : `111da7ee` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 227 — 06/12/2026 à 15 h 10

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `cb8843a5` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `00720ae3` : palier 11,64, écart aux joueurs 1,04, note F 13,6, 60 courses. 312 courses jouées en 1 h 03.

- Greffe : `cb8843a5` est né du champion `a87c5c96`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 228 — 06/12/2026 à 16 h 17

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `17db0634` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `7251cd63` : palier 11,83, écart aux joueurs 1,16, note F 13,6, 108 courses. 312 courses jouées en 1 h 08.

- Greffe : `17db0634` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 229 — 06/12/2026 à 18 h 06

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `33acd853` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `54907ff0` : palier 11,86, écart aux joueurs 1,14, note F 13,8, 48 courses. 504 courses jouées en 1 h 49. Validation : le meneur `54907ff0` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +0,57 ± 0,59 (sur les 24 premières : +1,67) ; elle était de +1,81 à l'entraînement. Il n'est pas sacré : au plafond (7e regard, 96 graines) ; avance de note pas assez nette (il fallait plus de 2,20 fois l'incertitude).

- Greffe : `33acd853` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 230 — 06/12/2026 à 19 h 11

6 naissances (1 immigré, 4 croisements, 1 mutation). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `b83587d3` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `54907ff0` : palier 12,23, écart aux joueurs 1,14, note F 14,2, 60 courses. 312 courses jouées en 1 h 05.

- Greffe : `b83587d3` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 231 — 06/12/2026 à 20 h 13

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c27305d7` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `54907ff0` : palier 12,08, écart aux joueurs 1,14, note F 14,0, 72 courses. 312 courses jouées en 1 h 03.

- Greffe : `c27305d7` est né du champion `a87c5c96`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 232 — 06/12/2026 à 21 h 13

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `e0720912` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `54907ff0` : palier 11,90, écart aux joueurs 1,18, note F 13,8, 84 courses. 312 courses jouées en 60 min.

- Greffe : `e0720912` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 233 — 06/12/2026 à 22 h 15

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `258c1ecd` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `7ab959c9` : palier 12,00, écart aux joueurs 1,05, note F 13,9, 48 courses. 312 courses jouées en 1 h 01.

- Greffe : `258c1ecd` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 234 — 07/12/2026 à 00 h 25

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `a2ab58a3` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `7ab959c9` : palier 11,96, écart aux joueurs 1,06, note F 13,7, 60 courses. 504 courses jouées en 2 h 10. Validation : le meneur `7ab959c9` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +1,05 ± 0,65 (sur les 24 premières : +0,97) ; elle était de +1,69 à l'entraînement. Il n'est pas sacré : au plafond (7e regard, 96 graines) ; avance de note pas assez nette (il fallait plus de 2,20 fois l'incertitude).

- Greffe : `a2ab58a3` est né du champion `a87c5c96`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 235 — 07/12/2026 à 01 h 27

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `a2487ff1` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `7ab959c9` : palier 12,16, écart aux joueurs 1,09, note F 13,9, 72 courses. 312 courses jouées en 1 h 02.

- Greffe : `a2487ff1` est né du champion `a87c5c96`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 236 — 07/12/2026 à 02 h 35

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `5e516f3b` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `7ab959c9` : palier 11,90, écart aux joueurs 1,09, note F 13,6, 84 courses. 312 courses jouées en 1 h 08.

- Greffe : `5e516f3b` est né du champion `a87c5c96`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 237 — 07/12/2026 à 12 h 06

Avant elle, 9 h 02 sans génération (arrêt, veille ou coupure). 6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `8454fdde` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `a2ab58a3` : palier 12,05, écart aux joueurs 0,86, note F 13,8, 48 courses. 137 courses jouées en 29 min. Coffre (la mesure du jour) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `a87c5c96` va 2,98 paliers plus loin que le témoin (au-delà du bruit des courses (1,5 palier sur 40 courses)) et ressemble moins aux joueurs (écart +0,38).

- Greffe : `8454fdde` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 238 — 07/12/2026 à 13 h 04

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `7fa055fa` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `1cf14623` : palier 12,32, écart aux joueurs 1,09, note F 14,2, 48 courses. 312 courses jouées en 57 min.

- Greffe : `7fa055fa` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 239 — 07/12/2026 à 14 h 08

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `79de981d` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `1cf14623` : palier 12,46, écart aux joueurs 1,08, note F 14,3, 60 courses. 360 courses jouées en 1 h 05. Validation : le meneur `1cf14623` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −0,13 ± 1,36 ; elle était de +2,31 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -0,09 sous 0,50).

- Greffe : `79de981d` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 240 — 07/12/2026 à 15 h 08

6 naissances (1 immigré, 1 croisement, 4 mutations). 6 renvois : les notes F les plus basses. Le meneur est `1cf14623` : palier 12,41, écart aux joueurs 1,07, note F 14,3, 72 courses. 312 courses jouées en 1 h.

### Génération 241 — 07/12/2026 à 16 h 11

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `1cc6cd35` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `1cf14623` : palier 12,05, écart aux joueurs 1,09, note F 13,9, 84 courses. 312 courses jouées en 1 h 02.

- Greffe : `1cc6cd35` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 242 — 07/12/2026 à 17 h 17

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `f7a54b45` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `8b99416f` : palier 11,78, écart aux joueurs 1,18, note F 13,7, 48 courses. 312 courses jouées en 1 h 06.

- Greffe : `f7a54b45` est né du champion `a87c5c96`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 243 — 07/12/2026 à 18 h 24

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `e34c450a` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `8b99416f` : palier 11,89, écart aux joueurs 1,16, note F 13,8, 60 courses. 312 courses jouées en 1 h 07.

- Greffe : `e34c450a` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 244 — 07/12/2026 à 19 h 46

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `4f3943d3` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `8b99416f` : palier 11,78, écart aux joueurs 1,16, note F 13,7, 72 courses. 384 courses jouées en 1 h 22. Validation : le meneur `8b99416f` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +0,30 ± 0,91 (sur les 24 premières : +0,78) ; elle était de +1,75 à l'entraînement. Il n'est pas sacré : arrêté au 2e regard, sur 36 graines (z 0,33 sous 0,50).

- Greffe : `4f3943d3` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 245 — 07/12/2026 à 20 h 55

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `3908949e` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `333a8e4d` : palier 12,39, écart aux joueurs 1,03, note F 14,1, 48 courses. 312 courses jouées en 1 h 09.

- Greffe : `3908949e` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 246 — 07/12/2026 à 21 h 56

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `7451b034` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `292a10ef` : palier 12,10, écart aux joueurs 1,17, note F 13,8, 72 courses. 312 courses jouées en 1 h.

- Greffe : `7451b034` est né du champion `a87c5c96`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 247 — 07/12/2026 à 22 h 55

6 naissances (1 immigré, 1 mutation, 4 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `cd2b19f2` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `b8bb7297` : palier 12,15, écart aux joueurs 1,13, note F 13,9, 60 courses. 312 courses jouées en 60 min.

- Greffe : `cd2b19f2` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 248 — 07/12/2026 à 23 h 52

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `4397f925` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `b8bb7297` : palier 12,02, écart aux joueurs 1,15, note F 13,8, 72 courses. 312 courses jouées en 57 min.

- Greffe : `4397f925` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 249 — 08/12/2026 à 00 h 59

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `174184a8` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `b8bb7297` : palier 11,86, écart aux joueurs 1,15, note F 13,6, 84 courses. 360 courses jouées en 1 h 07. Validation : le meneur `b8bb7297` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −1,17 ± 1,46 ; elle était de +1,64 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -0,80 sous 0,50).

- Greffe : `174184a8` est né du champion `a87c5c96`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 250 — 08/12/2026 à 02 h 05

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `d3584ade` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `b8bb7297` : palier 11,86, écart aux joueurs 1,16, note F 13,5, 96 courses. 312 courses jouées en 1 h 06.

- Greffe : `d3584ade` est né du champion `a87c5c96`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 251 — 08/12/2026 à 03 h 10

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `552d4d92` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `b8bb7297` : palier 11,88, écart aux joueurs 1,15, note F 13,6, 108 courses. 312 courses jouées en 1 h 05.

- Greffe : `552d4d92` est né du champion `a87c5c96`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 252 — 08/12/2026 à 04 h 16

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `4e28365b` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `6678b5a9` : palier 11,82, écart aux joueurs 1,03, note F 13,6, 60 courses. 312 courses jouées en 1 h 07.

- Greffe : `4e28365b` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 253 — 08/12/2026 à 05 h 15

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c9e654ba` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `36be6d41` : palier 11,66, écart aux joueurs 1,13, note F 13,5, 72 courses. 312 courses jouées en 58 min.

- Greffe : `c9e654ba` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 254 — 08/12/2026 à 06 h 25

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `655cdfef` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `36be6d41` : palier 11,67, écart aux joueurs 1,13, note F 13,5, 84 courses. 360 courses jouées en 1 h 10. Validation : le meneur `36be6d41` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de +0,40 ± 1,45 ; elle était de +1,54 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z 0,27 sous 0,50).

- Greffe : `655cdfef` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 255 — 08/12/2026 à 07 h 27

6 naissances (1 immigré, 4 mutations, 1 croisement). 6 renvois : les notes F les plus basses. Le meneur est `41984f4c` : palier 12,05, écart aux joueurs 1,01, note F 13,8, 48 courses. 312 courses jouées en 1 h 01.

### Génération 256 — 08/12/2026 à 08 h 30

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `2d4187ac` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `41984f4c` : palier 12,01, écart aux joueurs 1,01, note F 13,8, 60 courses. 312 courses jouées en 1 h 03.

- Greffe : `2d4187ac` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 257 — 08/12/2026 à 09 h 29

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `7a1fc2fb` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `b239ece4` : palier 12,76, écart aux joueurs 1,01, note F 14,5, 48 courses. 312 courses jouées en 59 min.

- Greffe : `7a1fc2fb` est né du champion `a87c5c96`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 258 — 08/12/2026 à 10 h 24

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `d0dc16a0` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `b239ece4` : palier 12,35, écart aux joueurs 0,99, note F 14,2, 60 courses. 312 courses jouées en 55 min.

- Greffe : `d0dc16a0` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 259 — 08/12/2026 à 11 h 52

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `1d3e7a5f` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `b239ece4` : palier 11,92, écart aux joueurs 1,01, note F 13,8, 72 courses. 408 courses jouées en 1 h 28. Validation : le meneur `b239ece4` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +0,27 ± 0,82 (sur les 24 premières : +1,12) ; elle était de +1,84 à l'entraînement. Il n'est pas sacré : arrêté au 3e regard, sur 48 graines (z 0,33 sous 0,50).

- Greffe : `1d3e7a5f` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 260 — 08/12/2026 à 12 h 55

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c97210c0` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `b239ece4` : palier 11,94, écart aux joueurs 1,06, note F 13,7, 84 courses. 312 courses jouées en 1 h 03. Coffre (la mesure du jour) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `a87c5c96` va 2,98 paliers plus loin que le témoin (au-delà du bruit des courses (1,5 palier sur 40 courses)) et ressemble moins aux joueurs (écart +0,38).

- Greffe : `c97210c0` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 261 — 08/12/2026 à 13 h 57

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `b095ba49` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `7612e183` : palier 11,62, écart aux joueurs 1,06, note F 13,4, 168 courses. 312 courses jouées en 1 h 02.

- Greffe : `b095ba49` est né du champion `a87c5c96`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 262 — 08/12/2026 à 14 h 53

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `6f023bdd` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `ae465f0b` : palier 11,66, écart aux joueurs 1,15, note F 13,7, 48 courses. 312 courses jouées en 56 min.

- Greffe : `6f023bdd` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 263 — 08/12/2026 à 15 h 54

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `2a80e187` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `d5d5a1b8` : palier 12,98, écart aux joueurs 1,02, note F 14,6, 48 courses. 312 courses jouées en 1 h 01.

- Greffe : `2a80e187` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 264 — 08/12/2026 à 17 h 02

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `e85b0ac9` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `d5d5a1b8` : palier 12,65, écart aux joueurs 1,02, note F 14,3, 60 courses. 360 courses jouées en 1 h 08. Validation : le meneur `d5d5a1b8` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −2,33 ± 1,56 ; elle était de +2,46 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -1,49 sous 0,50).

- Greffe : `e85b0ac9` est né du champion `a87c5c96`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 265 — 08/12/2026 à 18 h 08

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `fbdb47e6` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `d5d5a1b8` : palier 12,30, écart aux joueurs 1,02, note F 14,0, 72 courses. 312 courses jouées en 1 h 06.

- Greffe : `fbdb47e6` est né du champion `a87c5c96`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 266 — 08/12/2026 à 19 h 10

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `9aad465d` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `ae465f0b` : palier 11,75, écart aux joueurs 1,16, note F 13,9, 96 courses. 312 courses jouées en 1 h 03.

- Greffe : `9aad465d` est né du champion `a87c5c96`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 267 — 08/12/2026 à 20 h 06

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `f1d373d4` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `d0054455` : palier 12,17, écart aux joueurs 1,09, note F 13,9, 48 courses. 312 courses jouées en 56 min.

- Greffe : `f1d373d4` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 268 — 08/12/2026 à 21 h 02

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `5e347eef` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `ae465f0b` : palier 11,79, écart aux joueurs 1,15, note F 14,0, 120 courses. 312 courses jouées en 56 min.

- Greffe : `5e347eef` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 269 — 08/12/2026 à 22 h 11

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `242c54f6` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `ae465f0b` : palier 11,76, écart aux joueurs 1,17, note F 13,9, 132 courses. 360 courses jouées en 1 h 09. Validation : le meneur `ae465f0b` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −1,53 ± 1,30 ; elle était de +2,06 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -1,17 sous 0,50).

- Greffe : `242c54f6` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 270 — 08/12/2026 à 23 h 10

6 naissances (1 immigré, 3 croisements, 2 mutations). 6 renvois : les notes F les plus basses. Le meneur est `ae465f0b` : palier 11,69, écart aux joueurs 1,16, note F 13,8, 144 courses. 312 courses jouées en 59 min.

### Génération 271 — 09/12/2026 à 00 h 12

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `14c1d055` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `ae465f0b` : palier 11,82, écart aux joueurs 1,16, note F 14,0, 156 courses. 312 courses jouées en 1 h 01.

- Greffe : `14c1d055` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 272 — 09/12/2026 à 01 h 15

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `3db0cba0` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `ae465f0b` : palier 11,68, écart aux joueurs 1,16, note F 13,8, 168 courses. 312 courses jouées en 1 h 04.

- Greffe : `3db0cba0` est né du champion `a87c5c96`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 273 — 09/12/2026 à 02 h 12

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `2cae9370` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `ae465f0b` : palier 11,70, écart aux joueurs 1,16, note F 13,9, 180 courses. 312 courses jouées en 57 min.

- Greffe : `2cae9370` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 274 — 09/12/2026 à 03 h 22

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `98b337ec` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `ae465f0b` : palier 11,57, écart aux joueurs 1,16, note F 13,7, 192 courses. 360 courses jouées en 1 h 10. Validation : le meneur `ae465f0b` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −2,08 ± 1,36 ; elle était de +1,85 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -1,53 sous 0,50).

- Greffe : `98b337ec` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 275 — 09/12/2026 à 04 h 21

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `5e6e7401` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `7d412d9a` : palier 11,24, écart aux joueurs 0,90, note F 13,7, 60 courses. 312 courses jouées en 59 min.

- Greffe : `5e6e7401` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 276 — 09/12/2026 à 05 h 23

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `a622f39a` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `7d412d9a` : palier 11,14, écart aux joueurs 0,93, note F 13,6, 72 courses. 312 courses jouées en 1 h 02.

- Greffe : `a622f39a` est né du champion `a87c5c96`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 277 — 09/12/2026 à 06 h 25

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `8e9bae8e` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `2d303758` : palier 11,28, écart aux joueurs 1,26, note F 14,4, 48 courses. 312 courses jouées en 1 h 02.

- Greffe : `8e9bae8e` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 278 — 09/12/2026 à 07 h 31

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `641c6c66` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `2d303758` : palier 10,78, écart aux joueurs 1,26, note F 13,8, 60 courses. 312 courses jouées en 1 h 06.

- Greffe : `641c6c66` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 279 — 09/12/2026 à 08 h 39

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `91f1e2ea` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `2d303758` : palier 10,60, écart aux joueurs 1,23, note F 13,6, 72 courses. 360 courses jouées en 1 h 08. Validation : le meneur `2d303758` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −0,28 ± 1,22 ; elle était de +1,71 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -0,23 sous 0,50).

- Greffe : `91f1e2ea` est né du champion `a87c5c96`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 280 — 09/12/2026 à 09 h 39

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `8376b3a1` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `e1af26db` : palier 11,79, écart aux joueurs 1,41, note F 13,6, 48 courses. 312 courses jouées en 1 h.

- Greffe : `8376b3a1` est né du champion `a87c5c96`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 281 — 09/12/2026 à 10 h 41

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `e87b8caa` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `2d303758` : palier 10,43, écart aux joueurs 1,17, note F 13,4, 96 courses. 312 courses jouées en 1 h 02.

- Greffe : `e87b8caa` est né du champion `a87c5c96`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 282 — 09/12/2026 à 11 h 47

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `6b581194` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `ae465f0b` : palier 11,27, écart aux joueurs 1,16, note F 13,3, 288 courses. 312 courses jouées en 1 h 07.

- Greffe : `6b581194` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 283 — 09/12/2026 à 12 h 56

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0b417504` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `1f92998a` : palier 11,73, écart aux joueurs 1,00, note F 13,3, 48 courses. 312 courses jouées en 1 h 08. Coffre (la mesure du jour) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `a87c5c96` va 2,98 paliers plus loin que le témoin (au-delà du bruit des courses (1,5 palier sur 40 courses)) et ressemble moins aux joueurs (écart +0,38).

- Greffe : `0b417504` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 284 — 09/12/2026 à 14 h 38

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `23a572eb` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `e87b8caa` : palier 11,45, écart aux joueurs 0,68, note F 14,0, 48 courses. 456 courses jouées en 1 h 42. Validation : le meneur `e87b8caa` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de −0,13 ± 0,64 (sur les 24 premières : +0,61) ; elle était de +2,13 à l'entraînement. Il n'est pas sacré : arrêté au 5e regard, sur 72 graines (z -0,20 sous 0,50).

- Greffe : `23a572eb` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 285 — 09/12/2026 à 15 h 38

6 naissances (1 immigré, 3 mutations, 2 croisements). 6 renvois : les notes F les plus basses. Le meneur est `fe2cbd38` : palier 11,50, écart aux joueurs 1,11, note F 14,0, 60 courses. 312 courses jouées en 1 h.

### Génération 286 — 09/12/2026 à 16 h 36

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c4b14569` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `fe2cbd38` : palier 11,77, écart aux joueurs 1,10, note F 14,3, 72 courses. 312 courses jouées en 58 min.

- Greffe : `c4b14569` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 287 — 09/12/2026 à 17 h 48

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `f10b540a` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `fe2cbd38` : palier 11,73, écart aux joueurs 1,13, note F 14,2, 84 courses. 312 courses jouées en 1 h 12.

- Greffe : `f10b540a` est né du champion `a87c5c96`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 288 — 09/12/2026 à 18 h 53

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `e5d2a577` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `fe2cbd38` : palier 11,59, écart aux joueurs 1,13, note F 14,1, 96 courses. 312 courses jouées en 1 h 05.

- Greffe : `e5d2a577` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 289 — 09/12/2026 à 20 h 05

6 naissances (1 immigré, 4 croisements, 1 mutation). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `291b2f91` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `fe2cbd38` : palier 11,43, écart aux joueurs 1,12, note F 13,9, 108 courses. 360 courses jouées en 1 h 12. Validation : le meneur `fe2cbd38` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de +0,27 ± 1,26 ; elle était de +2,07 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z 0,21 sous 0,50).

- Greffe : `291b2f91` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 290 — 09/12/2026 à 21 h 16

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `491c1e14` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `fe2cbd38` : palier 11,37, écart aux joueurs 1,11, note F 13,8, 120 courses. 312 courses jouées en 1 h 11.

- Greffe : `491c1e14` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 291 — 09/12/2026 à 22 h 29

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `cfcf3cac` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `fe2cbd38` : palier 11,20, écart aux joueurs 1,10, note F 13,6, 132 courses. 312 courses jouées en 1 h 13.

- Greffe : `cfcf3cac` est né du champion `a87c5c96`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 292 — 09/12/2026 à 23 h 57

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `65d6ee81` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `fe2cbd38` : palier 11,10, écart aux joueurs 1,10, note F 13,5, 144 courses. 313 courses jouées en 1 h 28, dont 1 non mesurée (ratée ou jouée dans de mauvaises conditions).

- Greffe : `65d6ee81` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 293 — 10/12/2026 à 00 h 55

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `a2c5b71d` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `ce80642a` : palier 11,63, écart aux joueurs 1,10, note F 13,8, 48 courses. 312 courses jouées en 58 min.

- Greffe : `a2c5b71d` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 294 — 10/12/2026 à 02 h 52

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `3832e896` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `a6a05628` : palier 11,68, écart aux joueurs 1,45, note F 13,6, 48 courses. 504 courses jouées en 1 h 57. Validation : le meneur `a6a05628` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +1,04 ± 0,64 (sur les 24 premières : +2,00) ; elle était de +1,81 à l'entraînement. Il n'est pas sacré : au plafond (7e regard, 96 graines) ; avance de note pas assez nette (il fallait plus de 2,20 fois l'incertitude).

- Greffe : `3832e896` est né du champion `a87c5c96`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 295 — 10/12/2026 à 11 h 24

Avant elle, 7 h 59 sans génération (arrêt, veille ou coupure). 6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `6242de97` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `ce80642a` : palier 11,64, écart aux joueurs 1,13, note F 13,5, 72 courses. 153 courses jouées en 32 min.

- Greffe : `6242de97` est né du champion `a87c5c96`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 296 — 10/12/2026 à 12 h 28

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `8683b7ab` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `ce80642a` : palier 11,88, écart aux joueurs 1,12, note F 13,8, 84 courses. 312 courses jouées en 1 h 04.

- Greffe : `8683b7ab` est né du champion `a87c5c96`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 297 — 10/12/2026 à 13 h 28

6 naissances (1 immigré, 1 mutation, 4 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `daa18721` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `ce80642a` : palier 11,88, écart aux joueurs 1,12, note F 13,8, 96 courses. 312 courses jouées en 60 min. Coffre (la mesure du jour) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `a87c5c96` va 2,98 paliers plus loin que le témoin (au-delà du bruit des courses (1,5 palier sur 40 courses)) et ressemble moins aux joueurs (écart +0,38).

- Greffe : `daa18721` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 298 — 10/12/2026 à 14 h 28

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `e64e3ea5` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `22236b82` : palier 12,41, écart aux joueurs 1,41, note F 14,4, 48 courses. 312 courses jouées en 1 h 01.

- Greffe : `e64e3ea5` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 299 — 10/12/2026 à 15 h 47

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `3a680bf0` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `22236b82` : palier 12,10, écart aux joueurs 1,43, note F 14,0, 60 courses. 360 courses jouées en 1 h 19. Validation : le meneur `22236b82` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −0,46 ± 1,73 ; elle était de +2,16 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -0,27 sous 0,50).

- Greffe : `3a680bf0` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 300 — 10/12/2026 à 16 h 52

6 naissances (1 immigré, 3 mutations, 2 croisements). 6 renvois : les notes F les plus basses. Le meneur est `fa841c9c` : palier 12,18, écart aux joueurs 1,53, note F 13,9, 48 courses. 312 courses jouées en 1 h 04.

### Génération 301 — 10/12/2026 à 18 h 13

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `413a8e8e` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `9e5f4385` : palier 11,54, écart aux joueurs 1,34, note F 14,2, 48 courses. 312 courses jouées en 1 h 22.

- Greffe : `413a8e8e` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 302 — 10/12/2026 à 19 h 40

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `d3cb8920` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `9e5f4385` : palier 11,51, écart aux joueurs 1,31, note F 14,1, 60 courses. 313 courses jouées en 1 h 27, dont 1 non mesurée (ratée ou jouée dans de mauvaises conditions).

- Greffe : `d3cb8920` est né du champion `a87c5c96`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 303 — 10/12/2026 à 21 h 09

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `47fb0e48` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `9e5f4385` : palier 11,44, écart aux joueurs 1,30, note F 14,1, 72 courses. 312 courses jouées en 1 h 28.

- Greffe : `47fb0e48` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 304 — 10/12/2026 à 22 h 58

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `e92385bd` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `9f7b76ea` : palier 12,33, écart aux joueurs 1,49, note F 14,1, 48 courses. 504 courses jouées en 1 h 49. Validation : le meneur `9f7b76ea` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +1,38 ± 0,67 (sur les 24 premières : +1,24) ; elle était de +2,27 à l'entraînement. Il n'est pas sacré : au plafond (7e regard, 96 graines) ; avance de note pas assez nette (il fallait plus de 2,20 fois l'incertitude).

- Greffe : `e92385bd` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 305 — 11/12/2026 à 00 h 00

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `18230e5c` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `9689cd4a` : palier 11,68, écart aux joueurs 1,28, note F 14,4, 48 courses. 312 courses jouées en 1 h 02.

- Greffe : `18230e5c` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 306 — 11/12/2026 à 00 h 58

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `6ef8124c` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `9689cd4a` : palier 11,40, écart aux joueurs 1,31, note F 14,1, 60 courses. 312 courses jouées en 58 min.

- Greffe : `6ef8124c` est né du champion `a87c5c96`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 307 — 11/12/2026 à 02 h 05

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `5596b441` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `91712436` : palier 12,51, écart aux joueurs 1,54, note F 14,7, 48 courses. 312 courses jouées en 1 h 06.

- Greffe : `5596b441` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 308 — 11/12/2026 à 03 h 15

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c84969b9` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `91712436` : palier 12,33, écart aux joueurs 1,50, note F 14,5, 60 courses. 312 courses jouées en 1 h 10.

- Greffe : `c84969b9` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 309 — 11/12/2026 à 05 h 06

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `92313506` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `91712436` : palier 12,46, écart aux joueurs 1,48, note F 14,7, 72 courses. 504 courses jouées en 1 h 51. Validation : le meneur `91712436` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +1,32 ± 0,72 (sur les 24 premières : +1,56) ; elle était de +2,83 à l'entraînement. Il n'est pas sacré : au plafond (7e regard, 96 graines) ; avance de note pas assez nette (il fallait plus de 2,20 fois l'incertitude).

- Greffe : `92313506` est né du champion `a87c5c96`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 310 — 11/12/2026 à 06 h 03

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `45ce1e11` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `91712436` : palier 12,33, écart aux joueurs 1,48, note F 14,6, 84 courses. 312 courses jouées en 57 min.

- Greffe : `45ce1e11` est né du champion `a87c5c96`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 311 — 11/12/2026 à 07 h 07

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0a6b2e8d` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `91712436` : palier 12,21, écart aux joueurs 1,47, note F 14,4, 96 courses. 312 courses jouées en 1 h 04.

- Greffe : `0a6b2e8d` est né du champion `a87c5c96`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 312 — 11/12/2026 à 08 h 04

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `8d996398` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `5fe6e239` : palier 12,51, écart aux joueurs 1,44, note F 15,0, 48 courses. 312 courses jouées en 58 min.

- Greffe : `8d996398` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 313 — 11/12/2026 à 09 h 06

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `497e0adf` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `5fe6e239` : palier 12,67, écart aux joueurs 1,49, note F 15,1, 60 courses. 312 courses jouées en 1 h 01.

- Greffe : `497e0adf` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 314 — 11/12/2026 à 10 h 53

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `b95c6a96` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `5fe6e239` : palier 12,54, écart aux joueurs 1,55, note F 14,9, 72 courses. 504 courses jouées en 1 h 47. Validation : le meneur `5fe6e239` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +1,40 ± 0,66 (sur les 24 premières : +0,91) ; elle était de +3,08 à l'entraînement. Il n'est pas sacré : au plafond (7e regard, 96 graines) ; avance de note pas assez nette (il fallait plus de 2,20 fois l'incertitude).

- Greffe : `b95c6a96` est né du champion `a87c5c96`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 315 — 11/12/2026 à 11 h 54

6 naissances (1 immigré, 5 mutations). 6 renvois : les notes F les plus basses. Le meneur est `5fe6e239` : palier 12,21, écart aux joueurs 1,53, note F 14,6, 84 courses. 312 courses jouées en 1 h 02.

### Génération 316 — 11/12/2026 à 12 h 56

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `987be58d` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `5fe6e239` : palier 12,05, écart aux joueurs 1,54, note F 14,4, 96 courses. 312 courses jouées en 1 h 01.

- Greffe : `987be58d` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 317 — 11/12/2026 à 14 h 04

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `ee836b22` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `b95c6a96` : palier 12,91, écart aux joueurs 1,36, note F 14,9, 48 courses. 312 courses jouées en 1 h 08. Coffre (la mesure du jour) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `a87c5c96` va 2,98 paliers plus loin que le témoin (au-delà du bruit des courses (1,5 palier sur 40 courses)) et ressemble moins aux joueurs (écart +0,38).

- Greffe : `ee836b22` est né du champion `a87c5c96`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 318 — 11/12/2026 à 15 h 15

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c1514b2c` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `b95c6a96` : palier 12,82, écart aux joueurs 1,40, note F 14,7, 60 courses. 312 courses jouées en 1 h 11.

- Greffe : `c1514b2c` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 319 — 11/12/2026 à 16 h 52

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `2125ad7c` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `81d95bc8` : palier 12,57, écart aux joueurs 1,42, note F 14,5, 72 courses. 448 courses jouées en 1 h 36. Validation : le meneur `81d95bc8` rejoue contre le champion `a87c5c96` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +3,01 ± 0,87 (sur les 24 premières : +3,38) ; elle était de +2,59 à l'entraînement. **Il est sacré au 3e regard, sur 48 graines.** Coffre (après le sacre) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `81d95bc8` va 4,05 paliers plus loin que le témoin (au-delà du bruit des courses (1,5 palier sur 40 courses)) et ressemble moins aux joueurs (écart +0,84).

- Greffe : `2125ad7c` est né du champion `a87c5c96`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Sacre : `81d95bc8` devient le champion, à la place de `a87c5c96`. Son pilote est rangé dans `champions/g0319-3d2b0f81.js`.

### Génération 320 — 11/12/2026 à 17 h 57

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c90d30dd` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `4cbd93b3` : palier 12,96, écart aux joueurs 1,51, note F 15,4, 48 courses. 312 courses jouées en 1 h 06.

- Greffe : `c90d30dd` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 321 — 11/12/2026 à 18 h 56

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `1ebee2ef` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `b95c6a96` : palier 12,74, écart aux joueurs 1,39, note F 14,7, 96 courses. 312 courses jouées en 59 min.

- Greffe : `1ebee2ef` est né du champion `81d95bc8`, copié tel quel, avec sortieOn = 1 (rien d'autre ne change).

### Génération 322 — 11/12/2026 à 19 h 50

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `99d51861` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `c29eba2b` : palier 13,18, écart aux joueurs 1,40, note F 15,4, 48 courses. 312 courses jouées en 54 min.

- Greffe : `99d51861` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, sortieOn = 1 (rien d'autre ne change).

### Génération 323 — 11/12/2026 à 20 h 47

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `34ea9318` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `c29eba2b` : palier 12,60, écart aux joueurs 1,43, note F 14,7, 60 courses. 312 courses jouées en 57 min.

- Greffe : `34ea9318` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (rien d'autre ne change).

### Génération 324 — 11/12/2026 à 21 h 51

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `812aed2a` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `c29eba2b` : palier 12,33, écart aux joueurs 1,45, note F 14,4, 72 courses. 312 courses jouées en 1 h 04.

- Greffe : `812aed2a` est né du champion `81d95bc8`, copié tel quel, avec secoursOn = 1 (rien d'autre ne change).

### Génération 325 — 11/12/2026 à 23 h 06

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `85107439` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `36b52834` : palier 12,55, écart aux joueurs 1,33, note F 14,4, 96 courses. 312 courses jouées en 1 h 14.

- Greffe : `85107439` est né du champion `81d95bc8`, copié tel quel, avec loiFidele = 2 (rien d'autre ne change).

### Génération 326 — 12/12/2026 à 00 h 18

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `cb0e6cd7` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `36b52834` : palier 12,63, écart aux joueurs 1,31, note F 14,5, 108 courses. 312 courses jouées en 1 h 12.

- Greffe : `cb0e6cd7` est né du champion `81d95bc8`, copié tel quel, avec figMax = 3 (rien d'autre ne change).

### Génération 327 — 12/12/2026 à 01 h 29

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `4add0f70` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `cac85b65` : palier 12,93, écart aux joueurs 1,34, note F 14,4, 60 courses. 312 courses jouées en 1 h 11.

- Greffe : `4add0f70` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_jade = 1 (rien d'autre ne change).

### Génération 328 — 12/12/2026 à 02 h 37

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `8e667346` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `c29eba2b` : palier 12,36, écart aux joueurs 1,44, note F 14,3, 120 courses. 312 courses jouées en 1 h 09.

- Greffe : `8e667346` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (rien d'autre ne change).

### Génération 329 — 12/12/2026 à 04 h 00

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `77966c3e` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `cb0e6cd7` : palier 12,18, écart aux joueurs 1,50, note F 14,6, 48 courses. 97 courses jouées en 24 min.

- Greffe : `77966c3e` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (rien d'autre ne change).

### Génération 330 — 12/12/2026 à 04 h 59

6 naissances (1 immigré, 3 mutations, 2 croisements). 6 renvois : les notes F les plus basses. Le meneur est `cb0e6cd7` : palier 12,09, écart aux joueurs 1,51, note F 14,4, 60 courses. 312 courses jouées en 59 min.

### Génération 331 — 12/12/2026 à 06 h 07

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `94bdbb89` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `cb0e6cd7` : palier 12,14, écart aux joueurs 1,50, note F 14,5, 72 courses. 312 courses jouées en 1 h 08.

- Greffe : `94bdbb89` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1 (rien d'autre ne change).

### Génération 332 — 12/12/2026 à 07 h 10

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `581d047e` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `e377b77a` : palier 12,42, écart aux joueurs 1,39, note F 14,4, 48 courses. 312 courses jouées en 1 h 03.

- Greffe : `581d047e` est né du champion `81d95bc8`, copié tel quel, avec slalomOn = 1 (rien d'autre ne change).

### Génération 333 — 12/12/2026 à 08 h 07

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `5bfb3c62` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `9be3638f` : palier 12,46, écart aux joueurs 1,49, note F 14,8, 48 courses. 312 courses jouées en 57 min.

- Greffe : `5bfb3c62` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, slalomOn = 1 (rien d'autre ne change).

### Génération 334 — 12/12/2026 à 09 h 13

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `5ad967d8` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `6f42b29a` : palier 12,18, écart aux joueurs 1,53, note F 14,3, 60 courses. 312 courses jouées en 1 h 06.

- Greffe : `5ad967d8` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (rien d'autre ne change).

### Génération 335 — 12/12/2026 à 10 h 21

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `983a970b` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `db088bca` : palier 12,25, écart aux joueurs 1,44, note F 14,5, 48 courses. 123 courses jouées en 29 min.

- Greffe : `983a970b` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 336 — 12/12/2026 à 12 h 23

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `051edbbf` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `211aba21` : palier 12,56, écart aux joueurs 1,44, note F 14,6, 48 courses. 313 courses jouées en 2 h 02, dont 1 non mesurée (ratée ou jouée dans de mauvaises conditions).

- Greffe : `051edbbf` est né du champion `81d95bc8`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Économie : 8 courses par pilote et par génération au lieu de 12 (les générations duraient trop longtemps).

### Génération 337 — 12/12/2026 à 13 h 19

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `33fa989e` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `211aba21` : palier 12,26, écart aux joueurs 1,42, note F 14,4, 56 courses. 208 courses jouées en 56 min.

- Greffe : `33fa989e` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 338 — 12/12/2026 à 14 h 17

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `1bcb9887` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `211aba21` : palier 12,42, écart aux joueurs 1,40, note F 14,6, 64 courses. 208 courses jouées en 59 min.

- Greffe : `1bcb9887` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 339 — 12/12/2026 à 15 h 07

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `28e6a96b` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `41170a62` : palier 12,81, écart aux joueurs 1,52, note F 14,5, 60 courses. 208 courses jouées en 49 min.

- Greffe : `28e6a96b` est né du champion `81d95bc8`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Retour à 12 courses par pilote et par génération (au lieu de 8).

### Génération 340 — 12/12/2026 à 16 h 19

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `363a08d4` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `41170a62` : palier 12,99, écart aux joueurs 1,50, note F 14,7, 72 courses. 312 courses jouées en 1 h 12.

- Greffe : `363a08d4` est né du champion `81d95bc8`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 341 — 12/12/2026 à 17 h 49

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `52a1e887` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `41170a62` : palier 12,99, écart aux joueurs 1,50, note F 14,7, 84 courses. 360 courses jouées en 1 h 30. Validation : le meneur `41170a62` rejoue contre le champion `81d95bc8` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −0,78 ± 1,45 ; elle était de +1,17 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -0,54 sous 0,50). Coffre (la mesure du jour) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `81d95bc8` va 4,05 paliers plus loin que le témoin (au-delà du bruit des courses (1,5 palier sur 40 courses)) et ressemble moins aux joueurs (écart +0,84).

- Greffe : `52a1e887` est né du champion `81d95bc8`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 342 — 12/12/2026 à 19 h 03

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `a141b702` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `41170a62` : palier 12,88, écart aux joueurs 1,45, note F 14,7, 96 courses. 312 courses jouées en 1 h 15.

- Greffe : `a141b702` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 343 — 12/12/2026 à 20 h 48

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `fedd2091` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `41170a62` : palier 12,80, écart aux joueurs 1,48, note F 14,5, 108 courses. 312 courses jouées en 1 h 45.

- Greffe : `fedd2091` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Économie : 8 courses par pilote et par génération au lieu de 12 (les générations duraient trop longtemps).

### Génération 344 — 12/12/2026 à 22 h 01

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c8d22392` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `41170a62` : palier 12,91, écart aux joueurs 1,49, note F 14,7, 116 courses. 208 courses jouées en 1 h 13.

- Greffe : `c8d22392` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 345 — 12/12/2026 à 23 h 05

6 naissances (1 immigré, 2 croisements, 3 mutations). 6 renvois : les notes F les plus basses. Le meneur est `41170a62` : palier 12,98, écart aux joueurs 1,48, note F 14,7, 124 courses. 208 courses jouées en 1 h 03.

### Génération 346 — 13/12/2026 à 00 h 01

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `6c573931` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `41170a62` : palier 12,96, écart aux joueurs 1,48, note F 14,7, 132 courses. 256 courses jouées en 57 min. Validation : le meneur `41170a62` rejoue contre le champion `81d95bc8` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de +0,34 ± 1,43 ; elle était de +1,30 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z 0,24 sous 0,50).

- Greffe : `6c573931` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Retour à 12 courses par pilote et par génération (au lieu de 8).

### Génération 347 — 13/12/2026 à 01 h 09

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `23b4233d` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `28e6a96b` : palier 12,44, écart aux joueurs 1,27, note F 14,8, 92 courses. 312 courses jouées en 1 h 08.

- Greffe : `23b4233d` est né du champion `81d95bc8`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 348 — 13/12/2026 à 02 h 19

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `4d1b5da5` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `7e4c2938` : palier 13,43, écart aux joueurs 1,41, note F 15,1, 48 courses. 312 courses jouées en 1 h 10.

- Greffe : `4d1b5da5` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 349 — 13/12/2026 à 03 h 30

6 naissances (3 immigrés, 3 mutations). Dont 3 nés par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `4cb5551c` (loiFidele = 2), `5e5baa3d` (figMax = 3), `c6d65015` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `7e4c2938` : palier 13,41, écart aux joueurs 1,41, note F 15,1, 60 courses. 312 courses jouées en 1 h 11.

- Greffe : `4cb5551c` est né du champion `81d95bc8`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `5e5baa3d` est né du champion `81d95bc8`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `c6d65015` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 350 — 13/12/2026 à 04 h 36

6 naissances (3 immigrés, 2 mutations, 1 croisement). Dont 2 nés par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `603341fe` (raccCartes_grotte = 1, raccJumeau_grotte = 1), `b545c20f` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `929a1350` : palier 13,11, écart aux joueurs 1,44, note F 15,0, 120 courses. 312 courses jouées en 1 h 06.

- Greffe : `603341fe` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `b545c20f` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 351 — 13/12/2026 à 05 h 56

6 naissances (3 immigrés, 3 mutations). Dont 3 nés par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `a479da1c` (bordOn = 1), `c12a2847` (slalomOn = 1), `7d2e50e6` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `7e4c2938` : palier 13,21, écart aux joueurs 1,42, note F 14,9, 84 courses. 360 courses jouées en 1 h 20. Validation : le meneur `7e4c2938` rejoue contre le champion `81d95bc8` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de +0,09 ± 1,49 ; elle était de +1,73 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z 0,06 sous 0,50).

- Greffe : `a479da1c` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `c12a2847` est né du champion `81d95bc8`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `7d2e50e6` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 352 — 13/12/2026 à 07 h 05

6 naissances (3 immigrés, 1 croisement, 2 mutations). Dont 3 nés par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `793f4232` (bordOn = 1, suitOn = 1, fuirVite = 1), `fff1454b` (raccCartes_ville = 0), `e2510d9d` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `7e4c2938` : palier 13,30, écart aux joueurs 1,41, note F 15,0, 96 courses. 312 courses jouées en 1 h 10.

- Greffe : `793f4232` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `fff1454b` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `e2510d9d` est né du champion `81d95bc8`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 353 — 13/12/2026 à 08 h 09

6 naissances (3 immigrés, 3 mutations). Dont 3 nés par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c5725e65` (bordOn = 1, sortieOn = 1), `cecd4651` (bordOn = 1, sortieOn = 1, slalomOn = 1), `e3807811` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `144aaef4` : palier 13,43, écart aux joueurs 1,38, note F 15,2, 60 courses. 312 courses jouées en 1 h 03.

- Greffe : `c5725e65` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `cecd4651` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `e3807811` est né du champion `81d95bc8`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 354 — 13/12/2026 à 09 h 06

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `6b6805dc` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `144aaef4` : palier 13,07, écart aux joueurs 1,39, note F 14,8, 72 courses. 312 courses jouées en 57 min.

- Greffe : `6b6805dc` est né du champion `81d95bc8`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 355 — 13/12/2026 à 10 h 05

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `bf78b314` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `06a90b97` : palier 12,96, écart aux joueurs 1,49, note F 14,9, 72 courses. 312 courses jouées en 59 min.

- Greffe : `bf78b314` est né du champion `81d95bc8`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 356 — 13/12/2026 à 11 h 20

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `9fb29168` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `254e0b11` : palier 12,45, écart aux joueurs 1,39, note F 14,8, 48 courses. 360 courses jouées en 1 h 15. Validation : le meneur `254e0b11` rejoue contre le champion `81d95bc8` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −0,41 ± 1,51 ; elle était de +1,68 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -0,27 sous 0,50).

- Greffe : `9fb29168` est né du champion `81d95bc8`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 357 — 13/12/2026 à 12 h 24

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `ba47c546` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `254e0b11` : palier 12,38, écart aux joueurs 1,36, note F 14,7, 60 courses. 312 courses jouées en 1 h 04.

- Greffe : `ba47c546` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 358 — 13/12/2026 à 14 h 08

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `acda687e` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `a2350bfb` : palier 13,06, écart aux joueurs 1,35, note F 14,9, 48 courses. 312 courses jouées en 1 h 43.

- Greffe : `acda687e` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Économie : 8 courses par pilote et par génération au lieu de 12 (les générations duraient trop longtemps).

### Génération 359 — 13/12/2026 à 15 h 03

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `97e3da29` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `a2350bfb` : palier 12,94, écart aux joueurs 1,35, note F 14,8, 56 courses. 208 courses jouées en 55 min.

- Greffe : `97e3da29` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 360 — 13/12/2026 à 15 h 48

6 naissances (1 immigré, 4 mutations, 1 croisement). 6 renvois : les notes F les plus basses. Le meneur est `e1f1a850` : palier 12,90, écart aux joueurs 1,42, note F 14,8, 52 courses. 208 courses jouées en 45 min.

- Retour à 12 courses par pilote et par génération (au lieu de 8).

### Génération 361 — 13/12/2026 à 17 h 29

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `91021ab9` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `a2350bfb` : palier 12,93, écart aux joueurs 1,35, note F 14,7, 76 courses. 360 courses jouées en 1 h 41. Validation : le meneur `a2350bfb` rejoue contre le champion `81d95bc8` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de +0,11 ± 1,71 ; elle était de +1,58 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z 0,06 sous 0,50).

- Greffe : `91021ab9` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 362 — 13/12/2026 à 18 h 30

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `88dffca9` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `e1f1a850` : palier 12,73, écart aux joueurs 1,40, note F 14,5, 76 courses. 312 courses jouées en 1 h 01. Coffre (la mesure du jour) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `81d95bc8` va 4,05 paliers plus loin que le témoin (au-delà du bruit des courses (1,5 palier sur 40 courses)) et ressemble moins aux joueurs (écart +0,84).

- Greffe : `88dffca9` est né du champion `81d95bc8`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 363 — 13/12/2026 à 19 h 40

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `f0eb9fb5` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `7e4c2938` : palier 12,90, écart aux joueurs 1,42, note F 14,6, 220 courses. 312 courses jouées en 1 h 11.

- Greffe : `f0eb9fb5` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 364 — 13/12/2026 à 21 h 07

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0006d39a` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `7e4c2938` : palier 12,92, écart aux joueurs 1,42, note F 14,6, 232 courses. 312 courses jouées en 1 h 26.

- Greffe : `0006d39a` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 365 — 13/12/2026 à 22 h 06

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `60c7f942` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `7e4c2938` : palier 12,79, écart aux joueurs 1,43, note F 14,5, 244 courses. 312 courses jouées en 60 min.

- Greffe : `60c7f942` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 366 — 13/12/2026 à 23 h 48

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `a0785528` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `b41a93b3` : palier 12,90, écart aux joueurs 1,37, note F 14,7, 60 courses. 360 courses jouées en 1 h 42. Validation : le meneur `b41a93b3` rejoue contre le champion `81d95bc8` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −0,22 ± 1,77 ; elle était de +1,61 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -0,12 sous 0,50).

- Greffe : `a0785528` est né du champion `81d95bc8`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 367 — 14/12/2026 à 00 h 56

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `f2c88a30` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `b41a93b3` : palier 12,64, écart aux joueurs 1,39, note F 14,4, 72 courses. 312 courses jouées en 1 h 08.

- Greffe : `f2c88a30` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 368 — 14/12/2026 à 02 h 09

6 naissances (1 immigré, 4 croisements, 1 mutation). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `d634a324` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `631f4854` : palier 12,97, écart aux joueurs 1,36, note F 14,9, 48 courses. 312 courses jouées en 1 h 14.

- Greffe : `d634a324` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 369 — 14/12/2026 à 03 h 21

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `51f3bd53` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `fd59b01b` : palier 12,50, écart aux joueurs 1,36, note F 14,7, 96 courses. 312 courses jouées en 1 h 12.

- Greffe : `51f3bd53` est né du champion `81d95bc8`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 370 — 14/12/2026 à 04 h 28

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `29009191` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `b41a93b3` : palier 12,90, écart aux joueurs 1,39, note F 14,7, 108 courses. 312 courses jouées en 1 h 07.

- Greffe : `29009191` est né du champion `81d95bc8`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 371 — 14/12/2026 à 05 h 58

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `23abb1a4` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `b737f3f0` : palier 12,96, écart aux joueurs 1,47, note F 14,8, 48 courses. 360 courses jouées en 1 h 30. Validation : le meneur `b737f3f0` rejoue contre le champion `81d95bc8` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de +0,21 ± 1,38 ; elle était de +1,74 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z 0,15 sous 0,50).

- Greffe : `23abb1a4` est né du champion `81d95bc8`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 372 — 14/12/2026 à 07 h 09

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `9e929e37` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `b737f3f0` : palier 12,78, écart aux joueurs 1,47, note F 14,7, 60 courses. 312 courses jouées en 1 h 11.

- Greffe : `9e929e37` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 373 — 14/12/2026 à 08 h 21

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `b49adb2f` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `b737f3f0` : palier 12,83, écart aux joueurs 1,43, note F 14,8, 72 courses. 312 courses jouées en 1 h 12.

- Greffe : `b49adb2f` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 374 — 14/12/2026 à 09 h 36

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `cd526157` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `b737f3f0` : palier 12,65, écart aux joueurs 1,39, note F 14,7, 84 courses. 312 courses jouées en 1 h 15.

- Greffe : `cd526157` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 375 — 14/12/2026 à 10 h 42

6 naissances (1 immigré, 2 mutations, 3 croisements). 6 renvois : les notes F les plus basses. Le meneur est `b737f3f0` : palier 12,43, écart aux joueurs 1,41, note F 14,4, 96 courses. 312 courses jouées en 1 h 06.

### Génération 376 — 14/12/2026 à 12 h 03

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `ed98bcaf` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `b737f3f0` : palier 12,45, écart aux joueurs 1,40, note F 14,4, 108 courses. 360 courses jouées en 1 h 21. Validation : le meneur `b737f3f0` rejoue contre le champion `81d95bc8` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −2,47 ± 1,61 ; elle était de +1,33 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -1,53 sous 0,50).

- Greffe : `ed98bcaf` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 377 — 14/12/2026 à 13 h 17

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `7a4aeea6` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `631f4854` : palier 12,59, écart aux joueurs 1,42, note F 14,4, 156 courses. 312 courses jouées en 1 h 14.

- Greffe : `7a4aeea6` est né du champion `81d95bc8`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 378 — 14/12/2026 à 14 h 30

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c7dc53e6` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `c8546859` : palier 12,45, écart aux joueurs 1,24, note F 14,3, 48 courses. 312 courses jouées en 1 h 13.

- Greffe : `c7dc53e6` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 379 — 14/12/2026 à 15 h 57

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `2eb5652e` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `c8546859` : palier 12,61, écart aux joueurs 1,24, note F 14,6, 60 courses. 312 courses jouées en 1 h 26.

- Greffe : `2eb5652e` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 380 — 14/12/2026 à 17 h 39

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `d595a348` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `0f41ea21` : palier 12,54, écart aux joueurs 1,27, note F 14,5, 48 courses. 312 courses jouées en 1 h 42.

- Greffe : `d595a348` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Économie : 8 courses par pilote et par génération au lieu de 12 (les générations duraient trop longtemps).

### Génération 381 — 14/12/2026 à 18 h 43

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `88c69a93` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `c8546859` : palier 12,66, écart aux joueurs 1,24, note F 14,6, 80 courses. 256 courses jouées en 1 h 04. Validation : le meneur `c8546859` rejoue contre le champion `81d95bc8` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −2,13 ± 1,48 ; elle était de +1,55 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -1,44 sous 0,50). Coffre (la mesure du jour) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `81d95bc8` va 4,05 paliers plus loin que le témoin (au-delà du bruit des courses (1,5 palier sur 40 courses)) et ressemble moins aux joueurs (écart +0,84).

- Greffe : `88c69a93` est né du champion `81d95bc8`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Retour à 12 courses par pilote et par génération (au lieu de 8).

### Génération 382 — 14/12/2026 à 19 h 53

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `f99e8492` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `c8546859` : palier 12,58, écart aux joueurs 1,25, note F 14,5, 92 courses. 312 courses jouées en 1 h 10.

- Greffe : `f99e8492` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 383 — 14/12/2026 à 20 h 56

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `cf1dd1b1` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `556b94e5` : palier 13,20, écart aux joueurs 1,26, note F 15,3, 56 courses. 312 courses jouées en 1 h 03.

- Greffe : `cf1dd1b1` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 384 — 14/12/2026 à 21 h 57

6 naissances (3 immigrés, 1 croisement, 2 mutations). Dont 3 nés par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `8f25b10c` (loiFidele = 2), `dd000185` (figMax = 3), `8f0dcc78` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `5e801efc` : palier 13,59, écart aux joueurs 1,44, note F 15,1, 56 courses. 312 courses jouées en 1 h 01.

- Greffe : `8f25b10c` est né du champion `81d95bc8`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `dd000185` est né du champion `81d95bc8`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `8f0dcc78` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 385 — 14/12/2026 à 23 h 00

6 naissances (3 immigrés, 1 mutation, 2 croisements). Dont 2 nés par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `c0ea6ed0` (raccCartes_grotte = 1, raccJumeau_grotte = 1), `89f8538d` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `5e801efc` : palier 13,39, écart aux joueurs 1,43, note F 14,9, 68 courses. 312 courses jouées en 1 h 03.

- Greffe : `c0ea6ed0` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `89f8538d` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 386 — 15/12/2026 à 00 h 14

6 naissances (3 immigrés, 1 croisement, 2 mutations). Dont 3 nés par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `83780c0d` (bordOn = 1), `de9dc110` (slalomOn = 1), `f3744106` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `5e801efc` : palier 13,47, écart aux joueurs 1,42, note F 14,9, 80 courses. 360 courses jouées en 1 h 14. Validation : le meneur `5e801efc` rejoue contre le champion `81d95bc8` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de −1,81 ± 1,40 ; elle était de +1,85 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z -1,30 sous 0,50).

- Greffe : `83780c0d` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `de9dc110` est né du champion `81d95bc8`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `f3744106` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 387 — 15/12/2026 à 01 h 14

6 naissances (3 immigrés, 3 mutations). Dont 3 nés par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `78cbc363` (bordOn = 1, suitOn = 1, fuirVite = 1), `6e0ea4a0` (raccCartes_ville = 0), `f5042793` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `2e0a08d2` : palier 12,40, écart aux joueurs 1,23, note F 14,7, 80 courses. 312 courses jouées en 1 h 01.

- Greffe : `78cbc363` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `6e0ea4a0` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `f5042793` est né du champion `81d95bc8`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 388 — 15/12/2026 à 02 h 19

6 naissances (3 immigrés, 2 mutations, 1 croisement). Dont 3 nés par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `84cc5b1c` (bordOn = 1, sortieOn = 1), `ac08b80b` (bordOn = 1, sortieOn = 1, slalomOn = 1), `53d66b79` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `2e0a08d2` : palier 12,23, écart aux joueurs 1,22, note F 14,6, 92 courses. 312 courses jouées en 1 h 05.

- Greffe : `84cc5b1c` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `ac08b80b` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Greffe : `53d66b79` est né du champion `81d95bc8`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 389 — 15/12/2026 à 03 h 27

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `939872f8` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `5e801efc` : palier 13,23, écart aux joueurs 1,43, note F 14,6, 116 courses. 312 courses jouées en 1 h 08.

- Greffe : `939872f8` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 390 — 15/12/2026 à 04 h 30

6 naissances (1 immigré, 1 croisement, 4 mutations). 6 renvois : les notes F les plus basses. Le meneur est `5e801efc` : palier 13,08, écart aux joueurs 1,44, note F 14,4, 128 courses. 312 courses jouées en 1 h 03.

### Génération 391 — 15/12/2026 à 05 h 39

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0f992b36` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `18e0f0db` : palier 12,57, écart aux joueurs 1,33, note F 14,4, 48 courses. 360 courses jouées en 1 h 09. Validation : le meneur `18e0f0db` rejoue contre le champion `81d95bc8` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note est de +0,01 ± 1,39 ; elle était de +1,39 à l'entraînement. Il n'est pas sacré : arrêté au 1er regard, sur 24 graines (z 0,01 sous 0,50).

- Greffe : `0f992b36` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 392 — 15/12/2026 à 06 h 47

6 naissances (1 immigré, 4 croisements, 1 mutation). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `3ae382fb` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `18e0f0db` : palier 12,50, écart aux joueurs 1,29, note F 14,5, 60 courses. 312 courses jouées en 1 h 07.

- Greffe : `3ae382fb` est né du champion `81d95bc8`, copié tel quel, avec slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 393 — 15/12/2026 à 07 h 52

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `f7dea15f` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `18e0f0db` : palier 12,66, écart aux joueurs 1,27, note F 14,6, 72 courses. 312 courses jouées en 1 h 06.

- Greffe : `f7dea15f` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 394 — 15/12/2026 à 09 h 00

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `541a0ee7` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `18e0f0db` : palier 12,63, écart aux joueurs 1,28, note F 14,5, 84 courses. 312 courses jouées en 1 h 07.

- Greffe : `541a0ee7` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 395 — 15/12/2026 à 10 h 04

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `3ad29609` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `456f95ad` : palier 13,08, écart aux joueurs 1,50, note F 14,8, 60 courses. 312 courses jouées en 1 h 05.

- Greffe : `3ad29609` est né du champion `81d95bc8`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 396 — 15/12/2026 à 12 h 00

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `d7943239` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `456f95ad` : palier 12,64, écart aux joueurs 1,53, note F 14,2, 72 courses. 504 courses jouées en 1 h 56. Validation : le meneur `456f95ad` rejoue contre le champion `81d95bc8` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +1,38 ± 0,78 (sur les 24 premières : +0,71) ; elle était de +1,24 à l'entraînement. Il n'est pas sacré : au plafond (7e regard, 96 graines) ; avance de note pas assez nette (il fallait plus de 2,20 fois l'incertitude).

- Greffe : `d7943239` est né du champion `81d95bc8`, copié tel quel, avec sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 397 — 15/12/2026 à 13 h 13

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `06168386` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `456f95ad` : palier 12,70, écart aux joueurs 1,52, note F 14,3, 84 courses. 312 courses jouées en 1 h 13.

- Greffe : `06168386` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, sortieOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 398 — 15/12/2026 à 14 h 09

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `0d4f4ec3` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `b5abc1ef` : palier 12,87, écart aux joueurs 1,45, note F 14,0, 72 courses. 312 courses jouées en 56 min.

- Greffe : `0d4f4ec3` est né du champion `81d95bc8`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 399 — 15/12/2026 à 15 h 19

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `651c3925` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `b5abc1ef` : palier 13,20, écart aux joueurs 1,43, note F 14,4, 84 courses. 312 courses jouées en 1 h 09.

- Greffe : `651c3925` est né du champion `81d95bc8`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 400 — 15/12/2026 à 16 h 27

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `9ed4ccf4` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `41253822` : palier 13,02, écart aux joueurs 1,51, note F 14,5, 48 courses. 312 courses jouées en 1 h 08.

- Greffe : `9ed4ccf4` est né du champion `81d95bc8`, copié tel quel, avec loiFidele = 2 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 401 — 15/12/2026 à 18 h 42

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `e3b41549` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `41253822` : palier 12,90, écart aux joueurs 1,49, note F 14,4, 60 courses. 544 courses jouées en 2 h 15. Validation : le meneur `41253822` rejoue contre le champion `81d95bc8` sur des courses neuves, 24 d'abord, puis 12 de plus tant qu'il semble devant, jusqu'à 96. Son avance de note à la fin est de +1,80 ± 0,69 (sur les 24 premières : +1,65) ; elle était de +1,42 à l'entraînement. **Il est sacré au 7e regard, sur 96 graines.** Coffre (après le sacre) : sur les 40 courses qui ne servent jamais à l'entraînement, le champion `41253822` va 4,97 paliers plus loin que le témoin (au-delà du bruit des courses (1,5 palier sur 40 courses)) et ressemble moins aux joueurs (écart +0,81).

- Greffe : `e3b41549` est né du champion `81d95bc8`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).
- Sacre : `41253822` devient le champion, à la place de `81d95bc8`. Son pilote est rangé dans `champions/g0401-4b44b977.js`.

### Génération 402 — 15/12/2026 à 19 h 59

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `e89ca5eb` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `b5abc1ef` : palier 13,16, écart aux joueurs 1,41, note F 14,4, 120 courses. 312 courses jouées en 1 h 17.

- Greffe : `e89ca5eb` est né du champion `41253822`, copié tel quel, avec raccCartes_jade = 1 (rien d'autre ne change).

### Génération 403 — 15/12/2026 à 21 h 12

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `7401198b` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `b5abc1ef` : palier 13,19, écart aux joueurs 1,41, note F 14,4, 132 courses. 312 courses jouées en 1 h 13.

- Greffe : `7401198b` est né du champion `41253822`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (rien d'autre ne change).

### Génération 404 — 16/12/2026 à 00 h 37

Avant elle, 2 h 07 sans génération (arrêt, veille ou coupure). 6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `8bb5a7c6` (raccCartes_canyon = 1, raccJumeau_canyon = 1). 6 renvois : les notes F les plus basses. Le meneur est `b5abc1ef` : palier 13,20, écart aux joueurs 1,40, note F 14,5, 144 courses. 312 courses jouées en 1 h 18.

- Greffe : `8bb5a7c6` est né du champion `41253822`, copié tel quel, avec raccCartes_canyon = 1, raccJumeau_canyon = 1 (rien d'autre ne change).

### Génération 405 — 16/12/2026 à 01 h 47

6 naissances (1 immigré, 4 mutations, 1 croisement). 6 renvois : les notes F les plus basses. Le meneur est `b5abc1ef` : palier 13,16, écart aux joueurs 1,40, note F 14,5, 156 courses. 312 courses jouées en 1 h 10.

### Génération 406 — 16/12/2026 à 02 h 55

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `33d7cd40` (bordOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `2b0e029c` : palier 12,43, écart aux joueurs 1,17, note F 14,5, 72 courses. 312 courses jouées en 1 h 08.

- Greffe : `33d7cd40` est né du champion `41253822`, copié tel quel, avec bordOn = 1 (rien d'autre ne change).

### Génération 407 — 16/12/2026 à 04 h 07

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `8ca2d815` (slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `8bb5a7c6` : palier 13,44, écart aux joueurs 1,43, note F 14,9, 48 courses. 312 courses jouées en 1 h 12.

- Greffe : `8ca2d815` est né du champion `41253822`, copié tel quel, avec slalomOn = 1 (rien d'autre ne change).

### Génération 408 — 16/12/2026 à 05 h 13

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `a3d1e4af` (bordOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `8bb5a7c6` : palier 13,35, écart aux joueurs 1,46, note F 14,8, 60 courses. 312 courses jouées en 1 h 06.

- Greffe : `a3d1e4af` est né du champion `41253822`, copié tel quel, avec bordOn = 1, slalomOn = 1 (rien d'autre ne change).

### Génération 409 — 16/12/2026 à 06 h 11

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `ad0b6cba` (bordOn = 1, suitOn = 1, fuirVite = 1). 6 renvois : les notes F les plus basses. Le meneur est `8bb5a7c6` : palier 13,26, écart aux joueurs 1,46, note F 14,8, 72 courses. 312 courses jouées en 58 min.

- Greffe : `ad0b6cba` est né du champion `41253822`, copié tel quel, avec bordOn = 1, suitOn = 1, fuirVite = 1 (rien d'autre ne change).

### Génération 410 — 16/12/2026 à 07 h 14

6 naissances (1 immigré, 1 croisement, 4 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `42456b7c` (raccCartes_ville = 0). 6 renvois : les notes F les plus basses. Le meneur est `8bb5a7c6` : palier 13,10, écart aux joueurs 1,47, note F 14,6, 84 courses. 312 courses jouées en 1 h 03.

- Greffe : `42456b7c` est né du champion `41253822`, copié tel quel, avec raccCartes_ville = 0 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 411 — 16/12/2026 à 08 h 22

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `50106f76` (sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `f22ca3eb` : palier 12,91, écart aux joueurs 1,38, note F 14,8, 48 courses. 312 courses jouées en 1 h 08.

- Greffe : `50106f76` est né du champion `41253822`, copié tel quel, avec sortieOn = 1 (rien d'autre ne change).

### Génération 412 — 16/12/2026 à 09 h 37

6 naissances (1 immigré, 2 croisements, 3 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `399fa112` (bordOn = 1, sortieOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `f22ca3eb` : palier 13,03, écart aux joueurs 1,38, note F 15,0, 60 courses. 312 courses jouées en 1 h 15.

- Greffe : `399fa112` est né du champion `41253822`, copié tel quel, avec bordOn = 1, sortieOn = 1 (rien d'autre ne change).

### Génération 413 — 16/12/2026 à 10 h 41

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `39adb142` (bordOn = 1, sortieOn = 1, slalomOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `028e7b6b` : palier 13,50, écart aux joueurs 1,42, note F 15,2, 48 courses. 312 courses jouées en 1 h 04.

- Greffe : `39adb142` est né du champion `41253822`, copié tel quel, avec bordOn = 1, sortieOn = 1, slalomOn = 1 (rien d'autre ne change).

### Génération 414 — 16/12/2026 à 11 h 50

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `07224c04` (secoursOn = 1). 6 renvois : les notes F les plus basses. Le meneur est `028e7b6b` : palier 13,52, écart aux joueurs 1,46, note F 15,2, 60 courses. 312 courses jouées en 1 h 10.

- Greffe : `07224c04` est né du champion `41253822`, copié tel quel, avec secoursOn = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 415 — 16/12/2026 à 13 h 00

6 naissances (1 immigré, 3 croisements, 2 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `7b16d706` (loiFidele = 2). 6 renvois : les notes F les plus basses. Le meneur est `c5a5f9b1` : palier 12,77, écart aux joueurs 1,28, note F 14,7, 60 courses. 312 courses jouées en 1 h 10.

- Greffe : `7b16d706` est né du champion `41253822`, copié tel quel, avec loiFidele = 2 (rien d'autre ne change).

### Génération 416 — 16/12/2026 à 14 h 18

6 naissances (1 immigré, 2 mutations, 3 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `3def74c4` (figMax = 3). 6 renvois : les notes F les plus basses. Le meneur est `0612d79f` : palier 12,54, écart aux joueurs 1,42, note F 15,0, 48 courses. 312 courses jouées en 1 h 18.

- Greffe : `3def74c4` est né du champion `41253822`, copié tel quel, avec figMax = 3 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 417 — 16/12/2026 à 15 h 20

6 naissances (1 immigré, 4 mutations, 1 croisement). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `ccb9adff` (raccCartes_jade = 1). 6 renvois : les notes F les plus basses. Le meneur est `07224c04` : palier 13,79, écart aux joueurs 1,45, note F 15,0, 48 courses. 312 courses jouées en 1 h 03.

- Greffe : `ccb9adff` est né du champion `41253822`, copié tel quel, avec raccCartes_jade = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 418 — 16/12/2026 à 16 h 35

6 naissances (1 immigré, 5 mutations). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `2497abb7` (raccCartes_grotte = 1, raccJumeau_grotte = 1). 6 renvois : les notes F les plus basses. Le meneur est `07224c04` : palier 13,82, écart aux joueurs 1,48, note F 15,0, 60 courses. 312 courses jouées en 1 h 14.

- Greffe : `2497abb7` est né du champion `41253822`, copié tel quel, avec raccCartes_grotte = 1, raccJumeau_grotte = 1 (le champion les portait déjà, ou cette copie existait déjà : une petite mutation ordinaire en plus).

### Génération 419 — en cours

6 naissances (1 immigré, 3 mutations, 2 croisements). Dont 1 né par greffe (le champion du moment, recopié avec des interrupteurs forcés) : `632117ef` (raccCartes_canyon = 1, raccJumeau_canyon = 1). Les courses sont en train de se jouer.

