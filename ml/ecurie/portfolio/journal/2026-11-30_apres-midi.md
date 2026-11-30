# 30/11/2026, l'après-midi (14 h 10 – 16 h 59) — Une échelle, une note, une page

## Ce que Sacha a demandé

- Après le contrôle surprise, à la question « je change la note du Ryzen pour qu'elle récompense le palier, les figures et les raccourcis, et
  plus la ressemblance à ta conduite ? » : « Oui, change-la ».
- « et tu as un truc a recuperer sur le ryzen », puis : « non c'est une question, des simu tourne sur le ryzen et toi est ce que tu as besoin de
  quelque chose ».
- Vers 15 h 55 : « la discussion commence a etre vielle finis ce que tu fais en prenant le temps et ecrit une note de passation ».

## Ce qui a été fait

1. **L'échelle, version 0** (`ml/ecurie/echelle.js`, `ECHELLE.md`) : la première réponse au reproche du contrôle (« aucun bot livré »). Sept
   pilotes déjà écrits, les mêmes 48 graines, mesurés comme les joueurs ; le niveau est le meilleur palier sur 20 parties. Des barreaux à main
   humaine existent du niveau 10 au niveau 21 ; rien dessous, rien d'humain dessus, et aucun n'a l'audace de Sacha.
2. **Le champion du Ryzen mesuré comme les autres** (48 courses sans jeton) : un palier de plus que le témoin, et moins de figures en l'air (0,51
   par minute contre 0,81). Deux jours de sélection avaient payé le palier et la ressemblance, pas le spectacle.
3. **Deux vidéos de barreaux** sur la même graine (main lente, flèche tenue). Un raté : deux tournages lancés ensemble ont donné deux films faux
   (les deux pages partagent la sauvegarde du jeu) ; jetés, refaits un par un, piège noté.
4. **La note du Ryzen changée** (`ml/evolution/note.js`, `config.json`, `notes/LIVRAISON-NOTE-SPECTACLE.md`) : palier + 1,5 × figures en l'air
   par minute + 1,5 × raccourcis par minute, plafonnés au niveau de Sacha ; la ressemblance ne compte plus. Aucune course à rejouer : chaque
   course gardait déjà ces deux rythmes. Essayée sur des pilotes connus : le bot qui sort exprès passe devant le témoin, de peu, mais ne
   serait pas sacré (il perd 0,85 palier, et le garde-fou du palier reste). Les 26 fichiers de tests de la sélection passent.
5. **Rien à aller chercher sur le Ryzen** : son journal des générations portera désormais les figures et les raccourcis de chaque pilote vivant.
6. **La passation ramenée à une page** (`ml/ecurie/PASSATION.md`) ; l'ancienne, 69 000 caractères, est rangée dans `passation-archives/`.

## Ce que j'ai choisi, et qui reste discutable

- Le taux de 1,5 point par figure et par raccourci : un choix, pas une mesure. À 1, l'échange mesuré (0,9 figure contre 0,85 palier) valait zéro.
- Le garde-fou du palier au sacre est gardé : un pilote qui gagne des figures en perdant un palier ne devient pas champion.
- Trois tests de la sélection ont été retouchés parce qu'ils vérifiaient l'ancienne note ; chacun dit pourquoi dans son texte.

## Les chiffres

- Clé d'API : 147,21 sur 200, rien de payant cet après-midi.
- Courses sans jeton : 48 (le champion du Ryzen), plus celles des tests.

## Sources

`ml/ecurie/ECHELLE.md`, `ml/ecurie/echelle.json`, `ml/evolution/notes/LIVRAISON-NOTE-SPECTACLE.md`, `ml/ecurie/etude/note-spectacle/sorties/classement.txt`,
`ml/ecurie/PASSATION.md`, les commits du 30/11 de 14 h 15 à 16 h 59.
