# LE DÉMARRAGE SUR ORDINATEUR (14/12/2026, v1744, branche `optimisation-vercel`)

Demande de Sacha : « il y a plein de petits lags, notamment au démarrage ».

## La cause
Depuis le 8/11 le téléphone charge tout AVANT le film d'intro, sous le serpent. L'ordinateur gardait l'ancien chemin : le film partait tout de suite, et la chauffe
(moteurs, scène, tôles), les photos et la 1re piste se payaient pendant la boule, au menu et au JOUER, par blocs.

## Ce qui change (ordinateur seulement ; aucune baisse d'image, seul le MOMENT du travail change)
- `CHARGE_ORDI` (`rendu/soleil-planete.js`) : l'ordinateur prend le chemin du téléphone (`INTRO_APRES` 1). `?sans=chargeordi` = l'ancien chemin.
- Chargement dense en tranches de 60 ms, second contexte du moteur lié sous le serpent (`ordiVif`), attente de la puce employée (`ordiAttente`, `?sans=ordiattente`) : `interface/vignette-moteur.js`.
- 20 s au plus sous le serpent (`INTRO_PLAFOND`) ; le reste se finit au menu.
- Voile blanc après JOUER : 60 ms de travail par image au lieu de 10 (`moteur/depart-avance.js`). Sans cela, un PC 4 fois plus lent attendait 20 s.
- Son : il naît après le clic sur la boule (Chrome refuse avant) ; la note de la gomme est calculée d'avance (`gomAvance`).
- Pastilles des livrées : toiles en mémoire, car elles sont relues (25 à 540 ms d'attente chacune avant). Vaut aussi pour le téléphone.

## Mesures (`outils/banc-demarrage/ordi.cjs`, Ryzen 5 3600 + RX 6600, processeur pris à ~100 % par l'évolution des bots : temps bruyants)
Accroc = image de plus de 40 ms où le fil du jeu est occupé, du départ du film à la course.

| Cas | Avant | Après |
|---|---|---|
| 1re visite (3 passages chacun), film + boule : pire accroc | 1 005 à 1 020 ms | 253 à 429 ms |
| 1re visite, menu : accrocs | 2 à 9 | 0 |
| 1re visite, JOUER → course | 3,0 / 6,4 / 8,9 s | 2,0 / 2,0 / 2,3 s |
| Retour (canyon, 2 passages), film + boule : pire accroc | 143 et 192 ms | 89 et 100 ms |
| Retour, JOUER → course | 2,1 s | 2,1 s |
| PC ×4 plus lent (canyon, 1 passage), conduite possible à | 43,1 s (retour), 48,5 s (1re visite) | 37,7 s, 42,3 s |

⚠ Le temps total jusqu'à la conduite est à peu près le MÊME sur un PC normal : on attend plus longtemps devant le serpent, moins ensuite. À la 1re visite le menu s'ouvre 3 à 4 s plus tard.
⚠ Sur le PC ×4, le menu est un peu MOINS fluide qu'avant (28 accrocs contre 14) : le travail qui ne tient pas dans les 20 s s'y finit.

## Pas réglé
En course il reste des accrocs de 150 à 390 ms où le fil du jeu est INACTIF (attente de l'affichage). Ils existaient avant. Cause probable, non prouvée : le PC saturé par les bots. À remesurer évolution arrêtée.

## Vérifié
0 erreur JS ou HTTP ; son réveillé après le clic ; garage, menu, course vus en photo ; 39 motifs sur 39 identiques ; `?intro=ancien`, `?depart=toucher`, `?poste=1|3`, joueur pressé ; chemin du téléphone (émulé) ; toutes les gardes. Pas essayé sur un vrai téléphone ni sur un autre PC.
