# Chantier « toutes les pistes SURVIVANT » (13/12/2026)

Sacha, après lecture de `passation/PISTES-SURVIVANT.md` : « Fais tout ce que tu as trouvé là, c'est très bien. »
Les numéros (1 à 69, B1 à B15) renvoient à ce fichier. Lis-le en entier avant de commencer.

## Les 4 questions, tranchées par défaut (prudent, réversible ; Sacha peut revenir dessus)
1. **Durées A et S raccourcies**, calées sur ce que les bots peuvent tenir : cible A ≈ 7 min, S ≈ 8-9 min (E, D, C, B inchangées : 4:00, 4:30, 5:00, 6:00).
   Le lot SERVEUR ajuste la table au plus près de ce que couvrent les traces (voir « relais de traces »), en gardant l'ordre croissant E < D < C < B < A < S.
2. **Après ma mort : 5 s de spectateur**, puis le classement (pas de course qui continue jusqu'au bout).
3. **Bélier sur un bot : un seul mortel par attaquant et par course.** Les suivants font seulement vaciller le bot (il ralentit sur sa ligne).
4. **Emotes : oui**, 4 pictos (👋 salut, 😡 grr, 😂 mdr, 🤝 GG).

## Trois lots, trois worktrees, des fichiers séparés
| Lot | Worktree / branche | Fichiers à lui (et à lui seul) |
|---|---|---|
| **SERVEUR** | `~/cash-car/surv-serveur` / `surv-serveur` | `serveur-multi/**` (sauf la partie fruits/pouvoirs de `serveur.cjs` : au lot COURSE), `outils/multi/**` |
| **COURSE** | `~/cash-car/surv-course` / `surv-course` | `code/multi/multi-coeur.js`, `multi-chocs.js`, `multi-pouvoirs.js`, `multi-sons.js`, `multi-trainees.js`, un nouveau `code/multi/multi-emotes.js` ; dans `multi-ecrans.js` : couleurs des pilotes, HUD de course (colonne, fil, vignette), verdict ÉLIMINÉ, spectateur, ABANDON ; la partie fruits de `serveur-multi/serveur.cjs` (fonctions `fruit`, `glisse`, `pare` et leurs réglages) |
| **ÉCRANS** (avant/après) | `~/cash-car/surv-ecrans` / `surv-ecrans` | `code/multi/multi-depart.js`, `multi-depart-sons.js`, `multi-podium.js`, `multi-recompenses.js`, `multi-classes.js`, `multi-ligue.js`, `code/page/ecrans-multi.html` ; dans `multi-ecrans.js` : accueil, recherche, salle privée, écran de fin, jauge, REJOUER ; `code/missions/**` pour les défis Survivant |

`code/css/multi.css` : chaque lot AJOUTE ses règles dans une section à son nom en fin de fichier (`/* ===== LOT COURSE … */`), sans retoucher celles des autres.
Une modification hors de ses fichiers : la plus petite possible, et la signaler dans le compte rendu.

## Répartition des pistes
- **SERVEUR** : 1 (partie serveur : 5 s avant `finir` quand le dernier humain meurt), 2, 3, 4, 9, 10, 11, 12 (partie serveur), 13, 14, 15, 16, 17, 18, 19, 20 (partie serveur), 21, 22 (les bots envoient des emotes), 23, 24 (les bots partent pendant la recherche), 26 (ersatz), 31 (partie serveur), 39, 40, 50/51 (champs `ping` et `enLigne`), B1, B3 (partie serveur), B7, B9 (partie serveur), B12, B13, B15 (serveur et LISEZ-MOI).
- **COURSE** : 5, 6, 7, 8, 22/34 (affichage et boutons), 23 (affichage), 27 à 33, 35 à 38, 41 à 48, B2, B5, B6, B11, B14, B15 (ses fichiers).
- **ÉCRANS** : 1 (partie jeu : texte de fin, « SURVIVANT » seulement si la raison est `survivant`), 12 (partie jeu), 20 (partie jeu), 24 (affichage « X A QUITTÉ »), 49 à 69, B3, B4, B8, B9 (partie jeu), B10, B15 (ses fichiers).
- **Pas faits dans ce chantier** (à dire dans le bilan) : 25 (enregistrer de nouvelles traces : simulation lourde), 26 en vrai (bots pilotés en direct), 69 (classement et saisons : il faut un stockage serveur, Render gratuit n'en a pas).

## Le relais de traces (lot SERVEUR, remède principal à 3, 11, B7, B12)
Une pose de trace est `[zone, distance, x, y, z, qx, qy, qz, qw, vitesse, drapeau, nitro]`. Toutes les traces d'un fichier roulent sur la MÊME piste (même graine).
Quand la trace d'un bot va finir (mort ou fin d'enregistrement) avant l'heure que le serveur a choisie pour sa mort, on enchaîne sur une autre trace de la même zone,
au relevé dont la distance et la vitesse sont les plus proches : le bot continue sans coupure visible. Le serveur décide ainsi seul de l'heure de mort de chaque bot
(couperet, ou chute « naturelle » étalée, jamais deux bots à la même seconde au même endroit). Au-delà de la plus grande distance couverte par les traces, le bot ne peut
plus continuer : il meurt sur la fin réelle d'une trace (chute vue à l'écran).

