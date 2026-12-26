# LES CHARGEMENTS DE L'APP (25 et 26 décembre 2026, branche `chargement`, v1819 à v1830)

Demande de Sacha : « le temps de chargement de lancement, et quand on lance des parties, il est trop long, essaye de le réduire au maximum ».
Précisions : seulement l'app iPhone (« le Vercel, ça va »), et seulement deux moments : du lancement au menu, et le départ d'une partie solo (JOUER, REJOUER, RECOMMENCER).
Le Survivant et les passages de map n'ont pas été travaillés, seulement contrôlés.

## La cause
Juste après une installation, la puce de l'iPhone met 0,5 à 0,8 s à préparer CHAQUE programme de dessin (« shader »), et le jeu en attendait des dizaines avant de se montrer. Ensuite (tous les lancements suivants) ils sont en
cache et l'attente vient d'ailleurs : la lecture du script, les étapes en série, le film qui attendait la fin de tout, la grotte taillée en entier.

## Ce qui a changé (une correction = un interrupteur, code/interface/vite-app.js)
| Version | Nom (`?sans=vite…`) | Ce qui change |
|---|---|---|
| v1819 | film, menu | le film part tout de suite, dessiné par un ouvrier, le jeu charge dessous ; le menu n'attend que ce qu'il montre |
| v1820 | halo | 1 programme de halo au lieu de 9 pendant le lancement |
| v1821 | passe | 2 programmes « passe-partout » au lieu de 13 pour la peinture et les petits objets |
| v1822 | lecture | la puce travaille dès la lecture de la page, pendant les étapes |
| v1823 | ordre | le voile du départ n'attend que ce qui se voit ; la route part la première à la puce |
| v1824 | suite | la puce ne se repose plus entre le film et la première course ; la map du prochain départ est préparée d'avance |
| v1825 | oeil | le menu n'attend plus les objets qu'il ne montre pas |
| v1826 | trait, vue, file, loupe | JOUER ne prépare plus que ce que la première image montre |
| v1827 | leger | tant que la puce travaille après une installation, une partie ne COMMENCE pas par la jade ni la ville (les portails y vont toujours) |
| v1828 | avant | le film part avant même la lecture du script du jeu, et ne se fige plus |
| v1829 | grotte | le menu, JOUER et REJOUER n'attendent plus que la grotte soit taillée jusqu'au portail |
`?sans=vite` éteint tout. Le site ne passe par aucun de ces chemins (`EN_APP`).

## Résultats (banc Chrome, processeur ralenti 2,5 fois, 30 images/s, joueur pressé qui touche dès 1 s)
| | v1818 | v1828 et v1829 |
|---|---|---|
| Lancement → menu, juste après une installation (781 ms par programme) | 42 à 46 s | 8,0 à 8,5 s |
| Lancement → menu, les fois suivantes | 8,6 à 9,7 s | 4,1 à 4,6 s ; 5,5 à 6,2 s quand la grotte est tirée (une fois sur six) |
| JOUER 1 s après le menu, juste après une installation | 16,3 s (nuages) · 23,0 s (canyon) | 4,7 à 5,1 s (nuages) · 5,6 à 6,5 s (canyon) · 3,8 s (grotte) · 6,5 s (espace) |
| JOUER, les fois suivantes | 2,5 s | 2,5 à 2,7 s (pas de gain : 1,9 s de piqué voulu, le reste ne se voit presque pas) |
| REJOUER, les fois suivantes | 0,6 à 1,4 s ; 4,3 s vers la grotte | 0,4 à 0,9 s ; 1,2 à 2,3 s vers la jade ; vers la grotte 1,6 s après 4 s d'écran de fin, plus si on tape tout de suite |
| RECOMMENCER, les fois suivantes | 1,1 s | 0,9 à 1,6 s (pas de gain : c'était déjà court) |
Joueur qui attend le mot « TOUCHE » : 11,7 s de film et rien d'autre (vraie coquille, simulateur : 11,69 et 11,70 s ; avant la v1828 : 12,6 s et un film figé 1,7 s à son départ).

Mesure de contrôle du 26/12 vers 14 h 25, les deux versions l'une après l'autre sur un Mac saturé par d'autres essais (donc tout est gonflé, seul l'écart compte) :
juste après une installation, menu 46,0 → 9,6 s, JOUER (canyon) 23,1 → 5,6 s, REJOUER (grotte) 9,1 → 5,9 s ; les fois suivantes, menu 10,7 → 5,7 s, JOUER 2,8 → 2,8 s.
REJOUER vers la grotte 1,5 s après la fin de partie : 5,6 s sans la correction v1829, 4,0 s avec.

