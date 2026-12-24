#!/bin/zsh
# tour.sh <app> <étiquette> <carte> <météo> [graine] [réglages] : LE TOUR PHOTO d'une carte sur l'iPhone branché (CC BANC seulement), une photo tous les PAS m (250), du départ à l'arrivée
# photos dans mes/<étiquette>-NN-sSSSSS.jpg, planche dans mes/<étiquette>-planche.jpg ; s'arrête dès que le tour est fini (DUREE = 150 s au plus) ; INST=1 : installe l'app d'abord
I0=$(cd "$(dirname "$0")"; pwd); cd ${CC_MES:-$HOME/cash-car/ios-ultime-mesures/course}; D=${CC_APPAREIL:-FE6F8B40-DCFF-5E04-B578-871A79EDCF17}; B=com.sachaberes.carcash.banc; F=mes/$2.txt
xcrun devicectl device info lockState --device $D 2>/dev/null </dev/null | grep -q 'passcodeRequired: false' || { echo "VERROUILLÉ"; exit 1; }
[ -n "$INST" ] && xcrun devicectl device install app --device $D apps/$1.app </dev/null 2>&1 | grep -iE 'error' | head -2
Q="&sondecourse=1&sdsolo=1&carte=$3&meteo=$4&pistegraine=${5:-1}&sdtour=${PAS:-250}&sdtde=${DE:-0}&sdta=${A:-1}&sdtdt=${DT:-700}&sdph=${H:-560}&sdpq=.6$6"
echo "# $2 · $1 · $(date '+%H:%M:%S') · $Q" > $F; rm -f mes/$2-*.jpg(N)
perl -e 'alarm shift; exec @ARGV' ${DUREE:-150} xcrun devicectl device process launch --console --terminate-existing -e "{\"CC_QS\":\"$Q\"}" --device $D $B 2>&1 </dev/null | grep --line-buffered -E 'SDEM \{|Context (Lost|Restored)|ERROR|rror' >> $F &
P=$!; for i in {1..${DUREE:-150}}; do sleep 1; grep -q 'tour-fini' $F && { sleep 1; break; }; kill -0 $P 2>/dev/null || break; done
kill $P 2>/dev/null; pkill -P $$ perl 2>/dev/null; pkill -P $$ xcrun 2>/dev/null
python3 $I0/lis.py $F > mes/$2.lu; J=(mes/$2-*.jpg(N)); [ ${#J} -gt 0 ] && python3 $I0/../planche-photos.py mes/$2-planche.jpg ${COLS:-10} ${LARG:-190} $J >/dev/null
echo "$2 : ${#J} photos · $(grep -E '^solo' mes/$2.lu | cut -c1-200 | tail -1) · $(grep -cE 'cerr|rejet|erreur' mes/$2.lu) erreurs"
