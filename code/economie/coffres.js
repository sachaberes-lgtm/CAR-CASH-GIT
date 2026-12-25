/* ===== LES TROIS COFFRES (24/12/2026, Sacha : « on va enlever la machine à sous […] on va la remplacer par un système de coffre », puis « intègre-la bien dans
   le jeu, regarde si c'est bien aléatoire ») =====
   Remplace la machine à sous de l'écran de fin (Apple l'a refusée le 21/12/2026 : jeu d'argent simulé). Maquette de la session « Roulette alternative » :
   maquettes/coffres/. Plus un seul rouleau, levier ni ampoule nulle part, et rien de caché derrière une adresse : l'ancienne machine est EFFACÉE, pas éteinte.
   · UNE CLÉ se ramasse sur la route (rare), se gagne à la série de sept jours. Elle ne s'achète pas. `SAVE.d.spinJ` = les clés gardées (9 au plus) ; le nom date de
     l'ancienne machine et NE CHANGE PAS : les joueurs ont déjà des jetons dedans, ils deviennent des clés.
   · À l'écran de fin (après l'offre de seconde chance, la série et la révélation), trois voitures garées de dos dans le garage : le tacot, la berline, le bolide, dans un
     ordre tiré au sort. On touche un coffre, la clé tourne, on force (un toucher avance le coup), il s'ouvre ; puis les deux autres montrent leur vrai contenu.
   · LE HASARD EST HONNÊTE (coffreRemplit) : les TROIS coffres sont remplis avant le choix, chacun avec LA MÊME TABLE (`COFFRE.lots`), sans lire ni la voiture, ni sa place, ni
     le choix, ni la sauvegarde. La voiture n'est qu'un dessin. Les deux autres ne sont jamais arrangés après coup. Preuve : `dbgCoffre.tirages(n)`, outils/banc-coffres/.
   · LE LOT EST VERSÉ ET ÉCRIT AU MOMENT DU CHOIX (coffreDonne), avant l'animation : appli tuée, appel, page fermée en plein coffre, la clé et son lot sont déjà sur le disque.
   · Les lots, les taux et les montants sont ceux de la machine d'avant. TES CHANCES (le « ? ») les écrit en clair, depuis la table.
   · Sons : coffre.* et cle.prise (atelier-son/recettes.js). Banc : `dbgCoffre(n, lot)` met n clés et force le lot du prochain coffre · `dbgCle(d)` pose une clé sur la route. */
Object.assign(I18N,{'COFFRE SURPRISE':'SURPRISE TRUNK','CLÉ':'KEY','CLÉS':'KEYS','CLÉ DE COFFRE':'TRUNK KEY','CONTINUER':'CONTINUE','CHOISIS TON COFFRE':'PICK YOUR TRUNK','CLAC !':'CLICK!','TAPE POUR FORCER':'TAP TO FORCE IT',
  'TAPE ENCORE':'TAP AGAIN','TAPE PLUS FORT':'TAP HARDER','CLIQUE POUR FORCER':'CLICK TO FORCE IT','CLIQUE ENCORE':'CLICK AGAIN','CLIQUE PLUS FORT':'CLICK HARDER','DANS LES DEUX AUTRES':'IN THE OTHER TWO',
  'TON COFFRE':'YOUR TRUNK','UN AUTRE COFFRE':'ANOTHER TRUNK','PLUS TARD':'LATER','TES CHANCES':'YOUR CHANCES','LES MÊMES DANS LES TROIS VOITURES':'THE SAME IN ALL THREE CARS',
  'LES CLÉS SE TROUVENT SUR LA ROUTE, ELLES NE SE VENDENT PAS':'KEYS ARE FOUND ON THE ROAD, THEY ARE NEVER SOLD','FERMER':'CLOSE','VOITURE GAUCHE':'LEFT CAR','VOITURE DU MILIEU':'MIDDLE CAR','VOITURE DROITE':'RIGHT CAR',
  'PETIT SAC':'SMALL BAG',"SAC D'ARGENT":'MONEY BAG','GROS SAC':'BIG BAG','SECONDE CHANCE GRATUITE':'FREE SECOND CHANCE','DÉPART BOOSTÉ':'BOOSTED START','+1 CLÉ':'+1 KEY','PETITE MONNAIE':'SPARE CHANGE','TRÉSOR':'TREASURE',
  'À TA PROCHAINE CHUTE':'ON YOUR NEXT CRASH','TOUS LES POUVOIRS · MOTEUR +1':'ALL POWER-UPS · ENGINE +1','UN COFFRE DE PLUS':'ONE MORE TRUNK','TU REPARS TOUT DE SUITE':'YOU RESPAWN RIGHT NOW',
  'VOITURE ÉPIQUE':'EPIC CAR','VOITURE ÉPIQUE !':'EPIC CAR!','AJOUTÉE À TON GARAGE':'ADDED TO YOUR GARAGE','DÉJÀ PLEIN : EN ARGENT':'ALREADY FULL: PAID IN CASH','VOIR LES CHANCES':'SEE THE CHANCES'});
const COFFRE={on:!qDev(/[?&]coffres=0\b/), /* ?coffres=0 en DEV seulement */pZone:.28,max:3,pose:0,ouvert:false,plein:false,vu0:0,etat:'',tour:0,plusTard:false,force:null,total:0,el:null,
  /* LES LOTS : une ligne par lot, `p` = sa probabilité dans CHAQUE coffre (le reste : la petite monnaie), `ico` = son dessin (LOT_SPR), `lum` = la lumière qui sort du coffre.
     Taux et montants repris tels quels de la machine d'avant (réglages de Sacha du 19/10, 31/10 et 05/11) : espérance ≈ 16 800 par coffre. */
  lots:[{id:'petit',nm:'PETIT SAC',p:.08,cash:60000,ico:0,lum:'#ffb347'},
        {id:'sac',nm:"SAC D'ARGENT",p:.04,cash:150000,ico:1,lum:'#5ee37a'},
        {id:'gros',nm:'GROS SAC',p:.012,cash:500000,ico:2,lum:'#b36bff'},
        {id:'coeur',nm:'SECONDE CHANCE GRATUITE',p:.19,bon:'chanceG',sous:'TU REPARS TOUT DE SUITE',sous2:'À TA PROCHAINE CHUTE',ico:3,lum:'#ff4d6d'},
        {id:'boost',nm:'DÉPART BOOSTÉ',p:.07,bon:'spinBoost',sous:'TOUS LES POUVOIRS · MOTEUR +1',ico:4,lum:'#ffd23a'},
        {id:'cle',nm:'+1 CLÉ',p:.05,cle:1,sous:'UN COFFRE DE PLUS',ico:5,lum:'#ffc72a'},
        {id:'epique',nm:'VOITURE ÉPIQUE',p:.012,voiture:'epique',cash:500000,ico:6,lum:'#ffe27a'}], /* cash : ce qu'il verse quand toutes les épiques sont déjà à toi (il s'appelle alors TRÉSOR) */
  conso:{id:'conso',nm:'PETITE MONNAIE',cash:40,ico:7,lum:'#8f86b8'},
  pleinCash:60000}; /* un bon gagné alors que son tiroir est plein (3) était perdu sans rien dire : il se paie en argent */
