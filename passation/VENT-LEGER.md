# Le vent sur téléphone dans la passe WebGL (vent-leger, 2026-12-14, v1757)

Piste 6 de `passation/audits/AUDIT-PERF-SOLO.md` : le vent était une toile 2D plein écran (`#slCv`, 1er enfant de `#hud`), effacée et redessinée à chaque image (jusqu'à 64 `drawImage` en `lighter`), puis composée PAR-DESSUS le WebGL : une couche de plus à rastériser et à mélanger sur tout l'écran.

## Ce qui change (téléphone seulement : `ALLEGE`)
- `code/gameplay/boost-depart.js`, section « LE VENT DANS LA PASSE WEBGL » : le même calcul de traits (`ventDessine`, inchangé) remplit un tampon de quads (4 sommets par trait, atlas 256×64 des sprites de `VENT`), dessiné en UN appel juste après `composer.render()` (`code/moteur/boucle-6-hud.js`) — donc au même endroit que la toile : par-dessus l'image finie, sans bloom. Mélange `One / OneMinusSrcAlpha` en alpha prémultiplié = `lighter` de la toile sur les traits clairs.
- La toile reste cachée tant que la passe WebGL travaille. Elle reprend seule si le post-traitement est coupé (`POST_ON`, classe `post`), si le rendu jette une erreur (`VGL.on=false`), ou avec `?sans=ventleger` (= avant).
- L'ordinateur (`ALLEGE` faux) ne passe jamais par là : rien ne change au PC.

## Preuves (banc `outils/banc-vent/vent.cjs`, Chrome sans fenêtre, muet, `?tel=1&appareil=iPhone14,2`, nuages, processeur ×4)
- Captures au même instant (`dbgVentAB(false|true)` fige la boucle et dessine la même liste de traits — 59/59 identiques) : écart > 8/255 sur 0,7–1,2 % des pixels, > 24/255 sur 0,05–0,06 % ; l'écart ×6 ne montre que les BORDS des traits (anticrénelage toile vs GL). À l'œil : identiques.
- Mesures ×4, 10 s, 2 passes chacune (ms par image) :

| | i/s | script | tâches | Commit | Paint | GPUTask |
|---|---|---|---|---|---|---|
| WebGL (défaut) | 30,0 / 32,7 | 15,2 / 23,2 | 22,2 / 29,6 | 0,75 / 0,50 | 1,04 / 1,37 | 3,5 / 7,5 |
| toile (`sans=ventleger`) | 29,2 / 29,1 | 18,4 / 18,8 | 26,9 / 26,4 | 1,44 / 1,56 | 1,22 / 1,00 | 3,0 / 5,9 |

  Script et tâches : dans le bruit du Mac (±4 ms d'une passe à l'autre). Seul gain net et répété : le Commit de la couche (÷2, −0,8 ms). Le gain attendu sur iPhone — un plein écran de moins à rastériser et à mélanger (3 M pixels par image en 1170×2532) — ne se mesure pas sur ce banc (le GPU du Mac n'est pas le goulot). À confirmer au banc iPhone (CC BANC) quand il est libre : `?sans=ventleger` contre défaut.

## Outils
- `window.dbgVentAB(true|false)` : fige la boucle, dessine le vent d'un même état en GL ou en toile ; `dbgVentAB('relance')` repart ; sans argument : l'état.
- `node outils/banc-vent/vent.cjs --out x.json [--q "sans=ventleger"] [--bride 4] [--roule 10] [--photos dossier --tag t]` (sous `~/cash-car/verrou-banc.sh`).
