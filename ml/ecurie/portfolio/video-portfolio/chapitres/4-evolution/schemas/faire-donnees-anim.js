#!/usr/bin/env node
/* ===== LES DONNEES DES SCHEMAS ANIMES DU CHAPITRE 4 (2026-12-06, session ch4) =====
   Lit $VIDEO_LABO/ch4/donnees/donnees.json (fait par ../donnees/extraire.js, commit fige e7c4db25e) et ecrit donnees-anim.js,
   petit et commite : tout ce que les schemas affichent vient de la (aucun nombre ecrit a la main dans ch4.js).
   Usage : VIDEO_LABO=… node faire-donnees-anim.js */
'use strict';
const fs=require('fs'),path=require('path');
const LABO=process.env.VIDEO_LABO;if(!LABO)throw new Error('VIDEO_LABO manquant');
const D=JSON.parse(fs.readFileSync(path.join(LABO,'ch4','donnees','donnees.json'),'utf8'));
const TEMOIN=D.generations[0].champion.id;   /* a la generation 0, le champion est le temoin */
const r=(x,n)=>x==null?null:+(+x).toFixed(n);

/* 1. LE GENOME DU CHAMPION : 441 nombres, dans l'ordre, avec leur famille */
const c=D.genomes.champion;
const nombres=c.genes.map(g=>({c:g.cle,f:g.famille,v:g.valeur}))
  .concat(c.teteRayon.poids.map((v,i)=>({c:'WV'+i,f:'voler',v,reseau:1})))
  .concat(c.teteSol.poids.map((v,i)=>({c:'WS'+i,f:'reseau',v,reseau:1})));
/* la mutation montree (P6b) : un gene de la naissance du champion, avant -> apres (genome : champ mutes de population.json) */
const MUT='figHaut';
const mut=c.mutes.find(m=>m.cle===MUT);

/* 2. LES GRILLES : les 26 de chaque generation 1 a 8, rangees par leur vraie note, et les naissances de la suivante */
function grille(g){
  const G=D.generations[g],N=D.generations[g+1];
  const champ=G.champion&&G.champion.id;
  const tous=G.classes.map(x=>Object.assign({},x,{renvoye:false})).concat(G.renvoyesNotes.map(x=>Object.assign({},x,{renvoye:true})))
    .sort((a,b)=>b.F-a.F);
  const rang={};tous.forEach((x,i)=>rang[x.id]=i);
  return {generation:g,bots:tous.map(x=>({id:x.id.slice(0,8),F:r(x.F,2),palier:r(x.palier,1),ne:x.ne,renvoye:x.renvoye,
      nouveau:x.ne===g,temoin:x.id===TEMOIN,
      champion:x.id===champ})),
    naissances:N?N.naissances.map(n=>({id:n.id.slice(0,8),origine:n.origine,parents:n.parents.map(p=>rang[p]===undefined?-1:rang[p])})):[]};
}
const grilles=[];for(let g=1;g<=8;g++)grilles.push(grille(g));

/* 3. LA SUITE DES GENERATIONS (compteur, pose longue) : pour chaque generation, le palier estime du premier classe et du meneur, la date,
   et si son pilote de tete (le meneur, sinon le premier classe) est NOUVEAU : la pose longue ne trace qu'une fois chaque pilote
   (verdict v1 : « le meme pilote refait exactement la meme course »). */
const vus=new Set();
const suite=D.generations.map(G=>{const tete=(G.meneur||G.classes[0]).id, neuf=vus.has(tete)?0:1;vus.add(tete);
  return [G.generation,r(G.classes[0].palier,2),G.meneur?r(G.meneur.palier,2):null,G.date.slice(0,16),neuf,tete.slice(0,12)];});

/* 4. LES CINQ DE L'EVOLUTION : livres par le casting (CASTING-evolution-PRET, accorde 6/12 5 h 20) : le meilleur de chaque generation sur la
   graine 6000481, et ce qui lui arrive vraiment sur la route 0 (tombe a t, ou finit la route 0 a t). Source : casting/scenes/evolution-un-plan.json.
   5. LE GRAPHIQUE DES 12 GRAINES : evolution-12-graines.json du casting (demande v4 : la COURSE ENTIERE, regime max, mediane par generation),
   dans casting/scenes/ ou $VIDEO_LABO/casting/. Sinon RIEN (verdict chef v2b, 6/12 : la route 0 ne mesure pas l'evolution ; l'ancien
   compte « ne tombent pas sur la route 0 » tire de autres_graines est retire). */
const CASTING=path.resolve(__dirname,'../../../casting/scenes');
const SCENE=JSON.parse(fs.readFileSync(path.join(CASTING,'evolution-un-plan.json'),'utf8'));
const cinq=SCENE.pilotes.map(p=>({gen:p.generation,id:(/([0-9a-f]{12})/.exec(p.qui)||[])[1],rejeu:path.basename(p.rejeu,'.json'),
  tombe:p.mort_route0?+p.mort_route0.t.toFixed(2):null,finit:p.sortie_route0_s!=null?+p.sortie_route0_s.toFixed(2):null}));
