# Le son de la vidéo portfolio (charte-son, 6/12/2026)

Tout se règle en images (60 i/s) et en échantillons (48 kHz, 800 par image), comme les réglages communs (`../reglages/`).
Rien ici ne joue de son : tout se calcule hors ligne et s'écrit en WAV (float32).

## Les outils

| fichier | ce qu'il fait |
|---|---|
| `carte-des-temps.cjs` | mesure la grille de chaque boucle du jeu (tempo, phase, mesures, structure), étalonnée et vérifiée → `carte-des-temps.json` |
| `temps.cjs` | lit la carte : `node temps.cjs neon-drive --pose 0 --jusqua 2700` → débuts de mesure en images et en échantillons |
| `extraire-sons.cjs` | sort les sons du jeu propres : `VIDEO_LABO=… node extraire-sons.cjs` → `$VIDEO_LABO/charte-son/sons/banque/*.wav` + `sons.json` |
| `mixer.cjs` | le son d'un chapitre depuis une partition JSON (musique sur la grille, sons, creux, sons des plans du studio) → WAV exact + pistes séparées |
| `masteriser.cjs` | le mixage final à −14 LUFS (préparé, à lancer sur la vidéo finie) : trois versions au même gain, creux pour la voix |
| `wav.cjs` | écrire et lire un WAV float32 |

## La carte des temps

- Le premier temps fort de chaque boucle est son **premier échantillon musical** : `atelier-son/boucles.py` pose la mesure 0 à l'échantillon 0,
  et la mesure du son le confirme (grille à ±2 ms sur 12 boucles sur 13 ; la 13e, nuages-noite, est une boucle à phrases).
