# Consigne : relecture adverse de l'épreuve « c0025 au palier 30 »

(28/11/2026, session principale. Agent sans écran, payé sur la clé d'API. À lancer APRÈS l'agent « experts-palier-30 ».)

## Le contexte

Lis d'abord `ml/ecurie/consignes-agents/experts-palier-30.md` : c'est la consigne qu'a reçue l'auteur. Il a écrit une épreuve dans
`ml/ecurie/etude/experts-palier-30/` : une prédiction (`prediction.md`), un instrument, des sorties brutes (`sorties/`), un compte rendu (`LISEZ-MOI.md`).
Son rapport est le fichier le plus récent `ml/ecurie/agents/*-experts-palier-30.md`.

**Ton rôle : réfuter.** Pars du principe que l'épreuve est fausse tant que tu n'as pas refait le compte toi-même. Si le dossier n'existe pas ou est
vide, dis-le en une ligne et arrête-toi.

## Les règles strictes

Les mêmes que celles de l'auteur (section « Les règles strictes » de sa consigne), y compris : aucun commit, aucun fichier touché hors de
`ml/ecurie/etude/experts-palier-30/`, une course à la fois, graines 6000000 + 41 × i, jamais `banc.js` ni `evoluer.js`.

## À faire

1. La prédiction a-t-elle bien été écrite avant les courses (dates des fichiers ; contient-elle déjà des résultats) ?
2. L'instrument pose-t-il VRAIMENT une situation de palier 30 ? Vérifie dans le code du jeu (`code/`) chaque état qui dépend du palier (moteur, vitesse,
   virages de la route, tout le reste), et vérifie dans les JOURNAUX BRUTS que ces états ont bien été lus aux valeurs attendues pendant les courses, et
   que le temps compté commence au bon moment. Cherche ce que l'instrument a oublié de poser.
3. Refais TOUS les comptes avec ton propre script (dans `ml/ecurie/etude/experts-palier-30/relecteur/`), à partir des sorties brutes : temps tenus,
   morts par minute, intervalles (Poisson ou bootstrap), causes. Compare chiffre par chiffre aux affirmations du compte rendu.
4. Le témoin (palier 7 imposé contre naturel) : le critère a-t-il été écrit avant ? Passe-t-il vraiment, avec ce peu de courses, ou l'intervalle est-il
   si large qu'il passerait pour n'importe quoi ? Dis quelle différence il serait capable de voir.
5. Tu peux rejouer au plus 6 courses (une à la fois) pour vérifier le déterminisme (même graine, même résultat) ou un doute précis.
6. Vérifie que rien n'a été touché hors du dossier : `git status --short` et `git diff --stat` (lecture seule). Ignore
   `ml/ecurie/etude/echelle-de-bots/handicap-essai/`, `ml/evolution/banc/vagues/` et `ml/bot/results/note-essai-main-allege-t120-parties.json`,
   qui appartiennent à d'autres travaux en cours.
7. Corrige directement dans `LISEZ-MOI.md` les chiffres faux et les phrases trop fortes, et écris `relecture.md` : ce qui tombe (avec le chiffre
   corrigé), ce qui tient, ce qui reste à faire, et une phrase de verdict.

Ton rapport final à Sacha : dix lignes au plus, en français simple : le témoin tient-il, l'instrument pose-t-il bien le palier 30, ce qui tombe.
