# Résultats : le retour du vrai iPhone sur v1767 (session Fable, 15/12/2026)

Branche `retour-iphone-fable`, partie d'`origin/retour-iphone-v1767` (v1767 + la note du Mac). Rien n'est poussé sur `main`, rien n'est envoyé aux stores.
À lire avec `passation/RETOUR-IPHONE-V1767.md` (la demande, lots A à F) et `passation/RESULTATS-FABLE.md` (la session d'avant, lots 0 à 8).
**Tout ce qui suit est mesuré au banc, sur un PC. Rien n'a été vu sur un iPhone : « réglé au banc, à confirmer ».**

*(Ce document se remplit lot après lot ; le résumé « En bref », les chiffres avant / après et la liste des essais à refaire sur l'iPhone sont écrits au lot F.)*

## A. Un banc qui rame comme un iPhone chaud

### Ce qui a été ajouté aux bancs

Les deux bancs (`outils/banc-demarrage/lancement-froid.cjs --iphone 1` et `outils/multi/banc-iphone-survivant.cjs`) avaient déjà `--cpu N` (`Emulation.setCPUThrottlingRate` de Chrome), mais rien n'était calé ni relevé pour le comparer au téléphone. Ajouté :

- **`resume.vrai`** : les chiffres que le vrai iPhone note lui-même dans sa boîte noire, lus de la même façon — étapes libérées, « prêt en », `programmes` au « prêt » (`renderer.info.programs.length`), nombre d'étapes, ligne `dense`, trous de plus de 120 ms et de plus de 250 ms sous le serpent, le pire, et les six pires avec leur ligne `JS … · GL … · fil …`. `sortie.serpent` garde les 60 derniers trous (`dbgSerpent()`).
- **`--hz 60`** (le défaut avec la puce simulée) : les images de la page arrivent à 60 par seconde quel que soit l'écran du PC. Sans cela, dans une session de bureau à distance, Chrome sans fenêtre tourne à 32 images par seconde et tout le démarrage s'allonge (chaque étape du chargement prend une image).
- **`pcRef_ms`** : la vitesse du PC au moment du passage (une boucle de calcul fixe, la meilleure de cinq), écrite dans chaque sortie. Elle sert à écarter un passage fait pendant que le PC travaillait à autre chose.
- **`BANC_PRIORITE=haute`** (variable d'environnement, Windows) : le Chrome du banc passe en priorité haute. À utiliser quand le PC est occupé.
- **`--cpuprofil "a:b"`** : le profil du processeur entre deux instants du lancement, avec pour chaque image de plus de 250 ms les fonctions qui y ont coûté le plus (temps propre et temps total). C'est l'outil du lot B.
- **`--tot "expr"`** sur le banc du démarrage aussi (il n'existait que sur celui du Survivant) : par exemple `--q "appareil=iPhone14,2" --tot "dbgPiloteSim({t:2})"` pour l'état thermique 2.
- `tableau-iphone.cjs` : six colonnes de plus (étapes, « prêt », pire trou du serpent, trous > 120 et > 250 ms, programmes au « prêt »).

**Une erreur de mesure corrigée au passage.** `--profil <dossier>` (le profil Chrome chaud, obligatoire avec la puce simulée) allumait aussi le profileur de V8 pendant tout le film : toutes les mesures du 14/12 ont été faites avec lui. Il ne s'allume plus que sur `--profil 1`. L'effet sur les chiffres du 14/12 n'a pas été chiffré à part.

### Les conditions du PC, ce 15/12

PC Xeon 4 cœurs, **dans une session de bureau à distance (écran à 32 Hz)**, et **un autre travail occupait environ 80 % du processeur pendant toute la session** (un entraînement de bots lancé ailleurs, laissé tel quel). `pcRef_ms` : 255 à 280. Le 14/12, le PC était libre et à 60 Hz.
Conséquence : même sans ralentissement, le banc d'aujourd'hui est plus lent que celui du 14/12 (film à 13,3 s au lieu de 7,9 s). **Les chiffres de ce document ne se comparent qu'entre eux**, avant et après, mesurés le même soir, en alternance.

### Le calage : N = 5

Tous les passages : v1767, puce simulée, profil Chrome chaud, 60 Hz, priorité haute.

| | Vrai iPhone chaud (th 2) | ×1 | ×4 | **×5**, relancé (`--lien 20`) | **×5**, puce à 350 ms |
|---|---|---|---|---|---|
| Étapes libérées | **23,4 s** | 5,7 | 20,4 | **29,3 · 26,5** | 29,0 |
| « Prêt » (le film peut partir) | **40,8 s** | 13,3 | 30,1 | **37,9 · 37,2** | 47,0 (plafond « lier ») |
| Boule prête | **≈ 49 s** | 20,2 | 51,5 (plafond) | **46,2** · 58,6 (plafond « depart-avance ») | 55,3 |
| Pire trou sous le serpent | **9,66 s** | 1,7 | 9,9 | **13,4 · 12,9** | 12,8 |
| Une image de `loop()` de plusieurs secondes | **3,6 s** | 0,34 | 1,3 | **1,5 à 2,0** (deux par passage) | 2,0 |
| Trous de plus de 120 ms sous le serpent | **52** | 7 | 22 | **25 · 26** | 70 |
| `programmes` au « prêt » | **105** | 91 | 107 | **110** | 118 |
| Le pire pas de l'étape « piste » | **474 ms** | 105 | — | **472** | — |
| Ligne `dense` | 158 im, 4228 ms | 299 im, 1458 ms | 124 im, 3279 ms | 103 im, 4052 ms | 157 im, 4907 ms |

**Retenu : `--cpu 5`.** Le vrai iPhone (cache de la puce à moitié chaud) tombe entre le ×5 relancé et le ×5 à 350 ms : « prêt » 40,8 s entre 37,9 et 47,0 ; boule 49 s entre 46,2 et 55,3 ; 52 trous entre 25 et 70 ; 105 programmes pour 110 ; et le pire pas de la piste est le même à 2 ms près (474 contre 472), ce qui cale le calcul pur.

**Ce que le ×5 reproduit :**
- la durée d'ensemble (« prêt », boule) ;
- **les 105 programmes au « prêt »** : 91 sans ralentissement, 107 à 110 dès que le démarrage est lent. Ce n'est donc pas une différence entre le banc et l'iPhone, c'est un effet de la lenteur (voir le lot C) ;
- des images de `loop()` de 1,5 à 2 s juste à la fin des étapes ;
- le filet des 15 s de `chargementTick` : à ×6 (trop lent, non retenu) il se déclenche et donne la même signature que l'iPhone, en plus fort : `trou 13312 ms · JS image loop 12957 + étape garage 2770`. À ×5 il passe à 2 s près (les étapes durent 12,6 à 13 s après la première image).

**Ce que le ×5 ne reproduit pas, ou mal :**
- **La lecture du script est trop lente au banc.** Le premier grand trou (12,9 à 13,4 s) est la lecture du script du jeu par Chrome ralenti, dont 4,5 s d'un seul `texImage2D` à la création du moteur de rendu : c'est Chrome sous Windows qui démarre sa carte graphique (`#renderer 4630 ms` au banc, **29 ms** sur l'iPhone). Sur l'iPhone la toile 3D existe à 4 s, au banc à 13,7 s.
- **Ce qui suit est donc trop court au banc** : de la toile au « prêt », 24 s au banc contre 37 s sur l'iPhone. Les deux erreurs se compensent dans le total. Un N plus grand rapprocherait la suite mais éloignerait encore le début.
- **Les gels du film et du menu** (1,2 à 1,9 s sur l'iPhone) : 0,1 à 0,4 s au banc.
- **Le trou de 9,66 s de l'iPhone** n'est pas identifié (sa ligne est perdue). Au banc, le trou de cette taille est la lecture du script ; sur l'iPhone il tombe très probablement après (le filet des 15 s s'est déclenché à 19,7 s alors que les étapes ne demandent que 4 s de calcul à ×5 : le fil était pris ailleurs une dizaine de secondes).
- Le Survivant n'a pas de mesure sur l'iPhone en v1767 : rien à quoi le comparer.

### Le Survivant, ralenti ×5 (v1767, nuages, 7 bots, relancé)

| | ×1 | ×5 |
|---|---|---|
| Film · boule · menu | 13,3 · 20,3 · 25,3 s | 38,3 · 45,3 · 50,5 s |
| Pire gel au menu | 0,1 s | 0,4 s |
| Pire gel dans la salle (le Survivant ouvert, avant le départ) | 1,0 s | **6,1 s** |
| Pire gel au départ (décompte et 8 premières secondes) | 0,1 s | **5,7 s** |
| Pire gel en course | 0,2 s | 0,1 s |
| Images par seconde : salle · départ · course | 30 · 59 · 59 | 10 · 9 · 17 |
| Coupure de la 3D, erreur | 0 | 0 |

Un seul passage de chaque. À ×5 la salle et le départ gèlent 6 s : c'est du calcul (aucun appel WebGL ne bloque plus de 30 ms). Le Survivant ralenti n'est pas dans les lots B à E ; il est noté ici pour la suite.

### Les commandes

```
# démarrage, iPhone chaud, relancé puis « premier lancement » (profil Chrome chaud ; le premier passage sur un profil neuf est une amorce, à jeter)
BANC_PRIORITE=haute node outils/banc-demarrage/lancement-froid.cjs --iphone 1 --reel 1 --profil <dossier> --cpu 5 --lien 20
BANC_PRIORITE=haute node outils/banc-demarrage/lancement-froid.cjs --iphone 1 --reel 1 --profil <dossier> --cpu 5 --lien 350
# le profil du processeur des 48 premières secondes
… --cpu 5 --lien 20 --cpuprofil 0:48
# Survivant
BANC_PRIORITE=haute node outils/multi/banc-iphone-survivant.cjs --carte nuages --profil <dossier> --cpu 5 --lien 20
```

Les passages du calage sont rangés dans `passation/mesures-fable/retour-lotA-v1767.json`.
