/* LES TRACES DE PNEUS v2 (2026-09-26, user : « lors des virages il faut laisser des traces noires » puis « moins foncées, avec un
   MOTIF de pneu et une légère transparence pour le motif de la route ; il faut aussi qu'elles SORTENT DIRECTEMENT des roues de
   chaque voiture »).
   · UN ruban par roue ARRIÈRE, de la LARGEUR de SON pneu (lu dans les roues de la caisse montée), posé au ras du bitume dès que la
     caisse tourne fort ou glisse (même mesure que la fumée et le crissement : `glisse9`, plus la charge latérale).
   · LE BOUT VIVANT : le dernier quad de chaque ruban est RÉÉCRIT à chaque image, du dernier point posé jusqu'au contact actuel du
     pneu — la trace part donc DE la roue, sans le trou d'un demi-mètre de la v1. Un nouveau point se fige tous les 50 cm.
   · LE MOTIF : une bande de roulement en pavés décalés (texture 32 × 64 peinte une fois) sert d'alphaMap ; les UV courent le long
     de la distance parcourue (un motif tous les 90 cm) → on lit la sculpture du pneu, et le bitume se voit à travers les rainures.
     Gomme gris-noir à 55 % : une trace, pas un trait de marqueur.
   · UN seul mesh : un anneau de 900 quads (les plus anciens réécrits), seule la tranche touchée remonte vers la carte graphique.
     Le ruban se coupe quand la gomme lâche ou au décollage ; tout s'efface au portail (les traces restent sur l'ancienne route). */
