/* ===== LE BANC DES CHOCS (2026-12-12, session des chocs — passation DA, questions 19 à 22 : « fais d'abord un banc à deux voitures pour sentir la force ») =====
   `?banc=chocs` SEULEMENT (sans ce paramètre, ce morceau ne fait rien : ni le solo ni le multijoueur ne changent). Lancer : serveur-multi/BANC-CHOCS.cmd.
   Dans une salle SURVIVANT, cette page fait entrer un 2e joueur, LE SPARRING : une vraie prise vers le vrai serveur, tenue par cette page. Il roule sur la même
   piste, à ta hauteur, et vient te mettre des coups d'épaule (de côté, et de temps en temps par derrière). Il est montré comme un adversaire réel (prolongé,
   lissé), les chocs passent par l'arbitrage du serveur, et lui aussi est poussé : on peut le jeter dans le vide.
   LE PANNEAU (en haut à gauche) règle en direct : la FORCE (douce 1 m · moyenne 2,5 m · forte 5 m), QUI GAGNE (la plus rapide · égalité), le RÉSEAU simulé
   (0 · 70 · 140 ms entre le sparring et toi : 141 ms = la médiane mesurée par le tunnel le 12/12), le SPARRING (ATTAQUE : coups d'épaule, et un cycle sur
   trois il charge par derrière NITRO allumée = un COUP DE BÉLIER sur toi · CIBLE : il roule 11 m devant toi, dans ta ligne : tiens la nitro 1 s et rentre-lui
   dedans pour l'éjecter), et L'AFFICHAGE des autres (au présent · 120 ms en retard, l'ancien) pour voir ce que M22 a changé. */
