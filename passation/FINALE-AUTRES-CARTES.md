# NUAGES, VILLE, CRYPTO CITY, ESPACE, GROTTES, ACCUEIL : clignotement et finitions (25/12/2026, version ordinateur)

Branche `claude/cartes-peaufinees-e17a91`, réunion avec le Mac comprise (`5c733868a`, v1810). Rien n'est poussé sur `main`, `sw.js` n'est pas touché.
Toutes mes corrections sont réservées à l'ordinateur (`!ALLEGE`) et chacune a son interrupteur `?sans=…`.

**Comment c'est mesuré** : `outils/banc-clignote/qui.cjs decor`, graine 7, 1920 × 1080, poste au maximum, cinq endroits par carte. Un point « clignote » quand il monte puis redescend
(ou l'inverse) de plus de 10 niveaux sur trois images, la caméra avançant de 0,4 m par image. En ‰ de l'écran, sans la route. Pas de durées : l'usine de bots occupe le processeur.

## Le clignotement du décor

| Carte | Avant | Après | Mesuré sur |
|---|---|---|---|
| Nuages, midi | 1,09 ‰ | **0,05 ‰** (0,17 avec le seul travail du Mac) | avant la réunion |
| Nuages, nuit | pas mesuré | 0,05 ‰ | avant la réunion |
| Nuages, orage | pas mesuré | 0,87 ‰, presque tout dans les traits de pluie | avant la réunion |
| Espace : Terre, Mars, Saturne | 0,05 ‰ chacun | 0,05 ‰ chacun | avant la réunion |
| Grottes, cinq ambiances | 0,04 à 0,05 ‰ | 0,04 ‰ (matin) | jeu réuni pour l'après |
| Ville, orage violet | 0,02 ‰ | 0,02 ‰ | jeu réuni, sans puis avec mes réglages |
| Ville, orage jaune | 0,30 ‰ | 0,32 ‰ | jeu réuni, sans puis avec mes réglages |
| Crypto City, midi, sans la pluie d'argent | 0,00 ‰ | 0,00 ‰ | jeu réuni, sans puis avec mes réglages |

⚠ **Un gain annoncé plus tôt était faux.** J'avais donné la ville de 0,29 à 0,03 ‰ : l'« avant » était tombé sur un orage jaune, l'« après » sur un orage violet. À teinte égale, mes réglages de la ville
ne changent pas ce chiffre (lissage temporel coupé : 0,65 puis 0,58 ‰). Ce qu'ils corrigent est dans le temps, pas dans le déplacement (voir Ville).

## Nuages
![Orage : avant à gauche, après à droite](finale-autres-cartes/nuages-orage.jpg)
- **La brume d'orage** (`nuair`) et **la couleur du ciel derrière les nuages lointains** (`nuciel`) : la route au loin sortait en ruban bleu vif et les nuages en silhouettes bleues ; ils se fondent dans le ciel.
- **Le flash noir** (`nunoir`, [photo](finale-autres-cartes/nuages-flash-noir.jpg)) : un nuage entier sortait noir une image, 1,3 fois par seconde de jeu ; 0 sur 574 images après. Le sinus de la carte graphique descend un rien
  sous −1 et la puissance d'un nombre négatif ne vaut rien. Lignes à risque ailleurs : note partagée `POW-NEGATIF-TROUS-NOIRS.md`.
- **Les sauts de finesse** (`nufondfin`) : 161 en 6,2 km, maintenant en fondu. [Midi, avant et après](finale-autres-cartes/nuages-midi.jpg).
- **Le halo rond** du Mac (`halorond`, [photo](finale-autres-cartes/nuages-halo.jpg)) : regardé midi, nuit et orage, gardé.
- Coût à midi (s 300, 1200, 2400, 4000, 6000), surtout grâce au Mac : appels 144, 161, 147, 109, 60 → 107, 129, 122, 92, 55 ; triangles 855 k, 808 k, 687 k, 465 k, 253 k → 649 k, 647 k, 551 k, 343 k, 194 k. Par orage et par pluie : un appel de plus, sur 70 à 115.
- Jeu réuni : matin, soir, nuit et orage regardés à trois endroits, propres, sauf le bord du soir (voir Défauts).

## Espace
![La route à l'ombre : avant à gauche, après à droite](finale-autres-cartes/espace-ombre.jpg)
- **La route noire à l'ombre** (`espombre`) : dos au soleil, 80 à 99 % de ses pixels étaient noir pur. Elle reste sombre, mais sa surface se lit. Ordinateur seulement.
- **Les côtes de la Terre en marches d'escalier** (`espcote`, [photo](finale-autres-cartes/espace-cote.jpg)) : bord net d'un pixel, même Terre peinte.
- Coût : triangles à 0,3 % près. Appels Terre 72, 104, 49, 79, 66 → 74, 106, 51, 81, 68, soit 2 de plus (2 à 4 %) ; Mars et Saturne varient de −1 à +6 selon l'endroit. Mes corrections n'ajoutent aucun objet ; la cause de l'écart n'est pas démontrée.
- Jeu réuni : Terre, Mars et Saturne regardées à quatre endroits, rien à redire.

## Ville et Crypto City
- **Les néons ne clignotent plus** (`nucalme`) : une enseigne sur huit passait d'allumée à éteinte 2,9 fois par seconde, une sur vingt grésillait avec des sauts de 80 %. Maintenant, 2,8 % d'écart au plus entre deux images,
  à clarté moyenne voisine (calcul sur les formules, 1 200 enseignes, 60 s). **Choix d'art** : `?sans=nucalme` rend l'ancien effet si Sacha le préfère.
- **Le bandeau de cours des tours de Crypto** (`cryptofin`) basculait d'un coup de ses chiffres à une couleur unie vers 440 m (53 % d'écart en une image) ; il se fond (0,4 % au pire). Calcul aussi, pas une mesure en course.
- **Le reflet du verre** (`vilcam`, [photo](finale-autres-cartes/crypto-midi.jpg)) était calculé depuis le départ de la route et non depuis la caméra : les façades de Crypto prennent maintenant le soleil.
- Coût : ces trois réglages ne touchent que des programmes de dessin, aucun objet. Crypto, jeu réuni, graine égale : appels 81, 128, 125, 98, 86 → 81, 122, 119, 98, 86 ; triangles 1 % de moins.
- Orage violet regardé avec et sans ([photo](finale-autres-cartes/ville-orage.jpg)) : aucune différence visible, aucun défaut, les reflets sur la route mouillée sont beaux.

## Grottes
![Avant la réunion à gauche, jeu réuni à droite](finale-autres-cartes/grottes.jpg)
- La roche taillée du Mac remplace mon grain, que j'ai abandonné (il n'est plus dans le code). C'est nettement mieux. Cinq ambiances regardées à quatre endroits.
- Coût : appels 73, 46, 76, 111, 138 avant la réunion → 85, 58, 88, 117, 144 après. Les 6 à 12 de plus viennent de la réunion, pas de moi.