const TRACE={N:900,i:0,pos:null,uv:null,geo:null,mesh:null,r:[null,null],V:[new THREE.Vector3(),new THREE.Vector3()],lo:-1,hi:-1};
function traceTex(){ // la bande de roulement : pavés décalés en chevrons, bords adoucis (blanc = gomme, noir = rainure transparente)
  const W=32,H=64,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  x.fillStyle='#000';x.fillRect(0,0,W,H);x.fillStyle='#fff';
  for(let y=0;y<H;y+=16){x.fillRect(2,y,12,10);x.fillRect(18,y+8,12,10);x.fillRect(18,y-8,12,10);} // deux colonnes de pavés, décalées d'une demi-maille
  x.fillStyle='#bbb';x.fillRect(15,0,2,H);                                                        // la nervure centrale, plus claire
  const g=x.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(0,0,0,.7)');g.addColorStop(.12,'rgba(0,0,0,0)');g.addColorStop(.88,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.7)');
  x.fillStyle=g;x.fillRect(0,0,W,H);                                                              // les flancs s'estompent
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
function traceInit(){
  const N=TRACE.N,pos=new Float32Array(N*12),uv=new Float32Array(N*8),idx=new Uint32Array(N*6);
  for(let q=0;q<N;q++){const b=q*4,o=q*6;idx[o]=b;idx[o+1]=b+2;idx[o+2]=b+1;idx[o+3]=b+1;idx[o+4]=b+2;idx[o+5]=b+3;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  g.setIndex(new THREE.BufferAttribute(idx,1));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x2c2a33,alphaMap:traceTex(),transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4}));
  m.frustumCulled=false;m.renderOrder=1;scene.add(m);TRACE.pos=pos;TRACE.uv=uv;TRACE.geo=g;TRACE.mesh=m;
}
function traceVide(){if(!TRACE.pos)return;TRACE.pos.fill(0);for(const n of ['position','uv']){const a=TRACE.geo.attributes[n];a.updateRange.offset=0;a.updateRange.count=-1;a.needsUpdate=true;}TRACE.r[0]=TRACE.r[1]=null;TRACE.envoiTout=true;} /* (2026-12-09, passe debug Vercel) envoiTout : l'effacement part EN ENTIER à la carte graphique, même si traceTick pose une plage partielle avant le dessin */
function traceQuad(q,A0,A1,B0,B1,v0,v1){ // écrit le quad q : (A0,A1) = bord arrière du morceau, (B0,B1) = bord avant, v = distance/motif
  const P=TRACE.pos,U=TRACE.uv,o=q*12,u=q*8;
  P[o]=A0.x;P[o+1]=A0.y;P[o+2]=A0.z;P[o+3]=A1.x;P[o+4]=A1.y;P[o+5]=A1.z;P[o+6]=B0.x;P[o+7]=B0.y;P[o+8]=B0.z;P[o+9]=B1.x;P[o+10]=B1.y;P[o+11]=B1.z;
  U[u]=0;U[u+1]=v0;U[u+2]=1;U[u+3]=v0;U[u+4]=0;U[u+5]=v1;U[u+6]=1;U[u+7]=v1;
  if(TRACE.lo<0||q<TRACE.lo)TRACE.lo=q;if(q>TRACE.hi)TRACE.hi=q;
}
// (bord v2) LA LÈVRE RACCROCHÉE — voir tryLand. La caisse repasse en conduite là où elle touche la lèvre, cap = direction de sa
// trajectoire (aucun redressement), sa vitesse moins le choc. Le roulis pris en basculant repart dans le RESSORT de la carrosserie
// (elle se repose, elle ne se redresse pas d'un coup) et la marche sous la lèvre se remonte en ~0,15 s (`levreY`).
function levreRattrape(bI,latOff,hOff,tOff){
  secBord(); // (2026-10-14) LES DÉFIS SECRETS : FANTÔME — la lèvre rattrapée, c'est le bord
  tmp.set(0,1,0).applyQuaternion(carGroup.quaternion);
  const r9=Math.atan2(-tmp.dot(B[bI]),tmp.dot(Nn[bI])); // le roulis VISIBLE, dans la convention de carRoll9 (+ = toit vers −B)
  const vm9=vitMult(),vTan=fallVel.dot(T[bI])/vm9,vLat=fallVel.dot(B[bI])/vm9; // (30/09) le vol porte la vitesse RÉELLE (× vitMult) : ramenée au vA d'avant le multiplicateur, comme à la pose
  s=THREE.MathUtils.clamp(bI/(NP-1)*L+THREE.MathUtils.clamp(tOff,-2,2),0,L-1);
  side=1;lat=Math.sign(latOff)*(ROAD_HALF-.05);
  psi=THREE.MathUtils.clamp(Math.atan2(vLat,Math.abs(vTan)+1),-1.4,1.4);yawR=steer*lacetVol(fallVel.length());slipB=0;slipV=0;driftYaw=0;veqPose(bI,1); /* (2026-10-09) yawR = le lacet du VOL (même formule que yawIn) : volant tenu, la caisse ne « s'arrête » plus de tourner à la pose avant de repartir — elle rejoint le lacet du sol en VOL_TAU */
  vA=(vTan>0?Math.hypot(vTan,vLat):vTan)*.94;vL=0; // le choc de la lèvre coûte 6 % · (2026-10-15) toute la vitesse à plat, comme à la pose : le cap EST la trajectoire
  if(PARK.on){driveDir=vA<0?-1:1;vA=Math.abs(vA);}else driveDir=1;
  levreY=Math.min(0,hOff);carRoll9=THREE.MathUtils.clamp(r9,-.42,.42);rollV=0;
  mode='drive';prevTvalid=false;bascOn=false;
  {const g9=figNitRend(!VEQ.rate);if(SONV2&&g9>.01)sfx('nitro.plein',{t:.2});} /* (loi 6) rattrapée à la lèvre : les figures lancées rendent leurs 40 % (le trop-plein dans la réserve bleue) */
  if(FIGV2.on){if(VEQ.rate)figChute();else figComboEncaisse();} /* (2026-10-15, HUD des figures v3 — vu au banc) la LÈVRE rattrapée est une pose : le combo du vol s'y encaisse
     (ou s'y perd), comme sur la dalle — avant, il disparaissait sans un mot (tryLand sort ici avant l'encaissement) */
  if(chain===0&&chainVal>0)rollover=chainVal; // le REPORT d'un PARFAIT, consommé au décollage, n'est pas perdu pour autant
  chainHud.style.opacity=0;caseHud.style.opacity=0;caseHud.className='';caseHot=false;
  squashT=Math.max(squashT,.14);shake=Math.max(shake,.28);hap(18);
  if(!pnetCoupe('levre'))sparkBurst(sparkGold,carGroup.position,8,7); /* (2026-11-15, LE RENDU NET) */
  try{thud(3.5);if(!SONV2)noiseBurst(.1,.08,900);pneuMord(.35);}catch(e){}
}
const TRACE_ATT=['position','uv']; // (2026-10-14, passe perf mobile) bâtie UNE fois (un tableau par image de trace avant)
function traceTick(actif){
  if(!actif||wheels.length<4){TRACE.r[0]=TRACE.r[1]=null;return;}
  if(!TRACE.pos)traceInit();
  TRACE.lo=-1;TRACE.hi=-1;
  for(let k=0;k<2;k++){const w=wheels[2+k];if(!w)continue; // les deux roues ARRIÈRE
    const hw=THREE.MathUtils.clamp(((w.userData.large)||.30)*.5,.12,.34);          // la LARGEUR du pneu de CETTE caisse
    const L9=TRACE.V[0].set(w.position.x-hw,.025,w.position.z),R9=TRACE.V[1].set(w.position.x+hw,.025,w.position.z);
    carGroup.localToWorld(L9);carGroup.localToWorld(R9);
    let r=TRACE.r[k];
    if(r&&r.a0.distanceToSquared(L9)>36)r=null;                                    // un saut (repli, portail) : on ne relie pas
    if(!r){r=TRACE.r[k]={a0:L9.clone(),a1:R9.clone(),d:0,q:TRACE.i};TRACE.i=(TRACE.i+1)%TRACE.N;}
    const dd=r.a0.distanceTo(L9),v0=r.d/.9,v1=(r.d+dd)/.9;
    traceQuad(r.q,r.a0,r.a1,L9,R9,v0,v1);                                            // LE BOUT VIVANT : jusqu'au pneu, à chaque image
    if(dd>=.5){r.a0.copy(L9);r.a1.copy(R9);r.d+=dd;r.q=TRACE.i;TRACE.i=(TRACE.i+1)%TRACE.N;} // on fige, et un nouveau bout part de là
  }
  if(TRACE.lo>=0){for(const n of TRACE_ATT){const a=TRACE.geo.attributes[n],st=n==='uv'?8:12;
    if(!TRACE.envoiTout&&TRACE.hi-TRACE.lo<40){a.updateRange.offset=TRACE.lo*st;a.updateRange.count=(TRACE.hi-TRACE.lo+1)*st;}else{a.updateRange.offset=0;a.updateRange.count=-1;}
    a.needsUpdate=true;}TRACE.envoiTout=false;} /* (2026-12-09, passe debug Vercel) après un traceVide, l'envoi reste entier : une plage partielle écrasait l'effacement, les traces de l'ancienne route restaient sur la puce */
}
/* (2026-10-14, session PERF — pour les voiles d'INTERFACE) LES SIGNAUX DE CONSTRUCTION, sur `document` (même famille que `cc:chance`) :
   · `cc:portail`      — le voile du portail vient d'être posé (portPasseNiveau) : la construction part DEUX rAF plus tard (tout de suite en vol) ;
   · `cc:construction` — detail.etape = 'debut' | 'fin' (newTrack, synchrone : entre les deux, aucune image ne se peint ; detail.ms à la fin)
                         puis 'chauffe' (chauffeRendu de la piste neuve, ~120 ms après 'fin' : la dernière image lourde du changement de niveau).
   Un voile qui couvre de `cc:portail` (ou du geste JOUER) jusqu'à 'chauffe' cache TOUT le gel du changement de niveau, à tous les portails. */
