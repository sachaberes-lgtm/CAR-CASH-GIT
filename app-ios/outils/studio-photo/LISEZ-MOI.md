# Le studio photo : les affiches de l'App Store

Fait le 25/12/2026, après le refus par Sacha des premières captures (« pas bien cadrées, elles tournent le dos, une seule voiture, floues »).
Le studio ouvre le vrai jeu dans Chrome, le met en pause, pose les voitures et la caméra, et photographie en 1206 × 2622, la taille de l'emplacement obligatoire d'App Store Connect.

| Affiche | Voiture | Décor | Scène |
|---|---|---|---|
| 1 FONCE DANS LE CIEL | LÉONIE | nuages, soir | `scenes/1-heros.js` (prise A8) |
| 2 8 PILOTES, 1 SURVIVANT | LA SPÉCIALE et 7 autres | canyon, matin | `scenes/2-survivant.js` (B4) |
| 3 DÉCOLLE ET VOLE | LE DRAGON D'OR | Jade | `scenes/3-vol.js` (C9) |
| 4 LA NUIT EST À TOI | LA SYMPHONIE | ville | `scenes/4-ville.js` (D7) |
| 5 PLUS DE 40 VOITURES | SQUALE et 12 autres | Jade | `scenes/5-voitures.js` (K0) |
| 6 PLUS DE 80 PEINTURES | 12 CHARGEUR 69 | nuages, soir | `scenes/6-peintures.js` (Q6) |
| 7 JUSQU'EN ORBITE | L'ICEBERG | orbite, Mars | `scenes/7-orbite.js` (J1) |
| 8 DEUX POUCES, C'EST TOUT | LA SYMPHONIE | Jade, vraie course avec l'interface | `vraies-vues/course.js` |
| 9 TON GARAGE T'ATTEND | LA SYMPHONIE | le vrai garage avec ses boutons | `vraies-vues/garage.js` |

Les 8 et 9 sont de vraies vues du jeu (règle 2.3.3 d'Apple : montrer l'app telle qu'elle est), mises dans un cadre par `titres/cadre.py`, puis titrées par `titres/compose.py`.
Les fabriquer depuis la version de l'APP : le site affiche d'autres noms de voitures.

Les affiches finies sont dans `app-ios/fiche/captures/affiches/fr` et `/en` (hors de git, comme les autres captures).

## S'en resservir

1. `CC_STUDIO` = un dossier de travail contenant `base.js`, `lib.js` et un dossier `out/`.
2. Lancer `studio.mjs` par le pilote des bancs (`outils/banc-routes/canyon-final/pilote.mjs`), port 8799.
3. `sh file.sh 1-heros` prend la scène ; `python3 unit2.py A8` réunit décor, voitures et pochoir.
4. `titres/serie.sh <photos> <sortie> 4` écrit les 14 affiches FR et EN.
5. Fermer : envoyer `FIN` au port 8799.

## Les pièges

- **La loupe du jeu** (`code/rendu/loupe-caisse.js`) rend l'image en 804 × 1748 puis l'agrandit : floue. `LOUPE.force=0; loupeToile(renderer,false)` avant `applyDPR()`. Contrôler avec `drawingBufferWidth`, pas avec `canvas.width`, que la loupe intercepte.
- **Les ombres en dents de scie** : carte d'ombre en 4096, et jeter l'ancienne (`sun.shadow.map`).
- **La planète tourne** d'un chargement à l'autre : prendre plusieurs angles d'un coup.
- Pas de voiture dont la calandre rappelle une vraie marque dans les affiches.
- Retouches faites à la main : les hachures de l'ombre (affiche 6) et une tache en haut du ciel (affiche 5).
