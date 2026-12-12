# La répétition SURVIVANT : un téléphone et un PC dans la même course

But : vérifier **avec de vrais appareils** ce que les tests ne voient pas (un vrai téléphone en 4G, un vrai écran, de vrais doigts),
avant de décider de la mise en ligne. Compter 20 minutes. Tout ce qui se mesure est mesuré tout seul par le serveur :
la checklist ne demande que de **regarder** et de cocher.

## 1. Lancer (un double-clic)

1. Double-clic sur `serveur-multi\LANCER-REPETITION.cmd`. Deux fenêtres s'ouvrent (le serveur, le tunnel) ; les laisser ouvertes.
2. Au bout de 10 à 20 s la fenêtre du tunnel affiche **LE JEU EST EN LIGNE** et une page s'ouvre avec un **QR code**.
3. **Téléphone** : couper le Wi-Fi (on veut le vrai chemin : 4G/5G), viser le QR code avec l'appareil photo.
4. **PC** : l'adresse est déjà dans le presse-papiers : la coller dans Chrome ou Edge. (Un autre PC, ailleurs, marche aussi.)

L'adresse finit par `?dev=1&lecon=non` : sans cela un appareil neuf passe d'abord par l'auto-école (chaque tunnel est une adresse
neuve, donc une sauvegarde vide). Elle **change à chaque lancement** et s'éteint dès que la fenêtre du tunnel est fermée.

## 2. La checklist

### A. L'arrivée
- [ ] Téléphone : le jeu s'affiche en moins d'une minute la 1re fois (noter le temps : ……… s). Mesuré ici : 5 Mo, 12 à 13 s pour la page seule.
- [ ] Téléphone : recharger la page → moins de 10 s (elle est en cache).
- [ ] JOUER propose bien **SOLO / SURVIVANT** sur les deux appareils (sinon l'adresse a perdu son `?dev=1&lecon=non`).
- [ ] La fenêtre du serveur dit qui entre : `téléphone iPhone Safari, tunnel` et `ordinateur Windows Chrome, tunnel`.

### B. La salle
- [ ] PC : SURVIVANT → un pseudo → **CREER UNE SALLE** → un code à 4 lettres s'affiche.
- [ ] Téléphone : SURVIVANT → un pseudo → taper le code → **REJOINDRE** → les deux pseudos sont dans la liste, sur les deux écrans.
- [ ] PC (l'hôte) : **+ BOT** trois fois → 5 voitures dans la liste, sur les deux écrans.
- [ ] **JE SUIS PRET** sur le téléphone → l'étiquette PRET apparaît sur le PC en moins d'une seconde.

### C. Le départ
- [ ] PC : **LANCER LA COURSE** → les deux écrans passent à « CONSTRUCTION DE LA PISTE… » puis « DEPART DANS 3, 2, 1 ».
- [ ] Le décompte tombe **en même temps** sur les deux écrans (les poser côte à côte).
- [ ] Même carte, même décor, même heure du jour sur les deux écrans.

### D. La course (tenir au moins 4 minutes : rouler prudemment)
- [ ] Chaque appareil voit l'autre voiture et les bots, avec leur nom au-dessus.
- [ ] L'autre voiture avance **sans saccade** et suit la route (pas dans le vide, pas à travers le décor).
- [ ] Rouler côte à côte : ce que montre le téléphone ressemble à ce que montre le PC (qui est devant, de quel côté).
- [ ] Les bots restent sur la route et meurent « pour de vrai » (chute, paroi…), pas en disparaissant.
- [ ] Quand une voiture meurt, le nombre de survivants baisse sur les deux écrans.
- [ ] Le téléphone ne chauffe pas plus qu'en solo, le jeu reste fluide (le multijoueur ne doit rien coûter à l'image).

### E. Les coupures voulues (une par course, en roulant)
- [ ] **Téléphone en mode avion 5 s**, puis retour : la voiture du téléphone se fige un instant sur le PC puis repart ; le téléphone reste en course.
- [ ] **Téléphone en mode avion 25 s** : le serveur l'élimine au bout de 15 s (« déconnecté ») ; au retour, le téléphone affiche la fin proprement (pas d'écran figé).
- [ ] **Verrouiller le téléphone 5 s** en course, déverrouiller : il reprend ou il est éliminé, mais rien ne reste bloqué.
- [ ] **L'hôte (PC) ferme son onglet en salle d'attente** : le téléphone devient l'hôte (HOTE à côté de son pseudo) et peut lancer.
- [ ] **Le PC ferme son onglet en course** : sa voiture disparaît du téléphone au bout de 15 s, la course continue.

