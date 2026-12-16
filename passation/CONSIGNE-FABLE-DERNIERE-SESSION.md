# Consigne pour Fable : la dernière session avant l'envoi à Apple (16/12/2026)

Écrite par la session du Mac qui a mesuré v1772 et v1773 sur le vrai iPhone 13 Pro, la nuit du 15 au 16/12.
**C'est la dernière session de travail avant l'envoi de l'app à Apple.** Tout ce qui sort d'ici doit pouvoir partir tel quel. Le Mac ne refera qu'un contrôle court sur l'iPhone avant la fusion sur `main` et la build.

## À lire d'abord

- `passation/MESURES-IPHONE-V1772-V1773-NUIT.md` (branche `origin/mesures-iphone-v1767-soir`) : les mesures de la nuit, avec les tableaux.
- `passation/MESURES-IPHONE-V1767-SOIR.md` (même branche) : les constats du 15/12 au soir.
- Les passages bruts sont dans `passation/mesures-iphone/nuit-16-12/` : `<passage>.txt` pour les lignes `SDEM` de la sonde, `<passage>.resume.txt` pour ton résumé lu par `lire-banc.sh`.

Pour les avoir dans ta branche : `git fetch origin && git merge origin/mesures-iphone-v1767-soir`. Cette branche n'ajoute que des fichiers de `passation/` et `outils/banc-iphone-demarrage/` : aucun conflit avec ton code.

## Ce que l'iPhone a dit de v1773 (le téléphone en charge, thermique 3)

- **Rien n'est pire que v1767.** En relance, les instants gagnent environ une seconde (film 4,2 s, boule 11,4 s, menu 16,5 s), et aucun trou de plus de 250 ms sous le serpent. Ton lecteur, la ligne `programmes` (34 à 44 envoyés) et la page cachée (4 sur 4 vues) marchent.
- **`filmfaimavant=14` ne sert à rien sur l'iPhone** : boule − film = 7,1 s avec, 7,2 s sans, sur la grotte. Laisse-le éteint.
- **Le premier lancement reste à 48 s, et la cause est claire** : les étapes finissent vers 3 s, puis le film attend « lier ». La vitesse de la puce varie de 10 fois selon la chaleur :
  - 0,3 s par programme → tout prêt vers 21 s, film à 21 s (2 passages) ;
  - 1 à 3 s par programme → le plafond joue à 47 s, manquait « lier », film à 48 s (tous les autres, quelle que soit la version).

  Au « prêt » : 34 programmes envoyés à la puce. Par demandeur : menu 11, passes 10, nuages 6, fruits 3, compile 2, dessin 2 (et 53 « caché », en file pour la course).

## Le travail, dans l'ordre (chacun derrière `TEL_NATIF` ou `ALLEGE`, avec son `?sans=`)

### H. Le film part plus tôt au premier lancement (le principal)

But : sur un téléphone chaud (1 à 3 s par programme), **film avant 25 s au lieu de 48 s**, sans gel de plus d'une seconde quand le menu apparaît.

- Ne retenir le film que sur les programmes indispensables à sa **première image**, et à celle du menu qu'il recouvre. Le reste se lie pendant le film, puis sous la boule, qui attend déjà de toute façon.
- Abaisser le plafond qui joue aujourd'hui à 47 s, compté en temps vu.
- À toi de juger lesquels sont indispensables : la liste par demandeur est dans les résumés.
- Au banc, simule la puce lente avec `--lien` : 300, 1000 et 2500 ms par programme, `--cpu 5`, en alternance avec v1773. Garde ce qu'il faut pour ne pas déplacer le coût en gel au menu.

### I. Le filet des 20 s du guichet ne doit plus figer le jeu

Ligne de `rendu/guichet-puce.js` : `if(!ok&&n2-x.t0>20000){guichetForce(x,'plafond 20 s');…}`.

- Il compte le temps réel, page cachée comprise, et force une lecture **synchrone** de `LINK_STATUS`.
- Le 15/12 : app cachée pendant le chargement → 15 s de blocage → contexte 3D perdu.
- Cette nuit, sans rien cacher, la puce lente l'a déclenché à 55 s : `LINK_STATUS` 2 145 ms dans `guichetForce` ← `guichetTic` ← `loop` (passage `v1772-grottefaim1`).
- Il faut qu'il compte le temps vu, et qu'il ne force rien quand la puce avance simplement lentement. Ne garde le filet que pour une vraie panne.

### J. La question « programme prêt ? » qui bloque

`gpp.COMPLETION` dans `guichetTic` a pris **761 ms** au départ d'un Survivant (`v1773-multi-nuages3`, à 46,7 s), et 254 puis 168 ms au menu d'une relance (`v1772-chaud1`). Sur l'iPhone, WebKit semble attendre la puce même pour cette question. Voir s'il faut la poser moins souvent quand la précédente a été lente, ou pas pendant le départ d'une course.

### K. Les photos des bots au retour au menu du Survivant

`carPhoto` → `photoDev` → `checkFramebufferStatus` : **1 261 ms en un appel** (`v1773-multi-nuages2`, 141,9 s), soit 2,4 s de gel au retour au menu. C'était 7,8 s en v1767 (constat 4 du 15/12) : mieux, mais toujours là. Piste : préparer la cible et le programme de `photoDev` avant (pendant le chargement de la course ou sous le podium), ou ne pas prendre ces photos au moment du retour.

### L. (Si le temps le permet) Les voitures des bots plus petites que la mienne

Sacha l'a vu cette nuit sur l'iPhone, en Survivant v1773 : « les voitures ennemies apparaissent beaucoup plus petites que la voiture du joueur ». Rien n'est confirmé.
- Piste : `D.vraie` (`multi/multi-depart.js`) copie les enfants de `carGroup` (`for(const ch of carGroup.children)PV.add(ch.clone(true))`), mais pas son échelle.
- `MULTI.maille`, la silhouette de repli, a sa propre échelle (`k=l/4.7`).
- Vérifie d'abord au banc (même voiture pour le joueur et un bot, côte à côte), puis en v1767. Corrige seulement si c'est sûr et local.

## Les règles de cette dernière session

- **Aucune nouveauté, aucun gros remaniement.** Seulement H à L, chacun petit et coupable par `?sans=`.
- Toujours la `CLAUDE.md` : `node code/assembler.cjs`, `cashcar-vNNN` +1 dans `sw.js`, `garde-allege.sh` qui passe, l'ordinateur au maximum (`ordi-sain` : SAIN). Rien qui retire de l'image sur `IS_MOBILE`.
- Ne touche ni à l'ordre de `CARS`, ni à la sauvegarde, ni à `app-ios/`. Le natif ne change pas : le Mac garde la même coque.
- **Ne pousse pas sur `main`, n'envoie rien aux stores.** Pousse sur `retour-iphone-fable`.

## Ce que tu rends

1. Les commits sur `retour-iphone-fable`, une version par lot (v1774 et suivantes).
2. Dans `passation/RESULTATS-RETOUR-IPHONE.md`, une section par lot : ce qui change, le `?sans=`, les chiffres du banc avant / après, et ce qui n'est pas vérifié.
3. **La liste du contrôle final sur l'iPhone**, courte (le Mac la passera telle quelle sur CC BANC, en alternance avec v1773) :
   - 3 premiers lancements ;
   - 3 relances ;
   - 2 Survivant nuages ;
   - ce qu'on doit y lire pour dire « on envoie ».
4. En tête du compte rendu : **ta recommandation pour l'envoi**, et la liste des `?sans=` à allumer si un lot déçoit sur l'iPhone.
