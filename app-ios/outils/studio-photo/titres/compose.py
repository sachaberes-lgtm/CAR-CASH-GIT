#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""CASH CAR : une photo 3D du jeu -> une affiche App Store (1206 x 2622, JPEG sRGB).

  python3 compose.py photo.png sortie.jpg --titre "FONCE|DANS LE CIEL" [--sous "..."]
          [--accent "#ff3fd0"] [--haut 0.06] [--logo] [--max 28] [--voile 1.0]

Les lettres sont dessinees ici, en pixels (grille 10 de haut, trait de 2) : aucune police a installer,
accents compris. Chaque pixel de lettre est agrandi d'un facteur ENTIER, donc net."""
import argparse, colorsys, io, os, sys
from PIL import Image, ImageChops, ImageCms, ImageDraw, ImageEnhance, ImageFilter

L, H = 1206, 2622
MARGE = 70

# ------------------------------------------------------------------ la police (majuscules, 10 lignes)
_ = {}
def g(c, s): _[c] = s.split()
g('A', ".####. ###### ##..## ##..## ##..## ###### ###### ##..## ##..## ##..##")
g('B', "#####. ###### ##..## ##..## #####. ###### ##..## ##..## ###### #####.")
g('C', ".####. ###### ##..## ##.... ##.... ##.... ##.... ##..## ###### .####.")
g('D', "#####. ###### ##..## ##..## ##..## ##..## ##..## ##..## ###### #####.")
g('E', "##### ##### ##... ##... ####. ####. ##... ##... ##### #####")
g('F', "##### ##### ##... ##... ####. ####. ##... ##... ##... ##...")
g('G', ".####. ###### ##..## ##.... ##.### ##.### ##..## ##..## ###### .####.")
g('H', "##..## ##..## ##..## ##..## ###### ###### ##..## ##..## ##..## ##..##")
g('I', "## ## ## ## ## ## ## ## ## ##")
g('J', "....## ....## ....## ....## ....## ....## ....## ##..## ###### .####.")
g('K', "##..## ##..## ##.### ##### ####. ####. ##### ##.### ##..## ##..##".replace("##### ", "#####. ").replace("####. ", "####.. "))
g('L', "##... ##... ##... ##... ##... ##... ##... ##... ##### #####")
g('M', "##....## ###..### ######## ######## ##.##.## ##.##.## ##....## ##....## ##....## ##....##")
g('N', "##...## ###..## ###..## ####.## ####.## ##.#### ##.#### ##..### ##..### ##...##")
g('O', ".####. ###### ##..## ##..## ##..## ##..## ##..## ##..## ###### .####.")
g('P', "#####. ###### ##..## ##..## ##..## ###### #####. ##.... ##.... ##....")
g('Q', ".####.. ######. ##..##. ##..##. ##..##. ##..##. ##.###. ##.###. ####### .###.##")
g('R', "#####. ###### ##..## ##..## ###### #####. ##.##. ##..## ##..## ##..##")
g('S', ".####. ###### ##..## ##.... #####. .##### ....## ##..## ###### .####.")
g('T', "###### ###### ..##.. ..##.. ..##.. ..##.. ..##.. ..##.. ..##.. ..##..")
g('U', "##..## ##..## ##..## ##..## ##..## ##..## ##..## ##..## ###### .####.")
g('V', "##...## ##...## ##...## ##...## .##.##. .##.##. .##.##. ..###.. ..###.. ...#...")
g('W', "##....## ##....## ##....## ##....## ##.##.## ##.##.## ######## ######## ###..### ##....##")
g('X', "##..## ##..## ##..## .####. ..##.. ..##.. .####. ##..## ##..## ##..##")
g('Y', "##..## ##..## ##..## ###### .####. ..##.. ..##.. ..##.. ..##.. ..##..")
g('Z', "###### ###### ....## ...### ..###. .###.. ###... ##.... ###### ######")
g('0', ".####. ###### ##..## ##..## ##..## ##..## ##..## ##..## ###### .####.")
g('1', "..##.. .###.. ####.. ..##.. ..##.. ..##.. ..##.. ..##.. ###### ######")
g('2', ".####. ###### ##..## ....## ...### ..###. .###.. ###... ###### ######")
g('3', ".####. ###### ##..## ....## ..###. ..###. ....## ##..## ###### .####.")
g('4', "...### ..#### .##.## ##..## ##..## ###### ###### ....## ....## ....##")
g('5', "###### ###### ##.... #####. ###### ....## ....## ##..## ###### .####.")
g('6', ".####. ###### ##.... ##.... #####. ###### ##..## ##..## ###### .####.")
g('7', "###### ###### ....## ....## ...##. ...##. ..##.. ..##.. ..##.. ..##..")
g('8', ".####. ###### ##..## ##..## .####. ###### ##..## ##..## ###### .####.")
g('9', ".####. ###### ##..## ##..## ###### .##### ....## ....## ###### .####.")
g('!', "## ## ## ## ## ## ## .. ## ##")
g('?', ".####. ###### ##..## ....## ...### ..##.. ..##.. ...... ..##.. ..##..")
g('-', ".... .... .... .... #### #### .... .... .... ....")
g('+', "...... ...... ..##.. ..##.. ###### ###### ..##.. ..##.. ...... ......")
g('.', ".. .. .. .. .. .. .. .. ## ##")
g(':', ".. .. ## ## .. .. ## ## .. ..")
g(',', "... ... ... ... ... ... ... .## .## ##.")
g("'", ".## .## ##. ... ... ... ... ... ... ...")
g('&', ".###.. ##.##. ##.##. .###.. .###.. ##.### ##.##. ##..## ###### .###.#")
g(' ', "... ... ... ... ... ... ... ... ... ...")
POLICE = _
AIGU, GRAVE, CIRC, TREMA = ("...##.", "..##.."), (".##...", "..##.."), ("..##..", ".#..#."), (".#..#.", ".#..#.")
ACCENTS = {'É': ('E', AIGU), 'È': ('E', GRAVE), 'Ê': ('E', CIRC), 'Ë': ('E', TREMA), 'À': ('A', GRAVE), 'Â': ('A', CIRC),
           'Î': ('I', CIRC), 'Ï': ('I', TREMA), 'Ô': ('O', CIRC), 'Ù': ('U', GRAVE), 'Û': ('U', CIRC), 'Ü': ('U', TREMA)}