/* LES DESSINS : pixel art 16 × 16, une palette par dessin (k = l'encre), lumière en haut à gauche */
const LOT_SPR=[
  /* 0 · PETIT SAC : toile brune, pièce de cuivre */{pal:{k:'#2a1200',B:'#f0c488',b:'#c2803c',d:'#7a4218',R:'#ff6a5a',r:'#b3281e',Y:'#fff3c0',y:'#ffc72a',o:'#c27a00'},r:[
    '................',
    '................',
    '....kkkkkkkk....',
    '......kRbk......',
    '......kRrk......',
    '....kkbbbbkk....',
    '...kBbbbbbbdk...',
    '..kBBbkkkkbddk..',
    '..kBBkYyyykdbk..',
    '..kBdkyYoykddk..',
    '..kBdkyooykddk..',
    '..kBBbkkkkbddk..',
    '...kbbbbddddk...',
    '....kkbbddkk....',
    '......kkkk......',
    '................']},
  /* 1 · SAC D'ARGENT : toile verte, un € */{pal:{k:'#0a2a12',B:'#7aeb92',b:'#2fa653',d:'#17622f',R:'#ffd23a',r:'#c27a00',Y:'#fff3c0',y:'#ffc72a'},r:[
    '................',
    '.....kkkkkk.....',
    '.....kbbbbk.....',
    '......kbbk......',
    '......kbbk......',
    '....kkRRrrkk....',
    '...kbbbbbbbbk...',
    '..kBbbbYYybbdk..',
    '.kBBbbYbbbbbddk.',
    '.kBBbYYYybbbddk.',
    '.kBBbbYbbbbbddk.',
    '.kBBbYYYybbbddk.',
    '.kBBbbYbbbbbddk.',
    '..kbbbbYYydddk..',
    '...kkbbbdddkk...',
    '.....kkkkkk.....']},
  /* 2 · GROS SAC : velours violet, tas d'or, gemme */{pal:{k:'#1a0630',P:'#d8a0ff',p:'#8f45e0',d:'#4a1a8a',G:'#fff3c0',g:'#ffc72a',o:'#d98a00',O:'#9c5200',V:'#c9fbff',v:'#27c4e8',w:'#ffffff',W:'#fff3c0'},r:[
    '.............W..',
    '......kkkk..W.W.',
    '....kOGGGoOk.W..',
    '..WkoooGOOOOk...',
    '.W.WgGggoOook...',
    '..Wkkkkkkkkkk...',
    '...kggggooook...',
    '..kPppppppppdk..',
    '.kPPppppppppddk.',
    'kPPPppkkkkppdddk',
    'kPPPpkVwvvkpdddk',
    'kPPPppkVvkppdddk',
    'kPPPpppkkpppdddk',
    '.kPPppppppppddk.',
    '..kkppppddddkk..',
    '....kkkkkkkk....']},
  /* 3 · CŒUR */{pal:{k:'#2a0418',R:'#ff4d6d',r:'#d4143f',m:'#8a0a2c',L:'#ffc2cf',w:'#ffffff'},r:[
    '................',
    '..kkkk....kkkk..',
    '.kRRRRk..krrrmk.',
    'kRRLLRRkkrrrrmmk',
    'kRLwRRRRrrrrrmmk',
    'kRLRRRRRrrrrrmmk',
    'kRLRRRRRrrrrrmmk',
    '.kRRRRRRrrrrrmk.',
    '..kRRRRRrrrrrk..',
    '...kRRRRrrrrk...',
    '....kRRRmmmk....',
    '.....krrmmk.....',
    '......krmk......',
    '.......kk.......',
    '................',
    '................']},
  /* 4 · ÉCLAIR */{pal:{k:'#2a1200',Y:'#fffbd0',y:'#ffd23a',o:'#e07800',W:'#5ee6ff'},r:[
    '...........WW...',
    '........kkkkkk..',
    '.......kYYYok...',
    '......kYyyok....',
    '.....kYyyok...W.',
    '.W..kYyyok......',
    '...kkkkyyykkkk..',
    '.......kYyyykk..',
    '......kYyyok....',
    '......kYyok.....',
    '..W..kYyok......',
    '.W...kYok.......',
    '....kYok........',
    '...kYkk......W..',
    '...kk.......W.W.',
    '.............W..']},
  /* 5 · LA CLÉ : tête en couronne, rubis */{pal:{k:'#2a1200',G:'#fff3c0',g:'#ffc72a',o:'#d98a00',O:'#9c5200',R:'#ff5a72',r:'#d4143f',w:'#ffffff'},r:[
    '...kk..kk..kk...',
    '..kGgkkGgkkgok..',
    '..kGgGkGgkggok..',
    '..kGgggGgggook..',
    '..kGggkkkkgook..',
    '..kGgkRwrrkgok..',
    '..kGgkRrrrkgok..',
    '...kgokkkkook...',
    '....kkGggokk....',
    '.....kGgok......',
    '.....kGgokkk....',
    '.....kGggggok...',
    '.....kGgokkk....',
    '.....kGggggok...',
    '.....kGgookk....',
    '......kkkk......']},
  /* 6 · LA VOITURE ÉPIQUE */{pal:{k:'#1a0630',P:'#e2b8ff',p:'#8f45e0',d:'#4a1a8a',V:'#c9fbff',v:'#27c4e8',g:'#ffc72a',w:'#fff3c0',o:'#d98a00',R:'#ff3b5c',s:'#8a879a'},r:[
    '..w.............',
    '.www.........w..',
    '..w.........www.',
    '......kkkkk..w..',
    '....kkPPPppkk...',
    '...kPVvkvvvpdk..',
    'kkkPVvvkvvvvpdk.',
    'kgkPPPPPPPpppdkk',
    'kPPPPpppppppppdk',
    'kRppppppppppppwk',
    'kRpkkkppppkkkpdk',
    'kgkkskkggkkskkgk',
    '.kkswskkkkswskk.',
    '..kksk....kksk..',
    '...kkk.....kkk..',
    '................']},
  /* 7 · LA PIÈCE : la petite monnaie */{pal:{k:'#2a1200',G:'#fff3c0',g:'#ffc72a',o:'#d98a00',O:'#9c5200',R:'#ff5a72',r:'#d4143f',w:'#ffffff'},r:[
    '................',
    '................',
    '................',
    '.....kkkkkk.....',
    '...kkGGggggkk...',
    '...kGGkkkkgok...',
    '..kGGkGgggkgok..',
    '..kGgkgkkkogok..',
    '..kGgkgkkkogok..',
    '..kGgkgggokgok..',
    '...kggkkkkook...',
    '...kkgggoookk...',
    '.....kkkkkk.....',
    '................',
    '................',
    '................']}];
function lotSprites(){ /* les huit dessins peints UNE fois (canvas → adresse) ; la feuille <style id="lotSpr"> les pose sur .lotS0 … .lotS7 */
  while(lotSpritesPas()){}}
/* (25/12/2026) UN DESSIN À LA FOIS : peints tous ensemble au premier ramassage d'une clé, ils prenaient 14 ms en pleine course. engAvance (interface/vignette-moteur.js) en peint un par image au
   départ ; qui en a besoin avant (lotIco, l'écran des coffres) finit le reste d'un trait, comme avant. Rend vrai tant qu'il en reste. */
const LOT_PAS={i:0,css:''};
function lotSpritesPas(){
  if(lotSprites.ok)return false;const i=LOT_PAS.i,S=LOT_SPR[i];if(!i)lotSprites.cv=[];
  if(S){const Z=8,cv=document.createElement('canvas');cv.width=cv.height=16*Z;const c=cv.getContext('2d');
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){const ch=S.r[y][x];if(ch==='.')continue;c.fillStyle=S.pal[ch]||'#ff00ff';c.fillRect(x*Z,y*Z,Z,Z);}
    let u='';try{u=cv.toDataURL('image/png');}catch(e){}lotSprites.cv.push(cv);LOT_PAS.css+='.lotIco.lotS'+i+'{background-image:url('+u+')}';LOT_PAS.i++;return true;}
  lotSprites.ok=true;const st=document.createElement('style');st.id='lotSpr';st.textContent=LOT_PAS.css;LOT_PAS.css='';document.head.appendChild(st);return false;}
function lotIco(i,cl){lotSprites();return '<i class="lotIco lotS'+i+(cl?' '+cl:'')+'" aria-hidden="true"></i>';}
function cleSvg(n){ /* n clés en éventail dans une case de 24 × 26 (la série de sept jours) */
  const S=LOT_SPR[5];let g='';for(let y=0;y<16;y++)for(let x=0;x<16;){const ch=S.r[y][x];let w=1;while(x+w<16&&S.r[y][x+w]===ch)w++;if(ch!=='.')g+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="1" fill="'+S.pal[ch]+'"/>';x+=w;}
  const P=n<=1?[[4,5]]:n===2?[[0,4],[8,7]]:n===3?[[-2,7],[10,7],[4,2]]:[[-3,8],[11,8],[0,2],[8,2]];let r='';for(const p of P)r+='<g transform="translate('+p[0]+' '+p[1]+')">'+g+'</g>';
  return '<svg class="swSv" viewBox="0 0 24 26" shape-rendering="crispEdges" aria-hidden="true">'+r+'</svg>';}
function clesTxt(n){return n+' '+TR(n>1?'CLÉS':'CLÉ');}

/* ===== LA CLÉ SUR LA ROUTE ===== le dessin 16 × 16 mis en volume (un cube par pixel, ombré par face) : UN maillage à couleurs cuites, son nom et son halo — 3 appels de dessin */
function cleGeo(){
  const S=LOT_SPR[5],P=[],C=[],Z=.31,ep=.36,co=new THREE.Color(),plein=function(x,y){return x>=0&&x<16&&y>=0&&y<16&&S.r[y][x]!=='.';};
  const quad=function(a,b,c,d,h,k){co.set(h).multiplyScalar(k);for(const v of [a,b,c,a,c,d]){P.push(v[0],v[1],v[2]);C.push(co.r,co.g,co.b);}};
  for(let y=0;y<16;y++)for(let x=0;x<16;x++){if(!plein(x,y))continue;const h=S.pal[S.r[y][x]],x0=(x-8)*Z,x1=x0+Z,y1=(8-y)*Z,y0=y1-Z;
    quad([x0,y0,ep],[x1,y0,ep],[x1,y1,ep],[x0,y1,ep],h,1);quad([x1,y0,-ep],[x0,y0,-ep],[x0,y1,-ep],[x1,y1,-ep],h,1);
    const f=S.r[y][x]==='k'?'#9c5200':h; /* la tranche est en or : le trait d'encre n'existe que de face */
    if(!plein(x-1,y))quad([x0,y0,-ep],[x0,y0,ep],[x0,y1,ep],[x0,y1,-ep],f,.8);if(!plein(x+1,y))quad([x1,y0,ep],[x1,y0,-ep],[x1,y1,-ep],[x1,y1,ep],f,.55);
    if(!plein(x,y-1))quad([x0,y1,ep],[x1,y1,ep],[x1,y1,-ep],[x0,y1,-ep],f,1);if(!plein(x,y+1))quad([x0,y0,-ep],[x1,y0,-ep],[x1,y0,ep],[x0,y0,ep],f,.4);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(C),3));g.computeBoundingSphere();return g;}
const CLE_D=(function(){const d={};
  d.mat=new THREE.MeshBasicMaterial({vertexColors:true}); /* sans lumière : elle se lit pareil de jour, de nuit et dans la grotte */
  d.haloM=new THREE.SpriteMaterial({map:lampTex,color:0xffc72a,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending});
  const cv=document.createElement('canvas');cv.width=128;cv.height=64;
  d.icoM=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false});
  d.icoM.onBeforeCompile=PWR_DEFS.x.icoM.onBeforeCompile;d.icoM.customProgramCacheKey=PWR_DEFS.x.icoM.customProgramCacheKey;
  d.icoDessine=function(){const c=cv.getContext('2d');c.clearRect(0,0,128,64);c.textAlign='center';c.textBaseline='middle';
    const lb=sansAcc(TR('CLÉ'));c.font='26px "Press Start 2P",monospace';c.lineWidth=11;c.lineJoin='round';c.strokeStyle='#2a1200';c.strokeText(lb,64,34);c.fillStyle='#ffd75e';c.fillText(lb,64,34);d.icoM.map.needsUpdate=true;};
  d.icoDessine();
  try{if(document.fonts&&document.fonts.load)document.fonts.load('26px "Press Start 2P"').then(function(){d.icoDessine();}).catch(function(){});}catch(e){}
  d.geo=cleGeo();return d;})();
