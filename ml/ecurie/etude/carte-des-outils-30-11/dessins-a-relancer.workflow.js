export const meta = {
  name: 'dessins-main-humaine-paliers-hauts',
  description: 'Quatre dessins independants pour des bots a main humaine qui tiennent les paliers 7 a 20 et pour la forme de l echelle, juges par trois relecteurs adverses, puis une synthese (aucune course, aucun agent paye)',
  phases: [
    { title: 'Dessiner', detail: 'quatre angles, chacun ancre dans le code et les parties deja jouees' },
    { title: 'Juger', detail: 'trois relecteurs adverses lisent le code cite et notent' },
    { title: 'Synthese', detail: 'le plan d essais classe, pret a jouer' },
  ],
}

const NOTES = '<notes>'

const COMMUN = `Tu ecris en francais, des faits verifies avec leur source (fichier:ligne). Tu ne flattes pas : sept jours d'etudes ont rendu 35 « rien de net » ; on veut une piste qui a une vraie chance, et un essai qui la tranche vite.

Depot : <depot> (branche bots-ecurie). Jeu de course CASH CAR ; ml/ecurie fabrique des bots pour le matchmaking.

LE BUT, dans les mots du proprietaire (Sacha) : « des bots [...] du record de palier 1 au palier 30, et qu'on ne puisse pas faire la difference entre eux et des vrais joueurs » ; « un niveau de bot par palier de moteur [...] c'est a dire qu'ils ne meurt pas ou presque pas a un niveau de palier moteur donner » ; « il doit mourir comme un joueur » ; « pas de reflexes surhumains » ; « on s'en fou si les bot jouent pas exactement comme moi tant qu'il font des figure dans les air et prennent des racourcis » ; a part, un expert qui « peut avoir l'air robot ».

CE QUI EST ETABLI (lis ces fichiers AVANT tout, ils t'evitent de tout relire) :
- ${NOTES}\\carte\\lisible\\critique.md  (les contradictions tranchees, les trous, dix faits refaits)
- ${NOTES}\\carte\\lisible\\niveau-tenu.md, mains.md, audace.md, frenesie-et-courses.md, humains-et-juge.md, ryzen-et-selection.md, expert-et-mine.md  (sept cartes : faits, commandes exactes, pieges)
- ml/ecurie/controles/2026-11-30-controle-du-soir.md  (le controle independant : tableau des morts par minute par tranche de paliers, ce qu'un joueur verrait)
- ml/ecurie/etude/echelle-de-bots/NUIT-DU-28-AU-29.md, ml/ecurie/etude/delai-de-la-main/LISEZ-MOI.md, ml/ecurie/etude/contre-coups/LISEZ-MOI.md, ml/ecurie/etude/murs-des-maps-fermees/LISEZ-MOI.md

LE PROBLEME EN CHIFFRES. Repere « tient le palier » : 0,4 mort par minute au plus (le rythme de Sacha jusqu'au palier 12). Morts par minute par tranche de paliers (1-3 / 4-6 / 7-9 / 10-12 / 13-15 / 16-20), 48 courses naturelles par pilote :
- Sacha (16 parties, vraie main) : 0,09 / 0,37 / 0,25 / 0,19 / 0,75 / 0,85
- temoin c0025, main « clavier » (reaction p50 200 ms au volant, suivi 150 ms, petits coups) : 0,27 / 0,50 / 0,45 / 1,05 / 4,80
- champion du Ryzen (meme main, genes selectionnes) : 0,11 / 0,32 / 0,68 / 0,84 / 1,42
- « fleche tenue » (c0025, main clavier sans les petits coups) : 0,09 / 0,10 / 0,66 / 0,87 / 1,06 / 1,59
- reaction divisee par deux (p50 100 ms) : 0,16 / 0,29 / 0,34 / 0,61 / 1,16
- main de machine (aucun delai) : 0,09 / 0,03 / 0,07 / 0,24 / 0,32 / 0,35 puis 0,98
Donc : avec une main aux delais humains, AUCUN bot ne tient au-dessus du palier 6 ; le meme cerveau avec une main sans delai tient jusqu'a 20. Deja essaye sans succes net : prevoir l'etat a +0,2 / +0,4 s (prevoit-20, prevoit-40), contre-braquer plus tot (copie-15 : +1,5 palier non significatif), fautes, nitro. Jamais essaye : le cerveau du champion avec la main « fleche tenue », le champion avec la regle voltige, toute combinaison.
Ecart de style : les bots volent a 3-12 m (Sacha 38 m), font 3 a 6 fois moins de figures en l'air, 4 fois moins de raccourcis ; le seul qui fait plus de figures (voltige-3 : 1,66/min contre 0,74) perd 0,85 palier.

INTERDITS STRICTS : lecture seule sur le depot (tu n'y ecris RIEN) ; AUCUNE COURSE (ne lance aucun script qui ouvre le jeu : jouer.js, course.js, epreuve.js, enfant.js, evoluer.js, verifier.js, lancer.js...) ; tu peux lancer des scripts node A TOI qui lisent des fichiers (parties .json.gz, jsonl) et fabriquent des textes de pilote EN MEMOIRE ou dans ton dossier de notes ; aucun agent paye (pas d'agent-api.js, boucle.js, essai-api.js ; ne lis ni n'affiche aucune cle) ; jamais require('ml/bot/etalon.js') ; n'arrete aucun processus ; rien ne change dans code/ ni VERSION PRINCIPALE/ (le jeu ne change pas). Tes scripts et fichiers vont dans ${NOTES}\\dessins\\<ton-angle>\\ (cree-le), ecrits avec l'outil d'ecriture de fichier, lances depuis la racine du depot (cd <depot> && node <chemin>). Un seul processus lourd a la fois.
`

