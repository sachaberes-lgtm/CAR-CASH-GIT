# Retour du vrai iPhone sur v1767 : ce que Fable doit faire maintenant (15/12/2026)

Écrite le 15/12/2026 au soir, sur le Mac, après avoir installé v1767 (`demarrage-iphone-fable`, ef241e2c1) en vraie app (build 139) sur l'iPhone 13 Pro de Sacha.
Lis d'abord `CLAUDE.md`, puis `passation/RESULTATS-FABLE.md` (tes lots 0 à 8), puis cette note. Le journal brut est dans `passation/mesures-iphone/v1767-15-12.txt`.

## En bref

- **Au banc, v1767 tenait ses promesses. Sur l'iPhone chaud, une partie seulement.** Plus de coupure de la 3D, plus d'appel WebGL bloqué des dizaines de secondes. Mais l'écran reste figé jusqu'à **9,7 s** sous le serpent, et la boule n'est prête que vers **49 s**.
- **Ce qui reste n'est plus surtout la puce : c'est le calcul.** Les gros trous sont notés `JS image loop 3617 ms … GL - · fil bloqué`. Ton banc simule l'attente de la puce, pas un processeur d'iPhone chaud trois à cinq fois plus lent que le PC.
- **La mesure est faible** : un seul passage utile, sur un téléphone chaud. Ne conclus rien de définitif. Fabrique d'abord de quoi reproduire, puis corrige.

## Ce qui a été mesuré

Conditions : iPhone 13 Pro (iPhone14,2), état thermique **2 (« sérieux »)**, batterie 45 %, branché au Mac. Il sortait d'une partie de 445 s en v1759, et une musique jouait dans une autre app. Le cache de la puce était **à moitié chaud** : un premier lancement de v1767, voir plus bas, avait déjà lié 51 programmes. Un seul passage.

| | Ton banc, v1767 (relancé, médiane) | Vrai iPhone, v1767 |
|---|---|---|
| Étapes de chargement libérées (`etapes`) | ≈ 4,7 s | **23,4 s** |
| Le film peut partir (`lier` libéré, « prêt ») | 7,9 s | **40,8 s** |
| Boule prête | 14,8 s | **≈ 49 s** |
| Pire trou sous le serpent | 1,7 · 1,9 s | **9,66 s** (et un autre de 4,4 s : `JS image loop 3617 + étape piste 474`, fil bloqué, `GL -`) |
| Trous de plus de 120 ms sous le serpent | — | **52** |
| Images du film jusqu'à la boule | — | 193 images, dont 106 de plus de 20 ms, pire 1,84 s |
| Gels notés (`gel`) pendant le film et au menu (`inGarage garMenuH titreCiel`) | — | 4,4 s · 1,4 s · 1,2 s · 1,8 s · 1,9 s |
| `renderer.info.programs` au « prêt » | 36 à 45 avant la boule | **105** |
| Étapes de chargement | — | 67 (les tranches), `dense 158 im, 10 tôles, 4228 ms` |
| Coupure de la 3D | 0 | 0 |
| Erreur JS, panne | 0 | 0 |

Juste avant l'installation, en v1759, la partie de 445 s s'était terminée en urgence : `ROUGE tenu 9 s à K10`, `K10→12 (SURVIE) · N1 · urgence · ratés 59,6 %`, puis `memoire | fin 445 s … programmes 183 · partie n°3 · map nuages`. C'est l'état du téléphone au départ de la mesure : chaud, et pilote au plancher.

**Le premier lancement de v1767 n'a rien donné d'exploitable.** Il a été lancé juste après l'installation : `attend « etapes »` toutes les 5 s, `étapes 1` pendant 30 s, puis `PLAFOND 30 s, manque « etapes »`, et plus rien. Les minuteries tournaient (`introPoll`), la boucle `loop()` non : la page était sans doute cachée (app pas au premier plan, ou écran éteint), donc pas de `requestAnimationFrame`. Le filet des 15 s de `chargementTick` est dans la boucle et n'a donc pas joué. À traiter, mais en dernier : voir le lot E.

**Le Swift compile.** Le build Release a réussi avec ta constante de `JeuViewController.swift` (filet du serpent natif à 120 s). Le comportement des 120 s n'a pas été regardé.

**Pas encore mesuré sur l'iPhone :** le Survivant en v1767, le vrai premier lancement à froid (app supprimée), le téléphone frais.

## Ce qu'il faut faire, dans l'ordre

Mêmes règles que `FABLE-GROSSE-SESSION.md` :
- une branche à toi, partie de `origin/retour-iphone-v1767` (= v1767 + cette note), un commit par lot, branche poussée après chaque lot, **jamais `main`**, rien aux stores ;
- un interrupteur `?sans=xxx` par correction ;
- les allègements sur `ALLEGE` ou `TEL_NATIF` (ou ton `TEL_PUCE`), jamais `IS_MOBILE` ;
- les quatre gardes avant chaque commit, `cashcar-vNNN` +1 ;
- le dépôt est public : aucun identifiant d'appareil.

### Lot A. Un banc qui rame comme un iPhone chaud (d'abord, avant toute correction)

