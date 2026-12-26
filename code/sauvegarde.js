/* fin LE RETOUR DU JOUR ET LE CADEAU */
// ---------- SAVE : UNE clé versionnée ('cashcarSave'), migration douce depuis rrXxx5 ----------
// Toute la persistance passe par ici : SAVE.d vit en mémoire, flush() écrit tout d'un bloc,
// mark() note un changement (le filet des 30 s l'écrira). Les anciennes clés rrXxx5 sont lues
// UNE fois puis laissées intactes (retour arrière possible) — plus jamais écrites.
/* ===== HAUTE / BASSE (2026-11-14, Sacha : « Réglages : plus de MOYENNE, seulement HAUTE (le mieux que le téléphone sait afficher, quelques accrocs acceptés) et BASSE (fluidité optimale) ») =====
   Sur un TÉLÉPHONE PROFILÉ (TEL_NATIF et PRF.on) le réglage IMAGE n'a plus que deux valeurs : 'fast' (affiché BASSE · LOW) et 'haute' (HAUTE · HIGH). 'net' (MOYENNE) n'existe plus :
   une sauvegarde en 'net' (choisi ou non) repasse au DÉFAUT DE SON APPAREIL, qChoisi remis à 0. Le défaut est celui du PROFIL (`prfDef()`, rendu/soleil-planete.js : classe 1-2 → BASSE, 3-4 → HAUTE).
   (2026-11-14, intégration) TOUT LE RESTE ne change pas d'un pixel ni d'un comportement : l'ORDINATEUR (`?tel=1` compris) ET le téléphone hors profil (Safari sans modèle, iPhone 11 et avant,
   paliers 0-1, `?sans=profil`) gardent leurs trois choix, leur défaut et leur migration d'avant. `?sans=profil` = le témoin d'avant : les trois choix et la migration d'avant (2026-11-15, relecture n3/n6/n12 : l'ancien interrupteur `?sans=reglage2` est RETIRÉ, il ne pouvait pas rendre l'avant sur un téléphone profilé, le niveau d'image suit le profil).
   ⚠ La même règle est relue AVANT la sauvegarde : PRF.q (soleil-planete.js) puis TOILE1_Q (palier-appareil.js) qui reprend PRF.q — un lancement ne réalloue pas la toile. */