const ANGLES = [
  { cle: 'cerveau-qui-anticipe', texte: `TON ANGLE : LE CERVEAU QUI COMPENSE LE DELAI DE LA MAIN. Un joueur tient le palier 12 avec une vraie main : il anticipe. Le bot decide sur ce qu'il voit, et sa main agit 0,2 s plus tard. Lis ml/evolution/modele.js (le cerveau : comment il choisit le volant au sol, le cap, la ligne, le « suivi »), ml/bot/doigts.js (ce que la main fait d'un ordre : reaction tiree a chaque CHANGEMENT d'ordre, suivi recalcule a chaque image sur un etat vieux de 150 ms, coups), ml/bot/yeux.js (ce que la vue donne : vitesse sure, couloirs, ligne), et les deux essais rates (delai-de-la-main : prevoit-20/40 ; contre-coups : copie-15) : dis PRECISEMENT pourquoi ils n'ont pas suffi (lis leurs pilotes et leurs comptes rendus ; regarde dans les parties ou meurent encore ces pilotes aux paliers 7 a 12). Puis propose UNE a TROIS modifications du cerveau (texte du pilote, pas doigts.js ni yeux.js) qui s'attaquent a la cause que tu as trouvee : par exemple reduire le nombre de changements d'ordre (chaque changement paie une reaction), ordonner plus tot et plus doux a haute vitesse, garder une marge au bord proportionnelle a vitesse x delai, lever la nitro avant ce que le delai ne permet pas de negocier. Ecris le code exact (lignes a changer, avant / apres) et fabrique le texte du pilote dans ton dossier de notes en partant du texte v4 du champion du Ryzen (ml/ecurie/etude/niveaux-par-palier/champion-ryzen/pilotes/f2eca54ee99c.js) ET du temoin ; verifie qu'il se charge (piloter.charger sans jeu, comme handicap-essai/fabriquer.js) sans jouer.` },
  { cle: 'main-humaine-mesurable', texte: `TON ANGLE : QU'EST-CE QU'UNE MAIN HUMAINE, MESURABLEMENT, ET LA MAIN « CLAVIER » DU DEPOT EST-ELLE TROP PESSIMISTE ? Les delais de la main clavier sont, de l'aveu du code, « des ordres de grandeur NON mesures » (ml/bot/doigts.js l.77-78, l.99-112). La main applique une reaction de 120-200-320 ms a CHAQUE changement d'ordre du cerveau, meme pour un geste prevu depuis une seconde ; un humain ne paie un temps de reaction que pour une surprise. Etablis : (1) exactement ce que la main fait d'un ordre (reaction, suivi, coups, inversion, repos) en lisant doigts.js, et combien de changements d'ordre par seconde le cerveau envoie (compte-le dans les touches de parties deja jouees) ; (2) ce que les 20 parties de joueurs (ml/bot/etalon/, 10 echantillons par seconde ; lis-les directement ou par ml/bot/mesures.js, jamais etalon.js) permettent de MESURER de la main de Sacha et de Leo : durees des appuis, delai entre un evenement visible (entree de virage, bord qui approche, decollage, pose) et le premier coup de volant qui y repond, avance ou retard du volant sur la courbure de la route (correlation croisee volant / courbure a differents decalages : si le volant de Sacha est en AVANCE ou a zero decalage sur la route, la main clavier du bot, en retard de 0,2 a 0,35 s, est fausse) ; fais ce calcul pour Sacha, Leo, et pour le temoin, le champion, la fleche tenue, reaction-50, machine (leurs parties sont dans les dossiers de la table BARREAUX de ml/ecurie/echelle.js) ; (3) des criteres MESURABLES de « pas de reflexes surhumains » qui portent sur ce qu'on voit du dehors (aucune reponse a une surprise en moins de X ms ; cadence d'appuis ; duree mini d'un appui) plutot que sur un reglage interne ; (4) a partir de la, UNE a TROIS mains (blocs PROFIL complets, dans les bornes de REGLES, sans toucher doigts.js) qui respectent ces criteres et retardent moins les gestes prevus : par exemple reaction courte au volant mais suivi garde, reaction longue gardee sur les canaux de surprise (manche, geste), fleche tenue + petits coups seulement sous un seuil... Dis pour chacune ce qu'elle predit, en t'appuyant sur les doses deja jouees (reaction 0/100/200/300 ms -> palier 10,2/9,7/6,9/4,9 ; sans-coups +3,9 ; sans-suivi +0,6). Si la bonne reponse demande de changer doigts.js (par exemple une reaction seulement aux surprises), dis-le et decris le changement, en sachant qu'il ouvre une nouvelle epoque pour la selection du Ryzen.` },
  { cle: 'autopsie-paliers-7-12', texte: `TON ANGLE : OU ET COMMENT MEURENT LES BOTS A MAIN HUMAINE AUX PALIERS 7 A 12, ET QUELS GENES OU REGLES LES SAUVENT. Travaille sur les parties deja jouees (les .json.gz des dossiers de la table BARREAUX de ml/ecurie/echelle.js : temoin, champion-ryzen, sans-coups, reaction-50, machine ; plus ml/ecurie/etude/figures-et-raccourcis/parties/suivi-temoin : 192 courses du temoin ; ml/ecurie/etude/contre-coups/parties/ ; et les 16 parties de Sacha). Pour chaque mort survenue aux paliers 7 a 12 : la map, la cause, ce qui s'est passe dans les 5 secondes d'avant (au sol ou en vol, sortie voulue ou subie, vitesse, nitro allumee ou non, distance au bord, virage) : construis la table des scenarios de mort par pilote et compare a la main de machine (qui tient ces paliers avec le MEME cerveau : qu'est-ce qu'elle ne fait pas ?) et a Sacha. Puis cherche le remede le moins cher : (a) des GENES existants (ml/evolution/genome.js : BORNES ; valeurs chez c0025 et chez le champion f2eca54ee99c ; ce que la selection du Ryzen a deja bouge) qui rendraient le pilote plus prudent LA ou il meurt (vitesse sure en virage, nitro coupee selon le volant ou la map, marge au bord, facons de se rattraper en vol) : le « prudent » de l'expert a tenu 0,38 au palier 22 avec la main machine, ses trois reglages n'ont jamais ete essayes avec une main humaine ; (b) sinon une regle de quelques lignes dans le texte du pilote. Donne les valeurs exactes et fabrique les textes (par le patron de handicap-essai/fabriquer.js : changer g.A[cle], reparer, valider, ecrirePilote) dans ton dossier de notes, sur la base du champion du Ryzen ; verifie qu'ils se chargent sans jouer. Dis aussi franchement si les morts des paliers 7 a 12 sont d'un type qu'aucune prudence ne regle (le delai lui-meme).` },
  { cle: 'forme-de-l-echelle', texte: `TON ANGLE : LA FORME DE L'ECHELLE ENTIERE, DE 1 A 30, ET CE QUI EST LIVRABLE. Suppose qu'on dispose d'une famille de pilotes ranges par « palier tenu » (aujourd'hui : main lente 0, temoin 3, champion 6, fleche tenue 6, puis rien d'humain ; machine 20). Reponds, chiffres a l'appui (parties des joueurs dans ml/bot/etalon/, lues directement ou par ml/bot/mesures.js, jamais etalon.js ; parties des barreaux) : (1) QUE DOIT FAIRE UN BOT DE NIVEAU N AU-DESSUS ET AU-DESSOUS DE N pour « mourir comme un joueur » de ce niveau ? Mesure chez Sacha (record 28, tient jusqu'a 12) et Leo la forme de la courbe des morts par palier, le moment et la cause des morts, la part de parties courtes ; deduis la courbe cible d'un bot de niveau N (par exemple : sous 0,4 jusqu'a N, puis une montee comme celle de Sacha au-dela de 12) et dis comment l'obtenir a partir d'un pilote plus fort que N (une main qui se degrade avec le palier ? un plafond de prudence ? rien du tout, la montee naturelle suffit-elle ?) : regarde si la montee naturelle des barreaux existants au-dela de leur palier tenu ressemble a celle de Sacha ou est trop brutale ; (2) les deux definitions du niveau (record sur 20 parties, palier tenu) : propose la presentation honnete qui sert le matchmaking (un joueur dont le record est R doit rencontrer quel bot ?), avec la table de correspondance mesuree et ses incertitudes ; (3) L'AUDACE PAR NIVEAU : figures en l'air, raccourcis, hauteur de vol, frenesie : quelles cibles par niveau (un debutant ne fait pas 3 figures par minute ; Leo 0,47), d'apres le profil de Sacha par tranche de paliers et Leo ; (4) LA PREUVE D'« HUMAIN » avec deux joueurs enregistres : le juge automatique ne sait dire que « pas Sacha » ; dessine un test a l'aveugle faisable cette semaine (videos melangees sans etiquette : verifie dans ml/ecurie/portfolio/outils/video-neurones/ si l'outil sait filmer une partie de JOUEUR a partir de ses touches ou de son enregistrement, lis son LISEZ-MOI et son code, sans rien lancer), le nombre de videos et la regle de verdict ecrite d'avance ; (5) LE LIVRABLE : ce que doivent contenir ml/ecurie/profils/ et ml/ecurie/paquet/ (PLAN.md § 3, ETAPES.md etapes D-E-F) pour qu'un bot de chaque niveau soit « livre », et le format exact d'un nouveau ECHELLE.md (colonnes, definitions, limites dites) ; (6) la seconde chance : les bots forts la prennent 38 fois sur 48, Sacha 2 sur 16 : quelle regle. Ton dessin ne fabrique pas de pilote : il dit a quoi doit ressembler l'echelle finie et quels essais manquent pour la remplir, dans l'ordre.` },
]

