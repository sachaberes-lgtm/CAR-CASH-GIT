#!/usr/bin/env node
/* ===== PUBLIER LES BOTS DE L'APP (2026-12-16, session maj-bots-serveur : « les joueurs de l'App Store reçoivent les nouveaux bots par le serveur, sans mise à jour de l'app ») =====
   Fabrique, à partir d'un dossier SOURCE (logique.js + donnees.json + pilotes/ facultatifs), le PAQUET DE BOTS que l'app lit sur le serveur de salles :
     <sortie>/manifeste.json   {corps:"<texte JSON>", sig:"<base64>"} : la signature ECDSA P-256 / SHA-256 du texte `corps`, au format de WebCrypto (r||s, 64 octets)
     <sortie>/f/<sha256>       chaque fichier rangé par son empreinte (un fichier inchangé n'est jamais renvoyé)
   Le corps : {format:'bots-app-1', contrat, numero, version, date, retrait?, fichiers:[{f,h,o}], logique, donnees, pilotes:[{niveau,f,etalon}]}.
   L'app (code/multi/bots-maj.js) ne prend un paquet que si : la signature est bonne (clé publique embarquée), le format et le contrat sont les siens, le numéro
   est plus haut que celui qu'elle a, chaque fichier a son empreinte et sa taille, et l'autotest passe. Sinon : les bots embarqués.

   node outils/multi/publier-bots-app.cjs --cle-neuve                 fabrique la paire de clés (privée : ~/.cashcar/bots-app/cle-privee.pem, JAMAIS dans le dépôt) et dit la publique à embarquer
   node outils/multi/publier-bots-app.cjs --numero 2 [--source D] [--sortie D] [--pilotes ml/paquet] [--retrait]
        --source   le dossier du paquet (défaut serveur-multi/bots-app/source)
        --sortie   où écrire (défaut serveur-multi/bots-app/publie : ce que le serveur sert, `GET /bots-app/…`)
        --pilotes  ajoute les pilotes livrés d'un ml/paquet (index.json) : leur JS (génome compris) + une vue étalon et la réponse attendue
        --retrait  un paquet VIDE qui dit à l'app de revenir aux bots embarqués (l'interrupteur d'urgence) ; il prend lui aussi un numéro neuf
        --cle      la clé privée (défaut ~/.cashcar/bots-app/cle-privee.pem)
   Rien n'est envoyé : la sortie est un dossier. Les joueurs ne la reçoivent qu'une fois le serveur Render redéployé (branche serveur-public), sur le oui de Sacha. */
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),crypto=require('crypto');
const RACINE=path.resolve(__dirname,'..','..');
const arg=(k,d)=>{const i=process.argv.indexOf(k);return i>=0?(process.argv[i+1]||''):d;},a=k=>process.argv.includes(k);
const meurt=m=>{console.error('\n✗ publier-bots-app : '+m+'\n');process.exit(1);};
const CLE=path.resolve(arg('--cle',path.join(os.homedir(),'.cashcar','bots-app','cle-privee.pem')));
const FORMAT='bots-app-1',CONTRAT=1;

if(a('--cle-neuve')){
  if(fs.existsSync(CLE))meurt('une clé existe déjà : '+CLE+' (on ne l\'écrase jamais : la perdre, c\'est ne plus pouvoir publier pour les apps déjà installées)');
  const {privateKey,publicKey}=crypto.generateKeyPairSync('ec',{namedCurve:'P-256'});
  fs.mkdirSync(path.dirname(CLE),{recursive:true,mode:0o700});
  fs.writeFileSync(CLE,privateKey.export({type:'pkcs8',format:'pem'}),{mode:0o600});
  console.log('✓ clé privée : '+CLE+' (à sauvegarder hors du Mac)\n  clé publique à embarquer (BOTSMAJ.CLE) :\n  '+publicKey.export({type:'spki',format:'der'}).toString('base64'));
  process.exit(0);
}

/* une fonction pour les bancs : signer un texte avec une clé donnée */
function signer(texte,clePem){ return crypto.sign('sha256',Buffer.from(texte,'utf8'),{key:clePem,dsaEncoding:'ieee-p1363'}).toString('base64'); }
function sha(b){ return crypto.createHash('sha256').update(b).digest('hex'); }

