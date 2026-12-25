/* ====================== LE PALIER DE L'APPAREIL — PAL (2026-10-14, passe perf mobile, Sacha : « la version mobile n'arrive pas à afficher
   de bons graphismes sans bugger ; comprime un maximum, que ce soit fluide même sur un iPhone 7 ») ======================
   Jusqu'ici RIEN ne distinguait un iPhone 7 d'un iPhone 15 Pro : `IS_MOBILE` = tout téléphone, Safari dit « 2 cœurs » et « Apple GPU » sur
   tous les iPhone. Un iPhone 7 démarrait donc avec les réglages du 15 Pro, puis l'échelle QL descendait cran par cran — des dizaines de
   secondes de saccades avant de trouver son régime, à chaque partie. Et l'échelle QL ne sait baisser que l'ombre, le halo et la
   résolution : pas le nombre de triangles, d'appels de dessin, de particules ni le travail du processeur, qui sont ce qui étouffe une
   vieille puce. PAL répond UNE fois, au démarrage, à « quelle machine ? » — et tout le jeu peut tailler ses budgets dessus :
     PAL.n = 0  ANCIEN  (iPhone 6s / 7 / 8 / X / SE 1 — puces A9 à A11 ; Android d'entrée de gamme) : 30 i/s STABLES valent mieux que 45 hachées
             1  MOYEN   (iPhone XR / XS / 11 / SE 2 — A12, A13 ; Android milieu de gamme)
             2  RÉCENT  (iPhone 12 et après, ordinateurs) : l'image d'avant, au pixel près — RIEN ne change pour lui.
     PAL.bas = (n===0) · PAL.moyen = (n<=1) · PAL.B = les BUDGETS par palier (`PAL.b('cle')` rend la valeur du palier courant).
   COMMENT ON SAIT (du plus sûr au moins sûr) :
     1 · `?palier=0|1|2` (banc, essai) ;
     2 · ce que le jeu a APPRIS sur cet appareil aux parties d'avant (`localStorage.cashcarPalier`, écrit par `palNote` quand la mesure
         réelle en course contredit le palier : voir palApprend) ;
     3 · la version d'iOS — une CERTITUDE matérielle : un iPhone resté en iOS 15 ne peut pas avoir mieux qu'une puce A10 (6s, 7, SE 1),
         en iOS 16 pas mieux qu'une A11 (8, X) ; en iOS 26 au moins une A13 (iPhone 11) ;
     4 · sur Android : la mémoire annoncée (`deviceMemory`) et la puce graphique (affinée par `palPuce` une fois le contexte 3D créé) ;
     5 · un PETIT BANC du processeur (quelques millisecondes d'arithmétique, le meilleur de 4 tours) pour départager le reste.
   RÈGLE D'OR : tout ce qui se taille sur PAL doit laisser le palier 2 IDENTIQUE à avant (les téléphones récents gardent toute l'image).
   `dbgPalier()` décrit ; `dbgPalier(n)` recharge la page à ce palier. */
const PAL=(function(){
  const P={n:2,src:'défaut',ios:0,banc:null,puce:'',mem:navigator.deviceMemory||0,appris:null};
  const ua=navigator.userAgent||'',mI=/(?:iPhone|iPad|iPod).*? OS (\d+)[_.]/.exec(ua);P.ios=mI?+mI[1]:0;
  const banc=function(){ // ~3-4 ms sur une puce M (ordi), ~7 sur A15, ~10 sur A12, ~15 sur A10 (ordres de grandeur : le banc DÉPARTAGE, il ne tranche pas seul)
    try{const N=4096,a=new Float32Array(N),b=new Float32Array(N);let m=1e9;
      for(let r=0;r<4;r++){const t0=performance.now();let s=0,h=7;
        for(let k=0;k<120;k++)for(let i=0;i<N;i++){h=(Math.imul(h,1103515245)+12345)|0;a[i]=(h>>>8)*5.96e-8;b[i]=a[i]*a[(i+17)&4095]+b[(i+4095)&4095]*.5;s+=b[i];}
        const d=performance.now()-t0;if(s===s&&d<m)m=d;}
      return m;}catch(e){return null;}};
  const force=/[?&]palier=([0-2])\b/.exec(location.search);
  let appris=null;try{appris=JSON.parse(localStorage.getItem('cashcarPalier')||'null');}catch(e){}
  if(appris&&!(appris.n>=0&&appris.n<=2&&appris.v===1))appris=null;
  P.appris=appris;
  /* ===== L'ÉCRAN DE L'IPHONE DIT SA GÉNÉRATION (2026-10-24, passe perf iPhone, Sacha : « il faut que la version mobile soit parfaite ») =====
     MESURÉ sur l'iPhone 13 Pro de Sacha, DANS L'APP (copie de banc CC BANC, sans inspecteur) : le banc ci-dessus y rend 16 à 22 ms au 1er
     lancement (le compilateur de JavaScript n'est pas encore passé, et le téléphone chauffait), 3 à 8 ms une fois chaud. Classé ANCIEN et
     RETENU 7 jours : cadence 30 dès le départ, échelle QL au cran 4-5, DPR 1,25 — alors qu'au palier RÉCENT il tient 60 i/s à DPR 1,5 avec
     2 ms de JS par image. Le même iPhone tombait ANCIEN ou RÉCENT selon le lancement. Et l'app (WKWebView) comme Safari 26 écrivent
     « iPhone OS 18_7 » sous iOS 26 : la règle « iOS 26 → au moins une A13 » ne jouait jamais.
     La taille d'écran d'un iPhone (en points, portrait) et sa densité désignent sa génération sans rien mesurer :
       RÉCENT (A14 et après) : 360×780 (12 mini, 13 mini) · 390×844 (12, 13, 14, 16e) · 428×926 (12/13 Pro Max, 14 Plus) · 393×852 (14 Pro, 15, 16)
         · 430×932 (14 Pro Max, 15/16 Plus, Pro Max) · 402×874 (16 Pro, 17) · 440×956 (16/17 Pro Max) · 420×912 (Air) — et toute taille INCONNUE en
         densité 3 et ≥ 390 de large (les iPhone à venir) ;
       MOYEN (A12, A13) : 414×896 (XR, 11 en ×2 ; XS Max, 11 Pro Max en ×3) ;
       ANCIEN (A9 à A11) : 320×568 (SE 1) · 414×736 ×3 (6s, 7, 8 Plus) ;
       DOUTEUX, le banc tranche comme avant : 375×667 ×2 (6s, 7, 8, SE 2, SE 3 : A9 à A15) · 375×812 ×3 (X, XS, 11 Pro) · le Zoom de l'écran.
     Le Safari d'iOS 26 garde sa vraie version dans « Version/26 » : elle relève P.ios (l'app, elle, ne l'écrit pas).
     `?palier=` et le palier appris passent toujours avant ; le palier 2 lui-même ne change pas (RÈGLE D'OR). `?palecran=0` = l'ancien choix. */
  const mV=/Version\/(\d+)/.exec(ua);if(mV&&P.ios&&+mV[1]>=26&&P.ios<+mV[1])P.ios=+mV[1];
  const ecran=(function(){
    if(!/iPhone/.test(ua)||/[?&]palecran=0\b/.test(location.search))return null;
    const w=Math.round(Math.min(screen.width,screen.height)),h=Math.round(Math.max(screen.width,screen.height)),d=Math.round(devicePixelRatio||1),k=w+'x'+h+'@'+d;
    const n={'360x780@3':2,'390x844@3':2,'428x926@3':2,'393x852@3':2,'430x932@3':2,'402x874@3':2,'440x956@3':2,'420x912@3':2,
             '414x896@2':1,'414x896@3':1,'320x568@2':0,'414x736@3':0}[k];
    if(n!=null)return {n:n,k:k};
    if(d>=3&&w>=390&&k!=='414x736@3')return {n:2,k:k+' (inconnu)'};
    return null;})();
  /* ===== LE MODÈLE EXACT DE L'IPHONE (2026-11-12, ios-ultime vague 3, Sacha : « il faut que ça détecte le téléphone et ajuste la qualité des graphismes par défaut en fonction de l'iPhone ») =====
     Dans l'app, le natif écrit `window.__ccAppareil` (« iPhone14,2 ») AU DÉBUT DU DOCUMENT (JeuViewController.webViewConfiguration) : avant ce script. Le modèle passe avant la taille d'écran, qui confond
     un SE 3 (A15) et un iPhone 8 (A11), et qui ne dit rien avec le Zoom de l'affichage. iPhone10,x et avant (8, X : A11) → ANCIEN ; iPhone11,x et 12,x (XR, XS, 11, SE 2 : A12-A13) → MOYEN ;
     iPhone13,x et après (12, 13, SE 3, 14… : A14 et plus) → RÉCENT, les réglages d'aujourd'hui — jamais d'image plus lourde d'office (Sacha : la fluidité d'abord). Sur le web, rien ne change
     (pas de modèle). `?appareil=iPhone12,8` = essayer un modèle au banc ; `?palier=` et le palier appris en course passent toujours avant. */
  const modele=(function(){let m='';try{const q=/[?&]appareil=(iPhone\d+,\d+)/.exec(location.search);m=q?q[1]:String(window.__ccAppareil||'');}catch(e){}
    const x=/^iPhone(\d+),(\d+)$/.exec(m);if(!x)return null;const g=+x[1];return {n:g<=10?0:g<=12?1:2,k:m};})();
  if(force){P.n=+force[1];P.src='?palier';}
  else if(appris&&appris.src==='mesure'){P.n=appris.n;P.src='appris en course';}
  else if(!IS_MOBILE||FORCE_TEL){P.n=POSTE.auto?POSTE.pal:2;P.src='ordinateur'+(POSTE.auto?' · régime '+POSTE.r+' ('+POSTE.src+')':'');} // l'ordi (colonne comprise) : le palier de son RÉGIME (2026-11-10, voir POSTE dans soleil-planete.js ; MAX et ALLÉGÉ = palier 2)
  else if(modele){P.n=modele.n;P.src='modèle '+modele.k;}
  else if(P.ios&&P.ios<=15){P.n=0;P.src='iOS '+P.ios+' (A10 au mieux)';}
  else if(ecran){P.n=ecran.n;P.src='écran '+ecran.k.replace('x','×').replace('@',' ×');}
  else{
    if(appris&&appris.src==='banc'&&Date.now()-appris.t<6048e5){P.banc=appris.banc;P.n=appris.n;P.src='banc (retenu)';}
    else{P.banc=banc();const m=P.banc;P.n=m==null?1:m>=12.5?0:m>=8.5?1:2;P.src='banc '+(m==null?'?':m.toFixed(1)+' ms');
      try{localStorage.setItem('cashcarPalier',JSON.stringify({v:1,n:P.n,src:'banc',banc:m,t:Date.now()}));}catch(e){}}
    if(P.ios===16&&P.n>1){P.n=1;P.src+=' · iOS 16 (A11 au mieux)';}
    if(P.ios>=26&&P.n<1){P.n=1;P.src+=' · iOS 26 (A13 au moins)';}
    if(!P.ios&&P.mem){if(P.mem<=2&&P.n>0){P.n=0;P.src+=' · '+P.mem+' Go';}else if(P.mem<=4&&P.n>1){P.n=1;P.src+=' · '+P.mem+' Go';}}
  }
  P.bas=P.n===0;P.moyen=P.n<=1;
  try{document.documentElement.dataset.palier=String(P.n);}catch(e){} // `html[data-palier="0"]` : le CSS peut s'alléger sur les vieux appareils
  /* LES BUDGETS — une ligne par chose qui se taille, [ANCIEN, MOYEN, RÉCENT]. La 3e colonne = le jeu d'avant : on n'y touche pas.
     Chaque zone du jeu AJOUTE ses lignes ici (une seule table à régler), et lit `PAL.b('cle')`. */
  P.B={};
  P.b=function(k,d){const v=P.B[k];return v?v[P.n]:d;};
  /* ===== L'IMAGE ADAPTÉE SUR TÉLÉPHONE RÉCENT (2026-11-07, passe perf 3, P2 — Sacha : « pousse l'opti au max ») =====
     Jusqu'ici le palier 2 gardait l'image de l'ordi au pixel. Désormais, sur un VRAI téléphone (TEL_NATIF) au palier 2, six leviers (a à f) peuvent
     retirer un peu d'image quand le GPU est le goulot ; Sacha tranche levier par levier sur captures AVANT/APRÈS (passation/perf-2026-11/captures/p2-tel/).
       a · halo (bloom) : moins d'étages, entrée en demi-résolution     b · ombre de course plus petite, filtre simple
       c · résolution de course plafonnée plus bas, départ au cran 1    d · passe lisse du ciel une image sur deux
       e · stries de vent et traînées en demi-densité à grande vitesse  f · l'échelle de qualité réagit plus tôt
     `PAL.imgOn(l)` dit si le levier l est actif ; `PAL.bT(clé, avant, l)` rend la 3e colonne de `PAL.B.clé` (= le budget « récent téléphone »)
     si le levier est actif, sinon `avant` (la valeur exacte d'avant). L'ORDINATEUR (TEL_NATIF faux, même avec ?tel=1) : toujours `avant`.
     Les colonnes ancien/moyen des clés `img*` ne sont pas lues : les paliers 0 et 1 gardent leur régime existant. Interrupteurs d'URL :
     `?img=max` = tout à l'ancien · `?img=a,c` = SEULEMENT ces leviers · `?imgsans=b` = tous sauf ceux-là. `dbgImg()` décrit. */
  P.imgMax=/[?&]img=max\b/.test(location.search);
  const iSeul=/[?&]img=([a-j](?:,[a-j])*)(?:&|$)/.exec(location.search)||(/[?&]img=13(?:&|$)/.test(location.search)?[0,'a']:null), /* `?img=13` : le préréglage « doux » (OPTI ULTIME, 8/11) = SEUL le halo en demi-résolution ; plafond 1,5, ombre 1024, ciel et traits entiers = l'image d'avant moins le halo */ iSans=/[?&]imgsans=([a-j](?:,[a-j])*)(?:&|$)/.exec(location.search),iPlus=/[?&]imgplus=([a-j](?:,[a-j])*)(?:&|$)/.exec(location.search),iNeuf={g:0,i:1,j:0};
  /* (2026-11-08, dernière salve, OPTI ULTIME) les leviers g (précision mediump) et j (halo à 2 étages) sont À DEMANDER : éteints par défaut ; i (textures ≤ 2048, aniso 4) est ALLUMÉ par défaut sur téléphone récent (décision OPTI ULTIME 8/11) — table `iNeuf`, 1 = allumé, `?imgplus=g,i,j` les allume, `?img=max` / `?imgsans=` les éteignent. h (anticrénelage) = rien à faire : déjà coupé sur téléphone. */
  P.imgOn=function(l){return !!TEL_NATIF&&P.n>=2&&!P.imgMax&&prfLev(l)&&(!iSeul||iSeul[1].split(',').indexOf(l)>=0)&&!(iSans&&iSans[1].split(',').indexOf(l)>=0)&&(!(l in iNeuf)||!!iNeuf[l]||!!(iPlus&&iPlus[1].split(',').indexOf(l)>=0));};
  P.bT=function(k,avant,l){const v=P.B[k];return v&&P.imgOn(l)?v[2]:avant;};
  window.dbgImg=function(){const o={};'abcdefgij'.split('').forEach(function(l){o[l]=P.imgOn(l);});return {telNatif:!!TEL_NATIF,palier:P.n,max:P.imgMax,leviers:o};}; // (banc)
  return P;})();