function mkCle(dir){const d=CLE_D,g=new THREE.Group(),m=new THREE.Mesh(d.geo,d.mat);
  m.rotation.z=(dir||1)>0?-.3:Math.PI-.3;m.updateMatrix();m.matrixAutoUpdate=false;g.add(m);
  const ic=new THREE.Sprite(d.icoM);ic.scale.set(4.4,2.2,1);ic.position.y=(dir||1)*3.7;g.add(ic);
  const ha=new THREE.Sprite(d.haloM);ha.scale.set(9,9,1);ha.renderOrder=2;ha.updateMatrix();ha.matrixAutoUpdate=false;g.add(ha);
  return g;}
function cleMet(ss,lt){ /* une clé (et sa jumelle de l'autre face) à l'abscisse ss, à l'écart lt */
  frameAt(ss,F);mat4b.makeBasis(F.b,F.n,F.t);
  for(const face of [1,-1]){const m=mkCle(face);
    m.position.copy(F.p).addScaledVector(F.b,lt).addScaledVector(F.n,face>0?2.8:-(THICK+2.8));
    m.quaternion.setFromRotationMatrix(mat4b);m.updateMatrix();m.matrixAutoUpdate=false;scene.add(m);
    pickups.push({s:ss,lat:lt,face:face,nitro:false,cle:true,mesh:m,taken:false,ax:F.n.clone().multiplyScalar(face)});}}
function clePose(){ /* fin de spawnPickups : AU PLUS une clé par zone, et seulement si le hasard le veut (souvent non) */
  if(!COFFRE.on||BALADE||PARK.on||SANDBOX||TUTO.on||SURV.on||COFFRE.pose>=COFFRE.max||(LVL.cur&&LVL.cur.piste==='tuto'))return;
  if(MULTI.on)return; /* (12/12, Sacha : « pas de final spin ou de jeton en multi ») aucune clé sur la route d'une course à plusieurs */
  if(Math.random()>COFFRE.pZone)return;
  let ss=-1;for(let k=0;k<8&&ss<0;k++){const c9=L*(.22+Math.random()*.6);let ok=true;
    for(const p of pickups)if(p.pow&&Math.abs(p.s-c9)<60){ok=false;break;}if(ok)ss=c9;}
  if(ss<0)return;
  cleMet(ss,(Math.random()*2-1)*(ROAD_HALF-5));COFFRE.pose++;}
/* ===== LES CLÉS, NEUF AU PLUS (24/12/2026, relecture : « au-delà de 9 clés, le gain annoncé est perdu en silence ») =====
   Le seul endroit qui ajoute des clés gagnées : rend ce qui est VRAIMENT entré. Le tableau plein, l'écran dit « 9 CLÉS MAX » au lieu d'un « +1 CLÉ » qui n'existe pas. `?sans=clesvraies` = avant. */
const CLES_MAX=9,CLES_VRAIES=!/[?&]sans=[^&]*clesvraies/.test(location.search);
Object.assign(I18N,{'9 CLÉS MAX':'9 KEYS MAX'});
function clesAjoute(n){const a=Math.min(CLES_MAX,Math.max(0,SAVE.d.spinJ|0)),b=Math.min(CLES_MAX,a+Math.max(0,n|0));SAVE.d.spinJ=b;SAVE.mark();return CLES_VRAIES?b-a:n|0;}
function clePrend(p){ /* le ramassage (boucle) : la jumelle de l'autre face part, la clé entre dans la SAUVEGARDE */
  for(const q of pickups)if(q.cle&&q!==p&&!q.taken&&q.s===p.s){q.taken=true;scene.remove(q.mesh);}
  const g=clesAjoute(1);
  try{if(SONV2)sfx('cle.prise');}catch(e){}hap([14,40,22]);
  try{toast(lotIco(5,'mini')+' '+(g?sansAcc(TR('CLÉ DE COFFRE'))+' ×'+SAVE.d.spinJ:sansAcc(TR('9 CLÉS MAX'))),true);}catch(e){}}

/* ===== LE HASARD ===== */
function coffreTire(){ /* UN coffre : la table, et rien d'autre. Aucun argument, exprès : il ne sait ni quelle voiture, ni quelle place, ni ce que le joueur touche */
  let r=Math.random();for(const l of COFFRE.lots){if(r<l.p)return l;r-=l.p;}return COFFRE.conso;}
function coffreRemplit(){ /* les trois places : la voiture garée à chacune (0 tacot · 1 berline · 2 bolide, mélangées) et, tiré à part, ce que chaque coffre contient */
  const V=[0,1,2];for(let i=2;i>0;i--){const j=(Math.random()*(i+1))|0,t=V[i];V[i]=V[j];V[j]=t;}
  return {voitures:V,contenu:[coffreTire(),coffreTire(),coffreTire()]};}
function coffreVue(l){ /* ce qu'on montre d'un lot : la voiture épique n'en est une que s'il en reste à gagner */
  if(!l.voiture||spinEpiqueReste())return l;return {id:'tresor',nm:'TRÉSOR',p:l.p,cash:l.cash,ico:2,lum:l.lum};}

/* LA VOITURE ÉPIQUE (19/10) : une épique pas encore à toi, au hasard, de celles qui se vendent à l'argent du jeu (ni défi, ni euros), ni retirée, ni promise par une MISSION.
   La série de sept jours (missions/aujourdhui.js) lit la même règle. -1 : il n'en reste plus */
function spinEpiqueMis(){const mis={};try{M2.forEach(function(m){if(m.r&&m.r.car)mis[m.r.car]=1;});}catch(e){}return mis;}
function spinEpiqueOk(i,mis){
  const u=CAR_UNLOCK[i];mis=mis||spinEpiqueMis();
  return !!(CARS[i]&&carRar(i)==='epique'&&!carRetiree(i)&&u&&u.p&&!u.k&&!carEuros(i)&&!mis[CARS[i].name]&&!carUnlockedVrai(i));}
function spinEpiqueReste(){const mis=spinEpiqueMis();for(let i=0;i<CARS.length;i++)if(spinEpiqueOk(i,mis))return true;return false;}
function spinEpique(){
  const mis=spinEpiqueMis(),l=[];for(let i=0;i<CARS.length;i++)if(spinEpiqueOk(i,mis))l.push(i);
  return l.length?l[(Math.random()*l.length)|0]:-1;}

/* (25/12/2026, « chaque chiffre affiché est vrai ») LE TIROIR PLEIN : une seule règle, pour ce qui est versé et pour la page TES CHANCES (elle annonçait une seconde chance que le coffre payait en argent). `?sans=coffreplein` = la page d'avant */
const COFFRE_PLEIN_DIT=!/[?&]sans=[^&]*coffreplein/.test(location.search);
function coffrePlein(l){return !!l.bon&&(SAVE.d[l.bon]|0)>=(l.id==='coeur'&&chanceCoeurOk()?4:3);} /* un cœur servi tout de suite ne prend pas la place d'un bon déjà gardé (la relecture d'une sauvegarde borne à 3) */

/* LE LOT, DANS LA SAUVEGARDE : l'argent au compte, les bons dans leurs tiroirs, la clé au tableau, la voiture au garage. Rend ce qui a été versé */
function coffreDonne(l){
  const D=SAVE.d,R={lot:l,car:-1,cash:l.cash|0,plein:false,direct:l.id==='coeur'&&chanceCoeurOk()};
  if(l.voiture){const i=spinEpique();if(i>=0){if(!Array.isArray(D.owned))D.owned=[];if(D.owned.indexOf(i)<0)D.owned.push(i);
    try{carWas[i]=true;}catch(e){} /* la scène la fête : la course suivante ne la recrie pas « NOUVELLE CAISSE » */R.car=i;R.cash=0;}}
  if(l.bon){if(coffrePlein(l)){R.plein=true;R.cash=COFFRE.pleinCash;}else D[l.bon]=(D[l.bon]|0)+1;}
  if(l.cle)D.spinJ=Math.min(9,(D.spinJ|0)+l.cle);
  if(R.cash){D.bank=Math.min(1e30,bank()+R.cash);gagneAjoute(R.cash);bankMaxMaj();COFFRE.total+=R.cash;}
  SAVE.flush();return R;}

/* ===== LES VOITURES DE DOS ===== 60 × 64 pixels, peintes dans un tampon puis posées d'un bloc (la maquette posait 3 000 rectangles par image) ; le coffre est une vraie pièce qui pivote */
const CF_W=60,CF_H=64,CF_COUL={},CF_B=new Uint32Array(CF_W*CF_H),CF_L=new Uint32Array(CF_W*CF_H);
const CF_AUTOS=[ /* t = les quatre tons de la laque · cab, corps, cof = [haut, bas, bord…] · roue = [bord, largeur] */
 {t:['#fbeebb','#d9bd72','#ad8a45','#745626'],cab:[23,37,15,12],vit:[26,35,18,15],corps:[37,56,9],cof:[38,50,16],roue:[11,7],encre:'#22150a'},
 {t:['#a9dcff','#3f8fe0','#2563ab','#153a70'],cab:[27,38,18,12],vit:[30,37,20,16],corps:[38,57,5],cof:[39,50,14],roue:[7,8],encre:'#081428'},
 {t:['#ecc8ff','#9b4df0','#6526b5','#371071'],cab:[32,40,21,14],vit:[34,39,23,18],corps:[40,57,2],cof:[41,51,13],roue:[4,10],encre:'#12041f'}];
function cfC(h){let v=CF_COUL[h];if(v===undefined){const n=parseInt(h.slice(1),16);v=CF_COUL[h]=((255<<24)|((n&255)<<16)|(n&0xff00)|(n>>16))>>>0;}return v;}
function cfR(b,x,y,w,h,c){c=cfC(c);const x1=Math.min(CF_W,x+w),y1=Math.min(CF_H,y+h);for(let j=Math.max(0,y);j<y1;j++)for(let i=Math.max(0,x);i<x1;i++)b[j*CF_W+i]=c;}
function cfM(b,x,y,w,h,c){cfR(b,x,y,w,h,c);cfR(b,CF_W-x-w,y,w,h,c);} /* en miroir */
function cfBloc(b,y0,y1,f,t){for(let y=y0;y<y1;y++){const u=(y-y0)/(y1-y0),x=Math.round(f(u)),c=y===y0?t[0]:u<.55?t[1]:u<.85?t[2]:t[3];
  cfR(b,x,y,CF_W-2*x,1,c);if(y>y0){cfR(b,x,y,1,1,u<.7?t[0]:t[1]);cfR(b,CF_W-x-3,y,3,1,u<.55?t[2]:t[3]);}}}
