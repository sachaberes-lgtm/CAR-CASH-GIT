# ===== CH7 : LES PLANS DU CHAPITRE ENTIER, ÉCRITS PAR UN SEUL SCRIPT (6/12/2026, session chef : « prépare le chapitre entier en caméra seule ») =====
# La meute tout public en max (signal CASTING-meute-public-PRET : graine 6000740, route 0, rejeux contrôlés exacts), 15 pilotes à main humaine
# (g215-e8ad572c retirée : à moins de 2 m de g215-10df7b08 pendant 3 s, réserve du casting). Les instants viennent des trajectoires max
# ($VIDEO_LABO/casting/max/trajectoires/*-g6000740.json.gz) : rien n'est choisi sur un résultat, seulement sur ce que la course montre.
# Coupes au milieu de deux images ((n - 0,5) / 60 : jamais une image donnée au plan d'avant). Tournage : --labo $VIDEO_LABO/casting/max.
# usage : python3 outils/plans-chapitre.py   (écrit plans/ch7-*.json)
import json, os
ICI = os.path.dirname(os.path.abspath(__file__))
PLANS = os.path.join(ICI, '..', 'plans')
IPS = 60

MEUTE = ['temoin', 'main-lente', 'champion-ryzen', 'fleche-tenue', 'sans-suivi', 'machine-reaction', 'nitro-tenue',
         'g215-10df7b08', 'g215-b47721df', 'g215-1221f707', 'g215-048e2f9e', 'g215-fa755091', 'g215-c42ea34d',
         'g215-765b66b7', 'g215-4be9a7b6']
R = lambda n: n + '-g6000740'
COMMUN = {
    'ips': IPS,
    'sortie': {'largeur': 1920, 'hauteur': 1080, 'rendu': [3840, 2160], 'sousImages': 4, 'obturateur': 0.5},
    'voitures': [{'rejeu': R(n), 'nom': n} for n in MEUTE],
    'trainee': {'duree': 1.5, 'largeur': 0.25, 'eclat': 2.4},
    'ombres': {'carte': 4096, 'rayon': 120},
    'etalonnage': {'exposition': 1.0, 'contraste': 1.08, 'noir': 0.004, 'saturation': 1.08, 'vignette': 0.25, 'grain': 1.2},
    'priorite': 2,
}
coupe = lambda n: round((n - 0.5) / IPS, 5)   # coupe juste avant l'image n du plan
cles = lambda *K: {'cles': [[round(u, 4), v] for u, v in K]}


def lisse(x):
    return 0 if x <= 0 else 1 if x >= 1 else x * x * (3 - 2 * x)


def ecrire(nom, plan):
    p = dict(COMMUN)
    p.update(plan)
    p['nom'] = nom
    with open(os.path.join(PLANS, nom + '.json'), 'w') as f:
        json.dump(p, f, ensure_ascii=False, indent=1)
    print('écrit', nom, p['duree'], 's')


# ---- A + B1 (chapitre 0–900, 15 s) : un seul travelling latéral, sans coupe, course 23,5 → 38,5 s à × 1. La meute en tête de course (dix
# voitures sur ~300 m). Cible : g215-fa755091, au milieu de la meute ; la caméra est loin (90 m) pour la meute, s'approche à 14–16 m pour A6
# (chapitre 450–690 = course 31,0 → 35,0 : à 32,22–32,68 s elle frôle le bord de la route, lat 25,6 m, un coup de volant à gauche, et revient),
# puis recule (A7, B1). u = t / 15.
D = 15.0
u = lambda t: t / D
ecrire('ch7-AB1', {
    'note': "ch7 A + B1 (chapitre 0-900) : la meute tout public en max, un seul travelling lateral (course 23,5 -> 38,5 s), loin sur la meute, "
            "pres de g215-fa755091 pour A6 (son coup de volant au bord de la route a 32,45 s de course), puis il recule. Plans ecrits par "
            "outils/plans-chapitre.py.",
    'duree': D, 'hote': R('temoin'),
    'temps': [{'a': 0, 'course': 23.5}, {'a': D, 'course': 23.5 + D}],
    'plans': [{'de': 0, 'a': D, 'camera': 'travelling', 'cible': R('g215-fa755091'),
               'cote': cles((0, 90), (u(7.0), 70), (u(8.4), 16), (u(10.8), 14), (u(12.2), 60), (1, 110)),
               'hauteur': cles((0, 12), (u(7.0), 9), (u(8.4), 2.5), (u(10.8), 2.5), (u(12.2), 8), (1, 14)),
               'avance': cles((0, -20), (u(7.0), -10), (u(8.4), -3), (u(10.8), -2), (u(12.2), -15), (1, -25)),
               'vise': 0, 'fov': cles((0, 42), (u(8.4), 40), (u(10.8), 40), (1, 42)),
               'montrees': [R('g215-fa755091')], 'sujets': [R('g215-fa755091')]}],
    'cadre': {'figurants': 'libres', 'taille': {'sujet': 90, 'autres': 0}, 'exige': ['camera', 'croix', 'bord']},
})