Le banc de puce (`outils/banc-demarrage/puce-iphone.cjs`) ne ralentit pas le processeur. Ajoute un **ralentissement du processeur** :
- `Emulation.setCPUThrottlingRate` de CDP, réglable par une option `--cpu N` des deux bancs (`lancement-froid.cjs`, `banc-iphone-survivant.cjs`) ;
- cale N pour retrouver l'iPhone chaud du tableau ci-dessus : étapes libérées vers 23 s, un trou « image loop » de plusieurs secondes, la boule vers 45-50 s ;
- garde la puce simulée en même temps, en relancé (`--lien 20`) **et** à 350 ms.

Note dans `RESULTATS` le N retenu et ce qu'il reproduit, ou ne reproduit pas. Si rien ne colle, dis-le et passe au lot B avec ce que tu as.

### Lot B. Trouver qui prend 3,6 s dans une seule image de `loop()` sous le serpent

Le trou de 4,4 s à 19,7 s est noté `JS image loop 3617 + étape piste 474` : une seule image de la boucle a calculé 3,6 s. Le trou de 9,66 s a perdu sa ligne détaillée (boîte noire pleine).
- Avec le banc du lot A, profile cette phase et nomme le coupable. Candidats, sans preuve : `denseTick` (`dense 158 im … 4228 ms`), les tôles, le départ d'avance, `paqChauffeTour`, le pré-bâti de la piste.
- Toute tâche de plus de **50 ms au processeur iPhone** se coupe en tranches, avec le même budget que `chargeTranches`, en mesurant le temps et pas en comptant des pas : un pas qui prend 8 ms au PC en prend 30 sur l'iPhone chaud.
- Vise : aucun trou de plus de 250 ms sous le serpent au banc ralenti.

### Lot C. Pourquoi 105 programmes au « prêt », et pas 36 à 45

Le banc annonçait 36 à 45 programmes avant la boule ; l'iPhone en avait 105 au « prêt ». Vérifie d'abord que les deux chiffres mesurent la même chose : la ligne `chargement` prend `renderer.info.programs.length`, ton tableau compte peut-être autrement.
- Si l'iPhone en lie vraiment le double, trouve ce qui entre dans le paquet « menu » sur un vrai iPhone et pas au banc. Pistes : `TEL_PUCE` vrai sur l'iPhone mais un chemin qui teste `?tel=1`, la map tirée, la qualité N1 au lieu de N2, la chauffe d'un palier qui change en route (`pilote : N2 → N1 (menu)` à 24 s).
- `?guichetqui=1` nomme qui demande chaque programme : prévois une ligne de boîte noire qui en garde le compte par demandeur, puisque Sacha ne lira pas la console.

### Lot D. Les gels de 1,2 à 1,9 s au menu (`titreCiel`, `inGarage`, `garMenuH`)

Quatre gels de 1,2 à 4,4 s entre 19 et 52 s, tous notés avec le même état `post figDir bvF touch inGarage garMenuH titreCiel`. Trouve ce qui tourne dans cet état : le ciel de l'écran titre, l'atelier, les photos. Coupe-le en tranches ou repousse-le après la boule. Même cible : moins de 250 ms au banc ralenti.

### Lot E. La boîte noire : ne plus perdre le début d'un lancement

`code/page/debut-corps.html` ne garde que 80 entrées : une partie de 7 min plus un lancement suffisent à effacer le début. Garde à part un **résumé du dernier lancement**, une seule clé réécrite à chaque lancement : instants `etapes`, `lier`, film, boule, menu ; les 5 pires trous avec leur ligne `JS … GL …` ; `th` et la batterie au départ ; programmes au « prêt » ; ligne « guichet ». Il faut que `lire-banc.sh`, ou un petit lecteur à côté, l'affiche en tête.

Ensuite, le cas de la page cachée : si `document.hidden` est vrai au lancement, ne pas compter ce temps dans les plafonds, et noter une ligne « lancé caché » pour que le passage soit écarté. Ne change rien d'autre au démarrage pour ça.

### Lot F. Contrôle

- Banc ralenti du lot A, avant / après en alternance, relancé et premier lancement : même format que ta partie 1.
- `ordi-sain.cjs` : l'ordinateur ne bouge pas.
- Termine par `passation/RESULTATS-RETOUR-IPHONE.md` : chiffres avant / après au banc ralenti, ce qui n'a pas été atteint, et **la liste courte des passages à refaire sur l'iPhone**.

## Ce que le Mac refera ensuite (pas toi)

Sur l'app de mesure « CC BANC » (`sh app-ios/outils/app-banc.sh --installer`), jamais la vraie app de Sacha pour les séries :
1. téléphone reposé (`th 0` ou `th 1` au départ), débranché ;
2. 3 relancés et 3 premiers lancements (app de mesure supprimée puis réinstallée), en v1767 puis sur ta nouvelle version, en alternance ;
3. Survivant nuages, 7 bots, 3 passages ;
4. puis un passage chaud (`th 2`) pour comparer avec cette note.

## Questions ouvertes (pour Sacha, ne bloquent rien)

- `?premier=fondu` : à essayer seulement après les lots A à D. Cinq secondes de gel restent cinq secondes de gel, avec ou sans film.
- Le Survivant v1767 n'a pas encore été joué sur l'iPhone.