const DESSIN = {
  type: 'object',
  properties: {
    angle: { type: 'string' },
    diagnostic: { type: 'string', description: 'la cause trouvee, en dix lignes, avec les chiffres recalcules' },
    preuves: { type: 'array', items: { type: 'object', properties: { enonce: { type: 'string' }, source: { type: 'string' }, verifie: { type: 'string', enum: ['recalcule', 'relu dans le fichier', 'rapporte'] } }, required: ['enonce', 'source', 'verifie'] } },
    propositions: { type: 'array', items: { type: 'object', properties: {
      nom: { type: 'string' },
      idee: { type: 'string' },
      changement_exact: { type: 'string', description: 'genes, bloc PROFIL, ou lignes de code avant/apres, avec fichier:ligne' },
      fichier_fabrique: { type: 'string', description: 'chemin du texte de pilote fabrique dans le dossier de notes, ou vide' },
      se_charge: { type: 'boolean' },
      prediction: { type: 'string', description: 'chiffree : morts par minute aux paliers 7-9 et 10-12, palier moyen, figures, ce qui la contredirait' },
      essai_decisif: { type: 'string', description: 'graines, nombre de courses, duree de mur a trois a la fois, regle de verdict ecrite d avance' },
      respecte_main_humaine: { type: 'string' },
      risques: { type: 'string' },
      chance_de_reussir: { type: 'string', description: 'un pourcentage honnete et pourquoi' },
    }, required: ['nom', 'idee', 'changement_exact', 'prediction', 'essai_decisif', 'respecte_main_humaine', 'risques', 'chance_de_reussir'] } },
    ce_que_je_n_ai_pas_pu_etablir: { type: 'array', items: { type: 'string' } },
  },
  required: ['angle', 'diagnostic', 'preuves', 'propositions', 'ce_que_je_n_ai_pas_pu_etablir'],
}

