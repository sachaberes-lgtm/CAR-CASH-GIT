# Resoumission à Apple après le refus « jeux d'argent » (2026-12-15)

Ce qui est fait (branche `conformite-apple`, poussée sur `main` le 15/12, v1746) :
- le jeu : « 777 » à la place de « jackpot », décor casino et crypto nettoyé (hors Crypto City), modération du SURVIVANT ;
- le serveur SURVIVANT redéployé chez Render (branche `serveur-public`) : vérifié en direct, un pseudo grossier arrive « JOUEUR » et le signalement est accepté ;
- la page de confidentialité publiée (https://car-cash-git.vercel.app/confidentialite.html, datée du 15 décembre 2026) ;
- l'app : version 1.1.0, **build 137** (les builds 135 et 136 ont été faits sur la branche `seconde-chance` : 137 évite tout doublon).

## Ce qui reste, dans l'ordre (Sacha, environ 15 minutes)

1. **Le webhook des signalements** (pour tenir la promesse « examiné sous 24 h ») :
   - Discord : Paramètres du serveur › Intégrations › Webhooks › Nouveau webhook › choisir un salon › **Copier l'URL**.
     (Slack marche aussi : une « Incoming Webhook » d'une app Slack.)
   - Render : https://dashboard.render.com › `cashcar-survivant` › **Environment** › Add Environment Variable :
     `SIGNALEMENT_WEBHOOK` = l'URL copiée › **Save, rebuild and deploy**.
   - ⚠ Ne jamais mettre cette URL dans le dépôt : il est public.
2. **Xcode › Réglages (⌘,) › Accounts › « + » › Apple Account** : se connecter (équipe M532TDYCH2), puis quitter Xcode.
3. **L'envoi** : `cd ~/cash-car/audit-apple/app-ios && sh archiver.sh --envoyer` (10 à 20 min). Le build 137 apparaît dans App Store Connect environ 15 min après.
4. **App Store Connect › CASH CAR › version 1.1.0** :
   - **Build** : choisir le 137 ;
   - **Classification d'âge** : « Contenu généré par les utilisateurs » = **Oui** ; « Jeux d'argent simulés » = **Rare** (déjà) ;
     le reste comme dans `app-ios/fiche/FICHE-APP-STORE.md` § 5 ;
   - **Confidentialité de l'app** : ajouter « Contenu utilisateur › Autre contenu utilisateur » (Fonctionnalités de l'app, non lié, pas de pistage) ;
   - **Notes pour le testeur** : recopier le bloc `notes-revue` de `app-ios/fiche/FICHE-APP-STORE.md` § 6 ;
   - **Centre de résolution** : répondre au refus avec le texte ci-dessous, puis **Soumettre pour vérification**.

## La réponse au refus (à coller dans le Centre de résolution)

> Hello, and thank you for the review.
>
> CASH CAR contains no real-money gambling. In version 1.1.0 (build 137) we made the following changes:
>
> 1. The FINAL SPIN bonus at the end of a run uses only free tokens collected while driving and in daily missions. Tokens cannot be bought with an in-app purchase or earned from an ad, and nothing won can be cashed out or exchanged for anything outside the game. The bonus never gives a car that is sold for real money. We removed the "jackpot" and casino wording and the casino/crypto billboards from the game. Simulated gambling is declared in the age rating (infrequent).
> 2. The € amounts collected on the road are a fictional in-game score currency, earned only by playing. They cannot be bought, sold or exchanged for real money. The real prices of the optional purchases are the ones shown by StoreKit.
> 3. The optional online SURVIVOR mode now follows Guideline 1.2: before the first online race the player must accept the rules (zero tolerance, how to report and block, contact address). Nicknames are filtered in the app and on our server. Tapping any other driver offers REPORT and BLOCK. Reports reach the developer immediately and are reviewed within 24 hours, and abusive players are excluded. The padlock button on the SURVIVOR screen shows the rules and the blocked drivers.
>
> The review notes explain how to reach each feature. Contact: 16180contact@gmail.com.
>
> Best regards

Point 1 vérifié dans le code le 15/12 : la machine ne tire qu'une voiture épique gagnable au jeu, jamais une voiture payante (`spinEpiqueOk`, `code/economie/final-spin.js:415` : `!u.k&&!carEuros(i)`).
