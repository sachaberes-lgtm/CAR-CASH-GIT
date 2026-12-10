/* ===== LA DEUXIÈME CHANCE (2026-12-10, Sacha : Apple a refusé l'envoi, compte individuel + « simulated gambling ») =====
   L'ancienne machine à sous (levier, rouleaux, 7, jackpot, lot tiré au hasard) est retirée. À la place, un écran de fin
   qui verse TOUJOURS la même chose, annoncée avant le geste : chaque chance ramassée = une reprise gratuite
   (`SAVE.d.chanceG`, plafond 3, servie par seconde-chance.js) ET une somme fixe (`SPIN.fixe`). Aucun tirage, aucun
   symbole, aucun levier. Les chances déjà en sauvegarde (`SAVE.d.spinJ`, 0 à 9) comptent encore : un ancien jeton
   devient une chance. Un départ boosté déjà gagné (`SAVE.d.spinBoost`) s'applique encore au départ suivant.
   La série de sept jours choisit toujours SA voiture épique ici (`spinEpique` : une fois, gardée, montrée dès le jour 1).
   `?spin=0` (dev) éteint l'écran. `dbgSpin(n)` pose n chances. `dbgJeton(d)` en pose une sur la route. */
Object.assign(I18N,{'DEUXIÈME CHANCE':'SECOND CHANCE','CHANCE':'CHANCE','CHANCES':'CHANCES','PRENDRE':'TAKE',
  'REPRISE':'CONTINUE','REPRISES':'CONTINUES','REPRISES DÉJÀ PLEINES':'CONTINUES ALREADY FULL',
  'TU REPARS TOUT DE SUITE':'YOU RESPAWN RIGHT NOW','BIEN REÇU':'ALL YOURS','DÉPART BOOSTÉ':'BOOSTED START'});
const SPIN={on:!qDev(/[?&]spin=0\b/),fixe:20000,pZone:.28,max:3,pose:0,ouvert:false,vu0:0,donne:false,total:0,el:null,
  lots:[{id:'reprise',nm:'DEUXIÈME CHANCE',cash:20000,reprise:1}]}; /* le relevé des défis lit `lots` : une seule ligne, sans probabilité */
function spinCoeurSprite(){ /* le cœur de la chance, peint une fois (la route et le toast) */
  if(spinCoeurSprite.ok)return;spinCoeurSprite.ok=true;
  const cv=document.createElement('canvas');cv.width=cv.height=64;const c=cv.getContext('2d');
  c.fillStyle='#ff4d6d';c.beginPath();c.moveTo(32,54);
  c.bezierCurveTo(32,54,6,36,6,22);c.bezierCurveTo(6,12,14,6,22,10);c.bezierCurveTo(28,13,32,20,32,20);
  c.bezierCurveTo(32,20,36,13,42,10);c.bezierCurveTo(50,6,58,12,58,22);c.bezierCurveTo(58,36,32,54,32,54);c.fill();
  let u='';try{u=cv.toDataURL('image/png');}catch(e){}
  const st=document.createElement('style');st.id='spinSpr';st.textContent='.spIco.spCoeur{background-image:url('+u+')}';
  document.head.appendChild(st);}
function spinIco(){spinCoeurSprite();return '<i class="spIco spCoeur" aria-hidden="true"></i>';}
const SPIN_D=(function(){const d={}; /* LA CHANCE SUR LA ROUTE : un disque rose, le cœur, le mot CHANCE — plus de jeton doré */
  d.orM=new THREE.MeshPhongMaterial({color:0xff4d6d,emissive:0x8a0a2c,emissiveIntensity:.55,shininess:80,specular:0xffc2cf,envMap:envTex,reflectivity:.25,transparent:true,opacity:.97,depthWrite:false,flatShading:true});
  d.ringM=new THREE.MeshBasicMaterial({color:0xffc2cf,transparent:true,opacity:.85});
  d.haloM=new THREE.SpriteMaterial({map:lampTex,color:0xff4d6d,transparent:true,opacity:.45,depthWrite:false,blending:THREE.AdditiveBlending});
  const cv=document.createElement('canvas');cv.width=cv.height=128;
  d.icoM=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false});
  d.icoM.onBeforeCompile=PWR_DEFS.x.icoM.onBeforeCompile;d.icoM.customProgramCacheKey=PWR_DEFS.x.icoM.customProgramCacheKey;
  d.icoDessine=function(){const c=cv.getContext('2d');c.clearRect(0,0,128,128);
    c.fillStyle='#ff4d6d';c.beginPath();c.moveTo(64,78);
    c.bezierCurveTo(64,78,14,48,14,28);c.bezierCurveTo(14,10,32,2,48,12);c.bezierCurveTo(58,18,64,30,64,30);
    c.bezierCurveTo(64,30,70,18,80,12);c.bezierCurveTo(96,2,114,10,114,28);c.bezierCurveTo(114,48,64,78,64,78);c.fill();
    const lb=sansAcc(TR('CHANCE'));c.font='11px "Press Start 2P",monospace';c.textAlign='center';c.lineWidth=6;c.lineJoin='round';c.strokeStyle='#2a0418';
    c.strokeText(lb,64,108);c.fillStyle='#ffd0dc';c.fillText(lb,64,108);d.icoM.map.needsUpdate=true;};
  d.icoDessine();
  try{if(document.fonts&&document.fonts.load)document.fonts.load('11px "Press Start 2P"').then(function(){d.icoDessine();}).catch(function(){});}catch(e){}
  d.geo=new THREE.CylinderGeometry(1.7,1.7,.46,24);d.geo.rotateX(Math.PI/2);
  d.rimGeo=new THREE.TorusGeometry(1.78,.17,6,28);
  return d;})();
