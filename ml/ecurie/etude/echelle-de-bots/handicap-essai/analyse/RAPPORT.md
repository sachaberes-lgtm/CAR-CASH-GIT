# L'essai du handicap : le dépouillement

> **PROVISOIRE : 21 graines complètes sur 48.** Aucun verdict final : les chiffres ci-dessous changeront quand les 288 courses seront finies.

Fait par `analyse/depouiller.js` le 2026-11-28 21:03 (temps universel), en appliquant `prediction.md` (écrit et committé avant la première course). Une graine compte seulement si ses six pilotes l'ont jouée. Graines comptées : 21. Courses jouées par pilote : temoin 28, main-lente 28, fautes 28, nitro-decor 28, insiste 28, machine 27.

Courses avec erreur ou panne parmi celles comptées : aucune.

Le juge a fait 10 tirages par partage (**moins que les 200 de prediction.md : essai léger, les chiffres de B1 sont plus bruités**). Juge : juge repris d'un passage précédent (ml/ecurie/etude/echelle-de-bots/handicap-essai/analyse/juge, mêmes tirages) ; tout le dépouillement est fait sur ses 21 graines, alors que 27 sont finies.

Les six pilotes : `temoin` = c0025 tel quel ; `main-lente` = il réagit 100 à 150 ms plus tard ; `fautes` = un coup de volant sur cinq dure trop longtemps ; `nitro-decor` = il garde la nitro plus volontiers sur les maps à décor ; `insiste` = en vol, il s'entête plus longtemps ; `machine` = la main d'avant, sans délai humain (la borne, pas un niveau).

## (a) L'ordre : descend-il de niveau ?

Chaque pilote est comparé au témoin **sur les mêmes graines** (la même course, le même tirage de maps). « Différence » = pilote moins témoin. Entre crochets : l'intervalle à 99 % (2 000 tirages des graines).

| pilote | palier moyen | survie médiane (s) | diff. palier | diff. survie (écart des médianes, s) | diff. survie (médiane des écarts, s) | descend ? | même course que le témoin | trop rare ? |
|---|---|---|---|---|---|---|---|---|
| temoin | 6,76 | 89,3 | — | — | — | — | — | — |
| main-lente | 4,29 | 60,4 | -2,48 [-4,67 ; -0,52] | -28,9 [-152,1 ; 31,6] | -26 [-111 ; 1,1] | **oui** (palier) | 0 sur 21 | non |
| fautes | 5,38 | 76,5 | -1,38 [-3,48 ; 1,33] | -12,8 [-131,4 ; 68,1] | -19,2 [-72 ; -1] | non | 0 sur 21 | non |
| nitro-decor | 7,57 | 123,8 | +0,81 [-0,81 ; 3,1] | +34,5 [-68,8 ; 86,8] | 0 [-57,8 ; 47,2] | non | 4 sur 21 | non |
| insiste | 5,95 | 93 | -0,81 [-2,33 ; 0,38] | +3,7 [-96,2 ; 48,1] | 0 [-19,2 ; 2,2] | non | 6 sur 21 | non |
| machine | 22,05 | 295,9 | +15,29 [9,33 ; 20,57] | +206,6 [74 ; 312,2] | +199,4 [36,9 ; 290,4] | non | 0 sur 21 | non |

« Descend » (prediction.md) : intervalle à 99 % entièrement sous zéro **et** au moins −1,5 palier moyen ou −35 s de survie médiane. « Trop rare » : plus de la moitié des courses identiques à celles du témoin.

**L'ordre exigé, machine ≥ témoin > fautes** : machine ≥ témoin oui (machine n'est pas nettement en dessous) ; témoin > fautes, lecture sévère (fautes « descend ») **non**, lecture faible (fautes nettement en dessous, sans seuil) non. → ordre **non tenu** (lecture sévère) (provisoire).

Les trois du milieu entre eux (annoncés « non rangeables à 48 graines ») : nitro-decor − insiste : palier +1,62 [0,14 ; 3,81], survie +30,8 s → se rangent ; nitro-decor − main-lente : palier +3,29 [1,62 ; 4,9], survie +63,4 s → se rangent ; insiste − main-lente : palier +1,67 [-0,19 ; 3,67], survie +32,6 s → ne se rangent pas.

## (b) La ressemblance : le juge le sépare-t-il de Sacha ?

