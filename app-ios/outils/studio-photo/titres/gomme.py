#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Efface un filet de vent vertical dans un ciel uni : python3 gomme.py entree.jpg sortie.jpg x0 x1 y0 y1 (la bande est refaite depuis ses deux bords)."""
import sys
from PIL import Image, ImageFilter
e, s = sys.argv[1:3]; x0, x1, y0, y1 = map(int, sys.argv[3:7]); im = Image.open(e).convert('RGB'); w, h = x1 - x0, y1 - y0
def bord(a): return im.crop((a, y0, a + 10, y1)).resize((1, h), Image.BOX).resize((8, h)).filter(ImageFilter.GaussianBlur(3)).resize((w, h))
g = Image.new('L', (w, 1)); [g.putpixel((i, 0), int(255 * i / (w - 1))) for i in range(w)]
z = Image.composite(bord(x1), bord(x0 - 10), g.resize((w, h)))
m = Image.new('L', (w, h), 255); [m.paste(int(255 * min(1, min(j, h - 1 - j) / 12)), (0, j, w, j + 1)) for j in range(h) if min(j, h - 1 - j) < 12]
im.paste(z, (x0, y0), m); im.save(s, quality=98, subsampling=0)