function mkJeton(dir){const d=SPIN_D,g=new THREE.Group();
  g.add(new THREE.Mesh(d.geo,d.orM),new THREE.Mesh(d.rimGeo,d.ringM));
  const ic=new THREE.Sprite(d.icoM);ic.scale.set(6,6,1);ic.position.y=(dir||1)*4.3;g.add(ic);
  const ha=new THREE.Sprite(d.haloM);ha.scale.set(7.5,7.5,1);ha.renderOrder=2;ha.updateMatrix();ha.matrixAutoUpdate=false;g.add(ha);
  return g;}
function spinPose(){ /* fin de spawnPickups : au plus une chance par zone, pas à chaque zone (le plafond est par partie) */
  if(!SPIN.on||BALADE||PARK.on||SANDBOX||TUTO.on||SURV.on||SPIN.pose>=SPIN.max||(LVL.cur&&LVL.cur.piste==='tuto'))return;
  if(Math.random()>SPIN.pZone)return;
  let ss=-1;for(let k=0;k<8&&ss<0;k++){const c9=L*(.22+Math.random()*.6);let ok=true;
    for(const p of pickups)if(p.pow&&Math.abs(p.s-c9)<60){ok=false;break;}if(ok)ss=c9;}
  if(ss<0)return;
  const lt=(Math.random()*2-1)*(ROAD_HALF-5);
  frameAt(ss,F);mat4b.makeBasis(F.b,F.n,F.t);
  for(const face of [1,-1]){const m=mkJeton(face);
    m.position.copy(F.p).addScaledVector(F.b,lt).addScaledVector(F.n,face>0?2.6:-(THICK+2.6));
    m.quaternion.setFromRotationMatrix(mat4b);m.updateMatrix();m.matrixAutoUpdate=false;scene.add(m);
    pickups.push({s:ss,lat:lt,face:face,nitro:false,spin:true,mesh:m,taken:false,ax:F.n.clone().multiplyScalar(face)});}
  SPIN.pose++;}
function spinPrend(p){ /* le ramassage : le jumeau de l'autre face part, la chance entre dans la sauvegarde */
  for(const q of pickups)if(q.spin&&q!==p&&!q.taken&&q.s===p.s){q.taken=true;scene.remove(q.mesh);}
  SAVE.d.spinJ=Math.min(9,(SAVE.d.spinJ|0)+1);SAVE.mark();
  try{if(SONV2)sfx('pwr.autre');}catch(e){}hap([14,40,22]);
  try{toast(spinIco()+' '+sansAcc(TR('CHANCE'))+' ×'+SAVE.d.spinJ,true);}catch(e){}}
function spinCompte(){ /* ce que PRENDRE va verser, calculé AVANT le geste : rien ne change entre l'annonce et le versement */
  const n=SAVE.d.spinJ|0,avant=SAVE.d.chanceG|0,add=Math.max(0,Math.min(n,3-avant));
  return {n:n,add:add,cash:n*SPIN.fixe};}
function spinDom(){
  if(SPIN.el)return SPIN.el;spinCoeurSprite();
  const el=document.createElement('div');el.id='spinM';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Deuxième chance');
  el.innerHTML='<div class="spBox"><b class="spNeon"></b><i class="spCoeur" aria-hidden="true"></i>'
    +'<div class="spGain" aria-live="polite"></div><p class="spDetail"></p>'
    +'<div class="pbtn pb-gold big wide spTire" role="button" tabindex="0"></div></div>';
  document.body.appendChild(el);
  SPIN.el=el;SPIN.btn=el.querySelector('.spTire');SPIN.gEl=el.querySelector('.spGain');SPIN.det=el.querySelector('.spDetail');
  SPIN.btn.addEventListener('click',function(e){e.stopPropagation();spinPrendre();});
  el.addEventListener('click',function(e){e.stopPropagation();});
  return el;}
