# Les bots de l'app mis à jour par le serveur — résultats (16/12/2026, branche `maj-bots-serveur`)

**Objectif** : les joueurs qui ont installé CASH CAR depuis l'App Store reçoivent les nouvelles versions des bots dès qu'elles sortent,
par le serveur, sans nouvelle version sur l'App Store. L'app reste la même ; seuls les bots (logique JS + données/poids) changent.

**État** : fait et mesuré sur la branche. **Rien n'est déployé** (ni Render, ni `app-maj`, ni `main`, ni Apple).
Banc dans le vrai jeu (édition App Store) : **30 contrôles justes sur 30**. Test du serveur : **9 sur 9**. Tests existants du serveur
inchangés : contrat 22/22, règles 9/9, matchmaking 21/21.

## 1. Ce qui existait déjà (lu avant de commencer)

| quoi | ce que c'est | rôle ici |
|---|---|---|
| `app-ios/www/maj.json` + `natif.js` (partie 7) + `publier-maj.js` | la mise à jour en direct du **jeu entier** (module Capgo, branche `app-maj` sur GitHub ; déjà 2 publications, app native ≥ 1.1.0) | c'est par là que le **chargeur** des bots (le nouveau code) arrivera dans les apps déjà installées, une seule fois |
| `serveur-multi/` (Render `cashcar-survivant`, branche `serveur-public`) | les salles du SURVIVANT ; les bots y **roulent** (traces rejouées, `bots.cjs`, `bots/*.json`) | il sert maintenant aussi le paquet de bots de l'app |
| côté app, `code/multi/multi-coeur.js` | ce que l'app décide elle-même d'un bot : **sa voiture** (`MULTI.voitureDeClasse`) et **son habit** (`MULTI.habitBot` + la table `MULTI.HABIT`) | c'est ce que le paquet remplace |
| `ml/paquet/` | les pilotes ML (JS + génome/poids), aujourd'hui joués **hors de l'app** (enregistrement des traces) | le format du paquet sait les transporter ; l'app sait les charger et les éprouver |

Constat important : **aujourd'hui l'app ne fait tourner aucun cerveau de bot** (ils roulent sur le serveur). Les traces et le
classement des bots se mettent déjà à jour par un redéploiement de Render. Ce qui ne pouvait changer qu'avec une version de l'app,
c'était la logique des bots **dans l'app** — d'où le paquet.

## 2. Comment ça marche

```
Mac de Sacha                         serveur Render (cashcar-survivant)          app iPhone (WebView)
publier-bots-app.cjs --numero N  →   GET /bots-app/manifeste.json  (no-store) →  code/multi/bots-maj.js (BOTSMAJ)
  signe (ECDSA P-256, clé privée      GET /bots-app/f/<sha256>      (immuable)     vérifie tout, garde le paquet (localStorage
  ~/.cashcar/bots-app/, hors dépôt)                                                 ccBotsMaj), s'en sert, ou garde ses bots
```

- **Le paquet** : `logique.js` (le corps d'une fonction, contrat 1 : il reçoit une API en copie — table des voitures, des habits,
  hachage, ses données — et rend `voitureDeClasse`, `habitBot`), `donnees.json` (les tables/poids), et en option les pilotes ML
  (`--pilotes ml/paquet` : leur JS avec le génome, + une vue étalon et la réponse attendue).
- **Le paquet n° 1** (publié dans `serveur-multi/bots-app/publie/`, 3,8 Ko) est **la copie exacte des bots embarqués** :
  le banc compare 6 classes × 500 aleas → 3000/3000 voitures et 3000/3000 habits identiques. Le comportement des bots ne change pas
  (consigne : la session `bots-logiques` y travaille ; elle n'aura qu'à écrire sa logique dans `source/` et publier n° 2).
- **Quand l'app lit** : paquet gardé revérifié 2,5 s après le lancement (rien pendant le démarrage), serveur lu 6 s plus tard,
  puis au retour dans l'app (au plus 1 fois / 10 min) et toutes les 30 min. **Jamais de changement pendant une salle ou une course** :
  le paquet attend la sortie.
- **Interrupteur d'urgence** : `--retrait` (numéro neuf) remet les bots embarqués partout.

## 3. Sûr pour le joueur — ce que l'app vérifie

1. **Signature** ECDSA P-256 / SHA-256 (WebCrypto) du manifeste, pour la clé publique embarquée (`BOTSMAJ.CLE`). Même le serveur ne
   peut pas faire exécuter autre chose que ce qui a été signé sur le Mac.
