/* ===== LA MISE EN PLACE DE LA MEUTE, COMMUNE À LA RÉFÉRENCE SANS ÉCRAN (meute.cjs) ET AU TOURNAGE (tournage.cjs) (6/12/2026, ch5) =====
   Un seul texte, évalué tel quel dans les deux mondes : graine, génération 0 sans cerveau d'amorce, le champion (__W) dans les 24 voitures.
   sol=1 : la 2e manche de la génération (départ sur la route) ; la 1re part en vol (AIR_CYCLE). */
globalThis.__poser=function(seed,sol){const T=__TRAIN;T.AUTOSAVE=0;T.saveChampion=function(){};
  T.seedBrain=null;T.reseed(seed);T.GEN=0;T.evalIdx=0;T.newGen(true);
  if(sol){T.evalIdx=1;T.startEval();}
  for(const b of T.bots)b.brain.w.set(__W);T.genTime=0;T.acc=0;
  T.__morts=[];if(!T.__k0)T.__k0=T.kill;
  T.kill=function(b,why){T.__morts.push({i:T.bots.indexOf(b),t:+T.genTime.toFixed(4),why:why,s:Math.round(b.s),h:b.mode==='fall'?+b.fallPos.y.toFixed(1):null});return T.__k0.apply(T,arguments);};};
globalThis.__etat=function(){return __TRAIN.bots.map(function(b){return [+b.s.toFixed(3),+b.lat.toFixed(3),b.mode==='fall'?1:0,b.alive?1:0,b.mode==='fall'?+b.fallPos.y.toFixed(3):0];});};
