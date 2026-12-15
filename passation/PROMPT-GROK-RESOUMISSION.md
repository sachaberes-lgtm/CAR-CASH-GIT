Tu m'aides à resoumettre mon jeu iPhone CASH CAR à l'App Store. Apple l'a refusé pour « jeux d'argent » ; le jeu est corrigé et le build 1.1.0 (137) est déjà fabriqué sur mon Mac. Il te reste les étapes ci-dessous, dans l'ordre.

Règles :
- Si une page demande un mot de passe, un code à deux facteurs ou un captcha, arrête-toi et demande-moi de le faire. Ne saisis jamais un mot de passe.
- Ne change rien d'autre que ce qui est écrit ici : pas de prix, pas de contrat, pas d'autre app, pas d'autre service Render.
- L'URL du webhook est secrète : ne la colle nulle part ailleurs que dans Render, en particulier jamais sur GitHub (le dépôt est public).
- À la fin, fais-moi la liste de ce que tu as fait et de ce qui a échoué, avec les messages d'erreur exacts.

ÉTAPE 1 — Le webhook des signalements (Discord, puis Render)
1. Discord, sur mon serveur : Paramètres du serveur › Intégrations › Webhooks › Nouveau webhook. Nom « CASH CAR signalements », salon privé que je suis seul à lire (crée un salon « signalements » privé s'il n'existe pas). Copier l'URL du webhook.
2. https://dashboard.render.com › service « cashcar-survivant » › Environment › Add Environment Variable :
   clé SIGNALEMENT_WEBHOOK, valeur = l'URL copiée. Ne touche pas aux autres variables (NODE_VERSION, SANS_JEU, JOURNAL, ORIGINES). Clique « Save, rebuild and deploy ».
3. Vérifie que https://cashcar-survivant.onrender.com/sante répond {"ok":true,…} après le redéploiement (1 à 3 minutes).

ÉTAPE 2 — Envoyer le build 137 à Apple (sur le Mac)
Si tu n'as pas accès au Mac, dis-moi de le faire et passe à l'étape 3 quand je te dis que c'est fait.
1. Xcode › Réglages (⌘,) › Accounts › « + » › Apple Account : je me connecte moi-même (équipe M532TDYCH2). Puis quitter Xcode.
2. Dans le Terminal : cd ~/cash-car/audit-apple/app-ios && sh archiver.sh --envoyer
   Ça dure 10 à 20 minutes ; la fin doit dire « ✓ envoyé à App Store Connect ».
3. Attendre que le build 137 apparaisse dans App Store Connect › CASH CAR › TestFlight (statut « Prêt » / traitement terminé, environ 15 à 30 minutes).

