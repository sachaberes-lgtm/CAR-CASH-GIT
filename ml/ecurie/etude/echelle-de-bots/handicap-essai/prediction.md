# L'essai du handicap : la prédiction, écrite avant de jouer (28/11/2026)

**Ce fichier doit être committé avant la première course.** `jouer.js` refuse de partir tant que `prediction.md` n'est pas committé et propre
(`git status`), sauf option `--prediction-non-commitee`, qui s'écrit alors au journal. Après la première course, on n'y touche plus : une correction
s'écrit dans `LISEZ-MOI.md`, datée, avec ce qu'elle change.

Écrit le 28/11/2026, par l'auteur des outils, à partir du plan du concepteur (même jour). Aucune course de l'essai n'a été jouée.
Les écarts au plan du concepteur sont signalés **(changé)** et expliqués au § 6.

## 1. La question

En réglant la **main** du pilote c0025 (ses délais, ses fautes) ou un de ses **choix** (nitro, insistance en vol), obtient-on des niveaux plus bas,
dans l'ordre, sans que le bot cesse de ressembler à un joueur ? La référence humaine, ce sont **Sacha (clavier)** et **Léo (doigt, téléphone)** :
il n'y a pas d'autres joueurs. La cible est « indiscernable de Sacha ».

## 2. Les six pilotes (fabriqués par `fabriquer.js`, une seule chose changée chacun)

| variante | ce qui change, en valeurs exactes | empreinte du texte |
|---|---|---|
| `temoin` | rien : c0025, génome `19e3767cc346`, identique octet pour octet au témoin de la vague 1 | `6d76492dc893` |
| `main-lente` | réaction p10-p50-p90 (ms) : volant 180-300-480, nitro 165-270-450, manche 225-360-570, geste 270-390-630 (clavier : 120-200-320, 110-180-300, 150-240-380, 180-260-420) | `5496b5626f1d` |
| `fautes` | `erreur.sur` 0 → 0,2 : un coup de volant sur cinq tenu 1,5 à 2,5 fois trop longtemps | `71bfd8238583` |
| `nitro-decor` | gène `nitroDecor` 1 → 1,5 (borne haute) | `611bada9e767` |
| `insiste` | gène `tenirFacon` 0,35 → 1,2 s | `879d57262387` |
| `machine` | `modele:'machine'` : la main d'avant (réaction 0, ni suivi, ni coups tirés, nitro tenue) ; la seconde chance reste | `9e5db1c8cc40` |

## 3. Ce qui sera joué

- **48 graines × 6 variantes = 288 courses**, graines `6 000 000 + 37 × i`, i = 0 à 47 (6000000 à 6001739, reste 6 modulo 37, plage neuve).
  i = 48 à 191 sont réservés à l'étape 2.
- `tmax` 900 s ; régime allégé ; un processus par course ; la partie gardée (`parties/<variante>/<graine>.json.gz`).
- **Contrôle avant tout** : le témoin rejoué sur les graines 4000000 et 4000037 de la vague 1 doit rendre les empreintes de course, de vues et de
  touches du banc (`de1e404d6ec3/10d8a0e33455/5c5e97f494d9` et `c15ca53b0a28/85cddb2c651e/35ed0804fb86`). Sinon rien n'est joué.

## 4. Les critères

### (a) L'ordre (les paliers et la survie)

- **« Descend »** : différence appariée au témoin (mêmes graines), intervalle à 99 % par tirage des graines (2 000 tirages) **sans le zéro**, et au
  moins **−1,5 palier moyen** ou **−35 s de survie médiane**.
- **Ordre exigé à l'étape 1** : machine ≥ témoin > fautes. Le reste (`main-lente`, `nitro-decor`, `insiste`) est annoncé non rangeable à 48 graines.
- **« Trop rare »** : plus de la moitié des courses d'une variante ont la même empreinte de course que le témoin sur la même graine.
- Étape 2 (seulement si une molette passe) : 3 crans × 48 graines neuves ; test de tendance de Page sur les crans ; un 4e cran prédit à ±1,5 palier.

### (b) La ressemblance, avec un juge calibré « un joueur contre lui-même »