## Ce qui reste, et pourquoi
- **Le film d'intro lui-même : 11,7 s** pour qui attend (boule 6,9 s, texte 4,1 s, fondu 0,7 s). C'est la mise en scène demandée, pas du chargement. À ne raccourcir que si Sacha le veut.
- **Le piqué de JOUER : 1,9 s**, voulu aussi.
- **Juste après une installation**, les programmes que la première image montre vraiment (6 à 8) à 0,5-0,8 s chacun, deux à la fois. Plus de deux à la fois ferait dépasser les 15 s au-delà desquelles iOS coupe la 3D.
- **À chaud** : lecture du script (~1 s), étapes (~1,5 s), menu prêt.
- **La grotte** (une fois sur six) : ~1,5 s de plus au lancement, le temps de la creuser dans l'ouvrier. REJOUER vers elle attend aussi ce creusement, sauf si on reste quelques secondes sur l'écran de fin.
  (Un essai qui FORCE grotte → grotte montre 3 s de calcul dans `resetGame` : ce n'est pas un bug, `prebDecorG` ne prépare pas la map où l'on est, et le tirage ne donne jamais deux fois la même de suite.)

## Essayé sans résultat, ou écarté
`transferToImageBitmap` et planche de la boule découpée (rien de mieux que l'image posée telle quelle) · plus de deux programmes à la fois (risque des 15 s) · les 7 programmes du menu envoyés avant le gros script (textes vite périmés)
· RECOMMENCER bâti d'avance, « monde 2 » (0,35 s) pendant le piqué, fusion des planètes et des satellites : possibles, gains de moins de 0,5 s, pas faits.

## Deux faits de WebKit, prouvés au simulateur
1. Tant qu'un `OffscreenCanvas` d'un ouvrier pose une image, un verrou fait attendre la page dès qu'elle met ses calques à jour (même un simple `ctx.font=`). D'où le film figé 1,7 s : corrigé en v1828.
2. Dessiner ne fait qu'ENVOYER le dessin : pour savoir ce que coûte une image, il faut relire un point (`getImageData`).

## Contrôles
- Monde complet : `manque: 0` à chaque départ de chaque map, rien du décor dans « PAS VU ». Grotte v1829, avec et sans la correction : même grille, 493 maillages et 1 059 597 sommets identiques (positions et couleurs), 0 tronçon différent sur 842 (magma) et 673 (glace).
- Vraie app dans le simulateur (la coquille iOS, pas Safari) : départs filmés en canyon, grotte (deux météos), nuages et ville, entiers dès que le voile se lève.
- Ordinateur : lancement et course sans erreur ; six maps photographiées en v1818 et v1828, mêmes images.
- Portails (v1829, sans travail dessus) : nuages → grotte puis → espace, prêts d'avance, `manque: 0`.
- Survivant (format iPhone, contre le serveur d'essai local) : course à 8 partie, 59 images/s, aucune erreur.

## Pas prouvé
Rien n'a été essayé sur un vrai iPhone (rien n'est installé, décision de Sacha du 25/12). À vérifier d'abord là-bas : le temps juste après une installation, et la fluidité du film pendant que la puce travaille.

## Mesurer
`node outils/banc-chargement/chrono.mjs lent=781 cpu=2.5 carte=canyon meteo=soir graine=3 passes=amorce,chaud suite=jouer,rejouer,recommence menu=1` (mode d'emploi en tête du fichier ; `lent=15` = lancements suivants ;
`tape=0` = joueur qui attend « TOUCHE » ; `q=sans=vite<nom>` = une correction éteinte ; `dir=` = la page de l'app). Un Mac chargé fausse tout : lire la ligne « Mac : référence » (150 à 175 ms au calme).