# ---- B2 (chapitre 900–1050, 2,5 s) : le saut raté. main-lente quitte la route (14,3 s, lat 68 m), monte à 50 m au-dessus de la route
# (16,0 s, nitro), puis tombe dans le vide : -95 m à 18,0 s, morte (« vide ») à 20,97 s. Course 15,6 → 18,1 s à × 1. Caméra drone derrière
# elle, côté route ; elle garde à peu près son altitude au-dessus de la route pendant que la voiture tombe (hauteur = 60 m - h de la voiture).
D = 2.5
ecrire('ch7-B2', {
    'note': "ch7 B2 (chapitre 900-1050) : le saut rate, main-lente tombe dans le vide (course 15,6 -> 18,1 s ; morte a 20,97 s, cause vide). "
            "Drone derriere elle, qui reste haut pendant qu'elle tombe.",
    'duree': D, 'hote': R('main-lente'),
    'temps': [{'a': 0, 'course': 15.6}, {'a': D, 'course': 15.6 + D}],
    'plans': [{'de': 0, 'a': D, 'camera': 'drone', 'cible': R('main-lente'), 'plat': True,
               'hauteur': cles((0, 14), (0.16, 12), (0.36, 30), (0.56, 62), (0.76, 92), (1, 115)),
               'recul': cles((0, 24), (0.5, 30), (1, 42)), 'cote': cles((0, -10), (1, -16)), 'vise': 6,
               'fov': 50, 'montrees': [R('main-lente')], 'sujets': [R('main-lente')]}],
    'cadre': {'figurants': 'libres', 'taille': {'sujet': 60, 'autres': 0}, 'exige': ['camera', 'bord']},
})

# ---- B3 à B5 (chapitre 1050–1350, 5 s) : le rattrapage. sans-suivi revient d'un vol hors de la route (lat -62 m à 21,5 s), se pose au bord
# (22,48 s, lat -24,6 m pour un bord à 28 m, de 405 à 270 km/h), redresse (lat -6,5 m à 23,5 s) et rallume la nitro (23,28 s). Temps : × 1,
# rampe vers × 0,2 (images 0-50), × 0,2 jusqu'à 200, rampe vers × 1 (200-240), × 1 ; la pose (22,48 s) tombe à l'image ~125 du plan.
N = 300
v = []
for k in range(N):
    if k < 50: v.append(1 - 0.8 * lisse(k / 50))
    elif k < 200: v.append(0.2)
    elif k < 240: v.append(0.2 + 0.8 * lisse((k - 200) / 40))
    else: v.append(1.0)
dep = 22.48 - sum(v[:125]) / IPS
ecrire('ch7-B3B5', {
    'note': "ch7 B3-B5 (chapitre 1050-1350) : sans-suivi se rattrape, pose au bord de la route a 22,48 s au ralenti x 0,2, redresse, nitro "
            "(23,28 s). Travelling de trois quarts avant cote route pendant le ralenti, puis drone qui recule derriere elle.",
    'duree': N / IPS, 'hote': R('sans-suivi'),
    'temps': {'depart': round(dep, 4), 'vitesses': [round(x, 5) for x in v]},
    'plans': [{'de': 0, 'a': coupe(240), 'camera': 'travelling', 'cible': R('sans-suivi'),
               'cote': cles((0, 16), (1, 11)), 'hauteur': cles((0, 3), (1, 1.6)), 'avance': cles((0, 10), (1, 4)),
               'vise': 0, 'fov': 38, 'obturateur': 0.3, 'montrees': [R('sans-suivi')], 'sujets': [R('sans-suivi')]},
              {'de': coupe(240), 'a': N / IPS, 'camera': 'drone', 'cible': R('sans-suivi'),
               'hauteur': [2.6, 6], 'recul': [9, 22], 'cote': 0, 'vise': 8, 'fov': 52,
               'montrees': [R('sans-suivi')], 'sujets': [R('sans-suivi')]}],
    'cadre': {'figurants': 'libres', 'taille': {'sujet': 120, 'autres': 0}, 'exige': ['camera', 'croix', 'bord', 'flou']},
})
