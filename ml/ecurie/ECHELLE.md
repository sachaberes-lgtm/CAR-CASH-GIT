# L'échelle des bots, version 1 (30/11/2026 au soir)

Fabriquée par `node ml/ecurie/echelle.js`, sans jouer : 7 pilotes, les mêmes 48 courses pour tous. Les chiffres sont dans `ml/ecurie/echelle.json`.
Elle remplace la version 0 du 30/11 à 14 h, dont le contrôle du soir a dit : « les niveaux affichés sont flatteurs ».

## En trois lignes

1. **Avec une main aux délais humains, il existe des bots qui tiennent les paliers 1 à 6. Rien de 7 à 30.**
2. Avec une main plus rapide qu'un joueur (que la règle « pas de réflexes surhumains » écarte), on tient jusqu'au palier 20. Rien ne tient le palier 30 : l'expert y vit 36 secondes.
3. **Aucun barreau n'a de preuve qu'il a l'air humain** : le juge les reconnaît tous, ils volent à 3 à 13 m de haut (Sacha 38 m) et font 3,5 à 6,4 fois moins de figures en l'air que lui.

## 1. Les niveaux : deux définitions, côte à côte

- **Tient le palier** : la phrase de Sacha du 28/11, « ils ne meurt pas ou presque pas a un niveau de palier moteur donner ». Mesure : les morts par minute pendant
  que la voiture est à ce palier. Barre : 0,4 mort par minute au plus, le rythme de Sacha jusqu'au palier 12. **Cette barre est un choix de la session, pas de Sacha.**
- **Record** : le meilleur palier atteint (le plan du 24/11). Il vaut environ deux fois le palier tenu, et il bouge de 4 à 5 niveaux selon les 20 parties tirées.

| barreau | ce que c'est | délais de la main (réglés, pas mesurés) | **tient le palier** (48 courses) | à l'épreuve à palier imposé | record sur 48 | record sur 20 parties (9 tirages sur 10) | palier médian (quarts) |
|---|---|---|---|---|---|---|---|
| `main-lente` | le cerveau du temoin, une main plus lente que celle d'un joueur | plus lents qu'un joueur (reaction x 1,5) | **aucun** | jamais passée | 11 | 8 à 11 | 5 (3 – 6) |
| `temoin` | le bot officiel (c0025) | ceux d'un joueur au clavier | **3** | **3** ; 0,85 au palier 5 | 17 | 13 à 17 | 6 (4 – 10) |
| `champion-ryzen` | le champion de la selection du Ryzen (f2eca54ee99c) | ceux d'un joueur au clavier | **6** | **5** ; 0,51 au palier 7 | 17 | 14 à 17 | 7 (5 – 10) |
| `sans-coups` | le temoin, la fleche tenue au lieu de petits coups | ceux d'un joueur, fleche tenue | **6** | jamais passée | 22 | 18 à 22 | 9 (7 – 15) |
| `reaction-50` | le temoin, temps de reaction divise par deux (100 ms au volant) | deux fois plus vifs qu'un joueur | **9** | jamais passée | 21 | 17 à 21 | 9 (5 – 13,25) |
| `reaction-0` | le temoin, aucun temps de reaction | aucun temps de reaction | **9** | jamais passée | 23 | 17 à 23 | 10 (6,75 – 14) |
| `machine` | le pilote d'elite : la main de machine | aucun delai (c'est l'expert) | **20** | **16** (pas mesuré plus bas) ; 0,71 au palier 22 | 30 | 30 à 30 | 25 (19,25 – 30) |
| **Sacha** | ses 16 parties au clavier | une vraie main | **12** | — | 28 | — | 13 (5,75 – 16) |
| **Léo** | ses 4 parties au doigt | une vraie main | trop peu de parties | — | 21 | — | 13,5 (8,5 – 17,25) |

## 2. Les morts par minute, palier par palier

En gras : 0,4 ou moins. Entre crochets : morts / minutes de jeu à ces paliers. « peu » : moins de 5 minutes de jeu, le chiffre ne dit rien.

| | paliers 1-3 | paliers 4-6 | paliers 7-9 | paliers 10-12 | paliers 13-15 | paliers 16-20 | paliers 21-25 | paliers 26-29 | paliers 30 |
|---|---|---|---|---|---|---|---|---|---|
| `main-lente` | 0,52 [18/34,6] | 0,75 [21/27,9] | 1,13 [7/6,2] | 2,66 (peu) [2/0,8] |  |  |  |  |  |
| `temoin` | **0,27** [9/33,6] | 0,5 [18/35,9] | 0,45 [8/17,7] | 1,05 [10/9,6] | 4,8 (peu) [7/1,5] | 3,45 (peu) [2/0,6] |  |  |  |
| `champion-ryzen` | **0,11** [4/37,6] | **0,32** [14/43,2] | 0,68 [16/23,7] | 0,84 [10/11,9] | 1,42 [10/7] | 3,32 (peu) [3/0,9] |  |  |  |
| `sans-coups` | **0,09** [3/32,4] | **0,1** [4/39,3] | 0,66 [18/27,1] | 0,87 [12/13,8] | 1,06 [12/11,3] | 1,59 [12/7,6] | 3,53 (peu) [4/1,1] |  |  |
| `reaction-50` | **0,16** [6/37,1] | **0,29** [12/40,8] | **0,34** [8/23,9] | 0,61 [10/16,3] | 1,16 [12/10,3] | 1,28 [10/7,8] | 5,65 (peu) [4/0,7] |  |  |
| `reaction-0` | **0,13** [5/37,5] | **0,16** [7/42,8] | **0,39** [11/28,2] | 1 [17/17] | 0,97 [12/12,4] | 1,84 [10/5,4] | 2,87 (peu) [3/1] |  |  |
| `machine` | **0,09** [3/32,8] | **0,03** [1/36] | **0,07** [2/29,4] | **0,24** [6/25,4] | **0,32** [8/25] | **0,35** [10/28,8] | 0,98 [23/23,4] | 1 [11/11] | 1,66 [22/13,2] |
| **Sacha** | **0,09** [1/11,5] | **0,37** [4/10,8] | **0,25** [2/8] | **0,19** [1/5,4] | 0,75 [4/5,4] | 0,85 (peu) [3/3,5] | 0,4 (peu) [1/2,5] | 1,03 (peu) [2/1,9] |  |
| **Léo** | 0,6 (peu) [1/1,7] | 0 (peu) [0/2,3] | 0 (peu) [0/2,3] | 0,54 (peu) [1/1,9] | 0 (peu) [0/1,8] | 1,63 (peu) [1/0,6] | 6,64 (peu) [1/0,2] |  |  |