const Q2_ON=!!TEL_NATIF&&!!PRF.on;
function qDefautTel(){ return prfDef(); }
function figFusion(k){return k==='saltoa'||k==='saltov'?'salto':k;} // (2026-11-12) SALTO AVANT + SALTO ARRIÈRE = UN SALTO : les anciens id d'une sauvegarde se rangent sous `salto`
const SAVE={
  V:2,K:'cashcarSave',d:null,dirty:false,_ecrit:null, /* (2026-12-09, passe debug Vercel) le dernier texte que CETTE page a écrit dans cashcarSave : un onglet restauré du bfcache (bouton Retour) le compare au disque, voir garage-menu-inventaire (pageshow) */
  def(){return{v:this.V,best:0,leaders:[],bestCar:0,equipped:0,sfx:true,vox:true,mus:true,fruits:[],
    vol:{mus:.62,sfx:1,vox:1}, // les trois curseurs de volume (1 = le mixage d'origine)
    tctl:'stick',q:(Q2_ON?qDefautTel():(PAL.b('qNetDefaut',0)||!ALLEGE||POSTE.auto)?'net':'fast'),qChoisi:0,sand:false,carr:{}, // MOBILE : schéma de commandes · résolution d'image · bac à sable // (2026-10-14, passe perf mobile) q d'une sauvegarde NEUVE = le défaut du palier (RAPIDE tant que qNetDefaut=[0,0,0]) ; qChoisi = 1 quand le joueur a touché IMAGE
    volH:'monte',volHv:2, // (2026-10-10, Léo) POUCE HAUT EN VOL : MONTE d'origine (voir san)
    figG:'tap', // (2026-10-15, Léo) FIGURES : 'tap' = le double-tap NITRO (d'origine) · 'glisse' = glisser depuis NITRO puis lâcher (voir GLI)
    // EXPLOITS — les compteurs À VIE qui débloquent les caisses. Ils PERSISTENT : le moteur est la
    // progression DANS une partie (il repart à zéro), la voiture est la progression ENTRE les parties.
    // `eng` = plus haut palier moteur jamais atteint · `gaps`/`tricks`/`bumps` = cumuls · `zones`,
    // `chain`, `kmh` = meilleurs d'une partie · `surv` = victoires en Survivant.
    // `floor` = clause de GRAND-PÈRE : les caisses gagnées sous les anciennes règles (déblocage à
    // l'argent de la partie) restent acquises. Sans elle, changer de règles reprenait au joueur des
    // caisses qu'il avait méritées — une mise à jour ne doit jamais confisquer.
    ex:{eng:0,tricks:0,gaps:0,bumps:0,zones:0,chain:0,kmh:0,surv:0,runs:0,floor:0,pubs:0,classe:0,morts:{},temps:{}}, /* (2026-12-12) `classe` : la plus haute LIGUE atteinte en multijoueur, 0 = aucune, 1 = E … 6 = S (les six japonaises, voir classes-atelier.js) */ // (2026-10-06) `pubs` : les pubs regardées (L'ÉTERNELLE — plus aucune pub depuis le retrait des portails, 14/10) // (2026-09-30) `morts`/`temps` : la mesure des morts par niveau (voir MORTS) — jamais affichée
    /* ---- LE COMPTE EN BANQUE ET L'AURA (2026-08-17) --------------------------------------------
       `bank` : l'argent survit désormais à la partie. À la fin d'un run, ce qui a été ENCAISSÉ y est
       versé — et c'est avec ça qu'on achète les caisses. ⚠ ça n'annule pas le bank-or-bust : la
       mallette en cours, elle, part toujours en fumée si on explose en vol, parce qu'elle n'a jamais
       été encaissée. La banque rend la métaphore littérale.
       `aura` : le total à vie de style. Elle ne s'achète rien — elle donne un RANG, et le rang ouvre
       les caisses que l'argent ne peut pas acheter.
       `owned` : les index des caisses ACHETÉES. Séparé des exploits : un achat n'est pas un exploit. */
    mis:{n:0,ok:[0,0,0],best:[0,0,0],f:-1}, shop:{own:[],eq:{peinture:'usine',aile:'panneaux',trainee:'nitro'}}, figs:['tailwhip','salto'], figS:1, figT0:0, figEq:[], pseudo:'', tuto:0, shopVu:0, ast:0, // CONTRATS · BOUTIQUE · nom du Top 10 · 1re partie guidée faite
    bank:0, aura:0, owned:[], pilote:{c:0,p:0,max:0,n:0,v:0,pod:0,b:0}, /* (2026-12-12) LE NIVEAU DE PILOTE du Survivant (multi/multi-recompenses.js) */ auraMax:0, auraH:{s:0,n:0}, /* (2026-10-25) auraH : somme et nombre des parties comptées — l'aura MOYENNE du graphe de l'écran de mort */gamme:3, eco:3, frenRec:0, // `frenRec` : la plus longue FRÉNÉSIE jamais tenue (s) // `eco` : échelle de l'argent de course (vague 3, voir la migration des records en fin de san) // `gamme` : version de la GAMME de caisses (voir la migration dans san) // `auraMax` : la meilleure aura d'UNE partie — le chiffre à battre, affiché en jeu
    jour:{d:'',n:0},cad:{t:0},dj:{d:'',k:'',v:0,b:0,ok:0,y:''}, // (2026-10-14, GAMEPLAY) LE RETOUR DU JOUR : `d` = la date locale de la dernière partie COMPTÉE ('AAAA-MM-JJ'), `n` = la série à cette date · LE CADEAU : `t` = l'heure (ms) du dernier cadeau ouvert, 0 = jamais (voir JOUR / CAD)
    pass:null, // (2026-11-07) LE PASS DE MISSIONS (?pass=1) : les 3 emplacements et la jauge cachée (voir missions/pass-moteur.js)
    m2:m2Vierge(), // (2026-10-16) LES MISSIONS v2 : réussies, prises, suivies, records, compteurs à vie (voir m2Etat)
    plq:{m:'fr',x:(typeof plqHasard==='function'?plqHasard():'CASH CAR'),ok:0},prof:{ne:Date.now(),tA:0,dMax:0}, // (2026-10-17) LA PLAQUE (modèle, texte, validée) et LE PROFIL (né le, temps de jeu, plus longue partie) — voir PLQ
    ai:{air:.5,boost:.35,caution:.5,skill:.86,aggr:.55,airDur:1.1,runs:0}};}, // profil d'apprentissage des IA
  san(d){ // désinfection : quoi qu'on charge (storage rongé, code importé), la forme est GARANTIE
    const c=this.def();
    if(!d||typeof d!=='object')return c;
    c.best=Math.max(0,Math.min(1e30,Math.round(+d.best)||0)); // (2026-10-14, chasse aux bugs) borné comme la banque : un code importé à « 1e999 » posait un record INFINI (« Infinity » à l'écran, puis null → 0 au flush suivant)
    // ⚠ `equipped` NE SE BORNE PLUS À `bestCar` (2026-08-05). Ce clamp datait de l'époque où les
    // caisses se gagnaient DANS L'ORDRE : `bestCar` était alors le plus haut index atteint, donc un
    // plafond valable. Depuis que chaque caisse a sa condition — et surtout depuis que les trois
    // PREMIUM sont ouvertes d'entrée alors que `bestCar` vaut encore 0 — il RAMENAIT à la cabossée,
    // à chaque chargement, une caisse parfaitement légitime. Le vrai garde-fou est `equippedCar()`,
    // qui teste `carUnlocked()` ; ici on ne borne que la FORME (un index qui existe).
    c.bestCar=Math.min(CARS.length-1,Math.max(0,Math.round(+d.bestCar)||0));
    c.equipped=Math.min(CARS.length-1,Math.max(0,Math.round(+d.equipped)||0)); // borné sur la gamme : un index périmé ne passe pas
    if(Array.isArray(d.leaders))c.leaders=d.leaders
      .filter(e=>e&&typeof e.n==='string'&&isFinite(+e.s))
      .slice(0,10).map(e=>({n:e.n.slice(0,8),s:Math.min(1e30,Math.max(0,Math.round(+e.s)))})); /* (2026-11-08, sortie) borné comme `best` : un score à 1e300 importé s'écrivait en notation scientifique dans le Top 10 */
    c.sfx=d.sfx!==false;c.vox=d.vox!==false;c.mus=d.mus!==false;c.vib=d.vib!==false; // (2026-09-28) VIBRATIONS : leur propre interrupteur
    if(d.facile===1||d.facile===true)c.facile=1;else if(d.facile===0||d.facile===false)c.facile=0; // (2026-09-29) MODE FACILE : absent = jamais choisi (le 1er JOUER le propose)
    c.figG=d.figG==='glisse'?'glisse':'tap'; // (2026-10-15) LA FIGURE AU GLISSÉ
    /* (audit p2) TROIS RÉGLAGES ÉCRITS MAIS JAMAIS RELUS : san() part d'un def() neuf et ne recopie que ce qu'il connaît — gaucher (MODE GAUCHER),
       cmd (le schéma VOLANT/FLÈCHES/INCLINAISON, relu au boot par mobile-tactile) et volInv (haut/bas inversés en vol) revenaient au défaut à chaque relance.
       Absent / invalide → le défaut d'avant (droitier, volant, vol normal). */
    c.gaucher=(d.gaucher===1||d.gaucher===true)?1:0;c.volInv=(d.volInv===1||d.volInv===true)?1:0;c.cmd=(d.cmd==='fleches'||d.cmd==='incl')?d.cmd:'volant';
    c.volH=d.volH==='plonge'&&d.volHv>=2?'plonge':'monte';c.volHv=2; // pouce en HAUT en vol : monte (d'origine depuis le 2026-10-10, Léo : « plus logique, plus intuitif sur mobile ») ou plonge (manche d'avion, l'ancien défaut) — `volHv` < 2 : sauvegarde d'avant, basculée UNE fois sur MONTE, le choix fait après est gardé
    /* ⚠ LES VOLUMES SONT BORNÉS À [0,1], ET C'EST UNE VRAIE PROTECTION, pas une formalité : ces
       nombres partent DIRECTEMENT dans un GainNode et dans `HTMLAudio.volume`. Un NaN venu d'un
       storage rongé rend tout le graphe WebAudio silencieux sans lever la moindre erreur ; une
       valeur >1 sur `.volume` lève, elle, une exception qui tuerait la lecture. */
    if(d.vol&&typeof d.vol==='object'){const q=(k,dv)=>{const x=+d.vol[k];return isFinite(x)?Math.min(1,Math.max(0,x)):dv;};
      c.vol={mus:q('mus',.62),sfx:q('sfx',1),vox:q('vox',1)};}
    {const v9=Math.round(+d.vu);if(isFinite(v9)&&v9>0)c.vu=v9;} // (2026-10-14, session SON) la DERNIÈRE VISITE (ms) : la musique qui revient après une longue absence (MUS_RETOUR_H) — absente = inconnue
    c.tctl=(d.tctl==='pad')?'pad':'stick';c.q=(d.q==='net'||d.q==='haute')?d.q:'fast';c.sand=(d.sand===true);c.carr={};if(d.carr&&typeof d.carr==='object')for(const k of ['nuages','ville','espace','paris'])c.carr[k]=Math.max(0,Math.min(10,d.carr[k]|0)); // réglages MOBILE
    /* (2026-10-14, passe perf mobile) « JAMAIS CHOISI » ≠ « A CHOISI RAPIDE » : qChoisi=1 posé par les trois bascules IMAGE. Une sauvegarde
       d'AVANT ce champ (qChoisi absent) en 'net' a forcément choisi (le défaut a toujours été RAPIDE) ; en 'fast' on ne peut pas savoir : elle
       suit le défaut du palier. Jamais choisi → le défaut du palier (qNetDefaut), relu à chaque chargement : qNetDefaut=[0,0,0] = RAPIDE, comme avant. */
    c.qChoisi=(d.qChoisi===1||(d.qChoisi===undefined&&(d.q==='net'||d.q==='haute')))?1:0;if(Q2_ON&&c.q==='net')c.qChoisi=0; /* (2026-11-14, HAUTE / BASSE) MOYENNE n'existe plus sur téléphone : le défaut de l'appareil */if(!c.qChoisi)c.q=Q2_ON?qDefautTel():(PAL.b('qNetDefaut',0)||!ALLEGE||POSTE.auto)?'net':'fast'; /* (2026-11-10) l'ordi : NETTE à tous ses régimes (POSTE) */
    if(d.carrSel&&typeof d.carrSel==='object'&&['nuages','ville','espace','paris'].includes(d.carrSel.id))c.carrSel={id:d.carrSel.id,i:Math.max(0,Math.min(9,d.carrSel.i|0))}; // (2026-10-07) LE NIVEAU DES PLAY (carrSel le revérifie contre la carrière)
    if(Array.isArray(d.fruits))c.fruits=d.fruits.slice(0,32).filter(e=>e&&typeof e.n==='string').map(e=>({ // réglages de l'ÉTAL (bornés : un import bidon ne casse rien)
      n:e.n.slice(0,24),
      b:THREE.MathUtils.clamp(isFinite(+e.b)?+e.b:.5,0,2),
      f:THREE.MathUtils.clamp(isFinite(+e.f)?+e.f:8,0,40),
      v:e.v|0})); // (2026-11-05) la version des réglages d'usine (FRUITS_V, son/curseurs.js)
    if(d.ex&&typeof d.ex==='object'){const e=d.ex,n=(k,hi)=>Math.min(hi,Math.max(0,Math.round(+e[k])||0)); // bornés : un code importé bidon ne débloque pas le roster
      c.ex={eng:n('eng',ENGINE_TIERS.length-1),tricks:n('tricks',1e7),gaps:n('gaps',1e6),bumps:n('bumps',1e6),
        zones:n('zones',1e4),chain:n('chain',1e5),kmh:n('kmh',1e5),surv:n('surv',1e5),runs:n('runs',1e6),pubs:n('pubs',1e6),classe:n('classe',6),
        floor:n('floor',CARS.length-1),morts:{},temps:{}};
      /* (2026-09-30) LES MORTS PAR NIVEAU : des objets de NOMBRES — clés filtrées (niveau a-z0-9-, cause a-z), 64 niveaux × 16 causes au plus,
         valeurs entières bornées ; un import bidon ne gonfle pas la sauvegarde et ne glisse rien d'autre qu'un nombre. */
      const K9=/^[a-z0-9-]{1,24}$/,C9=/^[a-z]{1,12}$/,ok9=function(x){return x&&typeof x==='object'&&!Array.isArray(x);};
      if(ok9(e.morts))for(const k of Object.keys(e.morts).slice(0,64)){const o=e.morts[k];if(!K9.test(k)||!ok9(o))continue;const r={};let u=0;
        for(const q of Object.keys(o).slice(0,16)){const v=Math.min(1e6,Math.max(0,Math.round(+o[q])||0));if(C9.test(q)&&v){r[q]=v;u=1;}}if(u)c.ex.morts[k]=r;}
      if(ok9(e.temps))for(const k of Object.keys(e.temps).slice(0,64)){const v=Math.min(1e8,Math.max(0,+e.temps[k]||0));if(K9.test(k)&&v>0)c.ex.temps[k]=Math.round(v*10)/10;}}
    /* ⚠ SECONDE CLAUSE DE GRAND-PÈRE (2026-08-17, passage à la BANQUE). Les caisses se gagnaient par
       conditions (record d'argent, figures, gaps, chaîne, km/h…) ; elles s'ACHÈTENT désormais. Ces
       conditions ayant disparu de la table, un joueur qui avait mérité la VEUVE NOIRE se la verrait
       REPRENDRE au prochain chargement — et devrait la racheter. Inacceptable : on ne confisque pas.
       `bestCar` est le plus haut index jamais débloqué : on s'en sert comme plancher. Ça donne un
       peu plus que le dû (les index en dessous n'étaient pas forcément acquis), et c'est VOULU —
       entre trop rendre et confisquer, une mise à jour se trompe toujours du bon côté. */
    /* ⚠ (2026-09-25) CETTE LIGNE A SAUTÉ : `floor=max(floor,bestCar)` à CHAQUE chargement offrait toutes les caisses d'index
       inférieur à la meilleure débloquée — acheter SA MAJESTÉ rendait l'ELDORADO et le CAÏD gratuits, et gagner LA BULLE
       (index 6, par les défis) offrait TOUTE la gamme. Le plancher ne sert plus qu'aux très vieilles sauvegardes. */
    if(c.bestCar>0&&!(d.ex&&typeof d.ex==='object'))c.ex.floor=c.bestCar; // SAUVEGARDE D'AVANT LES NOUVELLES RÈGLES : tout ce qui
      // était acquis le reste. Ne s'applique qu'une fois — dès le 1er flush, `ex` existe et ce chemin
      // n'est plus emprunté.
    /* BANQUE / AURA / CAISSES ACHETÉES — bornés comme le reste : un code d'import bidon ne doit pas
       offrir le roster. ⚠ `owned` est dédoublonné et filtré sur les index qui EXISTENT : une gamme
       qui rétrécit (24 → 15, c'est déjà arrivé) laisserait sinon des index morts dans la sauvegarde. */
    c.bank=Math.max(0,Math.min(1e30,+d.bank||0));
    // CONTRATS / BOUTIQUE (2026-09-25) — bornés : un code importé ne remplit pas un carnet ni la vitrine
    if(d.mis&&typeof d.mis==='object'){c.mis.n=Math.max(0,Math.min(999,Math.round(+d.mis.n)||0));
      if(Array.isArray(d.mis.ok))c.mis.ok=[0,1,2].map(i=>d.mis.ok[i]?1:0);
      if(Array.isArray(d.mis.best))c.mis.best=[0,1,2].map(i=>Math.max(0,Math.min(1e30,+d.mis.best[i]||0)));
      c.mis.f=[0,1,2].indexOf(d.mis.f)>=0?d.mis.f:-1;if(Array.isArray(d.mis.w)&&d.mis.w.length===3)c.mis.w=d.mis.w.map(x=>Math.max(0,Math.min(99999,Math.round(+x)||0))); /* (2026-10-15) la file : misFile la vérifie et la reconstruit si elle ment */ if(d.mis.pop)c.mis.pop=1;} // (2026-10-14, chasse aux bugs) `pop` : la remise à zéro des carnets POP est faite (voir popCarnets) // (2026-09-30) la mission SUIVIE (cochée à l'écran MISSIONS du garage), -1 = aucune // (2026-09-28) le meilleur essai de chaque défi (la jauge de l'écran MISSIONS)
    if(d.shop&&typeof d.shop==='object'){
      if(Array.isArray(d.shop.own))c.shop.own=[...new Set(d.shop.own.filter(k=>typeof k==='string'&&/^(peinture|aile|trainee):[a-zA-Z]{2,12}$/.test(k)))]; /* (2026-10-24) [a-zA-Z] : les quatre peintures de la série (srBraise, srAurore, srLagon, srEtoile) ont une majuscule dans leur id — sans elle, achetées ou portées, elles sautaient au lancement suivant */
      if(d.shop.eq&&typeof d.shop.eq==='object')for(const k of ['peinture','aile','trainee'])if(typeof d.shop.eq[k]==='string'&&/^[a-zA-Z]{2,12}$/.test(d.shop.eq[k]))c.shop.eq[k]=d.shop.eq[k];}
    if(Array.isArray(d.figs))c.figs=[...new Set(['tailwhip'].concat(d.figs.filter(k=>typeof k==='string'&&/^[a-z0-9_]{2,24}$/.test(k)).map(figFusion)))].slice(0,80); /* (2026-11-12) SALTO AVANT et SALTO ARRIÈRE ne font plus qu'UN SALTO : les anciens id (saltov, saltoa) se rangent sous `salto` (figFusion), ici comme dans les emplacements */ // (2026-10-14) LES FIGURES possédées — (2026-10-15) le TAIL WHIP offert ; le TONNEAU, offert jusque-là, reste dans la liste des sauvegardes d'avant (il s'achète désormais)
    else if((+d.best>0)||(+d.bank>0)||(+d.aura>0))c.figs=['tailwhip','tonneau']; // une sauvegarde d'avant les figures (sans liste) qui a déjà joué : elle avait le tonneau, elle le garde
    c.figS=(d.figS===1||(c.ex.runs===0&&!(+d.best>0)&&!(+d.bank>0)&&!(+d.aura>0)&&!(Array.isArray(d.owned)&&d.owned.length)&&c.figs.every(function(k){return k==='tailwhip'||k==='salto';})))&&!(Array.isArray(d.figs)&&d.figs.indexOf('saltoa')>=0)?1:0;if(c.figS&&c.figs.indexOf('salto')<0)c.figs.push('salto'); // (2026-10-20, Sacha : « un nouveau joueur ne doit pas avoir le tonneau, il doit avoir le salto avant, de base ») figS : le SALTO AVANT est OFFERT — à tout profil qui n'a encore fini aucune partie ni rien acheté ; il prend l'emplacement AVANT (le double-tap pouce au repos, donc aussi la figure de l'auto-école) ; une sauvegarde qui a déjà joué ne change pas
    c.figT0=(d.figT0===1||(d.figT0===undefined&&c.figs.indexOf('tonneau')>=0))?1:0; // figT0 : ce tonneau-là était OFFERT (sauvegarde d'avant le tail whip) — pas un achat (ecoDebutAchat)
    if(d.combos&&typeof d.combos==='object'){c.combos={};for(const k of Object.keys(d.combos).slice(0,40))if(/^[MPST]{3}$/.test(k))c.combos[k]=Math.min(1e6,Math.max(0,Math.round(+d.combos[k])||0));} // (2026-10-14) LE CARNET DES COMBOS À TROIS
    if(Array.isArray(d.figEq))c.figEq=[...new Set(d.figEq.filter(k=>typeof k==='string'&&/^[a-z0-9_]{2,24}$/.test(k)).map(figFusion))].slice(0,2); // (2026-10-14, LES FIGURES v2) les emplacements — (2026-10-15, Sacha : « seulement 2 figures à la fois, pas 3 ») DEUX
    if(Array.isArray(d.figEq3))c.figEq3=[0,1,2].map(i=>{const k=d.figEq3[i];return typeof k==='string'&&/^[a-z0-9_]{2,24}$/.test(k)?figFusion(k):'';}); // (2026-10-15 soir) UN PAR DIRECTION, à sa place : avant · arrière · côté ('' = vide) — voir figSlots
    if(d.figRec!=null)c.figRec=Math.max(0,Math.min(9,Math.round((+d.figRec||0)*100)/100)); // (2026-10-15 soir, HUD des figures v4) le meilleur COMBO jamais posé (le × d'un vol)
    if(typeof d.pseudo==='string')c.pseudo=d.pseudo.slice(0,8);
    c.tuto=d.tuto===0?0:(d.tuto||c.ex.runs>0)?1:0;c.permis=d.permis?1:0;c.bienv=d.bienv?1:0;c.tutoProv=d.tutoProv?1:0; /* (2026-10-16) LA QUESTION DE BIENVENUE : `bienv` = ne plus la poser · `tutoProv` = la leçon sautée pour UNE ouverture (voir bienvMontre) */c.cousin=d.cousin?1:0;c.cousinTout=d.cousinTout?1:0;c.spinJ=Math.max(0,Math.min(9,d.spinJ|0));c.chanceG=Math.max(0,Math.min(3,d.chanceG|0));c.spinBoost=Math.max(0,Math.min(3,d.spinBoost|0)); /* (2026-10-14) les bons trouvés dans les coffres (seconde chance, départ boosté) */ /* (2026-10-14) les CLÉS de coffre gardées (`spinJ` : le nom d'avant les coffres, 24/12, pour ne perdre le jeton de personne) */ /* (2026-10-14) LE CODE COUSIN */ /* (2026-09-28) un 0 ÉCRIT est respecté : c'est « REVOIR L'AUTO-ÉCOLE » (le « qui a déjà joué » ne vaut que pour les sauvegardes d'avant l'auto-école, sans champ) · `permis` : la prime de 500 déjà versée (une seule fois) */ c.shopVu=d.shopVu?1:0;c.ast=Math.max(0,Math.min(1023,Math.round(+d.ast)||0)); // `ast` : les ASTUCES déjà montrées (bits : 1 drift, 2 libre (l'ancienne astuce de l'assiette en vol, supprimée le 2026-11-05 : ne pas le réutiliser) ; 256 le doigt de bienvenue de l'accueil, 2026-10-15 soir — d'où 1023 au lieu de 255) // (2026-09-25) la pastille NEW de la boutique ne s'allume que tant qu'on n'y est jamais entré // qui a déjà joué ne refait pas la partie guidée
    c.aura=Math.max(0,Math.min(1e12,Math.round(+d.aura)||0));
    c.auraMax=Math.max(0,Math.min(1e12,Math.round(+d.auraMax)||0));
    /* (2026-12-12) LE NIVEAU DE PILOTE du Survivant : classe 0-5 (E à S), points, plus haute classe atteinte (elle ouvre les voitures-trophées), courses, victoires, podiums — bornés */
    if(d.pilote&&typeof d.pilote==='object'){const p9=d.pilote,n9=function(k,hi){return Math.max(0,Math.min(hi,Math.round(+p9[k])||0));};c.pilote={c:n9('c',5),p:n9('p',1e6),max:0,n:n9('n',1e7),v:n9('v',1e7),pod:n9('pod',1e7),b:n9('b',9)/* (12/12) b : les courses de bouclier après une montée */};c.pilote.max=Math.max(c.pilote.c,n9('max',5));
      /* (13/12/2026, pistes SURVIVANT) g : la graine du pilote (ses rivaux récurrents) ; mp : sa meilleure place par classe (0 = jamais courue) ; dp : départs parfaits d'affilée ;
         sp : podiums d'affilée ; jp : le jour de son dernier 1er podium du jour ; ec : la course publique en cours (jugée au prochain lancement si l'appli a été fermée) ; dj : les défis du jour */
      c.pilote.g=n9('g',2147483647);c.pilote.dp=n9('dp',1e6);c.pilote.sp=n9('sp',1e6);c.pilote.s=n9('s',1e6);c.pilote.sc=n9('sc',1e6);c.pilote.smx=n9('smx',1e6);/* (13/12/2026, intégration) la SÉRIE de victoires et le surclassement (multi-recompenses.js) : sans ces trois lignes, la série repartait de 0 à chaque lancement */
      c.pilote.mp=[0,1,2,3,4,5].map(function(i){const v=Array.isArray(p9.mp)?Math.round(+p9.mp[i])||0:0;return Math.max(0,Math.min(8,v));});
      c.pilote.jp=typeof p9.jp==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(p9.jp)?p9.jp:'';
      const ec9=p9.ec;c.pilote.ec=ec9&&typeof ec9==='object'&&+ec9.t>0?{t:Math.round(+ec9.t),n:Math.max(2,Math.min(8,Math.round(+ec9.n)||8)),c:Math.max(0,Math.min(5,Math.round(+ec9.c)||0))}:0;
      const dj9=p9.dj;c.pilote.dj=dj9&&typeof dj9==='object'&&typeof dj9.j==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(dj9.j)&&Array.isArray(dj9.l)?{j:dj9.j,l:dj9.l.slice(0,3).map(function(x){x=x||{};return {k:String(x.k||'').replace(/[^a-z]/g,'').slice(0,12),v:Math.max(0,Math.min(99,Math.round(+x.v)||0)),n:Math.max(1,Math.min(99,Math.round(+x.n)||1)),ok:!!x.ok,pa:!!x.pa};})}:null;}
    /* (2026-10-25, Sacha : « un graphe bougie : l'aura de la partie, la moyenne et le record ») LA MOYENNE D'AURA. Une sauvegarde d'avant n'a pas
       ce compteur : on l'amorce sur le total à vie et le nombre de parties (la meilleure estimation qu'elle porte). */
    if(d.auraH&&typeof d.auraH==='object'&&isFinite(+d.auraH.s)&&isFinite(+d.auraH.n))c.auraH={s:Math.max(0,Math.min(1e12,Math.round(+d.auraH.s)||0)),n:Math.max(0,Math.min(1e7,Math.round(+d.auraH.n)||0))};
    else if(c.ex&&c.ex.runs>0)c.auraH={s:c.aura,n:c.ex.runs};
    c.bankMax=Math.max(c.bank||0,Math.min(1e30,Math.round(+d.bankMax)||0));c.bankMaxVu=Math.max(0,Math.min(c.bankMax,Math.round(+d.bankMaxVu)||0)); // (2026-10-06) LE RECORD DE FORTUNE (la jauge d'argent) : jamais sous la banque ; vu = celui que la jauge a déjà fêté
    if(typeof d.serieCar==='number'&&d.serieCar>=0&&d.serieCar<CARS.length&&d.serieCar===Math.floor(d.serieCar))c.serieCar=d.serieCar; /* (2026-12-09, passe debug Vercel) LA VOITURE DE LA SEMAINE (missions/aujourdhui.js) : san() ne la recopiait pas, elle était retirée à chaque chargement et une autre épique était tirée — la silhouette changeait d'une session à l'autre au lieu de rester la même toute la semaine. spinEpiqueOk la revalide à la lecture */
    c.frenRec=Math.max(0,Math.min(3600,Math.round((+d.frenRec||0)*10)/10)); // (v3) le record de frénésie, borné à une heure
    // (2026-09-30) LA PARTIE INTERROMPUE (voir enCoursPose) : bornée comme les exploits — un code importé ne remplit pas la banque par ce biais
    if(d.enCours&&typeof d.enCours==='object'){const e=d.enCours,n=(k,hi)=>Math.min(hi,Math.max(0,Math.round(+e[k])||0));
      c.enCours={v:Math.min(1e12,Math.max(0,+e.v||0)),a:n('a',1e6),e:n('e',ENGINE_TIERS.length-1),tr:n('tr',1e5),ga:n('ga',1e5),bu:n('bu',1e5),
        sv:n('sv',1e3),zo:n('zo',1e4),ch:n('ch',1e5),km:n('km',1e5),s:n('s',1e12),f:Math.min(3600,Math.max(0,Math.floor((+e.f||0)*10)/10)),rprs:e.rprs===1?1:0,aTot:n('aTot',1e6),mu:e.mu===1?1:0};} /* (2026-12-09, passe debug Vercel) rprs / aTot : voir enCoursPose */
    /* (13/12, DEBUG MULTI 3) la course du SURVIVANT restée en suspens (multi-recompenses.js, « LA PLACE PERDUE COMPTE ») : sans cette ligne, le chargement l'effaçait
       et l'appli tuée en 2e place était toujours jugée dernière */
    if(d.piloteEnCours&&typeof d.piloteEnCours==='object'&&+d.piloteEnCours.t>0){const o9=d.piloteEnCours,n9=Math.max(2,Math.min(8,Math.round(+o9.n)||8));c.piloteEnCours={n:n9,r:Math.max(1,Math.min(n9,Math.round(+o9.r)||n9)),t:Math.round(+o9.t)};}
    if(Array.isArray(d.owned))c.owned=[...new Set(d.owned
      .map(x=>Math.round(+x)).filter(x=>isFinite(x)&&x>=0&&x<CARS.length))].slice(0,CARS.length);
    /* (2026-10-02) LES CAISSES RETIRÉES (`retire`, voir CARS) : qui en avait acheté une est REMBOURSÉ au prix payé — une mise à jour ne
       confisque pas — et elle sort de `owned` (le remboursement ne joue donc qu'une fois) ; qui roulait avec repart en LA HONTE. */
    /* (2026-10-14, Sacha) le menu DIT le remboursement (`SAVE.remb`, voir cc:revele). (2026-10-18) LA RAIE, remboursée ainsi le 14/10, est REVENUE dans le
       jeu : le remboursement versé reste acquis, et plus aucune caisse en vente ne sort de `owned` (seules les `retire` sortent). */
    /* (2026-10-22, Sacha : « corrige ATCHOUM, traduis les indices, ne rembourse que ce qui a été acheté ») LE REMBOURSEMENT NE RENDS QUE CE QUI S'ACHETAIT : une caisse GAGNÉE par sa mission (LA CAISSE-NUAGE : `nuage30` · LA FOURNAISE : `cratere`, réussie dans `d.m2.ok`) sort de `owned` sans remboursement — sans quoi qui l'avait gagnée touchait 1,8 M ou 3,4 M $ */
    {let rb=0;const nm=[],GAG={'LA CAISSE-NUAGE':'nuage30','LA FOURNAISE':'cratere','LA QUEUE DE CANARD':'km100k','LA SILENCIEUSE':'sansnit'},ok2=(d.m2&&Array.isArray(d.m2.ok))?d.m2.ok:[];const ancGam9=d.gamme!==2&&d.gamme!==3; /* (2026-12-09, passe debug Vercel) une sauvegarde d'avant la gamme 3 (sans champ `gamme`) : ses index désignent d'AUTRES voitures, le bloc OLD plus bas la rembourse au prix d'alors ; sans ce test LE CAÏD et SA MAJESTÉ (index 2 et 3) étaient remboursés EN PLUS, et le menu annonçait leur départ */c.owned=c.owned.filter(x=>{if(!CARS[x].retire||ancGam9)return true;const uR9=(CAR_UNLOCK[x]&&CAR_UNLOCK[x].k==='mis')?CAR_UNLOCK[x].av:CAR_UNLOCK[x];let p9=(uR9&&uR9.p)||0;if(p9&&CARS[x].name==='LA SILENCIEUSE')p9=90000; /* (2026-12-09, passe debug Vercel) LA SILENCIEUSE ne s'achetait plus depuis le 16/10 (mission) : son `av` a pris le ×10 du 25/10 (900 000) sans qu'elle soit jamais vendue à ce prix — on rend ce qui a été payé (70 000 puis 90 000 $), pas dix fois plus */if(p9&&CAR_UNLOCK[x].k==='mis'&&ok2.indexOf(CAR_UNLOCK[x].id)>=0)p9=0; /* (2026-12-09, passe debug Vercel) une retirée dont missions/table.js a remplacé la ligne (k:'mis') garde son prix dans `av` : LA SILENCIEUSE achetée 90 000 $ avant le 16/10 sortait du garage sans remboursement ; gagnée par sa mission (silence, ou sansnit du 16 au 22/10 : GAG), rien n'est rendu */if(p9&&GAG[CARS[x].name]&&ok2.indexOf(GAG[CARS[x].name])>=0)p9=0;{const u9=CAR_UNLOCK[x]||{};if(p9&&u9.exK==='carnet'&&c.mis.n>=u9.exV)p9=0;if(p9&&(u9.exK==='carrN'||u9.exK==='carrV')&&(c.carr[u9.exK==='carrN'?'nuages':'ville']|0)>=u9.exV)p9=0;} /* (2026-10-24) ni une caisse DONNÉE par sa condition d'avant : le carnet relevé (m2MigreV2), la carrière gagnée (la migration après SAVE.load) — rien n'a été payé */if(p9){rb+=p9;nm.push(CARS[x].name);}return false;});
     /* (2026-11-05, le nuancier v3) LES PEINTURES FUSIONNÉES (PEINT_FUSION) : qui avait une teinte retirée reçoit sa voisine, et la porte s'il la portait */
     {const pf=x=>Object.prototype.hasOwnProperty.call(PEINT_FUSION,x)?PEINT_FUSION[x]:null; /* (2026-11-05, DEBUG-TOTAL) les SEULES clés de la table : « constructor », « toString »… passent la regex des ids et rendaient une FONCTION du prototype (peinture:function Object()…) */
     c.shop.own=[...new Set(c.shop.own.map(k=>{const p=k.split(':');return p[0]==='peinture'&&pf(p[1])?'peinture:'+pf(p[1]):k;}))];if(pf(c.shop.eq.peinture))c.shop.eq.peinture=pf(c.shop.eq.peinture);}
     c.shop.own=c.shop.own.filter(k=>{const h=HAB_RETIRES[k];if(!h)return true;rb+=h.p;if(h.p)nm.push(h.n);return false;}); /* (2026-10-18 soir) LES HABILLAGES RETIRÉS (HAB_RETIRES) : même règle */
     for(const k of ['peinture','aile','trainee'])if(HAB_RETIRES[k+':'+c.shop.eq[k]])c.shop.eq[k]=k==='peinture'?'usine':k==='aile'?'panneaux':'nitro';
     if(rb){c.bank=Math.min(1e30,c.bank+rb);this.remb={n:nm,v:rb};}if(CARS[c.equipped]&&CARS[c.equipped].retire)c.equipped=0;}
    if(d.ai&&typeof d.ai==='object'){const a=d.ai,g=(k,dv,lo,hi)=>THREE.MathUtils.clamp(isFinite(+a[k])?+a[k]:dv,lo,hi);
      c.ai={air:g('air',.5,0,1),boost:g('boost',.35,0,1),caution:g('caution',.5,0,1),
        skill:g('skill',.86,.5,1.1),aggr:g('aggr',.55,0,1),airDur:g('airDur',1.1,.4,4),
        runs:Math.min(1e9,Math.max(0,Math.round(+a.runs)||0))};}
    /* ⚠ LA GAMME A CHANGÉ (2026-09-24 : 15 caisses → LA HONTE + 5). Les index d'avant désignent
       d'AUTRES voitures : garder `owned`/`floor`/`equipped` tels quels offrirait l'Eldorado à qui
       avait acheté la caisse à savon. On remet les caisses à zéro ET on REMBOURSE à la banque tout
       ce qui avait été payé, au prix d'alors — une mise à jour ne confisque pas. (Les caisses gagnées
       sous les règles d'avant l'argent n'avaient rien coûté : il n'y a rien à rendre.) */
    if(d.gamme===2){c.ex.floor=0;} // GAMME 3 : le plancher gonflé par la ligne retirée plus haut repart à zéro — les ACHATS, eux, sont dans `owned`
    if(d.gamme!==2&&d.gamme!==3){
      const OLD=[0,5e3,25e3,120e3,600e3,3e6,15e6,80e6,500e6];let rb=0;
      if(Array.isArray(d.owned))for(const x of new Set(d.owned.map(v=>Math.round(+v))))rb+=OLD[x]||0;
      c.bank=Math.min(1e30,c.bank+rb);c.owned=[];c.ex.floor=0;c.equipped=0;c.bestCar=0;
    }
    c.gamme=3; // (2026-09-26) la valeur par défaut : 2 faisait repasser la migration à chaque chargement
    /* (vague 3, 2026-09-27) LE DOLLAR DE COURSE A CHANGÉ DE VALEUR (voir ECO3) : les RECORDS D'ARGENT d'une partie (record, Top 10)
       passent UNE fois à la nouvelle échelle — sinon plus aucune partie ne crierait « NOUVEAU RECORD » avant des mois. Facteur
       mesuré sur les grandes parties (celles qui font les records) : ECO3.gain × 0,5 (les fuites corrigées en retirent la moitié).
       ⚠ LA BANQUE N'EST PAS TOUCHÉE : on ne confisque jamais ce qui a été gagné. */
    if(!(d.eco>=3)){const k9=ECO3.gain*.5;c.best=Math.round(c.best*k9);c.leaders.forEach(function(e){e.s=Math.round(e.s*k9);});}
    c.eco=3;
    if(d.bq&&typeof d.bq==='object'&&isFinite(+d.bq.j)&&Array.isArray(d.bq.l))c.bq={j:Math.round(+d.bq.j),l:d.bq.l.filter(function(x){return typeof x==='string';}).slice(0,12).map(function(x){return x.slice(0,32);})}; // (2026-10-10) LA BOUTIQUE DU JOUR : la vitrine tirée ce jour-là
    /* (2026-10-14, GAMEPLAY) LE RETOUR DU JOUR ET LE CADEAU : une date illisible repart de zéro, la série est bornée ; un cadeau « dans le futur » (horloge reculée, code importé) est ramené à maintenant — il ne bloquerait pas le suivant des mois */
    /* (2026-10-20, Léo) LE DÉFI DU JOUR : une date et une famille lisibles, des nombres finis — sinon le prochain regard en tire un neuf */
    if(d.dj&&typeof d.dj==='object'&&/^\d{4}-\d{2}-\d{2}$/.test(String(d.dj.d||''))&&/^[a-zA-Z]{2,8}$/.test(String(d.dj.k||''))){const N9=function(x){x=+x;return isFinite(x)?Math.max(0,Math.min(1e9,x)):0;};c.dj={d:String(d.dj.d),k:String(d.dj.k),v:N9(d.dj.v),b:N9(d.dj.b),ok:d.dj.ok?1:0,y:/^[a-zA-Z]{0,8}$/.test(String(d.dj.y||''))?String(d.dj.y||''):''};}
    c.jour={d:'',n:0};if(typeof jourNum==='function'&&typeof JOUR==='object'&&d.jour&&typeof d.jour==='object'){/* (2026-10-14, GAMEPLAY) le test de typeof : les preuves de sauvegarde (passation/preuves) n'exécutent que la zone SAVE, hors du bloc JOUR — sans lui elles jetaient « jourNum is not defined » */const nj=jourNum(d.jour.d);if(nj===nj){c.jour.d=String(d.jour.d);c.jour.n=Math.max(0,Math.min(JOUR.max,Math.round(+d.jour.n)||0));}}
    /* (2026-10-16) LES MISSIONS v2 : bornées comme le reste — ids a-z0-9 (2 à 12), listes courtes, nombres finis ; un code importé ne coche rien qu'il ne saurait dire */
    if(d.m2&&typeof d.m2==='object'){const s9=d.m2,o9=c.m2,I9=/^[a-z0-9]{2,12}$/,L9=function(a,n){return Array.isArray(a)?[...new Set(a.filter(function(x){return typeof x==='string'&&I9.test(x);}))].slice(0,n):[];},
      N9=function(x,hi){x=+x;return isFinite(x)?Math.max(0,Math.min(hi,x)):0;};
      o9.v=s9.v===1?1:0;if(s9.vc===1)o9.vc=1;if(s9.vr===1)o9.vr=1;/* (2026-10-18) la reprise de la migration, faite */o9.ok=L9(s9.ok,200);o9.pr=L9(s9.pr,200);o9.mq=L9(s9.mq,200);/* (2026-11-05, ECO-03) les missions EFFACÉES : sans cette ligne elles revenaient au rechargement */o9.su=L9(s9.su,3);o9.nv=L9(s9.nv,200);o9.fl=L9(s9.fl,60);
      if(s9.vu&&typeof s9.vu==='object')for(const k of Object.keys(s9.vu).slice(0,200))if(I9.test(k))o9.vu[k]=N9(s9.vu[k],1e30);
      if(s9.r&&typeof s9.r==='object')for(const k of ['fig','airP','parf','frenN','frenT','kmh','vie','tours','vol','lac','rejoue','prof'])if(s9.r[k]!=null)o9.r[k]=N9(s9.r[k],1e7);
      const cc=s9.c&&typeof s9.c==='object'?s9.c:{};o9.c.morts=Math.round(N9(cc.morts,1e7));o9.c.gagne=N9(cc.gagne,1e30);o9.c.jours=Math.round(N9(cc.jours,1e5));
      o9.c.jd=typeof cc.jd==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(cc.jd)?cc.jd:'';o9.c.cartes=L9(cc.cartes,40);o9.c.cartesP=L9(cc.cartesP,40);o9.c.rejoue=Math.round(N9(cc.rejoue,1e5));
      /* (2026-10-22, Sacha : « tableau des voitures / des peintures ») les compteurs à vie des missions de caisse et des peintures secrètes — SANS cette liste ils sautaient au rechargement */
      for(const k of ['pu','figs'])o9.c[k]=Math.round(N9(cc[k],1e7));for(const k of ['nitS','nmaxS','airS','kmTot','verglasKm'])o9.c[k]=N9(cc[k],1e9);
      /* (2026-10-25, Sacha : « palier 10 de chaque musique ») les morceaux de Pouce bleu joués jusqu'au palier 10 : leurs ids ont un tiret (bleu-12, pal-asphalte), L9 les jetterait */
      if(Array.isArray(cc.pg))o9.c.pg=[...new Set(cc.pg.filter(function(x){return typeof x==='string'&&/^[a-zA-Z0-9]{2,16}$/.test(x);}))].slice(0,160);if(cc.pgv===1)o9.c.pgv=1; /* (2026-11-07, chasse ECO-N03) les peintures gagnées par leur défi (boutique.js) et le témoin de reprise */
      if(Array.isArray(cc.musP10))o9.c.musP10=[...new Set(cc.musP10.filter(function(x){return typeof x==='string'&&/^[a-z0-9:-]{2,40}$/.test(x);}))].slice(0,80); /* (2026-12-09, passe debug Vercel) le deux-points des versions « avant:… » du tirage (favoris.json, extras : avant:bleu-8154) : sans lui, FIRE PRIME · TROMPETTE sortait de musP10 à chaque rechargement et LE HOT ROD ne tombait que si ce morceau passait le palier 10 en dernier */
      if(cc.met&&typeof cc.met==='object')for(const k of Object.keys(cc.met).slice(0,40))if(/^[a-z0-9_]{2,16}$/.test(k)&&k!=='__proto__')(o9.c.met||(o9.c.met={}))[k]=L9(cc.met[k],12); /* (2026-11-08) `__proto__` passe la regex : il changeait le prototype de `met` */
      if(cc.sc&&typeof cc.sc==='object')for(const k of Object.keys(cc.sc).slice(0,40))if(/^[a-z0-9_]{2,16}$/.test(k)&&k!=='__proto__')(o9.c.sc||(o9.c.sc={}))[k]=N9(cc.sc[k],1e9);}
    /* (2026-11-07) LE PASS : ids a-z0-9, compteurs entiers bornés ; un code importé ne tire rien qu'il ne saurait dire */
    c.pass=null;if(d.pass&&typeof d.pass=='object'&&d.pass.v===1){const p9=d.pass,I9=/^[a-z0-9]{2,12}$/,n9=function(x,hi){x=Math.round(+x);return isFinite(x)?Math.max(0,Math.min(hi,x)):0;},A9=function(a,i){return Array.isArray(a)?a[i]:undefined;};
      c.pass={v:1,sl:[0,1,2].map(function(i){const x=A9(p9.sl,i);return typeof x==='string'&&I9.test(x)?x:'';}),cp:[0,1,2].map(function(i){return n9(A9(p9.cp,i),1e7);}),tir:n9(p9.tir,1e6),np:n9(p9.np,1e7),hab:n9(p9.hab,1e4),car:n9(p9.car,1e4),nh:n9(p9.nh,200)||12,nc:n9(p9.nc,200)||25,dep:n9(p9.dep,1e4),dc:n9(p9.dc,1e4),nbH:n9(p9.nbH,1e3),nbC:n9(p9.nbC,1e3),rj:n9(p9.rj,1e6),rn:n9(p9.rn,99),fo:typeof p9.fo==='string'&&I9.test(p9.fo)?p9.fo:'',lh:typeof p9.lh==='string'&&/^[a-z_]{0,10}$/.test(p9.lh)?p9.lh:'',ech:Array.isArray(p9.ech)?p9.ech.filter(function(x){return typeof x==='string'&&I9.test(x);}).slice(0,6):[]};}
    c.cad={t:0};if(d.cad&&typeof d.cad==='object'){const tc=+d.cad.t;if(isFinite(tc)&&tc>0)c.cad.t=Math.min(Math.round(tc),Date.now());}
    /* (2026-10-17) LA PLAQUE et LE PROFIL (voir PLQ) — bornés : un code importé ne peint rien d'autre qu'une plaque de 9 signes ; une sauvegarde
       d'avant le profil part du temps de course qu'elle a déjà (ex.temps), née aujourd'hui. Le typeof : les preuves de sauvegarde n'exécutent que cette zone. */
    if(typeof plqNet==='function'&&d.plq&&typeof d.plq==='object'){const x9=plqNet(d.plq.x).trim();c.plq={m:plqModOk(d.plq.m),x:x9||c.plq.x,ok:(d.plq.ok&&x9)?1:0};}
    {const p9=(d.prof&&typeof d.prof==='object')?d.prof:null,n9=function(v,hi){v=+v;return isFinite(v)&&v>0?Math.min(hi,v):0;};let tc9=0;for(const k in c.ex.temps)tc9+=+c.ex.temps[k]||0;
     c.prof=p9?{ne:Math.min(Date.now(),n9(p9.ne,1e15)||Date.now()),tA:Math.round(n9(p9.tA,1e9)),dMax:Math.round(n9(p9.dMax,1e6)*10)/10}:{ne:Date.now(),tA:Math.round(tc9),dMax:0};}
    return c;
  },
  /* ===== SANS SAUVEGARDE SUR LE LIEN WEB (2026-10-22, Sacha : « enlève le système de sauvegarde du lien Vercel, dès qu'on se connecte on arrive sur un nouveau compte ») =====
     Sur le web (pas Capacitor) chaque ouverture démarre un compte NEUF : on ne lit rien, on n'écrit rien. `?garde=1` rend la sauvegarde locale (bancs, essais). L'appli native garde la sienne. */
  /* ===== LA SAUVEGARDE REVIENT SUR LE WEB (2026-11-05, Opus : jury ECO-18, décision D6 — recommandation du jury, Sacha n'a pas tranché) =====
     « Un joueur qui perd ses caisses au rechargement ne revient pas » : le site garde sa sauvegarde (localStorage), comme l'app. Le compte NEUF
     à chaque ouverture reste possible pour une démonstration : `?demo=1`. `?garde=1` ne sert plus (la sauvegarde est là par défaut). */
  neuf:window.__ccBancChaleur===1||(/[?&]demo=1\b/.test(location.search)&&!(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Preferences)), /* (2026-11-13, ios-fond) `__ccBancChaleur` : le banc de chaleur de l'app de dev (natif.js) joue seul sans lire ni écrire la sauvegarde du joueur */
  load(){
    let d=null;
    if(!this.neuf)try{const lu9=localStorage[this.K];if(lu9)this._ecrit=lu9;d=JSON.parse(lu9||'null');}catch(e){try{const brut=localStorage[this.K];if(brut&&brut.length>2)localStorage[this.K+'_corrompue']=brut;}catch(e2){}} /* (2026-11-07) une sauvegarde illisible n'est plus écrasée en silence par une partie vierge : on en garde le texte brut (clé cashcarSave_corrompue), récupérable à la main */
    if(!d&&!this.neuf){ // première fois (ou clé rongée) : on ramasse l'ancien monde éparpillé
      try{d={best:+localStorage.rrBest5||0,
        leaders:JSON.parse(localStorage.rrLeaders5||'[]'),
        bestCar:+localStorage.rrBestCar5||0,
        sfx:localStorage.rrSfx5!=='0',vox:localStorage.rrVox5!=='0'};}catch(e){}
    }
    // migrations futures : une marche par version, dans l'ordre — if(d&&d.v<3){…}
    this.d=this.san(d);
    /* (2026-09-30) UNE PARTIE A ÉTÉ TUÉE EN ARRIÈRE-PLAN : on verse ce qu'un QUITTER aurait versé (mêmes règles que commitExploits
       + endGame), on efface l'instantané, et le flush qui suit écrit les deux d'UN bloc — jamais la banque créditée ET l'instantané
       sur le disque en même temps. `repris` : ce qui vient d'être versé (le toast du menu, dbgEnCours). */
    const ec=this.d.enCours;
    if(ec){delete this.d.enCours;const x=this.d.ex,L=this.d.leaders;
      this.d.bank=Math.min(1e30,this.d.bank+ec.v);gagneAjoute(ec.v);if(this.d.bank>(this.d.bankMax||0))this.d.bankMax=this.d.bank;
      this.d.aura=(this.d.aura||0)+ec.a;if(!ec.mu)this.d.auraMax=Math.max(this.d.auraMax||0,ec.aTot||ec.a); /* (2026-12-09, passe debug Vercel) le record se juge sur l'aura de toute la partie (une reprise ne pose dans `a` que son surplus) ; une vieille sauvegarde sans `aTot` garde `a` */
      if(!ec.mu){const h9=this.d.auraH||(this.d.auraH={s:0,n:0});h9.s+=ec.a;if(!ec.rprs)h9.n++;} /* (2026-12-09, passe debug Vercel) une REPRISE n'ajoute que son surplus, sans compter une partie de plus (comme commitExploits) */ /* (2026-10-25) la partie tuée en arrière-plan compte aussi pour la moyenne */
      x.eng=Math.max(x.eng,ec.e);x.tricks+=ec.tr;x.gaps+=ec.ga;x.bumps+=ec.bu;x.surv+=ec.sv;
      x.zones=Math.max(x.zones,ec.zo);x.chain=Math.max(x.chain,ec.ch);x.kmh=Math.max(x.kmh,ec.km);if(!ec.rprs)x.runs++; /* (2026-12-09, passe debug Vercel) une partie reprise reste UNE partie (commitExploits) */
      if(ec.f>=5&&ec.f>(this.d.frenRec||0))this.d.frenRec=ec.f; // la frénésie qui tenait encore (endGame : frenFin)
      if(!ec.mu&&ec.s>0&&(L.length<10||ec.s>L[L.length-1].s)){L.push({n:this.d.pseudo||'TOI',s:ec.s});L.sort(function(a,b){return b.s-a.s;});if(L.length>10)L.length=10;} // le Top 10, comme lbQualifies
      this.repris={v:ec.v,a:ec.a};}
    /* (2026-10-14, chasse aux bugs) APRÈS UNE PURGE (natif===1 : le secours n'est pas encore lu) ce flush écrivait une sauvegarde VIERGE dans localStorage : si l'appli était tuée avant la
       réponse de `Preferences.get` (l'init synchrone dure des secondes), le lancement suivant trouvait un localStorage NON vide, ne consultait plus le miroir, puis l'écrasait — perte totale.
       Rien à écrire à ce stade (pas d'instantané : localStorage était vide) ; la réponse vide, ou le 1er flush de jeu, écrivent. */
    if(!(this.natif===1&&!ec))this.flush();
  },
  mark(){this.dirty=true;},
  _n:0, // la valeur de `natif` (l'accesseur ci-dessous)
  /* ===== LE GEL EST DÉFINITIF : IL ÉCRIT (2026-11-08, sortie du jeu, agent C : ECO-10 + ECO-N06) =====
     `natif` : 0 libre · 1 suspendu (on attend la lecture du secours) · 2 restauration en cours, plus AUCUNE écriture (voir plus bas). Les appelants (TOUT EFFACER dans
     moteur/mobile-tactile.js, ENTRER UN CODE là et dans interface/menu-logo.js) posent `SAVE.natif=2` JUSTE AVANT de recharger : l'état de SAVE.d est alors définitif.
     Mais leur `SAVE.flush()` ne suffisait pas : (1) tant que le miroir natif n'était pas lu (natif 1) il n'écrit pas le miroir — l'ancienne sauvegarde y restait, et le
     rechargement la RESTAURAIT par-dessus l'effacement ; (2) dans un onglet PASSIF (garage-menu-inventaire.js) il est remplacé par une fonction vide — rien ne s'écrivait,
     le rechargement rendait l'ancienne sauvegarde. Passer à 2 DEPUIS L'EXTÉRIEUR écrit donc SAVE.d tel quel, localStorage ET miroir, et lève le témoin « miroir non
     confirmé ». Le gel INTERNE (le miroir semé au démarrage) passe par `_n` : il n'écrit rien par-dessus ce qu'il vient de semer. */
  get natif(){return this._n;},
  set natif(v){const avant=this._n;this._n=v;if(v===2&&avant!==2)this.fige();},
  fige(){if(this.neuf||!this.d)return;
    try{this.d.v=this.V;const s=JSON.stringify(this.d);let rate=false;
      try{localStorage[this.K]=s;this.dirty=false;this._ecrit=s;}catch(e){rate=true;}
      try{localStorage.removeItem(this.K+'_natif');}catch(e){}
      try{if(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Preferences){window.Capacitor.Plugins.Preferences.set({key:this.K,value:s});
        /* (2026-12-26, chasse aux bugs iOS) stockage de la page plein : l'ancienne copie, restée lisible, passait devant au rechargement — RESTAURER disait « restauré » et EFFACER n'effaçait rien. Le miroir porte la bonne : l'ancienne s'en va */
        if(rate)localStorage.removeItem(this.K);}}catch(e){}
    }catch(e){}},
  flush(){if(this.natif===2||this.neuf)return;this._fT=Date.now();try{this.d.v=this.V;const s=JSON.stringify(this.d);try{localStorage[this.K]=s;this.dirty=false;this.refus=false;this._ecrit=s;if(this.natif===1)localStorage[this.K+'_natif']='1';}catch(e){this.dirty=true;this.refus=true;} /* (2026-12-09, passe debug Vercel) une écriture refusée relève `dirty` : après un SAVE.flush() direct (sans mark) il restait baissé et le filet ne réessayait jamais */ /* (2026-11-03, audit p3) TÉMOIN « miroir non confirmé » : écrite pendant que le secours n'est pas lu, cette sauvegarde (peut-être vierge) ne doit pas passer pour la vraie au lancement suivant (voir plus bas) */ /* (2026-10-14, chasse aux bugs) localStorage plein/refusé : le miroir natif doit partir quand même (avant, l'exception sautait Preferences.set) ; `dirty` reste levé, le filet de 30 s réessaie */
    // P0-03 : miroir natif sous Capacitor — NSUserDefaults (Preferences) survit aux purges WKWebView.
    // Le web n'a pas ce plugin : la garde saute et on reste sur localStorage seul.
    /* (25/12/2026, « un joueur ne perd jamais sa progression ») DANS L'APP, STOCKAGE LOCAL PLEIN : le miroir recevait bien la partie, mais au lancement suivant l'ancienne copie locale,
       lisible, passait devant et l'écrasait (torture.cjs : 1 000 € gagnés, 0 retrouvé). Le miroir confirmé, et si rien ne s'est écrit depuis, la vieille copie s'en va : le miroir sera relu. */
    if(this.natif===0&&window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Preferences){const moi=this,rate=this.dirty,e9=this._ecrit;try{const p9=window.Capacitor.Plugins.Preferences.set({key:this.K,value:s});
      if(rate&&p9&&p9.then)p9.then(function(){if(moi._ecrit===e9&&moi._n===0)localStorage.removeItem(moi.K);}).catch(function(){});}catch(e){}}
  }catch(e){}},
  export(){return btoa(unescape(encodeURIComponent(JSON.stringify(this.d))));}, // code à copier-coller
  import(code){ // rend true si le code est valide — la désinfection repasse derrière
    try{
      const d=JSON.parse(decodeURIComponent(escape(atob(String(code).trim()))));
      if(typeof d.v!=='number')return false; // pas un code à nous
      /* (2026-11-13, finition · code de sauvegarde) DANS L'APP (pont StoreKit window.ccAchat), UN CODE NE DONNE PAS CE QUI SE PAIE EN EUROS : le format est lisible,
         un code fabriqué (ou celui d'un autre) ouvrait toutes les caisses et peintures en €. Elles sont retirées AVANT san (une caisse retirée n'est donc pas
         remboursée) puis avant toute écriture ; les vrais achats reviennent par StoreKit au rechargement (achatsSync). Le jeu web ne change pas. */
      const eur9=!!window.ccAchat;
      if(eur9&&Array.isArray(d.owned))d.owned=d.owned.filter(x=>!carEuros(Math.round(+x)));
      this.d=this.san(d);
      if(eur9){const sh=this.d.shop,pe=k=>{const p=String(k).split(':');if(p[0]!=='peinture')return false;const o=COSM.peinture.find(o=>o.id===p[1]);return !!(o&&o.eur);};
        sh.own=sh.own.filter(k=>!pe(k));if(pe('peinture:'+sh.eq.peinture))sh.eq.peinture='usine';}
      /* (2026-11-05, DEBUG-TOTAL) L'IMPORT ÉCRIT LUI-MÊME, ET NE DIT « RESTAURÉ » QUE S'IL A ÉCRIT. Il passait par flush(), qui ne fait RIEN dans un onglet
         devenu passif (deux onglets du site : garage-menu-inventaire, ONGLET.passif) ou pendant la restauration du miroir natif : l'écran disait
         « RESTAURÉ — RECHARGE… », la page rechargeait… et le joueur retrouvait l'ancienne sauvegarde. Demander une restauration, c'est reprendre la main. */
      if(this.neuf){this.flush();return true;}
      let ok=false;this.d.v=this.V;const s=JSON.stringify(this.d);
      try{localStorage[this.K]=s;ok=localStorage[this.K]===s;this.dirty=false;if(ok)this._ecrit=s;}catch(e){try{console.warn('[SAUVEGARDE] import non écrit',e);}catch(_){}}
      try{if(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Preferences){window.Capacitor.Plugins.Preferences.set({key:this.K,value:s});ok=true;}}catch(e){}
      return ok;
    }catch(e){return false;}
  }
};
// P0-03 : sous Capacitor, si le localStorage a été purgé mais que les Preferences natifs ont encore la
// sauvegarde, on la sème puis on recharge UNE fois (le boot est synchrone, impossible de le bloquer).
/* (2026-09-30) ⚠ LE MIROIR ATTEND LA LECTURE. `Preferences.get` est asynchrone : SAVE.load() tourne AVANT sa réponse, trouve le
   localStorage vide, et son flush() envoyait aussitôt `Preferences.set(sauvegarde VIERGE)` — deux appels natifs en vol, dans un
   ordre que rien ne garantit : l'écriture passée la première, le secours était écrasé par du vide (perte totale). Donc
   `SAVE.natif=1` le temps de la lecture (le localStorage s'écrit, le natif n'est pas touché) ; réponse vide → 0 et un flush
   rattrape le miroir ; réponse pleine → 2 : plus AUCUNE écriture jusqu'au rechargement (le passage en arrière-plan qui accompagne
   un rechargement flushait la sauvegarde vierge PAR-DESSUS celle qu'on venait de semer). Lecture en échec : on reste à 1 — on
   n'écrase pas un secours qu'on n'a pas pu lire. Et on ne recharge que si le localStorage a GARDÉ la valeur (sinon : boucle). */
