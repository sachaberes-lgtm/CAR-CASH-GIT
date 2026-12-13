# Audit perf du SOLO : ce que le multi a appris, et ce qui reste (13/12/2026)

Demande de Sacha : « si tu trouves des techniques avec le mode multijoueur qui pourraient marcher aussi pour le mode solo, tu les mets aussi sur le
mode solo ». Audit **en lecture seule** sur `optimisation-ultime` (main v1739 intégrée). Aucun fichier du jeu n'a été touché, aucun banc n'a été lancé.
Sources : `passation/MULTI-TEL-FLUIDE.md`, `OPTI-DESSIN-MULTI.md`, `MULTI-OPTI-MOBILE.md`, `DEBUG-MULTI-3.md`, puis `code/moteur/boucle-*.js`,
`code/moteur/cadence.js`, `code/interface/`, `code/gameplay/`, `code/css/`.

**Constat principal.** La plupart des techniques du multi viennent du solo : le multi a rattrapé le solo, il ne l'a pas dépassé. La tranche HUD
de la boucle (`boucle-6-hud.js`) n'écrit déjà qu'en cas de changement, presque partout. Le pré-bâti, la précompilation, la soudure de ma caisse et
les mandataires d'ombre existaient déjà en solo. Les pistes ci-dessous sont donc plus petites que celles du multi. **Aucun gain n'est mesuré sur l'iPhone.**

## 1. Les techniques du multi, une par une : le solo en profite-t-il ?

| Technique du multi | Le solo ? | Où |
|---|---|---|
| Piste d'en face pré-bâtie (`PREB.mu`) | **Oui** : c'est le pré-bâti du solo (`PREB.on` vrai par défaut). | `moteur/piste-prebati.js:278`, appel `moteur/boucle-6-hud.js:328` |
| Précompiler sous le chargement (grille) | **Oui** : `chauffeRendu` au niveau neuf, liaison d'avance `prebLie`, `engChauffe` au menu. | `boucle-6-hud.js:322-323`, `piste-prebati.js:519-546` |
| HUD léger : box-shadow plein écran → opacité d'une couche peinte une fois (`#muVign`) | **Oui pour les grands voiles** : `#feverGlow` (`html.qmHalo`, `css/palier-leger.css:34-44`, posé par `moteur/mobile-tactile.js:14`) et `#pwrFx` (n'anime que l'opacité, `css/socle-4-aura.css:60-63`). **Non pour les petites boucles du HUD de course** (nitro, flow, frénésie) : elles ne s'arrêtent qu'à l'état thermique critique (`hudBrule`). → pistes 2 et 3 | `moteur/cadence.js:251-262` |
| Libellés mis à jour 5×/s au lieu de chaque image | **Rien à faire.** Les équivalents solo (`popSuit`, `dmtSigneSuit`) vivent moins d'une seconde et n'écrivent que si le pixel change. Les minuteurs des pouvoirs n'écrivent qu'au dixième. | `gameplay/pose-verdict.js:129`, `gameplay/demi-tour.js:293`, `boucle-6-hud.js:94-96` |
| Lire `VP` au lieu d'`innerWidth` après une écriture | **Oui dans la boucle** (`popSuit`, `dmtSigneSuit`, `figures-physique.js:318`). **Reste** : l'auto-école (piste 7). `fx3Tag` (`gameplay/frenesie.js:160`) lit encore `innerWidth`, mais personne ne l'appelle plus. | `interface/auto-ecole.js:145-207` |
| N'écrire le DOM que s'il change | **Oui**, presque partout (`loop._xx`, `boucle-6-hud.js:40-124` ; `cashEcrit`, `paintCarHud`, `nx3Tick`). | — |
| Mesures de mise en page 1×/s au plus | **Partiellement.** `hudDortTick` est à 1×/s. `hccTick` relit des styles calculés **3,3×/s** (piste 5), et l'auto-école 4×/s (piste 7). | `moteur/cadence.js:241`, `:316` |
| Tout au rythme de la boucle, pas de rAF à part (`MULTI.image`) | **Oui en course** : rien ne tourne sur son propre rAF. Les rAF à part (`photoTour`, `soldeRoule`) ne servent qu'au garage et aux menus. | — |
| Soudure par matière | **Oui pour MA caisse** (`buildCar`, `fusSoudable`/`fusCle`/`fusMaillage`). **Non pour la meute du Survivant solo** (piste 4). | `voitures/caisse-pieces.js`, `rendu/kit-lumiere.js:5-42` |
| Mandataires d'ombre (MOBA) | **Oui pour MA caisse** : c'est la technique d'origine. **Non pour la meute.** | `voitures/moba-ombre.js` |
| Flammes instanciées | **Inutile pour ma caisse** : 2 pots, ≤ 2 appels à gagner. **Utile pour la meute** (4 cônes par voiture). | `kit-lumiere.js:32-38` |
| LOD des petites pièces au-delà de 72 m | **Rien sur ma caisse** : elle reste toujours près de la caméra. **Utile pour la meute.** | `kit-lumiere.js:5-42` |
| Écrans opaques comptés comme « scène couverte » ; départ froid | **Oui** : c'est le mécanisme du solo (`mortSaute`, `hcSaute`). | `boucle-6-hud.js:276-283` |
| Renvoyer au GPU seulement ce qui a changé (confettis) | **Oui** : les réserves de particules vides ne sont plus renvoyées et finissent par dormir. | `rendu/billets-devises.js:83-105` (`updatePool`) |