Limite : chaque case tient à quelques morts ; elle est connue à un facteur 1,5 à 2. L'épreuve à palier imposé est plus sévère aux paliers 5 à 9.

## 3. A-t-il l'air humain ?

Le juge dit si le pilote se sépare de **Sacha** mieux que Sacha de lui-même un autre jour (0,50 = il ne voit rien, 1 = il ne se trompe jamais).
Il ne sait pas dire « humain » : Léo, un vrai joueur, y est « trahi » lui aussi. Il reste la seule mesure du dépôt.

| | le juge contre Sacha (60 s / 120 s) | verdict (60 s / 120 s) | face au témoin | hauteur d'un vol posé | figures en l'air / min | raccourcis / min | vols / min | en l'air | bumps / min | finies avant 30 s | secondes chances | fins |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `main-lente` | 0,9 / 0,917 | trahi / trahi | ne se voit pas | 11 m | 0,56 | 0,61 | 4,7 | 23,1 % | 1,37 | 11 sur 48 | 0 sur 48 | air 13, tour 11, vide 7, roche 7, paroi 6, pic 3, eau 1 |
| `temoin` | 0,9 / 0,916 | trahi / trahi | — | 5 m | 0,81 | 0,75 | 5,53 | 20,6 % | 1,7 | 6 sur 48 | 6 sur 48 | roche 15, tour 11, air 10, paroi 7, pic 3, vide 2 |
| `champion-ryzen` | 0,897 / 0,922 (1 tirage) | trahi / trahi | se voit | 4 m | 0,51 | 0,75 | 5,55 | 20,4 % | 1,58 | 3 sur 48 | 9 sur 48 | roche 18, paroi 12, tour 6, air 6, vide 5, pic 1 |
| `sans-coups` | 0,884 / 0,891 (1 tirage) | entre les deux / trahi | se voit, s'éloigne de Sacha | 13 m | 0,85 | 0,82 | 3,67 | 16,1 % | 0,88 | 1 sur 48 | 17 sur 48 | tour 12, air 12, roche 10, paroi 5, vide 4, pic 3, canyon 1, eau 1 |
| `reaction-50` | 0,872 / 0,896 (1 tirage) | trahi / trahi | se voit | 3 m | 0,85 | 0,9 | 6,42 | 20 % | 2,06 | 3 sur 48 | 14 sur 48 | roche 14, paroi 9, pic 7, tour 7, air 6, vide 4, eau 1 |
| `reaction-0` | 0,868 / 0,897 (1 tirage) | entre les deux / trahi | se voit | 3 m | 0,62 | 0,85 | 6,35 | 18,6 % | 2,33 | 3 sur 48 | 17 sur 48 | roche 16, paroi 13, tour 8, air 6, lave 2, vide 2, pic 1 |
| `machine` | 0,938 / 0,949 | trahi / trahi | se voit, s'éloigne de Sacha | 5 m | 0,46 | 0,96 | 4,9 | 13 % | 1,54 | 3 sur 48 | 38 sur 48 | paroi 13, tour 11, vide 8, roche 7, air 7, lave 1, canyon 1 |
| **Sacha** | — | — | — | 38 m | 2,94 | 3,4 | 8,07 | 31 % | 1,59 | 1 sur 16 | 2 sur 16 | paroi 4, pic 3, air 3, tour 3, roche 2, glace 1 |
| **Léo** | 0,98 / 0,95 | trahi / trahi | — | 7 m | 0,47 | 0,84 | 6,63 | 17,3 % | 2,71 | 1 sur 4 | 0 sur 4 | roche 2, vide 1, air 1 |

## 4. Ce que cette échelle ne dit pas

- **La frénésie** : ni les parties des bots ni celles des joueurs ne l'enregistrent.
- **Un débutant** : aucune partie de débutant n'existe ; on ne sait pas comment il meurt.
- **Les niveaux 7 à 30 avec une main humaine** : aucun pilote. C'est le travail en cours.
- **Le juge** de `champion-ryzen`, `sans-coups`, `reaction-50` et `reaction-0` n'a qu'un tirage par partage : à refaire à 200 avant de s'y fier.
