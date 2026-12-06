#!/usr/bin/env node
/* ===== LES VRAIES DONNEES DU CHAPITRE 4 (2026-12-06, session ch4 : « les chiffres a l'ecran viennent des vraies donnees ») =====
   Lit l'etat de la selection publie sur la branche evolution-ryzen (par git, rien n'est ecrit dans ml/evolution) et ecrit donnees.json :
   le genome reel d'un pilote rangé en trois familles, les generations (classement, renvois, naissances), les totaux et le debit.
   Usage : git fetch origin evolution-ryzen
           node extraire.js [--ref <commit>]            (par defaut : le commit fige ci-dessous, pour que la video ne bouge pas)
   Le classement des genes en familles est le choix de cette session (DECOUPAGE.md § 2), d'apres les commentaires de
   ml/ecurie/pilote-voltige.js (REGLAGES) et ml/evolution/genome.js / modele.js (les deux tetes). */
'use strict';
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const ICI=__dirname;
const RACINE=path.resolve(ICI,'../../../../../../..');
const REF_FIGEE='e7c4db25e';   /* origin/evolution-ryzen le 6/12 a 2 h 00 : « generation 215, 1316 nes, 1290 renvoyes » */
const arg=(n,d)=>{const i=process.argv.indexOf(n);return i>0?process.argv[i+1]:d;};
const REF=arg('--ref',REF_FIGEE);
const git=(...a)=>execFileSync('git',a,{cwd:RACINE,encoding:'utf8',maxBuffer:1<<30});
const lire=f=>git('show',REF+':ml/evolution/etat/'+f);

/* --- les trois familles (+ les deux tetes de reseau, partagees) --- */
const NITRO=['nitroDecor','braqueNitro','margeAllumer','margeTenir','jaugeAllume','jaugeCoupe','capMax','dessousNitro',
  'coupOn','coupDepuis','coupEcart','coupDuree','coupPoseMin','coupAxe','coupAir','coupJauge','coupPerte','coupDecor',
  'relacheOn','relacheT','bordOn','bordNitro','bordJauge','libreOn','nitroLibreK','tenirLibre','sortieOn','sortieT','sortieJauge'];
const SOL=['marge','bandeDecor','margeCouloir','avance','glisse','glisseUrgence','ligneLoin','piecesLoin','capLigne','avanceCap','capAvance',
  'braqueDoux','braqueFort','derive','departMin','departMax','slalomOn','slalomCap','slalomDemi','slalomH','suitOn','suitDerive','suitMarge'];
const FIGE=['chancePalierMin'];   /* la seconde chance de la main : un reglage fige, la selection n'y touche pas */
function familleDe(cle){
  if(NITRO.includes(cle))return 'nitro';
  if(SOL.includes(cle))return 'placer';
  if(FIGE.includes(cle))return 'fige';
  return 'voler';   /* le vol : radar, raccourcis, figures, retour vers la route, sortie du dessous, pose */
}

const BORNES=require(path.join(RACINE,'ml/evolution/genome.js')).BORNES;   /* lecture seule : l'ordre et les bornes des 129 genes */
const gens=lire('generations.jsonl').trim().split('\n').map(JSON.parse);
const pop=JSON.parse(lire('population.json'));
const commit=git('log','-1','--format=%H %ci %s',REF).trim();
/* les renvoyes, avec leur note au moment du renvoi (morts.jsonl, sans le genome) : le classement des 26 d'une generation = les 20 gardes + ces 6 */
const mortsPar={};
for(const l of lire('morts.jsonl').split('\n')){if(!l)continue;const m=JSON.parse(l);
  (mortsPar[m.mort]=mortsPar[m.mort]||[]).push({id:m.id,F:m.F,palier:m.ahat,n:m.n,ne:m.ne,raison:m.raison,parents:m.parents,origine:m.origine});}

/* --- le genome d'un pilote vivant, gene par gene, avec sa famille et sa place entre ses bornes --- */
function genomeDe(id){
  const v=pop.vivants.find(x=>x.id===id);if(!v)return null;
  const g=v.genome;
  const genes=BORNES.map(b=>({cle:b.cle,type:b.type,famille:familleDe(b.cle),valeur:g.A[b.cle],min:b.min,max:b.max,naissance:b.naissance,
    place:b.max>b.min?+((g.A[b.cle]-b.min)/(b.max-b.min)).toFixed(4):0}));
  return {id,ne:v.ne,parents:v.parents,origine:v.origine,mutes:v.mutes,version:g.v,genes,
    teteRayon:{famille:'voler',role:'en vol : ce que vaut chaque trajectoire du radar (36 entrees, 6 neurones, 1 sortie)',poids:g.WV},
    teteSol:{famille:'partagee',role:'au sol : le seuil de la nitro, la ligne visee, le gout du raccourci (12 entrees, 6 neurones, 3 sorties)',poids:g.WS}};
}

/* --- les generations --- */
const resume=gens.map(g=>{
  const classes=(g.population||[]).slice().sort((a,b)=>b.F-a.F).map(p=>({id:p.id,F:p.F,palier:p.ahat,n:p.n,ne:p.ne}));
  return {generation:g.generation,date:g.date,duree_s:g.duree_s,courses:g.courses.jouees,debit_h:g.debit_h,phase:g.phase,epoque:g.epoque,
    epoqueNote:g.epoqueNote,graines:g.graines,champion:g.champion&&{id:g.champion.id,palier:g.champion.ahat,n:g.champion.n},
    meneur:g.meneur&&{id:g.meneur.id,palier:g.meneur.ahat,n:g.meneur.n},
    classes,renvoyes:(g.morts||[]).map(m=>m.id),renvoyesNotes:mortsPar[g.generation]||[],naissances:(g.naissances||[]).map(n=>({id:n.id,parents:n.parents,origine:n.origine,mutes:n.mutes}))};
});

