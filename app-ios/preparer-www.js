#!/usr/bin/env node
/* CASH CAR — FABRIQUE www/ (le jeu que l'app iOS embarque) À PARTIR DE « VERSION PRINCIPALE/ ».
   On ne modifie JAMAIS www/ à la main : on retouche le jeu dans VERSION PRINCIPALE/, puis
       cd app-ios && npm run sync        (= ce script + npx cap sync ios)
   Ce qui part dans l'app : la page du jeu, ses scripts, vendor/ (Three.js r128 et son post-traitement), assets/ (sons,
   musiques, police Press Start 2P, icônes), le manifeste. Ce qui reste dehors (comme sur Vercel, vercel-build.sh) : les
   notes (CLAUDE.md, README), les outils de travail (atelier du son, maps-ciel, simulateur, salle blanche, boîtes, atelier des
   nuages), tout script Python, et sw.js (pas de service worker dans l'app).
   (2026-11-07, achats App Store) LA BOUTIQUE EN € EST DE RETOUR DANS L'APP : plus aucune coupe ne transforme le vrai argent en argent du jeu
   (caisses premium, peintures à prix, page OFFRES / ACHAT et ses portes) ; elle passe par StoreKit, via le pont window.ccAchat (natif/achats.js,
   copié et chargé juste après natif.js) que la fabrication pose à côté du jeu. Le drapeau ACHAT_EUR du jeu (icones-fenetre.js) allume la page
   dès que ce pont existe et la garde cachée sans lui. Les coupes qui RESTENT : mode TEST, ENTRER UN CODE (code cousin), plus de « BIENTÔT », noms
   de marques, ancien panneau RÉGLAGES, adresses réseau.
   (2026-11-23, Sacha : « mettre de la VRAIE pub dans l'app iPhone ») LA PUB EST DE RETOUR DANS L'APP : les coupes « PUB / AD » du 05/11 (décision D1)
   et leur contrôle sont ôtés ; les pubs sont celles de Google (module natif @capacitor-community/admob), réglées par app-ios/admob.json (plus bas :
   « LA RÉGIE ADMOB DE L'APP »). La pub maison du site dort dans l'app (le jeu ne l'ouvre jamais sous EN_APP, html.ccApp #pubR caché).
   Trois retouches de la page, chacune vérifiée (le script REFUSE si le texte attendu n'est pas trouvé une fois exactement) :
   1. natif.js chargé en TOUT PREMIER (juste après <meta charset>) ;
   2. la version gravée (le jeton __CC_BUILD__ → le commit du jeu) : RÉGLAGES affiche « VERSION xxxxxxx » au lieu de « LOCALE » ;
   3. les adresses des kits des portails (Poki, CrazyGames, Playgama) vidées : code mort dans l'app (l'édition des portails ne
      s'allume qu'avec ?poki=1 dans l'adresse, impossible ici), et plus aucune adresse réseau dans ce qu'on embarque.
   Puis l'inventaire : aucune adresse http(s) ne doit rester dans www/ (hors espaces de noms XML du W3C, qui ne se chargent pas). */
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),{execSync,execFileSync}=require('child_process');
/* L'ESSAI À BLANC :  node preparer-www.js --essai "<un autre dossier VERSION PRINCIPALE>"   (npm run essai -- "<dossier>")
   Joue TOUTE la fabrication (copie, retouches, inventaire) sur le jeu d'une autre branche, dans un dossier jetable : www/ n'est pas
   touché. Sert à savoir, AVANT de fusionner, si les retouches trouvent encore leurs cibles dans un jeu qui a bougé. */
/* (2026-11-05, Opus) sans dossier après --essai (ou suivi d'une autre option), l'essai porte sur le VERSION PRINCIPALE de ce dépôt (vercel-build.sh) */
const iE=process.argv.indexOf('--essai'), aE=process.argv[iE+1], ESSAI=iE>=0?path.resolve(aE&&!/^--/.test(aE)?aE:path.join(__dirname,'..','VERSION PRINCIPALE')):null;
//   … --sortie "<dossier>" : l'essai est GARDÉ dans ce dossier (pour le regarder au navigateur) au lieu d'être effacé.
const iS=process.argv.indexOf('--sortie'), SORTIE=ESSAI&&iS>=0?path.resolve(process.argv[iS+1]||''):null;
/* LES MISES À JOUR EN DIRECT (2026-10-14) : natif.js lit latest.json à cette adresse (la branche `app-maj` du dépôt public, voir
   publier-maj.js). C'est la SEULE adresse réseau permise dans www/, et seulement dans natif.js.
   … --maj "<adresse>" : un ESSAI qui la remplace (ex. http://localhost:8765/ pour le simulateur, servi par le Mac). */
const MAJ_PROD='https://raw.githubusercontent.com/sachaberes-lgtm/CAR-CASH-GIT/app-maj/';
const iM=process.argv.indexOf('--maj'), MAJ=iM>=0?(process.argv[iM+1]||''):MAJ_PROD;
if(!/^https?:\/\/.+\/$/.test(MAJ)){console.error('✗ --maj : une adresse http(s) qui finit par /');process.exit(1);}
const ICI=__dirname, SRC=ESSAI||path.join(ICI,'..','VERSION PRINCIPALE'), WWW=SORTIE||(ESSAI?fs.mkdtempSync(path.join(os.tmpdir(),'cashcar-essai-')):path.join(ICI,'www'));
if(ESSAI&&!SORTIE)process.on('exit',()=>{try{fs.rmSync(WWW,{recursive:true,force:true});}catch(e){}});
const meurt=m=>{if(process.env.COMPLET){console.warn(String(m).slice(0,160));return;}console.error('\n✗ preparer-www'+(ESSAI?' (essai sur '+SRC+')':'')+' : '+m+'\n');process.exit(1);};
if(!fs.existsSync(path.join(SRC,'index.html')))meurt(SRC+'/index.html introuvable');

/* (2026-11-05, Opus : jury IOS-07) creatures/ : le Worker des singes et dauphins du SOLEIL DE JADE (new Worker('creatures/atelier.js')) n'est pas un
   <script src> : il manquait à l'app (404 muet). Les autres fichiers chargés PAR PROGRAMME suivent plus bas (« LES CHARGEMENTS DYNAMIQUES »). */
const GARDE=['index.html','sfx.js','sons-banque.js','manifest.webmanifest','vendor','assets','creatures'];
const JAMAIS=/\.py$|^\.DS_Store$|^Thumbs\.db$/;
/* LES VOIX NE SONT PAS LIVRÉES (2026-10-14), comme dans l'édition POKI (poki-construire.js, même liste) : sans « ?voix=1 » dans
   l'adresse — impossible dans l'app — le jeu naît SANS_VOIX : l'annonceur, le « ewww » des morts et le « WOW » des combos ne sont
   ni chargés ni joués. Les embarquer, c'était distribuer onze fichiers de voix (dont deux d'origine tierce) que personne n'entend.
   Le témoin plus bas vérifiait que la règle SANS_VOIX du jeu était toujours celle-là.
   (2026-10-24) Le jeu a retiré lui-même ces voix (fichiers et règle SANS_VOIX partis de main) : la liste est vide, la coupe et son témoin ôtés. */
const SANS_LIVRER=new Set([]);
fs.rmSync(WWW,{recursive:true,force:true});fs.mkdirSync(WWW,{recursive:true});
let nFic=0,nOct=0;
/* (2026-10-24) les pages d'ATELIER rangées dans assets/ (ex. assets/audio/music/direct/french-touch.html, avec des polices Google en ligne)
   restent dehors — MAIS PAS les pages que le jeu charge lui-même : la musique de course joue AURA · 30, RUBIS DE NÉON, ASPHALTE D'ÉMERAUDE
   dans une iframe cachée (assets/audio/pouce-bleu-jeu.js, `HTML`). Règle : une page .html de assets/ part dans l'app seulement si son nom
   est cité par la page du jeu ou par un script de assets/. */
/* (2026-11-05, Opus : jury IOS-26) la règle CITE ne lit plus TOUS les .js de assets/ : les catalogues de la bibliothèque (direct/*.js) y citent ~21 pages
   d'atelier, qui seraient toutes parties dans l'app. Seuls les VRAIS chargeurs : la page du jeu, pouce-bleu-jeu.js (les iframes de la musique en
   direct) et musique-bus.js. Un nouveau chargeur de page = l'ajouter ici. */
const CHARGEURS=['assets/audio/pouce-bleu-jeu.js','assets/audio/musique-bus.js'];
const CITE=(()=>{let s=fs.readFileSync(path.join(SRC,'index.html'),'utf8');for(const c of CHARGEURS){const p=path.join(SRC,c);if(fs.existsSync(p))s+=fs.readFileSync(p,'utf8');}return s;})();
const ATELIER=r=>/^assets\/.*\.html$/i.test(r)&&CITE.indexOf(path.basename(r))<0;
const copie=(a,b)=>{const r0=path.relative(SRC,a).split(path.sep).join('/');if(SANS_LIVRER.has(r0)||ATELIER(r0))return;const s=fs.statSync(a);
  if(s.isDirectory()){fs.mkdirSync(b,{recursive:true});for(const n of fs.readdirSync(a))if(!JAMAIS.test(n))copie(path.join(a,n),path.join(b,n));}
  else{fs.copyFileSync(a,b);nFic++;nOct+=s.size;}};
