#!/bin/zsh
# passe.sh <app> <étiquette> <secondes> <interrupteurs> [installer] : un passage de CC BANC sur l'iPhone branché, lignes SDEM dans mes/<étiquette>.txt
cd ${CC_MES:-$HOME/cash-car/ios-ultime-mesures/course}; D=${CC_APPAREIL:-FE6F8B40-DCFF-5E04-B578-871A79EDCF17}; B=com.sachaberes.carcash.banc; F=mes/$2.txt
xcrun devicectl device info lockState --device $D 2>/dev/null </dev/null | grep -q 'passcodeRequired: false' || { echo "VERROUILLÉ"; exit 1; }
[ -n "$5" ] && xcrun devicectl device install app --device $D apps/$1.app </dev/null 2>&1 | grep -iE 'error|bundleID' | head -2
echo "# $2 · $1 · $(date '+%H:%M:%S') · $4" > $F
perl -e 'alarm shift; exec @ARGV' $3 xcrun devicectl device process launch --console --terminate-existing -e "{\"CC_QS\":\"$4\"}" --device $D $B 2>&1 </dev/null | grep --line-buffered -E 'SDEM \{|Context (Lost|Restored)|ERROR|rror' >> $F
echo "$2 : $(grep -c SDEM $F) lignes"