function coffreDessine(cv,k,o){ /* k = la voiture · o = {p : l'ouverture 0 … 1 · feu : les feux allumés · lc : la lumière du lot} */
  const A=CF_AUTOS[k],b=CF_B.fill(0),l=CF_L.fill(0),t=A.t,e=A.encre,W=CF_W,H=CF_H,R=cfR,M=cfM,y0=A.cof[0],y1=A.cof[1],cx=A.cof[2],LH=y1-y0,lw=W-2*cx,feu=o.feu,p=o.p||0,lc=o.lc||'#ffc72a';
  const rs='#8a1024',f1=feu?'#ff2a3d':'#c01c34',f2=feu?'#ffb0a8':'#e8485a';
  M(b,A.roue[0],54,A.roue[1],7,'#17141f');M(b,A.roue[0]+1,54,1,6,'#3b3648');M(b,A.roue[0]+3,55,1,6,'#2a2636');
  cfBloc(b,A.cab[0],A.cab[1],function(u){return A.cab[2]+(A.cab[3]-A.cab[2])*u;},t);
  for(let y=A.vit[0];y<A.vit[1];y++){const u=(y-A.vit[0])/(A.vit[1]-A.vit[0]),x=Math.round(A.vit[2]+(A.vit[3]-A.vit[2])*u),d=Math.round((1-u)*5);R(b,x,y,W-2*x,1,u<.35?'#33506b':'#1a2b40');R(b,x+4+d,y,3,1,'#7fb4cf');R(b,x+9+d,y,1,1,'#7fb4cf');}
  cfBloc(b,A.corps[0],A.corps[1],function(u){return A.corps[2]+(u<.12?2:u>.85?1:0);},t);
  if(k===0){M(b,11,40,4,8,e);R(b,12,41,2,3,f1);R(b,12,41,1,1,f2);R(b,12,45,2,2,'#e59a2a');R(b,46,41,2,3,feu?'#ff2a3d':'#5a2030');R(b,46,45,2,2,'#cfc7b0');R(b,46,41,1,1,'#cfc7b0'); /* un feu cassé */
    R(b,7,51,46,4,'#8d8896');R(b,7,51,46,1,'#dcd8e2');R(b,7,54,46,1,'#55505f');R(b,9,49,3,2,'#a2501f');R(b,44,55,5,1,'#a2501f');R(b,40,53,6,2,'#cfc7b0');
    R(b,24,50,12,5,e);R(b,25,51,10,3,'#f3ecd2');R(b,27,52,2,1,e);R(b,30,52,3,1,e);R(b,15,56,4,2,'#6b6675');R(b,15,57,3,1,e);}
  else if(k===1){M(b,6,41,8,6,e);M(b,7,42,7,4,f1);M(b,7,42,7,1,f2);M(b,7,45,7,1,rs);R(b,5,51,50,1,t[0]);R(b,6,53,48,4,'#101a2c');R(b,6,53,48,1,'#0a1120');
    R(b,24,51,12,5,e);R(b,25,52,10,3,'#f3f4f8');R(b,27,53,2,1,e);R(b,30,53,3,1,e);M(b,14,54,6,3,'#c8ccd8');M(b,15,55,4,2,'#05070d');M(b,8,52,3,1,'#e59a2a');}
  else{M(b,2,40,3,3,t[0]);R(b,3,43,54,5,e);R(b,4,44,52,2,f1);R(b,4,44,52,1,f2);M(b,4,46,7,1,rs);M(b,4,49,8,1,t[0]);
    R(b,4,52,52,6,'#0d0716');for(let x=14;x<46;x+=4)R(b,x,54,1,4,'#4b2a78');R(b,4,52,52,1,'#ffc72a');M(b,6,53,5,2,'#2a1748');
    M(b,21,53,4,3,'#ffc72a');M(b,22,54,2,2,e);M(b,26,53,3,3,'#ffc72a');R(b,27,54,1,2,e);R(b,32,54,1,2,e);}
  for(let y=y0;y<y1;y++){const u=(y-y0)/LH;R(l,cx,y,lw,1,y===y0?t[0]:u<.6?t[1]:t[2]);R(l,cx,y,1,1,e);R(l,W-cx-1,y,1,1,e);R(l,cx+1,y,1,1,t[0]);R(l,W-cx-3,y,2,1,t[2]);} /* le couvercle fermé */
  R(l,cx,y1-1,lw,1,e);
  if(k===0){R(l,20,43,20,1,t[3]);R(l,20,44,20,1,t[0]);R(l,34,46,5,3,'#a2501f');R(l,35,46,2,1,'#d0752f');R(l,28,46,4,2,'#55505f');R(l,28,46,4,1,'#dcd8e2');R(l,18,40,5,2,'#cfc7b0');}
  else if(k===1){R(l,cx+1,y0,lw-2,2,t[0]);R(l,cx+1,y0+2,lw-2,1,t[3]);R(l,28,44,4,2,'#e8ecf8');R(l,29,45,2,1,'#6d7488');R(l,cx+3,48,lw-6,1,t[3]);}
  else{R(l,cx,43,lw,5,e);R(l,cx,44,lw,2,f1);R(l,cx,44,lw,1,f2);R(l,28,41,4,2,'#ffc72a');R(l,29,41,2,1,'#fff3c0');R(l,cx+2,49,lw-4,1,t[0]);}
  if(p>0){R(b,cx,y0,lw,LH,'#0b0716');R(b,cx+2,y0+1,lw-4,LH-2,'#1a1030');R(b,cx+2,y1-4,lw-4,3,lc);R(b,cx+5,y1-6,lw-10,2,lc);R(b,cx+3,y1-3,lw-6,1,'#fff8d6');R(b,cx,y1-1,lw,1,e);}
  const c=Math.cos(p*2.35);
  if(c>0){const n=Math.max(1,Math.round(LH*c));for(let r=0;r<n;r++){const s9=y0+Math.min(LH-1,Math.floor(r/n*LH));for(let x=cx;x<W-cx;x++)b[(y0+r)*W+x]=l[s9*W+x];}R(b,cx,y0+n-1,lw,1,e);}
  else{const n=Math.round(-c*LH*1.15),haut=y0-n;for(let r=0;r<n;r++){const y=haut+r;R(b,cx,y,lw,1,r===0?t[0]:r===1?t[2]:t[3]);if(r>2){R(b,cx+3,y,lw-6,1,'#2a2140');M(b,cx+8,y,2,1,t[3]);}}R(b,cx,y0-1,lw,1,e);if(n>4)R(b,cx+5,haut+3,lw-10,1,lc);}
  if(k===2){const d=c>0?Math.round((1-c)*3):Math.round(3-c*LH*1.1),y=35-d;M(b,15,y+3,2,4,e);R(b,6,y,48,3,t[2]);R(b,6,y,48,1,t[0]);M(b,4,y-1,3,6,t[1]);M(b,4,y-1,3,1,'#ffc72a');R(b,7,y+2,46,1,t[3]);} /* l'aileron, vissé au coffre */
  if(cv.width!==W){cv.width=W;cv.height=H;}
  const x9=cv.getContext('2d'),im=cv._im||(cv._im=x9.createImageData(W,H)),px=new Uint32Array(im.data.buffer),en=cfC(e);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const q=j*W+i;px[q]=b[q]||((i>0&&b[q-1])||(i<W-1&&b[q+1])||(j>0&&b[q-W])||(j<H-1&&b[q+W])?en:0);}
  x9.putImageData(im,0,0);}

/* ===== LE GARAGE, le décor : un canvas à demi-taille (gros pixels), peint une fois par ouverture et à chaque changement de taille ===== */
function coffreFond(){
  const m=COFFRE.m,c=COFFRE.fondEl,w=c.width=Math.max(2,Math.ceil(m.W/2)),h=c.height=Math.max(2,Math.ceil(m.H/2)),x=c.getContext('2d');
  const F9=function(a,b,l,k,q){x.fillStyle=q;x.fillRect(a|0,b|0,Math.ceil(l),Math.ceil(k));},sol=Math.round(m.sol/2),pas=m.pas/2,mil=w/2,lp=Math.round(pas*.82),a=Math.round(Math.max(8,m.haut/2+9,sol-m.porte/2));
  F9(0,0,w,h,'#130d29');
  for(let y=0,r=0;y<sol;y+=8,r++){F9(0,y,w,1,'#1f1740');F9(0,y+1,w,1,'#0c081c');for(let i=(r%2)*14;i<w;i+=28)F9(i,y,1,8,'#0f0a21');} /* les briques */
  for(let y=0;y<Math.min(26,sol*.2);y++){x.fillStyle='rgba(7,5,15,'+(.7*(1-y/26)).toFixed(2)+')';x.fillRect(0,y,w,1);} /* le plafond se perd dans le noir */
  const porte=function(m9,n){F9(m9-lp/2-2,a-2,lp+4,sol-a+2,'#9c5200');F9(m9-lp/2-1,a-1,lp+2,sol-a+1,'#ffc72a');F9(m9-lp/2,a,lp,sol-a,'#241a4a');
    for(let y=a+3;y<sol;y+=6){F9(m9-lp/2,y,lp,3,'#2f2360');F9(m9-lp/2,y,lp,1,'#43357f');}
    F9(m9-9,a-10,18,3,'#07050f');F9(m9-7,a-7,14,1,'#fff8d6'); /* la lampe */
    x.fillStyle='rgba(255,226,122,.085)';for(let y=a-6;y<sol+16;y++){const q=7+(y-a+6)*.28;x.fillRect((m9-q)|0,y,(q*2)|0,1);}};
  const nb=Math.max(1,Math.ceil((mil-pas*1.5)/pas)+1);for(let i=-nb;i<=nb;i++)porte(mil+i*pas); /* autant de box que l'écran en montre (iPad, ordinateur, couché) */
  F9(0,sol,w,h-sol,'#1c143a');F9(0,sol,w,2,'#ffc72a');F9(0,sol+2,w,1,'#9c5200');
  for(let y=sol+3,s9=4;y<h;y+=s9,s9*=1.45)F9(0,y,w,1,'#2b2056');
  const nl=Math.ceil(w/32)+3;for(let i=-nl;i<=nl;i++)for(let y=sol+3;y<h;y++)F9(mil+i*(16+(y-sol)*.42),y,1,1,'#2b2056');
  for(let i=-nb;i<=nb;i++)for(let y=0;y<16;y++){const q=pas*.46*Math.sqrt(1-Math.pow((y-8)/8.5,2));x.fillStyle='rgba(255,226,122,.09)';x.fillRect((mil+i*pas-q)|0,sol+4+y,(q*2)|0,1);} /* le rond de lumière */
  /* les pneus et le bidon, contre les piliers, dès qu'il reste de la place sur les côtés */
  const cote=mil-pas*1.5;if(cote>34)for(const s9 of [-1,1]){const X=Math.round(mil+s9*(pas*1.5+Math.min(cote*.5,30))),Y=sol+10;
    if(s9<0)for(let k=0;k<3;k++){F9(X-13,Y-9-k*8,26,8,'#07050f');F9(X-12,Y-8-k*8,24,6,'#2a2636');F9(X-12,Y-8-k*8,24,1,'#4a4460');F9(X-5,Y-6-k*8,10,2,'#130f25');}
    else{F9(X-9,Y-25,18,24,'#07050f');F9(X-8,Y-24,16,22,'#a83a1c');F9(X-8,Y-24,4,22,'#d95a2c');F9(X+5,Y-24,3,22,'#6e1f0c');F9(X-8,Y-17,16,1,'#6e1f0c');F9(X-8,Y-10,16,1,'#6e1f0c');F9(X-8,Y-24,16,1,'#ff9a5c');}}}