Le juge (`juge-calibre.js`, lancé sans aucun changement) apprend à reconnaître deux groupes de parties d'après 16 mesures de conduite, par tranches de 10 s, dans les T premières secondes. Son score (AUC) vaut 0,5 s'il ne voit aucune différence, 1 s'il les sépare parfaitement. **W** = ce qu'il rend quand on lui donne Sacha contre Sacha (deux groupes de séances) : c'est le seuil.

### Les témoins de l'instrument (à passer avant tout verdict)

| | T = 60 s (décide) | T = 120 s (doit confirmer) |
|---|---|---|
| façons de couper Sacha en deux (partages ; au moins 5 exigés) | 11 | 11 |
| max(W), le seuil (Sacha contre lui-même) | 0,815 | 0,769 |
| **nul** : témoin contre lui-même (10 | 11), doit rester ≤ max(W) et ≤ 0,65 | 0,477 → tient | 0,482 → tient |
| **positif** : Léo contre Sacha, doit dépasser max(W) | 0,988 → dépasse | 0,942 → dépasse |
| **positif** : machine contre témoin (aux tailles des partages), doit dépasser max(W) | 0,965 → dépasse | 0,98 → dépasse |
| (relecteur) le témoin de l'essai doit être « trahi » en B1 | trahi | trahi |

→ **(b) est jugeable** (provisoire). B2 : machine contre témoin se voit aux deux T, B2 est jugeable.

### B1 : chaque pilote mis à la place d'un groupe de Sacha

