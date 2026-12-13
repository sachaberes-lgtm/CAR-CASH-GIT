# Consigne : relecture adverse de l'épreuve corrigée « un niveau par palier moteur »

(28/11/2026 au soir, session principale. Agent sans écran, payé sur la clé d'API. À lancer APRÈS l'agent « niveaux-par-palier ».)

Lis d'abord `ml/ecurie/consignes-agents/niveaux-par-palier.md` (la consigne de l'auteur, avec ses règles strictes : elles valent pour toi), puis
son dossier `ml/ecurie/etude/niveaux-par-palier/`. Si le dossier n'existe pas ou n'a pas de `LISEZ-MOI.md`, dis-le en une ligne et arrête-toi.

**Ton rôle : réfuter.** Pars du principe que c'est faux tant que tu n'as pas refait le compte toi-même, avec ton propre script
(`ml/ecurie/etude/niveaux-par-palier/relecteur/`).

1. La prédiction (`prediction.md`) a-t-elle été écrite avant les courses ? Les seuils des témoins y sont-ils ?
2. L'horloge : part-elle vraiment quand le palier est « installé » ? Vérifie la définition dans le code du jeu et dans les journaux bruts, course
   par course : vitesse à l'instant du départ de l'horloge, palier de la route, moteur relu. Cherche les courses où l'horloge ne part jamais et ce
   que l'analyse en fait (les jeter fausserait tout : une course morte pendant la montée en vitesse est un résultat).
3. Les deux témoins (palier 7, et le grand saut vers le palier 10) : refais les chiffres ; dis quelle différence chacun est capable de voir.
4. La référence humaine (§ D de la consigne) : refais le compte des morts par minute de Sacha par tranche de paliers ; vérifie quelles parties sont
   à lui, le traitement des secondes chances, et que le temps passé à un palier est bien compté d'après les pièces.
5. `jouer.js --lot` et `analyser.js` : lis-les. Le lot est-il prêt (une course à la fois, reprise, graines neuves 7000000 + 43 × i, aucune écriture
   hors du dossier) ? L'analyse marche-t-elle sur un lot incomplet ? Tu peux jouer au plus 4 courses, une à la fois, pour un doute précis.
6. `git status --short` : rien ne doit être touché hors du dossier (ignore `ml/ecurie/etude/echelle-de-bots/handicap-essai/`,
   `ml/evolution/banc/vagues/`, `ml/bot/results/` et `ml/labo/journal/depenses.jsonl`, qui appartiennent à d'autres travaux).
7. Corrige dans `LISEZ-MOI.md` les chiffres faux et les phrases trop fortes (marque-les « relecture »), et écris `relecture.md`.

Aucun commit. Ton rapport final à Sacha : dix lignes au plus, en français simple : les témoins tiennent-ils, l'horloge est-elle juste, la référence
humaine, ce qui tombe, et si le lot peut être lancé tel quel.