/* (2026-11-14, LE PROFIL — voir PRF, rendu/soleil-planete.js) les leviers a-j SUIVENT LE NIVEAU : au niveau N1 ils sont ceux d'aujourd'hui ; au-dessus, la table `PRF.T.n[niveau].eteints`
   les éteint. Ceux qui se règlent à chaud (a b c d e f : relus à chaque appel) suivent `PRF.n` ; ceux qui sont figés à la construction (g i j) suivent `PRF.nMax`. Hors profil : rien ne change. */
function prfLev(l){if(!PRF.on)return true;const t=PRF.T.n[(l==='g'||l==='i'||l==='j')?PRF.nMax:PRF.n];return !t||!t.eteints||t.eteints.indexOf(l)<0;}
if(PRF.on&&PAL.n<2)prfHors('palier '+PAL.n+' ('+PAL.src+')'); /* un téléphone rangé ANCIEN ou MOYEN (?palier=, palier appris) n'a pas de profil */
/* IMG_TEL = « l'image STATIQUE du téléphone » : ALLEGE, sauf quand le profil donne l'image PC (PRF.pc). Il remplace ALLEGE dans les SEULES gardes visibles des fichiers du profil
   (anisotropie, livrées, autoroute, vitrine) ; les optimisations sans perte (VAO, sonde, mémoire, pré-bâti, musique…) restent sur ALLEGE. Hors profil : IMG_TEL = ALLEGE au bit près. */
let IMG_TEL=ALLEGE&&!(PRF.on&&PRF.pc); /* (let : palPuce peut encore couper le profil plus bas, voir après son appel) */
function prfNote(quoi){if(!PRF.on)return; /* (2026-11-14, intégration) hors profil (Safari, ?sans=profil, vieil iPhone, palier 0-1) : pas une ligne de plus dans la boîte noire */try{window.__ccNote('profil',(quoi?quoi+' · ':'')+(PRF.on?'classe '+PRF.c+(PRF.fam?' (famille '+PRF.fam+')':'')+(PRF.plaf<4?' · plafond N'+PRF.plaf:'')+(PRF.essai?' · retentative du niveau après le mur':'')+' · '+(PRF.q==='haute'?'HAUTE':'BASSE')+' → N'+PRF.n+' (statique N'+PRF.nMax+(PRF.pc?', image PC':'')+') · '+PRF.fps+' i/s'+(PRF.f60n?' (60 mérité)':PRF.e60n?' (60 à l\'essai)':'')+' · DPR '+(PRF.dpr?+PRF.dpr.toFixed(2):'?')+' · '+Math.round(innerWidth*innerHeight*(PRF.dpr||1)*(PRF.dpr||1)/1e4)/100+' Mpx'+(function(){const f=ombreFiltre();return f?' · ombre '+f:'';})():'hors profil')+' · '+PRF.src);}catch(e){}}
/* ===== LES MAPS PLEINES SUR UN TÉLÉPHONE RÉCENT (2026-11-08, Léo : « des maps ont perdu leur beauté et buguent encore — rétablis la beauté, et que ce soit fluide ») =====
   Les allègements de CONTENU des maps (Jade sobre, dunes sobres, forêt ×0,8, grottes ×0,75, satellites ÷15 — 24/10 au 03/11) tenaient à ALLEGE : TOUT téléphone,
   l'iPhone 15 de Léo (palier RÉCENT) compris. Photos du banc (téléphone 393×852 ×3) : les pics de Jade en silhouettes plates dans la brume, sans verdure ni cristaux.
   Désormais ils ne jouent que sur les paliers ANCIEN et MOYEN (`mapsSobres()`) : un téléphone RÉCENT (iPhone 12 et après) retrouve les maps pleines. La résolution,
   le halo, les ombres restent sur ALLEGE et sur l'échelle QL, qui baisse d'elle-même si la puce tire. Lue À LA CONSTRUCTION des maps (après palPuce, qui peut
   rabattre le palier sur Android). `?sobre=1` = les maps allégées d'avant sur tout téléphone (comparer) ; `?sobre=0` = pleines même au palier ancien. */
function mapsSobres(){ if(!ALLEGE||/[?&]sobre=0\b/.test(location.search))return false; if(PRF.on&&PRF.nMax>=4&&!/[?&]sobre=1\b/.test(location.search))return false; /* (2026-11-14, PROFIL) le niveau N4 = la version Vercel : maps pleines ; `?sobre=1` = sobres quand même */ return true; } /* (2026-11-09, Sacha : « on revient à un truc le plus optimisé possible ») ANNULE la v1328 de Léo : les allègements de contenu rejouent sur TOUT téléphone, récent compris (comme du 24/10 au 08/11). `?sobre=0` = maps pleines pour comparer. */
/* LES TOILES 2D RENDUES APRÈS L'ENVOI À LA PUCE (2026-10-14, passe perf mobile). MESURÉ (iPhone 7 émulé) : 184 toiles 2D vivantes = 52 Mo
   avant le premier écran — et iOS plafonne la mémoire de toiles d'une page (au-delà : toiles blanches, puis la page est tuée). Une toile
   qui n'a servi qu'à peindre UNE fois une `CanvasTexture` ne sert plus à rien dès que three l'a envoyée (`texture.onUpdate` est appelé
   juste après l'envoi, mipmaps comprises) : `texLibere(tex)` la vide alors (largeur = hauteur = 0 → la mémoire est rendue tout de suite,
   sans attendre le ramasse-miettes). ⚠ UNIQUEMENT pour une texture JAMAIS redessinée (aucun `needsUpdate` ultérieur, pas de redessin à
   l'arrivée de la police, image jamais relue par un autre code, texture jamais `dispose()` puis resservie). Le contexte 3D perdu ne
   demande rien : il RECHARGE la page (voir webglcontextrestored). Le palier se lit À L'ENVOI (pas à l'appel : des textures naissent
   avant PAL dans le fichier). Palier 2 : inchangé (toiles gardées, outils `dbg*` qui les relisent intacts).
   `toileRend(cv)` : pour une toile de TRAVAIL (copiée dans une autre puis jetée) — invisible, vaut pour tous les paliers. */
