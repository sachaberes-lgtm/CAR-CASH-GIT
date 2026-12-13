# AUDIT — le multijoueur SURVIVANT a-t-il cassé le SOLO ? (13/12/2026)

Audit fait **en lecture seule** sur la branche `optimisation-ultime` (main v1739 intégrée) : rien n'a été modifié, rien n'a été commité, et le jeu n'a été lancé ni dans Chrome ni sur l'iPhone.
Périmètre : `git diff db42928d2..HEAD` hors de `code/multi/`, soit 98 fichiers et 575 commits. J'ai aussi lu dans `code/multi/` les crochets qui touchent à l'état du solo : `poserRoute`, `partir`, `arreter`, l'enveloppe de `explode`, `avecHabit`, `D.fin`, le podium, les écouteurs posés sur `window` et `document`, et le CSS hors de `#multi`.

**Verdict général : le solo pur (sans jamais toucher au Survivant) n'est pas cassé.** Presque tous les crochets sont gardés par `MULTI.on` ou par `RUNX.multi`.
`MULTI.arreter()` rend bien au solo :
- `paused` et l'accélération automatique (`AUTO_GAS`) ;
- `PREB.on`, `CHANCE.on` et `SURV.armed` ;
- la caméra du spectateur (`spectFin`) et le blocage de la nitro (`D.fin`, qui remet `nitroBloque=false`) ;
- la plaque et `PREB.mu`.

Aucun fichier du multi ne touche au pilote de qualité, au DPR, au bloom ni aux ombres (`PILO`, `QL`, `DPR`, `bloom`, `shadow` : aucune occurrence en écriture). `html.muLeger` est posé pour de bon au téléphone, mais toutes ses règles visent `#multi` ou `#muBulles`. Les bugs ci-dessous viennent tous **d'une partie qui passe du Survivant au solo**, ou de **compteurs du solo nourris par une course Survivant**.

---

## 1. Bugs CONFIRMÉS (lus dans le code)

### B1 — Le « ×2 du jour » du solo est mangé par une course Survivant
- **Où :** `code/son/mute-cadeau.js:44` (`jourMaj`), `code/gameplay/seconde-chance.js:578-580` (`commitExploits` : `vire` plafonné, puis `jourCommit()`).
- **Le mécanisme :** `runxReset()` pose `RUNX.multi`, puis appelle `jourMaj()`. Ce dernier ne regarde pas `RUNX.multi` : la course Survivant prend `ECOD.k = ×2`. À la fin, l'argent est **plafonné** à `PILOTE.plafond(classe)`, et `jourCommit()` **marque le jour** (`SAVE.d.jour.d = aujourd'hui`).
- **Scénario :** la 1re course du jour est un Survivant. Le ×2 est presque entièrement perdu dans le plafond, et la 1re partie SOLO qui suit est payée ×1 (`e.dispo` est faux). La série de connexion monte quand même, ce qui est voulu (`MULTI.menage` referme sa fenêtre).
- **Correction proposée :** dans `jourMaj`, ne pas donner le ×2 à une course Survivant et ne pas la compter pour le jour, juste après `if(!J.on||BALADE||SANDBOX||PARK.on)return 1;` :
  `if(RUNX.multi)return 1;` (`J.cmp` reste faux, donc `jourCommit` ne marque rien).
  **À trancher par Sacha :** une course Survivant doit-elle faire monter la série de connexion ? Si oui, il faut seulement retirer le ×2 : `if(e.dispo&&!TUTO.on&&!RUNX.multi)`. Le jour serait alors marqué et le ×2 du solo resterait perdu ; la vraie correction serait que le multi ne marque pas le jour.
- **Taille : petite tâche (Opus).**

### B2 — « Ta partie continue en solo » : la caisse roule sous un voile qui avale les commandes
- **Où :** `code/multi/multi-coeur.js:242` (lien perdu → `MULTI.arreter()` puis `appel('perdu')`), `code/multi/multi-ecrans.js:954-959` (`sur.perdu` → `E.montre('muPerdu')`), `code/multi/multi-ecrans.js:1100-1105` (tant qu'un panneau du multi est ouvert, chaque `keydown` est avalé par `stopImmediatePropagation`), `code/page/ecrans-multi.html:174` (`#muPerdu` est un `.muP.muVoile` plein écran avec `pointer-events:auto`).
- **Scénario :** en pleine course Survivant, le serveur ne répond plus. Le panneau « CONNEXION PERDUE — Ta partie continue en solo » s'ouvre par-dessus la course, qui continue : `MULTI.on` est faux, rien ne met en pause. Au téléphone, les touches tombent sur le voile ; à l'ordinateur, les flèches sont avalées. Tant que le joueur n'a pas touché OK, il ne peut ni tourner ni prendre la nitro, et il tombe.
- **Aggravant (ordinateur) :** `arreter()` rend `AUTO_GAS` à sa valeur d'avant (`multi-coeur.js:110`). Un joueur sur PC qui roulait au gaz automatique perd l'accélération d'un coup, au milieu de la course.
- **Correction proposée :** quand `sur.perdu` arrive avec `started&&!gameOver`, choisir l'une des deux options :
  1. ne pas ouvrir `muPerdu` en voile : un simple message `showMsg('CONNEXION PERDUE — TU CONTINUES EN SOLO')`, et `muPerdu` seulement à la mort ;
  2. ou bien mettre la partie en pause (`togglePause()`) le temps du panneau.
  Dans les deux cas, garder `AUTO_GAS` jusqu'à la fin de cette partie : rendre `_gazAvant` dans `resetGame` ou à `endGame`, pas dans `arreter()`, quand la partie continue.
