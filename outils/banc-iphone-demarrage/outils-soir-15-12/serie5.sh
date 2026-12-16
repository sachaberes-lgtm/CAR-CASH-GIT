# v1769 (lots B et C de Fable) dans les mêmes conditions que v1767 ce soir.
S=<dossier de travail>
export IPHONE=<identifiant devicectl> SORTIE=$S/mesures PAUSE=60
go(){ ok=$1; shift; for k in 1 2 3; do while pgrep -f "devicectl device" >/dev/null; do sleep 30; done; sh $S/lance.sh "$@" >/dev/null 2>&1
  if grep -q "$ok" $SORTIE/$2.txt 2>/dev/null; then echo "$(date +%H:%M:%S) terminé $2 ($(grep -c SDEM $SORTIE/$2.txt) lignes)"; return; fi
  mv $SORTIE/$2.txt $S/mesures-rate/$2-essai$k.txt 2>/dev/null; echo "$(date +%H:%M:%S) $2 inutilisable, reprise"; sleep 12; done; echo "ÉCHEC $2"; }
M="&essai=1&bots=7&sdmulti=1&sdfin=140000"; A=$S/apps/v1767p.app; B=$S/apps/v1759.app
while pgrep -f serie4.sh >/dev/null; do sleep 20; done
C=$S/apps/v1769.app
go 'boule prête' $C v1769-froid1 froid 125 "&sdfin=110000"
go 'boule prête' $C v1769-chaud1 chaud 60 ""
go 'multi-course' $C v1769-multi-nuages1 chaud 150 "$M&carte=nuages"
go 'boule prête' $C v1769-froid2 froid 125 "&sdfin=110000"
go 'boule prête' $C v1769-chaud2 chaud 60 ""
echo SERIE-FINIE
