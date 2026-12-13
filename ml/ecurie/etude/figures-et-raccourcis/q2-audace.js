#!/usr/bin/env node
/* ===== QUESTION 2 : CE QUE COUTE L'AUDACE AU BOT (30/11/2026, etude « figures et raccourcis ») =====
   Lecture seule. usage (racine du depot) : node ml/ecurie/etude/figures-et-raccourcis/q2-audace.js  (ecrit sorties/q2-audace.txt et .json)
   Une TENTATIVE = un vol parti du bord, cote interieur d'un virage (le geste qui coupe ; les morts n'ont pas de gain mesurable).
   1. Maps permises : morts par raccourci reussi (morts des tentatives / raccourcis des tentatives), et ce que donnerait le taux de raccourcis des
      joueurs avec ce cout-la.
   2. Choisir ou se rattraper : parmi les tentatives, la part qui coupe (le choix de la sortie) ; parmi celles qui ne coupent pas, la part qui
      meurt (le rattrapage) ; et l'instant de la mort apres le decollage (avant 0,5 s : la sortie etait mauvaise ; apres : le vol a mal fini). */
'use strict';
const fs=require('fs'),path=require('path');
const K=require('./commun.js');
const lots={joueurs:K.joueurs(),temoin:K.bots(K.DOSSIERS.temoin),machine:K.bots(K.DOSSIERS.machine)};
const L=[],J={};const dire=s=>L.push(s);
for(const n in lots){let min=0;const V=[];for(const c0 of lots[n]){const c=K.finVraie(c0),T=K.tempsParCarte(c);for(const k in T)if(!K.INTERDITES[k])min+=T[k]/60;for(const v of K.vols(c))if(!K.INTERDITES[v.carte])V.push(v);}
  const T=V.filter(v=>v.origine==='bord'&&v.interieur===true),R=T.filter(v=>v.racc),M=T.filter(v=>v.mort),NC=T.filter(v=>!v.racc),Mt=V.filter(v=>v.mort);
  const racc=V.filter(v=>v.racc).length,o={minutes:K.r(min,1),raccourcis_min:K.r(racc/min),tentatives:T.length,coupent:R.length,coupent_ic:K.wilson(R.length,T.length),
    morts:M.length,morts_ic:K.wilson(M.length,T.length),morts_par_raccourci:K.r(M.length/Math.max(1,R.length)),
    non_coupees:NC.length,morts_non_coupees:M.length,morts_non_coupees_ic:K.wilson(M.length,NC.length),
    morts_vol:Mt.length,morts_tot_avant_05s:Mt.filter(v=>v.duree<.5).length,morts_tot_apres_05s:Mt.filter(v=>v.duree>=.5).length,
    morts_air:Mt.filter(v=>v.mort==='air').length};
  J[n]=o;
  dire(`${n.padEnd(8)} maps permises ${o.minutes} min, ${o.raccourcis_min} racc/min | ${o.tentatives} tentatives : coupent ${o.coupent} ${JSON.stringify(o.coupent_ic)} %, meurent ${o.morts} ${JSON.stringify(o.morts_ic)} % ; ${o.morts_par_raccourci} mort par raccourci reussi`);
  dire(`${''.padEnd(8)} parmi les ${o.non_coupees} tentatives qui ne coupent pas : ${o.morts_non_coupees} morts ${JSON.stringify(o.morts_non_coupees_ic)} % | morts en vol (toutes origines) ${o.morts_vol} : ${o.morts_tot_avant_05s} avant 0,5 s, ${o.morts_tot_apres_05s} apres, dont ${o.morts_air} jauge d'air vide`);}
for(const n of ['temoin','machine']){const b=J[n],j=J.joueurs,extra=Math.max(0,j.raccourcis_min-b.raccourcis_min);
  J[n].si_comme_joueurs={raccourcis_en_plus_min:K.r(extra),morts_en_plus_min:K.r(extra*b.morts_par_raccourci),morts_en_plus_min_cout_joueurs:K.r(extra*j.morts_par_raccourci)};
  dire(`SI ${n} coupait comme les joueurs dans les maps permises : +${K.r(extra)} raccourci/min ; a son cout (${b.morts_par_raccourci} mort par raccourci) +${K.r(extra*b.morts_par_raccourci)} mort/min de map permise ; au cout des joueurs +${K.r(extra*j.morts_par_raccourci)}`);}
fs.writeFileSync(path.join(__dirname,'sorties','q2-audace.txt'),L.join('\n')+'\n');fs.writeFileSync(path.join(__dirname,'sorties','q2-audace.json'),JSON.stringify(J,null,1));
console.log(L.join('\n'));