HACC = 3        # deux lignes d'accent + une ligne vide

# le mot-symbole CASH CAR : les lettres larges du logo du jeu (grille 7)
LOGO = {'C': "..####. .##..## ##..... ##..... ##..... .##..## ..####.", 'A': "..###.. .##.##. ##...## ##...## ####### ##...## ##...##",
        'S': ".####.. ##..##. ##..... .#####. .....## ##...## .#####.", 'H': "##...## ##...## ##...## ####### ##...## ##...## ##...##",
        'R': "######. ##...## ##...## ##..### #####.. ##.###. ##..###"}
LOGO = {k: v.split() for k, v in LOGO.items()}


def grille(texte):
    """Une ligne de texte -> image 1 pixel = 1 case (masque L), et le nombre de lignes d'accent au-dessus."""
    texte = texte.upper().replace('’', "'").replace('Œ', 'OE').strip()
    acc = HACC if any(c in ACCENTS for c in texte) else 0; dessous = 2 if 'Ç' in texte else 0
    blocs, x = [], 0
    for i, c in enumerate(texte):
        base, signe = ACCENTS.get(c, (c, None))
        if c == 'Ç': base = 'C'; blocs.append((x, acc + 10, ("..##..", ".##...")))
        if base not in POLICE:
            sys.exit("caractere absent de la police : %r" % c)
        G = POLICE[base]; lg = len(G[0])
        if signe and base == 'I': x += 1
        blocs.append((x, acc, G))
        if signe:
            dx = 0 if lg >= 6 else (-1 if base == 'E' and signe is not AIGU else (-1 if base == 'E' else -2))
            blocs.append((x + dx, 0, signe))
            if base == 'I': x += 1
        x += lg + (0 if c == ' ' or (i + 1 < len(texte) and texte[i + 1] == ' ') else 1)
    lg = x - 1
    im = Image.new('L', (lg, 10 + acc + dessous), 0); px = im.load()
    for bx, by, G in blocs:
        for j, r in enumerate(G):
            for i, v in enumerate(r):
                if v == '#' and 0 <= bx + i < lg: px[bx + i, by + j] = 255
    return im, acc


