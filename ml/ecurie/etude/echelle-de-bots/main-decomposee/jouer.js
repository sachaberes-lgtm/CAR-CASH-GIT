#!/usr/bin/env node
/* ===== LE LANCEUR DE « LA MAIN DECOMPOSEE » (28/11/2026 au soir, session principale) =====
   6 variantes x 48 graines = 288 courses, sur LES MEMES graines que l'essai du handicap (6 000 000 + 37 x i, i = 0 a 47) : le temoin, la main
   machine et main-lente y sont deja joues, la comparaison se fait graine par graine sans rejouer.
   Une course = un processus (course.js) ; N a la fois (2 par defaut) ; graine par graine (un arret en route laisse des lots equilibres) ;
   reprise : une course dont la partie est ecrite n'est pas rejouee ; journal.log et courses.jsonl.
   AVANT la premiere course :
     · prediction.md doit etre commitee et propre (git) ;
     · LE CONTROLE : le temoin rejoue sur la graine 6000000 doit rendre l'empreinte de course, de vues et de touches que l'essai du handicap a
       ecrite (../handicap-essai/courses.jsonl) : meme jeu, meme simulateur, meme instrument. Sinon rien n'est joue.
   --apres-fin <journal> : attend que la derniere ligne de ce journal finisse par « FIN » (l'essai du handicap) avant de partir.
   usage (depuis la racine du depot) : node ml/ecurie/etude/echelle-de-bots/main-decomposee/jouer.js [--n 2] [--de 0] [--a 47] [--apres-fin f] [--verifier] */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib'),cp=require('child_process');
const ICI=__dirname,RACINE=path.resolve(ICI,'..','..','..','..','..');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;},a=k=>A.indexOf('--'+k)>=0;
const N=Math.max(1,+opt('n',2)|0),DE=+opt('de',0)|0,JUSQUA=+opt('a',47)|0,TMAX=900,VERIF=a('verifier'),APRES=opt('apres-fin',null);
const TABLE=JSON.parse(fs.readFileSync(path.join(ICI,'variantes.json'),'utf8')),NOMS=TABLE.variantes.map(v=>v.nom);
const graineDe=i=>6000000+37*i,G_CONTROLE=6000000;
const JOURNAL=path.join(ICI,'journal.log'),LIGNES=path.join(ICI,'courses.jsonl'),ERR=path.join(ICI,'sorties');
const HANDICAP=path.join(ICI,'..','handicap-essai','courses.jsonl');
function note(t){const l=new Date().toISOString()+' '+t;console.log(l);if(!VERIF)fs.appendFileSync(JOURNAL,l+'\n');}
const sortieDe=(v,g)=>path.join(ICI,'parties',v,g+'.json.gz');
function finie(f){if(!fs.existsSync(f))return false;try{const j=JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString('utf8'));return !!(j.resultat&&j.partie&&j.partie.ech);}catch(e){return false;}}
function predictionPropre(){
  const f=path.relative(RACINE,path.join(ICI,'prediction.md')).split(path.sep).join('/');
  try{const c=cp.execFileSync('git',['log','-1','--format=%h','--',f],{cwd:RACINE,encoding:'utf8'}).trim();
    const s=cp.execFileSync('git',['status','--porcelain','--',f],{cwd:RACINE,encoding:'utf8'}).trim();return !!c&&!s;}catch(e){return false;}}
function textesIntacts(){
  const Gn=require(path.join(RACINE,'ml','evolution','genome')),Fb=require(path.join(ICI,'fabriquer'));
  return TABLE.variantes.filter(v=>{const t=fs.readFileSync(path.join(ICI,v.fichier),'utf8');return Gn.shaPilote(t)!==v.shaPilote||Fb.fabriquer(v.nom).texte!==t;}).map(v=>v.nom);}
function lancer(v,g,sortie,fin){
  fs.mkdirSync(ERR,{recursive:true});
  const err=fs.openSync(path.join(ERR,'err-'+v+'-'+g+'.txt'),'w');
  const p=cp.spawn(process.execPath,[path.join(ICI,'course.js'),'--variante',v,'--graine',String(g),'--tmax',String(TMAX)].concat(sortie?['--sortie',sortie]:[]),
    {cwd:RACINE,stdio:['ignore','pipe',err]});
  let out='';p.stdout.on('data',d=>out+=d);
  const garde=setTimeout(()=>{try{p.kill();}catch(e){}},45*60*1000);
  p.on('close',code=>{clearTimeout(garde);fs.closeSync(err);let r=null;try{r=JSON.parse(out.trim().split('\n').pop());}catch(e){}fin(code,r);});
}
const C=[];for(let i=DE;i<=JUSQUA;i++)for(const v of NOMS)C.push({v,g:graineDe(i),i});
const abimes=textesIntacts(),pred=predictionPropre();
const tete=['LA MAIN DECOMPOSEE : '+C.length+' courses ('+NOMS.join(', ')+'), graines '+graineDe(DE)+' a '+graineDe(JUSQUA)+', tmax '+TMAX+' s, '+N+' a la fois',
  'deja finies : '+C.filter(c=>finie(sortieDe(c.v,c.g))).length,'prediction.md commitee et propre : '+(pred?'oui':'NON'),
  'textes des pilotes : '+(abimes.length?'CHANGES ('+abimes.join(', ')+')':'intacts')];
if(VERIF){console.log(tete.join('\n'));console.log('A BLANC : rien n\'a ete joue.');process.exit(abimes.length||!pred?1:0);}
if(abimes.length||!pred){console.log(tete.join('\n'));console.log('REFUS.');process.exit(1);}
function partir(){
  for(const l of tete)note(l);
  const ref=fs.readFileSync(HANDICAP,'utf8').trim().split('\n').map(l=>JSON.parse(l)).find(l=>l.variante==='temoin'&&l.graine===G_CONTROLE);
  if(!ref){note('CONTROLE IMPOSSIBLE : la ligne du temoin, graine '+G_CONTROLE+', manque dans l\'essai du handicap');process.exit(1);}
  lancer('temoin',G_CONTROLE,path.join(ICI,'controle','temoin-'+G_CONTROLE+'.json.gz'),(code,r)=>{
    const champs=['palier','survie_s','cause','pieces','empreinte','empreinteVues','empreinteTouches'];
    const diff=r?champs.filter(c=>r[c]!==ref[c]):['pas de resultat (code '+code+')'];
    note('controle '+G_CONTROLE+' : '+(diff.length?'DIFFERENT ('+diff.join(', ')+')':'identique a l\'essai du handicap ('+champs.map(c=>r[c]).join(' ')+')'));
    if(diff.length){note('ARRET : aucune course n\'est jouee');process.exit(1);}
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
}
if(APRES){
  const pret=()=>{try{const t=fs.readFileSync(APRES,'utf8').trim().split('\n');return / FIN( |$)/.test(t[t.length-1]);}catch(e){return false;}};
  console.log(new Date().toISOString()+' attente de la fin de '+APRES);
  const tic=setInterval(()=>{if(pret()){clearInterval(tic);partir();}},30000);if(pret()){clearInterval(tic);partir();}
}else partir();
