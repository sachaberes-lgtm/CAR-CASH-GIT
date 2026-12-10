---
title: Deuxième Chance - passation Claude
tags: [cash-car, app-store, passation]
aliases: [DEUXIEME-CHANCE, FINAL SPIN]
---

# Deuxième Chance — passation pour Claude Code

Retour : [[Accueil]] · Jeu : [[Cash Car]] · Dossier : [[00 Cash Car - Accueil]] · Décisions : [[12 Journal des decisions]]

*10/12/2026. À déposer dans le vault `Bureau\SECOND CERVEAU` (voir [[Carte de l'ordinateur]]). Le même texte est dans le dépôt, `passation/DEUXIEME-CHANCE.md`.*

**Ligne à ajouter sous Projets, dans [[Accueil]] :**

- [[Deuxième Chance - passation Claude]] : Apple a refusé le build 134 (machine à sous). Le build 135 est prêt à archiver.

## Pourquoi

Apple a bloqué l'envoi App Store de CASH CAR **1.1.0 (134)** : compte développeur **individuel** et une machine à sous simulée (FINAL SPIN : levier, rouleaux, 777, jackpot, lot au hasard). Il faut pouvoir répondre **Jeux d'argent simulés = Aucun**.

Le vault dit le jeu **en ligne le 7 décembre** ([[Journal d'activité oct-déc 2026]], [[Audit du vault 2026-12-10]] point 8). Ça peut rester vrai pour une version déjà publiée. **Ce refus concerne le binaire 134**, pas forcément l'app déjà en ligne. Ne pas écrire « le jeu a été retiré » tant que Sacha ne l'a pas confirmé. Les achats réels restent non vérifiés de bout en bout ([[13 Questions ouvertes]]).

Pull request : https://github.com/sachaberes-lgtm/CAR-CASH-GIT/pull/4  
Branche `cursor/deuxieme-chance-c234`, base `fusion-pub-admob-main`.  
Build iOS **135**. Version marketing **1.1.0**. Cache web `cashcar-v1630`.

## Ce qui a changé

L'écran de fin n'est plus une machine. `code/economie/final-spin.js` et `code/css/final-spin.css` gardent leurs noms (l'assembleur et `#spinM` sont branchés partout). Le contenu est l'écran **DEUXIÈME CHANCE**.

- Chaque chance (`SAVE.d.spinJ`, 0 à 9, les anciens jetons) vaut **exactement** une reprise (`SAVE.d.chanceG`, plafond 3) **et** `SPIN.fixe` = **20 000** d'argent du jeu.
- Le montant est écrit sur la carte **avant** PRENDRE. PRENDRE verse tout d'un coup. CONTINUER ferme. S'il reste une reprise et que la mort peut reprendre, la caisse repart (`chanceCoeur`).
- Plus de rouleaux, de levier, de 7, de jackpot, de voiture épique tirée à la machine, de départ boosté gagné au hasard, de sons `spin.*` joués à l'écran.
- Le ramassage sur la route reste (même rareté, plafond de 3 par partie). L'objet est un disque rose marqué CHANCE. Le toast dit « CHANCE ×N ».
- La série de sept jours et le défi du jour (éteint, `?defijour=1`) disent CHANCE. Ils écrivent toujours `SAVE.d.spinJ`.
- L'enseigne `CASINO / TOUT OU RIEN` est devenue `PODIUM / PLUS HAUT`. Traverser une pièce géante affiche **EN OR**.
- Le dos de la carte noire des gerbes n'écrit plus `777`.
- Fiche : `app-ios/fiche/FICHE-APP-STORE.md`. Questionnaire : `passation/regard-apple.md` § 4. **Simulated Gambling = None.** La violence cartoon reste rare / légère, note attendue **9+**.

## Ce qu'il ne faut pas casser

- Ne pas renommer `spinJ`, `chanceG`, `spinBoost`. Les sauvegardes déjà jouées s'ouvrent encore. Un `spinBoost` déjà gagné s'applique encore au départ. Rien de neuf n'en donne.
- Ne pas retirer `spinEpique` / `spinEpiqueOk` / `spinEpiqueMis`. La voiture du 7e jour s'en sert (choisie une fois, gardée, montrée dès le jour 1). Ce n'est pas un lot de machine.
- Ne pas remettre de hasard dans le versement de l'écran. `SPIN.lots` n'a plus de probabilité.
- `#spinM`, `SPIN.ouvert`, `dbgSpin(n)`, `dbgJeton(d)`, `?spin=0` (dev) restent. Le pilote de qualité attend encore cet écran avant de payer la mort.
- Les gerbes d'argent (palier interne `jackpot`, son `fig.jackpot`) et les « roulettes » du code (roues de caisse, figures) ne sont pas une machine. Ne pas les renommer en chasse au mot.
- Les identifiants audio `spin.*` restent dans la banque, jamais joués.

## Méthode (vault)

D'après [[Sessions Claude - bilan]] : réponses en français, ne rien fusionner dans `main` tant que Sacha n'a pas testé sur iPhone, ne pousser sur `main` / Vercel que sur son « oui ».

## Archiver le 135 (sur le Mac)

Le jeu de travail est `Bureau\CAR CASH` ([[Carte de l'ordinateur]]).

```sh
git fetch origin
git checkout cursor/deuxieme-chance-c234
cd app-ios && npm run sync
```

Xcode : Version **1.1.0**, Build **135**, Product › Archive. `www/` se refait par `preparer-www.js`. Ne pas l'éditer à la main.

Avant l'envoi : ramasser une CHANCE, mourir, lire la carte, PRENDRE, voir la reprise et le compte.

## Vérifié le 10/12, pas sur iPhone

- `node code/assembler.cjs --verifier` : index.html et les morceaux d'accord.
- Syntaxe du grand script : `node --check` OK.
- `node app-ios/fiche/verifier-fiche.js` : 13 textes dans les limites.
- `node app-ios/preparer-www.js` a refait `app-ios/www/` (coupes habituelles : cartes postales de la forêt, json de musique compacté, musique de course figée remise).
- Pas d'archive Xcode ici. Pas de partie jouée dans le simulateur.
