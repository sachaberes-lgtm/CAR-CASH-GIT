# L'échelle en pixel : le composant commun des chapitres 3, 6 et 7

Propriétaire : la session `ch3` (6/12/2026). `echelle.js` dessine l'échelle des bots, 30 barreaux et l'expert à part, **image par image, sans
horloge ni hasard** : la même image se dessine toujours pareil (rendu sans écran, image n°i). Tout ce qui bouge est écrit dans une **partition**
(des données). Exemples vivants : `exemple.html?scene=ch3|ch6|ch7&jouer=1` (servi par `../outils/serveur.js`, port 8793).

## Ce qu'on voit

- Un **escalier** de 30 marches montant de gauche à droite (disposition `escalier`, par défaut ; le haut à gauche reste libre pour le texte),
  une petite voiture pixel par marche, du **cyan** (barreau 1) au **violet** puis au **rose** (barreau 30). Ou une **échelle droite** au centre
  (`colonne`).
- **L'expert** : une voiture d'or plus grande, sur un socle d'or **à part**, au-dessus et à droite du barreau 30, séparé par trois points
  (le vide). Quand il est allumé, un halo d'or respire (une période de 88 images, deux temps de garage-lofi ; `respiration`).
- Le fond (`Echelle.fond`) : la nuit violette et des étoiles fixes, avec une parallaxe légère qui suit la caméra.

## Les quatre états (d'un barreau comme de l'expert)

| état | ce qu'on voit | sens dans la vidéo |
|---|---|---|
| `absent` | rien | |
| `eteint` | marche et voiture en creux, gris-violet | un niveau sans bot |
| `contour` | marche et voiture en **contour néon** de leur couleur | **le but** : une place à remplir (chapitre 3) |
| `allume` | marche et voiture **pleines**, lumineuses | un bot qui existe (chapitre 6 : 1 à 6 ; l'expert) |

Les passages se jouent tout seuls, sur `duree` images (9 par défaut) : depuis `absent`, la marche se trace de gauche à droite avec un éclair et
la voiture tombe en place, ses pixels s'assemblant au hasard fixe ; vers `allume`, un éclair blanc puis la couleur monte du bas ; vers `eteint`,
un néon qui clignote et meurt ; vers `absent`, les pixels se défont.

## La partition

```js
const partition={
  geometrie:{disposition:'escalier'},          /* ou 'colonne' ; options : x0, x1, yBas, yHaut, P (taille d'un pixel), xExpert, yExpert, PExpert,
                                                  vide:false (pas de trois points entre la marche 30 et le socle : socle collé, ch3) */
  evenements:[                                 /* dans n'importe quel ordre ; un événement part de l'état d'arrivée du précédent */
    {image:0,   barreaux:'tous', etat:'eteint', duree:0},   /* barreaux : 'tous', 'a-b', un nombre, ou une liste [1,2,3] */
    {image:40,  barreaux:[1],    etat:'allume', duree:12},
    {image:150, expert:'allume', duree:14}
  ].concat(Echelle.suite(1,30,615,10.976,'contour')),     /* un barreau par pas (pas : un nombre d'images, ou une fonction (n,k) → image) */
  camera:[{image:615,zoom:2.6,cible:1},{image:966,zoom:1,cible:'tout',courbe:'sortie'}],  /* cible : 'tout', 'expert', n°, {x,y} ; courbes : lin, doux, entree, sortie */
  numeros:[1,10,20,30],                        /* les numéros fixes sous les marches */
  compteur:{debut:615,fin:1010},               /* le grand chiffre qui suit la dernière marche posée */
  lueur:1, respire:true, respiration:88,
  calqueDevant:(gn,image,geo)=>{ … }           /* un dessin de plus DANS le repère de l'échelle (la main de robot du chapitre 7) */
};
Echelle.fond(g,image,partition);               /* g : le contexte 2D du canevas, n'importe quelle taille (tout est dessiné depuis 1920 × 1080) */
const r=Echelle.dessiner(g,image,partition);   /* r.geo (positions de chaque marche, voiture, socle), r.cam, r.transform (la matrice de la caméra) */
```

`Echelle.geometrie(opts)` et `Echelle.etats(partition,image)` marchent aussi dans node (`require('./echelle.js')`), pour placer un texte ou
calculer une image sans navigateur. `Echelle.PALETTE` se remplace par la charte commune quand elle arrive (mêmes clés). `Echelle.couleur(n)`
donne la couleur d'un barreau ; `Echelle.voiture(...)` dessine une voiture pixel hors de l'échelle.

## La forme courte, et le balayage (demandes de `ch6`)

```js
Echelle.simple(g, {allumes:[1,2,3,4,5,6], expert:true, balayage:0.4}, image);   /* un état fixe ; balayage : 0 → 1, sur les barreaux 7 à 29 */
```

Le **balayage** est une lumière qui court le long des marches (`balayageDe`, `balayageA`, 7 et 29 par défaut) : elles frémissent à son
passage et **restent éteintes**. Dans une partition : `balayage:{debut, fin, de:7, a:29}` (en images). Exemple : `exemple.html?scene=ch6&jouer=1`.

## Pour le chapitre 6 (4:02–4:10) et le chapitre 7 (4:10–4:22)

- **ch6** : partir de `barreaux:'tous', etat:'eteint'` et `expert:'eteint'` à l'image 0 (`duree:0`), puis allumer 1 à 6 (`Echelle.suite(1,6,…,'allume')`)
  et l'expert. Le milieu reste éteint : « ENTRE LES DEUX : RIEN ». C'est la vérité de `ml/ecurie/ECHELLE.md` (version 1) : à main humaine,
  des bots tiennent les paliers 1 à 6, rien de 7 à 30.
- **ch7** : la même échelle avec son trou ; la main de robot dorée se dessine dans `calqueDevant` (même repère, même caméra) ; « prête à
  allumer tous les barreaux d'un coup » = `{barreaux:'7-30', etat:'allume', duree:10}`, « puis se retire » = un `eteint` plus lent (`duree:24`).
- Pour que l'échelle se reconnaisse d'un chapitre à l'autre : même disposition, même caméra de fin (`zoom 1, cible 'tout'`), même palette.

## L'honnêteté

Au chapitre 3, les 30 voitures sont en **contour** (le défi : un bot par niveau, que personne n'a encore) et seule l'expert est pleine (il existe :
`d1760aa670de`, `ml/ecurie/PASSATION.md`). Un barreau `allume` veut dire « ce bot existe » : ne l'allumer que pour un niveau tenu dans les données.