/* ===== LE MIROIR ATTEND SA LECTURE JUSQU'AU BOUT (2026-11-03, audit p3) ===== si `Preferences.get` échoue ou ne répond jamais, `natif` reste à 1 mais le filet de 30 s / un réglage écrit quand même dans localStorage une sauvegarde (vierge) lisible : au lancement suivant le bloc était sauté, natif=0 et le 1er flush écrasait le secours natif — perte totale. Le TÉMOIN `cashcarSave_natif` (posé par flush tant que natif===1) force la relecture du miroir ; une sauvegarde locale qui a de vraies parties (ex.runs>0) est gardée et rattrape le miroir, sinon le miroir est semé. */
{const l9=(function(){try{const x=JSON.parse(localStorage[SAVE.K]||'null');return !!x&&typeof x==='object'?x:null;}catch(e){return null;}})();
const raz9=function(){try{localStorage.removeItem(SAVE.K+'_natif');}catch(e){}};
if(window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Preferences&&(!l9||(function(){try{return localStorage[SAVE.K+'_natif']==='1';}catch(e){return false;}})())){ // (2026-10-14, chasse aux bugs) une sauvegarde locale ILLISIBLE (écriture tronquée) comptait comme présente : le miroir n'était pas lu, load repartait à neuf et le 1er flush écrasait le secours natif — perte totale. Illisible = absente
  SAVE.natif=1;
  try{window.Capacitor.Plugins.Preferences.get({key:SAVE.K}).then(function(r){
    /* ===== LE MIROIR ILLISIBLE NE SE SÈME PAS (24/10, débogage sortie iOS : « aucune progression perdue ») ===== semé tel quel, il rechargeait la page sur un localStorage
       tout aussi illisible, qui relisait le miroir, rechargeait… à l'infini : appli inutilisable. Illisible = vide (le flush qui suit écrit une sauvegarde saine) */
    if(SAVE._n===2)return; /* (2026-11-08, ECO-10) un EFFACEMENT ou une RESTAURATION par code a gelé la sauvegarde PENDANT la lecture (natif=2 posé de l'extérieur, qui a déjà écrit le miroir) : cette réponse, plus vieille, ne doit rien restaurer */
    const mv9=!!(r&&r.value&&(function(){try{const x9=JSON.parse(r.value);return !!x9&&typeof x9==='object';}catch(e){return false;}})());
    const lr9=l9?(+(l9.ex&&l9.ex.runs)||0):0,mr9=mv9?(function(){try{return +((JSON.parse(r.value).ex||{}).runs)||0;}catch(e){return 0;}})():0;
    if(mv9&&lr9>0&&lr9>=mr9){SAVE.natif=0;raz9();SAVE.flush();} /* le local a de vraies parties (jouées après l'échec de lecture) ET au moins autant que le miroir : on le garde, il rattrape le miroir. (2026-11-03, relecture de l'audit) Un miroir PLUS RICHE (100 parties contre 1 jouée depuis l'échec) l'emporte : avant, le local pauvre l'écrasait */
    else if(mv9){SAVE._n=2;let ok=false;try{localStorage[SAVE.K]=r.value;ok=localStorage[SAVE.K]===r.value;}catch(e){}
      if(ok){raz9();location.reload();}else SAVE.natif=1;}
    else{SAVE.natif=0;raz9();SAVE.flush();}
  }).catch(function(){});}catch(e){}
}
}
SAVE.load();
/* (2026-10-16) J'AI DÉJÀ JOUÉ, sans « ne plus me demander » : la leçon n'était sautée que pour l'ouverture d'avant — la question revient. */
if(SAVE.d.tutoProv){SAVE.d.tutoProv=0;if(!SAVE.d.bienv&&!SAVE.d.permis)SAVE.d.tuto=0;}
/* (2026-10-14, Sacha) SANS CARRIÈRE : un trophée de la carrière déjà GAGNÉ (5 niveaux de SKY HIGH → LA CAISSE-NUAGE, 5 de la VILLE → LE LINGOT)
   entre dans `owned` — il est à toi partout, boutique comprise (elle ne te le revend pas). Voir `exK`/`exV` dans CAR_UNLOCK. */