## Le contrat réseau (ajouts seulement ; `proto` reste 1 ; un vieux jeu ignore les nouveaux champs)
- `chercher{…, graine, court}` (jeu → serveur) : `graine` = nombre entier propre au joueur, gardé dans la sauvegarde (rivaux récurrents, piste 20) ; `court:true` = le joueur
  a déjà fait une course dans cette session (piste 12).
- `salle.joueurs[i]` : + `ping` (ms, faux mais plausible pour un bot, mesuré pour un humain), + `classe` (peut différer de ±1 de celle de la salle pour un bot), + `connecte`.
- `salle.enLigne` : un nombre de pilotes en ligne plausible (varie avec l'heure de Paris), en partie publique.
- `depart{…, decompteMs}` : la durée du décompte de cette course (12 000 par défaut, environ 6 500 si tous les humains de la salle ont envoyé `court`).
  Le jeu (multi-depart.js) cale la présentation et les feux dessus.
- `mort{cause, par}` (jeu → serveur) : `par` = l'id du pilote qui m'a choqué il y a moins de 3 s (s'il y en a un).
- `elimine{id, rang, cause, vivants, par}` : `par` repris de `mort`, ou l'attaquant d'un coup de bélier.
- `emote{k}` (jeu → serveur, 1 toutes les 2 s au plus ; k ∈ `salut`, `grr`, `mdr`, `gg`) → `emote{id, k}` à toute la salle. Les bots en envoient aussi (petite chance, au bon moment).
- `lien{id, ok}` (serveur → salle) : un pilote perd ou retrouve sa connexion (vrai pour un humain, simulé pour un bot).
- `fin{raison, classement}` : inchangé ; `raison` vaut `survivant` seulement si un seul pilote est encore en vie.
- Plus de `bot:true` dans `salle` ni `fin` (piste 19). Le jeu ne doit donc plus s'en servir pour rien d'essentiel (le lot COURSE vérifie).

## Règles du dépôt (rappel)
- Ne committer que ce qui est vérifié : chaque commit part tout seul sur origin (crochet post-commit). Jamais `main`, jamais de force, jamais de commit « WIP ».
- Committer `code/` et `serveur-multi/` ; **ne pas committer `VERSION PRINCIPALE/index.html` ni `sw.js`** (l'intégration réassemble et monte la version une seule fois).
  Pour tester : `node code/assembler.cjs --depuis-morceaux` (puis ne pas indexer index.html).
- Tout le JS du jeu est UNE fonction : des noms nouveaux et distinctifs (préfixe `mu`/`MULTI.`), jamais un `const` qui existe déjà.
- Commentaires en français, sections `/* ===== TITRE (13/12/2026, pistes SURVIVANT : « … ») ===== */`, jamais de `//` en milieu de ligne.
- Ce qui retire de l'image : `ALLEGE` / `TEL_NATIF`, jamais `IS_MOBILE`. Une seule police (Press Start). Rien de penché (tuiles en verre arrondies, lettres d'or).
- Navigateur de test : JAMAIS de son (`sfx`, `mus`, `vox` à false dans `localStorage.cashcarSave` avant tout clic, depuis une page du même serveur, ex. `/sante`).
- Un seul banc Chrome à la fois sur le Mac : `/Users/sachaberes/cash-car/verrou-banc.sh prendre "<nom>"` puis `rendre` dans le MÊME script, < 10 min ; 40 s de pause après
  chaque `rendre` ; tuer seulement le groupe de processus de son propre Chrome ; jamais `pkill -f` large. Ports libres : SERVEUR 8801, COURSE 8802, ÉCRANS 8803.
