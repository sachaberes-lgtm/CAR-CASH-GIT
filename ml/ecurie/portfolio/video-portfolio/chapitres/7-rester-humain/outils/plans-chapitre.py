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


# ---- A + B1 (chapitre 0–900, 15 s) : la meute en tête de course (dix voitures sur ~300 m), course 23,5 → 38,5 s à × 1. Verdict de la session
# chef (6/12 ~12 h 45) : le travelling se DÉCOUPE, pas de plan de 15 s. Quatre plans, coupes au milieu d'une image, l'axe change à chaque coupe :
#   P1 0–300 (A1–A3) : travelling latéral loin sur la meute, côté droit ;
#   P2 300–450 (A4–A5, coupe sur l'accord de 300) : drone devant la meute, haut, de trois quarts : elle vient vers nous ;
#   P3 450–690 (A6) : près de g215-fa755091 (à 32,22–32,68 s de course, elle frôle le bord, lat 25,6 m, coup de volant à gauche, revient) ;
#   P4 690–900 (A7–B1) : drone derrière la meute, qui recule et monte.
D = 15.0
FA = R('g215-fa755091')
ecrire('ch7-AB1', {
    'note': "ch7 A + B1 (chapitre 0-900) : la meute tout public en max, course 23,5 -> 38,5 s, en quatre plans (travelling lateral loin, drone "
            "devant, pres de g215-fa755091 pour son coup de volant au bord de la route a 32,45 s, drone derriere qui recule). outils/plans-chapitre.py.",
    'duree': D, 'hote': R('temoin'),
    'temps': [{'a': 0, 'course': 23.5}, {'a': D, 'course': 23.5 + D}],
    'plans': [{'de': 0, 'a': coupe(300), 'camera': 'travelling', 'cible': FA, 'cote': [80, 64], 'hauteur': [11, 8],
               'avance': [-24, -12], 'vise': 0, 'fov': 42, 'montrees': [FA]},
              {'de': coupe(300), 'a': coupe(450), 'camera': 'drone', 'cible': FA, 'plat': True, 'hauteur': [16, 12],
               'recul': [-46, -38], 'cote': [-26, -22], 'vise': 0, 'fov': 46, 'montrees': [FA]},
              {'de': coupe(450), 'a': coupe(690), 'camera': 'travelling', 'cible': FA, 'cote': [17, 13], 'hauteur': [2.8, 2.2],
               'avance': [-5, -2], 'vise': 0, 'fov': 40, 'montrees': [FA], 'sujets': [FA]},
              {'de': coupe(690), 'a': D, 'camera': 'drone', 'cible': FA, 'plat': True, 'hauteur': [5, 20], 'recul': [14, 48],
               'cote': [-6, -10], 'vise': 20, 'fov': 50, 'montrees': [FA]}],
    'cadre': {'figurants': 'libres', 'taille': {'sujet': 120, 'autres': 0}, 'exige': ['camera', 'croix', 'bord']},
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

# ---- E (chapitre 1 808–3 000, 19,87 s) : D est RETIRÉ (session chef, 6/12 ~12 h 45 : option 2) ; ses 4 s vont à du vrai jeu, la montée.
# E1 (1 808–1 878) : g215-c42ea34d en l'air, touche la route à 16,08 s de course SUR le temps fort de 1 838, dérape (16,18 s) et braque à fond
# jusqu'à 16,78 s : travelling de trois quarts avant, "haut": "caisse", caisse ≥ 200 px. Coupe 0,67 s après le contact (au milieu d'une image).
# E2 (1 878–3 000) : drone sur le groupe de tête (la meute, ~500 m devant c42ea34d), bas jusqu'à 2 150, puis la montée de l'essai accordé,
# calée sur les mêmes images du chapitre (79 m à 2 300, 120 m à 2 390, 765 m à l'ACCORD 2 570, 850 m à 2 900), sans roulis, fov 48 au bout.
# La pose longue et le logo sont posés par la page essai-fin/ (de=1808). Course 15,58 → 35,45 s à × 1.
D = 1192 / IPS
C4 = R('g215-c42ea34d')
t = lambda img: (img - 1808) / IPS
c1 = coupe(70)
ue = lambda img: (t(img) - c1) / (D - c1)
K = lambda *P: cles(*[(ue(i), x) for i, x in P])
ecrire('ch7-E', {
    'note': "ch7 E (chapitre 1808-3000) : D retire (option 2 de la session chef). E1 : g215-c42ea34d touche la route a 16,08 s sur le temps "
            "fort de 1838, derape ; E2 : drone bas sur la meute, puis la montee a 850 m sans roulis (cles de l'essai v3 accorde, memes images "
            "du chapitre). outils/plans-chapitre.py.",
    'duree': round(D, 5), 'hote': R('temoin'),
    'temps': [{'a': 0, 'course': 15.58}, {'a': round(D, 5), 'course': round(15.58 + D, 5)}],
    'plans': [{'de': 0, 'a': c1, 'camera': 'travelling', 'cible': C4, 'haut': 'caisse', 'cote': [12, 10], 'hauteur': [1.6, 1.4],
               'avance': [12, 7], 'vise': 0, 'fov': 40, 'montrees': [C4], 'sujets': [C4]},
              {'de': c1, 'a': round(D, 5), 'camera': 'drone', 'cible': 'groupe', 'plat': True,
               'hauteur': K((1878, 6), (2150, 10), (2300, 79), (2390, 120), (2570, 765), (2900, 850), (3000, 860)),
               'recul': K((1878, 18), (2150, 22), (2300, 30), (2390, 40), (2570, 298), (2900, 350), (3000, 356)),
               'vise': K((1878, 30), (2150, 40), (2300, 60), (2390, 70), (2570, 652), (2900, 750), (3000, 760)),
               'cote': K((1878, 0), (2300, 0), (2390, 0), (2570, 490), (2900, 700), (3000, 712)),
               'fov': K((1878, 52), (2390, 52), (2570, 50), (2900, 48), (3000, 48))}],
    'cadre': {'figurants': 'libres', 'taille': {'sujet': 200, 'autres': 0}, 'exige': ['camera', 'croix', 'bord', 'flou']},
})