/* ===== L'ÉCRAN ===== */
function coffreCalme(){try{return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);}catch(e){return false;}}
function coffreDom(){
  if(COFFRE.el)return COFFRE.el;lotSprites();
  const el=document.createElement('div');el.id='coffreM';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  let r='';for(let i=0;i<3;i++)r+='<div class="cfCar" role="button" tabindex="0"><i class="cfSol"></i><i class="cfRayons"></i><i class="cfLum"></i><div class="cfSec"><canvas width="60" height="64"></canvas><i class="cfGaz"></i><i class="cfGaz g2"></i></div><i class="cfLot lotIco"></i><b class="cfFanion"></b></div>';
  el.innerHTML='<canvas class="cfFond" aria-hidden="true"></canvas><i class="cfOmbre"></i>'
    +'<div class="cfHaut"><div class="cfEns"><b></b></div><div class="cfDit" role="status" aria-live="polite"></div></div>'
    +'<div class="cfRang">'+r+'</div><div class="cfEcran" aria-live="polite"></div>'
    +'<div class="cfPied"><div class="cfPlat"></div><div class="cfTard" role="button" tabindex="0"></div></div>'
    +'<div class="cfBas"><div class="pbtn pb-gold big wide cfOk" role="button" tabindex="0"></div></div>'
    +'<div class="cfInfo" role="button" tabindex="0">?</div><i class="cfCle lotIco lotS5"></i><canvas class="cfPart" aria-hidden="true"></canvas><i class="cfEclair"></i><div class="cfChances" role="dialog"></div>';
  document.body.appendChild(el);const q=function(s9){return el.querySelector(s9);};
  COFFRE.el=el;COFFRE.fondEl=q('.cfFond');COFFRE.dit=q('.cfDit');COFFRE.rang=q('.cfRang');COFFRE.ecran=q('.cfEcran');COFFRE.plat=q('.cfPlat');COFFRE.ok=q('.cfOk');COFFRE.tard=q('.cfTard');COFFRE.cleEl=q('.cfCle');COFFRE.chEl=q('.cfChances');COFFRE.info=q('.cfInfo');COFFRE.partEl=q('.cfPart');COFFRE.eclair=q('.cfEclair');
  COFFRE.V=[].slice.call(el.querySelectorAll('.cfCar')).map(function(d,i){return {i:i,d:d,cv:d.querySelector('canvas'),lot:d.querySelector('.cfLot'),sec:d.querySelector('.cfSec'),fan:d.querySelector('.cfFanion'),k:i,o:{p:0,feu:0,lc:'#ffc72a'}};});
  COFFRE.V.forEach(function(v){v.d.style.setProperty('--i',v.i-1);v.d.addEventListener('click',function(e){e.stopPropagation();coffreChoisit(v.i);});});
  el.addEventListener('click',function(e){e.stopPropagation();});
  el.addEventListener('pointerdown',function(){if(COFFRE.coup)COFFRE.coup();},true); /* un toucher n'importe où avance le coup suivant */
  COFFRE.ok.addEventListener('click',function(e){e.stopPropagation();coffreSuite();});
  COFFRE.tard.addEventListener('click',function(e){e.stopPropagation();coffrePlusTard();});
  COFFRE.info.addEventListener('click',function(e){e.stopPropagation();coffreChances(true);});
  COFFRE.chEl.addEventListener('click',function(e){e.stopPropagation();coffreChances(false);});
  return el;}
function coffreMesure(){ /* tout part de la place que laissent les textes et les boutons (--c la largeur d'une voiture, --bas ses roues, --zp son grossissement une fois choisie) ; le décor se cale dessus */
  const el=COFFRE.el,r=COFFRE.rang;if(!el||!r)return;const W=el.clientWidth,H=el.clientHeight,rw=r.offsetWidth,rh=r.offsetHeight,rt=r.offsetTop,couche=W>H,dpr=window.devicePixelRatio||1;
  let c=Math.min(rw/3.06,rh*(couche?.93:.62)*60/64,300);c=Math.max(48,Math.floor(c*dpr/60)*60/dpr); /* un pixel du dessin = un nombre entier de pixels de l'écran : rien de baveux */
  const hc=c*64/60,bas=Math.round(couche?rh*.03:Math.max(rh*.08,(rh-hc)*.26)),place=couche?H-(H-rt-rh)-10:rh*1.02,zp=Math.max(1.12,Math.min(couche?1.6:2.1,place/(hc*1.02)));
  const s9=el.style;s9.setProperty('--c',c+'px');s9.setProperty('--h',hc+'px');s9.setProperty('--bas',bas+'px');s9.setProperty('--zp',zp.toFixed(3));
  s9.setProperty('--dy',Math.round(Math.max(0,bas-rh*.03)+hc*.06*(1-zp))+'px'); /* choisie, ses roues descendent au ras du bord */
  COFFRE.m={W:W,H:H,haut:couche?rt:0,c:c,h:hc,pas:c*1.04,sol:rt+rh-bas-hc*(couche?.26:.44),porte:hc*(couche?.92:1.5)};
  const pt=COFFRE.partEl;pt.width=Math.ceil(W/2);pt.height=Math.ceil(H/2);coffreFond();}
addEventListener('resize',function(){if(COFFRE.ouvert&&COFFRE.el){coffreMesure();clearTimeout(COFFRE.mesT);COFFRE.mesT=setTimeout(function(){if(COFFRE.ouvert)coffreMesure();},250);}}); /* (une seconde mesure : iOS rend les marges d'encoche un peu après la rotation) */
function coffrePeint(v){coffreDessine(v.cv,v.k,v.o);}
function coffreDit(t,bat){COFFRE.dit.textContent=t?sansAcc(TR(t)):'';COFFRE.dit.classList.toggle('bat',!!bat);}
function coffrePlateau(){const n=SAVE.d.spinJ|0;let h='';if(n>5)h=lotIco(5)+'<b>×'+n+'</b>';else for(let i=0;i<n;i++)h+=lotIco(5);COFFRE.plat.innerHTML=h;COFFRE.plat.classList.toggle('vide',n<=0);COFFRE.plat.setAttribute('aria-label',sansAcc(clesTxt(n)));}
function coffreSon(id,o){if(!SONV2)return null;let h=null;try{h=sfx(id,o);}catch(e){}if(h&&h.stop)COFFRE.sons.push(h);return h;}
function coffreApres(ms,f){ /* une étape du déroulé : elle ne part que si l'écran est encore ouvert ET sur le même coffre ; une erreur mène au bouton de sortie, jamais à un écran bloqué */
  const T=COFFRE.tour;return setTimeout(function(){if(T!==COFFRE.tour||!COFFRE.ouvert)return;try{f();}catch(e){console.warn('coffres',e);coffreFini();}},ms);}
/* L'HORLOGE DE L'ÉCRAN : une seule boucle pour les couvercles, le compteur et les étincelles ; elle s'arrête dès qu'il n'y a plus rien à bouger */
COFFRE.an=[];COFFRE.gr=[];COFFRE.sons=[];
function coffreAnime(D,f,fin){COFFRE.an.push({t0:performance.now(),D:D,f:f,fin:fin,T:COFFRE.tour});coffreBoucle();}
function coffreBoucle(){if(COFFRE.raf)return;let prev=performance.now();
  const pas=function(now){COFFRE.raf=0;const dt=Math.min(.05,Math.max(0,(now-prev)/1000));prev=now;
    if(!COFFRE.ouvert){COFFRE.an.length=0;COFFRE.gr.length=0;return;}
    for(let i=COFFRE.an.length-1;i>=0;i--){const a=COFFRE.an[i];if(a.T!==COFFRE.tour){COFFRE.an.splice(i,1);continue;}
      const u=Math.min(1,Math.max(0,(now-a.t0)/a.D));try{a.f(u);if(u>=1){COFFRE.an.splice(i,1);if(a.fin)a.fin();}}catch(e){COFFRE.an.splice(i,1);console.warn('coffres',e);coffreFini();}}
    coffreEtincelles(dt);
    if(COFFRE.an.length||COFFRE.gr.length)COFFRE.raf=requestAnimationFrame(pas);};
  COFFRE.raf=requestAnimationFrame(pas);}
