# Les bots du multijoueur

Un fichier `.json` par **route** (une carte + une graine de salle). Chaque fichier contient plusieurs bots :
chacun est une vraie course du vrai jeu, jouée par un pilote de `ml/paquet/`, que le serveur rejoue telle quelle
(mêmes positions, même mort, à la même seconde).

- Quand une salle a des bots, le serveur tire **une de ces routes** : c'est le fichier qui fixe la graine, donc la piste.
- Sans aucun fichier ici, les bots existent quand même (salle, classement) mais roulent tout droit, hors de la route.
- Chaque bot part 0,35 s après le précédent, le premier 0,35 s après le feu (au départ tout le monde accélère en ligne droite du même point : sans cela les caisses roulent les unes dans les autres).
- Plus de bots dans la salle que dans le fichier : la même course est resservie, décalée elle aussi.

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
