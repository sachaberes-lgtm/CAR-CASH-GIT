# Consigne : que vaut c0025 dans une vraie situation de palier moteur 30 ?

(28/11/2026, session principale. Agent sans écran, payé sur la clé d'API. Sacha : « tu utilise trop l'abonnement passe en credit api pour certaine tache ».)

## Le contexte

CASH CAR est un runner arcade 3D. Un simulateur sans écran du vrai jeu (`ml/reel`) fait courir des pilotes écrits en JS ; une course = un processus,
déterministe par (pilote, graine). Le pilote de référence s'appelle c0025 (`ml/ecurie/pilote-voltige.js`) : il meurt en moyenne vers 119 s, au palier
moteur 6 à 7 (banc du 28/11, `ml/evolution/banc/vagues/v001-confirmation-gestes/`). Le « palier moteur » (1 à 30) = les 30 moteurs de `ENGINE_TIERS`,
gagnés par les pièces ramassées PENDANT la course (`addCoins`).

Le 28/11, Sacha (qui ne code pas) a demandé deux familles de bots : une échelle de bots de chaque niveau qui meurent comme des joueurs, ET « des pilote
expert qui ne peuvent pas perdre du tout au palier moteur 30 ». Personne n'a encore mesuré ce que vaut un pilote au palier 30 : aucune course n'y arrive.

L'étude `ml/ecurie/etude/echelle-de-bots/LISEZ-MOI.md` (lis ses § 3.3, 3.4, 7.2 et 7.6) a proposé une « épreuve A » : lâcher le pilote directement au
palier 30 et compter combien de temps il tient. Ses relecteurs l'ont cassée : `TEST_PAL` (`code/economie/aura-banque-contrats.js:85`) donne les pièces
d'un coup une fois la partie lancée, sur une piste de début de partie ; les virages grandissent avec le palier (×1 à ×4,4) ; l'indice du palier 30 serait
`n:29` ; `window.dbgTremble({tier})` impose `engTier` et `coinsGot` ; `J.ev` évalue du code dans le jeu (`ml/reel/jeu-reel.js:145`). Conclusion de
l'étude : « à refaire après avoir mesuré ce que `TEST_PAL` pose ».

## La question

Construire une épreuve qui met VRAIMENT la caisse dans la situation d'un palier 30 (vitesse, moteur, ET piste générée pour ce palier, et tout autre état
du jeu qui dépend du palier), vérifier l'instrument par un témoin, puis mesurer combien de temps c0025 y tient.

**La leçon du jour, à respecter.** Un test du 28/11 a été déclaré nul parce que son instrument ne passait pas son témoin et que son seuil n'avait pas
été calibré avant (`ml/ecurie/etude/echelle-de-bots/tri/`). Ici le témoin est obligatoire : le MÊME instrument, imposé au palier 7 (le niveau naturel de
c0025), doit rendre à peu près le rythme de morts que c0025 a naturellement autour du palier 7 ; sinon l'instrument ne mesure rien.

## Les règles strictes

Une vague du banc des gènes tourne en ce moment sur ce PC (4 courses à la fois) : la moindre modification d'un fichier existant de `ml/` peut l'arrêter.

- Tu ne crées ou modifies des fichiers QUE dans `ml/ecurie/etude/experts-palier-30/`. Tout le reste est en lecture seule : rien dans `code/`, rien dans
  `VERSION PRINCIPALE/`, rien d'existant dans `ml/` (surtout pas `ml/reel/*`, `ml/evolution/*`, `ml/bot/*`, `ml/ecurie/pilote-voltige.js`).
- **Aucun commit**, aucune commande git qui écrit (pas de add, stash, checkout, reset, merge). `git status`, `git diff`, `git log`, `git show` sont permis.
  (Cette règle passe avant la phrase générale sur les commits que tu as reçue : la session principale commitera après relecture.)
- Ne lance JAMAIS `banc.js`, `evoluer.js`, `chaine.js`, `boucle.js`, ni aucun `.cmd`. N'arrête aucun processus node que tu n'as pas lancé toi-même
  (pas de `Stop-Process` large, pas de `taskkill /IM node.exe`).
- Courses : au plus UNE course à la fois, jamais en parallèle. Sous Git Bash, ne passe jamais un chemin `/c/...` à node : chemins relatifs depuis la
  racine du dépôt.
- Graines : seulement 6000000 + 41 × i (i = 0, 1, 2…), une plage que rien d'autre n'utilise.
- Français partout ; commentaires en `/* … */`, jamais `//` en fin de ligne. Aucun nom de PC, aucune adresse e-mail, aucune clé. Dis « le Xeon » pour ce PC.
- Rapporte fidèlement : un chiffre non mesuré se dit « non mesuré » ; une mesure ratée se dit ratée.

## L'ordre du travail

### 1. Lire le jeu (`code/`, la carte est dans `code/ORDRE.txt`), avec fichier:ligne pour chaque fait

