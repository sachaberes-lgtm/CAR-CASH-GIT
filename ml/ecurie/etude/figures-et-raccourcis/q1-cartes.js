/* ===== QUESTION 1 : OU ET COMMENT ON COUPE, MAP PAR MAP, JOUEURS CONTRE BOTS (30/11/2026) =====
   Lecture seule, rien n'est rejoue. usage (racine du depot) : node ml/ecurie/etude/figures-et-raccourcis/q1-cartes.js
   Ecrit sorties/q1-cartes.txt (le texte) et sorties/q1-cartes.json ; affiche au plus 40 lignes.
   Un raccourci = un vol pose qui gagne 60 m de piste ou plus (le seuil du jeu). Un vol « tente » = parti du bord, du cote INTERIEUR d'un virage
   (la seule facon de couper ; les morts n'ont pas de gain mesurable, c'est donc le meilleur denominateur commun aux poses et aux morts). */
const fs=require('fs'),path=require('path');
const K=require('./commun.js');
const OUT=path.join(__dirname,'sorties');
const lots={joueurs:K.joueurs()};for(const n in K.DOSSIERS)lots[n]=K.bots(K.DOSSIERS[n]);
const L=[],J={};const dire=s=>L.push(s);
function compte(parties,filtreCarte){
  let s=0;const V=[];
  for(const c0 of parties){const c=K.finVraie(c0),T=K.tempsParCarte(c);for(const k in T)if(filtreCarte(k))s+=T[k];for(const v of K.vols(c))if(filtreCarte(v.carte))V.push(v);}
  const min=s/60,racc=V.filter(v=>v.racc),tente=V.filter(v=>v.origine==='bord'&&v.interieur===true),mortsT=tente.filter(v=>v.mort).length;
  return {min:K.r(min,1),vols:V.length,vols_min:K.r(V.length/min),racc:racc.length,racc_min:K.r(racc.length/min),
    gain_p50:K.q(racc.map(v=>v.gain),.5),racc_duree_p50:K.q(racc.map(v=>v.duree),.5),racc_haut_p50:K.q(racc.map(v=>v.hMax),.5),
    racc_bord_pct:K.r(100*racc.filter(v=>v.origine==='bord').length/Math.max(1,racc.length),0),
    racc_interieur_pct:K.r(100*racc.filter(v=>v.interieur===true).length/Math.max(1,racc.length),0),
    racc_droit_pct:K.r(100*racc.filter(v=>v.interieur===null).length/Math.max(1,racc.length),0),
    racc_kmh_p50:K.q(racc.map(v=>v.kmh),.5),
    payees_min:K.r(V.reduce((a,v)=>a+v.payees,0)/min),figs_par_vol:K.r(V.reduce((a,v)=>a+v.figs.length,0)/Math.max(1,V.length)),
    poses_pct:K.r(100*V.filter(v=>!v.mort).length/Math.max(1,V.length),0),
    morts_vol:V.filter(v=>v.mort).length,morts_vol_min:K.r(V.filter(v=>v.mort).length/min),
    tentes:tente.length,tentes_min:K.r(tente.length/min),morts_tente:mortsT,morts_tente_pct:K.r(100*mortsT/Math.max(1,tente.length),0),morts_tente_ic:K.wilson(mortsT,tente.length),
    racc_par_tente_pct:K.r(100*tente.filter(v=>v.racc).length/Math.max(1,tente.length),0)};}
dire('PAR MAP (minutes passees sur la map ; raccourcis/min ; figures payees/min ; vols tentes = bord interieur d\'un virage ; morts parmi eux)');
for(const k of K.CARTES){J[k]={};dire('== '+k+(K.INTERDITES[k]?' (interdite au bot : raccCartes=0)':''));
  for(const n in lots){const x=compte(lots[n],c=>c===k);J[k][n]=x;
    dire(`  ${n.padEnd(8)} ${String(x.min).padStart(6)} min | racc ${x.racc} (${x.racc_min}/min) gain ${x.gain_p50} m, ${x.racc_duree_p50} s, ${x.racc_haut_p50} m | payees ${x.payees_min}/min | morts vol ${x.morts_vol_min}/min | tentes ${x.tentes_min}/min, ${x.morts_tente}/${x.tentes} morts ${JSON.stringify(x.morts_tente_ic)} %, ${x.racc_par_tente_pct} % coupent`);}}
/* TOUTES MAPS, puis les maps permises seules */
for(const [nom,f] of [['TOUTES',c=>true],['PERMISES (nuages ville espace)',c=>!K.INTERDITES[c]],['INTERDITES (grotte jade canyon)',c=>!!K.INTERDITES[c]]]){J[nom]={};dire('== '+nom);
  for(const n in lots){const x=compte(lots[n],f);J[nom][n]=x;
    dire(`  ${n.padEnd(8)} ${String(x.min).padStart(6)} min | racc ${x.racc_min}/min (bord ${x.racc_bord_pct} %, interieur ${x.racc_interieur_pct} %, route droite ${x.racc_droit_pct} %, ${x.racc_kmh_p50} km/h) | payees ${x.payees_min}/min | poses ${x.poses_pct} % | morts vol ${x.morts_vol}, ${x.morts_vol_min}/min | ${x.figs_par_vol} fig/vol`);}}
/* LA PART DE L'ECART qui vient des maps interdites : les taux du bot remis au melange de temps des joueurs */
dire('== DECOMPOSITION DE L\'ECART DES RACCOURCIS (taux du bot remis au melange de maps des joueurs)');
const minJ=K.CARTES.reduce((a,k)=>a+J[k].joueurs.min,0);
for(const n of Object.keys(lots).filter(n=>n!=='joueurs')){let tot=0,inter=0,perm=0;
  for(const k of K.CARTES){const w=J[k].joueurs.min/minJ,d=w*(J[k].joueurs.racc_min-(J[k][n].racc_min||0));tot+=d;if(K.INTERDITES[k])inter+=d;else perm+=d;}
  J['ecart_'+n]={total:K.r(tot),interdites:K.r(inter),permises:K.r(perm)};
  dire(`  ${n.padEnd(8)} ecart ${K.r(tot)} racc/min : maps interdites ${K.r(inter)} (${K.r(100*inter/tot,0)} %), maps permises ${K.r(perm)} (${K.r(100*perm/tot,0)} %)`);}
/* PAR TRANCHE DE PALIER (toutes maps) : raccourcis par vol et par minute de vol, le temps par tranche n'est pas compte ici */
dire('== PAR TRANCHE DE PALIER AU DECOLLAGE (vols ; raccourcis ; % des vols qui coupent ; morts en vol)');J.tranches={};
for(const n in lots){const V=[].concat(...lots[n].map(c=>K.vols(K.finVraie(c))));const o={};
  for(const t of ['1-8','9-16','17-24','25-30']){const W=V.filter(v=>K.tranche(v.palier)===t);o[t]={vols:W.length,racc:W.filter(v=>v.racc).length,morts:W.filter(v=>v.mort).length};}
  J.tranches[n]=o;dire('  '+n.padEnd(8)+' '+Object.entries(o).map(([t,x])=>`${t}: ${x.vols} vols ${x.racc} racc (${K.r(100*x.racc/Math.max(1,x.vols),0)} %) ${x.morts} morts`).join(' | '));}
fs.writeFileSync(path.join(OUT,'q1-cartes.txt'),L.join('\n')+'\n');fs.writeFileSync(path.join(OUT,'q1-cartes.json'),JSON.stringify(J,null,1));
console.log(L.slice(0,40).join('\n'));