Δ = de combien le juge sépare mieux le pilote de Sacha que Sacha de lui-même (médiane sur les partages orientés, avec l'étendue). « Trahi » : Δ ≥ 0,15 et le pilote plus visible que Sacha dans **tous** les partages. « Indiscernable » : Δ ≤ 0,05 et sous max(W) dans plus de la moitié. Sinon « entre les deux ». **Une molette doit atteindre « pas trahi »** (entre les deux, ou indiscernable), aux deux T.

| pilote | Δ à 60 s [étendue] | plus visible que Sacha (60 s) | case à 60 s | Δ à 120 s [étendue] | case à 120 s | case retenue |
|---|---|---|---|---|---|---|
| temoin | +0,314 [0,052 ; 0,592] | 22 sur 22 | trahi | +0,285 [0,131 ; 0,624] | trahi | **trahi** |
| main-lente | +0,261 [0,022 ; 0,573] | 22 sur 22 | trahi | +0,27 [0,123 ; 0,62] | trahi | **trahi** |
| fautes | +0,302 [0,051 ; 0,56] | 22 sur 22 | trahi | +0,278 [0,143 ; 0,627] | trahi | **trahi** |
| nitro-decor | +0,294 [0,027 ; 0,56] | 22 sur 22 | trahi | +0,275 [0,137 ; 0,623] | trahi | **trahi** |
| insiste | +0,328 [0,056 ; 0,577] | 22 sur 22 | trahi | +0,287 [0,145 ; 0,619] | trahi | **trahi** |
| machine | +0,356 [0,056 ; 0,651] | 22 sur 22 | trahi | +0,324 [0,159 ; 0,665] | trahi | **trahi** |

Léo (lecture seule, aucun verdict) : Δ +0,418 à 60 s (trahi) ; Δ +0,313 à 120 s (trahi).

### B2 : chaque pilote contre le témoin (le critère propre au handicap)

« Se voit » si le juge sépare le pilote du témoin mieux que 95 % des mélanges au hasard. S'il se voit : s'éloigne-t-il de Sacha ou s'en rapproche-t-il (distance moyenne à Sacha sur les 16 mesures, intervalle à 95 %) ? Une molette doit « ne pas se voir » ou « se rapprocher ».

| pilote | AUC à 60 s (seuil du hasard) | écart de distance à Sacha, 60 s [IC 95 %] | case à 60 s | AUC à 120 s (seuil) | écart, 120 s [IC 95 %] | case à 120 s | case retenue |
|---|---|---|---|---|---|---|---|
| main-lente | 0,448 (0,594) | -0,093 [-0,194 ; 0,087] | ne se voit pas | 0,54 (0,577) | -0,073 [-0,219 ; 0,177] | ne se voit pas | **ne se voit pas** |
| fautes | 0,636 (0,599) | +0,056 [-0,083 ; 0,215] | se voit, sans sens | 0,712 (0,571) | -0,011 [-0,153 ; 0,134] | se voit, sans sens | **se voit, sans sens** |
| nitro-decor | 0,303 (0,583) | -0,014 [-0,133 ; 0,051] | ne se voit pas | 0,443 (0,557) | +0,068 [-0,071 ; 0,156] | ne se voit pas | **ne se voit pas** |
| insiste | 0,349 (0,609) | +0,01 [-0,07 ; 0,102] | ne se voit pas | 0,443 (0,561) | +0,069 [-0,023 ; 0,18] | ne se voit pas | **ne se voit pas** |
| machine | 0,979 (0,621) | +0,679 [0,51 ; 0,795] | s'éloigne | 0,986 (0,613) | +0,795 [0,608 ; 0,943] | s'éloigne | **s'éloigne** |

## (c) Meurt-il comme un joueur ?

| | parties | mortes avant 66 s [Wilson 95 %] | hors de l'intervalle de Sacha ? | dernier vol < 2 s sur décor | dernier vol ≥ 5 s | figures dans le dernier vol | mort en vol |
|---|---|---|---|---|---|---|---|
| Sacha | 16 | 4 = 25 % [10,2 % ; 49,5 %] | — | 9 | 3 | 2 | 15 |
| Léo (lecture seule) | 4 | 1 = 25 % [4,6 % ; 69,9 %] | — | 1 | 2 | 0 | 4 |
| temoin | 21 | 7 = 33 % [17,2 % ; 54,6 %] | non (pas réfuté) | 13 | 5 | 3 | 21 |
| main-lente | 21 | 11 = 52 % [32,4 % ; 71,7 %] | **oui : réfuté** | 7 | 12 | 5 | 20 |
| fautes | 21 | 10 = 48 % [28,3 % ; 67,6 %] | non (pas réfuté) | 9 | 8 | 3 | 21 |
| nitro-decor | 21 | 4 = 19 % [7,7 % ; 40 %] | non (pas réfuté) | 13 | 6 | 3 | 21 |
| insiste | 21 | 8 = 38 % [20,8 % ; 59,1 %] | non (pas réfuté) | 12 | 9 | 3 | 21 |
| machine | 21 | 2 = 10 % [2,7 % ; 28,9 %] | **oui : réfuté** | 14 | 7 | 0 | 21 |

Seule une part **hors** de l'intervalle de Sacha réfute ; une part dedans ne prouve rien (« pas réfuté »). Le dernier vol : tableau, aucun test. Contrôle : sur les parties de Sacha, ce script retrouve 9 vols courts sur décor et 3 vols de 5 s et plus sur 16 parties (prediction.md : 9 et 3 sur 16), et 4 morts avant 66 s (prediction.md : 4 sur 16).

**Causes de la mort par map** (tableau seulement) :

- Sacha : canyon (paroi 4) ; espace (air 1) ; grotte (glace 1, roche 2) ; jade (pic 3) ; nuages (air 1) ; ville (air 1, tour 3)
- temoin : canyon (paroi 3) ; espace (air 3) ; grotte (roche 9) ; jade (vide 1, pic 1) ; nuages (vide 1) ; ville (tour 3)
- main-lente : canyon (paroi 2) ; espace (air 4) ; grotte (air 2, roche 3) ; jade (air 1, vide 1) ; nuages (air 1) ; ville (tour 4, paroi 1, vide 2)
- fautes : canyon (paroi 3) ; espace (air 2) ; grotte (roche 5, eau 1) ; jade (pic 1, air 2, vide 1) ; nuages (air 3) ; ville (tour 2, vide 1)
- nitro-decor : canyon (paroi 2) ; espace (air 2, vide 3) ; grotte (roche 7, lave 3) ; jade (pic 1) ; nuages (vide 1) ; ville (tour 2)
- insiste : canyon (paroi 3) ; espace (air 4) ; grotte (roche 6, vide 1, air 1) ; jade (air 1) ; nuages (air 1, vide 1) ; ville (tour 3)
- machine : canyon (paroi 4) ; espace (air 1) ; grotte (roche 3, air 1) ; jade (vide 2) ; ville (tour 7, air 3)

## (d) Les règles d'abandon

| règle | joue ? | pourquoi |
|---|---|---|
| 1. Ni main-lente ni fautes ne descend | non (provisoire) | main-lente descend, fautes ne descend pas |
| 2. Tout ce qui descend se voit et s'éloigne (« l'expert saboté ») | non (provisoire) | main-lente : B2 ne se voit pas |
| 3. Sacha répond « fantômes » | non | ne joue pas : Sacha a choisi des bots en direct (../LISEZ-MOI.md § 9.1) |
| 4. Étape 2 : réponse aux crans non monotone, ou 4e cran manqué | — (provisoire) | sans objet : l'étape 2 n'est pas jouée dans cet essai |
| 5. L'instrument rate ses témoins : (b) nul | non (provisoire) | témoin nul tient ; témoins positifs dépassent max(W) ; partages au moins 5 |
| 6. Le témoin de l'essai n'est pas « trahi » en (b) | non (provisoire) | témoin, B1 : trahi |

