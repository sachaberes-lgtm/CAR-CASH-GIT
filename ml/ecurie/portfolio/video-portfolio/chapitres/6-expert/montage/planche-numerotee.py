#!/usr/bin/env python3
# ===== CHAPITRE 6 : LA PLANCHE NUMEROTEE D'UN MONTAGE (6/12/2026, session ch6 ; demande du chef : « planche numerotee seconde · plan · temps de course · avance du bot ») =====
# Une vignette toutes les --pas secondes du montage ; sous chacune : la seconde du montage, le plan du tournage, le temps de course de l'hote
# (images.json du film) et le bot que ce plan depasse avec son avance (« +N S » du montage = avance de images.json).
# Le bot d'un plan se lit dans son nom (« depassement 2 (temoin 18,12 s) ») ; un plan sans bot nomme n'affiche que le temps de course.
# usage : python3 planche-numerotee.py <film.mp4> <dossier du film du studio> <plan.json> <sortie.jpg> [--garder <garder.json>] [--pas 0.5] [--colonnes 6]
import json, os, re, subprocess, sys, tempfile
from PIL import Image, ImageDraw, ImageFont

A = sys.argv[1:]
def opt(k, d):
    return A[A.index('--' + k) + 1] if '--' + k in A else d
VID, FILM, PLAN, SORTIE = A[:4]
PAS, COL = float(opt('pas', 0.5)), int(opt('colonnes', 6))
FF = os.environ.get('FFMPEG', os.path.expanduser('~/.local/bin/ffmpeg'))
IM = json.load(open(os.path.join(FILM, 'images.json')))
P = json.load(open(PLAN))
ids = [v['rejeu'] if isinstance(v, dict) else v for v in P['voitures']]
avance = IM.get('avance') or [0] * len(ids)
N = len(IM['images'])
if opt('garder', None):
    LISTE = [i for a, b in json.load(open(opt('garder', None)))['garder'] for i in range(a, b)]
else:
    LISTE = list(range(N))

def plan_de(i):
    t = i / 60
    for k, pl in enumerate(P['plans']):
        if pl['de'] <= t + 1e-9 < pl['a']:
            return k, pl
    return len(P['plans']) - 1, P['plans'][-1]

def bot_de(pl):
    for j, r in enumerate(ids):
        nom = r.replace('-' + ids[0].split('-')[-1], '')
        if j and re.search(r'\(' + re.escape(nom) + r' ', pl.get('nom', '')):
            return j, nom
    return None, None

poses = [round(s * 60) for s in [x * PAS for x in range(int(len(LISTE) / 60 / PAS) + 1)] if round(s * 60) < len(LISTE)]
tmp = tempfile.mkdtemp()
sel = '+'.join('eq(n\\,%d)' % f for f in poses)
subprocess.run([FF, '-v', 'error', '-y', '-i', VID, '-vf', "select='%s',scale=480:-1" % sel, '-vsync', '0', os.path.join(tmp, 'v%03d.png')], check=True)
vign = sorted(os.listdir(tmp))
assert len(vign) == len(poses), (len(vign), len(poses))
fnt = ImageFont.truetype('/System/Library/Fonts/Menlo.ttc', 15)
w, h, bas = 480, 270, 44
lignes = (len(poses) + COL - 1) // COL
PL = Image.new('RGB', (COL * (w + 6) + 6, lignes * (h + bas + 6) + 6), (10, 8, 24))
d = ImageDraw.Draw(PL)
for n, (f, fic) in enumerate(zip(poses, vign)):
    x, y = 6 + (n % COL) * (w + 6), 6 + (n // COL) * (h + bas + 6)
    PL.paste(Image.open(os.path.join(tmp, fic)).convert('RGB'), (x, y))
    i = LISTE[f]
    k, pl = plan_de(i)
    tc = IM['images'][i]['course']
    j, nom = bot_de(pl)
    l1 = '%.1f s  · plan %d  · course %.2f s' % (f / 60, k + 1, tc)
    l2 = ('%s  +%.1f S' % (nom, avance[j])).replace('.', ',') if j else '(pas de bot nomme)'
    d.text((x + 4, y + h + 4), l1, font=fnt, fill=(255, 255, 255))
    d.text((x + 4, y + h + 23), l2, font=fnt, fill=(120, 230, 255))
PL.save(SORTIE, quality=88)
print(SORTIE, len(poses), 'vignettes')
