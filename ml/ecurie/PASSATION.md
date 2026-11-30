# Passation — l'écurie des bots, le 30/11/2026 à 16 h 59

À lire en premier par la session qui reprend. Une page, tenue à jour ; tout ce qui précède (du 24/11 au 30/11 à 15 h, 69 000 caractères) est
rangé tel quel dans `passation-archives/PASSATION-du-24-au-30-11.md`. Heures de Paris, lues à l'horloge.

## 1. Le but, dans les mots de Sacha

- Des bots pour le matchmaking : « un niveau de bot par palier de moteur », qui « ne meurt pas ou presque pas » à ce palier, et qui doivent
  « avoir l'air humain », « pas de reflexes surhumains ».
- À part, un **expert** qui peut avoir l'air d'un robot, « le plus impressionnant possible », presque immortel au palier 30.
- Depuis le 30/11 : « on s'en fou si les bot jouent pas exactement comme moi tant qu'il font des figure dans les air et prennent des racourcis ».
  Ses deux idées : le bot « qui s'ennuie » et sort exprès pour faire des figures ; garder pleine la barre de flow.
- Ses questions du 30/11, qui servent de critère : un débutant au palier 5 mis avec des bots de niveau 3 à 8 doit-il voir que ce sont des bots ?
  un joueur de niveau 26 à 30 ? ont-ils l'air aussi confiants que lui (passer entre les immeubles, figures, bumps, deux minutes en frénésie) ?

## 2. Où on en est (les chiffres, pas les intentions)

**Le contrôle surprise du 30/11** (`controles/2026-11-30-controle-surprise.md`, demandé par Sacha, écrit par une autre session) : comptes et
accords en ordre, mais **aucun bot livré en sept jours**, 17 dossiers d'étude et 35 « rien de net », un Ryzen dont la note récompensait encore la
ressemblance, un expert laissé de côté. Le cap a changé ce jour-là : **livrer une échelle avant toute étude nouvelle**.

**L'échelle, version 0** (`node ml/ecurie/echelle.js` → `ECHELLE.md`, `echelle.json`) : sept pilotes déjà écrits, les mêmes 48 graines pour tous,
mesurés comme les joueurs. Niveau = meilleur palier sur 20 parties (deux lots).

| barreau | main humaine ? | niveau | palier médian | figures en l'air / min | raccourcis / min |
|---|---|---|---|---|---|
| main lente | oui | 10 et 11 | 5 | 0,56 | 0,61 |
| témoin (c0025, le bot officiel) | oui | 13 et 17 | 6 | 0,81 | 0,75 |
| champion du Ryzen (f2eca54e) | oui | 17 et 16 | 7 | 0,51 | 0,75 |
| flèche tenue (`sans-coups`) | oui | 19 et 20 | 9 | 0,85 | 0,82 |
| réaction divisée par deux | limite | 21 et 21 | 9 | 0,85 | 0,90 |
| aucune réaction | non | 23 et 18 | 10 | 0,62 | 0,85 |
| pilote d'élite (main de machine) | non : l'expert | 30 et 30 | 25 | 0,46 | 0,96 |
| **Sacha** (16 parties au clavier) | | record 28 | 12 | 2,94 | 3,40 |

Ce qui manque : **rien sous le niveau 10** (le débutant), **rien d'humain au-dessus de 21**, et **l'audace** : tous les bots font trois à six fois
moins de figures en l'air et quatre fois moins de raccourcis que Sacha. Les bumps, eux, sont au niveau des joueurs. La frénésie n'est enregistrée
nulle part (ni chez les bots, ni chez les joueurs).

**Le bot qui sort exprès** (`etude/figures-et-raccourcis/pilotes/voltige-3.js`) : 1,66 figure en l'air par minute contre 0,74 au témoin, pour 0,85
palier de moins (144 graines). Cause trouvée par l'agent « vols annoncés » : chaque appui sur NITRO pendant un vol l'allonge de 0,4 s et le rayon
des yeux annonce le vol sans figure (`ml/bot/yeux.js` l. 874 et 878). Sa règle de marge d'air est **écartée** (`etude/vols-annonces/LISEZ-MOI.md`).

