#!/usr/bin/env python3
"""Fabrique les graphiques ml-graphiques depuis les vraies donnees du casting.

Usage : python3 -I fabrique.py <labo> <police.woff2> <dossier_sortie>
  <labo>   = dossier video-portfolio-labo (lu seulement)
  <police> = Press Start 2P (assets/fonts/pressstart2p.woff2 du depot du jeu, SIL OFL 1.1)
Tout chiffre est recompte ici depuis par_graine, puis compare aux stats du fichier.
"""
import base64, csv, json, os, statistics as st, sys
from xml.sax.saxutils import escape

LABO, POLICE, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
EVO = 'casting/evolution-12-graines.json'
EXP = 'casting/expert-12-graines.json'
E = json.load(open(os.path.join(LABO, EVO)))
X = json.load(open(os.path.join(LABO, EXP)))

# ---------- palette du jeu ----------
MAGENTA, CYAN, OR, NUIT, TEXTE = '#ff2bd6', '#22e5ff', '#ffc83d', '#1b1035', '#f3eefe'
TEXTE2 = '#c9bfe6'   # texte secondaire (lavande pale)
TEXTE3 = '#9a8cc4'   # source, notes
GRILLE = '#3a2a63'   # hairline, un pas au-dessus du violet nuit
TRAIT = '#7b6aae'    # trait min-max / liaison

FONT64 = base64.b64encode(open(POLICE, 'rb').read()).decode()


def fr(v, nd=2):
    s = f'{v:.{nd}f}'.replace('.', ',')
    return s


def median(xs):
    return st.median(xs)


# ---------- recomptes ----------
gens = []
for g in E['generations']:
    pg = g['par_graine']
    pm = [p['premiere_mort_s'] for p in pg]
    assert len(pm) == 12 and sorted(p['graine'] for p in pg) == sorted(E['graines'])
    s = g['stats']['premiere_mort_s']
    assert abs(median(pm) - s['mediane']) < 0.006 and min(pm) == s['min'] and max(pm) == s['max'], g['id']
    gens.append(dict(id=g['id'], gen=g['generation'], nom=g['nom'], pg=pg, pm=pm,
                     med=s['mediane'], mn=s['min'], mx=s['max'],
                     sc=sum(p['seconde_chance'] for p in pg),
                     tot_med=g['stats']['duree_s']['mediane']))
xg = X['generations'][0]
xpm = {p['graine']: p for p in xg['par_graine']}
g215 = {p['graine']: p for p in gens[-1]['pg']}
assert sorted(xpm) == sorted(g215) == sorted(E['graines'])
xs = xg['stats']['premiere_mort_s']
assert abs(median([p['premiere_mort_s'] for p in xg['par_graine']]) - xs['mediane']) < 0.006
paires = []
for gr in E['graines']:
    a, b = xpm[gr]['premiere_mort_s'], g215[gr]['premiere_mort_s']
    paires.append(dict(graine=gr, expert=a, g215=b, ecart=round(a - b, 2)))
plus_tard = [p for p in paires if p['expert'] > p['g215']]
pas = [p['graine'] for p in paires if p['expert'] <= p['g215']]
assert len(plus_tard) == 10 and sorted(pas) == [6000888, 6000925]


