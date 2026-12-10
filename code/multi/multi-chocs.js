/* ===== LE MULTIJOUEUR, LES CHOCS ENTRE VOITURES (2026-12-10, jalon 5 — Sacha : « vraies collisions ») — COUPÉS PAR DÉFAUT =====
   C'est le SERVEUR qui dit si une salle a des chocs (REGLAGES.chocs, donné dans « depart »). Sans lui rien ici ne tourne : les caisses se traversent.

   QUI VOIT LE CHOC. Les autres sont montrés ~120 ms en retard (MULTI.RETARD). Comparer MA caisse de maintenant à LEUR caisse du passé donnerait
   un choc à l'un et pas à l'autre (à 200 km/h, 120 ms = 7 m). Chacun compare donc sa caisse d'IL Y A UN INSTANT à celle des autres AU MÊME INSTANT :
   les deux joueurs jugent la même scène. Deux caisses dans la même boîte, au sol → « choc » dit au serveur.
   QUI DÉCIDE. Le serveur : les deux en vie, sur la même piste, proches, et UN SEUL choc par paire et par contact. Il renvoie « choc » aux deux.
   CE QU'IL FAIT. Chacun est poussé de son côté, en travers de la route (la suite est celle du jeu : un bord sans mur, c'est la chute) ; celle de
   derrière perd de la vitesse, celle de devant en prend un peu. Un bot rejoué ne dévie pas (sa course est enregistrée) : seul le joueur est poussé.
   UNE PAIRE NE SE TOUCHE QU'APRÈS S'ÊTRE ÉCARTÉE : au départ tout le monde est au même endroit, et après un choc on ne re-choque pas sur place.

   Ce qui reste à décider avec Léo (passation DA) : la force, le son, l'image du choc ; le départ en grille ; montrer les autres « au présent »
   (aujourd'hui on les VOIT un peu en arrière de l'endroit où le choc est jugé). window.dbgChocs() rend l'état. */