def grille_logo(mot):
    im = Image.new('L', (8 * len(mot) - 1, 7), 0); px = im.load()
    for n, c in enumerate(mot):
        for j, r in enumerate(LOGO[c]):
            for i, v in enumerate(r):
                if v == '#': px[8 * n + i, j] = 255
    return im


# ------------------------------------------------------------------ outils de masque
def decale(m, dx, dy):
    r = Image.new('L', m.size, 0); r.paste(m, (dx, dy)); return r

def etale(m, r, axes='xy'):
    """Dilatation carree (angles vifs) par doublement."""
    for a in axes:
        fait = 0
        while fait < r:
            p = min(r - fait, fait * 2 + 1 if fait else 1)
            dx, dy = (p, 0) if a == 'x' else (0, p)
            m = ImageChops.lighter(ImageChops.lighter(m, decale(m, dx, dy)), decale(m, -dx, -dy)); fait += p
    return m

def vers_bas(m, d):
    fait = 0
    while fait < d:
        p = min(d - fait, fait or 1); m = ImageChops.lighter(m, decale(m, 0, p)); fait += p
    return m

def fois(m, k): return m.point([min(255, int(v * k + .5)) for v in range(256)])

def hexa(c):
    c = c.lstrip('#'); return tuple(int(c[i:i + 2], 16) for i in (0, 2, 4))

def melange(a, b, t): return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))

def degrade(stops, n):
    r = []
    for i in range(n):
        t = i / max(1, n - 1)
        for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
            if t <= t1: r.append(melange(hexa(c0), hexa(c1), (t - t0) / (t1 - t0))); break
    return r

OR = [(0, '#fffbe0'), (.22, '#ffee9a'), (.45, '#ffd23c'), (.7, '#ffb010'), (1, '#f58a08')]
FEU = [(0, '#fff6cf'), (.22, '#ffe27c'), (.45, '#ffba36'), (.7, '#ff8a2e'), (1, '#ff5a4a')]
TRANCHE = [(.34, (178, 98, 20)), (.7, (118, 58, 10)), (1, (70, 30, 10))]
CONTOUR = (24, 9, 26)


def pose_ligne(toile, G, acc, e, x, y, stops, cap=10, reflet=False, prof=1.5, bord=.5):
    """Dessine une ligne (grille G, case de e pixels) : ombre deja posee ; contour, tranche, face, biseaux, reflet."""
    marge = e * 3; d = max(3, int(round(e * prof))); b = max(3, int(e * bord + .5))       # une demi-case arrondie au-dessus : jamais de fente entre deux lettres
    lw, lh = G.width * e, G.height * e
    T = (lw + 2 * marge, lh + d + 2 * marge)
    face = Image.new('L', T, 0); face.paste(G.resize((lw, lh), Image.NEAREST), (marge, marge))
    ox, oy = x - marge, y - marge
    toile.paste(CONTOUR, (ox, oy), etale(vers_bas(face, d), b))
    bas = d                                             # la tranche, du plus loin (sombre) au plus pres (clair)
    for part, c in reversed(TRANCHE):
        toile.paste(c, (ox, oy), vers_bas(face, int(round(d * part))))
    # la face : un degrade en marches d'une demi-case
    n = cap * 2; cs = degrade(stops, n); col = Image.new('RGB', (1, G.height * 2))
    for j in range(G.height * 2): col.putpixel((0, j), cs[min(n - 1, max(0, j - acc * 2))])
    toile.paste(col.resize((T[0], lh), Image.NEAREST).crop((0, 0, T[0], lh)), (ox, oy + marge),
                face.crop((0, marge, T[0], marge + lh)))
    # biseaux : lumiere en haut et a gauche, ombre chaude en bas et a droite
    t = max(2, int(round(e * .2)))
    haut = ImageChops.subtract(face, decale(face, 0, t)); gauche = ImageChops.subtract(face, decale(face, t, 0))
    dessous = ImageChops.subtract(face, decale(face, 0, -t)); droite = ImageChops.subtract(face, decale(face, -t, 0))
    toile.paste((214, 104, 6), (ox, oy), fois(droite, .45)); toile.paste((196, 84, 4), (ox, oy), fois(dessous, .75))
    toile.paste((255, 255, 246), (ox, oy), fois(gauche, .55)); toile.paste((255, 255, 250), (ox, oy), fois(haut, .95))
    if reflet:                                          # l'eclat en biais, en marches de pixel
        q = Image.new('L', (G.width, G.height), 0); p = q.load()
        for c0, l in ((.30, 3), (.30 + 6.0 / G.width, 1), (.80, 2)):
            for j in range(acc, G.height):
                x0 = int(G.width * c0) + (G.height - 1 - j) // 2
                for i in range(x0, x0 + l):
                    if 0 <= i < G.width: p[i, j] = 255
        m = Image.new('L', T, 0); m.paste(q.resize((lw, lh), Image.NEAREST), (marge, marge))
        toile.paste((255, 255, 255), (ox, oy), fois(ImageChops.multiply(m, face), .42))
    return y + lh + d


