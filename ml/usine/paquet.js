/* ===== L'USINE : LE PAQUET (10/12/2026) =====
   ml/paquet/ est LE CONTRAT DE LIVRAISON : le seul dossier que le jeu lit. Un fichier <niveau>.json par niveau de bot, le pilote pret a
   charger dans pilotes/, un index, et l'historique de tout ce qui y est entre. Le detail du contrat : ml/paquet/LISEZ-MOI.md.
   UNE FICHE NE CHANGE QUE D'UN COUP : le pilote est d'abord ecrit sous un nom neuf (pilotes/<niveau>-<id>.js, jamais reecrit), puis la fiche
   est remplacee par un renommage. Une coupure de courant laisse donc soit l'ancienne fiche entiere, soit la nouvelle entiere. */
'use strict';
const fs=require('fs'),path=require('path');
const U=require('./commun'),{Gn,Cm,RACINE,PAQUET}=U;
const FORMAT='paquet-bot-1';
const fFiche=n=>path.join(PAQUET,n+'.json'),fIndex=path.join(PAQUET,'index.json'),fJournal=path.join(PAQUET,'historique','journal.jsonl');
/* (relecture du 10/12, B1) UNE FICHE ILLISIBLE N'EST PAS UNE FICHE ABSENTE. lire rend null seulement si le fichier n'existe pas ; une fiche
   abimee (marqueurs de conflit apres un git merge, coupure de courant) LEVE : personne ne doit la prendre pour « aucun titulaire » et poser
   un champion sans duel par-dessus. */
function lire(n){
  let t;try{t=fs.readFileSync(fFiche(n),'utf8');}catch(e){if(e.code==='ENOENT')return null;throw new Error('ml/paquet/'+n+'.json illisible : '+e.message);}
  let f;try{f=JSON.parse(t);}catch(e){throw new Error('ml/paquet/'+n+'.json est abime (conflit de fusion git ? coupure de courant ?) : '+e.message+' — le reparer a la main ou reprendre la derniere fiche de ml/paquet/historique/'+n+'/');}
  if(!f||f.format!==FORMAT||!f.pilote||!f.pilote.sha||!f.pilote.fichier)throw new Error('ml/paquet/'+n+'.json n\'a pas le format '+FORMAT);
  return f;
}
const niveaux=()=>{try{return fs.readdirSync(PAQUET).filter(f=>/\.json$/.test(f)&&f!=='index.json').map(f=>f.replace(/\.json$/,'')).sort();}catch(e){return [];}};
const textePilote=f=>fs.readFileSync(path.join(PAQUET,...f.pilote.fichier.split('/')),'utf8');
const cheminPilote=f=>path.join(PAQUET,...f.pilote.fichier.split('/'));

/* ---------- UN GENOME -> LE TEXTE D'UN PILOTE (pour prouver qu'une fiche est coherente : son genome redonne son pilote) ---------- */
/* le pilote tout public : exactement ce qu'ecrit la selection des bots (ml/evolution) */
function textePublic(genome){return Gn.ecrirePilote(genome,{cfg:Cm.lireConfig(null)});}
/* le pilote de l'expert : la meme fabrication que ml/ecurie/expert/expert.js (texteDe) : la main de machine a la place du profil, puis les
   retouches de la config (la regle de frein...), ou {{cle}} prend la valeur du reglage d'expert de ce pilote */
const RE_PROFIL=/const PROFIL=\{\n[\s\S]*?\n\};/g;
const PROFIL_MACHINE='const PROFIL={\n  modele:\'machine\',graine:1,\n  chance:{prend:1,palierMin:REGLAGES.chancePalierMin}\n};';
function texteExpert(genome,x,cfgExpert){
  const cfg=Object.assign({},Cm.lireConfig(null),{temoin:'c0025'},cfgExpert.mutation||{});
  const d=Gn.valider(genome,cfg);if(d)throw new Error('genome non conforme : '+d);
  let t=Gn.ecrirePilote(genome,{cfg});
  if((t.match(RE_PROFIL)||[]).length!==1)throw new Error('le texte du pilote ne porte pas un bloc PROFIL et un seul');
  t=t.replace(RE_PROFIL,()=>PROFIL_MACHINE);
  for(const R of cfgExpert.retouches||[]){
    if(t.split(R.cherche).length-1!==1)throw new Error('retouche « '+R.nom+' » : le texte cherche n\'apparait pas une fois et une seule');
    const neuf=R.remplace.replace(/\{\{(\w+)\}\}/g,(m,c)=>{if(!x||!(c in x))throw new Error('retouche « '+R.nom+' » : reglage d\'expert inconnu {{'+c+'}}');return String(x[c]);});
    t=t.replace(R.cherche,()=>neuf);}
  return t;
}
const idRetouches=cfgExpert=>U.sha1(JSON.stringify(cfgExpert.retouches||[])).slice(0,12);
function texteDepuisFiche(f){
  if(!f.fabrication||f.fabrication.genre==='public')return textePublic(f.genome);
  const cfg=U.lireJson(U.abs(f.fabrication.config));if(!cfg)throw new Error('config de fabrication introuvable : '+f.fabrication.config);
  if(idRetouches(cfg)!==f.fabrication.retouches)throw new Error('les retouches de '+f.fabrication.config+' ne sont plus celles de la fiche');
  return texteExpert(f.genome,f.reglagesExpert,cfg);
}

