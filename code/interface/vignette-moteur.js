/* ---------- VIGNETTE MOTEUR : on VOIT ce qui nous pousse, en 3D, pendant la course ----------
   ⚠ POURQUOI CETTE RÉÉCRITURE. La 1re version dessinait la vignette DIRECTEMENT dans le framebuffer
   principal avec `setViewport`/`setScissor`, entre deux passes du composer. Le composer garde sa
   propre idée du viewport : au tour suivant il rendait la scène dans un cadre laissé en place par
   la vignette — d'où l'image déformée qui a fait désactiver la fonction. Le viewport de la passe
   finale ne doit JAMAIS être touché.
   LA RECETTE ICI : (1) le moteur est rendu dans un RenderTarget qui lui appartient — un framebuffer
   à part, sa taille est la sienne, le viewport principal n'est même pas au courant ; (2) le résultat
   est recollé APRÈS le composer comme un simple quad en caméra orthographique, autoClear coupé :
   un draw call, zéro changement d'état de viewport ou de scissor.
   Et la POSITION vient du DOM : le quad lit le rectangle de `#engVig` à chaque frame, donc le CSS
   (y compris la règle mobile) décide seul de la place — pas une coordonnée en dur dans le JS. */
const engVigEl=document.getElementById('engVig'),engVigCapEl=document.getElementById('engVigCap'),engVigTierEl=document.getElementById('engVigTier');
// la seconde maison du moteur : l'ecran de fin de partie
const engEndEl=document.getElementById('endEng'),engEndCapEl=document.getElementById('endEngCap'),engEndTierEl=document.getElementById('endEngTier');
const engEndCv=document.getElementById('endEngCv'),engEndCtx=engEndCv?engEndCv.getContext('2d'):null;
let engEndT=0,engEndBuf=null,engEndImg=null; // rapatriement GPU→CPU pour l'écran de fin (voir engVigRender)
/* (perf, lot 4) LA RELECTURE ASYNCHRONE. `readPixels` direct fait ATTENDRE le processeur jusqu'à ce que le GPU ait fini tout ce qu'on
   lui a demandé (mesuré : 3,7 % du processeur pendant la carte MOTEUR, bridé ×4 — sur iPhone, une vidange complète du GPU 30 fois par
   seconde). En WebGL2 on lit dans un tampon GPU (PBO) marqué d'une barrière (`fenceSync`) : l'image arrive à la recopie SUIVANTE, 33 ms
   plus tard — invisible sur une pièce qui tourne — et personne n'attend. Repli : la lecture directe (WebGL1, ou refus du pilote). */
const ENG_PBO={b:null,f:null,ctx:null,ko:false};
/* (2026-10-14, passe perf mobile) LA CARTE MOTEUR DE L'ÉCRAN DE MORT, À LA CADENCE DU PALIER. Mesuré sur iPhone 7 émulé : engVigRender 23 % du
   JavaScript de l'écran de fin + engLit 9 % + engVigRendRT 7 % — le moteur redessiné dans son tampon, relu depuis la puce (480×321 = 616 Ko)
   et recopié dans la toile 2D, 30 fois par seconde. La pièce fait un tour en ~10 s : à 10 images/s elle avance de 3,4° par image, ça se lit
   encore comme une rotation. `engVigMs` = l'écart en ms entre deux recopies au téléphone : ANCIEN 100 (10/s), MOYEN 66 (15/s), RÉCENT 33 (comme avant). */
PAL.B.engVigMs=[100,66,33];
/* ⚠ LA DÉFINITION DU MOTEUR, PAR PALIER (2026-10-31, chasse aux bugs : « les moteurs sont vachement pixelisés quand ils tournent ») —
   le tampon 480×321 datait d'avant les écrans retina (DPR 2-3) : affiché à ~300-380 px CSS sur l'écran de mort (`m5Scene .hMotCv`,
   `height:112%` d'une carte qui peut monter à 230 px), chaque pixel du tampon s'étalait sur 2 à 3 pixels physiques → flou/« grain ».
   Cette relecture ne tourne JAMAIS pendant la course (voir engVigRender, branche `fin||tel`) : la monter ne coûte rien au jeu, seulement
   à l'écran de mort, à l'arrêt — mais iPhone 7 reste iPhone 7 (mesure ci-dessus), donc ANCIEN garde l'ancienne taille telle quelle. */
PAL.B.engRes=[480,624,864]; /* (2026-11-03) RÉCENT monte à 864 (1,8× l'ancien 480) : voir le commentaire sur `engRT` plus bas — ce
   suréchantillonnage fait maintenant TOUT le travail d'anticrénelage (le MSAA testé relu VIDE par readRenderTargetPixels) */
const ENG_RES_W=PAL.b('engRes',480),ENG_RES_H=Math.round(ENG_RES_W*321/480);
if(engEndCv){engEndCv.width=ENG_RES_W;engEndCv.height=ENG_RES_H;} // la balise HTML dit 480×321 (repli sans JS) : on l'affine ici, avant le premier rendu
function engPose(ctx,w,h){ // l'image lue → le <canvas> de la carte (les lignes arrivent de bas en haut : retournement, une ligne d'un bloc)
  const d=engEndImg.data,l9=w*4;for(let y=0;y<h;y++)d.set(engEndBuf.subarray((h-1-y)*l9,(h-y)*l9),y*l9);ctx.putImageData(engEndImg,0,0);}
function engLit(w,h,ctx){
  if(ENG_PBO.ko||!renderer.capabilities.isWebGL2)return false;
  const gl=renderer.getContext();
  try{
    if(!ENG_PBO.b){ENG_PBO.b=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,ENG_PBO.b);gl.bufferData(gl.PIXEL_PACK_BUFFER,w*h*4,gl.STREAM_READ);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);}
    if(ENG_PBO.f){ // la lecture d'avant est-elle arrivée ? on la pose
      const st=gl.clientWaitSync(ENG_PBO.f,0,0);
      if(st===gl.TIMEOUT_EXPIRED)return true; // pas encore : l'image d'avant reste à l'écran
      gl.deleteSync(ENG_PBO.f);ENG_PBO.f=null;
      if(st!==gl.WAIT_FAILED){gl.bindBuffer(gl.PIXEL_PACK_BUFFER,ENG_PBO.b);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,engEndBuf);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);engPose(ENG_PBO.ctx,w,h);}
    }
    renderer.setRenderTarget(engRT); // la nouvelle lecture part vers le tampon GPU…
    gl.bindBuffer(gl.PIXEL_PACK_BUFFER,ENG_PBO.b);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
    renderer.setRenderTarget(null);
    ENG_PBO.f=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);ENG_PBO.ctx=ctx; // …et on la ramassera au prochain passage
    return true;
  }catch(e){ENG_PBO.ko=true;try{gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);renderer.setRenderTarget(null);}catch(e2){}return false;}
}
const ENG_MORT={cv:null,ctx:null}; // (2026-09-26) le <canvas> du moteur 3D de l'écran de mort (téléphone) — posé par la carte MOTEUR
/* ===== LE MOTEUR VIF DE L'ÉCRAN DE MORT (2026-11-16, Sacha : « la rotation du moteur à la fin quand on meurt n'est pas fluide : rends-la fluide, mais autant optimisée ») =====
   LU dans le code : sur l'écran de mort le moteur était rendu dans `engRT`, RELU depuis la puce (jusqu'à 864 × 578 = 2 Mo), retourné ligne à ligne en JS (2 Mo)
   puis posé par `putImageData` (2 Mo, renvoyés à la puce par le navigateur) — trois copies de 2 Mo par image. Pour que ça tienne, la recopie était BRIDÉE :
   10 à 15 images par seconde au téléphone (`engVigMs`, `mortEngMs`), 20 à l'ordinateur, et à intervalles IRRÉGULIERS (le seuil tombe entre deux images de
   boucle, la relecture asynchrone arrive une ou deux recopies plus tard) : la pièce avançait par à-coups.
   Désormais la toile de la carte est une PETITE TOILE WEBGL à elle (un second contexte, créé une fois au menu, fond transparent, anticrénelage natif) qui
   prend la place de la toile 2D (mêmes classe, id et taille : le CSS ne voit rien). Le moteur y est dessiné DIRECTEMENT, par sa propre boucle (LA POMPE,
   plus bas) : zéro relecture, zéro copie, zéro putImageData — une image ne coûte plus qu'un rendu du moteur (quelques appels de dessin, ~0,5 ms), moins que
   l'ancienne recopie. Vrai téléphone (TEL_NATIF) : 30 i/s RÉGULIERS, toujours (avant : 30 puis 15 puis 10, à intervalles irréguliers) ; ordinateur : 60 ;
   téléphone chaud (mobhChaud) : la cadence du régime chaud, comme avant.
   Les programmes du second contexte se compilent au MENU, un moteur gardé par image, une fois la chauffe finie (engViveChauffe) : la mort ne compile rien.
   Repli automatique sur l'ancienne recopie si le contexte ne naît pas ou se perd. `?sans=moteurvif` = comme avant. `dbgMoteurVif()`. */
const ENG_VIVE={ok:!/[?&]sans=[^&]*moteurvif(?!2)/.test(location.search),r:null,cv:null,ko:false,hote:null,t:0,n:0,ch:0,ms:0,cache:false,pompe:false,dans:false,pris:false,der:0,
  gen:0,vu:0,pq:'',err:'',relance:0,dRaf:0,tours:0, /* (2026-11-16, le moteur figé) gen : la génération de la pompe · vu : son dernier passage · pq : où engVigRender s'est arrêté · err : la dernière exception · relance : pompes mortes reprises par la boucle */
  up:false,envois:0,filet:0,chkM:null,chkOk:true,libre:false,file:new Set(),croises:0,rtV:null}; /* (2026-11-16, MOTEURVIF2) up : un dessin du second contexte est en cours · envois : tampons envoyés par lui · filet : morts passées par l'ancien chemin */
/* ===== LES DEUX RENDERERS ET LES MOTEURS LÉGERS (2026-11-16, qualite/moteurvif — relevé sur l'iPhone, build 118 : « moteurvif | rendu : null is not an object (evaluating 'r.BYTES_PER_ELEMENT') » après une mort) =====
   Les moteurs gardés jettent leur copie JavaScript au PREMIER envoi à la puce (engLeger → memLibere). Or la toile vive dessine avec un SECOND renderer, qui doit
   envoyer ses propres tampons : le moteur déjà dessiné par le renderer principal (carte NOUVEAU MOTEUR, premières fois du menu) n'avait plus de tableau → exception
   → repli sur l'ancienne recopie saccadée pour TOUTE la session. Téléphone seulement (ALLEGE). Désormais :
   · la copie n'est jetée que quand LES DEUX renderers l'ont envoyée (`up` marque les dessins du second : engLibereCb) — même gain de mémoire à la fin ;
   · LA FILE CROISÉE : un moteur envoyé par UN seul renderer entre dans une file ; au menu et à l'écran de mort (jamais en course), un moteur par image, l'AUTRE
     renderer le dessine hors écran (second contexte : tampon 1×1 ; principal : engRT, comme les premières fois) — ses tampons y sont, la copie est jetée.
     (Pas les 30 d'office : MESURÉ au banc, la file pleine envoyait 1528 attributs sur 1528 au second contexte et n'en jetait AUCUN tant que la carte de course
     ne sort pas (HUD calme) — 40 Mo de plus à la puce pour rien. Seuls les moteurs déjà dessinés, comme la copie qu'ils jetaient avant.) ;
   · filet : un moteur dont un tableau manque sans être passé par la toile vive → CETTE mort prend l'ancien chemin, la session garde le moteur vif ;
   · second contexte en panne : il est rendu (dispose + perte forcée) et les copies déjà envoyées au principal sont jetées.
   `?sans=moteurvif2` = exactement comme avant. `dbgMoteurVif()` : envois, filet, mem (attributs jetés / gardés). */
const MV2=!/[?&]sans=[^&]*moteurvif2/.test(location.search);
function engVifAttend(){return ENG_VIVE.ok&&!ENG_VIVE.ko;}
function engLibereCb(){if(ENG_VIVE.up){this.__v=1;ENG_VIVE.envois++;}else this.__p=1;if(this.__p&&(this.__v||!engVifAttend()))this.array=null;else if(this.__g9)ENG_VIVE.file.add(this.__g9);} /* __g9 : la pièce entière, pour la file croisée */
function engAttrs(root,f){root.traverse(function(o){const q=o.isMesh&&o.geometry;if(!q||!q.attributes)return;for(const k in q.attributes){const a=q.attributes[k];if(a)f(a);}if(q.index)f(q.index);});}
function engVifSain(root){let ok=true;if(root)engAttrs(root,function(a){if(a.array===null&&!a.__v)ok=false;});return ok;} /* vrai si le second renderer peut dessiner `root` (chaque tableau jeté y a été envoyé) */
function engVifPeut(){ /* (filet) le moteur de la carte de mort, jugé une fois par pièce */
  if(!MV2)return true;if(ENG_VIVE.chkM===engVigMesh)return ENG_VIVE.chkOk;
  ENG_VIVE.chkM=engVigMesh;ENG_VIVE.chkOk=engVifSain(engVigMesh);
  if(!ENG_VIVE.chkOk){ENG_VIVE.filet++;try{window.__ccNote('moteurvif','filet : tableau jeté sans envoi vif, cette mort par l\'ancien chemin');}catch(e){}
    const cv=ENG_VIVE.cv,h=ENG_VIVE.hote;if(cv&&h&&cv.isConnected){h.className=cv.className;if(cv.id){h.id=cv.id;cv.removeAttribute('id');}cv.replaceWith(h);if(ENG_MORT.cv===cv)ENG_MORT.cv=h;}}
  return ENG_VIVE.chkOk;}
function engVifBalaie(){ /* le second contexte est perdu : ce que le principal a déjà envoyé n'a plus à attendre */
  for(const g of ENG_PRET){if(g)engAttrs(g,function(a){if(a.onUploadCallback===engLibereCb&&a.__p&&a.array)a.array=null;});}}
function engViveCree(){
  if(ENG_VIVE.r)return true;if(!ENG_VIVE.ok||ENG_VIVE.ko)return false;
  try{
    const cv=document.createElement('canvas');
    /* premultipliedAlpha:false : l'image se compose comme l'ancienne (putImageData pose des couleurs NON prémultipliées) — même bord, même flamme */
    const r=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true,premultipliedAlpha:false,powerPreference:CTX3D_PREF,stencil:false,precision:PAL.bT('imgPrec','highp','g')});
    r.setPixelRatio(1);r.setSize(ENG_RES_W,ENG_RES_H,false);r.setClearColor(0x000000,0);
    guichetPose(r);if(SANS_ERR_SHADER)r.debug.checkShaderErrors=false; /* (2026-12-14, LE GUICHET DE LA PUCE) le second contexte passe par la même puce : même guichet */
    if(GUI.on){r.debug.checkShaderErrors=false;r.__ccLier=true;r.__ccAttend=function(p){if(p.program&&!guichetPret(p.program)){guichetDevant(p.program);return false;}p.__ccPret=true;return true;};} /* (lot 3) TOUJOURS doux : un programme pas prêt n'est ni lu ni dessiné, il passe devant — MESURÉ au banc : engViveEnvoie dessinait pendant que ses programmes attendaient au rang 2, 1 040 ms de lecture forcée */
    cv.addEventListener('webglcontextlost',function(e){e.preventDefault();engViveRend();});
    ENG_VIVE.r=r;ENG_VIVE.cv=cv;return true;
  }catch(e){ENG_VIVE.ko=true;try{window.__ccNote('moteurvif','contexte refusé : '+(e&&e.message));}catch(e2){}return false;}
}
function engViveRend(){ /* contexte perdu : la vieille toile 2D reprend sa place, l'ancienne recopie reprend la main */
  ENG_VIVE.ko=true;const cv=ENG_VIVE.cv,h=ENG_VIVE.hote;
  if(cv&&h&&cv.isConnected){h.className=cv.className;if(cv.id){h.id=cv.id;}cv.replaceWith(h);if(ENG_MORT.cv===cv)ENG_MORT.cv=h;}
  if(MV2&&!ENG_VIVE.libre&&ENG_VIVE.r){ENG_VIVE.libre=true;const r=ENG_VIVE.r;ENG_VIVE.r=null; /* (MOTEURVIF2) le second contexte en panne est rendu : sa mémoire à la puce, et les copies JS qui l'attendaient */
    try{r.dispose();}catch(e){}try{r.forceContextLoss();}catch(e){}try{engVifBalaie();}catch(e){}}
}
function engViveSur(hote){ /* la toile vive À LA PLACE de `hote` (une toile 2D de la carte) — vrai si elle y est */
  if(!hote||!engViveCree())return false;
  const cv=ENG_VIVE.cv;if(hote===cv)return cv.isConnected;
  if(!hote.isConnected)return false;
  cv.className=hote.className;cv.style.cssText=hote.style.cssText;
  if(hote.id){const i9=hote.id;hote.removeAttribute('id');cv.id=i9;}else cv.removeAttribute('id');
  hote.replaceWith(cv);ENG_VIVE.hote=hote;return true;
}
function engViveDessine(){
  const t9=performance.now();
  /* (2026-11-16, Sacha : « sur vercel le moteur dans l'écran de fin ne tourne plus » — figé, bien visible, sur Chrome PC, Chrome Mac et iPhone ; `?sans=moteurvif` le fait tourner)
     un dessin qui lève une exception ne touche plus la toile : l'image d'avant reste, FIGÉE, à chaque essai. Au premier échec la toile vive rend sa place
     à la toile 2D (engViveRend) et l'ancienne recopie, qui tourne, reprend la main pour toute la session. */
  ENG_VIVE.up=MV2;
  try{ENG_VIVE.r.render(engVigScene,engVigCam);ENG_VIVE.up=false;}
  catch(e){ENG_VIVE.up=false;ENG_VIVE.err='rendu : '+((e&&e.message)||e);try{window.__ccNote('moteurvif',ENG_VIVE.err);}catch(e2){}engViveRend();return;}
  if(engVigVieux){try{jeteEngin(engVigVieux);}catch(e){}engVigVieux=null;}
  ENG_VIVE.n++;ENG_VIVE.ms+=performance.now()-t9;
}
/* LA POMPE : sur l'écran de mort la boucle du jeu tombe à 15 puis 10 i/s au repos (HC REPOS, moteur/cadence.js : la scène figée derrière le voile n'a pas besoin de plus) —
   et le moteur tournait donc à 15 ou 10 i/s, même dessiné sans recopie. Il a maintenant SA requestAnimationFrame, qui n'anime et ne dessine QUE lui (engVigRender,
   ~0,5 ms) ; la scène, elle, garde sa cadence de repos. 30 i/s réguliers au téléphone, 60 à l'ordinateur ; la cadence du régime chaud (MOBH_R.engMs) quand le téléphone chauffe.
   Elle s'arrête d'elle-même dès que l'écran de mort ne la prend plus (REJOUER, carte cachée, accueil) : la boucle reprend alors la main. */
/* (2026-11-16, le moteur figé) LA POMPE NE PEUT PLUS CALER EN SILENCE. Avant : tant que `pompe` était vrai, la boucle du jeu ne touchait plus au moteur (elle lui laissait
   la main) — une pompe dont la chaîne d'images s'était éteinte sans repasser `pompe` à faux, ou qui attendait sur une horloge d'images en retard sur performance.now()
   (la première attente comparait l'heure de l'image à celle du lancement), laissait le moteur dessiné UNE fois, puis figé pour toujours. Désormais :
   · le temps est lu sur performance.now(), la même horloge que le lancement ;
   · chaque pompe a sa génération : une ancienne chaîne qui se réveille s'éteint d'elle-même (jamais deux pompes à la fois) ;
   · `vu` dit quand elle est passée pour la dernière fois : sans nouvelle depuis 300 ms, la boucle du jeu la déclare morte et reprend le moteur (engVigRender). */
function engVivePompe(){
  const g=++ENG_VIVE.gen;
  ENG_VIVE.pompe=true;ENG_VIVE.der=ENG_VIVE.vu=performance.now();
  const f=function(ts){
    if(!ENG_VIVE.pompe||g!==ENG_VIVE.gen)return;
    const now=performance.now();ENG_VIVE.vu=now;ENG_VIVE.tours++;if(ts>0)ENG_VIVE.dRaf=Math.round(now-ts);
    let per=(TEL_NATIF||PAL.b('engVigMs',33)>33)?31:15;try{if(mobhChaud())per=MOBH_R.engMs;}catch(e){} /* vrai téléphone : 30 i/s RÉGULIERS (la cadence de course de l'iPhone, l'écran de mort reste froid) ; ordinateur : 60 */
    if(now-ENG_VIVE.der<per-4){requestAnimationFrame(f);return;} /* −4 ms : une image qui arrive un poil tôt n'en saute pas une entière */
    const dt=Math.min(.05,Math.max(0,now-ENG_VIVE.der)/1000);ENG_VIVE.der=now;
    ENG_VIVE.dans=true;ENG_VIVE.pris=false;
    try{engVigRender(dt);}catch(e){ENG_VIVE.pris=false;ENG_VIVE.err='pompe : '+((e&&e.message)||e);}
    ENG_VIVE.dans=false;
    if(ENG_VIVE.pris&&!ENG_VIVE.ko)requestAnimationFrame(f);else if(g===ENG_VIVE.gen)ENG_VIVE.pompe=false;
  };
  requestAnimationFrame(f);
}
/* `?diagmoteur=1` (2026-11-16) : l'état du moteur vif écrit en petit en haut de l'écran, lisible sur le téléphone (les crochets dbg ne sont pas publiés). Inerte sans le drapeau. */
const ENG_DIAG={on:/[?&]diagmoteur=1\b/.test(location.search),el:null,t:0,n0:0};
function engDiag(mort){
  const now=performance.now();if(now-ENG_DIAG.t<250)return;
  const ips=Math.round((ENG_VIVE.n-ENG_DIAG.n0)*1000/Math.max(1,now-ENG_DIAG.t));ENG_DIAG.t=now;ENG_DIAG.n0=ENG_VIVE.n;
  if(!ENG_DIAG.el){const d=document.createElement('div');d.style.cssText='position:fixed;left:4px;top:4px;z-index:2147483647;pointer-events:none;font:11px/1.3 monospace;color:#0f0;background:rgba(0,0,0,.75);padding:3px 5px;white-space:pre';document.body.appendChild(d);ENG_DIAG.el=d;}
  ENG_DIAG.el.textContent='vif '+(ENG_VIVE.ok?(ENG_VIVE.ko?'KO':'ok'):'off')+' ctx '+(ENG_VIVE.r?1:0)+' posée '+(ENG_VIVE.cv&&ENG_VIVE.cv.isConnected?1:0)+' mort '+(mort?1:0)
    +'\nimages '+ENG_VIVE.n+' ('+ips+'/s) pompe '+(ENG_VIVE.pompe?1:0)+' vu '+Math.round(now-ENG_VIVE.vu)+'ms tours '+ENG_VIVE.tours+' dRaf '+ENG_VIVE.dRaf
    +'\narrêt '+(ENG_VIVE.pq||'-')+' relance '+ENG_VIVE.relance+' cache '+(ENG_VIVE.cache?1:0)+' rot '+(engVigMesh?engVigMesh.rotation.y.toFixed(2):'-')
    +(ENG_VIVE.err?'\n'+ENG_VIVE.err.slice(0,120):'');
}
function engViveChauffe(){ /* au menu (et à l'écran de mort), une fois la chauffe finie : les programmes du second contexte, UN moteur gardé par image */
  if(MV2&&ENG_VIVE.ch<0&&ENG_VIVE.file.size&&ENG_VIVE.ok&&!ENG_VIVE.ko&&ENG_VIVE.r){engViveFile();return;} /* (MOTEURVIF2) puis la file croisée, un moteur par image */
  if(!ENG_VIVE.ok||ENG_VIVE.ko||ENG_VIVE.ch<0||!CHAUFFE_R.fait||SANS_CHAUFFE)return;
  if(!engViveCree())return;
  const i=ENG_VIVE.ch,N=ENGINE_TIERS.length;
  try{
    if(i>=N){const f=new THREE.Mesh(engVigFeuGeo,engVigFeuMat);engVigScene.add(f);engViveCompile();engVigScene.remove(f);ENG_VIVE.ch=-1;return;} /* dernier tour : la flamme */
    const g=ENG_PRET[i];ENG_VIVE.ch=i+1;
    if(!g)return;
    if(g.parent){engViveCompile();return;} /* il est déjà dans la scène (le moteur de la vignette) : la scène entière */
    engVigScene.add(g);engViveCompile();engVigScene.remove(g);
  }catch(e){ENG_VIVE.up=false;ENG_VIVE.ch=-1;}
}
function engViveCompile(){ /* (2026-12-10, LE FILM LIE LE RESTE) à froid, sous le serpent : les programmes du second contexte sont LANCÉS sans être lus (le même crochet de three que la liaison douce), la puce les lie pendant le film ; sinon comme avant */
  const r=ENG_VIVE.r;
  if(!GUI.on&&!(FROID.lance&&!FROID.fini)&&!ordiVif()){r.compile(engVigScene,engVigCam);return;} /* (2026-12-14, LE GUICHET DE LA PUCE) au téléphone : toujours lancés sans être lus, le guichet les lit quand la puce les rend */ /* (2026-12-14, l'ordinateur : ordiVif) cache chaud, sous le serpent : lancés sans être lus, comme à froid */
  const d=r.debug,v=d.checkShaderErrors,l9=r.__ccLier;d.checkShaderErrors=false;r.__ccLier=true;
  try{r.compile(engVigScene,engVigCam);}finally{r.__ccLier=l9;d.checkShaderErrors=v;}
}
function engHorsChamp(g,f){ /* `f` avec la pièce dans la scène du moteur, sans élagage (hors du champ, three n'enverrait rien), puis tout remis */
  const dedans=!!g.parent,fc=[];g.traverse(function(o){if(o.isMesh){fc.push(o,o.frustumCulled);o.frustumCulled=false;}});
  if(!dedans)engVigScene.add(g);
  try{f();}finally{if(!dedans)engVigScene.remove(g);for(let k=0;k<fc.length;k+=2)fc[k].frustumCulled=fc[k+1];}
}
function engViveEnvoie(g){ /* (MOTEURVIF2) la pièce dessinée par le SECOND renderer dans un tampon 1×1 : ses tampons y sont, la toile vive n'est pas touchée */
  if(!engVifSain(g))return; /* un tableau déjà jeté sans envoi vif : on n'y touche pas (le filet le prendra à la mort) */
  const r=ENG_VIVE.r;if(!ENG_VIVE.rtV)ENG_VIVE.rtV=new THREE.WebGLRenderTarget(1,1,{depthBuffer:true});
  const t0=r.getRenderTarget();
  engHorsChamp(g,function(){ENG_VIVE.up=true;try{r.setRenderTarget(ENG_VIVE.rtV);r.render(engVigScene,engVigCam);}finally{ENG_VIVE.up=false;r.setRenderTarget(t0);}});
}
function engVivePret(){ /* (lot 3) les programmes du second contexte sont-ils tous prêts au guichet ? Ceux qui ne le sont pas passent devant */
  let ok=true;try{const P=(ENG_VIVE.r&&ENG_VIVE.r.info.programs)||[];for(let i=0;i<P.length;i++)if(P[i].program&&!guichetPret(P[i].program)){ok=false;guichetDevant(P[i].program);}}catch(e){}return ok;}