## 2. Les pistes pour le solo (classées par gain estimé)

Règle de garde : ce qui **retire de l'image** se garde par `ALLEGE`. Ce qui rend la **même image** moins cher (comme `qmHalo`) se garde par `TEL_NATIF`.
Jamais `IS_MOBILE`. Chaque piste a son interrupteur `?sans=`.

### Piste 1 — Les trous hors de la boucle (100 à 200 ms) : trouver qui les fait avant d'y toucher
- **Où** : la boîte noire de l'app voit des trous jusqu'à 197 ms **entre** deux images, alors que la boucle prend 14 à 26 ms. Le banc multi a vu une fois
  un gel d'environ 430 ms juste après la fin du pré-bâti d'une grotte, hors des tranches, et note que « le solo fait la même chose » (`MULTI-TEL-FLUIDE.md:62-63`).
  Suspects : la liaison des programmes d'avance (`prebLieDecor` → `compileDoux`, `moteur/piste-prebati.js:519-526` ; `prebLie`/`lierPret`, `:527-546`),
  le retour du creusement par le travailleur (grotte), le premier envoi au GPU des textures et tampons de la map pré-bâtie.
- **Correction** : d'abord mesurer. À chaque trou de plus de 80 ms vu par rAF, noter dans `cashcarErr` la **dernière action** faite avant : pas de liaison,
  message du travailleur, `prebPrend`, premier rendu d'un objet. `PVM.trL` (`piste-prebati.js:547`) ne voit que les tranches de la boucle, pas l'après-coup.
  Ensuite seulement : étaler la cause, par exemple un objet à la fois au premier rendu, ou un `renderer.initTexture` par image. Interrupteur : `?sans=trouhors`.
- **Gain estimé** : le plus gros, parce que ces gels se sentent. Mais il est incertain : le coupable n'est pas encore connu.
- **Risque** : faible pour la mesure. Le correctif dépend de ce qu'on trouve.
- **Grosse tâche (Fable)** : un diagnostic sur l'iPhone, puis un correctif.

