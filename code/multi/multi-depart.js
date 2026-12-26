/* ===== LE MULTIJOUEUR, LA LIGNE DE DÉPART (2026-12-12, Sacha : « une seule ligne de départ pour tout le jeu que tu adaptes à toutes les maps » —
   « toutes les voitures alignées » — « au moins 150 mètres de ligne droite » — « 5 feux rouges comme dans les vraies courses » — « si tu appuies avant
   que le 3e feu soit allumé, la voiture vibre, se dandine un peu avec un nuage de fumée, marqué MAUVAIS DÉPART : étourdie 1 s, puis un départ normal
   sans pouvoir utiliser la nitro pendant 1 s » — « le départ parfait : la voiture part d'un coup, elle se penche un peu en arrière, la même animation
   que le mauvais sens » — « des figures pendant que les voitures sont arrêtées : elles consomment de la nitro, c'est juste pour flex » — « on voit
   toutes les voitures alignées, puis des plans de différents angles comme Asphalt » — « les confettis de la pluie de billets » — « pas de tribunes,
   esthétique et pas buggé ») =====
   La maquette validée : maquettes/survivant/ligne-de-depart.html. Tout est derrière MULTI.on : le solo ne passe jamais ici.
   LE DÉROULÉ, chez chaque joueur :
     · LE CHARGEMENT (D.charge, depuis MULTI.sur.chargement) : l'écran SURVIVANT, la carte et la grille des pilotes, pendant que la piste se bâtit ;
     · LA GRILLE (D.prepare, juste après la construction) : chacun à SA place en travers de la route (l'ordre de la salle, 6,2 m d'écart : 3,4 m de marge au bord), le décor
       posé en tête de piste (portique à cinq feux, peinture au sol, drapeaux, guirlandes, ballons, dirigeables), à l'accent de la carte ;
     · LA PRÉSENTATION (dès que l'image redevient fluide, pendant qu'on attend les autres) : tout le monde aligné, un rival puis un autre en gros plan
       avec leur carte de pilote, le long des pare-chocs, le drone, toi de face puis de dos — bandes de cinéma, coupes franches ; elle boucle tant que
       l'heure du départ n'est pas donnée, puis la caméra se pose derrière toi, le portique dans l'image ;
     · LES FEUX (l'heure t0 du serveur) : un par seconde, puis ils s'éteignent tous d'un coup (le délai après le 5e sort de la graine : le même pour
       tous, pas devinable d'une course à l'autre). LE GAZ (↑ / W / Z, ou le bouton GAZ) : le 1er appui une fois le 1er feu allumé décide — avant le
       3e feu : MAUVAIS DÉPART ; à partir du 4e : DÉPART PARFAIT ; entre les deux, ou sans appui : départ normal. Tenir le gaz AVANT le 1er feu compte
       comme un appui au 1er feu. FIGURE (F, ou le bouton) : sur place, avant les feux comme pendant, 25 % de la nitro chacune, rien à gagner ;
     · LE LÂCHER (t0) : parfait = le décollage du demi-tour (le cabré, l'anneau de feu, les flammes, le champ qui s'ouvre, un élan en plus) ;
       mauvais = 1 s sur place à se dandiner dans la fumée, puis le départ normal, la nitro BLOQUÉE 1 s ; confettis du portique, pluie de billets.
   La partie est EN PAUSE jusqu'à t0 (multi-coeur.js, la retenue) : la simulation ne tourne pas. Tout ce qui bouge avant le départ (caméra, caisse,
   fumée, confettis, la grille des autres) est animé ICI, par D.image, appelé de moteur/boucle-6-hud.js à chaque image juste avant le rendu.
   Les autres crochets : moteur/boucle-1.js (la nitro n'est plus offerte pendant l'élan du départ à plusieurs ; MULTI.nitroBloque) ;
   multi-ecrans.js (chargement, présentation, noms des bots) ; serveur-multi/serveur.cjs (decompteMs : 12 s, la présentation puis les cinq feux ; environ 6,5 s dès la 2e course
   de la session, `chercher{court}` — le jeu n'a rien à régler : la présentation boucle jusqu'à l'heure des feux, qui suit t0).
   LES CAISSES DES AUTRES (MULTI.maille, remplacée ici) : une silhouette basse à la couleur et aux cotes de leur voiture (le vrai modèle reste à faire).
   Les bots enregistrés partent tous du même point : on les montre sur leur case, puis ils glissent vers leur trace en 6,5 s après leur départ (D.GLISSE), même ceux des cases du bord.
   window.dbgDepart() : l'état ; dbgDepart('route') : la forme des 250 premiers mètres (cap et dénivelé) ; dbgDepart('air') : brume, exposition, bloom, ciel, nuages, lumières ;
   dbgDepartSans() : la liste des pièces du décor, dbgDepartSans('1',true) en cache une, dbgDepartSans('decor',true) tout, dbgDepartSans('eclat',k) règle leur valeur (D.ECLAT).
   (2026-12-12, passe PIXELS, Sacha : « pas en pixels… les feux rouges, ils sont ronds et ils sont en superposition » — « FIGURE et GAZ en gros, c'est nul » — « du violet dans
   les nuages au début ») : feux carrés (portique et HUD, un seul jeu à l'écran à la fois), fumée carrée, ballons à facettes, toiles nettes, étiquettes qui ne se chevauchent
   plus, le décor sous le seuil du bloom (D.ECLAT : c'était le violet), le HUD de course effacé jusqu'au GO ; l'habillage est à la fin de css/multi.css.
   (2026-12-12 nuit) LE DÉPART SE JOUE À LA NITRO, les figures au double tap : voir D.nitro plus bas (le déroulé ci-dessus dit encore GAZ et F : c'est l'ancienne règle).
   (13/12/2026, pistes SURVIVANT 52-55) après le GO, le jeu dit ce qui s'est passé (TROP TARD, DÉPART NORMAL) ; « AU 3e FEU » a quitté le bouton : au tout début
   (tant qu'aucun bon départ n'a été réussi) le 3e feu clignote en or ; LA SURCHAUFFE : nitro tenue sans lâcher plus de 1,2 s une fois le moteur chaud = départ BON seulement
   (une tape au 3e feu suffit toujours au PARFAIT, règle de Sacha du 12/12) ; les départs parfaits d'affilée sont comptés (PILOTE.depart, multi-recompenses.js).
   ⚠ (2026-12-15, Sacha : « complètement buggé, recommence… comme Mario Kart ») LA RÈGLE DU DÉPART A ÉTÉ REFAITE : plus de figures sur la grille, plus de
   surchauffe, le bouton NITRO normal. Ce qui fait foi : la section « LE DÉPART REFAIT, COMME MARIO KART » plus bas (tout ce qui précède sur GAZ, F, figures et seuils
   de chauffe est de l'histoire). */
