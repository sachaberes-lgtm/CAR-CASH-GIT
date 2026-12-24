# LES 3 COFFRES à la place du FINAL SPIN (24/12/2026)

Demande de Sacha : Apple trouve que la roulette fait penser à du jeu d'argent. Le jeton devient une CLÉ, qui ouvre un coffre
parmi 3 voitures de dos (pas stylée, moyenne, stylée). Mêmes lots, mêmes taux, même style. Maquette jouable : `coffres.html` (validée par Sacha).
Choix par défaut, annoncés à Sacha : clé COURONNE, décor GARAGE. S'il en préfère d'autres, ils sont déjà dans la maquette.

## À reprendre de la maquette
- `CLES[0]` (clé, 16 × 16, format de `SPIN_SPR`), `EPIQUE` (remplace le 7), `PIECE` (consolation).
- `CARS` + `dessine(canvas, k, {p, feu, lc})` : voitures 60 × 64, p = ouverture du coffre (0 à 1), feu = feux allumés, lc = couleur du lot.
- `fond()` (décors), `choisit()` (déroulé), `bilan()` (les deux autres coffres), `grandeScene()` (voiture épique).
- Ne pas reprendre : le panneau `#pan`, `E.force`, la recharge à 3 clés quand il n'y en a plus, « NOM DE LA VOITURE ».

## À garder du jeu (`code/economie/final-spin.js`)
- `SPIN.lots` et `SPIN.conso` sans rien changer (taux et montants), `SAVE.d.spinJ` (ne pas renommer : les sauvegardes des joueurs l'utilisent),
  `spinDonne`, `spinFilet`, `spinEpique`, le cœur qui repart tout de suite (`spinCoeurVa`), les bons `chanceG` / `spinBoost`.
- Le lot est écrit dans la sauvegarde AVANT l'animation ou par `spinFilet` : quitter en plein coffre ne doit perdre ni la clé ni le lot.
- `SPIN.ouvert` et les autres noms lus ailleurs : `moteur/pilote-qualite.js`, `missions/aujourdhui.js`, `seconde-chance.js`.
- La vraie photo (`carPhoto`) et le vrai nom de la voiture épique.
- Les sons : la maquette est muette. Pistes : `spin.jeton` (clé), `spin.levier` (CLAC), `spin.arret` (3 coups), `spin.gain`, `spin.piece`, `spin.sept`.

## Règles du tirage
- Les 3 coffres sont tirés AVANT le choix, chacun avec la même table : le choix est réel et les taux ne bougent pas.
- Les deux autres coffres montrent leur vrai contenu. Ne jamais y mettre un gros lot exprès (« presque gagné »).
- Seul le coffre choisi est donné. Le bouton « ? » affiche les chances, calculées depuis `SPIN.lots`.

## Apple : ce qui doit disparaître de l'app
- Rouleaux, levier, ampoules, 777, « presque », et les mots SPIN, JETON SPIN, TIRER, TIRAGE, 777 (français ET anglais, `I18N`).
- Le jeton 3D de la route (`mkJeton`, `SPIN_D.icoDessine`) devient la clé, ainsi que le message de ramassage, la série de 7 jours et le défi du jour.
- Aujourd'hui la clé ne s'achète pas (route, série, défi). À garder ainsi.

## Vérifié sur la maquette (Chrome seulement, pas sur iPhone)
Taux sur 300 000 tirages ; petit sac, cœur, clé et consolation sous taps en rafale ; 8 interruptions en plein déroulé ; voiture épique ;
debout et couché. À refaire dans le jeu, puis sur l'iPhone : mode couché, encoche, « réduire les animations », page quittée en plein coffre.