- `ENGINE_TIERS` : les 30 moteurs, leurs seuils de pièces, ce que chaque palier change. Où `engTier` monte-t-il et que se passe-t-il à ce moment ?
- TOUT ce qui dépend du palier ou des pièces de la course : la génération des routes (les virages qui grandissent avec le palier : quelle formule, lue à
  quel moment ? à la création de la route, ou en continu ?), les modules, les pièces posées, les obstacles, les portails, la seconde chance, la frénésie,
  tout « niveau » ou « zone » qui grandit avec autre chose que le palier (le nombre de routes passées ? le temps ?).
- Quand une route est-elle générée (à l'avance, ou au portail) ? Donc : si on impose le palier 30 à l'instant t, à partir de quelle route la piste
  est-elle « une piste de palier 30 » ?
- `TEST_PAL` et `window.dbgTremble` : que posent-ils exactement, quand, et que ne posent-ils PAS ? L'indice du palier 30 est-il `n:29` ou `n:30` ?
- La liste fermée : « pour que la caisse soit dans la situation d'un vrai palier 30, il faut que ces N états soient vrais », et pour chacun, la variable
  à lire dans le jeu pour le vérifier.

### 2. Lire le simulateur

`ml/reel` (`jeu-reel.js`, `sim-env-reel.js`), `ml/evolution/enfant.js` et `courses.js`, et des exemples de scripts d'étude qui jouent des courses hors
du banc : `ml/ecurie/etude/echelle-de-bots/handicap-essai/course.js` et `jouer.js`, `ml/ecurie/etude/echelle-de-bots/tri/`,
`ml/ecurie/etude/avant-le-bord/mesures/`. Trouve : la recette pour jouer UNE course de c0025 sur une graine depuis un script neuf, sans modifier aucun
fichier existant ; comment exécuter du code DANS le jeu pendant la course (avant le départ, à un instant donné, à l'entrée d'une route) ; ce que la
course rend à la fin ; comment refuser la seconde chance ; combien coûte 1 s de jeu en calcul, et si ce coût change à très haute vitesse.

### 3. Concevoir

Décide comment mettre la caisse dans une vraie situation de palier N : quels états imposer, à quel instant, et à partir de quel moment la piste est une
piste de ce palier (par exemple : imposer, puis ne compter le temps qu'à partir de l'entrée dans la première route fabriquée APRÈS l'imposition ; à toi
de trancher d'après le code). La seconde chance est refusée. L'instrument doit LIRE dans le jeu, pendant la course, chaque état qu'il prétend avoir posé
(`engTier`, pièces, vitesse atteinte, paramètre de virage de la route courante…) et l'écrire dans un journal pas à pas (toutes les 2 à 5 s) : sans
cette preuve, l'épreuve ne vaut rien.

### 4. Écrire la prédiction AVANT toute course d'épreuve : `prediction.md`

- (a) Le critère du témoin, avec son seuil et d'où il vient : le rythme de morts de c0025 imposé au palier 7, comparé à son rythme naturel autour du
  palier 7 (mesure-le sur des courses naturelles des mêmes graines, ou lis-le dans la vague v001 ; dis lequel). Écris à l'avance quel écart fait dire
  « l'instrument ne passe pas son témoin », et quelle différence ce témoin est capable de voir avec le nombre de courses choisi.
- (b) Ce que tu attends au palier 30 (temps tenu, cause des morts) et ce que chaque issue voudrait dire pour la demande de Sacha.
- (c) Le nombre de courses, fixé à l'avance.

### 5. Écrire l'instrument et jouer

Un script (par exemple `epreuve.js`) qui joue une course de c0025 sur une graine avec un palier imposé (ou naturel), et écrit une ligne JSON par course
dans `sorties/` (avec le journal pas à pas). Budget : au plus 40 courses en tout, au plus 300 s de jeu chacune après l'imposition, une à la fois ; si
une course coûte beaucoup plus cher en calcul au palier 30, réduis le nombre et dis-le. D'abord le témoin (palier 7 imposé contre naturel), puis le
palier 30. S'il reste du budget, un ou deux paliers intermédiaires (15, 22) sur les mêmes graines, pour voir la pente.

Si le témoin ne passe pas, ne conclus rien sur le palier 30 : dis-le, et dis ce qui cloche dans l'instrument.

### 6. Le compte rendu : `LISEZ-MOI.md`, pour un jury qui ne code pas

La question, l'instrument en mots simples, le témoin (passe ou non), le résultat avec les intervalles (peu de courses = intervalles larges : dis-le),
les causes de mort, ce que cela veut dire pour « des experts qui ne perdent pas au palier 30 », et une section « Ce que cela ne dit pas ». Pas de
recommandation de suite : la décision revient à la session principale. Termine par la liste de chaque affirmation chiffrée, une par ligne, pour le
relecteur qui passera après toi avec son propre code.

Ton rapport final à Sacha : dix lignes au plus, en français simple, avec le résultat du témoin, le temps tenu au palier 30, et ce qui n'est pas fait.