/* ---------- FABRIQUER UNE FICHE ---------- */
function fiche(o){
  const sha=Gn.shaPilote(o.texte);
  /* (relecture, M7) un pilote livre n'est jamais reecrit : si ce nom existe deja avec un AUTRE texte (meme id apres un changement de
     modele.js), le nouveau prend le debut de son empreinte dans son nom */
  let nomPilote=o.niveau+'-'+o.id+'.js';
  try{if(Gn.shaPilote(fs.readFileSync(path.join(PAQUET,'pilotes',nomPilote),'utf8'))!==sha)nomPilote=o.niveau+'-'+o.id+'-'+sha.slice(0,8)+'.js';}catch(e){}
  return {format:FORMAT,niveau:o.niveau,id:o.id,palierVise:o.palierVise,main:o.main,
    genome:o.genome,reglagesExpert:o.reglagesExpert||undefined,
    fabrication:o.fabrication,
    modele:{fichier:'ml/evolution/modele.js',sha1:U.empreinteModele()},
    pilote:{fichier:'pilotes/'+nomPilote,sha:sha,caracteres:o.texte.length},
    jeu:{sha:U.shaJeu()},
    date:new Date().toISOString(),
    mesures:o.mesures||[],origine:o.origine||null,promotion:o.promotion||null};
}

/* ---------- POSER UNE FICHE DANS LE PAQUET (l'ancienne part dans l'historique, rien n'est jamais efface) ---------- */
function refaireIndex(){
  const bots=[],vieux=U.lireJson(fIndex),H=historique();
  for(const n of niveaux()){
    let f=null;try{f=lire(n);}catch(e){
      /* une fiche abimee garde sa ligne d'avant dans l'index : le jeu ne perd pas le niveau, et « usine verifier » le signale */
      const avant=vieux&&Array.isArray(vieux.bots)?vieux.bots.find(b=>b.niveau===n):null;if(avant)bots.push(avant);continue;}
    if(!f)continue;
    bots.push({niveau:f.niveau,fichier:n+'.json',id:f.id,palierVise:f.palierVise,main:f.main.type,pilote:f.pilote.fichier,date:f.date});
    /* (relecture, M6) le journal est ecrit apres la bascule de la fiche : si une coupure est tombee entre les deux, la ligne est rattrapee ici */
    const der=H.filter(h=>h.niveau===n&&h.quoi!=='refus').pop();
    if(!der||der.id!==f.id)U.ajouterLigne(fJournal,{date:new Date().toISOString(),niveau:n,id:f.id,ancien:der?der.id:null,quoi:'rattrapage du journal',raison:'cette fiche etait en place sans ligne au journal (coupure pendant une pose, ou fiche posee a la main)'});
  }
  bots.sort((a,b)=>a.palierVise-b.palierVise||(a.niveau<b.niveau?-1:1));
  const neuf={format:'paquet-index-1',modele:{fichier:'ml/evolution/modele.js',sha1:U.empreinteModele()},bots};
  if(!vieux||JSON.stringify(Object.assign({},vieux,{ecrit:undefined}))!==JSON.stringify(neuf))U.ecrireJson(fIndex,Object.assign({},neuf,{ecrit:new Date().toISOString()}));
  return bots;
}
function poser(f,texte,evenement){
  const pb=controlerFiche(f,texte);if(pb.length)throw new Error('fiche refusee : '+pb.join(' ; '));
  const ancien=lire(f.niveau),tampon=new Date().toISOString().replace(/[-:]/g,'').replace(/\..*$/,'');
  if(ancien)U.ecrireJson(path.join(PAQUET,'historique',f.niveau,tampon+'-'+ancien.id+'.json'),ancien);
  const fp=cheminPilote(f);
  let dejaLa=false;try{dejaLa=Gn.shaPilote(fs.readFileSync(fp,'utf8'))===f.pilote.sha;}catch(e){}
  if(!dejaLa)U.ecrireTexte(fp,texte);
  U.ecrireJson(fFiche(f.niveau),f);                                   /* le point de bascule : un seul renommage */
  U.ajouterLigne(fJournal,Object.assign({date:f.date,niveau:f.niveau,id:f.id,ancien:ancien&&ancien.id!==f.id?ancien.id:null},evenement||{}));
  refaireIndex();
  return {ancien:ancien?ancien.id:null};
}
/* une ligne de plus dans l'historique sans rien changer au paquet (un pretendant refuse, par exemple) */
function noter(evenement){U.ajouterLigne(fJournal,Object.assign({date:new Date().toISOString()},evenement));}
const historique=()=>U.lireLignes(fJournal);

