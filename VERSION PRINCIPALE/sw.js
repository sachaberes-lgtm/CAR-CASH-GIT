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
const CACHE = 'cashcar-v1817'; /* v1817 (2026-12-31) : au Studio, la caisse se pose pile sur la route ; au ralenti, une chute rapide lui faisait traverser le bitume un instant (JOURNAL.md, LA POSE). v1816 (2026-12-30, Sacha : « un mode studio où les gens pourront filmer leur truc ») : LE STUDIO, au garage du site (?sans=studio = l'avant). v1815 (2026-12-25, Sacha a choisi « B ») : au canyon la nuit, sur ordinateur, les rubans bleu vif des parois deviennent des veines mauve pâle (?sans=cynuitdouce = l'avant). v1812 (2026-12-25, session finale de l'ordinateur, Sacha : « chaque ordinateur, ça détecte automatiquement et ça booste le jeu », « les montagnes chinoises clignotent ») : l'ordinateur se règle tout seul dès la première visite (?sans=detectpc = avant) ; Jade, canyon, nuages, espace et ville sans clignotement ; départ en course préparé sous le voile ; réunion avec la session du Mac (v1791 à v1811) — passation/FINALE-RAPPORT.md */ /* v1786 (2026-12-24, passe de sortie, Apple) : plus de carreau, cœur ni trèfle au logo et à l'intro ; le nombre de pilotes en ligne est le vrai (affiché à partir de 20) ; les règles en ligne disent que l'ordinateur prend les places vides ; dans l'app, ENTRER UN CODE devient RESTAURER MA SAUVEGARDE */ /* v1785 (2026-12-24, passe de sortie) : le SURVIVANT en anglais (multi/multi-langue.js ; sans=mulangue = avant), écrans du multi et du garage corrigés sur petits téléphones · v1781 (2026-12-16, Sacha : « les bots se sont tous envolés dans l'espace, ils ne mouraient même pas ») : SURVIVANT — la même route pour tous, pour de bon : la mémoire des routes de l'appareil (sac des routes uniques de l'espace et de Jade, pioche de l'orbite, grottes vues) repart de zéro à chaque course à plusieurs et celle du solo revient après ; l'horloge ne borne plus les reprises du tirage de l'espace en multi (sans=routevierge = avant) ; relevé dbgBotsRoute() · v1780 (2026-12-16, Sacha) : le mode spectateur éteint (?avec=spectateur), pas de final spin après une course à plusieurs (RUNX.multi), le code « classe d / b / a » · v1779 (2026-12-16 après-midi, retour de Sacha sur l'iPhone) : lots H, J, K éteints par défaut (?avec=filmtot,questiondouce,photofin), le serpent natif reposé au retour dans l'app avant le film (?sans=serpentretour) · v1778 (2026-12-16, retour-iphone-fable) : le main (v1746) fusionné dans la branche du démarrage iPhone — le démarrage de l'ordinateur (v1744), le départ du Survivant refait (v1745), la conformité Apple (777, décor nettoyé, modération du Survivant, v1745-v1746) ; les deux lissages des rivaux réunis.  v1777 (2026-12-16, lot K) : au téléphone, l'écran de fin du Survivant ne prend plus de photo NEUVE des caisses des bots (1,3 s de gel en un appel sur l'iPhone, au retour au menu) — celles déjà prises s'affichent, les autres gardent leur silhouette (sans=photofin = avant).  v1776 (2026-12-16, lot J) : au téléphone, une fois le film parti, le guichet ne pose plus sa question « as-tu fini ? » juste après une image longue ou une question lente — elle attendait derrière tout ce qui venait d'être envoyé à la puce, jusqu'à 761 ms (sans=questiondouce = avant).  v1775 (2026-12-16, lot I) : au téléphone le filet du guichet (lecture forcée d'un programme pas rendu) compte en temps VU et passe de 20 à 45 s — il ne fige plus le jeu au retour d'un téléphone posé ni pendant la liaison lente du premier lancement (sans=filetvu = avant).  v1774 (2026-12-16, lot H) : au téléphone le film n'attend plus tout le paquet « menu » — il part dès que les passes et la caisse sont liées, ou à 20 s de temps vu au lieu de 47 ; le reste se lie pendant le film et la boule l'attend (sans=filmtot = avant ; filmtotmax=NN règle le plafond).  v1765 (2026-12-14, demarrage-iphone-fable, lot 6) : SURVIVANT — au téléphone les photos des bots attendent le repos de la puce (la silhouette en attendant), la chauffe des moteurs ne tourne pas en salle, « chargé » n'est dit au serveur qu'une fois la course prête à l'écran (sans=photorepos, sans=chargepret = avant).  v1764 (2026-12-14, demarrage-iphone-fable, lot 5) : le feu de l'atelier ne pose plus 70 images d'affilée à sa construction (une seule : sans=feupose = avant).  v1763 (2026-12-14, demarrage-iphone-fable, lot 4) : le premier lancement sans film, à l'essai (premier=fondu, éteint par défaut) ; le serpent natif tient 120 s au lieu de 45 (Swift, non compilé).  v1762 (2026-12-14, demarrage-iphone-fable, lot 3) : LES PAQUETS — au téléphone la puce ne reçoit avant la boule que ce que le menu dessine (36 programmes au lieu de 91) ; le film tourne seul ; la course puis le reste se compilent au menu, le reste au repos (sans=paquets = avant).  v1761 (2026-12-14, demarrage-iphone-fable, lot 2) : LA RELANCE DOUCE — après une coupure de la 3D, on attend qu'elle soit revenue avant de recharger, et la page relancée démarre au minimum (1 programme en vol, ni film ni chauffe du menu ; sans=ctxdoux = avant).  v1760 (2026-12-14, demarrage-iphone-fable, lot 1) : LE GUICHET DE LA PUCE — au téléphone un seul endroit envoie les programmes à la puce (2 en vol) et l'interroge ; les photos, les passes et le vent ne lisent plus de force (sans=guichet = avant).  v1753 (2026-12-14, bots-saccades vague 3) : rivaux qui atterrissent sans passer sous la route (botsatterrit).  v1747 (2026-12-14, bots-saccades vague 2) : plus de gels simulés des bots (serveur, GELS_BOTS=1 = avant), relevé dbgBotsTrace('x').  v1744 (2026-12-14, bots-saccades) : rivaux sans saccade — borne de vol depuis l'arrivée de la pose, trajectoire avec accélération, heure de l'image (botslisses).  v1742 (2026-12-13, opti-present-sauts) : rivaux au présent sans saut (presentsur).  v1739 (2026-12-13, survivant-finitions-tel + main v1738) : SURVIVANT — un seul bouton NITRO au départ, la voiture regardée en spectateur cadrée comme en course, l'écran épuré ; avec le podium à une cérémonie par place et TES GAINS animés */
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
