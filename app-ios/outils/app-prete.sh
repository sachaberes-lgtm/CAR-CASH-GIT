#!/bin/sh
# (2026-12-13, optimisation-ultime) LA VRAIE APP PRÊTE À INSTALLER (com.sachaberes.carcash, « CASH CAR »), SANS archive et SANS échange avec Apple.
# Sacha : « le prochain build sur mon téléphone, il soit prêt à être lancé. Pas besoin de le packer ».
#   sh app-ios/outils/app-prete.sh [--installer]
# - www/ refait par `npm run sync` (le jeu normal, coupes App Store comprises, mises à jour en direct actives) : www/ et le jeu se committent ensuite ensemble ;
# - build Release compilé sans signature, puis signé ici avec le certificat de développement du Mac et le profil générique de l'équipe (comme app-banc.sh) ;
# - --installer remplace l'app sur l'iPhone (JAMAIS de désinstallation : la sauvegarde du joueur est dans l'app) — seulement avec le oui de Sacha.
set -e
ICI=$(cd "$(dirname "$0")/.." && pwd); RACINE=$(cd "$ICI/.." && pwd)
QS="&perfrec=2"; INST=0; SORTIE="$HOME/cash-car/ios-ultime-mesures/builds"; D=${CC_APPAREIL:-FE6F8B40-DCFF-5E04-B578-871A79EDCF17}
DD=${CC_DD:-$HOME/cash-car/ios-ultime-mesures/dd-pret}; BID=com.sachaberes.carcash; EQUIPE=M532TDYCH2
while [ $# -gt 0 ]; do case "$1" in --installer) INST=1; shift;; --sortie) SORTIE=$2; shift 2;; *) echo "option inconnue : $1" >&2; exit 2;; esac; done
# le profil générique de l'équipe et le certificat de développement, tels qu'ils sont sur ce Mac
PROFIL=""
for p in "$HOME/Library/Developer/Xcode/UserData/Provisioning Profiles"/*.mobileprovision "$HOME/Library/MobileDevice/Provisioning Profiles"/*.mobileprovision; do
  [ -f "$p" ] || continue
  if security cms -D -i "$p" 2>/dev/null | grep -q "<string>$EQUIPE\.\*</string>"; then PROFIL=$p; break; fi
done
[ -n "$PROFIL" ] || { echo "✗ pas de profil générique ($EQUIPE.*) sur ce Mac : ouvrir Xcode une fois, ou signer avec l'identifiant normal" >&2; exit 1; }
IDENT=$(security find-identity -v -p codesigning | awk '/Apple Development/{print $2; exit}')
[ -n "$IDENT" ] || { echo "✗ pas de certificat « Apple Development » dans le trousseau" >&2; exit 1; }
cd "$ICI"
[ -d node_modules ] || { echo "✗ app-ios/node_modules absent : npm install (ou le cloner d'un worktree voisin : cp -Rc ../../<autre>/app-ios/node_modules .)" >&2; exit 1; }
npm run sync >/dev/null
cd ios/App
LOG="$DD/xcodebuild-pret.log"; mkdir -p "$DD"
# (25/12/2026) les bibliothèques natives restent aux versions de Package.resolved : le 25/12 une construction avait pris toute seule webview-native-ui 1.3.0 (demandée « from 1.0.10 » par le module AdMob), sortie la veille
xcodebuild -project App.xcodeproj -scheme App -configuration Release -destination generic/platform=iOS -onlyUsePackageVersionsFromResolvedFile -derivedDataPath "$DD" \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY="" PRODUCT_BUNDLE_IDENTIFIER="$BID" build > "$LOG" 2>&1 || { tail -30 "$LOG"; echo "✗ xcodebuild (journal : $LOG)" >&2; exit 1; }
APP="$DD/Build/Products/Release-iphoneos/App.app"
[ -d "$APP" ] || { echo "✗ pas d'App.app dans $DD" >&2; exit 1; }
plutil -replace CFBundleIdentifier -string "$BID" "$APP/Info.plist"
cp "$PROFIL" "$APP/embedded.mobileprovision"
ENT=$(mktemp).plist
cat > "$ENT" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>application-identifier</key><string>$EQUIPE.$BID</string>
<key>com.apple.developer.team-identifier</key><string>$EQUIPE</string>
<key>get-task-allow</key><true/>
<key>keychain-access-groups</key><array><string>$EQUIPE.$BID</string></array>
</dict></plist>
EOF
# tout ce qui se charge se signe : les bibliothèques d'un build Debug (App.debug.dylib, __preview.dylib : sans signature, dyld refuse de lancer l'app), puis les frameworks, puis l'app
find "$APP" -name '*.dylib' -type f | while read f; do codesign -f -s "$IDENT" --timestamp=none "$f" >/dev/null 2>&1 || echo "⚠ signature de $f"; done
if [ -d "$APP/Frameworks" ]; then for f in "$APP/Frameworks"/*; do [ -e "$f" ] && codesign -f -s "$IDENT" --timestamp=none "$f" >/dev/null 2>&1; done; fi
codesign -f -s "$IDENT" --timestamp=none --entitlements "$ENT" "$APP" 2>&1 | tail -1
rm -f "$ENT"
codesign --verify --deep --strict "$APP" && echo "signature : bonne"
mkdir -p "$SORTIE"; rm -rf "$SORTIE/cash-car-pret.app"; cp -Rc "$APP" "$SORTIE/cash-car-pret.app"
cd "$RACINE"
echo "APP PRÊTE : $SORTIE/cash-car-pret.app  (jeu $(git rev-parse --short HEAD), $(grep -o "cashcar-v[0-9]*" "VERSION PRINCIPALE/sw.js" | head -1))"
if [ "$INST" = 1 ]; then xcrun devicectl device install app --device "$D" "$SORTIE/cash-car-pret.app" 2>&1 | tail -3; fi