try{const mo9={carrN:'nuages',carrV:'ville'};let m9=false;
  CAR_UNLOCK.forEach(function(u,i){if(u&&u.exK&&mo9[u.exK]&&!carRetiree(i)&&(((SAVE.d.carr||{})[mo9[u.exK]])|0)>=u.exV&&!carOwned(i)){SAVE.d.owned.push(i);m9=true;}}); /* (2026-10-18) jamais une RETIRÉE (LE LINGOT) : san la rembourserait à chaque lancement */
  if(m9)SAVE.mark();}catch(e){}
try{m2Etat();}catch(e){console.warn('missions v2 : migration',e);}
/* (2026-11-18, Sacha : le tri des voitures) QUATRE MISSIONS NE DONNENT PLUS LEUR CAISSE (parf10 → LE COMBI, rares → LA DOLORÈS, lave → L'AIGLE DE FEU, verglas100 → L'ICEBERG : elles
   paient de l'argent, voir missions/table.js). Qui les avait RÉUSSIES sans encore toucher la récompense (`ok` sans `pr`) avait gagné la caisse : elle lui est donnée ici, la
   mission est marquée prise (l'argent n'est pas versé en plus). UNE fois par sauvegarde (`m2.c.sc.tri_voitures`) : une mission réussie APRÈS cette version paie l'argent. */
