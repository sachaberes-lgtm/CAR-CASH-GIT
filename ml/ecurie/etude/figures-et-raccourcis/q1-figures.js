/* ===== QUESTION 1, SUITE : LES FIGURES A VOL EGAL, ET LES SORTIES « POUR LE PLAISIR » (30/11/2026) =====
   Lecture seule. usage (racine du depot) : node ml/ecurie/etude/figures-et-raccourcis/q1-figures.js
   Ecrit sorties/q1-figures.txt et .json ; affiche au plus 40 lignes.
   1. Les figures payees par minute = (vols par minute) x (figures payees par vol). On range les vols par duree et l'on separe :
      « le bot vole moins » (sa distribution de vols, avec les figures par vol des joueurs) et « il en fait moins par vol » (le reste).
   2. Les sorties pour le plaisir : un vol parti d'une route CALME (hors section speciale de la map, moins de 10 degres de virage sur 400 m),
      qui ne gagne pas 60 m de piste (ou qui finit par une mort), et qui porte au moins une figure. */
const fs=require('fs'),path=require('path');
const K=require('./commun.js');
const lots={joueurs:K.joueurs()};for(const n in K.DOSSIERS)lots[n]=K.bots(K.DOSSIERS[n]);
const BACS=[[0,1],[1,2],[2,3],[3,5],[5,1e9]],L=[],J={};const dire=s=>L.push(s);
const D={};for(const n in lots){let s=0;const V=[];for(const c0 of lots[n]){const c=K.finVraie(c0);s+=(c.fin&&c.fin.t)||0;V.push(...K.vols(c));}D[n]={min:s/60,V};}
dire('1. FIGURES PAYEES PAR DUREE DE VOL (par bac : vols/min ; figures payees par vol ; figures lancees par vol)');
for(const n in D){const {min,V}=D[n];J[n]={bacs:[]};
  const b=BACS.map(([a,z])=>{const W=V.filter(v=>v.duree>=a&&v.duree<z);return {bac:a+'-'+(z>99?'+':z)+' s',vols_min:W.length/min,n:W.length,pay:W.reduce((x,v)=>x+v.payees,0)/Math.max(1,W.length),lan:W.reduce((x,v)=>x+v.figs.length,0)/Math.max(1,W.length)};});
  J[n].bacs=b;dire('  '+n.padEnd(8)+' '+b.map(x=>`${x.bac}: ${K.r(x.vols_min)} (${x.n}) ${K.r(x.pay)} ${K.r(x.lan)}`).join(' | '));}
dire('   decomposition (figures payees par minute) :');
for(const n of Object.keys(D).filter(n=>n!=='joueurs')){const bj=J.joueurs.bacs,bb=J[n].bacs;
  const reel=bb.reduce((a,x)=>a+x.vols_min*x.pay,0),joue=bj.reduce((a,x)=>a+x.vols_min*x.pay,0);
  const siVolsJoueurs=bj.reduce((a,x,i)=>a+x.vols_min*bb[i].pay,0);   /* les vols des joueurs, les figures par vol du bot */
  const ecart=joue-reel,partVol=joue-siVolsJoueurs;   /* ce qui tombe si l'on donne au joueur les figures par vol du bot = la part « par vol » ; le reste = « vole moins » */
  J[n].decomp={joueurs:K.r(joue),bot:K.r(reel),bot_avec_vols_joueurs:K.r(siVolsJoueurs),part_par_vol:K.r(partVol),part_vole_moins:K.r(ecart-partVol)};
  dire(`  ${n.padEnd(8)} joueurs ${K.r(joue)} bot ${K.r(reel)} ; avec les vols des joueurs le bot ferait ${K.r(siVolsJoueurs)} : ecart ${K.r(ecart)} = ${K.r(ecart-partVol)} (vole moins) + ${K.r(partVol)} (moins par vol)`);}
