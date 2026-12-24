/* Test du TÉMOIN « NI CODE NI MACHINE » de preparer-www.js (2026-12-24, équipe APP) — Node seul, rien n'est envoyé, www/ n'est pas touché.
   Le témoin doit (a) laisser passer le jeu d'aujourd'hui, (b) arrêter la fabrication dès qu'un mot du refus d'Apple du 21/12 (codes, machine à sous) ou une œuvre d'autrui revient, dans le script
   du jeu comme dans un fichier à côté, et le nommer. Le jeu est copié (clone APFS : aucune place prise), les mots y sont ajoutés, et la vraie fabrication tourne dessus.
   Lancer : node app-ios/outils/temoin-test.cjs   → « OK témoin » ou exit 1 avec le mot qui est passé. (Quatre fabrications : 5 min environ.) */
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),{spawnSync}=require('child_process');
const PW=path.join(__dirname,'..','preparer-www.js'),JEU=path.join(__dirname,'..','..','VERSION PRINCIPALE');
const TMP=fs.mkdtempSync(path.join(os.tmpdir(),'cashcar-temoin-'));
process.on('exit',()=>{try{fs.rmSync(TMP,{recursive:true,force:true});}catch(e){}});
const rate=m=>{console.error('✗ temoin-test : '+m);process.exit(1);};
const env=Object.assign({},process.env);delete env.COMPLET;delete env.CC_PUB_VRAIE;
const copie=n=>{const d=path.join(TMP,n);const r=spawnSync('cp',['-Rc',JEU,d],{encoding:'utf8'});if(r.status)rate('copie du jeu : '+r.stderr);return d;};
const joue=d=>spawnSync(process.execPath,[PW,'--jeu-fichier','--essai',d],{encoding:'utf8',timeout:600000,env,maxBuffer:64e6});
const ANCRE="const CC_BUILD='__CC_BUILD__';";
const ajoute=(d,f,mots)=>{const p=path.join(d,f);let t=fs.readFileSync(p,'utf8');const ligne='var ZZT_ESSAI='+JSON.stringify(mots)+';\n';
  if(f==='index.html'){if(t.split(ANCRE).length!==2)rate('ancre « '+ANCRE+' » introuvable dans index.html');t=t.replace(ANCRE,()=>ANCRE+'\n'+ligne);}else t+='\n'+ligne;fs.writeFileSync(p,t);};
const DANS_LE_JEU=['ENTRER UN CODE','Enter a code','un code secret','CODE INCONNU','RESTAURER UN CODE','code de sauvegarde','CODE CADEAU','codes cadeaux','Gift code','promo code','Saisis ton code','Redeem'],
  A_COTE=['MACHINE À SOUS','machines a sous','Slot machine','FINAL SPIN','Tout ou rien','Double or nothing','quitte ou double','CASINO','JACKPOT !','Blackjack','POKER','TRÈFLE','♠','🎰','🃏'],
  OEUVRES=['Ghostbusters']; /* une œuvre que la fabrication ne renomme pas elle-même (sinon c'est le compte des coupes qui l'arrête, pas le témoin) */
/* (a) la version saine */
const jette=n=>fs.rmSync(path.join(TMP,n),{recursive:true,force:true}); /* une seule copie du jeu à la fois sur le disque */
const a=joue(copie('sain'));jette('sain');
if(a.status!==0)rate('(a) le jeu d\'aujourd\'hui est refusé : '+(a.stderr||a.stdout).trim().slice(-600));
if(!/témoin « ni code ni machine » : 0 mot/.test(a.stdout))rate('(a) le témoin n\'a pas parlé');
console.log('  (a) version saine : elle passe, témoin à 0 mot');
/* (b), (c), (d) : chaque mot ajouté doit arrêter la fabrication et se lire dans le message */
for(const[nom,fichier,mots,phrase]of[['(b) dans le script du jeu','index.html',DANS_LE_JEU,/mots du refus Apple/],['(c) dans un fichier à côté','figures.js',A_COTE,/mots du refus Apple/],['(d) une œuvre d\'autrui','index.html',OEUVRES,/marques d'autrui/]]){
  const n='sale'+nom.charCodeAt(1),d=copie(n);ajoute(d,fichier,mots);const r=joue(d);jette(n);
  if(r.status===0)rate(nom+' : la fabrication aurait dû s\'arrêter');
  if(!phrase.test(r.stderr))rate(nom+' : arrêtée pour une autre raison : '+r.stderr.trim().slice(0,500));
  const passes=mots.filter(m=>{const re=new RegExp('['+'"«'+'][^\\n]*'+m.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i');return !re.test(r.stderr);});
  if(passes.length)rate(nom+' : non nommés : '+passes.join(' · ')+'\n'+r.stderr.slice(0,1500));
  const L=r.stderr.split('\n').filter(l=>/ : « /.test(l)&&!/preparer-www/.test(l)).length;
  if(L<mots.length)rate(nom+' : '+L+' alertes pour '+mots.length+' mots — un mot est passé\n'+r.stderr.slice(0,3000));
  console.log('  '+nom+' : arrêt (exit '+r.status+'), '+L+' alertes pour '+mots.length+' mots');}
console.log('OK témoin');