for(const n of GARDE){const a=path.join(SRC,n);if(!fs.existsSync(a))meurt('manque '+n+' dans VERSION PRINCIPALE');copie(a,path.join(WWW,n));}
// (2026-10-14) LES SCRIPTS QUE LA PAGE CHARGE ELLE-MÊME suivent tout seuls : un nouveau fichier du jeu (figures.js, Léo, cette nuit) manquait
// à l'app sans bruit (404, les FIGURES absentes). Tout <script src="…"> local de index.html est copié ; s'il n'existe pas, la fabrication s'arrête.
for(const m of fs.readFileSync(path.join(SRC,'index.html'),'utf8').matchAll(/<script[^>]*\ssrc=["']([^"'?#]+)/g)){const n=m[1];
  if(/^[a-z]+:|^\/\//i.test(n)||n==='natif.js'||n==='achats.js')continue;const a=path.join(SRC,n);if(!fs.existsSync(a))meurt('la page charge '+n+', absent de VERSION PRINCIPALE');
  if(!fs.existsSync(path.join(WWW,n))){fs.mkdirSync(path.dirname(path.join(WWW,n)),{recursive:true});copie(a,path.join(WWW,n));console.log('  + '+n+' (chargé par la page)');}}
/* LES CHARGEMENTS DYNAMIQUES (2026-11-05, Opus : jury IOS-07) : un Worker (new Worker('…')), un fetch('…') ou un script('…') à chemin local, dans la page
   ou dans un .js de assets/ (les adresses relatives se lisent depuis la page) — vu le 5/11 : musique-moteur.json et musique-paliers.js (la musique de
   course, pouce-bleu-jeu.js) et creatures/atelier.js manquaient à l'app. Le fichier existe : il est copié ; un Worker introuvable arrête tout. */
{let s=fs.readFileSync(path.join(SRC,'index.html'),'utf8');const lis=d=>{for(const n of fs.readdirSync(d)){const p=path.join(d,n);
  if(fs.statSync(p).isDirectory())lis(p);else if(/\.m?js$/i.test(n))s+=fs.readFileSync(p,'utf8');}};lis(path.join(SRC,'assets'));
  for(const m of s.matchAll(/\b(new Worker|fetch|script)\(\s*['"]([^'"?#]+)/g)){const n=m[2];if(/^[a-z]+:|^\/\/|^\//i.test(n)||!/\.[a-z0-9]+$/i.test(n))continue;
    const a=path.join(SRC,n);if(!fs.existsSync(a)||!fs.statSync(a).isFile()){if(m[1]==='new Worker')meurt('le jeu lance le Worker '+n+', absent de VERSION PRINCIPALE');continue;}
    if(!fs.existsSync(path.join(WWW,n))&&!JAMAIS.test(path.basename(n))&&!ATELIER(n)){fs.mkdirSync(path.dirname(path.join(WWW,n)),{recursive:true});copie(a,path.join(WWW,n));console.log('  + '+n+' (chargé par programme)');}}}
/* (2026-11-09, Perf 3 / P4-poids) PLUS D'icon.svg DANS L'APP : seul sw.js (absent de l'app) la citait ; l'icône de l'app est dans Assets.xcassets, celles de la page
   sont les PNG de assets/icons. −0,7 Mo. (Avant : copie de ressources/icon.svg, le mot-symbole, à la racine de www/.) */
/* (idem) LA MER DE NUAGES EN WEBP SANS PERTE : assets/ciel/mer-cumulus.png (867 Ko, RGBA 512²) → ressources/mer-cumulus.webp (304 Ko, lossless, pixels et alpha identiques
   vérifiés avec PIL). Seulement si le PNG de VERSION PRINCIPALE est EXACTEMENT celui qui a été converti (sha1 ci-dessous) : sinon le PNG reste et un message le dit. */
const MC_PNG=path.join(WWW,'assets','ciel','mer-cumulus.png'),MC_SHA1='77765ea42fa2d0c2fafe6a2fc56598ad56d49c0e';
let MC_WEBP=false;
if(fs.existsSync(MC_PNG)){
  if(require('crypto').createHash('sha1').update(fs.readFileSync(MC_PNG)).digest('hex')===MC_SHA1){
    fs.copyFileSync(path.join(ICI,'ressources','mer-cumulus.webp'),path.join(WWW,'assets','ciel','mer-cumulus.webp'));fs.rmSync(MC_PNG);MC_WEBP=true;}
  else console.log('  ⚠ mer-cumulus.png a changé : le webp de ressources/ est périmé, le PNG reste (refaire la conversion : voir preparer-www.js)');}
{let n=fs.readFileSync(path.join(ICI,'natif','natif.js'),'utf8');const k=n.split("'"+MAJ_PROD+"'").length-1;
  if(k!==1){console.error('✗ preparer-www : natif.js doit citer l\'adresse des mises à jour une fois exactement ('+k+')');process.exit(1);}
  /* --banc "<scénario>" (2026-11-07) : app de BANC — natif.js pose localStorage.ccBancAuto et le jeu se joue tout seul (banc-iphone.js) ; www/banc.json en garde la trace.
     Le scénario : « p7 » (2 parties de 5 min), « court » (45 s, pour un essai), ou un JSON {"scenario":"p7","partie":300,"palier":16}. Sans --banc : rien (natif.js efface le drapeau). */
  const iB=process.argv.indexOf('--banc');
  if(iB>=0){let sc=process.argv[iB+1];if(!sc||/^--/.test(sc))sc='p7';let v;try{v=JSON.parse(sc);}catch(e){v=sc;}if(typeof v==='string')v={scenario:v};
    if(n.split('/*@BANC@*/').length!==2){console.error('✗ preparer-www : natif.js doit porter /*@BANC@*/ une fois');process.exit(1);}
    n=n.replace('var BANC=null; /*@BANC@*/','var BANC='+JSON.stringify(v)+'; /*@BANC@*/');
    fs.writeFileSync(path.join(WWW,'banc.json'),JSON.stringify(v)+'\n');nFic++;console.log('⚠ APP DE BANC : scénario '+JSON.stringify(v)+' — à ne JAMAIS soumettre à l\'App Store');}
  /* --qs "<paramètres>" (2026-11-07, passe 3) : des interrupteurs d'URL cuits dans l'app de dev (ex. --qs "&gouv=max&img=max") — natif.js les pose dans location.search avant le jeu ; www/qs.json en garde la trace. Sans --qs : rien. */
  const iQ=process.argv.indexOf('--qs');
  if(iQ>=0){const q=process.argv[iQ+1];if(!q||/^--/.test(q)){console.error('✗ preparer-www : --qs attend des paramètres (ex. "&gouv=max")');process.exit(1);}
    if(n.split('/*@QS@*/').length!==2){console.error('✗ preparer-www : natif.js doit porter /*@QS@*/ une fois');process.exit(1);}
    n=n.replace('var QS=null; /*@QS@*/','var QS='+JSON.stringify(q)+'; /*@QS@*/');
    fs.writeFileSync(path.join(WWW,'qs.json'),JSON.stringify(q)+'\n');nFic++;console.log('⚠ INTERRUPTEURS CUITS : '+q+' — app de dev seulement');}
  fs.writeFileSync(path.join(WWW,'natif.js'),n.split("'"+MAJ_PROD+"'").join("'"+MAJ+"'"));nFic++;}
/* (2026-11-06) LE PONT DES ACHATS : achats.js (window.ccAchat, inerte hors de l'app et sans le plugin natif Achats) est copié tel quel et chargé
   juste après natif.js. Il n'est pas dans VERSION PRINCIPALE : c'est le fabricant qui le pose, comme natif.js. */
if(!fs.existsSync(path.join(ICI,'natif','achats.js')))meurt('manque natif/achats.js');
fs.copyFileSync(path.join(ICI,'natif','achats.js'),path.join(WWW,'achats.js'));nFic++;

// ---- les retouches de la page ----
let h=fs.readFileSync(path.join(WWW,'index.html'),'utf8');
const une=(de,vers,quoi)=>{const n=h.split(de).length-1;if(n!==1)meurt(quoi+' : « '+de+' » trouvé '+n+' fois (1 attendu)');h=h.replace(de,()=>vers);};
// la même, pour un texte qui doit changer à n endroits À LA FOIS (un texte de caisse = sa phrase dans CARS + sa clé dans la table de traduction)
/* (2026-11-05, Sonnet : jour 0 du jury, ECO-01) `souple` : le compte est un MINIMUM — un commentaire qui cite le nom (garage-menu-inventaire.js l.195) ajoute une occurrence sans casser la coupe ; moins que le minimum = le nom a bougé, on s'arrête. */
const toutes=(de,vers,n,quoi,souple)=>{const k=h.split(de).length-1;if(souple?k<n:k!==n)meurt(quoi+' : « '+de+' » trouvé '+k+' fois ('+n+(souple?' au moins':'')+' attendu)');h=h.split(de).join(vers);};
une('<meta charset="UTF-8">','<meta charset="UTF-8">\n<script src="natif.js"></script>\n<script src="achats.js"></script>','natif.js');
let ver='ios';try{ver=execSync('git log -1 --format=%h -- "VERSION PRINCIPALE"',{cwd:path.join(SRC,'..'),stdio:['ignore','pipe','ignore']}).toString().trim()||ver;}catch(e){}
une("const CC_BUILD='__CC_BUILD__';","const CC_BUILD='"+ver+"';",'version');
/* (2026-11-13, finition · empreinte des photos) L'EMPREINTE DES PHOTOS DE CAISSES, comme le site (vercel-build.sh, « L'EMPREINTE DES PHOTOS » : MÊME LISTE de fichiers,
   à tenir ensemble) : sans elle CC_PHOTOS restait '__CC_PHOTOS__', phdbVer retombait sur CC_BUILD et les photos gardées (IndexedDB) étaient jetées puis refaites
   au garage à chaque build et à chaque mise à jour en direct. L'empreinte n'a pas à valoir celle du site, seulement à être stable. Repli : la version du jeu. */
{let emp9=ver;try{const R=path.join(SRC,'..'),L=[];
  const parcourt=r=>{const a=path.join(R,r);if(!fs.existsSync(a))throw new Error('manque '+r);if(fs.statSync(a).isDirectory()){for(const n of fs.readdirSync(a))parcourt(r+'/'+n);}else L.push(r);};
  for(const r of ['code/voitures','code/rendu','code/interface/photos-films.js','code/gameplay/frole-contrats.js','code/interface/atelier-ferme.js','code/interface/vitrine-miniature.js'])parcourt(r);
  L.sort();const hs=require('crypto').createHash('sha1');for(const r of L){hs.update(r+'\0');hs.update(fs.readFileSync(path.join(R,r)));}emp9=hs.digest('hex').slice(0,40);}
  catch(e){console.warn('⚠ empreinte des photos : repli sur la version du jeu ('+String(e.message||e).slice(0,120)+')');}
  une("const CC_PHOTOS='__CC_PHOTOS__';","const CC_PHOTOS='"+emp9+"';",'empreinte des photos');}
for(const u of['https://game-cdn.poki.com/scripts/v2/poki-sdk.js','https://sdk.crazygames.com/crazygames-sdk-v3.js','https://bridge.playgama.com/v2/stable/playgama-bridge.js'])
  if(h.indexOf(u)>=0)une("src:'"+u+"'","src:''",'kit de portail'); // (T4 du 14/10 : l'édition des portails est retirée du jeu ; l'inventaire plus bas garde l'œil)
/* (2026-11-22) la référence suit le FICHIER dans les deux éditions : le PNG est remplacé par le webp plus haut, hors de l'édition App Store — dans le build de mesure
   (COMPLET=1) le jeu demandait encore le PNG supprimé (404, la mer de nuages du menu ne se chargeait pas). */
if(MC_WEBP)une("im.src='assets/ciel/mer-cumulus.png'","im.src='assets/ciel/mer-cumulus.webp'",'mer de nuages en webp');
/* LA RÉGIE ADMOB DE L'APP (2026-11-23, Sacha : « mettre de la VRAIE pub dans l'app iPhone ») — dans les DEUX éditions (App Store et COMPLET=1) :
   CC_ADMOB (l'en-tête du jeu, code/page/tete.html) prend les réglages de app-ios/admob.json, la seule source :
   · test:true (le défaut, et TOUT le développement) : les blocs de TEST de Google, quels que soient les identifiants — jamais une vraie pub ;
   · test:false (seulement pour l'archive envoyée à Apple, sur le OUI de Sacha) : les vrais blocs ; ils doivent alors être de vrais identifiants
     (pas ceux de test de Google, ca-app-pub-3940256099942544) et l'App ID AdMob aussi.
   L'App ID va aussi dans Info.plist (GADApplicationIdentifier, lu par le kit de Google au lancement : sans lui l'app plante) : recopié ici
   depuis admob.json (sauf à l'essai, qui le vérifie seulement). Le jeu (rendu/traces-pneus.js, LA RÉGIE ADMOB, CÔTÉ JEU) fait le reste. */
{const stopPub=m=>{console.error('\n✗ preparer-www (pub) : '+m+'\n');process.exit(1);}; /* ici, même COMPLET=1 s'arrête : une erreur de réglage de la pub ne passe jamais */
  const fA=path.join(ICI,'admob.json');if(!fs.existsSync(fA))stopPub('manque app-ios/admob.json (les réglages de la pub)');
  let A9=null;try{A9=JSON.parse(fs.readFileSync(fA,'utf8'));}catch(e){stopPub('app-ios/admob.json illisible : '+e.message);}
  const TEST_PUB='3940256099942544',BLOC=/^ca-app-pub-\d{10,20}\/\d{6,14}$/,APPID=/^ca-app-pub-\d{10,20}~\d{6,14}$/;
  if(typeof A9.test!=='boolean')stopPub('admob.json : « test » doit valoir true ou false');
  /* (2026-11-24) L'ARCHIVE POUR APPLE (archiver.sh) passe CC_PUB_VRAIE=1 : les vraies pubs, et SEULEMENT là. admob.json garde test:true pour tous les builds de dev. */
  /* (2026-12-26, chasse aux bugs iOS) … et la PUBLICATION d'une mise à jour en direct (publier-maj.js, sans --local : `--publication`), qui remplace le jeu de l'app chez les joueurs. */
  if(process.env.CC_PUB_VRAIE==='1'){if(ESSAI&&!process.argv.includes('--publication'))stopPub('CC_PUB_VRAIE=1 ne vaut que pour la vraie fabrication de l\'archive ou une publication, pas pour un essai');A9.test=false;}
  if(A9.appareilsTest!=null&&(!Array.isArray(A9.appareilsTest)||A9.appareilsTest.some(x=>!/^[A-Za-z0-9-]{8,64}$/.test(String(x)))))stopPub('admob.json : appareilsTest doit être une liste d\'identifiants');
  if(!APPID.test(String(A9.appId||'')))stopPub('admob.json : appId « '+A9.appId+' » n\'est pas un App ID AdMob (ca-app-pub-…~…)');
  for(const k of ['recompense','interstitiel'])if(A9[k]&&!BLOC.test(A9[k]))stopPub('admob.json : '+k+' « '+A9[k]+' » n\'est pas un bloc AdMob (ca-app-pub-…/…)');
  if(A9.test===false){
    for(const k of ['appId','recompense','interstitiel'])if(!A9[k]||String(A9[k]).indexOf(TEST_PUB)>=0)stopPub('admob.json : test:false (vraies pubs) mais '+k+' est vide ou celui de TEST de Google');
    if(process.env.COMPLET)stopPub('admob.json : test:false interdit dans l\'app de mesure (COMPLET=1) — elle va sur l\'iPhone de Sacha : jamais de vraies pubs');}
  une("var CC_ADMOB={recompense:''};","var CC_ADMOB="+JSON.stringify({test:A9.test,recompense:A9.recompense||'',interstitiel:A9.interstitiel||'',appareils:A9.appareilsTest||[]})+";",'régie AdMob de l\'app (admob.json)');
  /* (2026-12-24, équipe APP) L'ÂGE DES PUBS. Rien ne disait à Google l'âge de l'app : elle pouvait montrer des pubs pour adultes (casino, rencontres, alcool) dans un jeu noté 9+, qu'Apple vient de refuser
     pour jeu d'argent simulé (règle 2.5.18 : la pub doit convenir à la note de l'app). admob.json `agePub` = la note la plus haute permise, donnée au kit à son démarrage :
     General (tous), ParentalGuidance (9+), Teen (13+), MatureAudience (adultes, l'avant). À accorder avec la note reçue dans App Store Connect. */
  if(['General','ParentalGuidance','Teen','MatureAudience'].indexOf(A9.agePub)<0)stopPub('admob.json : agePub doit valoir General, ParentalGuidance, Teen ou MatureAudience');
  une('await A.initialize(appareils.length?{initializeForTesting:test,testingDevices:appareils}:{initializeForTesting:test});',
    "await A.initialize(Object.assign({maxAdContentRating:'"+A9.agePub+"'},appareils.length?{initializeForTesting:test,testingDevices:appareils}:{initializeForTesting:test}));",'âge des pubs (admob.json agePub)');
  const fP=path.join(ICI,'ios','App','App','Info.plist');let P9=fs.readFileSync(fP,'utf8');
  const mP=P9.match(/<key>GADApplicationIdentifier<\/key>\s*<string>([^<]*)<\/string>/);
  if(!mP)stopPub('Info.plist : la clé GADApplicationIdentifier manque (le kit de Google en a besoin au lancement)');
  else if(mP[1]!==A9.appId){
    if(ESSAI)console.warn('⚠ Info.plist : GADApplicationIdentifier ('+mP[1]+') ≠ admob.json ('+A9.appId+') — la vraie fabrication le recopiera');
    else{P9=P9.replace(mP[0],mP[0].replace('<string>'+mP[1]+'</string>','<string>'+A9.appId+'</string>'));fs.writeFileSync(fP,P9);console.log('  Info.plist : GADApplicationIdentifier ← '+A9.appId+' (admob.json)');}}
  console.log('  pub AdMob : '+(A9.test?'blocs de TEST de Google (jamais de vraie pub)':'⚠ VRAIES PUBS ('+A9.recompense+', '+A9.interstitiel+')'));
  /* TÉMOINS DE LA PUB : ce que le jeu doit encore avoir pour que la pub marche dans l'app. Un nom qui change = l'arrêt (à revoir au banc outils/banc-pub/). */
  for(const[t,quoi]of[['const AMOB={','la régie AdMob côté jeu (AMOB)'],['window.CC_PUB_RECOMPENSE=function','la vidéo récompensée (CC_PUB_RECOMPENSE)'],
    ['window.CC_PUB_ENTRE=function','la pub entre les courses (CC_PUB_ENTRE)'],['window.CC_PUB_PRETE=function','la vidéo prête ou non (CC_PUB_PRETE)'],
    ['app:EN_APP&&AMOB.on','la pub de l\'app branchée sur la régie (PUBR.app)'],['pubEntre(r9)','la pub entre les courses sur REJOUER'],
    ["'PAS DE PUB':'NO AD'",'les plaques grises « PAS DE PUB »'],['data-m="pubchoix"','RÉGLAGES › CHOIX DES PUBS']])
    if(h.indexOf(t)<0)meurt('témoin de la pub perdu — '+quoi+' : « '+t+' » n\'existe plus dans le jeu.');}
if(!process.env.COMPLET){ /* (2026-11-12, ios-ultime) COMPLET=1 : l'app de MESURE garde le jeu complet de main (aucune coupe de l'édition App Store) — jamais pour une archive */
/* L'ÉDITION APP STORE (2026-10-13, Sacha : « couper dans l'app seulement ») — le jeu web de main n'est pas touché.
   · plus de mode TEST : les caisses et la carrière se GAGNENT (Apple refuse une version de test) ;
   · (2026-11-07) le vrai argent REVIENT (achats intégrés StoreKit, voir l'en-tête) : les coupes qui le convertissaient en argent du jeu sont ôtées ;
     L'ÉTERNELLE (100 pubs : l'app n'a pas de pubs) reste à l'argent du jeu s'il en existe encore une ;
   · plus de « BIENTÔT » (2026-10-14) : Apple refuse ce qui est annoncé mais absent. Une caisse « DÉFI À VENIR » (k:'bientot', aujourd'hui COMÈTE : son
     défi n'est pas écrit) passe à l'argent du jeu (au prix POKI de son ancien prix en €, ou 3 M) ; le bouton verrouillé « BIENTÔT » du menu du garage
     est masqué ; l'affiche RECORD PERSO touchée ne disait plus « BIENTÔT EN DÉTAIL » (le jeu lui-même l'a retiré depuis) ; les blocs « ? » des raretés à venir, au bout de SEE ALL ITEMS, ne sont plus posés ;
   · plus de marque d'autrui dans un texte (2026-10-14, audit « regard d'Apple », règle 5.2) : la phrase du MONOSPACE ne double plus
     « une Ferrari » mais « une voiture de course » (la phrase de CARS et sa clé de traduction changent ensemble, puis l'anglais) ;
   · pas de déblocage par CODE (2026-10-14, règle 3.1.1 d'Apple : on ne débloque pas de contenu par un code hors achat intégré) : la ligne
     ENTRER UN CODE des réglages (Léo, « LE CODE COUSIN ») est masquée, le code n'est plus reconnu, et un `cousin` venu d'une sauvegarde
     restaurée (code de sauvegarde du jeu web) ne débloque rien. */
/* (2026-11-05, Sonnet : jour 0 du jury, ECO-02) le jeu livre maintenant TEST_CAISSES=false (garde-demarrage.cjs refuse true) : la coupe ne
   force plus que l'ancien true, et exige l'un des deux (un drapeau disparu = la coupe ne sait plus ce qu'elle protège). (T4 du 14/10 : plus de POKI dans le jeu) */
if(h.includes("const TEST_CAISSES=true;"))une("const TEST_CAISSES=true;","const TEST_CAISSES=false; /* (app iOS) */",'mode TEST des caisses');
else if(!h.includes("const TEST_CAISSES=false;"))meurt('mode TEST des caisses : « const TEST_CAISSES= » (true ou false) introuvable');
/* (la carrière et son mode TEST : retirés du jeu lui-même le 14/10, coupe ôtée le 24/10) */
/* (2026-11-07) les caisses vendues en € ne sont PLUS converties (achats StoreKit). Restent : « DÉFI À VENIR » (k:'bientot') et L'ÉTERNELLE (k:'pubs',
   si elle revient : l'app n'a pas de pubs) qui passent à l'argent du jeu ; une caisse k:'premium' garde sa condition et sa rareté. */
une("function carUnlockedVrai(i){",
  "/* (app iOS) pas de « bientôt », pas de pubs */CAR_UNLOCK.forEach(function(u,i){if(!u||(u.k!=='pubs'&&u.k!=='bientot'))return;const c=CARS[i];"+
  "if(u.k==='bientot'){CAR_UNLOCK[i]={p:(c&&{'REQUIN':6.5e6,'COMÈTE':4.2e6,'LA RAIE':2.5e6}[c.name])||3e6};if(c&&c.rar==='defi')delete c.rar;return;}"+
  "CAR_UNLOCK[i]={p:6500000};if(c){c.rar='legendaire';}});\n"+
  "function carUnlockedVrai(i){",'caisses « bientôt » et aux pubs');
/* (l'annonce « BIENTÔT EN DÉTAIL / EN LIGNE » de l'affiche du garage : retirée du jeu lui-même au train T2 du 14/10, coupe ôtée) */
/* (les blocs « ? — BIENTÔT » de SEE ALL ITEMS : le jeu ne les pose plus sous la charte 6 depuis le train T2 du 14/10, coupe ôtée) */
/* (la phrase « on vient de doubler une Ferrari » du MONOSPACE : réécrite par le jeu lui-même, coupe ôtée le 24/10 ; « Ferrari » ne reste que
   dans deux commentaires du code, jamais affichés) */
/* (2026-10-14, audit « regard d'Apple » § 1-4 et 1-9, règle 5.2) les noms qui SONT ceux d'un vrai modèle de constructeur, en français ET en
   anglais (la table TR traduit le nom : « THE CHARGER » = la Dodge, mot pour mot), la phrase de LA DOLORÈS qui cite Retour vers le futur
   (« 88 à l'heure »), et l'enseigne MOULIN ROUGE de la carte PARIS (marque du cabaret). Dans l'app seulement. Gardé : ROSSO 40 (« rouge » en italien) ; ELDORADO, LE DÉFIEUR, ATCHOUM et LA DOLORÈS sont renommés plus bas (11/11). Chaque nom est
   remplacé PARTOUT (CARS, clés de TR, commentaires) : le compte exact protège d'un nom qui aurait bougé dans le jeu. */
toutes('LA DAYTONA','LA GRANDE FLÈCHE',10,'nom LA DAYTONA (Ferrari)');une('"THE DAYTONA"','"THE GREAT ARROW"','nom LA DAYTONA en anglais');
toutes('LA STRATOS','LA CALE',14,'nom LA STRATOS (Lancia)');une('"THE STRATOS"','"THE WEDGE"','nom LA STRATOS en anglais');
toutes('LA VETTE','LA RAPIÈRE',6,'nom LA VETTE (Corvette)');une('"THE VETTE"','"THE RAPIER"','nom LA VETTE en anglais');
toutes('LE CHARGEUR','LE FORBAN',13,'noms LE CHARGEUR et LE CHARGEUR 69 (Dodge)',true);toutes('"THE CHARGER','"THE CORSAIR',2,'noms LE CHARGEUR et LE CHARGEUR 69 en anglais');
une("À 88 à l\\'heure elle remonte le temps, paraît-il.","On la dit en avance sur son époque.",'phrase de LA DOLORÈS (CARS)');
une("À 88 à l'heure elle remonte le temps, paraît-il.","On la dit en avance sur son époque.",'phrase de LA DOLORÈS (clé de traduction)');
une('At 88 it travels back in time, apparently.','Ahead of its time, they say.','phrase de LA DOLORÈS en anglais');
/* (2026-11-11, Sacha : « oui, corrige » — audit Apple, règle 5.2.1) quatre noms de plus, laissés jusque-là : ATCHOUM (Simplet, Disney), ELDORADO (Cadillac),
   LE DÉFIEUR (Dodge Challenger), LA DOLORÈS (DeLorean). Remplacés par FORMES EXACTES (nom de CARS, cible de mission, clé de TR, liste sans accents),
   jamais en bloc : « ATCHOUM ! » (l'éternuement de la caisse, 2 occurrences) reste un cri, pas un nom. Un compte ≠ attendu = le jeu a bougé, on s'arrête. */
toutes("name:'ATCHOUM'","name:'L\\'ENRHUMÉE'",1,'nom ATCHOUM (CARS)');toutes("car:'ATCHOUM'","car:'L\\'ENRHUMÉE'",1,'nom ATCHOUM (mission)');
toutes('"ATCHOUM":"ACHOO"','"L\'ENRHUMÉE":"THE SNIFFLER"',1,'nom ATCHOUM en anglais');toutes("'ATCHOUM','","'L ENRHUMEE','",1,'nom ATCHOUM (liste sans accents)');
toutes("name:'ELDORADO'","name:'LE FLAMANT'",1,'nom ELDORADO (CARS)');toutes("'ELDORADO':'ELDORADO'","'LE FLAMANT':'THE FLAMINGO'",1,'nom ELDORADO en anglais');
toutes("'ELDORADO','","'LE FLAMANT','",1,'nom ELDORADO (liste sans accents)');
toutes("name:'LE DÉFIEUR'","name:'LE PROVOCATEUR'",1,'nom LE DÉFIEUR (CARS)');toutes("car:'LE DÉFIEUR'","car:'LE PROVOCATEUR'",1,'nom LE DÉFIEUR (mission)');
toutes('"LE DÉFIEUR":"THE DEFIER"','"LE PROVOCATEUR":"THE PROVOKER"',1,'nom LE DÉFIEUR en anglais');toutes("'LE DEFIEUR'","'LE PROVOCATEUR'",1,'nom LE DÉFIEUR (liste sans accents)');
toutes("name:'LA DOLORÈS'","name:'LA BRUMEUSE'",1,'nom LA DOLORÈS (CARS)');toutes("car:'LA DOLORÈS'","car:'LA BRUMEUSE'",1,'nom LA DOLORÈS (mission)');
toutes('"LA DOLORÈS": "LA DOLORES"','"LA BRUMEUSE": "THE MISTY ONE"',1,'nom LA DOLORÈS en anglais');toutes("'LA DOLORES'","'LA BRUMEUSE'",1,'nom LA DOLORÈS (liste sans accents)');
/* (2026-11-23, Sacha : « change les noms si tu veux ») LE SPECTRE porte le nom d'un modèle Rolls-Royce en vente : LE REVENANT dans l'app (même idée de fantôme). */
toutes("name:'LE SPECTRE'","name:'LE REVENANT'",1,'nom LE SPECTRE (CARS)');toutes('"LE SPECTRE":"THE SPECTER"','"LE REVENANT":"THE REVENANT"',1,'nom LE SPECTRE en anglais');
toutes("'LE SPECTRE',","'LE REVENANT',",1,'nom LE SPECTRE (liste sans accents)');
/* (2026-12-24, équipe APP — règle 5.2.1, la suite des coupes ci-dessus) CINQ PEINTURES CITAIENT UNE ŒUVRE MOT POUR MOT : Gotham (Batman), « Attrape-les tous » (Pokémon), « Ka-chow » (Cars, Disney),
   « qui tu vas appeler ? » (S.O.S. Fantômes), Tokyo Drift (Fast & Furious). Les noms et les phrases changent dans l'app ; les dessins, l'ordre et la sauvegarde (qui garde l'identifiant) ne bougent pas. */
toutes('NUIT DE GOTHAM','NUIT DES TOITS',3,'peinture NUIT DE GOTHAM');toutes('GOTHAM NIGHT','ROOFTOP NIGHT',2,'peinture NUIT DE GOTHAM en anglais');
toutes(' Attrape-les tous (les virages).',' Vise bien.',2,'peinture CAPTURE');une(' Catch them all (the corners).',' Aim well.','peinture CAPTURE en anglais');
toutes(' Ka-chow.','',3,'peinture ÉCLAIR 95');
toutes("Quand ça devient bizarre, qui tu vas appeler ?","Quand ça devient bizarre, elle démarre toute seule.",2,'peinture ECTO');une('When things get strange, who you gonna call?','When things get strange, it starts on its own.','peinture ECTO en anglais');
une("'TOKYO DRIFT'","'PARKING DE NUIT'",'peinture TOKYO DRIFT');une('"TOKYO DRIFT":"TOKYO DRIFT"','"PARKING DE NUIT":"MIDNIGHT CAR PARK"','peinture TOKYO DRIFT en anglais');
/* (même jour) UN SON DE MORT S'APPELAIT minecraft.m4a. C'est un boum de synthèse fait maison (fanfare-turbo.js : « synthèse — placeholder »), mais un testeur qui ouvre le paquet lit la marque :
   dans l'app le même fichier s'appelle boum-pixel.m4a. */
une("{f:'minecraft.m4a',","{f:'boum-pixel.m4a',",'nom du son de mort');
{const M9=path.join(WWW,'assets','audio','death','minecraft.m4a');if(!fs.existsSync(M9))meurt('assets/audio/death/minecraft.m4a : absent, le nom du son de mort ne peut pas être changé');fs.renameSync(M9,path.join(path.dirname(M9),'boum-pixel.m4a'));}
/* (l'enseigne MOULIN ROUGE de la carte PARIS : retirée du jeu lui-même, coupe ôtée le 24/10) */
/* (2026-11-11, Sacha : « enlève aussi Pop-Tart ») le CHAT POP-TART (marque Kellogg + Nyan Cat, audit Apple 5.2.1) QUITTE L'APP, pas le jeu web : `retire:1` est le mécanisme
   du jeu (caisse absente du garage, de la boutique et de l'inventaire ; remboursement des exemplaires déjà possédés). Sa traînée ARC-EN-CIEL, qui « venait avec le chat »,
   devient secrète (elle ne montre plus de « PACK CHAT » sans caisse à acheter). */
/* (2026-11-23) le jeu retire lui-même le CHAT POP-TART et rend l'ARC-EN-CIEL secrète (Sacha : « CHAT POP-TART ça fait longtemps qu'on en veut plus ») : les deux coupes sont ôtées.
   Témoin : plus aucune fiche du chat en vente. */
une("{retire:1,name:'CHAT POP-TART',   shape:'poptart',","{retire:1,name:'CHAT POP-TART',   shape:'poptart',",'CHAT POP-TART retiré par le jeu (témoin)');
/* (2026-11-05, Sonnet : jour 0 du jury) Léo a remis le code COUSIN le 05/11 avec un 3e mot (« cousintout », qui ouvre aussi les caisses en €) : la coupe suit la nouvelle ligne, et cousinTout() est coupée aussi. */
une("if(k!=='cousin'&&k!=='cousin161'&&k!=='cousintout')return false;","return false; /* (app iOS) pas de déblocage par code */",'code COUSIN (saisie)');
/* (2026-11-11) le jeu a changé cette ligne (Sacha, v1471 : « cousin » seul ouvre tout → SAVE.d.cousin) : la coupe suit, même effet dans l'app (aucun déblocage par code). */
/* (2026-11-15) le jeu a encore changé cette ligne (dans l'app à pont StoreKit, le code cousin n'ouvre plus ce qui se vend en euros) : la coupe suit. */
une("function cousinTout(){try{if(window.ccAchat&&!/[?&]plus=[^&]*cousineur/.test(location.search))return false; /* (2026-11-15, Sacha : « applique ») DANS L'APP (pont StoreKit window.ccAchat), le code cousin n'ouvre PAS ce qui se vend en euros (règle App Store 3.1.1) ; le site ne change pas. `?plus=cousineur` = comme avant, pour le banc. */return !!SAVE.d.cousin;}catch(e){return false;}}","function cousinTout(){return false;} /* (app iOS) pas de déblocage par code */",'code COUSIN (tout)');
une("function cousin(){try{return !!SAVE.d.cousin;}catch(e){return false;}}","function cousin(){return false;} /* (app iOS) pas de déblocage par code */",'code COUSIN (effet)');
/* (2026-11-13, finition · code test) le code de triche « test » (RÉGLAGES › ENTRER UN CODE : moteur 15 dès le départ, aura-banque-contrats.js) est coupé dans
   l'édition App Store : il n'est plus reconnu, et un `ccTestPalier` resté sur l'appareil ne l'allume plus. L'app de mesure (COMPLET=1) le garde, et natif.js
   (chalpal=1, app de dev) pose toujours TEST_PAL.on lui-même. dbgCodeTest passe par codeTest : il devient inerte avec lui. */
une("if(k!=='test')return 0;","return 0; /* (app iOS) pas de code test */",'code TEST (saisie)');
une("const TEST_PAL={on:false,n:15};try{TEST_PAL.on=localStorage.getItem('ccTestPalier')==='1';}catch(e){}","const TEST_PAL={on:false,n:15}; /* (app iOS) pas de code test */",'code TEST (mémoire de l\'appareil)');
/* (2026-10-27) les deux adresses OpenGameArt citées en crédit dans un commentaire des bêtes CC0 : retirées pour que l'inventaire reste à 0 adresse réseau. */
une(' https://opengameart.org/content/5-low-poly-animals · https://opengameart.org/content/animated-animales-low-poly',' (source : OpenGameArt)','crédit des bêtes CC0 (adresses en commentaire)');
/* (2026-10-24) LA RÉGIE ADSENSE du site (19/10) : déjà inerte dans l'app (elle sort sous window.Capacitor), son adresse est vidée pour que
   l'inventaire reste à 0 adresse réseau. (La pub de l'app, AdMob, est un module NATIF : aucune adresse dans www/, voir « LA RÉGIE ADMOB DE L'APP ».) */
une("s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+","s.src=''+",'régie AdSense du site (adresse)');
/* (2026-11-07, LES PETITES POLITESSES) l'APERÇU DE LIEN du site (Open Graph / Twitter) cite l'icône par son adresse complète : un lien
   collé dans un message n'a pas d'autre moyen de la trouver. Dans l'app il ne sert à rien : les deux balises sont retirées pour que
   l'inventaire reste à 0 adresse réseau (la publication du 07/11 avait échoué ici). */
/* (2026-11-09, Perf 3 / P4-poids, GO d'OPTI ULTIME) LES ICÔNES ET LE MANIFESTE DU WEB (PWA) HORS DE L'APP : l'icône de l'app est dans Assets.xcassets ; l'onglet, l'écran d'accueil du navigateur
   et l'installation PWA n'existent pas sous Capacitor. Retirés de www/ (assets/icons 0,5 Mo + manifest.webmanifest), le site les garde. */
une('<link rel="icon" type="image/png" sizes="32x32" href="assets/icons/icon-32.png">\n','','icône d\'onglet (PWA)');
une('<link rel="manifest" href="manifest.webmanifest">\n','','manifeste PWA');
une('<link rel="apple-touch-icon" sizes="180x180" href="assets/icons/icon-180.png">\n','','icône d\'écran d\'accueil (PWA)');
une('<meta property="og:image" content="https://car-cash-git.vercel.app/jouer/assets/icons/icon-512.png">','','aperçu de lien du site (og:image)');
une('<meta name="twitter:image" content="https://car-cash-git.vercel.app/jouer/assets/icons/icon-512.png">','','aperçu de lien du site (twitter:image)');
/* (2026-11-07) LES PEINTURES EN EUROS reviennent aussi (PEINT_EUR, par shopPaye / StoreKit) : les deux coupes qui les passaient à l'argent du jeu
   (60 000 par euro) sont ôtées. RESTE, par prudence, l'article du pack LA PALETTE : le pack n'est plus vendu (PALETTE_PACK, aucun produit) ;
   un article « pack » encore posé dirait 0,99 € sans rien à acheter, il dit SECRÈTE (la coupe est sans effet si plus aucun article n'est un pack). */
une("d.pack?eurTxt(PALETTE_PACK.eur):","d.pack?sansAcc(TR('SECRÈTE')):",'prix du pack LA PALETTE sur ses articles');
/* (2026-12-24, passe de sortie) PLUS AUCUN « CODE » DANS L'APP. Apple a refusé la 1.1.0 (21/12) en demandant, règle 2.1 : « how and where do users obtain a code? What does the code unlock? ».
   La ligne s'appelait ENTER A CODE, avec un cadenas, alors qu'elle ne sait plus que rendre la sauvegarde copiée une ligne plus haut (le code COUSIN et le code TEST sont coupés plus haut).
   Elle dit maintenant ce qu'elle fait, et les deux codes cachés qui marchaient encore (« classe d/b/a », « uhd ») sont coupés aussi : une fonction cachée est un motif de refus (2.3.1). */
une('<div class="mLigne lien" data-m="code"><i class="pxi pxi-verrou" aria-hidden="true"></i><span class="tpL" data-fr="ENTRER UN CODE">ENTRER UN CODE</span></div>',
    '<div class="mLigne lien" data-m="code"><i class="pxi pxi-importer" aria-hidden="true"></i><span class="tpL" data-fr="RESTAURER MA SAUVEGARDE">RESTAURER MA SAUVEGARDE</span></div>','ligne ENTRER UN CODE des réglages');
une("modale({titre:'ENTRER UN CODE',texte:'Colle un code de sauvegarde, ou un code secret.',","modale({titre:'RESTAURER MA SAUVEGARDE',texte:'Colle ici le texte donné par COPIER MA SAUVEGARDE : ta progression revient.',",'fenêtre ENTRER UN CODE');
une("TR('CODE INCONNU')); }); }","TR('SAUVEGARDE NON RECONNUE')); }); }",'refus de ENTRER UN CODE');
une("'Garde ce code : il restaure toute ta progression.',champ","'Garde ce texte : il te rend toute ta progression.',champ",'fenêtre MA SAUVEGARDE');
une("Object.assign(I18N,{'ENTRER UN CODE':'ENTER A CODE',","Object.assign(I18N,{'RESTAURER MA SAUVEGARDE':'RESTORE MY SAVE','SAUVEGARDE NON RECONNUE':'SAVE NOT RECOGNISED','Colle ici le texte donné par COPIER MA SAUVEGARDE : ta progression revient.':'Paste the text given by COPY MY SAVE: your progress comes back.','Garde ce texte : il te rend toute ta progression.':'Keep this text: it brings back all your progress.',",'traductions de la restauration');
une("const m=/^classe([dba])$/.exec(k); if(!m)return '';","return ''; /* (app iOS) pas de code de classe */ const m=null;",'code CLASSE (saisie)');
une("if(k!=='uhd'&&k!=='hud')return 0;","return 0; /* (app iOS) pas de code uhd */",'code UHD (saisie)');
/* (2026-12-24, équipe APP, soir) PLUS UN MOT DES CODES, MÊME DANS LES TEXTES QUE PERSONNE N'AFFICHE. Relevé dans le www/ du jour : la fenêtre de SECOURS de COPIER MA SAUVEGARDE (quand la copie échoue)
   disait encore « Sélectionne le code », et le dictionnaire portait « code secret », « CODE TEST », « ENTER A SECRET CODE »… Le premier se voyait, les autres se lisent dans le fichier de l'app.
   Les branches mortes des codes cachés (classe, test, uhd, cousin) partent avec leurs textes ; ce qui reste dit SAUVEGARDE. Le témoin « NI CODE NI MACHINE » (plus bas) garde la porte. */
une("texte:'Sélectionne le code et copie-le à la main.'","texte:'Sélectionne le texte et copie-le à la main.'",'fenêtre de secours de COPIER MA SAUVEGARDE');
une("'Sélectionne le code et copie-le à la main.':'Select the code and copy it by hand.'","'Sélectionne le texte et copie-le à la main.':'Select the text and copy it by hand.'",'traduction de la fenêtre de secours');
une("{const cc9=typeof codeClasse==='function'?codeClasse(r.texte):'';if(cc9){toast(pxi('coche')+' '+TR('CODE CLASSE : PILOTE CLASSE')+' '+cc9,true);hap([20,40,20]);return;}}","",'branche du code CLASSE');
une("{const ct9=codeTest(r.texte);if(ct9){toast(pxi('coche')+' '+TR(ct9===1?'CODE TEST : MOTEUR 15 AU DÉPART':'CODE TEST ÉTEINT'),true);hap([20,40,20]);return;}}","",'branche du code TEST');
/* (même jour) … et les deux dernières branches, « uhd » et « cousin » : leur saisie était déjà coupée, mais « TOUT EST DÉBLOQUÉ ! » se lisait encore à côté de RESTAURER MA SAUVEGARDE. */
{const d9="{const cu9=codeUhd(r.texte);",f9="else toast(pxi('croix')+' '+TR('SAUVEGARDE NON RECONNUE'))",i9=h.indexOf(d9),j9=h.indexOf(f9,i9);
  if(i9<0||j9<0||j9-i9>1600||h.indexOf(d9,i9+9)>=0||!/codeCousin\(r\.texte\)/.test(h.slice(i9,j9)))meurt('branches des codes UHD et COUSIN : forme inattendue');h=h.slice(0,i9)+h.slice(j9+5);}
une("'TOUT EST DÉBLOQUÉ !':'EVERYTHING UNLOCKED!',","",'traduction de TOUT EST DÉBLOQUÉ');
une('"CODE TEST : MOTEUR 15 AU DÉPART":"TEST CODE: ENGINE 15 AT START","CODE TEST ÉTEINT":"TEST CODE OFF","CODE CLASSE : PILOTE CLASSE":"CLASS CODE: DRIVER CLASS",','','traductions des codes TEST et CLASSE');
une(",'Colle un code de sauvegarde, ou un code secret.':'Paste a save code, or a secret code.'","",'traduction de ENTRER UN CODE');
une("'CODE INCONNU':'UNKNOWN CODE',","",'traduction de CODE INCONNU');
une('<span class="tpL">RESTAURER UN CODE</span>','<span class="tpL">RESTAURER MA SAUVEGARDE</span>','ligne RESTAURER UN CODE (déjà masquée)');
une(' Restaurer un code</button>',' Restaurer ma sauvegarde</button>','bouton du vieux panneau (déjà masqué)');
une('"Restaurer un code": "Restore a code"','"Restaurer ma sauvegarde": "Restore my save"','traduction du vieux panneau');
une('"Copie ce code :": "Copy this code:", "Colle ton code de sauvegarde :": "Paste your save code:"','"Copie ce texte :": "Copy this text:", "Colle ta sauvegarde :": "Paste your save:"','traductions du vieux panneau (copier, coller)');
toutes("TR('Copie ce code :')","TR('Copie ce texte :')",2,'vieux panneau (copier)');
une("TR('Colle ton code de sauvegarde :')","TR('Colle ta sauvegarde :')",'vieux panneau (coller)');
une("TR('CODE INVALIDE')","TR('SAUVEGARDE NON RECONNUE')",'vieux panneau (refus)');
une('"RESTAURER UN CODE": "RESTORE A CODE", ','','traduction de RESTAURER UN CODE');
une('"Garde ce code : il restaure toute ta progression.": "Keep this code: it restores all your progress.", ','','traduction de l\'ancienne fenêtre MA SAUVEGARDE');
une('"Colle ton code de sauvegarde.": "Paste your save code.", ','','traduction de l\'ancienne fenêtre RESTAURER');
une('"CODE INVALIDE": "INVALID CODE", ','','traduction de CODE INVALIDE');
/* (même soir) LES RESTES DE LA MACHINE À SOUS ET DES CARTES : deux entrées du dictionnaire (« Final spin », « Levier ») et les trois enseignes de cartes (carreau, cœur, trèfle : des formes de
   l'ancien magasin) ne sont plus lues par aucun écran. Rien ne s'affiche en moins. */
une('"Final spin":"Final spin","Levier":"Lever",','','traductions de la machine à sous');
une('"CARREAU": "DIAMOND", "CŒUR": "HEART", "TRÈFLE": "CLUB", ','','traductions des enseignes de cartes');
/* (même soir) LE SERVEUR DU PC DE SACHA (ws://localhost:8787) restait dans l'app comme adresse de secours du mode en ligne. L'app n'a qu'une adresse (MULTI.ADRESSE) ; sans elle, pas de mode en ligne. */
une("if(MULTI.pagePublique())return MULTI.ADRESSE||'ws://localhost:8787';","if(MULTI.pagePublique())return MULTI.ADRESSE;",'adresse de secours du mode en ligne');
une("location.host)?location.host:'localhost:8787');","location.host)?location.host:'');",'adresse de secours du mode en ligne (page locale)');
/* (2026-12-24, équipe APP, soir) NI ALCOOL NI TABAC DANS L'APP. La fiche répond « Alcool, tabac, drogues : Aucun » (note attendue : 9+), or la voiture du menu, tapée du doigt, crachait des bouteilles de
   champagne et de vin (« GRAND CRU CLASSE 1982 ») et des cigares, et la peinture L'APÉRITIF disait « un verre à la main, un virage à fond ». Une réponse fausse au questionnaire est un motif de refus (2.3.6).
   Ici, dans l'app seulement : ces deux objets ne sont plus tirés (les 20 autres restent, mêmes chances entre eux) et la phrase change. Le site garde tout. CC_VINS=1 rend les bouteilles, les cigares et la
   phrase : il faut alors répondre « Rare / légère » à cette question, et la note passe à 13+. */
if(process.env.CC_VINS)console.log('⚠ CC_VINS=1 : bouteilles, cigares et « un verre à la main » gardés — répondre « Alcool, tabac : Rare / légère » dans App Store Connect (13+)');
else{
  une('fleur:9,champagne:2}}','fleur:9}}','gerbe petite : sans bouteille');
  une('w:{cles:2,cigare:1,bague:2,','w:{cles:2,bague:2,','gerbe bonne : sans cigare');
  une('liasse:6,champagne:7,chaine:3,','liasse:6,chaine:3,','gerbe bonne : sans bouteille');
  une('w:{cles:4,cigare:3,bague:4,','w:{cles:4,bague:4,','gerbe grosse : sans cigare');
  une('liasse:8,champagne:9,chaine:6,crane:2,','liasse:8,chaine:6,crane:2,','gerbe grosse : sans bouteille');
  une('w:{cles:5,cigare:5,bague:6,','w:{cles:5,bague:6,','gerbe énorme : sans cigare');
  une('liasse:8,champagne:11,chaine:6,crane:4,','liasse:8,chaine:6,crane:4,','gerbe énorme : sans bouteille');
  toutes('"Trois rayures, un verre à la main, un virage à fond. La plus classique des livrées de course, servie bien frais."','"Trois rayures, un numéro 33, un virage à fond. La plus classique des livrées de course."',2,'peinture L\'APÉRITIF (texte)');
  une('"Three stripes, a drink in hand, a corner flat out. The most classic racing livery, served chilled."','"Three stripes, a number 33, a corner flat out. The most classic racing livery."','peinture L\'APÉRITIF (texte anglais)');
}
/* (2026-11-05 → 2026-11-23) LES COUPES « PUB / AD » (décision D1 : « pas un mot PUB dans l'app ») sont ÔTÉES : l'app montre de vraies pubs (AdMob,
   décision de Sacha du 23/11). Les textes de CONTINUER ▶ PUB, ×2 ▶ PUB, PAS DE PUB passent tels quels ; leurs témoins sont plus haut (« TÉMOINS DE LA PUB »). */
/* (2026-11-07) la page OFFRES et ses portes ne sont plus masquées ici : c'est le jeu qui décide (ACHAT_EUR, icones-fenetre.js : allumée avec le pont ccAchat,
   cachée sans lui, par sa propre feuille #sansAchat). */
une('</head>','<style id="appStore">/* le vieux panneau RÉGLAGES de l\'écran-titre d\'ordinateur (déjà caché au doigt) : ses boutons de sauvegarde ouvrent un prompt() du système */\n'+
  '#setBtn,#settings{display:none!important}\n'+
  '</style>\n</head>','vieux panneau RÉGLAGES (feuille appStore)');
/* LES TÉMOINS — une coupe faite en CSS ne casse rien si sa cible change de nom : elle cesse juste de couper, en silence. Chaque cible
   encore coupée ou protégée doit donc encore exister dans le jeu ; sinon l'écran a été refait et la coupe est à revoir (au navigateur).
   (2026-11-07) la porte OFFRES (tuile, #mShop, #bdShop) et les caisses premium ne sont plus coupées : leurs témoins disent « cette cible doit
   exister, intacte » (la boutique en € est de retour). k:'pubs' n'existe plus dans les données du jeu : plus de témoin. */
for(const[t,quoi]of[['data-m="shop"','la tuile OFFRES de l\'accueil (laissée intacte)'],['id="mShop"','la page OFFRES (#mShop, laissée intacte)'],['id="bdShop"','le fond de la page OFFRES (#bdShop, laissé intact)'],
  ["k:'premium'",'les caisses vendues en € (laissées intactes)'],["k:'bientot'",'les caisses « DÉFI À VENIR »'],
  ['id="setBtn"','le bouton du vieux panneau RÉGLAGES (#setBtn)'],['id="settings"','le vieux panneau RÉGLAGES (#settings)']])
  if(h.indexOf(t)<0)meurt('témoin perdu — '+quoi+' : « '+t+' » n\'existe plus dans le jeu. L\'écran a changé : revoir la coupe de l\'édition App Store.');
} /* fin de l'édition App Store (COMPLET=1 la saute) */
/* LE FILM AVANT LE JEU (26/12/2026, Sacha : « c'est juste le lancement du jeu, l'écran de démarrage […] c'était trop lent ») : le film d'intro ne pouvait partir qu'une fois le script du jeu (7 Mo) lu
   et exécuté, 1,7 à 2 s après la page (mesuré, vrai WebKit). outils/film-avant.cjs sort de ce script les fonctions de dessin du film, telles quelles, et les pose dans un petit script juste après
   l'écran de démarrage (gabarit : natif/film-avant.js) ; le jeu reprend le film en route (code/moteur/film-worker.js). La page du site n'a rien de tout cela.
   Une pièce qui manque (le film réécrit autrement) : la page part sans ce script, l'app démarre comme avant, et cet avertissement le dit. */
{const G9=path.join(ICI,'natif','film-avant.js'),P9=path.join(WWW,'assets','fonts','pressstart2p.woff2');
  try{const r=require('./outils/film-avant.cjs').pose(h,fs.readFileSync(G9,'utf8'),fs.readFileSync(P9));h=r.h;console.log('  le film avant le jeu : '+r.dit);}
  catch(e){console.warn('⚠ LE FILM AVANT LE JEU N\'EST PAS POSÉ ('+String(e.message||e).slice(0,300)+') : l\'app démarrera comme avant, le film attendra la lecture du jeu. À revoir : app-ios/outils/film-avant.cjs');}}
fs.writeFileSync(path.join(WWW,'index.html'),h);
/* (2026-11-05, Opus) LA PAGE RETOUCHÉE SE RELIT : la garde du démarrage du site (outils/garde-demarrage.cjs : chaque <script> en ligne et chaque .js
   chargé se lit avec acorn, chaque <script src> existe) passe sur www/, avant ET après l'allègement. Une coupe qui casse la syntaxe arrête la
   fabrication — avant, publie-allege gardait le script cassé tel quel, sans rien dire. */
const relit=quand=>{try{execFileSync(process.execPath,[path.join(ICI,'..','outils','garde-demarrage.cjs'),WWW],{stdio:['ignore','pipe','pipe'],env:Object.assign({},process.env,{GARDE_DEMARRAGE:'1'})});}
  catch(e){meurt('la page de l\'app ne se lit plus '+quand+' :\n'+String(e.stderr||e.stdout||e.message).trim().slice(0,800));}};
relit('après les coupes');

/* (2026-11-13, finition · poids) LA FORÊT A QUITTÉ MAIN (elle vit sur la branche foret-sauvee-2026-11-10) : ni carte (SF_CARTES) ni fichier de map, mais ses 19 sons (~1,2 Mo de base64
   dans la banque) et ses 6 cartes postales (assets/portail/foret-*.webp, ~0,3 Mo) partaient encore dans l'app. Retirés ICI, avant scinde-banque ; les fiches (m) restent (le décodeur
   se tait sur un son sans données). TÉMOIN : si la forêt revient dans SF_CARTES de la page, la fabrication S'ARRÊTE au lieu de livrer une forêt muette. COMPLET=1 : aucune coupe. */
if(!process.env.COMPLET){const ix=fs.readFileSync(path.join(WWW,'index.html'),'utf8'),i9=ix.indexOf('const SF_CARTES={'),j9=ix.indexOf('\n};',i9);
  if(i9<0||j9<0)meurt('forêt : SF_CARTES introuvable dans index.html (le témoin ne peut pas juger)');
  else if(/\n {2}foret\s*:\s*\{/.test(ix.slice(i9,j9)))meurt('la forêt est revenue dans SF_CARTES : retirer le bloc « forêt » de preparer-www.js (sons et cartes postales)');
  else{let nf=0,of=0;const FB=path.join(WWW,'sons-banque.js');
    if(fs.existsSync(FB)){const src9=fs.readFileSync(FB,'utf8'),w9={};new Function('window',src9)(w9);const B9=w9.CCSON_BANQUE;
      if(B9&&B9.d&&!B9.partiel){for(const k of Object.keys(B9.d))if(/^foret\./.test(k)){of+=(B9.d[k]||'').length;delete B9.d[k];nf++;}
        if(nf){const ent=src9.indexOf('window.CCSON_BANQUE=');fs.writeFileSync(FB,src9.slice(0,ent)+'window.CCSON_BANQUE='+JSON.stringify(B9)+';\n');}}}
    const PD=path.join(WWW,'assets','portail');let np=0;
    if(fs.existsSync(PD))for(const x of fs.readdirSync(PD))if(/^foret-.*\.webp$/.test(x)){of+=fs.statSync(path.join(PD,x)).size;fs.rmSync(path.join(PD,x));np++;}
    console.log('  forêt retirée : '+nf+' données de sons, '+np+' cartes postales ('+(of/1048576).toFixed(1)+' Mo)');}}
/* (2026-12-24, équipe APP) LES NOTES D'ATELIER DE LA BANQUE DE SONS (champ `dit` : 245 fiches, 21 Ko, dont « 777 : la sonnette de la machine du FINAL SPIN ») ne servent qu'à CCSON.liste(), une commande
   de console : retirées de l'app. Les sons, leurs réglages et leur ordre ne bougent pas. */
if(!process.env.COMPLET){const FB=path.join(WWW,'sons-banque.js'),src9=fs.readFileSync(FB,'utf8'),w9={};new Function('window',src9)(w9);const B9=w9.CCSON_BANQUE,ent=src9.indexOf('window.CCSON_BANQUE=');
  if(!B9||!B9.m||ent<0)meurt('sons-banque.js : forme inattendue, les notes d\'atelier ne peuvent pas être retirées');
  let n=0;for(const k of Object.keys(B9.m))if('dit' in B9.m[k]){delete B9.m[k].dit;n++;}
  fs.writeFileSync(FB,src9.slice(0,ent)+'window.CCSON_BANQUE='+JSON.stringify(B9)+';\n');console.log('  banque de sons : '+n+' notes d\'atelier retirées');}
/* ---- LA COPIE ALLÉGÉE, COMME LE SITE (2026-11-05, Opus : jury IOS-11, SON-01, SON-07, ECO-17) ----
   Les mêmes outils que vercel-build.sh, dans le même ordre, sur www/ : les fichiers d'atelier du son (outils/retraits-publies.cjs), la banque de sons
   en deux moitiés (scinde-banque : le démarrage n'attend que la 1re), seulement l'audio que le jeu peut demander (publie-audio : ~83 → ~30 Mo), puis
   les commentaires et les crochets de test window.dbgX (publie-allege : index.html ~9,7 → ~5 Mo, et plus un mot des commentaires — « Ferrari »,
   « Batman », « Nyan »… — dans le binaire). Chaque outil vérifie lui-même qu'il ne casse rien (sinon il laisse le fichier tel quel) ; s'il échoue,
   la fabrication s'arrête. */
{const OUT=path.join(ICI,'..','outils'),av=nOct;require(path.join(OUT,'retraits-publies.cjs'))(WWW);
  for(const o of ['scinde-banque.cjs','publie-audio.cjs','publie-allege.cjs']){
    try{execFileSync(process.execPath,[path.join(OUT,o),WWW],{stdio:['ignore','pipe','pipe']});}catch(e){meurt(o+' a échoué : '+String((e.stderr||e.stdout||e.message)).trim().slice(0,600));}}
  let n=0,o=0;const pese=d=>{for(const x of fs.readdirSync(d)){const p=path.join(d,x),s=fs.statSync(p);if(s.isDirectory())pese(p);else{n++;o+=s.size;}}};pese(WWW);nFic=n;nOct=o;
  console.log('  copie allégée : '+(av/1048576).toFixed(1)+' → '+(o/1048576).toFixed(1)+' Mo');}
/* (2026-11-12, SON-CYCLE) LA MUSIQUE DE COURSE FIGÉE DANS L'APP. retraits-publies.cjs retire assets/audio/music/course/ (« idée jamais branchée », écrit le 5/11) ; or pouce-bleu-jeu.js
   (figeOn(), 9/11) charge course/index.js sur téléphone : absent, la boîte noire note « figée absente ([object Event]) : le direct » et le téléphone fait tourner les ~190 oscillateurs
   (chaleur). Ici, APRÈS l'allègement (le site garde sa coupe), on remet seulement les morceaux du TIRAGE (favoris.json) qui ont un rendu figé, octets intacts (iTunSMPB : jamais réencodés),
   et un index.js réduit à ces morceaux. Pas de favoris.json lisible = tous les rendus. */
{const MC=['assets','audio','music','course'],src=path.join(SRC,...MC,'index.js');
  if(fs.existsSync(src)){let ids=null;
    try{const f=JSON.parse(fs.readFileSync(path.join(WWW,'assets','audio','music','favoris.json'),'utf8'));if((f.ids||[]).length)ids=new Set(f.ids);}catch(e){}
    const w={};new Function('window',fs.readFileSync(src,'utf8'))(w);const PC=w.PALIERS_COURSE||{},K={};let oc=0;
    for(const id of Object.keys(PC)){if(ids&&!ids.has(id))continue;
      const d=path.join(SRC,...MC,id);if(!fs.existsSync(d))meurt('musique figée : le dossier '+id+' manque dans VERSION PRINCIPALE');
      fs.cpSync(d,path.join(WWW,...MC,id),{recursive:true});K[id]=PC[id];
      for(const x of fs.readdirSync(d))oc+=fs.statSync(path.join(d,x)).size;}
    if(Object.keys(K).length){fs.writeFileSync(path.join(WWW,...MC,'index.js'),'window.PALIERS_COURSE='+JSON.stringify(K)+';\n');
      console.log('  musique de course figée : '+Object.keys(K).join(', ')+' ('+(oc/1048576).toFixed(1)+' Mo)');}}}
relit('après l\'allègement');
/* (2026-11-09, Perf 3 / P4-poids, GO d'OPTI ULTIME) 1. LES RENDUS PÉRIMÉS RETIRÉS : paliers/rendus/nuit-de-velours et neon-noir (4,9 Mo) ne sont plus ceux de la page (110 bpm fa mineur ≠ 92 bpm mi♭, 4 mesures ≠ 8) et ne
   sont pas dans le lot figé du téléphone. Pouce bleu (pouce-bleu-jeu.js) ne range un morceau « paliers » que si PALIERS_RENDUS en a la fiche : sans fiche, il disparaît de la liste (pas de rendu en direct).
   Seules ces deux fiches/dossiers partent ; ce qu'une autre branche ajoute à rendus/ (musique figée) reste. Étapes volontairement sans échec si le dossier est déjà absent.
   2. LES GROS AAC EN 128 kbps PAR DÉFAUT (lobby, boucles : > 150 kbps → afconvert AAC 128 kbps cible, VBR, ~100-112 kbps réels ; mêmes trames utiles et d'amorce : les boucles gardent leur longueur).
   Un fichier n'est remplacé que s'il rétrécit. macOS seulement (afconvert) ; `--audio-188` garde les fichiers d'origine (écoute A/B : ~/cash-car/perf3/ecoute/). */
{const RT=path.join(WWW,'assets','audio','music','paliers','rendus'),RETIRE=['nuit-de-velours','neon-noir'];let go=0;
  for(const id of RETIRE){const d=path.join(RT,id);if(fs.existsSync(d)){fs.rmSync(d,{recursive:true,force:true});go++;}}
  const IX=path.join(RT,'index.js');
  if(fs.existsSync(IX)){const t=fs.readFileSync(IX,'utf8'),m=t.match(/^([\s\S]*?)window\.PALIERS_RENDUS\s*=\s*(\{[\s\S]*\})\s*;?\s*$/);
    if(!m)meurt('rendus/index.js : forme inattendue, les rendus périmés ne peuvent pas être retirés de la liste');
    const o=JSON.parse(m[2]);let n=0;for(const id of RETIRE)if(id in o){delete o[id];n++;}
    fs.writeFileSync(IX,m[1]+'window.PALIERS_RENDUS='+JSON.stringify(o)+';\n');
}
  console.log('  rendus périmés retirés : '+go+' dossier(s)');}
{const kbps=f=>{try{const o=execFileSync('afinfo',[f]).toString(),m=o.match(/bit rate:\s*(\d+)/);return m?+m[1]/1000:0;}catch(e){return 0;}};
  if(process.argv.includes('--audio-188'))console.log('  AAC gardés à leur débit d\'origine (--audio-188)');
  else{let n=0,av=0,ap=0;const marche=d=>{for(const x of fs.readdirSync(d)){const f=path.join(d,x);
    if(fs.statSync(f).isDirectory()){marche(f);continue;}
    if(!/\.m4a$/i.test(x)||kbps(f)<=150)continue;
    const t=f+'.tmp.m4a';
    try{execFileSync('afconvert',[f,t,'-f','m4af','-d','aac','-b','128000','-q','127','-s','3']);}catch(e){fs.rmSync(t,{force:true});continue;}
    const a=fs.statSync(f).size,b=fs.statSync(t).size;
    if(b<a){fs.renameSync(t,f);n++;av+=a;ap+=b;}else fs.rmSync(t,{force:true});}};
    marche(path.join(WWW,'assets','audio'));
    console.log('  AAC > 150 kbps réencodés en 128 kbps : '+n+' fichiers, '+(av/1048576).toFixed(1)+' → '+(ap/1048576).toFixed(1)+' Mo');}
  fs.rmSync(path.join(WWW,'assets','icons'),{recursive:true,force:true});fs.rmSync(path.join(WWW,'manifest.webmanifest'),{force:true});
  let n2=0,o2=0;const pese=d=>{for(const x of fs.readdirSync(d)){const p=path.join(d,x),st=fs.statSync(p);if(st.isDirectory())pese(p);else{n2++;o2+=st.size;}}};pese(WWW);nFic=n2;nOct=o2;}
/* (2026-11-07, Perf 3 / P4) --jeu-fichier : LE SCRIPT DU JEU EN FICHIER (jeu.<empreinte>.js) au lieu d'un <script> en ligne de ~5 Mo ré-analysé à CHAQUE
   lancement. Le même outil que le site (outils/publie-script-externe.cjs, vercel-build.sh) : ordre de chargement inchangé, __CC_BUILD__ déjà gravé plus haut,
   numéros de ligne recalés par son en-tête. Option d'ESSAI : à garder dans l'app seulement si la mesure (natif.js « [natif] CHARGEMENT ») le justifie. */
if(process.argv.includes('--jeu-fichier')){
  let r;try{r=execFileSync(process.execPath,[path.join(ICI,'..','outils','publie-script-externe.cjs'),WWW],{stdio:['ignore','pipe','pipe']}).toString().trim();}
  catch(e){meurt('publie-script-externe a échoué : '+String((e.stderr||e.stdout||e.message)).trim().slice(0,600));}
  if(!/ jeu\.[0-9a-f]{10}\.js /.test(r))meurt('--jeu-fichier demandé mais le script est resté en ligne : '+r);
  console.log('  '+r);
  relit('après la sortie du script en fichier');}
/* (2026-11-23) le contrôle « PAS DE PUB NI DE AD DANS UN TEXTE DE L'APP » (05/11, jury IOS-04) est ôté : l'app montre de vraies pubs (AdMob). */
/* PLUS AUCUNE MARQUE D'AUTRUI DANS LE TEXTE LIVRÉ (2026-11-05, Opus : jury IOS-11 / IOS-18) : après l'allègement, ces mots ne doivent plus
   apparaître dans aucun fichier texte de www/ (ils n'existaient plus que dans des commentaires). Un mot qui revient = l'arrêt, avec le fichier. */
/* (les clés internes nyan, simpson, poptart restent : ce sont des identifiants de sauvegarde, jamais affichés ; le nom CHAT POP-TART est le choix de Sacha) */
{const MARQUES=/ferrari|batman|nuit de gotham|gotham night|kellogg|mcqueen|ka-?chow|attrape-les tous|catch them all|you gonna call|tokyo drift|pok[ée]mon|minecraft|nintendo|ghostbuster|lamborghini|cybertruck|rolls-?royce/i,vus=[];
  const f=d=>{for(const x of fs.readdirSync(d)){const p=path.join(d,x);if(fs.statSync(p).isDirectory())f(p);else if(/\.(html|js|css|json)$/i.test(x)&&!/^sons-banque/.test(x)){const t=fs.readFileSync(p,'utf8'),m=t.match(MARQUES);if(m)vus.push(path.relative(WWW,p)+' : « '+t.slice(Math.max(0,m.index-40),m.index+40).replace(/\s+/g,' ')+' »');}}};f(WWW);
  if(vus.length)meurt('marques d\'autrui dans le texte livré :\n  '+vus.join('\n  '));}

/* (2026-12-24, équipe APP) LE TÉMOIN « NI CODE NI MACHINE » : les mots du refus du 21/12 (jeu d'argent simulé ; codes) ne doivent plus se lire dans AUCUN texte de www/, même dans une traduction que
   personne n'affiche. Un mot qui revient (un écran refait, une fusion) = l'arrêt, avec le fichier et la phrase. Exception : JACKPOT dans les titres de morceaux du générateur de musique (jamais affichés). */
if(!process.env.COMPLET){const vus=[],
  MOTS=/entrer un code|enter a code|code secret|secret code|code inconnu|unknown code|codes? cadeaux?|gift code|(?:saisir|saisis|tape|colle|entre) (?:un|ton|le) code|(?:type|paste|enter) (?:your|the) code|redeem|code promo|promo code|restaurer un code|restore a code|code de sauvegarde|save code|code test|test code|machines? [àa] sous|slot.?machine|final.?spin|tout ou rien|double or nothing|quitte ou double|casino|jackpot|blackjack|\bpoker\b|["']trèfle["']|[♠♣♥♦🎰🎲🃏]/iu,TITRES=/(^|\/)musique-(moteur\.json|trente-[^/]*)$/;
  const f=d=>{for(const x of fs.readdirSync(d)){const p=path.join(d,x);if(fs.statSync(p).isDirectory()){f(p);continue;}if(!/\.(html|js|css|json|txt|svg)$/i.test(x)||/^sons-banque-2/.test(x))continue;
    const r=path.relative(WWW,p).split(path.sep).join('/'),s=fs.readFileSync(p,'utf8'),re=new RegExp(MOTS.source,'giu');let m;
    while((m=re.exec(s))){if(TITRES.test(r)&&/^jackpot$/i.test(m[0]))continue;vus.push(r+' : « '+s.slice(Math.max(0,m.index-50),m.index+m[0].length+50).replace(/\s+/g,' ')+' »');}}};f(WWW);
  if(vus.length)meurt('mots du refus Apple (codes, machine à sous) dans le texte livré :\n  '+vus.slice(0,20).join('\n  '));
  console.log('  témoin « ni code ni machine » : 0 mot');}

// ---- l'inventaire : plus aucune adresse réseau ----
const TEXTE=/\.(html|js|mjs|css|json|webmanifest|svg|txt)$/i, W3C=/^https?:\/\/www\.w3\.org\//;
// (une adresse dans un COMMENTAIRE de licence ne se charge pas : elle est tolérée, et listée)
/* (2026-12-24, équipe APP) l'inventaire ne cherchait que http(s) : le serveur du mode en ligne (wss) passait sans être vu, et l'adresse du PC de Sacha (ws://localhost) avec lui. ws(s) est cherché aussi ;
   une seule adresse est permise, celle que le jeu déclare (MULTI.ADRESSE, code/multi/multi-coeur.js), et la page de confidentialité la nomme (Render, Francfort). */
const SALLES=(h.match(/ADRESSE:'(wss:\/\/[a-z0-9.-]+)'/)||[])[1]||null,salles=[];
const trouve=[],notes=[],permis=[];
const fouille=d=>{for(const n of fs.readdirSync(d)){const p=path.join(d,n),s=fs.statSync(p);
  if(s.isDirectory()){fouille(p);continue;}if(!TEXTE.test(n))continue;
  const t=fs.readFileSync(p,'utf8'),re=/(?:https?|wss?):\/\/[^\s"'`)<>\\]+|=\s*["']\/\/[a-z0-9-]+\.[^\s"']+/gi;let m;
  while((m=re.exec(t))){const u=m[0];if(W3C.test(u))continue;
    if(n==='natif.js'&&u===MAJ){permis.push('natif.js : '+u);continue;} // l'adresse des mises à jour en direct, et elle seule
    if(SALLES&&u===SALLES){salles.push(path.relative(WWW,p));continue;} // le serveur de courses du mode SURVIVANT
    const ligne=t.slice(t.lastIndexOf('\n',m.index)+1,m.index);
    const inerte=/\.txt$/i.test(n)||/^\s*(\*|\/\/|\/\*|<!--)/.test(ligne)||/(^|[\s;,(){}])\/\/\s/.test(ligne); // texte de licence, ou commentaire
    (inerte?notes:trouve).push(path.relative(WWW,p)+' : '+u);}}};
fouille(WWW);
if(trouve.length)meurt('adresses réseau restantes dans www/ :\n  '+trouve.join('\n  '));
if(notes.length)console.log('  (adresses en commentaire, jamais chargées : '+notes.length+')\n    '+notes.join('\n    '));
if(permis.length!==1)meurt('l\'adresse des mises à jour en direct est citée '+permis.length+' fois dans www/ (1 attendue, dans natif.js)');
/* (2026-11-13, finition · poids) musique-moteur.json est livré indenté (537 Ko pour 159 Ko de données) : recompacté ICI, après l'allègement et avant l'empreinte ; JSON.parse rend le même objet. */
{const MM=path.join(WWW,'musique-moteur.json');try{if(fs.existsSync(MM)){const t=fs.readFileSync(MM,'utf8'),c=JSON.stringify(JSON.parse(t));if(c.length<t.length){fs.writeFileSync(MM,c);console.log('  musique-moteur.json compacté : '+(t.length/1024|0)+' → '+(c.length/1024|0)+' Ko');}}}catch(e){console.warn('  musique-moteur.json laissé tel quel : '+e.message);}}
/* LA VERSION DU CONTENU (maj.json) : le commit du jeu + l'empreinte de TOUS les fichiers de www/ (chemin et contenu). Deux fabrications
   identiques donnent la même version ; un octet changé en donne une autre. natif.js la compare à latest.json. */
const crypto=require('crypto'),liste=[];
const tous=d=>{for(const n of fs.readdirSync(d).sort()){const p=path.join(d,n);if(fs.statSync(p).isDirectory())tous(p);else liste.push(p);}};tous(WWW);
const emp=crypto.createHash('sha256');for(const p of liste){emp.update(path.relative(WWW,p).split(path.sep).join('/')+'\0');emp.update(fs.readFileSync(p));}
const version=ver+'-'+emp.digest('hex').slice(0,10);
/* (2026-11-13, finition · COMPLET) une fabrication COMPLET=1 (jeu non coupé, app de mesure) le dit dans maj.json : publier-maj.js et archiver.sh refusent de la livrer */
fs.writeFileSync(path.join(WWW,'maj.json'),JSON.stringify(Object.assign({version,jeu:ver,date:new Date().toISOString()},process.env.COMPLET?{complet:true}:{}))+'\n');nFic++;
console.log((ESSAI?'✓ ESSAI réussi (www/ non touché) : ':'✓ www/ prêt : ')+nFic+' fichiers, '+(nOct/1048576).toFixed(1)+' Mo · jeu '+ver+' · version '+version+
  ' · natif.js en tête, achats.js juste après · 0 adresse réseau hors la lecture des mises à jour ('+MAJ+')'+(salles.length?' et le serveur du mode en ligne ('+SALLES+')':''));
