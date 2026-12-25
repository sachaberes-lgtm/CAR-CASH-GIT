# Session finale ordinateur — état au 24/12/2026, 23 h

Branche `finale-ordinateur` (dossier `CASH-CAR-finale-ordi`). RIEN n'est poussé ni publié ; `cashcar-vNNN` pas encore monté (main = v1790).
Elle contient aussi la branche `optimisation-ordi-vercel` faite sur le Mac (nuages sans fentes, halo rond) : ces deux-là changent AUSSI le téléphone.

## Fait (ordinateur seulement, le téléphone garde son image)
- Forêt de Jade refaite (`code/maps/jade-foret.js`, `?sans=jadeforet`, `?sans=jadelisiere`).
- L'air de Jade : brume couleur du ciel, mer de nuages jusqu'à l'horizon (`JADE_AIR`, `?sans=jadeair`) ; orage et nuit lisibles ; lueur de l'heure derrière les monts peints.
- Le grain de la roche lu dans une texture 3D (`JADE_GRAIN`, `?sans=jadegrain`) : 163 → 120-128 ms et 184 → 133-136 ms par image sur la puce Intel P530, même aspect.
- Lissage temporel sur toutes les cartes (`code/rendu/lissage-temporel.js`, `?sans=lisse`, `dbgLissage()`).
- Grain fin de la route de près (`BETON_FIN`, `?sans=betonfin`), étiré avec la vitesse (sinon il grésille : 16 ‰).
- Accueil : GARAGE, ACHAT, RÉGLAGES n'ont plus la première rangée de pixels rognée sur une petite fenêtre (téléphone compris).

## Mesuré
- Clignotement à Jade (graine 7, midi, 1920×1080, pas de 8 cm) : 6,26 ‰ sans lissage, 1,2 à 1,7 ‰ avec.
- Coût du lissage : dans le bruit de la mesure (116/124, 160/152, 159/157 ms, puis 91/89/86).
- Téléphone (`?tel=1`, Jade midi), contre `d1fef27c7` : 99 programmes de la carte graphique sur 99 identiques, à une ligne vide près ; mêmes nombres de formes et de textures.
- Changements de finesse des monts en avançant (pas de 10 cm, lissage coupé, 3 endroits de 12 m) : aucun saut de grande surface.

