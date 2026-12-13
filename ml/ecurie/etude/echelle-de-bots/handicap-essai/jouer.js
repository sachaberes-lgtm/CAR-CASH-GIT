#!/usr/bin/env node
/* ===== LE LANCEUR DE L'ESSAI DU HANDICAP (28/11/2026, etude « l'echelle de bots », l'auteur des outils de l'essai) — ECRIT, PAS LANCE =====
   Une course = un processus (course.js), comme ../tri/jouer-tri.sh ; N courses a la fois (2 par defaut) ; reprise : une course dont la partie
   est deja ecrite (parties/<variante>/<graine>.json.gz, renommee seulement une fois finie) n'est pas rejouee ; un journal (journal.log) et une
   ligne par course (courses.jsonl).
   Les graines du plan : 6 000 000 + 37 x i, i = 0 a 47 (etape 1) ; i = 48 a 191 sont reservees a l'etape 2 (--de / --a).
   Ordre : graine par graine, les six variantes de chaque graine a la suite (un arret en route laisse des lots equilibres).
   AVANT la premiere course :
     · LE CONTROLE : le temoin rejoue sur 2 graines de la vague 1 du banc (4000000, 4000037) doit rendre les empreintes de course, de vues et de
       touches que le banc a gardees (ml/evolution/banc/etat/courses-2026-48.jsonl, id « temoin ») ; sinon tout s'arrete ;
     · prediction.md doit etre COMMITE et non modifie depuis (git) ; sinon le lanceur refuse (option --prediction-non-commitee pour passer outre,
       et cela s'ecrit au journal).
   usage (depuis la racine du depot ; jamais de chemin /c/… sous Git Bash) :
     node ml/ecurie/etude/echelle-de-bots/handicap-essai/jouer.js --verifier        A BLANC : liste les courses, verifie pilotes, graines, controle, prediction ; ne joue rien
     node ml/ecurie/etude/echelle-de-bots/handicap-essai/jouer.js [--n 2] [--de 0] [--a 47] [--variantes temoin,fautes] [--tmax 900] [--sans-controle]
   Ne jamais lancer pendant une vague du banc sans avoir regarde la charge du PC. */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib'),cp=require('child_process');
const ICI=__dirname,RACINE=path.resolve(ICI,'..','..','..','..','..');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;},a=k=>A.indexOf('--'+k)>=0;
const N=Math.max(1,+opt('n',2)|0),DE=+opt('de',0)|0,JUSQUA=+opt('a',47)|0,TMAX=+opt('tmax',900),VERIF=a('verifier');
const TABLE=JSON.parse(fs.readFileSync(path.join(ICI,'variantes.json'),'utf8'));
const NOMS=opt('variantes',null)?opt('variantes').split(','):TABLE.variantes.map(v=>v.nom);
const BASE=6000000,PAS=37,graineDe=i=>BASE+PAS*i;
const CONTROLE=[4000000,4000037],BANC_LIGNES=path.join(RACINE,'ml','evolution','banc','etat','courses-2026-48.jsonl');
const JOURNAL=path.join(ICI,'journal.log'),LIGNES=path.join(ICI,'courses.jsonl'),ERR=path.join(ICI,'sorties');
const rel=f=>path.relative(RACINE,f).split(path.sep).join('/');
function note(t){const l=new Date().toISOString()+' '+t;console.log(l);if(!VERIF)fs.appendFileSync(JOURNAL,l+'\n');}
const sortieDe=(v,g)=>path.join(ICI,'parties',v,g+'.json.gz');
function finie(f){if(!fs.existsSync(f))return false;try{const j=JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString('utf8'));return !!(j.resultat&&j.partie&&j.partie.ech);}catch(e){return false;}}