function spinLabels(){
  const C=spinCompte(),n=C.n;
  SPIN.el.querySelector('.spNeon').textContent=sansAcc(TR('DEUXIÈME CHANCE'));
  if(SPIN.donne)return;
  SPIN.gEl.className='spGain attente';
  SPIN.gEl.innerHTML='<span>'+n+' '+sansAcc(TR(n>1?'CHANCES':'CHANCE'))+'</span>';
  const rep=C.add?(C.add+' '+sansAcc(TR(C.add>1?'REPRISES':'REPRISE'))):sansAcc(TR('REPRISES DÉJÀ PLEINES'));
  SPIN.det.textContent=rep+' · +'+fmtC(C.cash);
  SPIN.btn.textContent=sansAcc(TR(n>0?'PRENDRE':'CONTINUER'));SPIN.btn.classList.toggle('fin',n<=0);}
function spinOuvre(){
  spinDom();SPIN.ouvert=true;SPIN.donne=false;SPIN.total=0;
  try{sonsChauffe(['ui.mission','ui.ok','ui.banniere']);}catch(e){}
  SPIN.el.classList.add('on');spinLabels();
  requestAnimationFrame(function(){SPIN.el.classList.add('vu');});
  try{if(SONV2)sfx('ui.banniere');}catch(e){}hap(12);}
function spinFerme(){if(!SPIN.el)return;
  if(SPIN.coeurT){clearTimeout(SPIN.coeurT);SPIN.coeurT=setTimeout(spinCoeurVa,0);} /* une reprise attend : fermer l'écran la sert tout de suite */
  if(SPIN.ouvert){try{if(SONV2)sfx('ui.retour');}catch(e){}}
  SPIN.ouvert=false;SPIN.vu0=0;SPIN.el.classList.remove('vu');
  setTimeout(function(){if(!SPIN.ouvert)SPIN.el.classList.remove('on');},420);try{window.__mFill();}catch(e){}}
function spinPrendre(){ /* le seul geste : verser exactement ce que l'écran annonce, puis CONTINUER */
  if(SPIN.donne){uiClic('');hap(8);spinFerme();return;}
  const C=spinCompte();if(C.n<=0){spinFerme();return;}
  SAVE.d.spinJ=0;
  if(C.add)SAVE.d.chanceG=(SAVE.d.chanceG|0)+C.add;
  if(C.cash){SAVE.d.bank=Math.min(1e30,bank()+C.cash);gagneAjoute(C.cash);bankMaxMaj();SPIN.total+=C.cash;}
  SAVE.flush();SPIN.donne=true;
  const repart=C.add>0&&chanceCoeurOk();
  SPIN.gEl.className='spGain lot';
  SPIN.gEl.innerHTML='<div class="spGTx"><small>'+sansAcc(TR('DEUXIÈME CHANCE'))+'</small><b>+'+fmtC(C.cash)+'</b>'
    +'<b class="bon">'+(C.add?C.add+' '+sansAcc(TR(C.add>1?'REPRISES':'REPRISE')):sansAcc(TR('REPRISES DÉJÀ PLEINES')))+'</b></div>';
  SPIN.det.textContent=sansAcc(TR(repart?'TU REPARS TOUT DE SUITE':'BIEN REÇU'));
  SPIN.btn.textContent=sansAcc(TR('CONTINUER'));SPIN.btn.classList.add('fin');
  try{if(SONV2)sfx('ui.mission');}catch(e){}hap(14);
  try{window.__mFill();}catch(e){}
  if(repart){clearTimeout(SPIN.coeurT);SPIN.coeurT=setTimeout(spinCoeurVa,1200);}}
function spinCoeurVa(){clearTimeout(SPIN.coeurT);SPIN.coeurT=0;
  if(!chanceCoeurOk()||(SAVE.d.chanceG|0)<=0)return;
  if(ecranWipe._on||PUBR.on||M2REV.on){SPIN.coeurT=setTimeout(spinCoeurVa,150);return;}
  if(SPIN.ouvert)spinFerme();chanceCoeur();}
/* LE DÉPART BOOSTÉ : un bon déjà en sauvegarde (avant cette version) s'applique encore au début d'une partie.
   Rien de neuf n'en donne : ce n'est plus un lot. */
function spinDepart(){
  if(!((SAVE.d.spinBoost|0)>0)||SANDBOX||TUTO.on||PARK.on||BALADE)return;
  SAVE.d.spinBoost=(SAVE.d.spinBoost|0)-1;SAVE.mark();
  const T=ENGINE_TIERS[1];if(T){coinsGot=Math.max(coinsGot,T.coins|0);engTier=Math.max(engTier,1);}
  nitroR=Math.max(nitroR,(ENGINE_TIERS[engTier]||ENGINE_TIERS[0]).res||2);
  try{for(const k9 of PWR_ORDRE){const d9=PWR_DEFS[k9];if(d9)pwrSet(k9,Math.max(pwrT(k9),d9.t));}}catch(e){console.warn('depart boosté',e);}
  try{shake=Math.max(shake,.35);flashEcran('rgba(255,215,94,.45)');}catch(e){}try{if(SONV2)sfx('pwr.triple');}catch(e){}
  try{toast(sansAcc(TR('DÉPART BOOSTÉ')),true);}catch(e){}try{if(SONV2)sfx('nitro.pleine');}catch(e){}hap([10,30,20]);}