function engViveFile(){
  if(GUI.on&&!engVivePret())return; /* (lot 3) pas d'envoi croisé tant que ses programmes se lient : le dessin serait sauté et l'envoi perdu */
  const it=ENG_VIVE.file.values().next();if(it.done)return;const g=it.value;ENG_VIVE.file.delete(g);
  let aV=false,aP=false;engAttrs(g,function(a){if(a.onUploadCallback!==engLibereCb||!a.array)return;if(a.__p&&!a.__v)aV=true;if(a.__v&&!a.__p)aP=true;});
  try{if(aV)engViveEnvoie(g);else if(aP)engHorsChamp(g,function(){engVigRendRT(engRT);}); /* le principal : comme les premières fois du menu (premMoteurUn) */
    ENG_VIVE.croises++;}catch(e){ENG_VIVE.err='file : '+((e&&e.message)||e);}
  if(aV&&aP)ENG_VIVE.file.add(g); /* les deux sens : l'autre à l'image suivante */
}
window.dbgMoteurVif=function(panne){ /* (banc) 'tue' : la chaîne de la pompe s'éteint SANS repasser `pompe` à faux (le moteur figé) · 'casse' : le prochain dessin lève une exception */
  if(panne==='tue')ENG_VIVE.gen++;
  if(panne==='casse'&&ENG_VIVE.r){const r=ENG_VIVE.r,r0=r.render;r.render=function(){r.render=r0;throw new Error('panne simulée');};}
  return {ok:ENG_VIVE.ok,ko:ENG_VIVE.ko,contexte:!!ENG_VIVE.r,posee:!!(ENG_VIVE.cv&&ENG_VIVE.cv.isConnected),images:ENG_VIVE.n,msMoy:ENG_VIVE.n?+(ENG_VIVE.ms/ENG_VIVE.n).toFixed(2):0,pompe:ENG_VIVE.pompe,chauffe:ENG_VIVE.ch,programmes:ENG_VIVE.r?(ENG_VIVE.r.info.programs||[]).length:0,
    tours:ENG_VIVE.tours,relance:ENG_VIVE.relance,arret:ENG_VIVE.pq,err:ENG_VIVE.err,dRaf:ENG_VIVE.dRaf,rot:engVigMesh?+engVigMesh.rotation.y.toFixed(3):null,
    mv2:MV2,envois:ENG_VIVE.envois,filet:ENG_VIVE.filet,libre:ENG_VIVE.libre,file:ENG_VIVE.file.size,croises:ENG_VIVE.croises,mem:(function(){const m={moteurs:0,attributs:0,jetes:0,envoisVif:0,envoisPrinc:0};try{for(const g of ENG_PRET){if(!g)continue;m.moteurs++;
      g.traverse(function(o){const q=o.isMesh&&o.geometry;if(!q||!q.userData||!q.userData.fin9)return;const L=[];for(const k in q.attributes)L.push(q.attributes[k]);if(q.index)L.push(q.index);
        L.forEach(function(a){m.attributs++;if(a.array===null)m.jetes++;if(a.__v)m.envoisVif++;if(a.__p)m.envoisPrinc++;});});}}catch(e){}return m;})()};};
const engVigScene=new THREE.Scene();
const engVigCam=new THREE.PerspectiveCamera(34,1.5,.1,80);
// ⚠ POSÉE ICI, PAS DANS LA BOUCLE : elle ne bouge jamais, et le cadrage automatique (engVigBuild) lit
// sa distance pour calculer l'échelle. Quand elle était réglée en fin de engVigRender, le TOUT PREMIER
// build tombait sur une caméra encore en (0,0,0) → champ nul → échelle 0 → vignette VIDE jusqu'au
// premier changement de palier. Le point visé est SOUS le moteur : il remonte dans le cadre, au-dessus
// de la légende (sinon la bande de texte du bas lui mange le carter).
engVigCam.position.set(0,1.05,4.05);engVigCam.lookAt(0,-.06,0);
/* (vague 2, H7) LA LUMIÈRE DU MOTEUR — à 1,15 d'ambiance + 1,55 de clé + ,9 de contre-jour, sans courbe de tons (la vignette ne passe
   pas par l'ACES), l'alu brûlait en « mousse rose surexposée » (gt1-06/07/12/17). Une clé franche, une ambiance d'ENCRE : le métal
   retrouve ses noirs, le chrome accroche un seul filet de lumière. (Cette scène n'a rien à voir avec celle du jeu.) */
engVigScene.add(new THREE.HemisphereLight(0xd8ecff,0x241c3e,.55));
{const k=new THREE.DirectionalLight(0xffffff,1.1);k.position.set(3.5,5,4.5);engVigScene.add(k);
 const r=new THREE.DirectionalLight(0x7fd8ff,.6);r.position.set(-4,1.5,-3);engVigScene.add(r);
 const b=new THREE.DirectionalLight(0xff7a3c,.55);b.position.set(-2,-3,-4);engVigScene.add(b);} // contre-jour braise : la silhouette se détache du fond sombre
/* (v5, 2026-09-28, Sacha : « jolie, avec de belles couleurs ») LE LISERÉ NÉON : une lumière de plus, posée UNE fois ici (jamais en course : le
   nombre de lumières d'une scène change ses programmes), éteinte au repos. La carte MOTEUR l'allume à la couleur néon du moteur : le métal
   accroche un filet de sa couleur sur la tranche, le moteur n'est plus un bloc cuivré terne au-dessus de la caisse. */
const engRim=new THREE.DirectionalLight(0xffffff,0);engRim.position.set(-4.2,1.2,2.4);engVigScene.add(engRim); // de trois-quarts avant-gauche : il teinte les faces qu'on VOIT
/* ⚠ LE « GRAIN » SUR LE MOTEUR (2026-11-03, Sacha : « il y a une sorte de grain bizarre sur les moteurs ») — `engRT` n'avait
   AUCUN anticrénelage : chaque petite facette du modèle bas-poly (le moteur, comme les voitures, est fait de plein de petits
   triangles plats) ressortait avec un bord en escalier une fois relu pixel à pixel et recopié dans le <canvas> 2D — vu en
   grand sur l'écran de mort, ça se lisait comme un bruit/grain plutôt que comme des facettes nettes.
   ⚠ PREMIER ESSAI RATÉ : `WebGLMultisampleRenderTarget` (comme `rt` plus haut dans le fichier) lisse bien les bords, mais
   `renderer.readRenderTargetPixels` — la relecture GPU→CPU de CETTE fonction, pas la lecture-texture de `rt` — lit un
   renderbuffer multi-échantillonné À VIDE sans passage par un `resolve` explicite (que Three.js r128 ne fait pas tout seul
   pour `readRenderTargetPixels`) : le moteur disparaissait complètement de l'écran de mort (testé, confirmé). On revient
   donc à un `WebGLRenderTarget` ordinaire, et l'anticrénelage se fait par SURÉCHANTILLONNAGE : le tampon rend volontairement
   plus grand que la taille d'affichage (voir `PAL.B.engRes` : jusqu'à 2× la taille de 2026-10-31), et le lissage bilinéaire
   du CSS (`object-fit:contain`) en retombant à la taille finale absorbe les bords en escalier. Coûte plus de pixels à
   produire — sans gravité : cette relecture ne tourne jamais pendant la course (voir plus haut, branche `fin||tel`). */
const engRT=new THREE.WebGLRenderTarget(ENG_RES_W,ENG_RES_H,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:true});
// le quad de recollage — caméra ortho en coordonnées NDC (-1..1), donc positionner = convertir un rect DOM
const engVigQuadScene=new THREE.Scene();
const engVigQuadCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const engVigQuadMat=new THREE.MeshBasicMaterial({map:engRT.texture,transparent:true,depthTest:false,depthWrite:false});
const engVigQuad=new THREE.Mesh(new THREE.PlaneGeometry(1,1),engVigQuadMat);
engVigQuad.frustumCulled=false;engVigQuad.renderOrder=1;engVigQuadScene.add(engVigQuad);
/* (vague 2, H6) LA CARTE MOTEUR DU TÉLÉPHONE, RECOLLÉE DANS L'IMAGE — elle faisait, 30 fois par seconde en pleine course : rendu 480×321,
   lecture GPU→CPU (asynchrone depuis la passe perf), copie JS de 616 Ko, `putImageData`, puis un <canvas> DOM filtré (contraste,
   saturation, deux ombres floues recalculées à chaque image). Désormais le moteur est rendu dans SON tampon (384×256, à peine plus que
   la taille où on le voit) et recollé par deux quads APRÈS le composer, à la place de `.ebScene` : un halo à la couleur du moteur (35 %), puis le
   moteur. Zéro lecture, zéro copie, zéro calque filtré ; mêmes programmes que le quad existant (MeshBasic + texture : chauffés au menu
   par `chauffeDivers`). Le tampon est PRÉMULTIPLIÉ (fond noir transparent, moteur opaque, flamme additive) : on le pose en ONE /
   ONE_MINUS_SRC_ALPHA. L'écran de mort, lui, garde la relecture — son moteur vit dans un écran DOM posé par-dessus l'image. */
const engRTc=new THREE.WebGLRenderTarget(384,256,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:true});
// ENG_QK : le quad DÉBORDE de sa scène (×1,6). Le cadrage du tampon garde 24 % d'air pour que la flamme dépasse (engVigBuild) : recollé
// à la taille exacte de `.ebScene`, le moteur n'en occupait qu'un tiers. L'air débordant est transparent — il passe sous les textes.
const ENG_Q={x:0,y:0,w:0,h:0,op:0},ENG_CC=new THREE.Color(),ENG_QK=1.6,ENG_TEINTE=new THREE.Color();
const engCarteMat=new THREE.MeshBasicMaterial({map:engRTc.texture,transparent:true,depthTest:false,depthWrite:false,
  blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor});
/* (2026-09-28, user : « le moteur doit apparaître au niveau de la voiture, au-dessus, et donner l'impression de rétrécir et de rentrer
   dans le capot ») LA LIGNE DU CAPOT : le moteur est une image recollée par-dessus la scène — il ne peut pas passer DERRIÈRE la tôle.
   Pendant la plongée, tout ce qui descend sous la ligne du capot à l'écran est effacé : le bas du moteur disparaît le premier, il
   s'ENFONCE. `uClipY` en pixels du tampon, depuis le bas (−1 = rien de coupé). Compilé au menu avec le reste de la carte. */
engCarteMat.userData.uClip={value:-1};
engCarteMat.onBeforeCompile=function(sh){sh.uniforms.uClipY=engCarteMat.userData.uClip;
  sh.fragmentShader='uniform float uClipY;\n'+sh.fragmentShader.replace('void main() {','void main() {\n\tif(gl_FragCoord.y<uClipY)discard;');};
engCarteMat.customProgramCacheKey=function(){return 'moteurCapot';};
const engCarteQuad=new THREE.Mesh(engVigQuad.geometry,engCarteMat);engCarteQuad.frustumCulled=false;engCarteQuad.renderOrder=1;engCarteQuad.visible=false;
const engHaloMat=new THREE.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,
  blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
  map:(function(){const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64);
    const t=new THREE.CanvasTexture(cv);t.premultiplyAlpha=true;return t;})()}); // prémultipliée à l'envoi : le halo se fond, il ne dessine pas de carré
const engHalo=new THREE.Mesh(engVigQuad.geometry,engHaloMat);engHalo.frustumCulled=false;engHalo.renderOrder=0;engHalo.visible=false;
/* (v4) LE DISQUE D'ENCRE : le halo coloré additif délavait le moteur sur les ciels clairs (vu en capture : un moteur gris-rose sur un
   ciel rose). Même texture, couleur NOIRE en mélange prémultiplié = elle ASSOMBRIT ce qui est dessous ; posé sur le halo de couleur,
   plus petit, il ne laisse de la couleur qu'un LISERÉ. Le moteur se lit sur n'importe quel fond. Même programme : rien à compiler. */
const engNoirMat=engHaloMat.clone();engNoirMat.color.setHex(0x000000);
const engNoir=new THREE.Mesh(engVigQuad.geometry,engNoirMat);engNoir.frustumCulled=false;engNoir.renderOrder=0;engNoir.visible=false;
engVigQuadScene.add(engHalo);engVigQuadScene.add(engNoir);engVigQuadScene.add(engCarteQuad);
function engVigRendRT(rt){ // le moteur dans SON tampon — fond NOIR transparent (le recollage prémultiplié l'exige), état du renderer restauré
  if(MV2){renderer.getClearColor(ENG_CC);const ca=renderer.getClearAlpha(); /* (MOTEURVIF2) une exception au dessin ne laisse plus le renderer principal sur le tampon du moteur, fond noir */
    try{renderer.setClearColor(0x000000,0);renderer.setRenderTarget(rt);renderer.clear();renderer.render(engVigScene,engVigCam);
      if(engVigVieux){jeteEngin(engVigVieux);engVigVieux=null;}}
    finally{renderer.setRenderTarget(null);renderer.setClearColor(ENG_CC,ca);}
    return;}
  renderer.getClearColor(ENG_CC);const ca=renderer.getClearAlpha();
  renderer.setClearColor(0x000000,0);renderer.setRenderTarget(rt);renderer.clear();renderer.render(engVigScene,engVigCam);
  if(engVigVieux){jeteEngin(engVigVieux);engVigVieux=null;} // (perf) le nouveau moteur est rendu : ses programmes sont pris, l'ancien peut partir
  renderer.setRenderTarget(null);renderer.setClearColor(ENG_CC,ca); // ⚠ restaure le framebuffer ET son viewport
}
function engQuadDraw(){ // chaque image (le framebuffer est redessiné à chaque image), à la place que engBigSuit a calculée
  const Q=ENG_Q;if(!(Q.op>.01&&Q.w>4))return;
  const W=VP.w||1,H=VP.h||1,cx=Q.x/W*2-1,cy=1-Q.y/H*2,hs=Q.w*.78;
  engCarteQuad.position.set(cx,cy,0);engCarteQuad.scale.set(Q.w/W*2,Q.h/H*2,1);
  engCarteMat.color.setHex(0xffffff).lerp(ENG_TEINTE.setHex(engBig.col||0xffd75e),.42).multiplyScalar(Q.op*(1+1.3*(Q.fl||0)));engCarteMat.opacity=Q.op; // (v4) l'ÉCLAT d'apparition : le moteur arrive blanc-chaud et retombe à sa couleur — (v5) le métal prend la teinte NÉON du palier (il sortait blanc rosé sur tous les ciels)
  engHalo.position.set(cx,cy,0);engHalo.scale.set(hs*1.18/W*2,hs*1.18/H*2,1);
  engHaloMat.color.setHex(engBig.col||0xffd75e).multiplyScalar(.9*Q.op);engHaloMat.opacity=.8*Q.op; // (v5) le halo néon, plus franc
  engNoir.position.set(cx,cy,0);engNoir.scale.set(hs*.7/W*2,hs*.7/H*2,1);engNoirMat.opacity=.5*Q.op*(engBig.plonge?0:1); // l'encre s'efface dès la plongée : dans le capot, pas de disque — (v5) plus petite : il reste un anneau de couleur
  engVigQuad.visible=false;engCarteQuad.visible=engHalo.visible=engNoir.visible=true;
  const ac=renderer.autoClear;renderer.autoClear=false;renderer.render(engVigQuadScene,engVigQuadCam);renderer.autoClear=ac;
  engVigQuad.visible=true;engCarteQuad.visible=engHalo.visible=engNoir.visible=false;
}
let engVigMesh=null,engVigTierShown=-1,engVigSpin=0,engVigForce=null; // engVigForce : palier imposé par la console (visuel pur)
// LA VIE DU MOTEUR : horloge du battement, chaleur lissée, matériaux qui rougissent, flamme.
let engVigT=0,engVigHeat=0,engVigBaseY=0,engVigMats=[],engVigFeu=null,engVigFeuBase=1;
// le cône de flamme, construit UNE fois et re-parenté à chaque palier (pas une allocation par build).
// Base à l'origine et pointe vers l'arrière : le scale.y le fait pousser vers l'extérieur au lieu
// de l'étirer depuis son centre (sinon il rentre dans le bloc à chaque battement).
// ⚠ la géométrie reste alignée sur +Y (base à l'origine) et c'est le MESH qu'on tourne : ainsi
// `scale.y` étire toujours la flamme dans sa longueur. Tourner la géométrie aurait déplacé l'axe
// et l'animation aurait gonflé la flamme en largeur au lieu de l'allonger.
const engVigFeuGeo=(function(){const g=new THREE.ConeGeometry(.19,.72,14,1,true); // (partagée : voir jeteEngin)
  g.translate(0,.36,0);return g;})();
