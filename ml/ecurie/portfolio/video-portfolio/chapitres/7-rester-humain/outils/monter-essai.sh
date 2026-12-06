#!/bin/bash
# ===== CH7 : MONTER L'ESSAI DE LA FIN D'UN COUP (6/12/2026, session chef : « la page de montage prête à recevoir le film dès sa sortie ») =====
# Le film du studio sort → composition (pose longue en comètes, lumière qui monte, logo, carton de fin) par l'encodeur commun, contrôle
# reglages/verifier.cjs (doit dire ok:true), planche (2 images/s + instants clés) et images pleine taille dans $VIDEO_LABO/validation/.
# usage : VIDEO_LABO=… outils/monter-essai.sh <dossier du tournage, relatif à VIDEO_LABO> <version, ex. v3> [paramètres de page en plus, ex. "&collectif=…"]
# Le verrou du banc est pris par reglages/lancer-page.cjs. Rien n'est écrit dans le dépôt.
set -euo pipefail
: "${VIDEO_LABO:?VIDEO_LABO manquant}"
DOSSIER="$1"; V="$2"; PLUS="${3:-}"
ICI="$(cd "$(dirname "$0")/.." && pwd)"; RACINE="$(cd "$ICI/../.." && pwd)"
SORTIE="$VIDEO_LABO/ch7/essai-fin"; NOM="ch7-essai-fin-10s-$V.mp4"; VAL="$VIDEO_LABO/validation"
test -f "$VIDEO_LABO/$DOSSIER/ch7-fin-essai-10s.mp4" || { echo "pas de film dans $DOSSIER"; exit 1; }
# le recompte des courses (régime max seulement dans la page)
find "$VIDEO_LABO" -type d -name trajectoires -print0 | xargs -0 node "$ICI/outils/trajectoires-route0.cjs" 6000740 "$SORTIE/route0-g6000740.json" | cut -c1-90
cd "$RACINE"
node reglages/lancer-page.cjs chapitres/7-rester-humain/essai-fin \
  "index.html?film=$DOSSIER/ch7-fin-essai-10s.mp4&dossier=$DOSSIER&de=2300&nom=$NOM$PLUS" "$SORTIE" --qui "ch7 essai fin $V" --max-minutes 30 | tail -1
node reglages/verifier.cjs "$SORTIE/$NOM" | grep -m2 '"ok"\|"erreurs"'
# la planche et les images pleine taille (ffmpeg + PIL, dans un dossier temporaire effacé à la fin)
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
K="0 12 30 60 90 120 150 181 204 240 250 262 270 300 330 360 392 420 480 540 599"
SEL=$(python3 -c "import sys;print('+'.join('eq(n\\\\,%s)'%k for k in sys.argv[1].split()))" "$K")
ffmpeg -loglevel error -i "$SORTIE/$NOM" -vf "select='$SEL'" -vsync 0 "$T/i%02d.png"
python3 - "$T" "$K" "$VAL" "$V" <<'EOF'
import sys,glob
from PIL import Image, ImageDraw, ImageFont
T,K,VAL,V=sys.argv[1],[int(x) for x in sys.argv[2].split()],sys.argv[3],sys.argv[4]
F=sorted(glob.glob(T+'/i*.png'));w,h=640,360;cols=3;rows=(len(F)+cols-1)//cols
P=Image.new('RGB',(cols*w,rows*(h+24)),'black');d=ImageDraw.Draw(P)
try:f=ImageFont.truetype('/System/Library/Fonts/Menlo.ttc',16)
except Exception:f=None
for n,(p,k) in enumerate(zip(F,K)):
  x=(n%cols)*w;y=(n//cols)*(h+24);P.paste(Image.open(p).resize((w,h),Image.LANCZOS),(x,y));fc=2300+k;s=int((250+fc/60)*10)/10
  d.text((x+6,y+h+3),f"essai {k/60:.2f} s · ch.7 image {fc} · vidéo {int(s//60)}:{s%60:04.1f}",fill=(255,200,80),font=f)
P.save(f"{VAL}/ch7-essai-10s-{V}-planche.jpg",quality=88)
Image.open(F[K.index(12)]).save(f"{VAL}/ch7-essai-10s-{V}-image-0,2s.jpg",quality=92)
Image.open(F[K.index(540)]).save(f"{VAL}/ch7-essai-10s-{V}-image-9s.jpg",quality=92)
print('planche :',f"{VAL}/ch7-essai-10s-{V}-planche.jpg")
EOF
