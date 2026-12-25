#!/usr/bin/env python3
"""Planche : les images de fr/ et en/ cote a cote.  python3 planche.py <dossier> <sortie.jpg> [largeur d'une image]"""
import glob, os, sys
from PIL import Image
D, S = sys.argv[1], sys.argv[2]; l = int(sys.argv[3]) if len(sys.argv) > 3 else 400
R = [[f for f in sorted(glob.glob(os.path.join(D, k, '*.jpg')))] for k in ('fr', 'en')]
h = l * 2622 // 1206; e = max(8, l // 30); n = max(map(len, R))
P = Image.new('RGB', (e + n * (l + e), e + 2 * (h + e)), (16, 16, 20))
for j, r in enumerate(R):
    for i, f in enumerate(r):
        im = Image.open(f); im.draft('RGB', (l * 2, h * 2)); P.paste(im.convert('RGB').resize((l, h), Image.LANCZOS), (e + i * (l + e), e + j * (h + e)))
P.save(S, quality=92); print(S, P.size)