(function(){
if(!/[?&]banc=chocs/.test(location.search)||typeof MULTI!=='object'||!MULTI||!MULTI.C)return;
const C=MULTI.C;
const SP=MULTI.banc={pilote:/[?&]pilote=1/.test(location.search),ws:null,id:null,t0:0,mort:false,s:0,ds:0,lat:0,pousse:0,v:0,envoiA:0,LAT:0,attaque:true,cycle:0,chocs:0,F:null,q:null,m4:null};
const heure=function(){ return MULTI.heure(); };
SP.dire=function(o){ const w=SP.ws; if(!w)return; const x=JSON.stringify(o); const f=function(){ if(w.readyState===1)w.send(x); }; if(SP.LAT>0)setTimeout(f,SP.LAT); else f(); };
SP.ouvrir=function(code){
  if(SP.ws)return;
  const w=new WebSocket(MULTI.url||MULTI.adresse()); SP.ws=w;
  w.onopen=function(){ w.send(JSON.stringify({t:'rejoindre',code:code,pseudo:'SPARRING',voiture:SP.voiture(),v:MULTI.PROTO})); };
  w.onmessage=function(ev){ let m; try{ m=JSON.parse(ev.data); }catch(e){ return; } if(SP.LAT>0)setTimeout(function(){ SP.recu(m); },SP.LAT); else SP.recu(m); };
  w.onclose=function(){ if(SP.ws===w){ SP.ws=null; SP.id=null; } };
};
/* une voiture d'une autre couleur que la tienne, pour le reconnaître (les adversaires sont encore des formes simples de leur couleur) */
SP.voiture=function(){ const c0=(CARS[equippedCar()]||{}).color|0,d=function(a,b){ return Math.abs((a>>16&255)-(b>>16&255))+Math.abs((a>>8&255)-(b>>8&255))+Math.abs((a&255)-(b&255)); };
  let best=0,bd=-1; for(let i=0;i<CARS.length;i++){ const f=CARS[i]; if(!f||f.retire||f.color==null)continue; const x=d(f.color|0,c0); if(x>bd){ bd=x; best=i; } } return best; };
SP.fermer=function(){ const w=SP.ws; SP.ws=null; SP.id=null; if(w)try{ w.send(JSON.stringify({t:'quitter'})); w.close(); }catch(e){} };
SP.recu=function(m){
  if(m.t==='bienvenue'){ SP.id=m.id; SP.dire({t:'pret',v:true}); }
  else if(m.t==='salle'&&m.phase==='attente'){ const j=m.joueurs.find(function(x){ return x.id===SP.id; }); if(j&&!j.pret)SP.dire({t:'pret',v:true}); } /* revenu en salle après une course : de nouveau prêt */
  else if(m.t==='depart'){ SP.journal.length=0; SP.t0=0; SP.mort=false; SP.ds=0; SP.lat=0; SP.pousse=0; SP.cycle=0; SP.chocs=0; SP.hop=0; SP.hopV=0; SP.vl=0; SP.glisse=0; SP.nitro=0; SP.vRef=0; SP.dire({t:'charge'}); }
  else if(m.t==='feu')SP.t0=m.t0;
  else if(m.t==='choc'&&SP.id){
    /* le sparring est poussé à son tour, avec la même règle que le joueur (multi-chocs.js, C.recu) */
    let signe; if(m.a===SP.id)signe=-m.cote; else if(m.b===SP.id)signe=m.cote; else return;
    const vMoi=vKmh()/3.6,part=C.GAGNE?1+.6*Math.max(-1,Math.min(1,(vMoi-SP.v)/C.DV)):1;
    const lgSp=m.a===SP.id?m.long:-m.long; /* > 0 : je (le sparring) suis derrière */
    if(m.belier&&lgSp<-1.5){ /* le sparring prend un BÉLIER : éjecté, il décolle et part en glisse vers l'extérieur (la même règle que C.recu) */
      SP.pousse+=signe*C.BELIER_FORCE*C.AMORTI; SP.hopV=C.BELIER_SAUT; SP.vl=signe*SP.v*Math.sin(C.BELIER_CAP); SP.glisse=C.BELIER_GLISSE; SP.ds+=1.5; SP.note='BÉLIER ! le sparring est éjecté';
      if(SP.vRef>0)SP.vRef+=Math.min(C.BELIER_ELAN_MAX,Math.max(0,C.BELIER_TRANSFERT*(vMoi-SP.v))); /* propulsé : il prend de l'élan (comme toi en victime) */
    }else{ SP.pousse+=signe*C.FORCE*part*C.AMORTI; SP.hopV=Math.max(SP.hopV||0,C.REBOND); }
    SP.chocs++; SP.pause=heure()+(m.belier?1800:900);
  }
};
/* la place du sparring à chaque image : à ta hauteur (ds), à une place en travers visée, plus la poussée reçue */
SP.image=function(){
  const n=performance.now(),dt=Math.min(.05,Math.max(0,(n-(SP._imgA||n))/1000)); SP._imgA=n;
  if(!MULTI.on||!SP.id||!SP.t0||SP.mort)return;
  const t=heure(); if(t<SP.t0||MULTI._retenue)return;
  const tc=(t-SP.t0)/1000,RH=ROAD_HALF;
  /* &pilote=1 (pour les essais sans volant) : ta caisse est tenue droite, au milieu de la route */
  if(SP.pilote&&mode==='drive'){ psi=0; yawR=0; if(!C.pousse)lat+=Math.max(-.08,Math.min(.08,-lat*.05)); }
  let cible,dsC=0;
  if(SP.attaque){
    /* un cycle de 7 s : 3 s à côté, 1,2 s de coup d'épaule, puis il s'écarte ; un cycle sur trois, il arrive PAR DERRIÈRE dans ta ligne */
    const k=Math.floor(tc/7),u=tc-k*7,cote=(k%2)?-1:1,derriere=k%3===2;
    if(derriere){ cible=lat; dsC=u<1?-16:Math.min(4,-16+(u-1)*7); if(u>4.5)cible=lat+cote*5; }
    else{ cible=lat+cote*(u>=3&&u<4.2?0.6:4.5); dsC=0; }
  }else{ cible=lat+Math.sin(tc*.7)*1.2; dsC=11; } /* CIBLE : il roule 11 m devant toi, dans ta ligne (à toi de le taper : avec la nitro tenue 1 s, c'est un bélier) */
  { const k=Math.floor(tc/7),u=tc-k*7; SP.nitro=(SP.attaque&&k%3===2&&u>=1&&u<4.5)?(SP.nitro>0?SP.nitro+dt:1.2):0; } /* il charge par derrière NITRO allumée, déjà tenue depuis 1,2 s : il arrive en bélier */
  if(SP.pause&&t<SP.pause)cible=SP.lat; /* juste après un choc, il se laisse pousser */
  const vLat=8,vMoi=vKmh()/3.6;
  let ddS;
  if(SP.attaque)ddS=Math.max(-8,Math.min(8,(dsC-SP.ds)*2));
  else{ /* CIBLE : il a SA vitesse (ta vitesse de croisière, lissée sur 3 s, qu'il ne suit pas quand tu tiens la nitro) : la nitro te fait gagner sur lui */
    if(!(SP.vRef>0))SP.vRef=vMoi; if(!nitroOn)SP.vRef+=(vMoi-SP.vRef)*(1-Math.exp(-dt/3));
    ddS=SP.vRef-vMoi+(nitroOn?0:Math.max(-3,Math.min(3,(dsC-SP.ds)*.5)));
  }
  SP.ds+=ddS*dt;
  SP.lat+=Math.max(-vLat*dt,Math.min(vLat*dt,cible-SP.lat))+SP.pousse*dt+(SP.vl||0)*dt;
  if(SP.glisse>0)SP.glisse-=dt; else SP.vl=(SP.vl||0)*Math.exp(-dt*4);
  if(SP.hopV||SP.hop>0){ SP.hop=(SP.hop||0)+SP.hopV*dt; SP.hopV-=26*dt; if(SP.hop<=0){ SP.hop=0; SP.hopV=0; } }
  SP.pousse*=Math.exp(-dt*C.AMORTI); if(Math.abs(SP.pousse)<.05)SP.pousse=0;
  if(SP.pousse===0&&!(SP.glisse>0)&&Math.abs(SP.vl||0)<.5&&Math.abs(SP.lat)>RH-1&&Math.abs(cible)<Math.abs(SP.lat))SP.lat=Math.sign(SP.lat)*(RH-1); /* il ne sort pas tout seul de la route */
  SP.v=vMoi+ddS;
  if(Math.abs(SP.lat)>RH+1){ SP.mort=true; SP.dire({t:'mort',cause:'dans le vide'}); SP.note='LE SPARRING EST TOMBÉ DANS LE VIDE'; return; }
  if(t-SP.envoiA<1000/MULTI.HZ-8)return;
  SP.envoiA=t;
  if(!SP.F){ SP.F={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()}; SP.q=new THREE.Quaternion(); SP.m4=new THREE.Matrix4(); SP.x=new THREE.Vector3(); }
  const F=SP.F,sS=s+SP.ds; frameAt(sS,F); if(side<0){ F.n.multiplyScalar(-1); F.b.multiplyScalar(-1); }
  const p=SP.x.copy(F.p).addScaledVector(F.b,SP.lat).addScaledVector(F.n,(side<0?THICK:0)+(SP.hop||0));
  SP.m4.makeBasis(new THREE.Vector3().crossVectors(F.n,F.t).normalize(),F.n,F.t); SP.q.setFromRotationMatrix(SP.m4);
  const k=function(v,d){ return Math.round(v*d)/d; },z=runStats.zones|0;
  SP.dire({t:'etat',ts:Math.round(t),e:[z,k(MULTI._base+Math.max(0,sS),10),k(p.x,100),k(p.y,100),k(p.z,100),k(SP.q.x,1000),k(SP.q.y,1000),k(SP.q.z,1000),k(SP.q.w,1000),k(SP.v,10),0,k(SP.nitro||0,10)]});
};

/* &diag=1 : où est sa caisse dans la scène (pour comprendre une caisse qu'on ne voit pas) */
SP.diag=/[?&]diag=1/.test(location.search)?function(A){ const M=A.maille; if(!M)return '<br>maille : aucune'; let r=M,dans=false; while(r){ if(r===scene){ dans=true; break; } r=r.parent; }
  const w=new THREE.Vector3(); M.getWorldPosition(w); const c=w.clone().project(camera);
  return '<br>maille : '+(dans?'dans la scène':'HORS scène')+' · visible '+M.visible+' · enfants '+M.children.length+' · écran '+c.x.toFixed(2)+','+c.y.toFixed(2)+','+c.z.toFixed(3)+' · caméra à '+w.distanceTo(camera.position).toFixed(1)+' m'; }:null;
/* LE PANNEAU */
const R={force:[['DOUCE',1],['MOYENNE',2.5],['FORTE',5]],gagne:[['LA PLUS RAPIDE',1],['ÉGALITÉ',0]],reseau:[['0 ms',0],['70 ms',70],['140 ms',140]],
         sparring:[['ATTAQUE',true],['CIBLE',false]],affichage:[['AU PRÉSENT',true],['120 ms EN RETARD',false]]};
const lire={force:function(){ return C.FORCE; },gagne:function(){ return C.GAGNE; },reseau:function(){ return SP.LAT; },sparring:function(){ return SP.attaque; },affichage:function(){ return MULTI.PRESENT; }};
const poser={force:function(v){ C.FORCE=v; },gagne:function(v){ C.GAGNE=v; },reseau:function(v){ SP.LAT=v; },sparring:function(v){ SP.attaque=v; },affichage:function(v){ MULTI.PRESENT=v; }};
let P=null,Pinfo=null;
SP.panneau=function(){
  if(P)return;
  P=document.createElement('div'); P.id='bancChocs';
  P.style.cssText='position:fixed;left:8px;top:8px;z-index:99999;background:rgba(10,4,24,.82);color:#fff;font:12px/1.35 monospace;padding:8px 10px;border-radius:8px;max-width:330px;pointer-events:auto';
  let h='<b>BANC DES CHOCS</b><br>';
  for(const k in R){ h+='<div style="margin-top:4px">'+k.toUpperCase()+' : '; R[k].forEach(function(o,i){ h+='<button data-k="'+k+'" data-i="'+i+'" style="font:11px monospace;margin:1px;padding:2px 5px;border-radius:4px;border:1px solid #888;cursor:pointer">'+o[0]+'</button>'; }); h+='</div>'; }
  h+='<div id="bancInfo" style="margin-top:6px;color:#ffd84a"></div>';
  P.innerHTML=h; document.body.appendChild(P); Pinfo=P.querySelector('#bancInfo');
  P.addEventListener('pointerdown',function(ev){ ev.stopPropagation(); });
  P.addEventListener('click',function(ev){ const b=ev.target.closest('button'); if(!b)return; ev.stopPropagation(); poser[b.dataset.k](R[b.dataset.k][+b.dataset.i][1]); SP.maj(); b.blur(); });
  SP.maj();
};
SP.maj=function(){
  if(!P)return;
  P.querySelectorAll('button').forEach(function(b){ const on=R[b.dataset.k][+b.dataset.i][1]===lire[b.dataset.k](); b.style.background=on?'#ffd84a':'#222'; b.style.color=on?'#000':'#ddd'; });
  const d=C.dernier;
  if(Pinfo)Pinfo.innerHTML=(SP.id?'sparring : '+(SP.mort?'éliminé':'en piste'):'sparring : en attente d\'une salle')+' · chocs subis '+C.recus+' · donnés au sparring '+SP.chocs+
    (function(){ const A=SP.id&&MULTI.autres[SP.id]; if(!A||!A.aff)return ''; const p=carGroup.position; if(!SP.Fm)SP.Fm={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()}; const F=SP.Fm; frameAt(s,F); if(side<0)F.b.multiplyScalar(-1);
      const dx=A.aff[0]-p.x,dy=A.aff[1]-p.y,dz=A.aff[2]-p.z,lg=dx*F.t.x+dy*F.t.y+dz*F.t.z,tr=dx*F.b.x+dy*F.b.y+dz*F.b.z;
      return '<br>sparring '+(A.vu?'montré':'caché')+' : '+(lg>=0?'devant ':'derrière ')+Math.abs(lg).toFixed(1)+' m, '+(tr>=0?'à gauche ':'à droite ')+Math.abs(tr).toFixed(1)+' m'+(SP.diag?SP.diag(A):''); })()+
    (d?'<br>dernier : '+({belier:'BÉLIER',arriere:'par l\'arrière',epaule:'épaule'}[d.genre]||d.genre)+(d.role==='frappe'?' (tu frappes)':d.role==='frappee'?' (tu es frappé)':'')+', poussé de '+d.force.toFixed(1)+' m':'')+(SP.note?'<br>'+SP.note:'')+(SP.journal.length?'<br><span style="color:#9fe">'+SP.journal.join('<br>')+'</span>':'');
};

/* branché sur le cœur et les chocs sans les modifier */
const recu0=MULTI.recu,image0=MULTI.image,quitter0=MULTI.quitter,recuC=C.recu,coupC=C.coup;
SP.journal=[];
C.recu=function(m){ const d0=C.dernier; recuC(m); const d=C.dernier; if(d&&d!==d0){ SP.journal.unshift((SP.t0?((heure()-SP.t0)/1000).toFixed(1)+' s ':'')+({belier:'BÉLIER',arriere:'arrière',epaule:'épaule'}[d.genre]||d.genre)+' '+d.role+' · long '+d.long.toFixed(1)+' · écart '+(d.dv>0?'+':'')+d.dv.toFixed(0)+' m/s · ta nitro '+(nitroOn?nitroHeldT.toFixed(1):'0')+' s'); SP.journal.length=Math.min(SP.journal.length,4); } };
C.coup=function(A){ coupC.apply(C,arguments); if(A.coup)A.coup.D+=2*SP.LAT/1000; }; /* le sparring est loin d'un aller-retour réseau simulé de plus */
MULTI.recu=function(m){
  const r=recu0(m);
  try{
    /* je suis l'hôte d'une salle en attente : le sparring entre */
    if((m.t==='bienvenue'||m.t==='salle')&&MULTI.moi&&MULTI.salle&&MULTI.salle.phase==='attente'&&MULTI.salle.hote===MULTI.moi.id&&!SP.ws)SP.ouvrir(MULTI.salle.code);
    if(m.t==='depart'){ SP.note=''; SP.panneau(); }
  }catch(e){ console.warn('banc',e); }
  return r;
};
MULTI.image=function(nr){ image0(nr); try{ SP.image(); if(P&&(SP._majA=(SP._majA|0)+1)%15===0)SP.maj(); }catch(e){ console.warn('banc image',e); } };
MULTI.quitter=function(){ SP.fermer(); return quitter0.apply(this,arguments); };
window.dbgBanc=function(){ return {id:SP.id,lien:SP.ws?SP.ws.readyState:-1,t0:SP.t0,ds:Math.round(SP.ds*10)/10,lat:Math.round(SP.lat*10)/10,pousse:Math.round(SP.pousse*10)/10,mort:SP.mort,chocs:SP.chocs,LAT:SP.LAT,force:C.FORCE,gagne:C.GAGNE,present:MULTI.PRESENT}; };
})();
