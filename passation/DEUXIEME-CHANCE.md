# PASSATION — DEUXIÈME CHANCE (2026-12-10, pour Claude Code)

Apple a bloqué l'envoi App Store de CASH CAR **1.1.0 (134)** : compte développeur **individuel** + une machine à sous simulée (FINAL SPIN : levier, rouleaux, 777, jackpot, lot au hasard). Il faut pouvoir répondre **Jeux d'argent simulés = Aucun**.

Branche de travail : `cursor/deuxieme-chance-c234`, base `fusion-pub-admob-main`. Build iOS : **135** (`CURRENT_PROJECT_VERSION` dans `app-ios/ios/App/App.xcodeproj/project.pbxproj`, Debug et Release). `MARKETING_VERSION` reste **1.1.0**. Cache web : `cashcar-v1630` dans `VERSION PRINCIPALE/sw.js`.

## Ce qui a changé

L'écran de fin n'est plus une machine. `code/economie/final-spin.js` et `code/css/final-spin.css` gardent leurs noms de fichiers (l'assembleur et `#spinM` sont branchés partout) mais le contenu est l'écran **DEUXIÈME CHANCE**.

- Chaque chance (`SAVE.d.spinJ`, 0 à 9, les anciens jetons) vaut **exactement** : une reprise (`SAVE.d.chanceG`, plafond 3) **et** `SPIN.fixe` = **20 000** d'argent du jeu.
- Le montant est écrit sur la carte **avant** le bouton PRENDRE. PRENDRE verse tout d'un coup. CONTINUER ferme. S'il reste une reprise et que la mort peut reprendre, la caisse repart (`chanceCoeur`, comme avant).
- Plus de rouleaux, de levier, de 7, de jackpot, de voiture épique tirée, de départ boosté gagné au hasard, de sons `spin.*`.
- Le ramassage sur la route reste (même rareté, même plafond de 3 par partie). L'objet est un disque rose marqué CHANCE, plus un jeton doré. Le toast dit « CHANCE ×N ».
- La série de sept jours et le défi du jour (éteint, `?defijour=1`) disent CHANCE, plus JETON. Ils écrivent toujours `SAVE.d.spinJ`.
- Une enseigne de ville `CASINO / TOUT OU RIEN` est devenue `PODIUM / PLUS HAUT`. Traverser une pièce géante de Crypto City affiche **EN OR**, plus JACKPOT.
- Le dos de la carte noire des gerbes de pièces n'écrit plus `777`.

## Ce qu'il ne faut pas casser

- **Ne pas renommer** `spinJ`, `chanceG`, `spinBoost` dans la sauvegarde. Les parties déjà jouées s'ouvrent encore. Un `spinBoost` déjà gagné s'applique encore au départ (`spinDepart`). Rien de neuf n'en donne.
- **Ne pas retirer** `spinEpique` / `spinEpiqueOk` / `spinEpiqueMis`. La voiture du 7e jour de la série s'en sert (choisie une fois, gardée, montrée dès le jour 1). Ce n'est pas un lot de machine.
- **Ne pas remettre** de `Math.random` dans le versement de l'écran. `SPIN.lots` n'a plus de probabilité : une seule ligne, lue par `dbgDefisPossibles`.
- `#spinM`, `SPIN.ouvert`, `dbgSpin(n)`, `dbgJeton(d)`, `?spin=0` (dev) restent. Le pilote de qualité attend encore cet écran avant de « payer » la mort (`pilReprisePossible`).
- Les gerbes d'argent (`riche.jackpot`, palier interne `jackpot`) et le son de figure `fig.jackpot` ne sont pas une machine : ce sont des effets de pièces déjà gagnées en conduisant. Les « roulettes » du code sont des roues de caisse. Ne pas les renommer en chasse au mot.

## Fiche App Store

`app-ios/fiche/FICHE-APP-STORE.md` et la ligne du questionnaire dans `passation/regard-apple.md` § 4 :

- Violence cartoon : rare / légère, note attendue **9+** (plus de relèvement à 13+).
- **Jeux d'argent simulés, concours, paris : Aucun.**
- Les notes pour le testeur (bloc `notes-revue`) le disent en anglais. `node app-ios/fiche/verifier-fiche.js` : 13 textes dans les limites.

Dans App Store Connect, sur l'âge : **Simulated Gambling = None**. Ne pas recopier l'ancienne ligne « Rare / peu fréquent — FINAL SPIN ».

## Archiver le build 135 (sur le Mac)

```sh
git fetch origin
git checkout cursor/deuxieme-chance-c234
cd app-ios && npm run sync
```

Puis Xcode › App › General : Version **1.1.0**, Build **135** (déjà dans le projet). Product › Archive, puis envoyer. `www/` est fabriqué par `preparer-www.js` : ne pas l'éditer à la main. `npm run sync` = `node preparer-www.js --jeu-fichier && npx cap sync ios`.

## Vérifié ici / pas vérifié

- `node code/assembler.cjs` : `index.html` recolle les morceaux.
- Syntaxe du grand script : `node --check` OK.
- `verifier-fiche.js` OK.
- `node app-ios/preparer-www.js` a refait `app-ios/www/` (le jeu embarqué). Le script a aussi appliqué ses coupes habituelles : cartes postales de la forêt retirées, `musique-moteur.json` compacté, musique de course figée remise. `npm run sync` sur le Mac refera la même chose et copiera `www/` dans le projet Xcode.
- Les identifiants audio `spin.*` restent dans la banque de sons, jamais joués. Les gerbes `jackpot` internes non plus ne s'affichent pas comme un mot.
- Pas d'archive Xcode sur cette machine (pas de Mac). Pas de partie jouée de bout en bout dans un simulateur iPhone : à faire sur le Mac avant l'envoi (ramasser une CHANCE, mourir, lire la carte, PRENDRE, voir la reprise et le compte).
