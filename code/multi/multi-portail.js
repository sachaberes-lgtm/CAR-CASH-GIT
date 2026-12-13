/* ===== LE MULTIJOUEUR, LE PORTAIL À TROIS FEUX (2026-12-13, session JOUABILITÉ, Sacha : « quand on passe un portail et qu'on change de map, il y a un écran de
   chargement, des fois. Il faut que l'écran de chargement il soit le même pour tout le monde […] avec le serpent comme c'est là, mais avec 3 feux, de 3 secondes.
   Comme ça, il n'y a pas de jaloux, il n'y a pas un mec qui a plus de chargement qu'un autre. Il faut qu'il envoie le feu, qu'il clignote, et qu'il laisse
   3 secondes […] avec 3 notes de plus en plus aiguës, comme un départ de course […] fais-la simple, mais en pixels comme le reste de la DA ») =====
   AVANT : en course à plusieurs, chaque joueur bâtissait la map d'en face à la vitesse de SA machine (0,3 s sur un bon ordinateur, plusieurs secondes sur un
   téléphone chaud) ; le voile du serpent ne paraissait que si l'attente passait 0,4 s. Le plus rapide repartait donc le premier.
   MAINTENANT, en course à plusieurs seulement (MULTI.on ; le solo ne change pas d'un bit) : MULTI.PF
     · depart()  (gameplay/portail-passage.js : portPasseNiveau) pose TOUT DE SUITE le voile blanc du serpent noir (voileSerpent, la règle de Sacha : noir sur
                 blanc pour une transition), avec trois feux en pixels sous le serpent : rouge à 0 s, or à 1 s, vert à 2 s — chacun clignote en s'allumant — et
                 trois notes du bip du jeu (ui.bip) qui montent (0, +5, +12 demi-tons), écrites d'avance sur l'horloge audio (elles tombent juste même quand le
                 script bâtit la piste). Les feux sont du CSS (opacité) : ils tournent pendant que le script travaille, comme le serpent.
     · attend()  (moteur/piste-prebati.js : pveTick) vrai tant que les 3 s ne sont pas passées : la construction finie, la boucle RESTE gelée et la caisse tenue
                 (PVE.ph 4) jusqu'à DUREE. Une machine qui met plus de 3 s attend la fin de sa construction, pas plus (on ne peut pas faire mieux).
     · leve()    (pveSort) le voile se lève : tout le monde repart 3 s après avoir touché le portail.
   Une veille (toutes les 120 ms) lève le voile si le passage a fini par un autre chemin (`?sans=portv`, course quittée, mort). `?sans=portfeu` : comme avant.
   Banc : window.dbgMuPortail() joue les trois feux sans portail (3 s) et rend l'état. */
MULTI.PF={DUREE:3000,ON:!/[?&]sans=[^&]*\bportfeu\b/.test(location.search),on:false,t0:0,n:0,veille:0,
  attend:function(){ return this.on&&performance.now()-this.t0<this.DUREE; },
  depart:function(essai){
    if(!this.ON||(!essai&&!MULTI.on))return false;
    const PF=this; PF.on=true; PF.t0=performance.now(); PF.n++;
    try{ voileSerpent(true); }catch(e){}
    const v=document.getElementById('voileSerpent');
    if(v){ let f=v.querySelector('.muPFx');
      if(!f){ f=document.createElement('div'); f.className='muPFx'; f.innerHTML='<i></i><i></i><i></i>'; v.appendChild(f); }
      v.classList.remove('muPFgo'); void v.offsetWidth; v.classList.add('muPF','muPFgo'); }
    /* les trois notes, sur l'horloge audio : la 1re tout de suite, les deux autres programmées (o.t, en secondes) */
    try{ if(typeof sfx==='function'){ sfx('ui.bip',{st:0,vol:1,force:true}); sfx('ui.bip',{st:5,vol:2,t:1,force:true}); sfx('ui.bip',{st:12,vol:4,t:2,force:true}); } }catch(e){}
    clearInterval(PF.veille);
    PF.veille=setInterval(function(){
      let libre=true; try{ libre=!PVE.ph&&!PORTV.att; }catch(e){}
      if(!PF.on){ clearInterval(PF.veille); return; }
      if((libre&&!PF.attend())||(!essai&&!MULTI.on)||performance.now()-PF.t0>70000)PF.leve();
    },120);
    return true;
  },
  leve:function(){
    if(!this.on)return; this.on=false; clearInterval(this.veille);
    try{ voileSerpent(false); }catch(e){}
    const v=document.getElementById('voileSerpent'),n=this.n,PF=this;
    if(v)setTimeout(function(){ if(!PF.on&&PF.n===n)v.classList.remove('muPF','muPFgo'); },260); /* le voile fond en 200 ms : les feux partent avec lui */
  }
};
window.dbgMuPortail=function(){ const ok=MULTI.PF.depart(true); return {parti:ok,on:MULTI.PF.on,duree:MULTI.PF.DUREE,voile:!!(document.getElementById('voileSerpent')&&document.getElementById('voileSerpent').classList.contains('on'))}; };
