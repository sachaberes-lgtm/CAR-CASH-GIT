/* ===== LE RÉSUMÉ DU LANCEMENT, LES JALONS (2026-12-15, lot E du retour iPhone v1767 : « garde à part un résumé du dernier lancement ») =====
   Le socle (page/debut-corps.html) ouvre l'objet `cashcarLancement` dès le 1er script et l'écrit ; ici, dans le jeu (ce morceau voit `renderer`), les jalons le remplissent :
   · « lib » (introPoll, intro-161.js, toutes les 100 ms) : l'instant où chaque étape d'INTRO_ORDRE a cessé de retenir le film (`etapes`, `lier`…) ; écrit quand une étape
     se libère, sinon toutes les 5 s pendant l'attente (les trous du serpent à jour, si l'app est tuée avant « prêt ») ;
   · « pret » (introNote) : le film peut partir — le plafond, ce qui manquait s'il a joué, le temps vu, les programmes liés (renderer.info.programs), la ligne du guichet ;
   · le film et la boule : `dbgIntro.film()` (part, pret), relevé une fois par seconde après le prêt, jusqu'au menu (120 s au plus) ;
   · « menu » (reveler : l'écran casse) : les programmes et le guichet à l'ouverture du menu ; fin du relevé.
   Chaque écriture reprend les 5 pires trous de la sonde du serpent (`dbgSerpent`, sa ligne JS / GL / fil) et l'état du téléphone (thermique, économie, branché, batterie :
   le premier relevé connu est gardé à part, `etat0`). Lecture seule : rien ne change à l'écran. `?sans=resumelancement` : le socle n'existe pas, ce morceau non plus. */
(function(){
  const R=window.__ccLanceR,ECRIT=window.__ccLanceEcrit;if(!R||!ECRIT)return;
  const sec=function(t){return t>0?Math.round(t/100)/10:null;};
  let dern=0,suitT=0;
  function etat(){try{const e={th:window.__ccThermique,eco:window.__ccEco,br:window.__ccBranche,bat:window.__ccBatterie};
    for(const k in e)if(e[k]===undefined)e[k]=null;R.etat=e;
    if(!R.etat0&&(e.th!=null||e.bat!=null||e.br!=null))R.etat0={t:sec(performance.now()),th:e.th,eco:e.eco,br:e.br,bat:e.bat};}catch(x){}}
  function trous(){try{const L=window.dbgSerpent?window.dbgSerpent():null;if(!L)return;let som=0;for(let i=0;i<L.length;i++)som+=L[i].d|0;
    R.nTrous=L.length;R.trousS=sec(som);
    R.trous=L.slice().sort(function(a,b){return b.d-a.d;}).slice(0,5).map(function(x){return {t:sec(x.t),d:x.d,js:String(x.js||'-').slice(0,120),gl:String(x.gl||'-').slice(0,60),fil:x.fil,pile:String(x.pile||'').slice(0,120)};});}catch(x){}}
  function progs(){try{return renderer.info&&renderer.info.programs?renderer.info.programs.length:null;}catch(x){return null;}}
  function guichet(){try{const g=window.dbgGuichet?window.dbgGuichet():null;if(!g)return null;if(!g.on)return 'éteint';
    return g.programmes+' programmes · liés '+g.lies+' · lus '+g.lus+' · '+g.K+' en vol · '+g.ms+' ms par programme · questions '+g.questions+' (pire '+g.questionPire+' ms) · pire lecture '+g.lecturePire+' ms · forcées '+g.forcees+' (pire '+g.forceePire+' ms)';}catch(x){return null;}}
  function qui(){try{const g=window.dbgGuichet?window.dbgGuichet():null;return g&&g.on&&g.compte?String(g.compte).slice(0,400):null;}catch(x){return null;}} /* (lot C) nés, envoyés à la puce, en file, par demandeur : guichetCompte (rendu/guichet-puce.js) */
  function film(){try{const f=window.dbgIntro&&window.dbgIntro.film?window.dbgIntro.film():null;if(!f)return;
    if(f.part>0&&R.j.film==null)R.j.film=sec(f.part);if(f.pret>0&&R.j.boule==null)R.j.boule=sec(f.pret);}catch(x){}}
  function ecris(quoi){R.dernier=quoi;etat();trous();film();ECRIT();dern=performance.now();}
  function lib(o){if(!o||!o.lib)return false;let neuf=false;const L=o.lib,V=o.vu||{};R.lib=R.lib||{};
    for(const k in L){const v=sec(L[k]);if(R.lib[k]!==v){R.lib[k]=v;neuf=true;}}
    R.retenu=Object.keys(V).filter(function(k){return V[k];});
    if(L.etapes!=null)R.j.etapes=sec(L.etapes);if(L.lier!=null)R.j.lier=sec(L.lier);return neuf;}
  function suivre(){if(R.tFin||performance.now()-suitT>120000)return; /* après le prêt : le film et la boule, une fois par seconde, écrits quand ils changent */
    const a=R.j.film,b=R.j.boule;film();if(R.j.film!==a||R.j.boule!==b)ecris(R.j.boule!=null?'boule':'film');setTimeout(suivre,1000);}
  window.__ccLance=function(quoi,o){try{
    const t=performance.now();
    if(quoi==='lib'){if(R.j.pret!=null)return;const neuf=lib(o);R.attend=o&&o.manque?{quoi:o.manque,t:sec(t)}:null;if(neuf||t-dern>5000)ecris('lib');return;}
    if(quoi==='pret'){if(R.j.pret!=null)return;lib(o);const tp=o&&o.t>0?o.t:t,m=(o&&o.manque)||'';R.attend=null;R.j.pret=sec(tp);
      R.pret={manque:m,joue:m?1:0,plafond:o&&o.plafond>0?sec(o.plafond):null,vu:sec(window.__ccTempsVu?window.__ccTempsVu(tp):tp),programmes:progs(),guichet:guichet(),qui:qui()};
      ecris('pret');suitT=t;setTimeout(suivre,1000);return;}
    if(quoi==='menu'){if(R.tFin)return;R.j.menu=sec(t);R.menu={programmes:progs(),guichet:guichet(),qui:qui()};R.tFin=t;ecris('menu');return;}
  }catch(x){}};
})();