try{voitTriMigre();}catch(e){console.warn('tri des voitures : migration',e);}
function voitTriMigre(){const s=m2Etat(),S=s.c.sc||(s.c.sc={});if(S.tri_voitures)return 0;let n=0;
  for(const x of [['parf10','LE COMBI'],['rares','LA DOLORÈS'],['lave',"L'AIGLE DE FEU"],['verglas100',"L'ICEBERG"]]){
    if(s.ok.indexOf(x[0])<0||s.pr.indexOf(x[0])>=0)continue;const i=m2CarIdx(x[1]);if(i<0||carRetiree(i))continue;
    if(!carOwned(i)){SAVE.d.owned.push(i);n++;}s.pr.push(x[0]);const k9=s.nv.indexOf(x[0]);if(k9>=0)s.nv.splice(k9,1);}
  S.tri_voitures=1;SAVE.mark();return n;} // (2026-10-16) LES MISSIONS v2 : la migration de la sauvegarde, une fois (voir m2Migre / m2MigreV2) — (2026-10-18) tout `const` / `let` qu'elle atteint doit être déclaré AVANT cette ligne (M2_COLK, M2_RECO : à côté de M2K)
if(BALADE){SAVE.d.tuto=1;SAVE.d.permis=1;if(SAVE.d.facile==null)SAVE.d.facile=0;SAVE.flush=function(){};SAVE.mark=function(){};} // (2026-10-09) LA BALADE n'écrit rien : ni leçon, ni question du mode, ni sauvegarde
/* (2026-09-30) la partie tuée en arrière-plan vient d'être versée (SAVE.load) : le menu le DIT, une fois, à son apparition */
Object.assign(I18N,{'PARTIE INTERROMPUE':'RUN INTERRUPTED','COPIE IMPOSSIBLE : COPIE-LE A LA MAIN':'COPY FAILED: COPY IT BY HAND','Sélectionne le code et copie-le à la main.':'Select the code and copy it by hand.'});
if(SAVE.repris)document.addEventListener('cc:revele',function(){const r=SAVE.repris;if(!r||!(r.v>=1||r.a>=1))return;
  try{toast(pxi('coche')+' '+TR('PARTIE INTERROMPUE')+' : +'+(r.v>=1?fmtC(r.v)+' '+TR('VERSÉS AU COMPTE'):fmtAura(r.a)+' '+TR('AURA')));}catch(e){}},{once:true});
