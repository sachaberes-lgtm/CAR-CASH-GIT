/* ===== LE MULTIJOUEUR, LES EMOTES ET LA BOMBE AU-DESSUS DES CAISSES (13/12/2026, pistes SURVIVANT 22/34 et 37 — Sacha : « fais tout ce que tu as trouvé ») =====
   · LES EMOTES : quatre pictos (👋 salut, 😡 grr, 😂 mdr, 🤝 GG). Un petit bouton rond de verre, à droite au milieu de l'écran, les ouvre ; un toucher en envoie un
     (« emote{k} » au serveur, une fois toutes les 2 s au plus) et le referme. Le bouton est là à la présentation de la grille, en course et en spectateur.
     Une emote reçue (« emote{id,k} », les bots en envoient aussi) monte en bulle au-dessus de la caisse de son pilote ; s'il n'est pas à l'écran, elle passe
     dans le fil des annonces. La mienne monte au-dessus de ma caisse.
   · LA BOMBE (piste 37) : le dernier en vie (le moins loin) porte une petite bombe pixel au-dessus de sa caisse, qui bat en rouge dans les 10 dernières secondes
     du couperet. Moi aussi quand c'est moi.
   Tout vit dans #muBulles (sous #multi, à côté des étiquettes de multi-depart.js), redessiné à chaque image par MULTI.image ; inerte hors course.
   ⚠ (13/12 au soir, Sacha : « enlève le truc des emote c'est nul ») les emotes sont RETIRÉES du jeu ; `?emotes=1` les remet pour un essai (la bombe reste toujours). Banc : window.dbgEmote(k,id) montre une bulle, window.dbgEmotes() rend l'état. */