// ⚠ `depthTest` RESTE ACTIF. Le couper faisait dessiner la flamme PAR-DESSUS le bloc : un cône
// jaune collé sur la face avant, effet autocollant. La bonne réponse n'était pas de tricher sur
// la profondeur mais de LAISSER DE LA PLACE : le cadrage automatique remplit désormais 76 % du
// cadre au lieu de 92 %, et la flamme, couchée en biais vers l'arrière-gauche, dépasse de la
// silhouette pour de vrai.
// ⚠ ET SURTOUT : une TEXTURE le long de la flamme. Un cône en couleur pleine, même en additif,
// garde une silhouette nette — ça lit « cône en carton », pas « feu ». Le dégradé éteint la pointe
// et blanchit le cœur près de la tuyère : la forme se dissout dans l'air, ce que fait une flamme.
const engVigFeuTex=(function(){
  const cv=document.createElement('canvas');cv.width=8;cv.height=64;
  const c=cv.getContext('2d'),g=c.createLinearGradient(0,64,0,0); // v=0 en bas = la sortie
  // ⚠ PAS DE BLANC PUR au cœur : en additif sur un ciel clair, le blanc écrase tout et la flamme
  // ressort GRISE. On reste dans l'ambre — c'est la superposition qui fera le point chaud.
  g.addColorStop(0,'rgba(255,232,176,.88)');
  g.addColorStop(.20,'rgba(255,176,72,.62)');
  g.addColorStop(.58,'rgba(255,104,26,.26)');
  g.addColorStop(1,'rgba(255,70,16,0)');     // la pointe se perd dans l'air
  c.fillStyle=g;c.fillRect(0,0,8,64);
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t;
})();
const engVigFeuMat=new THREE.MeshBasicMaterial({map:engVigFeuTex,color:0xffa855,transparent:true,opacity:0,
  blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
function engVigTier(){return engVigForce!=null?engVigForce:engTier;}
let engVigVieux=null;
function jeteEngin(m){if(m&&m.userData.garde)return;m.traverse(o=>{if(o.isMesh){if(o.geometry&&!(o.geometry.userData&&o.geometry.userData.partage))o.geometry.dispose();if(o.material)o.material.dispose();}});} /* un moteur GARDÉ (ENG_PRET) ne part jamais */
/* ===== LES MOTEURS GARDÉS (2026-10-31, Léo : « le jeu lag encore un peu sur mobile, des cuts audio et visuels ») =====
   MESURÉ (banc iPhone simulé ×4, course de 25 s, pilote auto) : la pire image de course (90 à 185 ms) était la MONTÉE DE PALIER — `engVigBuild` fabriquait
   le moteur de la carte « NOUVEAU MOTEUR » en pleine course : `mkEngine` coûte 20 à 75 ms ×4 selon le palier (les thèmes du 26/10 : 1 190 ms pour les 30),
   588 ms en 25 s, d'un bloc à chaque montée. Or la chauffe du menu (`engChauffe1`) fabrique DÉJÀ les 30, une par image, pour compiler leurs programmes…
   puis jetait tout. Elle les garde désormais (`ENG_PRET[i]`), et la vignette les reprend tels quels : plus aucune fabrication en course (une montée
   avant la fin de la chauffe fabrique le sien, comme avant, et le garde). Mémoire : ~39 Mo de géométrie pour les 30 (les tôles d'une voiture en font
   autant). Même image : la pièce est remise à zéro (échelle, place, rotation) avant le cadrage. `?moteurs=jetes` = comme avant. */
const ENG_PRET=[],ENG_GARDER=!/[?&]moteurs=jetes\b/.test(location.search);
/* (2026-10-31, 2e tour) …ET SA BOÎTE DE CADRAGE. MESURÉ (tour de toutes les maps, ×4) : la 1re montée à chaque palier calculait encore la boîte du moteur
   (setFromObject → computeBoundingBox sur toute sa géométrie : ~45 ms ×4). La chauffe la calcule à l'image qui SUIT la fabrication (ENG_BB : la file). */
const ENG_BB=[];
/* LES MOTEURS LÉGERS (2026-11-13, ios-aide : la mémoire du téléphone). MESURÉ (banc mémoire WebKit, outils/banc-memoire) : les 30 moteurs gardés tiennent ~40 Mo
   de tableaux JavaScript (bloc30 21 Mo, orig10 18 Mo), en double de leur copie à la puce dès qu'ils ont été dessinés une fois (chauffe des premières fois,
   carte « NOUVEAU MOTEUR »). Leurs géométries FUSIONNÉES (fin9 : propres à la pièce, jamais partagées ni relues) jettent leur copie JavaScript à l'envoi
   (memLibere : boîtes calculées avant, ENG_BB les lit). Une pièce jamais dessinée garde la sienne. Téléphone (ALLEGE). `?sans=moteursleger` = comme avant. */
function engLeger(g){if(!ALLEGE||/[?&]sans=moteursleger\b/.test(location.search))return g;
  g.traverse(function(o){const q=o.isMesh&&o.geometry;if(q&&q.userData&&q.userData.fin9&&!q.userData.partage){memLibere(q);
    if(MV2){for(const k in q.attributes){const a=q.attributes[k];if(a&&a.onUploadCallback===memLibereCb){a.onUploadCallback=engLibereCb;a.__g9=g;}}if(q.index&&q.index.onUploadCallback===memLibereCb){q.index.onUploadCallback=engLibereCb;q.index.__g9=g;}}}}); /* (MOTEURVIF2) jetée quand LES DEUX renderers l'ont envoyée */
  return g;}
function engPret(i){
  if(!ENG_GARDER)return mkEngine(i);
  let g=ENG_PRET[i];
  if(!g){g=ENG_PRET[i]=engLeger(mkEngine(i));g.userData.garde=true;}
  g.scale.setScalar(1);g.position.set(0,0,0);g.rotation.set(0,0,0);
  return g;}
/* ===== LE MOTEUR D'APRÈS SE FABRIQUE SOUS LE VOILE DU DÉPART (25/12/2026) =====
   MESURÉ (JOUER tapé dès que le menu paraît, donc avant que la chauffe ait gardé les moteurs) : à la 1re montée de palier, vers la 10e seconde de course, `engVigBuild`
   fabriquait le moteur et ses matières d'un bloc — 67 ms sur ce Mac et 67 Mo jetés, deux à quatre images perdues au téléphone en plein pilotage. Le palier
   suivant, celui du moment (l'écran PERDU le montre : 53 ms à son ouverture) et les deux d'après se fabriquent donc dans la première demi-seconde, un à la fois.
   Mêmes pièces, gardées comme celles de la chauffe (ENG_PRET) : déjà là, rien à faire. `?sans=engavance` = comme avant · dbgEngAvance() */
const ENG_AV={on:!/[?&]sans=([^&]*,)?engavance(,|&|$)/.test(location.search),n:0,ms:0,tour:0};
function engAvance1(i){ if(i<0||i>=ENGINE_TIERS.length||ENG_PRET[i])return;const t0=performance.now();
  try{const g=engPret(i);if(!g.userData.bb&&!g.parent)g.userData.bb=new THREE.Box3().setFromObject(g);ENG_AV.n++;ENG_AV.ms=Math.round(performance.now()-t0);}catch(e){console.warn('engAvance',e);}}
/* (25/12/2026, MESURÉ sur l'iPhone 13 Pro) le palier suivant se fabriquait DANS l'appel du départ : ce premier instant passait de 107-119 ms à 161-168. Tout attend maintenant que le départ soit rendu, et chaque
   pièce a son propre battement d'écran, un sur quatre (le jeu dessine un battement sur deux) : les quatre moteurs en un quart de seconde, puis les petits dessins de la CLÉ un par un (lotSpritesPas, economie/coffres.js). */
function engAvance(){ if(!ENG_AV.on||!ENG_GARDER)return;const t=engVigTier()|0,L=[t+1,t,t+2,t+3],tour=++ENG_AV.tour;let n=0;
  const pas=function(){ if(tour!==ENG_AV.tour)return; /* une autre partie est partie entre-temps : sa liste à elle suffit */
    if(++n%4===0){try{if(L.length)engAvance1(L.shift());else if(!lotSpritesPas())return;}catch(e){return;}}
    requestAnimationFrame(pas);};
  requestAnimationFrame(pas);}
window.dbgEngAvance=function(){return {on:ENG_AV.on,faits:ENG_AV.n,msDernier:ENG_AV.ms,gardes:ENG_PRET.filter(Boolean).length};};
/* LES SHADERS DES MOTEURS SE PRÉPARENT AU MENU (2026-09-26, passe perf, lot 4). MESURÉ : la 1re montée de moteur d'une session
   figeait l'image 180 ms EN PLEINE COURSE (5 shaders compilés pour la scène du moteur — ses 4 lumières font des programmes à part), la
   2e encore 70 ms. Au menu et à l'écran de mort, on construit donc chaque palier HORS écran, une pièce par image, on compile, et on garde
   EN VIE la première matière de chaque programme (`ENG_GARDE`) : tant qu'elle vit, three ne détruit pas le programme, et le vrai moteur
   le retrouve tout prêt. Tout le reste de la pièce est libéré aussitôt. Coût : quelques programmes gardés (quelques Ko). */
/* L'ATELIER SE PRÉPARE D'ABORD (2026-09-28, chasse aux gels) — c'est lui que JOUER montre dans la seconde. MESURÉ avant : 36 programmes
   compilés APRÈS le tap (l'atelier bâti et compilé à sa 1re image, sous un autre éclairage, plus le studio photo), ~1,1 s de gel sur PC.
   Désormais, au menu, AVANT tout le reste et une étape par image : (1) l'atelier est BÂTI, caché — dès que la police pixel est prête (son
   néon « CASH CAR » est peint avec ; en attendant, la chauffe continue ailleurs) ; (2) il est compilé SEUL, sous le MÊME éclairage que le
   garage (voir atelierLampes), puis dessiné une fois hors écran (états de pipeline de la puce) — `chauffeRendu([GAR.root])`. Un joueur
   plus rapide que la chauffe ne casse rien : openGarage bâtit ce qui manque et la 1re image compile ce qui reste, comme avant. */
function atelierChauffe(){ // vrai si elle a travaillé à cette image (la chauffe s'arrête là pour cette image)
  if(GAR.batG){try{buildGarageRoom();}catch(e){console.warn('atelier',e);GAR.batG=null;}return true;} /* (2026-12-15, lot B) une construction en tranches restée en plan (le chargement vidé avant sa fin) : finie ici — voir garage-salle.js */
  if(GAR.chaud||garageOn){if(garageOn&&GAR.root)GAR.chaud=true;return false;} /* (2026-11-01) l'atelier déjà montré (JOUER avant la fin de la chauffe) : ses programmes sont nés — MESURÉ ×4 : sans ça, il était redessiné hors écran à l'écran de fin, 330 ms figées */
  if(!GAR.root){const f=document.fonts;atelierChauffe.n=(atelierChauffe.n|0)+1;
    if(f&&f.check&&atelierChauffe.n<150&&!f.check('26px "Press Start 2P"')){if(atelierChauffe.n===1&&f.load)f.load('26px "Press Start 2P"').catch(function(){});return false;} // 2,5 s au plus
    try{buildGarageRoom();}catch(e){console.warn('atelier',e);GAR.chaud=true;}
    return true;}
  let q9=[GAR.root];try{q9=q9.concat(burnPools());}catch(e){} // (2026-10-08) les réservoirs du burn-out (la fumée en pixels…) compilés avec l'atelier : rien au 1er burn-out
  CHAUFFE_R.saute=0;chauffeRendu(q9);if(!CHAUFFE_R.saute||atelierChauffe.rejoue)GAR.chaud=true;else if(froidLanceur()){GAR.chaud=true;FROID.R.push('atelier');}else atelierChauffe.rejoue=1;return true; /* (LE FILM LIE LE RESTE) à froid : le 2e dessin attend la fin de la liaison, au menu (froidRejoue) */ /* (LA LIAISON EN ARRIÈRE-PLAN) pas tout lié : redessiné une fois, lié */
}
/* UNE ÉTAPE DE CHAUFFE EST UN CHARGEMENT, PAS UNE LENTEUR (2026-09-28, chasse aux gels). Sur iPhone chaque étape (un moteur compilé, une
   fournée de programmes) dure 30 à 250 ms : une trentaine d'images d'affilée au menu, passé les 3,5 s de grâce du chargement, et la
   qualité auto y lisait une puce à genoux — elle pouvait descendre d'un cran AU MENU, et la course partait moins nette. Chaque étape qui
   travaille repousse donc la grâce, comme une construction de niveau (`loop._rebuildT`, lu par la qualité auto). */
function chauffeGrace(){loop._rebuildT=performance.now();}
/* ===== LA LIAISON EN ARRIÈRE-PLAN (2026-10-27, Léo : « le jeu ne doit plus du tout bugger » — la boîte noire : au lancement, le menu figé ~30 s, une image toutes les 2 à 5 s) =====
   MESURÉ sur l'iPhone 15 de Léo (appli par câble, relevé local) : au PREMIER lancement après une mise à jour, Metal n'a aucun programme en cache et chaque
   programme WebGL coûte ~110 ms de LIAISON (contre ~5 ms quand il est en cache). three.js lie un programme puis lit aussitôt son état et ses uniformes :
   le fil principal attend, programme après programme. La 1re image du jeu (103 programmes) figeait l'intro 13,2 s ; la chauffe du menu (une étape par
   image) en figeait ensuite 0,2 à 1,5 s par étape. Safari offre KHR_parallel_shader_compile (MESURÉ : 12 programmes lancés en 2 ms, l'état relu sans
   attente) : les programmes se lient À CÔTÉ, ensemble, pendant que le jeu continue.
   · `compileDoux(scène, caméra)` : renderer.compile SANS attendre — three crée et lie les programmes, ne lit ni leur état ni leurs uniformes (`__ccLier`,
     retouche de vendor/three.min.js : getProgram rend le programme sans `uniformsList`, que le 1er dessin lit) ; `LIER.att` : les programmes en cours.
   · `lierPret()` : vrai quand ils sont tous liés (lu sans attendre, COMPLETION_STATUS_KHR) ; un programme raté est dit dans la console, comme avant.
   · LA 1re IMAGE (`lierDemarrage`, en tête de `loop`) : la scène du menu et les passes de l'image (bloom, ACES) sont lancées d'un coup, et le jeu ne
     dessine rien tant qu'elles se lient (l'intro couvre l'écran) — 20 s au plus.
   · LA CHAUFFE (`engChauffe`) : ses `renderer.compile` sont doux ; l'étape suivante attend que les programmes de la précédente soient liés, le menu tourne ;
     `chauffeRendu` lance d'abord ses programmes ensemble (ils se lient en parallèle) puis dessine.
   Sans l'extension (vieux Safari, Chrome bureau qui l'a aussi), rien ne change. `?lier=0` : tout comme avant. `dbgLier()` : l'état. */
const LIER={attR:[0,0,0],X:null,T:false,bar:null,barT:0,barOk:0,mes:0,mesT:0,mesN:0,cMin:120,c:160,tTete:0,tLance:0,blocMax:0,init:false,caches:0,passes:0,cam:null,hors:[],doux:false,att:[],vus:new WeakSet(),dem:0,t0:0,n:0,lies:0,rates:0,msDem:0,compile0:null};
/* ===== LE GARDE DE COURSE (2026-11-10, Sacha : « un joueur neuf, cache de shaders vide, ne subit aucun gel de plus de 120 ms en course, premier portail compris ») =====
   MESURÉ (banc pilote.cjs + sonde-gels.js, joueur neuf, cache de shaders vide, vraie puce) : en course, une matière dessinée pour la 1re fois fait naître son programme DANS le dessin ;
   three le lie puis lit aussitôt son état (getProgramInfoLog, getProgramParameter) et le fil ATTEND la puce : 132 à 501 ms figées (6 programmes à 51 s de course, 4 au 1er portail vers
   la grotte, alors que la liaison d'avance du pré-bâti avait tourné). La liaison douce n'existait que hors course, et seulement avec KHR_parallel_shader_compile.
   Désormais, EN COURSE, pour la scène du jeu (`lierCourseRendu`) :
   · un programme neuf est LANCÉ sans être lu (comme compileDoux) et son objet n'est PAS dessiné tant qu'il n'est pas lié (`lierAttend`, retouche de vendor/three.min.js : setProgram rend
     null, renderBufferDirect saute l'objet) : il apparaît quelques images plus tard au lieu de figer l'écran ;
   · les naissances sont ÉTALÉES (`lierBudget`) : 3 programmes par image avec la liaison parallèle, 1 sans (fabriquer un programme coûte aussi du JS) ;
   · `renderer.compile` en course est toujours doux (les `…ChauffeNiveau` des maps au départ d'un niveau).
   SANS KHR_parallel_shader_compile (`LIER.T`, vieux Safari / WebView ; `?lier=t` l'impose pour le banc) : on ne peut pas demander « est-il lié ? » sans attendre, et toute question
   attend TOUT ce qui est lancé (MESURÉ, extension cachée, 1er essai à délai fixe : 10 programmes lancés à la suite, la 1re lecture a attendu 689 ms). Donc UN SEUL programme en vol
   (`lierBudget`), et sa fin est guettée par une BARRIÈRE (`fenceSync`, lue par `clientWaitSync` à délai nul : jamais d'attente — WebGL 2) ; la barrière passée, `LIER.c` ms de marge puis
   la lecture, chronométrée : elle a attendu → la marge monte ; immédiate → elle descend. MESURÉ (2e essai) : la barrière passe dès que la puce a REÇU le programme, pas quand il est lié
   (551 ms d'attente encore). La marge est donc ÉTALONNÉE : au menu, sans l'extension, les liaisons sont synchrones — `lierEtalon` y mesure ce que coûte UN programme sur cet appareil
   (`LIER.mes`), et la marge de course ne descend jamais sous 1,3 fois cette durée (120 ms au moins, 900 au plus). La liaison d'avance du pré-bâti
   (prebLie) tourne aussi dans ce mode. Un navigateur qui lie DANS linkProgram (sans processus de puce) attend à chaque lancement : là, on ne peut qu'étaler (un par un).
   Hors course rien ne change. `?garde=0` : la course comme avant. `dbgLier().garde` : l'état. */
const LIERC={on:!/[?&]garde=0\b/.test(location.search),libre:false,enC:false,tImg:0,tQ:0,bud:0,nes:0,sautes:0,refus:0,refusC:0,images:0};
function lierAttend(p){ /* (three, setProgram) faux : ce programme n'est pas encore lié, l'objet n'est pas dessiné cette image */
  if(p.__ccAtt===1){LIERC.sautes++;if(GUI.on&&p.program)guichetDevant(p.program);return false;} /* (lot 3) un dessin l'attend : il passe en tête du guichet, au rang 0 */
  if(!LIER.vus.has(p)){LIER.vus.add(p);LIER.att.push(p);LIER.n++;p.__ccAtt=1;p.__ccT=LIER.tLance=performance.now();LIERC.nes++;if(!GUI.on)tgAct(TGK.lance,1);return false;} /* né dans ce dessin : lancé, pas lu */
  if(GUI.on&&lierGuichetAttend(p))return false; /* (2026-12-14, LE GUICHET DE LA PUCE) connu de la liaison, mais la puce ne l'a pas encore rendu : pas dessiné cette fois */
  p.__ccPret=true;return true;}
function lierGuichetAttend(p){ /* (2026-12-14, LE GUICHET DE LA PUCE, rendu/guichet-puce.js) vrai : ce programme n'est pas prêt au guichet (ni lié, ni lu) — il rejoint les attendus, son objet n'est pas dessiné */
  if(!p.program||guichetPret(p.program))return false;
  if(LIER.att.indexOf(p)<0)LIER.att.push(p);p.__ccAtt=1;LIERC.sautes++;guichetDevant(p.program);return true;} /* (lot 3) ce qu'un dessin attend passe en tête du guichet (et sort du fond) */
function lierImage(){ /* une fois par IMAGE du jeu (QLR.t0 : le début de l'image, posé par loop) : le budget de naissances est remis, les liaisons en cours sont suivies */
  const t0=(typeof QLR!=='undefined'&&QLR.t0)||0,now=performance.now();
  if(t0?t0===LIERC.tImg:now-LIERC.tImg<8)return;
  LIERC.tImg=t0||now;LIERC.images++;LIERC.bud=LIER.X?3:1;
  if(LIER.att.length&&(GUI.on||!LIER.X||(now-LIER.tLance>400&&now-LIERC.tQ>100))){LIERC.tQ=now;lierPret();}} /* (2026-12-14, LE GUICHET DE LA PUCE) au téléphone lierPret ne demande plus rien à la puce : lu à chaque image */ /* avec l'extension, la question n'est posée que 0,4 s après le dernier lancement (posée tout de suite, elle attend la file de la puce) */
function lierBudget(cle){ /* (three, initMaterial) faux : assez de programmes neufs pour cette image — une clé déjà connue (le programme existe, une autre matière l'a fait naître) ne compte pas */
  if(LIERC.libre)return true; /* (25/12/2026, moteur/monde-pret.js) sous le voile, rien ne se dessine : tout ce que le monde neuf montre naît */
  if(cle!==undefined){const P=renderer.info.programs||[];for(let i=0;i<P.length;i++)if(P[i].cacheKey===cle)return true;}
  if(LIERC.bud>0&&(LIER.X||!LIER.att.length)){LIERC.bud--;return true;}LIERC.refus++;return false;} /* sans l'extension : jamais deux programmes en vol */
/* les scènes gardées en course : celle du jeu, et la VIGNETTE DU MOTEUR (carte NOUVEAU MOTEUR, dessinée en course à chaque palier gagné — MESURÉ, pile d'appel à l'appui :
   engVigRender → engVigRendRT → renderer.render liait 6 programmes d'un coup, 400 ms figées, quand le joueur a tapé JOUER avant la fin de la chauffe des moteurs). Les autres dessins
   (passes de l'image, photos prises une seule fois) restent comme avant : une photo unique ne doit pas manquer d'objets. */
function lierEtalon(f,a,b){ /* (LIER.T, hors course) un dessin ou un compile synchrone : s'il a fait naître des programmes, sa durée par programme étalonne la marge de course */
  const n0=(renderer.info.programs||[]).length,t0=performance.now();
  try{return f.call(renderer,a,b);}finally{const n=(renderer.info.programs||[]).length-n0;
    if(n>0){LIER.mesT+=performance.now()-t0;LIER.mesN+=n;LIER.mes=LIER.mesT/LIER.mesN;LIER.cMin=Math.min(900,Math.max(120,LIER.mes*1.3));LIER.c=Math.max(LIER.cMin,Math.min(LIER.c,LIER.cMin*1.5));}}} /* la MOYENNE (durée cumulée / programmes nés) : un dessin isolé très long ne la sature pas */
function lierGardee(sc){return sc===scene||sc===engVigScene||sc===engVigQuadScene||(GUI.on&&!!sc&&sc.__ccDoux===1);} /* (2026-12-14, LE GUICHET DE LA PUCE) `sc.__ccDoux=1` : une scène redessinée à chaque image (le vent) — au téléphone, son programme neuf est lancé sans être lu, elle paraît quand il est prêt */
function lierCourseRendu(r,sc,cam){
  const now=performance.now();
  if(!LIERC.enC){LIERC.enC=true;const P=renderer.info.programs||[];for(let i=0;i<P.length;i++)if(!LIER.vus.has(P[i])){LIER.vus.add(P[i]);LIER.hors.push(P[i]);}} /* l'entrée en course : ce qui existe déjà a été lié et lu hors course */
  lierImage();
  const d=renderer.debug,v=d.checkShaderErrors,r9=GUI.rang,l9=renderer.__ccLier,a9=renderer.__ccAttend,b9=renderer.__ccBudget;d.checkShaderErrors=false;renderer.__ccLier=true;renderer.__ccAttend=lierAttend;renderer.__ccBudget=lierBudget;GUI.rang=0; /* (lot 3) né dans un dessin : rang 0 */
  try{return r.call(renderer,sc,cam);}finally{renderer.__ccLier=l9;d.checkShaderErrors=v;renderer.__ccAttend=a9;renderer.__ccBudget=b9;GUI.rang=r9;}} /* (lot 3) les drapeaux RENDUS à leur valeur d'avant (un dessin imbriqué dans un dessin doux ne l'éteint plus) */
function lierInit(){
  if(LIER.init)return;LIER.init=true;
  if(/[?&]lier=0\b/.test(location.search)){LIERC.on=false;return;}
  try{LIER.X=/[?&]lier=t\b/.test(location.search)?null:renderer.getContext().getExtension('KHR_parallel_shader_compile');}catch(e){LIER.X=null;}
  if(!LIER.X){ /* (2026-11-10) sans l'extension : le garde de course seul (LIER.T), hors course tout comme avant */
    if(!LIERC.on)return;
    LIER.T=true;LIER.compile0=renderer.compile;
    renderer.compile=function(s,c){if(started&&!gameOver)return compileDoux(s,c);return lierEtalon(LIER.compile0,s,c);};
    const r1=renderer.render;renderer.render=function(sc,cam){if(started&&!gameOver){if(lierGardee(sc))return lierCourseRendu(r1,sc,cam);return r1.call(renderer,sc,cam);}LIERC.enC=false;return lierEtalon(r1,sc,cam);};
    return;}
  LIER.compile0=renderer.compile;
  renderer.compile=function(s,c){if(LIER.doux||!started||gameOver||LIERC.on)return compileDoux(s,c);return LIER.compile0.call(renderer,s,c);};
  const r0=renderer.render; /* hors course, une scène dessinée attend la liaison de ses programmes neufs sans figer (voir lierScene) — ni en course, ni pour un carré de passe (pas une scène) */
  renderer.render=function(sc,cam){if(started&&!gameOver){if(LIERC.on&&lierGardee(sc))return lierCourseRendu(r0,sc,cam);return r0.call(renderer,sc,cam);}LIERC.enC=false; /* (2026-11-10) en course : le garde (voir LIERC) */
    if((LIER.dem!==2&&!froidLanceur()&&!FD.passe)||!sc||!sc.isScene)return r0.call(renderer,sc,cam); /* (2026-12-10) à froid, la chauffe dessine déjà pendant que la 1re image se lie : même garde */ /* (2026-12-13, LE FILM DESSINE LE RESTE) FD.passe : les dessins du film aussi */
    let o9=null;if(VITE.oeil&&sc===scene)try{o9=oeilFerme(cam);}catch(e){} /* (26/12/2026, moteur/oeil-menu.js) l'écran titre ne réclame pas ce qu'il ne montre pas */
    LIER.cam=cam;let H=null;try{if(!(PAQ.on&&sc===scene))H=lierScene(sc);else lierPret();}catch(e){}try{return (GUI.on&&lierGardee(sc))|| /* (2026-12-14, LES PAQUETS) la scène du jeu, au téléphone : plus de lierScene (elle cachait tout le VISIBLE qui se lie, hors champ compris, et le compilait) — le dessin doux (froidRendu) saute ce qui n'est pas prêt, objet par objet, et ne fait passer devant que ce qui est DESSINÉ */(FROID.on&&!FROID.fini&&(lierGardee(sc)||(FD.budget&&sc.__ccFD===1)))?froidRendu(r0,sc,cam):r0.call(renderer,sc,cam);}finally{lierMenuFin(H);if(o9)oeilRouvre(o9);}};} /* (2026-12-14, LE GUICHET DE LA PUCE) au téléphone, le dessin d'une scène gardée ne lit plus jamais un programme né dans ce dessin (les ombres) : lancé, dessiné quand il est prêt */ /* (LE FILM LIE LE RESTE) à froid, un programme né DANS le dessin (les matières de profondeur des ombres) est lancé sans être lu : voir froidRendu */ /* hors course, tout renderer.compile est doux (nuages, orbite, fruits…) ; en course, comme avant */
function compileDoux(s,c){if(!GUI.dem){GUI.dem='compile';try{return compileDoux(s,c);}finally{GUI.dem='';}} /* (2026-12-15, lot C) un compile sans nom : compté « compile » (voir guichetPour, rendu/guichet-puce.js) */
  lierInit();if(!LIER.X&&!(LIER.T&&started&&!gameOver)){(LIER.compile0||renderer.compile).call(renderer,s,c);return;}
  const P0=renderer.info.programs||[];
  for(let i=0;i<P0.length;i++){const p=P0[i];if(!LIER.vus.has(p)){LIER.vus.add(p);LIER.hors.push(p);}} /* liés en attendant, hors d'ici (relevé : dbgLier().attendus) */
  const d=renderer.debug,v=d.checkShaderErrors,l9=renderer.__ccLier,b9=renderer.__ccBudget;d.checkShaderErrors=false;renderer.__ccLier=true;
  /* (2026-11-10, LE GARDE DE COURSE) en course, FABRIQUER les programmes coûte aussi (MESURÉ : 19 programmes nés dans un seul compile au 1er portail vers la jade, une image de ~0,5 s sans
     aucune attente de la puce) : le compile partage le budget du dessin (3 naissances par image, lierBudget), le reste naît au dessin des images suivantes — rien n'est perdu, tout est étalé */
  const lim=LIERC.on&&started&&!gameOver;if(lim){lierImage();renderer.__ccBudget=function(cle){if(lierBudget(cle))return true;LIERC.refusC++;return false;};}
  try{LIER.compile0.call(renderer,s,c);}finally{renderer.__ccLier=l9;d.checkShaderErrors=v;if(lim)renderer.__ccBudget=b9;} /* (lot 3) rendus à leur valeur d'avant : un compile lancé PENDANT un dessin doux (un onBeforeRender) éteignait le doux pour la fin de ce dessin, et three relisait de force (MESURÉ au banc du Survivant) */
  const P=renderer.info.programs||[];
  const t9=performance.now();let tg9=0;
  for(let i=0;i<P.length;i++){const p=P[i];if(!LIER.vus.has(p)){LIER.vus.add(p);LIER.att.push(p);LIER.n++;p.__ccAtt=1;p.__ccT=LIER.tLance=t9;tg9++;}}
  if(tg9&&!GUI.on)tgAct(TGK.lance,tg9);} /* (2026-12-13, le témoin des gels) — (2026-12-14) avec le guichet, c'est lui qui note chaque envoi */
function lierPret(){ /* (2026-12-13, le témoin des gels) la question à la puce chronométrée : ms passés, programmes liés */
  if(!LIER.att.length)return true;
  const n0=LIER.lies,t0=performance.now(),r=lierPret0(),d=performance.now()-t0;if(LIER.lies>n0||d>2)tgAct(TGK.lue,d,LIER.lies-n0);return r;}
function lierPretRang(k){ /* (2026-12-14, LES PAQUETS) vrai : plus rien n'est attendu aux rangs 0 à k (le film n'attend que le rang 0, le JOUER les rangs 0 et 1) — hors des paquets tout est au rang 0 */
  if(lierPret())return true;if(!GUI.on)return false;let n=0;for(let i=0;i<=k;i++)n+=LIER.attR[i];return n===0;}
function lierPret0(){
  if(!LIER.att.length)return true;
  if(GUI.on){ /* (2026-12-14, LE GUICHET DE LA PUCE) le résultat GARDÉ du guichet : plus aucune question à la puce d'ici (elle attendait la file entière, voir rendu/guichet-puce.js) */
    const R=[],N=LIER.attR;N[0]=N[1]=N[2]=0;for(const p of LIER.att){if(!p.program){p.__ccAtt=0;continue;}if(!guichetPret(p.program)){R.push(p);N[guichetRang(p.program)]++;continue;}LIER.lies++;p.__ccAtt=0;}
    LIER.att=R;return !R.length;} /* (lot 3) LIER.attR : les attendus par rang (0 l'écran, 1 la course, 2 le reste) — voir lierPretRang */
  if(!LIER.X){ /* (2026-11-10, LIER.T) sans l'extension : UN programme par appel, le plus ancien, une fois son délai passé — la lecture est chronométrée, le délai suit (voir LIERC) */
    const p=LIER.att[0],g1=renderer.getContext();
    if(!p.program){LIER.att.shift();p.__ccAtt=0;return !LIER.att.length;}
    const n1=performance.now();let ref=Math.max(p.__ccT||0,LIER.tTete);
    if(g1.fenceSync){ /* la barrière : posée au 1er passage (donc APRÈS le lancement), lue sans attendre ; 8 s sans nouvelle, on lit quand même */
      if(!LIER.bar){try{LIER.bar=g1.fenceSync(g1.SYNC_GPU_COMMANDS_COMPLETE,0);}catch(e){LIER.bar=null;}LIER.barT=n1;LIER.barOk=0;if(LIER.bar)return false;}
      if(LIER.bar&&!LIER.barOk){let st=g1.WAIT_FAILED;try{st=g1.clientWaitSync(LIER.bar,0,0);}catch(e){}
        if(st===g1.TIMEOUT_EXPIRED&&n1-LIER.barT<8000)return false;LIER.barOk=n1;}
      if(LIER.bar)ref=LIER.barOk;}
    if(n1-ref<LIER.c)return false;
    if(LIER.bar){try{g1.deleteSync(LIER.bar);}catch(e){}LIER.bar=null;}
    let ok=true;const a=performance.now();try{ok=g1.getProgramParameter(p.program,g1.LINK_STATUS);}catch(e){}
    const d=performance.now()-a;if(d>LIER.blocMax)LIER.blocMax=d;
    LIER.c=d>8?Math.min(900,Math.max(LIER.c*1.5,LIER.c+d*1.2)):d<2?Math.max(LIER.cMin,LIER.c*.9):LIER.c;
    LIER.tTete=performance.now();LIER.att.shift();p.__ccAtt=0;LIER.lies++;
    if(ok===false){LIER.rates++;try{console.error('LIER : programme non lié',p.name,g1.getProgramInfoLog(p.program));}catch(e){}}
    return !LIER.att.length;}
  const g=renderer.getContext(),K=LIER.X.COMPLETION_STATUS_KHR,R=[];
  for(const p of LIER.att){
    if(!p.program){p.__ccAtt=0;continue;} /* (libéré entre-temps) */
    let ok=true;try{ok=g.getProgramParameter(p.program,K);}catch(e){ok=true;}
    if(!ok){R.push(p);continue;}
    LIER.lies++;p.__ccAtt=0;p.__ccLie=1;
    try{if(g.getProgramParameter(p.program,g.LINK_STATUS)===false){LIER.rates++;console.error('LIER : programme non lié',p.name,g.getProgramInfoLog(p.program));}}catch(e){}}
  LIER.att=R;return !R.length;}
/* (2026-11-15, lot programmes2 : LES PROGRAMMES EN DOUBLE, voir rendu/soleil-planete.js) LES MATIÈRES DU HALO QUE PERSONNE NE DESSINE. lierPasses préparait TOUTES les matières des passes ; sur le chemin fusionné et plié
   (rendu/triptyque-bloom.js, le rendu d'UnrealBloomPass) neuf d'entre elles ne passent jamais par fsQuad : le seuil, le composite, la copie et le `basic` d'origine ; le 1er flou d'origine (remplacé par _p0 et _pv[0]) ;
   les flous 2D _p2 (seulement sous `?bloom=plie2d`) ; et, sous profil, les étages au-delà du plus haut niveau que la classe peut atteindre. Rend l'ensemble à écarter (null : rien), relu à chaque appel : un réglage
   changé à chaud (étages, plie2d, fuse) y remet la matière, qui est alors lancée en doux comme avant. Une matière écartée qui serait quand même dessinée se compile à son 1er dessin : aucune image ne change.
   Les DEUX fonctions filtrent pareil (sinon lierPassesPretes verrait du « neuf » à chaque image). Téléphone seulement (PROG_DOUBLE) ; `?sans=progdouble` = tout préparer, comme avant. */
const LPI={s:-1,E:null,n1:0}; /* l'ensemble gardé tant que les réglages du halo ne bougent pas (lierPassesPretes passe à chaque image du menu) */
function lierPassesInutiles(){
  if(!PROG_DOUBLE)return null;const b=bloomPass;
  if(!b||!b.fuse||b.renderToScreen||b.plie===false||b.nMips!==5||!b._p0||!b._cMat)return null;
  const un=b._un&&!b._un.fini?b._un:null,sg=(b._nM|0)+8*(b.plie2d===false?1:0)+16*(b._pv?1:0)+32*(PRF.on?PRF.nMax:0)+(un?4096*(1+un.A.size):0);if(sg===LPI.s)return LPI.E;
  if(!LPI.n1)LPI.n1=ALLEGE&&!/[?&]post=ancien\b/.test(location.search)?4:5; /* N1 : 4 étages au plus sous ALLEGE (bloomNM) */
  const E=new Set(),S=b.separableBlurMaterials||[],V=b._pv||null;
  E.add(b.materialHighPassFilter);E.add(b.compositeMaterial);E.add(b.materialCopy);E.add(b.basic);
  if(V)E.add(S[0]);
  if(b.plie2d===false&&b._p2)for(const m of b._p2)if(m)E.add(m);
  if(PRF.on){let n=Math.max(b._nM||5,LPI.n1);for(let k=2;k<=PRF.nMax;k++)n=Math.max(n,PRF.T.n[k].mips||5); /* le plus d'étages que la classe peut demander : N1, la table des N2+, et ce qui tourne maintenant */
    for(let i=Math.max(1,n);i<5;i++){E.add(S[i]);if(V)E.add(V[i]);}}
  if(un){un.L=[b._p0].concat(S,V||[],[b._cMat]).filter(function(m){return m&&!E.has(m);});for(const m of un.L)if(!un.A.has(m))E.add(m);} /* (26/12/2026, LE HALO EN UN SEUL PROGRAMME, rendu/triptyque-bloom.js) les programmes rapides pas encore en place : ni préparés au rang 0, ni attendus */
  E.delete(undefined);E.delete(null);LPI.s=sg;LPI.E=E;return E;}
function lierPasses(){ /* les matières des passes de l'image (bloom, ACES…), chacune sur un carré : leurs programmes lancés avec la scène */
  try{if(bloomPass&&bloomPass._plieMat)bloomPass._plieMat();}catch(e){}
  const sc=new THREE.Scene(),geo=new THREE.PlaneGeometry(2,2),vu=new Set(),ex=lierPassesInutiles();
  const prend=function(m){if(m&&m.isMaterial&&!vu.has(m)&&!(ex&&ex.has(m))){vu.add(m);sc.add(new THREE.Mesh(geo,m));}};
  for(const p of (composer&&composer.passes)||[])for(const k in p){const x=p[k];if(Array.isArray(x))x.forEach(prend);else prend(x);if(x&&x.material)prend(x.material);}
  if(sc.children.length){const r9=GUI.rang;GUI.rang=0;try{guichetPour('passes',function(){compileDoux(sc,camera);});}finally{GUI.rang=r9;}} /* (lot 3) les passes de l'image : rang 0 */
  geo.dispose();}
function lierDemarrage(now){ /* (loop) vrai : cette image ne dessine pas, les programmes de la 1re image se lient encore */
  if(LIER.dem===2)return false;
  if(LIER.dem===0){LIER.dem=1;lierInit();cielApres();if(!LIER.X){LIER.dem=2;cielChauffe();return false;}
    LIER.t0=performance.now();
    if(PAQ.on){ /* (2026-12-14, LES PAQUETS) le paquet « menu » : les passes de l'image et la caisse (l'écran titre ne s'ouvre pas sans elle : audit P7), lancées ici ; le reste naît AU DESSIN des vraies images du menu,
         en doux (froidRendu) — donc seulement ce que le menu dessine vraiment : ni le caché, ni le hors-champ, ni ce que la première mise à jour de la boucle cache aussitôt */
      try{if(POST_ON)lierPasses();}catch(e){console.warn('lierPasses',e);}
      try{const rt=renderer.getRenderTarget(),r9=GUI.rang;GUI.rang=0;if(POST_ON&&composer&&composer.renderTarget1)renderer.setRenderTarget(composer.renderTarget1);try{guichetPour('menu',function(){paqCompileSous([carGroup]);});}finally{GUI.rang=r9;}renderer.setRenderTarget(rt);}catch(e){console.warn('paqCompileSous',e);}
      LIER.dem=2;LIER.msDem=0;return false;}
    try{const rt=renderer.getRenderTarget();if(POST_ON&&composer&&composer.renderTarget1)renderer.setRenderTarget(composer.renderTarget1);compileDoux(scene,camera);renderer.setRenderTarget(rt);}catch(e){console.warn('lierDemarrage',e);}
    try{if(POST_ON)lierPasses();}catch(e){console.warn('lierPasses',e);}
    cielChauffeLance(); /* (2026-11-05) les 7 programmes du ciel, lancés avec le reste : ils se lient à côté (voir ciel2.js) */
    return true;}
  if(lierPret()||performance.now()-LIER.t0>20000){LIER.dem=2;LIER.msDem=Math.round(performance.now()-LIER.t0);froidJuge(true);cielChauffe();return false;}
  froidJuge(false);return true;}
function lierScene(sc){ /* (renderer.render d'une SCÈNE, HORS COURSE) un objet neuf (la caisse du menu, l'atelier, un décor bâti après le démarrage) : ses programmes sont lancés en doux, et
     ce qui n'est pas encore lié n'est pas dessiné cette fois (il apparaît une ou deux images plus tard) au lieu de figer l'écran. Rend les matières cachées, que `lierMenuFin` remet. */
  lierPret();let neuf=false;const H=[];
  const tour=function(P){sc.traverseVisible(function(o){const L=o.material?(Array.isArray(o.material)?o.material:[o.material]):null;if(!L)return;
    for(const m of L){if(!m||!m.visible)continue;const p=renderer.properties.get(m).currentProgram;if(!p){neuf=true;continue;}if(P&&P.has(p)){m.visible=false;H.push(m);if(GUI.on&&p.program)guichetDevant(p.program);}}});};
  tour(LIER.att.length?new Set(LIER.att):null);
  if(neuf&&!(PAQ.on&&sc===scene)){for(const m of H)m.visible=true;H.length=0;compileDoux(sc,LIER.cam||camera);if(LIER.att.length)tour(new Set(LIER.att));} /* (2026-12-14, LES PAQUETS) la scène du jeu : plus de compile d'avance (il prenait tout le caché) — ses programmes naissent au dessin, en doux */
  LIER.caches+=H.length;return H.length?H:null;}
function lierPassesPretes(){ /* (avant composer.render, HORS COURSE) les passes de l'image (bloom, ACES…) : une matière neuve est lancée en doux ; tant qu'une passe se lie, l'image n'est pas redessinée (l'écran garde la précédente, le fil reste libre) */
  if(!LIER.X||LIER.dem!==2||!POST_ON||!composer)return true;
  try{if(bloomPass&&bloomPass._plieMat)bloomPass._plieMat();}catch(e){}
  if(bloomPass&&bloomPass._un)try{bloomPass._un.relais();}catch(e){} /* (26/12/2026) les programmes rapides du halo : liés au repos, mis en place un par un, hors course */
  const ex=lierPassesInutiles(),M=[],prend=function(m){if(m&&m.isMaterial&&M.indexOf(m)<0&&!(ex&&ex.has(m)))M.push(m);};
  for(const p of composer.passes||[])for(const k in p){const x=p[k];if(Array.isArray(x))x.forEach(prend);else prend(x);if(x&&x.material)prend(x.material);}
  let neuf=false;for(const m of M)if(!renderer.properties.get(m).currentProgram){neuf=true;break;}
  if(neuf)lierPasses();
  if(!lierPret()){const P=new Set(LIER.att);for(const m of M){const p=renderer.properties.get(m).currentProgram;if(p&&P.has(p)){LIER.passes++;return false;}}}
  return true;}
function lierMenuFin(H){if(H)for(const m of H)m.visible=true;}
/* (2026-12-14, LE GUICHET DE LA PUCE, lot 1) EN COURSE AUSSI, au téléphone. Une passe de l'image dont le programme n'existe pas encore (une variante née d'un réglage : le pilote de qualité,
   l'entrée dans le Survivant) était liée ET lue dans son propre dessin : le fil attendait la puce (audit P10 : 2,5 s au départ du Survivant, par getProgramInfoLog ; REPRODUIT au banc
   outils/multi/banc-iphone-survivant.cjs : acesPass.render → FullScreenQuad.render → acquireProgram). Désormais elle est lancée en doux et, tant qu'elle n'est pas prête, l'image d'avant
   reste à l'écran — le jeu continue (physique, réseau, son), le fil ne s'arrête pas. 1,5 s au plus ; au-delà on dessine quand même (lecture forcée, bornée par le guichet).
   La liste des matières des passes est gardée (refaite quand le nombre de passes change, et toutes les 32 images). `dbgLier().passesCourse`. */
const CTX_SECHE=/[?&]sans=[^&]*ctxchauffe/.test(location.search),PASSE_VITE=!/[?&]sans=[^&]*passevite/.test(location.search);
const LPC={M:null,n:-1,img:0,t:0,tenues:0,forcees:0,V:new WeakMap(),relances:0};
function lierPassesCourse(){
  if(!GUI.on||!POST_ON||!composer)return true;
  const P=composer.passes||[];
  if(!LPC.M||LPC.n!==P.length||(++LPC.img&31)===0){LPC.n=P.length;const ex=lierPassesInutiles(),M=[],prend=function(m){if(m&&m.isMaterial&&M.indexOf(m)<0&&!(ex&&ex.has(m)))M.push(m);};
    for(const p of P)for(const k in p){const x=p[k];if(Array.isArray(x))x.forEach(prend);else prend(x);if(x&&x.material)prend(x.material);}LPC.M=M;}
  const attend=function(){let a=0;for(const m of LPC.M){const X=renderer.properties.get(m),p=X.currentProgram;if(!p||X.__version!==m.version){if(!p||LPC.V.get(m)!==m.version)a|=2;}else if(p.__ccAtt===1||(p.program&&!guichetPret(p.program))){a|=1;guichetDevant(p.program);}}return a;}; /* ce que l'écran attend passe en tête du guichet (MESURÉ au banc du Survivant : derrière les 60 programmes nés à l'entrée en course, la passe attendait plus que le plafond de 1,5 s) */
  let a=attend();
  if(a&2){LPC.relances++;try{lierPasses();}catch(e){}for(const m of LPC.M)LPC.V.set(m,m.version);a=attend()&1;} /* une matière neuve (ou retouchée) : lancée en doux, comme au menu */
  /* (2026-12-14, lot 7 — MESURÉ au profil d'une course à 8, outils/multi/banc-perf-multi.cjs : lierPasses relancé à CHAQUE image, 6 % du temps de la boucle) three ne pose `__version` qu'au premier DESSIN
     d'une matière, pas à sa compilation : une passe compilée mais jamais dessinée (un étage de halo que ce réglage n'utilise pas, hors profil) restait « neuve » pour toujours. LPC.V retient la version
     déjà lancée : une matière n'est relancée que si elle a changé depuis ; jamais dessinée, elle n'est ni relancée ni attendue. `dbgLier().passesCourse.relances`. */
  try{if(VITE.loupe){if(LOUPE.ok&&LOUPE.quad&&!LOUPE.nee)loupeChauffe();} /* (26/12/2026) elle attend son tour sans retenir l'image (loupePrete, rendu/loupe-caisse.js) */
    else if(LOUPE.ok&&LOUPE.quad){const p=renderer.properties.get(LOUPE.quad.material).currentProgram;if(!p){loupeChauffe();a|=1;}else if(p.__ccAtt===1||(p.program&&!guichetPret(p.program))){a|=1;guichetDevant(p.program);}}}catch(e){} /* le carré de la loupe n'est pas une passe du composer (rendu/loupe-caisse.js) : gardé ici aussi — MESURÉ au banc du Survivant, la course partie avant que la chauffe du menu l'ait lancé : 350 ms figées */
  if(!a){LPC.t=0;return true;}
  lierPret();const now=performance.now();if(!LPC.t)LPC.t=now;
  /* (2026-12-14, lot 8, relecture du diff) TENIR L'IMAGE, SEULEMENT À PETITE VITESSE. L'image d'avant qui reste pendant que la physique continue, c'est conduire à l'aveugle : sans danger sur la grille
     ou au décompte (c'est là que la passe naît : MESURÉ, audit P10), pas à 300 km/h. En roulant (plus de 60 km/h) on dessine tout de suite : une lecture forcée, bornée par le guichet
     (les programmes en vol + celui-ci), pendant laquelle tout s'arrête ensemble — comme avant le lot 1, en bien plus court. `?sans=passevite` : tenue à toute vitesse (lots 1 à 7). */
  let lent9=true;try{lent9=!PASSE_VITE||vKmh()<60;}catch(e){}
  if(lent9&&now-LPC.t<1500){LPC.tenues++;return false;}
  LPC.forcees++;return true;}
window.dbgLier=function(){return {ext:!!LIER.X,guichet:GUI.on,passesCourse:{tenues:LPC.tenues,forcees:LPC.forcees,relances:LPC.relances},garde:{on:LIERC.on,temps:LIER.T,delai:Math.round(LIER.c),etalon:Math.round(LIER.mes),blocMax:Math.round(LIER.blocMax),nes:LIERC.nes,sautes:LIERC.sautes,refus:LIERC.refus,refusCompile:LIERC.refusC,images:LIERC.images},enCours:LIER.att.length,lances:LIER.n,lies:LIER.lies,cachesMenu:LIER.caches,imagesAttendues:LIER.passes,rates:LIER.rates,demarrage:LIER.dem===2?LIER.msDem+' ms':LIER.dem?'en cours':'—',
  attendus:LIER.hors.concat((renderer.info.programs||[]).filter(function(p){return !LIER.vus.has(p);})).map(function(p){return p.name+'#'+p.id+(p.cacheKey?':'+String(p.cacheKey).slice(0,60).replace(/\s+/g,' '):'');})};}; /* attendus : les programmes liés en attendant (hors de la liaison douce) */
const ENG_GARDE=new Map();let engChaudI=-1;
window.dbgChauffe=function(){return {atelier:!!GAR.chaud,divers:CHAUFFE_R.div,moteurs:engChaudI,sur:ENGINE_TIERS.length+1,rendu:!!CHAUFFE_R.fait,apres:CHAUFFE_R.ap,lier:LIER.att.length,programmes:(renderer.info.programs||[]).length,appels:CHAUFFE_R.appels,ms:CHAUFFE_R.ms};}; /* (2026-10-28) où en est la chauffe du menu (banc du JOUER à froid) */
/* ===== LE DÉPART ATTEND LA CHAUFFE (2026-10-28, boîte noire de l'appli de Léo : un gel de 6,5 s au 1er JOUER après un lancement à froid) =====
   MESURÉ sur son iPhone 15 (appli par câble, cache Metal froid) : la chauffe du menu (l'atelier, les maps, les moteurs, la scène entière, le départ
   d'avance) dure ~26 s quand Metal n'a rien en cache, et elle S'ARRÊTE dès que la course part (`engChauffe` ne tourne qu'au menu et à l'écran de fin).
   Un JOUER tapé avant : les programmes pas encore liés se compilent EN COURSE, d'un bloc (JOUER à 14 s : 1,4 s figée au départ, la piste bâtie au
   départ ; le reste — canyon, dunes, jade, moteurs — attendait le 1er portail). JOUER à 35 s : rien (pire image 189 ms).
   Désormais le lâcher de l'atelier et le piqué du ciel vont jusqu'au voile comme avant, puis le VOILE TIENT tant que la chauffe n'est pas finie
   (tout lié) et que le départ d'avance, s'il est en route, n'est pas bâti : le menu continue de chauffer dessous, le départ d'avance travaille (10 ms par image), la
   course part quand tout est prêt — 20 s au plus (MESURÉ à froid : JOUER tapé à 15 s, la chauffe finit vers 27-29 s). Cache chaud ou ordinateur : la chauffe est finie bien avant, rien ne change.
   `?attente=0` : comme avant. `dbgDepart()` : la dernière attente. */
const DEPART_ATT={n:0,ms:0,sortie:''};
const SANS_CHAUFFE=/[?&]chauffe=0\b/.test(location.search)||(CTX_RELANCE&&GUI.on&&(CTX_SECHE||(function(){try{return (+sessionStorage.ccCtxPerdu||0)>=2;}catch(e){return false;}})())); /* (2026-12-14, lot 8, relecture du diff) SANS_CHAUFFE vaut pour toute la vie de la page : après UNE coupure (un appel, une autre app) la session entière restait sans chauffe, sans départ d'avance, sans photos d'avance. Désormais une coupure isolée garde « pas de film, 1 programme en vol » mais chauffe au menu, par paquets ; à partir de la 2e coupure de suite : plus de chauffe (`?sans=ctxchauffe` : dès la 1re, comme au lot 2). Sans guichet (un iPhone trop ancien pour l'extension) : la chauffe d'avant, comme en v1759. */ /* (2026-12-14, lot 2) relancé après une coupure de la 3D (CTX_RELANCE, rendu/palier-appareil.js) : le menu ne chauffe rien, chaque programme naît à son heure, en doux */ /* (2026-11-10, banc du garde de course) `?chauffe=0` : le menu ne chauffe RIEN et le départ n'attend pas — tout naît en course, le pire cas */
function departAttend(G){ /* vrai : cette image, la course ne part pas encore (le voile reste) */
  if(!G||SANS_CHAUFFE||/[?&]attente=0\b/.test(location.search))return false;
  const now=performance.now();if(!G.att0)G.att0=now;
  const chaud=mprAttend()||(PAQ.on?PAQ.course:(engChaudI>ENGINE_TIERS.length&&CHAUFFE_R.fait&&lierPret())); /* (25/12/2026) mprAttend : la piste posée, le départ attend EXACTEMENT ce que la map montre (mondeDepart, moteur/monde-pret.js) — plus tout le paquet « course », 60 programmes dont la moitié ne sert pas */ /* (2026-12-14, LES PAQUETS) au téléphone : le paquet « course » lié suffit ; le reste se compile au repos */
  let pb=true;try{pb=!PREB.on||!PREB.W||PREB.fait||prebAssez()||!prebDepCible();}catch(e){} /* le départ d'avance n'est attendu que s'il est DÉJÀ en route (MESURÉ, iPhone à froid : pas commencé avant le JOUER, il ne démarre pas sous le voile — le voile tenait jusqu'aux 20 s pour rien ; la piste se bâtit alors au départ, ~0,6 s de JS, sans compilation) */
  if(chaud&&pb||now-G.att0>20000){if(G.attend){DEPART_ATT.n++;DEPART_ATT.ms=Math.round(now-G.att0);DEPART_ATT.sortie=chaud&&pb?'prêt':'20 s';G.attend=false;
    if(TEL_NATIF&&DEPART_ATT.ms>1500)try{window.__ccNote('attente','départ attendu '+DEPART_ATT.ms+' ms ('+DEPART_ATT.sortie+') · map '+((typeof SF!=='undefined'&&SF.tirage&&SF.tirage[0]&&SF.tirage[0].carte)||'?'));}catch(e){}} /* (2026-11-12, ios-ultime) la boîte noire dit combien de temps le voile a tenu */
    return false;}
  G.attend=true;if(now-G.att0>250)voileSerpent(true); /* (2026-11-07, Sacha : « quand on lance une partie, le serpent noir sur fond blanc ») l'attente se VOIT : voile blanc plein écran, serpent noir (voir voileSerpent) */chauffeGrace();return true;}
window.dbgDepart=function(){return Object.assign({},DEPART_ATT);};
function engChauffe(){ /* (LA LIAISON EN ARRIÈRE-PLAN) l'étape d'avant se lie encore : le menu tourne, la suivante attend ; l'étape compile en doux */
  if(SANS_CHAUFFE)return;
  if(PAQ.on){const r8=GUI.rang;GUI.rang=1;try{mprMenu();}finally{GUI.rang=r8;}} /* (25/12/2026) la file du menu dans l'ordre utile (moteur/monde-pret.js) */
  if(PAQ.on&&!paqChauffeTour())return; /* (2026-12-14, LES PAQUETS) rien sous le serpent ni pendant le film ; au menu, une étape à la fois, le reste au repos */
  if(!froidLanceur()&&!(PAQ.on&&!PAQ.course?lierPretRang(1):lierPret())&&!denseMoteur())return; /* (LE FILM LIE LE RESTE) à froid, sous le serpent : l'étape suivante n'attend pas la liaison de la précédente */
  const r9=GUI.rang;LIER.doux=true;if(PAQ.on)GUI.rang=PAQ.course?2:1;try{engChauffe1();}finally{LIER.doux=false;GUI.rang=r9;if(FROID.on)froidCompte();}} /* (LES PAQUETS) le rang de ce que l'étape lance : 1 la course, 2 le reste, qui attend le repos (rendu/guichet-puce.js) */
/* ===== LE CHARGEMENT DENSE (2026-11-13, demarrage-vite : « le lancement prend 13 à 20 s sur le 13 Pro, avec des trous ») =====
   MESURÉ (banc outils/banc-demarrage/lancement.cjs, Chrome iPhone émulé, processeur ×4, ?introapres=1 = le chemin du téléphone) : sous le serpent, AVANT le film, tout le
   travail se fait en série et au rythme du MENU : (1) la boucle redessine le menu 3D entier (bloom, ACES, vignette du moteur) à chaque image alors que le voile noir
   le couvre ; (2) la chauffe avance d'UN pas par image, et chaque palier de moteur attend que les programmes du précédent soient LIÉS (31 paliers les uns après
   les autres : ~7 s) ; (3) le départ d'avance avance de 3 à 6 ms par image (4,7 s) ; (4) les tôles des voitures attendent la fin du départ d'avance.
   Le film ne part qu'une fois tout prêt (INTRO_APRES) : tout ce temps, c'est le serpent.
   Désormais, sous le serpent seulement (INTRO_APRES : le téléphone ; ni le film, ni le menu, ni la course) :
   · la boucle ne dessine plus le menu qu'UNE image par seconde (`DENSE_RENDU`) — les autres images, elle ne fait que le chargement, jusqu'à `DENSE_MS` ms par image ;
   · les PALIERS DE MOTEUR (compilés, jamais dessinés) n'attendent plus la liaison du précédent : leurs programmes se lient ensemble, en parallèle
     (KHR_parallel_shader_compile) ; ce qui DESSINE (l'atelier, les étapes diverses, la scène entière) attend toujours que tout soit lié, comme avant ;
   · quand la chauffe attend une liaison, une TÔLE se découpe pendant ce temps (du calcul pur, la puce lie à côté) ;
   · le départ d'avance prend toute la tranche qui reste (`DENSE.prebFin`).
   Mêmes pas, mêmes objets, même ordre de ce qui s'affiche : seul le moment change. Le film et le menu ne bougent pas. `?sans=dense` : comme avant. `dbgDense()`. */
const DENSE={ok:!!INTRO_APRES&&(TEL_NATIF||ALLEGE||CHARGE_ORDI)&&!/[?&]sans=[^&]*dense/.test(location.search),rendu:0,img:0,pas:0,toles:0,ms:0,t0:0,tFin:0,prebFin:0};
const DENSE_MS=CHARGE_ORDI?60:28,DENSE_RENDU=1000; /* (2026-12-14) l'ordinateur : des tranches de 60 ms — sous le serpent (une bande CSS que le compositeur fait glisser seul), rien d'autre ne bouge */
/* (2026-12-14, L'ORDINATEUR CHARGE AUSSI AVANT LE FILM) L'ATTENTE DE LA PUCE SERT. MESURÉ : 1,9 s de travail étalées sur 4,6 s de serpent — chaque étape de chauffe attendait l'image suivante pour savoir si
   ses programmes étaient liés. Pendant que la puce lie (la 1re image comprise), l'ordinateur taille les gabarits de la jade (du calcul pur, fait de toute façon avant le film), puis redemande dans la même image.
   Rend vrai si la liaison est finie avant l'échéance `lim`. `?sans=ordiattente` : une étape par image, comme avant. */
const ORDI_ATT=CHARGE_ORDI&&!/[?&]sans=([^&]*,)?ordiattente(,|&|$)/.test(location.search);
function ordiAttente(lim){
  while(performance.now()<lim){
    if(!JADE.geos&&!GAB_FOND.fini){const f9=CHAUFFE_R.fait,n9=GAB_FOND.n;CHAUFFE_R.fait=true;try{jadeGabFond();}catch(e){}finally{CHAUFFE_R.fait=f9;}if(GAB_FOND.n===n9&&!lierPret()){break;}}
    else{const t9=performance.now();while(performance.now()-t9<1.5);} /* plus rien à calculer : la puce n'est pas harcelée */
    if(lierPret())return true;}
  return false;}
/* ===== LES PAQUETS (2026-12-14, demarrage-iphone-fable, lot 3 — passation/AUDIT-DEMARRAGE-IPHONE.md, P4 : « trop de programmes : la cause de fond ») =====
   MESURÉ sur l'iPhone 13 Pro : 93 à 134 programmes liés AVANT le film, 145 à la fin, jusqu'à 400 ms chacun — 50 s, quelle que soit la façon de les ranger. Le guichet (lot 1) a retiré les gels,
   pas la durée : au banc (puce d'iPhone, 350 ms par programme) la boule arrivait encore à 36 s, le film tournait pendant que la puce compilait (19 i/s).
   MESURÉ au banc (`?chauffe=0`, aucune chauffe) : le menu SEUL liait déjà 101 programmes, dont 48 seulement pour ce qu'il montre — `renderer.compile` prend aussi tout le CACHÉ de la scène
   (les effets de course en réserve : 22 programmes), le ciel en lançait 9 pour 2 affichés.
   Désormais, au téléphone (le guichet allumé), TROIS PAQUETS, et la puce n'en reçoit qu'un avant la boule :
   · LE PAQUET « MENU » (sous le serpent) : ce que le menu DESSINE. Les passes de l'image et la caisse sont lancées d'abord ; le reste naît au dessin des vraies images du menu, en doux — donc ni le caché,
     ni le hors-champ, ni les réserves que la première mise à jour de la boucle cache aussitôt (un premier essai par « tout le visible » en gardait 76). Rien d'autre. Pendant ce temps le fil fait le
     calcul pur : les tôles des voitures, les gabarits de la jade, le départ d'avance. Le film part quand ce paquet est lié (`introPrete`) : il tourne SEUL, la puce au repos ;
   · LE PAQUET « COURSE » (au menu, dès qu'il paraît) : le caché de la scène, l'atelier, puis les étapes de chauffe dont la première course a besoin (CHAUFFE_PAQ : « c », et la map tirée pour
     la première course). Le JOUER n'attend plus que lui (`departAttend`) ;
   · LE RESTE (au menu, AU REPOS) : les autres maps, la boutique, le ciel, les moteurs, la scène entière redessinée, le second contexte. Une étape à la fois, et seulement si l'écran n'a pas été
     touché depuis 1,5 s ; ses programmes sont au rang 2 du guichet (LES RANGS, rendu/guichet-puce.js) : dès que le joueur touche ou joue, la puce ne reçoit plus que ce que l'écran attend.
   Ce que d'autres morceaux compilent sous le serpent (nuageChauffe compile toute la scène ; la ville, les fruits, le burn-out) n'est pas retiré : mis en file au rang 1, envoyé à l'ouverture du menu.
   Mêmes étapes, mêmes objets, mêmes programmes au bout : seuls l'ordre et le moment changent. `?sans=paquets` : comme avant (le guichet reste). `dbgPaq()`. La boîte noire : ligne « paquets ».
   ⚠ « Le film lie le reste » et « le film dessine le reste » (FROID, FD) s'éteignent sous les paquets : plus rien ne se compile pendant le film. */
const PAQ={on:GUI.on&&!!INTRO_APRES&&!SANS_CHAUFFE&&!/[?&]sans=[^&]*(dense|paquets)/.test(location.search),stable:0,vraie:false,c0:-1,niveau:0,course:false,caches:0,cachG:null,cachN:0,cachFin:0,cachT:0,ciel:0,tPas:0,tLie:0,tCourse:0,tFini:0,nMenu:0,nCourse:0,pas:0,ord:null};
const PAQ_PAS=100,PAQ_MENU_MAX=45000;
if(PAQ.on){GUI.rang=1;GUI.ouvert=false; /* sous le serpent : tout ce qui se compile hors de ce que le menu montre (les chauffes des maps, des fruits, du burn-out : MESURÉ au banc, 50 programmes pour la seule nuageChauffe) attend au rang 1, le menu d'abord */
  const ouvre=function(){if(GUI.ouvert)return;GUI.ouvert=true;GUI.rang=0;if(VITE.suite)suiteOuvre(); /* (26/12/2026) rangée avant le premier envoi */try{guichetVeille();}catch(e){}};
  document.addEventListener('cc:revele',ouvre);setTimeout(ouvre,90000);} /* le menu paraît : la course puis le reste peuvent partir (filet : 90 s) */
/* ===== LE FILM N'ATTEND PLUS TOUT LE PAQUET « MENU » (2026-12-16, retour-iphone-fable, lot H — Sacha : « le film part à 48 s au premier lancement sur l'iPhone chaud ») =====
   MESURÉ sur l'iPhone 13 Pro (passation/MESURES-IPHONE-V1772-V1773-NUIT.md) : les étapes du chargement finissent vers 3 s, puis le film attend que TOUT le paquet « menu » soit lié (34 à 42
   programmes). La puce chaude en lie un en 1 à 3 s : le plafond joue à 47 s, le film part à 48 s, la boule à 55 s. Or le film est une toile 2D : il n'a besoin d'aucun programme, et dans ces
   passages au plafond il a DÉJÀ tourné pendant que la puce liait (2 en vol) : 47 à 49 images par seconde au lieu de 60, pire image 170 à 190 ms.
   Désormais, sous les paquets (PAQ.on : le téléphone) :
   · le film part dès que L'INDISPENSABLE est prêt (guichetEssentiel, rendu/guichet-puce.js : les passes de l'image et la caisse de l'écran titre), deux vraies images du menu dessinées
     (elles font naître le reste du paquet), ou à FILM_TOT.max (20 s de temps vu, au lieu de 47) ;
   · le reste du paquet se lie pendant le film (rang 0 du guichet, comme sous le serpent : la course et le reste attendent toujours le menu) ;
   · la boule écrite ATTEND le paquet (paqBouleAttend), comme elle attend déjà le départ d'avance : le jeu dessine alors, caché par le film, une vraie image du menu à chaque programme
     rendu par la puce (paqVraieFilm : les premiers dessins, les naissances tardives — ce que les vraies images du serpent faisaient), puis deux images complètes ;
   · passé le plafond de la boule (20 s de film), elle ne tient encore que si l'indispensable n'est pas lié (le menu s'ouvrirait noir), et jamais au-delà de FILM_TOT.tient de temps vu
     (54 s : l'instant où la boule d'avant aurait été prête, plafond de 47 s plus son écriture) — le menu n'arrive donc jamais plus tard qu'avant.
   Puce rapide ou cache chaud (une relance) : le paquet est lié avant que la question se pose, rien ne change. `?sans=filmtot` : comme avant. `?filmtotmax=NN` : le plafond en secondes (5 à 47).
   La boîte noire : ligne « filmtot » à l'ouverture du menu. `dbgPaq().filmtot`. */
/* (16/12 après-midi, v1779 — Sacha sur l'iPhone : « le film de la planète apparaît, mais quand tu tapes dessus il se passe rien ») LE LOT H EST ÉTEINT PAR DÉFAUT :
   le film partait 20 s plus tôt, mais la boule attendait toujours le paquet « menu » — 19,4 s de film qui ne répond pas au toucher (boîte noire du téléphone,
   lancement de 12:55). Sans lui : le serpent jusqu'au film, la boule juste après, comme la v1773. `?avec=filmtot` le rallume (app de mesure). */
const FILM_TOT={on:PAQ.on&&/[?&]avec=[^&]*filmtot/.test(location.search),max:(function(){const m=/[?&]filmtotmax=(\d+)/.exec(location.search);return m?Math.max(5,Math.min(47,+m[1]))*1000:20000;})(),tient:PAQ_MENU_MAX+9000,
  parti:0,quoi:'',reste:0,boule:0,fini:0,plaf:0,rendu:0,lus:-1,nV:0,nVF:0};
const FILM_TOT_PAS=400;if(FILM_TOT.on)GUI.essD=true; /* le guichet envoie l'indispensable d'abord (guichetPompe) */
function paqVu(){return window.__ccTempsVu?window.__ccTempsVu():performance.now();}
function paqPlafond(){return FILM_TOT.on?FILM_TOT.max:PAQ_MENU_MAX+2000;} /* (introPoll) le plafond du film quand il manque « lier », en temps vu */
function paqFilmPret(){ /* (introPrete) le film peut partir */
  if(paqMenuPret())return true;
  return FILM_TOT.on&&LIER.dem===2&&FILM_TOT.nV>=2&&guichetEssentiel();}
function paqFilmPart(){ /* (introPartir) le film part : avant la fin du paquet ? */
  if(!FILM_TOT.on||FILM_TOT.parti||paqMenuPret())return;
  FILM_TOT.parti=performance.now();FILM_TOT.quoi=guichetEssentiel()?'indispensable prêt':'plafond '+Math.round(FILM_TOT.max/1000)+' s';FILM_TOT.reste=LIER.attR[0];}
function paqBouleAttend(){ /* (la boule écrite, à chaque image du film, le départ d'avance fini) vrai : le toucher n'est pas encore accepté — le paquet « menu » finit de se lier */
  if(!FILM_TOT.parti||FILM_TOT.fini)return false;
  if(!FILM_TOT.boule)FILM_TOT.boule=performance.now();
  if(paqMenuPret()){FILM_TOT.fini=performance.now();return false;}
  return true;}
function paqBouleTient(){ /* (la boule, passé son plafond de 20 s) vrai : elle tient encore — l'indispensable n'est pas lié */
  if(!FILM_TOT.parti||FILM_TOT.fini)return false;
  if(!FILM_TOT.boule)FILM_TOT.boule=performance.now();
  if(guichetEssentiel()||paqVu()>FILM_TOT.tient){FILM_TOT.fini=performance.now();FILM_TOT.plaf=1;return false;}
  return true;}
function paqVraieFilm(now){ /* (loop, sous le film) vrai : cette image du jeu se calcule et se dessine quand même, cachée par le film */
  if(!FILM_TOT.boule||FILM_TOT.fini)return false;
  if(paqMenuVu()&&lierPretRang(0))return false; /* complet : la boule le voit à son image suivante (paqBouleAttend) */
  const lus=GUI.lus;
  if(LIER.attR[0]?(lus===FILM_TOT.lus||now-FILM_TOT.rendu<FILM_TOT_PAS):now-FILM_TOT.rendu<60)return false; /* tant qu'il se lie : une image par programme rendu, 400 ms au moins entre deux ; tout lié : d'affilée, jusqu'à deux images complètes */
  FILM_TOT.rendu=now;FILM_TOT.lus=lus;FILM_TOT.nVF++;PAQ.vraie=true;return true;}
if(FILM_TOT.on)document.addEventListener('cc:revele',function(){try{if(!FILM_TOT.parti||!window.__ccNote)return;const s9=function(x){return x?(Math.round(x/100)/10)+' s':'-';};lierPret();
  window.__ccNote('filmtot','film parti à '+s9(FILM_TOT.parti)+' avant la fin du paquet « menu » ('+FILM_TOT.quoi+', '+FILM_TOT.reste+' programmes attendus) · la boule attend à '+s9(FILM_TOT.boule)+' · paquet '+(FILM_TOT.plaf?'PAS FINI (plafond de la boule à '+s9(FILM_TOT.fini)+')':FILM_TOT.fini?'fini à '+s9(FILM_TOT.fini):'PAS FINI')+' · vraies images sous la boule '+FILM_TOT.nVF+' · attendus au menu '+LIER.attR[0]);}catch(e){}});
function paqCompileVisibles(sc,cam){ /* renderer.compile, sans le caché : la matière des objets cachés est ôtée le temps du compile (three ne compile que ce qui en porte) */
  const H=[],nul=VITE.oeil&&!GUI.ouvert;(function tour(o,cache){const h=cache||!o.visible||(nul&&oeilNul(o)); /* (26/12/2026) un halo de taille zéro ne montre rien */if(h&&o.material){H.push(o,o.material);o.material=null;}const E=o.children;for(let i=0;i<E.length;i++)tour(E[i],h);})(sc,false);
  try{compileDoux(sc,cam);}finally{for(let i=0;i<H.length;i+=2)H[i].material=H[i+1];}}
function paqCompileSous(L){ /* le VISIBLE de ces sous-arbres de la scène, sous son éclairage (les lumières sont des enfants directs de la scène : leur nombre est écrit dans les programmes) */
  const kids=scene.children;scene.children=kids.filter(function(o){return o.isLight||L.indexOf(o)>=0;});try{paqCompileVisibles(scene,camera);}finally{scene.children=kids;}}
/* ===== LE CACHÉ DE LA SCÈNE NAÎT EN TRANCHES SOUS LE SERPENT (2026-12-15, retour-iphone-fable, lots B et C — Sacha : « 105 programmes au prêt sur l'iPhone, 36 à 45 au banc ») =====
   MESURÉ au banc ralenti (--cpu 5, `?guichetqui=1` : qui met chaque programme en file) : sur 116 programmes nés avant la boule, 51 venaient de fruitsChauffe (un minuteur à 9 s) et 35 de
   nuageChauffe (2,6 s après le chargement) — deux chauffes qui compilaient TOUTE la scène, caché compris, d'un bloc, pour une poignée d'objets à elles. Ces programmes restent en file au
   guichet (rang 1 : la puce ne les reçoit qu'au menu), mais leur NAISSANCE est du calcul, payé sur place : 0,3 à 0,65 s d'un trait par compile au banc ralenti. Et c'est ce compte-là que la
   boîte noire appelle « programmes N » (les programmes NÉS), quand le banc comptait les programmes ENVOYÉS à la puce avant la boule : les deux chiffres ne mesurent pas la même chose.
   Désormais, sous les paquets (PAQ.on : le téléphone) :
   · `compileSeul(L)` : une chauffe ne compile que SES objets (les enfants de la scène qui les portent, sous l'éclairage de la scène) — fruits (gameplay/fruits-auras.js), nuages (maps/nuages-coton.js) ;
   · le caché de la scène naît quand même sous le serpent, là où personne ne le voit, mais EN TRANCHES (paqCachesG : un enfant de la scène après l'autre, DENSE_MS par image — denseTick), au
     rang 1 comme avant. Ce qui resterait à l'ouverture du menu est pris par le compile de engChauffe1 (PAQ.caches), comme avant.
   Hors des paquets (l'ordinateur) : rien ne change. `?sans=compileseul` : les chauffes compilent toute la scène, comme avant. `?sans=cachestranches` : plus de tranches sous le serpent. */
const COMPILE_SEUL=!/[?&]sans=[^&]*compileseul/.test(location.search),CACHES_TR=!/[?&]sans=[^&]*cachestranches/.test(location.search);
function compileSeul(L,nom){ /* L : des objets posés dans la scène (à n'importe quelle profondeur) ; nom : le demandeur (lot C, guichetPour) */
  if(nom&&!GUI.dem){guichetPour(nom,function(){compileSeul(L);});return;}
  if(VITE.suite&&GUI.rang<1){GUI.rang=1;try{compileSeul(L,nom);}finally{GUI.rang=0;}return;} /* (26/12/2026, moteur/suite-puce.js) une chauffe n'est attendue par aucune image : celle des pouvoirs (gameplay/fruits-auras.js, un minuteur de 9 s) naissait au rang 0 et passait devant la route */
  if(!(PAQ.on&&COMPILE_SEUL)){compileDoux(scene,camera);return;}
  const R=[];for(let o of L){if(!o)continue;while(o.parent&&o.parent!==scene)o=o.parent;if(o.parent===scene&&R.indexOf(o)<0)R.push(o);}
  const kids=scene.children;scene.children=kids.filter(function(o){return o.isLight||R.indexOf(o)>=0;});try{compileDoux(scene,camera);}finally{scene.children=kids;}}
function* paqCachesG(){ /* toute la scène, caché compris, un enfant direct après l'autre (les lumières relues à chaque fois : leur nombre est écrit dans les programmes) */
  const E=scene.children.slice();
  for(let i=0;i<E.length;i++){const o=E[i];if(o.isLight||o.parent!==scene)continue;
    const kids=scene.children;scene.children=kids.filter(function(x){return x.isLight||x===o;});try{guichetPour('caché',function(){compileDoux(scene,camera);});}catch(e){}finally{scene.children=kids;}
    PAQ.cachN++;yield;}}
function paqCachesTick(t0){ /* (denseTick) DENSE_MS au plus, ce que l'image a déjà dépensé compris */
  if(!CACHES_TR||PAQ.cachFin||LIER.dem!==2)return;
  if(!PAQ.cachG){PAQ.cachG=paqCachesG();PAQ.cachT=performance.now();}
  const a9=performance.now();let r={done:true};try{do{r=PAQ.cachG.next();}while(!r.done&&performance.now()-t0<DENSE_MS);}catch(e){r={done:true};}
  PAQ.cachMs=(PAQ.cachMs||0)+(performance.now()-a9); /* (lot D) le calcul réellement dépensé, à côté de la durée (cachT) */
  if(r.done){PAQ.cachFin=1;PAQ.cachG=null;PAQ.cachT=performance.now()-PAQ.cachT;}}
function paqMenuVu(){ /* (denseTick, à chaque passage sous le serpent) le paquet « menu » est-il complet ? Oui quand deux vraies images de suite n'ont rien fait naître ni rien sauté, et que plus rien ne se lie */
  const c=LIERC.nes+LIERC.sautes+LIER.caches+LIER.passes;
  if(PAQ.vraie){GUI.img++;guichetRecule();} /* (26/12/2026) une vraie image vient d'être dessinée : ce qu'elle n'attend plus ne retient plus le menu */
  lierPret();if(PAQ.vraie){PAQ.vraie=false;if(c!==PAQ.c0||LIER.attR[0])PAQ.stable=0;else if(++PAQ.stable===2&&!PAQ.tLie){PAQ.tLie=performance.now();try{PAQ.nMenu=dbgGuichet().lus;}catch(e){}}}
  PAQ.c0=c;return PAQ.stable>=2;}
function paqMenuPret(){return PAQ.stable>=2&&lierPretRang(0);} /* (introPrete) le film peut partir : le menu est lié ET dessiné en entier */
function paqChauffeTour(){ /* (engChauffe) vrai : une étape de chauffe peut tourner à cette image */
  const t=performance.now();
  if((!CHAUFFE_R.tMenu&&!!document.getElementById('splash'))||denseActif())return false; /* le menu n'est pas encore là : ni sous le serpent, ni pendant le film — (lot 8, filet) sans cc:revele mais le voile d'accueil retiré : le menu est là */
  if(t-PAQ.tPas<PAQ_PAS)return false; /* une étape toutes les 100 ms au plus (chacune bâtit ses objets : du calcul) */
  if(PAQ.course&&t-GUI.tTouche<GUI_REPOS)return false; /* le reste : au repos seulement */
  PAQ.tPas=t;PAQ.pas++;return true;}
/* (25/12/2026) LA MAP DU PROCHAIN DÉPART. L'ordre des étapes ne regardait que SF.tirage[0], vide tant que JOUER n'est pas tapé : la boîte noire de Sacha disait « départ attendu 20001 ms · map ? ». Le Canyon
   tiré pour la partie passait à son rang de la liste, derrière tout le reste, et le JOUER partait sans lui. On demande la map au départ d'avance (prebDepCible), qui la connaît dès le menu. */
function paqCarte(){let c='';if(mprActif())try{const d=prebDepCible();c=(d&&d.t&&d.t.carte)||'';}catch(e){}
  if(!c)try{c=(SF.tirage&&SF.tirage[0]&&SF.tirage[0].carte)||'';}catch(e){}return c;}
function paqOrdre(n){ /* l'ordre des étapes de chauffeDivers sous les paquets : d'abord ce que la première course demande (CHAUFFE_PAQ), puis le reste, dans l'ordre d'avant */
  const carte=paqCarte();if(PAQ.ord&&PAQ.ord.n===n&&(!mprActif()||PAQ.ord.carte===carte))return PAQ.ord;
  const T=CHAUFFE_PAQ.length===n?CHAUFFE_PAQ:null,C=[],R=[];
  const D=PAQ.ord&&PAQ.ord.n===n?PAQ.ord.o.slice(0,CHAUFFE_R.div|0):[]; /* (25/12/2026) la map a changé en route : ce qui est fait garde sa place, le reste se range d'après la nouvelle */
  for(let i=0;i<n;i++){if(D.indexOf(i)>=0)continue;const k=T?T[i]:'';if(k==='c'||(k&&k!=='r'&&carte&&(','+k+',').indexOf(','+carte+',')>=0))C.push(i);else R.push(i);}
  return PAQ.ord={n:n,o:D.concat(C,R),nc:T?D.length+C.length:n,carte:carte};} /* (la table n'a plus la taille de la liste : quelqu'un a ajouté une étape sans son paquet — l'ordre d'avant, tout est « course ») */
function paqCoursePrete(){PAQ.course=true;PAQ.tCourse=performance.now();try{PAQ.nCourse=dbgGuichet().lus;}catch(e){}
  guichetNoteProg('course prête');
  try{if(window.__ccNote)window.__ccNote('paquets','menu '+PAQ.nMenu+' programmes liés à '+(Math.round(PAQ.tLie/100)/10)+' s · course '+PAQ.nCourse+' à '+(Math.round(PAQ.tCourse/100)/10)+' s (map '+((PAQ.ord&&PAQ.ord.carte)||'?')+')');}catch(e){}}
window.dbgPaq=function(){return {on:PAQ.on,filmtot:{on:FILM_TOT.on,max:FILM_TOT.max,parti:Math.round(FILM_TOT.parti),quoi:FILM_TOT.quoi,attendus:FILM_TOT.reste,boule:Math.round(FILM_TOT.boule),fini:Math.round(FILM_TOT.fini),plafondBoule:FILM_TOT.plaf,vraiesSerpent:FILM_TOT.nV,vraiesBoule:FILM_TOT.nVF,essentiel:GUI.on?guichetEssentiel():null},menu:{programmes:PAQ.nMenu,t:Math.round(PAQ.tLie)},course:{pret:PAQ.course,programmes:PAQ.nCourse,t:Math.round(PAQ.tCourse)},reste:{fini:!!CHAUFFE_R.fait,t:Math.round(PAQ.tFini)},pas:PAQ.pas,ordre:PAQ.ord?{carte:PAQ.ord.carte,course:PAQ.ord.nc,etapes:PAQ.ord.n}:null,divers:CHAUFFE_R.div,moteurs:engChaudI};};
const FILM_TR={fin:0}; /* (2026-11-15, qualité · lot lancement2) l'échéance de la tranche de chargement en cours pendant le film d'intro (0 : hors du film) — voir filmTranche, moteur/intro-161.js */
function denseActif(){return DENSE.ok&&!started&&!SANS_CHAUFFE&&!window.__introCouvre&&!window.__ccFilmPart&&!CHAUFFE_R.tMenu&&!!document.getElementById('splash');} /* filets : le menu révélé (cc:revele) ou le voile retiré — une intro sautée, plantée ou l'ancienne (?intro=ancien) ne laisse jamais le menu à une image par seconde */
function denseMoteur(){return (denseActif()||CHO.dense)&&!!GAR.chaud&&engChaudI>=0&&engChaudI<=ENGINE_TIERS.length&&!ENG_BB.length;} /* un palier de moteur (ou la flamme) : compilé, pas dessiné — il n'attend pas la liaison du précédent */
function denseCle(){return engChaudI+'|'+CHAUFFE_R.div+'|'+(CHAUFFE_R.fait?1:0)+'|'+CHAUFFE_R.ap+'|'+(GAR.chaud?1:0)+'|'+(GAR.root?1:0)+'|'+ENG_BB.length+'|'+CHAUFFE_R.refait+'|'+CHAUFFE_R.rejoue+'|'+(atelierChauffe.rejoue|0)+'|'+FROID.R.length+(FROID.lance?'L':'');}
function denseTick(now){ /* (loop, avant tout dessin) vrai : cette image n'a fait que du chargement */
  if(!denseActif()){if(DENSE.t0&&!DENSE.tFin)DENSE.tFin=now;return false;}
  if(!DENSE.t0)DENSE.t0=now;
  if(now-DENSE.rendu>=DENSE_RENDU){DENSE.rendu=now;return false;} /* une vraie image du menu par seconde (ses tampons, son ciel, ce que la boucle prépare en dessinant) */
  const t0=performance.now();DENSE.img++;
  if(PAQ.on){ /* (2026-12-14, LES PAQUETS) sous le serpent la puce ne reçoit que le paquet « menu » ; le fil fait le calcul pur : une tôle par image, les gabarits de la jade, le départ d'avance */
    const pret9=paqMenuVu();
    if(LIER.dem===2&&now-DENSE.rendu>=(pret9?DENSE_RENDU:LIER.attR[0]?250:60)){DENSE.rendu=now;PAQ.vraie=true;FILM_TOT.nV++;return false;} /* une VRAIE image du menu (en doux : ce qui n'est pas lié n'est pas dessiné) : c'est elle qui fait naître les programmes du paquet — 4 par seconde tant qu'il se lie, d'affilée quand tout est lié, jusqu'à deux images complètes */
    if(CHAUFFE_R.ap>=0){chauffeGrace();if(!chauffeApres(CHAUFFE_R.ap++))CHAUFFE_R.ap=-1;DENSE.toles++;}
    if(performance.now()-t0<DENSE_MS)paqCachesTick(t0); /* (2026-12-15, lot B) le caché de la scène, en tranches — voir paqCachesG */
    if(!JADE.geos)for(let k=0;k<40&&!JADE.geos&&performance.now()-t0<DENSE_MS;k++){const n9=GAB_FOND.n;try{froidFait(jadeGabFond);}catch(e){break;}if(GAB_FOND.n===n9)break;}
    if(PREB.on&&performance.now()-t0<DENSE_MS){DENSE.prebFin=t0+DENSE_MS;try{froidFait(function(){prebTick(now);});}finally{DENSE.prebFin=0;}}
    DENSE.ms+=performance.now()-t0;return true;}
  if(CHAUFFE_R.t&&now>CHAUFFE_R.t&&LIER.dem!==2&&(froidLanceur()||PAQ.on)){CHAUFFE_R.t=0;LIER.doux=true;try{jadeChauffeNiveau();chauffeRendu();ccConstr('chauffe');}catch(e){console.warn('froid niveau',e);}finally{LIER.doux=false;froidCompte();}} /* (2026-12-10, LE FILM LIE LE RESTE) à froid, la 1re image se lie encore : la passe du niveau neuf (boucle-6-hud.js, une vraie image la faisait) est LANCÉE ici, en doux — le départ d'avance l'attend ; la scène entière repasse par la puce au menu, liée */
  for(let k=0;k<(ORDI_ATT?400:40)&&performance.now()-t0<DENSE_MS;k++){
    const a=denseCle();engChauffe();
    if(denseCle()!==a){DENSE.pas++;continue;}
    /* rien n'a bougé : la chauffe attend une liaison (ou elle a fini ce qu'elle fait avant le départ d'avance) — une tôle pendant ce temps */
    if(CHAUFFE_R.ap>=0&&GAR.chaud&&engChaudI>=0){chauffeGrace();if(!chauffeApres(CHAUFFE_R.ap++))CHAUFFE_R.ap=-1;DENSE.toles++;}
    if(ORDI_ATT&&!FROID.on&&LIER.att.length&&ordiAttente(t0+DENSE_MS))continue; /* ⚠ pas à froid (1re visite) : plus rien n'y attend la puce, et cette attente mangeait la tranche du moteur vif et du départ d'avance (MESURÉ : le film à 26 s au lieu de 16) */
    break;}
  for(let k=0;k<40&&(froidVif()||ordiVif())&&performance.now()-t0<DENSE_MS;k++)try{froidFait(engViveChauffe);}catch(e){break;} /* (LE FILM LIE LE RESTE) à froid : les programmes du second contexte (la toile du moteur vif) sont lancés sous le serpent, sans être lus (engViveCompile) — ils ne tomberont pas au menu */
  if(CHARGE_ORDI&&FROID.lance&&!RICH.pret)try{richInit();}catch(e){console.warn('pluie de richesse',e);} /* (2026-12-14) à froid, sur l'ordinateur : la pluie d'argent du titre (~100 ms de toiles et de formes) naissait dans la 1re vraie image, en pleine boule */
  if(!JADE.geos&&(CHAUFFE_R.fait||FROID.lance))for(let k=0;k<40&&!JADE.geos&&performance.now()-t0<DENSE_MS;k++){const n9=GAB_FOND.n;try{froidFait(jadeGabFond);}catch(e){break;}if(GAB_FOND.n===n9)break;} /* les gabarits de la jade (le départ d'avance de la jade les attend) : tranche après tranche, dans la même image */
  if(PREB.on&&(CHAUFFE_R.fait||FROID.lance)&&performance.now()-t0<DENSE_MS){DENSE.prebFin=t0+DENSE_MS;try{froidFait(function(){prebTick(now);});}finally{DENSE.prebFin=0;}}
  DENSE.ms+=performance.now()-t0;
  return true;}
window.dbgDense=function(){return {ok:DENSE.ok,actif:denseActif(),images:DENSE.img,pas:DENSE.pas,toles:DENSE.toles,caches:PAQ.cachN,cachesFin:PAQ.cachFin,cachesCalculMs:Math.round(PAQ.cachMs||0),cachesMs:PAQ.cachFin?Math.round(PAQ.cachT):null,ms:Math.round(DENSE.ms),duree:DENSE.t0?Math.round((DENSE.tFin||performance.now())-DENSE.t0):0};};
/* ===== LE FILM LIE LE RESTE (2026-12-10, Sacha : « la version mobile met trop de temps à se lancer ; au premier démarrage, ça met trop de temps ») =====
   MESURÉ (banc outils/banc-demarrage/lancement.cjs `--lien 110` : chaque programme met 110 ms à se lier, l'un après l'autre — ce que fait un iPhone dont Metal n'a rien en cache :
   le 1er lancement après une installation ou une mise à jour, relevé le 27/10 sur l'iPhone 15 de Léo ; processeur ×2) : « prêt » à 22,4-23,3 s contre ~7 s cache chaud. Les ~160
   programmes se lient en file à la puce (~18 s), et la chauffe attend à chaque étape que ceux de la précédente soient liés : pendant ce temps le fil du jeu ne fait RIEN, et le
   film ne part qu'au bout. Or la boule du film est faite pour ça : elle tourne tant que la page n'est pas prête (4,6 s au moins, 20 s au plus).
   Désormais, QUAND LA LIAISON EST LENTE (`froidJuge`, mesuré sur la 1re image : au moins 1,2 s de liaison et 45 ms par programme ; cache chaud : ~5 ms, rien ne change), téléphone seulement
   (le chargement dense : INTRO_APRES et TEL_NATIF / ALLEGE) :
   · sous le serpent, une étape de chauffe n'attend plus la liaison de la précédente (`froidLanceur`) : tout le travail du jeu (objets, matières, programmes LANCÉS) se fait d'affilée,
     la puce lie à côté. Une étape dont le dessin hors écran a sauté des programmes pas encore liés n'est pas rejouée tout de suite : elle entre dans la file des rejeux (`FROID.R`) ;
     la scène entière (`chauffeRendu()`) aussi ;
   · le film part dès que tout est lancé (`FROID.lance` ; les tôles et le début du départ d'avance d'abord, comme avant) : la puce continue de lier PENDANT le film, sans une ligne du jeu
     (2e passe, Sacha : « au moins pour le film, c'est le temps de chargement qui est long ») la chauffe se lance PENDANT que la 1re image se lie (boucle-1.js : denseTick sous lierDemarrage ;
     la passe du niveau neuf, CHAUFFE_R.t, est lancée dans denseTick) : le film n'attend plus la liaison de la 1re image ;
   · la boule interroge la puce 5 fois par seconde, sans attente (`froidReste`) ; quand il ne reste que la durée de l'explosion, le jeu dessine ses trois premières images SOUS le film
     (`froidVraie` ; avant, elles se dessinaient sous le serpent — pageCalme les attendait), puis la boule est prête ;
   · la boule n'accepte le toucher qu'une fois cette estimation passée, à 2,5 s près (l'explosion en dure 4) — plafond inchangé : 20 s de boule ;
   · au menu, la chauffe reprend comme elle le fait déjà après un plafond : les rejeux un par image (`froidRejoue`), puis la scène entière, liés ; le JOUER attend la fin comme avant
     (`departAttend` : CHAUFFE_R.fait ne passe à vrai qu'au bout) ; tant que ce n'est pas fini, un programme né DANS un dessin de la scène (les ombres) est lancé sans être lu (`froidRendu`).
   Mêmes étapes, mêmes objets, mêmes programmes, mêmes dessins hors écran : seul le moment change, et seulement à froid. `?sans=froid` : comme avant. `?froid=1` : forcer (banc). `dbgFroid()`. */
const FROID={ok:DENSE.ok&&!PAQ.on&&!/[?&]sans=[^&]*froid/.test(location.search), /* (2026-12-14, LES PAQUETS) éteint sous les paquets : plus rien ne se compile pendant le film */force:/[?&]froid=1\b/.test(location.search),on:false,fini:false,lance:false,msP:0,n0:0,fin:0,finFilm:0,R:[],nR:0,vu:false,tOn:0,tLance:0,tFini:0,reste:0,vraies:-1,tQ:0,tVraie:0};
const FROID_MS=45,FROID_T=1200,FROID_EXPLO=2500,FROID_VRAIES=3;
function froidJuge(finie){ /* (lierDemarrage) pendant que la 1re image se lie : la puce est-elle lente ? `finie` : la 1re image est liée — la durée d'un programme est figée */
  if(!FROID.ok||!LIER.X)return;
  if(FROID.lance)return; /* le film est parti : la durée d'un programme est figée */
  const d=performance.now()-LIER.t0,n=Math.max(1,LIER.n-LIER.att.length); /* lancés moins en attente = liés (la chauffe lancée en plus s'ajoute des deux côtés) */
  if(!FROID.on&&!finie&&(FROID.force||(d>=FROID_T&&d/n>=FROID_MS))){FROID.on=true;FROID.tOn=performance.now();}
  if(FROID.on)FROID.msP=Math.max(FROID.force?1:FROID_MS,Math.min(400,d/n));}
function froidLanceur(){return FROID.on&&!FROID.fini&&denseActif();} /* à froid, sous le serpent : on LANCE sans attendre — (2e passe, Sacha : « au moins pour le film ») ni la liaison de l'étape d'avant, ni celle de la 1re image */
function froidCompte(){ /* (après chaque étape) la file de la puce : les programmes lancés depuis le dernier passage s'ajoutent au bout */
  let n=LIER.n;try{if(ENG_VIVE.r)n+=(ENG_VIVE.r.info.programs||[]).length;}catch(e){} /* le second contexte passe par la même puce */
  if(n>FROID.n0){const t=performance.now();FROID.fin=Math.max(t,FROID.fin)+(n-FROID.n0)*FROID.msP;FROID.n0=n;}}
function froidFait(f){ /* le départ d'avance et les gabarits de la jade attendent la fin de la chauffe (CHAUFFE_R.fait) : à froid, tout LANCÉ leur suffit (du calcul pur, la puce lie à côté) */
  if(!(FROID.lance||PAQ.on)||CHAUFFE_R.fait)return f(); /* (LES PAQUETS) sous les paquets aussi : la chauffe ne tourne qu'au menu, le calcul pur n'a pas à l'attendre */
  CHAUFFE_R.fait=true;try{return f();}finally{CHAUFFE_R.fait=false;}}
function froidRendu(r,sc,cam){ /* un dessin de la scène, à froid, hors course : comme le garde de course (lierCourseRendu), sans son budget — né dans le dessin = lancé, pas lu, pas dessiné cette fois */
  if(!FROID.vu){FROID.vu=true;const P=renderer.info.programs||[];for(let i=0;i<P.length;i++)if(!LIER.vus.has(P[i])){LIER.vus.add(P[i]);LIER.hors.push(P[i]);}} /* ce qui existe déjà hors de la liaison douce a été lié et lu */
  const d=renderer.debug,v=d.checkShaderErrors,r9=GUI.rang,l9=renderer.__ccLier,a9=renderer.__ccAttend;GUI.rang=0;d.checkShaderErrors=false;renderer.__ccLier=true;renderer.__ccAttend=FD.budget&&(sc===scene||sc.__ccFD===1)?froidAttendB:lierAttend; /* (lot 3) né dans un dessin : rang 0 */ /* (2026-12-13, LE FILM DESSINE LE RESTE) au budget : la scène du jeu et les scènes de carrés du film, rien d'autre (une photo, une vignette ne doivent pas manquer d'objets) */
  try{return r.call(renderer,sc,cam);}finally{renderer.__ccLier=l9;d.checkShaderErrors=v;renderer.__ccAttend=a9;GUI.rang=r9;froidCompte();}}
function froidRejoue(){ /* (engChauffe1, après le film, tout lié) une étape de la file, redessinée */
  const k=FROID.R.shift();FROID.nR++;froidRejoueK(k);}
function froidRejoueK(k){
  try{if(k==='atelier'){if(GAR.root&&!garageOn){let q9=[GAR.root];try{q9=q9.concat(burnPools());}catch(e){}chauffeRendu(q9);}}
    else{CHAUFFE_R.saute=0;chauffeDivers(k);}}catch(e){console.warn('froidRejoue',k,e);}}
function ordiVif(){return CHARGE_ORDI&&DENSE.ok&&CHAUFFE_R.fait&&!window.__ccFilmPart&&!CHAUFFE_R.tMenu&&!started&&ENG_VIVE.ok&&!ENG_VIVE.ko&&ENG_VIVE.ch>=0&&performance.now()<25000;} /* (2026-12-14, L'ORDINATEUR CHARGE AUSSI AVANT LE FILM) cache chaud, l'ordinateur compilait les programmes de la toile du moteur vif AU MENU, un moteur par image, lus tout de suite : 4 à 6 images de 45 à 120 ms à l'arrivée. Ils sont lancés sous le serpent, comme à froid */
function froidVif(){return FROID.lance&&!CHAUFFE_R.fait&&ENG_VIVE.ok&&!ENG_VIVE.ko&&ENG_VIVE.ch>=0&&performance.now()-FROID.tLance<6000;} /* le second contexte a encore des moteurs à compiler (6 s au plus après « tout lancé ») */
function froidReste(){ /* les ms que la puce mettra encore à tout lier : ce qui attend × la durée mesurée d'un programme. Une question à la puce, sans attente (COMPLETION_STATUS) */
  let n=0,v=0;try{lierPret();n=LIER.att.length;if(ENG_VIVE.r)v=(ENG_VIVE.r.info.programs||[]).length;}catch(e){} /* le second contexte passe par la même file */
  if(!n)return 0;
  if(GUI.on)return Math.max(guichetReste(),n*8); /* (2026-12-14, LE GUICHET DE LA PUCE) ce que le guichet doit encore envoyer et lire, à la durée qu'il a apprise */
  /* deux lectures, la plus longue gagne : ce que le jeu suit encore (LIER.att), et la file entière servie en série depuis le début (tous les programmes des deux contextes, +10 % pour ceux que le jeu ne suit pas : passes, ciel, ombres — MESURÉ au banc : 158 suivis pour 171 liés) */
  return Math.max((n+v)*FROID.msP,LIER.t0+((renderer.info.programs||[]).length+v)*1.1*FROID.msP-performance.now());}
function froidFilm(){ /* (introPartir) le film part : rend les ms de liaison qui restent (pour la note) */
  if(!FROID.on||FROID.fini)return 0;
  FROID.reste=Math.round(froidReste());FROID.finFilm=performance.now()+FROID.reste;return FROID.reste;}
function froidFilmAttend(){ /* (la boule, à chaque image du film une fois écrite) vrai : le toucher n'est pas encore accepté. La puce est interrogée 5 fois par seconde ; quand il ne reste que la durée de
  l'explosion, le jeu dessine FROID_VRAIES vraies images du menu SOUS le film (la 1re image de la scène : ses tampons, ses états de pipeline — avant, elle se dessinait sous le serpent), puis la boule est prête */
  if(!FROID.on||FROID.fini||!window.__ccFilmPart)return false;
  if(FROID.vraies<0){const t=performance.now();if(t-FROID.tQ<200)return true;FROID.tQ=t;
    if(froidReste()>FROID_EXPLO)return true;
    if(FD.ok&&FROID.lance&&!FD.fini){if(!FD.tR)FD.tR=t;if(t-FD.tR<FD_TARD&&!(FD.d[0]&&FD.d[1]&&FD.lies===LIER.lies))return true;} /* (2026-12-13, LE FILM DESSINE LE RESTE) d'abord la scène par lots (une vraie image coûte bien plus cher qu'un lot) : FD_TARD ms au plus, le temps que les lots aient rattrapé la puce */
    FROID.vraies=FROID_VRAIES;FROID.tVraie=t;return true;}
  return FROID.vraies>0&&performance.now()-FROID.tVraie<3000;}
function froidVraie(){ /* (loop, sous le film) vrai : cette image du jeu se calcule et se dessine quand même, cachée par le film */
  if(FROID.vraies<=0||!FROID.on||FROID.fini)return false;
  if(FD.ok&&FROID.lance){ /* (2026-12-13, LE FILM DESSINE LE RESTE) au budget : une image où un programme a dû attendre son tour ne compte pas — 3 s ou FD_VRAIES images au plus */
    if(performance.now()-FROID.tVraie>3000){FROID.vraies=0;return false;}
    FD.budget=true;FD.b=Math.max(2,FD.np);FD.s=0;FD.img0=window.__imagesJeu|0;FD.nV++;Promise.resolve().then(froidVraieFin);return true;}
  FROID.vraies--;return true;}
function froidNote(){try{if(window.__ccNote)window.__ccNote('chargement3','froid : '+Math.round(FROID.msP)+' ms par programme · lancé à '+(Math.round(FROID.tLance/100)/10)+' s · restait '+(Math.round(FROID.reste/100)/10)+' s de liaison au film · '+FROID.nR+' rejeux · fini à '+(Math.round(FROID.tFini/100)/10)+' s · programmes '+((renderer.info.programs||[]).length)+(FD.ok?' · film : '+FD.passes+' lots, '+FD.couples+' couples, '+FD.neufs+' programmes neufs, '+FD.rejeux+' étapes en '+FD.rejoues+' fois, '+FD.nV+' vraies images, dessins finis à '+(FD.tFini?(Math.round(FD.tFini/100)/10)+' s':'-')+', pire image '+Math.round(FD.pire)+' ms':''));}catch(e){}}
window.dbgFroid=function(){return {ok:FROID.ok,on:FROID.on,fini:FROID.fini,lance:FROID.lance,msParProgramme:Math.round(FROID.msP),file:FROID.R.slice(),rejeux:FROID.nR,resteAuFilm:FROID.reste,tOn:Math.round(FROID.tOn),tLance:Math.round(FROID.tLance),tFini:Math.round(FROID.tFini),enCours:LIER.att.length,dessin:{ok:FD.ok,fini:FD.fini,carres:FD.d.slice(),longues:FD.L.slice(),pas:Math.round(FD.base),lots:FD.passes,couples:FD.couples,neufs:FD.neufs,etapes:FD.rejeux,rejouees:FD.rejoues,repos:FD.repos,vraies:FD.nV,budget:FD.np,pire:Math.round(FD.pire),tFini:Math.round(FD.tFini),finMenu:FD.fin},depart:(function(){try{const c=prebDepCible();return {cible:!!c,volet:!!ecranWipe._on,t:!!CHAUFFE_R.t,enRoute:!!PREB.W,fait:!!PREB.fait,echecs:PREB.echecs,neuf:Math.round(performance.now()-PREB.tNeuf)};}catch(e){return String(e);}})()};};
/* ===== LE FILM DESSINE LE RESTE (2026-12-13, optimisation ultime · démarrage à froid — Sacha : « que le tout premier lancement, celui des nouveaux joueurs, ne fige pas ») =====
   MESURÉ sur l'iPhone 13 Pro juste après l'installation : « prêt en 30,1 s : lier 11 351 ms », 144 programmes à 142 ms, puis un GEL de 4,2 s (getProgramParameter 929 ms).
   REPRODUIT au banc (outils/banc-demarrage/lancement-froid.cjs --froid 1 --cpu 4 --lien 142 --pipe 30 : chaque programme met 142 ms à se lier, et son PREMIER DESSIN bloque 30 ms —
   l'état de pipeline que Metal ne fabrique qu'au premier dessin, voir « LA CHAUFFE DE LA PUCE ») : la liaison ne bloque plus rien, mais les PREMIERS DESSINS tombent en paquets —
   les trois vraies images dessinées sous le film (froidVraie) : 36 programmes dessinés pour la 1re fois dans UNE image, la boule figée 1,7 s puis 0,3 et 0,2 s ; au menu, les
   étapes rejouées une par image (0,2 à 0,3 s chacune) et la scène entière d'un bloc (18 programmes, 459 dessins, 844 tampons : 0,97 s). 42 tâches longues au menu, 4,6 s en tout.
   Or pendant le film la puce lie pendant ~10 s et le fil du jeu ne fait RIEN. Désormais, à froid, la boule tournant, AVANT le toucher (froidTranche, appelée à chaque image du film ;
   elle ne dessine que si le départ d'avance ne demande pas l'image), le jeu dessine hors écran ce qui vient d'être lié, PEU À LA FOIS :
   · les passes de l'image (bloom, ACES…), chacune sur un carré, puis les matières du ciel (cielChauffe) : FD.np programmes neufs au plus par image du film ;
   · la scène entière par LOTS (chauffeRendu en mode lot, froidLotRefuse — toutes les variantes de programme d'une matière regardées) : les couples (matière, géométrie) jamais
     dessinés dont le programme est lié, FD.np programmes neufs et FD_NC × FD.np couples au plus par lot ; rien tant que rien de neuf n'est lié ;
   · les étapes de la file des rejeux (FROID.R) au même budget (froidAttendB), celle de tête quand la puce a avancé de FD_ELIE programmes (FD_REJ essais au plus).
   Le budget suit le surcoût sur le pas du film (FD.base) : +40 ms le divise par deux, moins de +20 ms le remonte (1 à FD_NP) ; au-delà de +60 ms, l'image suivante ne dessine rien.
   La boule est prête au MÊME critère qu'avant (froidReste ≤ FROID_EXPLO), puis les lots ont FD_TARD ms au plus pour rattraper la puce avant les trois vraies images (froidVraie,
   elles aussi au budget). Ce qui reste se finit au menu, au budget (engChauffe1 : lots, puis étapes une par une) : plus de bloc de la scène entière.
   MESURÉ au banc (--froid 1 --cpu 4 --lien 142 --pipe 30, même carte, 2+2 passages alternés) : pire image du film 1,85 s → 0,72 s, pire image du menu 0,9 s → 0,17 s,
   tout fini 44,8 → 40,5 s ; la boule est prête ~3 s plus tard (37,5 → 40,5 s).
   Mêmes programmes, mêmes dessins hors écran, même image : seul le moment change, et seulement à froid (FROID.on). `?sans=filmdessine` : comme avant. `dbgFroid().dessin`. */
const FD={ok:FROID.ok&&!/[?&]sans=[^&]*filmdessine/.test(location.search),lot:null,F:null,passe:false,budget:false,b:0,s:0,sL:0,np:1,tP:0,base:17,oeuvre:0,tQ:0,lies:-1,liesE:-1,rej:0,rejL:0,tR:0,fini:false,img0:0,nV:0,fin:0,sq:null,
  d:[0,0],l:[-1,-1],e:[0,0],passes:0,couples:0,neufs:0,rejeux:0,rejoues:0,repos:0,pire:0,tFini:0,L:[]};
const FD_NP=4,FD_NC=40,FD_REJ=8,FD_ELIE=4,FD_VRAIES=8,FD_TARD=4000,FD_FIN=240;
function froidAttendB(p){ /* (three, setProgram) comme lierAttend, avec un budget : FD.b programmes dessinés pour la 1re fois dans ce dessin, les autres attendent le suivant (FD.s : combien ont attendu) */
  if(p.__ccAtt===1){LIERC.sautes++;FD.sL++;return false;} /* FD.sL : ceux qui se lient encore */
  if(!LIER.vus.has(p)){LIER.vus.add(p);LIER.att.push(p);LIER.n++;p.__ccAtt=1;p.__ccT=LIER.tLance=performance.now();LIERC.nes++;FD.sL++;return false;}
  if(GUI.on&&lierGuichetAttend(p)){FD.sL++;return false;} /* (2026-12-14, LE GUICHET DE LA PUCE) */
  if(FD.b<=0){FD.s++;return false;}
  FD.b--;p.__ccPret=true;return true;}
function froidLotRefuse(lot,o,pr,cle){ /* (chauffeRendu, mode lot) vrai : cet objet n'est pas de ce lot */
  if(!cle)return true;
  if(lot.F.has(cle))return true; /* déjà dessiné par un lot d'avant */
  let neuf=0;const M=Array.isArray(o.material)?o.material:null,n=M?M.length:1,Q=lot.Q;Q.length=0;
  for(let i=0;i<n;i++){const m=M?M[i]:o.material,X=m&&renderer.properties.get(m),V9=X&&X.programs; /* ⚠ une matière a UN programme par variante (instancié ou non, éclairage…) et le dessin prend celle qu'il lui faut, pas forcément currentProgram : toutes regardées */
    if(!X||!X.currentProgram){lot.reste++;lot.neufs++;return true;} /* jamais compilée : lancée à la fin du crible */
    if(V9&&V9.size>1)V9.forEach(function(p){Q.push(p);});else Q.push(X.currentProgram);}
  for(let i=0;i<Q.length;i++){const p=Q[i];
    if(p.__ccAtt===1){lot.reste++;return true;} /* se lie encore */
    if(!LIER.vus.has(p)){LIER.vus.add(p);LIER.att.push(p);LIER.n++;p.__ccAtt=1;p.__ccT=LIER.tLance=performance.now();lot.reste++;return true;} /* né hors de la liaison douce : suivi, pris au lot suivant */
    if(p.__ccPret!==true&&!lot.P.has(p))neuf++;}
  if(lot.n&&(lot.nc<=0||neuf>lot.np)){lot.reste++;return true;} /* le lot est plein (un couple au moins par lot) */
  for(let i=0;i<Q.length;i++)if(Q[i].__ccPret!==true)lot.P.add(Q[i]);
  lot.F.add(cle);lot.n++;lot.nc--;lot.np-=neuf;lot.nN+=neuf;return false;}
function froidLot(){ /* un lot de la scène, dessiné hors écran */
  if(!FD.F)FD.F=new Set();
  const lot=FD.lot={F:FD.F,P:new Set(),Q:[],np:FD.np,nc:FD.np*FD_NC,n:0,nN:0,reste:0,neufs:0},d0=LIER.doux,p0=FD.passe;LIER.doux=true;FD.passe=true;
  try{chauffeRendu();}finally{LIER.doux=d0;FD.passe=p0;FD.lot=null;if(FROID.on)froidCompte();}
  FD.passes++;FD.couples+=lot.n;FD.neufs+=lot.nN;return lot;}
function froidCarres(sc,rt){ /* une scène de carrés (passes, ciel) dessinée hors écran, au budget. Rend 2 : tout y est passé · 1 : des programmes dessinés, il en reste · 0 : rien de prêt */
  const c9=renderer.getRenderTarget(),b0=FD.np;FD.budget=true;FD.passe=true;FD.b=b0;FD.s=FD.sL=0;sc.__ccFD=1;
  try{renderer.setRenderTarget(rt);renderer.render(sc,camera);}finally{renderer.setRenderTarget(c9);FD.budget=false;FD.passe=false;}
  FD.neufs+=b0-FD.b;let reste=0;for(const q of sc.children){const m=q.material;if(!m||m.visible===false)continue;const p=renderer.properties.get(m).currentProgram;if(!p||p.__ccPret!==true)reste++;} /* ce qui se lie encore est caché par lierScene, pas compté par le budget : on relit les programmes */
  return reste?(FD.b<b0?1:0):2;}
function froidPasses(){ /* les matières des passes de l'image, chacune sur un carré (les mêmes que lierPasses) */
  if(!POST_ON||!composer||!CHAUFFE_R.rt)return 2;
  if(!FD.sq){try{if(bloomPass&&bloomPass._plieMat)bloomPass._plieMat();}catch(e){}
    const sc=new THREE.Scene(),geo=new THREE.PlaneGeometry(2,2),vu=new Set(),ex=lierPassesInutiles();
    const prend=function(m){if(m&&m.isMaterial&&!vu.has(m)&&!(ex&&ex.has(m))){vu.add(m);const q=new THREE.Mesh(geo,m);q.frustumCulled=false;sc.add(q);}};
    for(const p of composer.passes||[])for(const k in p){const x=p[k];if(Array.isArray(x))x.forEach(prend);else prend(x);if(x&&x.material)prend(x.material);}
    FD.sq=sc;}
  const r=froidCarres(FD.sq,CHAUFFE_R.rt);
  if(r===2)froidSqLibre();
  return r;}
function froidSqLibre(){ /* (2026-12-13, petite fuite) la scène de carrés des passes et sa géométrie 2×2 rendues, que la tâche soit finie OU abandonnée (FD.d[0]) ; les matières sont celles du composer, gardées */
  if(!FD.sq)return;try{FD.sq.children[0]&&FD.sq.children[0].geometry.dispose();}catch(e){}FD.sq=null;}
function froidCiel(){ /* les 9 matières du ciel, sur leurs cibles 8×8 (cielChauffe ne les redessinera pas) */
  if(!CIEL2.on||!CIEL2.ch||CIEL2.chFait)return 2;
  const t0=skyU.uBasTex.value;let fini=true,oe=false;skyU.uBasTex.value=CIEL2.ch.a.texture;
  try{for(const e of CIEL2.ch){if(e.fait)continue;const r=froidCarres(e.sc,e.rt);if(r===2){e.fait=1;oe=true;}else{fini=false;if(r===1)oe=true;}break;}
    if(fini)for(const e of CIEL2.ch)if(!e.fait)fini=false;}
  finally{skyU.uBasTex.value=t0;}
  if(fini){CIEL2.chFait=true;return 2;}
  return oe?1:0;}
function froidEtape(){ /* l'étape en tête de la file des rejeux, au budget. Rend 2 : la file est vide · 1 : jouée · 0 : jouée, mais elle attend encore la puce */
  if(!FROID.R.length)return 2;
  const k=FROID.R[0],d0=LIER.doux,p0=FD.passe;FD.budget=true;FD.passe=true;FD.b=FD.np;FD.s=FD.sL=0;LIER.doux=true;CHAUFFE_R.saute=0;
  try{froidRejoueK(k);}finally{LIER.doux=d0;FD.budget=false;FD.passe=p0;if(FROID.on)froidCompte();}
  FD.rejoues++;FD.neufs+=FD.np-FD.b;
  const fin=function(){FROID.R.shift();FROID.nR++;FD.rej=FD.rejL=0;FD.rejeux++;FD.liesE=-1;};
  if(FD.s){if(++FD.rej>=FD_REJ)fin();return 1;} /* un programme en trop : rejouée à l'image suivante (FD_REJ fois au plus) */
  if(CHAUFFE_R.saute||FD.sL){FD.liesE=LIER.lies;if(!LIER.att.length&&++FD.rejL>=3)fin();return FD.b<FD.np?1:0;} /* un de ses programmes se lie encore : rejouée quand la puce a avancé */
  fin();return 1;}
function froidCarresTache(i,f){ /* une tâche à carrés (0 les passes, 1 le ciel). Rend 2 : faite · 1 : a dessiné · 0 : attend la puce */
  if(FD.d[i])return 2;
  if(FD.l[i]===LIER.lies&&LIER.att.length)return 0; /* rien de neuf n'est lié depuis le dernier essai */
  let r=2;try{r=f();}catch(e){console.warn('froidCarres',i,e);}
  if(r===2){FD.d[i]=1;if(!i)froidSqLibre();return 2;}
  if(r===1){FD.l[i]=-1;return 1;}
  FD.l[i]=LIER.lies;if(!LIER.att.length&&++FD.e[i]>3){FD.d[i]=1;if(!i)froidSqLibre();} /* tout lié et rien ne passe : laissée (son 1er dessin se fera au menu, comme avant) */
  return 0;}
function froidTranche(now,libre){ /* (la boule, après le dessin de CHAQUE image du film, avant le toucher) vrai : cette image du film a servi (ou se repose). `libre` : le départ d'avance ne demande pas cette image */
  if(!FD.ok||!FROID.on||FROID.fini||!FROID.lance||FD.fini||SANS_CHAUFFE)return false;
  const dt=FD.tP?now-FD.tP:0,oe=FD.oeuvre;FD.tP=now;FD.oeuvre=0;
  if(FROID.vraies>0)return false; /* les vraies images du menu se dessinent : rien d'autre */
  if(oe){const x=dt-FD.base;if(dt>FD.pire)FD.pire=dt;if(x>120&&FD.L.length<12)FD.L.push([Math.round(performance.now()),Math.round(dt),oe]);
    if(x>40)FD.np=Math.max(1,FD.np>>1);else if(x<20&&FD.np<FD_NP)FD.np++; /* l'image d'avant a dessiné : le budget suit ce qu'elle a coûté en plus du pas du film */
    if(x>60){FD.repos++;return true;}} /* trop longue : celle-ci ne dessine rien, le film reprend son pas */
  else if(dt>0&&dt<60)FD.base+=(dt-FD.base)*.1; /* le pas du film quand le jeu ne dessine rien (60 ou 30 images par seconde) */
  if(!libre)return false; /* le départ d'avance d'abord (MESURÉ : une image sur deux prise ici, il finissait 10 s plus tard et la boule avec lui) */
  const t=performance.now();
  if(t-FD.tQ>=100){FD.tQ=t;try{lierPret();}catch(e){}} /* la puce interrogée 10 fois par seconde, sans attente */
  try{
    if(froidCarresTache(0,froidPasses)===1){FD.oeuvre='passes';return true;}
    if(froidCarresTache(1,froidCiel)===1){FD.oeuvre='ciel';return true;}
    if(FD.lies!==LIER.lies){ /* la scène par lots : seulement si quelque chose de neuf est lié depuis le dernier lot vide */
      const lot=froidLot();
      if(lot.n){FD.lies=-1;FD.oeuvre='lot';chauffeGrace();return true;}
      FD.lies=LIER.lies;}
    if(FROID.R.length){ /* les étapes rejouées, dans l'ordre où la puce les lie : celle de tête, quand la puce a avancé de FD_ELIE programmes (ou tout lié) */
      if(!LIER.att.length||FD.liesE<0||LIER.lies-FD.liesE>=FD_ELIE){const k=FROID.R[0];if(froidEtape()===1){FD.oeuvre='etape '+k;chauffeGrace();return true;}}
      return false;}
    if(FD.d[0]&&FD.d[1]&&!LIER.att.length&&FD.lies===LIER.lies){FD.fini=true;FD.tFini=t;} /* tout est lié, tout est dessiné : il ne reste que les vraies images */
  }catch(e){console.warn('froidTranche',e);FD.fini=true;}
  return false;}
function froidVraieFin(){ /* (après une vraie image sous le film) comptée si elle a été dessinée sans qu'un programme attende son tour */
  FD.budget=false;
  if((window.__imagesJeu|0)!==FD.img0&&(!FD.s||FD.nV>FD_VRAIES)&&FROID.vraies>0)FROID.vraies--;} /* FD_VRAIES images au plus à attendre qu'aucun programme ne passe son tour, puis les trois comptent quoi qu'il arrive */
function engChauffe1(){
  if(ENG_BB.length){const g=ENG_BB.shift();try{if(!g.userData.bb&&!g.parent)g.userData.bb=new THREE.Box3().setFromObject(g);}catch(e){}chauffeGrace();return;} /* (2026-10-31) la boîte de cadrage d'un moteur gardé, dans SA propre image (voir ENG_BB) */
  if(atelierChauffe()){chauffeGrace();return;} // (chasse aux gels) L'ATELIER D'ABORD : c'est lui que JOUER montre dans la seconde
  if(PAQ.on&&!PAQ.caches){PAQ.caches=1;chauffeGrace();try{guichetPour('caché (menu)',function(){compileDoux(scene,camera);});if(PAQ.niveau){PAQ.niveau=0;jadeChauffeNiveau();ccConstr('chauffe');}}catch(e){}return;} /* (2026-12-14, LES PAQUETS) le caché de la scène (les effets de course en réserve), que le paquet « menu » a laissé : en tête du paquet « course » */
  if(PAQ.on&&!PAQ.course&&engChaudI<0&&CHAUFFE_R.div>=paqOrdre(CHAUFFE_PAQ.length).nc)paqCoursePrete(); /* tout ce que la première course demande est lié (engChauffe n'arrive ici que tout lié) : le JOUER n'attend plus */
  if(PAQ.on&&PAQ.course&&PAQ.ciel<2){chauffeGrace();if(!PAQ.ciel){PAQ.ciel=1;cielChauffeLance();}else{PAQ.ciel=2;cielChauffe();}return;} /* le ciel (ses 9 programmes, 2 affichés au menu) : avec le reste */
  if(FROID.R.length&&!froidLanceur()){chauffeGrace();if(FD.ok&&FD.F){FD.np=1;froidEtape();}else froidRejoue();return;} /* (2026-12-13, LE FILM DESSINE LE RESTE) ce que le film n'a pas eu le temps de rejouer : au menu, au budget d'un programme neuf par image */ /* (LE FILM LIE LE RESTE) après le film : les étapes dont le dessin avait sauté des programmes pas encore liés, une par image, liées (engChauffe a attendu lierPret) */
  if(engChaudI<0){chauffeGrace();const k9=CHAUFFE_R.div;CHAUFFE_R.saute=0;CHAUFFE_R.tr=1;const r9=chauffeDivers(k9);CHAUFFE_R.tr=0;if(CHAUFFE_R.encore){CHAUFFE_R.encore=0;return;} /* (2026-11-01) une étape en plusieurs images : rejouée tant qu'il en reste */if(CHAUFFE_R.saute&&froidLanceur())FROID.R.push(k9); /* (LE FILM LIE LE RESTE) à froid : rejouée au menu, liée — pas tout de suite */else if(CHAUFFE_R.saute&&CHAUFFE_R.rejoue!==k9){CHAUFFE_R.rejoue=k9;return;}CHAUFFE_R.div=k9+1;if(!r9)engChaudI=0;return;} /* (LA LIAISON EN ARRIÈRE-PLAN) une étape dont le dessin a sauté des programmes en cours de liaison est rejouée une fois, liée */ // d'abord ce qui peut naître à N'IMPORTE quel moment de la course (pigeons, trace, ville) — (chasse aux gels) une étape par image
  if(engChaudI>ENGINE_TIERS.length){if(!CHAUFFE_R.fait){if(froidLanceur()){if(!FROID.lance){FROID.lance=true;FROID.tLance=performance.now();}return;} /* (LE FILM LIE LE RESTE) à froid : tout est LANCÉ ; la scène entière passe par la puce au menu, liée */
    if(FD.ok&&FD.F&&FROID.on&&!FROID.fini&&FD.fin<FD_FIN){chauffeGrace();const l9=froidLot();FD.fin++;if(l9.n||l9.reste)return;CHAUFFE_R.fait=true;CHAUFFE_R.tFait=performance.now();FROID.fini=true;FROID.tFini=CHAUFFE_R.tFait;froidNote();return;} /* (2026-12-13, LE FILM DESSINE LE RESTE) le film a déjà dessiné la scène par lots : au menu, seulement ce qui manque encore, par lots aussi — plus la scène entière d'un bloc */
    chauffeGrace();CHAUFFE_R.saute=0;const n9=LIERC.nes+LIERC.sautes;chauffeRendu();if((CHAUFFE_R.saute||(FROID.on&&!FROID.fini&&LIERC.nes+LIERC.sautes!==n9))&&!CHAUFFE_R.refait){CHAUFFE_R.refait=1;return;}CHAUFFE_R.fait=true;CHAUFFE_R.tFait=performance.now();if(PAQ.on){if(!PAQ.course)paqCoursePrete();PAQ.tFini=CHAUFFE_R.tFait;}if(FROID.on&&!FROID.fini){FROID.fini=true;FROID.tFini=CHAUFFE_R.tFait;froidNote();}return;} // (tour 2) les moteurs prêts : toute la scène passe une fois par la puce
    if(CHAUFFE_R.ap>=0&&!ecranWipe._on&&!GAR.go&&!CHUTE.go&&(PREB.W?PREB.fait:(!PREB.on||!prebDepCible()||performance.now()-CHAUFFE_R.tFait>15000))){chauffeGrace();if(!chauffeApres(CHAUFFE_R.ap++))CHAUFFE_R.ap=-1;} // (2026-10-24) les tôles des voitures, une par image, le départ d'avance prêt (voir chauffeApres) — (2026-10-28) jamais pendant un lâcher ou un piqué (LE DÉPART ATTEND LA CHAUFFE : une tôle de 1,9 s sous le voile retarderait la course)
    return;}
  chauffeGrace();
  try{
    const g=engChaudI<ENGINE_TIERS.length?mkEngine(engChaudI):new THREE.Mesh(engVigFeuGeo,engVigFeuMat); // dernier tour : la flamme
    engChaudI++;
    engVigScene.add(g);renderer.compile(engVigScene,engVigCam);engVigScene.remove(g);
    if(ENG_GARDER&&engChaudI<=ENGINE_TIERS.length){if(!ENG_PRET[engChaudI-1]){g.userData.garde=true;ENG_PRET[engChaudI-1]=engLeger(g);ENG_BB.push(g);}return;} /* (2026-10-31) LES MOTEURS GARDÉS : la course le reprend tel quel (voir ENG_PRET) */
    const vus=new Set(); // ⚠ une matière sert souvent à PLUSIEURS pièces du moteur : on ne la juge qu'une fois (sinon la matière gardée était libérée à la pièce suivante)
    g.traverse(function(o){if(!o.isMesh)return;
      if(o.geometry&&o.geometry!==engVigFeuGeo&&!(o.geometry.userData&&o.geometry.userData.partage))o.geometry.dispose();
      const m=o.material;if(!m||Array.isArray(m)||vus.has(m))return;vus.add(m);
      const p=renderer.properties.get(m).currentProgram,k=p&&p.cacheKey;
      if(k&&!ENG_GARDE.has(k)){ENG_GARDE.set(k,m);return;} // la 1re matière de ce programme reste en vie
      if(m!==engVigFeuMat)m.dispose();});
  }catch(e){engChaudI=ENGINE_TIERS.length+1;}
}
/* (perf, lot 4) CE QUI NAÎT EN COURSE POUR LA 1re FOIS se compile au menu aussi — MESURÉ : le 1er vol de PIGEONS (2 shaders, à une
   heure aléatoire en pleine course) et la 1re TRACE de gomme (1 shader, au 1er dérapage). Un pigeon est posé le temps d'une compilation
   (géométries et matières partagées : rien à libérer), la trace est créée d'avance (900 quads à zéro, invisibles). Et la chauffe de la
   VILLE, qui attendait 2,5 s de menu : un joueur pressé la ratait, et la 1re ville compilait en pleine course (3 shaders, ~200 ms). */
/* LA CHAUFFE DE LA PUCE (2026-09-27, tour 2 — « on repasse en mode pixel assez vite après avoir lancé »). `renderer.compile` ne fait
   que LIER les programmes WebGL. Sur iPhone, Safari traduit en Metal, et Metal ne fabrique le vrai programme de la puce (l'« état de
   pipeline ») qu'au PREMIER DESSIN, pour chaque combinaison programme × mélange × profondeur × format de cible : 10 à 50 ms de gel
   chacun, invisibles à notre compteur `linkProgram`. Les premières secondes de course en empilaient des dizaines (chaque objet vu pour
   la 1re fois : dauphins, tranches de piste lointaines, nuages, gerbes…), et les à-coups faisaient dévaler la résolution. Désormais on
   DESSINE tout une fois, HORS écran (une cible 8×8 au MÊME format que la vraie — les états de pipeline en dépendent), tout rendu
   visible et sans tri de champ, les lumières intouchées (leur nombre changerait les programmes) : au menu une fois, et à chaque
   construction de niveau. Les géométries montent au GPU du même coup (elles montaient elles aussi au 1er dessin, en plein vol). */
const CHAUFFE_R={t:0,rt:null,fait:false,div:0,ap:0,saute:0,rejoue:-1,refait:0}; // ap : l'étape des tôles des voitures (chauffeApres ; -1 = finies)
/* ===== LE CHARGEMENT SOUS LA BOULE (2026-11-05, passe perf mobile 2, A2.a) =====
   MESURÉ (Chrome iPhone émulé ×4, palier 0) : avant que l'intro soit touchable, la TÊTE du script bâtissait d'un bloc la 1re piste + la caisse du menu (`init.js`, ~0,9 s) et
   l'atelier d'accueil (`garAccueil`, ~0,6 s), puis la boule tournait ≥ 4,6 s SANS que le jeu fasse rien. Désormais ces blocs sont des ÉTAPES (`chargeEtape`) : la tête du script
   ne fait que les inscrire, la boucle en exécute UNE par image (`chargementTick`, en tête de loop(), sans dessiner), dans l'ordre d'inscription, donc l'ordre d'avant ; la boule
   (intro-161.js) n'est « prête » qu'une fois la file vide (`__ccCharge`), et l'ouverture du jeu (`reveler` : toucher, intro sautée ou plantée) vide ce qui reste d'un trait
   (`__ccChargeTout`). Au-delà de 15 s on vide d'un bloc. `?chargement=0` = tout en tête de script, comme avant. */
const CHARGEMENT={on:!/[?&]chargement=0\b/.test(location.search),fini:false,E:[],t0:0,ms:[]};
if(!CHARGEMENT.on)CHARGEMENT.fini=true;
function chargeEtape(nom,fn){ if(CHARGEMENT.fini){fn();return;} CHARGEMENT.E.push([nom,fn]); }
function chargementPas(){ if(!CHARGEMENT.lay&&window.__ccSondeTache){CHARGEMENT.lay=1;const a9=performance.now();try{void document.body.offsetHeight;}catch(_){}try{if(window.__ccSondeCrea)window.__ccSondeCrea('layout-1er',a9,performance.now()-a9);}catch(_){}} /* (2026-11-07, OPTI ULTIME : « le 1er style/layout du DOM entier, natif, 640-1340 ms ? ») pendant le guet seulement : un layout forcé avant la 1re étape, chronométré */
  const e=CHARGEMENT.E.shift();if(!e){CHARGEMENT.fini=true;return;}
  const t9=performance.now();try{e[1]();}catch(x){console.warn('chargement · '+e[0],x);try{window.__ccNote('panne','chargement '+e[0]+' · '+(x&&x.message||x),x&&x.stack&&String(x.stack).split('\n')[1]);}catch(_){}}
  CHARGEMENT.ms.push([e[0],Math.round(performance.now()-t9)]);try{if(window.__ccSondeTache)window.__ccSondeTache(e[0],t9,performance.now()-t9);}catch(_){} /* (2026-11-06) la SONDE du serpent (debut-corps.html) apprend quelle étape recouvre un trou */if(!CHARGEMENT.E.length)CHARGEMENT.fini=true; }
/* (2026-11-07, OPTI ULTIME) UNE ÉTAPE EN TRANCHES : `mk` rend un générateur (newTrackG) ; sur téléphone, chaque image du chargement en mène `ms` millisecondes (PISTE_TRANCHE : la route rend la main entre deux tranches)
   puis rend l'image — la boule du film d'intro, la seule chose qui bouge sous le serpent, ne voit plus un bloc de 650 ms. Même code, mêmes tirages, même ordre qu'un trait. Ordinateur, `?chargement=0`, `?tranches=0` : d'un trait. */
function chargeTranches(nom,mk,ms){
  chargeEtape(nom,function(){
    const g=mk();
    if(CHARGEMENT.fini||!CHARGEMENT.on||!(ALLEGE||TEL_NATIF||CHARGE_ORDI)||/[?&]tranches=0\b/.test(location.search)){while(!g.next().done);return;}
    const ms9=DENSE.ok?Math.max(ms,DENSE_MS):ms; /* (2026-11-13, LE CHARGEMENT DENSE) sous le serpent (téléphone, INTRO_APRES : rien d'autre ne bouge à l'écran que le serpent, dessiné hors de la page), des tranches de DENSE_MS au lieu de 6-8 ms : ~3 fois moins d'images pour la même piste */
    const suite=function(){let r;PISTE_TRANCHE=ms9;try{const t0=performance.now();do{r=g.next();}while(!r.done&&performance.now()-t0<ms9);}finally{PISTE_TRANCHE=Infinity;}
      if(!r.done)CHARGEMENT.E.unshift([nom,suite]);};
    suite();
  });
}
/* (2026-11-07, OPTI ULTIME : « 10 envois de textures (texImage2D) dans une même image ») LES TEXTURES DU MENU MONTENT UNE À UNE : sous le serpent, une par pas de tranche (chargeTranches), au lieu de toutes d'un coup
   au 1er dessin (la chauffe, la 1re image). Seulement celles des objets VISIBLES de la scène (la chauffe, elle, montrera aussi le caché : rien de plus au GPU que ce qu'elle monterait) ; une texture dont l'image
   n'est pas prête (ni image chargée, ni canevas, ni octets) est laissée au 1er dessin. `?textures=0` = avant. */
function* chargeTexturesG(){
  if(/[?&]textures=0\b/.test(location.search))return;
  const vus=new Set(),L=[];
  const prete=function(t){const im=t&&t.image;return !!im&&!t.isCubeTexture&&!t.isDepthTexture&&!t.isVideoTexture&&!t.isCompressedTexture&&im.complete!==false&&!!(im.data||im.nodeName||(typeof ImageBitmap!=='undefined'&&im instanceof ImageBitmap)||(typeof OffscreenCanvas!=='undefined'&&im instanceof OffscreenCanvas));};
  const ajoute=function(t){if(t&&t.isTexture&&!vus.has(t)){vus.add(t);if(prete(t))L.push(t);}};
  scene.traverseVisible(function(o){const m9=o.material;if(!m9)return;for(const m of (Array.isArray(m9)?m9:[m9])){for(const k in m){const v=m[k];if(v&&v.isTexture)ajoute(v);}
    if(m.uniforms)for(const k in m.uniforms){const u=m.uniforms[k];if(u&&u.value&&u.value.isTexture)ajoute(u.value);}}});
  yield;
  for(const t of L){try{renderer.initTexture(t);}catch(e){}yield;}
}
function chargementTout(){ while(!CHARGEMENT.fini)chargementPas(); }
/* ===== LE FILET DES 15 S NE VIDE PLUS D'UN BLOC (2026-12-15, retour-iphone-fable, lot B — passation/RETOUR-IPHONE-V1767.md : « JS image loop 3617 + étape piste 474, fil bloqué ») =====
   MESURÉ sur l'iPhone 13 Pro chaud (v1767, état thermique 2) : la 1re image de la boucle tombe vers 4,7 s, et à 19,7 s — 15 s plus tard, pile — UNE image calcule 3,6 s : le filet
   ci-dessous vidait tout ce qui restait des étapes d'un trait (la fin de la piste, la caisse, les textures, l'atelier), et la même image enchaînait sur le paquet « menu ».
   REPRODUIT au banc (outils/banc-demarrage/lancement-froid.cjs --iphone 1 --cpu 6) : « trou 13312 ms · JS image loop 12957 + étape garage 2770 ». Sur un téléphone lent, 15 s
   ne sont pas une panne : le fil est pris ailleurs (la lecture du script, la préparation du film, les minuteurs), les étapes avancent quand même, une par image.
   Désormais, au téléphone (ALLEGE ou TEL_NATIF) : plus de vidage d'un bloc — les étapes continuent en tranches, à leur budget. Rien ne peut rester en plan : chaque image en fait
   au moins une, et le film garde son propre plafond (INTRO_PLAFOND, moteur/intro-161.js), qui ouvre le jeu et vide ce qui reste (`__ccChargeTout`).
   Et une image ne s'arrête plus à UNE étape quand elle n'a rien coûté : sous le serpent (le chargement dense), elle enchaîne les étapes légères (moins de 12 ms) jusqu'à DENSE_MS ms — les étapes
   d'une milliseconde (polices, départ, atelier déjà prêt) ne prennent plus chacune une image entière. Même ordre, mêmes étapes. L'ordinateur : comme avant. `?sans=filetdoux` : comme avant. */
const CHARGE_DOUX=!/[?&]sans=[^&]*filetdoux/.test(location.search);
function chargementTick(now){ if(CHARGEMENT.fini)return false;
  const doux=CHARGE_DOUX&&(ALLEGE||TEL_NATIF)&&!window.__ccFilmPart; /* le film décidé (son plafond, des étapes encore là) : ce qui reste se vide d'un bloc, dans le noir d'avant le film (INTRO_DRAIN), pas sous la boule */
  if(!CHARGEMENT.t0)CHARGEMENT.t0=now;if(!doux&&now-CHARGEMENT.t0-(window.__ccCacheEntre?window.__ccCacheEntre(CHARGEMENT.t0,now):0)>15000){chargementTout();return false;} /* (2026-12-15, lot E, ?sans=tempsvu) le filet des 15 s sans le temps passé page cachée : voir LE TEMPS VU, page/debut-corps.html */
  const t9=performance.now();let d9=0;do{const a9=performance.now();chargementPas();d9=performance.now()-a9;}while(doux&&DENSE.ok&&d9<12&&!CHARGEMENT.fini&&performance.now()-t9<DENSE_MS); /* on n'enchaîne qu'après une étape légère : une étape lourde garde son image à elle */
  return true; }
/* ===== LES PHOTOS QU'ON VOIT (2026-11-13, demarrage-vite : « au lancement, photoTour 100 à 1 143 ms sous le serpent ») =====
   MESURÉ (banc du lancement, ×4) : la bande du GARAGE (#gStrip) demandait ses photos sans dire quelle carte les attend — la file les prenait donc toutes, en vue ou non :
   8 photos sous le serpent (140 à 700 ms chacune, avec la liaison de leurs programmes), alors que l'accueil n'en montre AUCUNE. Désormais (téléphone : ALLEGE), la
   bande donne sa carte : la photo attend que la carte soit EN VUE (garage ouvert : la rafale sous le volet la prend, ou la file au repos) ; et sous le serpent du
   lancement (le chargement dense) aucune photo n'est prise. Les photos gardées (PHDB) arrivent comme avant, sans rien prendre. `?sans=photovue` : comme avant. */
const PHOTO_VUE=(ALLEGE||CHARGE_ORDI)&&!/[?&]sans=[^&]*photovue/.test(location.search);
const PHOTO_APRES=(ALLEGE||CHARGE_ORDI)&&!/[?&]photoapres=0\b/.test(location.search);document.addEventListener('cc:revele',function(){CHAUFFE_R.tMenu=performance.now();}); /* (A2.d) l'instant où le menu paraît : les photos de caisses attendent la fin de la chauffe, 12 s au plus (voir photoCalme) */
function photoInvVu(){try{const e=document.getElementById('gInv');return !!(e&&e.getBoundingClientRect().width>0&&getComputedStyle(e).visibility!=='hidden');}catch(x){return false;}}
window.__ccCharge=function(){return CHARGEMENT.fini;};window.__ccChargeTout=chargementTout;window.dbgChargement=function(){return {on:CHARGEMENT.on,fini:CHARGEMENT.fini,reste:CHARGEMENT.E.map(function(e){return e[0];}),ms:CHARGEMENT.ms};};
/* (2026-12-24, chargement de l'ordinateur) UN PROGRAMME LIÉ LE RESTE. chauffeRendu redemandait à la puce, à chaque étape de chauffe, l'état de TOUS les programmes de la scène (~150). Chrome ne répond sans
   attendre que pour les derniers liés ; pour les autres, la question fait la queue derrière tout ce que la puce a à faire : 2,2 s au menu, 1,3 s sous le serpent (MESURÉ, PC chargé). La réponse « lié » est
   gardée sur le programme (`__ccLie`) : elle ne change jamais. L'ordinateur seulement (au téléphone, le guichet répond déjà sans rien demander). `?sans=dejalie` : tout redemander, comme avant. */
const DEJA_LIE=CHARGE_ORDI&&!/[?&]sans=([^&]*,)?dejalie(,|&|$)/.test(location.search);
function chauffeRendu(que){ try{ // `que` (chasse aux gels) : ne dessiner QUE ces sous-arbres, sous l'éclairage de la scène (l'atelier, au menu)
  if(!CHAUFFE_R.rt){const t9=(composer&&composer.renderTarget1)?composer.renderTarget1.texture.type:THREE.UnsignedByteType;
    CHAUFFE_R.rt=new THREE.WebGLRenderTarget(8,8,{format:THREE.RGBAFormat,type:t9,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});}
  // ⚠ `que` : la scène ne garde, le temps du dessin, que ses LUMIÈRES et ces sous-arbres — toutes les lumières sont des enfants DIRECTS de la
  // scène (leur nombre est écrit dans les programmes : en perdre une ferait compiler pour rien). Pas de passe d'ombre : la carte d'ombre
  // de l'image suivante reste celle de la vraie scène.
  const kids=scene.children,sm=renderer.shadowMap,sa=sm.autoUpdate,sn=sm.needsUpdate;
  const lot=que?null:FD.lot; /* (2026-12-13, LE FILM DESSINE LE RESTE) un LOT : seuls les couples jamais dessinés, liés, et dans le budget (froidLotRefuse) ; pas de passe d'ombre non plus */
  if(que){scene.children=kids.filter(function(o){return o.isLight||que.indexOf(o)>=0;});sm.autoUpdate=false;sm.needsUpdate=false;}
  else if(lot){sm.autoUpdate=false;sm.needsUpdate=false;}
  const vis=[],cul=[],off=[],caches9=[];let ob9=null,cib9; /* (2026-11-08, RND-N07) hissés AVANT le try : le finally rend la scène en l'état même si un dessin lève (onBeforeRender, visibilités, frustumCulled, cible) */
  try{
  if(que)renderer.compile(scene,camera); // le sous-arbre compilé SEUL (compile() parcourt aussi le caché) — pas toute la scène
  // Un objet CACHÉ dont la matière n'a encore jamais été compilée reste caché : on prépare le dessin de ce qui existe, on ne compile
  // rien d'inutile (mesuré : 4 programmes au 1er portail pour des objets qui ne s'affichent jamais — 100-400 ms perdus sur iPhone).
  const vus=new Set(),sansP=[];
  /* (2026-09-28, chasse aux gels) UN DESSIN PAR COUPLE (matière, géométrie). L'état de pipeline de la puce ne dépend que du programme, de la
     disposition des sommets, du mélange et de la cible ; la géométrie monte au GPU une fois : dessiner les 2 000-4 000 PIÈCES d'une piste
     (une géométrie, une matière) ne préparait rien de plus que d'en dessiner UNE. MESURÉ : ~4 700 appels de dessin → ~450 à chaque chauffe. */
  (function walk(o,h0){ if(o.isLight||(o===GAR.root&&!que))return;const h=h0||!o.visible; // l'ATELIER ne s'affiche jamais en course : il n'est dessiné qu'une fois, au menu (`que`) — (avant la chasse aux gels, son éclairage à lui recompilait 2 programmes au 1er portail)
    if(o.isMesh||o.isPoints||o.isSprite||o.isLine){const m=Array.isArray(o.material)?o.material[0]:o.material,pr=m&&renderer.properties.get(m).currentProgram;
      const cle=m&&o.geometry?(o.isInstancedMesh?'I':o.isSprite?'S':o.isPoints?'P':o.isLine?'L':'M')+m.id+':'+o.geometry.id:null;
      if((h&&!pr)||(cle&&vus.has(cle))){if(h&&!pr)sansP.push(o);if(o.visible){o.visible=false;off.push(o);}}
      else if(lot&&froidLotRefuse(lot,o,pr,cle)){if(o.visible){o.visible=false;off.push(o);}}
      else{if(cle)vus.add(cle);if(!o.visible){o.visible=true;vis.push(o);}if(o.frustumCulled){o.frustumCulled=false;cul.push(o);}}}
    else if(!o.visible){o.visible=true;vis.push(o);}
    for(let i=0;i<o.children.length;i++)walk(o.children[i],h);})(scene,false);
  if(lot){if(lot.neufs&&LIER.X){const mm=sansP.map(function(o){return o.material;}),c9=renderer.getRenderTarget();for(const o of sansP)o.material=null;renderer.setRenderTarget(CHAUFFE_R.rt);
      try{compileDoux(scene,camera);}finally{renderer.setRenderTarget(c9);for(let i=0;i<sansP.length;i++)sansP[i].material=mm[i];}}} /* (un lot) une matière visible jamais compilée : lancée, dessinée par un lot suivant ; ce qui n'est pas lié a déjà été écarté au crible */
  else if(LIER.doux&&LIER.X){ /* (LA LIAISON EN ARRIÈRE-PLAN) les programmes de ce dessin lancés ENSEMBLE (ils se lient en parallèle), sauf ceux des objets cachés jamais compilés (voir plus haut) ; le dessin attend ensuite le tout */
    const mm=sansP.map(function(o){return o.material;}),c9=renderer.getRenderTarget();for(const o of sansP)o.material=null;renderer.setRenderTarget(CHAUFFE_R.rt);
    try{compileDoux(scene,camera);}finally{renderer.setRenderTarget(c9);for(let i=0;i<sansP.length;i++)sansP[i].material=mm[i];}
    /* …et ce qui n'est pas encore lié n'est PAS dessiné cette fois (le dessin attendrait la liaison : le gel qu'on évite) — `CHAUFFE_R.saute` : l'étape sera rejouée une fois, liée */
    const g9=renderer.getContext(),K9=LIER.X.COMPLETION_STATUS_KHR,etat=new Map();
    scene.traverse(function(o){const L=o.material?(Array.isArray(o.material)?o.material:[o.material]):null;if(!L)return;
      for(const m of L){if(!m||!m.visible)continue;const p=renderer.properties.get(m).currentProgram;if(!p||!p.program)continue;
        let ok=etat.get(p);if(ok===undefined){if(DEJA_LIE&&p.__ccLie===1)ok=true;else{try{ok=!!g9.getProgramParameter(p.program,K9);}catch(e){ok=true;}if(ok)p.__ccLie=1;}etat.set(p,ok);}
        if(!ok){m.visible=false;caches9.push(m);}}});
    CHAUFFE_R.saute+=caches9.length;}
  ob9=scene.onBeforeRender;scene.onBeforeRender=function(){}; // pisteLoin remettrait ses visibilités pendant le rendu
  const cible=renderer.getRenderTarget(),t9=performance.now();cib9=cible;renderer.setRenderTarget(CHAUFFE_R.rt);renderer.render(scene,camera);renderer.setRenderTarget(cible);
  if(!lot){CHAUFFE_R.appels=renderer.info.render.calls;CHAUFFE_R.ms=+(performance.now()-t9).toFixed(1);} // (dev) dbgChauffe()
  }finally{if(ob9)scene.onBeforeRender=ob9;if(cib9!==undefined)renderer.setRenderTarget(cib9);
  for(const o of vis)o.visible=false;for(const o of off)o.visible=true;for(const o of cul)o.frustumCulled=true;
  for(const m of caches9)m.visible=true;
  if(que){scene.children=kids;sm.autoUpdate=sa;sm.needsUpdate=sn;}else if(lot){sm.autoUpdate=sa;sm.needsUpdate=sn;}}
}catch(e){console.warn('chauffeRendu',e);} }
function chauffeDivers(k){ // (2026-09-28, chasse aux gels) UNE étape par image (elles tenaient toutes dans la même : ~1,8 s d'un bloc au chargement, MESURÉ) — rend vrai s'il en reste
  const E=[
  function(){cielArcMonte();},function(){cielArcMonte();},function(){cielArcMonte();},function(){cielArcMonte();}, /* (2026-11-01) les photos du ciel et la mer de cumulus montent au GPU (voir cielArcMonte) */
  function(){orbiteChauffe();}, // (vague 3) la lune peinte et montée au GPU, lune + rochers compilés : rien ne naît au portail de l'orbite
  function(){if(!CITY.chaud){CITY.chaud=true;villeChauffe();}},
  function(){if(COFFRE.on){const m9=mkCle(1);scene.add(m9);chauffeRendu([m9]);scene.remove(m9);}}, /* (24/12) LA CLÉ DES COFFRES : texture et matières montées au menu */
  function(){try{if(cyBruitsPas())CHAUFFE_R.encore=1;}catch(e){}}, /* (2026-11-01) les bruits du canyon et des dunes, un canal par image (voir cyBruitsPas) */
  function(){try{canyonChauffe();}catch(e){console.warn('canyonChauffe',e);}}, // (2026-10-14) LE CANYON DES GÉANTS : le relief et son ciel compilés au menu
  function(){try{dunesChauffe();}catch(e){console.warn('dunesChauffe',e);}}, // (2026-10-18) LES DUNES D'OR : le sable et ses décors compilés au menu
  function(){campChauffe();},
  function(){try{arChauffe();}catch(e){console.warn('arChauffe',e);}}, /* (2026-11-13) L'AUTOROUTE VIVANTE : traits, îlots, bandes rugueuses, mots et poteaux compilés au menu */
  function(){if(SF_HORS.crypto&&!(SF.force&&SF.force.carte==='crypto'))return; /* (2026-11-13, finition · démarrage) Crypto City est hors du tirage sur téléphone : ses matières ne se compilent plus pour rien sous le serpent */ try{cryptoChauffe();}catch(e){console.warn('cryptoChauffe',e);}}, // (2026-10-13) CRYPTO CITY et la pluie d'argent : leurs matières compilées au menu
  function(){try{vitreChauffe();}catch(e){console.warn('vitreChauffe',e);}}, // (2026-10-17) LA VILLE VITRÉE : le verre, ses tours au loin, la couche de nuages
  function(){try{if(CHAUFFE_R.tr&&grtTaillePas()){CHAUFFE_R.encore=1;return;} /* (25/12/2026) l'image de la roche taillée d'abord, en quelques images (60 ms d'un bloc sur l'écran de mort) */ grotteChauffe();}catch(e){console.warn('grotteChauffe',e);}}, // (2026-10-18) LES PROFONDEURS : la roche en blocs (un programme) et les poussières, compilées au menu
  function(){try{banqChauffe();}catch(e){console.warn('banqChauffe',e);}}, // (2026-10-14) LA BANQUISE : neige, glace, lacs, traces, flocons, aurores, poudre et givre — compilés au menu
  function(){if(carWingL&&carWingR&&carGroup.parent===scene){const v9=carWingL.visible;carWingL.visible=carWingR.visible=true;chauffeRendu([carGroup]);carWingL.visible=carWingR.visible=v9;}}, // (2026-10-16, LES AILES VIVANTES) les AILES de la caisse équipée, cachées au sol, compilées au menu : rien ne naît au 1er envol (MESURÉ : 1 à 2 programmes par aile, au 1er déploiement de la session)
  function(){try{bqChauffe(0);}catch(e){console.warn('bqChauffe',e);}},function(){try{bqChauffe(1);}catch(e){console.warn('bqChauffe',e);}},function(){try{bqChauffe(2);}catch(e){console.warn('bqChauffe',e);}}, // (2026-10-16, « la boutique rame de ouf ») LA BOUTIQUE bâtie et compilée au menu, en trois étapes : MESURÉ, sa 1re ouverture figeait l'image 1,2 s (10 programmes, la salle blanche, les bras, le trône) // (2026-10-16) LA PERLE : les traits de son plan projetés UNE fois ici (~0,2 s ordi), pas au 1er affichage de la caisse
  function(){const F=nyanPixPool();F.o.visible=true;chauffeRendu([F.o]);F.o.visible=false;}, // (2026-10-06) les PIXELS du chat (le programme du feu du burn-out) compilés au menu
  function(){const fx9=FX_EFF||(CARS[level]&&CARS[level].fx);if(fx9&&fx9.wow){wowPool();for(const q9 of wowTex())renderer.initTexture(q9.tx);}}, // (2026-10-14, passe perf mobile) LA TRAÎNÉE WOW (le DOGE, ou la traînée WOW) : ses 12 toiles en Comic Sans, ses 18 sprites et l'envoi des textures se faisaient à la 1re NITRO, en pleine course (~20-40 ms sur iPhone 7) — au menu, seulement si la caisse la porte (sinon rien ne change)
  function(){const fx9=FX_EFF||(CARS[level]&&CARS[level].fx);if(fx9&&fx9.pop){const T=trxBati(),M9=T.L.map(function(Y){return Y.m;});for(const m9 of M9)m9.visible=true;chauffeRendu(M9);for(const Y of T.L)Y.m.visible=Y.n>0;renderer.initTexture(T.L[0].m.material.uniforms.uMap.value);}}, /* (2026-10-18, HYPERESPACE v2) LES TRAÎNÉES POP (TRX) : leur programme et leur planche de 1 024 px naissaient à la 1re NITRO — MESURÉ au banc, 1 programme compilé pile au SAUT de l'hyperespace — au menu, seulement si la caisse en porte une */
  function(){if(!TRACE.pos)traceInit();const p=mkPigeon();scene.add(p);renderer.compile(scene,camera);scene.remove(p);},
  function(){const L9=[];for(let i=0;i<FRUIT_DEFS.length;i++){const m=mkFruit(i);scene.add(m);L9.push(m);}const pd=new THREE.Mesh(padGeo,PAD_MAT);scene.add(pd);L9.push(pd); // (2026-09-29) LA LIGNE PARFAITE pose ses fruits et ses pads EN COURSE : leurs programmes et leurs géométries sont prêts dès le menu
    chauffeRendu(L9);for(const m of L9)scene.remove(m);},
  function(){premiereFoisEtape(0);},function(){premiereFoisEtape(1);},function(){premiereFoisEtape(2);},function(){premiereFoisEtape(3);},function(){premiereFoisEtape(4);},function(){premiereFoisEtape(5);},function(){premiereFoisEtape(6);}, /* (2026-11-07, passe perf 3, P6) LES NAISSANCES DE COURSE dessinées une fois : billets et panneaux du cratère (instanciés à ZÉRO instance, donc jamais dessinés avant la 1re mort), pigeon (compilé seulement) — voir gameplay/premiere-fois.js */
  function(){jadeChauffeProgs(0);},function(){jadeChauffeProgs(1);},function(){jadeChauffeProgs(2);},function(){jadeChauffeProgs(3);}, // (2026-10-14, passe perf mobile) LE SOLEIL DE JADE : ses 17 programmes compilés au menu, ~4 par étape (jadeChauffeProgs) — plus rien ne naît au portail vers le jade ni au REJOUER tiré sur lui
  function(){engCarteQuad.visible=engHalo.visible=true;renderer.compile(engVigQuadScene,engVigQuadCam);engCarteQuad.visible=engHalo.visible=false; // (vague 2) le recollage de la carte MOTEUR (sinon son programme naît au 1er palier)
    renderer.initTexture(engHaloMat.map);renderer.setRenderTarget(engRTc);renderer.setRenderTarget(null);}, // …et son halo et son tampon montent au GPU dès le menu
  function(){loupeChauffe();}]; /* (2026-12-14, LE GUICHET DE LA PUCE) les deux programmes de la loupe, qui naissaient à la 1re image de course (voir loupeChauffe, rendu/loupe-caisse.js) */
  const k9=PAQ.on?paqOrdre(E.length).o[k]:k; /* (2026-12-14, LES PAQUETS) au téléphone : d'abord ce que la première course demande (CHAUFFE_PAQ), puis le reste */
  if(k9<E.length)try{E[k9]();}catch(e){}
  return k+1<E.length;
}
/* (2026-12-14, LES PAQUETS) LE PAQUET DE CHAQUE ÉTAPE DE chauffeDivers, DANS L'ORDRE DE SA LISTE `E` — ⚠ une étape ajoutée à E s'ajoute ICI à la même place (sinon paqOrdre garde l'ordre d'avant).
   'c' : la première course en a besoin, quelle que soit la map · 'r' : le reste · un nom de carte (ou plusieurs, séparés par des virgules) : « course » si c'est la map tirée pour la première course. */
const CHAUFFE_PAQ=['r','r','r','r', /* les photos du ciel (×4) */
  'espace,orbite' /* (lot 8, relecture) la carte EN ORBITE s'appelle « espace » (maps/niveaux.js) */,'ville,vitree','c' /* la clé des coffres */,'canyon,dunes' /* leurs bruits */,'canyon','dunes','r' /* camp */,'c' /* l'autoroute vivante */,'crypto','ville,vitree','grotte','glacier,banquise',
  'c' /* les ailes de la caisse */,'r','r','r', /* la boutique (×3) */
  'c','c','c' /* le feu du burn-out, les traînées WOW et POP */,'c' /* la trace de gomme, le pigeon */,'c' /* les fruits, les pads */,'c','c','c','c','c','c','c', /* les premières fois (×7) */
  'jade','jade','jade','jade','c' /* la carte MOTEUR */,'c' /* la loupe */];
/* (2026-10-24, passe perf 2e tour) LES TÔLES DES VOITURES APRÈS LE DÉPART. MESURÉ (banc processeur ×4, MOYEN) : la Perle 1,9 s (deux étapes), les japonaises
   2,0 s, les rondes 0,5 s — chacune UNE image du menu, et toutes AVANT le départ d'avance (qui attend la fin de la chauffe). Elles ne servent qu'au garage et à
   la boutique (la tôle gardée sur le gabarit : sa 1re construction est instantanée) : elles passent après la chauffe utile à la course, quand le départ
   d'avance est prêt (voir engChauffe). Sans elles, une caisse se bâtit comme avant leur préchauffe. */
function chauffeApres(k){
  const E=[
  function(){try{perleTraits();}catch(e){console.warn('perleTraits',e);}},
  function(){try{perleTraits();   /* (la tôle découpée au plan) */}catch(e){console.warn('perleTraits',e);}},
  function(){try{return combiChauffe();}catch(e){}}, /* (2026-12-09, passe debug Vercel) le COMBI (voir combiChauffe) — (2026-12-15, lot B) en tranches au téléphone : elle rend 'encore' */
  function(){try{japChauffe();}catch(e){}},function(){try{japChauffe();}catch(e){}},function(){try{japChauffe();}catch(e){}},function(){try{japChauffe();}catch(e){}},function(){try{japChauffe();}catch(e){}}, // (2026-10-18, JAPONAISES) la tôle des japonaises découpée au plan, une caisse par étape (voir japChauffe)
  function(){try{if(typeof rondesChauffe==='function')rondesChauffe();}catch(e){console.warn('rondesChauffe',e);}},function(){try{if(typeof rondesChauffe==='function')rondesChauffe();}catch(e){console.warn('rondesChauffe',e);}}, // (2026-10-18, RONDES) la tôle de LA QUEUE DE CANARD puis de LA GRANDE ANGLAISE découpée au plan (~60-90 ms chacune) : au menu, une caisse par étape, pas au premier garage
  ];
  let r9;if(k<E.length)try{r9=E[k]();}catch(e){}
  if(r9==='encore'&&CHAUFFE_R.ap===k+1){CHAUFFE_R.ap=k;return true;} /* (2026-12-15, lot B) une étape en tranches (le combi) : la même au prochain passage — l'appelant a déjà avancé CHAUFFE_R.ap d'un cran */
  return k+1<E.length;
}
