#!/bin/zsh
# serie.sh : tous les passages (Survivant puis solo) de chaque version de VS, l'une après l'autre. VS="apres avant" CARTES="ville canyon espace" SOLO="ville canyon grotte" T=<suffixe>
I0=$(cd "$(dirname "$0")"; pwd); cd ${CC_MES:-$HOME/cash-car/ios-ultime-mesures/course}; B="&sondecourse=1&sdphoto=6"
p(){ $I0/passe.sh $1 $2 $3 "$4" $5; python3 $I0/lis.py mes/$2.txt > mes/$2.lu; grep -E "^(mu-course|solo|photo)|[0-9]+ photos|cerr|erreur" mes/$2.lu | cut -c1-230; }
for v in ${=VS:-apres avant}; do i=1
for c in ${=CARTES:-ville canyon espace}; do p $v $v-mu-$c${T:-} 80 "$B&essai=1&bots=7&palier=12&carte=$c" $i; i=; done
for c in ${=SOLO:-ville canyon grotte}; do p $v $v-solo-$c${T:-} 70 "$B&sdsolo=1&carte=$c" $i; i=; done
done; echo SERIE FINIE $(date +%H:%M)
