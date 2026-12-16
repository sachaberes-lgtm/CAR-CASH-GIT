# v1772 et v1773 sur le vrai iPhone, la nuit du 15 au 16/12/2026 (app de mesure CC BANC)

La liste « À refaire sur l'iPhone » de `passation/RESULTATS-RETOUR-IPHONE.md` (branche `retour-iphone-fable`), passée sur l'iPhone 13 Pro (`iPhone14,2`) par câble, de 0 h 24 à 2 h 40.
Les versions mesurées :
- v1767 (`ef241e2c1`) ;
- v1772 (`76bd14d3b`, lots A à F) ;
- v1773 (`9872fe786`, lot G, arrivé pendant la série).

Elles sont passées en alternance, sur la même coque native (`app-ios` n'a pas changé depuis v1767). Les mises à jour en direct étaient coupées. On a utilisé la sonde `outils/banc-iphone-demarrage/sonde.js`, avec la pile des appels 2D, et le résumé de Fable (`lire-banc.sh banc`) lu après chaque passage, avant la page noire de repos.
Rien n'est poussé sur `main`, rien n'est envoyé à Apple. La vraie app du téléphone n'a pas été touchée.

## ⚠ Les conditions : téléphone chaud, en charge

Le téléphone est resté branché au Mac toute la nuit, donc en charge (batterie de 50 à 80 %). **Il a été au niveau thermique 3 (« critique ») dans tous les passages sauf le premier (niveau 2).** Il a pourtant eu 3 h 30 de repos avant la série. La pause d'une minute entre deux passages ne le refroidit pas.

**Le passage « téléphone reposé (`th 0` ou `1`) » de la liste n'a donc pas pu être fait.** Il demande le téléphone débranché et froid, donc quelqu'un devant.

## En bref

1. **Le lecteur de Fable tourne sur le Mac**, sans erreur python. `sh outils/banc-perf/lire-banc.sh banc` affiche le résumé en tête ; sur v1767, qui n'a pas de résumé, il le dit.
2. **Les instants ne bougent pas avec les lots A à G**, ni en premier lancement, ni en relance. C'est ce que Fable annonçait.
3. **Le premier lancement dépend de la vitesse de liaison de la puce, donc de la chaleur** (tableau plus bas).
   - Les liaisons à 300 ms par programme donnent le film vers 21 s (2 passages).
   - Une liaison à 1,1 s par programme a fini juste au plafond de 30 s (v1773, film à 30,5 s).
   - Celles de 1 à 3 s par programme butent sur le plafond, à 47 s, et donnent le film à 48 s. C'est le cas de tous les autres passages, quelle que soit la version.
4. **Sous le serpent, en relance : aucun trou de plus de 250 ms, dans les trois versions.** En premier lancement, il y en a autant en v1773 qu'en v1767 (environ 11). Plusieurs des pires n'ont presque aucun travail JS (31 à 36 ms dans des trous de 6 s) : c'est le téléphone chaud qui se fige, pas le jeu.
5. **`programmes` : 34 à 44 envoyés à la puce au « prêt »**, dans la fourchette de 36 à 45 attendue. Quand le plafond a joué, il en part moins, de 6 à 30.
6. **La grotte, en relance v1773** :
   - film à 4,7–6,4 s, boule 7,1 à 7,2 s après le film ;
   - **`filmfaimavant=14` ne change rien sur l'iPhone** (7,1 s contre 7,2). L'attente de 20 s vue au banc n'existe pas ici ;
   - en v1772, 4 passages grotte d'affilée ont buté sur le plafond (film à 42–48 s), sans explication. La v1773, dans le même ordre de passages, n'a rien de tel.
7. **La page cachée est bien vue par la vue web de l'app** (4 lancements cachés sur 4 détectés en v1773, « LANCÉ CACHÉ », `cacheS` 14,3 à 14,5 s). La boule attend que l'app revienne devant, et le film n'est pas parti au plafond pendant ce temps. Trois lancements v1767 cachés de la même façon n'ont pas coupé la 3D.
8. **Les gels d'environ 2 s au menu, sans travail JS, existent dans les trois versions** quand le téléphone est au niveau 3. Ce n'est pas une régression. Un seul gel de menu vient du jeu : v1772, relance de 0 h 27, `engChauffe` (`froidRendu` ← `chauffeRendu`), 302 `bufferData` pour 2,1 s, à 45 s. Il n'a été vu qu'une fois.
9. **Survivant nuages, v1773** (3 passages refaits proprement) :
   - course chargée en 4,9 à 13 s ;
   - 16 à 27 images par seconde en course ;
   - un gel de 2,7 à 4 s pendant la salle et le départ (au banc : 6 s) ;
   - au retour au menu, toujours les photos des bots (1,3 s en un appel) ;
   - le détail est dans le tableau plus bas.
10. **Pas fait** :
    - le téléphone reposé (passage 3 de la liste) ;
    - le menu, le garage et la première course regardés à l'œil (passage 8) ;
    - la grotte en v1767 (les 2 passages de contrôle sont partis cachés : voir « Passages écartés »).

## Les chiffres

Secondes depuis l'ouverture. Les trous sont ceux de la sonde, de plus de 250 ms sous le serpent, comptés après 2 s (donc hors lecture du script). « JS » = combien de ces trous ont plus de la moitié de leur durée en travail JS. Le menu est le pire gel une fois le menu affiché. Médianes :

| passage | version | n | film | boule | menu | trous > 250 ms | leur somme (s) | le pire (ms) | pire gel au menu (ms) |
|---|---|---|---|---|---|---|---|---|---|
| premier lancement | v1767 | 5 | 48.0 | 55.1 | 61.0 | 12.0 | 7.6 | 1327 | 1166 |
| premier lancement | v1772 | 4 | 47.8 | 54.8 | 60.1 | 10.0 | 6.1 | 1108 | 2814 |
| premier lancement | v1773 | 4 | 40.1 | 47.2 | 52.6 | 7.5 | 5.4 | 1606 | 1337 |
| relance | v1767 | 5 | 5.3 | 12.4 | 17.4 | 0.0 | 0.0 | 0 | 684 |
| relance | v1772 | 3 | 4.4 | 11.6 | 16.6 | 0.0 | 0.0 | 0 | 2012 |
| relance | v1773 | 4 | 4.2 | 11.4 | 16.5 | 0.0 | 0.0 | 0 | 522 |
| grotte (relance) | v1767 | 1 | 6.2 | 13.3 | 18.2 | 0.0 | 0.0 | 0 | 2070 |
| grotte (relance) | v1772 | 2 | 45.0 | 52.1 | 57.4 | 20.0 | 17.3 | 6942 | 900 |
| grotte (relance) | v1773 | 2 | 5.5 | 12.7 | 17.1 | 0.0 | 0.0 | 0 | 369 |
| grotte + filmfaimavant=14 | v1772 | 2 | 47.8 | 60.1 | 66.3 | 23.0 | 19.8 | 7023 | 1852 |
| grotte + filmfaimavant=14 | v1773 | 2 | 4.8 | 12.0 | 17.0 | 0.0 | 0.0 | 0 | 563 |
| Survivant nuages | v1772 | 1 | 4.2 | 11.3 | 16.5 | 0.0 | 0.0 | 0 | 2033 |
| Survivant nuages | v1773 | 3 | 7.7 | 14.8 | 19.9 | 0.0 | 0.0 | 0 | 2003 |
| lancé caché (exprès) | v1773 | 1 | 4.3 | 20.2 | 25.3 | 0.0 | 0.0 | 0 | 167 |

Par passage :

| passage | th | film | boule | menu | trous > 250 | somme | pire | dont JS | menu pire |
|---|---|---|---|---|---|---|---|---|---|
| v1767-chaud1 | 3 | 4.5 | 11.7 | 16.7 | 0 | 0.0 | 0 | 0 | 295 |
| v1767-chaud2 | 3 | 4.8 | 12.0 | 17.0 | 0 | 0.0 | 0 | 0 | 810 |
| v1767-chaud3 | 3 | 25.7 | 32.8 | 37.9 | 10 | 8.2 | 3655 | 4 | 247 |
| v1767-chaud4 | 3 | 7.7 | 14.8 | 20.0 | 2 | 0.6 | 345 | 1 | 684 |
| v1767-chaud5 | 3 | 5.3 | 12.4 | 17.4 | 0 | 0.0 | 0 | 0 | 2126 |
| v1767-froid1 | 3 | 48.0 | 55.1 | 61.1 | 15 | 10.5 | 2117 | 3 | 1025 |
| v1767-froid2 | 3 | 48.0 | 55.1 | 61.0 | 9 | 5.5 | 916 | 0 | 1619 |
| v1767-froid3 | 3 | 48.1 | 55.1 | 60.4 | 12 | 7.6 | 1017 | 0 | 1166 |
| v1767-froid4 | 3 | 48.1 | 55.2 | 60.3 | 10 | 7.4 | 1327 | 0 | 604 |
| v1767-froid5 | 3 | 47.7 | 54.9 | 61.0 | 16 | 14.9 | 2294 | 2 | 2223 |
| v1767-grotte1 | 3 | 6.2 | 13.3 | 18.2 | 0 | 0.0 | 0 | 0 | 2070 |
| v1772-chaud1 | 3 | 4.5 | 11.6 | 16.6 | 0 | 0.0 | 0 | 0 | 2927 |
| v1772-chaud2 | 3 | 4.4 | 11.6 | 16.6 | 0 | 0.0 | 0 | 0 | 1259 |
| v1772-chaud3 | 3 | 4.4 | 11.5 | 16.6 | 0 | 0.0 | 0 | 0 | 2012 |
| v1772-froid1 | 2 | 21.4 | 28.6 | 33.5 | 3 | 0.9 | 340 | 0 | 2580 |
| v1772-froid2 | 3 | 47.8 | 54.9 | 60.7 | 10 | 6.4 | 1238 | 0 | 1400 |
| v1772-froid3 | 3 | 47.9 | 54.9 | 60.1 | 10 | 5.8 | 979 | 0 | 3048 |
| v1772-froid4 | 3 | 47.8 | 54.8 | 60.0 | 13 | 12.9 | 6374 | 2 | 5984 |
| v1772-grotte1 | 3 | 47.9 | 55.0 | 60.4 | 19 | 16.8 | 6646 | 4 | 1492 |
| v1772-grotte2 | 3 | 42.1 | 49.3 | 54.4 | 21 | 17.7 | 7239 | 4 | 309 |
| v1772-grottefaim1 | 3 | 47.8 | 54.9 | 62.1 | 17 | 13.8 | 6864 | 3 | 1167 |
| v1772-grottefaim2 | 3 | 47.7 | 65.3 | 70.6 | 29 | 25.9 | 7182 | 1 | 2538 |
| v1772-multi-nuages1 | 3 | 4.2 | 11.3 | 16.5 | 0 | 0.0 | 0 | 0 | 2033 |
| v1773-cache1 | 3 | 4.3 | 20.2 | 25.3 | 0 | 0.0 | 0 | 0 | 167 |
| v1773-chaud1 | 3 | 4.3 | 11.4 | 16.5 | 0 | 0.0 | 0 | 0 | 2031 |
| v1773-chaud2 | 3 | 43.0 | 50.1 | 55.2 | 9 | 11.6 | 6896 | 1 | 216 |
| v1773-chaud3 | 3 | 4.1 | 11.2 | 16.2 | 0 | 0.0 | 0 | 0 | 755 |
| v1773-chaud4 | 3 | 4.2 | 11.3 | 16.5 | 0 | 0.0 | 0 | 0 | 290 |
| v1773-froid1 | 3 | 51.8 | 57.2 | 62.8 | 14 | 19.2 | 5063 | 0 | 1367 |
| v1773-froid2 | 3 | 49.7 | 56.7 | 62.4 | 11 | 9.3 | 2750 | 1 | 1592 |
| v1773-froid3 | 3 | 20.6 | 27.7 | 32.9 | 1 | 0.3 | 333 | 0 | 1224 |
| v1773-froid4 | 3 | 30.5 | 37.6 | 42.7 | 4 | 1.6 | 463 | 0 | 1308 |
| v1773-grotte1 | 3 | 4.7 | 11.8 | 16.4 | 0 | 0.0 | 0 | 0 | 215 |
| v1773-grotte2 | 3 | 6.4 | 13.6 | 17.8 | 0 | 0.0 | 0 | 0 | 523 |
| v1773-grottefaim1 | 3 | 4.9 | 12.1 | 17.2 | 0 | 0.0 | 0 | 0 | 856 |
| v1773-grottefaim2 | 3 | 4.7 | 11.9 | 16.8 | 0 | 0.0 | 0 | 0 | 271 |
| v1773-multi-nuages1 | 3 | 4.7 | 11.8 | 17.0 | 0 | 0.0 | 0 | 0 | 2003 |
| v1773-multi-nuages2 | 3 | 7.7 | 14.8 | 19.9 | 0 | 0.0 | 0 | 0 | 2358 |
| v1773-multi-nuages3 | 3 | 22.1 | 29.2 | 34.3 | 3 | 1.3 | 676 | 1 | 564 |

### Le premier lancement : la liaison de la puce décide

| passage | th | ms par programme (guichet, au « prêt ») | prêt | film |
|---|---|---|---|---|
| v1772-froid1 | 2 | 292 | tout prêt à 21,0 s | 21,4 |
| v1773-froid3 | 3 | 308 | tout prêt | 20,6 |
| v1773-froid4 | 3 | 1 087 | tout prêt à 30,0 s | 30,5 |
| v1772-froid3 | 3 | 994 | plafond 47 s, manquait « lier » | 47,9 |
| v1773-froid1 | 3 | 1 124 | plafond | 51,8 |
| v1772-froid4 | 3 | 1 440 | plafond | 47,8 |
| v1772-froid2 | 3 | 2 540 | plafond | 47,8 |
| v1773-froid2 | 3 | 3 044 | plafond | 49,7 |

Les étapes du chargement finissent vers 3 s dans tous ces passages. Ensuite le jeu attend « lier ». **Gagner sur le premier lancement d'un téléphone chaud, c'est lier moins de programmes avant le film**, ou les lier plus tôt ; c'est la piste n° 3 des choix de Fable. Découper le calcul n'y change rien.

### Survivant nuages, 7 bots (relancé)

| passage | th | film | course chargée en | i/s en course | pire gel, salle et départ | gel au retour au menu |
|---|---|---|---|---|---|---|
| v1767 (15/12, `soir-15-12/`) | 2 | 4,7 | 3,4 s | 29,6 | 1,7 s | 7,8 s (photos des bots) |
| v1772 | 3 | 4,2 | 13,0 s (plafond) | 44,1 | 2,5 s | 2,0 s |
| v1773 n° 1 | 3 | 4,7 | 13,0 s (plafond) | 26,9 | 4,0 s : `texImage2D` 928 ms (`lierCourseRendu`), `bufferData` 481 ms | 2,0 s |
| v1773 n° 2 | 3 | 7,7 | 8,5 s | 22,6 | 2,7 s, sans JS | 2,4 s : `carPhoto` → `photoDev` → `checkFramebufferStatus` 1 261 ms |
| v1773 n° 3 | 3 | 22,1 | 4,9 s | 16,1 | 3,9 s : `bufferData` 2,4 s, `COMPLETION_STATUS` 761 ms (`guichetTic`) | 0,6 s |

Le pilote part bien en `K10 · N1` au niveau 3 (`clé iPhone14,2|B1E0T3M`). Les images par seconde en course baissent d'un passage à l'autre ; le téléphone chauffe depuis 2 h, donc on ne peut pas départager v1772 et v1773 sur un passage chacun.

**Deux constats pour Fable :**
- **Le gel des photos des bots au retour au menu est toujours là en v1773** : `carPhoto` → `photoDev` → `checkFramebufferStatus`, 1,3 s en un appel. C'est le constat n° 4 du 15/12.
- **La question « programme prêt ? » du guichet peut elle-même bloquer sur l'iPhone** : `gpp.COMPLETION` (`guichetTic`) a pris 761 ms au départ du Survivant n° 3, et 254 et 168 ms au menu de la relance v1772 de 0 h 27. Elle est censée ne jamais attendre.

## Passages écartés

- **Six passages lancés cachés par erreur.** Ma fonction `go` ne déclarait pas son lanceur en local. Après l'essai caché volontaire, les six passages suivants ont repris le lanceur caché, qui met Réglages devant de 6 à 20 s :
  - v1773 Survivant ×3 ;
  - v1767 premier lancement, et grotte ×2.

  Rangés dans `nuit-16-12/caches/`. Ils comptent pour le point 7 (le caché est vu), pas pour les instants. Les Survivant v1773 ont été refaits.
- Un lancement que `devicectl` n'a pas su suivre (`CoreDeviceError 10004`), repris tout seul.
- v1772 Survivant ×2 : non faits, remplacés par v1773 quand le lot G est arrivé.

## Ce qui reste à faire sur l'iPhone

- Le téléphone **reposé et débranché** (niveau 0 ou 1) : 3 relances et 3 premiers lancements, v1767 contre v1773. C'est la seule façon de voir si le premier lancement rapide (21 s) devient la règle quand la puce est fraîche.
- Le passage 8, à l'œil : la caisse à l'accueil, les liasses de l'atelier, le son de la gomme, le ciel de la première course.
- La grotte en v1767, 2 relances, pour comparer à v1773.

## Les fichiers

- `passation/mesures-iphone/nuit-16-12/` contient tous les passages, par fichier :
  - `<passage>.txt` : les lignes `SDEM` de la sonde ;
  - `<passage>.resume.txt` : la sortie de `lire-banc.sh banc` (le résumé de Fable et la boîte noire). La ligne « # lu : » est retirée.
- `outils/banc-iphone-demarrage/outils-nuit-16-12/` contient les outils :
  - `lance2.sh` : `lance.sh`, plus la lecture du résumé avant la page noire ;
  - `cache.sh` : l'essai caché ;
  - `serie6.sh`, `serie8.sh`, `serie9.sh` : les séries ;
  - `fabrique-v1772.sh` : la fabrique d'une app de mesure ;
  - `synthese.py` : les tableaux ci-dessus.

  L'identifiant de l'iPhone et les chemins du Mac y sont remplacés par `<IPHONE>` et `<SCRATCH>`.