# ---------- SVG commun ----------
def entete(titre_court, desc):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" role="img" aria-labelledby="t d" font-family="'Press Start 2P', ui-monospace, monospace">
<title id="t">{escape(titre_court)}</title>
<desc id="d">{escape(desc)}</desc>
<style>
@font-face{{font-family:'Press Start 2P';font-style:normal;font-weight:400;src:url(data:font/woff2;base64,{FONT64}) format('woff2');}}
text{{font-family:'Press Start 2P',ui-monospace,monospace;fill:{TEXTE};}}
.t2{{fill:{TEXTE2}}} .t3{{fill:{TEXTE3}}}
.mk:hover{{filter:brightness(1.25)}}
</style>
'''


def T(x, y, s, size, cls='', anchor='start', extra=''):
    c = f' class="{cls}"' if cls else ''
    a = f' text-anchor="{anchor}"' if anchor != 'start' else ''
    return f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}"{c}{a}{extra}>{escape(s)}</text>\n'


# =========================================================
# (1) evolution-1re-mort.svg
# =========================================================
def evolution_svg():
    X0, X1, Y0, Y1, VMAX = 210, 1440, 740, 270, 350.0   # Y0 = 0 s (bas), Y1 = 350 s (haut)
    def y(v): return Y0 - (v / VMAX) * (Y0 - Y1)
    col = (X1 - X0) / 5
    o = [entete('La 1re mort, génération par génération — médiane, 12 graines',
                'Pour 5 générations de l’élevage (1, 10, 51, 100, 215), secondes de course avant la 1re mort sur les mêmes 12 graines. '
                'Médianes : ' + ', '.join(f"gén. {g['gen']} {fr(g['med'])} s (de {fr(g['mn'])} à {fr(g['mx'])} s)" for g in gens) +
                '. La génération 10 est plus basse que la 1.')]
    o.append(T(80, 100, 'LA 1RE MORT, GÉNÉRATION PAR GÉNÉRATION', 30))
    o.append(T(80, 146, 'Secondes de course avant la 1re mort · mêmes 12 graines pour chaque génération', 14, 't2'))
    # legende
    ly = 196
    o.append(f'<rect x="80" y="{ly-9}" width="40" height="8" rx="4" fill="{MAGENTA}"/>\n')
    o.append(T(134, ly, 'MÉDIANE, 12 GRAINES', 14))
    o.append(f'<circle cx="452" cy="{ly-5}" r="5" fill="{CYAN}" fill-opacity="0.7"/>\n')
    o.append(T(470, ly, 'UNE GRAINE', 14))
    o.append(f'<line x1="652" y1="{ly-14}" x2="652" y2="{ly+4}" stroke="{TRAIT}" stroke-width="2" stroke-linecap="round"/>\n')
    o.append(T(670, ly, 'DE LA PLUS COURTE À LA PLUS LONGUE', 14))
    # grille + axe y
    for v in range(0, 351, 50):
        yy = y(v)
        o.append(f'<line x1="{X0}" y1="{yy:.1f}" x2="{X1}" y2="{yy:.1f}" stroke="{GRILLE}" stroke-width="{2 if v == 0 else 1}"/>\n')
        o.append(T(X0 - 18, yy + 6, str(v), 14, 't2', 'end'))
    o.append(T(X0 - 18, Y1 - 30, 'SECONDES', 12, 't3', 'end'))
    # colonnes
    for i, g in enumerate(gens):
        cx = X0 + col * (i + 0.5)
        o.append(f'<g class="gen" data-generation="{g["gen"]}">\n')
        o.append(f'<line x1="{cx:.1f}" y1="{y(g["mn"]):.1f}" x2="{cx:.1f}" y2="{y(g["mx"]):.1f}" stroke="{TRAIT}" stroke-width="2" stroke-linecap="round"/>\n')
        order = sorted(g['pg'], key=lambda p: p['premiere_mort_s'])
        for k, p in enumerate(order):
            dx = ((k % 3) - 1) * 15
            o.append(f'<circle class="mk" cx="{cx+dx:.1f}" cy="{y(p["premiere_mort_s"]):.1f}" r="5" fill="{CYAN}" fill-opacity="0.7" stroke="{NUIT}" stroke-width="2">'
                     f'<title>Gén. {g["gen"]} · graine {p["graine"]} : 1re mort à {fr(p["premiere_mort_s"])} s</title></circle>\n')
        ym = y(g['med'])
        o.append(f'<rect class="mk" x="{cx-34:.1f}" y="{ym-4:.1f}" width="68" height="8" rx="4" fill="{MAGENTA}" stroke="{NUIT}" stroke-width="2">'
                 f'<title>Gén. {g["gen"]} : médiane {fr(g["med"])} s (12 graines, de {fr(g["mn"])} à {fr(g["mx"])} s)</title></rect>\n')
        o.append(T(cx + 48, ym + 7, fr(g['med']) + ' S', 18))
        if g['gen'] == 10:
            o.append(T(cx + 48, ym + 32, 'PLUS BAS QUE GÉN. 1', 11, 't2'))
        o.append(T(cx, Y0 + 42, f'GÉN. {g["gen"]}', 18, '', 'middle'))
        o.append('</g>\n')
    o.append(T(X1, Y0 + 72, 'Générations à intervalles inégaux', 11, 't3', 'end'))
    o.append(T(80, 852, 'Données : courses rejouées du jeu, régime max · 1re mort = avant toute seconde chance', 11, 't3'))
    o.append(T(80, 874, 'Meneur noté de chaque génération ; gén. 1 : meilleur de la population (aucun meneur noté)', 11, 't3'))
    o.append('</svg>\n')
    return ''.join(o)


# =========================================================
# (2) expert-contre-g215.svg  (haltères, 12 paires)
# =========================================================
def expert_svg():
    X0, X1, VMAX = 300, 1440, 600.0
    def x(v): return X0 + v / VMAX * (X1 - X0)
    ROW0, RH = 292, 38
    rows = sorted(paires, key=lambda p: -p['ecart'])
    o = [entete("L'expert meurt plus tard sur 10 graines sur 12 — 1re mort, graine par graine",
                'Pour chacune des 12 graines, secondes avant la 1re mort : expert d1760aa670de (main de robot 3,2) contre le meneur de la génération 215 de l’élevage (main humaine). '
                f'Médianes : expert {fr(xs["mediane"])} s, gén. 215 {fr(gens[-1]["med"])} s. L’expert meurt plus tard sur 10 graines sur 12, pas sur 6000888 ni 6000925. '
                'Deux pilotes différents : l’écart ne vient pas de la main seule.')]
    o.append(T(80, 100, "L'EXPERT MEURT PLUS TARD SUR 10 GRAINES SUR 12", 28))
    o.append(T(80, 146, '1re mort (avant la seconde chance), graine par graine · mêmes 12 graines, régime max', 14, 't2'))
    ly = 196
    o.append(f'<circle cx="86" cy="{ly-6}" r="7" fill="{OR}"/>\n')
    o.append(T(104, ly, 'EXPERT · MAIN DE ROBOT', 14))
    o.append(f'<circle cx="452" cy="{ly-6}" r="7" fill="{CYAN}"/>\n')
    o.append(T(470, ly, 'GÉN. 215 · MAIN HUMAINE', 14))
    o.append(f'<line x1="1004" y1="{ly-14}" x2="1004" y2="{ly+4}" stroke="{TEXTE2}" stroke-width="2"/>\n')
    o.append(T(1022, ly, 'MÉDIANE, 12 GRAINES', 14))
    # grille verticale + axe
    ybot = ROW0 + RH * 11 + 26
    for v in range(0, 601, 100):
        xx = x(v)
        o.append(f'<line x1="{xx:.1f}" y1="{ROW0-26}" x2="{xx:.1f}" y2="{ybot}" stroke="{GRILLE}" stroke-width="{2 if v == 0 else 1}"/>\n')
        o.append(T(xx, ybot + 30, str(v), 14, 't2', 'middle'))
    o.append(T(X1, ybot + 58, 'SECONDES AVANT LA 1RE MORT', 12, 't3', 'end'))
    o.append(T(X0 - 24, ROW0 - 36, 'GRAINE', 11, 't3', 'end'))
    # medianes (traits verticaux)
    for v, c, lab, dy in ((gens[-1]['med'], CYAN, 'MÉDIANE ' + fr(gens[-1]['med']) + ' S', 0),
                          (xs['mediane'], OR, 'MÉDIANE ' + fr(xs['mediane']) + ' S', 0)):
        xx = x(v)
        o.append(f'<line x1="{xx:.1f}" y1="{ROW0-26}" x2="{xx:.1f}" y2="{ybot}" stroke="{c}" stroke-opacity="0.55" stroke-width="2"/>\n')
        o.append(f'<circle cx="{xx-112:.1f}" cy="{ROW0-41:.1f}" r="4" fill="{c}"/>\n')
        o.append(T(xx - 100, ROW0 - 36, lab, 12, '', 'start'))
    for i, p in enumerate(rows):
        yy = ROW0 + RH * i
        a, b = x(p['expert']), x(p['g215'])
        o.append(f'<g class="paire" data-graine="{p["graine"]}">\n')
        o.append(T(X0 - 24, yy + 6, str(p['graine']), 14, 't2', 'end'))
        o.append(f'<line x1="{min(a,b):.1f}" y1="{yy}" x2="{max(a,b):.1f}" y2="{yy}" stroke="{TRAIT}" stroke-width="2" stroke-linecap="round"/>\n')
        o.append(f'<circle class="mk" cx="{b:.1f}" cy="{yy}" r="7" fill="{CYAN}" stroke="{NUIT}" stroke-width="2"><title>Graine {p["graine"]} · gén. 215 : 1re mort à {fr(p["g215"])} s</title></circle>\n')
        o.append(f'<circle class="mk" cx="{a:.1f}" cy="{yy}" r="7" fill="{OR}" stroke="{NUIT}" stroke-width="2"><title>Graine {p["graine"]} · expert : 1re mort à {fr(p["expert"])} s</title></circle>\n')
        if p['expert'] <= p['g215']:
            o.append(T(max(a, b) + 22, yy + 5, 'ICI, LA GÉN. 215 TIENT PLUS', 11, 't2'))
        o.append('</g>\n')
    o.append(T(80, 830, 'Deux pilotes différents (autre cerveau, autre main, autre élevage) : l’écart ne vient pas de la main seule.', 11, 't2'))
    o.append(T(80, 852, 'Données : courses rejouées du jeu, mêmes 12 graines', 11, 't3'))
    o.append(T(80, 874, 'Les 12 courses sont exactes rejouées sans écran ; contrôle au navigateur fait sur la graine 6000481 seulement.', 11, 't3'))
    o.append('</svg>\n')
    return ''.join(o)


os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'evolution-1re-mort.svg'), 'w').write(evolution_svg())
open(os.path.join(OUT, 'expert-contre-g215.svg'), 'w').write(expert_svg())

# ---------- CSV ----------
with open(os.path.join(OUT, 'evolution-1re-mort-par-graine.csv'), 'w', newline='') as f:
    w = csv.writer(f)
    w.writerow(['generation', 'pilote', 'graine', 'premiere_mort_s', 'cause_premiere_mort', 'duree_totale_s', 'seconde_chance', 'distance_premiere_mort_m'])
    for g in gens:
        for p in sorted(g['pg'], key=lambda p: p['graine']):
            w.writerow([g['gen'], g['id'], p['graine'], p['premiere_mort_s'], p['cause_premiere_mort'], p['duree_s'], int(p['seconde_chance']), p['distance_premiere_mort_m']])
with open(os.path.join(OUT, 'evolution-1re-mort-resume.csv'), 'w', newline='') as f:
    w = csv.writer(f)
    w.writerow(['generation', 'pilote', 'courses', 'premiere_mort_mediane_s', 'premiere_mort_min_s', 'premiere_mort_max_s', 'seconde_chance_prise', 'duree_totale_mediane_s'])
    for g in gens:
        w.writerow([g['gen'], g['id'], len(g['pm']), g['med'], g['mn'], g['mx'], g['sc'], g['tot_med']])
with open(os.path.join(OUT, 'expert-contre-g215.csv'), 'w', newline='') as f:
    w = csv.writer(f)
    w.writerow(['graine', 'expert_premiere_mort_s', 'g215_premiere_mort_s', 'ecart_s', 'expert_plus_tard', 'expert_cause', 'g215_cause', 'expert_seconde_chance', 'g215_seconde_chance'])
    for p in paires:
        gr = p['graine']
        w.writerow([gr, p['expert'], p['g215'], p['ecart'], int(p['expert'] > p['g215']),
                    xpm[gr]['cause_premiere_mort'], g215[gr]['cause_premiere_mort'], int(xpm[gr]['seconde_chance']), int(g215[gr]['seconde_chance'])])

# ---------- chiffres-cles.json ----------
g1, g10, g215m = gens[0], gens[1], gens[-1]
rapport = g215m['med'] / g1['med']
cles = {
    'groupe': 'ml-graphiques',
    'recompte': 'chaque valeur recomptee depuis par_graine par src/fabrique.py, puis comparee aux stats du fichier source (assert)',
    'conventions': {
        'chemins': 'sources internes du projet (dossier de travail de la vidéo), non publiées ici',
        'ecriture': 'virgule decimale, comme la charte ; la mediane se dit toujours (« mediane, 12 graines »)',
    },
    'chiffres': [
        dict(id='expert-1re-mort-mediane', valeur=xs['mediane'], unite='s', a_ecrire='316,23 s (médiane, 12 graines)',
             etendue=[xs['min'], xs['max']], source=EXP + ' > generations[0].stats.premiere_mort_s',
             regle='Comparer seulement la 1re mort (conditions égales). Toujours « médiane, 12 graines ». Voir validation/casting-expert-12-VERDICT.md, règles 1 et 2.'),
        dict(id='g215-1re-mort-mediane', valeur=g215m['med'], unite='s', a_ecrire='193,48 s (médiane, 12 graines)',
             etendue=[g215m['mn'], g215m['mx']], source=EVO + ' > generations[gen 215].stats.premiere_mort_s',
             regle='Meneur de la génération 215 de l’élevage, main humaine. Toujours « médiane, 12 graines ».'),
        dict(id='expert-plus-tard-graines', valeur=len(plus_tard), sur=12, a_ecrire='10 graines sur 12',
             exceptions=pas, source=EXP + ' + ' + EVO + ' (par_graine, premiere_mort_s, graine par graine)',
             regle='Dire les exceptions si on détaille (6000888, 6000925). Jamais « grâce à la main » : expert et g215 sont deux pilotes différents (cerveau, main, élevage). validation/casting-expert-12-VERDICT.md, règle 4.'),
        dict(id='evolution-1re-mort-medianes', valeur={f'g{g["gen"]}': g['med'] for g in gens}, unite='s',
             etendues={f'g{g["gen"]}': [g['mn'], g['mx']] for g in gens},
             a_ecrire='98,08 · 68,88 · 148,17 · 159,55 · 193,48 s (médiane, 12 graines)',
             source=EVO + ' > generations[].stats.premiere_mort_s',
             regle='Montrer les 5 dans l’ordre, creux de la gén. 10 compris. Pas de courbe « qui monte à chaque génération » ni de phrase de progrès à chaque génération (validation/ch4-e2-et-c-v1-VERDICT.md, casting/evolution-12-graines.json > lecture). Gén. 1 = meilleur de la population (aucun meneur noté).'),
        dict(id='g215-contre-g1', valeur=round(rapport, 2), unite='fois', a_ecrire='la gén. 215 tient 2 fois plus longtemps que la gén. 1 (médiane, 12 graines)',
             calcul=f'{g215m["med"]} / {g1["med"]} = {rapport:.3f}', source=EVO,
             regle='« 2 fois » seulement arrondi d’un rapport de 1,97 ; accordé dans validation/ch4-e2-et-c-v1-VERDICT.md. Ne pas l’étendre aux générations intermédiaires.'),
        dict(id='g215-plus-tard-que-g1-graines', valeur=11, sur=12, a_ecrire='11 graines sur 12',
             source=EVO + ' > lecture.meme_graine (recompté : ' + str(sum(1 for gr in E['graines'] if g215[gr]['premiere_mort_s'] > {p['graine']: p for p in g1['pg']}[gr]['premiere_mort_s'])) + ' sur 12)',
             regle='Même graine, 1re mort. À citer avec le fait que gén. 10 ne bat gén. 1 que sur 5 graines sur 12.'),
        dict(id='seconde-chance-prise', valeur={'expert': sum(p['seconde_chance'] for p in xg['par_graine']), 'g215': g215m['sc']}, sur=12,
             a_ecrire='expert 12 fois sur 12 · gén. 215 5 fois sur 12', source=EXP + ' + ' + EVO + ' (par_graine.seconde_chance)',
             regle='C’est la raison pour laquelle on ne compare jamais le temps total. Tout temps total affiché porte « 1 SECONDE CHANCE PRISE ».'),
        dict(id='expert-total-median', valeur=xg['stats']['duree_s']['mediane'], unite='s', a_ecrire='493,65 s, 1 seconde chance prise (médiane, 12 graines)',
             etendue=[xg['stats']['duree_s']['min'], xg['stats']['duree_s']['max']], source=EXP + ' > generations[0].stats.duree_s',
             regle='À NE PAS comparer au total de g215 (202,4 s, seconde chance 5/12). Toujours avec « 1 SECONDE CHANCE PRISE ».'),
        dict(id='expert-6000481-cette-course', valeur=xpm[6000481]['duree_s'], unite='s', a_ecrire='774,3 s — CETTE COURSE',
             source=EXP + ' > par_graine[6000481]',
             regle='2e plus longue des 12 : ne représente jamais l’expert « en général » (validation/casting-expert-12-VERDICT.md, règle 3). Seule graine contrôlée exacte au navigateur.'),
        dict(id='expert-heures-de-calcul', valeur=302.0, unite='h', a_ecrire='302 h de calcul',
             source='dépôt du jeu : résumé de l’élevage de l’expert (dossier de données de la vidéo), tableau « la pépinière », ligne « heures de calcul » ; cité dans etat/ch6.md et accordé dans validation/ch6-partie1-v1-VERDICT.md',
             definition='somme des temps de chaque épreuve de la pépinière à main de robot (28 générations finies, 3 852 épreuves), au moment de la lecture — la pépinière tournait encore',
             regle='Rattaché à l’expert (d1760aa670de, sa propre pépinière), jamais à l’élevage de g215. Ce sont des heures de calcul cumulées, pas des heures d’horloge. Formulation accordée : « UNE AUTRE MAIN + 302 H D’ÉVOLUTION » (ch6-partie1-v1-VERDICT, correction 3). Comparaison : 29,9 h pour la pépinière à main humaine.'),
        dict(id='coffre-vie-moyenne', valeur={'main_humaine_c1f50ef15e62': 18.7, 'main_de_robot_d1760aa670de': 80.6}, unite='s',
             a_ecrire='18,7 s → 80,6 s (vie moyenne sur le coffre, graines jamais vues)',
             source='dépôt du jeu : résumé de l’élevage de l’expert, ligne « sur le coffre seul »',
             regle='Autre mesure (grotte au palier 30, 13 et 14 épreuves, fourchettes larges) : ne jamais la mêler aux chiffres des 12 graines. Deux pilotes différents ; « le gain de la seule main n’a pas été mesuré » (RESUME.md). Optionnel.'),
    ],
    'reserves': [
        'Les 12 courses de l’expert sont exactes rejouées sans écran (Node) ; une seule (6000481) est contrôlée exacte au navigateur (casting/expert-12-graines.json > note).',
        'L’expert a couru avec tmax 900 s, l’évolution avec tmax 600 s ; aucune 1re mort ne dépasse 567,5 s, la 1re mort n’est donc tronquée nulle part.',
        'Les générations 1, 10, 51, 100, 215 ne sont pas espacées régulièrement ; le graphique les montre en colonnes égales et le dit.',
    ],
    'police': {'nom': 'Press Start 2P', 'fichier': 'dépôt du jeu : assets/fonts/pressstart2p.woff2 (embarquée en base64 dans les SVG)',
               'licence': 'SIL Open Font License 1.1, Copyright 2012 The Press Start 2P Project Authors (texte : OFL.txt, copie de ios/cashcar/www/assets/fonts/OFL.txt du dépôt)'},
}
json.dump(cles, open(os.path.join(OUT, 'chiffres-cles.json'), 'w'), ensure_ascii=False, indent=1)
print('ok', [(g['gen'], g['med']) for g in gens], xs['mediane'], len(plus_tard), pas, round(rapport, 3))
