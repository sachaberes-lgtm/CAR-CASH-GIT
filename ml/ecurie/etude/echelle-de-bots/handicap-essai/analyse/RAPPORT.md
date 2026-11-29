# L'essai du handicap : le dépouillement

Fait par `analyse/depouiller.js` le 2026-11-28 23:05 (temps universel), en appliquant `prediction.md` (écrit et committé avant la première course). Une graine compte seulement si ses six pilotes l'ont jouée. Graines comptées : 48. Courses jouées par pilote : temoin 48, main-lente 48, fautes 48, nitro-decor 48, insiste 48, machine 48.

Courses avec erreur ou panne parmi celles comptées : aucune.

Le juge a fait 200 tirages par partage (la valeur de prediction.md). Juge : principal 5651 s ; b2-main-lente 1293 s ; b2-fautes 1136 s ; b2-nitro-decor 1158 s ; b2-insiste 1192 s ; b2-machine 1520 s.

Les six pilotes : `temoin` = c0025 tel quel ; `main-lente` = il réagit 100 à 150 ms plus tard ; `fautes` = un coup de volant sur cinq dure trop longtemps ; `nitro-decor` = il garde la nitro plus volontiers sur les maps à décor ; `insiste` = en vol, il s'entête plus longtemps ; `machine` = la main d'avant, sans délai humain (la borne, pas un niveau).

## (a) L'ordre : descend-il de niveau ?

Chaque pilote est comparé au témoin **sur les mêmes graines** (la même course, le même tirage de maps). « Différence » = pilote moins témoin. Entre crochets : l'intervalle à 99 % (2 000 tirages des graines).

| pilote | palier moyen | survie médiane (s) | diff. palier | diff. survie (écart des médianes, s) | diff. survie (médiane des écarts, s) | descend ? | même course que le témoin | trop rare ? |
|---|---|---|---|---|---|---|---|---|
| temoin | 6,9 | 100,4 | — | — | — | — | — | — |
| main-lente | 4,9 | 83,3 | -2 [-3,56 ; -0,54] | -17,2 [-75,3 ; 11,5] | -5,7 [-59,2 ; 11,9] | **oui** (palier) | 0 sur 48 | non |
| fautes | 5,56 | 98,3 | -1,33 [-2,92 ; 0,44] | -2,1 [-52,5 ; 43,6] | -15,9 [-44,5 ; 16,8] | non | 0 sur 48 | non |
| nitro-decor | 6,92 | 112,5 | +0,02 [-1,27 ; 1,33] | +12,1 [-29,5 ; 42,9] | 0 [-14,6 ; 5] | non | 9 sur 48 | non |
| insiste | 6,1 | 91,5 | -0,79 [-2,13 ; 0,58] | -8,9 [-53,6 ; 40,8] | 0 [-37,3 ; 0] | non | 10 sur 48 | non |
| machine | 22,31 | 310,9 | +15,42 [11,54 ; 18,77] | +210,5 [146,2 ; 253,3] | +194,4 [112,6 ; 233,1] | non | 0 sur 48 | non |

« Descend » (prediction.md) : intervalle à 99 % entièrement sous zéro **et** au moins −1,5 palier moyen ou −35 s de survie médiane. « Trop rare » : plus de la moitié des courses identiques à celles du témoin.

**L'ordre exigé, machine ≥ témoin > fautes** : machine ≥ témoin oui (machine n'est pas nettement en dessous) ; témoin > fautes, lecture sévère (fautes « descend ») **non**, lecture faible (fautes nettement en dessous, sans seuil) non. → ordre **non tenu** (lecture sévère).

Les trois du milieu entre eux (annoncés « non rangeables à 48 graines ») : nitro-decor − insiste : palier +0,81 [-0,6 ; 2,27], survie +21 s → ne se rangent pas ; nitro-decor − main-lente : palier +2,02 [0,81 ; 3,17], survie +29,3 s → se rangent ; insiste − main-lente : palier +1,21 [0,04 ; 2,6], survie +8,3 s → se rangent.

## (b) La ressemblance : le juge le sépare-t-il de Sacha ?

Le juge (`juge-calibre.js`, lancé sans aucun changement) apprend à reconnaître deux groupes de parties d'après 16 mesures de conduite, par tranches de 10 s, dans les T premières secondes. Son score (AUC) vaut 0,5 s'il ne voit aucune différence, 1 s'il les sépare parfaitement. **W** = ce qu'il rend quand on lui donne Sacha contre Sacha (deux groupes de séances) : c'est le seuil.

