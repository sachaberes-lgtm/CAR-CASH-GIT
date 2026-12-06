# Le film de travail (charte-son, 6/12/2026)

Demande de la chef pour le bilan du matin de Sacha : les 5 minutes de la vidéo, chapitres 1 → 7, faites du meilleur matériau qui existe à
l'heure où on le lance, et refaites quand de nouveaux plans sont tournés (9 h, 11 h).

```bash
VIDEO_LABO=<labo> node film-de-travail/film-de-travail.cjs --version 2
```

Sorties dans `$VIDEO_LABO/film-de-travail/` :
- `film-de-travail-vN.mp4` ;
- `film-de-travail-vN-planche.jpg`, une image toutes les 5 s ;
- `00-TABLEAU-vN.md`, qui dit seconde par seconde ce qui est du vrai jeu filmé et ce qui est encore de la maquette ;
- `film-de-travail-vN.json`, avec le journal et les mesures du son.

Les morceaux et les WAV se font dans le dossier de travail (`--travail`, par défaut dans le dossier temporaire du système), hors du labo et du
dépôt. À la fin, une fois le film copié dans le labo et comparé octet par octet, tout le dossier de travail est vidé, intermédiaires des
pages compris (consigne de la chef). `--garder-pages` garde les intermédiaires des pages, `--garder` ne jette rien.
Dans le labo, on garde la v1 jusqu'au bilan du matin, puis seulement les deux dernières versions.

## La table : `montage.json`

- **Chapitres et morceaux.** Chaque chapitre est découpé en morceaux, comptés en images du chapitre, de 0 à `images`, sans trou ni
  chevauchement. Le script s'arrête s'il en trouve un.
- **`quoi`.** `"jeu"` veut dire du vrai jeu filmé : un essai déjà tourné. `"maquette"` veut dire l'animatique du chapitre, avec le bandeau
  MAQUETTE.
- **Source d'un morceau.**
  - `"video"` : un MP4 du labo. `depuis` est l'image de la source qui tombe au début du morceau. Une source en 720p est agrandie.
  - `"html"` : une animatique en page (`pages`), relue image par image. La page vient du labo (`labo`) ou du worktree d'une branche de chapitre
    (`branche` + `chemin`, trouvé par `git worktree list`).
- **Ce que fait chaque page.** `pret` est l'expression qui dit qu'elle est chargée. `image` est l'expression qui dessine l'image `F` et la
  rend en JPEG.
- **Le son.**
  - `musique` : les boucles du jeu sur leur grille. `pose`, `de` et `a` sont en images du chapitre (voir `son/temps.cjs`).
  - `pistes` : un WAV tout fait. `pistesVideo` : le son d'un MP4.
  - `impacts` : les chocs. Chacun reçoit 0,5 s à −40 dB avant lui (`son/mixer.cjs`, « silences ») ; le master contrôle −35 LUFS ou moins.

Pour mettre un nouvel essai tourné dans le film, on coupe le morceau de maquette autour de lui et on ajoute un morceau `"jeu"` à sa place.

## Comment c'est fait

1. **Les morceaux en MP4.** On ne passe PAS par le navigateur : ffmpeg rejoue les réglages communs de `reglages/reglages.json` à
   l'identique, plus `setsar=0` et `-chroma_sample_location unspecified`.
   - Sans ces deux options, une source agrandie ou un JPEG changent la description du flux (avcC), et l'assembleur refuse le morceau.
   - Les essais déjà encodés par l'encodeur commun restent en YUV, sans aucune conversion de couleur.
2. **Les pages.** Chrome tourne sans fenêtre et muet, avec le réseau extérieur coupé (`--host-resolver-rules`).
   - Le film de travail est en **priorité 3** (consigne de la chef du 6/12). Il tient au plus UNE place du banc et ne rend que la sienne,
     repérée par son pid. `verrou-banc.sh rendre` libère la plus ancienne place, qui peut être celle d'un autre.
   - Il ne prend pas de place quand le tournage qui tient `verrou-tournage` n'en a pas.
   - Toutes les 60 images, il regarde si un tournage attend. Si oui, il ferme Chrome, rend sa place et reprend plus tard à la même image.
   - La place est rendue même si le processus est tué.
   - Il ne prend jamais le verrou de tournage.
   - Les images JPEG passent en BT.709, plage limitée.
   - Une page relue est gardée en intermédiaire (`<morceau>-page.mp4`, CRF 8, sans bandeau). Le morceau final, avec le bandeau, en est
     encodé par ffmpeg seul : changer le bandeau ou la nature d'un morceau ne redemande pas de place au banc.
   - Le bandeau est `banniere.html` : MAQUETTE en p 4, lavande, coin bas-droit, SOUS la ligne de base commune des textes (984), posé à 55 %.
     À la v1, en p 6 sur la ligne 984, il chevauchait les longues phrases du bas.
3. **Le son.** Une seule partition pour tout le film → `son/mixer.cjs` → `son/masteriser.cjs` (−14 LUFS, −1 dBTP).
4. **L'assemblage.** `reglages/assembler.cjs` vérifie chaque morceau, colle la vidéo sans la réencoder et pose le master en AAC 320 k.
5. **La planche et le tableau.**

Le mode `--essai 20` encode 20 images par morceau dans `<travail>/essai`, sans son ni assemblage, et vérifie chaque morceau. Il sert à
contrôler une page avant le rendu complet.