dire('2. SORTIES POUR LE PLAISIR (route calme, gain < 60 m ou mort, au moins une figure lancee) et vols de route calme en general');
for(const n in D){const {min,V}=D[n];const C=V.filter(v=>v.calme),P=C.filter(v=>!v.racc&&v.figs.length>0),B=C.filter(v=>v.origine==='bord');
  const o={vols:V.length,calmes:C.length,calmes_bord:B.length,calmes_bord_min:K.r(B.length/min),plaisir:P.length,plaisir_min:K.r(P.length/min),plaisir_pct_vols:K.r(100*P.length/Math.max(1,V.length),0),
    plaisir_bord:P.filter(v=>v.origine==='bord').length,plaisir_saut:P.filter(v=>v.origine==='saut').length,
    duree_p50:K.q(P.map(v=>v.duree),.5),haut_p50:K.q(P.filter(v=>!v.mort).map(v=>v.hMax),.5),figs_par_vol:K.r(P.reduce((a,v)=>a+v.figs.length,0)/Math.max(1,P.length)),
    payees_par_vol:K.r(P.reduce((a,v)=>a+v.payees,0)/Math.max(1,P.length)),morts:P.filter(v=>v.mort).length,morts_ic:K.wilson(P.filter(v=>v.mort).length,P.length),
    calmes_bord_morts:B.filter(v=>v.mort).length,calmes_bord_racc:B.filter(v=>v.racc).length};J[n].plaisir=o;
  dire(`  ${n.padEnd(8)} ${o.plaisir} vols plaisir sur ${o.vols} (${o.plaisir_pct_vols} %, ${o.plaisir_min}/min ; ${o.plaisir_bord} du bord, ${o.plaisir_saut} d'un saut) duree ${o.duree_p50} s haut ${o.haut_p50} m, ${o.figs_par_vol} fig/vol, ${o.payees_par_vol} payees/vol, morts ${o.morts}/${o.plaisir} ${JSON.stringify(o.morts_ic)} %`);
  dire(`  ${''.padEnd(8)} sorties du bord sur route calme : ${o.calmes_bord} (${o.calmes_bord_min}/min), dont ${o.calmes_bord_racc} raccourcis et ${o.calmes_bord_morts} morts`);}
dire('3. TENTATIVES (bord, cote interieur d\'un virage) : combien coupent, combien tuent ; et les morts en vol par origine');
for(const n in D){const {min,V}=D[n];const T=V.filter(v=>v.origine==='bord'&&v.interieur===true),M=V.filter(v=>v.mort);
  const parO={};for(const v of M){const k=v.origine==='saut'?'saut':v.interieur===true?'interieur':v.interieur===false?'exterieur':'droit';parO[k]=(parO[k]||0)+1;}
  const parC={};for(const v of M)parC[v.mort]=(parC[v.mort]||0)+1;
  J[n].tentatives={n:T.length,racc:T.filter(v=>v.racc).length,morts:T.filter(v=>v.mort).length,morts_par_origine:parO,morts_par_cause:parC,
    duree_mort_p50:K.q(M.map(v=>v.duree),.5),duree_mort_p10:K.q(M.map(v=>v.duree),.1)};
  const t=J[n].tentatives;dire(`  ${n.padEnd(8)} ${t.n} tentatives : ${t.racc} raccourcis (${K.r(100*t.racc/t.n,0)} %), ${t.morts} morts ${JSON.stringify(K.wilson(t.morts,t.n))} % | morts en vol ${M.length} par origine ${JSON.stringify(parO)} cause ${JSON.stringify(parC)} duree p10/p50 ${t.duree_mort_p10}/${t.duree_mort_p50} s`);}
fs.writeFileSync(path.join(__dirname,'sorties','q1-figures.txt'),L.join('\n')+'\n');fs.writeFileSync(path.join(__dirname,'sorties','q1-figures.json'),JSON.stringify(J,null,1));
console.log(L.slice(0,40).join('\n'));