## Le verdict, pilote par pilote

Au sens de prediction.md, une molette **passe** si elle descend (a), si (b) est jugeable et qu'elle n'y est pas trahie (B1), et si en B2 elle ne se voit pas ou se rapproche de Sacha. Lecture sévère ajoutée ici (voir les ambiguïtés) : elle ne doit pas non plus être « trop rare » ni réfutée en (c).

| pilote | descend (a) | B1 | B2 | mort (c) | verdict |
|---|---|---|---|---|---|
| main-lente | oui | trahi | ne se voit pas | réfuté | **aucun verdict (provisoire)** |
| fautes | non | trahi | se voit, sans sens | pas réfuté | **aucun verdict (provisoire)** |
| nitro-decor | non | trahi | ne se voit pas | pas réfuté | **aucun verdict (provisoire)** |
| insiste | non | trahi | ne se voit pas | pas réfuté | **aucun verdict (provisoire)** |
| temoin | (référence) | trahi | — | pas réfuté | référence : doit être « trahi » (règle 6) |
| machine | monte nettement | trahi | s'éloigne | réfuté | la borne, pas un niveau ; témoin positif du juge |

- main-lente (à ce stade, sans valeur de verdict) : B1 : trahi (il faut « pas trahi » aux deux T) ; (c) réfuté : 52 % de morts avant 66 s, hors de [10,2 % ; 49,5 %].
- fautes (à ce stade, sans valeur de verdict) : ne descend pas (a) ; B1 : trahi (il faut « pas trahi » aux deux T) ; B2 : se voit, sans sens.
- nitro-decor (à ce stade, sans valeur de verdict) : ne descend pas (a) ; B1 : trahi (il faut « pas trahi » aux deux T).
- insiste (à ce stade, sans valeur de verdict) : ne descend pas (a) ; B1 : trahi (il faut « pas trahi » aux deux T).

## Les paris du concepteur, à côté de la mesure

| pilote | survie : pari | mesuré | | palier : pari | mesuré | | B2 : pari | mesuré | |
|---|---|---|---|---|---|---|---|---|---|
| main-lente | -35 à -15 s | -28,9 | **tenue** | -1,5 à -0,5 | -2,48 | **non tenue** | ne se voit pas | ne se voit pas | **tenue** |
| fautes | -50 à -25 s | -12,8 | **non tenue** | -2 à -1 | -1,38 | **tenue** | s'éloigne | se voit, sans sens | **non tenue** |
| nitro-decor | -30 à -10 s | +34,5 | **non tenue** | -1 à 0 | +0,81 | **non tenue** | se rapproche | ne se voit pas | **non tenue** |
| insiste | -30 à -10 s, ou rien | +3,7 | **tenue** | -1,5 à -0,5 | -0,81 | **tenue** | ne se voit pas | ne se voit pas | **tenue** |
| machine | +20 à +60 s (signe incertain) | +206,6 | **non tenue** | +1 à +3 | +15,29 | **non tenue** | se voit | s'éloigne | **tenue** |

- « Les six sont trahis, témoin compris » (B1) : **tenue**.
- Ordre prédit machine > témoin > {nitro-decor, insiste, main-lente} > fautes (sur le palier moyen) : **non tenue** ; « les trois du milieu ne se rangeront pas » : **non tenue**.
- « Aucune molette de main réaliste ne donne −2 paliers » (main-lente, fautes) : **non tenue**.
- « fautes descendra en s'éloignant » : **non tenue**.
- « nitro-decor est la plus intéressante, et ce n'est pas un handicap » : une opinion ; rien ici ne la mesure.
- (Provisoire : « tenue » ou « non tenue » porte sur 21 graines, pas sur 48.)

## Les lectures ambiguës de prediction.md, et ce que ce script a choisi