function coffreEtincelles(dt){const G=COFFRE.gr,cv=COFFRE.partEl;if(!G.length&&!COFFRE.sale)return;const x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);COFFRE.sale=G.length>0;x.imageSmoothingEnabled=false;
  for(let i=G.length-1;i>=0;i--){const g=G[i];g.t+=dt;if(g.t>g.vie||g.y>cv.height+12){G[i]=G[G.length-1];G.pop();continue;}
    g.vy+=g.g*dt;g.vx*=1-1.2*dt;g.x+=g.vx*dt;g.y+=g.vy*dt;x.globalAlpha=Math.min(1,(g.vie-g.t)*4);
    if(g.im!=null){const s9=g.s,f=Math.abs(Math.cos(g.t*g.w));x.drawImage(lotSprites.cv[g.im],g.x-s9*f/2|0,g.y-s9/2|0,Math.max(1,s9*f|0),s9);}
    else{x.fillStyle=g.c;x.fillRect(g.x|0,g.y|0,g.s,g.s);}}
  x.globalAlpha=1;}
function coffreGerbe(p,n,cs,f,im){if(coffreCalme())return;f/=2;for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*2.5,v=f*(.8+Math.random()*1.7);
    COFFRE.gr.push({x:p[0]/2,y:p[1]/2,vx:Math.cos(a)*v,vy:Math.sin(a)*v*1.25,g:f*3.1,t:0,vie:.8+Math.random()*.8,s:im!=null?11:2+(Math.random()*3|0),c:cs[i%cs.length],im:im,w:5+Math.random()*7});}coffreBoucle();}
function coffrePos(e,fx,fy){const a=COFFRE.el.getBoundingClientRect(),b=e.getBoundingClientRect(),z=a.width/(COFFRE.el.offsetWidth||a.width)||1;return [(b.left-a.left+b.width*fx)/z,(b.top-a.top+b.height*fy)/z];}
function coffreSecoue(e,a,d){if(coffreCalme()||!e.animate)return;try{e.animate([{transform:'none'},{transform:'translate('+(-a)+'px,'+(a*.6)+'px)'},{transform:'translate('+a+'px,'+(-a*.8)+'px)'},{transform:'translate('+(-a*.6)+'px,0)'},{transform:'none'}],{duration:d||220,easing:'steps(5,end)'});}catch(e9){}}
function coffreFlash(o){if(coffreCalme())return;try{COFFRE.eclair.animate([{opacity:o},{opacity:0}],{duration:320});}catch(e){}}

function coffreOuvre(){
  coffreDom();COFFRE.ouvert=true;COFFRE.plein=false;COFFRE.total=0;COFFRE.sons.length=0;sonsChauffe(SONS_COFFRE); /* les sons de l'écran sont décodés avant le premier coffre */
  const el=COFFRE.el;el.setAttribute('aria-label',sansAcc(TR('COFFRE SURPRISE')));el.querySelector('.cfEns b').textContent=sansAcc(TR('COFFRE SURPRISE'));COFFRE.tard.textContent=sansAcc(TR('PLUS TARD'));COFFRE.info.setAttribute('aria-label',sansAcc(TR('VOIR LES CHANCES')));
  COFFRE.V.forEach(function(v){v.fan.textContent=sansAcc(TR('TON COFFRE'));v.d.setAttribute('aria-label',sansAcc(TR(['VOITURE GAUCHE','VOITURE DU MILIEU','VOITURE DROITE'][v.i])));});
  el.classList.add('on');coffreChances(false);coffreMesure();coffrePret();
  requestAnimationFrame(function(){if(COFFRE.ouvert)el.classList.add('vu');});clearTimeout(COFFRE.pleinT);COFFRE.pleinT=setTimeout(function(){if(COFFRE.ouvert)COFFRE.plein=true;},420);hap(12);}
function coffrePret(){ /* trois voitures entrent dans le garage, déjà remplies */
  COFFRE.tour++;COFFRE.coup=null;COFFRE.etat='arrive';COFFRE.an.length=0;const R=COFFRE.R=coffreRemplit(),el=COFFRE.el;COFFRE.don=null;
  el.classList.remove('choisi','montre','fini','bilan','libre');COFFRE.ecran.className='cfEcran';COFFRE.ecran.innerHTML='';
  COFFRE.V.forEach(function(v){v.k=R.voitures[v.i];v.o={p:0,feu:1,lc:'#ffc72a'};v.d.className='cfCar k'+v.k;v.d.style.setProperty('--s',0);v.lot.className='cfLot lotIco';coffrePeint(v);});
  COFFRE.cleEl.style.opacity=0;coffrePlateau();coffreDit('CHOISIS TON COFFRE',true);
  const calme=coffreCalme();
  COFFRE.V.forEach(function(v){const t=calme?0:60+v.i*170;void v.d.offsetWidth;
    if(!calme){v.d.style.setProperty('--at',t+'ms');v.d.classList.add('arrive');coffreSon('coffre.arrive',{var:v.k,pan:(v.i-1)*.6,t:t/1000});}
    coffreApres(t+(calme?0:520),function(){v.o.feu=0;coffrePeint(v);hap(7);});});
  coffreApres(calme?60:900,function(){COFFRE.V.forEach(function(v){v.d.classList.remove('arrive');});el.classList.add('libre');COFFRE.etat='libre';});}
function coffreChoisit(i){
  if(!COFFRE.ouvert||COFFRE.etat!=='libre'||COFFRE.chEl.classList.contains('on'))return;
  if((SAVE.d.spinJ|0)<=0){coffreFerme();return;}
  const v=COFFRE.V[i],R=COFFRE.R,el=COFFRE.el;COFFRE.etat='ouvre';COFFRE.elu=v;
  if(COFFRE.force!=null){const f=COFFRE.force;COFFRE.force=null;R.contenu[i]=COFFRE.lots.find(function(l){return l.id===f;})||COFFRE.conso;} /* (banc) */
  /* LA CLÉ PART ET LE LOT EST VERSÉ, d'une seule écriture : la suite ne fait que le raconter */
  R.vues=R.contenu.map(coffreVue);SAVE.d.spinJ=(SAVE.d.spinJ|0)-1;const platAvant=SAVE.d.spinJ;COFFRE.don=coffreDonne(R.contenu[i]);const vue=R.vues[i];
  {const n=SAVE.d.spinJ;SAVE.d.spinJ=platAvant;coffrePlateau();SAVE.d.spinJ=n;} /* la clé gagnée n'apparaît au tableau qu'une fois le coffre ouvert */
  if(COFFRE.don.car>=0)try{carPhoto(COFFRE.don.car,function(u){if(COFFRE.don)COFFRE.don.photo=u;});}catch(e){}
  COFFRE.V.forEach(function(q){const w=R.vues[q.i];q.o.lc=w.lum;q.d.style.setProperty('--lc',w.lum);q.lot.className='cfLot lotIco lotS'+w.ico;});
  el.classList.remove('libre');el.classList.add('choisi');v.d.classList.add('pris','elu');let s9=-1;
  COFFRE.V.forEach(function(q){if(q!==v){q.d.style.setProperty('--s',s9);s9=1;q.d.classList.add('loin');}});coffreDit('');
  coffreSon('coffre.choisit');hap(12);
  /* 1. la clé vole du tableau à la serrure, tourne : CLAC */
  coffreApres(390,function(){const c=COFFRE.cleEl,a=coffrePos(COFFRE.plat,.5,.5),b=coffrePos(v.cv,.5,.74),dx=a[0]-b[0],dy=a[1]-b[1];c.style.left=b[0]+'px';c.style.top=b[1]+'px';coffreSon('coffre.cle');
    const calme=coffreCalme();
    try{if(calme)c.animate([{opacity:0},{opacity:1}],{duration:500});
      else c.animate([{transform:'translate(-50%,-50%) translate('+dx+'px,'+dy+'px) scale(.6)',opacity:1},{transform:'translate(-50%,-50%) translate('+(dx*.4-70)+'px,'+(dy*.3-150)+'px) scale(1.9) rotate(-200deg)',opacity:1,offset:.6},{transform:'translate(-50%,-50%) rotate(-360deg)',opacity:1}],{duration:560,easing:'cubic-bezier(.4,0,.3,1)'});}catch(e){}
    coffreApres(545,function(){coffreSon('coffre.serrure');try{c.animate(calme?[{opacity:1},{opacity:0}]:[{transform:'translate(-50%,-50%)',opacity:1},{transform:'translate(-50%,-50%) scale(.9)',opacity:1,offset:.3},{transform:'translate(-50%,-50%) scale(.9) rotate(90deg)',opacity:1,offset:.75},{transform:'translate(-50%,-50%) scale(.3) rotate(90deg)',opacity:0}],{duration:380,easing:'steps(9,end)'});}catch(e){}
      coffreApres(300,function(){v.o.feu=1;coffrePeint(v);coffreSecoue(v.sec,3);coffreGerbe(b,10,['#fff8d6','#ffc72a'],150);coffreDit('CLAC !');hap(18);
        coffreApres(120,function(){v.o.feu=0;coffrePeint(v);coffreApres(110,function(){v.o.feu=1;coffrePeint(v);coffreForce(v,vue,0);});});});});});}
