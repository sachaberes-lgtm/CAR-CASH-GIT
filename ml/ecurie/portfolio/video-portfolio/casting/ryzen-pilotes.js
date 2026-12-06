/* (6/12/2026, casting de la video portfolio) LES PILOTES DE LA SELECTION DU RYZEN, generation par generation, lus dans git.
   La selection du Ryzen commite son etat a chaque generation sur sa branche (origin/evolution-ryzen, « generation N ») : population.json y donne le
   GENOME de chaque vivant et l'empreinte du pilote que le Ryzen a joue (shaPilote). Chaque genome est ecrit en pilote par ml/evolution/genome.js
   (ecrirePilote). LE CONTROLE : l'empreinte du pilote ecrit ici doit etre celle du Ryzen. Le code d'aujourd'hui (identique a la branche du Ryzen le
   6/12) suffit depuis la generation ~76 ; pour une generation plus ancienne, le modele du pilote a change depuis : le dossier ml/evolution du commit
   de cette generation est extrait (git archive) a cote des pilotes et c'est SON genome.js qui ecrit le pilote (--code-du-commit le force).
   La population qui a COURU la generation N est celle que le commit de la generation N-1 a laissee (population.json.generation === N) ; ses chiffres
   (palier moyen estime ahat, courses n, note F, figures et raccourcis par minute) sont dans generations.jsonl, ligne N, du commit de la generation N.
   usage (racine du depot, apres git fetch origin evolution-ryzen) :
     node ml/ecurie/portfolio/video-portfolio/casting/ryzen-pilotes.js --generation 215 --sortie <dossier> [--ids a,b] [--meilleurs 24] [--code-du-commit]
   Ecrit <dossier>/<id>.js (les pilotes, hors du depot) et <dossier>/generation-<N>.json (qui, d'ou, chiffres, empreintes). */
'use strict';
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const RACINE=path.resolve(__dirname,'..','..','..','..','..');
const BR=opt('branche','origin/evolution-ryzen'),N=+opt('generation',NaN),SORTIE=path.resolve(opt('sortie','.'));
if(!Number.isInteger(N)||N<1){console.error('--generation N (N >= 1)');process.exit(1);}
const git=(...a)=>execFileSync('git',a,{cwd:RACINE,maxBuffer:1<<30}).toString('utf8');

/* le commit de la generation n : « BOTS-ML evolution ryzen : generation n, ... » (le plus recent s'il y en a deux) */
const LOG=git('log',BR,'--format=%H %s').split('\n');
function commitDe(n){for(const l of LOG){const m=/^([0-9a-f]+) BOTS-ML evolution ryzen : generation (\d+),/.exec(l);if(m&&+m[2]===n)return m[1];}return null;}
const commit=commitDe(N-1),commitCh=commitDe(N);
if(!commit||!commitCh){console.error('pas de commit pour la generation '+(N-1)+' ou '+N+' sur '+BR+' (git fetch origin evolution-ryzen ?)');process.exit(1);}
const pop=JSON.parse(git('show',commit+':ml/evolution/etat/population.json'));
if(pop.generation!==N){console.error('population.json du commit '+commit.slice(0,12)+' : generation '+pop.generation+', pas '+N);process.exit(1);}
const ligne=git('show',commitCh+':ml/evolution/etat/generations.jsonl').trim().split('\n').map(l=>JSON.parse(l)).find(g=>g.generation===N);
if(!ligne){console.error('generations.jsonl : pas de ligne '+N);process.exit(1);}
const chiffres={};for(const p of ligne.population||[])chiffres[p.id]=p;
fs.mkdirSync(SORTIE,{recursive:true});

function outils(dossier){const Gn=require(path.join(dossier,'ml','evolution','genome')),C=require(path.join(dossier,'ml','evolution','commun'));
  const cfg=C.lireConfig();return {ecrire:g=>Gn.ecrirePilote(Gn.migrer?Gn.migrer(g):g,{cfg:cfg}),sha:t=>Gn.shaPilote(t)};}
let O=outils(RACINE),code='aujourd\'hui';
const essai=v=>{try{return O.sha(O.ecrire(v.genome))===v.shaPilote;}catch(e){return false;}};
if(A.includes('--code-du-commit')||!essai(pop.vivants[0])){
  const d=path.join(SORTIE,'code-'+commit.slice(0,12));
  if(!fs.existsSync(path.join(d,'ml','evolution','genome.js'))){fs.mkdirSync(d,{recursive:true});
    execFileSync('sh',['-c','git archive '+commit+' ml/evolution | tar -x -C "'+d+'"'],{cwd:RACINE});}
  O=outils(d);code='commit '+commit.slice(0,12);}

let V=pop.vivants.slice();
if(opt('ids',null)){const ids=opt('ids').split(',');V=V.filter(v=>ids.some(i=>v.id.startsWith(i)));}
V.sort((a,b)=>((chiffres[b.id]||{}).ahat||0)-((chiffres[a.id]||{}).ahat||0));
if(opt('meilleurs',null))V=V.slice(0,+opt('meilleurs'));
const sortie={generation:N,commit_population:commit.slice(0,12),commit_chiffres:commitCh.slice(0,12),code:code,branche:BR,date:ligne.date,
  epoque:pop.epoque,champion:ligne.champion||null,meneur:ligne.meneur||null,pilotes:[]};
for(const v of V){let texte=null,err=null;
  try{texte=O.ecrire(v.genome);}catch(e){err=e.message;}
  const sha=texte?O.sha(texte):null,f=path.join(SORTIE,v.id+'.js');
  if(texte)fs.writeFileSync(f,texte);
  const c=chiffres[v.id]||{};
  sortie.pilotes.push({id:v.id,ne:v.ne,origine:v.origine||null,parents:v.parents||[],ahat:c.ahat==null?null:c.ahat,n:c.n||0,F:c.F==null?null:c.F,
    figures_min:c.figures==null?null:c.figures,raccourcis_min:c.raccourcis==null?null:c.raccourcis,
    shaRyzen:v.shaPilote||null,shaIci:sha,pareil:!!(sha&&v.shaPilote&&sha===v.shaPilote),fichier:texte?f:null,erreur:err});}
fs.writeFileSync(path.join(SORTIE,'generation-'+N+'.json'),JSON.stringify(sortie,null,1));
console.log('generation '+N+' (population '+sortie.commit_population+', code '+code+', '+sortie.date+') : '+sortie.pilotes.length+' pilotes, '+sortie.pilotes.filter(p=>p.pareil).length+' identiques au Ryzen');
for(const p of sortie.pilotes)console.log(' ',p.id,'ne',p.ne,'ahat',p.ahat,'n',p.n,p.pareil?'PAREIL':'DIFFERENT '+(p.erreur||(p.shaRyzen||'').slice(0,12)+' / '+(p.shaIci||'').slice(0,12)));
