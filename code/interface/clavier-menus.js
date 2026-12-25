/* ===== LES FLÈCHES DANS LES MENUS (2026-12-25, finale · écrans PC) =====
   Sur l'ordinateur, Entrée, Échap et Tab répondaient dans les menus, mais les flèches restaient mortes : ▲ ▼ ◄ ► passent maintenant d'une touche à la touche voisine, à l'accueil, dans le choix SOLO /
   SURVIVANT, les RÉGLAGES, ACHAT, la PAUSE, l'écran de fin et les fenêtres. Entrée presse la touche choisie par le chemin qui existait déjà (mobile-tactile.js, icones-fenetre.js). Rien n'est choisi
   d'avance : la première flèche se pose sur la touche principale (JOUER, SOLO, REPRENDRE, REJOUER). S'il n'y a plus de touche dans ce sens, ▲ ▼ font défiler la page. ◄ ► restent au curseur de volume
   quand il est choisi, et au changement de caisse dans le garage et la boutique. Le tactile et l'app n'écoutent rien. `?sans=pcfleches` = avant. Console : dbgFleches() = l'écran lu, ses touches, celle choisie. */
const FLECH={sel:'button,[role="button"],[role="tab"],input[type="range"],[tabindex="0"]',pas:90};
/* l'écran qui a la main, du plus haut au plus bas : [racine, touche de départ, ce qui défile] ; null = les flèches gardent leur sens d'avant (course, garage, boutique, plaque, coffres) */
function flechZone(){const q=function(s){return document.querySelector(s);};
  if(ecranWipe._on||window.__introCouvre||q('#splash,#coffreM.on,#confFen')||PLQ.on||PLQ.prof)return null;
  let e=q('#modale.on:not(.sortant)');if(e)return [e,'.modB .pbtn',e];
  e=q('#multi #muChoix');if(e&&e.getClientRects().length)return [e,'#muSolo',null];
  if([...document.querySelectorAll('#multi .muP')].some(function(p){return p.getClientRects().length;}))return null; /* les autres panneaux du SURVIVANT ont leur clavier */
  e=q('#tPanel.open:not(.sortant)');if(e&&!window.__setPause)return [e,'.tp.go',e];
  if(started&&!gameOver&&!window.__setPause)return null;
  const g=document.getElementById('garage');
  if(garageOn&&g.classList.contains('missions'))return [null,'',q('#gmListe .mcPan')||q('#gmListe')];
  if(garageOn&&!document.body.classList.contains('garMenuH'))return null;
  if(getComputedStyle(overlay).display==='none')return null;
  e=q('.mscr.on');return e?[e,{mHome:'[data-m="play"]',mDead:'[data-m="replay"]'}[e.id]||'',overlay]:null;}
function flechTouches(r){return [...r.querySelectorAll(FLECH.sel)].filter(function(e){if(e.disabled||e.tabIndex<0&&!e.matches('button'))return false;const b=e.getBoundingClientRect();
  return b.width>8&&b.height>8&&getComputedStyle(e).visibility!=='hidden'&&!e.parentNode.closest('button,[role="button"]');});}
/* la voisine dans ce sens : la plus proche, l'écart de travers compté deux fois et demie (on reste dans sa ligne ou dans sa colonne) */
function flechVoisine(L,de,dx,dy){const a=de.getBoundingClientRect();let m=null,best=1e9;
  for(const e of L){if(e===de)continue;const b=e.getBoundingClientRect(),cx=(b.left+b.right-a.left-a.right)/2,cy=(b.top+b.bottom-a.top-a.bottom)/2,av=dx?cx*dx:cy*dy;
    const tra=dx?Math.max(0,Math.max(a.top,b.top)-Math.min(a.bottom,b.bottom)):Math.max(0,Math.max(a.left,b.left)-Math.min(a.right,b.right));
    if(av<6||dx&&(dx>0?b.right<=a.right:b.left>=a.left)||dy&&(dy>0?b.bottom<=a.bottom:b.top>=a.top))continue;
    const s=av+2.5*tra+.2*Math.abs(dx?cy:cx);if(s<best){best=s;m=e;}}
  return m;}
if(PC_CLAVIER&&!document.documentElement.classList.contains('sans-pcfleches'))addEventListener('keydown',function(e){
  const d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.code];if(!d||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  const t=document.activeElement;if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&(t.type!=='range'||d[0]))return;
  let z=null;try{z=flechZone();}catch(x){}if(!z)return;
  const defile=function(){if(z[2]&&d[1])z[2].scrollBy({top:d[1]*FLECH.pas,behavior:'smooth'});};
  if(!z[0]){if(!d[1])return;e.preventDefault();e.stopPropagation();defile();return;}
  e.preventDefault();e.stopPropagation(); /* (pas stopImmediate : le réveil de la veille et le guichet de la puce écoutent les touches au même endroit) */
  const L=flechTouches(z[0]);if(!L.length){defile();return;}
  const n=L.indexOf(t)<0?(z[1]&&L.find(function(x){return x.matches(z[1]);})||L[0]):flechVoisine(L,t,d[0],d[1]);
  if(n){n.focus({preventScroll:true});try{n.scrollIntoView({block:'nearest',behavior:'smooth'});}catch(x){}}else defile();
},true);
window.dbgFleches=function(){const z=flechZone(),a=document.activeElement,nom=function(e){return e?(e.id||e.dataset.m||e.dataset.a||(e.textContent||'').trim().slice(0,16)):'';};
  return {ecran:z?z[0]?z[0].id:'(défile)':null,touches:z&&z[0]?flechTouches(z[0]).map(nom):[],choisie:nom(a)};};