PAL.B.memToiles=[1,1,0]; // rendre les toiles des textures peintes une fois : ancien, moyen = oui · récent = comme avant
const MEM_ANCIEN=/[?&]memoire=ancien\b/.test(location.search); /* (2026-11-07, Perf 3 P1) `?memoire=ancien` = tout ce que la passe « mémoire » change est débrayé (libérations au portail, copies CPU gardées, sons) */
function memLibereCb(){this.array=null;}
/* `memLibere(g)` (2026-11-07, Perf 3 P1) : la copie JavaScript des attributs d'une géométrie STATIQUE est jetée une fois envoyée au GPU (même mécanisme que nuLibre / grtLibere).
   MESURÉ (instantané de tas, iPhone émulé) : les tampons typés des géométries font ~270 des ~350 Mo de `performance.memory`. ⚠ UNIQUEMENT pour une géométrie PROPRE à une piste
   (jamais partagée d'une piste à l'autre, jamais réécrite ensuite) ; les attributs dynamiques et d'instances restent. `?memoire=ancien` = tout gardé. */
function memLibere(g){if(MEM_ANCIEN||!g||!g.attributes)return g;
  try{if(g.attributes.position){const b9=!g.boundingBox,s9=!g.boundingSphere;if((b9||s9)&&!bornes9(g,b9,s9)){if(b9)g.computeBoundingBox();if(s9)g.computeBoundingSphere();}}}catch(e){} /* (2026-11-13) bornes9 : les mêmes boîtes, sur le tableau brut (LES BORNES RAPIDES) */ /* les boîtes se lisent encore après (fruitLeve…) : calculées AVANT de jeter le tableau */
  for(const k in g.attributes){const a=g.attributes[k];if(a&&a.array&&!a.__bpe&&!a.isInstancedBufferAttribute&&a.usage===THREE.StaticDrawUsage){a.__bpe=a.array.BYTES_PER_ELEMENT;a.onUpload(memLibereCb);}}
  const i=g.index;if(i&&i.array&&!i.__bpe&&i.usage===THREE.StaticDrawUsage){i.__bpe=i.array.BYTES_PER_ELEMENT;i.onUpload(memLibereCb);}
  return g;}
function toileRend(cv){try{if(cv&&cv.getContext)cv.width=cv.height=0;}catch(e){}}
function texLibere(tex){if(!tex||tex._lib)return tex;tex._lib=1;const av=tex.onUpdate;
  tex.onUpdate=function(t){if(av)av(t);t.onUpdate=av||null;if(PAL.b('memToiles',0)||ALLEGE){toileRend(t.image);MEM_TOILES.n++;} /* (2026-11-05, jury RND-03) tout téléphone (ALLEGE), pas seulement les paliers ancien/moyen : un iPhone récent est au palier 0 */};return tex;}
const MEM_TOILES={n:0};window.dbgToiles=function(){return {palier:PAL.n,actif:PAL.b('memToiles',0)||ALLEGE,rendues:MEM_TOILES.n};}; // (dev) combien de toiles ont été rendues
function palPuce(gl9){ // (après la création du contexte) la puce graphique, là où le navigateur la dit (Android) : une puce d'entrée de gamme rabat le palier
  try{const ff9=/Firefox\//.test(navigator.userAgent),x=ff9?null:gl9.getExtension('WEBGL_debug_renderer_info'),r=x?String(gl9.getParameter(x.UNMASKED_RENDERER_WEBGL)||''):ff9?String(gl9.getParameter(gl9.RENDERER)||''):''; /* (2026-12-10, passe debug Vercel) Firefox : RENDERER rend la même puce (assainie), sans l'avertissement de dépréciation à chaque lancement */PAL.puce=r;posteVu(r);
    if(PAL.src==='?palier'||PAL.src==='appris en course'||!IS_MOBILE||FORCE_TEL)return;
    const vieux=/Adreno \(TM\) [1-5]\d\d|Mali-(4|T\d|G5[127]|G3\d|G71|G72)|PowerVR (SGX|Rogue G[6E])|Apple A(7|8|9|10)\b/i.test(r),moyenne=/Adreno \(TM\) 6[0-4]\d|Mali-G(7[6-8]|6[18])/i.test(r);
    const n=vieux?0:moyenne?Math.min(PAL.n,1):PAL.n;if(n<PAL.n){PAL.n=n;PAL.bas=n===0;PAL.moyen=n<=1;PAL.src+=' · '+r.slice(0,40);try{document.documentElement.dataset.palier=String(n);}catch(e){}}}catch(e){}}
window.dbgPalier=function(n){ if(n!=null){const u=new URL(location.href);u.searchParams.set('palier',String(n|0));location.href=u.toString();return 'rechargement au palier '+(n|0);}
  return {n:PAL.n,nom:['ANCIEN','MOYEN','RÉCENT'][PAL.n],src:PAL.src,ios:PAL.ios,banc:PAL.banc,mem:PAL.mem,puce:PAL.puce,appris:PAL.appris,budgets:Object.keys(PAL.B).reduce(function(o,k){o[k]=PAL.B[k][PAL.n];return o;},{})};}; // (banc)
const REDUCED_MOTION=(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)||false; // ACCESSIBILITÉ : iOS « Réduire les animations » → coupe bloom + grain + effets de vitesse
/* (2026-11-12, Sacha : « enlève complètement le tremblement de la voiture ») plus AUCUN tremblement de caméra/caisse (vitesse, vent du vol, réacteur, chocs) : le drapeau de banc `dbgNoShake` est posé d'office ; `?tremble=1` le rend. */
try{window.dbgNoShake=!/[?&]tremble=1/.test(location.search);}catch(e){window.dbgNoShake=true;}
if(REDUCED_MOTION)document.documentElement.setAttribute('data-reduced-motion','1');
const FOVP_K=REDUCED_MOTION?.3:1; // (2026-09-30) « Réduire les animations » : les COUPS de champ (fovPunch — nitro, boost, drift, +34° à l'entrée en orbite) à 30 %, là où ils s'appliquent
/* (2026-10-14, passe SENSATIONS — Sacha : « sans changer radicalement le gameplay, en se focalisant sur le fun et les sensations, rajoute
   des petits détails : conduite, vol, animation, bumps, collisions, explosions, quand tu vas dans l'eau… que ce soit jouissif sur mobile »)
   UN interrupteur pour tout ce que la passe ajoute : `?sens=0` dans l'adresse rend le jeu d'AVANT (à comparer côte à côte, ou à couper
   d'un coup si un détail gêne). Rien de ce qui est gardé par SENS ne touche la physique, les vitesses ni l'économie : du ressenti seul. */
