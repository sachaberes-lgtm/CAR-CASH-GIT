/* CASH CAR — service worker minimal : installable + offline.
   Stratégie : network-first pour la navigation (index toujours frais),
   cache-first pour le statique (moteur 3D, audio, icône). */
/* ⚠ LE NUMÉRO DE CACHE EST UN LEVIER, PAS UNE DÉCORATION.
   `activate` SUPPRIME tout cache dont le nom diffère de `CACHE` : changer ce numéro purge donc
   d'un coup l'ancien index.html et les anciens médias. Il FAUT l'incrémenter à chaque fois qu'un
   ASSET change (morceau, icône…), sinon les navigateurs qui ont déjà visité le jeu continuent de
   servir l'ancienne version — indéfiniment, et sans le moindre message d'erreur.
   ⚠ (2026-12-09, passe debug Vercel) SAUF vendor/ ET assets/ : vercel.json les sert « immutable » un an et le fetch du statique passe par le cache HTTP. Un fichier de vendor/ ou d'assets/ REMPLACÉ SOUS LE MÊME NOM reste l'ancien chez les joueurs déjà venus, même après le +1 : il lui faut un NOUVEAU NOM ou un ?v= +1 sur TOUTES ses références (ex. ccsymboles.woff2?v=1 dans tete.html ET socle-1.css).
   L'HISTORIQUE DES NUMÉROS (v2 → v624) est rangé à la fin de JOURNAL.md, section « L'HISTORIQUE DU CACHE (ex-sw.js) » (2026-10-18,
   Sacha : « vider l'historique de sw.js » — 272 Ko de notes que chaque joueur retéléchargeait à chaque version). ICI, UNE SEULE
   LIGNE : à chaque version on REMPLACE la ligne `const CACHE` ci-dessous (numéro +1, une note courte), sans garder l'ancienne en
   commentaire ; le détail d'une version va dans sa section du journal. */
