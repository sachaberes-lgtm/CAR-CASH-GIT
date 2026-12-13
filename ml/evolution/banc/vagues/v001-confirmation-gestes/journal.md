# Vague v001-confirmation-gestes (numero 1)

Ecrit par le banc des genes v2 (`ml/evolution/banc/banc.js`), jamais a la main : une note libre va dans `notes.md`.

- depart : 2026-11-28T14:00:37.279Z ; fin : 2026-11-28T17:50:04.126Z
- temoin : c0025, genome `19e3767cc346`, pilote `6d76492dc893`
- carte : tiree par la graine ; tmax 900 s ; epoque des courses `ad6cc000299a`, de la note `639a09244a3b` ; bootstrap 400 tirages

## La question

Sur des graines neuves, les pistes du banc d etude du 28/11 tiennent-elles ? bord, bord-slalom, suit et fuir-vite sont juges sur la note F de la selection (palier - 4 E) ; slalom est juge sur E (la distance aux joueurs), avec une garde annoncee ici : un « net » de slalom ne vaudra candidat que si son palier moyen, lu sur toutes ses graines, ne perd pas plus de 0,75 palier sur le temoin.

## Les bras, pourquoi, et le critere annonce avant de jouer

| bras | pourquoi | genes | genome | pilote | critere |
|---|---|---|---|---|---|
| bord | la nitro gardee au decollage hors des maps a decor (banc d etude du 28/11 : piste sur F, E plus bas) | `{"bordOn":1}` | `e0131036d529` | `3e0cc8d58935` | la note F = palier - 4 E (plus = mieux) |
| slalom | le slalom demande par le pilote (banc d etude du 28/11 : E plus bas, environ 25 km/h de moins) | `{"slalomOn":1}` | `a886019a3ca4` | `da80cb688425` | l'ecart aux joueurs E (moins = mieux) |
| bord-slalom | les deux ensemble, jamais joues ensemble | `{"bordOn":1,"slalomOn":1}` | `9c7a96ea7efa` | `761a485a1a10` | la note F = palier - 4 E (plus = mieux) |
| suit | au sol apres la pose, la ligne suit la glisse de la caisse | `{"suitOn":1}` | `4ef9295c8796` | `1c666a900766` | la note F = palier - 4 E (plus = mieux) |
| fuir-vite | fuir le danger plus tot quand la caisse va vite (sacre c0026) | `{"fuirVite":1}` | `a89df42f9cec` | `7d081683e2f0` | la note F = palier - 4 E (plus = mieux) |

## Le plan

- regards a 24, 48, 72, 96, 120, 144, 168, 192 graines ; graines 4000000 a 4007067 (4 000 000 + 37 x (1 000 x (numero - 1) + i))
- k = 5 bras ; alpha 0.05 pour la vague, 0.01 par bras (Bonferroni) ; constante c = 2.6452 (200 000 chemins, mulberry32(20261128), dichotomie a 40 pas) ; borne = c x racine(plafond / m)
- bornes si toutes les graines sont mesurees : 24 -> 7.48, 48 -> 5.29, 72 -> 4.32, 96 -> 3.74, 120 -> 3.35, 144 -> 3.05, 168 -> 2.83, 192 -> 2.65
- arret « rare » au 1er regard si f < 0.1 ; futilite des le 2e regard si |z| < 0.5

## Les regards

| regard | graines | bras | m | f | d | se | z | borne | decision |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 24 | bord | 24 | 0.375 | 0.7186 | 0.5802 | 1.238 | 7.482 | continuer |
| 1 | 24 | slalom | 24 | 1.000 | -0.0388 | 0.0594 | -0.654 | 7.482 | continuer |
| 1 | 24 | bord-slalom | 24 | 1.000 | -0.1094 | 0.8812 | -0.124 | 7.482 | continuer |
| 1 | 24 | suit | 24 | 0.875 | 0.4949 | 0.8613 | 0.575 | 7.482 | continuer |
| 1 | 24 | fuir-vite | 24 | 0.208 | 0.2329 | 0.2671 | 0.872 | 7.482 | continuer |
| 2 | 48 | bord | 48 | 0.438 | 0.5995 | 0.4785 | 1.253 | 5.290 | continuer |
| 2 | 48 | slalom | 48 | 1.000 | -0.1265 | 0.0493 | -2.564 | 5.290 | continuer |
| 2 | 48 | bord-slalom | 48 | 1.000 | 0.2847 | 0.7456 | 0.382 | 5.290 | futilite |
| 2 | 48 | suit | 48 | 0.896 | 0.4529 | 0.5983 | 0.757 | 5.290 | continuer |
| 2 | 48 | fuir-vite | 48 | 0.208 | 0.0245 | 0.2868 | 0.085 | 5.290 | futilite |
| 3 | 72 | bord | 72 | 0.500 | 0.3728 | 0.4195 | 0.889 | 4.320 | continuer |
| 3 | 72 | slalom | 72 | 0.986 | -0.1131 | 0.0458 | -2.467 | 4.320 | continuer |
| 3 | 72 | suit | 72 | 0.875 | 0.2392 | 0.4891 | 0.489 | 4.320 | futilite |
| 4 | 96 | bord | 96 | 0.490 | 0.0881 | 0.3243 | 0.272 | 3.741 | futilite |
| 4 | 96 | slalom | 96 | 0.990 | -0.1065 | 0.0365 | -2.915 | 3.741 | continuer |
| 5 | 120 | slalom | 120 | 0.992 | -0.1169 | 0.0354 | -3.305 | 3.346 | continuer |
| 6 | 144 | slalom | 144 | 0.993 | -0.1292 | 0.0340 | -3.798 | 3.054 | net-aide |

## Les verdicts

- **bord** : rien de net (arret tot) au 4e regard, sur 96 graines mesurees (96 jouees) ; d +0,088, se 0,324 ; au premier regard d +0,719, se 0,580 ; courses changees 49 %
- **slalom** : NET : aide (candidat) au 6e regard, sur 144 graines mesurees (144 jouees) ; d -0,129, se 0,034 (biaise par l'arret) ; au premier regard d -0,039, se 0,059 ; courses changees 99 % ; **candidat** : a confirmer par une vague neuve
- **bord-slalom** : rien de net (arret tot) au 2e regard, sur 48 graines mesurees (48 jouees) ; d +0,285, se 0,746 ; au premier regard d -0,109, se 0,881 ; courses changees 100 %
- **suit** : rien de net (arret tot) au 3e regard, sur 72 graines mesurees (72 jouees) ; d +0,239, se 0,489 ; au premier regard d +0,495, se 0,861 ; courses changees 88 %
- **fuir-vite** : rien de net (arret tot) au 2e regard, sur 48 graines mesurees (48 jouees) ; d +0,024, se 0,287 ; au premier regard d +0,233, se 0,267 ; courses changees 21 %

Les mesures secondaires (dans `resultat.json`, `secondaires`) ne decident rien : elles ne sont pas corrigees.

## Le cout

- courses : 552 ; temps de course cumule : 8.68 h ; ce lancement : 126.6 min d'horloge
- courses non mesurees : aucune
