# relecture-usine — claude-fable-5-2 — 2026-12-10T17-38-17

facturation : ANTHROPIC_API_KEY · cout : 6.79 $ · 40 outils · fin : success

# Relecture adverse de l'usine : 1 bloquant, 7 sérieux, 14 mineurs

Le rapport est écrit : `ml/usine/relecture/RELECTURE-2026-12-10.md`. Je n'ai joué aucune course, rien modifié d'autre, rien committé.

**À savoir d'abord :** `usine.js`, `banc.js` et `paquet.js` ont changé pendant ma relecture (18 h 41 à 18 h 47). J'ai relu les parties modifiées et remis les numéros de ligne à jour sur cette version. Deux remarques que j'avais préparées y sont déjà corrigées (le compteur « sans avancer », le verrou du contrat). Les scripts de preuve ont tourné sur la version d'avant ; `commun.js` (verrous, tests statistiques) n'a pas changé.

## Ce qui est prouvé par un essai réel

Les essais sont de petits scripts sans course, dans `ml/usine/etat-essai/relecture/` (hors git).

- **Fiche abîmée (B1)** : avec des marqueurs de conflit git dans `expert.json`, `P.lire` rend `null` et `refaireIndex` retire l'expert de l'index. La suite (promotion sans duel) se lit dans `examiner` sans doute possible.
- **Verrous (S5)** : un verrou en cours de création est repris par un second processus. Trois processus lancés ensemble sur le verrou d'un mort : deux gagnants 19 fois sur 40. En vrai il faut deux lancements à quelques millisecondes près, donc rare.
- **Règle du duel de l'expert (S2)**, par tirages, avec `pMoins` de l'usine :

| le prétendant meurt… | promu |
|---|---|
| autant que le titulaire | 3,5 % (annoncé : 2 %) |
| 20 % moins | 19 % |
| 30 % moins | 37 % |

  Un refus est définitif pour ce couple. Avec 48 graines par regard et alpha 0,01, on passe à 2,1 % / 35 % / 74 % ; ce n'est qu'un réglage de `usine.json`.

## Ce qui vient de la lecture du code

S1, S3, S4 et S6 ne laissent pas de doute à mes yeux. Pour S7, l'absence de délai sur `git push` est certaine ; je n'ai pas fait attendre un vrai push.

## Ce qui tient

- **Époque de l'expert** : la garde de l'usine recalcule exactement l'époque de `etat-xeon-mine` (`2a8302c49c3a`). La config de secousse ne change aucune époque, ni pour l'expert (les deux configs) ni pour le tout public.
- **Graines** : le coffre du paquet ne croise aucune graine des sélections.
- **Justice du duel, hors S2** : mêmes graines pour les deux, même lecture d'une épreuve que `expert.js`.
- **Tout public** : les options passées à `evoluer.js` sont les bonnes et tous les champs lus dans la sortie de `noter.js` existent.
- **Windows** : `usine.cmd` (CRLF, ASCII, guillemets, `%*`) et la tâche planifiée sont corrects.
- **Doublons** : deux usines ne donnent jamais deux sélections, grâce aux verrous propres à `expert.js` et `evoluer.js`.

## Ce qui n'est pas vérifié

- Aucun vrai duel, aucune vraie secousse, aucune vraie pose de bout en bout.
- Le chemin tout public n'a pas été essayé sur un vrai état : ce PC n'a pas `ml/evolution/etat/population.json`.
- M7, M9 et M13 restent « à vérifier ».

## Le tableau

