# Essai 7 de Fable : lancer CC BANC, l'envoyer en arrière-plan 15 s (Réglages au premier plan), puis la remettre devant.
S=<SCRATCH>; D=$IPHONE
( sleep 6; xcrun devicectl device process launch --device $D com.apple.Preferences </dev/null >/dev/null 2>&1; sleep 15; xcrun devicectl device process launch --device $D com.sachaberes.carcash.banc </dev/null > $SORTIE/$2.retour.log 2>&1 ) &
sh $S/lance2.sh "$@"