def halo(toile, masque, couleur, rayon, force):
    """Une lueur (ou une ombre) douce : floutee au quart de la taille, donc rapide."""
    p = masque.resize((masque.width // 6, masque.height // 6), Image.BOX).filter(ImageFilter.GaussianBlur(rayon / 6.0))
    toile.paste(couleur, (0, 0), fois(p.resize(masque.size, Image.BICUBIC), force))


def etincelle(toile, x, y, e):
    """Petite etoile en pixels, posee sur un coin de lettre."""
    d = ImageDraw.Draw(toile)
    def r(i, j, a, b, c): d.rectangle([x + i * e, y + j * e, x + (i + a) * e - 1, y + (j + b) * e - 1], fill=c)
    r(-3, 0, 7, 1, (255, 236, 150)); r(0, -3, 1, 7, (255, 236, 150))
    r(-2, 0, 5, 1, (255, 255, 255)); r(0, -2, 1, 5, (255, 255, 255)); r(-1, -1, 3, 3, (255, 255, 255))


def barres(toile, cx, y, larg, h):
    """Le trait lumineux du logo : cyan, magenta, jaune, fondu aux deux bouts."""
    ecart = h; l = (larg - 2 * ecart) // 3; x0 = cx - larg // 2
    m = Image.new('L', (L, h * 9), 0); f = Image.new('RGB', m.size); dm, df = ImageDraw.Draw(m), ImageDraw.Draw(f)
    cs = ((0, 238, 255), (255, 74, 224), (255, 226, 0))
    for n, c in enumerate(cs):
        a = x0 + n * (l + ecart)
        df.rectangle([0 if n == 0 else a - ecart // 2, 0, L if n == 2 else a + l + ecart // 2, h * 9], fill=c)
        dm.rectangle([a, h * 4, a + l - 1, h * 5 - 1], fill=255)
    fondu = Image.new('L', (L, 1), 255)
    for i in range(L):
        t = min((i - x0) / (l * .7), (x0 + larg - i) / (l * .7)); fondu.putpixel((i, 0), int(255 * max(0, min(1, t))))
    m = ImageChops.multiply(m, fondu.resize(m.size))
    flou = f.resize((L // 6, 1), Image.BOX).filter(ImageFilter.GaussianBlur(5)).resize(f.size, Image.BICUBIC)   # couleurs fondues : pas de couture dans la lueur
    toile.paste(flou, (0, y - h * 4), m.filter(ImageFilter.GaussianBlur(h * 1.1)))
    toile.paste(f, (0, y - h * 4), m)
    clair = decale(m, 0, 0); clair.paste(0, (0, h * 4 + max(2, h // 3), L, h * 9))
    toile.paste((255, 255, 255), (0, y - h * 4), fois(clair, .55))


# ------------------------------------------------------------------ la photo
def charge(chemin):
    im = Image.open(chemin); icc = im.info.get('icc_profile')
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA'); f = Image.new('RGB', im.size); f.paste(im, mask=im.split()[3]); im = f
    im = im.convert('RGB')
    if icc:
        try: im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile('sRGB'))
        except Exception: pass
    r = max(L / im.width, H / im.height)                # jamais etiree : on couvre, puis on rogne au centre
    if im.size != (L, H):
        t = (max(L, int(round(im.width * r))), max(H, int(round(im.height * r)))); im = im.resize(t, Image.LANCZOS)
        a, b = (t[0] - L) // 2, (t[1] - H) // 2; im = im.crop((a, b, a + L, b + H))
    return im

def embellit(im):
    p = im.resize((120, 261), Image.BOX); h = p.convert('L').histogram(); n = sum(h)
    def pct(q):
        s = 0
        for v, c in enumerate(h):
            s += c
            if s >= n * q: return v
    ecart = pct(.95) - pct(.05)
    sat = sum(v * c for v, c in enumerate(p.convert('HSV').split()[1].histogram())) / n / 255
    gain = min(1.07, max(1.0, 250.0 / max(1, pct(.995))))
    k = max(.10, min(.34, .34 - (ecart - 110) / 400.0))       # courbe en S : plus la photo est plate, plus elle agit
    lut = []
    for v in range(256):
        x = min(1, v / 255.0 * gain); y = x + k * 4 * x * (1 - x) * (x - .46) * (.35 + .65 * min(1, x / .3))
        lut.append(int(round(255 * max(0, min(1, y)))))
    Y, U, V = im.convert('YCbCr').split()                     # sur la lumiere seule : les couleurs deja franches ne bavent pas
    im = Image.merge('YCbCr', (Y.point(lut), U, V)).convert('RGB')
    im = ImageEnhance.Color(im).enhance(max(1.02, min(1.25, 1.36 - .55 * sat)))
    return im.filter(ImageFilter.UnsharpMask(1.1, 55, 2))

def teinte(im, boite, val):
    """La couleur moyenne d'une zone, assombrie et un peu plus franche : le voile parait venir de la photo."""
    r, v, b = im.crop(boite).resize((1, 1), Image.BOX).getpixel((0, 0))
    h, s, _v = colorsys.rgb_to_hsv(r / 255, v / 255, b / 255)
    return tuple(int(255 * c) for c in colorsys.hsv_to_rgb(h, min(.85, max(.56, s * 1.2)), val))

def rampe(im, y0, y1, couleur, force, sens):
    """Multiplie la photo par une couleur, en fondu doux (pas de bandeau, pas de bord)."""
    h = y1 - y0; m = Image.new('L', (1, h))
    for j in range(h):
        t = 1 - j / h if sens > 0 else j / h
        m.putpixel((0, j), int(255 * force * t * t * (3 - 2 * t)))
    z = im.crop((0, y0, L, y1)); im.paste(ImageChops.multiply(z, Image.new('RGB', z.size, couleur)), (0, y0), m.resize(z.size))


# ------------------------------------------------------------------ l'affiche
def affiche(photo, sortie, titre, sous='', accent='', haut=.06, logo=False, emax=28, voile=1.0):
    im = embellit(charge(photo))
    lignes = [grille(t) for t in titre.split('|') if t.strip()]
    es = [min(emax, (L - 2 * MARGE) // G.width) for G, a in lignes]
    y = int(round(H * haut)) - lignes[0][1] * es[0]; poses = []      # c'est le haut des LETTRES qui s'aligne d'une image a l'autre, l'accent depasse
    for n, ((G, a), e) in enumerate(zip(lignes, es)):
        if n: y += int(round(es[n - 1] * .55 + e * (-.7 if a else .8))) + 8      # l'accent se glisse dans l'interligne
        poses.append((G, a, e, (L - G.width * e) // 2, y)); y += G.height * e + int(round(e * 1.5))
    fin = y; hb = 14; yb = fin + 40; bas = yb + hb
    ss = []
    if sous:
        ys = bas + 44
        for t in sous.split('|'):
            G, a = grille(t); e = min(6, (L - 2 * MARGE) // G.width); ss.append((G, e, (L - G.width * e) // 2, ys)); ys += G.height * e + 26
        bas = ys - 26
    # le voile
    if not accent:                                       # par defaut, la lueur prend la teinte du ciel de la photo : jamais boueuse
        accent = '%02x%02x%02x' % tuple(min(255, int(c * 2.7)) for c in teinte(im, (0, 0, L, int(H * .15)), .36))
    lum = im.crop((0, 0, L, bas)).convert('L').resize((1, 1), Image.BOX).getpixel((0, 0)) / 255.0
    rampe(im, 0, min(H, int(bas + H * .13)), teinte(im, (0, 0, L, int(H * .15)), .36), min(1, (.56 + .34 * lum) * voile), 1)
    rampe(im, int(H * (.76 if logo else .82)), H, teinte(im, (0, int(H * .8), L, H), .26), .82 if logo else .62, -1)
    # l'ombre portee et la lueur, pour tout le bloc
    hz = min(H, bas + 160); M = Image.new('L', (L, hz), 0)
    for G, a, e, x, yy in poses: M.paste(255, (x, yy + e), G.resize((G.width * e, G.height * e), Image.NEAREST))
    zone = im.crop((0, 0, L, hz)); gros = etale(M, 12)
    halo(zone, gros, hexa(accent), 46, .62)
    halo(zone, decale(gros, 0, 22), (10, 3, 16), 20, .85)
    for n, (G, a, e, x, yy) in enumerate(poses):
        pose_ligne(zone, G, a, e, x, yy, FEU if n and n == len(poses) - 1 else OR)
    G, a, e, x, yy = poses[0]; u = max(4, e // 4)
    etincelle(zone, x + G.width * e - e // 2, yy + a * e + e // 2, u)
    G, a, e, x, yy = poses[-1]
    i = next(i for i in range(G.width) if G.getpixel((i, a + 7)))              # sur le premier pixel de la derniere ligne, jamais dans le vide
    etincelle(zone, x + i * e + e // 2, yy + (a + 7) * e + e // 2, max(4, e // 5))
    barres(zone, L // 2, yb, 720, hb)
    for G, e, x, ys in ss:
        f = Image.new('L', (L, G.height * e + 80), 0); f.paste(G.resize((G.width * e, G.height * e), Image.NEAREST), (x, 40))
        zone.paste(CONTOUR, (0, ys - 40), etale(vers_bas(f, e), 5)); zone.paste((255, 255, 255), (0, ys - 40), f)
    im.paste(zone, (0, 0))
    if logo:
        e = 9; A, B = grille_logo('CASH'), grille_logo('CAR'); lt = (A.width + 4 + B.width) * e; x = (L - lt) // 2; y = int(H * .925)
        z = im.crop((0, y - 120, L, H)); M = Image.new('L', z.size, 0)
        for G, xx in ((A, x), (B, x + (A.width + 4) * e)): M.paste(255, (xx, 120), G.resize((G.width * e, G.height * e), Image.NEAREST))
        halo(z, etale(M, 8), (10, 3, 16), 22, .9)
        pose_ligne(z, A, 0, e, x, 120, OR, 7, False); pose_ligne(z, B, 0, e, x + (A.width + 4) * e, 120, FEU, 7, False)
        barres(z, L // 2, 120 + 7 * e + 36, int(lt * .84), 9); im.paste(z, (0, y - 120))
    assert im.size == (L, H) and im.mode == 'RGB'
    d = os.path.dirname(os.path.abspath(sortie)); os.makedirs(d, exist_ok=True)
    im.save(sortie, 'JPEG', quality=95, subsampling=0, optimize=True, icc_profile=ImageCms.ImageCmsProfile(ImageCms.createProfile('sRGB')).tobytes())
    print("%s  titre %.1f %% -> %.1f %% de la hauteur  (cases de %s px)" % (sortie, 100 * haut, 100.0 * bas / H, '/'.join(map(str, es))))


if __name__ == '__main__':
    p = argparse.ArgumentParser(description="photo du jeu -> affiche App Store 1206 x 2622")
    p.add_argument('photo'); p.add_argument('sortie'); p.add_argument('--titre', required=True); p.add_argument('--sous', default='')
    p.add_argument('--accent', default='', help="couleur de la lueur derriere le titre, ex. #ff3fd0")
    p.add_argument('--haut', type=float, default=.06, help="haut du titre, en part de la hauteur"); p.add_argument('--logo', action='store_true')
    p.add_argument('--max', type=int, default=28, help="taille maximum d'un pixel de lettre"); p.add_argument('--voile', type=float, default=1.0)
    a = p.parse_args(); affiche(a.photo, a.sortie, a.titre, a.sous, a.accent, a.haut, a.logo, a.max, a.voile)
