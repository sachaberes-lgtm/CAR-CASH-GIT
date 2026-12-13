# Vérification finale de la grotte fine (13/12, 23 h 45-23 h 50, session grotte-ab)

Banc : `node outils/banc-grotte-fine/tranches.cjs --n 1` au téléphone (`?tel=1`, format iPhone), sous le verrou.

| Version | Pire tranche du pré-bâti par image |
|---|---|
| Avec la correction (plafond 6 ms) | **non mesurée** : le banc n'a rien écrit en 150 s, arrêté |
| `&sans=grottefine` | **non lancée** (heure limite 23 h 52) |

Rien de mesuré cette nuit : le seul passage (correction active) n'a pas fini en 2 min 30 sur le Mac (aucune sortie, pas d'erreur), il a été arrêté.
À refaire au calme, l'un après l'autre :
`node outils/banc-grotte-fine/tranches.cjs --n 3` puis `… --n 3 --q "sans=grottefine"` (compter ~5 min chacun).
Le jeu n'a pas été modifié.
