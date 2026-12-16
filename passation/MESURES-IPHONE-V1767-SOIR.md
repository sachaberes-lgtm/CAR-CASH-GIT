# v1767 sur le vrai iPhone, le soir du 15/12/2026 (app de mesure CC BANC)

À lire après `RESULTATS-FABLE.md` (partie 3, les essais iPhone) et `RETOUR-IPHONE-V1767.md` (la passation de l'autre session pour les lots A à F).
iPhone 13 Pro, **thermique 2 au départ de chaque passage**, économie d'énergie coupée, branché. App de mesure CC BANC, jamais la vraie app.
La coque native est celle de v1767 (**le Swift compile**, filet du serpent à 120 s). Le jeu est l'édition App Store, et les mises à jour en direct sont coupées (`--maj http://127.0.0.1:1/`).
Mesures brutes : `passation/mesures-iphone/soir-15-12/`. Scripts : `outils/banc-iphone-demarrage/outils-soir-15-12/` (lecture : `python3 tableau.py fichiers…`).
Arrêté avant la fin à la demande de Sacha (fin de session). **Pas fait** : la série v1769 (les lots B et C de Fable), dont l'app était prête, et 2 reprises v1767 (premier lancement, relancé).

## Passages écartés
Entre 18 h 47 et 20 h 05, la plupart des passages n'ont jamais lancé le film : Sacha quittait l'app au début, et une autre session lançait la vraie app sur le même téléphone. La page cachée laisse le signe « étapes 1 » pendant 30 s, puis « PLAFOND 30 s, manque « etapes » ». v1759 et v1767 sont touchés de la même façon. Ces passages ne sont pas gardés, sauf un (voir constat 1).

## Les chiffres (secondes depuis l'ouverture ; pire gel en ms)

| Passage | Film | Boule | Menu | Pire gel serpent | film | menu | Pire appel WebGL | Coupure |
|---|---|---|---|---|---|---|---|---|
| v1759 premier lancement | 43,8 | 63,6 | 97,4 | 12 775 | 1 418 | 20 032 | 7 509 | 0 |
| v1767 premier lancement (3 passages) | 48,0 · 48,1 · 48,2 | 55,1 · 55,4 · 55,2 | 60,8 · 60,3 · 60,6 | 9 726 · 10 087 · 5 082 | 724 · 391 · 232 | 892 · 337 · 388 | 2 336 (2D) · 2 376 (2D) · 101 | 0 |
| v1759 relancé | 31,1 | 51,3 | 57,3 | 9 063 | 588 | 1 154 | 4 141 | 0 |
| v1767 relancé (2 passages) | 17,3 · 48,0 | 24,5 · 55,1 | 29,6 · — | 602 · 8 664 | — · 255 | 868 · — | 0 · 243 | 0 |
| v1759 Survivant nuages | 32,0 | 42,5 | 47,4 | 8 984 | 2 726 | **17 715** | 7 244 | 0 |
| v1767 Survivant nuages | 4,7 | 11,8 | 17,0 | 592 | — | voir dessous | 1 165 | 0 |
| v1767 Survivant ville | 13,2 | 20,3 | 25,4 | 643 | — | 326 | 151 | 0 |

**Ce qui tient sur l'iPhone**
- Aucune coupure de la 3D quand la page reste visible, et plus aucun appel WebGL de plusieurs secondes (v1759 ce soir : jusqu'à 7,5 s).
- Les gels au menu : 0,3 à 0,9 s, contre 20 s pour v1759.
- Le film : 35 à 38 images par seconde au premier lancement, et 60 quand le cache est chaud.

**Ce qui ne tient pas**
- La boule arrive vers 55 s au premier lancement : pas mieux que v1759 (63,6 s ce soir).
- Le relancé est instable : 17 s, puis 48 s au passage suivant.

**Le Survivant (v1767, nuages / ville)**
- Ouverture et salle : pire gel 0,7 / 0,6 s (v1759 ce soir : 17,7 s ; le 14/12 : 13 à 39 s).
- « chargé » en 3,4 s / 10,0 s.
- Départ : `départ N1 K8 · clé iPhone14,2|B0E0T2M` : le lot 7 marche comme prévu à thermique 2.
- 8 premières secondes de course : pire gel 1,7 / 0,85 s.
- Reste de la course : pire gel 0,9 / 0,1 s ; nuages à 29,6 images par seconde.

## Trois constats pour Fable (aucun n'est corrigé ; tous sont encore dans v1769)

1. **Page cachée → la 3D coupée par le guichet lui-même.** Passage `v1767-froid-cache-coupure.txt`, 18 h 47 : la page est passée en arrière-plan vers 29 s, et la puce a cessé de compiler.
   - `guichetVeille` réveille le guichet toutes les 40 ms, même caché.
   - Le plafond de 20 s (`guichet-puce.js`, `n2-x.t0>20000`) compte donc le temps passé caché.
   - `guichetForce` a lu `LINK_STATUS` à 83,8 s : **15 001 ms bloquées, Context Lost**.

   C'est sans doute aussi le « premier lancement qui n'a rien donné » de `RETOUR-IPHONE-V1767.md`. À corriger : pas de question ni de lecture forcée tant que `document.hidden` est vrai, et un plafond qui ne compte que le temps visible. C'est le lot E.
2. **Le plus gros gel du premier lancement : un seul `putImageData` de 2,3 s.** La sonde, élargie ce soir aux appels 2D de plus de 60 ms avec leur pile, le nomme : `2d.putImageData 96x48` ← `feuPixPas` ← `buildGarageRoom` ← `openGarage` ← `garAccueil` ← `mGo`, vers 4,4 s. Il prend 2 336 et 2 376 ms, au cœur d'un trou de 9,7 à 10,1 s.
   - La toile du feu a pourtant `willReadFrequently` au téléphone (lot 5) : sur l'iPhone, ça ne suffit pas.
   - Le lot B découpe l'atelier en tranches, mais pas cet appel unique. Le banc PC ralenti ne peut pas le voir.
   - Pistes : ne pas poser le feu avant que l'atelier soit à l'écran, ou le dessiner autrement (une texture de données, sans toile 2D).
   - Autre appel 2D repéré : `getImageData 64x256` dans `flou2dRepli`, 0,2 à 0,4 s dès la lecture du script.
3. **Le trou « JS image loop » de 3,5 à 3,8 s vers 19 s** (dont 54 `texImage2D` pour 0,9 s) se reproduit à chaque premier lancement : c'est celui de `RETOUR-IPHONE-V1767.md`, le lot B le vise.
4. **Après la course du Survivant (nuages), le retour au menu fige jusqu'à 7,8 s** (37,9 s de trous en 36 s). Coupables : `carPhoto` → `photoDev` → `checkFramebufferStatus` (1 165, 828, 460 ms) et `readPixels` (308 ms). Ce sont les photos des bots, repoussées par le lot 6 « jusqu'à l'écran de fin », qui tombent toutes au même moment. Elles devraient passer par le guichet et attendre le repos, une à la fois. Pas vu en ville (326 ms).

## Ce que le Mac reste à faire
**Fait la nuit suivante (16/12, 0 h 24 à 2 h 40)** : v1772 et v1773 contre v1767, voir `passation/MESURES-IPHONE-V1772-V1773-NUIT.md`. Restent le téléphone reposé et le contrôle à l'œil.
- La série v1769 (ou la version finale du lot F) : premier lancement × 2, relancé × 2, Survivant nuages. Même téléphone, en alternance avec v1767. L'app de mesure se refait avec `outils-soir-15-12/fabrique.sh`, la sonde 2D comprise.
- Si possible, un téléphone reposé (`th 0` ou `1`) : tout ce soir était à thermique 2.
- Avant chaque série : **personne d'autre sur le téléphone**, et l'écran allumé. Un passage sans « boule prête » est à refaire.