**L'expert** : la main de machine vit 36 s en moyenne au palier 30 (1,67 mort par minute), meurt à l'entrée de la grotte (« la mine »), au canyon
et en ville ; 17 courses naturelles sur 48 atteignent le palier 30, la meilleure tient 465 s. Rien n'a été tenté depuis le 29/11 à 8 h 36.

**La note du Ryzen est changée** (Sacha, 30/11 : « Oui, change-la ») : palier + 1,5 × figures en l'air par minute + 1,5 × raccourcis par minute,
plafonnés au niveau de Sacha ; la ressemblance ne compte plus ; un champion ne doit toujours pas perdre de palier de façon mesurable.
`ml/evolution/notes/LIVRAISON-NOTE-SPECTACLE.md`. **Poussée le 30/11 à 16 h 59**, les 26 fichiers de tests de la sélection passent ; elle arrive sur le Ryzen par sa prochaine fusion.

## 3. Ce qui tourne

- **Sur le Xeon : rien de la session.** Un vieux `node projection.js` du 25/11 tourne encore (port 3161) : il n'est pas à cette session, ne pas
  l'arrêter sans le dire à Sacha.
- **Sur le Ryzen : la sélection, mise à jour n° 2 faite par Sacha le 30/11 à 13 h 47** (fusion `5ace5c479` de `a96ba7d39`). Vu dans son envoi de
  16 h 00 : nouvelle époque `bb3e37855092` depuis la génération 76, les 26 pilotes en v:4, le champion `f2eca54ee99c` **a gardé son titre** à la
  revalidation (dF + 1,10 ± 1,07 sur 24 graines), coffre + 1,48 palier, génération 78 en cours, aucune alerte. Il tourne encore avec **l'ancienne
  note** (palier − 4 × écart). Lire son état : `git fetch origin evolution-ryzen` puis
  `git show origin/evolution-ryzen:ml/evolution/etat/resume.txt`.

## 4. Ce qui attend Sacha

1. **Faire arriver la nouvelle note sur le Ryzen** (une fusion de cinq minutes, aucune course rejouée). Les gestes sont les siens, avec son
   assistant sur le Ryzen : arrêter (`arreter.cmd`) ; `git fetch origin` ; `git merge --no-edit origin/bots-ecurie` ; lancer (`lancer.cmd`) ;
   vérifier que `sortie.log` dit « nouvelle epoque de notes … (les courses restent valables) » et que `node ml\evolution\etat.js` montre
   « fig. x/min, racc. y/min » sur les lignes Champion et Temoin. La fusion passe sans conflit (essayée à 16 h 59 contre son envoi de 16 h 00).
   Pas de copie de sauvegarde à refaire : cette fois rien n'est réécrit dans les pilotes. Après elle, chaque génération envoyée porte les figures
   et les raccourcis de chaque pilote vivant. (La mise à jour n° 2 du 30/11, elle, est faite : `etude/mise-a-jour-2-ryzen/LISEZ-MOI.md`.)
2. **Enregistrer la frénésie** : l'enregistreur du jeu ne note ni la barre de flow ni la frénésie. C'est un changement dans `code/`, donc son
   accord. Sans cela, « deux minutes en frénésie » ne se compare pas à lui.
3. **Six parties d'un vrai débutant** : sans elles, sa question sur le joueur de palier 5 reste sans preuve.
4. Les décisions plus anciennes : § 5 de `etude/echelle-de-bots/NUIT-DU-28-AU-29.md` (la barre de « ne meurt presque pas », la mine au palier 30),
   le nom de l'école dans deux fichiers du dépôt public, les exports de Léo.

## 5. La suite, dans l'ordre (ce que je ferais en reprenant)

1. **Suivre le Ryzen une fois la note arrivée** : le résumé et `generations.jsonl` portent maintenant figures et raccourcis par pilote. Revoir le taux
   de 1,5 au bout de deux jours, sur ce qu'il produit (`config.json`, bloc `note.spectacle` : aucune course rejouée).
2. **Les barreaux sous le niveau 10** : des mains plus faibles (réaction plus lente, fautes) fabriquées comme `handicap-essai/fabriquer.js`,
   jouées sur les 48 graines communes (i = 0 à 47), ajoutées à la table `BARREAUX` de `echelle.js`. Un barreau tous les trois niveaux de 3 à 21.