const CACHE = 'cashcar-v1674'; /* v1674 (2026-12-12, GAMEPLAY ENFANTS — Sacha, la v1669 au pouce : « le magnétisme en airtime est trop fort, il te ramène trop brutalement au milieu […] un léger magnétisme aussi sur la route […] ça accompagne le mouvement du joueur, s'il veut aller ailleurs tu vas pas le forcer ») L'AIDE EN VOL REFAITE : elle ne vise plus le milieu (rien au-dessus de la route), ne courbe que la trajectoire qui va sortir, ~5 fois moins fort, en fondu, et lâche dès que le pouce bouge ; L'AIDE DE BORD SUR LA ROUTE : la caisse qui s'en va vers le bord est redressée vers le parallèle, sauf si le pouce l'y envoie — code/gameplay/aide-discrete.js. v1673 (2026-12-12, Sacha) OPTIMISATION FINALE MOBILE : la boutique sans à-coups (la caisse gardée, la doublure pendant les vignettes, peintures qui glissent, coins rognés) et en PARCOURS (le caddie en dernier onglet, équiper mène au rayon suivant) ; avec le FINAL SPIN et le pouvoir VITESSE +25% de main. v1670 et v1671 (2026-12-12, Sacha) FINAL SPIN : une récompense ne se saute plus en spammant, le 7 a sa scène plein écran ; LE POUVOIR VITESSE (le citron) donne +25% au lieu de ×2. v1669 (2026-12-12, GAMEPLAY ENFANTS — Sacha, devant la v1668 : « non, tout le monde doit avoir les mêmes aides ») LES MÊMES AIDES POUR TOUS : plus de niveau d'aide par joueur ni de réglage automatique, plus rien dans la sauvegarde ; cinq nombres fixes et légers (virages suivis à 35 %, cap qui revient, volant 10 % plus doux, retour vers la route en vol pouce lâché, pose 2,5 m plus large et 15° de travers pardonnés) ; ROULE OU CRÈVE retiré pour tous, sa mission secrète cachée — code/gameplay/aide-discrete.js. v1668 (2026-12-12, GAMEPLAY ENFANTS — Sacha : « le jeu est trop difficile à jouer pour les enfants », puis son tri idée par idée) L'AIDE DISCRÈTE : un niveau d'aide 0-1 que le jeu règle seul d'après la durée des parties (virages suivis, cap qui revient pouce lâché, volant un peu plus doux, plus de ROULE OU CRÈVE, retour vers la route en vol pouce lâché, pose plus large et de travers pardonnée) ; rien à l'écran, rien ne change pour un joueur qui tient ses parties ; ni rail, ni vies, ni vol allongé — voir code/gameplay/aide-adaptee.js. v1667 (2026-12-10, passe debug Vercel) : 7e audit PC (Firefox : puces Iris Xe/Radeon iGPU plus prises pour anciennes, console sans avertissement autoplay ; Brave : cœurs/mémoire falsifiés ignorés). v1666 (2026-12-10, passe debug Vercel) : 6e audit PC (survol boutique/inventaire, texte inerte du cadre retiré, préchauffage sans doublon, ids de l'étal, une seule copie HTML en cache). v1665 (2026-12-10, passe debug Vercel) : 5e audit PC (fenêtres : un seul clic par Entrée, focus rendu ; inventaire, ACHETER, CONFIDENTIALITÉ et MISSIONS au clavier ; FIGURES masqué au clavier). v1664 (2026-12-10, passe debug Vercel) : 4e audit PC (tout au clavier : pause, fenêtres, réglages, garage, inventaire ; polices du cadre ; repère main ; fêtes nettes). v1663 (2026-12-10, passe debug Vercel) : 3e audit PC (vent ancien en points, CLIQUE cadeau/figures, réglages du doigt masqués au clavier, rappel des figures au bord, achats en euros expliqués sur le site, confidentialité du site). v1662 (2026-12-10, passe debug Vercel) : 2e audit PC (netteté vent/portail/intro/offre, molette du garage, Entrée en fin de partie, Firefox sans zoom). v1661 (2026-12-10, Sacha : « au premier démarrage, ça met trop de temps ») LE FILM LIE LE RESTE : au premier lancement (shaders jamais compilés), le film part dès que tout est lancé, sans attendre la liaison de la 1re image, et la puce finit de lier pendant le film — voir passation/DEMARRAGE-FROID.md · v1660 (2026-12-10) : audit PC (contexte audio au 1er geste, Tab et flèches, CLIQUE partout, densité d'écran, RELANCER après 404). v1659 (2026-12-10) : console PC propre (préchargements, bannière), CLIQUE sur ordi. v1658 (2026-12-10, passe debug Vercel) troisième chasse et vérification finale : onglet passif qui reprend la main quand l'actif se ferme sous ses yeux, HOME pendant une bascule finie à l'accueil, chiffre VERSÉS juste après le ×2, Top 10 gardé après seconde chance puis RECOMMENCER, leçon quittée hors du Top 10, pas de pigeons dans la grotte. v1657 (2026-12-09, passe debug Vercel) chasse par scénarios : étape FIGURE de l'auto-école, pub après une leçon quittée, jeton SPIN traduit, doigt perdu au garage, écran de fin avec un doigt posé, toasts de remboursement, langue du cadre PC, révélation pendant le JOUER, vieilles sauvegardes remboursées juste. v1656 (2026-12-09, passe debug Vercel) chasse aux bugs : double tap ACHETER, partie reprise comptée deux fois, onglet du bfcache périmé, cœur du FINAL SPIN après QUITTER, HOT ROD palier 10, HOME pendant une bascule, Échap pendant l'explosion, roulement de LA RÉGIE en pause. v1655 (2026-12-09, passe debug Vercel) relecture finale : stockage persistant au premier geste, réclames CRYPTOCITY rendues, onglet passif qui ne vole plus le verrou, tampon PREMM libéré au plafond, chromes de LA FÉLINE. v1654 (2026-12-09, passe debug Vercel) 39 correctifs mineurs vérifiés deux fois (missions, sons, traces, portails, canyon étalé au téléphone, grotte, nuages, intro muette, garage, pads, sfx v17…). v1653 (2026-12-09, passe debug Vercel) mineurs : vitrail.js seulement avec les singes, éclat de mort coupé en mouvement réduit, capteur ERR: réservé au dev, plaque ×2 de la mort. v1652 (2026-12-09, passe debug Vercel) mineurs : creux des crânes sombres, serrure et essuie-glace du ROUGE-GORGE, écrans 168-179 Hz à 60 i/s, fondu de l'atelier au temps. v1651 (2026-12-09, passe debug Vercel) la découpe du COMBI (~265 ms PC) se paie à la préchauffe du menu, plus au garage. v1650 (2026-12-09, passe debug Vercel) moteurs : géométries fusionnées sans index identité ni UV inutiles (~9,6 Mo). v1649 (2026-12-09, passe debug Vercel) textures de moteur paresseuses (alu, carbone, fonte, croûte) et paliers 2-30 sortis avant les matières génériques : ~70-100 ms de moins avant le premier écran. v1648 (2026-12-09, passe debug Vercel) l'argent de l'atelier bâti dans deux tampons préalloués (mêmes sommets, ~20 ms de moins). v1647 (2026-12-09, passe debug Vercel) Safari iPhone en onglet : sept hauteurs en 100vh doublées en 100dvh (inventaire, boutique, plaque, mort, final spin). v1646 (2026-12-09, passe debug Vercel) sfx.js v16 : l'éviction rend aussi la mémoire des sons JOUÉS (voix finies lâchées). v1645 (2026-12-09, passe debug Vercel) chauffe des fruits-pouvoirs réessayée (plus abandonnée), compteur d'aura hypnotique, chauffe des moteurs « première fois » enfin active au garage. v1644 (2026-12-09, passe debug Vercel) LA FÉLINE : sa coque n'est plus écrasée à 172 triangles (moitié de la peinture) et ne change plus selon la peinture achetée. v1643 (2026-12-09, passe debug Vercel) final spin : le lot est versé même si la page part pendant les rouleaux ; un PC qui bute à 30 i/s n'est plus pris pour un écran à 30 Hz. v1642 (2026-12-09, passe debug Vercel) ordinateur : la chauffe de l'intro se paie juste après le script (plus dans la fenêtre de calme), les polices des figures se chargent comme une étape. v1641 (2026-12-09, passe debug Vercel) service worker : le statique manquant est revalidé (no-cache) et le cache neuf est réamorcé après une mise à jour (le jeu redémarre hors ligne). v1640 (2026-12-09, passe debug Vercel) figures sur la route : la nitro est rendue quand une figure est plantée, et une image lente au double-tap n'avorte plus la figure. v1639 (2026-12-09, passe debug Vercel) un niveau terminé n'est plus compté deux fois (peintures, livrées) ; les missions de collection sont jugées dès l'ouverture de l'écran MISSIONS. v1638 (2026-12-09, passe debug Vercel) la voiture de la semaine reste la même d'une session à l'autre (san() la gardait pas) ; la préchauffe du menu ne découpe plus la tôle du TOFU, retiré. v1637 (2026-12-09, passe debug Vercel) LA TERRE DE L'ORBITE PEINTE PAR ÉTAPES : plus peinte d'un bloc au chargement (350-490 ms sur ordinateur), mais au menu par tranches de 5 ms ; même image au pixel près. v1636 (2026-12-09, passe debug Vercel) l'onglet passif qui revient devant les yeux se recharge (hors course) au lieu de jouer sans sauvegarder ; sur PC, le cadre du jeu est posé dès le début du corps (le HTML n'est plus téléchargé deux fois à la suite). v1635 (2026-12-09, passe debug Vercel) la musique de course FIGÉE des morceaux du tirage est publiée sur le site (outils/publie-musique-figee.cjs) : le téléphone ne joue plus ces morceaux en direct. v1634 (2026-12-09, passe debug Vercel) le canyon : cyNiveauEau embarquée dans le travailleur (sans elle, le monde du canyon retombait sur le fil principal) ; le banc du poste mesuré sur 60 ms (un PC puissant ne part plus ALLÉGÉ par erreur, les postes déjà classés refont la mesure une fois). v1633 (2026-12-09, passe debug Vercel) LA BANQUE DE SONS SANS WAV : les 76 tampons cuits en PCM faute de ffmpeg sur le Mac (JOURNAL, « une cuisson complète avec ffmpeg la repassera en MP3 ») repassent en MP3 32 kHz comme les autres ; banque ?v=42. v1632 (2026-12-09, passe debug Vercel) correctifs sûrs de l'audit : ciel du HOME plus relu au menu, nuages du palier 0 allégés, police des symboles versionnée, silhouettes MISSIONS, nitro pleine sans animations mortes, toasts en pause, onglet dupliqué, clic tenu sur PC clavier, zoom du PC allégé, grotte pré-bâtie, Jade et orbite au démarrage, édit de la triade coupée avec la musique. v1631 (2026-11-26) deux voitures modelées au kit poli de LÉONIE : LE TORO NOIR (l'Aventador noire, place 90, légendaire) et LA PISTARDE (la GT3 RS blanche, sans stickers de la marque, place 91, épique) — feux, pots et traînées de lumière sur leurs vraies pièces. v1630 (2026-11-25) LA VERSION VERCEL FINALE : la barre d'air time revient sur le site (ordinateur et téléphone au navigateur, pas dans l'app ; ?sans=barreair), Jade dégagé (les pics ne tombent plus sur la route, îlots écartés ; ?sans=jadepics,jadedegage), canyon sans griffures noires en blocs sur l'ordinateur au maximum (?sans=cyfiss, ?cyfiss=N), CHAT POP-TART et LA PIZZA EXPRESS retirés du jeu, le code « uhd » ne ment plus hors téléphone, copie publiée allégée (mer de nuages en webp, musique-moteur.json compacté, sons de la forêt retirés). v1629 (2026-11-24) la pub AdMob de l'app iPhone 1.1.0 (134) rejoint main (rien ne change sur le site). v1628 (2026-11-24) téléphone brûlant, Jade nuit et pluie retirées, canyon aux lits adoucis, quatre voitures retirées. */
const CORE = ['./', './manifest.webmanifest']; /* (2026-12-10, passe debug Vercel) plus d'icon.svg : rien ne la cite (le manifeste et la page ont les PNG de assets/icons) */ /* (2026-12-10, passe debug Vercel) plus de './index.html' ici : /jouer/index.html est une AUTRE adresse que /jouer/ pour le cache HTTP, et l'installation (au load du premier lancement, pendant le film) retéléchargeait le document entier une 3e fois (221 Ko compressés, après le cadre et la colonne). './' (déjà en cache, revalidé en 304) sert de copie hors ligne jusqu'à la 1re navigation rangée sous './index.html' (voir « navigate ») */

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // (2026-10-15 soir, LA RÉGIE ADSENSE) rien qui vienne d'AILLEURS que le site : le script de Google, ses pubs, ses images ne passent JAMAIS
  // par ce cache — cache-first les aurait figés jusqu'au prochain numéro de CACHE (des pubs périmées, un script de régie gelé). Le jeu ne
  // charge rien d'autre hors du site (three.js et la police sont dans vendor/).
  if (new URL(req.url).origin !== self.location.origin) return;
  // version.json (LA MISE À JOUR TOUTE SEULE, 2026-10-01) : le commit publié, lu par le jeu pour savoir s'il est en retard —
  // JAMAIS servi ni rangé par le cache (cache-first le figerait, et chaque lecture ?t=… ajouterait une entrée).
  if (/\/version\.json$/.test(new URL(req.url).pathname)) return;
  // (2026-11-07, finition) une requête PARTIELLE (en-tête Range : l'<audio> de la musique sous Safari) va au réseau : `caches.match` lui aurait
  // répondu le fichier ENTIER en 200, que WebKit refuse parfois pour un média (musique muette hors ligne ou au second lancement en PWA).
  if (req.headers.has('range')) return;

  // Navigation (chargement de la page) : réseau d'abord → toujours la dernière version,
  // repli sur le cache si hors-ligne.
  // ⚠ `{cache:'no-store'}` EXPLICITE (2026-09-05) : sans lui, ce `fetch()` reste soumis au cache
  // HTTP ORDINAIRE du navigateur (disque/mémoire) — un simple rechargement (pas un hard-refresh)
  // pouvait donc être satisfait SANS AUCUN aller-retour réseau, malgré le commentaire « toujours la
  // dernière version » : le SW appelait bien fetch(), mais fetch() lui-même retombait sur du vieux.
  // Symptôme rapporté : des changements pourtant en ligne (index.html neuf sur le serveur) restaient
  // invisibles en jeu. `no-store` force un VRAI aller-retour, à chaque navigation, sans exception.
  if (req.mode === 'navigate') {
    e.respondWith(
      // (2026-10-12, passe qualité) `no-cache` au lieu de `no-store` : toujours un VRAI aller-retour (le serveur revalide, rien de
      // vieux ne passe), mais une page inchangée répond 304 — `no-store` retéléchargeait les 5 Mo (1,8 compressés) à CHAQUE lancement,
      // deux fois sur l'ordi (le cadre puis la colonne). Et on ne range comme copie hors ligne QUE la page du jeu, et seulement en 200 :
      // une 404/500 de Vercel, ou une page d'outil, devenait la copie hors ligne.
      fetch(req, { cache: 'no-cache' })
        .then(r => { const p = new URL(req.url).pathname; if (r && r.ok && /\/(index\.html)?$/.test(p)) { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp).then(() => c.delete('./'))).catch(() => {}); /* (2026-12-10, passe debug Vercel) une seule copie hors ligne de la page : './' (rangée à l'installation) part dès que './index.html' existe, au lieu de garder deux fois le même Mo */ } return r; })
        .catch(() => caches.match('./index.html').then(r => r || caches.match('./')))
    );
    return;
  }

  // Statique (vendor/three.js, mp3, icône…) : cache d'abord, sinon réseau + mise en cache au passage.
  // (2026-10-07, campagne de debug avant publication) on ne range QUE les réponses complètes (200) : un 404 (un fichier pas encore livré)
  // restait en cache jusqu'au prochain numéro de CACHE, et une réponse partielle (206, l'audio servi par morceaux) faisait échouer
  // `put` en promesse non gérée. Hors ligne, sans copie : une vraie erreur réseau plutôt qu'un `undefined`.
  /* (2026-12-09, passe debug Vercel) ce qui MANQUE au cache est revalidé auprès du serveur (`no-cache` : un 304 s'il n'a pas bougé), sauf le
     seul fichier à empreinte (jeu.<empreinte>.js) : vendor/ et assets/ sont servis « immutable » un an, et un fichier remplacé sous le même nom
     revenait du cache HTTP même après un nouveau numéro de CACHE. Hors ligne, repli sur la copie HTTP comme avant. */
  const fige = /\/jeu\.[0-9a-f]+\.js$/.test(new URL(req.url).pathname);
  e.respondWith(
    caches.match(req).then(hit => hit || (fige ? fetch(req) : fetch(req, { cache: 'no-cache' }).catch(() => fetch(req))).then(r => {
      if (r && r.status === 200) { try { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)).catch(() => {}); } catch (_) {} }
      return r;
    }).catch(() => hit || Response.error()))
  );
});
/* (2026-12-09, passe debug Vercel) LE CACHE NEUF RÉAMORCÉ : après une mise à jour, le nouveau service worker purge l'ancien cache alors que la page
   a déjà tout chargé par l'ancien — le cache neuf ne gardait que index.html et le jeu ne démarrait plus HORS LIGNE au lancement suivant.
   La page envoie (desktop-banc.js, 15 s après avoir changé de service worker) la liste de ce qu'elle a chargé ; on range ce qui manque,
   du même site, en 200 seulement (le cache HTTP sert presque tout sans réseau). */
self.addEventListener('message', e => {
  const d = e.data; if (!d || d.cc !== 'garde' || !Array.isArray(d.u)) return;
  e.waitUntil(caches.open(CACHE).then(async c => {
    for (const u of d.u.slice(0, 400)) {
      try {
        const p = new URL(u, self.location.href);
        if (p.origin !== self.location.origin || /\/version\.json$/.test(p.pathname) || /\.html?$/.test(p.pathname)) continue;
        if (await c.match(p.href)) continue;
        const r = await fetch(p.href);
        if (r && r.status === 200) await c.put(p.href, r);
      } catch (_) {}
    }
  }).catch(() => {}));
});