| n° | gravité | où | le défaut en une ligne | état |
|---|---|---|---|---|
| B1 | **BLOQUANT** | `usine.js` examiner l.93-95 et 111 ; `paquet.js` lire l.11, refaireIndex l.59 | Une fiche du paquet illisible (conflit git, coupure de courant) est prise pour « aucun titulaire » : le champion du moment est promu SANS duel, l'ancienne fiche n'est pas gardée, et l'index perd le niveau | prouvé |
| S1 | SÉRIEUX | `usine.js` l.113 à 116, l.97 | « promu » est écrit dans `duels.jsonl` AVANT la pose : si la pose rate, la promotion est perdue pour toujours et le tableau dit PROMU | prouvé |
| S2 | SÉRIEUX | `banc.js` duelExpert, `usine.json` banc | Le duel de l'expert promeut à tort 3,5 % du temps (annoncé : 2 %), refuse 4 fois sur 5 un pilote qui meurt 20 % moins, et un refus est définitif | prouvé (simulation) |
| S3 | SÉRIEUX | `usine.js` l.280-282 | Un « refus de partir » passager de `evoluer.js` (code 2 : `boucle.js` tourne, inscription du labo, verrou en veille) arrête la filière tout public pour de bon | prouvé |
| S4 | SÉRIEUX | `usine.js` boucle l.241-285, l.417 | Une exception dans la boucle (usine.json mal écrit, fichier tenu par l'antivirus, disque plein) tue l'usine sans une ligne dans `usine.log` ; le tableau dit « fenêtre fermée » | prouvé |
| S5 | SÉRIEUX | `commun.js` prendreVerrou l.42-49 | Deux processus peuvent tenir le même verrou : repris pendant sa création, et course entre deux lancements sur le verrou d'un mort (19 fois sur 40 à l'essai) | prouvé |
| S6 | SÉRIEUX | `usine.js` l.256 | `--nouvelle-epoque` coupe la garde d'époque pour toute la vie du processus, pas pour une fois | prouvé |
| S7 | SÉRIEUX | `usine.js` envoyer l.363-375 | `git push` sans délai dans un appel bloquant : s'il attend, l'usine est figée et `arreter` ne peut rien ; dès qu'un autre PC a poussé, l'envoi rate à chaque fois (pas de pull) | absence de délai prouvée, blocage à vérifier |
| M1 | MINEUR | `usine.js` l.222-227, preparerCycle | Les options sont retenues AVANT le verrou : une seconde commande « rien n'est lancé » change quand même la sélection de l'usine en marche ; `suivi.json` est par filière, pas par état | prouvé |
| M2 | MINEUR | `commun.js` reglages l.54-57 | `reglages.json` illisible = réglages par défaut sans un mot : le Xeon quitterait la mine | prouvé |
| M3 | MINEUR | `usine.js` l.238, 249, 300 | En attente d'une sélection hors usine, `tasklist` toutes les 2 s (0,19 s, bloquant), pendant des jours | prouvé |
| M4 | MINEUR | `usine.js` l.270-279 | L'ancien `arreter.cmd` n'est pas vu si une génération du cycle est déjà finie (tout public) ; le code 3 relance sans attente ni compteur | prouvé |
| M5 | MINEUR | `banc.js` contrat l.44-80 | Un contrat tué par la garde ou planté une fois vaut « NE TIENT PAS » jusqu'à la prochaine version ; usine tuée pendant le contrat : `ml/bot/results/verifier.json` reste modifié | prouvé |
| M6 | MINEUR | `paquet.js` poser l.74-76 | Journal écrit après la bascule : une coupure entre les deux remplace le titulaire sans ligne au journal | prouvé |
| M7 | MINEUR | `paquet.js` l.50, l.72-73 | `pilotes/<niveau>-<id>.js` réécrit si le même id revient avec un autre texte | à vérifier |
| M8 | MINEUR | `banc.js` uneEpreuve, mesurerExpert | Le cache du banc ne compare pas le `jeu_sha` de l'épreuve à sa clé : un jeu réassemblé pendant un lot se mélange | prouvé |
| M9 | MINEUR | `banc.js` lancer, parLots | Usine tuée : les enfants du banc continuent seuls ; après une exception dans `parLots`, les autres ouvriers continuent | à vérifier |
| M10 | MINEUR | `commun.js` verrouVivant | Verrou jugé vivant si son pid est repris par un autre node ; jugé mort si l'horloge est corrigée après coup | prouvé |
| M11 | MINEUR | `usine.js` l.248 | Pendant l'attente, le duel se joue EN PLUS de la sélection (3 + 3 courses sur 4 cœurs) | surcharge prouvée, effet à vérifier |
| M12 | MINEUR | `usine.js` tableau l.323 | Après un `usine promouvoir` à la main, le tableau dit « ARRETEE SANS PREVENIR » | prouvé |
| M13 | MINEUR | `usine.js` preparerCycle, revenants | « Un sacre pendant la secousse » dit aussi quand le champion meurt ; les revenants seront sans doute renvoyés aussitôt | à vérifier |
| M14 | MINEUR | `usine.js` mesurer l.131-132 et 145 | `usine mesurer` lit la fiche avant de prendre le verrou du banc : une promotion finie dans l'intervalle serait écrasée | prouvé (fenêtre très courte) |