function coffreForce(v,vue,n){ /* 2. le coffre force : trois coups, la lumière du lot filtre ; un toucher avance le coup */
  if(n===0)COFFRE.tension=coffreSon('coffre.tension');
  coffreDit((PC_CLAVIER?['CLIQUE POUR FORCER','CLIQUE ENCORE','CLIQUE PLUS FORT']:['TAPE POUR FORCER','TAPE ENCORE','TAPE PLUS FORT'])[n],true);
  let fait=false;const T=COFFRE.tour,va=function(){if(fait||T!==COFFRE.tour||!COFFRE.ouvert)return;fait=true;clearTimeout(tm);COFFRE.coup=null;
    v.o.p=[.16,.22,.28][n];coffrePeint(v);coffreSecoue(v.sec,2+n*1.6,240);coffreGerbe(coffrePos(v.cv,.5,.78),6+n*5,['#fff8d6',vue.lum],150+n*70);coffreSon('coffre.force',{var:n});hap([12,20,34][n]);
    coffreApres(110,function(){v.o.p=[.06,.1,.14][n];coffrePeint(v);if(n<2)coffreForce(v,vue,n+1);else coffreApres(190,function(){coffreEclot(v,vue);});});};
  const tm=coffreApres(620,va);coffreApres(90,function(){if(!fait)COFFRE.coup=va;});}
function coffreLeve(v,D,fin){v.d.classList.add('ouvert');coffreAnime(D,function(u){const w=u-1;v.o.p=u>=1?1:Math.min(1.08,.14+.86*(1+2.4*w*w*w+1.4*w*w));coffrePeint(v);},fin);}
const COFFRE_SON={petit:['coffre.sac',0],sac:['coffre.sac',1],gros:['coffre.sac',2],tresor:['coffre.sac',2],coeur:['coffre.coeur',0],boost:['coffre.boost',0],cle:['coffre.encore',0],epique:['coffre.epique',0],conso:['coffre.rien',0]};
function coffreEclot(v,vue){ /* 3. il s'ouvre : la lumière du lot, la gerbe, le lot qui bondit, l'écran du gain */
  const D=COFFRE.don,bon=vue.id!=='conso',gros=vue.ico===2||vue.id==='sac'||vue.id==='epique',p=coffrePos(v.cv,.5,.7);coffreDit('');
  if(COFFRE.tension){try{COFFRE.tension.stop(.06);}catch(e){}COFFRE.tension=null;}
  coffreSon('coffre.eclot',{vol:bon?0:-4});{const s9=COFFRE_SON[vue.id]||COFFRE_SON.conso;coffreSon(s9[0],{var:s9[1],t:.1});}
  coffreFlash(gros?.5:.25);hap(gros?[30,50,60]:bon?[20,40,20]:14);
  coffreGerbe(p,bon?(gros?46:28):12,['#fff8d6',vue.lum,'#ffc72a'],bon?330:170);if(gros)coffreGerbe(p,20,[],360,7);if(vue.id==='coeur')coffreGerbe(p,8,[],300,3);if(vue.id==='cle')coffreGerbe(p,6,[],300,5);
  v.lot.classList.add('sort');if(bon)v.d.classList.add('gain');coffreLeve(v,360);
  coffreApres(260,function(){const C=D.cash,ec=COFFRE.ecran;ec.className='cfEcran '+(bon?'bon':'conso');
    const sous=D.plein?'DÉJÀ PLEIN : EN ARGENT':vue.voiture?'AJOUTÉE À TON GARAGE':(vue.sous2&&!D.direct?vue.sous2:vue.sous)||'';
    ec.innerHTML=lotIco(vue.ico)+'<div><small>'+sansAcc(TR(vue.nm))+'</small>'+(C?'<b>+'+fmtC(0)+'</b>'+(D.plein?'<em>'+sansAcc(TR(sous))+'</em>':''):'<em>'+sansAcc(TR(sous))+'</em>')+'</div>';COFFRE.el.classList.add('montre');coffrePlateau();
    try{window.__mFill();}catch(e){}
    const suite=function(){v.lot.classList.remove('sort');v.lot.classList.add('flotte');
      if(vue.voiture){coffreApres(420,function(){coffreScene(v);});return;}
      if(D.direct&&!D.plein){COFFRE.etat='coeur';clearTimeout(COFFRE.coeurT);COFFRE.coeurT=setTimeout(coffreCoeurVa,1100);return;}
      coffreApres(bon?900:350,function(){coffreBilan(v);});};
    if(C){const b=ec.querySelector('b');let last=0;coffreAnime(gros?1100:600,function(u){b.textContent='+'+fmtC(u<1?C*(1-Math.pow(1-u,3)):C);const n=performance.now();if(u<1&&n-last>70){last=n;coffreSon('coffre.piece');}},suite);}
    else coffreApres(700,suite);});}
function coffreBilan(v){ /* 4. les deux autres montrent ce qu'ils contenaient VRAIMENT */
  const el=COFFRE.el,A=COFFRE.V.filter(function(q){return q!==v;});el.classList.remove('choisi');el.classList.add('bilan');v.d.classList.remove('pris','gain');A.forEach(function(q){q.d.classList.remove('loin');q.d.classList.add('autre');});
  coffreApres(380,function(){coffreDit('DANS LES DEUX AUTRES');coffreSon('coffre.autres');A.forEach(function(q){q.lot.classList.add('sort');coffreLeve(q,380);});
    coffreApres(660,function(){A.forEach(function(q){q.lot.classList.remove('sort');q.lot.classList.add('flotte');});coffreFini();});});}
function coffreFini(){const n=SAVE.d.spinJ|0;COFFRE.coup=null;COFFRE.etat='fini';COFFRE.el.classList.remove('libre','choisi');COFFRE.ok.textContent=sansAcc(TR(n>0?'UN AUTRE COFFRE':'CONTINUER'));COFFRE.el.classList.toggle('encore',n>0);COFFRE.el.classList.add('fini');coffrePlateau();}
function coffreSuite(){if(!COFFRE.ouvert||COFFRE.etat!=='fini')return;uiClic('');hap(8);if((SAVE.d.spinJ|0)>0)coffrePret();else coffreFerme();}
function coffrePlusTard(){ /* les clés restent dans la sauvegarde : l'écran revient à la fin de la prochaine partie */
  if(!COFFRE.ouvert||(COFFRE.etat!=='libre'&&COFFRE.etat!=='fini'))return;uiClic('');hap(8);COFFRE.plusTard=true;coffreFerme();}
function coffreFerme(){if(!COFFRE.el)return;const el=COFFRE.el,ouvert=COFFRE.ouvert;
  if(COFFRE.coeurT){clearTimeout(COFFRE.coeurT);COFFRE.coeurT=setTimeout(coffreCoeurVa,0);} /* un cœur gagné attend : fermer l'écran le sert tout de suite (11/11) */
  COFFRE.sons.forEach(function(h){try{if(h.fin>(AC?AC.currentTime:0)+.1)h.stop(.15);}catch(e){}});COFFRE.sons.length=0;COFFRE.tension=null; /* rien de cet écran ne sonne derrière lui */
  if(ouvert&&SONV2)try{sfx('coffre.ferme');}catch(e){}
  COFFRE.ouvert=false;COFFRE.plein=false;COFFRE.etat='';COFFRE.coup=null;COFFRE.vu0=0;COFFRE.tour++;clearTimeout(COFFRE.pleinT);
  const g=el.querySelector('.cfGrand');if(g)g.remove();coffreChances(false);el.classList.remove('vu');
  setTimeout(function(){if(!COFFRE.ouvert)el.classList.remove('on','libre','choisi','montre','fini','bilan','encore');},420);try{window.__mFill();}catch(e){}} /* le COMPTE de l'écran de fin, derrière, suit les gains */
/* LE CŒUR REPART TOUT DE SUITE (11/11, Sacha : « quand tu gagnes un cœur à la machine tu peux ressusciter direct ») : le bandeau reste un peu plus d'une seconde, puis l'écran se ferme et la caisse
   repart (chanceCoeur → chancePrend). REJOUER, menu ou garage entre-temps l'annulent (chanceCoeurOk) : le bon reste dans la sauvegarde. Banc : outils/banc-chance/coeur.cjs */
function coffreCoeurVa(){clearTimeout(COFFRE.coeurT);COFFRE.coeurT=0;
  if(!chanceCoeurOk()){if(COFFRE.ouvert&&COFFRE.etat==='coeur')coffreFini();return;}
  if(ecranWipe._on||PUBR.on||M2REV.on){COFFRE.coeurT=setTimeout(coffreCoeurVa,150);return;}
  if(COFFRE.ouvert)coffreFerme();chanceCoeur();}
/* LA VOITURE ÉPIQUE : sa scène plein écran (12/12, Sacha : « faut pas que en spammant tu puisses sauter la récompense »). Le bouton n'arrive qu'au bout de 2,4 s ; la voiture est déjà au garage */
function coffreScene(v){
  const D=COFFRE.don,o=document.createElement('div'),calme=coffreCalme();COFFRE.etat='scene';o.className='cfGrand';
  o.innerHTML='<i class="cfGr"></i><div class="cfGc"><b class="cfGt">'+sansAcc(TR('VOITURE ÉPIQUE !'))+'</b><div class="cfGp">'+lotIco(6)+'</div><b class="cfGn">'+sansAcc(TR(CARS[D.car].name))+'</b><small>'+sansAcc(TR('AJOUTÉE À TON GARAGE'))+'</small>'
    +'<div class="pbtn pb-gold big wide cfGo" role="button" tabindex="0">'+sansAcc(TR('CONTINUER'))+'</div></div>';
  COFFRE.el.insertBefore(o,COFFRE.partEl);
  const pose=function(u){if(!u||!o.isConnected)return;const p=o.querySelector('.cfGp'),im=document.createElement('img');im.alt='';im.src=u;p.textContent='';p.appendChild(im);};
  if(D.photo)pose(D.photo);else try{carPhoto(D.car,pose);}catch(e){}
  const mil=function(){return [COFFRE.m.W/2,COFFRE.m.H*.5];};
  if(!calme){coffreFlash(.55);hap([30,60,40,80,60,120,90]);coffreGerbe(mil(),50,['#fff8d6','#ffc72a','#c77dff'],420);coffreGerbe(mil(),18,[],420,7);coffreApres(900,function(){coffreGerbe(mil(),30,['#fff8d6','#ffc72a','#c77dff'],380);});}
  COFFRE.sceneV=v;coffreApres(calme?900:2400,function(){COFFRE.etat='scene-prete';o.classList.add('pret');});
  o.querySelector('.cfGo').addEventListener('click',function(e){e.stopPropagation();coffreSceneFin();});}
