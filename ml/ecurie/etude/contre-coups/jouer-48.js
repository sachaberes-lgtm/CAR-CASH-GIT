#!/usr/bin/env node
/* ===== LE LANCEUR DES 48 GRAINES DE « LES CONTRE-COUPS » (30/11/2026, session principale) =====
   Les pilotes de l'agent (pilotes/<nom>.js) x 48 graines, LES MEMES que l'essai du handicap (6 000 000 + 37 x i, i = 0 a 47) : le temoin y est
   deja joue, la comparaison se fait graine par graine sans le rejouer. Une course = un processus (../delai-de-la-main/naturel/course.js) ;
   N a la fois ; graine par graine ; reprise : une course dont la partie est ecrite n'est pas rejouee (les 6 graines de l'essai de bon
   fonctionnement de l'agent sont gardees) ; journal-48.log et courses-48.jsonl. S'arrete seul. Aucun jeton.
   AVANT la premiere course : prediction.md et prediction-48.md doivent etre commitees et propres ; LE CONTROLE : le temoin rejoue sur la
   graine 6000000 doit rendre l'empreinte de course, de vues et de touches de l'essai du handicap. Sinon rien n'est joue.
   usage (depuis la racine du depot) : node ml/ecurie/etude/contre-coups/jouer-48.js --pilotes a,b [--n 4] */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib'),cp=require('child_process');
const ICI=__dirname,RACINE=path.resolve(ICI,'..','..','..','..');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const N=Math.max(1,+opt('n',4)|0),TMAX=900,NOMS=String(opt('pilotes','')).split(',').filter(Boolean);
if(!NOMS.length){console.error('usage : --pilotes a,b');process.exit(1);}
const REL='ml/ecurie/etude/contre-coups/';
const fichierDe=v=>v==='temoin'?'ml/ecurie/etude/echelle-de-bots/handicap-essai/pilotes/temoin.js':REL+'pilotes/'+v+'.js';
for(const v of NOMS)if(!fs.existsSync(path.join(RACINE,fichierDe(v)))){console.error('pilote introuvable : '+fichierDe(v));process.exit(1);}
const graineDe=i=>6000000+37*i,G_CONTROLE=6000000;
const COURSE=path.join(ICI,'..','delai-de-la-main','naturel','course.js');
const JOURNAL=path.join(ICI,'journal-48.log'),LIGNES=path.join(ICI,'courses-48.jsonl'),ERR=path.join(ICI,'sorties','erreurs-48');
const HANDICAP=path.join(ICI,'..','echelle-de-bots','handicap-essai','courses.jsonl');
function note(t){const l=new Date().toISOString()+' '+t;console.log(l);fs.appendFileSync(JOURNAL,l+'\n');}
const sortieDe=(v,g)=>path.join(ICI,'parties',v,g+'.json.gz');
function finie(f){if(!fs.existsSync(f))return false;try{const j=JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString('utf8'));return !!(j.resultat&&j.partie&&j.partie.ech);}catch(e){return false;}}
function propre(f){
  try{const c=cp.execFileSync('git',['log','-1','--format=%h','--',f],{cwd:RACINE,encoding:'utf8'}).trim();
    const s=cp.execFileSync('git',['status','--porcelain','--',f],{cwd:RACINE,encoding:'utf8'}).trim();return !!c&&!s;}catch(e){return false;}}
function lancer(v,g,sortie,fin){
  fs.mkdirSync(ERR,{recursive:true});fs.mkdirSync(path.dirname(sortie),{recursive:true});
  const err=fs.openSync(path.join(ERR,'err-'+v+'-'+g+'.txt'),'w');
  const p=cp.spawn(process.execPath,[COURSE,'--pilote',fichierDe(v),'--nom',v,'--graine',String(g),'--tmax',String(TMAX),'--sortie',sortie],{cwd:RACINE,stdio:['ignore','pipe',err]});
  let out='';p.stdout.on('data',d=>out+=d);
  const garde=setTimeout(()=>{try{p.kill();}catch(e){}},45*60*1000);
  p.on('close',code=>{clearTimeout(garde);fs.closeSync(err);let r=null;try{r=JSON.parse(out.trim().split('\n').pop());}catch(e){}fin(code,r);});
}
const C=[];for(let i=0;i<=47;i++)for(const v of NOMS)C.push({v,g:graineDe(i),i});
const pred=propre(REL+'prediction.md')&&propre(REL+'prediction-48.md')&&NOMS.every(v=>propre(fichierDe(v)));
note('LES CONTRE-COUPS, 48 GRAINES : '+C.length+' courses ('+NOMS.join(', ')+'), graines '+graineDe(0)+' a '+graineDe(47)+', tmax '+TMAX+' s, '+N+' a la fois');
note('deja finies : '+C.filter(c=>finie(sortieDe(c.v,c.g))).length+' ; predictions et pilotes commites et propres : '+(pred?'oui':'NON'));
if(!pred){note('REFUS.');process.exit(1);}
const ref=fs.readFileSync(HANDICAP,'utf8').trim().split('\n').map(l=>JSON.parse(l)).find(l=>l.variante==='temoin'&&l.graine===G_CONTROLE);
if(!ref){note('CONTROLE IMPOSSIBLE : la ligne du temoin, graine '+G_CONTROLE+', manque dans les courses de l essai du handicap');process.exit(1);}
lancer('temoin',G_CONTROLE,path.join(ICI,'sorties','controle-48','temoin-'+G_CONTROLE+'.json.gz'),(code,r)=>{
  const champs=['palier','survie_s','cause','pieces','empreinte','empreinteVues','empreinteTouches'];
  const diff=r?champs.filter(c=>r[c]!==ref[c]):['pas de resultat (code '+code+')'];
  note('controle '+G_CONTROLE+' : '+(diff.length?'DIFFERENT ('+diff.join(', ')+')':'identique aux courses de l essai du handicap ('+champs.map(c=>r[c]).join(' ')+')'));
  if(diff.length){note('ARRET : aucune course n est jouee');process.exit(1);}
  const reste=C.filter(c=>!finie(sortieDe(c.v,c.g)));let en=0,k=0,finies=0;
  note('depart : '+reste.length+' courses, '+N+' a la fois');
  const pousser=()=>{
    while(en<N&&k<reste.length){const c=reste[k++],f=sortieDe(c.v,c.g);en++;const t0=Date.now();
      lancer(c.v,c.g,f,(code2,r2)=>{en--;finies++;
        fs.appendFileSync(LIGNES,JSON.stringify(r2?Object.assign({i:c.i},r2):{variante:c.v,graine:c.g,i:c.i,echec:1,code:code2})+'\n');
        note(c.v+'@'+c.g+' '+(r2?'palier '+r2.palier+', '+r2.survie_s+' s, '+r2.cause:'ECHEC (code '+code2+')')+' ; '+Math.round((Date.now()-t0)/1000)+' s de mur ; '+finies+'/'+reste.length);
        if(k>=reste.length&&en===0)note('FIN');else pousser();});}
    if(!reste.length)note('FIN (rien a jouer)');};
  pousser();});
