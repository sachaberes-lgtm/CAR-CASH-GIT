# L'ORDINATEUR SE RÈGLE TOUT SEUL DÈS LA PREMIÈRE VISITE — 25/12/2026

Branche `claude/detection-ordinateur-73e02f`.
- **Première passe** : publiée dans v1812 le 25/12 à 7 h 17.
- **Deuxième passe** : `6672b4043`, `e400fb178`, `5437a15d3` (son filet « carte noyée » est retiré par le suivant), `980c719cc`, `782ae09ed`. Ni fusionnée ni publiée. `cashcar-v` n'a pas bougé.

`?sans=detectpc` rend tout le comportement d'avant, les deux passes comprises. Le téléphone et l'app ne sont pas concernés.

## Deuxième passe (25/12, 7 h 10 à 8 h 30)

### La puce Intel P530, enfin mesurée libre

Première course, rien d'appris, les autres programmes à 0 % de la puce, processeur à 100 %. Code de `980c719cc`. L'écran du banc bat à 55 Hz : 27,5 est sa moitié exacte, soit 30 sur un écran normal.

| carte du jeu | images/s à 0-5 / 5-10 / 10-20 s | injouable | réglages changés |
|---|---|---|---|
| ville de nuit | 23,9 / 27,4 / 27,5 | 0 s sur 17 | 1, avant le départ |
| espace | 31,4 / 27,3 / 27,5 | 0 sur 16 | 1, avant le départ |
| grottes | 22,2 / 27,5 / 27,2 | 1 sur 16 | 1, au départ |
| canyon | 27,2 / 22,2 / 20,7 | 3 sur 25 | 3 |
| nuages, crypto, Jade | pas mesurées puce libre | | |

Donc : 30 images/s régulières sur trois cartes sur quatre. **Le canyon n'est pas encore fluide** : un arrêt de 0,7 s puis un de 2,7 s, inexpliqués (plus bas), et une image remontée à 19,5 s puis retirée à 21 s (corrigé depuis, dans le simulateur seulement).
Avec la puce prise à 48-70 % par d'autres programmes, sept des huit courses de 7 h 44 restent entre 14 et 35 images/s ; celle des grottes est tombée à une image par seconde.

### Pourquoi le pilote s'arrête à 30, et ce que donnerait un palier plus bas

En ville de nuit il roule en ALLÉGÉ, cran 7 : 82 % de la définition, 1,08 million de pixels, cadence calée à 30. L'image y tient avec de la marge, et aucun réglage essayé n'atteint 55 régulières. Mesuré à réglage figé, sans cadence calée, deux fois chacun :

| | pixels | images/s |
|---|---|---|
| ville, régime LÉGER, cran 7 | 0,81 M | 28 (gêné), puis 43 |
| ville, régime LÉGER, cran 9 | 0,49 M | 46, puis 50 |
| ville, régime LÉGER, cran 11 | 0,30 M | 51, puis 51 |
| nuages, régime ALLÉGÉ, cran 7 | 1,07 M | 32, puis 41 |
| nuages, régime ALLÉGÉ, cran 9 | 0,65 M | 47, puis 41 |
| nuages, régime ALLÉGÉ, cran 11 | 0,40 M | 52, puis 50 |

Heures recoupées avec la session canyon, dont le labo tournait sur la même puce de 8 h 05 à 8 h 13 min 33 :
- Le premier passage du cran 7 en ville (28) a été gêné : 15 ms de carte en médiane, mais 30 dans les images lentes. Le second (43) est propre : 13 ms, régulières.
- La ville en régime ALLÉGÉ a été jouée pendant ce labo (49 % de la puce) : écartée.
- Les quatre courses du premier tableau, de 8 h 01 min 00 à 8 h 04 min 11, tombent entre ses plages, et Windows y donne 0 % aux autres programmes.

