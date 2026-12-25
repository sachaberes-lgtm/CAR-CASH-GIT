# LA SESSION FINALE DE L'ORDINATEUR — 25/12/2026

Demande de Sacha : le site magnifique, chaque ordinateur détecté tout seul, un chargement fluide, aucun lag, et les montagnes chinoises (Jade) qui ne clignotent plus.
Tout est réuni sur la branche `finale-ordinateur`. **Rien n'est publié** : la mise en ligne attend l'accord de Sacha.

## Ce qui change pour un joueur sur ordinateur

| Sujet | Avant | Maintenant |
|---|---|---|
| Jade, clignotement | 22 à 38 ‰ de l'image sans lissage | 1,9 ‰ |
| Jade, à-coup quand une montagne se détaille | 262 ms figées | plus aucune tâche longue |
| Jade, image | forêt et horizon mal définis | forêt refaite, air et mer de nuages, orage et nuit lisibles |
| Canyon, coût pour la carte graphique (FirePro W4100) | 44,9 ms par image | 31,1 ms, même image |
| Canyon, roche | parois grises, murs orange unis, tunnels sans matière | roche partout, 11 à 34 % de roche grise → 2 à 4 % |
| Nuages, clignotement | 1,09 ‰, un éclair noir 1,3 fois par seconde | 0,05 ‰, aucun éclair sur 574 images |
| Vieux PC, première course sur Jade | 31 s injouables sur 31 | 1 s sur 31 |
| Vieux PC, écran 4K, nuages | 16 images/s pendant 10 s | 49 dès le départ |
| PC rapide | le maximum | le maximum, identique au pixel près |

Détails : `FINALE-DETECTION-PC.md`, `FINALE-CHARGEMENT.md`, `FINALE-CANYON.md`, `FINALE-AUTRES-CARTES.md`, `FINALE-ETAT.md`.

## À savoir avant de publier

- La branche contient aussi **tout le travail de la session du Mac (v1791 à v1811)** : Survivant, partie, écrans, canyon, grottes, ville, app. Publier l'un publie l'autre.
- Le téléphone garde les réglages du Mac. Sur un défaut commun, l'ordinateur a gardé sa version et le téléphone celle réglée sur l'iPhone.
- `app-ios/www` vient du Mac (v1811) et n'a pas été refait : l'app n'a donc pas ce qui a été ajouté ici. À refaire au Mac avant le prochain envoi (`cd app-ios && npm run sync`).
