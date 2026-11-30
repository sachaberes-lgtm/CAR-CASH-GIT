# Figures et raccourcis : où en sont les bots face aux joueurs

(30/11/2026, 3 h 37, session principale. Mesure faite sans jeton, sur des courses déjà jouées : rien n'a été rejoué.)

## En une minute

Sacha, le 30/11 : « on s'en fou si les bot jouent pas exactement comme moi tant qu'il font des figure dans les air et prennent des racourcis ».
J'ai donc compté ce que font les bots sur ces deux points, contre les joueurs. **Les bots prennent quatre fois moins de raccourcis que les
joueurs et font deux fois moins de figures payées.** Ils volent moins souvent, et bien moins haut.

| par minute de jeu | joueurs au clavier | témoin (c0025) | `copie-15` | main machine | `sans-coups` |
|---|---|---|---|---|---|
| raccourcis | 3,1 | 0,8 | 0,8 | 0,9 | 0,7 |
| figures payées | 5,0 | 2,4 | 2,4 | 2,1 | 1,6 |
| figures lancées | 3,4 | 0,7 | 0,8 | 0,4 | 0,7 |
| vols | 7,5 | 5,2 | 4,8 | 4,4 | 3,3 |
| part du temps en l'air | 29 % | 20 % | 19 % | 12 % | 14 % |
| hauteur médiane d'un vol posé | 41 m | 8 m | 12 m | 8 m | 15 m |

Un raccourci : une pose qui gagne 60 m de piste ou plus (le jeu l'annonce à ce seuil). Les joueurs : 14 parties de plus de 60 s, 48 minutes.
Chaque bot : 48 courses naturelles sur les mêmes graines, 93 à 224 minutes.

## Ce que cela dit

- **L'écart ne vient pas de la main.** La main machine (aucun délai) monte bien plus haut en palier et ne coupe pas plus (0,9 contre 0,8).
  C'est le cerveau qui choisit de ne pas sortir.
- **Ce cerveau a été écrit prudent**, le 26/11 : ses réglages de raccourci (`ml/ecurie/pilote-voltige.js`, lignes 55 à 71) exigent un virage,
  80 m de gain, une pose loin du bord, et lui interdisent toute sortie voulue dans la grotte, le canyon et jade.
- **La note de la sélection du Ryzen** (palier − 4 × écart aux joueurs, `ml/evolution/note.js`) tire dans le bon sens, mais faiblement : les
  raccourcis et les figures n'y sont que deux mesures sur quinze, avec une zone morte d'un écart-type des joueurs.

## Ce que cela ne dit pas

- Pourquoi : la carte interdite, un filtre trop sévère, des sorties que les yeux ne voient pas, ou des raccourcis tentés et ratés. C'est
  l'objet de l'étude préparée dans `ml/ecurie/consignes-agents/figures-et-raccourcis.md`, qui attend le oui de Sacha (8 $ au plus).
- Ce que coûterait plus d'audace en morts. Les joueurs meurent aussi de leurs raccourcis ; ce compte n'est pas fait.
- 14 parties seulement : les taux des joueurs sont un ordre de grandeur. Les joueurs roulent aussi plus haut en palier que le témoin ;
  la main machine, qui roule aussi vite qu'eux, écarte cette explication pour les raccourcis.
- Les « figures lancées » se comptent sur les vols reconstruits (`ml/bot/voltige.js`), les « figures payées » sur les événements du jeu : les
  deux lignes ne se comparent pas entre elles.

## La commande

    node ml/ecurie/etude/figures-et-raccourcis/face-aux-joueurs.js > ml/ecurie/etude/figures-et-raccourcis/sorties/face-aux-joueurs.txt
