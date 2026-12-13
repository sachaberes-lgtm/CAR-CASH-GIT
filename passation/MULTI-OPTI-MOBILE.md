# Passation — optimisation du Survivant pour le téléphone (13/12/2026)

Sacha : « c'est une session d'optimisation du mode multijoueur pour la version mobile. Il faut tout optimiser aussi bien que le reste du jeu ».
Worktree `~/cash-car/multi-mobile`, branche `optimisation-multi-mobile` (partie d'`origin/main` 0c1077a29, v1716). Rien n'est sur main.

## Le banc
`outils/multi/banc-perf-multi.cjs` : lance le serveur de salles sur un port à part (8899, sans journal), un Chrome du Mac sans fenêtre et muet au
format iPhone (390×844, tactile, `?tel=1` = ALLEGE, donc TEL_NATIF vrai), une salle de 7 bots (`?essai=1`), et mesure seconde par seconde de
l'entrée en course à la fin : images 3D vraiment dessinées (`__imagesJeu`), images d'écran, ms de script/tâche (Performance.getMetrics, temps CPU),
appels de `MULTI.image` par la boucle et par le filet. Options : `--cad=30` (cadence forcée, l'iPhone chaud), `--plus=multiraf=1` (un paramètre d'URL),
`--appels=18` (dbgAppels à la 18e seconde), `--profil=1`, `--mourir=1` (pas de pilote : spectateur). Résultats dans `outils/multi/mesures/` (non suivi).
⚠ Sous le verrou : `~/cash-car/verrou-banc.sh prendre "multi-perf"` … `rendre-qui "multi-perf"` dans la même commande. Mac chargé (charge 40 le 13/12) :
juger sur les COMPTES (appels de dessin, images, appels), pas sur les ms.

## Ce qui est fait (aucun pixel ne change, sauf le 1 qui RÉPARE l'image)
1. **La ligne de départ à 10 i/s sur l'app** (MESURÉ : 10,1 images dessinées/s pendant 11 s → 60). La retenue du départ pose `paused` ; sur TEL_NATIF la
   « pause au frais » (hcSaute, `moteur/cadence.js`) redessinait toute la présentation à 10 i/s (2 si la scène passait pour couverte). `?sans=departfroid` = avant.
2. **MULTI.image au rythme des images dessinées** : il avait sa propre boucle rAF à chaque rafraîchissement ; calé à 30 i/s (iPhone chaud) tout le multi
   (poses, flammes, traînées, chocs, sons) tournait 2× par image montrée (4× à 120 Hz). Appelé maintenant par loop juste avant la ligne de départ et le
   rendu (`moteur/boucle-6-hud.js`) ; le rAF n'est plus qu'un filet (si loop ne l'a pas appelé depuis 120 ms). MESURÉ : 914 appels par loop, 1 par le filet
   en 30 s à 30 i/s. Les autres sont posés à l'heure de l'image (16 ms plus justes). `?multiraf=1` = avant.
3. **L'ombre des adversaires en mandataires MOBA** (`voitures/moba-ombre.js` : MOBA_modele / MOBA_copie / MOBA_pretCopie) : MESURÉ 363 → ~286 appels de
   dessin par image en course, l'ombre des 7 autres 82 → 22. Bâtis une fois par modèle (VRAIES), retrouvés dans chaque copie par parcours parallèle.
   Une pièce éteinte par moments (réglage du jeu hors du multi, pièces `lp` de carrosserie et d'essieu) : l'ancien chemin pour cette passe seulement.
   Le PIVOT des chocs est posé dès le modèle (`userData.pivotMulti`, `A.pivot`), sinon le 1er choc changeait le parent des pièces. `?moba_multi=0` = avant ;
   `dbgMobaOmbre().multi`.
4. **viderAutres ne libère plus les modèles partagés** (`userData.multiGarde`) : chaque départ renvoyait toutes les caisses au GPU. Cache VRAIES borné à 12.
5. **L'éliminé sort de la scène** 1,5 s après (plus de matrices recalculées pour rien) ; remis s'il revient.
6. **Les confettis de la ligne** : plus calculés ni dessinés quand la caméra est à plus de 220 m de la grille. **Fuite** : les InstancedMesh du décor
   (treillis, ballons, mâts, guirlandes, confettis) sont libérés au ménage.
7. **Le podium** : ma caisse rebâtie à la fermeture (plus dans le gel du début) ; programmes compilés avant l'horloge (la cérémonie ne saute plus son début) ;
   seules ses propres toiles sont libérées (avant : aussi celles partagées avec le jeu).
8. **Les écrans opaques du Survivant** (choix, entrée, recherche, salle, classement de fin) comptent comme « scène couverte » : 2 i/s dessous au lieu de 30.
9. **Petits** : textes des écrans écrits seulement s'ils changent (lettres à 5 ombres portées repeintes 4×/s), étiquettes au-dessus des autres (style écrit
   seulement s'il change), frottement audio rendu après 1,5 s de silence (+ sorties mortes de la source de bruit), `#mpfBord` gelé sous le HUD calme,
   blasons fabriqués au 1er affichage au lieu du lancement du jeu.
10. **HUD** : `E.hud` ne recale la colonne (calerHud, mise en page forcée) qu'une fois par seconde au plus ; texte du spectateur écrit seulement s'il change.
11. **Confettis immobiles** : une particule cachée déjà mise à zéro n'est plus réécrite chaque image, et la matrice n'est renvoyée au GPU que si elle a changé
   (MESURÉ animConfettis 9,3 → 2,6 ms/s sur le Mac). Dernière mesure en course : ~275 appels de dessin (363 avant), aucune erreur de page.

## Pas fait (pistes des relectures, à reprendre)
- Flammes des autres en InstancedMesh (28 appels → 2) ; caisses des autres fusionnées par matière (le gros des ~130 appels couleur des 7 caisses).
- `#muVign` (alerte du couperet) anime un box-shadow plein écran : 3 couches fixes et l'opacité animée.
- `E.hud` : calerCarte reste à vérifier (calerHud est limité à 1/s).
- Shader de la fumée du départ compilé au 3e feu (SpriteMaterial sans texture) : précompiler le décor sous le chargement (chauffeRendu).
- Réseau (protocole v2 : ne pas renvoyer sa propre pose, heures relatives : −21 %) — demande de redéployer le serveur (Render) : à décider avec Sacha.
- Spectateur : au banc `--mourir=1` la course est passée directement à la fin (pas d'état spectateur vu) ; à refaire.
- Rien n'est vérifié sur le vrai iPhone : faire une partie Survivant sur un build.
