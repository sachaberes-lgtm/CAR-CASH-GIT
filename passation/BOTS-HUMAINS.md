# Bots plus humains (13/12/2026)

Ce que Sacha voit en course à plusieurs : les bots ne coupent pas, ne font pas de figures, et ne se touchent pas.
Trois constats, relus dans le code et dans les traces de `serveur-multi/bots/`.

1. **L'expert est noté seulement en morts par minute** (`ml/ecurie/expert/expert.js`). Une figure ou un raccourci qui risque une mort est puni. Les classes A et S, qui vivent de cette prudence (ou d'une main plus vive sur le même cerveau), restent sur la route : air 6 % et 3 %, contre 29 % chez les joueurs (barre du 24/11, 14 parties).
2. **En multijoueur, un bot est une course solo rejouée** (`serveur-multi/bots/LISEZ-MOI.md`, `bots.cjs`). Il ne décide rien face aux autres.
3. **Deux bots ne déclarent jamais un choc.** Le serveur n'arbitre un contact que si un joueur l'envoie (`serveur.cjs`). Sur les nuages, `premiers-pas` et `virtuose` sont à moins de 3,4 m pendant 103 images : 0 choc. Le client les écarte en douceur, sans coup.

La comparaison bots / joueurs déjà écrite est dans `ml/ecurie/etude/selection-naturelle/PROPOSITIONS.md` (le dossier `ml/ecurie/agents/tmp-voltige/` n'est pas dans cette copie du dépôt).

## Ce qui change, sans réenregistrer les courses

La trace n'est pas réécrite. La distance de course et la mort restent celles du fichier : **les classes E à S restent au même niveau** (154 contrôles, une trace par bot).

- **La corde.** Dans un virage, la caisse montrée se place vers l'intérieur (au plus 3,2 m).
- **La figure.** Un vol déjà dans la trace, d'au moins 0,55 s, et qui ne tourne pas déjà sur lui-même, fait un tour et se repose comme enregistré. Une classe qui ne décolle pas n'en gagne pas.
- **Le contact.** Le serveur voit les poses qu'il relaie. Deux caisses au sol, même piste, à moins de 3,4 m : un choc, puis 0,9 s de calme. Le bot est décalé de 2,4 m (sa distance de course ne bouge pas). Le joueur reçoit le message `choc` habituel.

## Chiffres (mêmes traces, avant → après)

`node serveur-multi/tests/bots-humains.cjs`

Joueurs, pour comparer : air 29 %, figures 5,0 /min, raccourcis 2,8 /min.

| classe | bots | air | figures /min (vols longs) | raccourcis /min | rotation en l'air (rad) | corde (m) |
|---|---|---|---|---|---|---|
| E | 24 | 28 % | 0,58 | 1,56 | 1 384 → 1 587 | 1,00 |
| D | 33 | 20 % | 0,44 | 1,24 | 2 633 → 3 022 | 1,07 |
| C | 21 | 19 % | 0,49 | 0,84 | 2 437 → 2 845 | 1,05 |
| B | 29 | 15 % | 0,50 | 0,91 | 2 536 → 3 055 | 1,05 |
| A | 25 | 6 % | 0,37 | 1,20 | 774 → 1 209 | 1,11 |
| S | 7 | 3 % | 0,05 | 0,26 | 172 → 194 | 0,82 |

Figures : 89 bots sur 89 qui ont un vol assez long tournent davantage (test des signes, p < 10⁻²⁶).
Contacts, nuages, `premiers-pas` contre `virtuose` : 103 images collées, **0 choc avant, 9 après**.
Les raccourcis comptés ici sont ceux déjà dans la trace (un bond de distance en l'air). Ils ne montent pas : en inventer un avancerait le bot sur la piste et changerait le niveau des classes. La classe S en fait 0,26 /min, les joueurs 2,8.

Le serveur public (Render) ne change pas tant que cette branche n'y est pas poussée. Rien n'a été arrêté.