- Dans le `.m4a` brut, la musique commence à **0,047891 s** (amorce AAC de 2 112 échantillons à 44,1 kHz). ffmpeg la retire au décodage.
- La mesure : flux spectral (TFD de 2048, pas de 10 ms), autocorrélation pour le tempo, peigne pour la phase. Le retard propre de la
  détection (−30 ms : une attaque est vue dès qu'elle entre dans la fenêtre) est mesuré sur des sons fabriqués à des instants connus, puis retiré.
  La phase est vérifiée à la double-croche, car beaucoup de boucles sont syncopées.
- **Pas de drop dans les boucles** : elles sont normalisées et limitées (±1 dB d'une mesure à l'autre). Un drop se fait au montage, en coupant
  puis en rentrant la boucle sur un début de mesure, ou avec les couches séparées (neon-drive `--c1…c6`, niv-altitude `--c1…c4`).
- Arrondir chaque temps à part : `image = pose + round(k × 3600 / BPM)`.

## Les sons du jeu

`sons-banque.js` contient 237 sons cuits (397 enregistrements avec leurs prises et leurs hauteurs), plus les trois sons de mort en fichiers.
- **Découpe.** Chaque son est décodé par ffmpeg et coupé à sa tête (30 ms − 1,5 ms, la règle de `sfx.js`). L'étalon de la banque, qui vérifie
  que le décodeur n'ajoute pas de retard, a sa crête à 29,92 ms.
- **Format.** Rééchantillonné à 48 kHz, sec (sans la « salle » du jeu).
- **Le manifeste.** `sons.json` donne, pour chaque son, sa phrase du jeu (`dit`), son bus, son niveau dans le jeu et ses prises.

⚠ `fichier.minecraft` (assets/audio/death/minecraft.m4a) : à ne pas mettre dans la vidéo. Son nom laisse penser que c'est le son d'un autre jeu.

**Pas dans la banque** :
- le moteur et la nitro, calculés en direct dans le jeu (la bûche, worklets) : ils seront rendus à part ;
- la pluie ;
- le Doppler d'une voiture qui passe. `frole` est le souffle Doppler du jeu ; le moteur qui passe viendra avec le moteur.

### Quel son pour quelle demande

| demande | sons de la banque (nom `sons.json`) |
|---|---|
| décollage | `decollage` |
| atterrissage / impact au sol | `pose.choc` (2 prises), `pose.nette`, `pose.parfait`, `pose.lourde`, `pose.divin` |
| crash, explosion | `explosion` (2 prises), `explosion.loin`, `cratere`, `impact.immeuble` (choc contre une tour), `fichier.explosion`, `debris.tole` |
| chute dans le vide | `chute` (sifflet + « oh-oh »), `mort.vide` (« piouuu »), `chute.vent` (boucle de vent de chute) |
| vent, souffle en vol | `chute.vent`, `fig.bigair`, `fig.monstre`, `nuage.entre`, `nuage.sort`, `nuage.defonce` |
| whoosh, passage | `frole` (souffle Doppler), `plus.vite`, `ui.volet`, `fig.vrille`, `fig.tonneau`, `fig.salto`, `jeu.palierVitesse` (« le mur d'air qui éclate ») |
| nitro, poussée | `pad`, `turbo.mini`, `turbo.super`, `turbo.ultra`, `nitro.plein`, `nitrooo.palier`, `pwr.n` (en attendant la nitro rendue) |
| ailes | `ailes.xwing`, `ailes.xwingFerme`, `ailes.air`, `ailes.dragon`, `ailes.pigeon` |
| pièces, argent | `piece` (st = la note du combo), `piece.recolte`, `piece.serie`, `riche.piece`, `riche.petit`, `riche.bon`, `riche.gros`, `argent.gros` |
| son d'échec court | `mort.air` (buzzer), `ui.refus`, `tuto.rate`, `aura.perdue`, `mort.enseigne` (néon GAME OVER) |
| ding | `tuto.info`, `nitro.pleine`, `ui.ok`, `fig.palier` |
| tampon | `ui.tampon` (le tampon « À TOI ! »), `ui.mission` (tampon + cloches) |
| son comique | `caisse.atchoum` (éternuement), `pose.contresens` (klaxon faux), `spin.presque` (« wouin-wouin ») |
| tic-tac, deux timbres | `alerte.tic` (bois sec) et `alerte.tac` (plus grave), `arret.tic`, `pwr.bientot` |
| tic de compteur | `ui.compte` (2 prises, la hauteur monte avec st), `ui.cran`, `ui.curseur`, `ui.jauge` |
| apparition d'un fantôme | `fantome.accroche`, `fantome.prise` (st), `respawn` |
| impact grave | `fig.explose`, `combo.sceau` (8 prises), `ui.banniere`, `depart.logo`, `fichier.gong` |
| pop | `riche.bouchon`, `riche.coeur` |
| notes d'une échelle | `piece` / `fig.maillon` / `aura.geste` avec `st` (demi-tons) : une gamme se joue par `st` |
| moteur qui démarre | `ui.jouer`, `garage.lacher`, `caisse.debloquee` |
| tonnerre, espace, portail | `tonnerre`, `espace.ambiance`, `orbite.entre`, `portail`, `raccourci` |

## Le son d'un chapitre (mixer.cjs)

```json
{ "images": 1800, "graine": 1,
  "musique": [{ "boucle": "garage-lofi", "pose": 0, "db": -3, "fonduSortie": 30 }],
  "sons": [{ "son": "piece", "image": 412, "st": 4, "pan": -0.3 }],
  "studio": [{ "plan": "essai-meute-v2", "image": 0 }],
  "creux": [{ "de": 1010, "a": 1053, "db": -12, "rampe": 6 }] }
```

`VIDEO_LABO=… node mixer.cjs partition.json --sortie ch3.wav` → `ch3.wav` (exactement images × 800 échantillons, stéréo, float32), `ch3-musique.wav`, `ch3-sons.wav`.
- Niveau d'un son : son niveau dans le jeu + celui de son bus (ui −5, rec 0, fx +1, amb −4) + `db`.
- Hauteur : `st` en demi-tons. On prend la base la plus proche, puis on change la vitesse, comme le jeu.
- Prises : `"prise": "hasard"` (fixé par la graine) ou un numéro.
- Plans du studio : chaque changement dans `sons.json` pose un son (décollage 1→2, atterrissage 2→1, crash →3, pièce = l'argent qui monte, avec une
  note qui grimpe en combo). Le niveau suit la distance à la caméra, la balance suit la place à l'écran (`images.json`).
  La carte est `CARTE_STUDIO` ; `"carte": {…}` la remplace.
- Contrôlé : la musique sortie est la boucle décodée par ffmpeg à 3·10⁻⁸ près (premier tour). La reprise tombe à la longueur exacte de la boucle
  (fractionnaire), et les creux font exactement leur niveau.

## Le mixage final (masteriser.cjs, préparé)

`node masteriser.cjs <sortie> ch1.wav ch2.wav … [--creux -8] [--creux-images "a-b:db"]`.
1. Il recolle chaque piste à l'échantillon près.
2. Il creuse la musique sous la voix, s'il existe une piste `-voix.wav` (la vidéo n'en a pas pour l'instant), ou aux images données.
3. Il mesure la sonie du complet (EBU R128) et calcule un seul gain pour −14 LUFS, appliqué aux trois versions : complet, sans musique, musique seule.
4. Un limiteur de crête vraie protège −1 dBTP.

Essayé sur deux mixages d'essai : −14,1 LUFS, −1,2 dBTP, confirmé par une mesure séparée. L'AAC 320 k est encodé une seule fois, par
`reglages/assembler.cjs --son <sortie>-complet.wav`.