(function(){
if(typeof MULTI!=='object'||!MULTI||!MULTI.recu)return;
const EM=MULTI.EM={
  K:{salut:'\u{1F44B}',grr:'\u{1F621}',mdr:'\u{1F602}',gg:'\u{1F91D}'},
  ORDRE:['salut','grr','mdr','gg'],
  REPOS:2000,              /* ms entre deux emotes envoyées */
  VIE:2600,                /* ms : une bulle reste ce temps */
  on:/[?&]emotes=1\b/.test(location.search), /* (2026-12-13 au soir, Sacha : « enlève le truc des emote c'est nul ») RETIRÉES : plus de bouton ni de bulles, celles des bots sont ignorées (multi-coeur.js) ; ?emotes=1 les remet pour un essai. La bombe reste. */
  bulles:{},envoiA:0,ouvert:false,mes:{envoyes:0,recues:0,fil:0}
};
const v3=new THREE.Vector3(),BOMBE_NETTE=!/[?&]sans=[^&]*bombenette/.test(location.search);
let couche=null,btn=null,choix=null,bombe=null,bombeId=null;
const el=function(id){ return document.getElementById(id); };
const BOMBE='<svg width="15" height="18" viewBox="0 0 5 6" shape-rendering="crispEdges" aria-hidden="true" fill="currentColor"><rect x="3" y="0" width="2" height="1"/><rect x="2" y="1" width="1" height="1"/><rect x="1" y="2" width="3" height="1"/><rect x="0" y="3" width="5" height="2"/><rect x="1" y="5" width="3" height="1"/></svg>';
const creer=function(){
  if(couche)return true;
  const R=el('multi'); if(!R)return false;
  couche=document.createElement('div'); couche.id='muBulles'; R.appendChild(couche);
  bombe=document.createElement('div'); bombe.className='muBombeCar'; bombe.innerHTML=BOMBE; couche.appendChild(bombe);
  if(EM.on){
    btn=document.createElement('button'); btn.type='button'; btn.className='muEmBtn'; btn.setAttribute('aria-label','Emotes'); btn.textContent='\u{1F600}'; R.appendChild(btn);
    choix=document.createElement('div'); choix.className='muEmChoix'; R.appendChild(choix);
    for(const k of EM.ORDRE){ const b=document.createElement('button'); b.type='button'; b.dataset.k=k; b.textContent=EM.K[k]; choix.appendChild(b); }
    const stop=function(e){ e.stopPropagation(); };
    for(const n of [btn,choix])for(const t of ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','click'])n.addEventListener(t,stop,{passive:true});
    btn.addEventListener('click',function(){ EM.ouvre(!EM.ouvert); });
    choix.addEventListener('click',function(e){ const b=e.target&&e.target.closest?e.target.closest('button'):null; if(b&&b.dataset.k){ EM.envoyer(b.dataset.k); EM.ouvre(false); } });
  }
  return true;
};
EM.ouvre=function(v){ EM.ouvert=!!v; if(choix)choix.classList.toggle('on',EM.ouvert); if(btn)btn.classList.toggle('ouvert',EM.ouvert); };
EM.envoyer=function(k){
  if(!EM.on||!EM.K[k]||!MULTI.on)return false;
  const n=Date.now(); if(n-EM.envoiA<EM.REPOS)return false; EM.envoiA=n;
  MULTI.dire({t:'emote',k:k}); EM.mes.envoyes++;
  EM.montrer(MULTI.moi&&MULTI.moi.id,k); return true;
};
/* la caisse d'un pilote à l'écran (moi : la mienne) ; null s'il n'est pas visible */
const caisse=function(id){
  if(MULTI.moi&&id===MULTI.moi.id)return (started&&!gameOver&&mode!=='boom'&&carGroup.visible!==false)?carGroup:null;
  const A=MULTI.autres[id]; return (A&&A.vivant&&A.vu&&A.maille&&A.maille.visible)?A.maille:null;
};
const surEcran=function(o,haut){
  v3.set(0,haut,0).applyQuaternion(o.quaternion).add(o.position);
  const d=camera.position.distanceTo(v3); v3.project(camera);
  if(!(v3.z<1&&Math.abs(v3.x)<1.05&&Math.abs(v3.y)<1.05)||d>220)return null;
  return {x:(v3.x+1)/2*VP.w,y:(1-v3.y)/2*VP.h,d:d}; /* (13/12, OPTIMISATION MULTI 3) la taille gardée (VP, rendu/palier-appareil.js) : lire innerWidth refaisait la mise en page à chaque image */
};
EM.montrer=function(id,k){
  if(!id||!EM.K[k]||!creer())return;
  const o=caisse(id),p=o?surEcran(o,2.7):null;
  if(!p){ /* hors de vue : dans le fil */
    try{ if(MULTI.E&&MULTI.E.annonce&&!(MULTI.moi&&id===MULTI.moi.id)){ MULTI.E.annonce(MULTI.E.nom(id)+' '+EM.K[k],2200,MULTI.E.couleur(id)); EM.mes.fil++; } }catch(e){}
    return;
  }
  let B=EM.bulles[id];
  if(!B){ const d=document.createElement('div'); d.className='muBulle'; couche.appendChild(d); B=EM.bulles[id]={el:d}; }
  B.k=k; B.fin=Date.now()+EM.VIE; B.el.textContent=EM.K[k];
  try{ const c=MULTI.E&&MULTI.E.couleur?MULTI.E.couleur(id):'#fff'; B.el.style.borderColor=c; }catch(e){}
  B.el.classList.remove('on'); void B.el.offsetWidth; B.el.classList.add('on');
};
MULTI.sur.emote=function(m){ if(!m||!EM.K[m.k]||!m.id)return; if(MULTI.moi&&m.id===MULTI.moi.id)return; EM.mes.recues++; EM.montrer(m.id,m.k); };
/* le dernier en vie (le moins loin), comme la colonne de multi-ecrans.js */
const dernier=function(){
  const moi=MULTI.moi&&MULTI.moi.id,E=MULTI.E; let id=null,dm=1e18,n=0;
  for(const k in MULTI.autres){ const A=MULTI.autres[k]; if(!A.vivant||!A.tampon.length)continue; n++; const d=MULTI.distDe(A); if(d<dm){ dm=d; id=k; } }
  if(moi&&E&&!E.mort){ n++; const d=(MULTI._base||0)+(MULTI._sMax||0); if(d<dm){ dm=d; id=moi; } }
  return n>1?id:null;
};
EM.image=function(){
  if(!MULTI.on){ return; }
  if(!creer())return;
  const E=MULTI.E,n=Date.now();
  /* (24/12/2026) MULTI.image passe avant MULTI.D.image : la caméra vient d'être posée mais three ne refait sa matrice qu'au rendu. La bombe se plaçait donc avec la caméra de l'IMAGE D'AVANT
     et traînait derrière la caisse en virage (les pseudos ont eu la même cause le 15/12). Refaite ici. `?sans=bombenette` = avant */
  if(BOMBE_NETTE)camera.updateMatrixWorld();
  /* le bouton : grille, course et spectateur ; jamais sous un panneau ni par-dessus ÉLIMINÉ */
  if(btn){ const vu=!!(E&&(E.ouvert==null||E.ouvert==='muSpect')&&!document.body.classList.contains('muVerdictOn'));
    if(btn._vu!==vu){ btn._vu=vu; btn.classList.toggle('on',vu); if(!vu)EM.ouvre(false); } }
  /* les bulles */
  for(const id in EM.bulles){ const B=EM.bulles[id];
    if(n>B.fin){ if(B.el._vu!==false){ B.el._vu=false; B.el.classList.remove('on'); B.el.style.display='none'; } continue; } /* (13/12, OPTIMISATION MULTI 3) rangée une fois, plus à chaque image */
    const o=caisse(id),p=o?surEcran(o,2.7):null;
    if(!p){ if(B.el._vu!==false){ B.el._vu=false; B.el.style.display='none'; } continue; }
    if(B.el._vu!==true){ B.el._vu=true; B.el.style.display=''; }
    { const x9=Math.round(p.x),y9=Math.round(p.y-30); if(x9!==B.el._x||y9!==B.el._y){ B.el._x=x9; B.el._y=y9; B.el.style.transform='translate('+x9+'px,'+y9+'px) translate(-50%,-100%)'; } } /* (13/12, OPTIMISATION MULTI 3) écrit seulement quand elle bouge */
  }
  /* la bombe (37) */
  const r=E&&E.coupS?E.coupS():null,id=r!=null?dernier():null,o=id?caisse(id):null,p=o?surEcran(o,2.7):null;
  if(p){ if(bombe.style.display==='none')bombe.style.display='';
    { const x9=Math.round(p.x),y9=Math.round(p.y-(EM.bulles[id]&&n<EM.bulles[id].fin?62:26)); if(x9!==bombe._x||y9!==bombe._y){ bombe._x=x9; bombe._y=y9; bombe.style.transform='translate('+x9+'px,'+y9+'px) translate(-50%,-100%)'; } } /* (13/12, OPTIMISATION MULTI 3) écrite seulement quand elle bouge */
    const dg=r<10; if(bombe._dg!==dg){ bombe._dg=dg; bombe.classList.toggle('muDanger',dg); } bombeId=id; }
  else if(bombe.style.display!=='none'){ bombe.style.display='none'; bombeId=null; }
};
EM.vider=function(){
  for(const id in EM.bulles){ try{ EM.bulles[id].el.remove(); }catch(e){} } EM.bulles={};
  if(bombe)bombe.style.display='none'; EM.ouvre(false); if(btn){ btn._vu=false; btn.classList.remove('on'); }
};
const image0=MULTI.image,arret0=MULTI.arreter;
MULTI.image=function(nr){ image0(nr); try{ EM.image(); }catch(e){ console.warn('MULTI.EM.image',e); } };
MULTI.arreter=function(){ try{ EM.vider(); }catch(e){} return arret0.apply(this,arguments); };
window.dbgEmote=function(k,id){ k=EM.K[k]?k:'salut'; if(!id){ const A=Object.values(MULTI.autres).find(function(X){ return X.vu&&X.maille&&X.maille.visible; }); id=A?A.id:(MULTI.moi&&MULTI.moi.id); } EM.montrer(id,k); return id||null; };
window.dbgEmotes=function(){ return {on:EM.on,ouvert:EM.ouvert,bouton:!!(btn&&btn._vu),bulles:Object.keys(EM.bulles).filter(function(id){ return Date.now()<EM.bulles[id].fin; }),bombe:bombeId,
  /* (24/12/2026, banc) px entre la bombe dessinée et la caisse qui la porte, vue par la caméra de CETTE image : 0 ou 1 quand elle est bien accrochée */
  ecart:(function(){ try{ const o=bombeId?caisse(bombeId):null; if(!o||!bombe||bombe.style.display==='none')return null; camera.updateMatrixWorld(); const p=surEcran(o,2.7); if(!p)return null;
    const h=EM.bulles[bombeId]&&Date.now()<EM.bulles[bombeId].fin?62:26; return +Math.hypot(p.x-bombe._x,p.y-h-bombe._y).toFixed(1); }catch(e){ return null; } })(),
  mes:Object.assign({},EM.mes)}; };
})();