/* LE PILOTE DANS LE BAC, comme l'app le charge (code/multi/bots-maj.js, compilerPilote) : pour calculer la réponse attendue de la vue étalon */
function compilerPilote(src){
  const m={exports:{}};
  /* eslint-disable-next-line no-new-func */
  new Function('module','exports','require','window','document','fetch','XMLHttpRequest','WebSocket','localStorage','indexedDB','navigator','location','process','globalThis','self',src)(m,m.exports);
  return m.exports;
}
/* la vue étalon d'un pilote : une vue « sol » au milieu d'une ligne droite (tous les nombres d'une vue de ml/bot/yeux.js qui comptent à l'arrêt) ; s'il la refuse, le mode menu */
const VUES=[
  {mode:'sol',t:12.5,vitesse:48,demi:28,lat:0,cap:0,volant:0,nitro:1,jauge:1,virage:0,route:[],pieces:[],fruits:[],orbes:[],radar:null,dessous:null,palier:12},
  {mode:'menu',t:0}
];
function etalonDe(src){
  for(const vue of VUES){
    try{ const P=compilerPilote(src); if(!P||typeof P.decide!=='function')return null;
      const r=P.decide(JSON.parse(JSON.stringify(vue)),{}); return {vue,attendu:r===undefined?null:JSON.parse(JSON.stringify(r))}; }catch(e){}
  }
  return null;
}

function publier(o){
  const SRC=path.resolve(o.source),OUT=path.resolve(o.sortie),numero=o.numero|0;
  if(!(numero>0))throw new Error('--numero <entier ≥ 1> : il doit monter à chaque publication (l\'app refuse un numéro qu\'elle a déjà ou plus bas)');
  const ancien=(()=>{try{return JSON.parse(JSON.parse(fs.readFileSync(path.join(OUT,'manifeste.json'),'utf8')).corps);}catch(e){return null;}})();
  if(ancien&&numero<=ancien.numero&&!o.force)throw new Error('numéro '+numero+' ≤ celui déjà publié dans '+OUT+' ('+ancien.numero+')');
  fs.mkdirSync(path.join(OUT,'f'),{recursive:true});
  const fichiers=[];
  const ranger=(rel,b)=>{const h=sha(b);fichiers.push({f:rel,h,o:b.length});const c=path.join(OUT,'f',h);if(!fs.existsSync(c))fs.writeFileSync(c,b);return h;};
  const corps={format:FORMAT,contrat:CONTRAT,numero,version:o.version||('bots-'+numero),date:new Date().toISOString(),fichiers,pilotes:[]};
  if(o.retrait){corps.retrait=true;}
  else{
    const lo=path.join(SRC,'logique.js'),dn=path.join(SRC,'donnees.json');
    if(!fs.existsSync(lo))throw new Error('pas de logique.js dans '+SRC);
    ranger('logique.js',fs.readFileSync(lo)); corps.logique='logique.js';
    if(fs.existsSync(dn)){const b=fs.readFileSync(dn);JSON.parse(b.toString('utf8'));ranger('donnees.json',b);corps.donnees='donnees.json';}
    if(o.pilotes){
      const P=path.resolve(o.pilotes),idx=JSON.parse(fs.readFileSync(path.join(P,'index.json'),'utf8'));
      for(const b of idx.bots){
        const src=fs.readFileSync(path.join(P,b.pilote)),rel='pilotes/'+path.basename(b.pilote);
        const et=etalonDe(src.toString('utf8'));
        if(!et)throw new Error('le pilote '+b.pilote+' ne se charge pas dans le bac de l\'app (pas de decide, ou il lève une erreur)');
        ranger(rel,src); corps.pilotes.push({niveau:b.niveau,id:b.id,f:rel,etalon:et});
      }
    }
  }
  const texte=JSON.stringify(corps),pem=o.clePem||fs.readFileSync(o.cle||CLE,'utf8');
  const man={corps:texte,sig:signer(texte,pem)};
  fs.writeFileSync(path.join(OUT,'manifeste.json'),JSON.stringify(man)+'\n');
  return corps;
}

module.exports={publier,signer,sha,compilerPilote,etalonDe,FORMAT,CONTRAT};

if(require.main===module){
  const numero=+arg('--numero',0);
  if(!fs.existsSync(CLE)&&!a('--cle'))meurt('pas de clé privée ('+CLE+') : --cle-neuve la fabrique (une seule fois), ou --cle <fichier>');
  try{
    const c=publier({numero,version:arg('--version',null),source:arg('--source',path.join(RACINE,'serveur-multi','bots-app','source')),
      sortie:arg('--sortie',path.join(RACINE,'serveur-multi','bots-app','publie')),pilotes:arg('--pilotes',null),retrait:a('--retrait'),cle:CLE,force:a('--force')});
    const o=c.fichiers.reduce((s,f)=>s+f.o,0);
    console.log('✓ paquet de bots n° '+c.numero+' ('+c.version+')'+(c.retrait?' — RETRAIT : les apps reviendront aux bots embarqués':'')+' : '+c.fichiers.length+' fichier(s), '+(o/1024).toFixed(1)+' Ko'+
      (c.pilotes.length?', pilotes : '+c.pilotes.map(p=>p.niveau).join(', '):''));
    console.log('  rien n\'est envoyé : les joueurs le recevront quand le serveur Render servira ce dossier (redéploiement de serveur-public, sur le oui de Sacha).');
  }catch(e){meurt(e.message);}
}