- « Au moins −1,5 palier ou −35 s » : lu sur l'estimation (pas sur la borne de l'intervalle), et sur **la même mesure** que l'intervalle sans zéro. La lecture la plus dure (la borne elle-même au-delà du seuil) est donnée pour information : main-lente non, fautes non, nitro-decor non, insiste non.
- « Différence de survie médiane » : écart des médianes, ou médiane des écarts appariés ? Les deux sont calculées ; la survie ne compte comme « descend » que si **les deux** passent (lecture sévère). Les paris du concepteur sont comparés à l'écart des médianes.
- « témoin > fautes » : lu comme « fautes descend » au sens des seuils (sévère) ; la lecture faible (nettement en dessous, sans seuil) est donnée à côté. « machine ≥ témoin » : machine n'est pas nettement en dessous (intervalle à 99 % entièrement sous zéro, sur le palier ou sur la survie dans ses deux lectures).
- T = 120 s « doit donner la même case, sinon indécis » : une case « indécise » (même entre « entre les deux » et « indiscernable ») ne compte **pas** comme « pas trahi », ni comme « ne se voit pas » en B2.
- Les témoins de l'instrument (nul, positifs, au moins 5 partages, témoin « trahi ») doivent passer **aux deux T** ; machine doit « se voir » en B2 aux deux T, sinon B2 est nul.
- Le témoin positif Léo est jugé par la médiane de ses AUC sur les partages (ce que fait juge-calibre.js), pas partage par partage.
- (c) « hors de l'intervalle de Sacha » : lu sur la part mesurée du pilote (la lecture qui réfute le plus facilement) ; resultats.json dit aussi si les deux intervalles se séparent (`icDisjoint`).
- Le verdict d'une molette : prediction.md ne lie ni (c) ni « trop rare » au verdict « passe » ; ce script les y ajoute (lecture sévère).
- Le pari « insiste : −10 à −30 s, ou rien » : « rien » est lu comme « l'intervalle à 99 % de l'écart des survies médianes contient zéro ».
- (c) Léo et Sacha : les parties jouées au doigt sont attribuées à Léo, comme dans dernier-vol.js. « Sur décor » = cause de mort autre que « air » ou « vide » (c'est ce qui redonne les 9 sur 16 de Sacha).
- La règle d'abandon 2 n'est jugée que si au moins une molette descend et que B2 est jugeable ; sinon « sans objet » ou « non jugeable ».
- B2 : un pilote qui « se voit » mais dont l'écart de distance à Sacha a un intervalle qui contient zéro n'est ni « s'éloigne » ni « se rapproche » (prediction.md ne nomme pas ce cas) : il est écrit « se voit, sans sens » et ne compte **pas** comme réussi.
- Le témoin nul est le témoin coupé en deux moitiés tirées au hasard (graine fixe de juge-calibre.js), pas forcément 24 graines contre 24 dans un ordre choisi ; avec un essai incomplet, les moitiés sont plus petites.

## Ce que l'essai ne dit pas (repris de prediction.md et du LISEZ-MOI de l'essai)

- Si un bot bridé ressemble à un **débutant** : aucun débutant n'est enregistré ; les seules références sont Sacha (clavier) et Léo (doigt).
- Le **haut de l'échelle** : machine est une borne, pas un niveau.
- **Léo** n'a aucun verdict : une seule séance, et c0025 a une main de clavier. Il ne sert que de témoin positif.
- « **Indiscernable** de Sacha » est hors de portée même pour Sacha lui-même (4 cas sur 14 avec un faux bot qui est Sacha) : il est rapporté, pas exigé.
- Le seuil **max(W) est instable** (de 0,69 à 0,85 à T = 60 s quand on retire une seule partie de Sacha) ; la calibration par le faux bot est grossière (1 à 3 partages par lot) : elle dit l'ordre de grandeur, pas un taux.
- L'effet de la **version du jeu** et du **jour** sur le juge (les parties de Sacha sont sur 3 versions, le simulateur sur une 4e : on ne sait pas séparer jour et version) ; l'effet du **pas d'échantillonnage** sur l'accélération latérale : non vérifié, pas démenti.
- Le seuil de **B2 n'a pas de témoin humain** : « s'éloigne » a déjà sonné à tort une fois à blanc.
- Les trois molettes du milieu (`main-lente`, `nitro-decor`, `insiste`) étaient annoncées **non rangeables** à 48 graines.
- En vol ou au sol (9 sur 10 contre 95 sur 96) ne dit rien ; les causes par map et le dernier vol sont des tableaux, sans test.
- L'**étape 2** (3 crans × 48 graines neuves, test de Page, 4e cran prédit) n'est pas jouée ici.

Fichiers : `analyse/resultats.json` (tous les chiffres), `analyse/juge/*.txt` (la sortie complète du juge), `analyse/lots/` (les parties données au juge).