function ccConstr(etape,ms){try{document.dispatchEvent(new CustomEvent('cc:construction',{detail:{etape:etape,ms:ms||0}}));}catch(e){}}
/* (2026-11-07, OPTI ULTIME, build 6 sur iPhone 13 Pro : la piste du chargement = 650 ms d'un bloc) newTrack est un GÉNÉRATEUR (`newTrackG`) : le même code, qui peut rendre la main entre deux tranches
   de la route et entre deux décors (voir `pisteDirecteG`, `buildTrackG`). Partout ailleurs `newTrack()` le mène d'un trait, comme avant ; seul le chargement sous le serpent le mène par tranches
   de PISTE_TRANCHE ms (`chargeTranches`, vignette-moteur.js). */
function* newTrackG(){
  if(PVE.ph&&!PVE.dedans)pveFinit(); /* (lot portv) un passage étalé en cours finit d'abord, d'un trait */
  const t0NT=performance.now();ccConstr('debut');try{pilConstr(1);}catch(e){} /* (5e tour, M2) construction en cours : ni gels ni ratés ne comptent */pvDebut();try{yield* newTrack0G();}finally{pvFin();ccConstr('fin',Math.round(performance.now()-t0NT));try{pilConstr(0);}catch(e){}try{if(started&&!gameOver)pilMoment('piste');}catch(e){} /* (2026-11-17, LE PILOTE DE QUALITÉ) un changement de carte : le jeton du portail est consommé ; sans jeton (dbgSaut), un moment invisible (crans 0-8) ; sous resetGame, rien */}}