## Regardé
Jade midi, soir, matin, orage (graines 7 et 23) ; nuages, ville, orbite, grotte en vraie course (pas de traînée d'image) ; accueil, garage, achat, réglages, missions, choix du mode, pause, explosion, série de connexion dans la vraie page.
⚠ `labo.cjs` photographie un canyon bâti autour de la route du MENU : pour le canyon, `outils/banc-routes/canyon-final/oeil.cjs`.

## Reste
1. Réunir `claude/chargement-fluide-421402`, `claude/detection-ordinateur-73e02f`, `claude/canyon-sans-defaut-aed9c1`, `claude/cartes-peaufinees-e17a91` (index.html : recoller depuis `code/`).
2. Contrôle avant / après de toutes les cartes sur l'ensemble réuni, montée de version, puis l'accord de Sacha avant `main`.
Banc : `node outils/banc-clignote/labo.cjs` (mode d'emploi en tête ; `--chauffe 10` avec le lissage).

## Depuis 23 h (état au 25/12/2026, 0 h 10)
- **Sessions en pause jusqu'à 3 h** (demande de Sacha), travail enregistré : `e27f49757` chargement, `bd1e565d1` détection, `eab644522` canyon, `1dd40f423` cartes. Aucun des quatre n'est à fusionner tel quel. Reprise à 3 h, échéance 5 h 15, fin de l'ensemble avant 7 h 30.
- Réunis dans `finale-ordinateur` : canyon jusqu'à `d38521652`, cartes jusqu'à `d2cc653e0`, sans conflit.
- **À-coups de Jade** : le modèle détaillé d'une montagne partait d'un bloc à la carte graphique (jusqu'à 17 Mo, 262 ms figées, plus 130 ms de conversion). Il part par morceaux (`finEnvoiG`, `code/maps/jade-1.js` ; `?sans=finenvoi` = avant). Aucune tâche longue ensuite ; image identique.
- **Lissage** allégé : 10 lectures au lieu de 14, 2,7 ms de moins par image sur Intel HD P530, clignotement 1,90 pour mille (22 à 38 avant le lissage).
- **Aucun programme compilé ni gros envoi en course** sur nuages, ville, crypto, grotte, espace, jade (`outils/banc-clignote/accrocs.js`). Canyon : pas mesuré, la commande du banc a échoué. Crypto : un nettoyage de mémoire du navigateur de 128 ms sur ce PC à 100 %, laissé.
- JOUER « perdu » une fois sur deux ou trois : c'était le banc (il appuyait 0,1 à 0,3 s après l'ouverture, la protection contre le double-clic l'ignore). Un second clic part. Rien à corriger dans le jeu ; `labo.cjs` attend maintenant l'ouverture du menu.
- **Téléphone, à trancher avant de publier** : comparé à `d1fef27c7`, le menu en `?tel=1` a changé depuis la réunion des cartes. 16 programmes sur 97 diffèrent (11 de flou du halo, lus deux texels à la fois ; 5 autres) et il y a 7 géométries de moins. Le halo vient de `1abbb17e9` (branche du Mac). Seul le MENU a été comparé (la carte de l'adresse n'y joue pas) : les courses restent à comparer. Construction du site : code 0 sur `797ae4f75`.

## Réunion avec le Mac (25/12/2026, 3 h 05 à 3 h 25)
- `origin/session-12h` (v1810, 114 commits du Mac) est fusionnée : `5c733868a`, puis `cad575a6f`. Publier cette branche publie donc AUSSI le travail du Mac.
- Règle : l'ordinateur garde ses versions (forêt, air et bord des feuilles de Jade ; gros pixels, coulées et couleurs de la roche du canyon ; tunnel d'arrivée `CY_ROCHE`), le téléphone garde celles du Mac.
- Pris au Mac pour les deux : grottes (roche taillée, basalte, salles fondues), vautours, bouchons et galerie du canyon (`CY_ENVERS`), forme et collision du tube (`CY_VOUROC`). Notre tube et notre grain des grottes sont retirés.
- Tubes comparés en images à l'ordinateur (graine 7, matin et nuit) : celui du Mac se lit comme un trou, le nôtre comme un bouchon avec une fissure brune. Ajout : une faible clarté la nuit dans le tube, à l'ordinateur (`CY_TUBN`, `?sans=cytubnuit`).
- Construction du site : code 0. Garde des images : passée. Jade filmée en course : propre, 0 erreur graphique.
- Téléphone en course contre la version du Mac (nuages, canyon, jade) : les seules différences sont les corrections de l'éclair noir et des satellites filtrés, que la session des cartes a réservées à l'ordinateur (`ea8d3df5d`, à fusionner). À refaire sur l'ensemble final.
- Échéance avancée par Sacha : tout réuni avant 5 h ; sessions attendues à 4 h 30 avec un commit « PRÊT À FUSIONNER ».
- Outils dans le dossier temporaire de la session : `fusion.sh <branche>`, `js/cadence.cjs <dossier>` (conflit prévu avec la détection), `js/telc.cjs` (téléphone en course, avant = `zz-mac.html` à recréer depuis `origin/session-12h`), `attend.sh`.

## Clôture (25/12/2026, 4 h 30) — remplace les points ouverts plus haut
- Les quatre branches sont réunies (`01e5b86ec` chargement, `43630aadc` détection, `40cd2a0e9` canyon, `d214d98c4` cartes) ; `origin/session-12h` (v1811) et `origin/main` n'ont rien de plus. Version montée : `cashcar-v1812`. Rien n'est poussé.
- Téléphone « à trancher » : réglé. En course sur sept cartes, 151 programmes contre 154 dans la version du Mac ; les écarts sont des protections contre les pixels noirs, un nom changé et du texte inactif. Le halo est celui du Mac.
- Contrôles sur l'ensemble : assembleur (395 morceaux), `garde-allege.sh`, `outils/noms-orphelins.cjs` (aucun nom nouveau), `vercel-build.sh` code 0, dix courses (régime automatique et `?poste=max`) sans erreur graphique.
- Éclairs recousus : 130 coudes relevés, écart 0 (`?sans=eclcoude` = avant ; la mesure « avant » a échoué, le banc n'a pas trouvé d'éclair).
- Rapport pour Sacha : `passation/FINALE-RAPPORT.md`.
- **4 h 50, dernier changement** (`a810c5b49`) : le lissage temporel tourne aussi en mode allégé, en course (`LISSE_LEG`), et son recalage prend la taille entière de la cible (`ENT`, `rendu/lissage-temporel.js`). Contrôles refaits après lui : assembleur, `garde-allege.sh`, `noms-orphelins`, `vercel-build.sh` code 0, sept cartes en course, téléphone en course sur Jade (aucune trace du lissage dans ses programmes). La vraie première visite (intro, menu, course) n'a pas été rejouée après ce changement.

## Publication et deuxième session (25/12/2026, à partir de 7 h 05)
- **v1812 PUBLIÉE à 7 h 17** (Sacha : « Oui, publie ») : `ca7a163b3` poussé sur `main` en avance directe, sans force. Le Mac avait déjà poussé la v1811 (`517a50ba5`) sur `main` ; elle est comprise dedans.
- GitHub a signalé en passant : « Bypassed rule violations, Changes must be made through a pull request ». Le compte de Sacha a le droit de passer outre cette règle de `main`.
- Sacha avait ouvert le travail jusqu'à 18 h, puis l'a ramené à un seul tour (« finis juste le tour que tu fais la puis finis ton travail bien ») : sessions rendues à 8 h 45 au plus tard, puis réunion, contrôles, rapport. Pas de deuxième vague.
- Huit chantiers : `jade-max`, `ecrans-pc`, `voitures-effets`, `navigateurs` (nouveaux, partis de `ca7a163b3`), et la deuxième passe de chargement, détection, canyon, autres cartes.
- La suite n'est PAS couverte par ce « Oui, publie » : la prochaine version attend un nouvel accord.

## Clôture de la v1814 (25/12/2026, 9 h 15)
- Les huit chantiers sont réunis dans `finale-ordinateur`, plus deux retouches de 9 h (noms des voitures en boutique, reflets des néons). Code du jeu : `d28afe7e1`, puis le seul numéro `cashcar-v1814`. **RIEN n'est poussé : la v1814 attend l'accord de Sacha.**
- Contrôles, chiffres et limites : `passation/FINALE-RAPPORT.md`, première moitié.
- ⚠ Banc des voitures : la fiche n° 63 (LA GROUPE B) est une voiture RETIRÉE, vide. La mettre au volant à la main (`level=63`) rend la position de la caméra « NaN » et l'écran noir pour de bon. Un joueur ne peut pas y arriver : `code/sauvegarde.js:169` remet la voiture 0. Prendre les numéros dans `CARS.findIndex`, pas en comptant les lignes.
- Pour publier : `git fetch`, vérifier que `origin/main` est toujours compris dans la branche, puis avance directe de `main` (jamais de force).
- Le Mac a 56 commits d'avance sur `session-12h` à 9 h 10, non compris ici ; quelques fichiers à réunir à la main.

## v1814 PUBLIÉE (25/12/2026, 12 h 00)
- Sacha : « Oui, publie ». `cec21cbc7` poussé sur `main` en avance directe, sans force. GitHub a signalé une règle « passer par une demande de fusion » que le compte a le droit de passer.
- Vérifié sur le vrai site : `version.json` = `cec21cbc7`, `cashcar-v1814`, `jeu.b52aba12a7.js`, les 20 fichiers de la page répondent ; première visite complète sans erreur (prêt 16,3 s, menu 28,0 s, JOUER → course 2,3 s, pire à-coup du départ 356 ms, puce Intel) ; courses sur Jade et dans l'espace sans erreur.
- Vu sur les photos : pendant une secousse de la voiture, sa plaque se brouille et ses bords font des marches un instant. La 1812 fait pareil (planche côte à côte) : pas une régression, une finition possible du lissage temporel quand la caisse bouge vite.
- La copie publiée n'a pas `dbgScene` (publie-allege) : un banc lancé sur le vrai site ne doit pas l'appeler.
- Le Mac (`origin/session-12h`, « v1813 ») doit repartir de `main` et prendre un numéro au-dessus de 1814 avant de publier. Conflits connus : voir « Clôture de la v1814 ».
- La suite n'est PAS couverte par ce « Oui, publie ».

## v1815 PRÊTE, pas publiée (25/12/2026)
- Un seul changement : `CY_NUITD` (`code/maps/canyon-relief.js`) allumé d'office sur l'ordinateur, choix « B » de Sacha. Le téléphone ne change pas (`CY_PC`).
- Vérifié sur `67614b259` : la nuit change et revient pareille après matin et orage ; matin et orage identiques à l'octet près (strates) ; réglage automatique et MAX ; téléphone identique avec et sans ; aucune erreur ; `vercel-build.sh` code 0 (`jeu.bb95145ce2.js`).
- Attend l'accord de Sacha pour partir sur `main`.