Le juge : `juge-calibre.js` (la recopie, sans changement, du juge de `../tri/juger.js` et `ml/bot/discerner.js` : 16 mesures, fenêtres de 10 s,
une partie entière de côté). Fenêtres prises **dans les T premières secondes de chaque partie, des deux côtés**.
**T = 60 s décide ; T = 120 s doit donner la même case, sinon « indécis ».**

**W** : pour chaque partage des séances de Sacha en deux groupes d'au moins 5 parties, sans couper une séance, l'AUC du juge entre les deux groupes.
L'AUC d'un partage ne dépend pas de son sens (vérifié). **max(W) est le seuil.**

**Les témoins de l'instrument, à passer avant tout verdict (b) :**
- **nul** : le témoin contre lui-même (24 graines contre 24) doit rester **≤ max(W) et ≤ 0,65** **(changé : le plan ne donnait pas de seuil)** ;
- **positifs** : Léo contre Sacha (B1 ci-dessous, Léo traité comme un lot) **et** machine contre témoin doivent **dépasser max(W)**.
- Si l'un rate : **(b) est déclaré nul**, pas réussi. On ne garde que (a) et (c).
- **Aucun verdict (b) avec moins de 5 partages** **(changé : règle rendue explicite)**. Les 6 parties de Sacha du 28/11 sont arrivées
  (`../parties-28-11`, deux séances de 3) : **Sacha a 16 parties en 5 séances, 11 partages** (relecteur, `juge-calibre.js` les lit par défaut).
- **(relecteur) machine contre témoin se juge aux tailles des partages** (nA courses de machine contre nB du témoin, tirées), pas 48 contre 48 :
  le juge « une partie de côté » est biaisé vers le bas sur les petits groupes, un 48 contre 48 aurait passé la porte plus facilement que W.