var SENS=!/[?&]sens=0/.test(location.search); var SENSG=SENS; /* le même drapeau sous un nom que rien ne masque : le bloc tactile a un `const SENS` local (l interface), qui le cachait → « Cannot access SENS before initialization », le jeu ne démarrait plus */
try{matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',function(e){if(e.matches)document.documentElement.setAttribute('data-reduced-motion','1');else document.documentElement.removeAttribute('data-reduced-motion');});}catch(e){} // (2026-09-29) le réglage d'iOS change en cours de partie : les règles qui ne lisent que l'attribut suivent
/* ===== LA TOILE SANS MSAA (2026-11-05, Sacha : « le lien Vercel a des latences et prend beaucoup de mémoire sur mon ordi, règle ça de manière durable ») =====
   MESURÉ (memory-infra de Chrome, écran 2560×1440 ×1,5, colonne de l'ordi : toile 2631×1216) : `antialias:true` donnait à la toile un tampon multi-échantillons
   ×4 et sa profondeur — 49 + 49 Mo dans le processus de rendu, autant à la carte graphique, et un « resolve » à chaque image. Or depuis le 25/10 (FXAA partout)
   la toile ne reçoit plus que la passe finale du compositeur (un quad plein écran : rien à anticréneler) ; la scène se dessine dans la cible du compositeur,
   et l'anticrénelage est le FXAA de la passe finale. Même image au pixel près, ~100 Mo de moins. `?msaa=1` (l'ancien choix, voir FXAA_ON) garde le tampon. */
const MSAA_TOILE=/[?&]msaa=1\b/.test(location.search);
const t9rend=performance.now();
PAL.B.imgPrec=['highp','highp','mediump']; /* (2026-11-08, levier g, À DEMANDER `?imgplus=g`) précision des shaders sur téléphone : mediump = 16 bits sur les GPU Apple (moitié de registres/ALU). ⚠ three r128 la pose sur le sommet ET le fragment : positions du monde en 16 bits si le GPU la respecte — à juger sur l'iPhone, jamais par défaut */
/* ===== LA 3D INDISPONIBLE AU DÉMARRAGE (2026-11-10, debug iOS, Léo : « oui, blinde ») =====
   Vu dans l'app : contexte 3D perdu, rechargement automatique (ctxRecharge), et la page repart AVANT que la carte graphique soit revenue — la création
   du renderer jette (contexte nul : « getShaderPrecisionFormat … null ») et le joueur tombait sur l'écran « CASH CAR a calé » alors qu'un simple
   RELANCER suffisait. On réessaie seul : 3 rechargements espacés (1,5 s, 3 s, 5 s ; compteur sessionStorage.ccRendEssai, remis à zéro dès que la 3D
   répond), l'écran d'erreur ne vient qu'après. `window.__ccRendAttend` dit au gardien du démarrage (page/debut-corps.html) de ne pas poser son écran
   pendant l'attente. `?rendessai=0` = avant ; `?rendpanne=n` = banc : les n premiers démarrages échouent exprès. */
/* ===== LE CONTEXTE 3D DU TÉLÉPHONE (2026-11-13, ios-ultime, session de fond) ===== Deux attributs de création, donc deux essais à UNE variable par l'adresse :
   · le POCHOIR (stencil) : three r128 le demande d'office, le jeu ne s'en sert nulle part (aucune matière à pochoir, aucune cible avec) — sur iPhone la toile porte alors un tampon
     profondeur + pochoir que chaque image efface et range pour rien. Téléphone (ALLEGE) : plus de pochoir. `?sans=pochoir0` = comme avant. L'ordinateur : rien ne change.
   · `?gpupref=default|low-power` (essai, rien sans le paramètre) : la préférence de puissance du contexte, 'high-performance' depuis toujours. WebKit bug 276959 rapporte un iPhone
     bien plus lent avec 'high-performance' : à mesurer sur le 13 Pro (watts, budget thermique) avant de rien décider. */
const CTX3D_POCHOIR=!(ALLEGE&&!/[?&]sans=[^&]*pochoir0/.test(location.search)),CTX3D_PREF=(/[?&]gpupref=(default|low-power)\b/.exec(location.search)||[])[1]||'high-performance';
/* ===== LA RELANCE APRÈS UNE COUPURE DE LA 3D (2026-12-14, demarrage-iphone-fable, lot 2 — passation/AUDIT-DEMARRAGE-IPHONE.md, P1) =====
   MESURÉ sur l'iPhone 13 Pro (4 passages sur 19) : un appel WebGL bloqué 15 s, iOS coupe la 3D, `ctxRecharge` recharge la page — qui REFAISAIT LE MÊME DÉMARRAGE (film, chauffe entière,
   photos) et pouvait recouper ; et la page rechargée retombait parfois sur une 3D pas encore revenue (« getShaderPrecisionFormat de null », deuxième rechargement).
   REPRODUIT au banc (lancement-froid.cjs --iphone 1 --mode hasard, v1759) : 4 coupures d'affilée, puis l'écran « a calé ». Le guichet (rendu/guichet-puce.js) retire la cause connue ;
   mais iOS coupe aussi pour d'autres raisons (mémoire, autre app, chaleur). Désormais, au téléphone :
   · AVANT de recharger, on attend que la 3D soit revenue (`ctx3DAttend` : un contexte d'essai toutes les 0,4 s, 8 s au plus) — la page neuve ne tombe plus sur une 3D absente ;
   · la page rechargée dans les 2 minutes qui suivent une coupure (`CTX_RELANCE`, lu dans sessionStorage) démarre AU MINIMUM : UN programme en vol au guichet, PAS de film (le menu
     s'ouvre par un fondu dès que sa première image est liée), PAS de chauffe du menu (rien n'est compilé d'avance : chaque programme naît quand on en a besoin, en doux, sous le garde
     de course), PAS de photo tant que le guichet travaille. Le joueur retrouve son menu au plus vite, et la puce ne reçoit qu'un filet de travail.
   Le lancement suivant (ou 2 minutes plus tard) redémarre normalement. L'ordinateur : rien ne change. `?sans=ctxdoux` : comme avant. `?ctxrelance=1` : forcer la relance douce (banc).
   `dbgCtx()` : l'état. La boîte noire : lignes « contexte ». */
/* TEL_PUCE : le vrai téléphone (TEL_NATIF) ou l'ordinateur qui joue le téléphone pour un banc (`?tel=1`) — PAS l'ordinateur lent passé en ALLÉGÉ (POSTE.allege). MESURÉ (outils/banc-demarrage/ordi-sain.cjs, PC à
   puce intégrée, régime ALLÉGÉ) : Chrome compile pour de bon chaque programme (D3D11), en parallèle quand on les lui donne tous d'un coup ; deux par deux, le menu arrivait à 42 s. Le guichet de la puce
   (rendu/guichet-puce.js) et la relance douce n'ont de sens que là où une question à la puce attend la file : l'iPhone. */
/* (2026-12-14, lot 8, relecture du diff) TEL_NATIF, c'est tout appareil tactile : Android, une tablette Windows, un portable tactile à forte mise à l'échelle. Le défaut que le guichet soigne
   (toute question à la puce attend la file) est MESURÉ sur l'iPhone seulement ; ailleurs Chrome compile en parallèle et deux programmes en vol le ralentiraient (voir ci-dessus : 42 s).
   Donc : un vrai iPhone / iPad (le même test que l'interface allégée, moteur/cadence.js), ou le banc (`?tel=1`, `?mobile=1`), ou `?puce=1` pour l'essayer sur un autre appareil. */
const TEL_IOS=TEL_NATIF&&(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent)));
const TEL_PUCE=TEL_IOS||/[?&](tel|mobile|puce)=1\b/.test(location.search);
const CTX_DOUX=TEL_PUCE&&!/[?&]sans=[^&]*ctxdoux/.test(location.search);
const CTX_RELANCE=CTX_DOUX&&(/[?&]ctxrelance=1\b/.test(location.search)||(function(){try{return (+sessionStorage.ccCtxPerdu||0)>0&&Date.now()-(+sessionStorage.ccCtxT||0)<120000;}catch(e){return false;}})());
if(CTX_RELANCE)try{window.__ccNote('contexte','relance douce après une coupure de la 3D (n° '+(+sessionStorage.ccCtxPerdu||0)+') : 1 programme en vol, pas de film'+((+sessionStorage.ccCtxPerdu||0)>=2?', pas de chauffe du menu':''));}catch(e){}
window.dbgCtx=function(){let n=0,t=0;try{n=+sessionStorage.ccCtxPerdu||0;t=+sessionStorage.ccCtxT||0;}catch(e){}return {doux:CTX_DOUX,relance:CTX_RELANCE,pertes:n,depuis:t?Date.now()-t:null};};
let renderer9=null;
try{const m9=/[?&]rendpanne=(\d)\b/.exec(location.search);let k8=0;try{k8=+sessionStorage.ccRendEssai||0;}catch(e){}if(m9&&k8<+m9[1])throw new Error('rendpanne (banc)');
  renderer9=new THREE.WebGLRenderer({antialias:!ALLEGE&&!IS_LOW_END&&MSAA_TOILE,powerPreference:CTX3D_PREF,stencil:CTX3D_POCHOIR,precision:PAL.bT('imgPrec','highp','g')});
  try{sessionStorage.removeItem('ccRendEssai');}catch(e){}}
catch(e9){let k9=9;try{k9=+sessionStorage.ccRendEssai||0;sessionStorage.ccRendEssai=k9+1;}catch(e){k9=9;}
  /* (2026-12-25, navigateurs) sur l'ordinateur, une 3D refusée d'entrée (accélération matérielle coupée) ne revient pas : UNE relance, puis l'écran qui explique quoi faire (avant : 28 s sans un mot). Après une coupure de la 3D : les trois, comme avant */
  let max9=3;try{if(document.documentElement.classList.contains('pcClavier')&&!(+sessionStorage.ccCtxPerdu>0))max9=1;}catch(e){}
  if(k9<max9&&!/[?&]rendessai=0\b/.test(location.search)){window.__ccRendAttend=1;try{window.__ccNote('contexte','3D indisponible au démarrage, essai '+(k9+1)+' : '+(e9&&e9.message));}catch(e){}
    setTimeout(function(){location.reload();},[1500,3000,5000][k9]);}
  throw e9;}
const renderer=renderer9;
/* (2026-12-25, navigateurs) LE CIEL SANS WebGL2 : `ciBoucles` (scene-ciel.js) regarde si le NAVIGATEUR connaît WebGL2, pas si la carte graphique l'a donné (pilote ancien ou bloqué) : ses bornes
   lues dans un uniform ne compilent pas en WebGL1 et le ciel était NOIR. Ici la 3D est ouverte, rien n'est encore compilé : on remet les bornes constantes. Avec WebGL2 : rien ne change. */
if(!renderer.capabilities.isWebGL2)try{const c9=skyDome.userData.ciel;for(const k9 in c9){const m9=c9[k9];if(m9&&m9.isShaderMaterial)m9.fragmentShader=m9.fragmentShader.replace(/^uniform int uLe?\d[^;]*;$/m,'').replace(/\buLe?(\d+)\b/g,'$1');}}catch(e){}
/* ===== LA PROFONDEUR EN 24 BITS (24/12/2026, Sacha : « il y a toujours des grisonnements », « elles clignotent ») =====
   LA CAUSE, commune à toutes les cartes : three r128 donne à toute cible de rendu une profondeur de 16 bits, et la caméra part de 0,1 m. À 400 m, deux surfaces écartées de moins de 24 m
   ont alors la MÊME profondeur (6 m à 200 m, 97 m à 800 m) : la puce choisit l'une ou l'autre au hasard, d'une image à l'autre. Les tours, les falaises, les ponts et la route vus de loin
   grésillaient, et chaque carte avait ses rustines. Sous WebGL2 la cible de la scène passe à 24 bits (0,1 m d'écart à 400 m). Les cartes d'ombre (carrées, vues à plat) restent à 16.
   LES DÉCALAGES RESTENT LES MÊMES : `polygonOffsetUnits` se compte en pas de profondeur, 256 fois plus petits à 24 bits. Multipliés d'autant, les lignes, marquages, ombres et traces posés
   sur la route gardent au millimètre l'avance qu'ils avaient. Coût : 1,5 Mo de plus sur l'iPhone, aucun appel, aucun programme. `?sans=prof24` = avant ; `dbgProf24()` décrit. */
/* AU TÉLÉPHONE : ÉTEINTE (25/12/2026). MESURÉ sur l'iPhone 13 Pro, 4 min de course chacun : 42 images de plus de 50 ms avec, 24 sans ; à l'image, 1 à 7 % de pixels qui scintillent en moins
   seulement (même point, même page, quatre cartes). L'ordinateur la garde ; `?avec=prof24` l'essaie au téléphone. */
const PROF24={on:(!ALLEGE||/[?&]avec=[^&]*\bprof24\b/.test(location.search))&&!/[?&]sans=[^&]*\bprof24\b/.test(location.search)&&!!renderer.capabilities.isWebGL2,n:0,der:'',coupe:false};
if(PROF24.on)try{const gl9=renderer.getContext(),st9=gl9.renderbufferStorage,sm9=gl9.renderbufferStorageMultisample,po9=gl9.polygonOffset,
  f9=function(f,w,h){if(f!==gl9.DEPTH_COMPONENT16||w===h||PROF24.coupe)return f;PROF24.n++;PROF24.der=w+'x'+h;return gl9.DEPTH_COMPONENT24;};
  gl9.renderbufferStorage=function(t,f,w,h){st9.call(gl9,t,f9(f,w,h),w,h);};
  if(sm9)gl9.renderbufferStorageMultisample=function(t,n,f,w,h){sm9.call(gl9,t,n,f9(f,w,h),w,h);};
  gl9.polygonOffset=function(f,u){po9.call(gl9,f,PROF24.coupe?u:u*256);};}catch(e){PROF24.on=false;}
window.dbgProf24=function(v){if(v!==undefined)PROF24.coupe=!v; /* 0 | 1 : la bascule en direct (les cibles la prennent quand elles se refont : changer la taille de l'image) */return {on:PROF24.on&&!PROF24.coupe,cibles:PROF24.n,derniere:PROF24.der};};
const TOILE1=!/[?&]toile1=0\b/.test(location.search); /* (2026-11-05, passe perf mobile 2, A2.c) UNE seule allocation de la toile : sa taille se pose plus bas, une fois DPR_CAP connu (`?toile1=0` = l'ancien ordre : taille puis rapport de pixels) */
if(!TOILE1)renderer.setSize(innerWidth,innerHeight);
document.body.appendChild(renderer.domElement);
try{window.__ccSondeCrea&&window.__ccSondeCrea('#renderer',t9rend,performance.now()-t9rend);}catch(e){}try{const t9p=performance.now();palPuce(renderer.getContext());window.__ccSondeCrea&&window.__ccSondeCrea('palPuce',t9p,performance.now()-t9p);}catch(e){}
if(PRF.on&&PAL.n<2){prfHors('puce : palier '+PAL.n);IMG_TEL=ALLEGE;} /* (2026-11-14, intégration) palPuce a rabattu le palier (Android) : plus de profil, l'image statique d'avant */
if(!/[?&]clear0=0\b/.test(location.search))try{const t9c=performance.now();renderer.clear();window.__ccSondeCrea&&window.__ccSondeCrea('#clear-1er',t9c,performance.now()-t9c);}catch(e){} /* (2026-11-07, OPTI ULTIME : « 571-924 ms avec ~130 ms de JS : attente de la puce ») UNE image vide à la création du renderer, avant tout dessin : la 1re présentation du canevas se paie ici, sous le film, et non avec la 1re vraie image. Non démontré : `?clear0=0` = avant. */ // (2026-10-14, passe perf mobile) le palier affiné par la puce graphique — voir PAL
/* ⚠ LE CONTEXTE 3D PERDU (2026-09-25, audit App Store) : iOS reprend la carte graphique d'une app en arrière-plan
   (appel, appareil photo, jeu lourd). Sans ces deux écouteurs, le jeu revenait sur un ÉCRAN NOIR définitif — le
   refus classique pour « l'app ne répond plus ». On empêche l'abandon (`preventDefault` = « je veux le récupérer »),
   et au retour du contexte on recharge proprement : la sauvegarde est sur le disque, rien n'est perdu. */