### F. La fin
- [ ] Le dernier vivant voit **VICTOIRE !**, les autres ELIMINE puis COURSE TERMINEE.
- [ ] Le classement est **le même** sur les deux écrans (et dans la fenêtre du serveur).
- [ ] **REJOUER** (l'hôte) : tout le monde revient en salle, une 2e course part sans recharger la page.
- [ ] QUITTER LA SALLE puis SOLO : le jeu solo marche comme d'habitude.

### G. La tenue
- [ ] Trois courses de suite, 10 minutes en tout, sans recharger la page et sans « Serveur injoignable ».

## 3. Le bilan (après les courses)

Double-clic sur `BILAN-REPETITION.cmd` (ou `node bilan.cjs`, `--tout` pour toutes les courses du jour). Pour chaque joueur
de chaque course il donne ce que **le serveur a mesuré** et le juge :

| Mesure | Vert si | Pourquoi ce seuil |
|---|---|---|
| positions reçues | 13 par seconde ou plus | le jeu en envoie 15 ; en dessous, l'image du téléphone ne tient pas sa cadence |
| plus long silence | sous 1 s | au-delà de 2 s sans nouvelle le jeu cache la voiture |
| aller-retour serveur ↔ appareil | médiane sous 150 ms, 95 % sous 300 ms | mesuré chaque seconde par le serveur |
| retard des positions | 95 % sous 250 ms | l'âge d'une position quand elle arrive au serveur |
| piste bâtie | en moins de 10 s | après 15 s le serveur donne le départ sans attendre |
| coupures en course | aucune | (sauf celles de la partie E : c'est attendu) |
| trajet d'un joueur vu par l'autre | sous 120 ms : lisse · sous 370 ms : trajectoire prolongée par moments | le jeu affiche les autres 120 ms dans le passé et prolonge 250 ms |

Les journaux restent dans `serveur-multi\journal\AAAA-MM-JJ.jsonl` (hors du dépôt) : en cas de doute, garder ce fichier.
Ces seuils viennent des constantes du jeu ; ils sont **provisoires** tant qu'un vrai téléphone n'a pas roulé.

## 4. Déjà mesuré sur ce PC (11/12/2026), sans vrai téléphone

- Par le tunnel, 2 faux joueurs + 3 bots, course de 276 s : 15,0 positions/s, plus long silence 207 ms, aller-retour 59 ms
  (95 % sous 113 ms), trajet d'un joueur à l'autre 91 ms, 0 coupure.
- Un vrai Chrome réglé en iPhone + un vrai Chrome de bureau, par le tunnel : choix SOLO / SURVIVANT, salle créée et rejointe ;
  le serveur les reconnaît (`téléphone iPhone Safari, tunnel`).
- La page (4,9 Mo compressée) : 12 à 13 s par le tunnel la 1re fois, 0,1 s ensuite (cache). Un Chrome sans carte graphique met
  17 à 66 s à afficher le menu selon la charge du PC ; un vrai téléphone ira plus vite, à mesurer (case A).
- **Le tunnel rapide a des trous** : en 40 minutes d'essais, deux fois une connexion est tombée une seconde sans prévenir
  (le PC était très chargé par les essais eux-mêmes). Depuis la v1668 le jeu **veille son lien** : s'il n'entend plus rien pendant
  3,5 s en course il rouvre une connexion et reprend sa place (testé : `tests/lien-muet.cjs`, retour en 4,2 s, toujours en course).
  Si le bilan montre « 1 reprise » sans que personne n'ait rien senti, c'est ce mécanisme.

## 5. Ce qui est normal aujourd'hui (ne pas le noter comme un bug)

- Les voitures **se traversent** : les chocs entre joueurs existent mais sont coupés par défaut (`set CHOCS=1` avant de lancer le serveur pour les essayer).
- Les bots sont des **courses enregistrées** : ils ne réagissent pas aux joueurs, et une salle avec bots roule sur l'une des
  3 routes (nuages, ville, espace). Une course s'arrête d'office à 5 minutes (classement à la distance).
- Le garage est celui d'un joueur neuf et rien de ce qui est gagné ne se garde : c'est l'adresse d'essai, pas le vrai jeu.
- Deux onglets du même navigateur ne peuvent pas jouer ensemble (prendre deux navigateurs ou deux appareils).
- Le 1er chargement est long par le tunnel : tout le jeu vient de ce PC. À la mise en ligne, le jeu viendra de Vercel.

## 6. En cas de pépin

| Ce qu'on voit | Quoi faire |
|---|---|
| « cloudflared est introuvable » | suivre le message (un fichier à télécharger, sans droits d'administrateur) |
| pas d'adresse après 60 s | Internet est-il là ? Fermer la fenêtre du tunnel et relancer `LANCER-REPETITION.cmd` |
| le téléphone n'affiche rien | l'adresse doit être complète (`https://….trycloudflare.com/?dev=1&lecon=non`) ; revérifier que la fenêtre du tunnel est ouverte |
| JOUER lance l'auto-école | l'adresse a perdu `?dev=1&lecon=non` : repasser par le QR code |
| « Serveur injoignable » | le tunnel est tombé plus de 15 s : regarder sa fenêtre (elle dit toute panne), relancer, **renvoyer la nouvelle adresse** |
| une voiture saccade | lancer le bilan : il dit lequel des deux appareils a du retard ou des silences |
| tout est lent sur le PC | l'évolution des bots tourne sur ce PC en priorité basse : c'est prévu, mais éviter d'autres gros programmes |

À rapporter après la répétition : le temps du 1er chargement sur le téléphone, les cases non cochées, et la sortie de `BILAN-REPETITION.cmd`.