- **Aucun verdict pour Léo** : lecture seule (une seule séance aujourd'hui ; et c0025 a une main clavier).

**B1, absolu.** Pour chaque partage orienté (A | B) — A gardé comme « Sacha », B remplacé par le bot — AUC_v = médiane, sur 200 tirages, du juge
entre A et autant de courses de la variante que B a de parties. Δ = médiane sur les partages orientés de AUC_v − AUC_w, donnée avec son étendue.
Les deux sens d'un partage comptent **(changé : 11 partages font 22 partages orientés)**.
- **« Indiscernable de Sacha pour ce juge »** : Δ ≤ 0,05 et AUC_v ≤ max(W) dans plus de la moitié des partages orientés (12 sur 22).
- **« Trahi »** : Δ ≥ 0,15 et AUC_v > AUC_w dans tous les partages orientés (22 sur 22).
- Sinon : « entre les deux ».
- **Prédiction : les six sont trahis, témoin compris.**
- **(relecteur) La règle est calibrée par un faux bot qui est Sacha** (`relecture-juge.js --pseudo` → `sortie-relecture-pseudo.txt`) : chaque
  ensemble de séances de Sacha d'au moins 5 parties joue « le lot », les autres séances font « Sacha ». Sur 7 lots × 2 T = 14 cas : **jamais
  « trahi »** (0/14), « indiscernable » 4/14, « entre les deux » 10/14 ; Δ de −0,23 à +0,18. Donc : « trahi » est un verdict sûr (aucune fausse
  alerte vue, et c0025 est à Δ +0,27 à +0,29, 22 sur 22) ; **« indiscernable » est hors de portée même pour Sacha** (un cas sur trois et demi).
  **Ce qu'une molette doit obtenir en (b) est donc « pas trahi »** (« entre les deux » ou « indiscernable ») ; « indiscernable » est rapporté,
  pas exigé. Avec seulement 1 à 3 partages par faux lot, la calibration est grossière : elle dit l'ordre de grandeur, pas un taux.

**B2, relatif (le critère propre au handicap).** Juge entre la variante (positive) et le témoin, 48 contre 48, même T ; le nul = 200 mélanges
d'étiquettes.
- **« Ne se voit pas »** : AUC ≤ le 95e centile des mélanges.
- Sinon : la distance moyenne à Sacha (16 mesures, en écarts-types de ses parties) de la variante moins celle du témoin, intervalle à 95 % par tirage
  des graines appariées (2 000) : **« s'éloigne »** si l'intervalle est au-dessus de 0, **« se rapproche »** s'il est en dessous.
- **Une molette passe** si elle descend (a) **et** (ne se voit pas, ou se rapproche).
- **(relecteur) Le seuil de B2 n'a pas de témoin humain** : le nul par mélanges est un vrai nul (bot contre bot), mais « s'éloigne » a déjà sonné à
  tort une fois à blanc (tri contre voltige4, T = 120 s, lots non appariés). Si `machine` contre `temoin` ne « se voit » pas en B2, B2 est nul
  comme (b).

### (c) Meurt comme un joueur

- **Le moment** : part des parties mortes avant 66 s. Sacha **4 sur 16 [10–49 %, Wilson]** (relecteur, avec les 6 parties du 28/11 : aucune n'est
  morte avant 66 s ; c'était 4 sur 10 [17–69 %]). Seule une variante **hors de l'intervalle de Sacha** est réfutée. Une égalité ne se conclut pas
  (seulement « pas réfuté »).
- **Le dernier vol** (`dernier-vol.js`, qui lit maintenant aussi `../parties-28-11`) : part des morts après un vol de moins de 2 s sur décor
  (Sacha **9/16**, c0025 10/20), après un vol de 5 s et plus (Sacha **3/16**, c0025 7/20), figures dans ce vol. Tableau ; aucun test.
- En vol ou au sol : 9/10 contre 95/96, ne dit rien. Cause par map : tableau seulement.

### (d) Ce qui fait abandonner

1. Ni `main-lente` ni `fautes` ne descend. Un cran de plus est permis (réaction p50 400 ms ; `sur` 0,35), puis on arrête : au-delà, ce n'est plus
   la main de Sacha.
2. Tout ce qui descend se voit et s'éloigne : « l'expert saboté » est confirmé.
3. Le tri fait aussi bien (il ne change rien de visible, 0,513, et ne coûte aucune course) : le handicap ne se justifie que pour des bots en direct.
   **Si Sacha répond « fantômes », on abandonne sans jouer.**
4. Étape 2 : la réponse aux crans n'est pas monotone, ou le 4e cran est manqué.
5. L'instrument rate ses témoins : (b) est nul, on ne garde que (a) et (c).
6. **(relecteur)** Le témoin de l'essai (c0025 rejoué, 48 courses) n'est **pas** « trahi » en (b) : le juge ne refait pas ce qu'il disait de c0025
   sur les courses du tri (Δ +0,27 à +0,29) ; l'instrument a changé de comportement entre deux lots du même pilote, (b) est nul.

## 6 bis. La relecture (28/11 au soir, relecteur adverse) : ce qui a été refait et changé avant tout commit

- **W refait par un autre chemin** (`relecture-juge.js` : le juge pris dans le texte de `ml/bot/discerner.js`, la troncature faite en coupant la
  partie, les séances retrouvées sans `seances.json`) : à 10 parties il redonne 0,772 et 0,681. À 16 parties (5 séances, 11 partages) :
  T = 60 s, W de 0,294 à 0,815 (médiane 0,559) ; T = 120 s, de 0,281 à 0,769 (médiane 0,629). max(W) bouge de 0,69 à 0,85 (T = 60) et de 0,74 à
  0,79 (T = 120) quand on retire une partie : **max(W) est un seuil instable** ; la comparaison partage par partage (AUC_v > AUC_w) l'est moins.
- **c0025 (les 40 courses du tri) est « trahi » à T = 60 et à T = 120** avec la règle ci-dessus : Δ +0,29 et +0,27, AUC_v > AUC_w dans 22 sur 22.
  La prédiction « le témoin sera trahi » a donc déjà un appui hors essai ; elle reste à refaire sur les 48 courses du témoin.
- **Le pas d'échantillonnage** : joueurs 0,110 s en moyenne, c0025 0,106 s ; les deux alternent 0,10 / 0,11 / 0,12 s (c0025 : 0,10 deux fois sur
  trois, joueurs une fois sur trois). Le juge divise les taux par la vraie durée et les vitesses par le vrai écart : l'effet qui reste (sur
  l'accélération latérale, une dérivée seconde) n'est pas mesuré. Le juge à UNE mesure ne met pas l'accélération latérale en tête : à T = 60 la
  plus forte est la part du temps en drift (AUC 0,26), à T = 120 les bascules de nitro (0,30). **Non vérifié, pas démenti.**
- **La version du jeu** : les 16 parties de Sacha sont sur 3 versions (60aa15e : 8, ccdca9b : 2, cd1b479 : 6) ; les partages qui opposent deux
  versions ne sont pas plus hauts que les autres (le plus haut, 0,815, oppose 60aa15e+ccdca9b à 60aa15e+cd1b479). W contient donc l'effet de version,
  ce qui rend le seuil plus indulgent pour le bot (simulateur sur une 4e version). On ne sait pas séparer jour et version.

## 5. Les paris (écart au témoin, mêmes graines)

| variante | survie médiane | palier moyen | (b) le juge dira (B2) |
|---|---|---|---|
| `main-lente` | −15 à −35 s | −0,5 à −1,5 | ne se voit pas |
| `fautes` | −25 à −50 s | −1 à −2 | se voit, s'éloigne |
| `nitro-decor` | −10 à −30 s | 0 à −1 | se voit, se rapproche (nitro) |
| `insiste` | −10 à −30 s, ou rien | −0,5 à −1,5 | ne se voit pas |
| `machine` | +20 à +60 s, signe incertain | +1 à +3 | se voit tout de suite |

- Ordre prédit : machine > témoin > {nitro-decor, insiste, main-lente} > fautes ; les trois du milieu ne se rangeront pas à 48 graines.
- Le pari du concepteur : aucune molette de main réaliste ne donne −2 paliers ; `fautes` descendra en s'éloignant ; `nitro-decor` est la plus
  intéressante, et ce n'est pas un handicap.

## 6. Ce qui a changé par rapport au plan du concepteur, et pourquoi

1. **Le sens d'un partage.** Le plan parle de « 11 partages ». L'AUC d'un partage ne dépend pas de son sens (inverser les étiquettes inverse le
   modèle et les notes : vérifié, 0,772 dans les deux sens) ; mais B1 dépend du groupe gardé comme « Sacha ». Les comptes sont donc faits sur les
   partages orientés : 6 sur 11 devient 12 sur 22, 11 sur 11 devient 22 sur 22.