// (2026-09-30) les trois chemins finissent par un RECHARGEMENT : la partie en cours est posée (enCoursPose) avant d'être perdue — SAVE.load la versera
/* LA MÉMOIRE À LA LOUPE (2026-11-06, OPTI ULTIME : « à la fin d'une partie, parfois, retour à l'écran du début » = un rechargement ; la boîte noire doit dire si c'est le contexte 3D) :
   une ligne de compteurs — temps de session, écran (classe du body), tas JS si le navigateur le dit, textures / géométries / programmes de three.js, parties finies de la session
   (sessionStorage.ccParties, +1 à chaque endGame). Lue à la perte du contexte (genre « contexte ») et à la fin de chaque partie (genre « memoire ») : la pente d'une partie à l'autre
   dit si la mémoire monte. Lecture seule, rien ne bouge ; `?sonde=0` coupe. */
function ccMemLigne(){let r='';try{const m=renderer.info&&renderer.info.memory||{},pm=window.performance&&performance.memory,pr=renderer.info&&renderer.info.programs,k=+sessionStorage.ccParties||0;
  r=(Math.round(performance.now()/100)/10)+' s · '+(document.body&&document.body.className||'').slice(0,60)+' · tas '+(pm&&pm.usedJSHeapSize?Math.round(pm.usedJSHeapSize/1048576)+' Mo':'-')+' · textures '+m.textures+' géométries '+m.geometries+' programmes '+(pr?pr.length:'-')+' · partie n°'+k+(window.Capacitor?' · map '+(function(){try{return BIO.name;}catch(e){return '?';}})()+' · DPR '+(typeof curDPR==='number'?Math.round(curDPR*100)/100:'?'):'');}catch(err){r='? '+(err&&err.message);}return r;}
function ccMemNote(genre,pre){if(/[?&]sonde=0\b/.test(location.search))return;try{window.__ccNote(genre,(pre||'')+ccMemLigne());}catch(err){}}
renderer.domElement.addEventListener('webglcontextlost',function(e){e.preventDefault();ccMemNote('contexte','perdu ');mgNoteToile('webglcontextlost'); /* (lot RETOURPIVOT, ?perfrec=2) les tailles au moment de la perte */try{const t9=Date.now();if(t9-(+sessionStorage.ccCtxT||0)>120000)sessionStorage.ccCtxPerdu=0;sessionStorage.ccCtxT=t9;sessionStorage.ccCtxPerdu=(+sessionStorage.ccCtxPerdu||0)+1;}catch(err){} /* (2026-11-10, debug gameplay IOS-02) le compteur ne garde que les pertes RAPPROCHÉES (moins de 2 min) : une app restée des jours en mémoire affichait « a calé » à la 4e perte isolée, puis à chacune */try{enCoursPose();SAVE.flush();}catch(err){}},false); // (compteur de session : `sessionStorage.ccCtxPerdu` dit combien de fois c'est arrivé)
renderer.domElement.addEventListener('webglcontextrestored',function(){mgNoteToile('webglcontextrestored');try{enCoursPose();SAVE.flush();}catch(e){}ctxRecharge();},false); /* (2026-11-05, DEBUG-TOTAL) par ctxRecharge : ce chemin rechargeait SANS lire le compteur — contexte perdu puis rendu à chaque relance (mémoire graphique saturée) = rechargement en boucle, le filet des 5 s n'y passant jamais */
/* ===== LE CONTEXTE PERDU AU PREMIER PLAN (24/10, débogage sortie iOS : « zéro écran bloqué ») =====
   Les deux chemins du dessus attendent un événement : le contexte RENDU (webglcontextrestored) ou le RETOUR d'arrière-plan (visibilitychange).
   Perdu alors que l'appli reste à l'écran (pression mémoire de la carte graphique, processus GPU de WebKit relancé) et jamais rendu : rien ne
   venait — toile noire pour toujours, la course continuait à l'aveugle sous le HUD. Banc (perte sans retour, en course) : 3 s de noir, aucune
   reprise. Filet : 5 s après la perte, toujours perdu et toujours visible → le même rechargement (la partie a été posée à la perte). */
/* (même passe, intégration) PAS DE RECHARGEMENT EN BOUCLE : si la carte graphique reprend le contexte juste après chaque relance (mémoire
   saturée), le filet relançait toutes les ~20 s sans fin. À la 4e perte de la session (sessionStorage.ccCtxPerdu, compté plus haut), on pose
   l écran « CASH CAR a calé » (window.__crash) : le joueur touche RELANCER quand il veut, sa progression est sauvegardée. */
renderer.domElement.addEventListener('webglcontextlost',function(){setTimeout(function(){try{if(!document.hidden&&renderer.getContext().isContextLost()){ctxRecharge();}}catch(e){}},CTX_DOUX?700:5000);},false); /* (2026-12-14, lot 2) au téléphone : 0,7 s (la sauvegarde est écrite à la perte), puis ctxRecharge guette le retour de la 3D — plus 5 s de noir d'office */
function ctxRecharge(){let n9=0;try{n9=+sessionStorage.ccCtxPerdu||0;}catch(e){}if(n9>3&&typeof window.__crash==='function')window.__crash((ccCtxEn()?'3D context lost ':'contexte 3D perdu ')+'×'+n9,'');else if(CTX_DOUX)ctx3DAttend(function(){location.reload();});else location.reload();}
/* (2026-12-14, lot 2) LA 3D EST-ELLE REVENUE ? Un contexte d'essai sur une toile de 1 px, rendu aussitôt : vrai s'il s'ouvre, n'est pas perdu et répond (getShaderPrecisionFormat non nul :
   c'est sur cette lecture que la page rechargée trop tôt tombait). ctx3DAttend rappelle `f` dès que c'est vrai, 8 s au plus (une seule attente à la fois). */
function ctx3DDispo(){let g=null;try{const c=document.createElement('canvas');c.width=c.height=1;g=c.getContext('webgl2')||c.getContext('webgl');
    if(!g||g.isContextLost())return false;return !!g.getShaderPrecisionFormat(g.FRAGMENT_SHADER,g.HIGH_FLOAT);}catch(e){return false;}
  finally{try{if(g){const x=g.getExtension('WEBGL_lose_context');if(x)x.loseContext();}}catch(e){}}}
let ctxAtt=0;
function ctx3DAttend(f){if(ctxAtt)return;ctxAtt=1;const t0=performance.now();let n=0;
  (function essai(){n++;const d=performance.now()-t0,ok=ctx3DDispo();
    if(ok||d>8000){try{window.__ccNote('contexte','3D '+(ok?'revenue':'toujours absente')+' après '+Math.round(d)+' ms ('+n+' essai'+(n>1?'s':'')+') : relance');}catch(e){}f();return;}
    setTimeout(essai,400);})();} /* LE rechargement après un contexte 3D perdu, pour les trois chemins : à la 4e perte de la session, l'écran « a calé » au lieu d'une boucle */
function ccCtxEn(){/* (2026-12-09, passe debug Vercel) la langue comme langAuto du jeu : ccLang seulement s'il vaut fr ou en (un ancien 'zh' n'y compte plus), sinon la 1re langue de l'appareil que le jeu parle, l'anglais à défaut (un appareil allemand puis français jouait en français avec ce texte en anglais) */let l9='';try{l9=localStorage.ccLang||'';}catch(e){}if(l9==='fr'||l9==='en')return l9==='en';try{var L=(navigator.languages&&navigator.languages.length)?navigator.languages:[navigator.language||''];for(var i=0;i<L.length;i++){var k=String(L[i]).toLowerCase().slice(0,2);if(k==='fr')return false;if(k==='en')return true;}}catch(e){}return true;}
// (2026-09-29, audit de sortie) iOS peut garder le contexte PERDU au retour d'arrière-plan sans jamais le rendre : écran noir pour toujours.
// Au retour, s'il est encore perdu 1,5 s plus tard, on relance (la sauvegarde a été écrite à la perte).
addEventListener('visibilitychange',function(){if(document.hidden)return;setTimeout(function(){try{if(!document.hidden&&renderer.getContext().isContextLost()){try{enCoursPose();SAVE.flush();}catch(e){}ctxRecharge();}}catch(e){}},1500);});
let DPR_CAP=Math.min(devicePixelRatio,ALLEGE?1:1.5),curDPR=Math.min(DPR_CAP,devicePixelRatio),dprT=0; // téléphone .66→1 (2026-09-24) : la résolution adaptative sait désormais REMONTER, elle protège la fluidité
// PLANCHER DE L'ADAPTATIF : sur téléphone on a le droit de descendre BAS. `setPixelRatio` ne touche
// que le canvas 3D — le HUD est du DOM, il reste net au pixel quoi qu'il arrive. On enlève donc les
// pixels là où ils coûtent (raymarch, bloom, ombres) sans jamais flouter une jauge.
/* LE MAX SUR ORDINATEUR (2026-10-25, Sacha : « Vercel = la version maximum ») MESURÉ (Chrome, fenêtre 1440×900 ×2, cadre téléphone) : le jeu voit un écran de
   844×390 à densité 3,16 (la page-cadre zoome l'iframe), mais la course était plafonnée à DPR_CAP 1,5 : dessinée en 1 266 px de large puis étirée sur ~2 670 px
   physiques — le flou du PC. Désormais l'ordi (pas ALLEGE) dessine aux pixels RÉELS de l'écran, dans un budget de pixels (PC_PX, 4,5 M : ~4K/2) ; le téléphone
   garde son plafond de palier (`dprNetCap`). RAPIDE (choix du joueur) reste à 1. `?pcpx=N` (millions de pixels) règle le budget au banc, `?pcpx=0` = l'ancien plafond 1,5. */
