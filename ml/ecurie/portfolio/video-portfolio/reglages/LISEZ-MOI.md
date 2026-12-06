# Les réglages communs de la vidéo : mode d'emploi

Fait le 6/12/2026 par la session `charte-son`. **Une seule règle : toute image de la vidéo passe par l'encodeur commun.** Les sept fichiers de
chapitre s'assemblent alors sans réencodage : c'est prouvé plus bas.

## Les réglages (tout est dans `reglages.json`, qu'on ne change pas pour un chapitre)

| quoi | réglage |
|---|---|
| image | 1920 × 1080, 60 i/s constantes (échelle 60000, chaque image dure 1000) ; source acceptée : 1920×1080 ou 3840×2160 (ramenée en 1080p par l'encodeur, moyenne 2×2 en lumière linéaire) |
| vidéo | H.264 High 4.2, libx264 `preset slow`, **CRF 14**, plafond 60 Mb/s (VBV), GOP fermé d'au plus 30 images (IDR aussi à chaque coupe), 3 images B, `aq-mode=3`, yuv420p |
| couleur | BT.709 (primaires, transfert, matrice), plage limitée (Y 16..235) ; conversion RVB → YUV faite par l'encodeur commun, avec un tramage fixe d'un demi-pas (pas de marches dans les ciels de nuit) |
| son des chapitres | WAV flottant 32 bits, 48 kHz, stéréo, **exactement images × 800 échantillons**, à côté du MP4 (même nom) : les sons du jeu seuls, sans musique |
| son final | un seul encodage AAC-LC 320 kb/s 48 kHz, à la fin, par `assembler.cjs`, sur le mixage de la session chef (-14 LUFS : voir `../son/`) |
| étalonnage | `etalonnage.js` : noirs posés (3 %), contraste en S (1,18 autour de 0,42, pied et épaule doux), vibrance 0,22, ombres violettes et hautes lumières dorées très légères ; le noir reste noir, le blanc reste blanc |
| lueur | halo des néons en lumière linéaire (seuil 0,55, force 0,30, flou gaussien de rayon 7 au quart de la taille), sur le **film** seulement |
| graphisme | l'habillage (la charte) est posé **après** l'étalonnage : ses couleurs restent exactes |

Pourquoi CRF 14 : mesuré le 6/12 sur 6 s de panoramiques rapides (sources sans perte, comparées image par image par `comparer.cjs`). CRF 14 :
PSNR Y moyen 49,9 dB, pire image 44,3 dB, 13 Mb/s. CRF 16 : 49,0 / 43,0. CRF 18 : 48,1 / 41,7. Le jeu rendu en 4K ramené en 1080p aura plus de
détails : compter 15 à 40 Mb/s, au plus 60. Cinq minutes font alors 0,6 à 1,5 Go.

## Fabriquer un fichier de chapitre (le chemin normal)

La page de fabrication (celle du studio, d'un chapitre ou de la charte) charge trois scripts, servis par `serveur.cjs` :

```html
<script src="/depot/ml/ecurie/portfolio/video-portfolio/reglages/mp4.js"></script>
<script src="/depot/ml/ecurie/portfolio/video-portfolio/reglages/etalonnage.js"></script>
<script src="/depot/ml/ecurie/portfolio/video-portfolio/reglages/encodeur.js"></script>
```

```js
const enc = await EncodeurCommun.ouvrir({ nom: '2-le-jeu.mp4', images: 2100 });  // la durée du script, en images ; le nom est relatif au dossier de sortie
for (let i = 0; i < 2100; i++) {
  // … dessiner l'image i : le jeu dans `film` (canvas 1920x1080 ou 3840x2160), la charte dans `habillage` (canvas transparent)
  await enc.image({ film: canvasDuJeu, habillage: canvasCharte, coupe: estUneCoupe });
}
// flou de mouvement : enc.accumuler(sousImage) n fois, puis enc.image({ film: 'accumule', habillage })
enc.son(gauche, droite);           // Float32Array 48 kHz : les sons du jeu (sinon un silence de la bonne longueur)
const bilan = await enc.fermer();  // bilan.ok, bilan.erreurs, images, débit… (verifier.cjs a déjà tourné)
```

Puis, sans fenêtre, sous le verrou du banc, depuis la racine du dépôt :

```bash
VIDEO_LABO=… node ml/ecurie/portfolio/video-portfolio/reglages/lancer-page.cjs <dossier-de-la-page> "<page.html?params>" "$VIDEO_LABO/<session>/<sous-dossier>" --qui "<session> <quoi>"
```

`lancer-page.cjs` prend le verrou du banc (`verrou-banc.sh`), lance le serveur local et Chrome **muet**, sans fenêtre et avec un profil neuf. Il suit
`window.__etat` jusqu'à `FINI…` ou `ECHEC…`, écrit `window.__resultat` à côté, puis ferme tout et rend le verrou, même après un échec. Les
images vont du navigateur à ffmpeg par le serveur (`/video/…`), en I420, sans jamais passer par le disque. Le serveur colle ensuite le WAV en
aperçu (AAC) et vérifie le fichier.

Sortie : `<nom>.mp4` (vidéo + aperçu du son) et `<nom>.wav` (les sons du jeu, au échantillon près). La vitesse mesurée va de 4 à 7 images par
seconde avec libx264 `slow` sur le Mac chargé : compter environ 4 min pour 1 000 images.

## Poser la charte sur un plan du studio

Le studio applique lui-même l'étalonnage commun et la lueur, sur ses images encore en flottant. Il sort ses plans en H.264 **CRF 8**
(`reglages.json`, « intermediaire »). Un chapitre les relit image par image, exactement, et ne les ré-étalonne pas :

```html
<script src="/depot/ml/ecurie/portfolio/video-portfolio/reglages/lecteur-plan.js"></script>
```
```js
const plan = await LecteurPlan.ouvrir('/labo/studio/films/<plan>/<plan>.mp4');      // /labo/ = $VIDEO_LABO, servi par serveur.cjs
const img = await plan.image(i);                                                      // l'image i (ordre d'affichage), un VideoFrame
await enc.image({ film: img, filmEtalonne: true, habillage: canvasCharte }); img.close();
```

Contrôlé le 6/12 (`essai/essai-lecteur.html` + `essai/controle-lecteur.cjs`) : les 300 images, lues dans l'ordre puis par sauts, ont le même
plan Y que le décodage de ffmpeg, au bit près.

## Vérifier, comparer, assembler

```bash
node reglages/verifier.cjs <chapitre.mp4> --images N      # tout ce qui doit être vrai (avcC de référence, IDR au départ, GOP, couleur, WAV…)
node reglages/comparer.cjs <a> <b>                        # PSNR image par image, PAR RANG (le filtre psnr de ffmpeg apparie mal : voir plus bas)
node reglages/assembler.cjs <sortie.mp4> <ch1.mp4> … <ch7.mp4> [--son mix.wav] [--preuve]
swift reglages/essai/lire-avfoundation.swift <fichier.mp4> # second décodeur, celui d'Apple (QuickTime)
```

## La preuve de l'assemblage sans réencodage (6/12/2026)

Deux clips d'essai (`essai/essai-encodeur.html?clip=A` : 120 images, `?clip=B` : 180 images) ont des contenus et des longueurs différents.
Ils ont été fabriqués dans deux navigateurs lancés l'un après l'autre, puis assemblés par `assembler.cjs … --preuve` :

- la description du flux (avcC) est la même pour les deux, et c'est elle qui est inscrite dans `reglages.json` comme référence ;
- les 300 paquets compressés de la sortie sont identiques, à l'octet près et dans l'ordre, à ceux des deux clips : **aucun réencodage** ;
- les 300 images décodées sont identiques au bit près (empreintes `framemd5`) ;
- le son AAC dure exactement 5,000 s pour 300 images, et le second décodeur (AVFoundation) lit 300 images, 60 i/s, BT.709 en plage limitée et
  240 000 échantillons : l'amorce de l'AAC est bien retirée ;
- l'étalonnage du shader est égal à la référence JS à 0,215/255 près sur 35 937 couleurs (`essai-encodeur.html?controle=1`).

Les fichiers de la preuve sont dans le labo, sous `charte-son/essais/assemblage/` (`AB-preuve.json`).

## Les pièges trouvés

1. **ffmpeg modifie les images clés en collant** : sans `-auto_convert 0`, le démultiplexeur concat ajoute la SPS et la PPS (43 octets) devant
   chaque image clé. L'image décodée ne change pas, mais ce n'est plus une copie exacte. `assembler.cjs` met l'option.
2. **Le filtre `psnr` / `libvmaf` de ffmpeg apparie les images par leur horodatage.** Entre un MKV (horloge 1/1000) et un MP4 (1/15360), il a
   comparé des images voisines et inventé des « images ratées » à 26 dB juste après les coupes. `comparer.cjs` compare par rang, et toutes les
   images étaient bonnes.
3. **Un grain temporel synthétique fait exploser le débit** (160 Mb/s à CRF 14). Le jeu n'a pas de grain : n'en ajoutez pas.
4. **Le disque** : une source sans perte de 6 s pèse 170 Mo. Ne jamais garder de suite d'images ; les essais se jettent après la mesure.
5. **Taches noires sur les lumières fortes (corrigé le 6/12, trouvé par le studio).** Film + lueur peut dépasser 1. La courbe en S calcule
   `pow((1 − v)/(1 − pivot), contraste)`, qui donne NaN pour v > 1, et le pixel sortait NOIR (explosions, rubans de nitro). `etalonner()`
   borne maintenant à [0, 1] avant la courbe, en JS comme en GLSL. Entre 0 et 1, le résultat est identique au bit près. Un fichier encodé
   avant ce correctif avec la lueur (film non étalonné par le studio) peut avoir ces taches : il faut le refaire.

## Le secours sans ffmpeg

`EncodeurCommun.ouvrir({ …, moteur: 'webcodecs' })` passe par l'encodeur H.264 matériel du navigateur (40 Mb/s, MP4 écrit en flux par
`mp4.js`). Essayé le 6/12 : 120 images, description de flux constante (`reglages.json`, « secours »), lu par AVFoundation, mais **elle n'est pas celle de libx264** : un fichier
de secours ne s'assemble pas sans réencodage avec les autres. Ce chemin ne sert que si ffmpeg disparaît.

## Ce que fait ffmpeg mieux que le navigateur (pour mémoire, Sacha l'a installé le 6/12)

- libx264 : meilleure qualité au même débit que l'encodeur matériel, et images B ;
- collage sans réencodage (`concat -c copy`) et contrôles (`ffprobe`, `framemd5`) ;
- AAC avec liste d'édition propre, `loudnorm` / `ebur128` pour le -14 LUFS, `lut3d` (la table `node reglages/etalonnage.js --cube > etalonnage.cube` est la même courbe que
  l'encodeur, sans la lueur : pour qui devrait étalonner un plan venu d'ailleurs).
