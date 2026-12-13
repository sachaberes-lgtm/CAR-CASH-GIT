# VÉRIF TOUTES CARTES — tâche 17 (2026-12-13, Ryzen, branche `verif-toutes-cartes`, partie d'`origin/optimisation-ultime` e64c48a0c, v1740)

Banc : `outils/banc-course/verif-cartes.cjs` (nouveau) — Chrome headless format iPhone (`?tel=1&simu=1`, 390×844, tactile, UA iPhone), **muet** (`--mute-audio`, sauvegarde `sfx/mus/vox:false`, vérifié à chaque chargement).
Par carte : `dbgClassique(carte,météo)` → `dbgJouer()` → pilote `dbgAuto(1,0,{nit:0})`, puis toutes les ~10 s : i/s mesurés par `requestAnimationFrame` sur 4 s (+ pire image), une photo (luminance moyenne, % de pixels noirs, écart avec la photo précédente = image figée ?), état `dbgState()`. À la fin : `localStorage.cashcarErr` (vidé avant chaque course), exceptions JS et `console.error/warn` de la page.

⚠ **Les i/s sont BRUITÉS** : le PC est saturé par l'évolution des bots (`CASH-CAR-evolution`) et six sessions se partagent un seul verrou de banc Chrome. Chrome headless + ANGLE d3d11 : les i/s ne disent rien d'un iPhone, seulement « ça tourne / ça s'effondre ».

## Résultats : RIEN N'A ÉTÉ VU (le banc n'a jamais pu tourner)

**Aucune course n'a été jouée.** De 23:14 à 23:32, le verrou commun `C:\code\verrou-banc-chrome` n'a jamais été libre plus de quelques secondes :
pris par `opti-gels` (23:11), puis `verif-interrupteurs` à 23:15, 23:18, 23:22 et 23:25, puis `bots-photos-habit` (23:29). Le banc réessaie toutes les 20 s, comme le veut la règle ;
les autres sessions le reprennent à la seconde où il est rendu. Au bout de 25 minutes, je l'ai arrêté sans avoir lancé Chrome. Je n'ai touché au verrou d'aucune autre session.

Donc **rien de vérifié** sur : les 7 cartes (nuages, ville, jade, grotte, canyon, espace, crypto), aucune de leurs météos, banquise/dunes, le garage, la boutique, les missions,
l'écran de fin, le Survivant à 8. Je n'ai relevé aucune erreur JS, image noire ou figée, ni aucun i/s anormal, parce que rien n'a tourné. Ce n'est pas un feu vert.

## Pour la refaire (prête à lancer, ~12 min sous le verrou)

```
node outils/banc-course/verif-cartes.cjs --http 18403 --cdp 18404 --prof <profil Chrome gardé> --out <dossier> --menus 1 --fin 1 --lot 3 --duree 60 \
  --cartes nuages:matin,ville:nuit,jade:midi,grotte:nuit,canyon:soir,espace:soir,crypto:matin
```
- Le banc prend le verrou lui-même (`qui.txt` = `verif-toutes-cartes`) et le rend toutes les `--lot` courses (garder `--lot 3` au plus : 5 min max sous verrou). Il vise `about:blank` entre deux prises.
- Sortie : `bilan.json` (un objet par carte : `ips` = « i/s / pire image ms » toutes les ~10 s, `photos` = luminance, % noirs, `bouge` (≈0 = image figée), `cashcarErr`, `err`, `con`) + une photo PNG par mesure.
- Météos en plus : ajouter `nuages:nuit,nuages:orage,ville:orage,jade:orage,grotte:glace,canyon:nuit,…` (liste dans `code/maps/niveaux.js` `SF_CARTES`).
- **Le script n'a pas tourné une seule fois** : il peut encore avoir un défaut (sélecteurs des boutons GARAGE / BOUTIQUE / MISSIONS devinés par leur texte, `kmh` dans `dbgState`, champ `SF.cur`). Lire le premier objet du bilan avant de faire confiance au reste.
- Survivant à 8 (non fait) : `PORT=18410 JOURNAL=0 node serveur-multi/serveur.cjs` puis
  `node outils/multi/banc-tel-survivant.cjs --orient=portrait --port=18410 --cdp=18411 --plus=dev=1&essai=1&palier=1&carte=nuages&bots=7` (ce banc-là ne prend PAS le verrou lui-même : le prendre à la main).

## À régler côté organisation (pour la session principale)
Six sessions pour un seul verrou, sans file d'attente : celle qui réessaie le plus vite gagne toujours, et une vérification à 30 minutes peut finir sans avoir lancé Chrome une seule fois.
Il faudrait soit une file (un numéro de passage), soit faire passer les bancs l'un après l'autre.