/* ===== LA 4K À LA MESURE DE LA MÉMOIRE (2026-11-05, Sacha, après le bilan mémoire de l'ordi : « Résolution 4K ») =====
   MESURÉ sur l'ordi de Sacha (écran 3840×2160 à 150 % : dans la colonne le jeu voit 844×390 à densité 4,2, soit 5,8 Mpx d'écran) : la course se
   dessinait au budget plein (3,2 Mpx, toile 2631×1216) et la vitrine du menu à 4,2 Mpx — toile, cibles demi-flottantes du compositeur, halo : 300 à
   600 Mo de carte graphique, sur une machine à 1,5 Go de libre. Sur un écran de CLASSE 4K (≥ 4,5 Mpx dans la colonne : 4K à 100 ou 150 %), les budgets
   passent à 2,0 Mpx en course (toile ~2080×961 : 1,7 pixel d'écran par pixel 3D, le FXAA et le zoom bilinéaire lissent) et 2,6 Mpx à la vitrine.
   Un écran 1080p ou 1440p ne change pas d'un pixel : il est sous les budgets, il dessine à ses pixels réels (1440p à 100 % : 2,9 Mpx).
   `?4k=0` = les budgets d'avant (A/B) ; `?pcpx=` et `?vhdpc=` priment toujours (le `?vhdpc=` ne marchait pas : `[d.]` au lieu de `[\d.]`, corrigé). */
/* (2026-11-06, Léo : « le jeu est de mauvaise qualité sur iMac Safari ») UN ÉCRAN RETINA N'EST PAS UN 4K À 100 % : un iMac (densité 2) dans une fenêtre de taille normale (≤ 2,6 Mpx de points CSS, soit 1920 × 1350) a plus de 4,5 Mpx
   de pixels physiques, donc la règle « classe 4K » (budget 2,0 Mpx, vitrine 2,6) le prenait pour un téléviseur 4K : la 3D était dessinée à ~1,4 pixel par point, agrandie ×1,4 (floue) pendant que l'interface restait nette.
   Elle retrouve les budgets des écrans normaux (3,2 Mpx en course, 4,2 à la vitrine) et un plancher de 1,5 ; la résolution adaptative (QL) sait toujours baisser. `?retina=0` = avant. */
/* ===== LA 4K SE MESURE SUR L'ÉCRAN, PAS SUR LA COLONNE (2026-11-07, chasse aux bugs RND-N01 : « RETINA_OK est calculé sur l'iframe, donc VRAI sur un écran 4K ») =====
   Dans la page-cadre de l'ordi le jeu voit 844×390 POINTS à densité 3 à 4,5 (le zoom du cadre est compté dans devicePixelRatio) : 0,33 Mpx de points, loin sous les 2,6 Mpx
   de la règle Retina, et une densité ≥ 2 — un 4K à 150 % passait donc pour un iMac (RETINA_OK vrai), PC_4K tombait FAUX et les budgets remontaient à 3,2 / 4,2 Mpx : les
   300 à 600 Mo de carte graphique que la v1173 voulait retirer revenaient. ECRAN = la fenêtre du PARENT (ses points CSS, SA densité : celle de l'écran, sans le zoom du
   cadre — ce que tete.html lit aussi pour CC_DPR_CADRE) ; hors cadre, la fenêtre elle-même ; parent inaccessible : screen.width × screen.height à la densité vue.
   MESURÉ (Chrome headless, page-cadre de l'ordi, dbgVhdEcran / dbgNette, course sur les nuages) : fenêtre 1920×1080 ×1 → ECRAN 1898×982 pts, 1,9 Mpx : pas 4K, pas Retina, course aux pixels réels (1757×812, 1,43 Mpx) ;
   2560×1440 ×1,5 (le 4K à 150 %, l'ordi de Sacha) → 2538×1342 pts, 7,7 Mpx physiques : 4K, course 2080×961 = 2,0 Mpx et vitrine 2,6 (avec `?ecran4k=0`, l'ancienne mesure : 2631×1216 = 3,2 Mpx, vitrine 4,2) ;
   3840×2160 ×2 → 31,5 Mpx : 4K, 2,0 / 2,6 ; 1920×1080 ×2 et 1920×1350 ×2 (iMac Retina) → RETINA_OK, 3,2 / 4,2 et plancher 1,5 : inchangés. `?ecran4k=0` = l'ancienne mesure, sur la colonne. */
function ecranMesure(){let w=innerWidth,h=innerHeight,d=devicePixelRatio||1,src='fenetre';
  if(window.parent!==window&&!/[?&]ecran4k=0\b/.test(location.search)){try{const p=window.parent;w=p.innerWidth;h=p.innerHeight;d=p.devicePixelRatio||d;src='parent';}catch(e){w=screen.width;h=screen.height;src='screen';}}
  return {w:w,h:h,d:+d.toFixed(3),src:src,pts:w*h,px:Math.round(w*h*d*d)};}
const ECRAN=ecranMesure();
let RETINA_OK=!/[?&]retina=0\b/.test(location.search)&&ECRAN.d>=2&&ECRAN.pts<=2.6e6;
let PC_4K=!/[?&]4k=0\b/.test(location.search)&&!RETINA_OK&&ECRAN.px>=4.5e6;
let PC_PX=(function(){const m=/[?&]pcpx=([\d.]+)/.exec(location.search);return m?+m[1]*1e6:PC_4K?2.0e6:3.2e6;})(); /* (2026-10-25, Sacha : « Chrome prend 1 700 Mo de GPU ») budget 4,5 M → 3,2 M : toujours les pixels réels d'un écran 1080p, mais plus la 4K/2 ; `?pcpx=4.5` = avant */
let VHD_PX_PC=(function(){const m=/[?&]vhdpc=([\d.]+)/.exec(location.search);return m?+m[1]*1e6:PC_4K?2.6e6:4.2e6;})(); /* budget de pixels de la vitrine du menu sur ordinateur (8,3 M avant) ; `?vhdpc=8.3` = avant */
/* (2026-11-06, Léo : « le jeu est de mauvaise qualité sur iMac Safari ») LE PLANCHER D'UN ÉCRAN RETINA : sur un iMac (densité 2), le budget de pixels (PC_PX) tombe sous 1,25 dès que la fenêtre dépasse ~1,3 Mpx de points CSS,
   et le plancher le retenait à 1,25 : la 3D était dessinée à 62 % des pixels de l'écran, puis agrandie ×1,6 (floue) pendant que l'interface DOM restait nette. Sur un écran de densité ≥ 2, le plancher monte à 1,5 (le plafond « NETTE »
   des téléphones) ; la résolution adaptative (QL) sait toujours baisser si la machine tire. `?pcmin=1.25` = avant. */
let PC_MIN=(function(){const m=/[?&]pcmin=([\d.]+)/.exec(location.search);return m?+m[1]:(RETINA_OK?1.5:1.25);})();
PAL.B.imgDprCap=[1.25,1.35,1.25];PAL.B.imgQlDepart=[5,2,1];/* (2026-11-07, passe perf 3, P2 · levier c) téléphone récent : plafond NETTE 1,25 au lieu de 1,5 (−31 % de pixels : 513 000 au lieu de 740 000 sur un 390×844) et la course part au cran 1 de l'échelle QL ; `?img=max` / `?imgsans=c` = comme avant */
/* (2026-11-14, LE PROFIL) sur un téléphone profilé le plafond est celui du NIVEAU (PRF.n), quel que soit `fast` : BASSE n'est plus « DPR 1 », c'est le niveau BASSE de la classe.
   N1 = le plafond de la NETTE d'aujourd'hui (levier c : 1,25) ; N2 1,5 ; N3 2 ; N4 les pixels réels dans 3,2 Mpx (2 à 3). `prfSuit` rattrape d'abord un réglage changé dans SAVE (les boutons appellent applyQ). */
function prfDprDe(n){const T=PRF.T,d=devicePixelRatio;if(T.dprForce)return Math.min(d,Math.max(.5,T.dprForce));
  const fx=T.fam&&PRF.fam?T.px[PRF.fam]:null,px=T.pxForce?T.pxForce*1e6:fx&&fx[n]?fx[n]*1e6:0; /* (2026-11-15, LA TABLE DES PROFILS RECALÉE, rendu/soleil-planete.js) le budget de pixels de la famille à ce niveau */
  if(n<=1){const b=dprPlafond0(false);if(gpN1(n)&&fx&&fx[2]&&PAL.imgOn('c'))return Math.max(b,prfDprPx(fx[2]*1e6,T.n[1].pxMin)); /* (2026-12-14, GRAPHPLUS, soleil-planete.js) le N1 de la classe 1 dessine au budget du N2 de sa famille ; jamais sous le plafond d'avant */return px&&PAL.imgOn('c')&&(T.pxForce||PRF.q==='haute')?Math.min(b,prfDprPx(px,T.n[1].pxMin)):b;} /* (2026-11-15, profils2 tour 3) en BASSE le N1 est EXACTEMENT le plafond d'avant (le 13 Pro Max à 1,15 était une baisse) */ /* N1 : le plafond d'aujourd'hui, borné par le budget (levier c actif seulement : `?img=max` garde sa NETTE 1,5) */
  if(px){const v=prfDprPx(px,T.n[n].pxMin);return T.pxForce||PRF.q==='haute'?v:prfDprAvant(n);} /* (2026-11-15, arbitrage du pilote) en BASSE, jamais au-dessus du DPR d'avant : les hausses par famille ne valent qu'en HAUTE (`?prfpx=` : l'essai, non borné) */
  return prfDprAvant(n);}
function prfDprAvant(n){const d=devicePixelRatio,t=PRF.T.n[Math.max(2,n)];if(t.px)return Math.min(d,t.dprMax,Math.max(t.dprMin,Math.sqrt(t.px/Math.max(1,innerWidth*innerHeight))));return Math.min(d,t.dpr);} /* les DPR fixes d'avant (N2 1,5 · N3 2 · N4 3,2 Mpx entre 2 et 3) : `?sans=familles`, `?classe=` seul, et la borne de la BASSE */
function prfDprPx(px,pl){return Math.min(devicePixelRatio,Math.max(pl||1,Math.round(20*Math.sqrt(px/Math.max(1,innerWidth*innerHeight)))/20));} /* (2026-11-15) un budget de pixels de scène → le DPR de CET écran, arrondi à 0,05 (0,51 Mpx sur 390×844 = 1,25 ; 0,74 = 1,5), jamais au-dessus des pixels de l'écran ni sous le plancher du niveau */
function prfSuit(){if(!PRF.on)return;let v=null;try{v=SAVE.d.q;}catch(e){return;}if(prfQ(v)!==PRF.q)try{prfRegle(v,true);PRF.repr=1;Promise.resolve().then(function(){if(PRF.repr){PRF.repr=0;try{qlReprise();}catch(e){}}});}catch(e){}} /* (2026-11-14, intégration) PRF.repr : si l'appelant (applyQ) ne refait pas qlReprise lui-même, la toile suit le niveau à la microtâche */
function dprPlafond(fast){ if(PRF.on){prfSuit();return (PRF.dpr=prfDprDe(PRF.n));} return dprPlafond0(fast);}
function dprPlafond0(fast){ if(fast)return Math.min(devicePixelRatio,1);
  if((ALLEGE&&!POSTE.auto)||!PC_PX)return Math.min(devicePixelRatio,PAL.bT('imgDprCap',PAL.b('dprNetCap',1.5),'c'));
  /* (2026-11-10, POSTE) l'ORDINATEUR, quel que soit son régime, dessine dans un BUDGET de pixels : un processeur lent n'est pas une carte graphique lente, son image reste nette (le plafond 1,5 du téléphone, dans le cadre
     de l'ordi, c'est 1 266 px étirés sur 1 757). Budgets : MAX = PC_PX (3,2 Mpx, 2,0 en 4K) · ALLÉGÉ 1,6 · LÉGER 1,2 · MINIMUM 0,9 Mpx (un 1080p dessine 1,43 Mpx) ; rendu logiciel : 1 pixel par point. L'échelle QL baisse ensuite si la carte tire. */
  if(POSTE.auto&&POSTE.logiciel)return Math.min(devicePixelRatio,1);
  let px9=POSTE.auto&&POSTE.r<3?Math.min(PC_PX,[.9e6,1.2e6,1.6e6][POSTE.r]):PC_PX;
  if(POSTE_NEUF&&POSTE.auto&&POSTE.fixe&&POSTE.mpx0>0)px9=Math.min(px9,POSTE.mpx0*1e6); /* (2026-12-24) Mac : la résolution ne bouge pas en course, elle se pose donc ici, au chargement, à ce que sa carte tient (mesuré ou appris : voir postePrevoit) */
  return Math.min(devicePixelRatio,Math.max(PC_MIN,Math.sqrt(px9/Math.max(1,innerWidth*innerHeight))),4);}