function newTrack(){const g=newTrackG();while(!g.next().done);}
function* newTrack0G(){
  PORTV.paye=0; // (audit p8) une piste neuve est bâtie : son portail paiera de nouveau
  const leger9=PREB.ntLeger;PREB.ntLeger=false; // (LE DÉPART D'AVANCE) la piste que resetGame rebâtit dans la même image : jamais dessinée, seul son ciel compte (voir sous9)
  SVOL.t=0;SVOL.k=0; // (2026-10-14, session SON) portail / nouvelle piste : la tension du vol repart de zéro
  PADCH.sL=0; /* (LE TRAIN DE BOOSTS) il traverse le portail — mais les pads de la nouvelle piste comptent dès son début */
  traceVide(); // (2026-09-26) les traces de pneus restent sur l'ancienne route
  for(const t9 of SILS)t9.init=false;rainbowCoupe();nfeuCoupe(); // (2026-09-26) sinon le ruban de nitro se tendait de l'ancien ovule à la nouvelle piste
  loop._rebuildT=performance.now();loop._rebuildD=3500; // la construction d'une zone fait un pic : la qualité auto ne doit pas le prendre pour de la faiblesse
  CHAUFFE_R.t=performance.now()+120; // (tour 2) la nouvelle piste, sa ville, ses nuages : dessinés une fois hors écran dans la foulée (voir chauffeRendu)
  let sd=(Math.random()*1e9)|0;{const g9=+((/[?&]pistegraine=(\d+)/.exec(location.search)||[])[1])||0;if(g9)sd=g9;} // (banc, 2026-10-18) ?pistegraine=n : la MÊME piste à chaque chargement (comparer deux versions au pixel)
  const niv=lvlChoisir();if(ENV_TOT&&!started&&niv)envTot(niv); /* (2026-12-15, lot D) le ciel des reflets de ce niveau part au travailleur avant la route : voir envTot (voitures/finition.js) */try{sonsChauffeCarte(niv);}catch(e){} /* (2026-11-10, refonte du son) les sons propres à cette map décodés pendant qu'on la bâtit */ // LE NIVEAU D'ABORD : buildClouds et buildVoxCity le lisent pendant la construction
  try{flowLieu(niv&&niv.id==='ville'?'ville':'');}catch(e){} // (2026-09-28, FLOW2 loi 15) en VILLE, la triade se gagne sur la route
  {const id9=niv&&niv.id,av9=ORBFX.prev;ORBFX.prev=id9; // (2026-09-28) L'ORBITE A SES PORTES : tunnel en y entrant, feu en en sortant (portail franchi en course)
   if(started&&!gameOver&&runStats.zones>0&&!PARK.on&&av9&&id9&&av9!==id9)pvAnn(function(){if(id9==='espace')orbWarp();else if(av9==='espace')orbFeu();});} /* (lot portv, 2e tour) pvAnn : à l'ouverture du voile pendant l'étalement */
  pvMq('debut');if(!leger9){const s9=prebGraine(niv);if(s9!=null)sd=s9;}pvMq('graine'); // (2026-10-17) LE PRÉ-BÂTI : au passage du portail, la piste d'en face bâtie d'avance garde SA graine (voir PREB)
  if(niv&&niv.graine)sd=niv.graine;if(MULTI&&MULTI.on)sd=MULTI.graineDePiste(runStats.zones|0); /* (2026-12-10, LE MULTIJOUEUR) la même piste chez tous les joueurs d'une salle : sa graine vient de la salle et de la zone (multi/multi-coeur.js) */// (2026-09-27) CAMPAGNE : la même piste, les mêmes pièces, les mêmes nuages à chaque essai
  if(!leger9){const e9=prebPalier(),m9=(MULTI&&MULTI.on)?engTier:null;if(m9!=null)engTier=MULTI.palierDePiste(runStats.zones|0); /* (2026-12-10, LE MULTIJOUEUR) …et elle se bâtit au palier de sa zone, pas à celui du joueur (l'échelle d'une piste suit le palier) */try{yield* buildTrackG(sd);}finally{if(m9!=null)engTier=m9;if(e9!=null)engTier=e9;} // (LE PRÉ-BÂTI) le décor d'une piste bâtie d'avance se bâtit à son palier (prebPalier)
  padsInstancier();pvMq('pads');}if(PORTV_ON)yield; /* (lot portv) les yields de la fin de newTrack0G : des pauses possibles pour le passage étalé (d'un trait, rien ne change) */ // (2026-09-27, passe perf iPhone) …et les plaques turbo : 82 appels de dessin → 1
  // LE CIEL : chaque NIVEAU tire le sien dans sa propre liste (voir NIVEAUX). Hors niveaux (parc
  // freestyle), l'ancien CYCLE DU CIEL : une heure du jour au hasard, jamais deux fois la même de
  // suite, et la VRAIE NUIT au 3e portail (runStats.zones est ++ AVANT newTrack, remis à 0 par resetGame).
  let nb9;
  if(niv)nb9=lvlBiome();
  else if(runStats.zones>=3)nb9='nuit';
  else do{nb9=BIO_DAY[(Math.random()*BIO_DAY.length)|0];}while(nb9===BIO.name);
  const nightFalls=!niv&&started&&nb9==='nuit'&&BIO.name!=='nuit'; // capturé AVANT bioGo (qui écrase BIO.name)
  bioGo(nb9,started?bioPortDur():.01); // (2026-09-26, vague 2) 1,2 s au portail (et au replay) en passant par le sombre (voir bioStep) — c'était 4 s de brume laiteuse ; instantané au boot
  if(started&&!PCV.fen)BIO.dip=1;
  lvlGo(started?bioPortDur():.01);     // …et le monde (étoiles de l'orbite, taille de la planète) bascule avec lui
  if(niv&&started&&!gameOver&&runStats.zones>0)pvAnn(lvlAnnonce); /* (lot portv, 2e tour) la bannière part à l'ouverture du voile */ // « NIVEAU 2 — MER DE NUAGES » (le niveau 1, lui, s'annonce après le logo du départ : voir fireLaunchBoost)
  else if(nightFalls)pvAnn(function(){showMsg('LA NUIT TOMBE…','#9ac8ff');}); // le déblocage s'annonce
  pvMq('ciel');if(PORTV_ON)yield;if(!leger9)computeMinimap();pvMq('minicarte');if(PORTV_ON)yield;
  pvAnn(function(){try{musicSuitLieu();}catch(e){}}); /* (lot portv, 2e tour) le morceau du niveau entre à l'ouverture du voile */ // LA MUSIQUE PAR MONDE : change si le lieu en réclame une autre
  if(!leger9){if(PORTV_ON){const g9=spawnPickupsG(mulberry32(sd^0x9e3779b9));yield* (DECOR_ECH?decorEchG(g9):g9);} /* (2026-12-15, lot D2) decorEchG : voir LES NUAGES ET LES PIÈCES DU CHARGEMENT (moteur/depart-avance.js) */else spawnPickups(mulberry32(sd^0x9e3779b9));}pvMq('pieces');if(PORTV_ON)yield; /* (lot portv) les pièces en tranches */ /* (2026-11-05, LES SENTIERS DE LUCIOLES) les fils de la forêt : après les pièces */
  dmtCoupe();POSE_F=null;hopY=0;hopV=0;try{frCoupe();}catch(e){}s=0;lat=0;psi=0;side=1;driveDir=1;prevTvalid=false;safeS=0;loop._camDriveT=0;if(pvFinPartie())return; /* (lot portv, 2e tour) l'étalement finit sur une partie finie (mort, QUITTER) : la caisse posée sur la piste neuve, rien de plus — ni sons, ni vitesse, ni mode='drive' */sonsChauffe(SONS_COURSE); // (2026-09-28) la caméra repart de sa place sur la NOUVELLE piste (la coupe se cache sous le flash du portail)
  if(vA<20)vA=20;
  mode='drive';
  campDebut(); // (2026-09-27) la zone qui commence : l'orage repart, la caisse-nuage se range, l'événement rare se pose
}
// (2026-09-30, revue PISTE) console : dbgPas() → le PAS réel de la piste (écart réel/supposé p1/p50/p99, extrêmes, sauts ≥ ×1,5), les
// tronçons de MODULES et les bancs de route.
window.dbgPas=function(){const ds=L/(NP-1),r=[];let sauts=0;for(let i=1;i<NP;i++){r.push(pts[i].distanceTo(pts[i-1])/ds);if(i>1){const k=r[i-1]/r[i-2];if(k>=1.5||k<=1/1.5)sauts++;}}
  r.sort(function(a,b){return a-b;});const q=function(p){return +r[Math.floor(p*(r.length-1))].toFixed(3);},vC=70+(lvPiste()-1)*100;
  const Z=[];for(const c of CLOUDS)if(c.onRoad){let bi=0,bd=1e18;for(let i=0;i<NP;i+=4){const d2=pts[i].distanceToSquared(c.c);if(d2<bd){bd=d2;bi=i;}}const sB=bi*ds;Z.push([sB-c.r-10,sB+c.r+vC]);}
  return {L:Math.round(L),NP:NP,pas:{p1:q(.01),p50:q(.5),p99:q(.99),min:+r[0].toFixed(3),max:+r[r.length-1].toFixed(3),sauts:sauts},vC:Math.round(vC),
    modules:MODS.map(function(m){return [Math.round(m.s0),Math.round(m.s1)];}),flaques:OILS.length,bancs:Z.length,sas:Math.round(2.5*vC)};};