/* LA VOITURE DE LA SÉRIE (pas un lot) : une épique pas encore à toi, choisie une fois et gardée par la série de sept jours. */
function spinEpiqueMis(){const mis={};try{M2.forEach(function(m){if(m.r&&m.r.car)mis[m.r.car]=1;});}catch(e){}return mis;}
function spinEpiqueOk(i,mis){
  const u=CAR_UNLOCK[i];mis=mis||spinEpiqueMis();
  return !!(CARS[i]&&carRar(i)==='epique'&&!carRetiree(i)&&u&&u.p&&!u.k&&!carEuros(i)&&!mis[CARS[i].name]&&!carUnlockedVrai(i));}
function spinEpique(){
  const mis=spinEpiqueMis();
  const L=[];for(let i=0;i<CARS.length;i++){if(spinEpiqueOk(i,mis))L.push(i);}
  return L.length?L[(Math.random()*L.length)|0]:-1;}
setInterval(function(){try{ /* l'écran après la fin, l'offre de reprise et la série : il attend, puis il dit ce que les chances valent */
  if(!SPIN.on)return;
  const enCourse=started&&!gameOver;
  if(enCourse&&!SPIN.enCourse&&!(typeof CHANCE!=='undefined'&&CHANCE.used))spinDepart();SPIN.enCourse=enCourse;
  if(SPIN.ouvert){if(!(started&&gameOver)||garageOn)spinFerme();return;}
  const ok=(SAVE.d.spinJ|0)>0&&started&&gameOver&&!SANDBOX&&!garageOn&&!ecranWipe._on&&!chanceAttend()&&!M2REV.on&&!serieWAttend()&&!!document.querySelector('#mDead.on');
  if(!ok){SPIN.vu0=0;return;}
  if(!SPIN.vu0)SPIN.vu0=performance.now();else if(performance.now()-SPIN.vu0>1100)spinOuvre();
}catch(e){}},200);
addEventListener('keydown',function(e){if(!SPIN.ouvert)return;if(e.code==='Enter'||e.code==='Space'){e.preventDefault();e.stopPropagation();if(!e.repeat)spinPrendre();}},true);
window.dbgJeton=function(d){ /* (banc) une chance posée d mètres devant la caisse */
  const ss=s+(d||70),lt=0;frameAt(ss,F);mat4b.makeBasis(F.b,F.n,F.t);
  for(const face of [1,-1]){const m=mkJeton(face);m.position.copy(F.p).addScaledVector(F.b,lt).addScaledVector(F.n,face>0?2.6:-(THICK+2.6));
    m.quaternion.setFromRotationMatrix(mat4b);m.updateMatrix();m.matrixAutoUpdate=false;scene.add(m);
    pickups.push({s:ss,lat:lt,face:face,nitro:false,spin:true,mesh:m,taken:false,ax:F.n.clone().multiplyScalar(face)});}
  return ss;};
window.dbgSpin=function(n){if(n!=null){SAVE.d.spinJ=Math.max(0,Math.min(9,n|0));SAVE.mark();}
  const C=spinCompte();
  return {on:SPIN.on,jetons:SAVE.d.spinJ|0,ouvert:SPIN.ouvert,roule:false,pose:SPIN.pose,total:SPIN.total,force:null,fixe:SPIN.fixe,annonce:C,
    bons:{chanceG:SAVE.d.chanceG|0,spinBoost:SAVE.d.spinBoost|0},levier:0,
    surPiste:pickups.filter(function(p){return p.spin&&!p.taken&&p.face===1;}).length,
    bloque:(function(){const b=[];if(!started)b.push('started');if(!gameOver)b.push('gameOver');if(SANDBOX)b.push('sandbox');if(garageOn)b.push('garage');if(ecranWipe._on)b.push('wipe');if(chanceAttend())b.push('chanceAttend');if(M2REV.on)b.push('m2rev');if(serieWAttend())b.push('serieW'+(SERIEW.on?'-on':'')+(MVW.on?'-mvw':'')+(SERIEW.vu!==JOUR.fin?'-sVu':'')+(MVW.vu!==JOUR.fin?'-mVu':'')+(document.querySelector('#serieW.on')?'-dom':''));if(!document.querySelector('#mDead.on'))b.push('mDead');return b.join(',');})()};};