/* ===== UNE SEULE ALLOCATION DE LA TOILE (2026-11-05, passe perf mobile 2, A2.c) =====
   MESURÉ (Chrome iPhone émulé ×4, palier 0) : `renderer.setSize` 2 fois avant le menu — la 1re à 1 pixel/point avec DPR_CAP provisoire, la 2e (`applyQ` → `qlReprise` → `applyDPR`, ~1,1 s) une fois le choix RAPIDE/NETTE connu :
   toile et cibles du compositeur réallouées. Ici le plafond est calculé tout de suite depuis la sauvegarde brute (même règle que `sauvegarde.js` : `q`, `qChoisi`, défaut du palier), AVANT le 1er `setSize` ;
   `applyQ` (mobile-tactile.js) ne refait rien si `DPR_CAP` n'a pas bougé. Une sauvegarde illisible ou miroir natif encore vide : repli RAPIDE, puis `applyQ` corrige comme avant. `?toile1=0` = avant. */
PAL.B.dprNetCap=[1.25,1.35,1.5]; /* le même budget que `rendu/nettete-qualite.js` (qui le redéclare, identique) : il doit exister AVANT le 1er dessin de la toile, sinon `dprPlafond` lirait le repli 1,5 et la toile serait allouée au mauvais rapport */
let TOILE1_Q=null; /* le choix d'image (fast|net|haute) lu d'avance ; null = l'ancien ordre */
if(TOILE1){try{let r9=null;try{r9=JSON.parse(localStorage.getItem('cashcarSave')||'null');}catch(e){}r9=r9&&typeof r9==='object'?r9:{};
  const netq=r9.q==='net'||r9.q==='haute',choisi=r9.qChoisi===1||(r9.qChoisi===undefined&&netq);
  TOILE1_Q=PRF.on?PRF.q /* (2026-11-14, intégration) téléphone profilé : le réglage déjà lu par PRF (même règle, prfQ/prfDef), aucun 'net' */:choisi?(netq?r9.q:'fast'):((PAL.b('qNetDefaut',PAL.n>=2?1:0)||!ALLEGE||POSTE.auto)?'net':'fast'); /* (2026-11-10) l'ordi part en NETTE à tous ses régimes : voir dprPlafond */
  DPR_CAP=dprPlafond(TOILE1_Q==='fast');curDPR=Math.min(DPR_CAP,devicePixelRatio);}catch(e){TOILE1_Q=null;}
  renderer.setPixelRatio(curDPR);renderer.setSize(innerWidth,innerHeight);}
if(PRF.on&&!PRF.dpr)PRF.dpr=prfDprDe(PRF.n);prfNote('chargement'); /* (2026-11-14) la ligne `profil` de la boîte noire : la classe, le réglage, le niveau, le plafond */
const DPR_MIN=(IS_MOBILE&&!FORCE_TEL)?.5:.6; // .42 était une bouillie de pixels — et on y restait coincé (voir la remontée dans loop)
// PORTRAIT : le `fov` de three est VERTICAL — sur un écran haut, le champ HORIZONTAL s'effondre.
// FOV_K rouvre l'angle, POR (0 paysage → 1 portrait) recadre la caméra. Les deux se règlent ENSEMBLE
// avec camBack/camH : reculer rapetisse, monter redresse, viser bas remonte la caisse dans le cadre.
let FOV_K=1,FOV_TK=1,POR=0;
function fovFit(snap){ const a=innerWidth/Math.max(1,innerHeight);
  PORC.k=a<1?Math.min(1.30,Math.max(1,.80/a)):1;
  PORC.p=Math.min(1,Math.max(0,(1-a)/.42)); // 16:9 → 0 · 9:16 → 1
  if(snap||PORC.snap){PORC.snap=false;FOV_K=PORC.k;POR=PORC.p;FOV_TK=Math.tan(FOV_K*.2*Math.PI)/Math.tan(.2*Math.PI);return;} // 36° = .2π : calé pour que le repos (72°) retombe pile sur 72×FOV_K — le cadrage portrait validé ne bouge pas
  porGlisse(); }
/* ===== LA ROTATION GLISSE (2026-10-29, Léo : « la transition visuelle du sens de l'écran et de la route plus smooth, plus logique ») =====
   Avant, portrait ↔ paysage faisait SAUTER le cadrage (POR, champ, recul et hauteur de caméra) d'un coup, pile 280 ms après le pivot.
   Maintenant fovFit ne fixe qu'une CIBLE ; POR, FOV_K et FOV_TK la rejoignent en ~0,6 s (sortie douce), sur leur propre
   requestAnimationFrame, donc la caméra, la vitrine du garage et le recadrage de l'image suivent le même mouvement.
   Une fois arrivés, les trois valent EXACTEMENT la cible (au bit près comme avant) ; `?rotation=ancien` = le saut d'avant. */
const PORC={k:1,p:0,snap:/[?&]rotation=ancien/.test(location.search),t:0,on:false};
function porGlisse(){ if(PORC.on)return; PORC.on=true; PORC.t=performance.now();
  (function pas(n){ const dt=Math.min(.05,Math.max(0,(n-PORC.t)/1000));PORC.t=n;
    const e=1-Math.exp(-dt*7.5),dp=PORC.p-POR,dk=PORC.k-FOV_K;
    if(Math.abs(dp)<.002&&Math.abs(dk)<.002){POR=PORC.p;FOV_K=PORC.k;PORC.on=false;}
    else{POR+=dp*e;FOV_K+=dk*e;}
    FOV_TK=Math.tan(FOV_K*.2*Math.PI)/Math.tan(.2*Math.PI);
    if(PORC.on)requestAnimationFrame(pas); })(PORC.t); }
// (2026-09-25) PORTRAIT : on élargit la TANGENTE, pas l'angle. Multiplier l'angle faisait exploser le champ à haute vitesse sur un
// vrai téléphone (135° en croisière, 162° en nitro, >180° = image retournée). Ici le zoom de vitesse garde le RAPPORT réglé sur PC,
// plafonné à 150°. Sur PC et en paysage (FOV_TK=1), la somme est identique au bit près.
function fovPor(d){return FOV_TK===1?d:Math.min(150,Math.atan(Math.tan(Math.min(170,d)*Math.PI/360)*FOV_TK)*360/Math.PI);}
fovFit(true); // RÉSOLUTION ADAPTATIVE — cap desktop 1.5 : sur Retina, 1.75→1.5 = −26 % de pixels, invisible sous bloom+grain (écran 1× : min() ne change rien)
renderer.setPixelRatio(curDPR);
let composer=null,bloomPass=null,acesPass=null,POST_ON=false,SHADOW_ON=true; // POST-PROCESSING (assigné juste après)
PAL.B.imgBloomRes=[1,1,.5];/* (2026-11-07, passe perf 3, P2 · levier a) le halo entre en DEMI-résolution sur un téléphone récent (colonnes ancien/moyen non lues) ; `?img=max` / `?imgsans=a` = comme avant */
let BLOOM_BASE=PAL.bT('imgBloomRes',1,'a');
const IMG_DYN={dens:null,vmin:200,ciel:0,vdaCiel:0,vdaMips:0}; /* (2026-11-18, LA VOITURE D'ABORD, rendu/nettete-qualite.js) vdaCiel / vdaMips : les crans du décor à serious */ /* (2026-11-07, P2) l'état de la couche dynamique `imgRegle` (voir nettete-qualite.js) : densité imposée des traits d'air et traînées, au-delà de `vmin` km/h */
let BLOOM_RES=BLOOM_BASE; // (2026-09-27, passe perf iPhone) part de la résolution du bloom — un cran de l'échelle de qualité (QL) la baisse à ¾
/* (perf, lot 4) LA TAILLE DE L'ÉCRAN, LUE UNE FOIS PAR REDIMENSIONNEMENT. MESURÉ (profil, téléphone émulé) : sur Chrome mobile, lire
   `innerWidth`/`innerHeight` FORCE une mise en page complète (la page à « viewport » se remet en page pour répondre) — et comme le HUD
   venait d'écrire ses styles, chaque image en payait une : 7,7 % du processeur pendant la carte MOTEUR. Ce qui suit la caisse à l'écran
   lit désormais `VP`, tenu à jour ici (écouteur posé AVANT tous les autres : ils le trouvent déjà à jour). */
const VP={w:innerWidth,h:innerHeight};
addEventListener('resize',()=>{VP.w=innerWidth;VP.h=innerHeight;});
/* ===== LA VUE RELUE (2026-11-17, qualité · compteur — Sacha : le compteur d'argent « tout petit », durablement) =====
   VP n'était tenu à jour QUE par `resize`. Or WKWebView livre ce resize en retard, ou avec l'ancienne taille (pivot, retour d'arrière-plan) : VP restait couché sur un
   écran debout, et tout ce qui le lit se trompait jusqu'au resize suivant (MESURÉ au banc compteur.cjs : 55 555 € à 7 px, et il y reste). On RELIT donc la taille
   au retour visible, après `orientationchange` (+60 ms, puis +400 ms) et 400 ms après chaque resize ; si elle a changé, on rejoue le MÊME chemin que resize
   (un resize envoyé à la fenêtre : VP, caméra, toiles, HUD, menus). Rien n'a changé : rien n'est fait. `?sans=vpfrais` = comme avant. */
