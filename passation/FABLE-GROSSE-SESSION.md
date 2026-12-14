# Passation : réparer le démarrage et le Survivant (longue session, PC Xeon)

Écrite le 14/12/2026. Lis d'abord `CLAUDE.md`, puis `passation/AUDIT-DEMARRAGE-IPHONE.md` (les mesures sur le vrai iPhone). Tu as la journée, pas d'iPhone ni de Mac, et Sacha n'est pas devant l'écran.

## Le but

Le premier lancement et l'entrée dans le Survivant gèlent pendant des dizaines de secondes sur l'iPhone, et iOS coupe parfois la 3D, ce qui relance le jeu. Il faut que ça n'arrive plus, sans retirer d'effets visibles sur l'ordinateur.

| Objectif, sur le banc rendu fidèle (lot 0) | Aujourd'hui sur l'iPhone | Cible |
|---|---|---|
| Appel WebGL bloquant le plus long | 12,9 s (15 s = coupure) | < 250 ms |
| Film à froid | 2 à 16 i/s | ≥ 28 i/s, aucun gel > 150 ms |
| Boule prête à froid | 55 à 80 s | < 20 s |
| Boule prête relancé | 25 à 50 s | < 8 s |
| Programmes liés avant la boule | 93 à 134 | ≤ 50 |
| Plus long gel à l'ouverture du Survivant | 10 à 32 s | < 250 ms |
| Plus long gel au départ du Survivant | 9 à 20 s | < 250 ms |
| Survivant à 8, téléphone déjà chaud | 8 à 11 i/s | 30 i/s tenus |

Ce sont des objectifs. Si l'un est hors d'atteinte, dis-le avec la mesure ; ne change pas le banc pour le faire passer.

## Les deux faits à ne pas oublier

1. Sur l'iPhone, TOUTE lecture d'un programme peut attendre la file de la puce, `COMPLETION_STATUS_KHR` compris. « Lié » ne garantit pas que la première lecture des uniformes sera immédiate.
2. Un appel qui dépasse 15 s fait perdre le contexte 3D.

Donc on ne peut pas cacher 50 s de compilation derrière une animation dessinée par la même puce. Il faut **compiler moins, plus tard, et par petites quantités**.

## Règles du travail

- Branche `demarrage-iphone-fable`, partie d'`origin/audit-demarrage-iphone` (= v1759 + cet audit). Un commit par lot. **Ne pousse ni ne fusionne sur `main`**, n'envoie rien aux stores. Pousse ta branche de travail à chaque lot fini : le dépôt est public, n'y mets ni identifiant ni chemin personnel.
- `VERSION PRINCIPALE/index.html` est fabriqué : modifie `code/`, puis `node code/assembler.cjs`, puis `--verifier`. Commits `code/` + index.html ensemble, `cashcar-vNNN` +1 dans `sw.js`.
- Une correction = un interrupteur `?sans=xxx` qui rend le comportement d'avant.
- Ce qui retire de l'image se garde sur `ALLEGE` ou `TEL_NATIF`, jamais `IS_MOBILE`. L'ordinateur garde son image.
- Avant chaque commit : `node code/assembler.cjs --verifier`, `node outils/garde-demarrage.cjs`, `sh garde-allege.sh`, `sh garde-charte.sh`.
- Navigateur de test sans son. N'arrête que les processus que tu as lancés.
- Choix réversible : prends le plus prudent, note-le, continue. Si un lot résiste après deux essais sérieux, écris ce que tu as appris et passe au suivant.

## Les lots, dans l'ordre

### Lot 0. Un banc qui dit la vérité (avant toute correction)
`outils/banc-demarrage/lancement-froid.cjs`, option `--lien`, ligne « FROID ». Ajoute un mode `--iphone 1` :
- file unique : chaque programme lancé occupe la puce `--lien` ms, l'un après l'autre ;
- **toute** lecture de programme, `COMPLETION_STATUS_KHR` (0x91B1) compris, attend que la file soit vidée jusqu'au programme demandé ;
- les autres appels synchrones (`readPixels`, `checkFramebufferStatus`, `getError`, `clientWaitSync`) attendent aussi la file ;
- après « fini », la première lecture des uniformes ou attributs coûte encore un délai réglable ;
- un appel bloqué plus de 15 s déclenche `WEBGL_lose_context.loseContext()` ;
- relevé : chaque blocage > 60 ms avec sa pile entière.

Sur l'iPhone, la plupart des questions répondent vite et quelques-unes attendent tout. Garde donc deux modes : pessimiste (toujours bloquant) et aléatoire à graine fixe. Le pessimiste sert de critère.
Cale-le à 350 ms par programme et vérifie que v1759 y reproduit l'audit : gels de plus de 10 s, film sous 16 i/s, coupure à 15 s. **Tant qu'il ne reproduit pas ces défauts, ne corrige rien.** Fais la même chose pour le Survivant avec `outils/multi/banc-tel-survivant.cjs` ou `banc-perf-multi.cjs`.
Écris les chiffres de départ dans `passation/RESULTATS-FABLE.md`.

