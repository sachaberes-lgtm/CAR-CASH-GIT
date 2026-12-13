# Consigne : les traces de la nuit du 28 au 29/11/2026 (journal de bord, registre, lexique, passation) — aucune course, aucune mesure nouvelle

(29/11/2026, 6 h 50, session principale. Agent sans écran, payé sur la clé d'API dans l'enveloppe de 40 $ accordée par Sacha pour la nuit ; ce
travail en prend 8 au plus.)

## Pourquoi

Sacha ne code pas. Il veut que tout le chantier soit lisible par un jury qui ne code pas non plus : la démarche, les mesures, les impasses, qui
a décidé quoi. Le journal de bord est dans `ml/ecurie/portfolio/journal/` (lis d'abord son `LISEZ-MOI.md` en entier, `MODELE-D-ENTREE.md`,
`LEXIQUE.md` et le dernier chapitre, `2026-11-28_soir.md`, pour le ton et la forme). Le dernier chapitre s'arrête le 28/11 au soir, avant
l'essai du handicap. **Il manque la nuit.**

## Ta source principale

`ml/ecurie/etude/echelle-de-bots/NUIT-DU-28-AU-29.md` : la synthèse écrite par la session principale. Elle renvoie aux comptes rendus de chaque
étude ; ouvre-les pour vérifier chaque chiffre que tu reprends (ne recopie pas la synthèse de confiance) :

