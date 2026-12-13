# Les bots du multijoueur

Un fichier `.json` par **route** (une carte + une graine de salle). Chaque fichier contient plusieurs bots :
chacun est une vraie course du vrai jeu, jouée par un pilote de `ml/paquet/`, que le serveur rejoue telle quelle
(mêmes positions, même mort, à la même seconde).

- Quand une salle a des bots, le serveur tire **une de ces routes** : c'est le fichier qui fixe la graine, donc la piste.
- Sans aucun fichier ici, les bots existent quand même (salle, classement) mais roulent tout droit, hors de la route.
- Chaque bot part 0,35 s après le précédent, le premier 0,35 s après le feu (au départ tout le monde accélère en ligne droite du même point : sans cela les caisses roulent les unes dans les autres).
- (13/12) À chaque portail le bot reste figé 3 s, comme un joueur sous le voile aux trois feux : l'enregistrement ne s'y arrête jamais (0 s mesuré), le chargeur ajoute les 3 s à la lecture (`bots.cjs`, `tenirPortails`) sans toucher aux fichiers.
- (13/12) La trace reste la course enregistrée (même distance, même mort). En plus, dans un virage la caisse montrée prend la corde, un vol assez long fait un tour, et le serveur compte un choc quand deux caisses se touchent (`geste.cjs`, `contacts.cjs`). Mesures : `node serveur-multi/tests/bots-humains.cjs`.
- Plus de bots dans la salle que dans le fichier : la même course est resservie, décalée elle aussi.

## Qui roule en ce moment (11/12/2026)

3 routes (nuages `510101`, ville `520202`, espace `530303`) × 6 courses : 3 mains du `tout-public`, 3 de l'`expert`.

| niveau | pilote | d'où il vient | enregistré |
|---|---|---|---|
| `tout-public` | `81d95bc8ff16` | champion de l'évolution du Ryzen (gén. 319, palier 12,1 ; sacré contre `a87c5c961f95` sur 48 graines) | 11/12, jeu v1667 |
| `expert` | `892c70a351e4` | `ml/paquet/` de `bots-ecurie` | 10/12, jeu v1665 (mêmes pistes : le test le vérifie) |

Le pilote du `tout-public` est, au bit près, `ml/evolution/champions/g0319-3d2b0f81.js` de la branche `evolution-ryzen`
(sha1 `3d2b0f81ee43…`, celui de sa fiche). Ce jour-là `ml/paquet/` portait encore l'ancien champion : l'enregistrement s'est fait
sur une copie de travail du paquet (son `index.json` pointé sur ce fichier), sans rien modifier dans `bots-ecurie` ni dans l'évolution.
Dès que le paquet est republié, `--ecurie <arbre bots-ecurie>` suffit.

Avant / après sur ces 3 routes, mêmes mains (9 courses contre 9, 300 s au plus) : l'ancien `a87c5c961f95` tenait 182 s et 22 300 m en
moyenne, le nouveau 199 s et 25 400 m (5 courses plus longues, 4 plus courtes : l'écart d'une course à l'autre reste grand).

## Changer les bots

Remplacer ou ajouter des fichiers, puis relancer le serveur. Pour en fabriquer :

```
node outils/multi/enregistrer-bot.cjs --ecurie <arbre de la branche bots-ecurie> --carte nuages --variantes 2 --tmax 180
```

L'outil ne modifie aucun fichier des bots (`modele.js`, `yeux.js`, `doigts.js` sont seulement chargés). Son en-tête
dit le reste. **À refaire après un changement du jeu qui touche les pistes** : une trace ne vaut que sur la piste où elle
a été enregistrée (le test `serveur-multi/tests/bots-traces.cjs` compare l'empreinte de piste du fichier à celle du jeu).

## Le format (`route-bots-1`)

```
{ format, proto, jeu, regime, graine, carte, piste:{sha,L,NP}, vue, ecrit,
  bots:[ { nom, source, id, main, mort, duree, dist, zones,
           t:[ms depuis le feu…],
           e:[[piste, dist, x, y, z, qx, qy, qz, qw, vitesse, enVol]…] } ] }
```

`e` est exactement la pose qu'un joueur envoie (`MULTI.pose()` dans `code/multi/multi-coeur.js`), 10 fois par seconde.
Le chargeur est `serveur-multi/bots.cjs` : pour passer aux bots en direct, c'est le seul fichier à changer.
