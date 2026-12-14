# Résultats : démarrage et Survivant sur l'iPhone (session Fable, 14/12/2026)

Branche `demarrage-iphone-fable`, partie d'`origin/audit-demarrage-iphone` (v1759). Rien n'est poussé sur `main`, rien n'est envoyé aux stores.
À lire avec `passation/AUDIT-DEMARRAGE-IPHONE.md` (les mesures sur le vrai iPhone) et `passation/FABLE-GROSSE-SESSION.md` (le plan).
**Tout ce qui suit est mesuré au banc, sur un PC. Rien n'a été vu sur un iPhone : « réglé au banc, à confirmer ».**

## 0. Le banc, et les chiffres de départ (lot 0)

### Ce que le banc simule

`outils/banc-demarrage/puce-iphone.cjs` (partagé par les deux bancs) remplace l'ancien `--lien`, qui répondait « pas encore » sans attendre à `COMPLETION_STATUS_KHR` :

- **file unique** : chaque programme lancé occupe la puce 350 ms (`--lien`), l'un après l'autre, tous contextes confondus ;
- **toute lecture attend** : `COMPLETION_STATUS_KHR` et `LINK_STATUS` attendent leur programme ; uniformes, attributs, journal attendent **toute** la file (audit P3 et P9) ; `readPixels`, `getError`, `checkFramebufferStatus`, `clientWaitSync`, `toDataURL` / `toBlob` / `drawImage` de la toile 3D aussi ;
- après « fini », la première lecture des uniformes coûte encore 30 ms (`--uni`) ;
- un appel bloqué plus de 15 s **coupe le contexte** (`WEBGL_lose_context`), le jeu se recharge ;
- une image dessinée (3D ou film en 2D) pendant que la puce compile coûte 50 ms de plus (`--present`) : sur l'iPhone le film perdait 11,3 s en trous sur 11,6 **sans** que le jeu attende un appel ;
- relevé : chaque blocage de plus de 60 ms avec sa pile entière, par phase (serpent, film, boule, menu, salle, départ, course).

Deux modes. **Pessimiste** (le critère) : toute question bloque. **Hasard** (graine fixe) : la plupart des questions répondent tout de suite, une sur dix mille attend son programme, une première lecture d'uniformes sur trente attend une part de la file. Le mode hasard est calé à la main sur les 19 passages de l'audit : c'est une illustration, pas une loi de l'iPhone.

### Deux choses apprises en le construisant

