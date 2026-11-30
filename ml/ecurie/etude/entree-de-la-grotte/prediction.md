# Prédiction de l'essai « palier 30 et grotte tenue » (écrite le 29/11/2026 à 5 h 34, heure du Xeon ; 4 h 34 UTC)

Écrite AVANT la première épreuve des quatre pilotes ci-dessous (seul le repère `machine` tourne déjà : 4 épreuves finies à cette heure, toutes
mortes entre 1 801 et 2 434 m). Ce fichier n'est plus retouché après ; les erreurs éventuelles seront dites dans le LISEZ-MOI.

## Ce que dit la question 2 (d'où viennent les pilotes)

À l'entrée de la mine (galerie étroite, premier virage vers 1 520-1 600 m, puis le contre-virage), le cerveau demande, 0,3 à 0,4 s avant que la
route tourne, un cap de 0,20 à 0,25 rad vers l'intérieur (le « cap d'avance », borné en angle par `capAvance` = 0,25 et réglé en secondes par le
lacet dans 0,4 s). À 500 m/s cela fait ~125 m/s de vitesse latérale : la caisse arrive au virage collée au bord intérieur (médiane ~16 m vers
l'intérieur au début du virage) et décolle par le bord dans les 17 passages regardés (10 morts, 7 survivants).

## L'épreuve

`epreuve-grotte.js` (copie de `niveaux-par-palier/epreuve.js` + la grotte tenue par `dbgBancCarte`), palier 30 imposé et tenu, 300 s au plus
après l'horloge, régime allégé, graines 7000000 + 43 i, i = 0 à 15 (16 par pilote), deux courses à la fois. Lanceur `jouer.js`, juge `juger.js`.

## Les mesures (dans cet ordre)

- **M2 (la mesure principale)** : la part des épreuves dont la caisse passe vivante les 3 000 premiers mètres de la première grotte bâtie au palier
  30 (une mort avant l'horloge sur cette route compte comme un échec).
- **M1** : la part des visites de la grotte (après l'horloge) traversées en vie jusqu'au portail suivant.
- À côté : morts par minute, vitesse au sol / vitesse du palier (médiane), part du temps nitro allumée ; et `cote.js --dossier` : l'écart vers
  l'intérieur au début du premier virage.

## Les pilotes (la main machine, sans délai ; seule la tête change)

| pilote | ce qui change |
|---|---|
| `machine` (repère) | rien |
| `avance-douce` | gène `capAvance` 0,25 → 0,08 |
| `avance-nulle` | gène `avanceCap` 0,25 → 0 |
| `cap-doux` | gènes `capAvance` 0,25 → 0,08 et `capLigne` 0,30 → 0,15 |
| `cap-vitesse` | règle nouvelle : chaque borne du cap demandé est aussi bornée par 50 m/s ÷ la vitesse (à 500 m/s : 0,1 rad) |

## La règle de décision

- **« franchissable de façon répétée par tel pilote »** : M2 ≥ 12 sur 16 ET p < 0,01 contre `machine` (Fisher, un côté) ET M1 ≥ 50 %.
- **« franchi quelquefois »** : au moins une épreuve passe les 3 km, sans remplir la règle ci-dessus.
- **« jamais franchi »** : aucune épreuve d'aucun pilote ne passe les 3 km.
- **La cause « cap d'avance » est réfutée** si aucun des quatre pilotes n'a M2 au moins 4 épreuves au-dessus de `machine` avec p < 0,05.
- **Le mécanisme est confirmé** si, chez les pilotes à cap d'avance réduit, l'écart vers l'intérieur au début du virage (médiane) tombe sous la
  moitié de celui de `machine`.
- Si un pilote passe mais roule à moins de 0,9 × la vitesse du palier (médiane), je le dirai : ce ne serait pas l'expert « pour le spectacle ».

## Mes paris

- `machine` : M2 = 0 à 3 sur 16 ; M1 sous 20 %.
- `avance-douce` : M2 = 6 à 12 sur 16.
- `avance-nulle` : M2 = 4 à 10 sur 16 (risque : sans aucune avance, la caisse sort à l'extérieur du virage au lieu de l'intérieur).
- `cap-doux` : M2 = 6 à 12 sur 16.
- `cap-vitesse` : M2 = 8 à 14 sur 16 ; c'est mon meilleur pari.
- Au moins un pilote remplit la règle « franchissable de façon répétée » : probabilité que je donne, 40 %.
- Aucun pilote ne roule sous 1,0 × la vitesse du palier (médiane) : la vitesse n'est pas touchée.
- Morts par minute : aucun pilote sous 1 par minute dans la grotte tenue (le reste de la grotte, après la mine, tue aussi).
