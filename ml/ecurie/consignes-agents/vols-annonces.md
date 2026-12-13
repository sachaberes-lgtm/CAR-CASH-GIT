# Consigne : ce que les yeux du bot annoncent d'un vol, et ce qui arrive vraiment

(30/11/2026, 6 h 36, session principale. Agent sans écran, payé sur la clé d'API. **Cette consigne ne se lance qu'après le oui de Sacha** à la
question « Je lance l'étude des vols annoncés sur la clé d'API (8 $ au plus) ? » : ce travail prend 8 $ au plus.)

## Le contexte

Sacha veut des bots qui font des figures en l'air et prennent des raccourcis, sans réflexes surhumains. Son idée du 30/11 : « ca manque de bot
qui aurait l'air de s'enuyer quand la route est normal et qui du coup se mettrai a sortir expres de la route pour faire des figure ».

**Lis d'abord** (10 minutes) : `ml/ecurie/etude/figures-et-raccourcis/LISEZ-MOI.md`, les trois premières parties (jusqu'à « Pourquoi ils coupent
moins »). Ce qu'elles établissent :

- Le bot décide un vol d'après un **rayon** de ses yeux (`ml/bot/yeux.js`, `v.sorties`) : une sortie de route simulée, qui annonce une pose,
  une durée de vol, un gain de piste.
- **Un raccourci tient ce qu'il annonce** : 2,43 s annoncées, 2,38 s vraies en médiane (49 vols) ; hors de la ville il tue 1 fois sur 30.
- **Une sortie voulue qui revient sur la même route ne le tient pas** (pilotes `voltige-3`, `voltige-8`, `voltige-3-1fig`, 240 vols) : 0,7 à
  0,8 s de plus qu'annoncé en médiane, 1 s de plus une fois sur trois ; 7 % finissent jauge d'air vide à 5,0 s (18 sur 240). C'est ce qui coûte
  un palier à ces pilotes (− 0,99, de − 1,73 à − 0,25, sur 96 graines). Limiter à une figure par vol n'y change rien.
- **Deux tiers de l'écart des raccourcis avec les joueurs** se font dans la grotte, jade et le canyon, où le cerveau n'a pas le droit de sortir
  (`raccCartes`), parce que le 26/11 la grotte a tué 4 sorties voulues sur 4 « alors que le rayon annonçait une pose ».

Les deux manques ont peut-être la même cause : le rayon annonce un vol que la caisse ne fait pas. C'est une hypothèse.

## Les outils déjà là (reprends-les, ne les recopie pas)

- **Le suivi** : `fabriquer-suivi.js` (trois notes dans le pilote, sans changer ses ordres : l'engagement et ce qu'il annonce, la première
  décision en vol) et `suivi-analyse.js` (relie chaque engagement au vol de la partie). Les pilotes `voltige-*` naissent suivis
  (`fabriquer-voltige.js`). Leurs courses : `parties/voltige-3/` (96), `voltige-8/` (48), `voltige-3-1fig/` (48), `suivi-temoin/` (144).
- **Rejouer une course** : `node ml/ecurie/etude/figures-et-raccourcis/lancer.js <pilote> <graine…>` (trois à la fois, 1 à 4 minutes chacune,
  depuis la racine du dépôt, chemins relatifs, jamais `/c/...`). Une course est déterministe : même pilote, même graine, même course.
- **Le format d'une partie** : colonnes `t r m s lat h kmh vm st sv doigt steer nit drift dessous x y z`, un échantillon toutes les 0,11 s ;
  `touches` : les appuis à 60 images par seconde.

## Les trois questions, dans cet ordre

1. **Où part la seconde perdue d'une sortie voulue ?** Sur les 240 vols voulus déjà joués (aucune course à rejouer pour commencer) : compare,
   vol par vol, ce que le rayon annonçait (durée, et tout ce que le pilote peut noter de plus à l'engagement : la pose visée, la façon, la
   hauteur, l'instant du décollage prévu) à ce que la partie montre (instant du décollage, hauteur atteinte, écart à l'axe au plus loin,
   instant où la caisse repasse au-dessus de la route, pose). Le dépassement vient-il d'un décollage plus tardif que prévu, d'un vol plus haut
   (le réacteur, les figures), d'un retour vers la route plus lent (la main : 0,2 s de réaction, des coups brefs), ou d'une pose manquée puis
   rattrapée ? Sépare ces causes par des comptes. Pour noter plus de choses à l'engagement, écris un pilote suivi de plus (une copie, dans ton
   dossier) et **vérifie qu'il rend la même course** que `voltige-3` sur les graines rejouées (mêmes empreintes).
