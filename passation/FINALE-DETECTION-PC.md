# L'ORDINATEUR SE RÈGLE TOUT SEUL DÈS LA PREMIÈRE VISITE — 25/12/2026

Branche `claude/detection-ordinateur-73e02f`. Tout son code est déjà dans `finale-ordinateur` (fusion `098b9a3ea`).
`?sans=detectpc` rend tout le comportement d'avant. Le téléphone et l'app ne sont pas concernés. Rien n'est poussé, `cashcar-v` n'a pas bougé.

## Ce que vit un joueur à sa première visite

| machine | avant | maintenant |
|---|---|---|
| carte récente, écran 144 Hz | le maximum, 72 images/s | pareil : ni mesurée, ni sondée, aucun réglage touché (simulé à 60, 75, 144 et 240 Hz) |
| portable à puce Intel | allégé d'après son nom, puis l'image baisse cran par cran pendant 15 à 30 s | part à la définition que sa puce tient ; sur Jade, une seule correction, à 6,5 s |
| vieux PC (AMD FirePro W4100) | le maximum ; corrigé seulement après deux courses lentes, à la visite suivante | régime LÉGER dès l'arrivée, corrigé en 2 s |
| la même carte sur un écran 4K | 16 images/s pendant 10 s | 49 images/s dès le départ |
| sans carte graphique | 1 image/s, injouable | 1,5 image/s (simulé) : toujours injouable |

## Mesuré : première course, avant et après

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

Sur la puce Intel c'est mieux, pas encore jouable de bout en bout : elle n'a jamais été libre cette nuit. Au banc simulé, sans partage, une puce de cette vitesse est jouable dès la première seconde : 60 images/s sur les nuages, 30 régulières sur Jade.

**La même image au pixel près.** `outils/banc-pc/pixels.cjs` joue la même course dans les deux versions sur une horloge fabriquée (une image toutes les 16,67 ms, hasard semé) et compare la toile aux images 60 et 300. Nuages, `22cc268db` contre `4c940c841` :

| | pixels différents | programmes de la carte graphique |
|---|---|---|
| PC qui tient 60 (nom d'une RTX 4070, 1280×720) | aucun | 204, identiques texte pour texte ; aucune sonde, aucun réglage |
| téléphone (`?tel=1`, 780×1688) | aucun | 100, identiques texte pour texte |

Le dernier changement (`4056cbe93`, le lissage) est venu après cette comparaison. Il n'agit qu'au cran 1 et au-delà, ou quand le joueur choisit HAUTE ; jamais sur le téléphone.

**Sans navigateur** : `node outils/banc-pc/pilote.cjs` joue le vrai code du pilote sur 60 machines simulées (stable, lente, à la limite, pic isolé, compilation, jeu ouvert à côté, onglet caché…), 24 tirages chacune : tout tient.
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
- La puce Intel n'a été mesurée que partagée (47 à 58 % pour d'autres programmes) : à refaire sur un PC au repos.
- Sans carte graphique, l'« après » n'est que simulé.
- Sur un PC saturé, la cadence peut encore passer une fois de 30 à 60 puis revenir à 30 (vu : nuages, FirePro, 17 → 26 s). La définition, elle, n'a pas bougé.
- Processeur 4 fois plus lent : non concluant, la carte était partagée.
- Pourquoi Chrome freine parfois la page à une image par seconde sur la puce Intel : cause non trouvée.

## Pour la session principale

- `code/interface/passe-textes.js` (hors de mes fichiers) : deux lignes pour le mot AUTO. `code/moteur/cadence.js` : cinq lignes ; au départ du Survivant, la condition du Mac et `!pcActif()` sont gardées toutes les deux.
- Jade coûte 2,4 fois les nuages à la carte graphique et 12 à 14 ms de JavaScript par image ; son dôme de ciel est dessiné à pleine définition.
- Idée non faite : rendre plus de pixels que l'écran (suréchantillonnage) quand une carte forte est sur HAUTE. HAUTE y servirait enfin à quelque chose. Il faut une carte forte pour le mesurer.
