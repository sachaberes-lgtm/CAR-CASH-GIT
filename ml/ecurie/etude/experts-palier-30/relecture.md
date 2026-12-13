# Relecture adverse de l'épreuve « c0025 au palier 30 » (28/11/2026)

Relecteur sans écran. Recompte indépendant : `relecteur/recompter.js` (sortie : `relecteur/recompte.json`), qui relit les sorties brutes sans
rien reprendre d'`analyser.js` et refait la validité à partir des journaux. 6 courses rejouées, une à la fois (`relecteur/`) : 1 rejeu pour le
déterminisme, 5 courses naturelles comme contre-épreuve. Aucun commit, rien d'écrit hors de ce dossier.

## 1. La prédiction était-elle écrite avant ?

Oui. Le journal de l'agent montre `prediction.md` écrit à 18:14:21 (UTC), retouché à 18:14:40 (une phrase sur la vitesse du moteur, chiffres de
code, aucun résultat), et la première course d'épreuve lancée à 18:14:41 (`sorties/courses-lancees.log`). Le fichier n'a plus bougé ensuite.
`epreuve.js` n'a plus bougé depuis 19:07:47 (heure locale), avant la mise au point n° 4. La référence naturelle (`reference-naturelle.json`) date
d'avant. La prédiction contient les 4 courses de mise au point, annoncées comme telles, et aucun résultat d'épreuve.

## 2. L'instrument pose-t-il vraiment un palier 30 ?

**Ce qui est bien posé et bien lu dans les journaux** (les 10 courses, et les 23 autres courses imposées) :
- `engTier` = 29 et `coinsGot` = 4 385 juste après l'appel (`imposition.apres`), jamais redescendus : minimum relu 29 sur toutes les lectures
  (journal toutes les 2 s, anneau des 3 dernières secondes, image de la mort).
- Ce qui est lu en continu suit à l'instant : vitesse de pointe du moteur relue 159,6 m/s, échelle des virages `lvPiste` 4,4, réserve maximale 3,6.
- La route suivante est bâtie APRÈS l'imposition, y compris dans les 4 courses « tardives » (portail passé en vol) : au moment de l'appel la
  longueur `L` est encore celle de l'ancienne route et `PORTV.att` = 1 ; la construction part une ou deux images plus tard. `DUREE_NOTE[1].eng` = 29
  dix fois sur dix, et la courbure mesurée sur la piste est 1,85 à 4,5 fois plus large qu'au palier 7 (médiane 2,45).