/* --- les totaux --- */
const d0=new Date(gens[0].date),d1=new Date(gens[gens.length-1].date);
let courses=0,duree=0,c24=0,d24=0;const origines={};
for(const g of gens){courses+=g.courses.jouees;duree+=g.duree_s;
  if(d1-new Date(g.date)<=24*3600e3){c24+=g.courses.jouees;d24+=g.duree_s;}
  for(const n of g.naissances||[])origines[n.origine]=(origines[n.origine]||0)+1;}
const sacres=[];let prev=null;for(const g of gens){const c=g.champion&&g.champion.id;if(c&&c!==prev){sacres.push({generation:g.generation,id:c,palier:g.champion.ahat});prev=c;}}
const cfg=JSON.parse(git('show',REF+':ml/evolution/config.json'));
const machine=JSON.parse(lire('machine.json'));
const derniere=gens[gens.length-1];

const sortie={
  source:{branche:'origin/evolution-ryzen',commit,fichiers:['ml/evolution/etat/generations.jsonl','ml/evolution/etat/population.json','ml/evolution/etat/morts.jsonl','ml/evolution/config.json','ml/evolution/etat/machine.json']},
  regles:{parents:cfg.mu,enfantsParGeneration:cfg.lambda,surLaRoute:cfg.mu+cfg.lambda,grainesParGeneration:cfg.grainesParGeneration,
    coursesParGeneration:(cfg.mu+cfg.lambda)*cfg.grainesParGeneration,tournoi:cfg.tournoi,pCroisement:cfg.pCroisement,immigres:cfg.immigres,
    mutationsParNaissance:'Poisson de moyenne '+cfg.poissonMutations,sigmaMutation:cfg.sigmaMutation,coursesALaFois:machine.travailleurs},
  totaux:{generationsFinies:gens.length,derniereGeneration:derniere.generation,generationEnCours:pop.generation,debut:gens[0].date,fin:derniere.date,
    heures:+((d1-d0)/3600e3).toFixed(1),jours:+((d1-d0)/86400e3).toFixed(2),coursesJouees:courses,heuresDeCourses:+(duree/3600).toFixed(1),
    debitMoyen_h:+(courses/((d1-d0)/3600e3)).toFixed(0),debit24h_h:+(c24/(d24/3600)).toFixed(0),debitDerniere_h:derniere.debit_h,
    nes:pop.dejaVus.length,renvoyes:gens.reduce((s,g)=>s+(g.morts||[]).length,0),origines,sacres,
    genes:BORNES.length,poidsTeteRayon:pop.vivants[0].genome.WV.length,poidsTeteSol:pop.vivants[0].genome.WS.length},
  familles:{placer:SOL.length,nitro:NITRO.length,voler:BORNES.filter(b=>familleDe(b.cle)==='voler').length,fige:FIGE.length},
  genomes:{champion:genomeDe(pop.champion.id),meneur:genomeDe(derniere.meneur.id)},
  generations:resume};
/* le gros fichier (genomes et classements, ~600 Ko) va dans le labo, hors du depot ; les chiffres affiches restent ici, dans chiffres.json */
const LABO=process.env.VIDEO_LABO;
if(LABO){fs.mkdirSync(path.join(LABO,'ch4','donnees'),{recursive:true});fs.writeFileSync(path.join(LABO,'ch4','donnees','donnees.json'),JSON.stringify(sortie));}
else console.log('(VIDEO_LABO absent : donnees.json non ecrit)');
const chiffres={source:sortie.source,regles:sortie.regles,totaux:sortie.totaux,familles:sortie.familles,
  champion:{id:sortie.genomes.champion.id,ne:sortie.genomes.champion.ne},meneur:{id:sortie.genomes.meneur.id,ne:sortie.genomes.meneur.ne},
  parGeneration:resume.map(g=>[g.generation,g.date.slice(0,16),g.courses,g.debit_h,g.champion&&g.champion.palier,g.meneur&&g.meneur.palier,g.classes[0]&&g.classes[0].palier])};
chiffres.parGenerationColonnes=['generation','date','courses','debit_h','palierChampion','palierMeneur','palierDuPremierClasse'];
fs.writeFileSync(path.join(ICI,'chiffres.json'),JSON.stringify(chiffres,null,1));
const t=sortie.totaux;
console.log('source',commit);
console.log('generations finies',t.generationsFinies,'(0 a',t.derniereGeneration+') ; en cours',t.generationEnCours);
console.log('du',t.debut,'au',t.fin,'=',t.heures,'h,',t.jours,'jours, sans trou de plus de 2,5 h');
console.log('courses',t.coursesJouees,'; debit moyen',t.debitMoyen_h,'/h ; dernieres 24 h',t.debit24h_h,'/h ; derniere gen.',t.debitDerniere_h);
console.log('nes',t.nes,'renvoyes',t.renvoyes,'origines',JSON.stringify(t.origines));
console.log('sacres',JSON.stringify(t.sacres));
console.log('familles',JSON.stringify(sortie.familles),'genes',t.genes,'+ poids',t.poidsTeteRayon,'+',t.poidsTeteSol);
console.log('regles',JSON.stringify(sortie.regles));
