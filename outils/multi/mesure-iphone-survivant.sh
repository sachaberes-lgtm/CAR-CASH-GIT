#!/bin/sh
# (2026-12-14, fluide-survivant-ips) LES PASSES DU SURVIVANT À 8 SUR LE VRAI iPHONE (app CC BANC), prêtes à relancer. Mode d'emploi : passation/MESURE-IPHONE-V1750.md
#   sh outils/multi/mesure-iphone-survivant.sh [dossier-de-sortie] [ip-du-mac:port | render]
# Attend que l'app soit VRAIMENT visible (sonde de 30 s : la ligne CCBANC « bloc= » sans « h », donc document.hidden faux), puis enchaîne 75 s par passe :
#   A sans tout · B avec tout · C sans graphplus · D avec tout, ville à midi · R = B sur Render (si un serveur local est donné).
# Aucun son (le banc CC BANC coupe l'audio), pas de chalbat.
D=${CC_APPAREIL:-FE6F8B40-DCFF-5E04-B578-871A79EDCF17}
O=${1:-$HOME/cash-car/ios-ultime-mesures/survivant-$(date +%m%d-%H%M)}; mkdir -p "$O"
SV=${2:-render}
SRV=""; [ "$SV" != render ] && SRV="&serveur=ws%3A%2F%2F$(echo "$SV" | sed 's/:/%3A/')"
L="lodloin,lodbrume,ombreloin,etiqlegere,horspiste,flammesvues,allocmulti,guettefruits,murelente,filetraf,partagebots,videbots,hcclent,ecolelente,hudglisse,temoingels,filmdessine,meuteloin,presentsur,grottefine,meuteleg,departfroid,botslisses,graphplus,cpusurv,caissesbelles"
lance(){ # lance <nom> <secondes> <carte> <qs en plus>
  perl -e "alarm $2; exec @ARGV" xcrun devicectl device process launch --device $D --terminate-existing --console \
    -e "{\"CC_QS\":\"&chaleur=multi&essai=1&bots=7&carte=$3&meteo=midi$4\"}" com.sachaberes.carcash.banc > "$O/$1.log" 2>&1; }
resume(){ grep CCBANC "$O/$1.log" | sed 's/.*CCBANC//' | tr ' ' '\n' | grep -E '^(état|ips|ms|rendu_ms|cad|vise|pire|appels|geo|th|K|QL|DPR|N|h|mu|bloc)=' | paste -sd' ' - | sed 's/état=/\
/g' > "$O/$1.txt"; echo "== $1"; cat "$O/$1.txt"; }
i=0
while :; do
  i=$((i+1)); [ $i -gt 200 ] && { echo "abandon : l'app n'a jamais été visible"; exit 1; }
  if xcrun devicectl device info lockState --device $D 2>&1 | grep -q "passcodeRequired: false"; then
    lance sonde 30 nuages "$SRV"
    if grep CCBANC "$O/sonde.log" | grep -q "bloc=" && ! grep CCBANC "$O/sonde.log" | grep -q "bloc=[A-Za-z]*h"; then echo "visible $(date +%H:%M:%S)"; break; fi
    echo "caché (écran verrouillé ?) $(date +%H:%M:%S)"
  fi
  sleep 10
done
lance A 75 nuages "$SRV&sans=$L"; resume A
lance B 75 nuages "$SRV"; resume B
lance C 75 nuages "$SRV&sans=graphplus"; resume C
lance D 75 ville "$SRV"; resume D
[ -n "$SRV" ] && { lance R 75 nuages ""; resume R; }
echo "fini $(date +%H:%M:%S) : $O"
