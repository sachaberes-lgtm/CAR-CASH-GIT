#!/bin/bash
# Recompose toute la serie App Store, FR et EN, en parallele.
#   ./serie.sh <dossier des photos> [dossier de sortie] [nombre de taches]
# Photos attendues : 1-heros.png 2-survivant.png 3-vol.png 4-ville.png 5-voitures.png 6-peintures.png 7-orbite.png
# Resultat : <sortie>/fr/1-heros.jpg ... et <sortie>/en/1-heros.jpg ...
ICI="$(cd "$(dirname "$0")" && pwd)"
PHOTOS="${1:?donne le dossier des photos}"; SORTIE="${2:-$ICI}"; N="${3:-7}"
mkdir -p "$SORTIE/fr" "$SORTIE/en"
# nom | titre FR | titre EN | couleur de la lueur | options   (dans un titre, / = retour a la ligne)
LISTE='1-heros|FONCE/DANS LE CIEL|RACE/THE SKY|#ff6a9a|--logo
2-survivant|8 PILOTES/1 SURVIVANT|8 DRIVERS/1 SURVIVOR|#ff3f9a|
3-vol|DÉCOLLE/ET VOLE|TAKE OFF/AND FLY|#1fb0ff|
4-ville|LA NUIT/EST À TOI|OWN/THE NIGHT|#ff2fd0|
5-voitures|PLUS DE 40/VOITURES|MORE THAN/40 CARS|#2a7bff|
6-peintures|PLUS DE 80/PEINTURES|80+/PAINT JOBS|#ff4fb0|
7-orbite|JUSQU’EN/ORBITE|ALL THE WAY/TO ORBIT|#4f7dff|'
attendu=0
while IFS='|' read -r nom fr en lueur opt; do
  if [ ! -f "$PHOTOS/$nom.png" ]; then echo "MANQUE : $PHOTOS/$nom.png" >&2; continue; fi
  attendu=$((attendu+2))
  printf '%s\0' "$PHOTOS/$nom.png" "$SORTIE/fr/$nom.jpg" "${fr//\//|}" "$lueur" "${opt:--}" "$PHOTOS/$nom.png" "$SORTIE/en/$nom.jpg" "${en//\//|}" "$lueur" "${opt:--}"
done <<< "$LISTE" | xargs -0 -n 5 -P "$N" sh -c '[ "$5" = - ] && set -- "$1" "$2" "$3" "$4"; python3 "$0/compose.py" "$1" "$2" --titre "$3" --accent "$4" $5 || echo "ECHEC : $2" >&2' "$ICI"
echo "fait : $(ls "$SORTIE"/fr/*.jpg "$SORTIE"/en/*.jpg 2>/dev/null | wc -l | tr -d ' ') images dans $SORTIE/fr et $SORTIE/en"
