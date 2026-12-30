/* ===== LE STUDIO, SA PORTE (2026-12-30, Sacha : « avec un bouton sympa quelque part dans le garage ») =====
   · Le bouton du garage : un petit viseur sous le ⚙ et le trophée, son point rouge qui bat, et le nombre de vols posés depuis la dernière visite.
     Il se montre là où le trophée se montre (plqGarage) : la vue principale, jamais par-dessus l'inventaire, la boutique ou les missions.
   · Garder un moment : la touche M en course, ou la ligne GARDER CE MOMENT de la pause. Il passe en tête au Studio, avec son étoile.
   Rien de tout cela n'existe dans l'app, ni avec ?sans=studio (STU_OK). */
Object.assign(I18N,{'GARDER CE MOMENT':'SAVE THIS MOMENT','C’EST GARDÉ':'SAVED','Studio : filme tes vols':'Studio: film your flights'});
function stuBouton(){if(!STU_OK||STU.bt)return;const h=document.getElementById('gTop');if(!h)return;const b=STU.bt=document.createElement('button');b.id='gStudio';b.type='button';b.setAttribute('aria-label',TR('Studio : filme tes vols'));
  b.innerHTML='<i class="gsC" aria-hidden="true"></i><i class="gsC" aria-hidden="true"></i><i class="gsC" aria-hidden="true"></i><i class="gsC" aria-hidden="true"></i>'+pxi('camera')+'<span data-fr="STUDIO">'+TR('STUDIO')+'</span><s aria-hidden="true"></s><em hidden></em>';h.appendChild(b);
  b.addEventListener('click',function(e){e.stopPropagation();if(!garageOn||GAR.go||ecranWipe._on||STU.on)return;uiPop(b);uiClic('menu');stuOuvre();});
  b.addEventListener('keydown',function(e){if(e.code!=='Enter'&&e.code!=='Space')return;e.preventDefault();e.stopPropagation();if(!e.repeat)b.click();});}
/* quatre fois par seconde au garage : montré ou non, le compte à jour (rien n'est écrit quand rien ne change) */
function stuBoutonSuit(){const b=STU.bt;if(!b||!garageOn)return;const p=document.getElementById('gProf'),on=!!p&&p.classList.contains('on');if(b.classList.contains('on')!==on)b.classList.toggle('on',on);
  const n=Math.min(STM.MAX,STNO.nv);if(b._n!==n){b._n=n;const e=b.querySelector('em');e.textContent=n;e.hidden=!n;b.classList.toggle('neuf',n>0);}}
/* garder un moment */
function stuGarde(){if(!stnMarque())return false;if(!STNO.nv)STNO.nv=1;return true;}
function stuGardeLigne(e){if(e.classList.contains('fait'))return;if(stuGarde()){e.classList.add('fait');e.innerHTML=tpLbl('coche','C’EST GARDÉ');hap(12);}}
function stuGardeSync(e){const ok=STNO.on&&!MULTI.on&&!PARK.on&&!TUTO.on&&STNO.i>0;e.classList.remove('fait');e.classList.toggle('cache',!ok);e.innerHTML=tpLbl('camera','GARDER CE MOMENT')+'<kbd>M</kbd>';}
/* en course, la touche M répond par un coup de viseur : quatre coins qui se posent, C'EST GARDÉ, puis plus rien (aucune mise en page forcée) */
function stuEclair(){let e=STU.ec;if(!e){e=STU.ec=document.createElement('div');e.id='stuEclair';e.setAttribute('role','status');e.innerHTML='<i></i><i></i><i></i><i></i><b>'+pxi('camera')+'<span></span></b>';document.body.appendChild(e);}
  const t=e.lastElementChild.lastElementChild,x=TR('C’EST GARDÉ');if(t.textContent!==x)t.textContent=x;e.classList.add('on');clearTimeout(STU.ecT);STU.ecT=setTimeout(function(){e.classList.remove('on');},1250);
  if(e.animate)try{for(const a of STU.ecA||[])a.cancel();STU.ecA=[e.animate(REDUCED_MOTION?[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.8},{opacity:0}]:[{opacity:0,transform:'scale(1.12)'},{opacity:1,transform:'scale(1)',offset:.14},{opacity:1,transform:'scale(1)',offset:.78},{opacity:0,transform:'scale(1)'}],{duration:1200,easing:'ease-out',fill:'both'})];}catch(z){}}
if(STU_OK){stuBouton();setInterval(stuBoutonSuit,250);
  const q9=document.getElementById('tpQAide');if(q9&&q9.parentNode){const l=document.createElement('div');l.className='tp ligne lien stGarde';l.setAttribute('data-a','stu');l.setAttribute('data-g','run');q9.parentNode.insertBefore(l,q9);}
  addEventListener('keydown',function(ev){if(ev.repeat||ev.metaKey||ev.ctrlKey||ev.altKey||String(ev.key).toLowerCase()!=='m'||STU.on||!started||gameOver||paused||garageOn||document.querySelector('#modale.on'))return;
    const t=ev.target;if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))return;if(stuGarde()){stuEclair();sfx('ui.ok');hap(12);}});}