- **Taille : petite tâche (Opus).**

### B3 — La moyenne d'aura du solo (graphe bougie de l'écran de mort) mélange les courses Survivant
- **Où :** `code/gameplay/seconde-chance.js:584-586` (`auraH.n++` et `auraH.s+=…` sans condition sur `RUNX.multi`). Le record (`auraMax`) est bien protégé à la ligne 588.
- **Scénario :** en Survivant, le flow et la frénésie sont coupés (`flowMultiOff`), donc l'aura d'une course est bien plus basse. Après quelques courses à plusieurs, la ligne « moyenne » du graphe d'aura du solo baisse, et le joueur « bat sa moyenne » en solo sans rien faire de mieux.
- **Correction proposée :** `if(!lecon&&!RUNX.multi){const h9=…}`. Laisser `SAVE.d.aura` (le total, qui fait les rangs) tel quel, sauf avis contraire de Sacha.
- **Taille : petite tâche (Opus).**

---

## 2. Soupçons NON confirmés (à vérifier, par ordre d'importance)

1. **La voiture du joueur reste celle d'un rival si le podium ne se ferme pas par `finir()`.** `multi-podium.js:144` rebâtit `carGroup` avec la caisse des 2e et 3e (`buildCar(CARS[x.voiture])`). Ma caisse n'est rebâtie qu'à `finir()` (`multi-podium.js:456`, `P.rebatir`). Je n'ai pas trouvé de sortie du podium qui saute `finir()` : MENU pendant la cérémonie, app en arrière-plan puis reprise, erreur dans `P.suite`. Si une telle sortie existe, le garage et la partie solo suivante montrent la voiture du 2e (avec son habit) jusqu'au prochain `buildCar`. La ligne de départ, elle, rend toujours ma caisse (`multi-depart.js:216`). → Banc : ouvrir le podium, puis MENU, puis `dbgEquipe()` ou une photo du garage. **Petite tâche (Opus).**
2. **Missions MULTIJOUEUR et japonaises visibles quand le multi n'est pas proposé.** `m2Dispo` et `m2Jouable` (`defis-moteur.js:245-247`) ne filtrent pas `f:'multi'`. Sur la page publique ou dans l'app, quand le serveur Render dort, `E.propose()` est faux et JOUER ne propose pas SURVIVANT. Les 6 missions « LANCE UNE PARTIE MULTIJOUEUR / ATTEINS LA LIGUE… » et les 6 caisses verrouillées s'affichent quand même, sans moyen de les faire. « Collecte toutes les voitures » et « toutes les rares » excluent bien ces caisses (récompenses de mission). → Décision de Sacha : cacher la famille tant que le multi n'est pas proposé, ou la laisser. **Petite tâche (Opus).**
3. **Partie « continue en solo » après la perte du serveur : règles du multi pour tout le reste de la partie.** `RUNX.multi` reste vrai jusqu'au prochain `runxReset`. La fin de cette partie solo applique donc encore : pas de seconde chance (`seconde-chance.js:137`), argent plafonné (`:578`), pas de Top 10 (`:663`), pas de record (`boucle-6-hud.js:62`). La route suit aussi `SF.tirage`, le tirage de la salle posé par `poserRoute` (`multi-coeur.js:77`), jusqu'au retour à l'accueil (`evenements-rares.js:142` le vide). Défendable (« une course commencée à plusieurs reste une course à plusieurs »), mais le message dit « en solo ». → Décision de Sacha. **Petite tâche (Opus).**
4. **La sonde du serveur réseau tourne au menu, dans l'app aussi.** `multi-ecrans.js:433` vérifie toutes les 400 ms s'il faut sonder, puis fait un `fetch /sante` toutes les 12 s tant que le serveur ne répond pas (60 s s'il répond), tant qu'on est à l'accueil (`!started`). Dans l'app, `EN_APP` rend `pagePublique()` vrai. Impact batterie et réseau probablement faible ; l'effet de bord est de **réveiller le serveur gratuit** à chaque visite. Pas de coût pendant une course solo. → Mesurer, ou passer à « sonder seulement à l'ouverture de JOUER ». **Petite tâche (Opus).**
5. **Une course Survivant compte dans tous les exploits et missions du solo.** `ex.runs`, `tricks`, `zones`, `kmh`, `surv`, `eng`, les contrats et `m2` passent tous par `commitExploits` sans condition. C'est voulu pour « rejoue N fois » (piste 68 : `m2Rejoue` est appelé exprès). Pour les autres (« atteins 400 km/h », « franchis N portails »…), une course à plusieurs, où le palier de la piste monte de 3 par zone (`PALIER_PAR_ZONE`), peut les faire plus facilement qu'en solo. → Décision de Sacha, missions par missions. **Grosse tâche (Fable)** si on veut un tri fin.
6. **`MULTI` utilisé avant sa déclaration.** `var MULTI` est déclarée dans `multi/multi-coeur.js`, au rang 373 de `ORDRE.txt`, après `moteur/init.js` (362) et `moteur/mobile-tactile.js` (367). Les appels faits au chargement passent soit par `try` (`plaque.js`), soit par `MULTI&&` (`traces-pneus.js`), soit après coup (boucle, écouteurs). Je n'ai pas trouvé d'accès `MULTI.x` **synchrone** au chargement avant le rang 373, mais je n'ai pas lu chaque appel de `init()`. Un tel accès ferait planter le démarrage, solo compris. → Compiler et lancer avec `?multi=0` et sans, puis lire la console. **Petite tâche (Opus).**
7. **`body.muVerdictOn` / `body.muEnCourse` restés posés.** Ces deux classes cachent le HUD, l'aura, le flow et RECOMMENCER. Elles sont retirées par `E.rafraichir()` et `E.verdict(null)`, appelés par `E.montre`. Tous les chemins de sortie que j'ai lus passent par `montre` : `fin` → `muFin`, `perdu` → `muPerdu`, et `sortir`. Le chemin `erreur` (`jeton_refuse`, `hors_salle`, `multi-coeur.js:439`), lui, n'a pas été suivi jusqu'au bout. → Banc : provoquer `jeton_refuse`, puis lancer une partie solo et vérifier les classes de `body`. **Petite tâche (Opus).**

---

## 3. Hors du multi, mais à savoir (changements VOLONTAIRES du solo arrivés avec la fusion de main)
Ce ne sont pas des régressions du multi, mais ils changent le solo et sont arrivés dans le même diff :
- le pouvoir VITESSE passe de ×2 à **+25 %** pour tous (`portail-passage.js`, `vitMult`, v1670) ;
- « ROULE OU CRÈVE » (l'explosion après 6 s à l'arrêt) est **retiré** pour tous (`boucle-2-conduite.js`) ;
- **l'aide discrète** s'applique à tous (`gameplay/aide-discrete.js` : virages, cap, volant, vol, pose) ;
- **le choix SOLO / SURVIVANT** est inséré dans JOUER (`menu-logo.js`, `garage-cadrage.js`, `mobile-tactile.js`) : un écran de plus avant le solo quand le serveur répond. Il ne s'affiche ni au 1er lancement (`!SAVE.d.tuto`) ni avec `?multi=0`.

---

## Résumé
1. Le solo pur n'est pas cassé : les crochets du multi sont gardés par `MULTI.on` / `RUNX.multi`, et `MULTI.arreter()` rend pause, gaz, pré-bâti, seconde chance, Survivant solo, caméra et nitro.
2. Bug confirmé B1 : une course Survivant prend le ×2 du jour, le perd dans son plafond et marque le jour ; le solo suivant est payé ×1.
3. Bug confirmé B2 : après la perte du serveur, la partie « continue en solo » sous un voile plein écran qui avale touches et clavier ; à l'ordinateur, le gaz automatique est coupé d'un coup.
4. Bug confirmé B3 : la moyenne d'aura du solo compte les courses Survivant (sans flow ni frénésie, donc plus basses).
5. Les trois corrections sont des petites tâches (Opus). À vérifier au banc : la caisse du joueur après un podium interrompu, et les missions multi visibles quand le serveur dort (décision de Sacha).