### Piste 2 — Les pulsations du HUD de course en box-shadow / filter → opacité d'une couche peinte une fois (la recette `muLeger`)
- **Où** (au palier 2, celui de l'iPhone 13 Pro, chaque boucle refait le style et repeint son élément à chaque image d'écran) :
  - `#tNitro.plein::before` : `nxVerrePret`, box-shadow, nitro pleine et pas tenue, c'est-à-dire la plupart du temps (`css/charte-7-details.css:513-514`) ;
  - `#tNitro.bas>.nxJauge` : `daSec`, box-shadow (`css/hud-da.css:154-155`) ;
  - `#flowHud.arme .fSeg` : `hmArme`, box-shadow (`css/hud-maitrise.css:259-260`) ;
  - `#flowHud[data-lv="4"] .fM` : `fx3Bat`, filter + drop-shadow (`css/hud-da.css:456-459`) ;
  - `frBrule`, filter brightness (`css/charte-5-frenesie.css:107,165,169`) ;
  - `hmPlein`, filter, seulement hors `html.ecrLeger` (`css/hud-maitrise.css:33`).
  Aujourd'hui elles ne s'arrêtent qu'à l'état thermique critique (`body.hudBrule`, `moteur/cadence.js:258`, à thermo ≥ 3).
- **Correction** : sous une classe `html.hudCompo` posée sur `TEL_NATIF`, peindre l'état fort **une fois** sur un pseudo-élément, puis animer
  **son opacité** : c'est ce qu'ont fait `qmHalo` pour la frénésie et `muLeger` pour `#muVign`. Pour un `brightness`, une couche blanche en
  `mix-blend-mode:plus-lighter` dont l'opacité bat. Comparer les captures WebKit au pixel. Interrupteur : `?sans=hudcompo`.
- **Gain estimé** : moyen. Le gel de ces boucles a été MESURÉ dans Chrome : −28 % de fil principal par image d'écran, processeur ×4, barre pleine
  (`cadence.js:251-256`). Ici les boucles restent visibles, mais ne coûtent plus que la composition.
- **Risque** : visuel. `brightness` et une couche additive ne donnent pas exactement la même chose, d'où l'A/B nécessaire. Raccourci possible : passer
  `hudBrule` à thermo ≥ 2 (`?sans=hudbrule2`). Mais cela **fige** les boucles, donc change l'image : c'est à Sacha de choisir, et ce serait sous `ALLEGE`.
- **Grosse tâche (Fable)** : 6 boucles, et chacune doit rester identique à l'œil.

### Piste 3 — Les défilements en background-position → translateX
- **Où** :
  - le reflet de la barre de flow, visible toute la course tant qu'un palier tient : `#flowHud .fSeg::after{animation:nbReflet 3.6s}`
    (`css/socle-4-aura.css:411-413` ; aussi `css/charte-5-frenesie.css:81,86`) ;
  - les rayures de la nitro infinie et de l'air infini : `daFile` à 0,25 s et 0,4 s (`css/hud-da.css:160-164`, `:195-197`).
  `background-position` repeint à chaque image. Le gel de `#nitroBar::after` ne vaut que pour les paliers 0 et 1 (`css/palier-leger.css:14-15`).
