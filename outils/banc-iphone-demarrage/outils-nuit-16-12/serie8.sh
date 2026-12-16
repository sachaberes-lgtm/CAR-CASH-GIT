# v1773 (lot G de Fable, 9872fe786) : liste « À refaire sur l'iPhone », en alternance avec v1767.
S=<SCRATCH>
until grep -qE "(terminé|ÉCHEC) v1772-multi-nuages1" $S/serie6.log; do sleep 10; done
pkill -f serie6.sh; sleep 2; pkill -f lance2.sh; pkill -f "devicectl device process launch --console"; sleep 5; echo "$(date +%H:%M:%S) serie6 arrêtée après v1772-multi-nuages1"
rm -f $S/mesures6/v1772-multi-nuages2.*
export IPHONE=<IPHONE> SORTIE=$S/mesures6 PAUSE=60
go(){ ok=$1; L=$2; shift 2; for k in 1 2 3; do while pgrep -f "devicectl device process" >/dev/null; do sleep 30; done; sh $L "$@" > $SORTIE/$2.log 2>&1
  if grep -q "$ok" $SORTIE/$2.txt 2>/dev/null; then echo "$(date +%H:%M:%S) terminé $2 ($(grep -c SDEM $SORTIE/$2.txt) lignes)"; return; fi
  for e in txt resume.txt log; do mv $SORTIE/$2.$e $S/mesures-rate/$2-r$k.$e 2>/dev/null; done; echo "$(date +%H:%M:%S) $2 inutilisable, reprise"; sleep 12; done; echo "ÉCHEC $2"; }
G=$S/apps/v1773.app; A=$S/apps/v1767p.app; L=$S/lance2.sh; M="&essai=1&bots=7&sdmulti=1&sdfin=140000"
for i in 1 2 3; do
  go 'boule prête' $L $G v1773-froid$i froid 125 "&sdfin=110000"
  go 'boule prête' $L $G v1773-chaud$i chaud 70 ""
  [ $i -lt 3 ] && { go 'boule prête' $L $A v1767-froid$((i+3)) froid 125 "&sdfin=110000"; go 'boule prête' $L $A v1767-chaud$((i+3)) chaud 70 ""; }
done
go 'boule prête' $L $G v1773-grotte1 chaud 90 "&carte=grotte"
go 'boule prête' $L $G v1773-grottefaim1 chaud 90 "&carte=grotte&filmfaimavant=14"
go 'boule prête' $L $G v1773-grotte2 chaud 90 "&carte=grotte"
go 'boule prête' $L $G v1773-grottefaim2 chaud 90 "&carte=grotte&filmfaimavant=14"
go 'boule prête' $L $G v1773-chaud4 chaud 70 ""
go 'boule prête' $S/cache.sh $G v1773-cache1 chaud 100 ""
for i in 1 2 3; do go 'multi-course' $L $G v1773-multi-nuages$i chaud 150 "$M&carte=nuages"; done
go 'boule prête' $L $A v1767-froid6 froid 125 "&sdfin=110000"
go 'boule prête' $L $A v1767-grotte2 chaud 90 "&carte=grotte"
go 'boule prête' $L $A v1767-grotte3 chaud 90 "&carte=grotte"
echo SERIE8-FINIE