### Lot 1. Plus aucun blocage long (le plus urgent)
- **Un seul endroit** pose des questions à la puce. `lierPret0`, `froidReste`, `lierPassesPretes`, `chauffeRendu` (il a sa propre boucle de `COMPLETION_STATUS`) lisent son résultat gardé, sans rien demander.
- Au plus 2 ou 3 programmes en vol, jamais 100. C'est ce qui borne la pire attente : 3 × 350 ms, pas 35 s. Essaie aussi 1 seul.
- Une seule question à la fois, sur le plus ancien, pas avant la durée attendue (apprise sur les précédents) ; on s'arrête au premier « non ».
- `photoLie` (`code/interface/photos-films.js`) ne compile plus de force sur le téléphone : il lance en doux et reprend la photo plus tard. Garde la raison de son existence : une photo prise trop tôt sort vide (commentaire au-dessus).
- `checkShaderErrors` : coupé partout sur `TEL_NATIF`, sauf mode banc. Cela vise les `getProgramInfoLog` de `photoLie`, `ventGlRendu`, les passes de l'image, `engVigRendRT`. ⚠ Le couper ne supprime pas l'attente, elle passe à la lecture suivante : ces chemins doivent aussi lancer en doux.
- Les chemins qui échappent au garde (`lierGardee` ne connaît que trois scènes ; hors course, tout ce qui n'est pas une scène passe à côté) : fais-en l'inventaire et couvre-les.

### Lot 2. Perdre la 3D sans tout perdre
`code/rendu/palier-appareil.js` (`ctxRecharge`, les deux `webglcontextlost`). Après une coupure, la page rechargée refait le même démarrage et peut recouper. Le relancement doit partir en mode minimum : un programme en vol, pas de film, pas de photos, scène de menu réduite. Attends que la 3D soit disponible avant `new THREE.WebGLRenderer` (erreurs `getShaderPrecisionFormat` et `Y.autoReset`).

### Lot 3. Deux fois moins de programmes (le vrai gain)
- Dresse la liste des programmes : nom de matière, clé, écran, moment où il devient visible. Range-la dans `passation/PROGRAMMES.md`.
- Trois paquets : nécessaire au menu / nécessaire à la première course / le reste. Seul le premier est compilé avant la boule. Cible ≤ 50.
- Fusionne ce qui ne diffère que par une option : `customProgramCacheKey`, brouillard, nombre de lumières, `vertexColors`, `alphaTest`, `transparent`. Remplace des `#define` par des uniformes quand l'image est identique.
- Compare les images avant / après au pixel sur l'ordinateur, par paires, à graine fixe.

### Lot 4. Un démarrage simple
- À froid, le film et la compilation ne se partagent plus la puce. Ordre : serpent natif + paquet « menu » par petits morceaux, film seul, écran titre. Le reste se compile au menu, au repos, un par un, et s'arrête dès qu'on touche l'écran.
- `INTRO_PLAFOND` ne doit plus lancer le film quand rien n'est prêt.
- Au premier lancement, prépare derrière un interrupteur un film court, ou remplacé par une animation CSS `transform` / `opacity`, qu'iOS anime sans la page. Ne remplace pas le film d'origine quand le cache est chaud : c'est un choix artistique de Sacha, présente-lui les deux.
- Le serpent natif se retire à 45 s (`app-ios/ios/App/App/JeuViewController.swift`). Il doit rester tant que la page n'a pas dit qu'elle prend la suite, avec un filet plus long. Tu ne peux pas compiler ce Swift : garde la retouche minime et signale-la.
- L'écran titre ne se montre pas sans la voiture : attends ses programmes (ceux que `lierScene` cache).

### Lot 5. Les autres coûts du démarrage
Textures de `chargeTexturesG` (tailles, nombre, étalement, `createImageBitmap`), le `putImageData` de 0,4 à 2,7 s (trouve l'appelant : ceux du code sont dans `maps/`, `rendu/`, `interface/`), le « coup de l'appui pré-rendu » de 1,1 à 6,7 s.

### Lot 6. Survivant : ouverture et départ
- Photos des bots : des images déjà faites, livrées avec le jeu (une par voiture, plus l'habit), au lieu d'une compilation par photo. À défaut, la silhouette existante, et la photo après la course.
- `premMoteursTic` ne tourne pas pendant que l'on entre en salle.
- Tout ce que la course demande est prêt AVANT le signal « prêt » au serveur, ou simplifié. Le compte à rebours ne commence pas sur un téléphone figé. Ne change pas le protocole du serveur sans compatibilité avec les anciennes apps.
- Les 31 programmes de `lierCourseRendu` : les mêmes que la course solo si possible.

### Lot 7. Survivant : la course
- Si le téléphone est déjà à l'état thermique 2 au départ, le pilote (`code/moteur/pilote-qualite.js`) part tout de suite au cran où il finit de toute façon (K8 à K10), au lieu de 25 s à ~10 i/s, et remonte ensuite.
- Sous 15 i/s pendant 2 s, il saute plusieurs crans.
- Profile une image à 8 voitures : appels de dessin, adversaires, traînées, ombres, passes plein écran. Les ajouts du 13/12 (`passation/GRAPHISMES-PLUS.md`, `VENT-LEGER.md`) sont les premiers à éteindre au rouge.
- Vérifie que le solo ne perd rien.

### Lot 8. Contrôle final
Tous les bancs du lot 0, trois passages par version, en alternant avant / après. Solo, menu, garage, boutique, Survivant entier. Puis relis tout le diff en cherchant ce qui pourrait casser un ordinateur ou un vieux téléphone.

## Ce que tu rends

`passation/RESULTATS-FABLE.md` :
1. tableau avant / après, médiane et pire cas, avec la commande de chaque mesure ;
2. par lot : fait, pas fait, pourquoi, interrupteur, commit ;
3. **À VÉRIFIER SUR L'IPHONE** : la liste courte des essais à refaire avec `outils/banc-iphone-demarrage/`, avec les `sans=` à comparer. Minimum : 3 passages à froid, 3 relances, 3 Survivant nuages, 3 ville, téléphone au même état thermique ;
4. les choix qui attendent Sacha.

N'écris jamais « réglé sur iPhone » : tu ne peux pas le voir. Écris « réglé au banc, à confirmer ».
