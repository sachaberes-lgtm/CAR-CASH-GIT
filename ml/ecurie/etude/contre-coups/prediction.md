# Prédiction, écrite avant toute course (30/11/2026, 00 h 11, heure lue à l'horloge du Xeon par `date +%H:%M`)

## La règle (une seule, à deux forces) : « la copie de l'ordre »

Le cerveau voit le volant qu'il tient (`vue.volant` : son propre geste) et garde celui de sa décision précédente. Le cap que ce volant donnera
à la caisse pendant TAU secondes n'est pas encore dans l'état que la main lit (vieux de 0,15 s) : il le retire de la ligne qu'il envoie.
`ligne = ligne du témoin − (0,9 + TAU/2) × vitesse × lacetMax × volant moyen × TAU`, bornée comme `prevoit-*`.
Aucune donnée plus fraîche sur la route (ni écart, ni cap du moment). La main ne change pas (`sorties/fabriquer.txt`).

- `pilotes/copie-15.js` : TAU = 0,15 s ; `pilotes/copie-30.js` : TAU = 0,30 s.

## Ce que `juger.js` applique (aux dossiers `parties/<pilote>/<graine>.json.gz`, 6 graines ou 48)

Contre le témoin (`../echelle-de-bots/handicap-essai/parties/temoin/`), graine par graine, sur les graines communes ; intervalle à 99 % par
2 000 tirages des graines avec remise (générateur fixe).

1. **Travers** : temps au sol en travers aux paliers 4 à 15 (même compte que `../delai-de-la-main/naturel/analyser-naturel.js`).
   « LA RÈGLE RÉDUIT LE TRAVERS » si l'intervalle de la différence est tout entier sous zéro ; « ELLE L'AUGMENTE » s'il est tout entier
   au-dessus ; sinon « rien de net ».
2. **Part des coups contrés au journal des touches** (coup au sol, paliers 4 à 15, suivi d'un coup de l'autre côté parti moins de 0,6 s après
   le relâché, la caisse restée au sol) : « A BOUGÉ » si l'intervalle exclut zéro.
3. **Palier moyen atteint** : « COMPTE » si l'intervalle exclut zéro.
4. **Main humaine** (sans verdict, pour contrôle) : coups par minute de sol, durée médiane d'un coup et écart médian relâché → départ, au
   journal, contre le témoin ; et la même lecture sur le volant lissé contre Sacha.

Avec 6 graines, `juger.js` donne ses chiffres mais **aucun verdict n'est une preuve** : il l'écrit.

## Mes paris pour les 48 graines (le témoin : travers 11,9 %, contrés au journal 24,9 %, palier 6,9)

| pilote | travers | contrés au journal | palier moyen | verdict parié |
|---|---|---|---|---|
| `copie-15` | 10,8 % | 26 % | 7,0 | travers « rien de net » (60 %), « réduit » (30 %), « augmente » (10 %) ; palier « ne compte pas » |
| `copie-30` | 10,0 % | 28 % | 7,0 | travers « réduit » (40 %), « rien de net » (40 %), « augmente » (20 %) ; palier « ne compte pas » |

Pourquoi si peu : la question 1 montre que le contre-coup n'est pas un remède, ni chez Sacha ni chez le témoin, et que l'écart de travers entre
eux est dans toutes les phases, pas seulement après un coup. La règle vise le seul défaut que les questions 1 et 2 désignent chez le témoin
(un contre-coup qui arrive après la glissade, sur un état qui ignore les derniers coups) ; elle ne peut pas toucher le reste de l'écart.
Les parts de contrés : la règle devrait faire repartir la main de l'autre côté plus tôt, donc un peu plus souvent.
