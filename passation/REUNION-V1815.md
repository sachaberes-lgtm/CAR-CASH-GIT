# v1815 : la v1814 du site et la v1813 du Mac réunies (25/12/2026, midi)

Pour la session qui publie le site. Sacha a partagé le travail : elle s'occupe du site, la session du Mac s'occupe de l'app pour Apple.

- **Branche `app-apple`**, partie de `origin/main` (`cec21cbc7`, v1814) et de `session-12h` (v1813). Aucun retard sur `main` à 12 h 25 : elle peut y être posée en avance directe, sans refaire la réunion.
- **Rien n'a été poussé sur `main`** depuis le Mac. Publier la v1815 reste la décision de Sacha.
- L'app 1.1.0 (151) préparée pour Apple contient ce jeu.

## Conflits réglés
| Fichier | Choix |
|---|---|
| `fruits-auras.js`, `portails.js` | la protection contre le pixel noir du Mac, allumée ; les `?essai=auras` et `?essai=portail` n'existent plus |
| `atchoum-feu.js` | la formule de l'ordinateur (`r9*r9`) |
| `nuages-v8.js` | `N8_NOIR` partout (Mac) et le fondu `N8_FONDU` (ordinateur) |
| `grottes-2.js` | le dégradé `grtair` (Mac) partout ; `grtciel` (ordinateur) ne sert que si `?sans=grtair` |
| `tete.html` | le cadre du Mac (`cadrejuste`, `cadre43`) avec la largeur `PCMAX=1080` de l'ordinateur |
| `icones-fenetre.js` | les deux listes d'interrupteurs réunies |

## Contrôlé
Huit contrôles Node verts, construction du site réussie, vraie partie SOLO en 390 × 844, 844 × 390 et 1920 × 1080 : aucune erreur. Grottes (midi au téléphone, soir à l'ordinateur) et nuages sous l'orage au téléphone : images propres, 0 erreur.

## Pas contrôlé
La fenêtre 21:9 de l'ordinateur après la réunion et les flèches dans les menus : à regarder avant de publier le site.