### Les témoins de l'instrument (à passer avant tout verdict)

| | T = 60 s (décide) | T = 120 s (doit confirmer) |
|---|---|---|
| façons de couper Sacha en deux (partages ; au moins 5 exigés) | 11 | 11 |
| max(W), le seuil (Sacha contre lui-même) | 0,815 | 0,769 |
| **nul** : témoin contre lui-même (24 | 24), doit rester ≤ max(W) et ≤ 0,65 | 0,483 → tient | 0,54 → tient |
| **positif** : Léo contre Sacha, doit dépasser max(W) | 0,988 → dépasse | 0,942 → dépasse |
| **positif** : machine contre témoin (aux tailles des partages), doit dépasser max(W) | 0,97 → dépasse | 0,972 → dépasse |
| (relecteur) le témoin de l'essai doit être « trahi » en B1 | trahi | trahi |

→ **(b) est jugeable**. B2 : machine contre témoin se voit aux deux T, B2 est jugeable.

### B1 : chaque pilote mis à la place d'un groupe de Sacha

Δ = de combien le juge sépare mieux le pilote de Sacha que Sacha de lui-même (médiane sur les partages orientés, avec l'étendue). « Trahi » : Δ ≥ 0,15 et le pilote plus visible que Sacha dans **tous** les partages. « Indiscernable » : Δ ≤ 0,05 et sous max(W) dans plus de la moitié. Sinon « entre les deux ». **Une molette doit atteindre « pas trahi »** (entre les deux, ou indiscernable), aux deux T.

| pilote | Δ à 60 s [étendue] | plus visible que Sacha (60 s) | case à 60 s | Δ à 120 s [étendue] | case à 120 s | case retenue |
|---|---|---|---|---|---|---|
| temoin | +0,309 [0,048 ; 0,585] | 22 sur 22 | trahi | +0,278 [0,125 ; 0,621] | trahi | **trahi** |
| main-lente | +0,288 [0,026 ; 0,559] | 22 sur 22 | trahi | +0,269 [0,115 ; 0,616] | trahi | **trahi** |
| fautes | +0,307 [0,052 ; 0,573] | 22 sur 22 | trahi | +0,286 [0,142 ; 0,632] | trahi | **trahi** |
| nitro-decor | +0,292 [0,03 ; 0,559] | 22 sur 22 | trahi | +0,266 [0,117 ; 0,603] | trahi | **trahi** |
| insiste | +0,316 [0,05 ; 0,592] | 22 sur 22 | trahi | +0,278 [0,128 ; 0,614] | trahi | **trahi** |
| machine | +0,363 [0,106 ; 0,66] | 22 sur 22 | trahi | +0,314 [0,151 ; 0,664] | trahi | **trahi** |

Léo (lecture seule, aucun verdict) : Δ +0,418 à 60 s (trahi) ; Δ +0,313 à 120 s (trahi).

### B2 : chaque pilote contre le témoin (le critère propre au handicap)

« Se voit » si le juge sépare le pilote du témoin mieux que 95 % des mélanges au hasard. S'il se voit : s'éloigne-t-il de Sacha ou s'en rapproche-t-il (distance moyenne à Sacha sur les 16 mesures, intervalle à 95 %) ? Une molette doit « ne pas se voir » ou « se rapprocher ».

| pilote | AUC à 60 s (seuil du hasard) | écart de distance à Sacha, 60 s [IC 95 %] | case à 60 s | AUC à 120 s (seuil) | écart, 120 s [IC 95 %] | case à 120 s | case retenue |
|---|---|---|---|---|---|---|---|
| main-lente | 0,534 (0,557) | -0,051 [-0,122 ; 0,043] | ne se voit pas | 0,549 (0,551) | -0,06 [-0,156 ; 0,05] | ne se voit pas | **ne se voit pas** |
| fautes | 0,682 (0,558) | +0,135 [0,018 ; 0,317] | s'éloigne | 0,699 (0,559) | +0,041 [-0,071 ; 0,201] | se voit, sans sens | **indécis (s'éloigne à 60 s, se voit, sans sens à 120 s)** |
| nitro-decor | 0,399 (0,555) | -0,009 [-0,055 ; 0,036] | ne se voit pas | 0,461 (0,543) | +0,013 [-0,056 ; 0,068] | ne se voit pas | **ne se voit pas** |
| insiste | 0,402 (0,559) | -0,002 [-0,037 ; 0,048] | ne se voit pas | 0,462 (0,539) | +0,02 [-0,046 ; 0,089] | ne se voit pas | **ne se voit pas** |
| machine | 0,986 (0,571) | +0,677 [0,572 ; 0,778] | s'éloigne | 0,982 (0,571) | +0,843 [0,723 ; 0,953] | s'éloigne | **s'éloigne** |

