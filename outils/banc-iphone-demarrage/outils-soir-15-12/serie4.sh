# Les 7 reprises de la série 2 (Sacha quittait l'app au début : page cachée), suffixe « r ».
S=<dossier de travail>
export IPHONE=<identifiant devicectl> SORTIE=$S/mesures PAUSE=60
go(){ ok=$1; shift; for k in 1 2 3; do while pgrep -f "devicectl device" >/dev/null; do sleep 30; done; sh $S/lance.sh "$@" >/dev/null 2>&1
  if grep -q "$ok" $SORTIE/$2.txt 2>/dev/null; then echo "$(date +%H:%M:%S) terminé $2 ($(grep -c SDEM $SORTIE/$2.txt) lignes)"; return; fi
  mv $SORTIE/$2.txt $S/mesures-rate/$2-essai$k.txt 2>/dev/null; echo "$(date +%H:%M:%S) $2 inutilisable, reprise"; sleep 12; done; echo "ÉCHEC $2"; }
M="&essai=1&bots=7&sdmulti=1&sdfin=140000"; A=$S/apps/v1767p.app; B=$S/apps/v1759.app
go 'boule prête' $B v1759-froid1r froid 125 "&sdfin=110000"
go 'boule prête' $B v1759-chaud1r chaud 60 ""
go 'multi-course' $B v1759-multi-nuages1r chaud 150 "$M&carte=nuages"
go 'boule prête' $A v1767-froid1r froid 125 "&sdfin=110000"
go 'boule prête' $A v1767-chaud1r chaud 60 ""
go 'multi-course' $A v1767-multi-nuages1r chaud 150 "$M&carte=nuages"
go 'boule prête' $A v1767-froid2r froid 125 "&sdfin=110000"
echo SERIE-FINIE
