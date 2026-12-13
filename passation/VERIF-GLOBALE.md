# Vérification globale avant le build « optimisation ultime » (13/12/2026, 23 h 15 – 23 h 40, Ryzen, session verif-globale-avant)

Comparé : `origin/optimisation-ultime` **f08ad4a2d (v1740)** (la branche a avancé pendant la tâche : + opti-restes-multi, + app-prete.sh)
contre `origin/main` **de866fec1 (v1739)**, dans un dossier jetable, même machine, mêmes réglages, les deux séries lancées EN MÊME TEMPS.
⚠ PC saturé (évolution des bots + 6 sessions) : tout ce qui dépend du temps est bruité, les deux côtés subissent la même charge.
Lecture et tests seulement : rien corrigé.

## 1. Tests du multi (`serveur-multi/tests/*.cjs`, `node <test>`, sans option)

| test | optimisation-ultime | main | remarque |
|---|---|---|---|
| bots-traces | ❌ 16/17 (p95 4,91 m > 1,5 m) | ❌ interrompu (pas de « fin » en 15 s, 11/11 avant) | p95 : déjà connu ouvert. Main n'a pas le correctif de fin du test (e64c48a0c). Relances : voir plus bas |
| charge | ✅ | ✅ | |
| chocs-reels | ✅ | ✅ | (connu intermittent : 1 seule passe ici) |
| chocs | ✅ | ✅ | |
| client-reel | — | — | PAS un test : l'enfant lancé par `clients-reels` (plante sans argument, `client-reel.cjs:16`). À ignorer |
| clients-reels | ✅ 13/13 | ❌ 9/13 (roulent, poses 13–16/s, M22, mort annoncée < 300 ms) | main sans le correctif e64c48a0c ; le reste = charge du PC |
| contrat | ✅ | ✅ | |
| couperet | ✅ | ✅ | |
| depart-nitro | ✅ | ✅ | |
| durcir | ✅ | ✅ | |
| lien-muet | ✅ | ✅ | |
| matchmaking | ✅ | ✅ | |
| portail-bots | ✅ | ✅ | |
| pouvoirs-reels | ✅ 12/12 | ❌ 11/12 (GRENADE : B poussé de 0,25 m) | test périmé corrigé par e64c48a0c, absent de main |
| pouvoirs | ✅ | ✅ | |
| publiques | ✅ | ✅ | |
| qr | ✅ | ✅ | |
| regles | ✅ | ✅ | |
| relais | ✅ | ✅ | |
| reprise | ✅ | ✅ | |
| tunnel | — | — | code 2 : demande `--adresse https://….trycloudflare.com` (test manuel, hors banc) |

**Bilan : sur la branche réunie, AUCUNE régression face à main.** Le seul rouge est `bots-traces` p95 (déjà connu, présent sur main aussi
d'après la passation ; ici main s'arrête avant d'y arriver). La branche réunie est plus verte que main (les 3 tests réparés par `tests-multi-rouges`).

**Relance de `bots-traces` (les deux côtés en même temps, 23 h 26)** : optimisation-ultime 16/17 (p95 2,16 m, médiane 0,39 m) ;
main 16/17 (p95 2,07 m, médiane 0,42 m ; deux bots à max 102 m et 74 m). → **même rouge des deux côtés, pas une régression** :
le p95 > 1,5 m vient de la charge du PC (ouvert, cf. passation tests-multi-rouges). Sur main la fin passe cette fois (l'interruption était du hasard).

## 2. Bancs Chrome du multi (`outils/multi/banc-tel-survivant.cjs`, `outils/multi/banc-deux-joueurs.cjs`)

**NON FAITS.** Le verrou commun `C:\code\verrou-banc-chrome` a été tenu presque sans arrêt par `verif-interrupteurs` (23 h 15 → 23 h 25, repris à 23 h 25) ;
les 30 minutes ne laissaient pas la place. À refaire (serveur : `PORT=<p> JOURNAL=0 node serveur-multi/serveur.cjs`, puis `--port=<p> --cdp=<c>`).

## 3. Banc solo Chrome `?tel=1` (nuages, canyon, jade), sans son

**NON FAIT.** Même cause : le verrou Chrome a été pris par `verif-interrupteurs` puis `bots-photos-habit` pendant toute la fenêtre
(mon attente, 23 h 19 → 23 h 31, ne l'a jamais obtenu). Aucune mesure i/s, appels de dessin, trous > 50 ms, erreurs JS.
Le banc prêt à relancer est copié dans le dossier des notes des sessions (`verif-globale-solo.cjs`) : `node verif-globale-solo.cjs <port serveur> <cdp> <tag> nuages,canyon,jade`,
serveur `node outils/banc-maps/serveur.cjs <port> <dossier>` ; il écrit une ligne JSON par carte (ips, p95ms, maxms, trous50, appels, erreurs).

Banc : script jetable (393×852, DPR 3, tactile, `?tel=1&intro=ancien&attente=0&prebati=0`, sauvegarde `sfx/mus/vox:false`, `--mute-audio`, headless),
pilote auto 5 s puis 20 s de mesure (intervalles de `requestAnimationFrame`) ; appels de dessin = `dbgAppels(1).appels` (un rendu direct, sans le composer) toutes les 5 s.

## Ce qui n'a pas été vu
- TOUT le côté Chrome : banc solo `?tel=1` ET les deux bancs Chrome du multi (verrou occupé par d'autres sessions) ;
- chaque test qui passe n'a été lancé qu'une fois (pas de 3 passes des tests intermittents) ;
- `tunnel` (demande un vrai tunnel cloudflare).