## (c) Meurt-il comme un joueur ?

| | parties | mortes avant 66 s [Wilson 95 %] | hors de l'intervalle de Sacha ? | dernier vol < 2 s sur décor | dernier vol ≥ 5 s | figures dans le dernier vol | mort en vol |
|---|---|---|---|---|---|---|---|
| Sacha | 16 | 4 = 25 % [10,2 % ; 49,5 %] | — | 9 | 3 | 2 | 15 |
| Léo (lecture seule) | 4 | 1 = 25 % [4,6 % ; 69,9 %] | — | 1 | 2 | 0 | 4 |
| temoin | 48 | 13 = 27 % [16,6 % ; 41 %] | non (pas réfuté) | 28 | 14 | 9 | 48 |
| main-lente | 48 | 20 = 42 % [28,8 % ; 55,7 %] | non (pas réfuté) | 19 | 22 | 7 | 47 |
| fautes | 48 | 18 = 38 % [25,2 % ; 51,6 %] | non (pas réfuté) | 26 | 18 | 4 | 48 |
| nitro-decor | 48 | 11 = 23 % [13,3 % ; 36,5 %] | non (pas réfuté) | 30 | 13 | 10 | 48 |
| insiste | 48 | 17 = 35 % [23,4 % ; 49,6 %] | non (pas réfuté) | 19 | 27 | 8 | 48 |
| machine | 48 | 3 = 6 % [2,1 % ; 16,8 %] | **oui : réfuté** | 33 | 15 | 1 | 48 |

Seule une part **hors** de l'intervalle de Sacha réfute ; une part dedans ne prouve rien (« pas réfuté »). Le dernier vol : tableau, aucun test. Contrôle : sur les parties de Sacha, ce script retrouve 9 vols courts sur décor et 3 vols de 5 s et plus sur 16 parties (prediction.md : 9 et 3 sur 16), et 4 morts avant 66 s (prediction.md : 4 sur 16).

**Causes de la mort par map** (tableau seulement) :

- Sacha : canyon (paroi 4) ; espace (air 1) ; grotte (glace 1, roche 2) ; jade (pic 3) ; nuages (air 1) ; ville (air 1, tour 3)
- temoin : canyon (paroi 7) ; espace (air 4) ; grotte (roche 15, air 1) ; jade (vide 1, pic 3) ; nuages (vide 1, air 3) ; ville (tour 11, air 2)
- main-lente : canyon (paroi 5) ; espace (air 4) ; grotte (air 3, roche 7, eau 1) ; jade (air 1, vide 2, pic 3) ; nuages (air 4, vide 3) ; ville (tour 11, paroi 1, vide 2, air 1)
- fautes : canyon (paroi 6) ; espace (air 2) ; grotte (roche 13, eau 1, vide 1) ; jade (pic 2, air 2, vide 5) ; nuages (air 6, vide 1) ; ville (tour 7, vide 1, air 1)
- nitro-decor : canyon (paroi 6, vide 1) ; espace (air 4, vide 3) ; grotte (roche 14, lave 3, air 1) ; jade (pic 2, vide 1, air 1) ; nuages (vide 1) ; ville (tour 10, air 1)
- insiste : canyon (paroi 6, canyon 1) ; espace (air 5, vide 5) ; grotte (roche 9, vide 1, air 1) ; jade (air 4, vide 1, pic 1) ; nuages (air 6, vide 1) ; ville (tour 5, air 2)
- machine : canyon (paroi 13, canyon 1) ; espace (air 2, vide 1) ; grotte (roche 7, air 1, lave 1, vide 1) ; jade (vide 2, air 1) ; nuages (vide 2) ; ville (tour 11, air 3, vide 2)

## (d) Les règles d'abandon

