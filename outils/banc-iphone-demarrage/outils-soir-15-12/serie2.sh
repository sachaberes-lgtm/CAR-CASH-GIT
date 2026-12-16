# Série 2 (15/12 au soir) : v1767 sur l'iPhone 13 Pro, CC BANC, + quelques v1759 pour comparer le même soir.
S=<dossier de travail>
export IPHONE=<identifiant devicectl> SORTIE=$S/mesures PAUSE=60
L=$S/lance.sh
libre(){ while pgrep -f "devicectl device" >/dev/null; do echo "$(date +%H:%M:%S) un autre devicectl tourne, j'attends"; sleep 30; done; }
attend(){ for i in $(seq 1 720); do xcrun devicectl device info lockState --device $IPHONE 2>/dev/null </dev/null | grep -q 'passcodeRequired: false' && return 0; [ $i = 1 ] && echo "verrouillé à $(date +%H:%M:%S), j'attends"; sleep 10; done; echo "toujours verrouillé après 2 h"; return 1; }
go(){ for k in 1 2 3; do libre; attend || exit 1; sh $L "$@" >/dev/null 2>&1; n=$(grep -c SDEM $SORTIE/$2.txt 2>/dev/null || echo 0); [ "$n" -ge 5 ] && { echo "$(date +%H:%M:%S) terminé $2 ($n lignes)"; return; }; echo "reprise $2 ($n lignes)"; sleep 12; done; echo "ÉCHEC $2"; }
M="&essai=1&bots=7&sdmulti=1&sdfin=140000"
A=$S/apps/v1767.app; B=$S/apps/v1759.app
go $A v1767-froid1 froid 125 "&sdfin=110000"
go $A v1767-chaud1 chaud 60 ""
go $A v1767-multi-nuages1 chaud 150 "$M&carte=nuages"
go $B v1759-froid1 froid 125 "&sdfin=110000"
go $B v1759-chaud1 chaud 60 ""
go $B v1759-multi-nuages1 chaud 150 "$M&carte=nuages"
go $A v1767-froid2 froid 125 "&sdfin=110000"
go $A v1767-chaud2 chaud 60 ""
go $A v1767-multi-nuages2 chaud 150 "$M&carte=nuages"
go $A v1767-froid3 froid 125 "&sdfin=110000"
go $A v1767-chaud3 chaud 60 ""
echo SERIE-FINIE