phase('Dessiner')
const dessins = (await parallel(ANGLES.map(a => () =>
  agent(COMMUN + '\n' + a.texte + `\n\nRENDS : ton diagnostic (la cause, chiffres recalcules par toi), tes preuves, et tes propositions, chacune avec le changement EXACT, sa prediction chiffree, l'essai le moins cher qui la tranche (48 courses naturelles d'un pilote a main humaine = environ 25 a 35 min de mur a trois a la fois ; une epreuve a palier impose : 16 graines a 2 paliers = 35 a 45 min), et ta chance honnete de reussir.`,
    { label: 'dessin:' + a.cle, phase: 'Dessiner', schema: DESSIN })
    .then(d => d ? Object.assign({ cle: a.cle }, d) : null)
))).filter(Boolean)
log(dessins.length + ' dessins sur ' + ANGLES.length)

phase('Juger')
const LENTILLES = [
  { cle: 'ca-tiendra-le-palier', texte: `TA LENTILLE : EST-CE QUE CA FERA VRAIMENT TENIR UN PALIER DE PLUS ? Pour chaque proposition, va lire le code cite (modele.js, doigts.js, genome.js, les textes fabriques dans le dossier de notes) et les parties : le changement fait-il ce que son auteur dit ? le diagnostic est-il soutenu par les chiffres, ou par trois morts ? un essai deja fait le contredit-il (prevoit, copie-15, fautes, sans-suivi, expert-une-molette) ? la prediction est-elle plausible au vu des doses deja jouees ? Pars du principe que la proposition echouera et cherche pourquoi.` },
  { cle: 'c-est-humain', texte: `TA LENTILLE : EST-CE QUE CA RESTE HUMAIN, ET EST-CE QUE CA SERT LE BUT DE SACHA ? Pour chaque proposition : respecte-t-elle « pas de reflexes surhumains » de facon defendable devant lui (pas par un jeu de mots sur un reglage) ? le bot aura-t-il l'air plus ou moins humain (vols, figures, raccourcis, slalom, facon de mourir) ? une proposition qui gagne des paliers en rendant le bot timide ou raide va contre « des figures et des raccourcis » : dis-le. Verifie les mesures citees sur les joueurs en relisant les parties.` },
  { cle: 'l-essai-est-honnete', texte: `TA LENTILLE : L'ESSAI PROPOSE TRANCHE-T-IL, ET COMBIEN COUTE-T-IL ? Pour chaque proposition : l'essai decisif a-t-il assez de courses pour voir l'effet annonce (les essais d'avant, a 11-16 epreuves par palier ou 48 graines, ne voyaient qu'un tres gros effet : calcule la puissance avec les variances des lots deja joues) ? la regle de verdict est-elle ecrite d'avance et non contournable ? les graines sont-elles les bonnes (i = 0 a 47 pour entrer dans l'echelle, i >= 192 pour affirmer « mieux » ; epreuve : i >= 48) ? les commandes sont-elles justes (relis le lanceur cite sans le lancer) ? la duree de mur est-elle realiste a trois courses a la fois sur 4 coeurs ? Propose pour chaque proposition l'essai minimal correct.` },
]
const VERDICT = {
  type: 'object',
  properties: {
    lentille: { type: 'string' },
    notes: { type: 'array', items: { type: 'object', properties: {
      angle: { type: 'string' }, proposition: { type: 'string' },
      note_sur_10: { type: 'number' },
      ce_qui_tient: { type: 'string' }, ce_qui_ne_tient_pas: { type: 'string' },
      erreur_factuelle_trouvee: { type: 'string' },
      correction_a_apporter: { type: 'string' },
    }, required: ['angle', 'proposition', 'note_sur_10', 'ce_qui_tient', 'ce_qui_ne_tient_pas', 'correction_a_apporter'] } },
    meilleure_piste: { type: 'string' },
    ce_que_personne_n_a_vu: { type: 'string' },
  },
  required: ['lentille', 'notes', 'meilleure_piste', 'ce_que_personne_n_a_vu'],
}
const verdicts = (await parallel(LENTILLES.map(l => () =>
  agent(COMMUN + `\nTU ES UN RELECTEUR ADVERSE. Quatre dessinateurs ont rendu les dessins ci-dessous (JSON). Leurs fichiers sont dans ${NOTES}\\dessins\\. ` + l.texte + `\nNote CHAQUE proposition de CHAQUE dessin sur 10 (10 = je parierais dessus), avec ce qui tient, ce qui ne tient pas, toute erreur factuelle trouvee en relisant le code ou les parties, et la correction a apporter. Finis par la meilleure piste selon ta lentille et par ce que personne n'a vu.\n\nLES DESSINS :\n` + JSON.stringify(dessins),
    { label: 'juge:' + l.cle, phase: 'Juger', schema: VERDICT })
))).filter(Boolean)
log(verdicts.length + ' verdicts sur ' + LENTILLES.length)