Un régime plus bas au même cran donnerait donc environ 43 images/s au lieu de 27,5, avec un quart de pixels en moins (un seul passage propre). Aux crans 9 et 11, 41 à 52, avec 1,7 à 3,6 fois moins de pixels. Aucun ne tient les 55 de l'écran. C'est un choix de goût : **rien n'est changé, à Sacha de dire** s'il préfère net et régulier (aujourd'hui) ou plus rapide et flou.

### Ce qui est corrigé

| défaut | avant | après | preuve |
|---|---|---|---|
| puce modeste, image à peine trop lourde | 46 à 48 images/s irrégulières pendant 5 s | corrigé à 1,1-1,4 s | simulé |
| l'image baisse, remonte, rebaisse au départ | 3 courses sur 8 (puce partagée) | aucune fois, 14 machines à puce partagée × 24 tirages | mesuré avant, simulé après |
| à 30 calées, une image plus belle posée puis retirée | canyon, 19,5 à 21 s | plus essayée si la page ne tient pas aussi | mesuré avant, simulé après |
| retour d'un onglet ou d'une mise en veille | carte modeste : 50 % et 30 images/s pour une minute ; PC rapide : un régime perdu en deux courses | aucun réglage touché | simulé |
| écran à 50 Hz, carte de 24 à 28 ms | 25 images/s | 50 | simulé |
| écran à 240 Hz | cadence irrégulière dans 2 cas sur 14 | régulière | simulé |

Un PC qui tient 60 n'est touché par aucun de ces points : ni sonde, ni réglage.

### L'arrêt de 0,9 s : cerné, pas expliqué

Il n'est pas revenu en ville de nuit (trois courses). Le même genre d'arrêt a été pris sur le fait au canyon : 2,7 s, puce libre, avec la trace de Chrome. Pendant l'arrêt, le fil du jeu était libre et aucun appel à la carte n'attendait. La trace ne montre aucune image refusée par Chrome, mais je n'ai pas vérifié qu'elle les montrerait. Trois suspects, aucun prouvé : une compilation dans le processus graphique de Chrome (le jeu ne la verrait pas), la mémoire de Windows (0,96 Go libre à 8 h 29), un autre Chrome qui démarre.
Ce qui est écarté : les changements de réglage (3 arrêts sur 42 en sont proches), le ramasse-miettes (240 ms au plus), la compilation que le jeu attend (225 ms au plus, hors du cas des grottes), les changements de taille de l'image (90 à 250 ms).
Ma piste du « frein de Chrome » (une image par seconde quand trois attendent) reste possible pour les grottes, mais elle n'est pas prouvée. Le banc sait maintenant dire ce que Chrome et le pilote faisaient pendant un arrêt : `--gels=1` et `#trace=1`.

### Écrans rapides et 4K (simulé)

Dix écrans de 50 à 240 Hz × quatorze coûts d'image, en 1080p et en densité 2 : aucun va-et-vient. Un seul défaut reste : sur un écran à 50 Hz, une carte de 35 ms et plus se cale à 25 images/s régulières.

### Trouvé, pas corrigé

- **Un programme se compile en pleine course**, à la première apparition des traits de vent (`gameplay/boost-depart.js:236`, régimes allégés) : 99 à 225 ms d'arrêt sur la puce Intel. Note détaillée pour la session chargement : `PROGRAMME-DU-VENT-EN-COURSE.md`, dossier partagé.
- **Chaque changement de taille de l'image coûte 90 à 250 ms** sur la puce Intel, processeur saturé. D'où l'intérêt d'en faire peu.
- Un départ à 60 qui ne tient que 41 à 50 images/s ne passe à 30 régulières qu'après 5 à 9 s (simulé).

### Pas vérifié

- Le dernier commit (`782ae09ed`) n'a tourné que dans le simulateur. Le précédent a fait quatre courses dans Chrome, sans panne.
- La FirePro n'a pas été remesurée avec cette deuxième passe.
- Toujours aucun vrai écran 120 ou 144 Hz, ni 4K.

## Ce que vit un joueur à sa première visite

| machine | avant | maintenant |
|---|---|---|
| carte récente, écran 144 Hz | le maximum, 72 images/s | pareil : ni mesurée, ni sondée, aucun réglage touché (simulé à 60, 75, 144 et 240 Hz) |
| portable à puce Intel | allégé d'après son nom, puis l'image baisse cran par cran pendant 15 à 30 s | 30 images/s régulières à 82 % de la définition, réglées avant le départ (mesuré : ville, espace, grottes) |
| vieux PC (AMD FirePro W4100) | le maximum ; corrigé seulement après deux courses lentes, à la visite suivante | régime LÉGER dès l'arrivée, corrigé en 2 s |
| la même carte sur un écran 4K | 16 images/s pendant 10 s | 49 images/s dès le départ |
| sans carte graphique | 1 image/s, injouable | 1,5 image/s (simulé) : toujours injouable |

## Mesuré en première passe : première course, avant et après

`outils/banc-pc/lent.cjs`, 1920×1080, rien d'appris. Images par seconde à 0-5 / 5-10 / 10-20 / 20-30 s. « Injouable » : une seconde sous 25 images/s. L'écran de ce banc bat à 55 Hz : 55 veut dire « à l'heure ».

**Carte graphique libre, processeur pris à 71-100 % par d'autres programmes** (avant `05a258260`, après `f6dc62952` ; canyon et nuages « après » rejoués sur `c44fe0630`)

| FirePro W4100 | avant | injouable | après | injouable | réglages changés |
|---|---|---|---|---|---|
| nuages | 29 / 30 / 43 / 40 | 0 s sur 31 | 50 / 47 / 52 / 54 | 0 sur 34 | 5 → 1 |
| canyon | 21 / 20 / 28 / 27 | 18 sur 38 | 44 / 36 / 28 / 28 | 0 sur 31 | 5 → 2 |
| Jade | 17 / 16 / 18 / 21 | 31 sur 31 | 26 / 26 / 27 / 28 | 1 sur 31 | 6 → 3 |
| nuages, écran 4K | 16 / 16 / 25 / 27 | 17 sur 31 | 49 / 52 / 55 / 54 | 0 sur 31 | 5 → 3 |
| PC rapide (nom d'une RTX 4070, petite fenêtre) | 53 / 53 / 55 / 56 | 0 sur 21 | 53 / 54 / 55 / 56 | 0 sur 21 | 0 → 0, aucune sonde |

**Version réunie avec le Mac** (avant `22cc268db`, après `7e2736364` ; Intel nuages : après `53f02ff6f`), PC à 100 %, cartes partagées avec d'autres sessions

| | avant | injouable | après | injouable | réglages changés |
|---|---|---|---|---|---|
| FirePro, nuages | 18 / 18 / 29 / 28 | 5 sur 31 | 43 / 21 / 35 / 40 | 0 sur 31 | 5 → 4 |
| FirePro, Jade | 18 / 16 / 20 / 17 | 26 sur 26 | 24 / 22 / 26 / 29 | 9 sur 26 (carte prise à 56 % par d'autres) | 4 → 2 |
| Intel P530, nuages | 23 / 20 / 22 / 19 | 12 sur 21 | 19 / 26 / 31 / 24 | 10 sur 30 (puce prise à 58 %) | 5 → 3 |
| Intel P530, Jade | 16 / 12 / 23 / 18 | 22 sur 27 | 21 / 18 / 31 / 16 | 15 sur 26 (prise à 47 %) | 5 → 1 |

Sur la puce Intel, ces chiffres sont ceux d'une puce partagée. Libre, elle fait mieux : voir la deuxième passe.

**La même image au pixel près.** `outils/banc-pc/pixels.cjs` joue la même course dans les deux versions sur une horloge fabriquée (une image toutes les 16,67 ms, hasard semé) et compare la toile aux images 60 et 300. Nuages, `22cc268db` contre `4c940c841` :

| | pixels différents | programmes de la carte graphique |
|---|---|---|
| PC qui tient 60 (nom d'une RTX 4070, 1280×720) | aucun | 204, identiques texte pour texte ; aucune sonde, aucun réglage |
| téléphone (`?tel=1`, 780×1688) | aucun | 100, identiques texte pour texte |

Le dernier changement (`4056cbe93`, le lissage) est venu après cette comparaison. Il n'agit qu'au cran 1 et au-delà, ou quand le joueur choisit HAUTE ; jamais sur le téléphone.

**Sans navigateur** : `node outils/banc-pc/pilote.cjs` joue le vrai code du pilote sur 126 machines simulées (stable, lente, à la limite, pic isolé, compilation, jeu ouvert à côté, onglet caché…), 24 tirages chacune : tout tient.
Exemples, avant → après : carte lente (25 ms) jouable après 7 s → 1 s ; carte à la limite, 22 changements → 1 ; écran à 50 Hz, tombait à 25 images/s → reste à 50.

## Comment ça marche

1. **Reconnaître la carte** (`rendu/soleil-planete.js`) : 38 familles de puces classées par leur nom. Nom inconnu ou masqué (Firefox, Safari) : une mesure de 0,1 à 0,3 s sous l'écran d'attente. Une carte forte (RTX, GTX 10, RX, Arc, Apple M…) n'est jamais mesurée : rien ne change pour elle.
2. **Partir juste** : la vitesse de la puce et le poids de chaque carte du jeu donnent le régime, la définition et la cadence de départ.
3. **Corriger en course** (`moteur/poste-juge.js`) : tant que les images arrivent à l'heure, rien. En retard depuis 0,6 s, une sonde dit ce qui bute. La carte : droit au cran qui tient, le lissage temporel saute en premier (`LISSE.coupe`). Le processeur ou un autre programme : cadence régulière, image entière.
4. **Ne pas osciller** : on ne remonte qu'avec une marge durable, et une remontée d'image ratée ne se retente pas avant quatre courses.
5. **Retenir** : par carte du jeu, par régime et par puce (un portable à deux puces garde deux réglages).

**Réglage IMAGE sur ordinateur** : BASSE · AUTO · HAUTE, vu dans le navigateur en français et en anglais (LOW · AUTO · HIGH). En course sur la puce Intel, toile de 1024×768 : BASSE la passe à 844×633, visible partout. HAUTE endort le pilote et rend tous les pixels : visible seulement sur un PC où AUTO les baisse (ici 512×384 → 1024×768). Sur un PC qui tient le maximum, HAUTE et AUTO donnent la même image.

## Les trous trouvés dans l'ancienne chaîne

- Première visite : la carte n'était connue que par son nom ; nom inconnu ou masqué = maximum.
- La correction à chaud prenait 15 à 30 s, et commençait par cinq crans d'effets qui ne rapportent presque rien.
- Portable à deux puces : le régime appris sur l'une s'appliquait à l'autre. `powerPreference` n'a presque pas d'effet sous Windows.
- Écran rapide : un PC à 65 images/s en 144 Hz se calait à 30. Écran à 50 Hz : il se croyait lent.
- Une carte à 18-33 ms par image passait pour « un écran bridé à 30 » et n'était jamais aidée.
- La compilation des shaders au départ, un onglet caché ou un programme voisin pouvaient baisser l'image pour de bon.
- Sur un écran dense, la loupe repeignait 4 à 8 millions de pixels de plus, même sur une puce faible.
- Une page que le navigateur freine à une image par seconde (vu deux fois cette nuit) faisait baisser l'image, puis le régime de la visite suivante.
- Défaut de ma propre branche, trouvé par la relecture : le lissage temporel ne suivait pas toujours le cran (HAUTE choisi en course : il restait coupé ; cran posé au chargement : il tournait encore). `qlPose` le pose désormais avec le cran, et le banc simulé le contrôle à chaque image. Vérifié dans Chrome sur la version réunie (`53f02ff6f`, régime 3) : coupé en AUTO au cran 9, rendu par HAUTE, recoupé au retour ; coupé dès le départ quand le cran est prévu.

Tous sont corrigés.

## Pas vérifié, limites

- Une seule vraie carte modeste AMD et une seule puce Intel ici. Les 36 autres familles sont estimées d'après leurs caractéristiques ; la course corrige.
- Aucun vrai écran 144 Hz, aucun Mac, aucun portable à deux puces, ni Firefox ni Safari : simulé ou lu dans le code.
- La puce Intel libre : quatre cartes du jeu sur sept (deuxième passe). Nuages, crypto et Jade restent à faire.
- Sans carte graphique, l'« après » n'est que simulé.
- Sur un PC saturé, la cadence peut encore passer une fois de 30 à 60 puis revenir à 30 (vu : nuages, FirePro, 17 → 26 s). La définition, elle, n'a pas bougé.
- Processeur 4 fois plus lent : non concluant, la carte était partagée.
- Pourquoi la page tombe parfois à une image par seconde sur la puce Intel : une piste, pas de preuve (deuxième passe).

## Pour la session principale

- `code/interface/passe-textes.js` (hors de mes fichiers) : deux lignes pour le mot AUTO. `code/moteur/cadence.js` : cinq lignes ; au départ du Survivant, la condition du Mac et `!pcActif()` sont gardées toutes les deux.
- Jade coûte 2,4 fois les nuages à la carte graphique et 12 à 14 ms de JavaScript par image ; son dôme de ciel est dessiné à pleine définition.
- Idée non faite : rendre plus de pixels que l'écran (suréchantillonnage) quand une carte forte est sur HAUTE. HAUTE y servirait enfin à quelque chose. Il faut une carte forte pour le mesurer.
