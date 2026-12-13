# Vol voulu ou chute mortelle dans `e[10]` (13/12, 23 h 50, session note-vol-chute — lecture seule)

## 1. Chez l'envoyeur, ce qui sépare un vol d'une chute perdue
- `mode==='fall'` couvre les deux (posé par `portail-passage.js:269`, `fallT=0` au décollage).
- **Le signal qui existe déjà : `MIR.t`** (`code/gameplay/pouvoirs-grisants.js:68-72`, `mirTick`, appelé dans la branche 'fall').
  `perdu = !LM.vu && fallT>.4 && (fallVel.y<-4 && fallPos.y<lastNearY-10)` (ou, en vol qui suit la route `VOLR.on`,
  10 m sous la dalle survolée en tombant vers son dessous). `MIR.t` = secondes « perdu d'avance », lissé (redescend 2× plus vite).
  `LM.vu` = le viseur voit une pose possible. C'est exactement « une chute qui va finir en mort ».
- Autres repères vus, moins bons : `fallT` (durée du vol, ne juge rien), `wingT` (ailes sorties, visuel, `boucle-6-hud.js:205`).
- Non vérifié faute de temps : l'instant précis où la mort est déclarée (cherche `die(`/`perdu` dans la branche 'fall') ; `MIR.t>0` la précède.

## 2. Lecteurs de `e[10]`
Client :
- `code/multi/multi-chocs.js:102` et `:131` : `if(... || e[10]) continue;` (en l'air = pas de choc) — vérité seule, 2 marche.
- `code/multi/multi-coeur.js:517` : `!e[10]&&!P.e[10]` (saut au sol) — vérité, 2 marche.
- `code/multi/multi-coeur.js:524` et `:527` : `cap = MUO_PSUR&&e[10] ? MULTI.PROLONGE_CHUTE : 0` — **c'est ici qu'il faut distinguer**.
- `code/multi/multi-coeur.js:546` : `if(!e[10])` — vérité, 2 marche.
- `code/multi/multi-trainees.js:163` : `vol = e[10]===1` — **égalité stricte** : avec 2, les ailes rentreraient pendant la chute perdue.
  À changer en `e[10]>=1` (ou `!!e[10]`) si on veut garder les ailes sorties en chute.
Serveur (`serveur-multi/bots.cjs`) :
- `:184` et `:243` : recopie `a[10]`/`b[10]` (pose la plus proche) dans les bots enregistrés — passe 2 tel quel, rien à changer.
- Aucun autre lecteur trouvé côté serveur (grep `[10]` sur `serveur-multi/`).

## 3. Plus petit changement compatible
Envoi (`multi-coeur.js:461` et la ligne du `return` qui suit) :
`mode==='fall' ? (MIR.t>0 ? 2 : 1) : 0`   (seuil à régler, ex. `MIR.t>.15` pour éviter le clignotement)
Lecture (`multi-coeur.js:524` et `:527`) : `cap = MUO_PSUR&&e[10]===2 ? MULTI.PROLONGE_CHUTE : 0`
→ le vol (1) retrouve les 300 ms de prolongation, la chute perdue (2) s'arrête net comme le veut `presentsur`.
Traînées (`multi-trainees.js:163`) : `e[10]===1` → `e[10]>=1`.
Compatibilité : un ancien client qui reçoit 2 le lit vrai partout sauf les traînées (ailes rentrées en chute perdue, sans gravité) ;
un nouveau client qui reçoit 1 d'un ancien le prolonge 300 ms (comportement d'avant presentsur). Enregistrements de bots : 1 = vol, inchangé.
⚠ `MIR` est déclaré dans `gameplay/` : il est visible dans `multi/` (une seule IIFE), à vérifier qu'il est bien défini avant le premier envoi.
