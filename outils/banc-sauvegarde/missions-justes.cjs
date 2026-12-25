/* ===== CHAQUE MISSION : LE SEUIL EXACT, LA RÉCOMPENSE UNE SEULE FOIS (25/12/2026) =====
   Le vrai jeu sans écran. Pour CHAQUE mission de la table, sur une sauvegarde neuve :
     1. juste SOUS le seuil : pas réussie, et la barre n'est pas pleine ; 2. AU seuil : réussie, une fois ;
     3. RÉCUPÉRER cinq fois, relire la sauvegarde, récupérer encore : la récompense annoncée, au centime, une seule fois ; 4. la relecture garde « réussie » et « prise ».
   Puis les mots : ce que « TOUTES LES … » compte vraiment (aucun objet qui demande de payer pour de vrai).
   `node outils/banc-sauvegarde/missions-justes.cjs` : aucun navigateur, code 0 si tout est juste. Faisables ou non : outils/defis-possibles/juge.cjs. */
'use strict';
const R=require('path').join(__dirname,'..','..'),e0=console.error,l0=console.log;console.error=console.log=function(){};
const ev=require(R+'/ml/reel/jeu-reel.js').creer({silence:true,query:'&allege=1'}).ev;console.error=e0;console.log=l0;
const r=JSON.parse(ev(`(function(){var KO=[],n=0,vues=0;
 window.POUCE_JEU=window.POUCE_JEU||{};var P0=window.POUCE_JEU.liste;window.POUCE_JEU.liste=[{id:'bleu-1'},{id:'pal-asphalte'},{id:'avant:bleu-8154'}];
 var neuf=function(){SAVE.d=SAVE.san(null);SAVE.d.prof.ne=Date.now();m2Etat();SAVE.d.bank=1000;return SAVE.d;};
 /* pose la mesure de la mission à x (x = le seuil, ou juste dessous) */
 var pose=function(m,x,sous){var d=SAVE.d,s=m2Etat(),r=s.r,c=s.c,k=m.k,i,L;
  if(['fig','parf','kmh','tours','rejoue'].indexOf(k)>=0)r[k]=sous?x-1:x;else if(['airP','frenT','vie','vol','lac','prof'].indexOf(k)>=0)r[k]=sous?x-.1:x;
  else if(k==='fren')r.frenN=sous?0:1;else if(k==='aura')d.auraMax=sous?x-1:x;else if(k==='gagne')c.gagne=sous?x-1:x;else if(k==='eng')d.ex.eng=sous?x-2:x-1;
  else if(['morts','jours','pu','figs'].indexOf(k)>=0)c[k]=sous?x-1:x;else if(['nitS','nmaxS','airS','verglasKm','kmTot'].indexOf(k)>=0)c[k]=sous?x-.1:x;
  else if(k==='cartes'||k==='cartesP')c[k]=m2Cartes().slice(sous?1:0);
  else if(k==='musP10')c.musP10=POUCE_JEU.liste.map(function(e){return e.id;}).slice(sous?1:0);
  else if(k==='meteoMap'){c.met={};for(var q in SF_CARTES)if(!SF_HORS[q])c.met[q]=Object.keys(SF_CARTES[q].m||{}).slice(sous?1:0);}
  else if(k==='flag')s.fl=sous?[]:[m.id];else if(k==='misok'){L=M2.filter(function(z){return z.id!==m.id;}).map(function(z){return z.id;}).slice(0,sous?x-1:x);s.ok=L;}
  else if(k==='nuagesPasse')(c.sc=c.sc||{}).nuages_passes=sous?x-1:x;else if(k==='installJ')d.prof.ne=Date.now()-(sous?x*864e5-6e4:x*864e5);else if(k==='ligue')d.ex.classe=sous?m.lg-1:m.lg;
  else{ /* les collections : on donne les objets du lot un par un, jusqu'au compte voulu */
   var veut=sous?x-1:x,tout=[],rare=k==='raresT',cats=k==='toutT'?['voiture','peinture','aile','trainee','figure']:rare?['voiture']:[M2_COLK[/T$/.test(k)?k.slice(0,-1):k]];
   cats.forEach(function(cat){if(cat==='voiture')CARS.forEach(function(z,i){if(!carRetiree(i)&&!m2Reco().car[z.name]&&!carEuros(i)&&(!rare||carRar(i)==='rare'))tout.push(['v',i]);});
     else COSM[cat].forEach(function(h){if(!m2HabReco(cat,h)&&(!h.eur||h.def))tout.push([cat,h.id]);});});
   if(/^cars$/.test(k))CARS.forEach(function(z,i){if(!carRetiree(i)&&m2Reco().car[z.name])tout.push(['v',i]);});
   for(i=0;i<tout.length&&m2Val(m)<veut;i++){var t=tout[i];if(t[0]==='v'){if(!carOwned(t[1]))d.owned.push(t[1]);}else if(t[0]==='figure'){if(d.figs.indexOf(t[1])<0)d.figs.push(t[1]);}else if(d.shop.own.indexOf(t[0]+':'+t[1])<0)d.shop.own.push(t[0]+':'+t[1]);}}};
 M2.forEach(function(m){n++;var dit=function(q,x){KO.push(m.id+' : '+q+(x===undefined?'':' '+JSON.stringify(x)));},s,x;try{
  neuf();var dispo=m2Dispo(m);if(dispo)vues++;x=m2Seuil(m);
  pose(m,x,true);m2Verifie(false);if(m2Etat().ok.indexOf(m.id)>=0)dit('réussie sous le seuil',[m2Val(m),x]);if(m2Frac(m,m2Val(m),x)>=1)dit('barre pleine sous le seuil',[m2Val(m),x]);
  neuf();pose(m,x,false);m2Verifie(false);s=m2Etat();if(!dispo){if(s.ok.indexOf(m.id)>=0)dit('cachée et pourtant réussie');s.ok.push(m.id);}else if(s.ok.filter(function(z){return z===m.id;}).length!==1){dit('pas réussie au seuil',[m2Val(m),x]);return;}
  m2Verifie(false);if(m2Etat().ok.filter(function(z){return z===m.id;}).length!==1)dit('réussie deux fois');
  var rc=m.r||{},b=bank(),o0=SAVE.d.owned.length,ci=rc.car?m2CarIdx(rc.car):-1,av=rc.car&&carOwned(ci),k=rc.cat?rc.cat+':'+rc.id:'',faits=0;
  for(var i=0;i<5;i++)if(m2Prend(m.id))faits++;
  var attend=rc.cat?!COSM[rc.cat].some(function(h){return h.id===rc.id;}):!!rc.car&&carRetiree(ci); /* une récompense pas au garage (la foudre, LA SILENCIEUSE) : la mission est cachée, elle attend */
  if(faits!==(attend?0:1))dit('récupérée '+faits+' fois');
  if(bank()-b!==(rc.cash||0))dit('argent versé',[bank()-b,rc.cash||0]);if(rc.car&&!attend&&(!carOwned(ci)||SAVE.d.owned.length!==o0+(av?0:1)))dit('voiture non donnée ou en double',rc.car);
  if(k&&!attend&&SAVE.d.shop.own.filter(function(z){return z===k;}).length!==1)dit('habillage',k);
  var b2=bank();SAVE.d=SAVE.san(JSON.parse(JSON.stringify(SAVE.d)));s=m2Etat();if(s.ok.indexOf(m.id)<0||(!attend&&s.pr.indexOf(m.id)<0))dit('oubliée par la relecture');if(m2Prend(m.id)||bank()!==b2)dit('payée une 2e fois après relecture');
 }catch(e){dit('erreur '+e.message);}});
 neuf();var lots=['carsT','raresT','peintT','aileT','figureT'].map(function(k){var m=M2.find(function(z){return z.k===k;});return [m.id,m2Seuil(m),m.t,m.en];}),m9=M2.find(function(z){return z.k==='toutT';});lots.push([m9.id,m2Seuil(m9),m9.t,m9.en]);
 window.POUCE_JEU.liste=P0;return JSON.stringify({KO:KO,n:n,vues:vues,lots:lots});})()`));
console.log(r.n+' missions, dont '+r.vues+' montrées au joueur');for(const l of r.lots)console.log('  « '+l[2]+' » / « '+l[3]+' » : '+l[1]);
for(const k of r.KO)console.log('  KO  '+k);console.log(r.KO.length?'MISSIONS KO — '+r.KO.length+' défaut(s)':'MISSIONS OK — seuil exact, payées une seule fois');process.exit(r.KO.length?1:0);