function coffreSceneFin(){if(COFFRE.etat!=='scene-prete')return;uiClic('');hap(8);const g=COFFRE.el.querySelector('.cfGrand');if(g)g.remove();COFFRE.etat='bilan';coffreBilan(COFFRE.sceneV);}
function coffreChances(oui){ /* TES CHANCES : écrites depuis la table, donc toujours vraies */
  const c=COFFRE.chEl;if(!c||(!oui&&!c.classList.contains('on')))return;
  if(oui&&(COFFRE.etat==='ouvre'||COFFRE.etat==='coeur'||/^scene/.test(COFFRE.etat)))return; /* pas en plein coffre */
  if(oui){let reste=1,h='<div class="cfCh"><h2>'+sansAcc(TR('TES CHANCES'))+'</h2><p>'+sansAcc(TR('LES MÊMES DANS LES TROIS VOITURES'))+'</p><ul>';
    const li=function(l,p){const w=coffreVue(l),pl=COFFRE_PLEIN_DIT&&coffrePlein(l),t=(Math.round(p*1000)/10)+'';return '<li>'+lotIco(w.ico)+'<span>'+sansAcc(TR(w.nm))+(pl?'<i>'+sansAcc(TR('DÉJÀ PLEIN : EN ARGENT'))+' '+fmtC(COFFRE.pleinCash)+'</i>':w.cash&&!w.voiture?'<i>'+fmtC(w.cash)+'</i>':'')+'</span><b>'+(LANG==='fr'?t.replace('.',',')+' %':t+'%')+'</b></li>';};
    COFFRE.lots.forEach(function(l){reste-=l.p;h+=li(l,l.p);});h+=li(COFFRE.conso,reste)+'</ul><p>'+sansAcc(TR('LES CLÉS SE TROUVENT SUR LA ROUTE, ELLES NE SE VENDENT PAS'))+'</p><div class="cfChX" role="button" tabindex="0">'+sansAcc(TR('FERMER'))+'</div></div>';c.innerHTML=h;}
  try{if(COFFRE.ouvert)uiClic(oui?'':'retour');}catch(e){}c.classList.toggle('on',!!oui);}

/* LE DÉPART BOOSTÉ : appliqué quand une partie DÉMARRE (le guetteur voit passer « fin ou menu » → « en course », hors reprise de seconde chance), après les remises à zéro de
   resetGame — la nitro pleine du palier, le moteur au palier 1 (ses pièces comptées) ET (06/11, Sacha : « départ boosté donne aussi tous les power-up au début ») LES CINQ POUVOIRS d'un coup
   (PWR_ORDRE), chacun pour sa durée pleine — pas de « DOUBLE/TRIPLE POUVOIR » en prime : l'aura ne se gagne pas sans rien faire. */
function coffreDepart(){
  if(!((SAVE.d.spinBoost|0)>0)||SANDBOX||TUTO.on||PARK.on||BALADE)return;
  SAVE.d.spinBoost=(SAVE.d.spinBoost|0)-1;SAVE.mark();
  const T=ENGINE_TIERS[1];if(T){coinsGot=Math.max(coinsGot,T.coins|0);engTier=Math.max(engTier,1);}
  nitroR=Math.max(nitroR,(ENGINE_TIERS[engTier]||ENGINE_TIERS[0]).res||2);
  try{for(const k9 of PWR_ORDRE){const d9=PWR_DEFS[k9];if(d9)pwrSet(k9,Math.max(pwrT(k9),d9.t));}}catch(e){console.warn('depart boosté',e);}
  try{shake=Math.max(shake,.35);flashEcran('rgba(255,215,94,.45)');}catch(e){}try{if(SONV2)sfx('pwr.triple');}catch(e){}
  try{toast(lotIco(4,'mini')+' '+sansAcc(TR('DÉPART BOOSTÉ')),true);}catch(e){}try{if(SONV2)sfx('nitro.pleine');}catch(e){}hap([10,30,20]);}
function coffreBloque(){ /* ce qui retient l'écran ('' : rien) */
  const b=[];if(!started)b.push('started');if(!gameOver)b.push('gameOver');if(SANDBOX)b.push('sandbox');if(garageOn)b.push('garage');if(ecranWipe._on)b.push('wipe');if(chanceAttend())b.push('chanceAttend');
  if(M2REV.on)b.push('m2rev');if(serieWAttend())b.push('serieW');if(!document.querySelector('#mDead.on'))b.push('mDead');return b.join(',');}
setInterval(function(){try{ /* le guetteur : l'écran après l'écran de fin (et l'offre de seconde chance) ; le départ boosté au début d'une partie */
  if(!COFFRE.on)return;
  if(MULTI.on||(typeof RUNX!=='undefined'&&RUNX.multi)){if(COFFRE.ouvert)coffreFerme();return;} /* (16/12, Sacha : « il doit pas y avoir de final spin en mode multijoueur ») MULTI.on n'est vrai que PENDANT la course ; RUNX.multi : la partie qui vient de finir était une course à plusieurs. Ni coffres ni départ boosté à plusieurs */
  const enCourse=started&&!gameOver;
  if(enCourse&&!COFFRE.enCourse){COFFRE.plusTard=false;if(!(typeof CHANCE!=='undefined'&&CHANCE.used))coffreDepart();}COFFRE.enCourse=enCourse;
  if(COFFRE.ouvert){if(!(started&&gameOver)||garageOn)coffreFerme();return;}
  if((SAVE.d.spinJ|0)<=0||COFFRE.plusTard||coffreBloque()){COFFRE.vu0=0;return;}
  if(!COFFRE.vu0){COFFRE.vu0=performance.now();sonsChauffe(SONS_COFFRE);} /* une seconde d'avance : les moteurs qui se garent sont décodés quand l'écran s'ouvre */else if(performance.now()-COFFRE.vu0>1100)coffreOuvre();
}catch(e){}},200);
addEventListener('keydown',function(e){ /* au clavier, l'écran prend la main : flèches ou 1 2 3 pour choisir, ENTRÉE / ESPACE pour ouvrir, ÉCHAP pour plus tard */
  if(!COFFRE.ouvert||e.metaKey||e.ctrlKey||e.altKey)return;const c=e.code,ok=c==='Enter'||c==='Space'||c==='NumpadEnter',n=/^(Digit|Numpad)[123]$/.test(c)?+c.slice(-1)-1:-1,fl=c==='ArrowLeft'?-1:c==='ArrowRight'?1:0;
  if(!ok&&n<0&&!fl&&c!=='Escape')return;e.preventDefault();e.stopPropagation();if(e.repeat)return;const a=document.activeElement;
  if(COFFRE.chEl.classList.contains('on')){coffreChances(false);return;}
  if(c==='Escape'){coffrePlusTard();return;}
  if(COFFRE.coup&&ok){COFFRE.coup();return;}
  if(COFFRE.etat==='scene-prete'&&ok){coffreSceneFin();return;}
  if(ok&&a===COFFRE.info){coffreChances(true);return;}if(ok&&a===COFFRE.tard){coffrePlusTard();return;}
  if(COFFRE.etat==='fini'&&ok){coffreSuite();return;}
  if(COFFRE.etat!=='libre')return;
  let i=COFFRE.V.findIndex(function(v){return v.d===a;});
  if(n>=0){coffreChoisit(n);return;}if(fl){i=i<0?1:(i+fl+3)%3;COFFRE.V[i].d.focus();coffreSon('ui.fleche',{st:(i-1)*2});return;}
  coffreChoisit(i<0?1:i);},true);
window.dbgCle=function(d){const ss=s+(d||70);cleMet(ss,0);return ss;}; /* (banc) une clé posée d mètres devant la caisse */
window.dbgCoffre=function(n,force){if(n!=null){SAVE.d.spinJ=Math.max(0,Math.min(9,n|0));SAVE.mark();}if(force)COFFRE.force=force;
  return {on:COFFRE.on,cles:SAVE.d.spinJ|0,ouvert:COFFRE.ouvert,etat:COFFRE.etat,pose:COFFRE.pose,total:COFFRE.total,force:COFFRE.force,plusTard:COFFRE.plusTard,sons:COFFRE.sons.length,part:COFFRE.gr.length,
    R:COFFRE.R?{voitures:COFFRE.R.voitures.slice(),contenu:COFFRE.R.contenu.map(function(l){return l.id;})}:null,don:COFFRE.don?{lot:COFFRE.don.lot.id,cash:COFFRE.don.cash,car:COFFRE.don.car,plein:COFFRE.don.plein,direct:COFFRE.don.direct}:null,
    bons:{chanceG:SAVE.d.chanceG|0,spinBoost:SAVE.d.spinBoost|0},surPiste:pickups.filter(function(p){return p.cle&&!p.taken&&p.face===1;}).length,bloque:coffreBloque()};};
window.dbgCoffre.tirages=function(n){ /* (banc) n remplissages par la VRAIE fonction du jeu : le compte de chaque lot par place, par voiture, et les paires de deux coffres voisins */
  const ids=COFFRE.lots.map(function(l){return l.id;}).concat('conso'),z=function(){return ids.map(function(){return 0;});},P=[z(),z(),z()],V=[z(),z(),z()],J=ids.map(z),O={},ix={};ids.forEach(function(d,i){ix[d]=i;});
  for(let q=0;q<n;q++){const R=coffreRemplit(),a=R.contenu.map(function(l){return ix[l.id];});O[R.voitures.join('')]=(O[R.voitures.join('')]|0)+1;for(let i=0;i<3;i++){P[i][a[i]]++;V[R.voitures[i]][a[i]]++;}J[a[0]][a[1]]++;}
  return {n:n,ids:ids,p:COFFRE.lots.map(function(l){return l.p;}).concat(1-COFFRE.lots.reduce(function(s9,l){return s9+l.p;},0)),parPlace:P,parVoiture:V,paires:J,ordres:O};};
