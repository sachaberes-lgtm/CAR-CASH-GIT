# Relecture adverse : « un niveau par palier moteur » (28/11/2026, au soir)

Relecteur sans écran. Tout est recompté avec mes propres scripts (`relecteur/`), à partir des sorties brutes (`sorties/*.json`), pas de
`courses.jsonl` ni d'`analyser.js`. J'ai joué 4 courses, une à la fois (`relecteur/*.json`), hors de `courses.jsonl` : le lot ne les voit pas.
Aucun commit, aucun fichier touché hors de ce dossier.

## Verdict en bref

| point | verdict |
|---|---|
| Prédiction écrite avant | **oui**, 5 s avant la première course de témoin ; seuils (0,4-2,5 ; 26-162 s ; 6 courses) présents |
| Horloge | **juste au sens annoncé**, vérifiée course par course ; mais elle ne contrôle rien jusqu'au palier 13 (et rien vers le bas) |
| Témoin palier 7 | passe (78,2 s, recompté) ; ne voit qu'une erreur d'un facteur 3 ou plus |
| Témoin palier 10 | passe à la lettre (1,95, recompté) ; mais l'intervalle annoncé est trop étroit, et les données penchent pour un facteur 2 de trop |
| Référence humaine | **juste**, retrouvée au chiffre près par une autre méthode |
| Lot | **prêt**, avec un angle mort : paliers 1 et 3 (descente) jamais essayés par l'auteur |
| Hors du dossier | rien |

## 1. La prédiction

`prediction.md` a été modifié pour la dernière fois à 19:45:25 (UTC) ; la première course de témoin part à 19:45:30 (`sorties/courses-lancees.log`).
`puissance.js` est daté de 19:44:52. Les seuils des deux témoins et le minimum de 6 courses y sont. Deux courses de mise au point (palier 30,
graines 7000000 et 7000043) ont précédé, avec une version d'`epreuve.js` antérieure (le fichier est daté de 19:44:36). J'ai rejoué 7000043 au
palier 30 avec l'instrument final : course identique (horloge 81,05 s, 12,08 s tenues, cause « tour », même empreinte). L'essai court était
prévu sur i = 0 à 3 ; il a été étendu à i = 0 à 7 après les témoins. Il n'est soumis à aucune règle : sans conséquence.

## 2. L'horloge

Code du jeu : `vPalier(t)` (`code/gameplay/camera.js:296`) prend le palier t + 2 ; l'instrument compare à `vPalier(N−1)`, et le palier N est
`engTier = N−1` : c'est cohérent. La vitesse comparée est `|vA| × SPD`, sans le ×2 du pouvoir. Course par course (`relecteur/recompte.js`),
pour les 29 épreuves imposées :

- à l'instant où l'horloge part : caisse au sol (29 sur 29), palier relu = N (29 sur 29), route bâtie au palier N (29 sur 29), vitesse ≥ seuil
  (29 sur 29 ; deux courses du palier 10 juste au-dessus : 123,4 et 123,6 pour 123,0) ;
- aux paliers 5, 7 et 10 (19 épreuves) l'horloge part **à l'image d'entrée** : la caisse arrive à 119-156 m/s, au-dessus du seuil. Au palier 13,
  trois fois sur cinq aussi. **Jusqu'au palier 13, la correction de l'horloge ne change donc rien** ; seul le « palier tenu » change.
  Le compte rendu le dit (« rien de visible ») ;
- palier relu après l'horloge = N dans tous les relevés ; aucune remise du palier ;
- **courses où l'horloge ne part jamais** : une seule, 7000215 au palier 30 (morte en vol 7,7 s après l'entrée). L'analyse la compte comme une
  « mort pendant la montée » (1 sur 5), à part ; elle n'est pas jetée. Une course qui arriverait au bout du temps sans horloge serait marquée
  invalide et sortirait des deux comptes : aucune ici ;
