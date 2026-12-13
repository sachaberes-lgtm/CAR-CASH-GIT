# Vérification finale : la grille de départ du Survivant (13/12/2026, 23 h 40)

Correction vérifiée : `code/multi/multi-coeur.js` l. 576, `(A.vivant===false||(MUO_HORS&&A.tampon.length>0))` — une rivale vivante ne sort de la scène que si elle a déjà reçu des états dans la course.

Banc : `outils/multi/banc-grille-depart.cjs` (copie de `banc-restes-multi.cjs`), Chrome sans fenêtre et muet, 390×844, `?tel=1&bots=7&carte=nuages&palier=1`, Survivant à 8, serveur local port 9411, sous le verrou. index.html vérifié d'accord avec les morceaux (`--verifier`).
Compte : rivales dans la scène = enfants de la scène portant `userData.cleVraie` (les `A.maille` de `multi/multi-depart.js`), comparé à `dbgMulti().autres`.

## Résultat : VERT

| Point | Mesure | Verdict |
|---|---|---|
| Décompte, ~3 s après le début | 7 rivales sur 7 dans la scène à 3,0 s, et à chaque relevé (toutes les ~0,3 s) de 0,1 s à 11,1 s, fin du décompte | ✅ (avant la correction : vidée à 1,5 s) |
| Course, 20 s (pilote auto, vol) | 7/7 dans la scène, 0 erreur JS | ✅ |
| Après la course | j4 éliminée (`vivant:false`) : la scène passe de 7 à 6 rivales en ~1 s ; à la phase `fin`, 0 (nettoyage) | ✅ |

Erreurs JS sur toute la partie : 0.

Relevés bruts (extraits) :
```
{"ph":"decompte","scene":7,"autres":7,"vivants":7,"t":"3.0"}
{"ph":"decompte","scene":7,"autres":7,"vivants":7,"t":"11.1"}
{"ph":"course","scene":7,"autres":7,"vivants":7,"t":"course+20"}
ERREURS PENDANT 20 s 0 []
{"ph":"course","fini":true,"scene":7,"vivants":6,"morts":1,"t":"fin?20"}
{"ph":"course","fini":true,"scene":6,"vivants":6,"morts":1,"t":"apres+1"}
{"ph":"fin","scene":0,"vivants":6,"morts":1,"t":"apres+3"}
```
Une seule passe (pas de répétition faute de temps).
