#!/bin/bash
# ===== CHAPITRE 6 : DU FILM TOURNE AU MONTAGE SOUMIS (6/12/2026, session ch6 ; demande du chef : « verifie garde.ok et l'absence de
# traversees sur les films TOURNES, pas seulement au cadrage d'avant ») =====
# Enchaine, pour un plan de la partie 2 (ou tout plan monte par montage-v2.html) :
#   1. controle.json du film : chaque voiture EXACTE, _plan.garde.ok, _plan.traversees.echec faux ;
#   2. cadrage.js sur le film tourne (--auto <hote> --toujours <hote> [--garder]) ;
#   3. sons corriges (sons-corriges.cjs, km/h et argent du studio s'ils y sont) aux images gardees ;
#   4. son de conduite de l'hote (son/conduite.html) puis mixage (son/mixer.cjs) a la longueur du montage ;
#   5. montage-v2.html (avec &garder) ; 6. planche numerotee (planche-numerotee.py).
# Il s'arrete a la premiere etape qui echoue. Les navigateurs passent par reglages/lancer-page.cjs (verrou du banc, muet).
# JUSQUA=3 : s arrete apres les sons corriges (essai sans navigateur).
# usage : VIDEO_LABO=<labo> apres-tournage.sh <nom court> <dossier du film, relatif au labo> <plan.json> <labo des trajectoires, relatif> <hote> [garder.json]
set -euo pipefail
: "${VIDEO_LABO:?VIDEO_LABO manquant}"
NOM=$1; FILMR=$2; PLAN=$3; LABOR=$4; HOTE=$5; GARDER=${6:-}
ICI=$(cd "$(dirname "$0")" && pwd); VP=$(cd "$ICI/../../.." && pwd); DEPOT=$(cd "$VP/../../../.." && pwd)
FILM=$VIDEO_LABO/$FILMR; SON=$VIDEO_LABO/ch6/son; M=$VIDEO_LABO/ch6/montage; FF=${FFMPEG:-$HOME/.local/bin/ffmpeg}
rel() { python3 -c "import os,sys;print(os.path.relpath(sys.argv[1],sys.argv[2]))" "$1" "$DEPOT"; }
echo "== 1. controle du film tourne"
python3 - "$FILM/controle.json" <<'EOF'
import json,sys
C=json.load(open(sys.argv[1]));P=C['_plan'];mal=[]
for k,v in C.items():
    if k=='_plan':continue
    print(' ',k,'exact' if v.get('exact') else 'PAS EXACT',v.get('decisions'),'ecart',v.get('ecartMaxMetres'))
    if not v.get('exact'):mal.append(k)
g=P.get('garde',{});t=P.get('traversees',{})
print('  garde.ok',g.get('ok'),'· sautes',g.get('sautes'),'· traversees echec',t.get('echec'),'paires',t.get('paires'))
if mal or not g.get('ok') or t.get('echec'):sys.exit('controle refuse : '+', '.join(mal or ['garde/traversees']))
EOF
echo "== 2. cadrage du film tourne"
node "$ICI/../tournage/cadrage.js" "$FILM" --plan "$PLAN" --auto "$HOTE" --toujours "$HOTE" ${GARDER:+--garder "$GARDER"} > "$M/$NOM-cadrage.json" || { echo "cadrage refuse : $M/$NOM-cadrage.json"; exit 1; }
python3 -c "import json,sys;r=json.load(open(sys.argv[1]));print('  ',r['toujours']);[print('  ',x) for x in (r['rapport'] if isinstance(r['rapport'],list) else [r['rapport']])]" "$M/$NOM-cadrage.json" | cut -c1-300
echo "== 3. sons corriges"
node "$ICI/sons-corriges.cjs" "$FILM" "$VIDEO_LABO/$LABOR" "$SON/sons-$NOM" ${GARDER:+--garder "$GARDER"}
IMAGES=$(python3 -c "import json,sys;print(len(json.load(open(sys.argv[1]))['images']))" "$SON/sons-$NOM/images.json")
[ "${JUSQUA:-9}" -lt 4 ] && { echo "arret apres l etape 3 (JUSQUA)"; exit 0; }
echo "== 4. son ($IMAGES images)"
( cd "$VP" && node reglages/lancer-page.cjs son "conduite.html?plan=../../ch6/son/sons-$NOM&voiture=0&palier=30&nom=conduite-$NOM-hote" "$SON" --qui "ch6 son conduite $NOM" 2>&1 | tail -3 )
cat > "$SON/partition-$NOM.json" <<EOF
{ "images": $IMAGES, "graine": 6,
  "pistes": [ { "fichier": "ch6/son/conduite-$NOM-hote.wav", "image": 0 } ],
  "studio": [ { "plan": "$SON/sons-$NOM", "image": 0 } ] }
EOF
( cd "$VP/son" && node mixer.cjs "$SON/partition-$NOM.json" --sortie "$SON/$NOM.wav" | tail -4 )
# la soumission au niveau de la charte-son (verdict partie 1 v1, point 4) : -14 LUFS, crete vraie <= -1 dBTP (son/masteriser.cjs)
( cd "$VP/son" && node masteriser.cjs "$SON/$NOM-maitre" "$SON/$NOM.wav" | tail -4 )
echo "== 5. montage"
PLANR=$(rel "$PLAN"); GR=${GARDER:+$(rel "$GARDER")}
PNOM=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['nom'])" "$PLAN")
( cd "$VP" && node reglages/lancer-page.cjs chapitres/6-expert/montage "montage-v2.html?film=$FILMR&plan=$PNOM&robot=$HOTE&labo=$LABOR&plan9=$PLANR${GR:+&garder=$GR}&son=ch6/son/$NOM-maitre-complet.wav&nom=ch6-$NOM.mp4" "$M" --qui "ch6 montage $NOM" 2>&1 | tail -3 )
echo "== 6. planche"
python3 "$ICI/planche-numerotee.py" "$M/ch6-$NOM.mp4" "$FILM" "$PLAN" "$M/ch6-$NOM-planche.jpg" ${GARDER:+--garder "$GARDER"} --pas 0.5 --colonnes 6
$FF -nostats -i "$M/ch6-$NOM.mp4" -vn -af ebur128=peak=true -f null - 2>&1 | grep -A12 "^\[Parsed_ebur128.*Summary" | grep -E "I:|Peak:" || true
echo "fini : $M/ch6-$NOM.mp4"