/* (2026-10-14, BANC RACCOURCIS — LECTURE SEULE) dbgTrace(o) → la piste COURANTE échantillonnée, pour les mesures en Node (cc-banc/raccourcis.cjs).
   · o.pas    : écart des échantillons en mètres (4 par défaut ; les points du jeu sont équidistants, on en saute k = pas/ds).
   · o.graine : REBÂTIT la piste de la carte courante avec CETTE graine, par la fonction du jeu elle-même (newTrack). newTrack tire sa graine
                sd=(Math.random()*1e9)|0 (campagne exceptée : niv.graine) et la passe à buildTrack(sd) : on lui sert (graine+.5)/1e9 pour CE seul
                appel — reconnu à sa pile (l'appelant direct est newTrack0), jamais un autre Math.random — puis Math.random redevient le vrai.
   · o.carte / o.meteo : impose le couple du mode classique comme `?carte=&meteo=` (même au menu : SF.pret le temps de l'appel). Sans eux, la carte en cours.
   · o.palier : pose `engTier` le temps du newTrack (la piste se bâtit à l'échelle de CE palier moteur, comme à un portail), puis le restaure.
   ⚠ Rebâtir = newTrack() ENTIER (piste, décor, pièces) : s repart de 0 — pas au milieu d'une vraie course. La piste est celle de la zone 0, au palier moteur courant (ou o.palier).
   Rend {carte,meteo,piste,L,NP,half,thick,minY,g,spd,airMax,pas,p,t,n,b,trou,graine,graineOk,lv,eng,vPal,rMin} : vPal = vPalier(), rMin = rayonPalier() AU PALIER DE LA PISTE ; p en mètres (2 décimales), t/n/b = le repère de la dalle
   (tangente, normale, binormale ; 3 décimales), trou[i]=0 (il n'y a plus de vide : le champ reste pour les bancs).
   graineOk=false : la graine n'a pas pris (niveau à graine FIXE, ou newTrack ne l'a pas tirée) — la piste n'est alors pas celle de la graine demandée. */
window.dbgTrace=function(o){o=o||{};let graineOk=null,graine=null;const eT9=engTier,pal9=o.palier!=null?(o.palier|0):eT9;
  if(o.graine!=null||o.carte||o.palier!=null){
    const raV=Math.random,sv={p:SF.pret},v=o.graine!=null?Math.abs(Math.floor(+o.graine))%1e9:-1;let pris=false;
    const randGraine=function randGraine(){ // nommée : sa pile la trahit
      if(v>=0&&!pris&&/^\s*at newTrack0G?\b/.test(String(new Error().stack).split('\n')[2]||'')){pris=true;Math.random=raV;return (v+.5)/1e9;}
      return raV();};
    try{
      if(o.carte){SF.force={carte:String(o.carte),meteo:o.meteo?String(o.meteo):null};SF.tirage=[];SF.der=null;SF.pret=true;}
      if(v>=0)Math.random=randGraine;
      engTier=pal9;
      newTrack();
    }finally{Math.random=raV;engTier=eT9;if(o.carte){SF.pret=sv.p;SF.force=null;}}
    if(v>=0){graine=v;graineOk=pris&&!(LVL.cur&&LVL.cur.graine);}
  }
  const ds=L/(NP-1),k=Math.max(1,Math.round((o.pas||4)/ds)),nb=Math.floor((NP-1)/k)+1,r2=function(x){return Math.round(x*100)/100;},r3=function(x){return Math.round(x*1000)/1000;};
  const p=new Array(nb*3),t=new Array(nb*3),n=new Array(nb*3),b=new Array(nb*3),trou=new Array(nb);
  for(let j=0;j<nb;j++){const i=j*k,P=pts[i],a=T[i],c=Nn[i],d=B[i],q=j*3;
    p[q]=r2(P.x);p[q+1]=r2(P.y);p[q+2]=r2(P.z);t[q]=r3(a.x);t[q+1]=r3(a.y);t[q+2]=r3(a.z);
    n[q]=r3(c.x);n[q+1]=r3(c.y);n[q+2]=r3(c.z);b[q]=r3(d.x);b[q+1]=r3(d.y);b[q+2]=r3(d.z);trou[j]=0;}
  let lv9=0,vp9=0,rm9=0;engTier=pal9;try{lv9=lvPiste();vp9=vPalier();rm9=rayonPalier();}finally{engTier=eT9;} // les trois se lisent AU PALIER de la piste
  return {carte:LVL.cur?(LVL.cur.carte||LVL.cur.id):null,meteo:LVL.cur?LVL.cur.meteo||null:null,piste:LVL.cur?LVL.cur.piste||null:null,L:r2(L),NP:NP,half:ROAD_HALF,thick:THICK,minY:r2(trackMinY),
    g:FALL_G*SPD,spd:SPD,airMax:airMax(),pas:r2(k*ds),graine:graine,graineOk:graineOk,lv:r2(lv9),eng:pal9,vPal:r2(vp9),rMin:r2(rm9),p:p,t:t,n:n,b:b,trou:trou,
    mods:MODS.map(function(m){return [r2(m.s0),r2(m.s1)];})};}; // (2026-10-18) les tronçons des MODULES (voir MODC_ON)
// console : dbgPortail(d) → la caisse à d mètres AVANT l'ovule (sur la route) ; dbgPortail('ciel') → lâchée à la verticale AU-DESSUS de lui
window.dbgPortail=function(d){if(!started||gameOver||PARK.on)return 'pas de course';
  if(d==='ciel'){s=Math.max(0,L-400);startFall(10,1);fallPos.copy(PORTAL.c);fallPos.y+=PORTAL.R*1.7;fallVel.set(0,-35,0);return {mode,c:PORTAL.c.toArray().map(Math.round),R:PORTAL.R};}
  s=Math.max(0,L-(d||300));lat=0;psi=0;prevTvalid=false;mode='drive';return {L:Math.round(L),s:Math.round(s),R:PORTAL.R};};
// console : dbgSaut() → franchit le portail tout de suite (niveau suivant), comme le vrai portail le fait
window.dbgSaut=function(){ if(!started||gameOver||PARK.on)return 'pas de course en cours';
  runStats.zones++;SURV.pBase+=survPortS();newTrack();return window.dbgNiveau(); }; // (2026-09-30) comme le vrai portail : en vol, au moins l'entrée de l'ovule
