# Le studio photo : les affiches de l'App Store

Fait le 25/12/2026, après le refus par Sacha des premières captures (« pas bien cadrées, elles tournent le dos, une seule voiture, floues »).
Le studio ouvre le vrai jeu dans Chrome, le met en pause, pose les voitures et la caméra, et photographie en 1206 × 2622, la taille de l'emplacement obligatoire d'App Store Connect.

| Affiche | Voiture | Décor | Scène |
|---|---|---|---|
| 1 FONCE DANS LE CIEL | LÉONIE | nuages, soir | `scenes/1-heros.js` (prise A8) |
| 2 8 PILOTES 1 SURVIVANT, dans l'espace | serveur de salles local avec la SEULE route espace : `BOTS=<dossier où l'on copie bots/espace-530303.json> PORT=8897 JOURNAL=0 node serveur-multi/serveur.cjs` ; `base menu hook surv prises pas`, `S.pl=[[6.4,6.9,-.03],[9.5,-1.6,.05],[13,3.4,.02],[17,8.2,.04],[18,-3.2,-.05],[22,1.6,.03],[-24,5,0]]`, `S.surv('fr',15,'espace',{classe:'A'})`, `S.pasapas('p',6,785,6)`, vue 03 ; `compose.py --haut .166 --max 14 --voile 0` |
| 3 DÉCOLLE ET VOLE | LE DRAGON D'OR | Jade | `scenes/3-vol.js` (C9) |
| 4 LA NUIT EST À TOI | LA SYMPHONIE | ville | `scenes/4-ville.js` (D7) |
| 5 PLUS DE 40 VOITURES | SQUALE et 12 autres | Jade | `scenes/5-voitures.js` (K0) |
| 6 PLUS DE 80 PEINTURES | 12 CHARGEUR 69 | nuages, soir | `scenes/6-peintures.js` (Q6) |
| 7 JUSQU'EN ORBITE | L'ICEBERG | orbite, Mars | `scenes/7-orbite.js` (J1) |
| 8 DEUX POUCES, C'EST TOUT | LA SYMPHONIE | Jade, vraie course avec l'interface | `vraies-vues/course.js` |
| 9 TON GARAGE T'ATTEND | LA SYMPHONIE | le vrai garage avec ses boutons | `vraies-vues/garage.js` |

Les 8 et 9 sont de vraies vues du jeu (règle 2.3.3 d'Apple : montrer l'app telle qu'elle est), mises dans un cadre par `titres/cadre.py`, puis titrées par `titres/compose.py`.
Les fabriquer depuis la version de l'APP : le site affiche d'autres noms de voitures.

Les affiches finies sont dans `app-ios/fiche/captures/affiches/fr` et `/en` (hors de git, comme les autres captures).

## S'en resservir

1. `CC_STUDIO` = un dossier de travail contenant `base.js`, `lib.js` et un dossier `out/`.
2. Lancer `studio.mjs` par le pilote des bancs (`outils/banc-routes/canyon-final/pilote.mjs`), port 8799.
3. `sh file.sh 1-heros` prend la scène ; `python3 unit2.py A8` réunit décor, voitures et pochoir.
4. `titres/serie.sh <photos> <sortie> 4` écrit les 14 affiches FR et EN.
5. Fermer : envoyer `FIN` au port 8799.

## Les pièges

- **La loupe du jeu** (`code/rendu/loupe-caisse.js`) rend l'image en 804 × 1748 puis l'agrandit : floue. `LOUPE.force=0; loupeToile(renderer,false)` avant `applyDPR()`. Contrôler avec `drawingBufferWidth`, pas avec `canvas.width`, que la loupe intercepte.
- **Les ombres en dents de scie** : carte d'ombre en 4096, et jeter l'ancienne (`sun.shadow.map`).
- **La planète tourne** d'un chargement à l'autre : prendre plusieurs angles d'un coup.
- Pas de voiture dont la calandre rappelle une vraie marque dans les affiches.
- Retouches faites à la main : les hachures de l'ombre (affiche 6) et une tache en haut du ciel (affiche 5).

## La série retenue (25/12/2026, après-midi) : de vraies vues du jeu

Sacha a refusé les affiches trop mises en scène : « des trucs plus simples, où on voit le jeu, on voit les boutons ». Il garde « PLUS DE 40 VOITURES »
et veut du texte sur une ou deux images seulement. Les premiers du classement « course » font pareil : du jeu brut vu de derrière, clair, presque sans texte.

| Image | Comment elle est prise (`vraies-vues/`) |
|---|---|
| 1 la course, Jade le matin (la même en anglais : aucun mot à l'écran) | `S.jour('jf',{c:'jade',g:7,n:8,k:4,avant:304})`, vue 04 : voiture au centre, pièces en l'air ; `poli.py --force .5` |
| 2 8 PILOTES 1 SURVIVANT | un serveur de salles local (`PORT=8897 JOURNAL=0 node serveur-multi/serveur.cjs`), `base menu hook surv prises pas`, puis `S.surv('fr',15,'nuages',{classe:'A'})` et `S.pasapas('g',24,560,9)` ; le titre : `compose.py --haut .170 --max 16 --voile .1` |
| 3 PLUS DE 40 VOITURES | l'affiche de `scenes/`, inchangée |
| 4 le garage, LE MASTODONTE | `base menu acga gb`, `S.gb('fr')` ; `poli.py --ombres .55 --force .4 --sat 1.06` |
| 5 la ville de nuit, ciel violet | FR : `S.jour('vf',{c:'ville',m:'nuit',g:7,n:9,k:5,avant:570,q:'&teinte=violet'})`, vue 07 ; EN : `avant:600,n:3,l:'en'`, vue 01 (les panneaux sont traduits : « VITE VITE » / « QUICK QUICK ») ; `poli.py --force .5` |
| 6 la boutique, LE FLAMANT | `base menu acga tourne bnat`, `S.bnat('fr',2.42)` ; `poli.py --force .35 --sat 1.05` |
| 7 l'accueil, LA SYMPHONIE | `base menu acc` ; `gomme.py` efface le filet de vent dans le ciel, puis `poli.py --force .8 --sat 1.05` |

Pièges : `app=1` seul envoie la page vers le VRAI serveur en ligne : toujours `&serveur=ws://127.0.0.1:8897`. En boutique, ne jamais forcer `GBQ.yaw`
(la voiture et son nom se décalent à gauche) : laisser le plateau tourner et déclencher au bon angle. Changer la voiture d'un pilote passe par
`MULTI.D.voitureBot`, sinon le jeu montre la boîte de secours au lieu du modèle.