- **Correction** : le dégradé (ou les rayures) dans une couche intérieure de largeur 300 % (ou plus large d'une période), coupée par `overflow:hidden`,
  qui glisse par `transform:translateX` avec les mêmes temps et la même courbe : **les mêmes pixels**. Gardé par `TEL_NATIF` (`html.hudGlisse`).
  Interrupteur : `?sans=hudglisse`.
- **Gain estimé** : petit à moyen. Une petite repeinte de moins à chaque image pendant toute la course.
- **Risque** : faible. Il faut seulement vérifier le bord arrondi (`border-radius` + `overflow`) dans WebKit.
- **Petite tâche (Opus)**.

### Piste 4 — La meute du Survivant SOLO : soudure, ombre en mandataire, LOD, jets instanciés (seulement si ce mode est encore proposé)
- **Où** : `rendu/kit-lumiere.js:5-42` (`mkPolice`). Chaque voiture de la meute compte 7 maillages, 4 roues, 6 sprites, 1 flaque et 4 cônes de jet,
  avec une ombre portée par environ 11 pièces : de l'ordre de 15 à 18 appels couleur et 11 appels d'ombre par voiture, pour 7 voitures.
  Le mode s'arme par `#survBtn` (`page/ecrans-menus.html:46`, action `surv` dans `moteur/mobile-tactile.js:432,1025`).
- **Correction** : reprendre le multi tel quel. Souder par matière la carrosserie, le capot + le coffre, la cabine, la rampe et les 4 roues
  (`fusSoudable`/`fusCle`/`fusMaillage`, comme `D.souder` dans `multi/multi-depart.js`), en gardant à part les gyros, qui changent de matière.
  Une ombre en mandataire (`MOBA_modele`/`MOBA_copie`). Au-delà de 72 m (retour en deçà de 62 m), `layers.mask=0` sur les halos et les gyros.
  Les 28 cônes de jet en 2 `InstancedMesh` (`multi/multi-trainees.js`). Interrupteurs : `?sans=meutesoude`, `?sans=meutelod`.
- **Gain estimé** : environ 70 appels couleur et 60 appels d'ombre de moins par image, **mais seulement dans ce mode**. Rien dans la course normale.
- **Risque** : moyen. Les roues de la meute tournent-elles ? À vérifier avant de les souder. LOD : aucune pièce visible ne doit disparaître.
- **Grosse tâche (Fable)**. **À faire seulement si Sacha confirme que le Survivant solo est encore joué.**

### Piste 5 — `hccTick` : relire les couches 1×/s au lieu de 3,3×/s
- **Où** : `moteur/cadence.js:316-322`. Toutes les 300 ms en course, `hccVoilable` → `getComputedStyle` + `getAnimations` sur chaque élément pas encore
  voilé (environ 25 ; la pose est étalée). Ces lectures tombent dans la boucle, après les écritures du HUD : un recalcul de style forcé à chaque fois.
- **Correction** : `if(now-HCC.scan<1000)return;` sur `TEL_NATIF`, comme `hudDortTick` et la mesure 1×/s du multi (`E.calerCarte`).
  Le réveil reste immédiat, puisqu'il passe par l'observateur. Interrupteur : `?sans=hcclent`.
- **Gain estimé** : petit, environ 2 recalculs de style forcés de moins par seconde.
- **Risque** : très faible. Un élément devenu invisible garde sa couche jusqu'à 1 s de plus, sans aucun pixel changé.
- **Petite tâche (Opus)**.

### Piste 6 — Le vent (toile 2D plein écran) dans la passe WebGL
- **Où** : `gameplay/boost-depart.js:214` (`ventDessine`), `:261` (`drawSpeedLines`), `:300` (`nfxFiles`). Dès qu'on roule vite, la toile `slCv`
  est effacée puis redessinée à **chaque image** : `clearRect` + jusqu'à 46 `drawImage` en `lighter`. C'est une couche plein écran de plus, que le système
  mélange par-dessus la 3D. Au téléphone chaud, une image sur deux seulement (`mobhVentSaute`).
- **Correction** : d'abord MESURER sur l'iPhone, avec et sans le vent (réduire les animations coupe les filés) : boîte de vol, même map. Si le gain
  vaut la peine, dessiner les traits en quads instanciés additifs dans la passe de sortie (après l'ACES, comme la vignette `VOILES_GL`) et retirer la toile.
  Interrupteur : `?sans=ventgl`.
- **Gain estimé** : inconnu, peut-être moyen. La toile est à 1× sur `ALLEGE` (`SL_K`, `boost-depart.js:173`), mais c'est un calque composé en plus.
- **Risque** : moyen, car le mélange additif se fait sur l'image déjà tonée. Il faut retrouver la même teinte (A/B).
- **Grosse tâche (Fable)**.

### Piste 7 — L'auto-école : plus de mesure 4×/s
- **Où** : `interface/auto-ecole.js:367`. `ecPlace(false)` tourne toutes les 250 ms pendant toute la leçon, c'est-à-dire la 1re course de chaque nouveau joueur.
  Il lit `getBoundingClientRect` (`ecRect`, `:145`), `getComputedStyle(…,'::after')` (`:148-149`) et `innerWidth`/`innerHeight` (`:124-207`),
  après les écritures du HUD.
- **Correction** : `VP.w`/`VP.h` au lieu d'`innerWidth`/`innerHeight`. Ne remesurer qu'à 1×/s, ou quand la vue, l'étape ou le réglage COMMANDES change ;
  le suivi de la caisse reste par projection (`ecCaisse`), sans lecture. Interrupteur : `?sans=ecolelente`.
- **Gain estimé** : petit, et seulement pendant la leçon.
- **Risque** : faible. Le calque pourrait suivre un bouton déplacé avec un temps de retard.
- **Petite tâche (Opus)**.

### Piste 8 — Les dernières allocations par image de la boucle
- **Où** :
  - `moteur/boucle-3-physique.js:239` : une fonction fléchée `(()=>{…})()` est **créée et appelée à chaque image** de conduite tant que `CAM_HEROS.on` est vrai, c'est-à-dire par défaut ;
  - `:135` : `new THREE.Vector3` à chaque billet craché (environ 3/s) ;
  - `rendu/billets-devises.js:31` : un objet `{m,v,…}` poussé à chaque billet.
- **Correction** : sortir la fléchée en fonction nommée hors de la boucle (`camHerosAcc(dt)`), le calcul étant identique. Prendre les vecteurs des billets
  dans une réserve par repère (`b.userData.v`). Pas d'interrupteur : le calcul est identique au bit près. Si un interrupteur est exigé : `?sans=allocam`.
- **Gain estimé** : très petit. Le ramasse-miettes passe moins souvent.
- **Risque** : nul si l'empreinte de la caméra est la même (banc `dbgStep`).
- **Petite tâche (Opus)**.

## 3. Écarté (vérifié, rien à gagner)
- Les minuteries permanentes (`garage-cadrage.js:228`, `atelier-ferme.js:483`, `chute-libre.js:376`) sortent tout de suite hors du garage.
  Celle des commandes (`mobile-tactile.js:563`, 140 ms) ne lit que des styles en ligne.
- `#speedo`, `#money`, `#carInfo` sont masqués sous `body.touch` : la boucle ne leur écrit déjà plus (`boucle-6-hud.js:43-56`).
- Le jus d'écran (`jus-echelle.js:112`) et les filés ne s'effacent qu'une fois quand il n'y a rien à dessiner.
- Le compteur de l'écran de mort sur son propre rAF (`mobile-tactile.js:782`, environ 60/s) est voulu (`?sans=mortfluide`) et ne tourne pas en course.

## Résumé
1. Le solo a déjà presque tout ce que le multi a appris : pré-bâti, précompilation, soudure et ombre en mandataire de ma caisse, HUD qui n'écrit qu'au changement, grands voiles en opacité.
2. Le plus gros gain possible, ce sont les trous hors boucle de 100 à 200 ms (piste 1). Il faut d'abord trouver le coupable : la liaison d'avance, le travailleur ou le premier envoi GPU.
3. Côté HUD, au palier 2 de l'iPhone 13 Pro, des boucles CSS repeignent encore à chaque image : pulsations en box-shadow/filter (piste 2, Fable), défilements en background-position (piste 3, Opus).
4. La meute du Survivant solo n'a ni soudure, ni ombre en mandataire, ni LOD (piste 4), mais ce n'est utile que si Sacha joue encore ce mode.
5. Petites tâches sûres pour Opus : pistes 3, 5, 7 et 8. Aucune n'a été mesurée sur l'iPhone : passer chacune à la boîte de vol avant/après avec son `?sans=`.
