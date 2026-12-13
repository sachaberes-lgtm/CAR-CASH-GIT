# Le pilote « machine » à palier imposé : la prédiction, écrite avant de jouer (28/11/2026, vers 22 h 40)

Écrit par la session principale, après la relecture de l'épreuve, **avant la première épreuve du pilote machine**. `prediction.md` (celle de
l'auteur, pour c0025) n'est pas touchée.

## 1. Pourquoi ce second pilote

Le relecteur a noté qu'il n'existe **aucun témoin au-dessus du palier 10** : c0025 n'y arrive presque jamais par lui-même. Or l'essai du handicap
(`../echelle-de-bots/handicap-essai`) contient un pilote qui y arrive : « machine », le même cerveau que c0025 avec la main d'avant, sans limite
humaine (`pilotes/machine.js`, empreinte `9e5db1c8cc40`). Dans ses courses naturelles il atteint le palier 30 dans 11 courses sur 27.

Ses courses naturelles donnent donc un **témoin haut** pour l'épreuve, et l'épreuve donne la **première mesure de la famille « experts »**
(Sacha, 28/11 : « meme au palier 30 a vitesse max il doit etre tellement bon qu'il ne meurt pas ou tres rarement »).

## 2. Ce que je sais en écrivant

Le rythme des morts du pilote machine dans ses courses naturelles, par tranche de paliers
(`../echelle-de-bots/main-decomposee/vie-par-palier.js`, **provisoire : 28 courses**, l'essai du handicap en jouera 48) :

| paliers | minutes | morts | morts par minute (95 %) |
|---|---|---|---|
| 16 à 20 | 15,2 | 6 | 0,40 (0,14 à 0,86) |
| 21 à 25 | 13,3 | 9 | 0,68 (0,31 à 1,29) |
| 26 à 29 | 7,5 | 8 | 1,07 (0,46 à 2,10) |
| 30 | 8,7 | 14 | 1,60 (0,87 à 2,69) |

Ces courses sont indépendantes de l'épreuve (autres graines, seconde chance permise, palier qui monte seul).

## 3. Ce qui sera joué

`node ml/ecurie/etude/niveaux-par-palier/jouer.js --lot --lot-paliers 16,22,26,30 --pilote ml/ecurie/etude/echelle-de-bots/handicap-essai/pilotes/machine.js --dossier machine`

4 paliers × 16 graines (7 000 000 + 43 × i, les mêmes que le lot de c0025) = 64 épreuves, une à la fois, rangées dans `machine/`. Aucun jeton.
L'instrument est celui de c0025, sans changement : seule l'option `--pilote` choisit le texte du pilote.

## 4. La règle du témoin haut (la même que celle de l'auteur pour le palier 10)

Pour chaque palier imposé N (16, 22, 26, 30), le rapport

    morts par minute à l'épreuve (après l'horloge)  /  morts par minute au naturel dans la tranche de N (compte final, 48 courses)

- **Passe** si le rapport est entre 0,4 et 2,5, avec au moins 6 épreuves valides au palier N.
- **Ne passe pas** sinon : l'instrument ne dit pas juste à ce palier, et aucun niveau n'y est conclu.
- Le rapport est aussi donné en comptant la montée en vitesse (morts et temps depuis l'entrée sur la route du palier), pour information.
- Ce que ce témoin peut voir : avec 6 à 16 morts de chaque côté, pas mieux qu'un facteur 2 à 3, comme celui du palier 10.

Ce qui rend la comparaison imparfaite, et que la règle ne corrige pas : au naturel une tranche mêle plusieurs paliers, la seconde chance
existe (une mort rattrapée y est comptée comme une mort) et le temps de vol entre deux routes est compté.

## 5. Mes paris

| palier imposé | morts par minute à l'épreuve | part des épreuves mortes pendant la montée en vitesse |
|---|---|---|
| 16 | 0,3 à 0,8 | moins de 10 % |
| 22 | 0,5 à 1,3 | moins de 15 % |
| 26 | 0,8 à 2 | 5 à 25 % |
| 30 | 1,2 à 3 | 10 à 30 % |

Pari d'ensemble : les quatre témoins passent ; au palier 30 le pilote machine meurt plus d'une fois par minute, donc **ce n'est pas encore
l'expert** que Sacha demande. Pour repère : Sacha lui-même meurt 0,1 à 0,4 fois par minute aux paliers où il est à l'aise (1 à 12).

## 6. Ce que cela ne dira pas

- Si un expert est possible au palier 30 : seulement ce que vaut celui-ci.
- Rien sur l'air humain : le pilote machine est reconnu par le juge dans tous les cas (essai du handicap).
