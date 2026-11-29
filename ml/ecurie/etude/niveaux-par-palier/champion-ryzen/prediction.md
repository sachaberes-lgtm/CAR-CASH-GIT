# Le champion du Ryzen à l'épreuve des niveaux : la prédiction, écrite avant de jouer (29/11/2026, 6 h 55, heure lue à l'horloge)

Écrit par la session principale, **avant la première épreuve de ce pilote**. Aucun jeton.

## Pourquoi

Avant que sa connexion à Internet coupe (dernier envoi le 28/11 à 20 h), la sélection du Ryzen a sacré le génome `f2eca54ee99c` : + 1,48 palier
sur 40 courses jamais utilisées pour choisir, contre le témoin c0025. Cette nuit on a appris à mesurer un niveau comme Sacha le définit
(« morts par minute au palier N, le palier étant tenu », `../LISEZ-MOI.md` § 9) et que c0025 est un bot de niveau 3. **Question : ce champion
est-il d'un niveau plus haut, ou monte-t-il plus haut pour une autre raison ?**

Le pilote est refabriqué ici à partir du génome envoyé par le Ryzen (`fabriquer.js` ; contrôle : son témoin, migré de la même façon, rend octet
pour octet le témoin d'ici). 26 gènes diffèrent de c0025, les deux réseaux sont les siens. La main est la main clavier, comme dans la sélection.

## Ce qui sera joué

L'épreuve de `../epreuve.js`, sans changement, aux paliers 3, 5, 7, 9, 11 et 13, 16 graines par palier (7 000 000 + 43 × i) : **les mêmes que le
lot de c0025**, qui sert de repère sans être rejoué. 96 épreuves, trois à la fois (trois dossiers `a`, `b`, `c`, deux paliers chacun).

## La règle

- **La mesure principale, une seule** : les morts et le temps roulé après l'horloge, **mis ensemble sur les paliers 5, 7, 9 et 11** (là où c0025
  meurt 0,7 à 1,1 fois par minute). Test exact à un côté sur les deux comptes de morts compte tenu des deux temps roulés (le même que dans
  `../expert-une-molette/comparer.js`). **« Net »** si p < 0,01 ; **« va dans le bon sens »** si le rythme est plus bas d'au moins 20 % sans être
  net ; sinon **« rien de visible »**.
- Palier par palier : le tableau, pour information, sans verdict (11 épreuves par palier ne séparent qu'un facteur 2).
- **Le niveau, avec le repère de lecture de cette nuit** (0,4 mort par minute au plus, à fixer par Sacha) : le plus haut palier où le champion
  reste à 0,4 ou moins, donné à côté de celui de c0025 (palier 3).
- Les épreuves perdues (mortes avant le premier portail, mortes pendant la montée) sont comptées à part pour les deux pilotes.

## Mes paris

- Rythme mis ensemble sur les paliers 5 à 11 : 10 à 30 % plus bas que c0025 ; **pas net** (p entre 0,05 et 0,4).
- Son niveau au repère 0,4 : le même que c0025 (palier 3), ou le palier 5 de justesse.
- Aucun palier où il fait nettement pire.

## Ce que cela ne dira pas

- Rien sur l'air humain (le juge n'est pas lancé).
- Rien sur les générations suivantes du Ryzen, qui a continué de tourner sans pouvoir envoyer.
- 96 épreuves : un progrès de 10 à 20 % ne peut pas être établi ici.