/* ----- les verifications, communes au mode a blanc et au vrai depart ----- */
function verifier(){
  const pb=[],L=[];
  for(const n of NOMS)if(!TABLE.variantes.some(v=>v.nom===n))pb.push('variante inconnue : '+n);
  if(!(DE>=0&&JUSQUA>=DE&&JUSQUA<=191))pb.push('plage de graines : i de '+DE+' a '+JUSQUA+' (0 a 191)');
  if(DE<48&&JUSQUA>47)pb.push('la plage melange l\'etape 1 (i 0..47) et l\'etape 2 (48..191)');
  /* les textes : ceux de pilotes/ ont l'empreinte de variantes.json, et fabriquer.js les refait a l'identique */
  const Gn=require(path.join(RACINE,'ml','evolution','genome')),Fb=require(path.join(ICI,'fabriquer'));
  for(const v of TABLE.variantes){const f=path.join(ICI,v.fichier);
    if(!fs.existsSync(f)){pb.push(v.fichier+' manque (node fabriquer.js)');continue;}
    const t=fs.readFileSync(f,'utf8'),s=Gn.shaPilote(t),re=Fb.fabriquer(v.nom);
    const ok=s===v.shaPilote&&re.texte===t&&re.shaPilote===v.shaPilote;if(!ok)pb.push(v.nom+' : le texte de pilotes/ ou fabriquer.js a change ('+s.slice(0,12)+' / '+v.shaPilote.slice(0,12)+')');
    L.push('  '+v.nom.padEnd(12)+' '+v.fichier.padEnd(24)+' pilote '+v.shaPilote.slice(0,12)+' genome '+v.genome+(v.nom==='temoin'?(TABLE.temoin.identiqueAuBanc?' (= le temoin de la vague 1, octet pour octet)':' (DIFFERENT du banc)'):'')+(ok?'':'  ⚠'));}
  if(!TABLE.temoin.identiqueAuBanc)pb.push('le temoin n\'est pas le pilote du banc');
  /* le controle : les deux lignes du banc */
  const B=fs.existsSync(BANC_LIGNES)?fs.readFileSync(BANC_LIGNES,'utf8').trim().split('\n').map(l=>JSON.parse(l)):[];
  const temoin=TABLE.variantes.find(v=>v.nom==='temoin');
  const ref=CONTROLE.map(g=>B.find(l=>l.id==='temoin'&&l.graine===g&&l.pilote===temoin.shaPilote&&l.mesuree));
  ref.forEach((l,k)=>{if(!l)pb.push('controle : la ligne du temoin, graine '+CONTROLE[k]+', manque dans '+rel(BANC_LIGNES));});
  /* la prediction : commitee et propre */
  let pred='?';
  try{const f=rel(path.join(ICI,'prediction.md'));
    const c=cp.execFileSync('git',['log','-1','--format=%h %ci','--',f],{cwd:RACINE,encoding:'utf8'}).trim();
    const s=cp.execFileSync('git',['status','--porcelain','--',f],{cwd:RACINE,encoding:'utf8'}).trim();
    pred=c?(s?'commitee ('+c+') MAIS modifiee depuis':'commitee ('+c+'), propre'):(fs.existsSync(path.join(ICI,'prediction.md'))?'ecrite, PAS commitee':'ABSENTE');}catch(e){pred='git illisible : '+e.message;}
  const predOk=/propre$/.test(pred);
  /* les courses */
  const C=[];for(let i=DE;i<=JUSQUA;i++)for(const v of NOMS)C.push({v,g:graineDe(i),i});
  const faites=C.filter(c=>finie(sortieDe(c.v,c.g))).length;
  return {pb,L,ref,pred,predOk,C,faites};
}
function resume(R){
  const par={};for(const c of R.C)par[c.v]=(par[c.v]||0)+1;
  const out=['L\'ESSAI DU HANDICAP : '+R.C.length+' courses ('+Object.entries(par).map(e=>e[0]+' '+e[1]).join(', ')+'), tmax '+TMAX+' s, '+N+' a la fois',
    'graines : i = '+DE+' a '+JUSQUA+', soit '+graineDe(DE)+' a '+graineDe(JUSQUA)+' (pas '+PAS+', reste '+(BASE%PAS)+' modulo 37)',
    'deja finies (reprise) : '+R.faites+' ; a jouer : '+(R.C.length-R.faites),
    'les pilotes :'].concat(R.L,[
    'le controle (avant tout) : temoin sur '+CONTROLE.join(' et ')+' ; attendu (banc) : '+R.ref.map((l,k)=>l?CONTROLE[k]+' palier '+l.palier+', '+l.survie_s+' s, empreintes '+l.empreinte+'/'+l.empreinteVues+'/'+l.empreinteTouches:CONTROLE[k]+' ?').join(' ; '),
    'prediction.md : '+R.pred,
    'les 6 premieres courses : '+R.C.slice(0,6).map(c=>c.v+'@'+c.g).join(', ')+' … la derniere : '+(R.C.length?R.C[R.C.length-1].v+'@'+R.C[R.C.length-1].g:'-')]);
  if(R.pb.length)out.push('PROBLEMES : '+R.pb.join(' ; '));
  return out;}

