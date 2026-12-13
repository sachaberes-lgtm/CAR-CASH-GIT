# Le champion du Ryzen à l'épreuve des niveaux (29/11/2026, 7 h 40, heure lue à l'horloge)

Écrit par la session principale. Aucun jeton. La règle et les paris étaient rangés dans git avant la première épreuve (`prediction.md`, commit
`0ed0e4be0`, 6 h 52).

## En une minute

- **Qui** : le génome `f2eca54ee99c`, que la sélection du Ryzen a sacré à sa génération 23, avant que sa connexion à Internet coupe (dernier
  envoi le 28/11 à 20 h). Il est refabriqué ici à partir de son génome (`fabriquer.js` ; contrôle : le témoin du Ryzen, migré de la même façon,
  rend octet pour octet le témoin d'ici). 26 réglages diffèrent de c0025 ; la main est la même main humaine.
- **Résultat** : mis ensemble sur les paliers 5, 7, 9 et 11, il meurt **0,54 fois par minute contre 0,87 pour c0025** (36 morts en 67 minutes
  contre 44 en 51 ; rapport 0,62 ; p = 0,021). Selon la règle écrite d'avance (« net » sous 0,01) : **« va dans le bon sens, sans être net »**.
- **Son niveau**, avec le repère de lecture de cette nuit (0,4 mort par minute au plus, à fixer par Sacha) : **5**, contre 3 pour c0025
  (0,31 au palier 5, où c0025 fait 0,85).
- **Ce que cela veut dire** : la sélection du Ryzen, qui ne note que le palier atteint et la ressemblance aux joueurs, fabrique bien un bot
  d'un niveau plus haut au sens de Sacha. Un pas de 3 à 5, pas encore prouvé au seuil fixé.

## Le tableau (`comparer.js`, `comparaison.json`)

Morts par minute après l'horloge, le palier étant tenu ; entre parenthèses l'intervalle à 95 %. Mêmes 16 graines pour les deux pilotes.

| palier | champion du Ryzen | c0025 | rapport |
|---|---|---|---|
| 3 | 0,12 (0,03-0,31) | 0,18 (0,07-0,37) | 0,67 |
| 5 | 0,31 (0,13-0,62) | 0,85 (0,42-1,51) | 0,37 |
| 7 | 0,51 (0,23-0,96) | 0,73 (0,37-1,31) | 0,69 |
| 9 | 0,58 (0,27-1,10) | 1,12 (0,56-2,01) | 0,52 |
| 11 | 1,23 (0,59-2,26) | 0,86 (0,43-1,54) | 1,43 |
| 13 | 1,13 (0,54-2,09) | 1,67 (0,83-2,99) | 0,68 |

10 épreuves avec horloge sur 16 par palier pour le champion (6 graines meurent avant le premier portail, où le palier est imposé), 11 sur 16
pour c0025. Aucune épreuve morte pendant la montée en vitesse. Palier par palier, aucun écart n'est établi (10 épreuves ne séparent qu'un
facteur 2) ; au palier 11 le champion fait un peu moins bien, sans que ce soit net (p = 0,27).

## Mes paris

- « 10 à 30 % plus bas, pas net (p entre 0,05 et 0,4) » : il est 38 % plus bas et p = 0,021 : **mieux que mon pari**, hors de ma fourchette.
- « Niveau 3, ou 5 de justesse » : 5 (0,31 pour un repère de 0,4) : tenu.
- « Aucun palier où il fait nettement pire » : tenu.

## Ce que cela ne dit pas

- Rien sur l'air humain de ce champion : le juge n'a pas été lancé sur lui (et il reconnaît déjà c0025).
- Rien sur ce que le Ryzen a fait depuis : il a continué de tourner sans pouvoir envoyer.
- Le repère 0,4 a été choisi après avoir vu les chiffres de c0025 (pas ceux de ce champion).
- L'épreuve a un défaut connu aux paliers 1 et 3 (la caisse y entre trop vite), et donne peut-être à bas palier un rythme plus haut que les
  courses naturelles (`../LISEZ-MOI.md` § 9.4) ; les deux pilotes y sont soumis de la même façon.

## Les commandes

- `node ml/ecurie/etude/niveaux-par-palier/champion-ryzen/fabriquer.js` : le pilote et son contrôle (`sortie-fabriquer.txt`).
- `node ml/ecurie/etude/niveaux-par-palier/jouer.js --lot --lot-paliers 5,11 --pilote …/champion-ryzen/pilotes/f2eca54ee99c.js --dossier champion-ryzen/a`
  (de même `b` : paliers 7 et 3 ; `c` : paliers 9 et 13), puis `analyser.js --dossier champion-ryzen/a`.
- `node ml/ecurie/etude/niveaux-par-palier/champion-ryzen/comparer.js` : le tableau et la mesure principale.