ÉTAPE 3 — App Store Connect (https://appstoreconnect.apple.com › Apps › CASH CAR › version iOS 1.1.0)
1. Section « Build » : retirer l'ancien build s'il y en a un et choisir 1.1.0 (137). Si une question sur le chiffrement apparaît : l'app n'utilise que le chiffrement standard d'iOS (HTTPS) → réponse « aucun algorithme de chiffrement » / exempt.
2. Informations sur l'app › Classification d'âge › Modifier. Garder toutes les réponses existantes, sauf :
   - « Contenu généré par les utilisateurs » : OUI ;
   - « Jeux d'argent simulés » : Rare / peu fréquent (normalement déjà) ;
   - « Messagerie et discussion » : NON ; « Accès Web sans restriction » : NON ; « Concours » : NON.
   Enregistrer.
3. Confidentialité de l'app › Modifier : ajouter le type de données « Contenu utilisateur › Autre contenu utilisateur ».
   Usage : « Fonctionnalités de l'app » uniquement. Lié à l'identité : NON. Utilisé pour le suivi : NON. Garder toutes les autres réponses telles quelles, puis Publier.
4. Version 1.1.0 › « Informations sur la vérification de l'app » › Notes : remplacer tout le texte par celui-ci (exactement) :
-----
CASH CAR is an arcade racing game, fully playable offline, with an optional online mode (SURVIVOR). No account, no login. It shows Google AdMob ads (details below). It offers optional one-time in-app purchases (10 cars and 29 paint jobs, non-consumable, handled entirely by Apple's StoreKit) and a RESTORE PURCHASES button on the purchase page (the shop tile on the home screen). Network access: an optional check for new versions of the game content (public files, no identifier sent), and the optional online SURVIVOR mode.

About the online SURVIVOR mode (Guideline 1.2): players race each other and see each other's nickname (the only user-generated content: 9 characters, no chat, no messages, no images). Before the first online race the player must accept the rules (zero tolerance for offensive names or abuse, how to report and block, the contact address). Nicknames are filtered automatically, both in the app and on our server (an offensive nickname is refused and shown as JOUEUR / PLAYER). Tapping any other driver (in matchmaking, in a private room or in the results) offers REPORT and BLOCK. A report is sent to our server and to the developer immediately and reviewed within 24 hours; it also blocks the driver on the reporter's device. Two reports in the same race hide the reported nickname for everyone; three reports from different players exclude that player from online play for 24 hours; the developer removes offending nicknames and bans abusive players. The padlock button on the SURVIVOR screen reopens the rules and the list of blocked drivers (with UNBLOCK). To try it: tap SURVIVANT on the home screen, then JOUER CLASSÉE; the race starts with the players online (the game fills the race when there are not enough). Contact: 16180contact@gmail.com.

How to reach the gameplay:
1. Launch the app and tap the CASH CAR logo.
2. From the home screen, tap JOUER / PLAY. On the first launch this starts a one-minute guided driving school: six gestures, each shown on screen by a large thumb. It cannot be failed (a mistake simply replays the step) and when it ends the same run continues as a normal game.
3. Left thumb steers, right thumb fires the NITRO. The game plays in portrait and landscape.

About the € amounts collected on the road (coins and bills): this is a fictional in-game currency earned only by playing. It is not the real-money price of anything; the real prices of the optional purchases are the ones shown by StoreKit on the purchase page. This in-game currency cannot be bought, sold or exchanged for real money. Cars and paint jobs are unlocked with it, by completing missions, or, for the optional ones, with a one-time non-consumable in-app purchase (shown in euros or in the local currency by Apple). The "crates" are direct purchases of a known car: there is no random draw and no loot box. Likewise, the FINAL SPIN reels at the end screen use free tokens collected on the road and in daily missions: they cannot be bought, no ad gives them, and nothing won can be cashed out or exchanged for anything outside the game (simulated gambling, rare, declared in the age rating).

About the ads (Google AdMob): on first launch, in the EEA/UK, Google's consent form (UMP) appears, then Apple's App Tracking Transparency prompt (tracking is optional; refusing changes nothing in the game). Ads appear in two places only: (1) after a crash, an optional rewarded video (CONTINUE ▶ AD, or ×2 ▶ AD to double the run's winnings), the reward being granted only if the video is watched to the end; (2) now and then a full-screen interstitial when tapping PLAY AGAIN after a run (one run in three, or after any run longer than two minutes), never during a run. Without network, or when an ad blocker prevents Google from delivering a video, the game remains fully playable: the rewarded buttons then show a 5-second in-game promo of one of the game's own cars instead of a Google ad, and the reward is still granted. Users in the EEA/UK can review their ad choices at any time in Settings › Help › AD CHOICES.

The game language follows the device language (French or English) and can be changed in Settings (the gear icon).
-----
   Connexion requise : non. Enregistrer.
5. Centre de résolution (le message de refus) : répondre avec ce texte (exactement) :
-----
Hello, and thank you for the review.

CASH CAR contains no real-money gambling. In version 1.1.0 (build 137) we made the following changes:

1. The FINAL SPIN bonus at the end of a run uses only free tokens collected while driving and in daily missions. Tokens cannot be bought with an in-app purchase or earned from an ad, and nothing won can be cashed out or exchanged for anything outside the game. The bonus never gives a car that is sold for real money. We removed the "jackpot" and casino wording and the casino/crypto billboards from the game. Simulated gambling is declared in the age rating (infrequent).
2. The € amounts collected on the road are a fictional in-game score currency, earned only by playing. They cannot be bought, sold or exchanged for real money. The real prices of the optional purchases are the ones shown by StoreKit.
3. The optional online SURVIVOR mode now follows Guideline 1.2: before the first online race the player must accept the rules (zero tolerance, how to report and block, contact address). Nicknames are filtered in the app and on our server. Tapping any other driver offers REPORT and BLOCK. Reports reach the developer immediately and are reviewed within 24 hours, and abusive players are excluded. The padlock button on the SURVIVOR screen shows the rules and the blocked drivers.

The review notes explain how to reach each feature. Contact: 16180contact@gmail.com.

Best regards
-----
6. Cliquer « Ajouter pour vérification » puis « Soumettre pour vérification ». Avant le dernier clic, fais une capture de l'écran récapitulatif et donne-moi ce qu'il affiche.
