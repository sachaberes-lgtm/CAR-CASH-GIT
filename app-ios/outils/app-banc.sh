#!/bin/sh
# (2026-12-13, optimisation-ultime) L'APP DE MESURE À PART : « CC BANC » (com.sachaberes.carcash.banc), installée À CÔTÉ de la vraie app.
# Sacha : « tu peux utiliser mon téléphone […] toute la nuit ». La vraie app (com.sachaberes.carcash) et SA SAUVEGARDE ne sont jamais touchées :
# le banc a son propre conteneur (sa propre sauvegarde, sa propre boîte noire), on peut le lancer cent fois sans rien changer chez le joueur.
#   sh app-ios/outils/app-banc.sh [--qs "&perfrec=2"] [--installer] [--sortie <dossier>]
# - le jeu COMPLET de ce worktree (COMPLET=1, aucune coupe App Store), build Debug : CC_QS au lancement ajoute des interrupteurs et garde l'écran allumé
#   (JeuViewController.poseScriptDebut) :  xcrun devicectl device process launch --terminate-existing -e '{"CC_QS":"&chaleur=course"}' --device <id> com.sachaberes.carcash.banc
# - AUCUN échange avec Apple : compilé sans signature, puis signé ici avec le certificat de développement du Mac et le profil générique « iOS Team Provisioning
#   Profile: * » déjà présent (il couvre tout identifiant de l'équipe, pour les iPhone déjà inscrits). Pas d'identifiant d'app créé, rien d'envoyé.
# - jamais pour une archive : l'app porte « complet » dans maj.json (publier-maj.js et archiver.sh la refusent) et un autre identifiant.
# Lire ensuite : sh outils/banc-perf/lire-banc.sh com.sachaberes.carcash.banc   ·   sh outils/banc-perf/lire-vol.sh "" com.sachaberes.carcash.banc
set -e
ICI=$(cd "$(dirname "$0")/.." && pwd); RACINE=$(cd "$ICI/.." && pwd)
QS="&perfrec=2"; INST=0; SORTIE="$HOME/cash-car/ios-ultime-mesures/builds"; D=${CC_APPAREIL:-FE6F8B40-DCFF-5E04-B578-871A79EDCF17}
DD=${CC_DD:-$HOME/cash-car/ios-ultime-mesures/dd-banc}; BID=com.sachaberes.carcash.banc; EQUIPE=M532TDYCH2
while [ $# -gt 0 ]; do case "$1" in --qs) QS=$2; shift 2;; --installer) INST=1; shift;; --sortie) SORTIE=$2; shift 2;; *) echo "option inconnue : $1" >&2; exit 2;; esac; done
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
COMPLET=1 node preparer-www.js --maj http://127.0.0.1:1/ --qs "$QS" --jeu-fichier
npx cap sync ios >/dev/null
cd ios/App
LOG="$DD/xcodebuild-banc.log"; mkdir -p "$DD"
# (25/12/2026) les bibliothèques natives restent aux versions de Package.resolved : le 25/12 une construction avait pris toute seule webview-native-ui 1.3.0 (demandée « from 1.0.10 » par le module AdMob), sortie la veille
xcodebuild -project App.xcodeproj -scheme App -configuration Debug -destination generic/platform=iOS -onlyUsePackageVersionsFromResolvedFile -derivedDataPath "$DD" \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY="" PRODUCT_BUNDLE_IDENTIFIER="$BID" build > "$LOG" 2>&1 || { tail -30 "$LOG"; echo "✗ xcodebuild (journal : $LOG)" >&2; exit 1; }
APP="$DD/Build/Products/Debug-iphoneos/App.app"
[ -d "$APP" ] || { echo "✗ pas d'App.app dans $DD" >&2; exit 1; }
plutil -replace CFBundleDisplayName -string "CC BANC" "$APP/Info.plist"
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
mkdir -p "$SORTIE"; rm -rf "$SORTIE/cc-banc.app"; cp -Rc "$APP" "$SORTIE/cc-banc.app"
# le dépôt retrouve son www/ et son Package.swift suivis (la fabrication de mesure ne se committe pas)
cd "$RACINE" && git checkout -q -- app-ios/www app-ios/ios/App/CapApp-SPM/Package.swift 2>/dev/null; git clean -fdq app-ios/www 2>/dev/null || true
echo "APP DE MESURE PRÊTE : $SORTIE/cc-banc.app  (jeu $(git rev-parse --short HEAD), qs « $QS »)"
if [ "$INST" = 1 ]; then xcrun devicectl device install app --device "$D" "$SORTIE/cc-banc.app" 2>&1 | tail -3; fi
