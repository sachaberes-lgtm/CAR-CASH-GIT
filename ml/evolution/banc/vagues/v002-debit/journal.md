# Vague v002-debit (numero 2)

Ecrit par le banc des genes v2 (`ml/evolution/banc/banc.js`), jamais a la main : une note libre va dans `notes.md`.

- depart : 2026-11-28T17:52:55.834Z ; fin : 2026-11-28T22:54:46.288Z
- temoin : c0025, genome `19e3767cc346`, pilote `6d76492dc893`
- carte : tiree par la graine ; tmax 900 s ; epoque des courses `ad6cc000299a`, de la note `639a09244a3b` ; bootstrap 400 tirages

## La question

Les cinq reglages tires de l etude des pieces du 28/11 (nitro-sol, vise-large, racc-fermes, fig3, nitro-decor) font-ils ramasser plus de pieces par minute a c0025, sans le faire mourir plus tot ? Chaque bras est juge sur le debit (pieces de la course / survie x 60), avec une garde lue par le banc : sa survie moyenne ne doit pas perdre plus de 10 s sur le temoin. Limite connue et ecrite avant de jouer : le debit d une course grandit avec sa duree (toute partie commence lentement ; les six parties de Sacha du 28/11 le montrent), donc un bras qui fait vivre plus longtemps peut gagner du debit sans ramasser mieux a temps egal : un net ici se relit sur le palier et sur la survie avant toute suite.

## Les bras, pourquoi, et le critere annonce avant de jouer

| bras | pourquoi | genes | genome | pilote | critere |
|---|---|---|---|---|---|
| nitro-sol | plus de nitro au sol : elle s allume des que la jauge passe 0,25 (0,45 chez c0025), ne se coupe que sous 0,1 (0,25) et reste permise jusqu a un travers de 0,6 (0,35) ; etude des pieces du 28/11 : les joueurs roulent plus souvent nitro allumee | `{"capMax":0.6,"jaugeAllume":0.25,"jaugeCoupe":0.1}` | `bf3412d35d51` | `640add37596d` | les pieces par minute de survie (plus = mieux) ; garde : la survie en s, pas plus de 10 s perdu(s) en moyenne sur le temoin |
| vise-large | une marge au bord de 5 au lieu de 10 : le pilote va chercher les pieces plus pres du bord (marge regle aussi sa ligne dans les virages) | `{"marge":5}` | `dcf67265b8ef` | `00e3da0f9308` | les pieces par minute de survie (plus = mieux) ; garde : la survie en s, pas plus de 10 s perdu(s) en moyenne sur le temoin |
| racc-fermes | ouvre les raccourcis que c0025 a fermes : la grotte et le canyon (les cartes et le jumeau), la jade (les cartes ; son jumeau l est deja) ; etude des pieces : arriver plus tot aux portails, ou la route est plus riche | `{"raccCartes_grotte":1,"raccJumeau_grotte":1,"raccCartes_canyon":1,"raccJumeau_canyon":1,"raccCartes_jade":1}` | `513b9c2f04d2` | `eec4f21304b5` | les pieces par minute de survie (plus = mieux) ; garde : la survie en s, pas plus de 10 s perdu(s) en moyenne sur le temoin |
| fig3 | jusqu a 3 figures par vol au lieu de 2 (les figures font 12 % de l ecart de pieces aux joueurs) | `{"figMax":3}` | `0edc048c8d70` | `d57ec2ad086f` | les pieces par minute de survie (plus = mieux) ; garde : la survie en s, pas plus de 10 s perdu(s) en moyenne sur le temoin |
| nitro-decor | sur les maps a decor, la nitro gardee dans des virages plus serres (nitroDecor 1,5 au lieu de 1, le haut de sa borne) : aller plus vite y tue-t-il plus, y ramasse-t-on plus ? | `{"nitroDecor":1.5}` | `669909ee0d52` | `611bada9e767` | les pieces par minute de survie (plus = mieux) ; garde : la survie en s, pas plus de 10 s perdu(s) en moyenne sur le temoin |

## Le plan

- regards a 24, 48, 72, 96, 120, 144, 168, 192 graines ; graines 4037000 a 4044067 (4 000 000 + 37 x (1 000 x (numero - 1) + i))
- k = 5 bras ; alpha 0.05 pour la vague, 0.01 par bras (Bonferroni) ; constante c = 2.6452 (200 000 chemins, mulberry32(20261128), dichotomie a 40 pas) ; borne = c x racine(plafond / m)
- bornes si toutes les graines sont mesurees : 24 -> 7.48, 48 -> 5.29, 72 -> 4.32, 96 -> 3.74, 120 -> 3.35, 144 -> 3.05, 168 -> 2.83, 192 -> 2.65
- arret « rare » au 1er regard si f < 0.1 ; futilite des le 2e regard si |z| < 0.5

## Les regards

