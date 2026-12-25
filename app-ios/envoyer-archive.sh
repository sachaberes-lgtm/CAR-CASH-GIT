#!/bin/sh
# (16/12/2026) ENVOYER À APPLE UNE ARCHIVE DÉJÀ FABRIQUÉE, sans la refaire (archiver.sh a fait l'archive, l'export a échoué faute de compte Apple dans Xcode).
#   sh envoyer-archive.sh            l'archive build/CASH-CAR.xcarchive part à App Store Connect
# Il faut d'abord le compte Apple de l'équipe M532TDYCH2 dans Xcode › Réglages › Accounts. Ce script ne lit ni n'écrit aucun identifiant.
set -e
cd "$(dirname "$0")"
B="$PWD/build${CC_BUILD:+/$CC_BUILD}"; ARCHIVE="$B/CASH-CAR.xcarchive" # CC_BUILD=152 : l'archive de build/152
[ -d "$ARCHIVE" ] || { echo "✗ pas d'archive : $ARCHIVE (sh archiver.sh d'abord)" >&2; exit 1; }
echo "archive : 1.1.0 ($(plutil -extract ApplicationProperties.CFBundleVersion raw "$ARCHIVE/Info.plist")) · $(stat -f %Sm "$ARCHIVE")"
cat > "$B/ExportOptions.plist" <<PLIST
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
	<key>method</key><string>app-store-connect</string>
	<key>destination</key><string>upload</string>
	<key>teamID</key><string>M532TDYCH2</string>
	<key>signingStyle</key><string>automatic</string>
	<key>uploadSymbols</key><true/>
	<key>manageAppVersionAndBuildNumber</key><false/>
</dict>
</plist>
PLIST
xcodebuild -exportArchive -archivePath "$ARCHIVE" -exportOptionsPlist "$B/ExportOptions.plist" -exportPath "$B/ipa" -allowProvisioningUpdates
echo "✓ envoyé à App Store Connect — le build apparaît dans TestFlight d'ici un quart d'heure"