phase('Synthese')
const PLAN = {
  type: 'object',
  properties: {
    en_dix_lignes: { type: 'string' },
    essais_classes: { type: 'array', items: { type: 'object', properties: {
      rang: { type: 'number' }, nom: { type: 'string' }, pourquoi: { type: 'string' },
      pilote: { type: 'string', description: 'chemin du texte fabrique dans le dossier de notes, ou la recette exacte pour le fabriquer' },
      corrections_des_juges_integrees: { type: 'string' },
      pari: { type: 'string', description: 'le texte du pari a commiter avant de jouer : mesure, seuils, graines, ce qui fait dire oui, non, rien de net' },
      courses: { type: 'string' }, duree_de_mur: { type: 'string' },
      note_moyenne_des_juges: { type: 'number' },
    }, required: ['rang', 'nom', 'pourquoi', 'pilote', 'pari', 'courses', 'duree_de_mur'] } },
    forme_de_l_echelle: { type: 'string', description: 'ce qu il faut retenir du dessin de l echelle : colonnes, definition du niveau, courbe cible, preuve d humain, livrable' },
    a_ne_pas_faire: { type: 'array', items: { type: 'string' } },
    decisions_pour_sacha: { type: 'array', items: { type: 'string' } },
    desaccords_entre_juges: { type: 'array', items: { type: 'string' } },
  },
  required: ['en_dix_lignes', 'essais_classes', 'forme_de_l_echelle', 'a_ne_pas_faire', 'decisions_pour_sacha', 'desaccords_entre_juges'],
}
const plan = await agent(COMMUN + `\nTU FAIS LA SYNTHESE. Quatre dessins et trois verdicts adverses suivent. Rends LE PLAN D'ESSAIS de la nuit, classe : au plus six essais, chacun avec le pilote a jouer (verifie que le fichier existe dans ${NOTES}\\dessins\\ et qu'il integre les corrections des juges ; sinon donne la recette exacte), le texte du pari a commiter avant de jouer, les courses et la duree de mur a trois a la fois. Mets en tete ce qui a la meilleure chance de faire tenir un palier de plus a une main humaine sans perdre figures et raccourcis ; ecarte ce que deux juges sur trois descendent, et dis-le. Ajoute ce qu'il faut retenir de la forme de l'echelle, ce qu'il ne faut pas faire, les decisions qui reviennent a Sacha (une phrase chacune), et les desaccords entre juges que tu n'as pas pu trancher. N'invente rien : chaque chiffre vient des dessins, des verdicts ou d'un fichier que tu relis.\n\nLES DESSINS :\n` + JSON.stringify(dessins) + `\n\nLES VERDICTS :\n` + JSON.stringify(verdicts),
  { label: 'synthese', phase: 'Synthese', schema: PLAN })

return { plan, verdicts, dessins }
