#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""CASH CAR : la passe de couleur d'un vrai ecran du jeu, sans rien ajouter ni deplacer.
  python3 poli.py entree.jpg sortie.jpg [--force 0.6] [--ombres 0.0] [--sat 1.0]
force : part de la correction de compose.py (contraste, couleurs, nettete) ; ombres : releve le sombre du decor (garage)."""
import argparse, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from compose import charge, embellit, ImageCms
from PIL import Image, ImageEnhance
p = argparse.ArgumentParser(); p.add_argument('e'); p.add_argument('s'); p.add_argument('--force', type=float, default=.6)
p.add_argument('--ombres', type=float, default=0); p.add_argument('--sat', type=float, default=1); a = p.parse_args()
im = charge(a.e)
if a.ombres:
    Y, U, V = im.convert('YCbCr').split()
    lut = [int(round(v + a.ombres * 255 * (v / 255) ** .7 * (1 - v / 255) ** 3)) if v > 6 else v for v in range(256)]
    im = Image.merge('YCbCr', (Y.point([min(255, x) for x in lut]), U, V)).convert('RGB')
if a.force: im = Image.blend(im, embellit(im), a.force)
if a.sat != 1: im = ImageEnhance.Color(im).enhance(a.sat)
im.save(a.s, 'JPEG', quality=95, subsampling=0, optimize=True, icc_profile=ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes())