/* ----- une course, dans son processus ----- */
function lancer(v,g,sortie,fin){
  fs.mkdirSync(ERR,{recursive:true});
  const err=fs.openSync(path.join(ERR,'err-'+v+'-'+g+'.txt'),'w');
  const p=cp.spawn(process.execPath,[path.join(ICI,'course.js'),'--variante',v,'--graine',String(g),'--tmax',String(TMAX)].concat(sortie?['--sortie',sortie]:[]),
    {cwd:RACINE,stdio:['ignore','pipe',err]});
  let out='';p.stdout.on('data',d=>out+=d);
  const garde=setTimeout(()=>{try{p.kill();}catch(e){}},45*60*1000); /* 45 min de mur au plus : une course de 900 s de jeu en prend bien moins */
  p.on('close',code=>{clearTimeout(garde);fs.closeSync(err);let r=null;try{r=JSON.parse(out.trim().split('\n').pop());}catch(e){}fin(code,r);});
}
function controle(fini){
  const R=verifier(),ref=R.ref;if(ref.some(l=>!l)){note('CONTROLE IMPOSSIBLE : lignes du banc manquantes');return fini(false);}
  let k=0,ok=true;
  const suivant=()=>{if(k>=CONTROLE.length)return fini(ok);const g=CONTROLE[k],l=ref[k];k++;
    const f=path.join(ICI,'controle','temoin-'+g+'.json.gz');
    lancer('temoin',g,f,(code,r)=>{
      const champs=['palier','survie_s','cause','pieces','empreinte','empreinteVues','empreinteTouches'];
      const diff=r?champs.filter(c=>r[c]!==l[c]):['pas de resultat (code '+code+')'];
      if(diff.length)ok=false;
      note('controle '+g+' : '+(diff.length?'DIFFERENT ('+diff.map(c=>r?c+' '+r[c]+' / banc '+l[c]:c).join(', ')+')':'identique au banc ('+champs.map(c=>r[c]).join(' ')+')'));
      suivant();});};
  suivant();
}
const R=verifier();
if(VERIF){console.log(resume(R).join('\n'));console.log('A BLANC : rien n\'a ete joue.');process.exit(R.pb.length?1:0);}
if(R.pb.length){console.log(resume(R).join('\n'));console.log('REFUS : problemes ci-dessus.');process.exit(1);}
if(!R.predOk){if(!a('prediction-non-commitee')){console.log('REFUS : prediction.md doit etre commitee et propre avant la premiere course ('+R.pred+').');process.exit(1);}
  note('⚠ depart avec prediction.md '+R.pred+' (--prediction-non-commitee)');}
for(const l of resume(R))note(l);
const partir=()=>{
  const reste=R.C.filter(c=>!finie(sortieDe(c.v,c.g)));let en=0,k=0,finies=0;
  note('depart : '+reste.length+' courses, '+N+' a la fois');
  const pousser=()=>{
    while(en<N&&k<reste.length){const c=reste[k++],f=sortieDe(c.v,c.g);en++;const t0=Date.now();
      lancer(c.v,c.g,f,(code,r)=>{en--;finies++;
        const ligne=r?Object.assign({i:c.i},r):{variante:c.v,graine:c.g,i:c.i,echec:1,code:code};
        fs.appendFileSync(LIGNES,JSON.stringify(ligne)+'\n');
        note(c.v+'@'+c.g+' '+(r?'palier '+r.palier+', '+r.survie_s+' s, '+r.cause:'ECHEC (code '+code+')')+' ; '+Math.round((Date.now()-t0)/1000)+' s de mur ; '+finies+'/'+reste.length);
        if(k>=reste.length&&en===0)note('FIN');else pousser();});}
    if(!reste.length)note('FIN (rien a jouer)');};
  pousser();};
if(a('sans-controle')){note('⚠ sans le controle (--sans-controle)');partir();}
else controle(ok=>{if(!ok){note('ARRET : le controle ne rend pas les empreintes du banc, aucune course de l\'essai n\'est jouee');process.exit(1);}partir();});