/* (2026-10-14, session SON) CE QUI SONNE ENCORE DE LA MORT QUAND ON REJOUE. L'explosion dure 3,35 s, la fanfare du record 1,87 s, le
   « compte » de l'écran de fin 1,1 s : un REJOUER pressé (le volet noir ne dure que 0,35 s) les laissait finir PAR-DESSUS le logo, le
   whoomp et le réacteur du départ de la partie suivante (ils sont dans le bus des effets, `stopJeu` ne les connaît que pour la pause).
   `resetGame` les éteint (CCSON.stop : rampe de 10 ms, jamais net) et annule ce qui était programmé en avance, UNIQUEMENT si l'on sort d'un
   écran de fin (`gameOver`) : les sons du départ qui précèdent resetGame (JOUER depuis le garage) ne sont jamais touchés. */
const FIN_SONS=['explosion','explosion.loin','impact.immeuble','mort.vide','mort.arret','mort.air','mort.police',
  'mort.enseigne','mort.compteFin','ui.debloque','ui.record','caisse.debloquee','aura.encaisse1','aura.encaisse2','aura.encaisse3'];
/* LA RÉGIE ADMOB, CÔTÉ JEU (2026-10-19, Sacha : « prépare les emplacements de pub récompensée dans le jeu (sans module AdMob) » ;
   RÉÉCRITE le 2026-11-23, Sacha : « mettre de la VRAIE pub dans l'app iPhone ») — pour @capacitor-community/admob 8.4.2, lu dans son code :
   showRewardVideoAd se RÉSOUT quand la récompense est gagnée (la pub est encore à l'écran) et se REJETTE (REWARDED_AD_CANCELLED) si elle
   est fermée avant ; l'événement « Dismissed » dit qu'elle est fermée. Le site n'est jamais concerné (pas de window.Capacitor : on sort).
   Allumée seulement si : on est dans l'app, le module natif est là (Capacitor.Plugins.AdMob), et CC_ADMOB (posé par app-ios/preparer-www.js
   depuis app-ios/admob.json) a son bloc récompensé — ou `test` (défaut) : les blocs de TEST de Google (isTesting), jamais une vraie pub.
   · AU LANCEMENT (1,5 s après le chargement) : initialize ; le consentement européen de Google (UMP : requestConsentInfo, et son formulaire
     s'il est REQUIS) ; la fenêtre de suivi d'Apple (ATT) si elle n'a jamais été posée ; puis une vidéo récompensée et une pub plein écran
     préchargées. Google répond « pas le droit de demander des pubs » (canRequestAds faux) : rien ne se charge.
   · LA VIDÉO RÉCOMPENSÉE (CONTINUER, ×2) : CC_PUB_PRETE() dit si une est chargée ; CC_PUB_RECOMPENSE() la montre et rend une promesse :
     vrai = récompense gagnée, à la fermeture ; faux = fermée avant la fin ; null = rien de prêt ou jamais montrée → le jeu passe au SECOURS,
     la pub maison (2026-11-24, seconde-chance.js : PUBR.secours ; avant, les plaques étaient grises).
   · LA PUB ENTRE LES COURSES (seconde-chance.js : pubEntre) : CC_PUB_ENTRE() la montre si une est chargée (promesse résolue à la fermeture),
     sinon null.
   · Pas de réseau : le consentement et les pubs se redemandent 20 s, 40 s, 80 s… (5 min au plus), et tout de suite au retour du réseau
     (`online`) ou de l'app au premier plan. Une pub gardée plus de 50 min est rechargée (Google les périme à 1 h).
   · Le choix des pubs (Europe) se rouvre par RÉGLAGES › AIDE › CHOIX DES PUBS (CC_PUB_CHOIX), seulement quand Google le demande (AMOB.choix).
   Banc : dbgPub().admob ; outils/banc-pub/ (un faux module, Chrome muet). */
const AMOB={on:false,init:false,cOk:false,ok:true,test:false,choix:false,etat:'',n:0,nI:0,
  r:{pret:false,charge:false,essai:0,tm:0,t:0,err:''},i:{pret:false,charge:false,essai:0,tm:0,t:0,err:''},res:null,resI:null,vu:false,tm:0,tmI:0,tmC:0,eC:0};