- au palier 30, après l'horloge, la caisse est surtout **en vol** (43 à 96 % des relevés). La phrase « au sol, 0,63 à 0,69 × `vPalier` »
  repose sur 1 à 13 relevés par course et oublie la 4e course (1,16). Corrigé dans le compte rendu ;
- **vers le bas (paliers 1 et 3 du lot)** : non essayé par l'auteur. J'ai joué 7000172 et 7000043 au palier 1 et 7000129 au palier 3 :
  le palier tient, l'horloge part à l'entrée, la caisse entre à 1,5 à 1,7 × `vPalier`. Le seuil n'a pas de borne haute : « installé » n'y est
  pas contrôlé. Au palier 1, 7000172 quitte la route 0,5 s après l'entrée et meurt en vol (11,8 s tenues) ; 7000043 tient 54,7 s en roulant
  à 0,9-1,7 × `vPalier`. Au palier 3, 7000129 tient 185,6 s à 1,0-1,7 × `vPalier`. Effet de la descente ou hasard : non tranché.

## 3. Les témoins

Recompté depuis les sorties brutes : imposé 10 : 8 épreuves, 500,9 s, 8 morts, **62,6 s** ; naturel 10 : 12 courses, 384,8 s, 12 morts,
**32,1 s** ; rapport **1,953** ; mon bootstrap 1,02 à 3,36 (le leur : 0,99 à 3,32). Palier 7 : 6 épreuves, 469,3 s, **78,2 s**. Les chiffres sont justes.

Ce qui ne l'est pas :
- **« Le témoin exclut un facteur 3,3 ou plus »** : trop fort. Un bootstrap sur 8 et 12 courses est trop étroit. Avec des vies exponentielles,
  l'intervalle exact du rapport va de **0,81 à 5,1**. Les vies lues sont moins dispersées qu'une loi exponentielle, donc la vérité est entre
  les deux ; un facteur 3 à 5 n'est pas exclu.
- **Le sens de l'écart** : test de permutation sur les 20 vies, p ≈ 0,025 (un côté) ; Mann-Whitney U = 66 sur 96. Sous l'hypothèse « rapport 1 »,
  lire 1,95 ou plus arrive 6,7 % des fois (vies exponentielles). Le témoin passe la règle écrite avant, mais **le résultat le plus probable est que
  l'imposé au palier 10 vit environ deux fois plus longtemps que le naturel**. Le compte rendu disait « possible, non tranché » : corrigé.
  Les causes possibles (route bâtie pour un palier plus bas chez le naturel, nuit, palier qui continue de monter) restent non départagées.
- **Ce que chaque témoin sait voir** (`relecteur/puissance-relue.js`, refait à part) : grand saut (8 contre 12) : passe 95 % des fois si
  l'instrument est juste, 70 % pour un facteur 2, 36 % pour un facteur 3, 17 % pour un facteur 4. Petit saut (6 courses contre 65 s tenus pour
  exacts) : 96 % si juste, 65 à 76 % pour un facteur 2, 28 à 38 % pour un facteur 3 ; en plus, sa référence (65 s) vient d'une autre étude,
  avec son propre intervalle (52 à 82 s). **Ni l'un ni l'autre ne voit un facteur 2.**
- **Le témoin naturel** : les 12 graines se retrouvent exactement par la règle écrite (une sur trois des courses du témoin finissant au palier
  10 ou plus, par graine). « Empreintes identiques au banc 12 sur 12 » est **faux** : 7 sur 12. Les 5 autres ont pris une seconde chance au
  banc (refusée ici) ; leur première cause de mort est la même 5 fois sur 5. Le déterminisme tient, la phrase était fausse.

## 4. La référence humaine