| règle | joue ? | pourquoi |
|---|---|---|
| 1. Ni main-lente ni fautes ne descend | non | main-lente descend, fautes ne descend pas |
| 2. Tout ce qui descend se voit et s'éloigne (« l'expert saboté ») | non | main-lente : B2 ne se voit pas |
| 3. Sacha répond « fantômes » | non | ne joue pas : Sacha a choisi des bots en direct (../LISEZ-MOI.md § 9.1) |
| 4. Étape 2 : réponse aux crans non monotone, ou 4e cran manqué | — | sans objet : l'étape 2 n'est pas jouée dans cet essai |
| 5. L'instrument rate ses témoins : (b) nul | non | témoin nul tient ; témoins positifs dépassent max(W) ; partages au moins 5 |
| 6. Le témoin de l'essai n'est pas « trahi » en (b) | non | témoin, B1 : trahi |

## Le verdict, pilote par pilote

Au sens de prediction.md, une molette **passe** si elle descend (a), si (b) est jugeable et qu'elle n'y est pas trahie (B1), et si en B2 elle ne se voit pas ou se rapproche de Sacha. Lecture sévère ajoutée ici (voir les ambiguïtés) : elle ne doit pas non plus être « trop rare » ni réfutée en (c).

| pilote | descend (a) | B1 | B2 | mort (c) | verdict |
|---|---|---|---|---|---|
| main-lente | oui | trahi | ne se voit pas | pas réfuté | **NE PASSE PAS** |
| fautes | non | trahi | indécis (s'éloigne à 60 s, se voit, sans sens à 120 s) | pas réfuté | **NE PASSE PAS** |
| nitro-decor | non | trahi | ne se voit pas | pas réfuté | **NE PASSE PAS** |
| insiste | non | trahi | ne se voit pas | pas réfuté | **NE PASSE PAS** |
| temoin | (référence) | trahi | — | pas réfuté | référence : doit être « trahi » (règle 6) |
| machine | monte nettement | trahi | s'éloigne | réfuté | la borne, pas un niveau ; témoin positif du juge |

- main-lente : B1 : trahi (il faut « pas trahi » aux deux T).
- fautes : ne descend pas (a) ; B1 : trahi (il faut « pas trahi » aux deux T) ; B2 : indécis (s'éloigne à 60 s, se voit, sans sens à 120 s).
- nitro-decor : ne descend pas (a) ; B1 : trahi (il faut « pas trahi » aux deux T).
- insiste : ne descend pas (a) ; B1 : trahi (il faut « pas trahi » aux deux T).

## Les paris du concepteur, à côté de la mesure

| pilote | survie : pari | mesuré | | palier : pari | mesuré | | B2 : pari | mesuré | |
|---|---|---|---|---|---|---|---|---|---|
| main-lente | -35 à -15 s | -17,2 | **tenue** | -1,5 à -0,5 | -2 | **non tenue** | ne se voit pas | ne se voit pas | **tenue** |
| fautes | -50 à -25 s | -2,1 | **non tenue** | -2 à -1 | -1,33 | **tenue** | s'éloigne | indécis (s'éloigne à 60 s, se voit, sans sens à 120 s) | non jugeable |
| nitro-decor | -30 à -10 s | +12,1 | **non tenue** | -1 à 0 | +0,02 | **non tenue** | se rapproche | ne se voit pas | **non tenue** |
| insiste | -30 à -10 s, ou rien | -8,9 | **tenue** | -1,5 à -0,5 | -0,79 | **tenue** | ne se voit pas | ne se voit pas | **tenue** |
| machine | +20 à +60 s (signe incertain) | +210,5 | **non tenue** | +1 à +3 | +15,42 | **non tenue** | se voit | s'éloigne | **tenue** |

- « Les six sont trahis, témoin compris » (B1) : **tenue**.
- Ordre prédit machine > témoin > {nitro-decor, insiste, main-lente} > fautes (sur le palier moyen) : **non tenue** ; « les trois du milieu ne se rangeront pas » : **non tenue**.
- « Aucune molette de main réaliste ne donne −2 paliers » (main-lente, fautes) : **non tenue**.
- « fautes descendra en s'éloignant » : **non tenue**.
- « nitro-decor est la plus intéressante, et ce n'est pas un handicap » : une opinion ; rien ici ne la mesure.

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
