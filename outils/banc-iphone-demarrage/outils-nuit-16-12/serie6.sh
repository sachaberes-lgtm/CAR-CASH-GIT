# Liste « À refaire sur l'iPhone » de Fable (RESULTATS-RETOUR-IPHONE.md) : v1772 (F) contre v1767 (A), en alternance, nuit du 15 au 16/12.
S=<SCRATCH>
export IPHONE=<IPHONE> SORTIE=$S/mesures6 PAUSE=60; mkdir -p $SORTIE $S/mesures-rate
go(){ ok=$1; shift; for k in 1 2 3; do while pgrep -f "devicectl device process" >/dev/null; do sleep 30; done; sh $S/lance2.sh "$@" > $SORTIE/$2.log 2>&1
  if grep -q "$ok" $SORTIE/$2.txt 2>/dev/null && ! grep -q "LANCÉ CACHÉ" $SORTIE/$2.resume.txt 2>/dev/null; then echo "$(date +%H:%M:%S) terminé $2 ($(grep -c SDEM $SORTIE/$2.txt) lignes)"; return; fi
  for e in txt resume.txt log; do mv $SORTIE/$2.$e $S/mesures-rate/$2-r$k.$e 2>/dev/null; done; echo "$(date +%H:%M:%S) $2 inutilisable, reprise"; sleep 12; done; echo "ÉCHEC $2"; }
F=$S/apps/v1772.app; A=$S/apps/v1767p.app; M="&essai=1&bots=7&sdmulti=1&sdfin=140000"
for i in 1 2 3; do
  go 'boule prête' $F v1772-froid$i froid 125 "&sdfin=110000"
  go 'boule prête' $F v1772-chaud$i chaud 70 ""
  go 'boule prête' $A v1767-froid$i froid 125 "&sdfin=110000"
  go 'boule prête' $A v1767-chaud$i chaud 70 ""
done
go 'boule prête' $A v1767-grotte1 chaud 90 "&carte=grotte"
go 'boule prête' $F v1772-froid4 froid 125 "&sdfin=110000"
go 'boule prête' $F v1772-grotte1 chaud 90 "&carte=grotte"
go 'boule prête' $F v1772-grottefaim1 chaud 90 "&carte=grotte&filmfaimavant=14"
go 'boule prête' $F v1772-grotte2 chaud 90 "&carte=grotte"
go 'boule prête' $F v1772-grottefaim2 chaud 90 "&carte=grotte&filmfaimavant=14"
for i in 1 2 3; do go 'multi-course' $F v1772-multi-nuages$i chaud 150 "$M&carte=nuages"; done
echo SERIE-FINIE