Fichiers de Sacha vérifiés : les 3 des 23-24/11 (pas celui de Léo, `…-24-11-05`) et les 2 du 28/11. Recompté par `relecteur/humain-relu.js` avec
`partiesJoueurs` et `palierDe`, mais une autre façon de traiter la seconde chance (palier à la mort − 1, pièces au seuil, comme
`code/gameplay/seconde-chance.js` avec `CHANCE.moteurPerte = 1`) : 22 morceaux lus, 3 doublons, 2 recollés, 1 écarté, **16 parties, 49,05 min,
18 morts dont 2 rattrapées** ; pièces recomptées = pièces finales 16 sur 16 (chez l'auteur, 2 de ces 16 étaient vraies par construction).
Le tableau par tranche est retrouvé **au chiffre près** (0,09 ; 0,37 ; 0,25 ; 0,19 ; 0,75 ; 0,85 ; 0,67 morts/min ; 16, 15, 11, 9, 8, 5, 2 parties).
Le temps passé à chaque palier vient bien des événements `piece` (cumulés, `palierDe`). Toutes les parties finissent par une mort, toujours au
palier le plus haut atteint : ce n'est pas un biais du compte (temps exposé ÷ morts à chaque palier), mais les tranches hautes reposent sur 2 à
5 parties et 3 à 4 morts.

## 5. `jouer.js --lot` et `analyser.js`

- Lot : paliers 1, 3, 5, 7, 9, 11, 13, 16, 19, 22, 26, 30 ; graines 7000000 + 43 × i, i = 0 à 15 ; `spawnSync`, une course à la fois ; reprise par
  (bras, graine) dans `courses.jsonl` ; écritures : `courses.jsonl` et `sorties/` seulement (lu dans le code ; `git status` le confirme après
  45 + 4 courses). **Compte réel** : 32 lignes déjà faites (paliers 5, 7, 13, 30, pas « 24 aux paliers 5, 7, 30 »), 37 déduites, **123 à jouer**.
- Durée : l'auteur a eu 0,67 s de calcul par seconde de jeu ; mes 3 courses aux paliers 1 et 3 : 0,51 à 0,70. Aux bas paliers les courses
  sont longues (274 s de jeu au palier 3). 3 à 5 heures est plausible ; le pire (123 courses à 480 s de jeu) dépasserait 10 heures.
- Pas de délai maximal par course : une course bloquée bloquerait le lot (sans dommage : la reprise repart).
- `analyser.js` : essayé dans `relecteur/essai-analyse/` sur 0 ligne, sans fichier, 3 lignes et 30 lignes : il marche, et dit « non concluant »
  quand un bras a moins de 6 courses.

## 6. Ce qui tombe

1. « Empreintes identiques 12 sur 12 » → 7 sur 12.
2. « Le témoin exclut un facteur 3,3 » → rien n'exclut un facteur 3 à 5.
3. « Que l'imposé surestime : possible, non tranché » → c'est le résultat le plus probable (facteur 2 environ, p ≈ 0,025).
4. « Au sol 0,63 à 0,69 × `vPalier` au palier 30 » → 0,62 à 1,16, sur 1 à 13 relevés ; la caisse y est surtout en vol.
5. « Graines i = 0 à 7 sauf 6 » → i = 6 est là (déduite).
6. « 24 lignes déjà faites aux paliers 5, 7, 30 » → 32 lignes, paliers 5, 7, 13, 30.
7. « 20 épreuves : palier 4 ×10, 5 ×9, 6 ×1 » → ce sont 8 graines distinctes (4 pour 4, 5 pour 3, 6 pour 1).
8. Manque : les paliers 1 et 3 du lot sont une descente jamais essayée ; ajouté au § 6 du compte rendu.

Tout le reste est retrouvé : vies, intervalles de chaque bras, morts par minute, montées, palier tenu, référence humaine.

## Les fichiers du relecteur

`relecteur/recompte.js` (le recompte course par course), `relecteur/puissance-relue.js`, `relecteur/humain-relu.js`, `relecteur/essai-analyse/`
(une copie d'`analyser.js` sur des lots tronqués), les 4 courses jouées (`impose-1-7000172`, `impose-1-7000043`, `impose-3-7000129`,
`impose-30-7000043-rejouee`, avec leurs `err-*.txt`), `LISEZ-MOI-avant-relecture.md` (le compte rendu tel que l'auteur l'avait laissé).
