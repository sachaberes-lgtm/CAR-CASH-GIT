#!/bin/sh
# CASH CAR — fabrique l'archive App Store (version Release, signée par l'équipe M532TDYCH2) et, SUR DEMANDE, l'envoie à Apple.
#   sh archiver.sh             www/ refait depuis VERSION PRINCIPALE, puis l'archive et le .ipa dans build/ — RIEN n'est envoyé
#   sh archiver.sh --envoyer   pareil, puis ENVOI à App Store Connect (la fiche de l'app doit y exister ; c'est le compte Apple
#                              enregistré dans Xcode qui signe et envoie). Le build apparaît dans TestFlight ~15 min plus tard.
# Avant un 2e envoi : monter le numéro de build (CURRENT_PROJECT_VERSION dans ios/App/App.xcodeproj, ou Xcode › App › General › Build).
# ⚠ Lourd pour le Mac (10 à 20 min, tous les cœurs) : à lancer machine calme.
set -e
cd "$(dirname "$0")"
DEST=export; [ "$1" = "--envoyer" ] && DEST=upload
B="$PWD/build${CC_BUILD:+/$CC_BUILD}"; ARCHIVE="$B/CASH-CAR.xcarchive" # (25/12/2026) CC_BUILD=152 : dans build/152, à côté de l'archive d'avant, qui reste
# (2026-11-13, finition · COMPLET) jamais le jeu non coupé dans l'archive : COMPLET est retiré de l'environnement, puis www/ est vérifié
# (pas de maj.json « complet », pas d'app de banc ni d'interrupteurs cuits).
# (2026-11-24) LE JEU EST-IL À JOUR ? Sur cette lignée, index.html n'était plus commité : l'archive a pris un index.html du 17/11 sans la pub
# (arrêtée par le témoin CC_PUB_ENTRE). On refuse donc d'archiver si index.html ≠ les morceaux de code/ (le corriger : node code/assembler.cjs --depuis-morceaux).
node ../code/assembler.cjs --verifier || { echo "✗ archiver : VERSION PRINCIPALE/index.html n'est pas à jour avec code/ — lancer  node code/assembler.cjs --depuis-morceaux  puis committer — rien n'est archivé" >&2; exit 1; }
# (2026-11-24) LES VRAIES PUBS, SEULEMENT DANS L'ARCHIVE : CC_PUB_VRAIE=1 fait passer preparer-www.js à test:false (admob.json garde test:true pour le dev)
env -u COMPLET CC_PUB_VRAIE=1 npm run sync
if ! grep -q '"test":false' www/index.html; then echo "✗ archiver : www/ n'a pas les vraies pubs (CC_ADMOB test:false introuvable) — rien n'est archivé" >&2; exit 1; fi
if ! grep -q 'ca-app-pub-8409305028912847~7030914291' ios/App/App/Info.plist; then echo "✗ archiver : Info.plist n'a pas l'App ID AdMob de Sacha — rien n'est archivé" >&2; exit 1; fi
echo "✓ vraies pubs AdMob (blocs de Sacha) dans cette archive"
if grep -q '"complet":true' www/maj.json || [ -e www/banc.json ] || [ -e www/qs.json ]; then
  echo "✗ archiver : www/ n'est pas l'édition App Store (complet, banc.json ou qs.json) — rien n'est archivé" >&2; exit 1; fi
rm -rf "$B"; mkdir -p "$B"
# (25/12/2026) les bibliothèques natives restent aux versions de Package.resolved : le 25/12 une construction avait pris toute seule webview-native-ui 1.3.0 (demandée « from 1.0.10 » par le module AdMob), sortie la veille
xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release -destination 'generic/platform=iOS' \
  -onlyUsePackageVersionsFromResolvedFile -derivedDataPath "${CC_DERIVED:-$B/DerivedData}" -archivePath "$ARCHIVE" -allowProvisioningUpdates archive
cat > "$B/ExportOptions.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>method</key><string>app-store-connect</string>
	<key>destination</key><string>$DEST</string>
	<key>teamID</key><string>M532TDYCH2</string>
	<key>signingStyle</key><string>automatic</string>
	<key>uploadSymbols</key><true/>
	<key>manageAppVersionAndBuildNumber</key><false/>
</dict>
</plist>
PLIST
xcodebuild -exportArchive -archivePath "$ARCHIVE" -exportOptionsPlist "$B/ExportOptions.plist" -exportPath "$B/ipa" -allowProvisioningUpdates
if [ "$DEST" = upload ]; then echo "✓ envoyé à App Store Connect — le build apparaît dans TestFlight d'ici un quart d'heure"
else echo "✓ archive : $ARCHIVE"; ls -lh "$B/ipa"/*.ipa 2>/dev/null || true; echo "  (rien n'a été envoyé — sh archiver.sh --envoyer pour l'envoi)"; fi
