# La livraison « note spectacle » (30/11/2026, la session principale)

## 1. Ce qui change, en mots simples

La note qui décide qui reste et qui est sacré sur le Ryzen ne récompense plus la ressemblance à la conduite de Sacha. Elle récompense
**le palier, les figures en l'air et les raccourcis**.

- Sacha, 30/11 à 0 h 25 : « on s'en fou si les bot jouent pas exactement comme moi tant qu'il font des figure dans les air et prennent des
  racourcis ».
- Le contrôle surprise du 30/11 (`ml/ecurie/controles/2026-11-30-controle-surprise.md`) : le Ryzen sélectionnait encore sur la ressemblance.
- Sacha, 30/11 vers 15 h, à la question « je change la note du Ryzen pour qu'elle récompense le palier, les figures et les raccourcis, et plus
  la ressemblance à ta conduite ? » : « Oui, change-la ».

| | avant | maintenant |
|---|---|---|
| la note F | palier − 4 × écart à la foule des joueurs | palier + 1,5 × figures en l'air par minute + 1,5 × raccourcis par minute |
| les plafonds | | 3 figures et 3,5 raccourcis par minute (le niveau de Sacha : au-delà, plus rien n'est payé) |
| le sacre, garde-fou (b) | ne pas perdre de palier de façon mesurable | **inchangé** |
| le sacre, garde-fou (c) | ne pas s'éloigner des joueurs | supprimé (tenu pour vrai) |

L'écart à la foule (E) reste calculé et affiché, pour information. La main des pilotes ne change pas : elle garde les délais d'un joueur au
clavier (ce n'est pas la note qui les tient, c'est le profil de la main, que la sélection ne touche pas).

## 2. Pourquoi ces chiffres

- **1,5 point par figure en l'air par minute, 1,5 par raccourci par minute.** Le seul échange mesuré ici : le bot qui sort exprès
  (`voltige-3`) gagne 0,9 figure en l'air par minute et perd 0,85 palier (144 graines). À 1 point par figure, cet échange vaudrait zéro et
  la sélection n'aurait aucune raison d'aller vers les figures ; à 1,5 il vaut + 0,3 à + 0,4 ; à 3 il écraserait le palier. Aller du bot
  actuel (0,8 et 0,8) au niveau de Sacha (2,9 et 3,4) vaudrait environ 7 points, autant que tout l'écart de palier de l'échelle.
- **Les plafonds** empêchent une sélection de fabriquer un bot qui ne fait que des figures : au niveau de Sacha, la note ne paie plus.
- **Les rythmes sont comptés sur toutes les minutes jouées** (figures comptées, divisées par les minutes), pas en moyenne des parties : une
  partie de 60 s avec une figure ne pèse pas plus qu'une autre.
- **Le garde-fou (b) reste.** Sacha veut aussi des bots qui « ne meurent pas ou presque pas » à leur palier : un pilote ne devient pas champion
  s'il perd du palier de façon mesurable, même avec plus de figures. C'est mon choix ; il se règle dans `config.json` (`validation.seuilB`)
  sans rejouer une course.

Ce sont des taux de change choisis, pas mesurés : ils sont dans `config.json` (bloc `note.spectacle`) et se changent sans rejouer de course.

## 3. Ce qui a été vérifié ici

| contrôle | résultat | commande (racine du dépôt) |
|---|---|---|
| avec les réglages d'avant, `note.js` rend la note d'avant | les 16 tests d'avant passent sans y toucher (ils reçoivent poidsEcart 4, sans spectacle) | `node ml/evolution/tests/note.test.js` |
| la note spectacle : réponses connues | 4 tests neufs : rythmes sur les minutes, plafonds, F = palier + S, sacre avec figures, refus d'une perte de palier | le même |
| aucune course n'est rejouée | les réglages de la note sont dans le bloc `note` de `config.json` : `courses.js` (`epoque`) en fait l'empreinte `noteCfg`, qui n'entre pas dans l'époque des courses ; `evoluer.js` écrit alors « nouvelle epoque de notes … (les courses restent valables) ». `note.js` n'est dans aucune empreinte. | lecture de `ml/evolution/courses.js` l. 25-47 et `evoluer.js` l. 561-575 |
| les figures et raccourcis sont déjà dans chaque course | `enfant.js` garde `ressemblance.mesuresPartie` par course : `figures` (figures lancées en vol, par minute) et `raccourcis` (vols posés qui gagnent 60 m, par minute) | lecture de `ml/evolution/enfant.js` l. 61 et `ml/bot/ressemblance.js` l. 54 |
| la note sur des pilotes connus | voir § 4 | `node ml/ecurie/etude/note-spectacle/classement.js` |
| tous les tests de la sélection | voir § 5 | `node ml/evolution/tests/<nom>.test.js` |

## 4. Ce que la nouvelle note classe devant, sur des pilotes connus

Courses naturelles du Xeon mises au format des lignes de la sélection (`ml/ecurie/etude/note-spectacle/sorties/classement.txt`).

| pilote (48 graines) | palier | figures en l'air / min | raccourcis / min | note d'avant | note spectacle |
|---|---|---|---|---|---|
| flèche tenue (`sans-coups`) | 10,16 | 0,84 | 0,82 | 8,14 | 12,66 |
| champion du Ryzen | 7,91 | 0,52 | 0,76 | 5,05 | 9,84 |
| témoin | 7,04 | 0,82 | 0,79 | 4,32 | 9,46 |
| main lente | 5,44 | 0,58 | 0,59 | 2,70 | 7,20 |

L'ordre ne change pas, mais l'avance du champion du Ryzen sur le témoin fond de 0,73 à 0,38 : il a gagné un palier et perdu des figures.

| pilote (144 graines) | palier | figures en l'air / min | note d'avant | note spectacle |
|---|---|---|---|---|
| le bot qui sort exprès (`voltige-3`) | 6,27 | 1,65 | 3,77 (derrière) | 9,82 (devant) |
| témoin | 7,06 | 0,76 | 4,21 | 9,43 |

Avec la note d'avant, le bot qui sort exprès était derrière le témoin ; avec la nouvelle il passe devant, de peu (+ 0,32 ± 0,34 au sacre).
**Il ne serait pas sacré** : son avance n'atteint pas deux erreurs-types, et il perd du palier (− 0,85 ± 0,25, garde-fou (b)). La note paie
donc les figures, sans couronner un pilote qui les paie d'un palier.

## 5. Les tests

Les 26 fichiers de `ml/evolution/tests/` passent avec la nouvelle note (30/11, de 15 h 27 à 16 h 57 sur le Xeon) : `carte-et-declic` 33/33,
`commun` 16/16, `compteurs` 6/6, `courses` 11/11 (911 s), `evoluer` « TOUT PASSE » (1 487 s, de vraies courses), `generation` 16/16,
`genes-muets` 6/6, `genes-v4` 19/19, `genome` 14/14, `gestes` 10/10, `graines` 13/13, `greffes` 71/71, `identite` 9/9, `integration` 29/29,
`lanceurs` 76/76, `machine` 45/45, `machine-relecture` 19/19, `mesure-tau` 75/75, `node-epoque` 14/14, `note` 20/20, `portage` 11/11,
`relecture-traces` 95/95, `robustesse` 8/8, `tableau` 72/72, `traces` 87/87, `validation-sequentielle` 25/25.

Trois tests ont été retouchés, et pourquoi :

- `note.test.js` : ses 16 tests d'avant reçoivent maintenant les réglages d'avant (poidsEcart 4, sans spectacle) et vérifient que `note.js` rend
  toujours la note d'avant ; 4 tests neufs (§ 8) éprouvent la note du dépôt.
- `commun.test.js` : il vérifiait que la surcouche d'essai hérite `poidsEcart` de `config.json` ; la valeur héritée est maintenant 0.
- `validation-sequentielle.test.js` : ses scénarios (un champion à 1,4 écart-type de la foule, figures comprises) étaient réglés pour la note
  d'avant ; avec la nouvelle, la validation s'arrêtait au premier regard et 5 contrôles de la reprise après coupure ne prouvaient plus rien. Ce
  fichier éprouve la mécanique du sacre, pas la formule : on lui rend la note pour laquelle ses scénarios sont écrits (`cfgDans`).

L'époque des courses ne bouge pas (`ad6cc000299a` avant et après sur le Xeon), l'époque des notes change : vérifié en calculant `courses.epoque`
avec le réglage d'avant puis celui du dépôt. Le résumé (`etat.js`) affiche « fig. x/min, racc. y/min » à la place de l'écart E.

## 6. Sur le Ryzen

Rien de spécial : cette livraison arrive par la même fusion que la mise à jour n° 2 (`LIVRAISON-GENES-V4.md` § 4), ou par une fusion de plus si
la n° 2 est déjà faite (arrêter, `git fetch origin`, `git merge --no-edit origin/bots-ecurie`, lancer).

- Avec la mise à jour n° 2 : une seule nouvelle époque de courses, comme prévu ; les notes sont calculées d'emblée avec la nouvelle formule.
- Après la mise à jour n° 2 : `sortie.log` dit « nouvelle epoque de notes : … (les courses restent valables) » ; aucune course n'est rejouée.
- `node ml\evolution\etat.js` : les lignes Champion, Meneur et Temoin portent en plus « figures x/min, raccourcis y/min ».
- Le champion `f2eca54e` garde son titre tant qu'un meneur ne le bat pas avec la nouvelle note ; les notes de tous changent d'un coup (environ
  + 5 points : la ressemblance ne retire plus rien et le spectacle ajoute), c'est attendu.

## 7. Ce que cela ne dit pas

- Que la sélection **trouvera** des pilotes à figures : aucun essai de sélection n'a tourné avec cette note. Elle dit seulement ce qui est payé.
- Que 1,5 est le bon taux : c'est un choix, à revoir sur ce que le Ryzen produit en deux jours (les rythmes sont maintenant dans son résumé).
- La frénésie et la barre de flow ne sont pas dans la note : aucune course ne les enregistre (il faudrait rejouer, donc une époque de courses).
- Les bumps ne sont pas payés : les bots en font déjà autant que les joueurs.