/* (2026-10-14, Sacha) une caisse retirée de la gamme vient d'être remboursée (san) : le menu le DIT, une fois — « LE QUATTRO EST PARTIE : 52 k$ REMBOURSÉS » */
Object.assign(I18N,{'QUITTE LE GARAGE':'LEAVES THE GARAGE','QUITTENT LE GARAGE':'LEAVE THE GARAGE','REMBOURSÉS':'REFUNDED','LE SITE NE RESTAURE PAS LES SAUVEGARDES':'SAVES CANNOT BE RESTORED ON THE WEBSITE'}); /* (2026-10-24) une tournure qui ne s'accorde pas : « EST PARTIE » donnait « LE QUATTRO EST PARTIE » */
if(SAVE.remb)document.addEventListener('cc:revele',function(){const r=SAVE.remb;if(!r)return;
  try{toast(pxi('coche')+' '+r.n.map(function(x){return TR(x);}).join(' · ')+' '+TR(r.n.length>1?'QUITTENT LE GARAGE':'QUITTE LE GARAGE')+' : '+fmtC(r.v)+' '+TR('REMBOURSÉS'));}catch(e){}},{once:true});
/* ===== LA SAUVEGARDE REFUSÉE SE DIT (2026-12-25, finale ordinateur) ===== cookies bloqués ou stockage plein : l'écriture échouait en silence (SAVE.flush avale le refus) et le joueur perdait tout en fermant la page,
   sans avoir rien su. Le menu le dit UNE fois, à son apparition ; ou plus tard, hors course, si le refus arrive en cours de visite. Ordinateur seulement (html.pcClavier) : le téléphone ne change pas. */