function pubDevant(){try{return !!(AMOB.res||AMOB.resI);}catch(e){return false;}} /* (2026-12-26, chasse aux bugs iOS) une pub de Google est DEVANT le jeu : rien du jeu ne sonne dessous (acVeut, musicJoue) */
(function(){try{
  const C=window.Capacitor;if(!C)return;
  let A=C.Plugins&&C.Plugins.AdMob;
  if(!A&&typeof C.isPluginAvailable==='function'&&C.isPluginAvailable('AdMob')&&typeof C.registerPlugin==='function')A=C.registerPlugin('AdMob');
  const cfg=window.CC_ADMOB||{},test=cfg.test!==false||/[?&]pubtest=1\b/.test(location.search),ID=/^ca-app-pub-\d{10,20}\/\d{6,14}$/;
  const idR=test?'ca-app-pub-3940256099942544/1712485313':String(cfg.recompense||''),idI=test?'ca-app-pub-3940256099942544/4411468910':String(cfg.interstitiel||'');
  if(!A||typeof A.prepareRewardVideoAd!=='function'||typeof A.showRewardVideoAd!=='function'||!ID.test(idR))return;
  AMOB.on=true;AMOB.test=test;
  const appareils=Array.isArray(cfg.appareils)?cfg.appareils.map(String):[]; /* (2026-11-24) les appareils de test (admob.json appareilsTest) : de vrais blocs y montrent des pubs de test */
  const avecI=ID.test(idI)&&typeof A.prepareInterstitial==='function'&&typeof A.showInterstitial==='function';
  const attente=function(n){return Math.min(300,20*Math.pow(2,Math.min(4,n)))*1000;};
  const pret=function(k){const s=AMOB[k];if(s.pret&&performance.now()-s.t>3e6){s.pret=false;charge(k);}return s.pret;};
  /* (2026-11-24, iPhone de Sacha : « la pub se met en mode vertical même si on joue en horizontal ») le kit de Google fige une pub dans
     l'orientation du téléphone AU CHARGEMENT : préchargée au lancement (debout), elle s'affichait debout en pleine partie couchée. Chaque pub
     garde donc son sens (s.o) ; le téléphone tourne → la pub de l'autre sens est jetée et rechargée dans le nouveau (une course laisse le temps). */
  const sens=function(){try{if(window.matchMedia)return matchMedia('(orientation: landscape)').matches?'h':'v';}catch(e){}return innerWidth>innerHeight?'h':'v';};
  const charge=function(k){const s=AMOB[k];
    if(!AMOB.init||!AMOB.cOk||!AMOB.ok||s.pret||s.charge||(k==='i'&&!avecI)||(k==='r'?AMOB.res:AMOB.resI))return;
    s.charge=true;clearTimeout(s.tm);const o9=sens();
    Promise.resolve().then(function(){return k==='r'?A.prepareRewardVideoAd({adId:idR,isTesting:test}):A.prepareInterstitial({adId:idI,isTesting:test});})
      .then(function(){s.charge=false;s.pret=true;s.o=o9;s.t=performance.now();s.essai=0;s.err='';if(o9!==sens())retourne();},
            function(e){s.charge=false;s.pret=false;s.err=pubErr(e);AMOB.etat='pas chargée ('+k+') : '+s.err;clearTimeout(s.tm);s.tm=setTimeout(function(){charge(k);},attente(s.essai++));});}; /* (2026-11-24, iPhone de Sacha : « grisé alors que j'ai internet ») la raison de Google est gardée : dbgPub().admob.erreur, journal du banc */
  const pubErr=function(e){try{return String((e&&(e.code!=null?e.code+' ':''))+(e&&(e.message||e.errorMessage)||e)).replace(/\s+/g,' ').slice(0,120);}catch(x){return '?';}};
  let tmO=0;const retourne=function(){clearTimeout(tmO);tmO=setTimeout(function(){const o=sens(); /* 0,6 s : le temps que la rotation finisse */
    for(const k of ['r','i']){const s=AMOB[k];if(s.pret&&s.o&&s.o!==o&&!(k==='r'?AMOB.res:AMOB.resI)){s.pret=false;charge(k);}}},600);};
  try{const mq9=window.matchMedia&&matchMedia('(orientation: landscape)');if(mq9&&mq9.addEventListener)mq9.addEventListener('change',retourne);else addEventListener('resize',retourne);}catch(e){}
  /* (2026-12-26, chasse aux bugs iOS) LE FILET NE COMPTE QUE LE TEMPS PASSÉ DEVANT. Toucher la pub ouvre l'App Store ; trois minutes plus tard, au retour, le minuteur échu sonnait tout de suite et la course repartait SOUS la pub encore affichée. */
  const filet=function(ms,f){let n=0;const id=setInterval(function(){if(document.hidden||(n+=5000)<ms)return;clearInterval(id);f();},5000);return id;};
  const finR=function(v){clearInterval(AMOB.tm);const r=AMOB.res;AMOB.res=null;if(!r)return;AMOB.etat=v===true?'vue':v===false?'pas vue':'pas montrée';r(v===true?true:v===false?false:null);setTimeout(function(){charge('r');},1000);}; /* null = Google n'a rien montré : le jeu passe au secours (la pub maison) */
  const finI=function(){clearInterval(AMOB.tmI);const r=AMOB.resI;AMOB.resI=null;if(!r)return;r(true);setTimeout(function(){charge('i');},1000);};
  const ecoute=function(n,f){try{A.addListener(n,f);}catch(e){}};
  ecoute('onRewardedVideoAdReward',function(){if(AMOB.res)AMOB.vu=true;});
  ecoute('onRewardedVideoAdDismissed',function(){setTimeout(function(){finR(AMOB.vu);},250);}); /* (une récompense annoncée juste après la fermeture compte encore) */
  ecoute('onRewardedVideoAdFailedToShow',function(){finR(AMOB.affiche?false:null);});
  ecoute('onRewardedVideoAdShowed',function(){AMOB.affiche=true;});
  ecoute('interstitialAdDismissed',finI);
  ecoute('interstitialAdFailedToShow',finI);
  ecoute('onRewardedVideoAdFailedToLoad',function(e){AMOB.r.err=pubErr(e);});
  ecoute('interstitialAdFailedToLoad',function(e){AMOB.i.err=pubErr(e);});
  const consent=async function(){ /* le consentement de Google, à chaque lancement (il peut changer) ; raté (pas de réseau) : on le redemande */
    let ci=null;
    try{if(typeof A.requestConsentInfo==='function'){ci=await A.requestConsentInfo(appareils.length?{testDeviceIdentifiers:appareils}:undefined);
      if(ci&&ci.isConsentFormAvailable&&ci.status==='REQUIRED'&&typeof A.showConsentForm==='function'){const c2=await A.showConsentForm();if(c2)ci=c2;}}
      AMOB.cOk=true;AMOB.eC=0;}
    catch(e){AMOB.cOk=false;clearTimeout(AMOB.tmC);AMOB.tmC=setTimeout(relance,attente(AMOB.eC++));}
    if(ci){AMOB.ok=ci.canRequestAds!==false;AMOB.choix=ci.privacyOptionsRequirementStatus==='REQUIRED'&&typeof A.showPrivacyOptionsForm==='function';}
    try{document.dispatchEvent(new Event('cc:pubchoix'));}catch(e){}
  };
  const relance=async function(){if(!AMOB.init)return;if(!AMOB.cOk)await consent();AMOB.r.essai=AMOB.i.essai=0;charge('r');charge('i');};
  const lance=async function(){
    try{await A.initialize(appareils.length?{initializeForTesting:test,testingDevices:appareils}:{initializeForTesting:test});}catch(e){}
    await consent();
    try{if(typeof A.trackingAuthorizationStatus==='function'&&typeof A.requestTrackingAuthorization==='function'){ /* la fenêtre de suivi d'Apple : une seule fois dans la vie de l'app (iOS ne la remontre jamais) */
      const t=await A.trackingAuthorizationStatus();if(t&&t.status==='notDetermined')await A.requestTrackingAuthorization();}}catch(e){}
    AMOB.init=true;charge('r');charge('i');};
  if(document.readyState==='complete')setTimeout(lance,1500);else addEventListener('load',function(){setTimeout(lance,1500);});
  addEventListener('online',relance);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)relance();});
  window.CC_PUB_PREPARE=function(nom){charge('r');};
  window.CC_PUB_PRETE=function(){return !!(AMOB.init&&!AMOB.res&&!AMOB.resI&&pret('r'));};
  window.CC_PUB_RECOMPENSE=function(nom){
    if(!pret('r')||AMOB.res||AMOB.resI){charge('r');return null;} /* rien de prêt : la plaque aurait dû être grise */
    AMOB.r.pret=false;AMOB.vu=false;AMOB.affiche=false;AMOB.n++;AMOB.etat='montrée';
    const p=new Promise(function(res){AMOB.res=res;});
    AMOB.tm=filet(180000,function(){finR(AMOB.vu);}); /* une pub qui ne rend jamais la main : 3 min, puis ce qui a été gagné */
    Promise.resolve().then(function(){return A.showRewardVideoAd();})
      .then(function(){AMOB.vu=true;},function(){setTimeout(function(){finR(AMOB.vu?true:AMOB.affiche?false:null);},300);}); /* rejetée : fermée avant la fin (Dismissed suit) ou jamais montrée (null : le secours) */
    return p;};
  window.CC_PUB_ENTRE=function(){
    if(!avecI||!pret('i')||AMOB.res||AMOB.resI){charge('i');return null;}
    AMOB.i.pret=false;AMOB.nI++;
    const p=new Promise(function(res){AMOB.resI=res;});
    AMOB.tmI=filet(120000,finI);
    Promise.resolve().then(function(){return A.showInterstitial();}).then(null,function(){setTimeout(finI,300);});
    return p;};
  window.CC_PUB_CHOIX=function(){ /* RÉGLAGES › CHOIX DES PUBS : le formulaire de Google, puis son nouvel avis */
    if(!AMOB.choix)return Promise.resolve(false);
    return Promise.resolve().then(function(){return A.showPrivacyOptionsForm();}).then(function(){return consent();})
      .then(function(){charge('r');charge('i');return true;},function(){return false;});};
}catch(e){AMOB.on=false;}})();
/* LA RÉGIE ADSENSE, CÔTÉ JEU (2026-10-15 soir, Sacha : « branche les vraies pubs sur le site web avec Google AdSense (jeux H5) ») — le
   chargeur du <head> (« LA RÉGIE ADSENSE » : CC_ADSENSE, ?pubtest=1) a posé adBreak/adConfig ; on en fait la régie de LA PUB QUI RESSUSCITE.
   Le parcours de Google pour une pub RÉCOMPENSÉE : on DEMANDE une pub quand l'offre s'ouvre (adBreak type 'reward', depuis chanceOuvre :
   CC_PUB_PREPARE) ; Google rappelle beforeReward(showAdFn) SEULEMENT s'il en a une ; la plaque CONTINUER ▶ PUB est l'invitation, son toucher
   appelle showAdFn() DANS le geste (CC_PUB_RECOMPENSE) → adViewed = reprise, adDismissed = pas de reprise. Pas de pub prête au toucher (rien
   en stock, plafond de fréquence, bloqueur, mode test « pas chargée »…) → null → la pub maison de 5 s. adConfig dit à Google si le jeu a du
   son (`sound`, relu à chaque offre) et précharge (`preloadAdBreaks`, une seule fois). Une pub qui ne rend jamais la main : 150 s, puis
   « pas vue ». Banc : dbgPub().ads (on, pret, etat = le dernier breakStatus de Google, n, prete). */
