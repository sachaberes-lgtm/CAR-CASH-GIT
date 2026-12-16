set -e
# Fabrique CC BANC (coque native de v1767) puis deux apps de mesure : v1767 et v1759, édition App Store (pas COMPLET) + la sonde.
# Mises à jour en direct coupées (--maj http://127.0.0.1:1/) : sinon l'app pourrait charger la version publiée au lieu de celle mesurée.
S=<dossier de travail>
SRC=$HOME/cash-car/optimisation-ultime
mkdir -p $S/apps $S/tmp; export TMPDIR=$S/tmp
cd $S
[ -d jeu ] || git clone -q --shared --no-checkout $SRC jeu
cd jeu; git config core.hooksPath /dev/null; git sparse-checkout set --cone "VERSION PRINCIPALE" app-ios code outils
for V in v1767:ef241e2c1 v1759:a27ece74c; do
  n=${V%%:*}; c=${V##*:}
  git checkout -q -f --detach $c; git clean -fdq app-ios/www
  [ -d app-ios/node_modules ] || cp -Rc $SRC/app-ios/node_modules app-ios/
  if [ ! -d $S/apps/base.app ]; then
    CC_DD=$HOME/cash-car/ios-ultime-mesures/dd-banc sh app-ios/outils/app-banc.sh --qs "&perfrec=2" --sortie $S/apps 2>&1 | grep -v 'npm notice' | tail -4
    mv $S/apps/cc-banc.app $S/apps/base.app
    grep -n "120" app-ios/ios/App/App/JeuViewController.swift | head -3
  fi
  (cd app-ios && node preparer-www.js --maj http://127.0.0.1:1/ --jeu-fichier > $S/tmp/www-$n.log 2>&1) || { tail -5 $S/tmp/www-$n.log; exit 1; }
  rm -rf $S/apps/$n.app; cp -Rc $S/apps/base.app $S/apps/$n.app
  A=$S/apps/$n.app
  mkdir -p tmp9; cp $A/public/cordova*.js tmp9/ 2>/dev/null || true; rm -rf $A/public; cp -R app-ios/www $A/public; cp tmp9/* $A/public/ 2>/dev/null || true; rm -rf tmp9
  printf '\n;' >> $A/public/natif.js; cat $SRC/outils/banc-iphone-demarrage/sonde.js >> $A/public/natif.js
  codesign -d --entitlements :- $A 2>/dev/null > tmp.ent.plist || true
  I=$(security find-identity -v -p codesigning | awk '/Apple Development/{print $2; exit}')
  codesign -f -s $I --timestamp=none --entitlements tmp.ent.plist $A 2>&1 | tail -1
  codesign --verify --deep --strict $A && echo "$n prête : $(cat $A/public/maj.json)"; rm -f tmp.ent.plist
  git checkout -q -- app-ios/www 2>/dev/null; git clean -fdq app-ios/www
done
echo FABRIQUE-FINIE