2. **Format** `bots-app-1` et **contrat** 1 (l'API) ; un paquet d'un autre contrat est ignoré (une app trop vieille garde ses bots).
3. **Numéro** plus haut que tout ce que l'app a déjà vu (`ccBotsMajPlancher`) et que ses bots embarqués (`BOTSMAJ.NUMERO0`) :
   pas de retour en arrière rejoué.
4. **Taille et SHA-256** de chaque fichier ; texte UTF-8 strict ; taille totale ≤ 3 Mo.
5. **Autotest** : pour chaque classe et 48 aleas, une voiture qui existe dans CE jeu (ni retirée, ni sans dessin), un habit de sa
   table, la même réponse deux fois ; chaque pilote rend sur sa vue étalon la réponse écrite au manifeste.
6. **En jeu**, chaque réponse est encore contrôlée : la première mauvaise réponse ou erreur écarte le paquet et les bots embarqués
   répondent à l'instant (le joueur voit une voiture valide).
7. Un paquet **signé** qui ne se bâtit pas (code, autotest) est noté (`ccBotsMajRefus`) et jamais retenté ; un fichier abîmé en route
   ou une signature fausse **ne sont pas notés** (une coupure ou un tiers ne doivent pas pouvoir condamner un numéro) : on relira.
8. Le paquet gardé dans le téléphone est **revérifié à chaque lancement** (signature + empreintes + autotest).

## 4. Le banc (chiffres) — `node outils/multi/banc-bots-app.cjs`

Montage : l'édition App Store fabriquée par `preparer-www.js --essai --jeu-fichier` (le code du commit `3efdf6da1`, estampillé `57977deda` car pas encore committé), servie sur le Mac ; le **vrai**
`serveur.cjs` ; entre les deux un relais qui sait tomber en panne ; Chrome sans fenêtre et muet, piloté par CDP. Chiffres bruts :
`passation/maj-bots/resultats-banc-2026-12-16.json`.

| # | scénario | résultat |
|---|---|---|
| 0 | serveur sans paquet | bots embarqués (404 en 406 ms) |
| 1 | n° 1 publié (copie, 3 915 o) | **pris en 149 ms**, autotest 3,5 ms ; **identique** aux embarqués : 3000/3000 voitures, 3000/3000 habits |
| 2 | n° 2 publié (logique + poids changés + 2 pilotes ML, 147 735 o) | **pris en 621 ms**, autotest 7,2 ms ; **le jeu s'en sert** : 1251/3000 voitures et 2077/3000 habits égaux seulement (les autres suivent le n° 2) ; 35/48 réponses changées par `MULTI.voitureDeClasse` même ; le pilote `expert 892c70a351e4` chargé et appelable |
| 3 | relance, serveur éteint | n° 2 gardé, revérifié, utilisé hors ligne |
| 3 | serveur muet | abandon au délai (9,0 s), n° 2 gardé |
| 3 | serveur en 500 | n° 2 gardé |
| 4 | fichier abîmé (1 bit) · tronqué · signé par une autre clé · logique qui rend une voiture inexistante · logique qui lève une erreur · contrat 2 · poids d'un pilote abîmés en route · ancien n° 1 resservi | **tous refusés**, n° 2 reste actif (2 à 12 ms chacun) |
| 4 | liste des refus | 5 et 6 (paquets signés défectueux) notés ; 3, 4, 8, 12 non notés (on relira) ; n° 5 resservi → pas retéléchargé |
| 5 | paquet gardé modifié dans le téléphone | écarté au lancement (« donnees.json : empreinte fausse »), bots embarqués |
| 6 | paquet qui passe l'autotest mais répond faux en jeu (alea 777) | voiture embarquée rendue à l'instant, paquet écarté, ne revient pas à la relance |
| 7 | paquet reçu pendant une salle | attend ; appliqué < 2,6 s après la fin de la salle |
| 8 | retrait n° 13 | bots embarqués ; ni le n° 2 ni le n° 11 ne reviennent ensuite |
| 9 | santé de la page | aucune exception, aucune erreur de boucle |

**Ce que le banc NE prouve pas encore** : (a) l'iPhone lui-même (WebKit) — le banc tourne dans Chrome ; WebCrypto ECDSA P-256 et
SHA-256 existent dans WKWebView (iOS 11+) et `capacitor://localhost` est un contexte sûr, mais **je ne l'ai pas mesuré sur l'appareil**.
S'il manquait, l'app garderait ses bots (échec « pas de WebCrypto ») : sûr, mais sans mise à jour. (b) Une course SURVIVANT complète
avec le paquet : le banc prouve que les fonctions que la course appelle rendent les réponses du paquet, pas une course jouée.
(c) **L'étalon des pilotes est faible** (mesuré) : sur 200 vues « sol » synthétiques, abîmer tous les poids ne change aucune réponse
— mes vues n'atteignent pas les réseaux du pilote. L'intégrité des poids tient donc à la **signature + SHA-256** (prouvé : un seul
chiffre changé en route → refusé) ; l'étalon prouve seulement que le pilote tourne dans la WebView comme dans Node. Pour le durcir :
donner à l'outil de vraies vues enregistrées (`ml/bot`, autopsie).

## 5. Les règles d'Apple (vérifiées le 16/12/2026)

- **Contrat du programme développeur, § 3.3.1(B) « Executable Code »** (lu sur la page d'Apple) : pas de code exécutable téléchargé,
  SAUF du code interprété, à condition qu'il (a) ne change pas l'objet principal de l'app par des fonctions contraires à ce qui est
  annoncé, (b) ne contourne ni la signature, ni le bac à sable, ni la sécurité de l'OS, (c) ne crée pas de boutique d'autres apps.
- **Lignes directrices, 2.5.2** : pas de code téléchargé qui « introduces or changes features or functionality of the app » ;
  2.5.6 : le web passe par WebKit ; 2.3.1 : pas de fonction cachée.
- Lecture retenue (la même que pour la mise à jour en direct de Capgo déjà en place) : un paquet de **données et de JavaScript exécuté
  par WebKit**, qui **règle des bots existants** (quelle voiture, quel habit, demain comment ils pilotent) sans ajouter de fonction,
  d'achat ni d'écran, reste dans 3.3.1(B). Aucune bibliothèque native, aucune autorisation, aucun module neuf. Le contrat de l'API
  (contrat 1) ne donne au paquet ni réseau, ni sauvegarde, ni écran : il ne peut que répondre « voiture / habit / ordre de pilotage ».
- Les sources trouvées sont surtout des éditeurs d'outils de mise à jour (Capgo, Bitrise) ; Apple n'a pas de texte qui « autorise »
  nommément ces mises à jour. Le risque n'est pas la technique mais l'usage : **ne jamais s'en servir pour ajouter une fonction**
  (nouveau mode, achat, pub, écran). Pour ça : une vraie version App Store.

## 6. Ce qu'il faudra déployer (sur le OUI de Sacha, rien n'est fait)

1. **Le chargeur dans les apps déjà installées** : le jeu v1780 (`code/multi/bots-maj.js`) doit arriver une fois dans l'app.
   Soit par la mise à jour en direct du jeu (`node app-ios/publier-maj.js --natif-min 1.1.0 --envoyer`, une fois la branche fusionnée
   avec ce qui doit partir), soit dans le prochain binaire App Store. Sans lui, une app ignore `/bots-app/`.
2. **Le serveur** : pousser `serveur-multi/` (avec `bots-app.cjs`, `bots-app/publie/`) sur `serveur-public` → Render redéploie
   (coupe les courses en cours). `render.yaml` n'a pas à changer (le dossier est dans `rootDir`).
3. **Le jeu web** : fusion dans `main` (Vercel) — le web lit le même paquet ; sans effet visible avec le n° 1.
4. Ensuite, pour chaque nouvelle version des bots : `source/` → `publier-bots-app.cjs --numero N` → test + banc → `serveur-public`.

Ordre conseillé : 2 (serveur avec le n° 1, sans effet sur personne) → 1 (le chargeur ; les apps prennent le n° 1, identique) →
la première vraie nouvelle version (n° 2) quand la session `bots-logiques` la donne.

## 7. Décisions prises seul (réversibles)

- Le paquet est servi par le **serveur Render** (demandé) plutôt que GitHub. Conséquence : une lecture au lancement réveille le
  serveur gratuit s'il dort ; la lecture abandonne à 9 s et réessaie plus tard (mesuré : abandon propre à 9,0 s).
- **Signature ECDSA P-256** en plus des empreintes (le paquet contient du code exécuté) ; clé fabriquée ce jour :
  `~/.cashcar/bots-app/cle-privee.pem` (hors dépôt, droits 600).
- Le n° 1 publié ne contient **pas** les pilotes ML : l'app ne les fait pas encore rouler (148 Ko pour rien). Le format et le banc
  prouvent qu'ils passent.
- Stockage dans `localStorage` (≤ 3 Mo) ; s'il est plein, le paquet sert pour la session sans être gardé.
- Démarrage : rien pendant le démarrage (2,5 s puis ~10 ms de calcul).
- `?botsmaj=0` coupe tout (web) ; `?botsmaj=<adresse>/` lit un autre serveur (la signature reste exigée).
- `app-ios/www/` refait depuis le jeu v1780 (commit à part, comme d'habitude) ; `npx cap sync` non lancé.

## 8. Questions pour Sacha

1. **La clé privée** (`~/.cashcar/bots-app/cle-privee.pem`) : où la sauvegarder hors du Mac ? Perdue = plus de mise à jour des bots
   pour les apps installées tant qu'une nouvelle clé n'est pas embarquée.
2. **Feu vert pour le déploiement** dans l'ordre du § 6 (Render `serveur-public`, puis mise à jour en direct du jeu) ?
3. Veux-tu que les bots **roulent dans l'app** (pilotes ML joués par le téléphone, par ex. hors ligne) ? Le paquet sait déjà les
   transporter et les éprouver ; aujourd'hui ils ne servent à rien dans l'app.
4. Un essai **sur ton iPhone** (copie `.banc` de l'app, comme CC BANC) pour mesurer WebCrypto et le temps de prise dans WebKit ?
