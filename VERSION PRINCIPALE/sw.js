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
const CACHE = 'cashcar-v1700'; /* v1700 (2026-12-12 soir) : SURVIVANT, le pseudo à gauche et sa plaque à droite (peinte en direct, portée en course), grille de départ en escalier, carte du pouvoir (icône, nom, effet), mur de côté entre voitures, bots qui s'écartent entre eux. v1699 (2026-12-12) : SURVIVANT, ni FINAL SPIN ni jeton en multi ; spectateur : caméra derrière la route (les figures se voient), collée à la voiture, effet de nitro ; plus de pause automatique en course à plusieurs. v1698 (2026-12-12) : SURVIVANT, deux alertes de console retirées (matière des ballons du départ, blasons hors navigateur). v1697 (2026-12-12) : SURVIVANT, jauge de progression de classe (vert / rouge, curseur, montée), plus de salon privé à l'écran, nitro des adversaires visible, bouclier gardé en sauvegarde. v1696 (2026-12-12) : SURVIVANT, la distance ne bondit plus d'une piste entière au portail (faux « inactif », faux classement). v1695 (2026-12-12) : SURVIVANT, la ligne de départ en pixels (feux carrés, rappel des touches, plus de voile violet). v1694 (2026-12-12) : SURVIVANT, le corps solide : on ne traverse plus la caisse d'un autre (écarté de côté, retenu derrière). v1693 (2026-12-12) : SURVIVANT, zone de montée (25 derniers points : classe du dessus), bouclier de 3 courses après une montée. v1692 (2026-12-12) : SURVIVANT, écrans v3 : blasons de classe en pixels (bronze à flamme), entrée refaite, recherche sans décompte, HUD recalé. v1691 (2026-12-12) : SURVIVANT, les écrans UX/UI fusionnés (partie classée avec recherche, salle privée, HUD en colonne). v1690 (2026-12-12) : SURVIVANT, MULTI.chercher / MULTI.annuler (partie publique, côté jeu). v1689 (2026-12-12) : SURVIVANT, caméra d'avant les feux devant la 2e rangée, bots qui rejoignent leur trajectoire en 6,5 s. v1688 (2026-12-12) : SURVIVANT, flammes / traînées / ailes des adversaires (multi-trainees.js), parties publiques côté serveur, choix provisoire de la classe des bots à l'entrée. v1687 (2026-12-12) : SURVIVANT, la grille de départ en deux rangées de 4 au milieu de la route. v1686 (2026-12-12) : SURVIVANT, les voitures des autres ailes rentrées au sol, EN VIE / COUPERET sous les jauges. v1685 (2026-12-12) : SURVIVANT, les autres roulent dans leur VRAIE voiture (plus de silhouettes), fruits-pouvoirs étalés le long de la route, gaz tenu = plus de mauvais départ d'office, pseudos du serveur partout, classement opaque. v1684 (2026-12-12) : fusion dans mode-survivant. v1682 : l'entrée directe ?survivant=1. v1683 (2026-12-12) : la ligne de départ ne montre plus « BOT » (sauf ?botsdits=1). v1681 (2026-12-12) : + les fruits-pouvoirs SURVIVANT (grenade, ananas, pastèque, mûre, durian ; bots qui tombent ; fruits vérifiés par le serveur). v1680 (2026-12-12) : + la ligne de départ 778c7744c (silhouettes des autres d'après leur voiture). v1679 (2026-12-12) : + la ligne de départ SURVIVANT (session ESTHÉTIQUE). v1678 (2026-12-12) : intégration survivant-da — chocs v1676 (bot éjecté, pas de bélier en E), récompenses v1677, spectateur à toutes les images. v1675 (2026-12-12) : + survivant-recompenses (classes, niveau de pilote, primes), maquettes pouvoirs et trophées. v1673 (2026-12-12) : + survivant-chocs (bélier, auto-tamponneuse, les autres au présent). v1672 (2026-12-12) : survivant-da (couperet par classe, accélération auto, ABANDONNER, spectateur) avec multijoueur v1671. v1671 (2026-12-12) : multijoueur, les bots ont l'air de vrais joueurs (pseudo, classe E à S, voiture et couleur de leur classe, plus d'étiquette BOT). */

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
