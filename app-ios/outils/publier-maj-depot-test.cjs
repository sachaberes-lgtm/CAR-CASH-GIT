/* LA VRAIE PUBLICATION, JOUÉE DANS UN DÉPÔT JETABLE (2026-12-26, chasse aux bugs iOS, coque) — Node et git seuls, rien ne sort du Mac.
   publier-maj-test.cjs ne joue que `--local`. Ce test-ci joue le chemin SANS `--local`, celui qui touche la branche app-maj : dans un dépôt fabriqué pour l'occasion, dont le seul
   « GitHub » est un dossier du disque, avec le même crochet post-commit que le dépôt du Mac (il pousse tout seul chaque commit d'une branche). Il vérifie :
   (1) sans `--envoyer`, RIEN ne part, même avec ce crochet ; (2) l'édition préparée porte les VRAIES pubs, pas celles de TEST de Google ; (3) `--local`, lui, garde les pubs de test.
   Lancer : node app-ios/outils/publier-maj-depot-test.cjs   → « OK publier-maj (dépôt) » ou exit 1. (~1 min : deux fabrications en même temps.) */
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),{spawnSync,spawn}=require('child_process');
const APP=path.join(__dirname,'..'),RAC=path.join(APP,'..'),TMP=fs.mkdtempSync(path.join(os.tmpdir(),'cashcar-pmdepot-'));
process.on('exit',()=>{try{fs.rmSync(TMP,{recursive:true,force:true});}catch(e){}});
const fautes=[],dit=(ok,m)=>{console.log((ok?'  ✓ ':'  ✗ ')+m);if(!ok)fautes.push(m);},stop=m=>{console.error('✗ publier-maj (dépôt) : '+m);process.exit(1);};
/* les réglages de git du Mac n'entrent pas ici : ni crochets globaux, ni identité, ni adresse */
const ENV=Object.assign({},process.env,{GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_TERMINAL_PROMPT:'0'});delete ENV.CC_PUB_VRAIE;delete ENV.COMPLET;
const git=(a,cwd)=>{const r=spawnSync('git',a,{cwd,env:ENV,encoding:'utf8'});if(r.status!==0)throw new Error('git '+a.join(' ')+' : '+r.stderr);return r.stdout.trim();};
const loin=path.join(TMP,'distant.git'),depot=path.join(TMP,'depot'),copie=r=>fs.cpSync(path.join(RAC,r),path.join(depot,r),{recursive:true,mode:fs.constants.COPYFILE_FICLONE});
fs.mkdirSync(depot);git(['init','-q','--bare',loin],TMP);git(['init','-q','-b','travail'],depot);
git(['config','user.name','essai'],depot);git(['config','user.email','essai@exemple.test'],depot);git(['config','commit.gpgsign','false'],depot);git(['remote','add','origin',loin],depot);
/* « RIEN n'est envoyé » se juge sur ce dossier-là : on s'arrête net si l'adresse n'est pas la nôtre */
if(git(['remote','get-url','--push','origin'],depot)!==loin||git(['remote'],depot)!=='origin')stop('le dépôt jetable vise autre chose que son dossier local');
for(const r of ['app-ios/publier-maj.js','app-ios/preparer-www.js','app-ios/admob.json','app-ios/natif','app-ios/ressources','app-ios/outils','app-ios/ios/App/App/Info.plist','app-ios/ios/App/App.xcodeproj/project.pbxproj','outils'])copie(r);
git(['add','app-ios/publier-maj.js'],depot);git(['commit','-q','-m','le dépôt jetable'],depot);
/* le crochet du Mac, à un détail près : il pousse SANS partir en arrière-plan, pour juger juste après */
fs.writeFileSync(path.join(depot,'.git','hooks','post-commit'),'#!/bin/sh\nb=$(git symbolic-ref --short -q HEAD) || exit 0\ncase "$b" in main|master) exit 0;; esac\ngit push -q -u origin "$b" >/dev/null 2>&1\nexit 0\n',{mode:0o755});
const JEU=path.join(RAC,'VERSION PRINCIPALE'),pub=(args)=>new Promise(res=>{const p=spawn(process.execPath,[path.join(depot,'app-ios','publier-maj.js'),'--jeu',JEU,'--natif-min','1.1.0'].concat(args),{cwd:depot,env:ENV});let s='';p.stdout.on('data',d=>s+=d);p.stderr.on('data',d=>s+=d);p.on('close',c=>res({c,s}));});
const pubDe=(dest)=>{const L=JSON.parse(fs.readFileSync(path.join(dest,'latest.json'),'utf8')),e=L.manifest.find(x=>x.f==='index.html'),h=fs.readFileSync(path.join(dest,'f',e.h),'utf8'),m=h.match(/var CC_ADMOB=(\{[^;]*\});/);return m?JSON.parse(m[1]):null;};
(async()=>{
  const ESS=path.join(TMP,'essai'),[vraie,essai]=await Promise.all([pub([]),pub(['--local',ESS])]);
  if(vraie.c!==0)stop('la préparation aurait dû réussir : '+vraie.s.slice(-500));if(essai.c!==0)stop('l\'essai --local aurait dû réussir : '+essai.s.slice(-500));
  const branches=git(['branch','--list'],loin).split('\n').map(x=>x.replace(/^[* ]+/,'')).filter(Boolean);
  dit(branches.indexOf('app-maj')<0,'sans --envoyer, app-maj ne part pas sur GitHub (parti : '+(branches.join(', ')||'rien')+')');
  dit(git(['log','-1','--format=%s','app-maj'],depot).indexOf('Mise à jour en direct')===0,'le commit local est bien là');
  const V=pubDe(path.join(depot,'app-ios','build','app-maj')),T=pubDe(ESS);
  dit(!!V&&V.test===false,'l\'édition à publier porte les vraies pubs (CC_ADMOB.test = '+(V&&V.test)+')');
  dit(!!T&&T.test===true,'un essai --local garde les pubs de TEST de Google (CC_ADMOB.test = '+(T&&T.test)+')');
  if(fautes.length)stop(fautes.length+' faute(s)');
  console.log('OK publier-maj (dépôt)');
})().catch(e=>stop(e.stack||e));
