# EMBALLER L'APP iOS depuis `optimisation-ultime` (v1743) — mode d'emploi (13/12, 23 h 52)

Sources : `app-ios/LISEZ-MOI.md`, `app-ios/outils/app-prete.sh`, `app-ios/outils/app-banc.sh`, fin de `passation/OPTIMISATION-ULTIME.md`.
⚠ Rien de ce soir n'est mesuré sur le VRAI iPhone (seulement banc Chrome `?tel=1`). Ne jamais désinstaller l'app réelle : la sauvegarde du joueur est dedans.

## 0. Avant tout
- Partir d'un worktree à soi. `git fetch` ; `node code/assembler.cjs --verifier` sur `optimisation-ultime`.
- iPhone branché ET déverrouillé (`passcodeRequired true` = verrouillé ; le banc a échoué ce soir pour ça). Appareil par défaut des scripts : `FE6F8B40-DCFF-5E04-B578-871A79EDCF17` (sinon `CC_APPAREIL=<id>`, `xcrun devicectl list devices`).
- `app-ios/node_modules` présent (sinon `cp -Rc ../../<autre worktree>/app-ios/node_modules app-ios/`).

## 1. Mesurer d'abord avec CC BANC (n'abîme rien)
1. `sh app-ios/outils/app-banc.sh --installer` → app « CC BANC » (`com.sachaberes.carcash.banc`), à CÔTÉ de la vraie, conteneur à part.
2. Survivant à 8 :
   `xcrun devicectl device process launch --terminate-existing -e '{"CC_QS":"&chaleur=multi&essai=1&bots=7&carte=nuages&chalbat=5"}' --device <id> com.sachaberes.carcash.banc`
3. Lire : `sh outils/banc-perf/lire-banc.sh com.sachaberes.carcash.banc` (et `lire-vol.sh "" com.sachaberes.carcash.banc`).
4. Comparer avec / sans les optimisations (`?sans=lodloin`, `meuteloin`, `grottefine`…) ; noter i/s, gels, chauffe. Puis `&chaleur=course` en solo.
   Si régression ou erreur JS : on s'arrête, pas de fusion.

## 2. Fusion sur main — SEULEMENT avec le oui de Sacha
- Depuis `origin/main` à jour : fusionner `optimisation-ultime` (jamais de force). `node code/assembler.cjs --verifier`, compiler les `<script>` d'index.html (vm.Script, piège des const en double), `cashcar-vNNN` +1 dans `VERSION PRINCIPALE/sw.js` si main a bougé.
- Pousser sur main = publication Vercel : oui explicite de Sacha.

## 3. `npm run sync`
- `cd app-ios && npm run sync` (refait `www/` depuis `VERSION PRINCIPALE/`, puis `npx cap sync ios`). Jamais `www/` à la main.
- Committer `www/` avec le jeu. `Package.swift` peut repasser en `.v15` : sans gravité (la cible 16.4 est dans `project.pbxproj`).

## 4. Build Release + installation
- `sh app-ios/outils/app-prete.sh` : sync + xcodebuild Release sans signature, signé avec le certificat de développement et le profil générique `M532TDYCH2.*` → `~/cash-car/ios-ultime-mesures/builds/cash-car-pret.app`.
- `sh app-ios/outils/app-prete.sh --installer` (oui de Sacha) : REMPLACE l'app (devicectl install), jamais de désinstallation.
- Pour l'App Store : archive + envoi à Apple = étape à part, seulement sur oui de Sacha (version actuelle 1.1.0 (134) : monter le build).

## 5. Vérifications avant d'envoyer
1. Survivant à 8 sur l'iPhone (étape 1) : i/s, gels, aucune erreur JS.
2. Vraie app installée : la sauvegarde est intacte (argent, garage), démarrage à froid, menu, une course solo, la grille de départ (7/7 rivales).
3. Achats (StoreKit) et pub AdMob s'ouvrent ; jeu muet pendant les essais.
4. 3-4 min de course : chauffe/bride (le téléphone se bride ×2 vers 3-4 min).
5. Mise à jour en direct : `node publier-maj.js` reste local ; `--envoyer` seulement sur oui, et `--natif-min <x.y.z>` OBLIGATOIRE (achats).

## Pièges connus
- Téléphone verrouillé / qui chauffe pendant le banc ; deux iPhone branchés = préciser `--device`.
- Même build réinstallé : Capgo n'est pas remis à zéro (une mise à jour en direct peut masquer le build neuf).
- Un seul banc Chrome à la fois (verrou) ; tests multi lancés ensemble = faux rouges.
- `serveur-multi` sans `ws` dans un worktree : `NODE_PATH=/Users/sachaberes/cash-car/multi-mobile/serveur-multi/node_modules`.
- Allègements téléphone sur `ALLEGE`/`TEL_NATIF`, jamais `IS_MOBILE` (garde-allege.sh refuse sinon).
- Questions ouvertes pour Sacha : Survivant solo encore joué ? une course Survivant compte-t-elle pour la série / le ×2 du jour ?