Object.assign(I18N,{'TON NAVIGATEUR REFUSE LA SAUVEGARDE : TOUT SERA PERDU EN FERMANT LA PAGE. AUTORISE LES COOKIES DE CE SITE':'YOUR BROWSER BLOCKS SAVING: EVERYTHING WILL BE LOST WHEN YOU CLOSE THE PAGE. ALLOW COOKIES FOR THIS SITE'});
function saveRefusDit(){if(!SAVE.refus||saveRefusDit.dit||BALADE||!document.documentElement.classList.contains('pcClavier'))return;let enC9=false;try{enC9=started&&!gameOver;}catch(e){}if(enC9)return;
  saveRefusDit.dit=true;try{toast(sansAcc(TR('TON NAVIGATEUR REFUSE LA SAUVEGARDE : TOUT SERA PERDU EN FERMANT LA PAGE. AUTORISE LES COOKIES DE CE SITE')));}catch(e){}}
document.addEventListener('cc:revele',function(){setTimeout(function(){try{if(!SAVE.refus&&document.documentElement.classList.contains('pcClavier'))SAVE.flush();}catch(e){}saveRefusDit();},1200);},{once:true}); /* l'écriture se tente ici : à la première visite, rien ne l'avait encore essayée */
/* le filet : rien ne se perd plus de 30 s — (2026-11-13, finition · sauvegarde en course) EN COURSE il patiente jusqu'à 120 s depuis la dernière écriture
   (les compteurs de nitro et de vol salissent la sauvegarde à chaque image : elle était réécrite en entier, pont natif compris, toutes les 30 s de course).
   Le plafond garde une vue web tuée en pleine course de tout perdre ; la fin de course, la pause d'arrière-plan et pagehide écrivent toujours aussitôt. */