const ADS={on:!!(window.CC_ADS&&typeof window.adBreak==='function'&&typeof window.CC_PUB_RECOMPENSE!=='function'),pret:false,b:null,etat:'',n:0};
function adsSon(){return (SAVE.d.sfx||SAVE.d.mus)?'on':'off';}
if(ADS.on){
  try{adConfig({preloadAdBreaks:'on',sound:adsSon(),onReady:function(){ADS.pret=true;}});}catch(e){ADS.on=false;}
  window.CC_PUB_PREPARE=function(nom){
    if(ADS.b&&ADS.b.res)return; // une pub de Google est à l'écran : on n'en demande pas une autre
    const b={show:null,res:null,tm:0};ADS.b=b;ADS.n++;
    const fin=function(v){clearTimeout(b.tm);b.show=null;const r=b.res;b.res=null;if(r)r(v);};
    try{adConfig({sound:adsSon()});}catch(e){}
    try{adBreak({type:'reward',name:nom,
      beforeReward:function(showAdFn){if(ADS.b===b)b.show=showAdFn;},
      adDismissed:function(){fin(false);},
      adViewed:function(){fin(true);},
      adBreakDone:function(info){ADS.etat=String(info&&info.breakStatus||'');fin(ADS.etat==='viewed'?true:ADS.etat==='dismissed'?false:null);}});}
    catch(e){ADS.etat='erreur';}
  };
  window.CC_PUB_RECOMPENSE=function(nom){
    const b=ADS.b;if(!b||!b.show)return null; // rien de prêt : la pub maison
    const f=b.show;b.show=null;
    const p=new Promise(function(res){b.res=res;});
    b.tm=setTimeout(function(){const r=b.res;b.res=null;if(r)r(false);},150000);
    try{f();}catch(e){clearTimeout(b.tm);const r=b.res;b.res=null;if(r)r(null);}
    return p;
  };
}
