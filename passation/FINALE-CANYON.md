# LE CANYON SANS DÉFAUT — état au 24/12/2026 (travail INTERROMPU : limite d'utilisation atteinte)

Branche `claude/canyon-sans-defaut-aed9c1`. Les cinq défauts viennent de Sacha. Photos « avant » : dossier de notes partagé de la session principale, `canyon-avant/`.

## Fait
- `outils/banc-routes/canyon-final/oeil.cjs` : un Chrome muet qui reste ouvert sur le canyon ; graine et météo changent sur place (~1 à 4 s). Commandes essayées : ouvre, recharge, piste, photo, vues, ouvrages, roule, dedans. Jamais essayées : mesure, cout, ev, ferme.
- `lot-oeil.cjs` + `perce.js` (24 graines), `trous.js` (jamais passé).

## Reproduit en photo (matin)
| Défaut | Où | Cause |
|---|---|---|
| Texture du tunnel ≠ parois | tube : graines 6, 7, 8, 9, 24 | `cyVouteV3` : matière simple, une couleur cuite par facette, pas le shader de la roche (lu dans le code) |
| idem | tunnel d'arrivée et façade : graines 6, 8, 9 | `cyTunnel2` lisse, `cyT2Facade` en aplats bruns et vert sombre : matières à part (lu dans le code) |
| idem, plafonds tachés de vert | portes 8 et 9, galerie 6 ; pas la galerie 24 | les faces du plafond regardent vers le HAUT (sens des triangles, `cyBouchonGeo` toujours, `cyGalerieGeo` si `cs`=+1) : le shader y pose le maquis d'un sol (calculé, conforme aux photos) |
| Parois qui grisonnent | graine 7 s 9200-9560, aussi 8, 9, 24 | SUPPOSÉ : `om` dans `cyFS` (tout ce qui est sous la caméra tire à l'ardoise) et `lo` au loin |

## Pas reproduit
- **Tunnel transparent** : graine 9, ciel remplacé par du magenta, 12 vues : aucun trou dans les ouvrages. Piste, non prouvée : les taches sombres des plafonds et la façade sombre se lisent comme des trous.
- **La route traverse le tunnel** : 24 graines (matin), la dalle ne perce aucun mur ni toit. Restent, sous la route : le coin de la dalle dans le seuil des galeries (6, 13, 18, 24) et le bord de la route 0,2 à 0,6 m sous le sol du tunnel d'arrivée sur ~40 m.
- **Oiseaux dans les parois** : PAS PHOTOGRAPHIÉ. Dans le code (`cyVautours`, canyon-mine.js), le cercle de vol (55-135 m) ne teste jamais la roche.

## Pas fait, pas vérifié
- Clignotement, appels de dessin et triangles : aucune mesure. Autres météos que le matin : aucune photo. `verif-route-vierge.cjs` et l'audit : pas lancés.
- Le vrai passage de portail vers le canyon (piste d'avance) : pas essayé.

## La suite, dans l'ordre
1. Tube, tunnel d'arrivée et façade avec le shader de la roche : une variante `USE_COLOR` de `cyFS` où la couleur de sommet porte la lumière cuite, sans maquis ; mêmes appels.
2. Vautours : tester le cercle contre `cyHauteur`, le réduire ou le monter, sinon ne pas montrer l'oiseau.
3. Parois grises : essayer `om` et `lo` avec `dbgCanyon('frag')`, puis régler.
4. Clignotement : `oeil.cjs mesure`, 5 abscisses au moins, avant et après.

## Pour la session principale
- `labo.cjs` photographie un canyon bâti autour de la route du MENU (il part avant la fin du chargement) : attendre `__ccCharge()`.
- `piste-prebati.js:288` n'échange pas `CY.gab` (la place des tubes, ponts, portes) entre la piste d'avance et la vivante. Effet non prouvé ; fichier hors de cette tâche.