setInterval(()=>{if(!SAVE.dirty)return;let enC9=false;try{enC9=started&&!gameOver&&!paused;}catch(e){}if(enC9&&Date.now()-(SAVE._fT||0)<120000)return;if(enC9&&EN_APP)enCoursPose(); /* (2026-12-26, chasse aux bugs iOS) L'ARGENT DE LA COURSE PART AVEC : cette écriture gardait les compteurs, pas ce que la course avait rapporté (posé seulement au passage en arrière-plan). iOS tue la page app DEVANT, quand la mémoire manque : tout l'argent de la course était perdu. L'instantané s'écrase à chaque fois et part à la fin de la course (commitExploits, enCoursRetire) */ SAVE.flush();saveRefusDit();},30000);
SND.sfx=SAVE.d.sfx;SND.music=SAVE.d.mus;SND.vib=SAVE.d.vib!==false;if(window.__ccAutreSon===1&&AUTRE_SON.ok){if(!AUTRE_MEL)SND.sfx=false;SND.music=false;AUTRE_SON.on=true;if(AUTRE_MEL&&SND.sfx)window.__ccAutreSon=2; /* (2026-11-13, DEEZER ET LES EFFETS ENSEMBLE) seule la musique du jeu se tait ; 2 = « une autre musique joue, les effets sont voulus » : natif.js peut réveiller le contexte */} /* (2026-11-12, Sacha) L'AUTRE MUSIQUE : une musique joue déjà sur le téléphone au lancement — le jeu démarre muet (intro comprise), les réglages sauvegardés ne changent pas ; voir autreSon (son/curseurs.js) */
VOL.mus=SAVE.d.vol.mus;VOL.sfx=SAVE.d.vol.sfx;
/* (2026-10-14, Sacha : « la musique est très importante dans le jeu ; quand un joueur se déconnecte longtemps et qu'il revient, la musique
   doit se réactiver dans les réglages ») LA MUSIQUE REVIENT APRÈS UNE LONGUE ABSENCE. Au lancement et au retour d'arrière-plan : si la
   dernière visite (`SAVE.d.vu`, posée au départ en arrière-plan — le flush du départ l'écrit) date de plus de MUS_RETOUR_H heures et que
   MUSIQUE est coupée ou à 0, elle repasse sur ON au volume d'usine. Une fois par retour : la visite est réécrite aussitôt. Rien d'autre ne
   bouge : ni les EFFETS, ni la VOIX, ni leurs curseurs. Le bouton Silencieux de l'iPhone suit la règle de toujours (musicSession).
   Visite inconnue (sauvegarde d'avant ce champ, joueur neuf) = rien. Banc : `?retour=1` simule 25 h d'absence au lancement ; dbgMusRetour(). */
const MUS_RETOUR_H=24;
const MUS_RETOUR_TEST=(function(){try{return new URLSearchParams(location.search).get('retour')==='1';}catch(e){return false;}})();
const MUSRET={n:0,dernier:null}; // n : réactivations de cette session · dernier : la dernière décision (banc)
function musRetour(boot){try{
  const now=Date.now(),vu=(boot&&MUS_RETOUR_TEST)?now-25*36e5:(+SAVE.d.vu||0);
  const loin=vu>0&&now-vu>MUS_RETOUR_H*36e5,coupee=!(AUTRE_SON.on?SAVE.d.mus:SND.music)||!(VOL.mus>0); /* (2026-11-13, debug-ultime) pendant L'AUTRE MUSIQUE, SND.music est faux par force : c'est le réglage du joueur qu'on juge */
  MUSRET.dernier={boot:!!boot,h:vu>0?+((now-vu)/36e5).toFixed(1):null,loin:loin,coupee:coupee};
  SAVE.d.vu=now;
  if(!(loin&&coupee)){SAVE.mark();return;}
  MUSRET.n++;
  VOL.mus=SAVE.def().vol.mus;SAVE.d.vol.mus=VOL.mus; // le volume d'usine, depuis la SEULE source (SAVE.def)
  if(AUTRE_SON.on){SAVE.d.mus=true;SAVE.flush();return;} /* (2026-11-13, debug-ultime) une autre musique joue : le RÉGLAGE revient, le jeu reste muet ; autreSon(false) rallumera la musique à la fin de l'autre (sans ça, au lancement après 24 h la musique du jeu partait par-dessus celle du joueur) */
  if(boot){SND.music=true;SAVE.d.mus=true;SAVE.flush();return;} // au lancement : sndRefresh et le menu partent juste après, sur l'état rallumé
  if(!SND.music)musBascule();else{SAVE.flush();volUI();} // au retour : le même chemin que le bouton MUSIQUE (session audio, relance selon le contexte)
}catch(e){}}
musRetour(true);
document.addEventListener('visibilitychange',function(){if(document.hidden){SAVE.d.vu=Date.now();SAVE.mark();}else musRetour(false);});
addEventListener('pagehide',function(){try{if(SAVE.d){SAVE.d.vu=Date.now();SAVE.flush();}}catch(e){}}); /* (2026-11-07) l'onglet se ferme (ordi, ou iOS qui tue la page) sans passer par visibilitychange : ce qui était marqué depuis moins de 30 s (le filet) partait avec */ // départ : le flush de l'arrière-plan (plus bas) l'écrit
window.dbgMusRetour=function(simH){ // (banc) l'état ; dbgMusRetour(26) simule un retour d'arrière-plan après 26 h d'absence
  if(simH>0){SAVE.d.vu=Date.now()-simH*36e5;musRetour(false);}
  return {vu:SAVE.d.vu,mus:SND.music,vol:VOL.mus,sfx:VOL.sfx,n:MUSRET.n,dernier:MUSRET.dernier,test:MUS_RETOUR_TEST,mode:musicMode,voulue:musicVoulue};};
