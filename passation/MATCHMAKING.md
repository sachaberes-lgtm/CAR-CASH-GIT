# Le matchmaking entre humains du SURVIVANT (13/12/2026)

Branche `claude/matchmaking-humains-e5a5da`, partie de `main` v1724 (5bce81f6d). **Pas poussé sur `main` ni sur `serveur-public`** : c'est Sacha qui décide.

## Ce qui existait déjà (et que la note SURVIVANT-UI-UX disait à tort « pas fait »)
Depuis le 12/12 (session PUBLIQUES), PARTIE CLASSÉE envoie `chercher` et le serveur range le joueur dans la salle publique **de sa classe** qui attend.
Deux humains **de la même classe** qui cherchent dans la même attente (6 à 16 s) se retrouvaient donc déjà ensemble.
Ce qui manquait : avec peu de joueurs en ligne et **six classes jamais mélangées**, deux humains ne se croisaient presque jamais.

## Ce qui change (serveur seulement, `serveur-multi/serveur.cjs`)
Un joueur qui cherche entre, par ordre de préférence :
1. dans la salle qui attend **de sa classe** ;
2. sinon dans celle d'une **classe voisine** : au plus **1 cran** entre le plus bas et le plus haut humain de la salle (E avec D oui, E avec C jamais) ;
3. à choix égal : la salle qui a **le plus d'humains**, puis la plus ancienne ;
4. sinon il ouvre une salle neuve, comme avant.

- **Une salle mélangée prend la classe de son humain le plus haut** : couperet, bots et courses enregistrées de cette classe. Elle redescend si cet humain s'en va avant le départ.
- Le jeu compte déjà points et prime **dans la classe du joueur** (`PILOTE.juger`), pas dans celle de la salle : le plus bas joue « en montée », personne ne joue sous sa classe.
- `salle.joueurs[].classe` donne maintenant la classe de chaque humain : chaque pilote garde son vrai blason à l'écran (`E.classeDe` le lisait déjà).
- Les salles du **match de montée** (`montee:true`, bots faibles du dessus) restent à part, comme avant.
- Réglage `publiqueEcart` (1). **`publiqueEcart:0` rend exactement l'ancien comportement** (le retour arrière tient en un chiffre).

## Choix prudents (réversibles)
| Choix | Valeur | Pourquoi |
|---|---|---|
| Écart de ligue toléré | 1 cran | un E ne croise jamais un C : écart de niveau limité |
| Classe d'une salle mélangée | celle du plus haut | personne ne joue contre des bots plus faibles que sa classe (pas de prime facile) |
| Délai avant les bots | inchangé : 6 à 16 s | réglé par Sacha le 12/12 (« un truc réaliste ») ; un joueur seul n'attend pas plus |
| Taille des salles | inchangée : 8 voitures | |
| Match de montée | toujours à part | la correction n° 7 de DEBUG-MULTI (pas de joueur ordinaire chez les bots faibles) reste vraie |
| Le jeu (`code/`) | pas touché | rien à publier sur Vercel, pas de `sw.js` à monter |

## Compatibilité pendant la transition
Aucun message nouveau, aucun champ retiré : le jeu en ligne (v1724) marche avec ce serveur tel quel.
Le seul ajout, `classe` sur les humains dans `salle`, est déjà lu par le jeu en ligne. L'ancien serveur ne l'envoie pas : rien ne casse.