2. **Le rayon ment-il de la même façon dans la grotte, jade et le canyon ?** Écris un pilote qui a le droit d'y sortir (un seul changement :
   `raccCartes`), suivi. Il mourra souvent : c'est une mesure, pas un candidat. Sur 12 courses au plus : pour chaque raccourci engagé dans ces
   maps, ce que le rayon annonçait et ce qui est arrivé (durée, pose ou mort, contre quoi, à quel instant du vol). La mort vient-elle d'un
   obstacle que le rayon ne voit pas (la roche, le plafond), d'un vol plus long qu'annoncé, ou d'une pose en travers ?
3. **Une règle, deux pilotes au plus**, seulement si les questions 1 et 2 la désignent : par exemple n'engager une sortie voulue que si le
   rayon garde une marge d'air mesurée sur le dépassement réel, ou couper le réacteur, ou lancer la figure plus tôt. **Interdit** : toucher à la
   main, à `ml/bot/` (donc aux yeux : si la cause est dans `yeux.js`, écris-le avec les lignes en cause et ce qu'il faudrait changer, sans le
   faire : Sacha doit être prévenu avant tout changement des yeux). Avant toute course d'essai : `prediction.md` avec l'heure lue à l'horloge
   (`date +%H:%M`), la règle, tes paris chiffrés, et la règle de jugement ; `juger.js` prêt pour 48 graines neuves (i = 144 à 191), que la
   session principale jouera sans jeton. Un essai de bon fonctionnement sur 6 graines au plus par pilote. **Six graines ne prouvent rien.**
   Si rien ne désigne une règle, écris-le et arrête-toi là : c'est un résultat.

## Ce que tu produis, dans `ml/ecurie/etude/vols-annonces/` (dossier neuf)

- **`LISEZ-MOI.md`, écrit dès le premier compte de la question 1 et tenu à jour après chaque compte** : deux agents ont déjà touché leur plafond
  avant d'écrire leur compte rendu. Plan : « En une minute » ; les trois questions ; « ce que cela ne dit pas » ; chaque chiffre avec la
  commande qui le redonne. Français simple, pour un jury qui ne code pas.
- Tes scripts (commentés en français, `/* … */`), leurs sorties dans `sorties/`, tes pilotes dans `pilotes/`, tes parties dans `parties/`.

## Les règles strictes

- **Le jeu ne change pas** : rien dans `code/`, `VERSION PRINCIPALE/`, `ml/bot/`, `ml/reel/`, `ml/evolution/`. Tu n'écris QUE dans ton dossier
  et tu ne modifies aucun fichier existant (les outils de `figures-et-raccourcis/` se reprennent par `require` ou par copie dans ton dossier).
- Tu n'arrêtes aucun processus que tu n'as pas lancé. Ni `banc.js`, ni `evoluer.js`, ni `chaine.js`, ni `boucle.js`. 30 courses au plus en
  tout, trois à la fois au plus. Pour attendre, une seule commande qui dort. À la fin, aucun de tes processus ne tourne.
- **Aucun commit**, aucune commande git qui écrit.
- Un « n sur N » ou un intervalle à côté de chaque taux. Si l'échantillon est trop petit, écris-le. Une heure écrite est une heure lue.
- Ménage ton budget : des scripts qui rangent leurs chiffres dans `sorties/` et n'affichent que quarante lignes ; ne lis jamais un fichier de
  parties à l'écran. Vise 3 $ pour la question 1, 2 $ pour la question 2, 2 $ pour la question 3, et **garde 1 $** pour finir.
- **Le dépôt est public.** Aucune clé, aucune adresse e-mail, aucun nom de PC, aucun détail de famille ou de logement, aucun nom d'école. Les
  deux PC : « le Xeon » et « le Ryzen ». Les prénoms : Sacha, Léo ; « la session principale » pour celle qui t'a lancé. Français partout.

Ton rapport final : douze lignes au plus : où part la seconde perdue, ce que le rayon manque dans les trois maps interdites, la règle écrite
ou la raison de ne pas en écrire, ce qui reste incertain.