/* ---------- CONTROLER ---------- */
function controlerFiche(f,texte){
  const pb=[];
  if(!f||f.format!==FORMAT)return ['format inconnu'];
  if(!/^[a-z0-9-]+$/.test(f.niveau||''))pb.push('niveau mal ecrit');
  if(typeof f.id!=='string'||!f.id)pb.push('id absent');
  if(!Number.isInteger(f.palierVise)||f.palierVise<1||f.palierVise>30)pb.push('palierVise doit etre un entier de 1 a 30');
  if(!f.main||['humain','robot'].indexOf(f.main.type)<0||!Number.isInteger(f.main.decision)||!Number.isInteger(f.main.appui))pb.push('main : type humain ou robot, decision et appui en images');
  if(!f.genome||!f.genome.A||!Array.isArray(f.genome.WV)||!Array.isArray(f.genome.WS))pb.push('genome incomplet');
  else{const d=Gn.valider(f.genome,Cm.lireConfig(null));if(d)pb.push('genome non conforme : '+d);}
  if(!f.modele||!/^[0-9a-f]{40}$/.test(f.modele.sha1||''))pb.push('empreinte de modele.js absente');
  if(!f.pilote||!f.pilote.fichier||!f.pilote.sha)pb.push('pilote absent');
  if(!isFinite(Date.parse(f.date||'')))pb.push('date illisible');
  if(!Array.isArray(f.mesures)||!f.mesures.length)pb.push('aucune mesure');
  else for(const m of f.mesures)if(!m||!m.quoi||typeof m.valeur!=='number'||!m.source)pb.push('une mesure sans « quoi », sans valeur chiffree ou sans source');
  if(texte!=null&&f.pilote&&Gn.shaPilote(texte)!==f.pilote.sha)pb.push('le texte du pilote n\'a pas l\'empreinte de la fiche');
  return pb;
}
/* Tout le paquet. Rend {ok, lignes}. Pour chaque fiche : les champs, le pilote sur le disque (son empreinte), le pilote se charge dans le bac
   ferme du bot (ml/bot/piloter.js), et, tant que modele.js n'a pas change, le genome redonne ce pilote au bit pres. */
function verifier(){
  const lignes=[];let ok=true;const dire=(bon,t)=>{if(!bon)ok=false;lignes.push((bon?'  ok  ':'  ⚠   ')+t);};
  const N=niveaux();if(!N.length){return {ok:false,lignes:['  ⚠   le paquet est vide ('+PAQUET+')']};}
  const {charger}=require(path.join(RACINE,'ml','bot','piloter'));
  const modele=U.empreinteModele();
  for(const n of N){
    let f=null;try{f=lire(n);}catch(e){dire(false,e.message);continue;}
    if(!f){dire(false,n+'.json introuvable');continue;}
    if(f.niveau!==n){dire(false,n+'.json dit niveau « '+f.niveau+' »');continue;}
    let t=null;try{t=textePilote(f);}catch(e){}
    const pb=controlerFiche(f,t);
    if(t==null)pb.push('pilote introuvable : '+(f.pilote&&f.pilote.fichier));
    dire(!pb.length,n+' : '+f.id+', palier vise '+f.palierVise+', main '+(f.main&&f.main.type)+(pb.length?' — '+pb.join(' ; '):' — fiche complete, pilote a la bonne empreinte ('+String(f.pilote.sha).slice(0,12)+')'));
    if(t==null||pb.length)continue;
    try{const C=charger(f.id+'.js',{source:t});dire(typeof C.decide==='function'||!!C,n+' : le pilote se charge dans le bac ferme du bot');}
    catch(e){dire(false,n+' : le pilote ne se charge pas : '+e.message);}
    if(f.modele.sha1!==modele)lignes.push('  note '+n+' : modele.js a change depuis cette fiche ('+f.modele.sha1.slice(0,12)+' -> '+modele.slice(0,12)+') ; le pilote livre reste celui qui a ete mesure, le genome seul ne le redonne plus forcement');
    else{try{dire(Gn.shaPilote(texteDepuisFiche(f))===f.pilote.sha,n+' : le genome redonne ce pilote au bit pres (modele.js '+modele.slice(0,12)+')');}
      catch(e){dire(false,n+' : le genome ne redonne pas le pilote : '+e.message);}}
  }
  const I=U.lireJson(fIndex),attendu=N.map(n=>{let f=null;try{f=lire(n);}catch(e){}return f?n+':'+f.id:n;}).sort().join(',');
  const lu=I&&Array.isArray(I.bots)?I.bots.map(b=>b.niveau+':'+b.id).sort().join(','):null;
  dire(lu===attendu,'index.json '+(lu===attendu?'a jour ('+N.length+' niveau(x))':'pas a jour (relancer : usine verifier --reparer)'));
  return {ok,lignes};
}

module.exports={FORMAT,PAQUET,lire,niveaux,textePilote,cheminPilote,textePublic,texteExpert,texteDepuisFiche,idRetouches,fiche,poser,noter,historique,refaireIndex,controlerFiche,verifier};