const VPFRAIS=!/[?&]sans=[^&]*vpfrais/.test(location.search);
let VPFR_T=0;
function vpFrais(){if(!VPFRAIS||innerWidth<1||innerHeight<1)return false;if(innerWidth===VP.w&&innerHeight===VP.h)return false;
  try{dispatchEvent(new Event('resize'));}catch(e){VP.w=innerWidth;VP.h=innerHeight;}return true;}
if(VPFRAIS){const deux=function(){setTimeout(vpFrais,60);setTimeout(vpFrais,400);};
  document.addEventListener('visibilitychange',function(){if(!document.hidden){vpFrais();deux();}});
  addEventListener('orientationchange',deux);
  addEventListener('resize',function(){clearTimeout(VPFR_T);VPFR_T=setTimeout(vpFrais,400);});
  try{matchMedia('(orientation: landscape)').addEventListener('change',deux);}catch(e){}}
window.dbgVp=function(w,h){if(w)VP.w=w;if(h)VP.h=h;return {vp:[VP.w,VP.h],vue:[innerWidth,innerHeight],frais:VPFRAIS};}; /* (banc compteur.cjs) pose une VP périmée */
/* (2026-11-07, chasse PC-N02) LA DENSITÉ QUI CHANGE APRÈS LE CHARGEMENT (ordi) : la page-cadre dispatche un resize dans l'iframe quand son zoom change
   (tete.html, 2026-11-06), mais DPR_CAP n'était lu qu'une fois : fenêtre agrandie, F11 ou autre écran = 3D étirée et floue jusqu'au rechargement. Le téléphone
   garde son plafond (ALLEGE / TEL_NATIF). Anti-rebond de 150 ms : qlReprise réalloue la toile et les cibles. */
/* (2026-12-10, passe debug Vercel) L'ÉCRAN RELU QUAND LA DENSITÉ CHANGE : ECRAN, RETINA_OK, PC_4K et les budgets étaient figés sur la fenêtre du chargement (fenêtre ouverte petite puis agrandie sur un 4K : budgets 3,2 / 4,2 Mpx au lieu de 2,0 / 2,6). Mêmes règles qu'au chargement ; `?pcpx=`, `?vhdpc=` et `?pcmin=` priment toujours */
function ecranRelit(){const q=location.search;Object.assign(ECRAN,ecranMesure());
  RETINA_OK=!/[?&]retina=0\b/.test(q)&&ECRAN.d>=2&&ECRAN.pts<=2.6e6;PC_4K=!/[?&]4k=0\b/.test(q)&&!RETINA_OK&&ECRAN.px>=4.5e6;
  if(!/[?&]pcpx=[\d.]+/.test(q))PC_PX=PC_4K?2.0e6:3.2e6;if(!/[?&]vhdpc=[\d.]+/.test(q))VHD_PX_PC=PC_4K?2.6e6:4.2e6;if(!/[?&]pcmin=[\d.]+/.test(q))PC_MIN=RETINA_OK?1.5:1.25;}
const DPR_PAS=/[?&]sans=[^&]*cadrejuste/.test(location.search)?.01:.0004; /* (25/12/2026, équipe ordinateur) une fenêtre retaillée de quelques pixels changeait la densité de moins de ,01 : la toile gardait l'ancienne, jusqu'à 8 pixels d'écart étirés sur l'écran. Le cadre tombe au pixel près (page/tete.html, « AU PIXEL PRÈS »), la toile aussi */
let DPR_VU=devicePixelRatio,DPR_VU_T=0;
addEventListener('resize',function(){if(TEL_NATIF||(ALLEGE&&!POSTE.auto)||Math.abs(devicePixelRatio-DPR_VU)<DPR_PAS)return;clearTimeout(DPR_VU_T); /* (2026-12-09, passe debug Vercel) l'ordinateur en régime ALLÉGÉ / LÉGER / MINIMUM (POSTE.auto) relit lui aussi sa densité au changement de zoom ; le vrai téléphone et ?tel=1 gardent leur plafond */
  DPR_VU_T=setTimeout(function(){DPR_VU=devicePixelRatio;try{ecranRelit();DPR_CAP=dprPlafond(!!(typeof SAVE!=='undefined'&&SAVE.d&&SAVE.d.q==='fast'));if(typeof VHD!=='undefined'&&VHD.on){VHD.dpr=VHD.max=vhdDpr();VHD.murT=0;}qlReprise();}catch(e){}},150);});
/* ===== LE RESIZE REGROUPÉ (2026-11-07, finition : « des détails plus pro sans vraie différence ») ===== sur l'ordi, tirer le bord de la fenêtre
   lance des dizaines de `resize` par seconde : chacun réallouait les cibles du bloom (composer.setSize) et EFFAÇAIT les toiles 2D en réécrivant leur
   largeur. Désormais UNE retaille par image (rAF), et une toile n'est retaillée que si sa taille change. */
let retailleRaf=0;
/* ===== UNE SEULE RETAILLE PAR PIVOT (2026-11-17, qualité · hudobs) =====
   MESURÉ dans la boîte de vol du build 120 (pivot en course, téléphone à l'état critique) : ce rappel a coûté 3 fois plus de 8 ms (125 ms, pire 59), et le recadrage
   de `reflow` (mobile-tactile.js, 280 ms après orientationchange) 67 ms. Un pivot envoie plusieurs `resize` (WKWebView les livre en retard, parfois à l'ancienne
   taille ; la vue relue vpFrais en renvoie un si la taille a bougé ensuite) ; chacun réallouait la toile et les cibles du bloom (setSize de three.js et du composer
   réallouent MÊME à taille égale) puis rejouait une image entière (retailleImage). Désormais (vrai téléphone) : tous les chemins (resize, reflow, vue relue) passent
   par CE rAF, et il ne retaille que si la taille appliquée change (sinon : la caméra seule, rien de réalloué, pas d'image rejouée). `?sans=retaille1` = comme avant. */
const RETAILLE1=TEL_NATIF&&!/[?&]sans=[^&]*retaille1/.test(location.search);
const RTL={w:0,h:0,faites:0,sautees:0,demandes:0,images:0,rs:0,rp:0,cs:0,cp:0,espion:false};
function retailleDemande(){RTL.demandes++;if(!retailleRaf)applyDPR._img=0; /* un drapeau d'avant (une bascule de QL déjà redessinée par la boucle) ne compte pas : seul ce qui sera réalloué d'ici le rAF */cancelAnimationFrame(retailleRaf);retailleRaf=requestAnimationFrame(retailleFait);}
function retailleFait(){retailleRaf=0;if(innerWidth<1||innerHeight<1)return;const W=innerWidth,H=innerHeight;
  camera.aspect=W/H;camera.updateProjectionMatrix();fovFit();
  renderer.getSize(DPR_V9);const pr=Math.abs(renderer.getPixelRatio()-curDPR)>1e-4&&curDPR>0;
  if(DPR_V9.x===W&&DPR_V9.y===H&&!pr&&!applyDPR._img){RTL.sautees++;RTL.w=W;RTL.h=H;return;} /* déjà à cette taille : rien à réallouer, rien à redessiner */
  RTL.faites++;RTL.w=W;RTL.h=H;applyDPR._img=0;applyDPR(); /* ne réalloue que ce qui change (taille, ratio), et retaille les toiles 2D */
  applyDPR._img=0;try{retailleImage();RTL.images++;}catch(e){}}
window.dbgRetaille=function(espion){if(espion&&!RTL.espion){RTL.espion=true; /* (banc) compte les vraies réallocations */
    const e=function(o,f,k){if(!o||!o[f])return;const g=o[f];o[f]=function(){RTL[k]++;return g.apply(this,arguments);};};
    e(renderer,'setSize','rs');e(renderer,'setPixelRatio','rp');e(composer,'setSize','cs');e(composer,'setPixelRatio','cp');}
  if(espion===2){RTL.faites=RTL.sautees=RTL.demandes=RTL.images=RTL.rs=RTL.rp=RTL.cs=RTL.cp=0;}
  return {on:RETAILLE1,faites:RTL.faites,sautees:RTL.sautees,demandes:RTL.demandes,images:RTL.images,rendererSetSize:RTL.rs,rendererSetPixelRatio:RTL.rp,composerSetSize:RTL.cs,composerSetPixelRatio:RTL.cp,taille:[RTL.w,RTL.h]};};
if(RETAILLE1)addEventListener('resize',retailleDemande);
else addEventListener('resize',()=>{cancelAnimationFrame(retailleRaf);retailleRaf=requestAnimationFrame(()=>{retailleRaf=0;if(innerWidth<1||innerHeight<1)return;RTL.faites++;RTL.images++; /* (2026-11-05, DEBUG-TOTAL) une fenêtre à 0 px (iframe du cadre cachée, rotation de WebView) : aspect infini, matrice NaN et toiles à 0 jusqu'au resize suivant — on attend une vraie taille */camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();fovFit();renderer.setSize(innerWidth,innerHeight);if(composer)composer.setSize(innerWidth,innerHeight);{const k9=SL_K(),w9=Math.round(innerWidth*k9),h9=Math.round(innerHeight*k9);if(slCv.width!==w9||slCv.height!==h9||slCv._k!==k9){slCv._k=k9;slCv.width=w9;slCv.height=h9;}} /* (2026-12-10, passe debug Vercel) le resize de l'ordinateur (RETAILLE1 faux) remettait la toile du vent en points sans toucher slCv._k : même densité qu'applyDPR (SL_K, boost-depart.js) */if(juiceCv&&(juiceCv.width!==innerWidth||juiceCv.height!==innerHeight)){juiceCv.width=innerWidth;juiceCv.height=innerHeight;}try{retailleImage();}catch(e){} /* (2026-11-13, LA ROTATION SANS ÉCRAN NOIR) la toile vient d'être effacée par la retaille : une image tout de suite (vrai téléphone seulement) */});});
const hemi=new THREE.HemisphereLight(0xba86b6,0x18162e,0.40);scene.add(hemi); // ambiance VICE CITY NUIT (assombrie) : ciel rose-mauve baissé, sol indigo — la pénombre gagne, les lumières de la caisse vivent (nommée : les BIOMES la pilotent)
const sun=new THREE.DirectionalLight(0xff6a3c,1.45);sun.position.copy(SUN_DIR).multiplyScalar(3800);scene.add(sun); // BRAISE ROUGE-CORAIL : la lumière rasante peint le bitume en rouge sombre — golden hour devenue red hour
const fill=new THREE.DirectionalLight(0x4f74e8,.24);fill.position.set(-200,-400,-100);scene.add(fill); // fill BLEU NÉON par en dessous : les ventres de caisse prennent la ville
const kick=new THREE.DirectionalLight(0xff3d9e,.20);kick.position.set(-520,260,410);scene.add(kick); // baiser MAGENTA venu de la ville : le flanc opposé au soleil prend le néon
/* Paris retiré — tout est misé sur le CIEL : couchant, nuages irisés, pigeons ramiers */

