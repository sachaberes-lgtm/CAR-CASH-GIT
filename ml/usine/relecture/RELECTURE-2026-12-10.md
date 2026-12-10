# Relecture adverse de l'usine à simulations — 10/12/2026

Relu : `ml/usine/usine.js`, `banc.js`, `paquet.js`, `commun.js`, `usine.json`, `ml/usine.cmd`, `ml/LANCER-ML.md`, `ml/paquet/LISEZ-MOI.md`,
et ce qu'il faut de `expert.js`, `evoluer.js`, `courses.js`, `noter.js`, `ml/evolution/commun.js`, `cache.vbs`, `node-fixe.js`.
Aucune course jouée. Les preuves sont de petits scripts sans course, dans `ml/usine/etat-essai/relecture/` (hors git) : `t1.js`, `t2.js`
(verrous), `t3.js` (époques), `t4.js`, `t4b.js` (la règle du duel, par tirages), `t5.js` (paquet abîmé, réglages, graines).
Les numéros de ligne sont ceux des fichiers du 10/12 à 18 h 47 (le code a changé pendant la relecture : tout a été relu sur cette version).

## Le tableau

| n° | gravité | où | le défaut en une ligne | état |
|---|---|---|---|---|
| B1 | **BLOQUANT** | `usine.js` examiner l.93-95 et 111 ; `paquet.js` lire l.11, refaireIndex l.59 | Une fiche du paquet illisible (conflit git, coupure de courant) est prise pour « aucun titulaire » : le champion du moment est promu SANS duel, l'ancienne fiche n'est pas gardée, et l'index perd le niveau | prouvé |
| S1 | SÉRIEUX | `usine.js` l.113 à 116, l.97 | « promu » est écrit dans `duels.jsonl` AVANT la pose : si la pose rate (erreur, coupure), la promotion est perdue pour toujours et le tableau dit PROMU | prouvé |
| S2 | SÉRIEUX | `banc.js` duelExpert, `usine.json` banc | Le duel de l'expert promeut à tort 3,5 % du temps (annoncé : 2 %), refuse 4 fois sur 5 un pilote qui meurt 20 % moins, et un refus est définitif | prouvé (simulation) |
| S3 | SÉRIEUX | `usine.js` l.280-282 | Un « refus de partir » passager de `evoluer.js` (code 2 : `boucle.js` tourne, inscription du labo, verrou en veille) arrête la filière tout public pour de bon | prouvé |
| S4 | SÉRIEUX | `usine.js` boucle l.241-285, l.417 | Une exception dans la boucle (usine.json mal écrit, fichier tenu par l'antivirus, disque plein) tue l'usine sans une ligne dans `usine.log` ; le tableau dit « fenêtre fermée » | prouvé |
| S5 | SÉRIEUX | `commun.js` prendreVerrou l.42-49 | Deux processus peuvent tenir le même verrou : verrou repris pendant sa création, et course entre deux lancements sur le verrou d'un mort (19 fois sur 40 à l'essai) | prouvé |
| S6 | SÉRIEUX | `usine.js` l.256 | `--nouvelle-epoque` coupe la garde d'époque pour toute la vie du processus (des semaines), pas pour une fois | prouvé |
| S7 | SÉRIEUX | `usine.js` envoyer l.363-375 | `git push` sans délai dans un appel bloquant : s'il attend, l'usine est figée et `arreter` ne peut rien ; et dès qu'un autre PC a poussé, l'envoi rate à chaque fois (pas de pull) | absence de délai prouvée, blocage à vérifier |
| M1 | MINEUR | `usine.js` l.222-227, preparerCycle | Les options sont retenues AVANT le verrou : « usine expert --etat X » tapé pendant que l'usine tourne dit « rien n'est lancé » mais change la sélection de l'usine en marche ; `suivi.json` est par filière, pas par état : une génération qui recule laisse une secousse ouverte très longtemps | prouvé |
| M2 | MINEUR | `commun.js` reglages l.54-57 | `reglages.json` illisible = réglages par défaut sans un mot : sur le Xeon l'usine quitterait la mine pour `ml/ecurie/expert/etat` | prouvé |
| M3 | MINEUR | `usine.js` l.238, 249, 300 | En attente d'une sélection lancée hors usine, `tasklist` est appelé toutes les 2 s (0,19 s à chaque fois, bloquant), pendant des jours | prouvé |
| M4 | MINEUR | `usine.js` l.270-279 | L'ancien `arreter.cmd` n'est pas vu s'il tombe quand au moins une génération du cycle est déjà finie (tout public, cycles de 5) : l.270 relance avant de regarder le fichier `ARRETE` ; le code 3 relance sans attente ni compteur | prouvé |
| M5 | MINEUR | `banc.js` contrat l.44-80 | Un contrat tué par la garde de 120 min ou planté une fois vaut « NE TIENT PAS » jusqu'à la prochaine version ; si l'usine est tuée pendant le contrat, `ml/bot/results/verifier.json` (suivi par git) reste modifié | prouvé |
| M6 | MINEUR | `paquet.js` poser l.74-76 | Le journal est écrit après la bascule : une coupure entre les deux remplace le titulaire sans ligne au journal (l'ancienne fiche, elle, est bien dans `historique/`) | prouvé |
| M7 | MINEUR | `paquet.js` l.50, l.72-73 | `pilotes/<niveau>-<id>.js` est réécrit si le même id revient avec un autre texte (après un changement de `modele.js`) : « jamais réécrit » n'est pas tenu | à vérifier |
| M8 | MINEUR | `banc.js` uneEpreuve, mesurerExpert | Le cache du banc de l'expert range une épreuve sous la clé calculée au début du lot, sans comparer le `jeu_sha` rendu par l'épreuve : un jeu réassemblé pendant un lot se mélange | prouvé |
| M9 | MINEUR | `banc.js` lancer, parLots | Fenêtre fermée ou usine tuée : les enfants du banc (`noter.js`, des heures) continuent seuls ; après une exception dans `parLots`, les autres ouvriers continuent de jouer | à vérifier |
| M10 | MINEUR | `commun.js` verrouVivant | Verrou jugé vivant si son pid est repris par un autre node (une course) ; jugé mort si l'horloge du PC est corrigée après coup | prouvé |
| M11 | MINEUR | `usine.js` l.248 | Pendant l'attente, le duel se joue EN PLUS de la sélection (3 + 3 courses sur 4 cœurs) | surcharge prouvée, effet sur les pannes à vérifier |
| M12 | MINEUR | `usine.js` tableau l.323 | Après un `usine promouvoir` à la main, la phase reste « duel » : le tableau dit « ARRETEE SANS PREVENIR » | prouvé |
| M13 | MINEUR | `usine.js` preparerCycle, revenants | Tout public : « un sacre pendant la secousse » est dit aussi quand le champion meurt ou perd son titre ; expert : les revenants gardent leurs vieilles notes et seront sans doute renvoyés dès la génération | à vérifier |
| M14 | MINEUR | `usine.js` mesurer l.131-132 et 145 | `usine mesurer` lit la fiche AVANT de prendre le verrou du banc puis la repose une heure plus tard : une promotion finie entre la lecture et le verrou serait écrasée par l'ancienne fiche | prouvé (fenêtre très courte) |

## Le bloquant

### B1 — Une fiche illisible vaut « pas de titulaire » : promotion sans duel

- **Où.** `P.lire` (`paquet.js` l.11) rend `null` pour un fichier absent ET pour un fichier illisible. `examiner` (`usine.js` l.93-95) en fait
  `titu = null`, puis l.111 : « aucun titulaire : mesure seule » → `decision:'promu'`. `poser` ne garde alors aucune ancienne fiche
  (`ancien` est nul). `refaireIndex` (l.59), appelé au lancement de chaque usine, saute la fiche illisible.
- **Comment ça arrive.** (1) Deux PC ont chacun promu un expert, puis `git merge` : `expert.json` reçoit des marqueurs de conflit
  (`ml/paquet/.gitattributes` ne fusionne que le journal). (2) Une coupure de courant juste après une pose : `ecrireJson` renomme sans vider
  les tampons (`ecrireAtomiqueOctets` n'a pas de `fsync`, contrairement à `sauver` de expert.js) ; NTFS peut garder le nom et perdre le contenu.
- **Conséquence.** Au cycle suivant, le champion de la sélection de CE PC entre dans le paquet sans avoir battu personne, la fiche abîmée est
  écrasée sans copie, le journal dit « première fiche de ce niveau ». Entre-temps `index.json` ne liste plus le niveau : le jeu n'a plus d'expert.
- **Preuve.** `t5.js` : fiche avec marqueurs de conflit → `P.lire("expert") = null` ; `refaireIndex` → index réduit à `tout-public`.
- **Correction la plus petite.** Dans `paquet.js` : `lire` rend `null` seulement si le fichier n'existe pas (`ENOENT`) et lève sinon ;
  `refaireIndex` garde l'entrée de l'ancien index pour une fiche illisible. Dans `examiner` : entourer `P.lire` d'un `try` → « ⚠ fiche
  illisible, aucun examen » et `return null`. En plus : un `fsync` avant le renommage dans `ecrireJson` / `ecrireTexte` de `commun.js`.

## Les sérieux

### S1 — « promu » noté avant la pose

- **Où.** `usine.js` l.113 écrit la ligne du duel (`decision:'promu'`), l.115-116 fabriquent puis posent la fiche. L.97 : un duel déjà
  « promu » ou « refuse » n'est plus jamais rejoué.
- **Comment ça arrive.** `ficheDe` ou `P.poser` lève (fiche refusée par `controlerFiche`, renommage refusé plus de 10 s par l'antivirus,
  disque plein), ou le PC s'éteint entre les deux lignes. Le `catch` l.124 rend « erreur » ; au cycle suivant l.97 dit « déjà jugé ».
- **Conséquence.** Le paquet garde l'ancien titulaire pour toujours (sauf `promouvoir --force`), le tableau affiche « dernier examen :
  PROMU » et la ligne « à examiner » disparaît (l.335).
- **Correction.** Écrire la ligne de `duels.jsonl` APRÈS `P.poser` pour un « promu » ; ou, l.97, ne compter que les « refuse » comme déjà
  jugés (un « promu » vraiment posé est arrêté plus haut, l.94 ; les courses sont en cache, rejouer le duel ne coûte rien).

### S2 — Le duel de l'expert : trop de hasard d'un côté, pas assez de force de l'autre

- **Où.** `banc.js` duelExpert (l.135-151), réglages `usine.json` : 16 graines par regard, 3 regards, alpha 0,02 à CHAQUE regard.
- **Ce que la simulation dit** (`t4.js`, 20 000 duels tirés, vies exponentielles coupées à 520 s, `pMoins` de l'usine) :
  - prétendant ÉGAL au titulaire : promu **3,5 %** des fois (le mode d'emploi dit « moins d'une chance sur 50 ») : alpha n'est pas partagé
    entre les trois regards ;
  - prétendant qui meurt 10 % moins : promu 8 % ; **20 % moins : 19 %** ; 30 % moins : 37 % ; 40 % moins : 63 %. Le seuil
    `rapportMax 0,95` ne joue presque jamais : il faut en pratique un rapport mesuré sous 0,67 ;
  - le coffre ne change jamais et les courses sont répétables : le titulaire y a UN résultat fixe. Pour un titulaire sur dix (malchanceux
    sur ses 48 graines), chaque prétendant égal passe à 10 % ou plus ; sur 20 prétendants égaux à la suite, au moins une promotion à tort
    dans 24 % des cas.
- **Conséquence.** Un champion nettement meilleur (20 à 30 %, ce que la sélection met des semaines à trouver) est le plus souvent refusé,
  et ce refus est définitif pour ce couple (l.97). Le paquet prend du retard sur la sélection, puis bouge par à-coups.
- **Correction.** Dans `usine.json` seulement : `parRegard 48, regardsMax 3, alpha 0,01, pAbandon 0,8` donne 2,1 % de faux promus, 35 %
  à « 20 % moins », 74 % à « 30 % moins » ; `64 / 4 / 0,008 / 0,9` donne 2,0 %, 56 %, 94 % (`t4b.js`). Les épreuves du titulaire restent
  en cache : seul le prétendant rejoue. Même défaut, plus petit, pour le tout public (3,7 % de faux promus avec un bruit supposé de
  3 paliers par graine) : baisser son alpha à 0,01.

### S3 — Le code 2 de la sélection arrête la filière

- **Où.** `usine.js` l.280-282 : code 2 et sélection pas en marche → « j'arrête cette filière ».
- **Comment ça arrive.** `evoluer.js` rend 2 pour des refus PASSAGERS (`refusDePartir` l.167-187 : `ml/ecurie/boucle.js` tourne, une
  inscription du labo est en cours ; `verrouiller` : « un autre maître reprend le verrou », « signe de vie en retard (veille ?) »).
- **Conséquence.** Si un cycle tout public démarre pendant que `boucle.js` tourne, l'usine public s'arrête. Sans tâche planifiée, elle ne
  repart pas ; avec, elle retombe chaque heure tant que `boucle.js` tourne.
- **Correction.** Traiter le code 2 comme une erreur ordinaire : `attendre(5*60000)` puis relancer, dans la limite des 20 essais
  (et dire dans le journal la dernière ligne de `sortie.log`).

### S4 — Une exception dans la boucle tue l'usine sans trace

- **Où.** Le corps du `while` de `superviser` (l.241-285) n'a pas de `try`. Une exception rejette la promesse de `superviser`, attrapée
  l.417 : `console.error` puis `process.exit(1)`. Ce n'est PAS le chemin `sortir` : rien dans `usine.log`, phase non mise à jour, verrou non rendu.
- **Comment ça arrive.** `U.filiere(nom)` relit `usine.json` à chaque cycle : une virgule de trop après un réglage de seuil, ou un `git
  merge` en cours → « usine.json illisible ». Aussi : `B.cle(F)` et `epoqueExpert` lèvent si un fichier du bot manque un instant ;
  `fiche.pilote.sha` (l.94, hors du `try`) si la fiche est mal formée ; `appendFileSync` de `cycles.jsonl` (aucun nouvel essai sur un fichier tenu).
- **Conséquence.** Lancée par la tâche (sans fenêtre), l'erreur n'est écrite nulle part. Le tableau dit « ARRETEE SANS PREVENIR (coupure,
  fenêtre fermée) ». Sans tâche planifiée, plus rien ne tourne.
- **Correction.** Un `try/catch` autour du corps de la boucle : `dire('ERREUR … '+e.stack)`, `erreurs++`, `attendre(5*60000)`, `continue`
  (abandon à 20). Et l.417 : pour une filière, passer par `dire` + `sortir(1)`.

### S5 — Deux processus sur le même verrou

- **Où.** `commun.js` prendreVerrou (l.42-49) : `openSync('wx')` puis écriture ; si le fichier existe et n'est pas « vivant », `unlink` puis nouvel essai.
- **Deux scénarios, tous deux reproduits.**
  1. Le verrou est en train d'être créé par A (fichier encore vide) : B le lit, le croit mort, l'efface et prend sa place ; A croit le tenir
     aussi. `t1.js` : `prendreVerrou` de B rend `true`, le fichier final est celui de B.
  2. Verrou d'un mort (après une coupure) et deux lancements au même instant : chacun efface « le mort », le second efface en fait le verrou
     tout neuf du premier. `t2.js` : 3 processus lancés ensemble, 40 essais → **19 fois deux gagnants** (et 5 fois une exception).
- **Conséquence.** Deux usines sur une filière (deux journaux de cycles, deux `suivi.json` qui s'écrasent, secousses comptées deux fois), ou
  deux duels à la fois (le verrou du banc est le même code). Les verrous propres aux sélections limitent la casse : une seule sélection
  joue. En vrai il faut deux lancements à quelques millisecondes près (tâche d'ouverture de session + filet de l'heure, double-clic) : rare.
- **Correction.** Reprendre un verrou mort comme `evoluer.js` (l.101-113) : un second fichier exclusif `verrou.json.reprise` autour de
  « relire, vérifier que le texte n'a pas changé, renommer le mort, recréer en `wx` ». Et écrire le verrou neuf dans un fichier temporaire
  puis `fs.linkSync(tmp, f)` (échoue s'il existe) : il n'est jamais vu vide.

### S6 — `--nouvelle-epoque` vaut pour toujours

- **Où.** `usine.js` l.256 : `!drapeau('nouvelle-epoque')` est relu à chaque tour de boucle.
- **Comment ça arrive.** Sacha lance `usine expert --nouvelle-epoque` après une fusion voulue. Trois semaines plus tard, un `git pull` sur ce
  PC (pour recevoir le paquet de l'autre PC, par exemple) change le jeu : `expert.js` sort en code 3, l'usine relance aussitôt (l.279), la
  garde est sautée.
- **Conséquence.** Une époque neuve s'ouvre sans rien demander : toutes les épreuves sont à rejouer (620 heures de calcul sur le Xeon aujourd'hui).
- **Correction.** Une variable `epoqueAcceptee = drapeau('nouvelle-epoque')`, remise à `false` après le premier cycle lancé.

### S7 — L'envoi du paquet peut figer l'usine

- **Où.** `usine.js` envoyer (l.363-375), appelé depuis `examiner` l.118 : `execFileSync('git', ['push', …])` sans `timeout`.
- **Comment ça arrive.** Réseau qui ne répond pas, ou git qui attend un mot de passe (fenêtre cachée) : l'appel ne rend jamais la main.
  Tout Node est bloqué : plus de cycle, `stop()` n'est plus regardé, `usine arreter` attend 45 minutes pour rien, le verrou reste tenu par
  un processus vivant (« tourne déjà »). Second défaut : pas de `pull` avant le `push` ; dès que l'autre PC a poussé sur la même branche,
  chaque envoi est refusé, pour toujours. Et le `push` envoie TOUS les commits locaux de la branche, pas seulement le paquet.
- **Correction.** `timeout: 120000` et `env: {...process.env, GIT_TERMINAL_PROMPT: '0'}` sur les appels git ; dire dans le message d'échec
  « un autre PC a poussé : faire un git pull à la main ».
- **État.** L'absence de délai et de pull se lit sans doute possible ; je n'ai pas fait attendre un vrai `git push`.

## Les mineurs, en une phrase de correction chacun

- **M1.** Déplacer `U.retenir` / `U.retenirFiliere` après `prendreVerrou` ; ranger dans `suivi.json` le dossier d'état, et l'oublier si
  l'état a changé ou si `G < suivi.secousse.debut`.
- **M2.** Dans `reglages()` : si `reglages.json` existe et ne se lit pas, lever (ne rien lancer) au lieu de prendre `{}`.
- **M3.** Dans `attendre`, n'appeler `tant()` que toutes les 30 s (garder `stop()` toutes les 2 s).
- **M4.** L.270 : regarder le fichier `<etat>/ARRETE` (plus récent que le début du cycle) AVANT le `continue`, que la génération ait
  avancé ou non ; `attendre(60000)` et un compteur sur le code 3.
- **M5.** Ne ranger dans `contrat.json` qu'un contrat fini normalement (pas le code -3 de la garde, pas un code négatif) ; au lancement,
  remettre `ml/bot/results/verifier.json` par `git checkout -- ` s'il est modifié.
- **M6.** Écrire d'abord une ligne « intention » au journal, ou, au lancement, ajouter la ligne manquante si la fiche en place n'est pas
  la dernière du journal.
- **M7.** Nommer le pilote par le début de son empreinte (`<niveau>-<sha12>.js`).
- **M8.** Dans `uneEpreuve`, rendre « panne » si `j.resultat.jeu_sha !== U.shaJeu()` pris au début du lot.
- **M9.** Au lancement, tuer les enfants notés dans `phase.json` ; dans `parLots`, un `try` qui pose `stop = true`.
- **M10.** Mettre dans le verrou la date de démarrage du processus et la comparer (au lieu du seul nom « node »).
- **M11.** Pendant l'attente, ne pas ouvrir de duel (ou avec 1 course à la fois).
- **M12.** `usine promouvoir` : écrire une phase « arret » en sortant.
- **M13.** Pour « un sacre pendant », lire `validations.jsonl` plutôt que `champion.depuis` ; pour les revenants, à regarder sur une vraie secousse.
- **M14.** Dans `mesurer`, relire la fiche après `prendreVerrou` et juste avant `P.poser` (ne rien poser si son empreinte a changé).

## Ce que j'ai vérifié et qui tient

- **L'époque de l'expert.** `epoqueExpert` (l.59-63) est mot pour mot la formule de `epoque()` de expert.js. Recalculée ici avec
  `config-mine.json` : `2a8302c49c3a`, exactement l'époque de `etat-xeon-mine/population.json` (lu sans y toucher). La config de secousse,
  écrite puis relue, donne la même époque pour `config.json` et `config-mine.json` (`t3.js`). `immigres`, `immigreGenes`, `immigreSigma`
  et les candidats de `etat/candidats/` n'entrent dans aucune époque. La garde bloque aussi après un code 3 (sans `--nouvelle-epoque`).
- **L'époque du tout public.** `courses.js` : jeu, version, simulateur, Node, régime, fichiers, `reseaux`, `retourFige`, `note`. Avec et
  sans la config de secousse : mêmes empreintes de courses et de note (`t3.js`), `immigres` passe bien de 1 à 3. `evoluer.js` accepte la
  config fusionnée. Un autre Node : `evoluer.js` refuse (code 2), rien n'est ouvert par accident (mais voir S3).
- **Les graines.** Banc de l'expert : 93 000 000 à 93 002 021. Sélections : entraînement dès 7 043 000 / 11 300 000, validation dès
  28 500 000 / 32 800 000, coffres 45 700 000 et 47 850 000 ; il faudrait plus de 90 000 regards de sacre pour toucher le banc. Tout
  public : le banc est dans la classe 6 modulo 37, la sélection dans les classes 22, 1, 25 et 28 : elles ne se croisent jamais.
- **La justice du duel, hors S2.** Mêmes graines pour les deux ; `lecture` du banc identique à celle de expert.js ; `pMoins` est un test
  exact, plutôt prudent ici ; tout public : seules les graines valables des DEUX côtés comptent ; la clé du cache contient le jeu, les
  fichiers du bot, Node, l'épreuve, le palier, la main ; `noterLot` vérifie le jeu, le pilote, les graines et zéro échec avant de relire.
- **Le tout public.** Le fichier du champion est bien trouvé (`pop.champion.fichier` part de `ml/evolution/`) ; `--arret-apres`,
  `--etat`, `--config`, `--travailleurs` sont les bonnes options ; tous les champs lus dans la sortie de `noter.js` existent (`sha_cerveau`,
  `graines.n`, `graines.depart`, `tmax`, `regime`, `jeu_sha`, `echecs`, `courses[].graine / palier / duree_s / figures_payees / raccourcis
  / ecartee`), le pas de 37 est celui de `noter.js`. Non essayé sur un vrai état : ce PC n'a pas `ml/evolution/etat/population.json`.
- **Le paquet.** Le pilote est écrit avant la fiche, la fiche bascule par un seul renommage, l'ancienne est copiée avant ; les restes
  `*.tmp` sont ignorés par git et par `niveaux()`. Le paquet en place passe `verifier`.
- **Les sorties.** L.230 sort sans avoir pris le verrou, l.261 le rend, `sortir` le rend ; `rendreVerrou` ne retire que son propre verrou ;
  un verrou laissé par un mort est repris. Deux usines ne donnent jamais deux sélections (verrous de expert.js et evoluer.js).
- **Arrêter.** Les anciens `arreter-expert.cmd` / `arreter.cmd` sont reconnus (fichier `ARRETE` récent) quand la génération n'a pas avancé, et le compteur « sans avancer » va bien jusqu'à 20 (corrigé pendant la relecture). Le contrat a maintenant son verrou : deux filières ne le jouent plus ensemble. `arreter` redemande l'arrêt toutes les 3 s et rend la main au bout de 45 min au plus ; `--auto` respecte `ARRETE` ; un
  arrêt pendant un duel tue les courses du banc et garde celles déjà jouées.
- **La secousse.** Elle se ferme à la génération prévue, ne se rouvre pas avant `apres` générations, et le cycle est raccourci pour ne
  pas la dépasser.
- **Windows.** `usine.cmd` : fins de ligne CRLF, que de l'ASCII, guillemets partout, `%*` passé tel quel, rien n'est lancé si `node.txt`
  montre un fichier absent. Tous les lancements passent par des tableaux d'arguments (pas de souci d'espaces). `tasklist` rend bien
  `"node.exe"`. La tâche : `cache.vbs` remet les guillemets, pas de limite de 72 h, une seule instance.

## Ce que je n'ai pas fait

Aucune course, aucun `usine expert / public / promouvoir`. Je n'ai donc pas vu un vrai duel, une vraie secousse ni une vraie pose de bout
en bout : S1, S3, S4, S6 viennent de la lecture du code (sans doute possible à mes yeux), S2 d'une simulation, B1 et S5 d'essais réels sur
les fonctions de l'usine dans le bac à part. Rien n'a été modifié hors de ce rapport et de `ml/usine/etat-essai/relecture/`.

---

## Les suites données (la session qui a écrit l'usine, 10/12 à 19 h)

| n° | suite | comment c'est vérifié |
|---|---|---|
| B1 | **corrigé** : `P.lire` lève sur une fiche abîmée (null seulement si le fichier n'existe pas) ; `examiner` ne fait alors aucun examen ; `refaireIndex` garde la ligne du niveau ; les écritures sont vidées sur le disque (`fsync`) avant le renommage | `t5.js` rejoué : `lire` lève, l'index garde `expert`, `verifier` le signale |
| S1 | **corrigé** : la fiche est posée d'abord, le duel noté ensuite ; seul un refus est définitif ; le titulaire est relu juste avant la pose | lecture ; essai « duel » |
| S2 | **corrigé dans `usine.json`** : expert 64 graines × 4 regards, alpha 0,008, abandon 0,9 ; tout public 32 × 3, alpha 0,01, abandon 0,8 | la simulation `t4b.js` du relecteur (2,0 % de promotions à tort, 56 % et 94 % de puissance) ; pas rejouée ici |
| S3 | **corrigé** : le code 2 est une erreur ordinaire (5 minutes, 20 essais, la dernière ligne de `sortie.log` est citée) | lecture |
| S4 | **corrigé** : chaque tour de boucle est dans un `try` (erreur écrite dans `usine.log`, comptée, tour refait 5 minutes après) ; toute la suite du verrou passe par `sortir` | lecture |
| S5 | **corrigé** : verrou écrit à côté puis lié sous son nom ; reprise d'un verrou mort sous un fichier `.reprise` exclusif | `t2.js` rejoué : 0 double sur 40 (avant : 19) |
| S6 | **corrigé** : `--nouvelle-epoque` ne vaut que pour le premier lancement de la sélection | lecture |
| S7 | **corrigé** : 2 minutes au plus par commande git, `GIT_TERMINAL_PROMPT=0`, message clair si un autre PC a poussé | lecture ; pas de vrai `git push` bloqué essayé |
| M1 | corrigé (options retenues après le verrou ; le suivi des plateaux est lié au dossier d'état) | lecture |
| M2 | corrigé (`reglages.json` illisible : rien n'est lancé) | lecture |
| M3 | corrigé (Windows n'est interrogé que toutes les 30 s) | lecture |
| M4 | corrigé (le fichier `ARRETE` neuf est regardé avant de relancer, que la génération ait avancé ou non) | lecture |
| M5 | corrigé (un contrat inachevé n'est pas rangé ; `verifier.json` du dépôt est remis en place, même après une usine tuée) | lecture |
| M6 | corrigé (la ligne manquante du journal est rattrapée au lancement) | lecture |
| M7 | corrigé (un pilote déjà livré sous ce nom avec un autre texte : le nouveau prend son empreinte dans son nom) | lecture |
| M8 | corrigé (une épreuve jouée sur un autre jeu que celui du début du lot est une panne) | lecture |
| M9 | corrigé à moitié : une erreur dans un lot arrête tous ses ouvriers. **Pas corrigé** : fenêtre fermée, les courses du banc en cours finissent seules (elles ne sont pas gardées, elles seront rejouées) | — |
| M10 | **pas corrigé** : un verrou dont le numéro de processus est repris par un autre Node est jugé vivant jusqu'au redémarrage du PC. Rare ; le remède est de supprimer `ml/usine/etat/<filiere>/verrou.json` | — |
| M11 | corrigé (en attente d'une sélection lancée hors de l'usine, le duel joue une course à la fois) | lecture |
| M12 | corrigé (`promouvoir` remet la phase à « arrêt ») | lecture |
| M13 | corrigé pour « un sacre pendant » (compteur de sacres de la sélection). Les revenants : à regarder sur une vraie secousse | lecture |
| M14 | corrigé (`mesurer` lit la fiche sous le verrou et la relit avant d'écrire) | lecture |

Le cas T1a (un verrou vide tenu ouvert) ne peut plus venir de l'usine : son verrou n'existe sous son nom qu'une fois écrit en entier.
