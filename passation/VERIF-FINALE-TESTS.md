# Vérification finale des tests multi (13/12/2026, 23 h 38 – 23 h 43)

Branche `verif-tests-multi` = copie exacte d'`optimisation-ultime` (HEAD e5651e6a0). Aucun changement dans le jeu.
Lancés sous Node (`NODE_PATH=…/multi-mobile/serveur-multi/node_modules`), serveur sur port libre (port 0).

## Résultat : VERT (chaque test lancé seul)

| Test | Résultat | Chiffres clés |
|---|---|---|
| `pouvoirs-reels.cjs` | **VERT 12/12**, sortie 0 | fruits semés identiques, durian/mûre/ananas/grenade/pastèque OK |
| `clients-reels.cjs --clients 3` | **VERT 13/13**, sortie 0 | même piste chez les 3 (dont 1 tél.) ; poses 15,1/s (visé 15) ; écart affiché↔vrai moy. 0,35 m, p95 0,78 m ; M22 médiane 0,26 m (418 pts) ; plus long gel 1,0 s ; mort éliminée en ~3,1 s (délai 3 s) |
| `bots-traces.cjs` | **VERT 17/17**, sortie 0 | route enregistrée choisie, piste = empreinte de l'enregistrement ; écart caisse↔trace médiane 0,01 m, p95 0,15 m, max 1,1 m |

## À savoir : premier passage ROUGE, dû à la machine
Un premier passage avec les TROIS tests en même temps a donné 10/12, 10/13 et 15/17 :
la machine saturée gelait les clients (un gel de 20,7 s ; poses 6,7/s au lieu de 15 ; caisses à 9 m/s).
Les contrôles ratés étaient de cadence et de timing (grenade 1,29 m au lieu de ≥1,5 m, durian encore actif à 3 s,
poses/s, M22, écart des bots p95 65 m, mort des bots annoncée 0,2–0,8 s en retard).
Relancés un par un, comme le recommande l'en-tête de `clients-reels.cjs` : tout vert. Ne pas lancer ces tests en parallèle.

Bruit dans stderr de pouvoirs-reels (déjà présent, sans effet sur les contrôles) :
`preambule: document.write is not a function` · `hub : accueil TypeError: undefined is not iterable`.
