# Finale ordinateur : le chargement (24/12/2026)

Branche `claude/chargement-fluide-421402`. **Travail interrompu (limite d'utilisation atteinte) : ne pas fusionner avant d'avoir fait les vérifications listées plus bas.**

## Mesuré AVANT (copie publiée, 20 Mbit/s, 40 ms, PC saturé par l'usine de bots, un seul passage par colonne)

| | 1re visite (profil complet) | 1re visite (trace légère) | visite suivante |
|---|---|---|---|
| téléchargé avant le menu | 6 593 Ko | 6 593 Ko | 202 Ko |
| chargement prêt | 20,7 s (plafond) | 20,1 s (plafond) | 20,2 s (plafond) |
| menu | 34,2 s | 59,8 s | 42,5 s |
| de JOUER à la course | 29,6 s | 29,4 s | 9,6 s |
| pire trou au départ | 2 936 ms | 2 582 ms | 2 686 ms |

Le PC est partagé avec d'autres programmes : ces durées varient beaucoup d'un passage à l'autre.

## Causes, de la plus grosse à la plus petite
1. JOUER vers course : sous le voile blanc, la scène 3D cachée était redessinée à chaque image, la chauffe avançait d'un pas par image, et la piste ne commençait qu'après (puis d'un bloc, 2,5 s).
2. Après l'appui sur la boule : « PRESENTS » attend 25 images de suite sous 100 ms, 26 s au plus, alors que le jeu ne calcule rien dessous (13 à 27 s perdues ici).
3. Sous le serpent : environ 7 s où le fil principal ne fait rien (il attend l'image suivante).
4. `chauffeRendu` redemandait à la carte graphique l'état de tous les programmes : 2,2 s au menu, 1,3 s sous le serpent.
5. Premier `AudioContext` : 1,5 à 2,1 s bloquées pendant le film.
6. Relectures d'images (`getImageData`) : voir plus bas, fichiers d'autres sessions.
Le réseau pèse peu : `jeu.*.js` (2,1 Mo) finit à 3,1 s, le reste ne le retarde que d'environ 0,2 s.

## Fait (ordinateur seulement, un interrupteur par changement)
| changement | où | interrupteur |
|---|---|---|
| départ dense : sous le voile, l'image prépare la course au lieu de dessiner | `code/moteur/charge-ordi.js`, accroche dans `boucle-1.js` | `?sans=departdense` |
| pompe : les tranches du chargement s'enchaînent sans attendre l'image | `charge-ordi.js`, `desktop-banc.js` | `?sans=pompe` |
| le film finit la chauffe (6 s au plus) au lieu d'attendre pour rien | `charge-ordi.js`, `intro-161.js` | `?sans=tenufilm` |
| un programme déjà lié n'est plus redemandé (téléphone compris) | `vignette-moteur.js` | `?sans=dejalie` |
| service audio réveillé d'avance | `charge-ordi.js` | `?sans=sonveille` |
`dbgChargeOrdi()` dit ce que chacun a fait. Le banc `outils/banc-demarrage/ordi.cjs` sert maintenant la copie comme Vercel (`ordi-serveur.cjs`) et compte le temps processeur par phase.

## Pas vérifié
- Aucun A/B alterné. Le tableau ci-dessus n'a donc pas de colonne « après » prouvée.
- Menu, garage, atelier, visite suivante et téléphone (`?tel=1`) avec le nouveau code.
- `sonveille` : gain NON prouvé. Mon premier essai était faux (le même Chrome resservait) ; `son-veille.cjs` est corrigé mais n'a pas été relancé.
- `sh vercel-build.sh` complet : passé sur le code d'AVANT ; sur le nouveau, seulement avec `GARDE_APP=0` (sans le contrôle de l'app).

## Reste à faire
1. A/B alterné : `BANC_PRIORITE=haute node outils/banc-demarrage/ordi.cjs --dir <copie> --reseau 20,40 --leger 1 --out x.json`, avec et sans `--q sans=departdense,pompe,tenufilm,dejalie,sonveille`, 1re visite puis visite suivante.
2. Pompe : elle s'arrête quand une vraie image du menu est due. Si l'image tarde (carte graphique prise), poser `DENSE.rendu=now` le temps de `denseTick` puis le remettre la laisserait continuer. Écrit, retiré faute d'essai.
3. `pageCalme` (intro-161.js) exige 40 images calmes sur ordinateur, 24 au téléphone : à aligner si l'A/B le confirme.

## Pour les sessions qui tiennent ces fichiers (je n'y ai pas touché)
`getImageData` sur une toile 2D gérée par la carte graphique fait attendre le fil : `code/rendu/soleil-planete.js` (`terrePinceau`, l. 170 et l. 376 : 3,7 s à la 1re visite) et `code/maps/orbite-lune.js` (`lunePinceau`, vers l. 180 : 0,6 à 1 s). Piste non essayée : `getContext('2d',{willReadFrequently:true})` sur ces toiles.
