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
const CACHE = 'cashcar-v1813'; /* v1813 (2026-12-25, session de Noël du Mac, huit relectures) : sauvegarde (une partie jouée stockage plein n'est plus perdue dans l'app) ; petits écrans (320, 360, 375 : JOUER, RETOUR, ANNULER, REJOUER sous le bord) ; ordinateur (filet noir, molette, SOLO / SURVIVANT au clavier, fenêtre 4:3) ; Survivant (réveil du serveur, réseau lent, revenu trop tard) ; orbite cadrée, fond des grottes, bouche des tunnels, route sous l'orage ; l'intro se passe au toucher ; un script disparu pendant une publication ne bloque plus le chargement ; ici même : réseau muet 5 s = la copie rangée part, et la page rangée l'est avec son script. Chaque correction a son `?sans=` */
const CORE = ['./', './manifest.webmanifest']; /* (2026-12-10, passe debug Vercel) plus d'icon.svg : rien ne la cite (le manifeste et la page ont les PNG de assets/icons) */ /* (2026-12-10, passe debug Vercel) plus de './index.html' ici : /jouer/index.html est une AUTRE adresse que /jouer/ pour le cache HTTP, et l'installation (au load du premier lancement, pendant le film) retéléchargeait le document entier une 3e fois (221 Ko compressés, après le cadre et la colonne). './' (déjà en cache, revalidé en 304) sert de copie hors ligne jusqu'à la 1re navigation rangée sous './index.html' (voir « navigate ») */

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE).then(() => c.match('./')).then(r => gardeJeu(c, r))).catch(() => {}));
});
/* (25/12/2026) LE SCRIPT VA AVEC SA PAGE : la copie hors ligne de la page cite jeu.<empreinte>.js, qui n'était rangé que si une page l'avait chargé par ce service worker. Une mise à jour installée
   derrière une page ouverte laissait donc une copie hors ligne qui ne démarre pas, et le lancement suivant téléchargeait ses 2,2 Mo devant le joueur. */
async function gardeJeu(c, r) {
  try { const m = r && /jeu\.[0-9a-f]{10}\.js/.exec(await r.clone().text()); if (m && !(await c.match(m[0]))) await c.add(m[0]); } catch (_) {}
}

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
    // (2026-10-12, passe qualité) `no-cache` au lieu de `no-store` : toujours un VRAI aller-retour (le serveur revalide, rien de
    // vieux ne passe), mais une page inchangée répond 304 — `no-store` retéléchargeait les 5 Mo (1,8 compressés) à CHAQUE lancement,
    // deux fois sur l'ordi (le cadre puis la colonne). Et on ne range comme copie hors ligne QUE la page du jeu, et seulement en 200 :
    // une 404/500 de Vercel, ou une page d'outil, devenait la copie hors ligne.
    /* (25/12/2026) UN RÉSEAU QUI NE RÉPOND PAS N'EST PAS UN RÉSEAU COUPÉ : la navigation attendait la réponse sans fin (métro, wifi d'hôtel) alors que le jeu entier est dans ce cache. Sans réponse au
       bout de 5 s, la copie rangée part, si elle existe ; la réponse, si elle vient ensuite, est rangée AVEC son script pour la prochaine fois. */
    let servie = false;
    const copie = () => caches.match('./index.html').then(r => r || caches.match('./')).then(r => { servie = servie || !!r; return r; });
    const reseau = fetch(req, { cache: 'no-cache' });
    e.waitUntil(reseau.then(r => { const p = new URL(req.url).pathname; if (!r || !r.ok || !/\/(index\.html)?$/.test(p)) return; const cp = r.clone(), cj = servie ? r.clone() : null;
      /* (2026-12-10, passe debug Vercel) une seule copie hors ligne de la page : './' (rangée à l'installation) part dès que './index.html' existe */
      return caches.open(CACHE).then(c => c.put('./index.html', cp).then(() => c.delete('./')).then(() => cj && gardeJeu(c, cj))); }).catch(() => {}));
    e.respondWith(Promise.race([reseau, new Promise(ok => setTimeout(ok, 5000)).then(copie).then(r => r || reseau)]).catch(copie));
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