2. **Un minimum de 5 partages** pour un verdict (b) : le plan disait « aucun seuil » avec un seul partage, sans fixer où commence un seuil.
3. **Un seuil pour le témoin nul** (≤ max(W) et ≤ 0,65) : le plan disait « attendu 0,5 » sans dire quand il échoue.
4. **L'intervalle de Sacha au § (c)** : le plan écrit [12–74 %] ; l'intervalle de Wilson de 4 sur 10 que rend `juge-calibre.js` est [17–69 %].
   Le plan ne dit pas sa méthode ; c'est celle de `juge-calibre.js` qui compte.
5. **Léo comme témoin positif** : aujourd'hui il a 4 parties, moins que B (5) : elles sont toutes prises, sans tirage. Après ses 6 parties, 10.
6. **Léo n'aura aucun partage**, même après ses 6 parties : séances de 4, 3 et 3, aucune coupe ne fait deux groupes d'au moins 5 (le plan en
   comptait un). Sans effet sur les verdicts : Léo était déjà en lecture seule.
7. **`machine` change 17 réglages de main sur 31** (réaction, suivi, coups, nitro tenue, gestes, drift) : c'est toute « la main d'avant », comme le
   plan le dit en mots ; ce n'est pas une molette fine.
8. **(c) le témoin du moment** : le plan cite c0025 19 sur 96 (le banc d'étude) ; dans l'essai, c'est le témoin joué sur les mêmes 48 graines qui
   sert de comparaison.

## 7. Le point de départ, mesuré sans course (28/11, `juge-calibre.js` → `sortie-juge-calibre.txt`)

Voir `LISEZ-MOI.md` § 4 pour les chiffres. Ce ne sont pas des résultats de l'essai : ils montrent ce que vaut l'instrument aujourd'hui.
