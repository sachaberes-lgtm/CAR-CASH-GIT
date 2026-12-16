#!/bin/sh
# Mesure UN lancement de l'app de mesure « CC BANC » sur un iPhone branché et déverrouillé (Mac seulement).
#   IPHONE=<identifiant devicectl> sh lance.sh <CC_BANC.app> <étiquette> <froid|chaud> <secondes> [interrupteurs]
#   froid = désinstalle / réinstalle CC BANC (jamais la vraie app). Exemple d'interrupteurs : "&essai=1&bots=7&carte=ville&sdmulti=1&sdfin=140000"
# ⚠ `</dev/null` est indispensable : lancé en arrière-plan avec une entrée fermée, devicectl échoue en « Invalid argument (22) » (30 min perdues le 14/12).
: "${IPHONE:?IPHONE=<identifiant> (xcrun devicectl list devices)}"
D=$IPHONE; B=com.sachaberes.carcash.banc; ICI=$(cd "$(dirname "$0")" && pwd); SORTIE=${SORTIE:-$ICI/mesures}; mkdir -p "$SORTIE"; F=$SORTIE/$2.txt
i=0; until xcrun devicectl device info lockState --device "$D" 2>/dev/null </dev/null | grep -q 'passcodeRequired: false'; do i=$((i+1)); [ $i -gt 180 ] && { echo "toujours verrouillé"; exit 1; }; sleep 10; done
if [ "$3" = froid ]; then xcrun devicectl device uninstall app --device "$D" $B >/dev/null 2>&1 </dev/null; xcrun devicectl device install app --device "$D" "$1" </dev/null 2>&1 | grep -iE 'error|installed'; sleep 4; fi
echo "# $2 · $(basename "$1" .app) · $3 · $(date '+%H:%M:%S') · qs $5" > "$F"
perl -e 'alarm shift; exec @ARGV' "$4" xcrun devicectl device process launch --console --terminate-existing -e "{\"CC_QS\":\"&sondedem=1$5\"}" --device "$D" $B 2>&1 </dev/null | grep -E 'SDEM \{|Context (Lost|Restored)|ERROR' >> "$F"
echo "$2 : $(grep -c SDEM "$F") lignes"
sh <SCRATCH>/outils-f/lire-banc.sh banc "$D" > "$SORTIE/$2.resume.txt" 2>&1; grep -E "^# (=====|prêt|film|boule|menu|téléphone au départ|LANC)" "$SORTIE/$2.resume.txt" | head -8
# refroidir entre deux mesures (page noire, 60 s) : sans cela chaque mesure chauffe la suivante
xcrun devicectl device process launch --device "$D" --terminate-existing -e '{"CC_QS":"&chaleur=vide"}' $B >/dev/null 2>&1 </dev/null; sleep "${PAUSE:-60}"
