set -e
# v1772 (lots A à F de Fable, 76bd14d3b) sur la coque CC BANC de v1767 ; natif.js + sonde modifiée repris de v1767p (app-ios identique).
S=<SCRATCH>; export TMPDIR=$S/tmp
cd $S/jeu; git checkout -q -f --detach 76bd14d3b; git clean -fdq app-ios/www
grep -o "cashcar-v[0-9]*" "VERSION PRINCIPALE/sw.js" | head -1
(cd app-ios && node preparer-www.js --maj http://127.0.0.1:1/ --jeu-fichier > $S/tmp/www-v1772.log 2>&1) || { tail -5 $S/tmp/www-v1772.log; exit 1; }
A=$S/apps/v1772.app; rm -rf $A; cp -Rc $S/apps/base.app $A
mkdir -p tmp9; cp $A/public/cordova*.js tmp9/ 2>/dev/null || true; rm -rf $A/public; cp -R app-ios/www $A/public; cp tmp9/* $A/public/ 2>/dev/null || true; rm -rf tmp9
cmp -s app-ios/www/natif.js <(head -c $(wc -c < app-ios/www/natif.js) $S/apps/v1767p.app/public/natif.js) && echo "natif.js identique à v1767 (hors sonde)"
cp $S/apps/v1767p.app/public/natif.js $A/public/natif.js
codesign -d --entitlements :- $A 2>/dev/null > tmp.ent.plist || true
I=$(security find-identity -v -p codesigning | awk '/Apple Development/{print $2; exit}')
codesign -f -s $I --timestamp=none --entitlements tmp.ent.plist $A 2>&1 | tail -1
codesign --verify --deep --strict $A && echo "v1772 prête : $(cat $A/public/maj.json)"; rm -f tmp.ent.plist
grep -c "cashcarLancement" $A/public/index.html
git checkout -q -- app-ios/www 2>/dev/null; git clean -fdq app-ios/www