MULTI.nitroBloque=false;
MULTI.D=(function(){
  const D={actif:false,prete:false,lache:false,tP0:0,appui:0,dep:'',figs:[],stunFin:0,blocFin:0,sStun:0,sb0:3,decor:null,repere:null,places:{},grille:{},
    noms:{},moiLat:0,n:1,accent:0x3ee8ff,ext:.9,rivaux:[],cineFin:0,camDe:null,camBasc:0,confT0:0,goA:0,msgA:0,msg:'',fig:null,gazTenu:false,chauffe:0,nTenu:false,nTenuH:0,nBon:false,nDn:0,nUp:0,CHAUFFE_S:2.2,
    S_CAR:23,S_LIGNE:28.2,PAS:6.2,RANG:9,CRAN:1.6,/* (12/12 soir, Sacha : « les voitures au départ rangées en décalé, comme dans Mario ») dans une rangée, chaque place recule de CRAN mètres par rapport à sa voisine de gauche : un escalier, la pole devant à gauche. S_CAR et S_LIGNE avancés de 6 m pour loger l'escalier. *//* (12/12, Sacha : « oui, 2 rangées ») la grille : deux rangées de 4 au milieu de la route, 9 m entre elles (S_CAR et S_LIGNE avancés de 9 m pour la 2e) */COUT:.25,DEC:350,GLISSE:6500/* (12/12) 2,5 s → 6,5 s : les bots rejoignent tous la même trajectoire enregistrée ; en 2,5 s ils se ruaient en tas au même point juste après le départ */};
  const V=function(){ return new THREE.Vector3(); };
  const F1={p:V(),t:V(),n:V(),b:V()};
  const LG={p:V(),t:V(),n:V(),b:V()};   /* le repère de la ligne : p sur l'axe, t vers l'avant, n en haut, b à gauche */
  const CA={p:V(),t:V(),n:V(),b:V()};   /* le repère de ma case */
  const v1=V(),v2=V(),v3=V(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),m4=new THREE.Matrix4(),ax=V();
  const el=function(id){ return document.getElementById(id); };
  const borne=function(v){ return v<0?0:v>1?1:v; };
  const doux=function(u){ u=borne(u); return u*u*(3-2*u); };
  const lerp=function(a,b,u){ return a+(b-a)*u; };
  const hache=function(s){ let h=2166136261; s=String(s); for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; };
  const hex=function(c){ return '#'+(c>>>0).toString(16).padStart(6,'0'); };
  const allege=function(){ return typeof ALLEGE!=='undefined'&&!!ALLEGE; };
  const copieRep=function(F,o){ o.p.copy(F.p); o.t.copy(F.t); o.n.copy(F.n); o.b.copy(F.b); return o; };
  /* un point dans un repère : g = à gauche (m), h = en haut, a = en avant */
  const dans=function(R,g,h,a,out){ return out.copy(R.p).addScaledVector(R.b,g).addScaledVector(R.n,h).addScaledVector(R.t,a); };
  /* LA POSE D'UNE CAISSE SUR LA ROUTE, comme la boucle (moteur/boucle-3-physique.js) : à plat, le nez dans l'axe */
  const poser=function(obj,sP,latP){ frameAt(sP,F1); obj.position.copy(F1.p).addScaledVector(F1.b,latP); v1.crossVectors(F1.n,F1.t).normalize(); m4.makeBasis(v1,F1.n,F1.t); obj.quaternion.setFromRotationMatrix(m4); };

  /* ----- l'accent de la carte (charte : une couleur par map, le rose et l'or partout) ----- */
  const ACCENTS={nuages:0x5ea8ff,ville:0x3ee8ff,crypto:0x3ee8ff,jade:0x4fe0a8,espace:0xe8eef2,orbite:0xe8eef2,grotte:0x3ef0ff,canyon:0xffb04a,volcan:0xff6a3c,foret:0xffc477};
  const accentDe=function(){
    const c=(MULTI.tirage&&MULTI.tirage[0]&&MULTI.tirage[0].carte)||'';
    if(ACCENTS[c]!=null)return ACCENTS[c];
    try{ if(typeof ROAD_U!=='undefined'&&ROAD_U.uAcc)return ROAD_U.uAcc.value.getHex(); }catch(e){}
    return 0x3ee8ff;
  };

  /* ----- LES NOMS DES BOTS : de vrais pseudos, une petite étiquette BOT (passation H1/H6). Le serveur les appelle tous « BOT » et leur donne la
     voiture 0 : on les habille ici, de la même façon chez tous (dans l'ordre de la salle, à partir de leur identifiant) ----- */
  /* (2026-12-12, Sacha : les bots doivent avoir l'air de vrais joueurs) l'étiquette BOT ne se montre qu'avec ?botsdits=1 */
  const BOTS_DITS=/[?&]botsdits=1\b/.test(location.search);
  /* (13/12 soir) le secours (un serveur d'avant, qui appelle tous ses bots « BOT ») : des pseudos comme en tapent les joueurs (serveur-multi/pseudos.cjs), plus RAZOR ou ORION */
  const NOMS_BOTS=['JOUEUR1','LUCAS13','AZERTY','ENZO','JSP','INES59','MDR','NOAH2K14','QSDF','JOUEUR 2','KYLIAN','TEST','LEO 13','MAMAN','RAYANE93','XXXXX'];
  D.nommer=function(liste){
    const pris={}; D.noms={};
    (liste||[]).forEach(function(j){ if(!j.bot)pris[String(j.pseudo||'').toUpperCase()]=1; });
    /* (13/12 soir) JOUEUR (le pseudo de qui ne tape rien) peut revenir plusieurs fois dans une salle, comme en vrai */
    (liste||[]).forEach(function(j){ if(!j.bot)return; /* (12/12) le pseudo de joueur que le serveur a tiré (pseudos.cjs) passe d'abord : les mêmes noms dans la salle, au départ et au classement */ const ps=String(j.pseudo||'').toUpperCase(); if(ps&&!/^BOT\b/.test(ps)&&(!pris[ps]||ps==='JOUEUR'||ps==='PLAYER')){ D.noms[j.id]=ps; pris[ps]=1; return; } let k=hache(j.id)%NOMS_BOTS.length; for(let i=0;i<NOMS_BOTS.length&&pris[NOMS_BOTS[k]];i++)k=(k+1)%NOMS_BOTS.length; D.noms[j.id]=NOMS_BOTS[k]; pris[NOMS_BOTS[k]]=1; });
  };
  D.nom=function(id,repli){ return D.noms[id]||repli||'?'; };
  const VOIT_BOTS=[];
  D.voitureBot=function(id){
    /* (12/12) quand le serveur donne une CLASSE au bot (multijoueur v1671), sa voiture est A.voiture : on la garde (même caisse que sa couleur et sa traînée) */
    { const A=MULTI.autres&&MULTI.autres[id]; if(A&&A.classe&&A.voiture!=null&&CARS[A.voiture])return A.voiture; }
    if(!VOIT_BOTS.length){ for(let i=1;i<Math.min(CARS.length,48);i++){ const c=CARS[i]; if(c&&!c.retire&&carFicheOk(c))VOIT_BOTS.push(i); } if(!VOIT_BOTS.length)VOIT_BOTS.push(0); }
    return VOIT_BOTS[hache(id+'/v')%VOIT_BOTS.length];
  };
  /* (2026-12-13) l'habit d'un bot (sa peinture, ses ailes : MULTI.habitBot) et la couleur qui le désigne partout (grille, étiquette, carte, traînée) */
  D.habit=function(id){ const A=MULTI.autres&&MULTI.autres[id]; if(A&&!A.bot)return null; return MULTI.habitDe(id); };
  D.couleur=function(id,v){ const A=MULTI.autres&&MULTI.autres[id]; if(v==null)v=A&&A.bot?D.voitureBot(id):(A?A.voiture:0); return MULTI.couleurHabit(v,D.habit(id)); };
  const nomVoiture=function(i){ const c=CARS[i]||CARS[0]||{}; let n=c.name||''; try{ n=TR(n); }catch(e){} try{ n=sansAcc(n); }catch(e){} return String(n).toUpperCase(); };

  /* ----- LES CAISSES DES AUTRES : une silhouette basse, extrudée de profil (trois formes), à la couleur et aux cotes de leur voiture ;
     pneus, phares, feux et la lueur au sol de leur couleur. Partagé d'une caisse à l'autre (vidé à chaque course : MULTI.viderAutres libère tout). */
  let CACHE={};
  const halo=(function(){ let t=null; return function(){ if(t)return t; const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(.45,'rgba(255,255,255,.35)'); g.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=g; x.fillRect(0,0,128,128); t=new THREE.CanvasTexture(c); return t; }; })();
  const PROFILS={ /* (avant, haut) : l'avant de la caisse vers +x de la forme, pour une longueur de 4,7 m */
    sport:  {corps:[[2.35,.35],[2.3,.62],[1.2,.82],[-.9,.95],[-2.2,1.02],[-2.35,.4]], toit:[[.85,.82],[.15,1.36],[-.85,1.36],[-1.55,.98]],aile:1},
    berline:{corps:[[2.3,.35],[2.25,.85],[1.3,.98],[-1.4,1.02],[-2.3,.95],[-2.3,.35]], toit:[[1,.98],[.45,1.62],[-1.05,1.62],[-1.65,1.02]],aile:0},
    muscle: {corps:[[2.4,.35],[2.4,.92],[.6,1.04],[-1.6,1.12],[-2.4,1.0],[-2.4,.35]],  toit:[[.35,1.04],[-.15,1.52],[-1.2,1.52],[-1.75,1.12]],aile:1}
  };
  const memo=function(k,f){ return CACHE[k]||(CACHE[k]=f()); };
  const extrude=function(pts,k,large){ const s=new THREE.Shape(); s.moveTo(pts[0][0]*k,pts[0][1]); for(let i=1;i<pts.length;i++)s.lineTo(pts[i][0]*k,pts[i][1]); s.closePath();
    const g=new THREE.ExtrudeGeometry(s,{depth:large,bevelEnabled:true,bevelSize:.09,bevelThickness:.12,bevelSegments:1}); g.rotateY(-Math.PI/2); g.translate(large/2,0,0); return g; };
  const peinture=function(c){ return memo('m'+c,function(){ return new THREE.MeshLambertMaterial({color:c,emissive:new THREE.Color(c).multiplyScalar(.22)}); }); };
  MULTI.maille=function(A){
    const id=A.bot?D.voitureBot(A.id):A.voiture, f=CARS[id]||CARS[0]||{}, l=f.l||4.2, w=Math.max(1.6,Math.min(2.4,f.w||1.9)), k=l/4.7;
    const forme=['sport','berline','muscle'][hache(f.shape||f.name||id)%3], P=PROFILS[forme], c=A.bot?D.couleur(A.id,id):(f.color!=null?f.color:0xff6fae);
    const g=new THREE.Group(), cle=forme+'/'+k.toFixed(2)+'/'+w.toFixed(2);
    g.add(new THREE.Mesh(memo('c'+cle,function(){ return extrude(P.corps,k,w); }),peinture(c)));
    g.add(new THREE.Mesh(memo('t'+cle,function(){ return extrude(P.toit,k,w*.78); }),memo('vitre',function(){ return new THREE.MeshLambertMaterial({color:0x18213f,emissive:0x0a1430}); })));
    if(P.aile&&(f.spoiler||forme==='muscle')){ const a=new THREE.Mesh(memo('a'+w.toFixed(2),function(){ return new THREE.BoxGeometry(w*1.05,.1,.5); }),peinture(c)); a.position.set(0,1.38,-2.15*k); g.add(a); }
    const phare=memo('phare',function(){ return new THREE.MeshBasicMaterial({color:0xfff4cf}); }), feu=memo('feuR',function(){ return new THREE.MeshBasicMaterial({color:0xff2244}); });
    const barre=memo('b'+w.toFixed(2),function(){ return new THREE.BoxGeometry(w*.72,.14,.1); });
    const av=new THREE.Mesh(barre,phare); av.position.set(0,.68,2.45*k); g.add(av);
    const ar=new THREE.Mesh(barre,feu); ar.position.set(0,.82,-2.47*k); g.add(ar);
    const pneu=memo('pneu',function(){ const q=new THREE.CylinderGeometry(.46,.46,.42,14); q.rotateZ(Math.PI/2); return q; }), noir=memo('noir',function(){ return new THREE.MeshLambertMaterial({color:0x0d0d1c}); });
    const jante=allege()?null:memo('jante',function(){ const q=new THREE.CylinderGeometry(.24,.24,.45,6); q.rotateZ(Math.PI/2); return q; }), chrome=memo('chrome',function(){ return new THREE.MeshBasicMaterial({color:0xdfe6ff}); });
    for(const sx of [-1,1])for(const sz of [-1,1]){ const r=new THREE.Mesh(pneu,noir); r.position.set(sx*(w/2+.04),.46,sz*1.5*k); g.add(r); if(jante){ const j=new THREE.Mesh(jante,chrome); j.position.copy(r.position); g.add(j); } }
    const sol=new THREE.Mesh(memo('sol'+w.toFixed(2),function(){ const q=new THREE.PlaneGeometry(w+3,l+3.2); q.rotateX(-Math.PI/2); return q; }),
      memo('lueur'+c,function(){ return new THREE.MeshBasicMaterial({map:halo(),color:c,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending}); }));
    sol.position.y=.09; g.add(sol);
    g.userData.couleur=c; g.visible=false; scene.add(g); return g;
  };

  /* ===== LES VRAIES VOITURES DES AUTRES (2026-12-12, Sacha : « tous les nouveaux trucs qui ont été ajoutés sont super cheap par rapport aux autres ») =====
     Pendant le chargement (D.prepare, la partie en pause), chaque voiture présente dans la salle est bâtie UNE fois par le vrai buildCar, copiée (géométries et
     matières à elle : buildCar libère les siennes à la caisse suivante), puis ma caisse est rebâtie. Sans flammes ni halos (ils sont animés pour MA caisse).
     Hors du chargement (un joueur qui arrive en route) : la silhouette d'avant. (Le coût sur téléphone n'est pas encore mesuré.) `?silhouettes=1` la force. */
  const VRAIES={}, silhouette=MULTI.maille, SILH=/[?&]silhouettes=1\b/.test(location.search);
  /* ===== LES CAISSES DES AUTRES SOUDÉES PAR MATIÈRE (2026-12-13, session OPTI DESSIN MULTI : « les flammes et les caisses des autres voitures ») =====
     MESURÉ (essai à 8, PC, dbgDessinAutres) : ~20 appels de dessin par caisse d'un autre. buildCar a déjà soudé ma caisse groupe par groupe
     (voitures/caisse-pieces.js : la carrosserie, chaque essieu à part parce que MES roues tournent), mais chez les autres RIEN ne tourne :
     les roues, les essieux et la carrosserie sont immobiles sous le pivot des chocs. Sur le modèle (une fois par voiture, avant les copies et
     avant les mandataires d'ombre), toutes les pièces immobiles de même matière et mêmes drapeaux sont donc soudées en UN maillage, posé
     dans le repère du pivot (sommets en float32, normales tournées, miroirs retournés : les fonctions de caisse-pieces.js, telles quelles).
     Restent à part : les ailes et ailerons (sortis en vol), tout ce qui est caché à la construction et ce qui est dessous, les pièces
     transparentes ou additives (leur ordre de dessin compte), les multi-matières, les plaques. Les matières restent les mêmes objets.
     `?soudeautres=0` : l'ancien chemin. `dbgDessinAutres()` compte les appels. */
  const SOUDE_AUTRES=!/[?&]soudeautres=0\b/.test(location.search);
  D.soude={lots:0,pieces:0,modeles:[]};
  const dessins=function(R){ let n=0; const v=function(o){ if(!o.visible)return; if(o.isMesh&&!(o.userData&&o.userData.mobaOmbre))n+=Array.isArray(o.material)?Math.max(1,o.geometry.groups.length):1; o.children.forEach(v); }; v(R); return n; }; /* les appels d'une caisse entière en vue (passe de couleur) */
  D.souder=function(PV){
    if(!PV)return; const n0=dessins(PV); if(!SOUDE_AUTRES){ D.soude.modeles.push({avant:n0,apres:n0}); return; }
    PV.updateMatrixWorld(true);
    const inv=new THREE.Matrix4().copy(PV.matrixWorld).invert(), lots=new Map();
    const visite=function(o){
      const u=o.userData||{};
      if(u.aileMulti||u.aileronMulti||!o.visible)return; /* animé en vol, ou caché : ni lui ni ce qu'il porte */
      if(o!==PV&&o.isMesh&&fusSoudable(o)){
        const m=o.material;
        if(!m.transparent&&m.blending===THREE.NormalBlending&&m.depthWrite!==false&&o.geometry!==jetGeo&&!u.mobaOmbre&&!u.sol&&!u.plaque){
          const k=fusCle(o)+'|'+(u.noShadow?1:0)+'|'+o.layers.mask; let L=lots.get(k); if(!L)lots.set(k,L=[]);
          L.push([o.geometry,new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),o]); } }
      for(const ch of o.children.slice())visite(ch);
    };
    visite(PV);
    for(const L of lots.values()){
      if(L.length<2)continue;
      const m=fusMaillage(L); if(L[0][2].userData.noShadow)m.userData.noShadow=true; m.name='soude autres'; m.geometry.userData.multiGarde=1;
      for(const e of L){ if(e[2].parent)e[2].parent.remove(e[2]); e[0].dispose(); } /* la géométrie copiée de la pièce n'est qu'à ce modèle, jamais dessinée */
      PV.add(m); D.soude.lots++; D.soude.pieces+=L.length;
    }
    if(VIT_SOUDE)try{ vitresSouder(PV); }catch(e){ D.vitErr=String(e&&e.message||e).slice(0,160); }
    D.soude.modeles.push({avant:n0,apres:dessins(PV)});
  };
  /* ===== LES LUEURS DES FEUX D'UNE RIVALE SOUDÉES EN UNE (2026-12-14, session cpu-survivant, vague 4 : « les vitres et feux transparents des rivales, jamais soudés ») =====
     RECENSÉ (Survivant à 8, départ) : chez une rivale, D.souder écarte les transparents ; il en reste DEUX par caisse, chacun déjà seul dans sa matière
     (buildCar les a soudés par matière, fusGroupe) : les verres des feux, MeshBasic ADDITIFS sans écriture de profondeur (a2b1bf, 990612), renderOrder 4,
     dans la carrosserie, au même repère. Le LOD les garde à toute distance (les lueurs) : 2 appels par rivale sous 200 m. Les plaques (Phong + Basic) et la
     lueur au sol (une carte, renderOrder 2) restent à part. Aucune paire de même matière à souder : on soude donc les additives de matières qui ne diffèrent
     QUE par la couleur. L'addition ne dépend pas de l'ordre, et les deux pièces ont la même position (même rang dans le tri des transparents) : même image.
     La couleur de chaque matière passe dans les couleurs de sommet (produit en float32, celui du GPU), la matière soudée est blanche.
     `?sans=vitressoudees` : comme avant. `dbgVitresEgal()` (avec ?dev=1) : la même image avec et sans, pixel par pixel. */
  const VIT_SOUDE=!/[?&]sans=[^&]*vitressoudees/.test(location.search), VIT_ORIG=/[?&]dev=1\b/.test(location.search)?new Map():null, VIT_FN=new Map();
  D.vit={lots:0,pieces:0};
  const vitFn=function(f){ if(!f)return 0; let i=VIT_FN.get(f); if(i==null)VIT_FN.set(f,i=VIT_FN.size+1); return i; };
  const vitresSouder=function(PV){
    const lots=new Map();
    const visite=function(o){
      const u=o.userData||{};
      if(u.aileMulti||u.aileronMulti||!o.visible)return;
      if(o!==PV&&o.isMesh&&fusSoudable(o)&&o.parent){
        const m=o.material, g=o.geometry, c=g.attributes.color;
        if(m.isMeshBasicMaterial&&m.blending===THREE.AdditiveBlending&&m.depthWrite===false&&m.transparent&&!m.map&&!m.alphaMap&&!m.envMap&&!m.lightMap&&!m.aoMap&&!m.specularMap&&m.vertexColors===true&&!m.wireframe
          &&c&&c.itemSize===3&&g!==jetGeo&&!u.mobaOmbre&&!u.sol&&!u.plaque){
          o.updateMatrix();
          const k=[o.parent.uuid,o.matrix.elements.join(','),m.opacity,m.fog,m.side,m.depthTest,m.toneMapped,m.colorWrite,m.premultipliedAlpha,m.alphaTest,vitFn(m.onBeforeCompile),vitFn(m.customProgramCacheKey),
            o.renderOrder,o.castShadow?1:0,o.receiveShadow?1:0,o.frustumCulled?1:0,o.layers.mask,u.noShadow?1:0,u.lp?1:0,Object.keys(g.attributes).sort().map(function(q){ return q+g.attributes[q].itemSize; }).join(',')].join('|');
          let L=lots.get(k); if(!L)lots.set(k,L=[]); L.push(o); } }
      for(const ch of o.children.slice())visite(ch);
    };
    visite(PV);
    const I=new THREE.Matrix4();
    for(const L of lots.values()){
      if(L.length<2)continue;
      const o0=L[0], par=o0.parent, G=fusGeo(L.map(function(o){ return [o.geometry,I,o]; })), C=G.attributes.color.array; let d=0;
      for(const o of L){ const g=o.geometry, n=g.index?g.index.count:g.attributes.position.count, cr=Math.fround(o.material.color.r), cg=Math.fround(o.material.color.g), cb=Math.fround(o.material.color.b);
        for(let i=0;i<n;i++,d+=3){ C[d]=Math.fround(cr*C[d]); C[d+1]=Math.fround(cg*C[d+1]); C[d+2]=Math.fround(cb*C[d+2]); } }
      const m0=o0.material, mat=m0.clone(); if(m0.onBeforeCompile){ mat.onBeforeCompile=m0.onBeforeCompile; if(m0.customProgramCacheKey)mat.customProgramCacheKey=m0.customProgramCacheKey; } /* three r128 : clone() perd onBeforeCompile */
      mat.color.setRGB(1,1,1); mat.userData.multiGarde=1;
      const M=new THREE.Mesh(G,mat); M.name='feux soudes'; M.matrix.copy(o0.matrix); M.matrix.decompose(M.position,M.quaternion,M.scale); M.matrixAutoUpdate=false;
      M.renderOrder=o0.renderOrder; M.castShadow=o0.castShadow; M.receiveShadow=o0.receiveShadow; M.frustumCulled=o0.frustumCulled; M.layers.mask=o0.layers.mask;
      if(o0.userData.noShadow)M.userData.noShadow=true; if(o0.userData.lp)M.userData.lp=1; if(o0.userData.lodM!==undefined)M.userData.lodM=o0.userData.lodM; M.userData.soude=L.length; G.userData.multiGarde=1;
      if(VIT_ORIG)VIT_ORIG.set(G,L.map(function(o){ return {g:o.geometry,m:o.material,M:o.matrix.clone()}; })); /* (banc) de quoi rendre l'image d'avant, au même instant */
      const at=par.children.indexOf(o0); for(const o of L)par.remove(o); par.children.splice(Math.min(at,par.children.length),0,M); M.parent=par; /* à la place de la première : même ordre de parcours */
      if(!VIT_ORIG)for(const o of L)o.geometry.dispose();
      D.vit.lots++; D.vit.pieces+=L.length;
    }
  };
  window.dbgVitresEgal=function(){ /* (banc, ?dev=1) chaque rivale rendue AU MÊME INSTANT avec ses feux soudés puis avec ses pièces d'avant ; vues : la caméra du jeu + 3 gros plans sur la plus proche */
    if(!VIT_ORIG)return {err:'sans ?dev=1'}; if(!VIT_SOUDE)return {err:'sous ?sans=vitressoudees'};
    const gl=renderer.getContext(), W=gl.drawingBufferWidth, H=gl.drawingBufferHeight;
    const rivs=[]; for(const id in MULTI.autres){ const M=MULTI.autres[id].maille; if(M&&M.parent&&M.visible)rivs.push(M); }
    const soudes=[]; for(const R of rivs)R.traverse(function(o){ if(o.isMesh&&VIT_ORIG.has(o.geometry))soudes.push(o); });
    if(!soudes.length)return {err:'aucune soudure', vit:D.vit, vitErr:D.vitErr||null};
    const tmp=[]; for(const o of soudes)for(const e of VIT_ORIG.get(o.geometry)){ const t=new THREE.Mesh(e.g,e.m); t.matrix.copy(e.M); t.matrixAutoUpdate=false; t.renderOrder=o.renderOrder; t.castShadow=o.castShadow; t.receiveShadow=o.receiveShadow; t.frustumCulled=o.frustumCulled; t.layers.mask=o.layers.mask; t.visible=false; o.parent.add(t); tmp.push([t,o]); }
    const etat=function(avant){ for(const q of tmp){ q[0].visible=avant; q[1].visible=!avant; } };
    const garde=new Set(rivs); const caches=[]; for(const o of scene.children)if(o.visible&&!garde.has(o)&&!o.isLight){ o.visible=false; caches.push(o); }
    const bg=scene.background; scene.background=null;
    let n=0; const o9=renderer.renderBufferDirect; renderer.renderBufferDirect=function(){ n++; return o9.apply(this,arguments); };
    const lire=function(cam){ n=0; renderer.render(scene,cam); const px=new Uint8Array(W*H*4); gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,px); return [px,n]; };
    const cmp=function(a,b){ let d=0,mx=0,vu=0; for(let i=0;i<a.length;i+=4){ let e=0; for(let c=0;c<4;c++){ const x=Math.abs(a[i+c]-b[i+c]); if(x>e)e=x; } if(e){ d++; if(e>mx)mx=e; } if(a[i+3]||a[i]||a[i+1]||a[i+2])vu++; } return {diff:d,pct:+(d*100/(a.length/4)).toFixed(4),max:mx,pixels_non_vides:vu}; };
    const jpg=function(px){ const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d'), im=x.createImageData(W,H); for(let y=0;y<H;y++)im.data.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4); for(let i=3;i<im.data.length;i+=4)im.data[i]=255; x.putImageData(im,0,0); return c.toDataURL('image/jpeg',.6); };
    const cp=camera.position; let R0=null,dm=1e9; for(const R of rivs){ const d=R.position.distanceTo(cp); if(d<dm){ dm=d; R0=R; } }
    const vues=[['jeu',camera]];
    if(R0){ R0.updateMatrixWorld(true); const c0=new THREE.Vector3().setFromMatrixPosition(R0.matrixWorld), q=new THREE.Quaternion(); R0.getWorldQuaternion(q);
      const av=new THREE.Vector3(0,0,1).applyQuaternion(q), cote=new THREE.Vector3(1,0,0).applyQuaternion(q);
      for(const v of [['derriere',av.clone().multiplyScalar(-7)],['cote',cote.clone().multiplyScalar(6)],['devant',av.clone().multiplyScalar(7)]]){
        const c=camera.clone(); c.position.copy(c0).add(v[1]).add(new THREE.Vector3(0,1.6,0)); c.lookAt(c0.x,c0.y+.5,c0.z); c.updateMatrixWorld(true); vues.push([v[0],c]); } }
    const res={rivales:rivs.length,soudures:soudes.length,distance_plus_proche:Math.round(dm),vues:{},images:{}};
    try{ for(const V of vues){ etat(false); const A=lire(V[1]), A2=lire(V[1]); etat(true); const B=lire(V[1]); etat(false);
        res.vues[V[0]]={appels_soude:A[1],appels_avant:B[1],bruit:cmp(A[0],A2[0]).diff,ecart:cmp(A[0],B[0])}; if(V[0]!=='jeu')res.images[V[0]]=jpg(A[0]); } }
    finally{ renderer.renderBufferDirect=o9; for(const q of tmp){ q[0].parent.remove(q[0]); q[1].visible=true; } for(const o of caches)o.visible=true; scene.background=bg; }
    return res; };
  /* (24/12/2026) la copie d'un rival prend le liseré des rivaux (RIM_AUTRES) au lieu du mien ; la clé du programme reste celle de l'original (r128 la tire du texte de
     onBeforeCompile) : aucun programme de plus. `?sans=rimautres` : comme avant. */
  const rimAutre=function(c,m){ if(/[?&]sans=[^&]*rimautres/.test(location.search)||typeof RIM_AUTRES==='undefined')return; const f=m.onBeforeCompile,k=m.customProgramCacheKey?m.customProgramCacheKey.call(m):f.toString();
    c.onBeforeCompile=function(sh,r){ f.call(this,sh,r); if(sh.uniforms.uRimC===RIM_U.uRimC){ sh.uniforms.uRimC=RIM_AUTRES.uRimC; sh.uniforms.uRimStr=RIM_AUTRES.uRimStr; } }; c.onBeforeCompile.pp9=f.pp9; /* (le texte est celui de l'original : connu du passe-partout) */
    c.customProgramCacheKey=function(){ return k; }; };
  D.vraie=function(id,h){
    const cle=MULTI.cleHabit(id,h);
    if(VRAIES[cle]!==undefined)return VRAIES[cle];
    let G=null;
    /* (13/12, session DEBUG MULTI) la caisse d'un AUTRE, comme au podium et au studio photo : sa teinte d'origine (PHOTO_USINE) et les ailes de série.
       Avant, buildCar l'habillait de MA peinture, MES ailes et MA traînée (cosmSur lit les objets équipés de la sauvegarde) : tous les rivaux étaient peints comme moi */
    /* (13/12 soir, Sacha : « ils ont trop la même voiture avec la peinture et les ailes de base ») un bot porte SON habit (MULTI.habitBot : sa peinture, ses ailes) ;
       un humain, la teinte d'origine et les ailes de série, comme avant (le serveur ne dit pas encore ce qu'il porte) */
    try{
      MULTI.avecHabit(h,function(){ buildCar(CARS[id]); });
      /* au repos : les ailes rentrées (la boucle ne les anime que pour MA caisse : copiées telles quelles, elles restaient grandes ouvertes au sol), l'aileron couché */
      if(carWingL)carWingL.visible=false; if(carWingR)carWingR.visible=false; for(const f9 of carFins)f9.scale.y=.07;
      /* (12/12, multi-trainees.js) marqués pour être retrouvés dans chaque copie : MULTI.T les ressort en vol */
      if(carWingL&&carWingR){ carWingL.userData.aileMulti=1; carWingR.userData.aileMulti=2; } for(const f9 of carFins)f9.userData.aileronMulti=1;
      /* (2026-12-13, optimisation multi mobile) le PIVOT des chocs (multi-chocs.js : coup de cap, roulis, tonneau) est posé dès le modèle, entre la racine et la caisse :
         avant, le 1er choc le glissait en route sous la racine, ce qui changeait le parent des pièces (et cassait les mandataires d'ombre de la copie, voir MOBA_modele) */
      G=new THREE.Group(); const PV=new THREE.Group(); PV.userData.pivotMulti=1; G.add(PV); for(const ch of carGroup.children)PV.add(ch.clone(true));
      /* d'où sortent ses flammes (un pot par côté, ou un seul au milieu ; aucun si la caisse ne crache pas de feu) et d'où part sa traînée (ses feux arrière) */
      G.userData.pots=(JETS.shells.length?(CAR_POT_1?[CAR_POT_C]:[CAR_POT_L,CAR_POT_R]):[]).map(function(v){ return [+v.x.toFixed(3),+v.y.toFixed(3),+v.z.toFixed(3)]; });
      G.userData.feux=CAR_FEUX.slice(0,2).map(function(v){ return [+v.x.toFixed(3),+v.y.toFixed(3),+v.z.toFixed(3)]; });
      const dehors=[], memoM=new Map(); /* (13/12, OPTI DESSIN MULTI) une matière partagée par plusieurs pièces reste UNE matière dans le modèle (avant : une copie par pièce) */
      G.traverse(function(o){
        if(o.isSprite||o.isPoints||o.isInstancedMesh||o.isLight||o.isLine||(o.isMesh&&o.geometry===jetGeo)||(o.userData&&o.userData.mobaOmbre)){ dehors.push(o); return; } /* (13/12) les mandataires d'ombre de MA caisse, copiés cachés : refaits plus bas pour CE modèle */
        if(o.isMesh){
          /* (13/12, session DEBUG MULTI) la plaque : sa matière clonée partageait PLQ.tex, peinte avec MON pseudo — tous les rivaux le portaient (lisible dans les gros
             plans de la présentation). Leur plaque reste, vierge. */
          const cl9=function(m){ const c=m.clone(); if(m.onBeforeCompile){ c.onBeforeCompile=m.onBeforeCompile; if(m.customProgramCacheKey)c.customProgramCacheKey=m.customProgramCacheKey; rimAutre(c,m); } /* (13/12, DEBUG MULTI 2) three r128 : clone() perd onBeforeCompile (motif, livrée, vernis, liseré : la caisse montait BLANCHE) — le même correctif qu'au podium */ if(o.userData&&o.userData.plaque&&PLQ.tex&&c.map===PLQ.tex){ c.map=null; if(c.color)c.color.set(0xe4e4ea); c.needsUpdate=true; } return c; };
          const cl8=function(m){ if(o.userData&&o.userData.plaque)return cl9(m); let c=memoM.get(m); if(!c){ c=cl9(m); memoM.set(m,c); } return c; };
          o.geometry=o.geometry.clone(); o.material=Array.isArray(o.material)?o.material.map(cl8):cl8(o.material);
          /* (2026-12-13, optimisation multi mobile) à ce modèle, partagées par toutes ses copies : viderAutres ne les libère plus à chaque course (tout repartait au GPU au départ suivant) */
          o.geometry.userData.multiGarde=1; (Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){ m.userData.multiGarde=1; }); }
      });
      dehors.forEach(function(o){ if(o.parent)o.parent.remove(o); });
      try{ D.souder(PV); }catch(e){ D.soudeErr=String(e&&e.message||e).slice(0,160); } { const q=D.soude.modeles[D.soude.modeles.length-1]; if(q&&q.id==null)q.id=id; } /* AVANT les mandataires d'ombre : ils sont cuits sur les pièces soudées */
      try{ if(typeof MOBA_modele==='function')MOBA_modele(G); }catch(e){} /* l'ombre de ses copies en un minimum de dessins (voitures/moba-ombre.js) */
      try{ lodBatir(PV); }catch(e){ D.lodErr=String(e&&e.message||e).slice(0,160); } /* (13/12, optimisation ultime) son maillage unique du lointain, APRÈS les mandataires d'ombre : aucun n'est cuit dessus */
      try{ partager(G); }catch(e){ D.partErr=String(e&&e.message||e).slice(0,160); } /* (13/12, OPTI MÉMOIRE MULTI) EN DERNIER : ses géométries identiques à celles d'un modèle gardé deviennent les mêmes objets */
    }catch(e){ G=null; D.vraieErr=String(e&&e.message||e).slice(0,160); }
    VRAIES[cle]=G; return G;
  };
  /* ===== LES CAISSES DES BOTS PARTAGÉES, PUIS RENDUES APRÈS LA PARTIE (2026-12-13, session OPTI MÉMOIRE MULTI : « mémoire du Survivant ») =====
     MESURÉ (iPhone) : ~860 géométries en Survivant contre ~560 en solo. Chaque modèle gardé (VRAIES : une voiture ET un habit) a SES géométries, clonées pièce par
     pièce de buildCar : les quatre roues d'une caisse en faisaient quatre, deux bots dans la même voiture mais pas la même peinture en avaient deux jeux.
     · LE PARTAGE (`?sans=partagebots` = comme avant) : en fin de D.vraie, chaque géométrie du modèle est comparée à celles des modèles gardés (empreinte, puis
       octet par octet : attributs, index, groupes, userData) ; identique, il prend la gardée (même image au bit près) et libère la sienne, jamais envoyée au GPU.
       Chaque géométrie partagée compte ses modèles : un modèle qui part ne libère que ce que plus aucun autre ne porte.
     · LE VIDAGE (téléphone, ALLEGE ; `?sans=videbots` = comme avant) : au chargement, les modèles qui ne sont pas dans la salle partent (au lieu d'en garder 12),
       et tous partent quand on quitte la salle (MULTI.quitter) : après trois parties de suite, la mémoire revient au même. L'ordinateur garde son cache de 12.
     `dbgMemoireMulti()` : renderer.info.memory, modèles gardés, leurs géométries et textures, ce qui a été partagé et vidé. */
  const PART={on:!/[?&]sans=[^&]*partagebots/.test(location.search),geos:new Map(),cle:new WeakMap(),n:new Map(),gagne:0,octets:0,ms:0};
  const VIDE={on:allege()&&!/[?&]sans=[^&]*videbots/.test(location.search),liberes:0};
  const octetsDe=function(a){ return new Uint8Array(a.buffer,a.byteOffset,a.byteLength); };
  const melange=function(h,a){ /* h : [h1,h2] ; FNV-1a et murmur, par mots de 32 bits quand c'est aligné */
    let h1=h[0],h2=h[1]; const n=a.byteLength, n4=(a.byteOffset&3)?0:n>>2;
    if(n4){ const u=new Uint32Array(a.buffer,a.byteOffset,n4); for(let i=0;i<n4;i++){ const w=u[i]; h1=Math.imul(h1^w,16777619); h2=Math.imul(h2^w,0x5bd1e995); h2^=h2>>>15; } }
    const b=octetsDe(a); for(let i=n4*4;i<n;i++){ h1=Math.imul(h1^b[i],16777619); h2=Math.imul(h2^b[i],0x5bd1e995); h2^=h2>>>15; }
    h[0]=h1>>>0; h[1]=h2>>>0;
  };
  const empreinte=function(g){
    if(!g||!g.isBufferGeometry||g.morphAttributes&&Object.keys(g.morphAttributes).length)return null;
    const noms=Object.keys(g.attributes).sort(), h=[0x811c9dc5,0x9e3779b9]; let k='';
    for(const nm of noms){ const a=g.attributes[nm]; if(!a||a.isInterleavedBufferAttribute||!a.array||!a.array.buffer)return null; melange(h,a.array); k+=nm+':'+a.itemSize+(a.normalized?'n':'')+a.array.constructor.name+a.array.length+';'; }
    if(g.index){ if(!g.index.array||!g.index.array.buffer)return null; melange(h,g.index.array); k+='i'+g.index.array.constructor.name+g.index.array.length+';'; }
    return k+h[0].toString(36)+'.'+h[1].toString(36)+'|'+JSON.stringify(g.groups)+'|'+g.drawRange.start+','+g.drawRange.count+'|'+JSON.stringify(g.userData);
  };
  const memes=function(a,b){ if(a.byteLength!==b.byteLength)return false; const al=!(a.byteOffset&3)&&!(b.byteOffset&3)&&!(a.byteLength&3), x=al?new Uint32Array(a.buffer,a.byteOffset,a.byteLength>>2):octetsDe(a), y=al?new Uint32Array(b.buffer,b.byteOffset,b.byteLength>>2):octetsDe(b); for(let i=0;i<x.length;i++)if(x[i]!==y[i])return false; return true; };
  const pareil=function(a,b){ /* l'empreinte est déjà la même : on vérifie octet par octet (une collision ne doit JAMAIS changer l'image) */
    for(const nm in a.attributes)if(!b.attributes[nm]||!memes(a.attributes[nm].array,b.attributes[nm].array))return false;
    return !a.index||memes(a.index.array,b.index.array);
  };
  const partager=function(G){
    if(!PART.on||!G)return; const t0=performance.now();
    const vus=new Map(), comptees=new Set(); /* comptees : une géométrie gardée compte CE modèle une seule fois (ses quatre roues identiques n'en font qu'une : oublier la lâche une fois) */
    G.traverse(function(o){
      if(!o.isMesh||!o.geometry||o.geometry===jetGeo)return;
      const g=o.geometry; let r=vus.get(g);
      if(r===undefined){
        r=g; const k=empreinte(g);
        if(k){ let L=PART.geos.get(k), t=null; if(L)for(const x of L)if(x===g||pareil(x,g)){ t=x; break; }
          if(!t){ if(!L)PART.geos.set(k,L=[]); L.push(g); PART.cle.set(g,k); }
          else if(t!==g){ r=t; PART.gagne++; for(const nm in g.attributes)PART.octets+=g.attributes[nm].array.byteLength; if(g.index)PART.octets+=g.index.array.byteLength; }
          if(!comptees.has(r)){ comptees.add(r); PART.n.set(r,(PART.n.get(r)||0)+1); } }
        vus.set(g,r); if(r!==g)g.dispose(); }
      if(r!==g)o.geometry=r;
    });
    PART.ms+=performance.now()-t0;
  };
  const lacher=function(g){ /* une géométrie d'un modèle qui part : libérée si plus aucun modèle ne la porte */
    const n=PART.n.get(g); if(n==null){ g.dispose(); return; }
    if(n>1){ PART.n.set(g,n-1); return; }
    PART.n.delete(g); const k=PART.cle.get(g), L=k&&PART.geos.get(k); if(L){ const i=L.indexOf(g); if(i>=0)L.splice(i,1); if(!L.length)PART.geos.delete(k); }
    g.dispose();
  };
  const oublier=function(k){ /* un modèle gardé part pour de bon (géométries, matières, mandataires d'ombre) */
    const T=VRAIES[k]; delete VRAIES[k]; if(!T)return; VIDE.liberes++;
    try{ const vus=new Set(); T.traverse(function(o){ if(o.geometry&&!vus.has(o.geometry)){ vus.add(o.geometry); lacher(o.geometry); } if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){ if(m.userData&&m.userData.lodCommun)return; m.dispose(); }); }); ((typeof MOBA_mods==='function'&&MOBA_mods(T))||[]).forEach(function(E){ E.mt.dispose(); }); }catch(e){}
  };
  D.viderVraies=function(){ /* tous les modèles, sauf ceux qu'une caisse encore là porte (aucune hors d'une course : viderAutres les a retirées) */
    const prises={}; for(const id in MULTI.autres){ const g=MULTI.autres[id].maille; if(g&&g.userData&&g.userData.cleVraie!=null)prises[g.userData.cleVraie]=1; }
    Object.keys(VRAIES).forEach(function(k){ if(!prises[k])oublier(k); });
  };
  { const q0=MULTI.quitter; MULTI.quitter=function(){ const r=q0.apply(this,arguments); if(VIDE.on)try{ D.viderVraies(); }catch(e){} return r; }; }
  window.dbgMemoireMulti=function(){
    const m=renderer.info.memory, ks=Object.keys(VRAIES), G9=new Set(), X9=new Set();
    ks.forEach(function(k){ const T=VRAIES[k]; if(T)T.traverse(function(o){ if(o.geometry)G9.add(o.geometry); if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(function(mt){ for(const p in mt){ const v=mt[p]; if(v&&v.isTexture)X9.add(v); } }); }); });
    const S9=new Set(); scene.traverse(function(o){ if(o.geometry)S9.add(o.geometry); });
    return {geometries:m.geometries,textures:m.textures,enScene:S9.size,programmes:renderer.info.programs?renderer.info.programs.length:null,modeles:ks.length,geoModeles:G9.size,texModeles:X9.size,
      partagees:PART.gagne,msPartage:Math.round(PART.ms),koEvites:Math.round(PART.octets/1024),registre:PART.n.size,liberes:VIDE.liberes,partage:PART.on,vide:VIDE.on,err:D.partErr||''};
  };
  D.vraies=function(ids){ /* appelé par D.prepare : bâtit ce qui manque, puis rend ma caisse */
    if(SILH)return; let n=0;
    /* (2026-12-13, optimisation multi mobile) LE CACHE BORNÉ : les modèles ne sont plus libérés à chaque course (viderAutres les garde) ; au-delà de 12 voitures
       gardées, celles qui ne sont pas dans cette salle partent pour de bon (géométries, matières, mandataires d'ombre) — la mémoire de l'app reste bornée */
    /* (13/12) ids : [{v, h}] (la voiture et l'habit) — ou de simples index de CARS (un appel d'avant) */
    ids=ids.map(function(x){ return (x&&typeof x==='object')?x:{v:x,h:null}; }); const cles=ids.map(function(x){ return MULTI.cleHabit(x.v,x.h); });
    { const k9=Object.keys(VRAIES); if(k9.length>(VIDE.on?0:12))k9.forEach(function(k){ if(cles.indexOf(k)<0)oublier(k); }); } /* (13/12, OPTI MÉMOIRE MULTI) au téléphone, rien de plus que la salle ; oublier : les géométries partagées comptées */
    ids.forEach(function(x,i){ if(CARS[x.v]&&!CARS[x.v].retire&&VRAIES[cles[i]]===undefined){ D.vraie(x.v,x.h); n++; } });
    if(n)try{ buildCar(CARS[level]); }catch(e){}
  };
  /* ===== LES RIVALES BÂTIES UNE PAR UNE, SOUS L'ÉCRAN DE CHARGEMENT (24/12/2026, grande optimisation, Sacha : « il y a des freezes ») =====
     MESURÉ (iPhone 13 Pro) : au départ, les 7 modèles, les billets de la pluie d'argent et la piste se bâtissaient d'UN SEUL bloc (413 ms sans une image ; profil du banc : 57 % pour les
     modèles, 8 % pour les billets). multi-coeur.js joue ces tâches une par image avant de bâtir la piste ; D.prepare trouve ensuite tout prêt. Ma caisse est cachée le temps des échanges
     (buildCar bâtit dans carGroup), puis rebâtie. Même tri du cache que D.vraies. ?sans=rivalesetalees = l'avant */
  D.listeVoit=function(){ const ordre=((MULTI.course&&MULTI.course.ordre)||[]).slice(0,8), moi=MULTI.moi&&MULTI.moi.id, S=MULTI.salle;
    return ordre.filter(function(id){ return id!==moi; }).map(function(id){ const j=S&&S.joueurs?S.joueurs.find(function(x){ return x.id===id; }):null; return j&&j.bot?{v:D.voitureBot(id),h:D.habit(id)}:{v:(j?j.voiture:-1),h:null}; }); };
  D.avantPiste=function(){
    if(SILH||/[?&]sans=[^&]*rivalesetalees/.test(location.search))return [];
    const L=D.listeVoit(), cles=L.map(function(x){ return MULTI.cleHabit(x.v,x.h); }), T=[], vu={}; let vis=null;
    { const k9=Object.keys(VRAIES); if(k9.length>(VIDE.on?0:12))k9.forEach(function(k){ if(cles.indexOf(k)<0)oublier(k); }); }
    T.push(function(){ plaInit(); });
    L.forEach(function(x,i){ if(!CARS[x.v]||CARS[x.v].retire||VRAIES[cles[i]]!==undefined||vu[cles[i]])return; vu[cles[i]]=1;
      T.push(function(){ if(vis===null){ vis=carGroup.visible; carGroup.visible=false; } D.vraie(x.v,x.h); }); });
    T.rendre=function(){ if(vis===null)return; const v=vis; vis=null; try{ buildCar(CARS[level]); }catch(e){} carGroup.visible=v; };
    return T; };
  window.dbgMultiAnnule=function(){ try{ MULTI.quitter(); return 'quitté'; }catch(e){ return String(e).slice(0,120); } }; /* (banc-rivales-etalees.cjs) quitter pendant que les rivales se bâtissent */
  MULTI.maille=function(A){
    const id=A.bot?D.voitureBot(A.id):A.voiture, cle=MULTI.cleHabit(id,A.bot?D.habit(A.id):null), T=VRAIES[cle];
    if(!T){ A.pivot=null; return silhouette(A); }
    const g=T.clone(true); try{ if(typeof MOBA_copie==='function')MOBA_copie(T,g); }catch(e){} A.pivot=(g.children[0]&&g.children[0].userData.pivotMulti)?g.children[0]:null; g.userData.pots=T.userData.pots; g.userData.feux=T.userData.feux; g.userData.couleur=A.bot?D.couleur(A.id,id):(CARS[id]||{}).color; g.userData.vraie=id; g.userData.cleVraie=cle; g.visible=false; try{ lodPrepare(g); }catch(e){ g.userData.lodDet=null; } scene.add(g); return g;
  };
  /* ===== LES AUTRES, AU LOIN, SANS LEURS MIETTES (2026-12-13, Sacha : « le multi au téléphone […] c'est des faux bots, trouve des moyens de les optimiser ») =====
     Une caisse d'un autre, même soudée par matière (D.souder), garde à part ses petites pièces : les plaques et tout ce qui est minuscule (logos, rétroviseurs,
     phares, écrous…), chacune son appel de dessin. Au-delà de LOD.LOIN mètres de la caméra, la caisse fait moins de ~40 pixels de long sur un téléphone : ces
     pièces y font un ou deux pixels. Les LUEURS (additives : la lueur au sol, les halos des feux, les flammes) ne sont jamais écartées : de loin, et la nuit,
     c'est elles qu'on voit. Elles sortent du dessin (leur `layers` à 0 : ni couleur, ni ombre ; leur
     `visible` reste aux autres modules : ailes, mandataires d'ombre) et reviennent en deçà de LOD.PRES (l'écart évite le clignotement à la limite).
     Au téléphone seulement (ALLEGE) ; la caméra qui suit un pilote (spectateur, gros plans de la grille) reste près : tout y est. `?lodautres=0` = comme avant ;
     `dbgLodAutres()` : les pièces écartées par caisse, les bascules. */
  const LOD={on:allege()&&!/[?&]lodautres=0\b/.test(location.search),R:.3,PRES:62,LOIN:72,bascules:0};
  /* ===== LES AUTRES, TRÈS LOIN, EN UN SEUL MAILLAGE (2026-12-13, Sacha : « optimisation ultime » ; AUDIT-PERF-MULTI piste 1) =====
     Au-delà de 72 m une rivale gardait 9 à 11 appels de dessin (une soudure par matière, les vitres, les feux). Au-delà de LODV.LOIN mètres (elle fait moins de
     ~30 pixels sur un téléphone), toute la caisse devient UN maillage : les pièces immobiles du pivot fondues une fois par MODÈLE (lodBatir, après D.souder et
     les mandataires d'ombre), positions et normales seulement, la couleur cuite par sommet (celle de la matière, fois la peinture que la tôle porte déjà en couleurs de sommet ; les vitres en opaque sombre), sous UNE matière
     Lambert commune à toutes les rivales. Les miettes (rayon < LOD.R) et les plaques n'y entrent pas. Restent à part : les lueurs additives (ce qu'on voit de
     loin la nuit), les ailes et ailerons (sortis en vol), les mandataires d'ombre (l'ombre ne change pas). Il est posé dans le pivot des chocs (il suit roulis
     et tonneau), `layers.mask` à 0 de près ; la bascule ne touche QUE les `layers` (jamais `visible` : ailes, flammes, étiquettes et auras le lisent), entrée à
     100 m, retour sous 88 m, et rien ne bascule pendant une chute ou un tonneau (sauf retour franc sous LOD.PRES : la caméra qui vient suivre ce pilote).
     Précompilé avec la grille : renderer.compile (three r128) parcourt toute la scène, `layers` à 0 compris.
     Au téléphone seulement (ALLEGE). `?sans=lodloin` = comme avant ; `?lodteinte=0.8` assombrit la couleur cuite ; `dbgLodAutres()` : tres, bascules, triangles. */
  const LODV={on:LOD.on&&!/[?&]sans=[^&]*lodloin/.test(location.search),PRES:88,LOIN:100,K:Math.max(.2,Math.min(1.5,parseFloat((/[?&]lodteinte=([\d.]+)/.exec(location.search)||[])[1])||1)),bascules:0,modeles:0,tri:0,mat:null};
  const lodBatir=function(PV){
    if(!LODV.on||!PV)return;
    PV.updateMatrixWorld(true); const inv=new THREE.Matrix4().copy(PV.matrixWorld).invert(), s0=PV.matrixWorld.getMaxScaleOnAxis()||1, L=[]; let n=0;
    const visite=function(o){
      const u=o.userData||{};
      if(u.aileMulti||u.aileronMulti||!o.visible||u.mobaOmbre||u.sol||u.plaque)return; /* animé en vol, caché, ombre, lueur au sol, plaque : ni lui ni ce qu'il porte */
      const gg=o.geometry;
      if(o!==PV&&o.isMesh&&!o.isInstancedMesh&&gg&&gg!==jetGeo&&gg.attributes&&gg.attributes.position){
        const m=Array.isArray(o.material)?o.material[0]:o.material;
        if(m&&m.visible!==false&&m.blending!==THREE.AdditiveBlending){
          if(!gg.boundingSphere)gg.computeBoundingSphere();
          if(gg.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()/s0>=LOD.R){ const c=gg.index?gg.index.count:gg.attributes.position.count; L.push([gg,new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),o,c]); n+=c; } } }
      for(const ch of o.children)visite(ch);
    };
    visite(PV); if(!n)return;
    const P=new Float32Array(n*3), Nn=new Float32Array(n*3), Cc=new Float32Array(n*3), V=new THREE.Vector3(), NM=new THREE.Matrix3(), col=new THREE.Color(); let o=0, gros=0, masque=1, sr=0, sg=0, sb=0;
    const teinte=function(m){ /* la couleur d'une matière, lueur propre comprise ; une vitre devient opaque et sombre */
      col.setRGB(.5,.5,.5); if(m&&m.color)col.copy(m.color);
      if(m&&m.emissive){ const k=m.emissiveIntensity==null?1:m.emissiveIntensity; col.r+=m.emissive.r*k; col.g+=m.emissive.g*k; col.b+=m.emissive.b*k; }
      if(m&&m.transparent)col.multiplyScalar(.6);
      return [Math.min(1,col.r*LODV.K),Math.min(1,col.g*LODV.K),Math.min(1,col.b*LODV.K),m&&m.vertexColors?1:0]; }; /* [3] : la tôle (lpMat) porte sa PEINTURE en couleurs de sommet, sa matière est blanche */
    for(const e of L){
      const g=e[0], mx=e[1], me=e[2], cnt=e[3], ix=g.index?g.index.array:null, ap=g.attributes.position, an=g.attributes.normal, ac=g.attributes.color||null, flip=mx.determinant()<0, ms=me.material;
      if(cnt>gros){ gros=cnt; masque=me.layers.mask; } /* le calque de la plus grosse pièce : la carrosserie */
      NM.getNormalMatrix(mx);
      const multi=Array.isArray(ms), T9=multi?ms.map(teinte):null, grp=multi&&g.groups&&g.groups.length?g.groups:null; let t=multi?T9[0]:teinte(ms);
      for(let i=0;i<cnt;i++){
        const r=i%3, j=flip?(r===1?i+1:r===2?i-1:i):i, v=ix?ix[j]:j, d=(o+i)*3; /* miroir : l'ordre des sommets se retourne (comme fusGeo) */
        if(grp&&r===0)for(let q=0;q<grp.length;q++)if(i>=grp[q].start&&i<grp[q].start+grp[q].count){ t=T9[grp[q].materialIndex]||T9[0]; break; }
        V.fromBufferAttribute(ap,v).applyMatrix4(mx); P[d]=V.x; P[d+1]=V.y; P[d+2]=V.z;
        if(an)V.fromBufferAttribute(an,v).applyMatrix3(NM).normalize(); else V.set(0,1,0);
        Nn[d]=V.x; Nn[d+1]=V.y; Nn[d+2]=V.z;
        if(ac&&t[3]){ Cc[d]=t[0]*ac.getX(v); Cc[d+1]=t[1]*ac.getY(v); Cc[d+2]=t[2]*ac.getZ(v); } else { Cc[d]=t[0]; Cc[d+1]=t[1]; Cc[d+2]=t[2]; }
        sr+=Cc[d]; sg+=Cc[d+1]; sb+=Cc[d+2]; }
      o+=cnt; }
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(P,3)); geo.setAttribute('normal',new THREE.BufferAttribute(Nn,3)); geo.setAttribute('color',new THREE.BufferAttribute(Cc,3));
    geo.computeBoundingSphere(); geo.userData.multiGarde=1;
    if(!LODV.mat){ LODV.mat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}); LODV.mat.userData.multiGarde=1; LODV.mat.userData.lodCommun=1; } /* UNE matière pour toutes les rivales, jamais libérée */
    const M=new THREE.Mesh(geo,LODV.mat); M.name='lod loin'; M.castShadow=false; M.receiveShadow=false; M.matrixAutoUpdate=false; M.userData.lodVrai=1; M.userData.lodMoy=col.setRGB(sr/n,sg/n,sb/n).getHexString(); M.userData.lodM=masque; M.userData.noShadow=true; M.layers.mask=0;
    PV.add(M); LODV.modeles++; LODV.tri+=n/3;
  };
  /* ===== LES AUTRES, DANS LA BRUME ET SANS OMBRE AU LOIN (2026-12-13, Sacha : « optimisation ultime » ; AUDIT-PERF-MULTI pistes 2 et 3) =====
     · LA BRUME : au-delà de BRU.LOIN mètres (retour sous BRU.PRES), une rivale fait moins de 10 pixels : plus RIEN d'elle au GPU (pièces, maillage du lointain,
       lueurs, ailes, mandataires d'ombre : leurs `layers` à 0 ; ses flammes instanciées la sautent, multi-trainees.js). Le point de couleur DOM (.mdPt, D.etiquettes)
       la montre toujours (Sacha, 12/12 : « des petits points… même de ceux à grande distance »). `?sans=lodbrume` = comme avant.
     · L'OMBRE AU LOIN : le soleil est rasant (~6°, scene-ciel.js) et la fenêtre d'ombre suit ma caisse (boucle-6-hud.js) : dans l'axe du soleil, elle porte jusqu'à
       ~180 m devant ou derrière (near/far 40..340, soleil à 160 m), et les rivales qui y sont paient leurs appels d'ombre. Au-delà de OMB.LOIN mètres (retour
       sous OMB.PRES), les mandataires d'ombre de la rivale (MOBA, voitures/moba-ombre.js) sortent de la passe d'ombre (`layers` à 0 : three r128 teste le
       calque de la caméra d'ombre) ; ses pièces y sont déjà remplacées par eux, et au-delà de 100 m le maillage du lointain ne porte pas d'ombre. `?sans=ombreloin` = comme avant.
     Au téléphone seulement (ALLEGE, comme LOD). Une seule règle pose tous les calques d'une caisse (lodPoser), appelée à chaque bascule et jamais à chaque image ;
     elle rend au bit près l'ancien résultat quand brume et ombre sont coupées. `dbgLodAutres()` : brume, ombre, leurs bascules. */
  const BRU={on:LOD.on&&!/[?&]sans=[^&]*lodbrume/.test(location.search),PRES:200,LOIN:220,bascules:0};
  const OMB={on:LOD.on&&!/[?&]sans=[^&]*ombreloin/.test(location.search),PRES:50,LOIN:60,bascules:0};
  const lodPrepare=function(g){
    if(!LOD.on)return;
    g.updateMatrixWorld(true); const s0=g.matrixWorld.getMaxScaleOnAxis()||1, L=[], T=[], B=[]; let V=null;
    const visite=function(o,aile){
      const u=o.userData||{}; if(u.aileMulti||u.aileronMulti)aile=true;
      if(o.isMesh&&!o.isInstancedMesh&&o.geometry!==jetGeo){
        if(u.lodM===undefined)o.userData.lodM=o.layers.mask; B.push(o); /* B : toute pièce de la caisse, pour la brume (le maillage du lointain garde son calque d'origine, posé à son bâti) */
        if(u.mobaOmbre||u.lodVrai){ if(u.lodVrai)V=o; }
        else if(!(u.aileMulti||u.aileronMulti)){
          const m=Array.isArray(o.material)?o.material[0]:o.material, gg=o.geometry;
          if(!(u.sol||(m&&m.blending===THREE.AdditiveBlending))){ /* les lueurs (au sol, halos des feux, flammes) restent : c'est ce qu'on voit encore d'une caisse au loin, la nuit surtout */
            let det=!!u.plaque;
            if(!det&&gg&&gg.attributes&&gg.attributes.position){ if(!gg.boundingSphere)gg.computeBoundingSphere(); det=gg.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()/s0<LOD.R; }
            o.userData.lodM=o.layers.mask;
            if(det){ L.push(o); o.userData.lodDet=1; }
            if(!aile){ T.push(o); o.userData.lodT=1; } } } } /* T : tout ce que le maillage du lointain remplace (les ailes sorties en vol restent) */
      for(const ch of o.children)visite(ch,aile);
    };
    visite(g,false);
    g.userData.lodDet=L; g.userData.lodLoin=false; g.userData.lodTout=T; g.userData.lodB=B; g.userData.lodV=LODV.on?V:null; g.userData.lodTres=false; g.userData.lodBrume=false; g.userData.lodOmbre=false;
  };
  const lodPoser=function(g){ /* les calques de toute la caisse, d'après ses quatre crans (loin, très loin, brume, ombre coupée) */
    const u=g.userData, B=u.lodB, loin=u.lodLoin, tres=u.lodTres, bru=u.lodBrume, omb=u.lodOmbre;
    for(let i=0;i<B.length;i++){ const o=B[i], q=o.userData; let m=q.lodM;
      if(q.mobaOmbre){ if(bru||omb)m=0; }
      else if(q.lodVrai){ if(!tres||bru)m=0; }
      else if(bru)m=0;
      else if(q.lodT){ if(tres||(loin&&q.lodDet))m=0; }
      else if(q.lodDet&&loin)m=0;
      if(o.layers.mask!==m)o.layers.mask=m; }
  };
  const lodImage=function(){
    if(!LOD.on)return; const cp=camera.position, Ch=MULTI.C&&MULTI.C.chutes, Tb=MULTI.P&&MULTI.P.tombes;
    for(const id in MULTI.autres){ const g=MULTI.autres[id].maille; if(!g||!g.visible||!g.parent)continue; const u=g.userData; if(!u.lodDet||!u.lodB)continue;
      const d2=g.position.distanceToSquared(cp), loin=u.lodLoin?d2>LOD.PRES*LOD.PRES:d2>LOD.LOIN*LOD.LOIN; let ch=false;
      if(loin!==u.lodLoin){ u.lodLoin=loin; LOD.bascules++; ch=true; }
      if(u.lodV){ const tres=u.lodTres?d2>LODV.PRES*LODV.PRES:d2>LODV.LOIN*LODV.LOIN;
        if(tres!==u.lodTres&&(!((Ch&&Ch[id])||(Tb&&Tb[id]))||d2<LOD.PRES*LOD.PRES)){ u.lodTres=tres; LODV.bascules++; ch=true; } } /* pas de bascule en pleine chute ou tonneau, sauf retour franc au détail */
      if(BRU.on){ const b=u.lodBrume?d2>BRU.PRES*BRU.PRES:d2>BRU.LOIN*BRU.LOIN; if(b!==u.lodBrume){ u.lodBrume=b; BRU.bascules++; ch=true; } }
      if(OMB.on){ const o=u.lodOmbre?d2>OMB.PRES*OMB.PRES:d2>OMB.LOIN*OMB.LOIN; if(o!==u.lodOmbre){ u.lodOmbre=o; OMB.bascules++; ch=true; } }
      if(ch)lodPoser(g); }
  };
  { const image0=MULTI.image; MULTI.image=function(){ image0.apply(this,arguments); try{ lodImage(); }catch(e){} }; }
  window.dbgLodAutres=function(q){
    if(q==='ab'){ /* (13/12, banc des pistes 2 et 3) la MÊME image comptée avec la brume et l'ombre au loin, puis sans (les crans remis ensuite) */
      const mes=function(){ const c=window.dbgDessinAutres(1); return {total:c.total,caisses:c.caisses,ombres:c.ombresAutres,flammes:c.flammes}; };
      const avec=mes(), sv=[], b0=BRU.on, o0=OMB.on, m=[]; BRU.on=false; OMB.on=false;
      for(const id in MULTI.autres){ const g=MULTI.autres[id].maille; if(!g||!g.userData.lodB)continue; const u=g.userData; m.push(Math.round(g.position.distanceTo(camera.position))+(u.lodBrume?'b':'')+(u.lodOmbre?'o':''));
        sv.push([g,u.lodBrume,u.lodOmbre]); u.lodBrume=false; u.lodOmbre=false; lodPoser(g); }
      const sans=mes(); BRU.on=b0; OMB.on=o0; sv.forEach(function(x){ x[0].userData.lodBrume=x[1]; x[0].userData.lodOmbre=x[2]; lodPoser(x[0]); });
      return {avec:avec,sans:sans,m:m.join(' ')}; }
    if(q==='pieces'){ const o9={}; for(const id in MULTI.autres){ const g=MULTI.autres[id].maille; if(!g||!g.userData.lodDet)continue; g.updateMatrixWorld(true); const s0=g.matrixWorld.getMaxScaleOnAxis()||1;
      o9[id+':'+g.userData.vraie]=g.userData.lodDet.map(function(o){ const m=Array.isArray(o.material)?o.material[0]:o.material,gg=o.geometry; if(!gg.boundingSphere)gg.computeBoundingSphere();
        return [o.name||'',Object.keys(o.userData||{}).filter(function(k){ return k!=='lodM'&&k!=='lodDet'; }).join(','),(m&&m.type||'').replace('Material',''),m&&m.blending===THREE.AdditiveBlending?'ADD':'',+(gg.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis()/s0).toFixed(2),Math.round((gg.index?gg.index.count:gg.attributes.position.count)/3)]; }); }
      return o9; }
    const r={on:LOD.on,R:LOD.R,pres:LOD.PRES,loin:LOD.LOIN,bascules:LOD.bascules,tres:{on:LODV.on,pres:LODV.PRES,loin:LODV.LOIN,teinte:LODV.K,bascules:LODV.bascules,modeles:LODV.modeles,tri:Math.round(LODV.tri),err:D.lodErr||null},brume:{on:BRU.on,pres:BRU.PRES,loin:BRU.LOIN,bascules:BRU.bascules},ombre:{on:OMB.on,pres:OMB.PRES,loin:OMB.LOIN,bascules:OMB.bascules},autres:{}};
    for(const id in MULTI.autres){ const g=MULTI.autres[id].maille; if(!g)continue; const d=Math.round(g.position.distanceTo(camera.position)); r.autres[id]={voiture:g.userData.vraie,pieces:g.userData.lodDet?g.userData.lodDet.length:null,loin:!!g.userData.lodLoin,tres:!!g.userData.lodTres,brume:!!g.userData.lodBrume,sansOmbre:!!g.userData.lodOmbre,moy:g.userData.lodV?g.userData.lodV.userData.lodMoy:null,peinture:g.userData.couleur!=null?('00000'+(+g.userData.couleur).toString(16)).slice(-6):null,m:d,vu:g.visible}; }
    return r; };
  /* ----- LE CHARGEMENT : l'écran du Survivant, la carte, la grille des pilotes ----- */
  D.charge=function(m){
    D.fin(); CACHE={};
    const S=MULTI.salle,ordre=(m&&m.ordre)||[],moi=MULTI.moi&&MULTI.moi.id;
    if(S&&S.joueurs)D.nommer(S.joueurs);
    const carte=m&&m.carte&&SF_CARTES[m.carte]?SF_CARTES[m.carte].nm:'';
    try{ el('muChargeCarte').textContent=carte?sansAcc(carte):''; }catch(e){}
    const L=el('muGrille'); if(!L)return; L.textContent='';
    ordre.slice(0,8).forEach(function(id,i){
      const j=S&&S.joueurs?S.joueurs.find(function(x){ return x.id===id; }):null; if(!j)return;
      const v=j.bot?D.voitureBot(id):j.voiture, c=j.bot?D.couleur(id,v):(CARS[v]||CARS[0]||{}).color;
      const li=document.createElement('li'); if(id===moi)li.className='mdMoi'; li.style.setProperty('--c',hex(c!=null?c:0xff3ec8)); li.style.animationDelay=(i*.06)+'s';
      const n=document.createElement('b'); n.textContent=String(i+1); li.appendChild(n);
      /* (2026-12-13, MULTI ESTHÉTIQUE) la photo de la caisse, prise pendant la recherche (multi-ecrans.js : E.phHtml lit le cache ; sinon sa silhouette) ;
         le pseudo et le nom de la caisse l'un sous l'autre */
      try{ if(MULTI.E&&MULTI.E.phHtml)li.insertAdjacentHTML('beforeend',MULTI.E.phHtml(v,hex(c!=null?c:0xff3ec8),'mdPh')); }catch(e){}
      const tx=document.createElement('span'); tx.className='mdTx'; li.appendChild(tx);
      const p=document.createElement('span'); p.className='mdP'; p.textContent=j.bot?D.nom(id):j.pseudo; tx.appendChild(p);
      if(j.bot&&BOTS_DITS){ const t=document.createElement('i'); t.textContent='BOT'; p.appendChild(t); }
      const vv=document.createElement('small'); vv.textContent=nomVoiture(v); tx.appendChild(vv);
      L.appendChild(li);
    });
  };

  /* ----- LE DÉCOR : un module posé en tête de piste, le même pour toutes les cartes ----- */
  const toile=function(w,h,dessin){ const c=document.createElement('canvas'); c.width=w; c.height=h; dessin(c.getContext('2d'),w,h); const t=new THREE.CanvasTexture(c); t.anisotropy=4; t.magFilter=THREE.NearestFilter; /* de près : des pixels nets, pas un texte lissé */ return t; };
  const banniere=function(texte,fond,encre){ return toile(1024,192,function(x,w,h){ x.fillStyle=fond; x.fillRect(0,0,w,h); x.fillStyle='#ffd75e'; x.fillRect(0,0,w,10); x.fillRect(0,h-10,w,10);
    x.font='82px "Press Start 2P", monospace'; x.textAlign='center'; x.textBaseline='middle'; x.fillStyle='#141d3a'; x.fillText(texte,w/2+7,h/2+12); x.fillStyle=encre; x.fillText(texte,w/2,h/2+5); }); };
  const lisse=function(c){ return new THREE.MeshBasicMaterial({color:c}); };
  const mat=function(c,e){ return new THREE.MeshLambertMaterial(Object.assign({color:c},e||{})); };
  const boite=function(w,h,l,m,x,y,z,par){ const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),m); o.position.set(x,y,z); par.add(o); return o; };
  /* LA PEINTURE AU SOL : une bande qui épouse la route (un sommet tous les 2 m), une toile de 12 px par mètre : damier, cases aux couleurs, chevrons, SURVIVANT */
  const sol=function(R){
    const s0=D.S_CAR-D.RANG-7-3*D.CRAN,s1=D.S_LIGNE+46,PX=12,W=2*R*PX,H=Math.round((s1-s0)*PX),acc=hex(D.accent);
    const y=function(sv){ return (s1-sv)*PX; }, x=function(g){ return (R-g)*PX; };
    const tex=toile(W,H,function(c){
      const ca=1.4*PX,yl=y(D.S_LIGNE); for(let j=0;j<3;j++)for(let i=0;i<W/ca;i++){ c.fillStyle=(i+j)%2?'#141d3a':'#ffffff'; c.fillRect(i*ca,yl-ca*1.5+j*ca,ca,ca); }
      const ordre=(MULTI.course&&MULTI.course.ordre)||[];
      ordre.slice(0,8).forEach(function(id,i){ const g=D.places[id]; if(g==null)return; const A=MULTI.autres[id], moi=MULTI.moi&&id===MULTI.moi.id;
        const v=moi?equippedCar():(A&&A.bot?D.voitureBot(id):(A?A.voiture:0)), cc=hex(!moi&&A&&A.bot?D.couleur(id,v):(((CARS[v]||CARS[0]||{}).color)!=null?(CARS[v]||CARS[0]).color:0xff3ec8));
        const cx=x(g),cy=y(D.S_CAR-((D.rangs&&D.rangs[id])||0)*D.RANG),l=5.6*PX,h=7.2*PX;
        c.strokeStyle=cc; c.lineWidth=6; c.strokeRect(cx-l/2,cy-h/2,l,h); c.globalAlpha=.2; c.fillStyle=cc; c.fillRect(cx-l/2,cy-h/2,l,h); c.globalAlpha=1;
        c.save(); c.translate(cx,cy+h/2+1.8*PX); c.fillStyle='#fff'; c.font='28px "Press Start 2P", monospace'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(String(i+1),0,0); c.restore();
        c.fillStyle=cc; c.fillRect(cx-l/2,cy+h/2+3.2*PX,l,.8*PX); });
      const ch=['#ff3ec8','#ffd75e',acc];
      for(let k=0;k<3;k++){ c.fillStyle=ch[k]; const yy=y(D.S_LIGNE+7+k*4), n=Math.max(4,Math.round(2*R/7));
        for(let i=0;i<n;i++){ const cx=(i+.5)*W/n; c.beginPath(); c.moveTo(cx,yy-1.6*PX); c.lineTo(cx+2.2*PX,yy+.6*PX); c.lineTo(cx+2.2*PX,yy+1.9*PX); c.lineTo(cx,yy-.3*PX); c.lineTo(cx-2.2*PX,yy+1.9*PX); c.lineTo(cx-2.2*PX,yy+.6*PX); c.fill(); } }
      /* (12/12 nuit, Sacha : « enlève le survivant écrit sur la route ») le grand SURVIVANT peint après les chevrons est retiré ; la bannière du portique reste */
    });
    const pos=[],uv=[],idx=[]; let k=0;
    for(let sv=s0;sv<=s1+.01;sv+=2,k++){ frameAt(Math.min(sv,s1),F1);
      for(const g of [R,-R]){ dans(F1,g,.07,0,v1); pos.push(v1.x,v1.y,v1.z); uv.push((R-g)/(2*R),(Math.min(sv,s1)-s0)/(s1-s0)); }
      if(k>0){ const a=2*(k-1); idx.push(a,a+1,a+2,a+1,a+3,a+2); } }
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); geo.setIndex(idx);
    const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,side:THREE.DoubleSide}));
    m.renderOrder=2; return m;
  };
  const portique=function(R,par){
    const g=new THREE.Group(), acier=mat(0x2c2f66), neon=lisse(D.accent), rose=lisse(0xff3ec8);
    for(const sg of [-1,1]){ const xx=sg*(R+1.2);
      boite(1.3,13,1.3,acier,xx,6.5,0,g); boite(.25,13,1.42,neon,xx-sg*.62,6.5,0,g); boite(.25,13,1.42,rose,xx+sg*.62,6.5,0,g); boite(3,1.2,3,acier,xx,.6,0,g); }
    boite(2*R+4,.5,.9,acier,0,12.7,0,g); boite(2*R+4,.5,.9,acier,0,10.9,0,g); boite(2*R+4,.12,.95,neon,0,10.6,0,g);
    const nb=Math.round(2*R/2.6), tr=new THREE.InstancedMesh(new THREE.BoxGeometry(.18,2.4,.18),acier,nb+1), o=new THREE.Object3D();
    for(let i=0;i<=nb;i++){ o.position.set(-R+i*2.6,11.8,0); o.rotation.set(0,0,i%2?.6:-.6); o.updateMatrix(); tr.setMatrixAt(i,o.matrix); } g.add(tr);
    const tex=banniere(MT('SURVIVANT'),'#f24aa0','#ffffff'), pan=new THREE.PlaneGeometry(9,1.69);
    for(const sg of [1,-1]){ const p=new THREE.Mesh(pan,new THREE.MeshBasicMaterial({map:tex})); p.position.set(0,12.6,sg*.6); if(sg<0)p.rotation.y=Math.PI; g.add(p); }
    /* LES CINQ FEUX, sous la poutre, tournés vers la grille (derrière la ligne : −z) */
    boite(12.4,2.5,.8,mat(0x141d3a),0,9.4,0,g);
    /* (2026-12-12, Sacha : « les feux rouges, ils sont ronds et ils sont en superposition ») des feux en PIXELS : un carré dans son cadre d'encre, un reflet carré quand il
       s'allume — ni disque, ni halo flou (le halo additif passait en plus dans le bloom). Éteints : bleu nuit (ils étaient violets). */
    const carre=new THREE.PlaneGeometry(1.5,1.5), cadre=new THREE.PlaneGeometry(1.94,1.94), reflet=new THREE.PlaneGeometry(.36,.36), encre=lisse(0x05060f), clair=lisse(0xffc2cc), fg=new THREE.Group(); D.feux=[]; D.halos=[]; D.feuxG=fg; g.add(fg);
    for(let i=0;i<5;i++){ const xx=(2-i)*2.35; /* (2-i) : le 1er feu à GAUCHE vu de la grille (l'axe x du repère pointe à gauche de l'écran) */
      const k=new THREE.Mesh(cadre,encre); k.position.set(xx,9.4,-.41); k.rotation.y=Math.PI; fg.add(k);
      const f=new THREE.Mesh(carre,lisse(D.FEU_0)); f.position.set(xx,9.4,-.43); f.rotation.y=Math.PI; fg.add(f); D.feux.push(f);
      const h=new THREE.Mesh(reflet,clair); h.position.set(xx+.39,9.79,-.45); h.rotation.y=Math.PI; h.visible=false; fg.add(h); D.halos.push(h);
    }
    /* les ballons aux piliers */
    const cols=[0xff3ec8,0xffd75e,D.accent], nbB=allege()?7:11, bal=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x331a2a}),2*nbB), cc=new THREE.Color();
    let r=hache('ballons'+MULTI.graine),ib=0; const rnd=function(){ r=Math.imul(r^(r>>>15),2246822519)>>>0; r=(r^(r>>>13))>>>0; return (r%10000)/10000; };
    for(const sg of [-1,1])for(let k=0;k<nbB;k++){ o.position.set(sg*(R+1.2)+(rnd()-.5)*3.4,13.6+rnd()*3.6,(rnd()-.5)*3); o.rotation.set(0,0,0); o.scale.set(.85,1.05,.85); o.updateMatrix(); bal.setMatrixAt(ib,o.matrix); bal.setColorAt(ib,cc.setHex(cols[k%3])); ib++; }
    g.add(bal); par.add(g);
  };
  const fete=function(R){
    const g=new THREE.Group(), cols=[0xff3ec8,0xffd75e,D.accent,0xffffff];
    /* les DRAPEAUX sur mâts, le long des deux bords, sur les 150 premiers mètres (un tous les 16 m ; 24 au téléphone) */
    const pas=allege()?24:16, mats=[], o=new THREE.Object3D(), poses=[];
    for(let sv=2;sv<=160;sv+=pas)for(const sg of [-1,1])poses.push({s:sv,g:sg});
    const mat9=new THREE.InstancedMesh(new THREE.BoxGeometry(.22,8.4,.22),mat(0xc9cfff),poses.length);
    poses.forEach(function(p,i){ frameAt(p.s,F1); dans(F1,p.g*(R+.9),4.2,0,v1); o.position.copy(v1); v2.crossVectors(F1.n,F1.t).normalize(); m4.makeBasis(v2,F1.n,F1.t); o.quaternion.setFromRotationMatrix(m4); o.updateMatrix(); mat9.setMatrixAt(i,o.matrix); });
    g.add(mat9);
    const tissu=cols.map(function(c){ const hx=hex(c), encre=c===0xffffff?'rgba(242,74,160,.9)':'rgba(255,255,255,.85)';
      return new THREE.MeshBasicMaterial({side:THREE.DoubleSide,transparent:true,map:toile(64,192,function(x){ x.fillStyle=hx; x.beginPath(); x.moveTo(0,0); x.lineTo(64,0); x.lineTo(64,192); x.lineTo(32,160); x.lineTo(0,192); x.fill(); x.fillStyle=encre;
        for(let k=0;k<3;k++){ x.beginPath(); x.moveTo(8,60+k*34); x.lineTo(32,38+k*34); x.lineTo(56,60+k*34); x.lineTo(32,50+k*34); x.fill(); } })}); });
    const plan=new THREE.PlaneGeometry(1.9,5.4); plan.translate(-.95,0,0);
    D.drapeaux=[];
    poses.forEach(function(p,i){ const f=new THREE.Mesh(plan,tissu[(Math.floor(i/2)+(p.g>0?2:0))%4]); frameAt(p.s,F1); dans(F1,p.g*(R+.9),5.4,0,f.position);
      v2.crossVectors(F1.n,F1.t).normalize(); m4.makeBasis(v2,F1.n,F1.t); f.quaternion.setFromRotationMatrix(m4); f.userData.q0=f.quaternion.clone(); f.userData.sg=p.g; f.userData.k=i; g.add(f); D.drapeaux.push(f); });
    /* les GUIRLANDES de fanions en travers de la route */
    const tri=new THREE.BufferGeometry(); tri.setAttribute('position',new THREE.Float32BufferAttribute([-.55,0,0,.55,0,0,0,-1.15,0],3)); tri.computeVertexNormals();
    const lignes=[D.S_CAR-4,D.S_LIGNE+24,D.S_LIGNE+60,D.S_LIGNE+100,D.S_LIGNE+140].filter(function(sv){ return sv>=1; }), parL=34;
    const gu=new THREE.InstancedMesh(tri,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),lignes.length*(parL+1)), cc=new THREE.Color(); let i9=0;
    lignes.forEach(function(sv){ frameAt(sv,F1); v2.crossVectors(F1.n,F1.t).normalize(); m4.makeBasis(v2,F1.n,F1.t); q1.setFromRotationMatrix(m4);
      for(let k=0;k<=parL;k++){ const u=k/parL; dans(F1,lerp(R+1,-R-1,u),9.4-Math.sin(u*Math.PI)*1.9,0,o.position); o.quaternion.copy(q1); o.scale.set(1,1,1); o.updateMatrix(); gu.setMatrixAt(i9,o.matrix); gu.setColorAt(i9,cc.setHex(cols[k%4])); i9++; } });
    g.add(gu);
    return g;
  };
  const dirigeables=function(par){
    const pub=banniere('CASH CAR','#141d3a','#ffd75e'), L=allege()?[{x:-95,y:52,z:260}]:[{x:-95,y:52,z:260},{x:120,y:70,z:380}];
    for(const d of L){ const z=new THREE.Group(); const c=new THREE.Mesh(new THREE.SphereGeometry(10,12,8),mat(0xf24aa0,{emissive:0x441030})); c.scale.set(1,1,2.6); z.add(c);
      const p=new THREE.Mesh(new THREE.PlaneGeometry(30,5.6),new THREE.MeshBasicMaterial({map:pub,side:THREE.DoubleSide})); p.rotation.y=Math.PI/2; p.position.x=10.4; z.add(p);
      z.position.set(d.x,d.y,d.z); par.add(z); }
  };
  /* LES CONFETTIS : une partie tombe doucement sur la grille pendant l'attente, le reste part en salve des piliers et de la poutre au GO */
  const confettis=function(R,par){
    const N=allege()?320:760, m=new THREE.InstancedMesh(new THREE.PlaneGeometry(.34,.2),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),N), cols=[0xff3ec8,0xffd75e,D.accent,0xffffff,0x5ee37a], c=new THREE.Color(), d=[];
    let r=hache('conf'+MULTI.graine); const rnd=function(){ r=Math.imul(r^(r>>>15),2246822519)>>>0; r=(r^(r>>>13))>>>0; return (r%100000)/100000; };
    for(let i=0;i<N;i++){ const sg=i%2?1:-1, salve=i<N*.72, haut=i>=N*.45&&salve;
      const p={salve:salve,x:salve?sg*(R-.5):(rnd()-.5)*2*R,y:salve?2+rnd()*5:rnd()*16,z:salve?rnd()*3:-14+rnd()*30,vx:salve?-sg*(6+rnd()*R*1.6):0,vy:salve?8+rnd()*24:0,vz:salve?(rnd()-.4)*16:0,r:rnd()*6.3,w:2+rnd()*7,ch:1.2+rnd()*2.2};
      if(haut)Object.assign(p,{x:(rnd()-.5)*20,y:11+rnd()*2,z:0,vx:(rnd()-.5)*14,vy:2+rnd()*9,vz:(rnd()-.5)*14});
      d.push(p); m.setColorAt(i,c.setHex(cols[i%5])); }
    m.userData.d=d; m.frustumCulled=false; par.add(m); return m;
  };
  const o9=new THREE.Object3D();
  const animConfettis=function(m,tAmb,tau){
    const d=m.userData.d; let ecrit=false;
    for(let i=0;i<d.length;i++){ const p=d[i]; let x,y,z,vu=true;
      if(p.salve){ if(tau<0){ vu=false; x=y=z=0; } else{ const k=1.3,f=(1-Math.exp(-k*tau))/k; x=p.x+p.vx*f+Math.sin(tau*p.w+p.r)*.4; y=p.y+(p.vy+p.ch)*f-p.ch*tau; z=p.z+p.vz*f; if(y<.1)y=.1; } }
      else{ vu=tau<1.5; x=p.x+Math.sin(tAmb*1.3+p.r)*.8; y=16-((p.y+tAmb*p.ch)%16); z=p.z; }
      /* (2026-12-13, optimisation multi mobile) un confetti caché (la salve avant le GO, 72 % du nuage ; l'ambiance une fois retombée) déjà posé à l'échelle 0 ne se recalcule plus :
         sa matrice reste celle d'avant, la même. Avant : 760 matrices (320 sur ALLEGE) refaites et renvoyées à chaque image */
      if(!vu&&p.zero)continue; p.zero=!vu; ecrit=true;
      o9.position.set(x,y,z); o9.rotation.set(p.r+tAmb*p.w,p.r*2+tAmb*p.w*.7,p.r); o9.scale.setScalar(vu?1:0); o9.updateMatrix(); m.setMatrixAt(i,o9.matrix); }
    if(ecrit)m.instanceMatrix.needsUpdate=true;
  };
  /* LA FUMÉE (la mienne : celle du jeu est figée tant que la partie est en pause) */
  const FUM=[];
  const fumeeCree=function(par){ FUM.length=0; const n=allege()?32:64; /* (13/12) 18/30 → 32/64 : les bots fument aussi (chauffe, faux départ) */
    for(let i=0;i<n;i++){ const s=new THREE.Sprite(new THREE.SpriteMaterial({color:0xe6eaf0,transparent:true,opacity:0,depthWrite:false})); /* (12/12) des bouffées CARRÉES, gris clair : la tache floue lavande n'était pas dans le style du jeu */ s.visible=false; par.add(s); FUM.push({s:s,v:V(),vie:0,t0:1,tail:1}); } };
  let fumI=0;
  const fumer=function(pos,q,dense){ /* deux bouffées aux roues arrière de la caisse (pos, q) */
    for(const sg of [-1,1]){ const f=FUM[fumI++%FUM.length]; if(!f)return;
      v1.set(sg*1.05,.35,-1.7).applyQuaternion(q).add(pos); f.s.position.copy(v1);
      f.v.set(sg*(.8+Math.random()*1.4),.6+Math.random()*1.1,-(1.2+Math.random()*2)).applyQuaternion(q);
      f.vie=f.t0=(dense?1.1:.7)+Math.random()*.4; f.tail=dense?.8:.5; f.s.visible=true; f.s.material.color.setHex(dense?0xc4cad4:0xeef1f5); f.dense=dense; }
  };
  const fumeeTick=function(dt){ for(const f of FUM){ if(f.vie<=0){ if(f.s.visible)f.s.visible=false; continue; } f.vie-=dt; const u=1-f.vie/f.t0;
    f.s.position.addScaledVector(f.v,dt); f.v.multiplyScalar(Math.exp(-dt*1.5)); const t=f.tail*(1+u*2.6); f.s.scale.set(t,t,1); f.s.material.opacity=Math.max(0,(1-u)*(f.dense?.62:.42)); } };

  D.FEU_0=0x1b2350; D.FEU_1=0xff2f55;
  /* (2026-12-12, Sacha : « il y a du violet dans les nuages au début ») MESURÉ sur la carte nuages, décor affiché / caché à caméra égale : les matières du décor sont sans
     éclairage (MeshBasicMaterial) et à pleine valeur — le damier blanc, les drapeaux, les néons roses et bleus, les confettis dépassaient le seuil du bloom, qui
     étalait un voile rose-bleu (violet) sur tout le ciel et les nuages jusqu'au départ. Leur valeur est ramenée sous le seuil, une fois, à la construction. */
  D.ECLAT=.66;
  D.eclat=function(g,k){ const vus=[]; g.traverse(function(o){ const m=o.material; if(!m||!m.isMeshBasicMaterial||vus.indexOf(m)>=0)return; vus.push(m); if(!m.userData.c0)m.userData.c0=m.color.clone(); m.color.copy(m.userData.c0).multiplyScalar(k); }); return vus.length; };
  D.batir=function(){
    const R=typeof ROAD_HALF!=='undefined'?ROAD_HALF:28;
    const g=new THREE.Group(); g.name='ligneDepart';
    const rep=new THREE.Group(); rep.position.copy(LG.p); v1.crossVectors(LG.n,LG.t).normalize(); m4.makeBasis(v1,LG.n,LG.t); rep.quaternion.setFromRotationMatrix(m4); g.add(rep); D.repere=rep;
    g.add(sol(R)); portique(R,rep); g.add(fete(R)); dirigeables(rep); D.conf=confettis(R,rep); fumeeCree(g);
    D.eclat(g,D.ECLAT);
    return g;
  };

  /* ===== LE TEMPÉRAMENT DES BOTS SUR LA LIGNE DE DÉPART (2026-12-13, Sacha : « le comportement des bots est pas réaliste sur la ligne de départ, certains
     doivent spammer les figures, d'autres ne pas en faire du tout, certains doivent faire des faux départs (surtout dans les premières ligues), d'autres
     doivent avoir des départs parfaits ») =====
     AVANT : tous pareils — immobiles sur leur case, une figure seulement pendant leur gros plan, lâchés à la file (0,35 s × leur rang).
     MAINTENANT chaque bot a deux traits (serveur-multi/temperament.cjs, qui DÉCIDE) :
       · ses FIGURES (f) : 'spam' (à la chaîne jusqu'au 2e feu, comme un joueur qui flex), 'parfois' (une ou deux), 'jamais' — un trait de caractère,
         le même d'une course à l'autre ;
       · son DÉPART de cette course (d) : 'faux' | 'normal' | 'bon' | 'parfait', tiré selon la LIGUE (la classe de la salle) : 30 % de faux départs en E,
         2 % en S ; 15 % de parfaits en E, 58 % en S ; un bot garde un peu son habitude (pied lourd ou bon réflexe).
     Le serveur les donne dans depart{bots:{id:{d,f,r}}} ; r = l'heure de son LÂCHER après le GO (les parfaits au GO, un faux départ 1,2 s plus tard) : ce
     qu'on montre ici suit donc sa vraie course. Un serveur d'avant ne les donne pas : le jeu tire ici le même tempérament (TEMP_DEP / TEMP_FIG, recopiées
     de temperament.cjs : les changer aux deux endroits) et garde le lâcher d'avant (0,35 s × son rang ; au moins 1 s pour un faux départ, la caisse rattrape
     ensuite sa trace en glissant).
     À L'ÉCRAN — D.botCase, à chaque image tant qu'il est sur sa case (avant le GO, et après tant que le serveur ne l'a pas lâché) ; D.botElan, juste après :
       · figures : celles du joueur (FIGS), sur place, plus après le 2e feu ni dans la dernière seconde (la règle du joueur) ; pendant son gros plan,
         un bot qui en fait en fait une ;
       · parfait : la nitro dès le 3e feu (le moteur chauffe : cabré, tremblement, fumée), il part le premier, cabré et fumée au lâcher ;
       · bon : chauffe plus tard, part un peu après, un plus petit cabré ;
       · normal : rien avant le GO ;
       · faux : la nitro tenue pendant le 1er ou le 2e feu (le burnout), il CALE au 3e : il se dandine dans une fumée épaisse jusqu'à son lâcher.
     dbgDepart().bots : le tempérament de chacun. */
  const TEMP_DEP={E:[.30,.30,.25,.15],D:[.22,.30,.30,.18],C:[.14,.30,.33,.23],B:[.09,.26,.35,.30],A:[.05,.18,.35,.42],S:[.02,.10,.30,.58]}; /* faux, normal, bon, parfait */
  const TEMP_FIG={E:[.40,.30,.30],D:[.38,.30,.32],C:[.35,.30,.35],B:[.32,.30,.38],A:[.30,.28,.42],S:[.28,.27,.45]}; /* spam, parfois, jamais */
  const DEPS=['faux','normal','bon','parfait'],FIGT=['spam','parfois','jamais'];
  const u01=function(t){ return hache(t)/4294967296; };
  const choisir=function(x,P,N){ let c=0; for(let i=0;i<P.length;i++){ c+=P[i]; if(x<c)return N[i]; } return N[N.length-1]; };
  D.temperamentLocal=function(alea,graine,classe){
    const c=TEMP_DEP[classe]?classe:'C', a=alea>>>0, g=graine>>>0;
    const x=u01('fid/'+a+'/'+g)<.55?u01('hab/'+a):u01('dep/'+a+'/'+g);
    return {d:choisir(x,TEMP_DEP[c],DEPS),f:choisir(u01('fig/'+a),TEMP_FIG[c],FIGT)};
  };
  D.botTemperament=function(G,id,A){
    const C=MULTI.course||{}, B=C.bots&&C.bots[id], graine=(C.graine||MULTI.graine||0)>>>0;
    let tp;
    if(B&&DEPS.indexOf(B.d)>=0)tp={d:B.d,f:FIGT.indexOf(B.f)>=0?B.f:'parfois',r:Math.max(0,+B.r||0),serveur:true};
    else{ tp=D.temperamentLocal(A.alea,graine,A.classe||C.classe); tp.r=(G.ib+1)*D.DEC; if(tp.d==='faux')tp.r=Math.max(tp.r,1000); tp.serveur=false; }
    G.tp=tp; G.ret=tp.r;
    let r=hache('bot/'+id+'/'+graine)||1; G.rnd=function(){ r=Math.imul(r^(r>>>15),2246822519)>>>0; r=(r^(r>>>13))>>>0; return (r%10000)/10000; };
    G.figA=0; G.figK=Math.floor(G.rnd()*3); G.figN=0; G.figProch=0; G.figMax=tp.f==='spam'?99:tp.f==='parfois'?1+(G.rnd()<.5?1:0):0;
    G.chD=0; G.chR=G.rnd(); G.elanFait=false; G.qx=new THREE.Quaternion(); G.qxOn=false;
  };
  /* sur sa case (M déjà posée sur G.p / G.q) : figures, chauffe, calage */
  D.botCase=function(G,M,h,t0,f,now,dt,avant){
    const tp=G.tp; if(!tp)return;
    const fum=allege()?.5:1; G.etat='';
    /* LES FIGURES */
    if(G.figA&&now-G.figA>=1100)G.figA=0;
    const figOk=D.FIGURES&&avant&&D.prete&&(!t0||(h<t0-1300&&(h<f.L1||f.n<3))); /* (2026-12-15, Sacha : « toutes les voitures qui font des figures, on enlève ça ») */
    if(figOk&&!G.figA&&tp.f!=='jamais'){
      if(!G.figProch)G.figProch=now+(tp.f==='spam'?300+G.rnd()*1200:1800+G.rnd()*5000);
      const gros=!!(D.plan&&D.plan.p.carte!=null&&D.rivaux[D.plan.p.carte]===G.id&&D.plan.u>.08&&D.plan.u<.3);
      if(gros||(now>=G.figProch&&G.figN<G.figMax)){ G.figA=now; G.figK=(G.figK+1)%3; G.figN++; G.figProch=now+1100+(tp.f==='spam'?100+G.rnd()*700:2500+G.rnd()*4000); }
    }
    if(G.figA){ const F=FIGS[G.figK], u=borne((now-G.figA)/1100);
      ax.set(F.ax==='x'?1:0,F.ax==='y'?1:0,F.ax==='z'?1:0); q1.setFromAxisAngle(ax,(F.ax==='x'?-1:1)*doux(u)*Math.PI*2*F.tours); M.quaternion.multiply(q1);
      M.position.addScaledVector(CA.n,Math.sin(u*Math.PI)*F.saut); if(F.ax==='y'&&Math.random()<.35*fum)fumer(G.p,G.q,false); G.etat='figure'; }
    /* LA NITRO DU DÉPART : l'heure où il appuie (horloge du serveur), une fois l'heure du GO connue */
    if(!t0)return;
    const L3=f.L1+2000;
    if(!G.chD)G.chD=tp.d==='parfait'?L3+60+G.chR*600:tp.d==='bon'?L3+1000+G.chR*Math.max(300,t0-L3-1300):tp.d==='faux'?f.L1-600+G.chR*2300:-1; /* (2026-12-15) parfait : pendant le 3e feu ; bon : au 4e, au 5e ou dans l'attente ; faux : avant le 3e, tenu */
    const cale=tp.d==='faux'&&h>=t0; /* (2026-12-15, la règle du joueur refaite comme Mario Kart) le burnout tenu jusqu'au 3e feu gronde jusqu'au vert, puis il cale */
    let cab=0;
    if(G.chD>0&&h>=G.chD&&!cale){ const ch=borne((h-G.chD)/(D.CHAUFFE_S*1000)); /* (2026-12-15) le faux départ gronde comme les autres : il ne se voit qu'au vert */
      cab=(.02+.035*ch)+Math.sin(now*.041+G.ib)*(.006+.012*ch);
      M.position.addScaledVector(CA.b,Math.sin(now*.083+G.ib*1.7)*.035*ch);
      if(Math.random()<dt*(3+8*ch)*fum)fumer(G.p,G.q,false); G.etat=tp.d==='faux'?'burnout':'chauffe'; }
    if(cale){ const t=now/1000+G.ib*.37;
      M.position.addScaledVector(CA.b,Math.sin(t*13)*.45); q1.setFromAxisAngle(CA.n,Math.sin(t*9.5)*.16); M.quaternion.premultiply(q1); cab=Math.sin(t*23)*.025;
      if(Math.random()<dt*12*fum)fumer(G.p,G.q,true); G.etat='cale'; }
    if(cab){ q1.setFromAxisAngle(ax.set(1,0,0),-cab); M.quaternion.multiply(q1); if(cab>0)M.position.addScaledVector(CA.n,cab*2.2); /* le nez se lève, l'arrière reste sur la route */ }
  };
  /* juste après son lâcher (la course tourne, MULTI.montrer le pose) : le cabré et la fumée du départ ; rend la hauteur à ajouter. Le cabré de l'image d'avant
     est d'abord retiré (MULTI.montrer ne fait que rejoindre l'orientation reçue, il ne la recopie pas). */
  D.botElan=function(G,M,h,t0){
    if(G.qxOn){ M.quaternion.multiply(q2.copy(G.qx).invert()); G.qxOn=false; }
    const tp=G.tp; if(!tp)return 0;
    const u=(h-(t0+G.ret))/650; G.etat=u>=1?'parti':'elan'; if(u<0||u>=1)return 0;
    const k=tp.d==='parfait'?1:tp.d==='bon'?.55:0;
    if(!G.elanFait){ G.elanFait=true; if(k||tp.d==='faux')for(let i=0;i<(k?2:1);i++)fumer(M.position,M.quaternion,true); }
    if(!k)return 0;
    const a=.2*k*Math.sin(Math.min(1,u*2.2)*Math.PI*.5)*(1-doux(u)); /* monte vite, retombe en 0,65 s */
    G.qx.setFromAxisAngle(ax.set(1,0,0),-a); M.quaternion.multiply(G.qx); G.qxOn=true;
    if(Math.random()<.5*k)fumer(M.position,M.quaternion,false);
    return a*2.2;
  };

  /* ----- LA GRILLE : ma caisse sur sa case, les autres sur les leurs ----- */
  D.prepare=function(){
    if(!MULTI.on||!MULTI.course)return;
    D.nettoyer();
    try{ plaInit(); }catch(e){} /* (12/12 nuit) la pluie d'argent du GO (D.pluieBillets) bâtie pendant la grille : ses textures et ses shaders ne se paient pas au GO */
    const ordre=(MULTI.course.ordre||[]).slice(0,8), moi=MULTI.moi&&MULTI.moi.id, S=MULTI.salle;
    if(S&&S.joueurs)D.nommer(S.joueurs);
    D.actif=true; D.grille9=false; D.appuiFeu=0; D.prete=false; D.lache=false; D.appui=0; D.dep=''; D.figs=[]; D.fig=null; D.stunFin=D.blocFin=0; D.goA=0; D.msgA=0; D.msg=''; D.camDe=null; D.cineFin=0; D.gazTenu=false; D.chauffe=0; D.nTenu=false; D.nBon=false; D.nDn=0; D.nUp=0; D._feuN=-1; D._sonFini=false; D._imgA=0;
    MULTI.nitroBloque=false;
    D.n=Math.max(1,ordre.length); D.places={}; D.grille={};
    /* (2026-12-12, Sacha : « la piste de départ est mal gérée » → « oui, 2 rangées ») une seule rangée de 8 prenait toute la largeur : les places 1 et 8 partaient au bord du vide.
       Maintenant 4 de front au plus (±3,1 et ±9,3 m), la 2e rangée 9 m derrière ; D.rangs[id] = 0 devant, 1 derrière. */
    /* (2026-12-12 nuit, Sacha : « mets les voitures en ligne sur toute la route ») UNE SEULE LIGNE, sans escalier, d'un bord à l'autre de la route de CETTE piste
       (ROAD_HALF, qui change avec la zone) : 3,5 m de marge au bord (la demi-caisse et de quoi ne pas partir dans le vide), l'écart partagé entre les 8 ;
       3,2 m au moins (les caisses ne se touchent pas sur une route étroite), 9 m au plus (à 2 ou 3 joueurs, ils restent ensemble au milieu). */
    D.rangs={}; const RH=typeof ROAD_HALF!=='undefined'?ROAD_HALF:28, pas=D.n>1?Math.min(9,Math.max(3.2,2*(RH-3.5)/(D.n-1))):0; D.PAS=pas||D.PAS;
    ordre.forEach(function(id,j){ D.rangs[id]=0; D.places[id]=((D.n-1)/2-j)*pas; });  /* lat > 0 = à gauche : le premier de la salle à gauche */
    D.moiLat=D.places[moi]!=null?D.places[moi]:0; D.moiS=D.S_CAR-(D.rangs[moi]||0)*D.RANG;
    D.accent=accentDe(); D.ext=.5+(hache('feux'+MULTI.graine)%1000)/1000*.9;
    frameAt(D.S_LIGNE,F1); copieRep(F1,LG); frameAt(D.S_CAR,F1); copieRep(F1,CA);
    /* ma caisse sur sa case (la retenue la tient : la boucle ne la repose pas avant le départ) */
    s=D.moiS; lat=D.moiLat; psi=0; vL=0; vA=0; try{ RAILS.t=0; }catch(e){}
    poser(carGroup,s,lat); D.baseP=carGroup.position.clone(); D.baseQ=carGroup.quaternion.clone();
    /* les autres : leur caisse, posée sur leur case ; les bots partent de leur trace (le même point pour tous), décalés (D.GLISSE) */
    try{ D.vraies(D.listeVoit()); }catch(e){}
    let ib=0;
    ordre.forEach(function(id){ if(id===moi)return; const j=S&&S.joueurs?S.joueurs.find(function(x){ return x.id===id; }):null, A=MULTI.autre(id);
      if(j){ A.pseudo=j.pseudo; A.bot=j.bot; if(!(A.bot&&A.classe))A.voiture=j.voiture; } /* un bot à classe garde la voiture choisie par multi-coeur */
      if(!A.maille)try{ A.maille=MULTI.maille(A); }catch(e){ A.maille=null; }
      const G={id:id,bot:!!A.bot,ib:A.bot?ib++:0,p:V(),q:new THREE.Quaternion(),off:null,mis:V(),apres:null,fini:false,fig:null};
      const o={position:G.p,quaternion:G.q}; poser(o,D.S_CAR-(D.rangs[id]||0)*D.RANG,D.places[id]); D.grille[id]=G;
      if(G.bot)try{ D.botTemperament(G,id,A); }catch(e){ G.tp=null; G.ret=(G.ib+1)*D.DEC; } });
    /* les rivaux des gros plans : deux autres (les humains d'abord ; parmi les bots, (13/12) ceux qui font des figures d'abord : le gros plan en montre une) */
    const autres=ordre.filter(function(id){ return id!==moi; });
    const sansFig=function(id){ const T=D.grille[id].tp; return T&&T.f==='jamais'?1:0; };
    D.rivaux=autres.filter(function(id){ return !D.grille[id].bot; }).concat(autres.filter(function(id){ return D.grille[id].bot; }).sort(function(a,b){ return sansFig(a)-sansFig(b); })).slice(0,2);
    try{ D.decor=D.batir(); scene.add(D.decor); }catch(e){ console.warn('ligne de départ : décor',e); D.decor=null; }
    /* (2026-12-13, multi au téléphone : « plein de freeze ») LES PROGRAMMES DE LA GRILLE LIÉS SOUS L'ÉCRAN DE CHARGEMENT. Les caisses des autres (posées cachées) et la fumée
       du départ (32 bouffées cachées, une SpriteMaterial sans texture : un programme à elle) ne se compilaient qu'à leur 1re apparition : pendant les plans de la
       présentation, et pour la fumée au 3e feu, en pleine chauffe (un gel de 50 à 300 ms sur iPhone). renderer.compile parcourt toute la scène, cachés compris.
       Au téléphone (ALLEGE) ; `?sans=grillecompile` = comme avant. */
    if(allege()&&!/[?&]sans=[^&]*grillecompile/.test(location.search))try{ const t9=performance.now(); renderer.compile(scene,camera); D.compileMs=Math.round(performance.now()-t9); }catch(e){}
    D.dom(true);
  };

  /* ----- les entrées : le gaz, les figures ----- */
  const gazTenu=function(){ return !!(D.gazTenu||(typeof keys!=='undefined'&&(keys.ArrowUp||keys.KeyW||keys.KeyZ))); };
  const feux=function(h,t0){ if(!t0)return {n:0,L1:0}; const L1=t0-(D.ext+4)*1000; if(h>=t0)return {n:0,L1:L1,go:1}; if(h<L1)return {n:0,L1:L1}; return {n:Math.min(5,1+Math.floor((h-L1)/1000)),L1:L1}; };
  const NRMAX=function(){ try{ return (ENGINE_TIERS[engTier]||ENGINE_TIERS[0]).res||2; }catch(e){ return 2; } };
  const FIGS=[{nom:'TOUPIE',ax:'y',tours:2,saut:0},{nom:'TONNEAU',ax:'z',tours:1,saut:3.4},{nom:'SALTO',ax:'x',tours:1,saut:3.6}];
  D.figure=function(){
    if(!D.FIGURES)return; /* (2026-12-15, Sacha : « on enlève les figures au début de la course ») */
    if(!D.actif||!D.prete||D.lache)return;
    const h=MULTI.heure(), t0=(MULTI.course&&MULTI.course.t0)||0, now=performance.now();
    if(t0&&h>t0-1300)return;
    if(D.fig&&now-D.fig.a<1150)return;
    if(D.dep==='mauvais')return;
    const NR=NRMAX(); if(nitroR<NR*D.COUT-.001){ D.message('PLUS ASSEZ DE NITRO','mauvais',900); return; }
    nitroR=Math.max(0,nitroR-NR*D.COUT);
    D.fig={k:D.figs.length%3,a:now}; D.figs.push(D.fig.k); son('figure',D.fig.k);
    D.message(FIGS[D.fig.k].nom+' !','fig',1300); D.sous('-25% NITRO',1300);
    try{ hap(14); }catch(e){}
  };
  /* LA NITRO DU DÉPART (2026-12-12 nuit, Sacha : « ça doit marcher comme Mario Kart : si j'appuie sur nitro dès le 3e feu le moteur doit commencer à chauffer
     et donner un boost, si j'appuie avant ça doit faire un faux départ et stun la voiture » — « pourquoi c'est F pour les figures, ça devrait être double tap ») :
     UNE seule commande, la NITRO du jeu (Espace / Maj par gameplay/vol-equilibre.js, veqDoigt ; au doigt, le bouton NITRO de la ligne de départ). Le GAZ (↑) et F n'existent plus.
       · avant les feux : deux appuis brefs (le double tap du jeu, DTAP) = une figure sur place ;
       · la nitro encore TENUE au 3e feu depuis un appui d'avant = FAUX DÉPART (étourdie 1 s au GO, la nitro bloquée 1 s de plus) ; une tape relâchée avant ne compte pas (3e passe, plus bas) ;
       · un appui à partir du 3e feu, TENU : le moteur CHAUFFE (D.chauffe, 0 → 1 en CHAUFFE_S s ; lâché, il retombe en 0,5 s). Au GO : chauffe ≥ 0,9 = DÉPART PARFAIT
         (il faut avoir appuyé dans la demi-seconde qui suit le 3e feu, parfois un peu plus : le délai du GO sort de la graine), ≥ 0,2 = BON DÉPART (un élan à sa
         mesure), sinon départ normal.
     (2026-12-12 nuit, 2e passe, Sacha : « faux départ et boost de départ toujours buggés ») TROIS CORRECTIONS :
       · L'ÉLAN OFFERT du solo (startBoostT : 3 s de poussée de nitro pour tout le monde, gameplay/boost-depart.js) noyait tout : qui n'appuyait pas partait aussi
         fort que le départ parfait, et le faux départ le touchait après 1 s. À plusieurs il se MÉRITE : parfait = 3 s + le coup de reins, bon = sa part
         (3 s × la chauffe), normal = rien, faux départ = rien (et la nitro bloquée) ;
       · un appui au 3e feu SUFFIT : la chauffe est lancée jusqu'au GO, doigt tenu ou non (avant, lâcher la faisait retomber : un simple appui ne donnait rien) ;
       · NITRO tenue depuis avant les feux et toujours tenue 0,3 s après le 1er feu = FAUX DÉPART aussi (avant : rien du tout, ni faux départ ni chauffe).
     LE SON (multi-depart-sons.js, s'il est là) : D.son(evenement,x) et D.sonImage(dt,{chauffe,tenu,avant}) — 'presentation', 'plan', 'figure', 'feu' 1..5, 'faux',
     'go' ('parfait' | 'bon' | 'normal' | 'mauvais'), 'etourdiFin', 'fin'. */
  const son=function(ev,x){ if(D.son)try{ D.son(ev,x); }catch(e){} };
  const SE={chauffe:0,tenu:false,avant:true};
  /* ===== LE DÉPART REFAIT, COMME MARIO KART (2026-12-15, Sacha : « refais le système de faux départ et de bon départ, inspiré de Mario Kart. À partir du
     3e feu, si tu maintiens appuyé, tu fais un bon départ. Si tu maintiens appuyé avant le 3e feu, tu fais un mauvais départ » — « il se passe rien au début,
     le moteur commence à gronder, et le faux départ arrive au feu vert » — « on enlève les figures au début de la course ») =====
     UNE commande, la NITRO normale du jeu (le bouton NITRO de course au doigt, Espace / Maj au clavier : veqDoigt → D.nitro). Plus de figures sur la grille.
       · NITRO TENUE AU MOMENT OÙ LE 3e FEU S'ALLUME, appuyée AVANT lui (avant les feux, au 1er ou au 2e) = FAUX DÉPART, décidé là (D.grille9) mais CACHÉ :
         le moteur gronde comme pour un bon départ, et c'est au FEU VERT que la caisse cale (fumée, elle se dandine 1 s, la nitro bloquée 1 s de plus).
         Une tape relâchée avant le 3e feu ne compte pas. 0,1 s d'avance sur la lampe est pardonnée (le pouce qui anticipe).
       · APPUYÉE À PARTIR DU 3e FEU et TENUE JUSQU'AU FEU VERT = BON DÉPART ; appuyée pendant que le 3e feu est le dernier allumé = DÉPART PARFAIT (le plus fort).
         Appuyée au 4e, au 5e ou dans l'attente du vert = BON DÉPART. Lâchée avant le vert = départ normal.
       · Rien = départ normal.
     La chauffe (D.chauffe, 0 → 1 en CHAUFFE_S s, retombe en 0,5 s lâchée) n'est plus que l'image et le son : le moteur gronde tant que la nitro est tenue aux feux,
     bon départ ou faux départ à venir, sans rien dire. Plus de surchauffe ni de seuils de chauffe (règles du 12-13/12, retirées : « complètement buggé »). */
  D.FIGURES=false;
  D.nitro=function(bas){
    if(!D.actif||D.lache)return;
    const now=performance.now();
    if(!bas){ D.nTenu=false; D.nUp=now; return; }
    if(D.nTenu)return;
    const h=MULTI.heure();
    D.nTenu=true; D.nTenuH=h;
    if(!D.prete)return;
    const t0=(MULTI.course&&MULTI.course.t0)||0, f=feux(h,t0);
    if(t0&&h>=t0)return;
    if(!t0||h<f.L1+2000-100)return; /* avant le 3e feu : rien tout de suite (D.image juge, quand le 3e feu s'allume, si la nitro est encore tenue) */
    if(D.grille9)return; /* le faux départ est déjà joué (il ne se montrera qu'au vert) */
    D.nBon=true; D.appui=h; D.appuiFeu=h<f.L1+3000?3:f.n; try{ hap(8); }catch(e){}
  };
  D.faux=function(h){ D.grille9=true; D.appui=h; D.nBon=false; }; /* décidé au 3e feu, CACHÉ jusqu'au vert (D.lacher) */
  D.gaz=function(){ D.nitro(true); };

  /* ----- LES PLANS : (gauche, haut, avant) dans le repère de la ligne ; la grille est 5,2 m derrière elle ----- */
  const Z0=-(D.S_LIGNE-D.S_CAR); let Z=Z0; /* Z : la rangée de la voiture que le plan regarde (réglé avant chaque plan) */
  const zDe=function(id){ return Z0-((D.rangs&&D.rangs[id])||0)*D.RANG; };
  /* l'ordre compte : le plan large, les deux rivaux, toi de face (6 s) — puis, s'il reste du temps avant les feux, les pare-chocs, le drone, toi de dos ;
     la présentation boucle ensuite sans repasser le plan large. 12 s entre « tout le monde est prêt » et le GO (serveur : decompteMs) : 6 s au moins de plans. */
  /* (24/12/2026, grande optimisation, Sacha : « des petits bugs de lumière, des visuels ») LE PLAN DES PARE-CHOCS PARTAIT DANS LE POTEAU du portique (31 m sur le côté, le poteau est à
     R+1,2 = 29,2 m et son socle à 27,7 m) : à chaque départ de SURVIVANT, un pan bleu couvrait la moitié de l'image pendant une image ou deux (vu au détecteur d'éclairs, trois
     cartes sur trois). Il part maintenant de l'intérieur de la grille, 3 m avant le socle. `?sans=poteau` = avant. */
  const pcX=function(){ return /[?&]sans=[^&]*poteau/.test(location.search)?31:Math.min(31,(typeof ROAD_HALF!=='undefined'?ROAD_HALF:28)-3.3); }; /* relu à chaque image : la largeur de la route change avec la carte */
  const PLANS=[
    {d:2.0,titre:1,cam:function(u,L){ return mel(L?{p:[0,24,-52],v:[0,4,24]}:{p:[0,36,-74],v:[0,4,24]},L?{p:[0,19,-42],v:[0,3,24]}:{p:[0,29,-61],v:[0,3,24]},u); }},
    {d:1.3,carte:0,cam:function(u,L,la){ return mel({p:[la-5.5,.45,Z+6],v:[la,1.0,Z+.6],r:.1},{p:[la-3.2,.9,Z+7.8],v:[la,.9,Z+.8],r:.03},u); }},
    {d:1.3,carte:1,cam:function(u,L,la,lb){ return mel({p:[lb+4.8,.5,Z+7],v:[lb,1.1,Z],r:-.05},{p:[lb+3.5,.7,Z+5.7],v:[lb,1.0,Z],r:-.02},u); }},
    {d:1.3,carte:2,cam:function(u,L,la,lb,lm){ return mel({p:[lm,.55,Z+8.4],v:[lm,.8,Z],r:0},{p:[lm-1.4,.75,Z+6.6],v:[lm,.95,Z],r:-.06},u); }},
    {d:1.0,cam:function(u){ const x=lerp(pcX(),-19,u); return {p:[x,.72,Z+6.6],v:[x-7,.95,Z],r:.08}; }},
    {d:1.0,cam:function(u,L){ const a=lerp(-.95,-.3,u), R=L?30:37; return {p:[-Math.sin(a)*R,lerp(22,15,u),-(Math.cos(a)*R+4)],v:[0,7.5,-1],r:0}; }},
    {d:.9,cam:function(u,L,la,lb,lm){ return mel({p:[lm-1.9,.5,Z-7.6],v:[lm+.4,1.5,Z+45],r:0},{p:[lm-1.1,.68,Z-5.5],v:[lm+.2,1.5,Z+45],r:0},u); }}
  ];
  const DUREE=PLANS.reduce(function(a,p){ return a+p.d; },0);
  function mel(a,b,u){ u=doux(u); return {p:[lerp(a.p[0],b.p[0],u),lerp(a.p[1],b.p[1],u),lerp(a.p[2],b.p[2],u)],v:[lerp(a.v[0],b.v[0],u),lerp(a.v[1],b.v[1],u),lerp(a.v[2],b.v[2],u)],r:lerp(a.r||0,b.r||0,u)}; }
  const planA=function(tp){ /* le plan à tp secondes de présentation (elle boucle, sans repasser le titre) */
    /* (13/12/2026, pistes SURVIVANT 12) un décompte court (2e course de la session : depart.decompteMs < 9 s) ne repasse pas le plan large du titre : on va droit aux rivaux */
    if(MULTI.course&&+MULTI.course.decompteMs>0&&+MULTI.course.decompteMs<9000)tp+=PLANS[0].d;
    let t=tp; if(t>=DUREE)t=PLANS[0].d+((t-DUREE)%(DUREE-PLANS[0].d));
    for(let i=0;i<PLANS.length;i++){ const p=PLANS[i]; if(t<p.d)return {i:i,u:t/p.d,p:p}; t-=p.d; }
    return {i:PLANS.length-1,u:1,p:PLANS[PLANS.length-1]};
  };
  const camPose=function(c,fov){ /* pose la caméra : c en coordonnées de la ligne */
    dans(LG,c.p[0],c.p[1],c.p[2],v1); dans(LG,c.v[0],c.v[1],c.v[2],v2);
    camera.position.copy(v1); camera.up.copy(LG.n); camera.lookAt(v2); if(c.r)camera.rotateZ(c.r);
    camera.fov=fov; camera.updateProjectionMatrix();
  };
  const chasse=function(L){ /* derrière moi, un peu plus bas et plus loin que la caméra de course : le portique et ses feux tiennent dans l'image */
    const ga=D.moiLat, z0=zDe(MULTI.moi&&MULTI.moi.id);
    /* (12/12) en 1re rangée avec une 2e derrière : la caméra passe DEVANT la 2e rangée (à 15 m elle était derrière elle : ses voitures bouchaient l'image et le bouton FIGURE) */
    const pres=!!D.rangs&&Object.keys(D.rangs).some(function(k){ return D.rangs[k]>=1; })&&((D.rangs[MULTI.moi&&MULTI.moi.id])||0)<1; /* la 1re rangée, s'il y en a une 2e (12/12 nuit : une seule ligne, la caméra reprend sa place) */
    return {p:[ga,pres?2.7:(L?3.6:3.4),z0-(pres?6.3:(L?14:15.5))],v:[ga*.6,pres?4.4:(L?5.2:6.2),z0+16],r:0};
  };

  /* ----- LE LÂCHER (t0) ----- */
  D.lacher=function(h,t0){
    D.lache=true;
    /* (2026-12-15) LE VERDICT AU FEU VERT (voir LE DÉPART REFAIT, COMME MARIO KART) : le faux départ caché depuis le 3e feu se montre ici */
    const relache=D.nBon&&!D.nTenu;
    D.dep=D.grille9?'mauvais':(D.nBon&&D.nTenu)?(D.appuiFeu===3?'parfait':'bon'):'normal';
    const k=D.dep==='parfait'?1:D.dep==='bon'?.6:0;
    D.chauffe=0; D.nBon=false; D.sous('',0);
    if(D.dep==='mauvais'){ son('faux'); try{ hap([20,30,20]); }catch(e){} }
    startBoostT=D.dep==='parfait'?3:D.dep==='bon'?3*k:0; /* l'élan du départ se mérite */
    D.fig=null; D.confT0=performance.now(); D.goA=performance.now();
    try{ carBody.rotation.set(0,0,0); carBody.position.x=0; }catch(e){}
    if(D.dep==='parfait'){
      /* LE DÉCOLLAGE du demi-tour (gameplay/demi-tour.js, dmtDecolle), sans le demi-tour : l'élan, le cabré, l'anneau de feu, les flammes, le champ qui s'ouvre */
      vA+=18;
      try{ DMT.cabT=.62; DMT.cabA=.2; if(DMT.cv)DMT.cv.set(0,0,0); DMT.cpOk=false; dmtAnneauFeu(.8); }catch(e){}
      try{ nitroAllume(false,false); }catch(e){} try{ nfeuCoup(2.6); }catch(e){}
      try{ DMT.boostT=DMT.boostT0=1.0; DMT.boostPop=false; }catch(e){}
      try{ fovPunch=Math.max(fovPunch,26); }catch(e){} try{ shake=Math.max(shake,.45); }catch(e){}
      try{ flashEcran('rgba(255,215,94,.5)'); }catch(e){} try{ hap([30,40,60]); }catch(e){}
      D.message('DEPART PARFAIT !','parfait',1800);
    }else if(D.dep==='bon'){
      /* la chauffe pas finie : le même départ, à sa mesure */
      vA+=18*k;
      try{ DMT.cabT=.5; DMT.cabA=.07+.13*k; }catch(e){} try{ nfeuCoup(1+1.6*k); }catch(e){}
      try{ fovPunch=Math.max(fovPunch,26*k); }catch(e){} try{ shake=Math.max(shake,.3*k); }catch(e){} try{ hap([20,30,30]); }catch(e){}
      D.message('BON DEPART','parfait',1400);
    }else if(D.dep==='mauvais'){
      D.sStun=s; D.sb0=0; startBoostT=0; vA=0; D.stunFin=t0+1000; D.blocFin=t0+2000; MULTI.nitroBloque=true;
      D.message('FAUX DEPART','mauvais',2000);
    }else{
      try{ DMT.cabT=.38; DMT.cabA=.07; }catch(e){}
      /* (13/12/2026, pistes SURVIVANT 52 : « celui qui n'appuie pas part plus mou qu'en solo sans savoir pourquoi ») le jeu le dit */
      D.message(relache?'LACHEE TROP TOT':'DEPART NORMAL','normal',1500);
      if(relache)D.sous('TIENS LA NITRO JUSQU\'AU VERT',1800);
      else if(!D.dejaBon())D.sous('NITRO TENUE DES LE 3e FEU = ELAN',1800);
    }
    /* (13/12/2026, pistes SURVIVANT 55) les départs parfaits d'affilée (et les défis du jour) */
    try{ const nP=PILOTE.depart(D.dep); if(D.dep==='parfait'&&nP>=2)D.sous(nP+' DEPARTS PARFAITS !',1800); if(D.dep==='parfait'||D.dep==='bon'){ D._bon0=true; try{ localStorage.setItem('cashcarMultiBonDep','1'); }catch(e){} } }catch(e){}
    D.pluieBillets(allege()?22:44);
    son('go',D.dep);
  };

  /* ----- À CHAQUE IMAGE (moteur/boucle-6-hud.js, en pause comme en course, juste avant le rendu) ----- */
  D.image=function(dt,tS){
    if(!D.actif)return;
    if(!MULTI.on){ D.fin(); return; }
    dt=Math.min(.05,dt||.016);
    const h=MULTI.heure(), t0=(MULTI.course&&MULTI.course.t0)||0, now=performance.now(), f=feux(h,t0), L=camera.aspect>1;
    if(!D.prete&&!MULTI._aCharger){ D.prete=true; D.tP0=now; MULTI.appel('presente'); if(!D.lache)son('presentation'); } /* (13/12, DEBUG MULTI 3) pas de fanfare de présentation au milieu d'une course rattrapée */
    const avant=!t0||h<t0;
    /* les feux qui s'allument, et LA CHAUFFE : elle monte tant que la NITRO est tenue depuis un appui au 3e feu ou après, elle retombe sinon (au temps vrai :
       dt est plafonné, une image lente ne doit pas ralentir la chauffe) */
    if(avant){
      if(f.n!==D._feuN){ D._feuN=f.n; if(f.n>0)son('feu',f.n); }
      const dR=D._imgA?Math.min(.25,(now-D._imgA)/1000):0;
      /* LE 3e FEU S'ALLUME et la nitro est encore tenue depuis un appui d'AVANT lui = FAUX DÉPART, gardé secret jusqu'au vert (voir LE DÉPART REFAIT) */
      if(D.nTenu&&!D.nBon&&!D.grille9&&D.prete&&t0&&f.n>=3&&D.nTenuH<f.L1+2000-100)D.faux(h);
      /* le moteur GRONDE tant que la nitro est tenue aux feux (dès le 1er : celui qui part trop tôt l'entend gronder lui aussi) ; il retombe quand on lâche */
      D.chauffe=borne(D.chauffe+(D.nTenu&&D.prete&&t0&&f.n>=1?dR/D.CHAUFFE_S:-dR/.5));
    }
    D._imgA=now;
    if(D.sonImage&&!D._sonFini)try{ SE.chauffe=D.chauffe; SE.tenu=D.nTenu; /* (2026-12-15) le moteur gronde tant que la nitro est tenue (voir LE DÉPART REFAIT) */ SE.avant=avant; D.sonImage(dt,SE); }catch(e){}
    if(!avant&&!D.lache)D.lacher(h,t0);
    /* (2026-12-12, Sacha : « il y a marqué faux départ alors qu'il y a pas de faux départ ») tenir le gaz depuis avant les feux ne compte plus comme un appui au 1er feu
       (c'était un MAUVAIS DÉPART d'office pour qui garde le doigt sur la touche) : seul un NOUVEL appui décide ; gaz tenu sans rien d'autre = départ normal. */
    const tA=D.figeT!=null?D.figeT:(now-(D.tP0||now))/1000;

    /* --- l'air de la carte : la brume, le contre-jour et l'œil qui s'adapte (maps/nuages-vitrail.js, updateClouds) ne se calculent que dans la
       simulation, figée jusqu'au GO : sans ça, la grille gardait la lumière du MENU, puis basculait d'un coup au départ (MESURÉ, ville d'orage) --- */
    if(avant&&!D.dbgSansAir)try{ updateClouds(dt,tS!=null?tS:now/1000); }catch(e){}
    /* --- la caméra, avant le départ --- */
    let cine=false;
    if(avant&&D.prete){
      const bascule=t0?f.L1-600:Infinity; let c,fov;
      if(h<bascule){ const P=planA(tA),la=D.rivaux[0]!=null?D.places[D.rivaux[0]]:D.moiLat,lb=D.rivaux[1]!=null?D.places[D.rivaux[1]]:la;
        Z=P.p.carte===0?zDe(D.rivaux[0]):P.p.carte===1?zDe(D.rivaux[1]):(P.p.carte===2||P.i===PLANS.length-1)?zDe(MULTI.moi&&MULTI.moi.id):Z0;
        c=P.p.cam(P.u,L,la,lb,D.moiLat); fov=L?58:74; cine=true; D.plan=P; D.camDe={c:c,fov:fov}; D.camBasc=0; }
      else{ if(!D.camBasc)D.camBasc=now; const k=doux((now-D.camBasc)/900), ch=chasse(L); fov=L?62:76;
        c=D.camDe?mel(D.camDe.c,ch,k):ch; if(D.camDe)fov=lerp(D.camDe.fov,fov,k); D.plan=null;
        if(D.chauffe>0)fov-=7*doux(D.chauffe); /* la chauffe : le champ se resserre */ }
      camPose(c,fov);
      if(D.dep==='mauvais'&&D.appui){ camera.position.x+=(Math.random()-.5)*.08; camera.position.y+=(Math.random()-.5)*.08; }
    }
    D.cine=cine;
    /* (2026-12-15, peigne fin) LE BOUTON NITRO VISIBLE AUX FEUX : sa flamme (nx3Tick, interface/bouton-nitro-gains.js) n'est dessinée que par la simulation,
       en pause jusqu'au GO : le bouton était là, appuyable, mais VIDE (photo du banc au 3e feu). On l'anime ici ; tenu, il chauffe comme le moteur. */
    if(avant&&paused&&!cine)try{ nx3Tick(dt,0); }catch(e){}

    /* --- ma caisse, avant le départ : figure, gaz tenu, mauvais départ --- */
    if(avant&&D.baseP){
      /* tenue à SA case, arrêtée, à chaque image : une étape de chargement du jeu (respawn) peut encore la ramener au milieu, à 0 m, après D.prepare */
      s=D.moiS; lat=D.moiLat; psi=0; vL=0; vA=0; try{ RAILS.t=0; }catch(e){}
      carGroup.position.copy(D.baseP); carGroup.quaternion.copy(D.baseQ);
      let cab=0; carBody.position.x=0;
      if(D.fig){ const F=FIGS[D.fig.k], u=(now-D.fig.a)/1100;
        if(u>=1)D.fig=null;
        else{ const w=doux(u); ax.set(F.ax==='x'?1:0,F.ax==='y'?1:0,F.ax==='z'?1:0); q1.setFromAxisAngle(ax,(F.ax==='x'?-1:1)*w*Math.PI*2*F.tours); carGroup.quaternion.multiply(q1);
          carGroup.position.addScaledVector(CA.n,Math.sin(u*Math.PI)*F.saut); if(F.ax==='y'&&Math.random()<.5)fumer(D.baseP,D.baseQ,false); } }
      const ch=D.dep!=='mauvais'?D.chauffe:0; /* le moteur chauffe : elle se cabre, tremble et fume de plus en plus */
      if(ch>.01){ cab=(.02+.035*ch)+Math.sin(now*.041)*(.006+.012*ch); carGroup.position.addScaledVector(CA.b,Math.sin(now*.083)*.035*ch); if(Math.random()<dt*(8+22*ch))fumer(D.baseP,D.baseQ,false); }
      if(D.dep==='mauvais'){ const t=now/1000; carGroup.position.addScaledVector(CA.b,Math.sin(t*13)*.45); q1.setFromAxisAngle(CA.n,Math.sin(t*9.5)*.16); carGroup.quaternion.premultiply(q1); cab=Math.sin(t*23)*.025; if(Math.random()<dt*22)fumer(D.baseP,D.baseQ,true); }
      try{ carBody.rotation.set(-cab,0,0); }catch(e){}
    }
    /* --- ma caisse, l'étourdissement du mauvais départ (la course tourne : on la tient sur place, elle se dandine) --- */
    if(!avant&&D.stunFin){
      if(h<D.stunFin){ vA=0; s=D.sStun; startBoostT=0; const t=now/1000, e=1-borne((h-D.stunFin+400)/400);
        carGroup.position.addScaledVector(carGroup.getWorldDirection(v3).cross(carGroup.up).normalize(),Math.sin(t*13)*.45*e);
        q1.setFromAxisAngle(V().set(0,1,0),Math.sin(t*9.5)*.16*e); carGroup.quaternion.multiply(q1);
        if(Math.random()<dt*22)fumer(carGroup.position,carGroup.quaternion,true); }
      else{ D.stunFin=0; vA=0; startBoostT=D.sb0; son('etourdiFin'); }
    }
    if(MULTI.nitroBloque&&h>=D.blocFin){ MULTI.nitroBloque=false; D.sous('',0); }

    /* --- les autres --- */
    for(const id in D.grille){ const G=D.grille[id], A=MULTI.autres[id]; if(!A||!A.maille)continue; const M=A.maille;
      /* (13/12) un bot reste sur sa case jusqu'à SON lâcher (G.ret, son tempérament) : avant, il y restait par le décalage de la glissade, sans rien faire */
      if(avant||(G.bot&&G.tp&&h<t0+G.ret)||(!A.vu&&!G.off&&h<t0+4000)){
        /* sur sa case : posée, un frisson de moteur ; un bot y vit son tempérament (figures, chauffe, faux départ : D.botCase) */
        M.position.copy(G.p); M.quaternion.copy(G.q); M.visible=A.vivant!==false;
        M.position.addScaledVector(CA.n,Math.abs(Math.sin(now*.038+G.ib))*.02);
        if(G.bot)try{ D.botCase(G,M,h,t0,f,now,dt,avant); }catch(e){}
        G.apres=null; continue; }
      if(G.bot&&!G.fini){ /* le bot glisse de sa case vers sa trace, après son lâcher (G.ret : son tempérament ; un serveur d'avant, toutes les 0,35 s) */
        if(G.apres&&M.position.equals(G.apres))M.position.sub(G.mis); /* l'image précédente n'a pas été reposée par MULTI.montrer : on retire notre décalage */
        /* (2026-12-13, passation DEBUG-MULTI : « les bots des cases extérieures sautent au lieu de glisser ») le plafond était de 30 m : une case du bord est
           à 31-34 m de la trace (24 m en travers, 23 m en long), son bot y SAUTAIT d'un coup au lâcher (mesuré : 31,6 m en une image). 80 m : toutes les
           cases glissent ; au-delà, ce n'est plus la grille (une trace sur une autre piste), on ne glisse pas. G.offH : la glissade part de là où il quitte sa case. */
        if(!G.off){ G.off=V().subVectors(G.p,M.position); G.off0=G.off.length(); G.offH=h; if(G.off.lengthSq()>6400){ G.off.set(0,0,0); G.offCoupe=true; } }
        const w=1-doux((h-Math.max(G.offH,t0+(G.ret!=null?G.ret:(G.ib+1)*D.DEC)))/D.GLISSE);
        /* (13/12, DEBUG MULTI 3) la fumée du lâcher (D.botElan) part de la caisse DESSINÉE (sa trace + le reste de la glissade) : avant, de sa trace, jusqu'à 30 m devant */
        const wm=Math.max(0,w); M.position.addScaledVector(G.off,wm);
        let lev=0; try{ lev=D.botElan(G,M,h,t0); }catch(e){}
        M.position.addScaledVector(G.off,-wm);
        if(w<=0&&!lev){ G.fini=true; G.apres=null; continue; }
        G.mis.copy(G.off).multiplyScalar(Math.max(0,w)).addScaledVector(CA.n,lev); M.position.add(G.mis); G.apres=M.position.clone(); }
    }
    /* dbgDepart('glisse') : ses 12 premières secondes après le GO, le plus grand bond d'une image à l'autre de l'ÉCART entre la caisse montrée et sa trace
       (une caisse qui SAUTE au lieu de glisser ; la vitesse de la trace n'y compte pas, une image lente du navigateur si : sa durée est donnée) */
    if(t0&&h<t0+12000)for(const id in D.grille){ const G=D.grille[id], A=MULTI.autres[id]; if(!G.bot||!A||!A.maille||!A.maille.visible||!A.aff)continue;
      const P=A.maille.position; v1.set(P.x-A.aff[0],P.y-A.aff[1],P.z-A.aff[2]); const d=G.vuP?v1.distanceTo(G.vuP):0; if(!G.vuP)G.vuP=V(); G.vuP.copy(v1);
      if(h>t0&&d>(G.bond||0)){ G.bond=d; G.bondH=h-t0; G.bondI=D._dbgA?now-D._dbgA:0; } }
    D._dbgA=now;

    /* --- le décor : feux, drapeaux, confettis, fumée --- */
    if(D.decor){
      D.feux.forEach(function(m,i){ const on=i<f.n; m.material.color.setHex(on?D.FEU_1:D.FEU_0); D.halos[i].visible=on; });
      /* UN SEUL jeu de feux à l'écran : pendant le décompte, ceux du HUD (#mdFeux) ; ceux du portique, que la caméra de départ cadre juste derrière eux, s'effacent (ils restent pour les plans de la présentation et après le GO) */
      if(D.feuxG)D.feuxG.visible=!(avant&&t0&&h>=f.L1-700);
      const tw=now/1000; D.drapeaux.forEach(function(m){ q1.setFromAxisAngle(ax.set(0,1,0),Math.sin(tw*3+m.userData.k*1.7)*.3*m.userData.sg); m.quaternion.copy(m.userData.q0).multiply(q1); });
      if(D.conf){ /* (2026-12-13, optimisation multi mobile) caméra à plus de 220 m de la grille : les confettis (des éclats de quelques centimètres) ne font plus un pixel ;
           ils ne se recalculent plus (760 matrices et 48 Ko envoyés par image, 320 sur ALLEGE) et ne se dessinent plus, jusqu'au ménage du décor */
        const loin9=!!(D.lache&&D.baseP&&camera.position.distanceToSquared(D.baseP)>48400);
        if(D.conf.visible===loin9)D.conf.visible=!loin9;
        if(!loin9)animConfettis(D.conf,tw-(D.tP0||now)/1000,D.lache?(now-D.confT0)/1000:-1); }
      fumeeTick(dt);
      if(D.lache&&h>t0+25000)D.nettoyer(true); /* tout le monde est loin : le décor part */
    }
    if(!(gameOver&&MULTI.spect))D.etiquettes(); /* (2026-12-15) en spectateur, la caméra se pose APRÈS (MULTI.camSpect, juste avant le rendu) : les noms s'y placent alors (moteur/boucle-6-hud.js) */
    D.hud(h,t0,f,now,avant,cine);
  };

  /* ----- les étiquettes au-dessus des autres : pseudo à leur couleur, BOT en petit ----- */
  D.etiq={};
  const EQ=[],POSES=[]; let feuxR=null,feuxRA=0,colR=null,colRA=-1e9,moiR=null;
  /* (2026-12-13, SURVIVANT FINITIONS TÉL, Sacha : « c'est très cafouillon, beaucoup d'informations à l'écran, essaie de simplifier ») le cadre de MA voiture à l'écran (sa boîte de fiche : largeur, 1,6 m de haut, longueur, posée sous carGroup), relu 2,5 fois par seconde avec la colonne */
  const CM={p:null};
  D.cadreMoi=function(W,H){ try{ if(!carGroup||!carGroup.visible)return null; const f=CARS[level]||CARS[0]||{},w=(f.w||1.9)/2,l=(f.l||4.2)/2; if(!CM.p)CM.p=new THREE.Vector3(); carGroup.updateMatrixWorld();
      let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(let k=0;k<8;k++){ CM.p.set(k&1?w:-w,k&2?1.6:0,k&4?l:-l).applyMatrix4(carGroup.matrixWorld).project(camera); if(CM.p.z>=1)return null; const x=(CM.p.x+1)/2*W,y=(1-CM.p.y)/2*H; if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
      return [x0,y0,x1,y1]; }catch(e){ return null; } };
  /* (2026-12-13, multi au téléphone : « plein de freeze, il est très chaud ») LES MÈTRES DES ÉTIQUETTES 5 FOIS PAR SECONDE au téléphone (ALLEGE) : à 100 km/h le
     nombre change à chaque image, pour chacune des 7 étiquettes — un texte refait, une étiquette remise en page et repeinte à chaque image. `?sans=metreslents` = à chaque image. */
  const MT_LENT=allege()&&!/[?&]sans=[^&]*metreslents/.test(location.search);
  /* ===== LES ÉTIQUETTES ET LES POINTS, MOINS RÉÉCRITS (2026-12-13, Sacha : « optimisation ultime » ; AUDIT-PERF-MULTI piste 5) =====
     Au téléphone (ALLEGE), chaque style écrit refait le style de l'élément et l'arbre des couches de WebKit : l'opacité d'une étiquette entre 90 et 140 m
     s'écrit au dixième (au centième elle changeait à chaque image) ; le point de couleur ne bouge que d'au moins 2 px, et au-delà de 140 m (où il bouge à
     peine à l'écran) 15 fois par seconde au plus. Le `will-change` du point n'est plus que sous html.muLeger (css/multi.css). `?sans=etiqlegere` = comme avant. */
  const ET_LEG=allege()&&!/[?&]sans=[^&]*etiqlegere/.test(location.search);
  const NOM_STABLE=!/[?&]sans=[^&]*nomstable/.test(location.search);
  D.etiquettes=function(){
    const box=el('muEtiq'); if(!box)return;
    const W=VP.w,H=VP.h, cache=D.cine||!D.prete, nE=performance.now();
    /* (2026-12-15, Sacha : « leur nom, leur voiture, leur petit carré, c'est tout trop saccadé ») CAUSE des noms qui tremblent : la projection lisait les matrices de la
       caméra de l'IMAGE D'AVANT (three ne les refait qu'au rendu) — chaque nom traînait d'une image derrière sa caisse, plus encore en virage. Refaites ici. */
    try{ camera.updateMatrixWorld(); }catch(e){}
    const dtE=D._etA?Math.min(.1,Math.max(0,(nE-D._etA)/1000)):0; D._etA=nE; /* ni pendant les plans, ni sous l'écran de chargement ; (13/12, OPTIMISATION MULTI 3) la taille gardée (VP, rendu/palier-appareil.js) : lire innerWidth refaisait la mise en page à chaque image */
    EQ.length=0;
    for(const id in MULTI.autres){ const A=MULTI.autres[id]; let e=D.etiq[id];
      if(!e){ e=D.etiq[id]=document.createElement('div'); e.className='mdEtiq'; const b=document.createElement('b'); e.appendChild(b); const sm=document.createElement('small'); e.appendChild(sm); e._m=''; if(A.bot&&BOTS_DITS){ const i=document.createElement('i'); i.textContent='BOT'; e.appendChild(i); } box.appendChild(e); e._t=''; }
      const nom=A.bot?D.nom(id,A.pseudo||'?'):(A.pseudo||'?'); if(e._t!==nom){ e._t=nom; e.firstChild.textContent=nom; e._w=0; }
      /* (2026-12-12, Sacha : « un compteur de mètre en petit à côté du pseudo ») sa distance (MULTI.distDe, la même qu'au classement) ; la largeur se remesure quand le nombre de chiffres change */
      const mn=Math.max(0,Math.round(MULTI.distDe(A))); if(e._mn!==mn&&(!MT_LENT||nE-(e._mA||0)>=200)){ e._mn=mn; e._mA=nE; const mt=mn>0?mn+' M':''; /* (2026-12-13, SURVIVANT FINITIONS TÉL, Sacha : « c'est très cafouillon, beaucoup d'informations à l'écran, essaie de simplifier ») « 0 M » sur la grille ne dit rien : le compteur paraît au premier mètre */ if(e._m.length!==mt.length)e._w=0; e._m=mt; e.children[1].textContent=mt; } /* (13/12, optimisation multi mobile) le nombre comparé d'abord : plus de chaîne neuve par étiquette et par image */
      const M=A.maille; let vu=!!(M&&M.visible&&!cache&&A.vivant!==false); e._pt=false;
      if(vu){ v3.set(0,2.7,0).applyQuaternion(M.quaternion).add(M.position); const loin=camera.position.distanceTo(v3); v3.project(camera);
        const ecran=v3.z<1&&Math.abs(v3.x)<1&&Math.abs(v3.y)<1;
        vu=ecran&&loin<140;
        if(ecran){ e._x=(v3.x+1)/2*W; e._y=(1-v3.y)/2*H; e._d=loin; e._pt=true; /* sur l'écran, à toute distance : au moins le point */
          const cn=M.userData.couleur||0xff3ec8; const c=e._cn===cn?e._c:hex(cn); e._cn=cn; if(e._c!==c){ e._c=c; e.style.borderColor=c; if(e._p)e._p.style.background=c; } }
        if(vu)EQ.push(e); }
      if(!vu&&e._v!==false){ e._v=false; e.style.display='none'; } }
    /* (2026-12-12, Sacha : « en superposition ») de la plus proche à la plus lointaine : une étiquette qui en toucherait une autre, ou les feux du départ, monte d'un cran,
       puis de deux ; sans place, elle s'efface (sur la grille, les huit noms se chevauchaient en tas) */
    EQ.sort(function(a,b){ return a._d-b._d; }); POSES.length=0;
    const R=el('muDepart'), fx=!!(R&&!R.hidden&&R.classList.contains('feux'));
    if(fx){ const n=performance.now(); if(!feuxR||n-feuxRA>400){ feuxR=el('mdFeux').getBoundingClientRect(); feuxRA=n; } }
    /* (2026-12-12 nuit, vu au contrôle téléphone : « EVAN_35 134 M » posé sur la ligne 6 de la colonne, les mètres du classement cachés) la colonne de course
       (#muCourse, en haut à gauche) est un obstacle comme les feux : l'étiquette monte, et sans place s'efface. Relue 2,5 fois par seconde. */
    { const n=performance.now(); if(n-colRA>400){ colRA=n; const C=el('muCourse'); const r=C&&C.offsetParent!==null?C.getBoundingClientRect():null; colR=r&&r.width>0&&r.height>0?r:null; moiR=D.cadreMoi(W,H); } }
    for(let q=0;q<EQ.length;q++){ const e=EQ[q];
      if(!e._w){ if(e._v!==true){ e.style.display=''; e._v=true; } e._w=e.offsetWidth||80; e._h=e.offsetHeight||18; }
      let ok=false,y=e._y;
      for(let k=0;k<3&&!ok;k++){ const x0=e._x-e._w/2-3,x1=e._x+e._w/2+3,y0=y-e._h-2,y1=y+1; ok=true;
        if(fx&&x1>feuxR.left&&x0<feuxR.right&&y1>feuxR.top&&y0<feuxR.bottom+18)ok=false;
        if(ok&&colR&&x1>colR.left&&x0<colR.right+4&&y1>colR.top&&y0<colR.bottom+4)ok=false;
        if(ok&&moiR&&e._x>moiR[0]&&e._x<moiR[2]&&e._y>moiR[1]&&e._y<moiR[3])ok=false; /* (2026-12-13, SURVIVANT FINITIONS TÉL, Sacha : « c'est très cafouillon, beaucoup d'informations à l'écran, essaie de simplifier ») sa caisse est cachée derrière la mienne : pas d'étiquette sur ma voiture */
        for(let j=0;ok&&j<POSES.length;j+=4)if(x1>POSES[j]&&x0<POSES[j+1]&&y1>POSES[j+2]&&y0<POSES[j+3])ok=false;
        if(ok)POSES.push(x0,x1,y0,y1); else y-=e._h+4; }
      if(ok){ /* (2026-12-15) le cran pris pour ne pas chevaucher (monter d'une ou deux étiquettes) glisse en 0,1 s au lieu de sauter ; la place au quart de pixel (au pixel entier, un nom lent avançait par marches) */
        const cib=y-e._y; e._dy=(e._dy==null||!e._okA)?cib:e._dy+(cib-e._dy)*Math.min(1,dtE*14); if(Math.abs(e._dy-cib)<.3)e._dy=cib;
        const xr=Math.round(e._x*4)/4,yr=Math.round((e._y+e._dy)*4)/4; if(xr!==e._tx||yr!==e._ty){ e._tx=xr; e._ty=yr; e.style.transform='translate('+xr+'px,'+yr+'px) translate(-50%,-100%)'; } const op=e._d>90?(ET_LEG?(Math.round((140-e._d)/5)/10).toFixed(1):((140-e._d)/50).toFixed(2)):'1'; if(op!==e._op){ e._op=op; e.style.opacity=op; } } /* (13/12) style écrit seulement quand il change */
      /* (24/12/2026, grande optimisation : « ils clignotent ») UN NOM NE BASCULE QUE SI SON NOUVEL ÉTAT TIENT : dans un peloton, deux noms à la limite de se toucher s'effaçaient et
         revenaient d'une image à l'autre. Il s'efface après 0,22 s sans place, il revient après 0,16 s de place libre ; pendant l'attente il suit sa caisse. `?sans=nomstable` : comme avant. */
      let oV=ok;
      if(NOM_STABLE){ if(e._okV!==ok){ e._okV=ok; e._okT=nE; } if(e._v!=null&&ok!==e._v&&nE-e._okT<(ok?160:220))oV=e._v;
        if(oV&&!ok){ const xr=Math.round(e._x*4)/4,yr=Math.round((e._y+(e._dy||0))*4)/4; if(xr!==e._tx||yr!==e._ty){ e._tx=xr; e._ty=yr; e.style.transform='translate('+xr+'px,'+yr+'px) translate(-50%,-100%)'; } } }
      e._okA=ok; if(e._v!==oV){ e._v=oV; e.style.display=oV?'':'none'; } }
    /* (2026-12-12 nuit, Sacha : « des petits points de couleur, à leur couleur de base, au-dessus des joueurs, même de ceux à grande distance »)
       chaque autre caisse sur l'écran porte un point à la couleur de sa voiture (CARS[].color, celle du cadre de l'étiquette). L'étiquette, quand elle est là,
       le remplace ; au-delà de 140 m, ou quand elle n'a pas trouvé de place, le point reste. Il ne se pose pas sur la colonne de course. */
    for(const id in D.etiq){ const e=D.etiq[id]; let on=!!(e._pt&&!e._v&&MULTI.autres[id]);
      if(on&&colR&&e._x>colR.left-6&&e._x<colR.right+6&&e._y>colR.top-6&&e._y<colR.bottom+6)on=false;
      if(on&&moiR&&e._x>moiR[0]&&e._x<moiR[2]&&e._y>moiR[1]&&e._y<moiR[3])on=false; /* (2026-12-13, SURVIVANT FINITIONS TÉL, Sacha : « c'est très cafouillon, beaucoup d'informations à l'écran, essaie de simplifier ») ni de point de couleur sur ma voiture */
      for(let j=0;on&&j<POSES.length;j+=4)if(e._x>POSES[j]-5&&e._x<POSES[j+1]+5&&e._y>POSES[j+2]-2&&e._y<POSES[j+3]+12)on=false; /* jamais sur une étiquette posée (vu au contrôle : « W■SSIMYT ») */
      if(on&&!e._p){ const p=e._p=document.createElement('i'); p.className='mdPt'; p.style.background=e._c||'#ff3ec8'; box.appendChild(p); p._v=true; }
      if(!e._p)continue;
      /* (2026-12-15, Sacha : « leur petit carré… trop saccadé ») le point suit sa caisse à chaque image, au quart de pixel : au téléphone il ne bougeait que d'au moins 2 px, et au-delà de 140 m 15 fois par seconde (piste 5 de l'audit perf) — des marches visibles. Un transform ne coûte presque rien. */
      if(on){ const xr=Math.round(e._x*4)/4,yr=Math.round(e._y*4)/4,P9=e._p; if(!P9._v||xr!==P9._tx||yr!==P9._ty){ P9._tx=xr; P9._ty=yr; P9._tA=nE; P9.style.transform='translate('+xr+'px,'+yr+'px) translate(-50%,-100%)'; } const lo=e._d>300; if(P9._lo!==lo){ P9._lo=lo; P9.classList.toggle('mdLoin',lo); } }
      if(e._p._v!==on){ e._p._v=on; e._p.style.display=on?'':'none'; } }
  };

  /* ----- le HUD du départ (page/ecrans-multi.html : #muDepart) ----- */
  /* au doigt ou au clavier : la même règle que le reste du jeu (body.touch, sauf la vraie version PC html.pcClavier ; voir tutoTouche, interface/auto-ecole.js) */
  const tactile=function(){ return document.body.classList.contains('touch')&&!(typeof PC_CLAVIER!=='undefined'&&PC_CLAVIER); };
  D.message=function(t,cl,ms){ D.msg=t; D.msgCl=cl; D.msgA=performance.now(); D.msgMs=ms; const m=el('mdMsg'); if(!m)return; m.textContent=t; m.className=cl+(t?' on':''); };
  D.sous=function(t,ms){ const m=el('mdSous'); if(!m)return; m.textContent=t; m.classList.toggle('on',!!t); D.sousA=performance.now(); D.sousMs=ms; };
  D.dom=function(on){
    const R=el('muDepart'); if(!R)return; R.hidden=!on;
    if(!on)document.body.classList.remove('mdAvant');
    if(on){ D.message('','',0); D.sous('',0); el('mdGo').classList.remove('on'); el('mdCarte').classList.remove('on');
      el('mdAide').textContent=''; /* (13/12, Sacha : « on doit pas voir écrit 4e feu = bon départ en haut ») plus d'aide écrite sous les feux */
      el('mdFeux').querySelectorAll('i').forEach(function(i){ i.classList.remove('on'); }); R._n=-1; }
  };
  D.hud=function(h,t0,f,now,avant,cine){
    const R=el('muDepart'); if(!R||R.hidden)return;
    /* (13/12, SURVIVANT FINITIONS TÉL) au GO, la touche NITRO de course remplace celle du départ dans la même image : sans fondu pendant 0,7 s (css/multi.css, body.mdSwap) */
    { const av9=!!(avant&&D.prete); if(D._av9&&!av9){ document.body.classList.add('mdSwap'); clearTimeout(D._swT); D._swT=setTimeout(function(){ document.body.classList.remove('mdSwap'); },700); } D._av9=av9; }
    document.body.classList.toggle('mdCine',!!cine); document.body.classList.toggle('mdAvant',!!(avant&&D.prete));
    R.classList.toggle('cine',!!cine);
    /* les cartes de pilote, le titre, les coupes */
    const P=cine&&D.plan, carteI=P&&P.p.carte!=null?P.p.carte:-1, C=el('mdCarte');
    if(carteI>=0&&P.u>.06&&P.u<.9){ const id=carteI===2?(MULTI.moi&&MULTI.moi.id):D.rivaux[carteI];
      if(C._id!==id){ C._id=id; const A=MULTI.autres[id], moi=carteI===2, v=moi?equippedCar():(A&&A.bot?D.voitureBot(id):(A?A.voiture:0));
        C.querySelector('b').textContent=moi?(E9pseudo()||'TOI'):(A&&A.bot?D.nom(id,A.pseudo||'?'):((A&&A.pseudo)||'?'));
        C.querySelector('span').textContent=nomVoiture(v)+(moi?' · PLACE '+(((MULTI.course.ordre||[]).indexOf(id))+1):'')+(A&&A.bot&&BOTS_DITS?' · BOT':'');
        C.style.setProperty('--c',hex(!moi&&A&&A.bot?D.couleur(id,v):(((CARS[v]||CARS[0]||{}).color)!=null?(CARS[v]||CARS[0]).color:0xff3ec8))); }
      C.classList.add('on'); }
    else{ C.classList.remove('on'); C._id=null; }
    el('mdTitre').classList.toggle('on',!!(P&&P.p.titre&&(now-D.tP0)/1000<DUREE*.5));
    if(P&&P.i!==D._planI){ D._planI=P.i; if(P.i>0){ son('plan',P.i); const fl=el('mdFlash'); fl.classList.remove('coup'); void fl.offsetWidth; fl.classList.add('coup'); } }
    el('mdAttente').classList.toggle('on',!!(avant&&D.prete&&!t0));
    /* les feux */
    const montre=avant&&t0&&h>=f.L1-700;
    R.classList.toggle('feux',!!montre); /* au GO les feux s'effacent : GO! prend leur place */
    if(R._n!==f.n){ R._n=f.n; el('mdFeux').querySelectorAll('i').forEach(function(i,k){ i.classList.toggle('on',k<f.n); }); }
    el('mdGo').classList.toggle('on',!!(D.lache&&now-D.goA<1100));
    /* les commandes */
    /* UN bouton, NITRO : avant les feux deux tapes = une figure (sa jauge : la nitro qui reste) ; aux feux, tenu dès le 3e = la chauffe (sa jauge la montre) */
    const G=el('mdGaz'), auxFeux=!!(t0&&h>=f.L1);
    R.classList.toggle('cmd',!!(avant&&D.prete));
    G.classList.toggle('tenu',!!D.nTenu); G.classList.toggle('chaud',auxFeux); G.disabled=D.dep==='mauvais';
    const pt=auxFeux?'':'x2 FIGURE'; /* (13/12, Sacha : \u00ab enl\u00e8ve le texte \u00bb) aux feux, plus de \u00ab AU 3e FEU \u00bb sur le bouton : le d\u00e9part se d\u00e9couvre en jouant. Deux mots courts : au doigt le bouton fait 88 px, un mot par ligne */ /* (13/12/2026, pistes SURVIVANT 53) tant qu'aucun bon départ n'a été réussi, le 3e feu clignote en or : un repère sans texte */ el('mdFeux').classList.toggle('mdGuide',!!(auxFeux&&!D.dejaBon())); if(G._pt!==pt){ G._pt=pt; const sm=G.querySelector('small'); if(sm)sm.textContent=pt; }
    el('mdAide').classList.remove('on');
    const nb=el('mdNitroI'); if(nb)nb.style.width=(borne(auxFeux?D.chauffe:nitroR/NRMAX())*100).toFixed(1)+'%';
    /* les messages qui s'effacent */
    if(D.msg&&D.msgMs&&now-D.msgA>D.msgMs)D.message('','',0);
    if(D.dep==='mauvais'&&!avant&&MULTI.nitroBloque&&h>=D.stunFin&&!D._blocDit){ D._blocDit=true; D.sous('NITRO BLOQUEE',0); }
    if(D.sousMs&&now-D.sousA>D.sousMs)D.sous('',0);
    if(D.lache&&now-D.goA>2600&&!D.msg&&!MULTI.nitroBloque){ if(!D._sonFini){ D._sonFini=true; son('fin'); } D.dom(false); document.body.classList.remove('mdCine'); }
  };
  D.dejaBon=function(){ if(D._bon0)return true; try{ D._bon0=localStorage.getItem('cashcarMultiBonDep')==='1'; }catch(e){} return D._bon0; };
  const E9pseudo=function(){ try{ return (MULTI.E&&MULTI.E.moi&&MULTI.E.moi()||{}).pseudo||''; }catch(e){ return ''; } };

  /* LA PLUIE DE BILLETS AU GO. (12/12 nuit, Sacha : « les confettis des billets sont nuls, reprends le design de la pluie d'argent de Léo ») : c'est maintenant
     LA PLUIE D'ARGENT v2 de Léo (maps/pluie-argent.js : PLA) — les vrais billets dessinés de la série, le billet ₿ et les pièces, qui tombent en feuille morte
     autour de la caméra pendant `s` secondes. Les rectangles verts en CSS ne servent plus qu'en secours, si la pluie 3D n'a pas pu partir. */
  D.pluieBillets=function(n){
    try{ plaSurge(allege()?2.6:3.6); return; }catch(e){}
    const P=el('mdPluie'); if(!P)return; const W=innerWidth,Hh=innerHeight;
    for(let i=0;i<n;i++){ const d=document.createElement('i'); d.className='mdBillet'; d.style.left=(Math.random()*W).toFixed(0)+'px'; P.appendChild(d);
      const dx=(Math.random()*2-1)*60,r0=Math.random()*360,du=1600+Math.random()*1300;
      try{ d.animate([{transform:'translate(-50%,-40px) rotate('+r0.toFixed(0)+'deg)',opacity:1},{transform:'translate(calc(-50% + '+(dx*.5).toFixed(0)+'px),'+(Hh*.5).toFixed(0)+'px) rotate('+(r0+180).toFixed(0)+'deg)',opacity:1,offset:.5},
        {transform:'translate(calc(-50% + '+dx.toFixed(0)+'px),'+(Hh+40).toFixed(0)+'px) rotate('+(r0+360).toFixed(0)+'deg)',opacity:.9}],{duration:du,delay:Math.random()*700,easing:'linear'}).onfinish=function(){ d.remove(); }; }catch(e){ d.remove(); } }
  };

  /* ----- le ménage ----- */
  D.nettoyer=function(garderEtiq){
    if(D.decor){ try{ scene.remove(D.decor); D.decor.traverse(function(o){ if(o.isInstancedMesh&&o.dispose)o.dispose(); /* (2026-12-13, optimisation multi mobile) leurs tampons d'instances (treillis, ballons, mâts, guirlandes, confettis) restaient au GPU à chaque course */ if(o.geometry)o.geometry.dispose(); if(o.material){ if(o.material.map)o.material.map.dispose(); o.material.dispose(); } }); }catch(e){} D.decor=null; D.repere=null; D.conf=null; D.feuxG=null; D.feux=[]; D.halos=[]; D.drapeaux=[]; FUM.length=0; }
    if(!garderEtiq){ const b=el('muEtiq'); if(b)b.textContent=''; D.etiq={}; }
  };
  D.fin=function(){
    if(D.actif&&!D._sonFini){ D._sonFini=true; son('fin'); }
    D.nettoyer(false); D.actif=false; D.prete=false; D.lache=false; D.stunFin=0; MULTI.nitroBloque=false; D._blocDit=false; D._planI=-1;
    try{ carBody.position.x=0; }catch(e){}
    D.dom(false); document.body.classList.remove('mdCine'); document.body.classList.remove('mdAvant');
    const P=el('mdPluie'); if(P)P.textContent='';
  };
  const partir0=MULTI.partir;
  MULTI.partir=function(){ const r=partir0.apply(this,arguments); if(!r)try{ D.prepare(); }catch(e){ console.warn('ligne de départ',e); D.actif=false; } return r; };
  const arreter0=MULTI.arreter;
  MULTI.arreter=function(){ try{ D.fin(); }catch(e){ console.warn('ligne de départ',e); } return arreter0.apply(this,arguments); };

  /* ----- les boutons et les touches ----- */
  (function(){
    /* le doigt : le bouton NITRO de la ligne de départ. Le clavier (Espace, Maj) arrive par veqDoigt (gameplay/vol-equilibre.js), comme en course. */
    const g=el('mdGaz');
    /* (13/12, DEBUG MULTI 3) le doigt tenu sur NITRO jusqu'au GO garde la nitro en course, comme Espace tenue au clavier (keys.Space, comme le bouton NITRO
       du jeu) : avant, au téléphone, il fallait relâcher et réappuyer. Le relâcher se guette sur toute la page : au GO, le bouton disparaît sous le doigt.
       L'appli qui passe derrière (appel, centre de contrôle) relâche aussi : un doigt « tenu » au 3e feu était un FAUX DÉPART. */
    let gazT=false;
    const lache9=function(){ if(gazT){ gazT=false; try{ keys.Space=false; }catch(e){} } if(D.nTenu)D.nitro(false); };
    if(g){ g.addEventListener('pointerdown',function(e){ e.preventDefault(); D.nitro(true); if(D.actif&&!D.lache){ gazT=true; try{ keys.Space=true; }catch(e9){} } });
      for(const t of ['pointerup','pointercancel','pointerleave'])g.addEventListener(t,function(){ if(D.nTenu)D.nitro(false); });
      for(const t of ['pointerup','pointercancel'])addEventListener(t,function(){ if(gazT)lache9(); },true); }
    addEventListener('blur',lache9);
    document.addEventListener('visibilitychange',function(){ if(document.hidden)lache9(); });
  })();

  /* (2026-12-13, SURVIVANT FINITIONS TÉL, Sacha : « pourquoi les robots sont tout petits par rapport aux joueurs ? ») LA TAILLE DES CAISSES, en mètres du monde :
     ma caisse et chaque autre (bot ou humain), pièces visibles seulement (ni lueur au sol, ni sprites, ni mandataires d'ombre), et l'échelle de leurs parents. */
  window.dbgTailles=function(){
    const B=new THREE.Box3(),b=new THREE.Box3(),s=new THREE.Vector3(),W=new THREE.Vector3(),I=new THREE.Matrix4(),M9=new THREE.Matrix4();
    /* la boîte dans le repère de la caisse (sa racine sans son échelle) : ni la pente ni le cap ne la gonflent ; hautes = les pièces qui dépassent 2 m */
    const taille=function(R){ B.makeEmpty(); R.updateMatrixWorld(true); R.getWorldScale(W); I.copy(R.matrixWorld).scale(new THREE.Vector3(1/W.x,1/W.y,1/W.z)).invert(); const hautes=[];
      R.traverse(function(o){ if(!o.isMesh||o.isSprite)return; for(let p=o;p;p=p.parent)if(!p.visible&&p!==R)return; if(o.userData&&o.userData.mobaOmbre)return;
        const m=o.material,m0=Array.isArray(m)?m[0]:m; if(m0&&(m0.blending===THREE.AdditiveBlending||m0.depthWrite===false&&m0.transparent))return;
        if(!o.geometry.boundingBox)o.geometry.computeBoundingBox(); b.copy(o.geometry.boundingBox).applyMatrix4(M9.multiplyMatrices(I,o.matrixWorld)); B.union(b); if(b.max.y>2&&hautes.length<4)hautes.push((o.name||o.geometry.type)+'@'+b.max.y.toFixed(1)); });
      if(B.isEmpty())return null; B.getSize(s);
      /* à l'écran : la part de la largeur de l'écran qu'elle prend (ses 8 coins projetés), et sa distance à la caméra */
      let x0=9,x1=-9,dv=null; if(R.visible!==false){ const P=new THREE.Vector3(); for(let k=0;k<8;k++){ P.set(k&1?B.max.x:B.min.x,k&2?B.max.y:B.min.y,k&4?B.max.z:B.min.z).applyMatrix4(R.matrixWorld.clone().scale(new THREE.Vector3(1/W.x,1/W.y,1/W.z))).project(camera); if(P.z<1){ x0=Math.min(x0,P.x); x1=Math.max(x1,P.x); } } dv=+camera.position.distanceTo(R.getWorldPosition(P)).toFixed(1); }
      return {l:+s.z.toFixed(2),w:+s.x.toFixed(2),h:+s.y.toFixed(2),echMonde:+W.x.toFixed(3),hautes:hautes,ecran:x1>x0?+((Math.min(1,x1)-Math.max(-1,x0))/2).toFixed(3):0,dCam:dv}; };
    const r={fov:+camera.fov.toFixed(1),aspect:+camera.aspect.toFixed(2),spect:!!(MULTI.spect&&MULTI.spect.id),suivi:MULTI.spect&&MULTI.spect.id||null,moi:{voiture:typeof equippedCar==='function'?equippedCar():null,t:taille(carGroup),fiche:(function(c){ return c?{l:c.l,w:c.w,h:c.h}:null; })(CARS[equippedCar()])},autres:[]};
    for(const id in (MULTI.autres||{})){ const A=MULTI.autres[id]; if(!A||!A.maille)continue; const v=A.bot?D.voitureBot(id):A.voiture,c=CARS[v];
      r.autres.push({id:id,bot:!!A.bot,voiture:v,nom:c&&c.name,vraie:!!A.pivot,t:taille(A.maille),fiche:c?{l:c.l,w:c.w,h:c.h}:null}); }
    return r;
  };
  window.dbgDepart=function(q){
    if(q==='route'){ const r=[]; try{ frameAt(0,F1); const t0=F1.t.clone(),p0=F1.p.clone(),n0=F1.n.clone();
      for(let k=0;k<=250;k+=25){ frameAt(k,F1); v1.copy(F1.t).addScaledVector(n0,-F1.t.dot(n0)).normalize(); v2.copy(t0).addScaledVector(n0,-t0.dot(n0)).normalize();
        r.push({s:k,cap:+(Math.acos(Math.min(1,v1.dot(v2)))*57.3).toFixed(1),pente:+(Math.asin(Math.max(-1,Math.min(1,F1.t.dot(n0))))*57.3).toFixed(1),dh:+(v3.subVectors(F1.p,p0).dot(n0)).toFixed(1)}); } }catch(e){ return String(e); }
      return {carte:MULTI.tirage&&MULTI.tirage[0]&&MULTI.tirage[0].carte,route:r}; }
    if(q==='air'){ /* l'air de l'image (les captures avant / après le GO) : brume, exposition, bloom, ciel, lumières */
      const r={fog:[Math.round(scene.fog.near),Math.round(scene.fog.far),scene.fog.color.getHexString()],fond:scene.background&&scene.background.isColor?scene.background.getHexString():null,ciel:{},lum:[]};
      try{ r.expo=+acesPass.uniforms.uExposure.value.toFixed(3); r.bloom=+bloomPass.strength.toFixed(3); }catch(e){}
      const dit=function(v){ return v==null?undefined:v.isColor?v.getHexString():typeof v==='number'?+v.toFixed(3):v.toArray?v.toArray().map(function(x){ return +(+x).toFixed(3); }).join(' '):undefined; };
      try{ for(const k in skyU)r.ciel[k]=dit(skyU[k].value); }catch(e){}
      r.nuages={}; try{ for(const k in N8_U)r.nuages[k]=dit(N8_U[k].value); for(const k in GFX_U)r.nuages['g.'+k]=dit(GFX_U[k].value); r.nuages.opa=+CLOUD_MAT.opacity.toFixed(2); }catch(e){}
      scene.traverse(function(o){ if(o.isLight)r.lum.push(o.type.slice(0,4)+' '+o.color.getHexString()+' '+(+o.intensity).toFixed(2)+(o.groundColor?' '+o.groundColor.getHexString():'')); });
      return r; }
    const h=MULTI.heure(),t0=(MULTI.course&&MULTI.course.t0)||0,f=feux(h,t0);
    if(q==='glisse')return Object.keys(D.grille).filter(function(id){ return D.grille[id].bot; }).map(function(id){ const G=D.grille[id];
      return D.nom(id,'?')+' · case à '+(G.off0!=null?G.off0.toFixed(1)+' m de sa trace':'?')+(G.offCoupe?' (COUPÉ)':'')+' · plus grand bond '+(G.bond||0).toFixed(2)+' m à '+Math.round(G.bondH||0)+' ms (image de '+Math.round(G.bondI||0)+' ms)'; });
    return {actif:D.actif,prete:D.prete,lache:D.lache,dep:D.dep,feux:f.n,avantGo:t0?Math.round(t0-h):null,ext:+D.ext.toFixed(2),places:D.places,moiLat:D.moiLat,rivaux:D.rivaux,
      plan:D.plan?D.plan.i:null,cine:!!D.cine,nitro:+(+nitroR).toFixed(2),nitroMax:NRMAX(),bloque:MULTI.nitroBloque,etourdi:!!D.stunFin,s:+s.toFixed(1),lat:+lat.toFixed(1),vA:+vA.toFixed(1),
      decor:!!D.decor,compileMs:D.compileMs,noms:D.noms,vraies:Object.keys(VRAIES).map(function(k){ return k+(VRAIES[k]?'':'!'); }).join(' '),vraieErr:D.vraieErr||'',allege:allege(),figures:D.figs.length,chauffe:+D.chauffe.toFixed(2),tenu:D.nTenu,elan:+(+startBoostT).toFixed(2),
      bots:Object.keys(D.grille).filter(function(id){ return D.grille[id].bot&&D.grille[id].tp; }).map(function(id){ const G=D.grille[id],T=G.tp; return D.nom(id,'?')+' '+T.d+'/'+T.f+' lâché à '+T.r+' ms'+(T.serveur?'':' (tiré ici)')+' · figures '+G.figN+(G.etat?' · '+G.etat:''); })};
  };
  window.dbgDepartFige=function(t){ D.figeT=(t==null?null:+t); return D.figeT; }; /* fige la présentation à t secondes (les captures) ; sans argument : la relâche */
  window.dbgDepartSans=function(q,on){ if(q==='air'){ D.dbgSansAir=!!on; return q; } if(q==='eclat')return D.decor?D.eclat(D.decor,+on):null; if(!D.decor)return null; if(q==null){ const r=[]; D.decor.children.forEach(function(c,i){ r.push(i+':'+c.type+(c.name?' '+c.name:'')+' v'+(+c.visible)); if(c===D.repere)c.children.forEach(function(k,j){ r.push(' '+i+'.'+j+':'+k.type+' v'+(+k.visible)); }); }); return r; }
    if(q==='decor'){ D.decor.visible=!on; return q; } const ij=String(q).split('.'); let o=D.decor.children[+ij[0]]; if(ij.length>1&&o)o=o.children[+ij[1]]; if(o)o.visible=!on; return o?o.type:null; };
  window.dbgDepartNitro=function(bas){ D.nitro(bas!==false); return {dep:D.dep,chauffe:+D.chauffe.toFixed(2),tenu:D.nTenu,figures:D.figs.length}; }; /* dbgDepartNitro() appuie, dbgDepartNitro(false) lâche */
  window.dbgDepartGaz=function(){ D.gaz(); return D.dep; };
  window.dbgDepartFigure=function(){ D.figure(); return D.figs.length; };
  return D;
})();