- `ml/ecurie/etude/niveaux-par-palier/LISEZ-MOI.md` (surtout « En une minute » et § 9), `prediction-machine.md`, `relecture.md` ;
- `ml/ecurie/etude/niveaux-par-palier/expert-une-molette/LISEZ-MOI.md` et `prediction.md` ;
- `ml/ecurie/etude/echelle-de-bots/handicap-essai/analyse/RAPPORT.md` ;
- `ml/ecurie/etude/echelle-de-bots/main-decomposee/LISEZ-MOI.md`, `prediction.md`, `prediction-juge.md` ;
- `ml/ecurie/etude/murs-des-maps-fermees/LISEZ-MOI.md` ; `ml/ecurie/etude/entree-de-la-grotte/LISEZ-MOI.md` et `prediction.md` ;
- `ml/bot/etalon/LISEZ-MOI.md` (l'étalon passe à 20 parties) ; `ml/evolution/banc/vagues/v002-debit/resume.txt` (la vague 2 du banc) ;
- `git log --format='%h %ci %s' d7ed83af1..HEAD` : la trentaine de commits de la nuit, à l'heure de Paris, avec ce que chacun dit ;
- les rapports des agents : `ml/ecurie/agents/2026-11-28T19-*.md`, `2026-11-28T21-*.md`, `2026-11-28T23-*.md`, `2026-11-29T0*.md` ;
- `ml/labo/journal/depenses.jsonl` (les dépenses ; le champ « euros » y contient des dollars, 1 € compté pour 1 $).

**Les paroles de Sacha de cette soirée** (le 28/11 au soir, telles qu'il les a écrites ; je n'ai pas leur heure exacte, ne l'invente pas) :
- ses trois réponses sur le but sont citées dans `ml/ecurie/etude/echelle-de-bots/LISEZ-MOI.md` § 9.1 ;
- « tu utilise trop l'abonnement passe en credit api pour certaine tache » ;
- pour les deux agents de l'épreuve corrigée (20 $ au plus) : « Oui lance » ;
- « je pars pendant 12 heure le ryzen sera hors ligne, tu as un truc a rajouter ou enlever en attendant ? » puis, pour l'enveloppe de la
  nuit : « Oui, 40 $ ».
Sacha est parti vers 20 h 45 ; aucune parole de lui ensuite. Tout ce qui suit a été décidé par la session principale, dans cette enveloppe.

## Ce que tu écris, dans cet ordre

1. **Le chapitre** `ml/ecurie/portfolio/journal/2026-11-29_nuit.md`, selon `MODELE-D-ENTREE.md` (600 à 1 500 mots, « En une phrase », « En une
   minute », la question du moment, ce qui a été fait, ce qui a raté, qui a décidé, les sources). **Écris-le en premier et en entier** avant
   toute autre chose. Le fil : on apprend à mesurer un niveau (l'épreuve corrigée, relue, puis contrôlée en haut par le pilote machine) ; le
   champion se révèle un bot de niveau 3 ; la surprise de la main machine ; la main décomposée ; l'essai du handicap ; l'expert qui bute sur
   la mine de la grotte ; les paris perdus (ceux de la session principale et ceux des agents, c'est ce qui rend le chapitre crédible) ; deux
   agents qui touchent leur plafond de dépense avant d'écrire leur compte rendu, et ce qu'on en a fait ; les erreurs corrigées en route (la
   phrase « comme Sacha jusqu'au palier 9 », un compte de tests, quatre épreuves comptées mortes à tort, des heures mal notées) ; l'argent.
2. **`journal/LISEZ-MOI.md`** : la ligne du chapitre à la table des matières ; une ligne par essai écarté au registre des impasses (au moins :
   les cinq réglages de la vague 2 du banc ; les handicaps « fautes », « nitro-decor », « insiste » ; les pilotes « sans coups » et « sans
   suivi » qui gagnent des paliers en s'éloignant de Sacha ; les cinq réglages de l'expert ; les quatre corrections du cap d'avance ; les deux
   pistes de l'autopsie réfutées) ; la phrase d'heures en tête si ce chapitre a sa propre convention ; et, si le « chantier en dix lignes » ou
   « le fil » du § 2 doivent changer pour rester vrais, change-les sobrement (une ou deux phrases).
3. **`journal/LEXIQUE.md`** : les mots nouveaux, à leur place alphabétique, une ou deux phrases chacun (au moins : épreuve à palier imposé,
   témoin haut, rythme des morts, molette, main machine / main clavier, la mine, traversée, cap d'avance, enveloppe).
4. **`ml/ecurie/PASSATION.md`** : un nouvel état en tête, daté « 29/11/2026 vers 7 h », sur le modèle des états précédents (ce qui tourne : rien ;
   ce qui est fini ; ce qui attend Sacha : les quatre décisions du § 5 de la synthèse, la mise à jour n° 2 du Ryzen dont les gestes sont dans
   `ml/evolution/notes/LIVRAISON-GENES-V4.md` § 4, les exports de Léo) ; les états précédents restent dessous, marqués périmés.
5. **`ml/ecurie/ETAPES.md`** : les étapes de la nuit, dans la forme du fichier.

## Les règles strictes

- **Rien d'inventé.** Chaque chiffre, date ou citation vient d'un fichier que tu as ouvert et que tu nommes. Ce que tu ne retrouves pas n'est
  pas écrit. Les heures des commits viennent de `git log`. Pas de superlatifs.
- Tu n'écris QUE dans `ml/ecurie/portfolio/journal/`, `ml/ecurie/PASSATION.md` et `ml/ecurie/ETAPES.md`. Tu ne touches à aucun compte rendu
  d'étude, à aucun script, à aucune donnée. Si tu trouves un chiffre faux dans une étude, écris-le dans ton rapport final, ne le corrige pas.
- **Aucune course, aucun test, aucun processus arrêté. Aucun commit**, aucune commande git qui écrit.
- **Le dépôt est public.** Aucune clé, aucune adresse e-mail, aucun nom de PC Windows, aucun détail de famille ou de logement, aucun nom
  d'école. Les deux PC : « le Xeon » et « le Ryzen ». L'assistant qui tape les commandes sur le Ryzen s'écrit « l'assistant de Sacha sur le
  Ryzen », jamais par son nom. Pour le silence du Ryzen : seulement « sa connexion à Internet a coupé ».
- Français simple, phrases courtes, un mot technique expliqué en une demi-phrase la première fois. Les prénoms : Sacha, Léo ; « Claude » ou
  « la session principale » pour moi ; « un agent » pour une session lancée pour une tâche.
- Ménage ton budget : ne lis pas les fichiers de données ni les sorties brutes ; les comptes rendus suffisent. Garde 1,5 $ pour ton rapport.

Ton rapport final : dix lignes au plus : ce que tu as écrit (fichier par fichier, nombre de mots du chapitre), tout chiffre que tu n'as pas pu
vérifier ou qui diffère entre deux fichiers, ce que tu as laissé de côté.
