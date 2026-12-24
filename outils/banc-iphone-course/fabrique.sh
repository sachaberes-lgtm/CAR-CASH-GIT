#!/bin/zsh
# fabrique.sh <nom> <dossier racine du jeu (contient VERSION PRINCIPALE et app-ios)> : l'app CC BANC de cette version, sondes ajoutées, signée (jamais la vraie app)
# les apps et les mesures vont dans ~/cash-car/ios-ultime-mesures/course (CC_MES pour changer)
set -e; [ -n "$2" ] || { echo "fabrique.sh <nom> <dossier racine du jeu>"; exit 2; }
I0=$(cd "$(dirname "$0")"; pwd); W=$(cd "$I0/../.."; pwd); S=${CC_MES:-$HOME/cash-car/ios-ultime-mesures/course}; mkdir -p $S/apps $S/mes; A=$S/apps/$1.app; BASE=$HOME/cash-car/ios-ultime-mesures/builds/cc-banc.app
rm -rf $A; cp -Rc $BASE $A
T=$S/tmp-$1; rm -rf $T; mkdir -p $T/app-ios; ln -s "$2/VERSION PRINCIPALE" "$T/VERSION PRINCIPALE"
rsync -a --exclude www --exclude node_modules --exclude build --exclude DerivedData --exclude .build "$2/app-ios/" $T/app-ios/; ln -s $W/app-ios/node_modules $T/app-ios/node_modules
for d in code outils; do [ -e $2/$d ] && ln -s $2/$d $T/$d; done
(cd $T/app-ios && COMPLET=1 node preparer-www.js --maj http://127.0.0.1:1/ --qs "&perfrec=2" --jeu-fichier > $S/www-$1.log 2>&1) || { tail -5 $S/www-$1.log; exit 1; }
mkdir $T/c; cp $A/public/cordova*.js $T/c/ 2>/dev/null || true; rm -rf $A/public; cp -R $T/app-ios/www $A/public; cp $T/c/* $A/public/ 2>/dev/null || true
printf '\n;' >> $A/public/natif.js; cat $W/outils/banc-iphone-demarrage/sonde.js >> $A/public/natif.js; printf '\n;' >> $A/public/natif.js; cat $I0/sonde-course.js >> $A/public/natif.js
codesign -d --entitlements :- $A 2>/dev/null > $T/ent.plist; I=$(security find-identity -v -p codesigning | awk '/Apple Development/{print $2; exit}')
codesign -f -s $I --timestamp=none --entitlements $T/ent.plist $A 2>&1 | tail -1; codesign --verify --deep --strict $A && echo "$1 prête $(cut -c1-120 $A/public/maj.json)"; rm -rf $T
