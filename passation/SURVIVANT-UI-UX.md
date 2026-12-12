# Passation — Survivant, UI / UX (12/12/2026)

Branche : `claude/survivant-ui-ux-66a5e1` (partie de `survivant-da`, poussée sur GitHub, **pas sur main**).
La session d'intégration « DA multijoueur avec Léo » fusionnera cette branche dans `survivant-da`.

## Reprendre sur un autre ordi
```
git fetch origin
git switch claude/survivant-ui-ux-66a5e1
```
Puis dans Claude Code : « lis `passation/SURVIVANT-UI-UX.md` et reprends ».
La maquette : `maquettes/survivant/ui-ux.html` (double-clic, sans son, la police est dedans).

## Où on en est
- **Maquette v1** : refusée par Sacha (trop de boutons penchés, HUD trop gros au milieu, ÉLIMINÉ en bouton rose).
- **Maquette v2** (commit `bbf1f071a`) : refaite d'après ses retours. Sacha a dit « après tu codes », donc on code directement à partir d'elle.
  Elle n'a pas encore été montrée à Sacha.
- **Code : FAIT le 12/12 sur le Mac (v1674)**, d'après la maquette v2 — `code/page/ecrans-multi.html`, `code/css/multi.css`, `code/multi/multi-ecrans.js` :
  tuiles en verre (`.muVerre`), JOUER doré, partie classée = recherche d'une partie (bots ajoutés un par un, puis PARTIE TROUVÉE / préparation / décompte),
  salle privée en feuille (code à 4 cases ; LANCER remplit les places vides), HUD en colonne à gauche à la place de l'aura (aura cachée en course),
  ÉLIMINÉ en belles lettres (`#muVerdict`), ABANDONNER / spectateur / fin / connexion perdue en verre. Crochet : `dbgMultiEcran('muRecherche'|'verdict'|…)`.
  Vérifié dans le navigateur (téléphone debout et couché, ordinateur) : recherche → course à 8, salle privée → LANCER → course, écran de fin.
  PAS vérifié : la course qui roule vraiment (volet navigateur caché, la 3D ne tournait pas) — à essayer sur iPhone.

## Les retours de Sacha (12/12, à respecter)
1. Rien de penché (parallélogrammes = « nul », Léo les trouvait déjà « trop Claude »). Prendre les **tuiles en verre arrondies** de l'accueil
   (`code/css/boutons-flottants.css`, `<style id="tuilesVerre">`) et les **lettres d'or** du JOUER de l'accueil (`.lg.gold`, `code/css/socle-2-menu.css`
   et la grille de cubes de `code/css/garage-accueil.css`).
2. **La partie classée est le mode de base** (classe E, D, C…). On doit croire qu'on rejoint une vraie partie en ligne : un écran
   **« RECHERCHE D'UNE PARTIE »** où les pilotes arrivent un par un. Ce temps sert à tout préparer (bots, piste).
3. **Créer / rejoindre une salle** : possible, mais **discret** (petit bouton SALLE PRIVÉE → feuille avec CRÉER et le code à 4 cases).
4. **HUD plus discret mais très clair** : une colonne **à gauche**, sous les barres du solo, là où était l'aura. Sans plaque, dans l'écriture du HUD
   (lettres en 4 bandes cernées d'encre, `hud-maitrise.css` § 15). Dedans : bombe + compte à rebours du couperet, « n / 8 EN VIE »,
   classement en direct (rang, couleur, pseudo ; moi en rose avec une flèche ; le dernier porte la bombe), éliminations barrées.
5. **ÉLIMINÉ** : de belles lettres « comme TRIPLE MONSTER mais sans le gothique » (écriture du HUD en grand, rose, claque + grésille), place en or, cause en petit.
6. ABANDONNER ? : plaque de verre, boutons droits (CONTINUER or, ABANDONNER rouge).
7. Spectateur, fin, connexion perdue : validés (juste passer au verre, pas de penché).

## Plan du code (fait le 12/12, gardé pour mémoire)
- **Écrans** (`ecrans-multi.html`, `multi.css`) : refaire les panneaux comme la maquette v2. Une classe `.muVerre` sous `#multi` qui recopie la recette
  `tuilesVerre` (elle est limitée à `#mHome.acc2`, donc à recopier, pas à réutiliser). `.lg.gold` est global : réutilisable tel quel.
  ⚠ Piège vu en maquette : un texte découpé dans son fond (`background-clip:text`) ne doit hériter d'**aucun** `text-shadow` (la tuile en pose un) → `text-shadow:none`.
- **Partie classée côté client** (le serveur ne fait pas encore de matchmaking) : JOUER → `MULTI.creer(pseudo, classe)` → écran RECHERCHE ;
  ajouter les bots **un par un** avec des délais au hasard (`MULTI.bot(1)`, comme l'essai en un clic de `multi-ecrans.js`), afficher chaque arrivée,
  puis `MULTI.lancer()` ; la construction de la piste se passe sous « PARTIE TROUVÉE ! / PRÉPARATION DE LA COURSE ». REJOUER relance une recherche.
  Les bots ont déjà de vrais pseudos (vu en test : XX_LEA_, THEFALCON, GREG-PRO…). La classe du joueur : à brancher sur la session RÉCOMPENSES
  (`code/multi/multi-recompenses.js` sur `survivant-recompenses`, pas encore fusionné ici) ; en attendant, `?classe=` ou E.
- **Salle privée** : plus de « + BOT » visible ; à LANCER, les places vides se remplissent de pilotes de la classe.
- **HUD** (`#muCourse`) : colonne à gauche. Distances : les autres = `MULTI.distDe(A)` (`MULTI.autres`), moi = `MULTI._base+MULTI._sMax`
  (voir `MULTI.pose`). Couperet : `E.couperet()` existe déjà. Retirer la pastille du haut (elle chevauche les barres nitro).
  Sur ordinateur, vérifier la place réelle des barres (le HUD est zoomé par `--hudK`).
- Tout reste derrière `MULTI.on` / `#multi` ; ce qui retire de l'image se garde sur `ALLEGE`, jamais `IS_MOBILE`.
- Ensuite : `node code/assembler.cjs`, `cashcar-vNNN` +1 dans `VERSION PRINCIPALE/sw.js`, commit `code/` + index.html ensemble.

## Tester (ce qui a marché sur le Ryzen)
- Serveur de la branche sur un port libre (8787 et 8791 sont pris par d'autres sessions) :
  `PORT=8796 JOURNAL=0 node serveur-multi/serveur.cjs` (si `ws` manque : `npm ci` dans `serveur-multi/`, ou `NODE_PATH` vers un `node_modules` qui l'a).
- URL d'essai : `http://localhost:8796/?essai=1&bots=7&tel=1&lecon=non&intro=0` (course à 8 qui part seule, version téléphone, sans auto-école).
- **Son coupé** : le jeu réécrit `cashcarSave` en quittant la page, donc modifier la clé **depuis une autre page du même serveur**
  (`http://localhost:8796/sante`) : `sfx`, `mus`, `vox` à `false`, puis ouvrir le jeu.

## Ce qui reste ouvert (à demander à Sacha si besoin)
- La maquette v2 n'a pas été regardée par Sacha.
- Le vrai matchmaking entre humains (serveur) : pas fait ; pour l'instant la partie classée = soi + des bots.