let douze=null;
const F12=[path.join(CASTING,'evolution-12-graines.json'),path.join(LABO,'casting','evolution-12-graines.json')].find(f=>fs.existsSync(f));
if(F12){const B=JSON.parse(fs.readFileSync(F12,'utf8'));
  /* regle du chef : on compare sur la PREMIERE mort (conditions egales) ; tout doit etre exact et fini, sinon rien */
  const gens=cinq.map(c=>{const G=B.generations.find(x=>x.generation===c.gen);if(!G)return null;const P=G.stats.premiere_mort_s,Dm=G.stats.distance_premiere_mort_m;
    return {gen:c.gen,bon:G.courses===12&&G.exactes===12&&G.non_finies===0,med:P.mediane,min:P.min,max:P.max,distMed:Dm.mediane,palierMed:G.stats.palier.mediane,
      secondeChance:G.seconde_chance_prise,proche:G.la_plus_proche_de_la_mediane&&(pr=>{const pg=G.par_graine.find(x=>x.graine===pr.graine)||{};
        return {graine:pr.graine,rejeu:path.basename(pr.rejeu||'','.json'),premiere_mort_s:pg.premiere_mort_s,cause_premiere_mort:pg.cause_premiere_mort,
          seconde_chance:!!pg.seconde_chance,duree_s:pr.duree_s};})(G.la_plus_proche_de_la_mediane)};});
  if(gens.every(g=>g&&g.bon))douze={source:F12.startsWith(LABO)?'$VIDEO_LABO/casting/evolution-12-graines.json':'casting/scenes/evolution-12-graines.json',
    courseEntiere:true,graines:B.graines.length,regime:B.regime,tmax:B.tmax,regle:'temps avant la PREMIERE mort (stats.premiere_mort_s), mediane sur les graines',gens};}
/* en attendant ce fichier : le lot brut du casting, les memes 60 courses (casting/max-entiere, tmax 600 s, regime max, controlees exactes).
   On n'en tire rien si une course n'est pas exacte, n'a pas fini par une mort (« temps ») ou a pris la seconde chance (premiere mort inconnue). */
const LOT=path.join(LABO,'casting','max-entiere','lots','evolution-entiere.jsonl');
if(!F12&&fs.existsSync(LOT)){
  const cs=fs.readFileSync(LOT,'utf8').split('\n').filter(Boolean).map(l=>JSON.parse(l));
  const med=v=>{v=v.slice().sort((a,b)=>a-b);const n=v.length;return n%2?v[(n-1)/2]:(v[n/2-1]+v[n/2])/2;};
  const gens=cinq.map(c=>{const r=cs.filter(x=>x.id==='meneur-g'+c.gen);
    const bon=r.length===12&&r.every(x=>x.exacte&&!x.chancePrise&&x.cause!=='temps');
    const t=r.map(x=>x.duree_s), m=med(t), proche=r.slice().sort((a,b)=>Math.abs(a.duree_s-m)-Math.abs(b.duree_s-m))[0];
    return {gen:c.gen,bon,n:r.length,med:+m.toFixed(2),min:Math.min(...t),max:Math.max(...t),palierMed:med(r.map(x=>x.palier)),
      proche:proche&&{graine:proche.graine,duree_s:proche.duree_s,cause:proche.cause,rejeu:path.basename(proche.rejeu,'.json')}};});
  if(gens.every(g=>g.bon))douze={source:'$VIDEO_LABO/casting/max-entiere/lots/evolution-entiere.jsonl (lot du casting, en attendant evolution-12-graines.json)',
    courseEntiere:true,graines:12,regle:'temps avant la PREMIERE mort ; aucune seconde chance prise',gens};
}
const T=D.totaux;
const out={source:D.source.commit,familles:D.familles,nNombres:nombres.length,
  totaux:{heures:T.heures,derniere:T.derniereGeneration,generations:T.generationsFinies,courses:T.coursesJouees,jours:Math.round(T.jours),debit24h:T.debit24h_h,
    nes:T.nes,renvoyes:T.renvoyes,surLaRoute:D.regles.surLaRoute,enfants:D.regles.enfantsParGeneration,courseParBot:D.regles.grainesParGeneration},
  champion:{id:c.id,ne:c.ne,origine:c.origine},mutation:{cle:MUT,avant:mut.avant,apres:mut.apres,index:nombres.findIndex(n=>n.c===MUT)},
  nombres:nombres.map(n=>[n.f[0],r(n.v,4)]),noms:nombres.map(n=>n.c),grilles,suite,cinq,douze};
const texte='/* fait par faire-donnees-anim.js depuis '+D.source.branche+' '+D.source.commit.slice(0,9)+' : ne pas editer */\nwindow.CH4='+JSON.stringify(out)+';\n';
fs.writeFileSync(path.join(__dirname,'donnees-anim.js'),texte);
console.log('donnees-anim.js',texte.length,'octets ;',nombres.length,'nombres ; grilles',grilles.map(g=>g.bots.length).join(','),'; suite',suite.length,
  '; mutation',MUT,mut.avant,'->',mut.apres,'; cinq',JSON.stringify(cinq),'; douze',JSON.stringify(douze));
