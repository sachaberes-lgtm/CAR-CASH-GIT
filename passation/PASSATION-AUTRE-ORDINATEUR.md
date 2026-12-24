# CASH CAR : passation pour un autre ordinateur (24/12/2026, soir)

**En bref.** La v1790 est sur `main` et en ligne. Le travail continue sur la branche `session-12h`, pas encore publiée.
Le jeu est stable sur l'iPhone, mais la course y tourne à 30 images par seconde, pas à 60. Le premier défaut à réparer est le canyon.

## Démarrer sur l'autre ordinateur

```bash
git clone https://github.com/sachaberes-lgtm/CAR-CASH-GIT.git cash-car
```

```bash
cd cash-car && git switch session-12h && node code/assembler.cjs --verifier
```

Lire ensuite `CLAUDE.md` (la carte du code), puis `passation/REPRENDRE-OPTIMISATION.md` (les bancs et les pièges).
Pour mesurer sur l'iPhone, il faut un Mac avec Xcode, le téléphone branché, déverrouillé et appairé à ce Mac. Deux choses ne sont PAS dans le dépôt et
restent sur le premier Mac, à copier à la main : `~/cash-car/ios-ultime-mesures/builds/cc-banc.app` (la base que `outils/banc-iphone-course/fabrique.sh` réutilise)
et `~/cash-car/ios-ultime-mesures/course` (les mesures brutes et les apps déjà faites).

## Mesures iPhone

iPhone 13 Pro, app d'essai CC BANC, v1790, le 24/12 de 19 h 06 à 19 h 14, téléphone branché au Mac. Un seul passage par ligne.

| Passage | Boule prête | Pire image en course | Images de plus de 45 ms | Script par tic d'écran | État thermique |
|---|---|---|---|---|---|
| Survivant, ville | 14,3 s | 194 ms | 7 | 2,6 ms | 0 → 0 |
| Survivant, canyon | 10,9 s | 216 ms | 5 | 2,5 ms | 0 → 1 |
| Survivant, espace | 11,0 s | 155 ms | 12 | 2,6 ms | 1 → 1 |
| Solo, ville | 10,9 s | 181 ms | 4 | 2,5 ms | 1 → 1 |
| Solo, canyon | non relevé | 105 ms | 4 | 2,4 ms | 1 → 1 |
| Solo, grotte | pas mesuré : série arrêtée | | | | |

Pire image en course, même téléphone, le même jour :

| Passage | v1780 | Version de midi | v1790 (soir) |
|---|---|---|---|
| Survivant, ville | 382 ms | 420 ms | 194 ms |
| Survivant, canyon | 328 ms | 344 ms | 216 ms |
| Survivant, espace | 514 ms | 289 ms | 155 ms |
| Solo, ville | 97 ms | 358 ms | 181 ms |
| Solo, canyon | 115 ms | 155 ms | 105 ms |

**Ce que ça dit**
- Le gros gel au départ du Survivant a nettement baissé, sur les trois cartes.
- La course est calée à **30 images par seconde**. La sonde affiche 60 parce qu'elle compte les tics de l'écran, mais le jeu vise une image toutes les 33,3 ms.
  C'est un choix du code pour limiter la chauffe (`code/moteur/cadence.js`). Le travail de la puce est de 17 à 18 ms par image (médiane).
- Les 12 à 14 premières secondes du Survivant visent encore 60 : c'est là qu'on peut gagner de la chauffe sans rien perdre à l'image.
- Résolution de la 3D en course : 585 × 1266.

**Ce que ça ne dit pas** : la chauffe d'une longue partie (passages d'une minute, téléphone en charge), ni l'écart exact entre versions (un passage chacune, téléphone plus chaud pour la v1780).

## Le plan, dans l'ordre

1. **Canyon** (demande de Sacha) : tunnel transparent par endroits, texture du tunnel différente de celle des parois, route qui traverse le tunnel, parois qui grisonnent, oiseaux qui entrent dans les parois.
2. **Autres cartes** : nuages, grottes, ville, espace, jade. Les nuages sans fentes et le halo rond sont déjà codés sur `session-12h`, à vérifier en images.
3. **Survivant, bots, économie** : les défauts trouvés à la relecture, ci-dessous.
4. **Tous les écrans, français et anglais**, petits et grands téléphones.
5. **Fluidité et chauffe** : la liste ci-dessous, chaque gain comparé avant / après sur l'iPhone.
6. **Tours complets, contrôles, nouvelle série iPhone**, puis l'accord de Sacha avant de publier.

### Défauts trouvés à la relecture, pas encore corrigés

Trouvés en lisant le code ; aucun n'a encore été reproduit en jeu.

| Défaut | Où (`code/`) |
|---|---|
| Bloquer un pilote masque un innocent dans les salles suivantes | `multi/multi-moderation.js:21, 44, 53` |
| Bloquer un pilote nommé JOUEUR bloque tous les JOUEUR, parfois soi-même | `multi/multi-moderation.js:44, 52` |
| ABANDONNER en vol, avant la première explosion, ne fait rien | `multi/multi-ecrans.js:1187` |
| Place perdue pendant la construction des rivales : grille figée | `multi/multi-coeur.js:437` |
| ANNULER pendant une coupure laisse un pilote fantôme | `multi/multi-coeur.js:363` |
| Cinq textes restent en français dans le jeu en anglais | `multi-moderation.js:20, 74, 85`, `multi-ecrans.js:1210`, `multi-recompenses.js:269` |
| Une course Survivant tuée en arrière-plan entre dans les records du solo | `gameplay/seconde-chance.js:606`, `sauvegarde.js:245` |
| Le ×2 par pub est proposé après un Survivant fini « en solo » | `gameplay/seconde-chance.js:452` |
| Les clés de coffre au-delà de 9 sont perdues sans le dire | `missions/aujourdhui.js:52`, `economie/coffres.js:226` |

### Pistes pour la chauffe, de la plus sûre à la plus longue

| Piste | Où (`code/`) |
|---|---|
| Grille du Survivant à 30 au lieu de 60 | `moteur/cadence.js:425` |
| Rails et néon lointains en version légère tout le temps | `moteur/piste-prebati.js:148` |
| Ne plus écrire puis relire l'image pour rien (`?plus=effacetard`, déjà codé) | `rendu/triptyque-bloom.js:372` |
| Barre de nitro repeinte à 60 pendant le boost | `css/ux-nitro-aura.css:168` |
| Netteté des arêtes : quatre lectures par pixel sur tout l'écran | `rendu/loupe-caisse.js:86` |

## À ne pas faire sans l'accord de Sacha

- Pousser sur `main` : le site est publié tout de suite.
- Envoyer quoi que ce soit à Apple. Les copies du jeu dans `app-ios` sont anciennes et contiennent encore la machine à sous refusée : n'archiver qu'avec `sh app-ios/archiver.sh`, qui les refait.
- Toucher à la vraie app sur son iPhone : sa sauvegarde est dedans. Les mesures passent par CC BANC.