| regard | graines | bras | m | f | d | se | z | borne | decision |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 24 | nitro-sol | 22 | 1.000 | -5.3552 | 15.5094 | -0.345 | 7.814 | continuer |
| 1 | 24 | vise-large | 23 | 1.000 | 1.6751 | 14.8403 | 0.113 | 7.643 | continuer |
| 1 | 24 | racc-fermes | 23 | 0.667 | -18.6308 | 7.1045 | -2.622 | 7.643 | continuer |
| 1 | 24 | fig3 | 23 | 0.083 | -0.6523 | 2.1185 | -0.308 | 7.643 | rare |
| 1 | 24 | nitro-decor | 23 | 0.750 | -17.0285 | 12.1056 | -1.407 | 7.643 | continuer |
| 2 | 48 | nitro-sol | 44 | 1.000 | -14.2906 | 12.2088 | -1.171 | 5.526 | continuer |
| 2 | 48 | vise-large | 46 | 0.979 | -5.5826 | 10.8884 | -0.513 | 5.404 | continuer |
| 2 | 48 | racc-fermes | 46 | 0.604 | -25.9143 | 6.9991 | -3.703 | 5.404 | continuer |
| 2 | 48 | nitro-decor | 46 | 0.750 | -16.1117 | 7.9717 | -2.021 | 5.404 | continuer |
| 3 | 72 | nitro-sol | 68 | 1.000 | -4.9671 | 9.0738 | -0.547 | 4.445 | continuer |
| 3 | 72 | vise-large | 69 | 0.972 | 2.2479 | 8.9541 | 0.251 | 4.413 | futilite (garde non tenue) |
| 3 | 72 | racc-fermes | 69 | 0.583 | -22.0013 | 5.7728 | -3.811 | 4.413 | continuer |
| 3 | 72 | nitro-decor | 70 | 0.722 | -7.2715 | 6.2860 | -1.157 | 4.381 | continuer |
| 4 | 96 | nitro-sol | 90 | 1.000 | -1.5561 | 8.0995 | -0.192 | 3.864 | futilite |
| 4 | 96 | racc-fermes | 91 | 0.615 | -22.3347 | 4.8396 | -4.615 | 3.842 | net-nuit (garde non tenue) |
| 4 | 96 | nitro-decor | 91 | 0.771 | -3.0264 | 5.5713 | -0.543 | 3.842 | continuer |
| 5 | 120 | nitro-decor | 114 | 0.750 | -2.8088 | 5.1781 | -0.542 | 3.433 | continuer |
| 6 | 144 | nitro-decor | 138 | 0.764 | -0.2896 | 4.6781 | -0.062 | 3.120 | futilite (garde non tenue) |

## Les verdicts

- **nitro-sol** : rien de net (arret tot) au 4e regard, sur 90 graines mesurees (96 jouees) ; d -1,556, se 8,099 ; au premier regard d -5,355, se 15,509 ; courses changees 100 % ; garde : la survie en s, pas plus de 10 s perdu(s) en moyenne sur le temoin : ecart lu -6,19 s sur 96 graines, TENUE (de peu : la borne a 95 % la depasse)
- **vise-large** : rien de net (arret tot) au 3e regard, sur 69 graines mesurees (72 jouees) ; d +2,248, se 8,954 ; au premier regard d +1,675, se 14,840 ; courses changees 97 % ; garde : la survie en s, pas plus de 10 s perdu(s) en moyenne sur le temoin : ecart lu -10,58 s sur 72 graines, NON TENUE
- **racc-fermes** : NET : nuit au 4e regard, sur 91 graines mesurees (96 jouees) ; d -22,335, se 4,840 (biaise par l'arret) ; au premier regard d -18,631, se 7,105 ; courses changees 61 % ; garde : la survie en s, pas plus de 10 s perdu(s) en moyenne sur le temoin : ecart lu -35,71 s sur 96 graines, NON TENUE
- **fig3** : trop rare au 1er regard, sur 23 graines mesurees (24 jouees) ; d -0,652, se 2,119 ; au premier regard d -0,652, se 2,119 ; courses changees 8 % ; garde : la survie en s, pas plus de 10 s perdu(s) en moyenne sur le temoin : ecart lu +2,22 s sur 24 graines, TENUE
- **nitro-decor** : rien de net (arret tot) au 6e regard, sur 138 graines mesurees (144 jouees) ; d -0,290, se 4,678 ; au premier regard d -17,029, se 12,106 ; courses changees 76 % ; garde : la survie en s, pas plus de 10 s perdu(s) en moyenne sur le temoin : ecart lu -12,83 s sur 144 graines, NON TENUE

Les mesures secondaires (dans `resultat.json`, `secondaires`) ne decident rien : elles ne sont pas corrigees.

## Le cout

- courses : 576 ; temps de course cumule : 15.90 h ; ce lancement : 301.6 min d'horloge
- courses non mesurees : aucune