## Vérifié
- `node tests/matchmaking.cjs` (nouveau) : 18/18. Deux humains au même instant → même salle, **même course** (même graine, chacun reçoit les poses de l'autre, la fin les classe tous les deux) ; E + D ensemble en classe D ; E + C séparés ; la salle redescend ; préférences ; montée à part ; `publiqueEcart:0` = avant.
- `publiques` 27/27 (trois classes du test changées : B et C sont maintenant voisines, le test prend A et C), `charge` 11/11, `couperet` 7/7, `chocs` 21/21, `pouvoirs` 29/29, `durcir` 10/10.
- `reprise` 10/10 (vrais jeux sans écran ; elle passe par les salles privées, que ce changement ne touche pas).
- **Dans le navigateur, deux vrais jeux** (serveur de la branche sur le port 8789, son coupé) : BOB et ALICE cliquent JOUER en partie classée à la même seconde
  → même salle (`PCUH`, « 2 humain(s) »), complétée par 6 bots, puis la même course (graine 520202, ville) ; chacun voit l'autre dans sa liste des rivaux
  et dans le classement en direct. Aucune erreur du jeu (seul le 404 attendu de `sw.js`, que ce serveur ne sert pas).
  Limite du banc : un seul onglet est visible à la fois. Le jeu de l'onglet caché se met en pause : il ne roule pas, et le départ a attendu les 15 s de `chargeMaxMs`.

## Fusion de `main` v1725 (33b5214f9, pistes-design-survivant), même jour
- Fusionnée sans forcer. Deux conflits : `serveur.cjs` et `tests/publiques.cjs`.
- `main` donne maintenant sa classe à chaque humain (`j.classe`) : c'est elle qui part dans `salle`, ma ligne en double est retirée.
- `main` donne à certains bots de salle publique la classe voisine de leur salle (`botsVivants`). Quand une salle monte (ou redescend), chaque bot **garde son écart** au lieu d'être aligné sur la salle.
- Gardés des deux côtés : `reclasser` avant de compléter la salle, et la salle à 7 (`S.cible`).
- `matchmaking.cjs` reconnaît un bot à son `alea` (le serveur ne dit plus `bot`). Il roule avec `botsVivants:false` pour des contrôles stricts, sauf un scénario avec les bots vivants.
- **Spectateur et fin de course avec plusieurs humains** (demande d'une session sœur) :
  - BOB éliminé pendant qu'ALICE roule : pas de fin, et BOB reçoit toujours la course (spectateur) ;
  - ALICE tombe à son tour : `fin` « bots_seuls » 5 s plus tard (`finApresHumainMs`).
  - Dans le navigateur (avant la fusion, v1724), BOB éliminé s'est bien ouvert en SPECTATEUR pendant qu'ALICE était encore en course.
  - La règle `finSansHumain` n'est pas changée.
- Tests après fusion, tous verts :

  | Test | Résultat |
  |---|---|
  | `matchmaking` | 21/21 |
  | `publiques` | 27/27 |
  | `contrat` | 22/22 |
  | `relais` | 4/4 |
  | `charge` | 11/11 |
  | `couperet` | 7/7 |
  | `chocs` | 21/21 |
  | `pouvoirs` | 29/29 |
  | `durcir` | 10/10 |
  | `reprise` (vrais jeux) | 10/10 |

  `assembler.cjs --verifier` est vert.

## Pas vérifié / limites
- Personne n'a joué une salle mélangée sur un vrai téléphone.
- Le conseil de l'écran de recherche (« toutes les m:ss, le dernier explose ») lit le couperet de MA classe, pas celui de la salle : faux de quelques secondes dans une salle mélangée. Petit correctif du jeu à faire plus tard (`E.conseil`, `multi-ecrans.js`).
- L'écran de recherche dit « MATCH DE MONTEE · CLASSE D » à un E entré dans une salle D : vrai dans les faits, mais ce n'est pas le match de montée des points.
- Deux salles qui attendent déjà ne fusionnent pas entre elles : le regroupement se fait à l'arrivée de chaque joueur. Avec la règle « la salle voisine plutôt qu'une salle neuve », deux salles compatibles ne coexistent presque jamais.
- Le serveur croit toujours la classe annoncée par le jeu (déjà noté « à durcir »).

## Pour le mettre en ligne (décision de Sacha)
1. Fusionner cette branche dans `main` (le jeu n'a pas changé : pas de `sw.js` à monter, pas de publication Vercel nécessaire).
2. Pousser `main` sur `serveur-public` : Render redéploie le serveur tout seul. Les courses en cours sur Render sont coupées par le redémarrage : le faire à une heure creuse.
3. Vérifier `https://cashcar-survivant.onrender.com/sante`, puis deux téléphones en PARTIE CLASSÉE au même moment.
