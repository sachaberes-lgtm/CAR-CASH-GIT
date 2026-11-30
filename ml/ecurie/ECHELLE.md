# L'échelle des bots, version 0 (30/11/2026)

Fabriquée par `node ml/ecurie/echelle.js` à partir de courses déjà jouées : sept pilotes, les mêmes 48 graines naturelles pour tous. Les chiffres
sont dans `ml/ecurie/echelle.json`. Le « niveau » est le meilleur palier sur 20 parties (la définition du plan), donné pour deux lots de 20.

| barreau | ce que c'est | main humaine ? | niveau (record sur 20) | palier médian (quart bas – quart haut) | figures en l'air / min | raccourcis / min | bumps / min | en l'air | fins |
|---|---|---|---|---|---|---|---|---|---|
| `main-lente` | le cerveau du temoin, une main plus lente que celle d'un joueur | oui | 10 et 11 | 5 (3 – 6) | 0,56 | 0,61 | 1,37 | 23,1 % | air 13, tour 11, vide 7, roche 7, paroi 6, pic 3, eau 1 |
| `temoin` | le bot actuel (c0025), main aux delais d'un joueur au clavier | oui | 13 et 17 | 6 (4 – 10) | 0,81 | 0,75 | 1,7 | 20,6 % | roche 15, tour 11, air 10, paroi 7, pic 3, vide 2 |
| `champion-ryzen` | le champion de la selection du Ryzen (f2eca54ee99c), meme main que le temoin | oui | 17 et 16 | 7 (5 – 10) | 0,51 | 0,75 | 1,58 | 20,4 % | roche 18, paroi 12, tour 6, air 6, vide 5, pic 1 |
| `sans-coups` | le temoin, la fleche tenue au lieu de petits coups | oui (une facon de tenir le clavier) | 19 et 20 | 9 (7 – 15) | 0,85 | 0,82 | 0,88 | 16,1 % | tour 12, air 12, roche 10, paroi 5, vide 4, pic 3, canyon 1, eau 1 |
| `reaction-50` | le temoin, temps de reaction divise par deux (100 ms au volant) | limite : plus vif qu'un joueur | 21 et 21 | 9 (5 – 13) | 0,85 | 0,9 | 2,06 | 20 % | roche 14, paroi 9, pic 7, tour 7, air 6, vide 4, eau 1 |
| `reaction-0` | le temoin, aucun temps de reaction | non : reflexes surhumains | 23 et 18 | 10 (6 – 14) | 0,62 | 0,85 | 2,33 | 18,6 % | roche 16, paroi 13, tour 8, air 6, lave 2, vide 2, pic 1 |
| `machine` | le pilote d'elite : la main de machine, aucun delai | non : c'est l'expert | 30 et 30 | 25 (17 – 30) | 0,46 | 0,96 | 1,54 | 13 % | paroi 13, tour 11, vide 8, roche 7, air 7, lave 1, canyon 1 |
| **Sacha** | ses 16 parties au clavier | — | record 28 | 12 (5 – 16) | 2,94 | 3,4 | 1,59 | 31 % | paroi 4, pic 3, air 3, tour 3, roche 2, glace 1 |
| **Léo** | ses 4 parties au doigt | — | record 21 | 11 (1 – 16) | 0,47 | 0,84 | 2,71 | 17,3 % | roche 2, vide 1, air 1 |

Le temps passé en frénésie n'est pas dans ce tableau : ni les parties des bots ni celles des joueurs ne l'enregistrent.