- Le temps compté part de la première image sur la route neuve (0,05 à 0,5 s après l'appel). Aucune mort entre l'appel et l'entrée.
- Route d'avance coupée (`prebati` faux, relu dans `constantes`) : pas de route bâtie d'avance à l'ancien palier.
- Largeur de route : `LARGEUR = [2.0]` (`code/maps/continuite.js:225`), 56 m quel que soit le portail : rien à poser.
- Le passage de palier par `addCoins` ne change aucun état de conduite (`code/economie/achat-carte-moteur.js:236`) : l'absence de « scène » ne
  manque pas.

**Ce que l'instrument n'a pas posé** :
1. **La vitesse (le défaut principal).** Le jeu dessine la route du palier 30 pour une vitesse réelle de `vPalier × élan` = 438,9 × 1 ≈ 440 m/s
   (`code/gameplay/camera.js:296`, `code/gameplay/route-sans-haut.js:100`). La caisse y entre à 80-207 m/s (18 à 47 %) et meurt en accélérant
   (vitesse au sol médiane 271 m/s). Au palier 7 imposé, la route vise ≈ 178 m/s et la caisse entre à 80-139 m/s (45 à 78 %). L'auteur le dit
   (n° 8 de sa liste, « Ce que cela ne dit pas ») mais n'avait pas chiffré la vitesse de dessin, et sa conclusion « plus dur d'un facteur 5 »
   ne tenait pas compte de ce décalage.
2. **L'élan accumulé et le FLOW** (`momT`, `FLOW.lv`, `code/moteur/boucle-2-conduite.js:37` à `42`) : ceux de la course au portail (FLOW 0 à 2).
   Absent de la liste fermée.
3. **La réserve de nitro** dans les 4 courses tardives sur 10 : le portail l'a remplie au plein de l'ancien moteur (≈ 2,1) avant l'appel ; elle
   se recharge ensuite lentement. Sans effet visible (vie moyenne 15,5 s en tardif, 14,1 s sinon), mais absent de la liste.
4. **Le compteur de portails** (densité des pièces, tirage des cartes, `visF` du filet de la ville) : vu par l'auteur, testé sur 3 courses seulement.

## 3. Le recompte

| affirmation | auteur | relecteur | verdict |
|---|---|---|---|
| palier 7 : lancées / valides | 13 / 10 | 13 / 10 (3 mortes avant le portail) | juste |
| palier 7 : temps total, vie moyenne | 72,0 s | 720,38 s ÷ 10 = 72,0 s | juste |
| palier 7 : intervalle de Poisson | 39,2 à 150,2 s | 39,2 à 150,2 s | juste |
| palier 7 : médiane, min, max | 59,1 ; 5,2 ; 159,7 | 59,11 ; 5,17 ; 159,73 | juste |
| palier 30 : valides, morts | 10, 10 | 10, 10 | juste |
| palier 30 : vie moyenne, intervalle | 14,6 s ; 8,0 à 30,5 | 146,49 ÷ 10 = 14,6 s ; 8,0 à 30,5 | juste |
| palier 30 : médiane ; < 8 s ; > 30 s | 6,5 ; 6 ; 2 | 6,53 ; 6 ; 2 | juste |
| palier 30 : les 10 temps | 18,5 … 3,43 | identiques au centième | juste |
| bootstrap (non donné par l'auteur) | — | palier 7 : 35 à 111 s ; palier 30 : 6 à 25 s | ajouté |
| morts par minute (non donné) | — | 0,83 (0,40 à 1,53) ; 4,1 (1,96 à 7,53) | ajouté |
| causes palier 30 / palier 7 | air 4, roche 4, vide 1, paroi 1 / roche 4, air 3, vide 2, paroi 1 | identiques | juste |
| palier 30 plus court que palier 7, même graine | 9 sur 10 | 9 sur 10 ; même carte 10 sur 10 | juste |
| rapport des vies moyennes | 4,9 (2 à 12) | 4,92 ; bootstrap apparié 2,6 à 9,9 | juste, intervalle précisé |
| rayon des virages serrés (médianes) | 190,5 / 523,5 m ; rapport 2,455 | identiques ; rapports 1,85 à 4,52 | juste |
| longueur de route médiane | 10 200 / 13 400 m | 10 200,5 / 13 400,5 m | juste |
| vitesse au sol médiane | 143,8 / 263,1 m/s | 146,6 / 270,6 m/s (journal seul, au sol) | même ordre ; échantillon différent |
| 400-500 m/s au sol dans 4 courses | 4 | 4 (pointes au sol 407, 434, 454, 499) | juste |
| en vol juste avant la mort | 9 sur 10 au moins | 10 sur 10 aux deux paliers | juste |
| paliers 15, 22, zone 5 | 29,7 / 23,3 / 12,6 s et intervalles | identiques | juste |
| pente sur 5 graines | 53,6 / 29,7 / 23,3 / 9,5 | identiques | juste |
| tardifs | 4 sur 10 | 4 sur 10 dans chaque bras | juste |
| « Les 20 courses arrivées au portail sont toutes valides » (témoin) | 20 | 10 pour le témoin (33 courses imposées en tout, toutes valides) | **faux, corrigé** |
| puissance du témoin | 99 / 4 / 11 / 72 / 77 % | 99,1 / 4,4 / 11,1 / 71,6 / 76,8 % (son `puissance.js` relancé) | juste |
| risque par minute ; 17 600 s ; 1 200 et 580 fois | — | 98 %, 86 %, 57 % ; 17 617 s ; 1 205 et 577 | juste |
| calcul total | 51 min | 3 040 s | juste |
| mise au point 1-3 : mêmes empreintes | oui | `111f508c32c9 / 3e337747c854 / fd76c145c7e8` trois fois | juste |

**Déterminisme** : graine 6000533 rejouée au palier 30 : mêmes trois empreintes, même journal octet pour octet, 33,42 s tenues.

## 4. Le témoin

- **Écrit avant** : oui (plage 26 à 162 s, règle des courses valides, puissance chiffrée).
- **Passe** : oui, 72,0 s dans la plage, 10 valides sur 10.
- **Ce qu'il sait voir** : un écart d'un facteur 3 ou plus le ferait échouer souvent (passe 24 % des fois à 1/3, 32 % à ×3, 4 % à 1/4) ; un
  facteur 2 passe 7 fois sur 10. Il n'est donc pas « passable pour n'importe quoi », mais c'est un détecteur d'erreur grossière.
- **Ce qu'il ne contrôle pas** : le saut de palier du témoin est petit (du palier 2-5 au 7 : moteur + 15 à 35 %) ; celui de l'épreuve est énorme
  (moteur × 5, route pour 440 m/s). Ce que le grand saut ajoute n'est jamais passé par le témoin. Et sa plage est assez large pour accepter
  aussi « aucune imposition du tout » (la course naturelle vit 99,9 s après le même portail sur 5 graines).
- **Contre-épreuve du relecteur** (5 courses naturelles, mêmes graines, sonde, seconde chance refusée) : sur les 3 graines qui atteignent le
  palier 7 d'elles-mêmes, vie après le palier 7 = 125,2 ; 35,3 ; 108,8 s (moyenne 89,8) contre 145,6 ; 13,1 ; 97,3 s imposé (moyenne 85,3).
  Cohérent avec le témoin, sur 3 courses seulement. Mais à partir du même portail, la course naturelle vit plus longtemps que le palier 7 imposé
  sur les 5 graines sur 5 (99,9 s contre 53,6 s) : même un petit saut raccourcit déjà la vie, surtout dans les grottes (graine 6000123 : 47,9 s
  naturel au palier 3, 5,2 s imposé au palier 7).

## 5. Rien n'a été touché hors du dossier

`git status --short` : en dehors de ce dossier et des travaux à ignorer, seuls `ml/labo/journal/depenses.jsonl` (+1 ligne : la dépense de
20,03 $ de l'agent, écrite par `ml/ecurie/agent-api.js`, pas par l'auteur), le rapport `ml/ecurie/agents/…-experts-palier-30.md` (écrit par
le même lanceur) et `ml/evolution/banc/vagues/v002-debit/` (la vague du banc). `git diff --stat` : seulement `depenses.jsonl`. Aucun fichier
de `code/`, `ml/reel`, `ml/evolution`, `ml/bot` modifié.

## Ce qui tombe

- « Les 20 courses arrivées au portail sont toutes valides » (le témoin) : **10**. Corrigé.
- « Le palier 30 est plus dur pour lui que son niveau naturel, d'un facteur 5 » : trop fort. Juste pour CETTE entrée (lente, sur une route
  dessinée pour 440 m/s) contre le palier 7 imposé ; la part due à l'entrée lente n'est pas séparée. Corrigé.
- « [Le témoin] prouve que l'instrument ne casse pas la course » : seulement pour un petit saut de palier. Corrigé.
- La liste fermée n'était pas fermée : il manquait l'élan accumulé et le FLOW, et la réserve de nitro des passages en vol. Ajoutés.

## Ce qui tient

- Tous les chiffres de temps, de morts, d'intervalles, de causes et de routes, au centième près.
- La prédiction et le critère du témoin écrits avant les courses ; le témoin passe selon sa règle.
- L'instrument pose bien le moteur, les pièces et la route du palier 30, et le prouve dans ses journaux ; il est déterministe ; il compte le
  temps à partir du bon instant.
- La conclusion pour Sacha : c0025 n'est pas un expert du palier 30, de très loin. Elle tiendrait même si l'instrument se trompait d'un facteur 10.

## Ce qui reste à faire (non mesuré)

- Un palier 30 « installé » : imposer, puis ne compter qu'une fois la caisse à sa vitesse de route (ou à partir de la 2e route bâtie au palier
  30), pour séparer la difficulté du palier de celle de l'entrée lente.
- Un témoin à grand saut (par exemple naturel au palier 12-15 contre imposé au même palier depuis le premier portail) pour contrôler ce qu'un
  grand saut fait à l'instrument.
- La référence naturelle mesurée sur les mêmes graines avec plus de courses (ici 3 courses atteignent le palier 7).

## Verdict

Les comptes sont justes et le témoin passe, mais il ne contrôle qu'un petit saut de palier : « c0025 tient environ 15 s » vaut pour un palier 30
pris en route à moins de la moitié de sa vitesse, pas pour un vrai palier 30 ; la conclusion « c0025 n'est pas un expert du palier 30 » tient, le
« facteur 5 » ne se généralise pas.
