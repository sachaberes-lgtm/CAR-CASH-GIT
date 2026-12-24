# Reprendre l'optimisation de CASH CAR (écrit le 24/12/2026)

**Où on en est.** La v1790 est sur `main` et en ligne sur le site. Rien n'est parti chez Apple.
Le détail (mesures, réglages, contrôles) est dans `passation/GRANDE-OPTIMISATION-2026-12-24.md`.

**Dossier de travail** : `~/cash-car/grande-optimisation-multi` (branche `grande-optimisation-multi`, égale à `main`).
Ne pas lancer git dans `~/Documents/GitHub/CAR-CASH-GIT` : ce dossier est dans iCloud et son git est cassé.

## Ce qui est fait

- Survivant : départ étalé (plus long blocage 856 → 140 ms sur le Mac), robots posés sur la route, écrans, anglais, reprises après coupure.
- Trois coffres à la place de la machine à sous ; sons corrigés (mesurés, jamais écoutés à l'oreille).
- Graphismes poussés à coût égal ; canyon sans trous ; ciels, villes et lumières relus sur toutes les cartes.
- Mémoire plate sur 10 parties, 20 sauvegardes abîmées sur 20 récupérées.

## Ce qui reste, dans l'ordre

1. **Mesurer la v1790 sur l'iPhone** (jamais fait). Dernière mesure : 24/12 midi, sur une version plus ancienne, iPhone 13 Pro. 60 images/s en médiane, 3 à 6 images longues
   par course, toutes dans les 2 premières secondes (155 à 420 ms) ; état thermique 1, contre 2 pour la version d'avant.
2. **La chauffe.** Sur le Mac, la course ne demande pas plus de travail qu'avant et les écrans au repos dessinent déjà peu (2 à 15 images/s). La suite ne se juge que sur le téléphone, avec des passages longs.
3. **Le départ, s'il gêne encore sur l'iPhone.** Le reste du blocage est la construction de la route : `newTrackG` (`code/`) est un générateur, il peut donc se couper en tranches.
   La route doit rester identique chez tous les joueurs : contrôler avec `outils/multi/verif-route-vierge.cjs`.
4. **Petits restes** : écran MISSIONS trop à gauche sur très grand écran ; photos des robots parfois absentes au classement final ; ouverture de la série de jours (~280 ms) ; boutique sur ordinateur.
5. **Apple, quand Sacha le demande** : `sh app-ios/archiver.sh` (archive seule, build 151 déjà réglé), puis classification d'âge et réponse au refus (`app-ios/fiche/FICHE-APP-STORE.md`, § 5 et 8).

## Mesurer sur l'iPhone

iPhone branché et déverrouillé, app **CC BANC** seulement (la vraie app contient la sauvegarde de Sacha). L'app d'essai v1790 est déjà fabriquée.

```bash
VS=v1790 outils/banc-iphone-course/serie.sh
```

Résultats dans `~/cash-car/ios-ultime-mesures/course/mes` (ceux du 24/12 sont dans `mes-24-12`, app « avant » = v1780).
Refaire une app après un changement : `outils/banc-iphone-course/fabrique.sh <nom> <dossier du jeu>`.
⚠ `outils/banc-chaleur/essai*.sh` et `serie*.sh` visent la VRAIE app : ne pas les lancer tels quels.

## Mesurer sur le Mac

| Pour | Lancer |
|---|---|
| Coût de chaque écran (avant : `RACINE=<ancien jeu>`) | `Q=carte=ville node outils/banc-chaleur/ecrans.cjs 8 course` |
| Dix parties de suite | `node outils/banc-endurance-solo.cjs 10 14` |
| Mémoire du Survivant | `node outils/multi/banc-memoire-multi.cjs` |
| Départ du Survivant, départ à la nitro | `outils/multi/banc-rivales-etalees.cjs`, `outils/multi/banc-depart-nitro.cjs` |
| Coupures réseau | `node outils/multi/banc-coupures.cjs grille coupe 5` |
| Parois du canyon | `node outils/banc-routes/canyon-final/pilote.mjs outils/banc-routes/canyon-final/lot.mjs graines=1-8` |

## Pièges

- Deux Chrome au plus sur tout le Mac : `~/cash-car/verrou-banc.sh prendre "<qui>"`, puis `rendre-qui "<qui>"`.
- Chrome ne prédit pas l'iPhone pour le démarrage et les shaders : n'annoncer aucun gain sans passage sur le téléphone.
- Branché au Mac, l'iPhone charge et chauffe tout seul : pour juger la chauffe, partir d'un téléphone reposé.
- Comparer deux versions à carte et hasard égaux (`GRAINE`, `Q=carte=…`), sinon l'écart vient du décor.
- `serveur-multi/tests/depart-nitro.cjs` est périmé (règles du 12/12) : son 5/11 n'est pas un défaut.
- Après une modification dans `code/` : `node code/assembler.cjs --depuis-morceaux`, puis `cashcar-vNNN` +1 dans `VERSION PRINCIPALE/sw.js`.
- Pousser sur `main` publie le site tout de suite. Le serveur du Survivant, lui, suit la branche `serveur-public`.
