# Les 3 Survivant v1773 refaits sans le lanceur caché (serie8 : L global écrasé par cache.sh, voir la note).
S=<SCRATCH>
export IPHONE=<IPHONE> SORTIE=$S/mesures6 PAUSE=60
go(){ local ok=$1 LL=$2; shift 2; for k in 1 2 3; do while pgrep -f "devicectl device process" >/dev/null; do sleep 30; done; sh $LL "$@" > $SORTIE/$2.log 2>&1
  if grep -q "$ok" $SORTIE/$2.txt 2>/dev/null && ! grep -q "LANCÉ CACHÉ" $SORTIE/$2.resume.txt 2>/dev/null; then echo "$(date +%H:%M:%S) terminé $2 ($(grep -c SDEM $SORTIE/$2.txt) lignes)"; return; fi
  for e in txt resume.txt log; do mv $SORTIE/$2.$e $S/mesures-rate/$2-r$k.$e 2>/dev/null; done; echo "$(date +%H:%M:%S) $2 inutilisable, reprise"; sleep 12; done; echo "ÉCHEC $2"; }
G=$S/apps/v1773.app; M="&essai=1&bots=7&sdmulti=1&sdfin=140000"
go 'boule prête' $S/lance2.sh $G v1773-froid4 froid 125 "&sdfin=110000"
for i in 1 2 3; do go 'multi-course' $S/lance2.sh $G v1773-multi-nuages$i chaud 150 "$M&carte=nuages"; done
echo SERIE9-FINIE
