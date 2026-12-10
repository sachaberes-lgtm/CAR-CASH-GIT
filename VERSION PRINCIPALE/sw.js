/* CASH CAR — service worker minimal : installable + offline.
   Stratégie : network-first pour la navigation (index toujours frais),
   cache-first pour le statique (moteur 3D, audio, icône). */
/* ⚠ LE NUMÉRO DE CACHE EST UN LEVIER, PAS UNE DÉCORATION.
   `activate` SUPPRIME tout cache dont le nom diffère de `CACHE` : changer ce numéro purge donc
   d'un coup l'ancien index.html et les anciens médias. Il FAUT l'incrémenter à chaque fois qu'un
   ASSET change (morceau, icône…), sinon les navigateurs qui ont déjà visité le jeu continuent de
   servir l'ancienne version — indéfiniment, et sans le moindre message d'erreur.
   L'HISTORIQUE DES NUMÉROS (v2 → v624) est rangé à la fin de JOURNAL.md, section « L'HISTORIQUE DU CACHE (ex-sw.js) » (2026-10-18,
   Sacha : « vider l'historique de sw.js » — 272 Ko de notes que chaque joueur retéléchargeait à chaque version). ICI, UNE SEULE
   LIGNE : à chaque version on REMPLACE la ligne `const CACHE` ci-dessous (numéro +1, une note courte), sans garder l'ancienne en
   commentaire ; le détail d'une version va dans sa section du journal. */
const CACHE = 'cashcar-v1630'; /* v1630 (2026-12-10) DEUXIÈME CHANCE : la machine à sous de fin de course est retirée (reprise fixe, annoncée, rien au hasard) — build iOS 135. v1629 (2026-11-24) la pub AdMob de l'app iPhone 1.1.0 (134) rejoint main (rien ne change sur le site : la régie ne s'allume que dans l'app). v1626 (2026-11-21) FINITION DES MAPS : nappes de lave et d'eau de la grotte sans paroi dans le vide, nuit des nuages débouchée, Pic de Jade (soir moins rouge, nuit et pluie plus colorées), face nuit de Mars et Saturne, nuit/pluie/orage du canyon ; chaque lot se coupe par ?sans=nappes,couleursfinies,espacefini,jadefini,canyonfini. v1616 (2026-11-17) FAIS PLEUVOIR : les billets sortent de la vitre du conducteur, en confettis sous nitro. v1615 (2026-11-17) le canyon : la roche n'entre plus dans les tunnels (3 graines sur 8), le dedans du tube sans fissure sombre ni bouches en aplat, les cinq météos réétalonnées (soir moins rouge, routes de pluie et d'orage qui ne sortent plus blanches). v1611 (2026-11-16) la caisse ne vibre plus après une pièce à 30 images par seconde (le hoquet de la carrosserie ne s'éteignait jamais sur téléphone). v1610 (2026-11-16) les optimisations de l'app iPhone rejoignent le site (qualité par appareil, menus froids, boutique fluide, rendu net, HUD calme, mouchard des gels). v1609 (2026-11-16) moteur de l'écran de fin : la pompe du moteur vif ne cale plus (relance, repli 2D, ?diagmoteur=1). v1608 (2026-11-16) la caisse ne tremble plus quand les images sont inégales (le cap suit le virage de CETTE image). v1607 (2026-11-16) version PC : plus de touches en bas de l'écran. v1606 (2026-11-16) version PC : au moins 844 px de large, les boutons de l'accueil reprennent leur taille. v1605 (2026-11-16) boutique iPhone : le bouton ACHETER au vert du compteur. v1604 (2026-11-16) l'intro : la Terre de Fibonacci s'écrit plus lentement (≈ 6,9 s), prête au toucher une fois finie. v1603 (2026-11-16) la vraie version PC : plus de cadre iPhone sur l'ordi, touches du clavier à l'écran. v1602 (2026-11-16) l'intro : la Terre s'écrit du pôle du haut avec la suite de Fibonacci, par paquets 1, 1, 2, 3, 5, 8… v1601 (2026-11-16) la ligne COMMANDES retirée des réglages, retour au volant. v1596 (2026-11-14) LA NUIT DE FINITION iPhone rejoint main : caisse nette au nitro et sans tremblement, rubans lisses, loupe de la caisse, Jade de nuit, audit de sortie (verrou d'écran, sauvegarde, code test coupé dans l'app), boutique allégée */
const CORE = ['./', './index.html', './manifest.webmanifest', './icon.svg'];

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
        .then(r => { const p = new URL(req.url).pathname; if (r && r.ok && /\/(index\.html)?$/.test(p)) { const cp = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)).catch(() => {}); } return r; })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Statique (vendor/three.js, mp3, icône…) : cache d'abord, sinon réseau + mise en cache au passage.
  // (2026-10-07, campagne de debug avant publication) on ne range QUE les réponses complètes (200) : un 404 (un fichier pas encore livré)
  // restait en cache jusqu'au prochain numéro de CACHE, et une réponse partielle (206, l'audio servi par morceaux) faisait échouer
  // `put` en promesse non gérée. Hors ligne, sans copie : une vraie erreur réseau plutôt qu'un `undefined`.
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r && r.status === 200) { try { const cp = r.clone(); caches.open(CACHE).then(c => c.put(req, cp)).catch(() => {}); } catch (_) {} }
      return r;
    }).catch(() => hit || Response.error()))
  );
});