3. **La frénésie des bots** : les yeux exposent `v.flow` et `v.flowNiveau` (4 = frénésie) ; un compteur dans le pilote suffit (le contrôle l'a
   fait sur 4 courses). L'ajouter à l'échelle.
4. **L'expert** : avant tout réglage, une recherche sans jeton d'une heure : existe-t-il une trajectoire qui passe « la mine » au palier 30 ?
   Si aucune, c'est une décision de jeu, pour Sacha. Sinon, une sélection à part (main de machine, départ au palier 30, notée en secondes de vie).
5. **Les yeux** : le rayon qui annonce un vol sans figure. Y toucher change `ml/bot/yeux.js` : **prévenir Sacha avant**, et le champion du Ryzen
   est à re-noter (nouvelle époque de courses).
6. **Pas d'étude payée de plus.** Il reste 52,79 sur 200 sur la clé (147,21 dépensés, comptés en dollars) : les garder pour un agent qui écrit
   un pilote jugé sur 96 graines neuves au moins. Un agent payé ne se lance qu'après le oui de Sacha, agent par agent.

## 6. Les règles et les pièges

- **Le jeu ne change pas** : rien dans `code/` ni `VERSION PRINCIPALE/`. Le dépôt est **public** : aucune clé, aucune adresse, aucun nom de PC,
  aucun détail privé ; « le Xeon » et « le Ryzen ». La clé d'API n'est jamais affichée ni écrite.
- Les graines naturelles (6 000 000 + 37 × i) : i = 0 à 191 sont jouées. Le prochain lot neuf : i = 192 à 239.
- Trois courses à la fois (le contrôle a relevé 12 à la fois sur 8 cœurs). Un pari écrit et commité avant de jouer ; un recomptage par un second
  chemin avant de ranger le travail d'un agent.
- « Figures payées » mélange les bumps et les figures en l'air : compter l'événement `fig` (ou `mesures.figures`) à part.
- Les vidéos (`portfolio/outils/video-neurones/LISEZ-MOI.md`) : **un tournage à la fois** (deux onglets partagent la sauvegarde du jeu et rendent
  des films faux) ; on ne garde un film que si l'écart maximal est de 0 m ; jamais de son ; une course longue se coupe avec `coupeLeger`.
- Un script plein de guillemets s'écrit avec l'outil d'écriture, pas dans une ligne de commande. `require('ml/bot/etalon.js')` relance l'outil
  de l'étalon et réécrit `ml/bot/results/etalon.json` : ne pas le charger pour lire une liste.
- Toute heure écrite est lue à l'horloge (`date +%H:%M`).

## 7. Où sont les pièces

| quoi | où |
|---|---|
| le plan et ses étapes | `PLAN.md`, `ETAPES.md` (étape D : l'échelle) |
| le journal pour le jury | `portfolio/journal/LISEZ-MOI.md` (chapitres du 30/11 : `_matin`, `_midi`) |
| l'échelle | `echelle.js`, `echelle.json`, `ECHELLE.md`, `echelle/` |
| les études du 30/11 | `etude/figures-et-raccourcis/`, `etude/vols-annonces/`, `etude/mise-a-jour-2-ryzen/`, `etude/note-spectacle/` |
| la sélection du Ryzen | `ml/evolution/` (`note.js`, `config.json`, `notes/LIVRAISON-*.md`) |
| les dépenses | `ml/labo/journal/depenses.jsonl` ; lanceur d'agent : `agent-api.js` |
| les vidéos | dossier Vidéos du Xeon, `CASH-CAR\` (19 fichiers, hors dépôt, sans copie ailleurs) |

Restes sans gravité relevés par le contrôle : trois copies de travail qui ne servent plus (`CASH-CAR-evolution-essai`, `CASH-CAR-bots-banc`,
`CASH-CAR-genes-v4`), un dossier parasite `C:\c`, 4 Go de fichiers temporaires, un fichier non rangé (`ml/bot/results/note-essai-main-allege-t120-parties.json`).
Rien n'est supprimé sans l'accord de Sacha.
