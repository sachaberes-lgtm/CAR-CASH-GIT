# Mesurer le démarrage et le Survivant sur un vrai iPhone

`sonde.js` s'ajoute à la FIN de `public/natif.js` de l'app de mesure CC BANC (jamais de la vraie app), avant de la resigner. Elle ne s'allume qu'avec `sondedem=1`.

1. Fabriquer CC BANC : `sh app-ios/outils/app-banc.sh --qs "&perfrec=2" --sortie <dossier>`.
2. Ajouter la sonde : `printf '\n;' >> X.app/public/natif.js; cat outils/banc-iphone-demarrage/sonde.js >> X.app/public/natif.js`, puis resigner avec `codesign -f -s <identité> --entitlements <ceux d'origine>`.
3. Mesurer : `IPHONE=<id> sh lance.sh X.app essai1 froid 125 "&sdfin=110000"`.
4. Lire : `python3 lire-sonde.py --trous mesures/essai1.txt`.

Interrupteurs : `sdmulti=1` (avec `essai=1&bots=7&carte=…`) lance le Survivant depuis le menu ; `sdfin` = durée en ms ; `sdgl=0` n'enveloppe pas WebGL.
La sonde touche la boule toute seule, coupe le son et pose une sauvegarde de test dans CC BANC.
Lignes `ev:"bloc"` : tout appel WebGL qui a bloqué plus de 60 ms, avec la pile JS entière.

`mesures/` : les 19 passages du 14/12/2026 (iPhone 13 Pro, iOS 27). Les fichiers `b-*` et `nov-*` viennent de la version d'avant de la sonde : la pile n'y est donnée que pour `getProgramParameter`.
Les numéros de ligne des piles sont ceux du `jeu.<hash>.js` livré ; les noms de fonctions suffisent à retrouver le code.