(function(){
if(typeof MULTI!=='object'||!MULTI||!MULTI.recu)return;
const C=MULTI.C={
  on:false,                 /* cette course a des chocs (dit par le serveur au départ) */
  LONG:4.2,LARG:1.9,HAUT:1.6, /* la boîte de contact entre deux centres de caisse (m) : en long, en travers, en hauteur */
  MARGE:1,                  /* écartées = hors de la boîte agrandie d'autant (m) */
  POUSSE:5,                 /* la vitesse de travers donnée par un choc (m/s)… */
  AMORTI:5,                 /* …qui s'éteint à ce rythme (1/s) : ~1 m de travers en tout */
  FREIN:.88,ELAN:1.03,      /* la vitesse de celle de derrière, de celle de devant */
  hist:[],paires:{},pousse:0,dits:0,recus:0,dernier:null,_imgA:0,F:null
};
C.remise=function(on){ C.on=!!on; C.hist.length=0; C.paires={}; C.pousse=0; C.dits=0; C.recus=0; C.dernier=null; };
C.paire=function(id){ return C.paires[id]||(C.paires[id]={libre:false,ditA:0}); };

/* à chaque image d'une course : la poussée en cours, puis la recherche d'un contact */
C.image=function(){
  const n=performance.now(),dt=Math.min(.05,Math.max(0,(n-C._imgA)/1000)); C._imgA=n;
  if(!MULTI.on||!C.on)return;
  if(C.pousse){
    if(mode==='drive'&&!paused&&!gameOver)lat+=C.pousse*dt;
    C.pousse*=Math.exp(-dt*C.AMORTI); if(Math.abs(C.pousse)<.05)C.pousse=0;
  }
  if(MULTI._retenue||MULTI._mortDite||paused)return;
  const t=MULTI.heure(),H=C.hist,z=runStats.zones|0;
  H.push({t:t,s:s,lat:lat,sol:mode==='drive',z:z,cote:side<0?-1:1});
  while(H.length>2&&H[1].t<t-600)H.shift();
  /* ma caisse à l'instant où les autres sont montrés */
  const T=t-MULTI.RETARD; let a=null,b=null;
  for(let i=H.length-2;i>=0;i--)if(H[i].t<=T){ a=H[i]; b=H[i+1]; break; }
  if(!a||!a.sol||!b.sol||a.z!==z||b.z!==z)return;
  const u=b.t>a.t?(T-a.t)/(b.t-a.t):0,sT=a.s+(b.s-a.s)*u,lT=a.lat+(b.lat-a.lat)*u;
  if(!C.F)C.F={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()};
  const F=C.F; frameAt(sT,F); if(a.cote<0){ F.n.multiplyScalar(-1); F.b.multiplyScalar(-1); }
  const px=F.p.x+F.b.x*lT,py=F.p.y+F.b.y*lT,pz=F.p.z+F.b.z*lT;
  for(const id in MULTI.autres){
    const A=MULTI.autres[id];
    if(!A.vivant||!A.aff||Math.abs(A.affT-T)>60||!A.tampon.length)continue;
    const e0=A.tampon[0].e; if(e0[0]!==z||e0[10])continue; /* une autre piste, ou en l'air */
    const dx=A.aff[0]-px,dy=A.aff[1]-py,dz=A.aff[2]-pz;
    const lg=dx*F.t.x+dy*F.t.y+dz*F.t.z,tr=dx*F.b.x+dy*F.b.y+dz*F.b.z,ht=dx*F.n.x+dy*F.n.y+dz*F.n.z;
    const P=C.paire(id),al=Math.abs(lg),at=Math.abs(tr);
    if(al>C.LONG+C.MARGE||at>C.LARG+C.MARGE){ P.libre=true; continue; }
    if(P.libre&&al<C.LONG&&at<C.LARG&&Math.abs(ht)<C.HAUT&&t-P.ditA>400){
      P.ditA=t; C.dits++;
      MULTI.dire({t:'choc',avec:id,cote:tr>=0?1:-1,long:Math.round(lg*10)/10});
    }
  }
};

/* le serveur a retenu un choc entre a et b : `cote` = de quel côté b est vu par a (en travers de la route), `long` = b devant a (m) */
C.recu=function(m){
  if(!MULTI.moi||!C.on)return;
  const moi=MULTI.moi.id; let autre,signe,lg;
  if(m.a===moi){ autre=m.b; signe=-m.cote; lg=m.long; }
  else if(m.b===moi){ autre=m.a; signe=m.cote; lg=-m.long; }
  else return;
  C.paire(autre).libre=false; C.recus++;
  C.dernier={avec:autre,signe:signe,long:lg,a:MULTI.heure()};
  if(mode==='drive'&&!gameOver&&!MULTI._mortDite){
    C.pousse=Math.max(-2*C.POUSSE,Math.min(2*C.POUSSE,C.pousse+signe*C.POUSSE));
    if(lg>1.5)vA*=C.FREIN; else if(lg<-1.5)vA*=C.ELAN; /* l'autre est devant moi : je tape, je perds de la vitesse */
    try{ hap(30); }catch(e){}
  }
  MULTI.appel('choc',m);
};

/* branché sur le cœur sans le modifier : les messages et l'image passent d'abord par ici */
const recu0=MULTI.recu,image0=MULTI.image;
MULTI.recu=function(m){
  if(m.t==='choc'){ try{ C.recu(m); }catch(e){ console.warn('MULTI.C.recu',e); } return; }
  if(m.t==='depart')C.remise(m.chocs);
  return recu0(m);
};
MULTI.image=function(){ image0(); try{ C.image(); }catch(e){ console.warn('MULTI.C.image',e); } };
window.dbgChocs=function(){ return {on:C.on,dits:C.dits,recus:C.recus,pousse:Math.round(C.pousse*100)/100,dernier:C.dernier,lat:Math.round(lat*100)/100}; };
})();