## Accueil
![Le liseré : avant à gauche, après à droite](finale-autres-cartes/accueil-lisere.jpg)
- Les taches bleu foncé des petits nuages n'apparaissent plus sur le jeu réuni (regardé nuit, soir, midi).
- Le liseré clair autour des boules est adouci (`nulisere`, dans `code/interface/richesse-3.js`) : regardé la nuit seulement.

## Téléphone
Comparé au texte de la version du Mac (`9a3b72ca9`) avec les interrupteurs à leur valeur de téléphone : mes fichiers y donnent les mêmes programmes, à quelques constantes inutilisées près.
Deux écarts ne viennent pas de moi : quatre `.5001+.4999*sin` dans `grottes-2.js`, et une valeur `uLT` dans `triptyque-bloom.js`.

## Ce qui vient du Mac
Nuages `nuloin`, `nucouture`, `nupeaufond`, `nubordnet`, `nucreux` et le halo `halorond` (`395ce4588`, `1019bb297`, `1abbb17e9`) ; `eauneon`, `scenepied`, `orbtranches`, `solroute` ; tous les réglages des grottes (`grt…`).

## Défauts vus, hors de mes fichiers
1. **Nuages, le soir : un bord vertical orange et violet sous l'horizon** ([photo](finale-autres-cartes/defaut-ciel-soir.jpg) : à gauche le défaut, à droite l'essai). Dans `code/rendu/scene-ciel.js:629` et `:643`, `merArc` étire vers le bas
   la couleur de l'horizon de la photo. Essai fait en direct dans la page, à deux endroits, défaut disparu ; coût non mesuré (neuf lectures au lieu d'une, dans la passe à demi-résolution). Remplacer `vec3 far=…:uTHor;` par :
   ```glsl
   vec3 far=uTHor;{float s9=.34*smoothstep(0.,.12,-y);vec2 h9=normalize(d.xz);vec3 a9=vec3(0.);float p9=0.;for(int i=-4;i<=4;i++){float t9=float(i)*.25,g9=exp(-2.*t9*t9),r9=t9*s9,c9=cos(r9),n9=sin(r9);a9+=g9*phCiel(normalize(vec3(h9.x*c9-h9.y*n9,.008,h9.x*n9+h9.y*c9)));p9+=g9;}if(uPh.x>.001)far=a9/p9;}
   ```
2. **Orage : des encoches sombres à chaque coude de l'éclair** ([photo](finale-autres-cartes/defaut-eclair.jpg)). `eclEcrit` et `filTick` (`code/gameplay/zones-caisses.js`) donnent à chaque segment son propre côté : les rubans s'écartent au coude.
   Remède proposé, pas essayé : au point commun, donner aux deux segments la moyenne de leurs deux côtés.
3. Grottes, grands aplats sombres : matin s 2400 à droite, midi s 300 à droite, soir s 300 à gauche (des salles lointaines vues dans la brume).
4. Terre peinte sur 1024 × 512 seulement et bord de Mars un peu anguleux (`soleil-planete.js`).
5. `cameraPosition` vaut zéro dans les matières Lambert et Basic : corrigé en ville, pas vérifié au canyon, à Jade, aux dunes ni au glacier (note partagée `CAMERAPOSITION-LAMBERT-BASIC.md`).

## Pas vérifié
- Les traînées du lissage temporel à pleine vitesse : aucune vue sur les photos, mais la caméra n'y avançait que de 0,4 m par image.
- Nuages et espace sur le jeu réuni : photos seulement, clignotement et coût non remesurés. Pluie des nuages : pas de ‰.
- Ville par un autre temps que l'orage, Crypto de nuit, accueil adouci le soir et à midi.
- Un vrai téléphone, un autre PC, les images par seconde.
