# Mesurer l'échelle sur le Mac (ou toute machine qui n'est pas sous Windows) — 12/12/2026

Écrit par la session du Mac après la passation `passation/BOTS-ECHELLE-MAC.md`. Ce qui suit a été vérifié sur le Mac de Sacha (M4, arm64,
macOS, Node v24.22.3).

## 1. Le piège : la clé d'instrument hache des fichiers en CRLF

`cleInstrument` (`ml/usine/commun.js`) hache dix fichiers du bot **tels qu'ils sont sur le disque**, plus `ml/bot/noter.js`. Sur le Xeon,
Git pour Windows (`core.autocrlf=true`) extrait en CRLF les fichiers des dossiers qui n'ont pas de `-text` : `ml/bot/` (yeux, doigts, piloter,
ressemblance, mesures, voltige, noter) et `ml/reel/` (jeu-reel, sim-env-reel). La clé de l'échelle, `1d38c72b39c3`, est donc celle de ces
neuf fichiers en CRLF (`ml/evolution/modele.js` et `enfant.js`, eux, sont en `-text` et restent en LF).

Sur une extraction en LF, la clé devient `ecc0d9313695` : `usine verifier` dit « mesure sur un autre jeu ou un autre instrument » pour
chaque bot, et une mesure faite là porterait une autre clé. Vérifié en essayant les 2 048 combinaisons LF / CRLF de ces onze fichiers :
une seule redonne la clé du Xeon.

**Le réglage, local au clone, qui ne change rien dans le dépôt** (`.git/info/attributes`) :

```
ml/bot/*.js text eol=crlf
ml/reel/*.js text eol=crlf
```

puis réextraire ces fichiers (les effacer et `git checkout -- ml/bot ml/reel`). Contrôle : `node ml/usine/usine.js verifier` finit par
« tout est bon » sans aucune ligne « note … autre instrument ».

⚠ Ne pas régler `core.autocrlf=true` sur le clone entier : les pilotes de `ml/ecurie/echelle/pilotes/` passeraient en CRLF et n'auraient
plus leur empreinte (`public-machine.js` doit donner `2d912712f11f` avec `shasum`).
⚠ Ne pas poser `-text` sur `ml/bot/` et `ml/reel/` dans le dépôt : les octets du Xeon changeraient à sa prochaine extraction, donc la clé
de l'échelle et l'époque de la sélection de l'expert.

## 2. Le Mac ne rejoue pas les courses du Xeon au bit près

Même jeu (`e7e1eed4718f`), même pilote, même Node, même clé d'instrument :

| Bot | Xeon (4 premières graines) | Mac |
|---|---|---|
| `premiers-pas` | 5 3 2 3 | 5 3 2 3 |
| `virtuose` | 29 30 29 **19** | 29 30 29 **30** |

Le Mac se rejoue lui-même à l'identique : la graine 6007215 de `virtuose`, jouée seule puis avec trois autres courses, rend la même
`empreinte` (`b0d843397d2a`, 24 246 images). L'écart vient donc de la machine, pas de la charge. La cause n'est pas établie :
`node ml/usine/empreinte-maths.js` rend une empreinte par fonction de `Math`, à comparer entre les deux machines.

Conséquences :
- une mesure du Mac est juste en moyenne (mêmes graines, mêmes maps, même pilote) et se compare aux autres à ± 1 palier comme elles ;
- **on ne complète pas une mesure du Xeon avec des courses du Mac, ni l'inverse** (`completer-mesure.js`) ;
- rien, dans `echelle.json`, ne dit sur quelle machine une mesure a été faite : le noter dans le message du commit.

## 3. Installer sur un disque presque plein

Le dépôt entier pèse 870 Mo une fois extrait. Les mesures n'ont besoin que de `ml/` (sans `ml/ecurie/etude/`), `code/`,
`VERSION PRINCIPALE/` (sans `assets/`) et des fichiers de la racine : 99 Mo. Clone qui partage les objets d'un dépôt déjà présent :

```
git clone --shared --no-checkout <dépôt local> ~/code/CASH-CAR-bots && cd ~/code/CASH-CAR-bots
git remote set-url origin git@github.com:sachaberes-lgtm/CAR-CASH-GIT.git && git fetch origin bots-ecurie
git sparse-checkout init --no-cone
printf '%s\n' '/*' '!/*/' '/code/' '/ml/' '!/ml/ecurie/etude/' '/VERSION PRINCIPALE/' '!/VERSION PRINCIPALE/assets/' > .git/info/sparse-checkout
git checkout -b echelle-mac origin/bots-ecurie
```

Les barreaux `debutant` et `apprenti` ont leur `source` dans `ml/ecurie/etude/` : elle ne sert qu'à copier le pilote dans le paquet, ce
qui est déjà fait.

## 4. Repères de durée (M4 : 4 cœurs rapides, 6 lents)

4 courses de `virtuose` à la fois : 4 min 27. Une course de classe S seule : 2,9 fois le temps réel. Le résultat d'une course ne dépend
pas du nombre de courses jouées en même temps (vérifié sur la graine 6007215).

## 5. Les mesures faites sur le Mac (12/12, 32 courses, mêmes graines que l'échelle)

| Recette | Bot | Palier moyen | Suite |
|---|---|---|---|
| `m20` | (pas inscrit) | 24,28 | classe A, doublon d'`aguerri` (24,16) ; mesure gardée hors dépôt (`ml/usine/etat/niveaux/public-m20.json`) |
| `m15` | `intraitable` | 26,06 | classe S, entre `redoutable` (25,06, Xeon) et `virtuose` (28,47, Xeon) |
| `m12` | (pas inscrit) | 25,53 | classe S, à moins d'un demi-palier de `redoutable` et d'`intraitable` : doublon ; mesure gardée hors dépôt (`public-m12.json`) |
| `m8` | (pas inscrit) | 26,50 | classe S, à 0,44 palier d'`intraitable` : doublon ; mesure gardée hors dépôt (`public-m8.json`) |

De `m20` à `m8`, les cinq mesures (24,28 · 25,06 · 26,06 · 25,53 · 26,50) tiennent dans la marge d'une mesure de 32 courses (± 1 palier) :
raccourcir le temps de réaction ne monte plus le bot au-delà de 26 environ. Le saut vers `virtuose` (28,47) vient de la main « machine » sans
aucun délai ; la sonde `m10` du Xeon (28,9 sur 8 courses) était dans sa marge de ± 3. **Le trou entre 26,5 et 28,5 ne se comble pas avec
ce réglage** : il faudrait un autre levier (pas essayé : `m4`, `m2`, ou un autre cerveau).

L'essai en boucle fermée (`essai-niveaux.js`) après l'ajout d'`intraitable` : 46 % de bots devant le joueur au palier 26 (45 % avant),
**42 % au palier 30, inchangé**. Ajouter des bots en haut ne suffit donc pas. Ce que l'essai montre : un joueur « de palier 30 » est
estimé à 25,2 (son palier est borné à 30, il y finit 45 % du temps), et `choisir.js` lui donne encore `affute`, `aguerri`, `tenace` et
`rapide` pour 40 % de ses adversaires, des bots qui ne finissent devant lui que 29 à 38 % du temps, alors que `virtuose` y arrive 64 % du
temps. La piste est dans le choix (ou dans l'estimation du niveau d'un joueur qui plafonne à 30), pas dans l'échelle. Non traité ici :
`ml/paquet/choisir.js` n'est pas dans les dossiers confiés au Mac.
