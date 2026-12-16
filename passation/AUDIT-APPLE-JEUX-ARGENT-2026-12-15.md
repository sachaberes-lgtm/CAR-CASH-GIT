# AUDIT APPLE — « jeux d'argent » et tout ce qui peut faire refuser l'app (15/12/2026)

Demande de Sacha : « Apple a dit qu'il y avait des jeux d'argent… inspecte tout le code et les conditions d'Apple ».
Base lue : `origin/main` f29b6f13b (v1744), dossier `~/cash-car/audit-apple`, branche `audit-apple-jeux-argent`.
Règles lues le 15/12 : App Review Guidelines (mises à jour le 16/10/2026) et la page « Age ratings values and definitions » d'App Store Connect.
Lecture du code seulement : rien lancé, rien changé dans le jeu, rien envoyé à Apple.
Le message de refus d'Apple n'a PAS été retrouvé (rien dans le Gmail de Sacha : il est sans doute sur 16180contact@). Le numéro de règle cité reste à confirmer.

## Ce que dit Apple (l'essentiel)
- **5.3 Jeux, paris, loteries** : 5.3.3 « pas d'achat intégré pour de la monnaie utilisée en jeu d'argent réel » ; 5.3.4 le jeu d'argent réel exige licences, géo-restriction… et une société, pas un particulier (5.1.1 ix).
- **2.3.6** : répondre honnêtement au questionnaire d'âge. « **Jeux d'argent simulés** » = parier sans argent réel → **13+ si rare, 18+ si fréquent** (Australie : R18+ dès « rare » ; Corée : numéro de classement exigé si fréquent ; Vietnam 16+).
- **3.1.1** : objets au hasard *achetés* → cotes affichées (pas notre cas tant que les jetons ne s'achètent pas).
- **1.2** : contenu des joueurs (pseudos…) → filtre, bouton signaler, bloquer, contact publié.
- **2.3.1 / 2.5.2 / 2.5.19** : la fiche et les notes doivent dire la vérité ; pas de fonction cachée ; pas de code téléchargé qui change les fonctions.

## 🔴 1. LE FINAL SPIN EST UNE MACHINE À SOUS — cause la plus probable du refus
- `code/economie/final-spin.js` (543 lignes) + `code/css/final-spin.css` : levier à boule rouge, 3 rouleaux, trois 7 = « JACKPOT ! », enseigne lumineuse, ampoules, « TIRER / PULL », « LOT DE CONSOLATION », lots = sacs d'argent (60 000 / 150 000 / 500 000), seconde chance, départ boosté, voiture épique.
- Elle s'ouvre **à chaque écran de fin** quand on a un jeton (l. 528), juste après l'offre « CONTINUER ▶ PUB ». Jetons : ramassés en course (`spinPose`/`spinPrend`), donnés par les missions du jour et la série de 7 jours (`missions/aujourdhui.js:52, 99, 272`), et par la machine elle-même (« +1 JETON »).
- Bon point : aucun jeton ne s'achète, aucune pub n'en donne, le jackpot exclut les voitures vendues en € (`spinEpiqueOk`, l. 415). Ce n'est donc PAS un jeu d'argent réel… mais un testeur voit une vraie machine de casino.
- Le mot « roulette » est aussi dans les commentaires (sans effet : ils sont retirés de l'app).

## 🔴 2. LA MONNAIE DU JEU EST EN EUROS — le testeur croit gagner du vrai argent
- `code/economie/eco-vague3.js:96` : `const CUR=()=>'€'` (depuis le 05/11). Le sac de la machine porte un € (`final-spin.js:61`).
- Dans la même app, les vrais achats Apple s'affichent aussi en € (1,99 €, 0,99 €…). Une machine qui « paie 500 000 € », un bouton « TON GAIN ×2 APRÈS LA PUB », la ville « CASH », les billets qui pleuvent : pour un relecteur pressé, ou pour l'IA d'Apple, c'est du **jeu d'argent avec de l'argent réel** (5.3.3 / 5.3.4). La phrase des notes au testeur (« fictional in-game currency ») ne suffit pas toujours face à l'image.
- Remède : une monnaie **fictive** avec son propre signe (pièces « CASH », « ₵ », un jeton à couronne…), jamais € ni $. Les vrais prix (StoreKit) restent seuls en €.

## 🟠 3. LE MULTIJOUEUR SURVIVANT EST EN LIGNE DANS L'APP (nouveau depuis le 12/12)
- `code/multi/multi-coeur.js:21` : `wss://cashcar-survivant.onrender.com` ; `pagePublique()` est vrai dans l'app (`EN_APP`), donc le mode est proposé dès que le serveur répond. L'inventaire de `preparer-www.js` ne cherche que `http(s)` : l'adresse `wss://` passe sans alerte.
- **Pseudo libre** (12 signes, `multi-ecrans.js:488`), montré aux autres et peint sur la plaque ; le serveur (`serveur-multi/serveur.cjs:142 propre()`) n'enlève que des caractères : **aucun filtre d'insultes, aucun signalement, aucun blocage** → règle 1.2. Les emotes (`multi-emotes.js`) sont un échange entre joueurs.
- **Bots déguisés en vrais joueurs** dans une « PARTIE CLASSÉE » avec récompenses (`serveur.cjs:242`, `pseudos.cjs` : « il faut que ça ait l'air d'être des vrais joueurs ») : tromperie possible (2.3.1, droit de la conso UE).
- La fiche et les notes au testeur disent « jeu solo, hors ligne, seule connexion = les mises à jour » et la confidentialité ne parle pas de ce serveur (il reçoit pseudo et adresse IP, hébergé chez Render) → **faux** (2.3.1, 5.1.1).
- Serveur gratuit qui s'endort : le testeur peut ne jamais voir le mode, ou attendre une minute (2.1).

## 🟠 4. DÉCOR CASINO / CRYPTO DANS LA VILLE ORDINAIRE
- `code/maps/ville-v3.js:324-336` : réclames « CASINO — TOUT OU RIEN », « HODL », « MOON », « WAGMI », « ATH », « ₿ », « LEVIER MAX », « QUEL DIP ? », « JPEG MILLIONAIRE », « €€€ BANQUE OUVERTE ».
- `code/maps/pluie-argent.js:16-30` : un billet sur huit de la pluie d'argent est « 1 BITCOIN · TO THE MOON » (à vérifier à l'écran sur quelles maps).
- CRYPTO CITY elle-même est hors tirage au téléphone (`niveaux.js:58`, `SF_HORS.crypto=ALLEGE`).
- Pas interdit en soi, mais ça renforce « casino + spéculation » aux yeux d'Apple, et les captures de la fiche doivent rester « 4+ » (2.3.8).

## 🟡 5. VOCABULAIRE DE CASINO AILLEURS
- « JACKPOT ! » comme verdict de figure (`gameplay/pose-verdict.js`), « JACKPOT MAX » (`interface/jus-echelle.js`), `moteur/init.js` ; « TON GAIN ×2 APRÈS LA PUB », « LA CAISSE QUI PAIE ». À remplacer par des mots de course (PARFAIT, ÉNORME, BONUS ×2).

## 🟡 6. PRIX ET ACHATS
- `economie/achats-store.js:210-213` : si le prix d'Apple n'est pas encore chargé, le jeu écrit le prix en dur (« 1,99 € ») — un testeur aux États-Unis verrait des €. Mieux : afficher « … » tant que StoreKit n'a pas répondu.
- `voitures/deblocage.js:114` : « OFFRE DE L'HIVER », prix barré 1,99 € : il doit correspondre au vrai prix pratiqué chez Apple dans les 30 jours d'avant (règle européenne).
- La fiche annonce « 10 voitures + 29 peintures » : recompter contre App Store Connect (chaque produit doit être soumis avec le build, 2.1).

## 🟡 7. LES MISES À JOUR EN DIRECT (Capgo) — 2.5.2 / 2.5.19
- Tolérées pour corriger, pas pour changer les fonctions. **Ne jamais couper le spin (ou le multi) pour la revue puis le rallumer par une mise à jour** : c'est le cas typique de fonction cachée, qui peut coûter le compte développeur.

## 🟢 Déjà correct (vu au passage)
- Pub AdMob : fenêtre ATT, 50 identifiants SKAdNetwork, `PrivacyInfo.xcprivacy` rempli, formulaire de consentement UMP, fiche « Gratuit, avec des pubs », pub récompensée au choix (autorisé par 3.2.2 x).
- Achats : StoreKit, non consommables, bouton RESTAURER ; la boutique du jour exclut les voitures en € ; le pass de missions est éteint (`?pass=1`).
- Noms de marques : renommages de l'app faits par `preparer-www.js` ; CABOSSÉE, BAROUDEUR, POP-TART retirées. Restent LE SHIBA (forme `doge`) et LE LOUP (forme `countach`), risque faible.

## CE QUE JE RECOMMANDE (à décider par Sacha)
1. **Dans l'app : retirer la machine à sous** (le plus sûr) — les jetons deviennent une récompense directe et connue (ex. : un jeton = une seconde chance gratuite, ou un coffre au contenu affiché). À défaut, la rhabiller sans levier, sans rouleaux, sans 7, sans JACKPOT ni sacs d'argent, et déclarer « Jeux d'argent simulés : rare » (13+, R18+ en Australie).
2. **Monnaie du jeu : un signe maison**, plus jamais € ni $.
3. **Survivant en ligne : le couper dans l'app** pour cette soumission, OU ajouter filtre d'insultes + signaler + bloquer, dire « bots » quand ce sont des bots, mettre à jour fiche, notes et confidentialité.
4. Ville : enlever CASINO / TOUT OU RIEN / LEVIER MAX / QUEL DIP et le billet BITCOIN de l'app ; « JACKPOT » → autre mot.
5. Dans les notes au testeur : expliquer en tête ce qui a changé depuis le refus, et répondre au message d'Apple dans le Resolution Center.
6. Retrouver le message de refus exact (numéro de règle) pour viser juste.

## NON VÉRIFIÉ
- Le texte du refus d'Apple (numéro de règle).
- Les réponses réellement saisies dans App Store Connect (questionnaire d'âge, confidentialité).
- Ce qui s'affiche à l'écran sur iPhone (décor de la ville, pluie de billets, arrivée du mode SURVIVANT) : rien n'a été lancé.
- La branche `demarrage-iphone-fable` (build 137) n'a pas été relue à part : elle touche le démarrage, pas ces sujets.