1. **Sur ce PC, Chrome sans fenêtre refusait WebGL** (carte en liste noire) : l'ancien banc n'y mesurait rien (« Error creating WebGL context »). Corrigé dans `outils/banc-trainees/cdp.cjs` (`--ignore-gpu-blocklist` sous Windows).
2. **Le profil Chrome doit être chaud** (`--profil <dossier>`, un passage d'amorce d'abord). Chrome compile pour de bon chaque programme (D3D11, jusqu'à plusieurs secondes pour les gros), en parallèle quand le jeu les lance tous d'un coup, l'un après l'autre quand il les lance deux par deux. Ce coût du PC n'existe pas sur l'iPhone ; avec un profil neuf il écrasait tout (11 programmes liés en 55 s). Profil chaud : seule la puce simulée compte. **Toutes les mesures de ce document sont faites ainsi**, avant comme après.

### Les commandes

```
# démarrage (profil chaud ; le premier passage sur un profil neuf est une amorce, à jeter)
node outils/banc-demarrage/lancement-froid.cjs --iphone 1 --profil <dossier> [--mode hasard --graine 161] [--q "sans=xxx"] [--suite 1]
# Survivant (essai, 7 bots)
node outils/multi/banc-iphone-survivant.cjs --carte nuages|ville --profil <dossier> [--mode hasard --graine 161] [--q "sans=xxx"]
# tableau (médiane et pire par série)
node outils/banc-demarrage/tableau-iphone.cjs <fichiers.json> [--detail]
```

Le Survivant demande `npm ci` dans `serveur-multi/` (le paquet `ws`).

### v1759 reproduit-il l'audit ? Oui.

| Défaut de l'audit (vrai iPhone) | Au banc, v1759 |
|---|---|
| Gels de plus de 10 s (18 à 35 s à froid) | **33,3 s** d'une seule image sous le serpent (pessimiste, 3 passages : 32,8 / 33,3 / 33,9) ; 14,6 à 15,2 s (hasard) |
| Un appel WebGL de 12,9 s | **14,3 s** dans un seul appel (hasard, graine 162) |
| Coupure de la 3D à 15 s, le jeu repart de zéro | **2 passages sur 3** en hasard (graines 161 et 163) : 4 coupures d'affilée, le jeu ne s'en remet pas ; Survivant hasard : 4 coupures (nuages), 1 (ville) |
| Film à 2 à 16 i/s | **7,1 i/s** (hasard, graine 162), un gel de 8,4 s en plein film |
| Boule à 55 à 80 s | 45,9 s (pessimiste), 53,2 s (hasard sans coupure) : le PC calcule plus vite qu'un iPhone chaud, les attentes de la puce sont les mêmes |
| 93 à 134 programmes avant la boule | 91 (pessimiste), 151 (hasard) ; 80 à 126 en vol en même temps |
| Menu qui gèle après la boule | 3,1 s, menu à 5,5 i/s pendant 10 s (pessimiste) |
| Survivant : gel à l'ouverture, au départ | 4,8 s au menu quand la salle se crée (les photos des bots, `photoLie`), 2,6 s en salle, 1,4 s en course (pessimiste) |

Les mêmes coupables que sur l'iPhone sortent des piles : `lierPret0` sous `lierDemarrage`, `lierScene`, `cielChauffe` ; `froidRendu` (première lecture des uniformes) sous `froidTranche` pendant le film ; `photoLie` sous `carPhoto` ; `lierCourseRendu` ; la passe ACES (`FullScreenQuad.render`).

**Limite connue** : en pessimiste, tout le gel tombe d'un bloc sous le serpent (la première question attend la file entière) ; le film et le Survivant, qui viennent après, trouvent donc une file déjà vide et gèlent moins qu'en vrai (Survivant : 2,6 à 4,8 s au banc, 10 à 32 s sur l'iPhone). Le mode hasard montre les gels tardifs, mais deux fois sur trois il coupe la 3D avant. Le banc dit donc **si** un chemin bloque et **qui** bloque ; la durée exacte d'un gel tardif reste à lire sur l'iPhone.

### Chiffres de départ (v1759, médiane · pire)

Démarrage, 3 passages par mode :

| | Pessimiste | Hasard |
|---|---|---|
| Film (s) | 38,9 · 39,3 | 124,7 · 133,5 |
| Boule (s) | 45,9 · 46,3 | 144,8 · 153,5 |
| Menu (s) | 51,1 · 51,7 | 149,6 · 158,5 |
| Pire gel (s) | 33,3 · 33,9 | 15,2 · 15,2 (coupure) |
| Pire appel bloquant (ms) | 356 · 364 | 15 000 · 15 000 |
| Temps passé bloqué dans des appels (s) | 44,9 · 45,1 | 87,5 · 89 |
| Film (i/s) | 28,1 · 28 | 18,8 · 7,1 |
| Menu (i/s) | 5,5 · 5 | 31,7 · 23 |
| Programmes lancés avant la boule | 91 · 94 | 151 · 151 |
| Programmes en vol en même temps | 80 · 81 | 102 · 126 |
| Coupures de la 3D | 0 · 0 | 4 · 4 |

Survivant, pessimiste, 3 passages par carte (hasard : 1 passage, entre parenthèses) :

| | Nuages | Ville |
|---|---|---|
| Gel au menu, la salle se crée (s) | 4,8 · 4,8 | 4,8 · 4,8 |
| Gel en salle (s) | 2,6 · 2,6 | 2,6 · 2,6 |
| Gel au départ (s) | 0,1 · 0,5 | 0,3 · 0,6 |
| Gel en course (s) | 1,4 · 1,4 | 1,4 · 1,4 |
| Pire appel bloquant (ms) | 1 725 · 1 759 (15 000) | 1 722 · 1 772 (15 000) |
| Course (i/s, PC non ralenti) | 30 · 29,9 | 30 · 29,8 |
| Programmes à l'entrée en course | 145 | 142 |
| Coupures de la 3D | 0 (4) | 0 (1) |

Les résumés de chaque passage, avec les trois pires blocages et leur pile : `passation/mesures-fable/lot0-v1759.json`.

## 1. Tableau avant / après

(rempli au contrôle final, lot 8)

## 2. Par lot

### Lot 0. Un banc qui dit la vérité — fait
- `outils/banc-demarrage/puce-iphone.cjs` (le modèle, les phases, le résumé), `lancement-froid.cjs --iphone 1`, `outils/multi/banc-iphone-survivant.cjs`, `tableau-iphone.cjs`.
- `outils/banc-trainees/cdp.cjs` : Chrome sans fenêtre accepte WebGL sur un PC à carte en liste noire.
- Pas fait : le temps que la puce met à dessiner, la chaleur, la mémoire. Les envois de textures ont une option (`--tex`, ms par mégapixel) qui servira au lot 5.

## 3. À VÉRIFIER SUR L'IPHONE

(rempli au fil des lots)

## 4. Les choix qui attendent Sacha

(rempli au fil des lots)
