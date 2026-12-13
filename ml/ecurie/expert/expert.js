#!/usr/bin/env node
/* ===== LA SELECTION DE L'EXPERT (30/11/2026, session principale) =====
   Sacha, 28/11 : « meme au palier 30 a vitesse max il doit etre tellement bon qu'il ne meurt pas ou tres rarement » ; l'expert « peut avoir l'air
   robot ». Sacha, 30/11 : « un bete de truc qu'on peut laisser pousser sur le ryzen pendant longtemps ».
   Ce programme fait evoluer une population de pilotes A MAIN DE MACHINE. La note reste les morts par minute AU PALIER 30, mesurees par
   l'epreuve a palier impose (./epreuve.js). Depuis le 13/12, on lui retire un bonus plafonne de flow et d'argent (config "recompense") :
   sans ces mesures, le bonus vaut 0 et la note est celle d'avant. Il ne modifie pas modele.js, yeux.js ni doigts.js.
   Il requiert genome.js (les genes, muter, croiser, ecrire le texte d'un pilote), commun.js, graines.js et termes.js.
   Point de depart : le pilote d'elite d'aujourd'hui (les genes de c0025, la main de machine), qui meurt 1,67 fois par minute au palier 30.

   UNE GENERATION :
     1. tirer des graines NEUVES d'entrainement, les memes pour tous les pilotes ;
     2. jouer l'epreuve de chaque pilote sur chaque graine (ce qui est deja joue est relu dans courses.jsonl) ;
     3. noter chaque pilote : ses morts, divisees par les morts ATTENDUES sur les graines qu'il a jouees (une graine ou tout le monde meurt en
        cinq secondes ne coute rien a celui qui y meurt aussi), retrecies vers la moyenne (un pilote qui a peu joue ne passe pas devant par chance) ;
     4. LE SACRE : le meilleur pilote affronte le champion sur des graines de VALIDATION que personne n'a vues ; il prend le titre seulement s'il
        y meurt moins (test exact, trois regards au plus). Rate : ses epreuves de validation entrent dans sa note, la chance se paie ;
     5. LE COFFRE : le pilote de depart et chaque champion sacre jouent les MEMES graines mises de cote : la courbe du progres, sans tricherie ;
     6. renvoyer les moins bons, faire naitre leurs remplacants (mutation, croisement, un immigre du champion), ecrire l'etat, recommencer.
   TOUT SE REPREND : un arret (etat/STOP, arreter-expert.cmd, une coupure de courant) ne perd que les epreuves en cours.
   CODES DE SORTIE : 0 arrete proprement ; 1 erreur (le detail est dans etat/sortie.log) ; 2 pas lance ; 3 « relance-moi » (le jeu ou un fichier
   de l'epoque a change en route : lancer-expert.cmd relance tout de suite, une nouvelle epoque s'ouvre).
   (30/11 au soir) Relu par une session adverse avant le premier lancement : deux defauts bloquants et dix serieux corriges ici (journal tronque,
   pannes en serie, Ctrl+C, verrou d'un mort, fichier d'etat sans copie, epoque changee en route, epreuves sans horloge, garde trop courte...).

   usage (depuis la racine du depot) :
     node ml/ecurie/expert/expert.js lancer [--n 10] [--generations K] [--etat <dossier>] [--config <fichier>] [--avec-la-selection]
     node ml/ecurie/expert/expert.js etat   [--etat <dossier>]        le resume, sans rien jouer
     node ml/ecurie/expert/expert.js verifier [--etat <dossier>]      a blanc : fabrique la generation 0, verifie que chaque texte se charge, ne joue rien */
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process'),os=require('os');
const ICI=__dirname,RACINE=path.resolve(ICI,'..','..','..'),EVO=path.join(RACINE,'ml','evolution');
const Cm=require(path.join(EVO,'commun')),Gn=require(path.join(EVO,'genome')),Gr=require(path.join(EVO,'graines')),Termes=require(path.join(EVO,'termes'));
const ARGV=process.argv.slice(2),CMD=ARGV[0]&&!/^--/.test(ARGV[0])?ARGV[0]:'etat';
const opt=(k,d)=>{const i=ARGV.indexOf('--'+k);return i>=0?ARGV[i+1]:d;},drapeau=k=>ARGV.indexOf('--'+k)>=0;
const ETAT=path.resolve(opt('etat',path.join(ICI,'etat'))),CONFIG=path.resolve(opt('config',path.join(ICI,'config.json')));
const F={pop:path.join(ETAT,'population.json'),courses:path.join(ETAT,'courses.jsonl'),gens:path.join(ETAT,'generations.jsonl'),valid:path.join(ETAT,'validations.jsonl'),
  coffre:path.join(ETAT,'coffre.jsonl'),resume:path.join(ETAT,'resume.txt'),journal:path.join(ETAT,'sortie.log'),verrou:path.join(ETAT,'verrou.json'),
  stop:path.join(ETAT,'STOP'),pilotes:path.join(ETAT,'pilotes'),champions:path.join(ETAT,'champions')};
const CFG=JSON.parse(fs.readFileSync(CONFIG,'utf8'));
/* la config est controlee au chargement : une cle absente ne doit pas devenir un NaN qui tue toutes les epreuves ou toutes les notes */
(function(){
  const nb=(o,k,min)=>{if(!o||typeof o[k]!=='number'||!isFinite(o[k])||o[k]<min)throw new Error('config.json : « '+k+' » doit etre un nombre >= '+min);};
  for(const [k,m] of [['palier',1],['tmax',60],['apres',1],['population',2],['renvois',0],['grainesParGeneration',1],['tournoi',1],['pCroisement',0],['immigres',0],
    ['immigreGenes',1],['immigreSigma',0],['graineMaitre',0],['priorMorts',0.1],['travailleurs',1],['gardeMinutes',5],['essaisPanne',1]])nb(CFG,k,m);
  for(const [k,m] of [['epreuvesMin',1],['graines',1],['regardsMax',1],['alpha',0],['pAbandon',0],['rapportMax',0],['margeNote',0],['repos',0]])nb(CFG.sacre,k,m);
  if(CFG.sacre.dossier)nb(CFG.sacre.dossier,'minutes',0);
  if(CFG.sacre.memoire!=null)nb(CFG.sacre,'memoire',1);
  if(CFG.recompense){for(const k of ['poidsFlow','poidsArgent','plafond'])nb(CFG.recompense,k,0);nb(CFG.recompense,'flowPlein',0.01);nb(CFG.recompense,'argentPlein',1);}
  if(CFG.veterans){nb(CFG.veterans,'epreuves',1);nb(CFG.veterans,'graines',0);}
  if(CFG.centres!=null){nb(CFG,'centres',0);if(CFG.centreElite!=null)nb(CFG,'centreElite',3);}
  if(CFG.simulation&&!/epreuve-simulee\.js$/.test(String(CFG.epreuve)))throw new Error('config.json : "simulation" demande "epreuve": "epreuve-simulee.js"');
  nb(CFG.coffre,'graines',1);for(const k of ['base','pas','entrainement','validation','coffre'])nb(CFG.graines,k,0);
  for(const k of ['genesMin','genesMax','sigma'])nb(CFG.generation0,k,0);
  if(CFG.renvois>=CFG.population)throw new Error('config.json : renvois doit rester sous population');
  if(CFG.genesExpert){nb(CFG,'pGeneExpert',0);nb(CFG,'sigmaGeneExpert',0);for(const b of CFG.genesExpert){if(!b||typeof b.cle!=='string')throw new Error('config.json : genesExpert sans cle');for(const k of ['min','max','depart'])if(typeof b[k]!=='number'||!isFinite(b[k]))throw new Error('config.json : genesExpert « '+b.cle+' » : '+k+' doit etre un nombre');if(!(b.min<=b.depart&&b.depart<=b.max))throw new Error('config.json : genesExpert « '+b.cle+' » : depart hors bornes');}}
  if(CFG.main){nb(CFG.main,'decision',1);nb(CFG.main,'appui',1);if(!Number.isInteger(CFG.main.decision)||!Number.isInteger(CFG.main.appui)||CFG.main.decision>6||CFG.main.appui>4)throw new Error('config.json : main.decision va de 1 a 6, main.appui de 1 a 4');}
  if(!Array.isArray(CFG.semences)||!CFG.semences.length)throw new Error('config.json : il faut au moins une semence (la premiere est le pilote de depart)');
})();
/* la config de genome.js : celle de la selection (bornes, mutations), le temoin c0025, et ce que config.json de l'expert veut changer aux mutations */
const CFGG=Object.assign({},Cm.lireConfig(null),{temoin:'c0025'},CFG.mutation||{});
/* (1/12) l'epreuve et la map tenue viennent de la config : "epreuve" (un fichier de ce dossier, epreuve.js par defaut) et "carte" (avec
   epreuve-carte.js : toutes les routes apres le premier portail sont de cette map). C'est ainsi que la pepiniere de la mine ne joue que des grottes. */
const EPREUVE=path.join(ICI,path.basename(CFG.epreuve||'epreuve.js')),CODE_RELANCE=3;
if(CFG.carte&&!/epreuve-carte\.js$/.test(EPREUVE))throw new Error('config : "carte" demande "epreuve": "epreuve-carte.js"');
const r2=x=>x==null||!isFinite(x)?null:Math.round(x*100)/100,r1=x=>x==null||!isFinite(x)?null:Math.round(x*10)/10;
const fr=x=>x==null?'?':String(x).replace('.',',');
const cmp=(a,b)=>a<b?-1:a>b?1:0;   /* un tri qui supporte Infinity (a - b donnerait NaN) */
const heure=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return p(d.getDate())+'/'+p(d.getMonth()+1)+' '+p(d.getHours())+':'+p(d.getMinutes())+':'+p(d.getSeconds());};
function dire(t){const l='['+heure()+'] '+t;try{console.log(l);}catch(e){}try{fs.mkdirSync(ETAT,{recursive:true});fs.appendFileSync(F.journal,l+'\n');}catch(e){}}
/* un journal relu sans jamais lever : une ligne illisible (coupure de courant pendant une ecriture) est ignoree, l'epreuve sera rejouee */
function lireLignes(f){
  let t;try{t=fs.readFileSync(f,'utf8');}catch(e){if(e.code==='ENOENT')return [];throw e;}
  const r=[];let ko=0;for(const s of t.split('\n')){if(!s.trim())continue;try{r.push(JSON.parse(s));}catch(e){ko++;}}
  if(ko)dire('⚠ '+ko+' ligne(s) illisible(s) ignoree(s) dans '+path.basename(f));return r;
}

/* ---------- L'EPOQUE : tout ce qui change le resultat d'une epreuve. Une autre epoque = les epreuves d'avant ne comptent plus. ---------- */
function epoque(){
  return Cm.sha1(JSON.stringify({fichiers:Cm.shaFichiersEpoque(),epreuve:Cm.sha1(fs.readFileSync(EPREUVE)),genome:Cm.sha1(fs.readFileSync(path.join(EVO,'genome.js'))),
    node:process.version,palier:CFG.palier,tmax:CFG.tmax,apres:CFG.apres,retouches:CFG.retouches||[],carte:CFG.carte||undefined,main:CFG.main||undefined})).slice(0,12);
}
const epoqueDe=pop=>epoque()+(pop.jeux?'-j'+pop.jeux:'');   /* un jeu change ouvre aussi une epoque (pop.jeux compte ces changements) */
/* l'empreinte du jeu sur le disque : la meme formule que ml/bot/piloter.js (index.html + figures.js) */
function shaJeu(){if(CFG.simulation)return 'simulation';try{const d=path.join(RACINE,'VERSION PRINCIPALE');return Cm.sha1(Buffer.concat([fs.readFileSync(path.join(d,'index.html')),fs.readFileSync(path.join(d,'figures.js'))])).slice(0,12);}catch(e){return null;}}

/* ---------- LES PILOTES : un genome -> un texte a main de machine ---------- */
const RE_PROFIL=/const PROFIL=\{\n[\s\S]*?\n\};/g;
const PROFIL_MACHINE='const PROFIL={\n  modele:\'machine\',graine:1,\n  chance:{prend:1,palierMin:REGLAGES.chancePalierMin}\n};';
/* LA PHASE DES MUTATIONS (comme ml/evolution) : A = les genes seuls ; B = en plus la couche de sortie des deux petits reseaux ; C = en plus leur
   premiere couche. config.json, "phases" : la generation a partir de laquelle B puis C s'ouvrent (l'espace de recherche grandit avec le temps). */
const phaseDe=G=>{const P=CFG.phases||{};return P.C!=null&&G>=P.C?'C':P.B!=null&&G>=P.B?'B':'A';};
const copier=g=>({v:g.v,A:Object.assign({},g.A),WV:Array.from(g.WV),WS:Array.from(g.WS)});
/* LES REGLAGES D'EXPERT (30/11 au soir, apres l'essai etude/frein-avant-la-mine) : des nombres que genome.js ne connait pas, propres a cette
   selection. config.json, "genesExpert" : [{cle, min, max, depart}]. Chaque pilote porte les siens (v.x) ; une retouche du texte les lit par
   {{cle}} ; ils mutent a chaque naissance (probabilite pGeneExpert par reglage, pas de sigmaGeneExpert x l'etendue, reflexion aux bornes) et se
   croisent gene par gene. Un pilote sans v.x (etat d'avant) prend les valeurs de depart. */
const GX=CFG.genesExpert||[];
const xRepare=x=>{const r={};for(const b of GX){const v=x&&typeof x[b.cle]==='number'&&isFinite(x[b.cle])?x[b.cle]:b.depart;r[b.cle]=Math.round(Math.min(b.max,Math.max(b.min,v))*1000)/1000;}return r;};
/* (1/12, relecture) "eteint" : la valeur d'un reglage qui desactive sa regle. Un reglage eteint s'allume quatre fois moins souvent, et une mutation qui
   retombe a moins d'un dixieme de l'etendue de cette valeur l'eteint pour de bon. Sans cela une regle non prouvee s'allumait chez six enfants sur dix. */
function muterX(x,rng){const r=xRepare(x);for(const b of GX){const e=b.eteint!=null&&r[b.cle]===b.eteint;if(rng.suivant()<CFG.pGeneExpert*(e?.25:1)){let v=r[b.cle]+rng.normal()*CFG.sigmaGeneExpert*(b.max-b.min);if(v>b.max)v=2*b.max-v;else if(v<b.min)v=2*b.min-v;if(b.eteint!=null&&!e&&Math.abs(v-b.eteint)<.1*(b.max-b.min))v=b.eteint;r[b.cle]=v;}}return xRepare(r);}
function croiserX(x1,x2,rng){const a=xRepare(x1),b=xRepare(x2),r={};for(const g of GX)r[g.cle]=rng.suivant()<.5?a[g.cle]:b[g.cle];return r;}
/* l'identifiant d'un pilote : celui de son genome, mele a ses reglages d'expert quand il y en a (deux pilotes de meme genome peuvent differer) */
const idDe=(g,x)=>GX.length?Cm.sha1(Gn.idDe(g)+'|'+JSON.stringify(xRepare(x))).slice(0,12):Gn.idDe(g);
function texteDe(genome,x,sansRetouches){
  const d=Gn.valider(genome,CFGG);if(d)throw new Error('genome non conforme : '+d);
  let t=Gn.ecrirePilote(genome,{cfg:CFGG});
  const n=(t.match(RE_PROFIL)||[]).length;if(n!==1)throw new Error('le texte du pilote porte '+n+' bloc(s) PROFIL, il en faut un seul');
  t=t.replace(RE_PROFIL,()=>PROFIL_MACHINE);
  /* LES RETOUCHES (config.json, "retouches") : une regle de plus dans le cerveau de TOUS les pilotes, ecrite comme un remplacement de texte
     {nom, cherche, remplace}. Le morceau cherche doit exister une fois et une seule, sinon tout s'arrete : une retouche qui ne prend pas ne
     passe jamais en silence. Les retouches entrent dans l'epoque. */
  /* sansRetouches : le pilote de depart garde le texte d'AVANT toute retouche (le pilote d'elite tel qu'il a ete mesure le 28/11) : le coffre
     compare ainsi chaque champion au vrai point de depart. Ses enfants, eux, portent les retouches. */
  for(const R of (sansRetouches?[]:CFG.retouches||[])){const k=t.split(R.cherche).length-1;
    if(k!==1)throw new Error('retouche « '+R.nom+' » : le texte cherche apparait '+k+' fois, il en faut une');
    const X=xRepare(x),neuf=R.remplace.replace(/\{\{(\w+)\}\}/g,(m,c)=>{if(!(c in X))throw new Error('retouche « '+R.nom+' » : reglage d\'expert inconnu {{'+c+'}}');return String(X[c]);});
    t=t.replace(R.cherche,()=>neuf);}
  return t;
}
/* pose le texte dans etat/pilotes/<sha12>.js et rend le pilote avec {sha, fichier} ; un fichier abime (coupure de courant) est reecrit */
function poser(v){
  const t=texteDe(v.genome,v.x,v.sansRetouches),sha=Gn.shaPilote(t),f=path.join(F.pilotes,sha.slice(0,12)+'.js');
  let bon=false;try{bon=Gn.shaPilote(fs.readFileSync(f,'utf8'))===sha;}catch(e){}
  if(!bon)Cm.ecrireAtomiqueOctets(f,t);
  v.sha=sha;v.fichier=f;return v;
}
function semence(S,T){
  let g;
  if(S.genomeFichier){const f=path.resolve(RACINE,S.genomeFichier);if(!fs.existsSync(f))return null;g=copier(Gn.migrer(JSON.parse(fs.readFileSync(f,'utf8'))));}
  else{g=copier(T);for(const k of Object.keys(S.genes||{})){if(!Gn.BORNES.some(b=>b.cle===k))throw new Error('semence « '+S.nom+' » : gene inconnu '+k);g.A[k]=S.genes[k];}}
  Gn.reparer(g,CFGG);
  for(const k of Object.keys(S.genes||{}))if(Math.abs(g.A[k]-S.genes[k])>1e-9)throw new Error('semence « '+S.nom+' » : '+k+' ne survit pas a reparer ('+g.A[k]+')');
  return g;
}
const diff=(g,ref)=>{const m=[];for(const b of Gn.BORNES)if(g.A[b.cle]!==ref.A[b.cle])m.push({cle:b.cle,ref:ref.A[b.cle],val:g.A[b.cle]});
  for(const t of ['WV','WS'])if(g[t].some((x,i)=>x!==ref[t][i]))m.push({cle:t,ref:null,val:'tete modifiee'});return m;};

/* ---------- LES GRAINES : trois reserves qui ne se croisent jamais (famille de l'epreuve : 7 000 000 + 43 x i) ---------- */
const graine=i=>CFG.graines.base+CFG.graines.pas*i;
const grainesCoffre=()=>{const L=[];for(let k=0;k<CFG.coffre.graines;k++)L.push(graine(CFG.graines.coffre+k));return L;};

/* ---------- LES EPREUVES JOUEES : courses.jsonl, une ligne par epreuve, relue au depart ---------- */
const cle=(sha,g)=>sha+'|'+g;
function charger(pop){
  const idx=new Map();
  for(const l of lireLignes(F.courses)){
    if(!l||l.epoque!==pop.epoque||l.panne)continue;   /* une panne n'est pas gardee d'un lancement a l'autre : elle sera retentee */
    if(pop.jeu_sha&&l.jeu_sha!==pop.jeu_sha)continue;
    idx.set(cle(l.sha,l.graine),l);}
  return idx;
}
/* ce qu'une epreuve dit pour la note : l'exposition (secondes au palier, depuis l'entree sur la route batie au palier) et la mort (0 ou 1).
   Une mort avant le premier portail compte comme une mort sans exposition : l'expert ne doit pas mourir non plus en bas.
   NE COMPTENT PAS : une epreuve que l'instrument refuse (palier pas tenu, sonde en erreur, seconde chance), une course en panne, et une epreuve
   qui finit EN VIE sans que le palier ait ete installe (pas de route neuve, ou la vitesse du palier jamais atteinte) : ce ne serait pas tenir. */
function lecture(j){
  const R=j.resultat||{};
  const o={valide:!!j.valide,raisons:j.raisons||[],phaseFin:j.phaseFin,morte:!!j.morte,cause:j.cause||null,tenu_s:j.tenu_s==null?null:j.tenu_s,censure:j.censure==null?null:!!j.censure,
    robot:j.robot||null,carte:j.mort&&j.mort.etat?j.mort.etat.carte:null,s:j.mort&&j.mort.etat?j.mort.etat.s:null,tFin:j.tFin,msMur:j.msMur,jeu_sha:R.jeu_sha||null,simulateur:R.simulateur||null};
  const I=j.imposition,E=j.entree,H=j.horloge;
  if(!I){o.type=j.morte?'avantPortail':'sansPortail';o.expo_s=0;o.mort=j.morte?1:0;o.compte=!!j.morte&&!CFG.carte;}
  else if(!E){o.type='transition';o.expo_s=Math.max(0,j.tFin-I.t);o.mort=j.morte?1:0;o.compte=!!j.morte&&!CFG.carte;}
  else{
    const montee=(H?H.t:j.tFin)-E.t,brut=H?j.tFin-H.t:0,tenue=Math.min(CFG.apres,brut);
    o.type=H?'tenue':'montee';o.expo_s=Math.max(0,montee)+Math.max(0,tenue);o.mort=j.morte&&!(H&&brut>CFG.apres)?1:0;
    o.compte=(H||!!j.morte)&&o.raisons.every(r=>/montee jamais finie|morte avant le premier portail/.test(r));}
  if(o.raisons.some(r=>/sonde|seconde chance|autre palier|autre map|non batie|descendu/.test(r)))o.compte=false;
  if(R.pannes>0||R.cause==='panne')o.compte=false;
  /* (1/12, relecture) LA VITESSE AU SOL apres l'horloge : sa moyenne, et la part du temps passee sous le seuil du palier (85 % de sa croisiere).
     L'horloge n'exige ce seuil qu'une fois : un pilote qui freine trop « tient » en roulant lentement. La note ne le punit pas (c'est a Sacha
     de dire si elle doit) ; le resume le montre. */
  {const J9=(j.journal||[]).filter(x=>H&&x.t>=H.t&&x.mode==='drive'&&typeof x.vSol==='number');
    o.vMoy=J9.length?r1(J9.reduce((a,x)=>a+x.vSol,0)/J9.length):null;o.lent=J9.length&&j.vSeuil?r2(J9.filter(x=>x.vSol<j.vSeuil).length/J9.length):null;o.vSeuil=j.vSeuil||null;}
  if(typeof j.vrai==='number')o.vrai=j.vrai;   /* (12/12) l'epreuve simulee seulement : le vrai rythme du pilote, pour le banc d'essai de la selection */
  for(const k of ['vraiFlow','vraiArgent','vraiFigures','vraiRaccourcis'])if(typeof j[k]==='number')o[k]=j[k];
  /* (13/12) le flow est deja dans le journal (FLOW.lv, toutes les 2 s). L'argent (money) y est depuis le meme jour. Rien ici ne change l'epoque. */
  {const Jf=(j.journal||[]).filter(x=>typeof x.flow==='number');
    o.flow=Jf.length?r2(Jf.reduce((a,x)=>a+x.flow,0)/Jf.length):null;
    const Ja=(j.journal||[]).filter(x=>typeof x.argent==='number'&&typeof x.t==='number'&&x.t>0);
    o.argentMin=Ja.length?r1(Ja[Ja.length-1].argent/(Ja[Ja.length-1].t/60)):null;}
  o.expo_s=r2(o.expo_s);return o;
}
function jouerUne(t,pop){
  return new Promise(fin=>{
    const t0=Date.now();let rendu=false,out='',err='',tue=false,garde=null,garde2=null;
    const base=()=>({sha:t.v.sha,id:t.v.id,graine:t.graine,usage:t.usage,gen:pop.generation,epoque:pop.epoque,date:new Date().toISOString(),mur_s:r1((Date.now()-t0)/1000)});
    const rendre=(code,pourquoi)=>{if(rendu)return;rendu=true;clearTimeout(garde);clearTimeout(garde2);
      let j=null;try{j=JSON.parse(out.trim().split('\n').pop());}catch(e){}
      if(!j||code!==0||!j.resultat||!j.resultat.jeu_sha)return fin(Object.assign(base(),{panne:true,compte:false,code:code,tue:tue,erreur:(pourquoi||err||'').slice(-300)}));
      if(CFG.carte&&!(j.carteTenue&&j.carteTenue.carte===CFG.carte&&j.carteTenue.crochet===1))
        return fin(Object.assign(base(),{panne:true,compte:false,code:code,tue:tue,erreur:'la map « '+CFG.carte+' » n\'est pas tenue : dbgBancCarte a rendu '+JSON.stringify(j.carteTenue&&j.carteTenue.crochet)}));
      if(CFG.main&&j.robot!==CFG.main.decision+','+CFG.main.appui)
        return fin(Object.assign(base(),{panne:true,compte:false,code:code,tue:tue,erreur:'la main de robot n\'a pas ete posee par l\'epreuve (robot = '+JSON.stringify(j.robot)+')'}));
      fin(Object.assign(base(),lecture(j)));};
    try{
      /* (12/12) LE BANC D'ESSAI DE LA SELECTION (config "simulation", avec "epreuve": "epreuve-simulee.js") : l'epreuve est calculee ici, sans
         lancer le jeu. Tout le reste de la boucle est le vrai. Jamais dans une config de vraie selection : voir banc-selection.js. */
      if(CFG.simulation){out=JSON.stringify(require(EPREUVE).simuler({graine:t.graine,genome:t.v.genome,x:t.v.x,sha:t.v.sha,palier:CFG.palier,tmax:CFG.tmax,apres:CFG.apres,main:CFG.main,carte:CFG.carte},CFG.simulation));return rendre(0);}
      const args=[EPREUVE,'--graine',String(t.graine),'--palier',String(CFG.palier),'--pilote',t.v.fichier,'--tmax',String(CFG.tmax),'--apres',String(CFG.apres)].concat(CFG.carte?['--carte',CFG.carte]:[]).concat(CFG.main?['--robot',CFG.main.decision+','+CFG.main.appui]:[]);
      /* (1/12) "main" : la main de robot de l'expert (une decision toutes les main.decision images, une touche de main.appui images au moins) ;
         sans cette cle, les limites d'une main humaine (6 et 4), comme tous les autres bots */
      const p=cp.spawn(process.execPath,args,{cwd:RACINE,stdio:['ignore','pipe','pipe'],windowsHide:true});
      p.stdout.on('data',d=>{out+=d;});p.stderr.on('data',d=>{err=(err+d).slice(-1500);});
      /* la garde : une epreuve qui depasse gardeMinutes est tuee ; si le processus ne meurt pas, la place est rendue quand meme 30 s plus tard */
      garde=setTimeout(()=>{tue=true;try{p.kill();}catch(e){}garde2=setTimeout(()=>rendre(-3,'tuee par la garde, processus pendu'),30000);},CFG.gardeMinutes*60000);
      p.on('error',e=>rendre(-1,String(e&&e.message||e)));p.on('close',code=>rendre(code));
    }catch(e){rendre(-2,String(e&&e.message||e));}
  });
}
let RELANCE=false;   /* le jeu ou un fichier de l'epoque a change en route : sortir en code 3 */
/* joue ce qui manque, N a la fois ; rend false si un arret a ete demande avant la fin ; LEVE si les pannes s'accumulent (le disjoncteur) */
async function jouer(taches,pop,idx,N,quoi){
  const reste=taches.filter(t=>!idx.has(cle(t.v.sha,t.graine)));
  if(!reste.length)return true;
  const total=reste.length;
  dire(quoi+' : '+total+' epreuve(s) a jouer ('+(taches.length-total)+' deja jouee(s)), '+N+' a la fois');
  let k=0,faites=0,arret=false,pannes=0,suite=0,echec=null;const essais=new Map();
  await new Promise(tout=>{
    let en=0,fini=false;const finir=()=>{if(!fini){fini=true;tout();}};
    const voirStop=()=>{if(!arret&&fs.existsSync(F.stop)){arret=true;dire('arret demande : j\'attends les '+en+' epreuve(s) en cours');}};
    const pousser=()=>{
      voirStop();
      while(!arret&&en<N&&k<reste.length){
        const t=reste[k++];en++;
        jouerUne(t,pop).then(l=>{
          en--;
          try{
            voirStop();
            const n=(essais.get(t)||0)+1;essais.set(t,n);
            /* le jeu a change sous la selection (une fusion a touche le jeu) : l'epreuve de l'autre jeu n'est pas gardee, on sort en « relance-moi » */
            if(!l.panne&&pop.jeu_sha&&l.jeu_sha!==pop.jeu_sha){
              if(!RELANCE){RELANCE=true;dire('⚠ le jeu a change en route (empreinte '+l.jeu_sha+' au lieu de '+pop.jeu_sha+') : arret, une nouvelle epoque s\'ouvrira au relancement');}arret=true;}
            else if(l.panne&&arret){/* un arret (Ctrl+C tue aussi les enfants) : pas ecrite, elle sera rejouee au relancement */}
            else if(l.panne&&n<CFG.essaisPanne){reste.push(t);dire('  panne '+t.v.id+'@'+t.graine+' (code '+l.code+(l.tue?', tuee par la garde':'')+') : je la rejoue');}
            else{
              if(l.panne){pannes++;suite++;}else suite=0;
              if(!l.panne&&!pop.jeu_sha){pop.jeu_sha=l.jeu_sha;sauver(pop);}
              Cm.ajouterLigne(F.courses,l);idx.set(cle(l.sha,l.graine),l);faites++;
              dire('  '+faites+'/'+total+' '+t.v.id+'@'+t.graine+' ('+t.usage+') : '+(l.panne?'PANNE (code '+l.code+(l.tue?', tuee par la garde':'')+')':(l.compte?'':'[ne compte pas'+((l.raisons||[]).length?' : '+l.raisons.join(' ; '):'')+'] ')+
                fr(l.expo_s)+' s au palier, '+(l.mort?'morte ('+l.cause+', '+l.carte+(l.s!=null?' s='+l.s:'')+')':'en vie')+' ['+l.type+']')+' ; '+fr(l.mur_s)+' s de mur');
              /* LE DISJONCTEUR : des pannes en serie (un fichier casse, plus de memoire) ne doivent pas faire defiler des generations a vide */
              if(!echec&&(suite>=Math.max(6,2*N)||pannes>Math.max(6,total/4))){echec=new Error('trop de pannes ('+pannes+', dont '+suite+' de suite ; derniere : code '+l.code+' ; '+String(l.erreur||'').slice(-200)+')');arret=true;}
            }
          }catch(e){if(!echec)echec=e;arret=true;}
          if(en===0&&(arret||k>=reste.length))finir();else pousser();
        });
      }
      if(en===0&&(arret||k>=reste.length))finir();
    };
    pousser();
  });
  if(echec)throw echec;
  return !arret;
}

/* ---------- LES NOTES ---------- */
function compte(lignes){
  let d=0,s=0,n=0,dI=0,sI=0,nI=0,avant=0,pannes=0,fS=0,fT=0,aS=0,aT=0;const cartes={};
  for(const l of lignes){if(!l)continue;if(l.panne){pannes++;continue;}if(!l.compte)continue;n++;d+=l.mort;s+=l.expo_s;if(l.type==='avantPortail')avant++;
    if(l.type==='tenue'&&l.tenu_s!=null){nI++;sI+=l.tenu_s;if(l.morte&&l.censure===false)dI++;}
    if(l.mort){const c=l.type==='avantPortail'?'(avant le portail)':(l.carte||'?');cartes[c]=(cartes[c]||0)+1;}
    if(l.expo_s>0&&typeof l.flow==='number'){const t=l.expo_s/60;fS+=l.flow*t;fT+=t;}
    if(l.expo_s>0&&typeof l.argentMin==='number'){const t=l.expo_s/60;aS+=l.argentMin*t;aT+=t;}}
  const V9=lignes.filter(l=>l&&!l.panne&&l.compte&&typeof l.vMoy==='number'),L9=V9.filter(l=>typeof l.lent==='number');
  const c={n,morts:d,minutes:s/60,instrument:{n:nI,morts:dI,minutes:sI/60,parMin:sI>0?dI/(sI/60):null},avantPortail:avant,pannes,cartes,
    vMoy:V9.length?V9.reduce((a,l)=>a+l.vMoy,0)/V9.length:null,lent:L9.length?L9.reduce((a,l)=>a+l.lent,0)/L9.length:null,vSeuil:V9.length?V9[0].vSeuil:null,
    flow:fT>0?fS/fT:null,argentMin:aT>0?aS/aT:null};
  c.brut=c.minutes>0?c.morts/c.minutes:null;return c;
}
const parSha=(idx,usages)=>{const M=new Map();for(const l of idx.values()){if(usages.indexOf(l.usage)<0)continue;let L=M.get(l.sha);if(!L)M.set(l.sha,L=[]);L.push(l);}return M;};
/* LA NOTE : morts du pilote / morts ATTENDUES sur les graines qu'il a jouees, ramenee en morts par minute.
   Le danger d'une graine = les morts par minute de TOUS les pilotes qui l'ont jouee dans l'epoque (vivants ou renvoyes) ; les morts attendues d'un
   pilote = somme, sur ses epreuves, du danger de la graine x ses minutes. Sans cela, un ancien qui a vecu des generations faciles passerait devant
   un nouveau-ne juge sur une generation dure. Le retrecissement : priorMorts morts « moyennes » ajoutees en haut et en bas.
   Un pilote qui n'a que des pannes (texte casse) a la note Infinity : il part au prochain renvoi. */
function noter(pop,idx){
  /* (13/12) noteHorsValidation : la note de morts ne lit que l'entrainement. Une validation ratee ne reclasse plus le pretendant.
     Sans la cle : entrainement ET validation, comme avant. Le sacre, lui, lit toujours les morts de la validation. */
  const U=CFG.noteHorsValidation?['entrainement']:['entrainement','validation'],H=new Map();let D=0,T=0;
  for(const l of idx.values()){if(l.panne||!l.compte||U.indexOf(l.usage)<0)continue;let h=H.get(l.graine);if(!h)H.set(l.graine,h={d:0,t:0});h.d+=l.mort;h.t+=l.expo_s/60;D+=l.mort;T+=l.expo_s/60;}
  const r0=T>0?D/T:1,k=CFG.priorMorts,S=parSha(idx,U),par={};
  for(const v of pop.vivants){
    const L=S.get(v.sha)||[],c=compte(L);let att=0;
    for(const l of L){if(l.panne||!l.compte)continue;const h=H.get(l.graine);att+=(h&&h.t>0?h.d/h.t:r0)*l.expo_s/60;}
    c.attendues=att;c.rapport=(c.morts+k)/(att+k);c.noteMort=c.n?c.rapport*r0:(c.pannes?Infinity:r0);
    /* la note de morts, telle quelle, moins un bonus plafonne de flow et d'argent. Sans mesures, le bonus vaut 0 : note = noteMort. */
    c.bonus=isFinite(c.noteMort)?Termes.bonusDe(c.flow,c.argentMin,CFG.recompense):0;
    c.note=isFinite(c.noteMort)?c.noteMort-c.bonus:c.noteMort;par[v.id]=c;}
  return {par,r0};
}
/* test exact : sachant D morts en tout, celles du pretendant suivent une loi binomiale(D, sa part du temps) si les deux rythmes sont egaux */
function pMoins(dA,tA,dB,tB){
  const D=dA+dB;if(D===0||!(tA>0)||!(tB>0))return 1;
  const q=tA/(tA+tB);let p=0,lc=0;
  for(let x=0;x<=dA;x++){if(x>0)lc+=Math.log(D-x+1)-Math.log(x);p+=Math.exp(lc+x*Math.log(q)+(D-x)*Math.log(1-q));}
  return Math.min(1,p);
}
function byar(d,min){if(!(min>0))return [null,null];const z=1.96,bas=d?d*Math.pow(1-1/(9*d)-z/(3*Math.sqrt(d)),3):0,e=d+1,haut=e*Math.pow(1-1/(9*e)+z/(3*Math.sqrt(e)),3);return [r2(Math.max(0,bas)/min),r2(haut/min)];}

/* ---------- L'ETAT ---------- */
/* ecrit, vide les tampons sur le disque (fsync), garde l'etat d'avant en .avant, puis renomme : une coupure de courant laisse l'un des deux lisible */
function sauver(pop){
  const t=JSON.stringify(pop,(k,v)=>k==='fichier'||k==='referencePilote'?undefined:v,1)+'\n',tmp=F.pop+'.'+process.pid+'.tmp';
  fs.mkdirSync(ETAT,{recursive:true});
  const fd=fs.openSync(tmp,'w');try{fs.writeSync(fd,t);fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
  try{fs.copyFileSync(F.pop,F.pop+'.avant');}catch(e){}
  Cm.renommerSur(tmp,F.pop);
}
function lirePop(){
  for(const f of [F.pop,F.pop+'.avant']){
    try{const p=JSON.parse(fs.readFileSync(f,'utf8'));
      if(p&&p.format==='expert-1'&&Array.isArray(p.vivants)&&p.vivants.length&&p.champion&&p.reference){if(f!==F.pop)dire('⚠ population.json illisible : je reprends sur la copie d\'avant (population.json.avant)');return p;}}
    catch(e){if(e.code!=='ENOENT')dire('⚠ '+path.basename(f)+' illisible ('+e.message+')');}}
  return null;
}
function generation0(){
  const T=Gn.genomeTemoin(CFGG),rng=Gr.mulberry32(CFG.graineMaitre>>>0),vivants=[],vus=new Set();
  const ajouter=(g,origine,nom,x,sans)=>{x=xRepare(x);const id=sans?Gn.idDe(g):idDe(g,x);if(vus.has(id))return null;vus.add(id);const v={id,genome:g,x,sansRetouches:!!sans,ne:0,parents:[],origine,nom:nom||null,mutes:diff(g,T)};vivants.push(v);return v;};
  for(const S of CFG.semences){if(vivants.length>=CFG.population)break;const g=semence(S,T);if(!g){dire('semence « '+S.nom+' » : fichier absent, sautee');continue;}for(const k of Object.keys(S.x||{}))if(!GX.some(b=>b.cle===k))throw new Error('semence « '+S.nom+' » : reglage d\'expert inconnu « '+k+' »');
    if(!ajouter(g,'semence',S.nom,S.x,S.sansRetouches))dire('semence « '+S.nom+' » : identique a une autre, sautee');}
  if(!vivants.length||vivants[0].nom!==CFG.semences[0].nom)throw new Error('la premiere semence (le pilote de depart) doit exister');
  const g0=CFG.generation0,nS=vivants.length;let essais=0;
  while(vivants.length<CFG.population&&essais<1000){essais++;
    const parent=vivants[rng.entier(nS)];
    const g=Gn.muter(parent.genome,rng,{phase:'A',cfg:CFGG,genes:g0.genesMin+rng.entier(g0.genesMax-g0.genesMin+1),sigma:g0.sigma}).genome;
    const v=ajouter(g,'g0',null,muterX(parent.x,rng));if(v)v.parents=[parent.id];}
  return {format:'expert-1',epoque:epoque(),jeux:0,jeu_sha:null,generation:0,rng:rng.etat(),compteurs:{entrainement:0,validation:0},vivants,
    carte:CFG.carte||null,champion:{id:vivants[0].id,depuis:0,nom:vivants[0].nom},reference:{id:vivants[0].id,genome:vivants[0].genome,x:vivants[0].x,sansRetouches:vivants[0].sansRetouches},grainesGeneration:[],validation:null,sacreFait:null,sacres:[],evenements:[]};
}
function ouvrirEtat(){
  const pris9=[];
  let pop=fs.existsSync(F.pop)||fs.existsSync(F.pop+'.avant')?lirePop():null;
  if(!pop&&(fs.existsSync(F.pop)||fs.existsSync(F.pop+'.avant')))throw new Error('population.json et sa copie sont illisibles : je ne repars pas de zero tout seul. Deplacer le dossier etat (ou ces deux fichiers) pour recommencer une selection.');
  if(pop){
    const evt=q=>{pop.evenements.push({generation:pop.generation,date:new Date().toISOString(),quoi:q});dire(q);};
    if(pop.carte===undefined)pop.carte=CFG.carte||null;
    else if(pop.carte!==(CFG.carte||null))throw new Error('cet etat est celui de la selection « '+(pop.carte||'toutes les maps')+' » et '+path.basename(CONFIG)+' dit « '+(CFG.carte||'toutes les maps')+' » : --config et --etat ne vont pas ensemble');
    if(pop.reference.sansRetouches===undefined&&CFG.semences[0].sansRetouches){pop.reference.sansRetouches=true;const v0=pop.vivants.find(v=>v.id===pop.reference.id);if(v0)v0.sansRetouches=true;evt('etat d\'avant les retouches : le pilote de depart garde son texte d\'avant');}
    for(const v of pop.vivants){const x=xRepare(v.x);if(v.x&&JSON.stringify(x)!==JSON.stringify(v.x))dire('reglages d\'expert de '+v.id+' ramenes dans les bornes de la config');v.x=x;}
    /* le jeu a-t-il change pendant l'arret (ou en route, juste avant ce relancement) ? */
    const sj=shaJeu();
    if(pop.jeu_sha&&sj&&sj!==pop.jeu_sha){pop.jeux=(pop.jeux||0)+1;evt('le jeu a change (empreinte '+sj+' au lieu de '+pop.jeu_sha+')');}
    const e=epoqueDe(pop);
    if(pop.epoque!==e){evt('nouvelle epoque '+e+' (avant : '+pop.epoque+') : le jeu, un fichier du bot, l\'epreuve, Node ou la config a change ; les epreuves d\'avant ne comptent plus, la population est gardee');
      pop.epoque=e;pop.jeu_sha=null;pop.validation=null;pop.sacreFait=null;pop.grainesGeneration=[];}
    /* DES CANDIDATS DEPOSES A LA MAIN : tout genome {v, A, WV, WS} pose dans etat/candidats/<nom>.json entre dans la population au lancement
       suivant (le fichier est alors renomme .pris) ; la population revient a sa taille par les renvois de la generation. */
    const dc=path.join(ETAT,'candidats');
    if(fs.existsSync(dc))for(const f of fs.readdirSync(dc).filter(x=>/\.json$/.test(x)).sort()){
      try{const j0=JSON.parse(fs.readFileSync(path.join(dc,f),'utf8')),j=j0.genome?Object.assign({},j0.genome,{x:j0.x}):j0,x=xRepare(j.x);delete j.x;   /* un genome {v,A,WV,WS,x}, ou un fichier de champions/ {genome, x} */const g=copier(Gn.migrer(j));Gn.reparer(g,CFGG);const sha9=Gn.shaPilote(texteDe(g,x)),id=idDe(g,x);
        if(j0.retouches&&j0.retouches!==Cm.sha1(JSON.stringify(CFG.retouches||[])).slice(0,12))dire('⚠ candidat « '+f+' » : il a ete mesure avec d\'autres retouches que celles de cette config');
        if(pop.vivants.some(v=>v.id===id||Gn.shaPilote(texteDe(v.genome,v.x,v.sansRetouches))===sha9))dire('candidat « '+f+' » : deja dans la population');
        else{pop.vivants.push({id,genome:g,x,ne:pop.generation,parents:[],origine:'candidat',nom:f.replace(/\.json$/,''),mutes:diff(g,pop.reference.genome)});dire('candidat « '+f+' » entre dans la population ('+id+')');}
        pris9.push(f);}
      catch(x){dire('⚠ candidat « '+f+' » refuse : '+x.message);try{fs.renameSync(path.join(dc,f),path.join(dc,f+'.refuse'));}catch(y){}}}
  }else{pop=generation0();dire('generation 0 : '+pop.vivants.length+' pilotes ('+pop.vivants.filter(v=>v.origine==='semence').map(v=>v.nom).join(', ')+', puis des mutations), epoque '+pop.epoque);}
  for(const v of pop.vivants)poser(v);
  pop.referencePilote=poser({genome:pop.reference.genome,x:pop.reference.x,sansRetouches:pop.reference.sansRetouches,id:pop.reference.id});
  sauver(pop);
  for(const f of pris9){try{fs.renameSync(path.join(ETAT,'candidats',f),path.join(ETAT,'candidats',f+'.pris'));}catch(e){}}
  return pop;
}
const vivant=(pop,id)=>pop.vivants.find(v=>v.id===id);
/* un verrou est-il tenu par une selection en vie ? pid vivant, ecrit depuis le dernier demarrage du PC, et (sous Windows) c'est bien un node */
function verrouVivant(f){
  let v=null;try{v=JSON.parse(fs.readFileSync(f,'utf8'));}catch(e){return false;}
  if(!v||!Cm.vivant(v.pid))return false;
  const d=Date.parse(v.date||v.battement||v.debut||'');if(isFinite(d)&&d<Date.now()-os.uptime()*1000-60000)return false;
  if(process.platform!=='win32')return true;
  try{return /^"node(\.exe)?"/i.test(cp.execFileSync('tasklist',['/FI','PID eq '+v.pid,'/FO','CSV','/NH'],{encoding:'utf8',timeout:15000,windowsHide:true}).trim());}catch(e){return true;}
}

/* ---------- LE RESUME, pour quelqu'un qui ne lit pas le code ---------- */
function ligneNote(c){if(!c||!c.n)return 'pas encore note';const ic=byar(c.morts,c.minutes);
  return fr(r2(c.brut))+' mort/min ('+fr(ic[0])+' a '+fr(ic[1])+'), vie moyenne '+(c.morts?fr(r1(c.minutes*60/c.morts))+' s':'aucune mort')+', '+c.morts+' morts en '+fr(r1(c.minutes))+' min ('+c.n+' epreuves)';}
function resume(pop,idx,enMarche){
  const N=noter(pop,idx),ch=vivant(pop,pop.champion.id),L=[],GC=new Set(grainesCoffre()),SC=parSha(idx,['coffre']);
  const coffre=v=>compte((SC.get(v.sha)||[]).filter(l=>GC.has(l.graine)));
  L.push('LA SELECTION DE L\'EXPERT'+(CFG.carte?' — PEPINIERE « '+CFG.carte+' » (toutes les routes apres le premier portail sont de cette map)':'')+' — generation '+pop.generation+', epoque '+pop.epoque+', '+pop.vivants.length+' pilotes, palier '+CFG.palier+(CFG.main?', MAIN DE ROBOT ('+CFG.main.decision+' image(s) par decision, touches de '+CFG.main.appui+' image(s))':', main aux limites humaines (6 images par decision)'));
  L.push('ecrit le '+heure()+' ; '+(enMarche?'la selection tournait a ce moment-la':'la selection etait a l\'arret'));
  const cR=coffre(pop.referencePilote),cC=ch?coffre(ch):null,memePilote=pop.champion.id===pop.reference.id;
  L.push('','LE PROGRES, sur les '+CFG.coffre.graines+' graines du coffre (les memes pour tous, jamais utilisees pour choisir) :');
  L.push('  le pilote de depart'+(CFG.main?' (son texte d\'avant les regles, MAIS avec la main de robot : le gain de la main n\'est pas dans ce progres)':'')+' : '+ligneNote(cR));
  L.push('  le champion '+pop.champion.id+(pop.champion.nom?' ('+pop.champion.nom+')':'')+' (depuis la gen. '+pop.champion.depuis+') : '+(memePilote?'c\'est encore le pilote de depart':ligneNote(cC)));
  if(!memePilote&&cC&&cC.n&&cR.n&&cR.brut>0)L.push(cC.morts?'  -> il meurt '+fr(r2(cR.brut/cC.brut))+' fois moins souvent que le pilote de depart':'  -> aucune mort sur le coffre');
  const c=N.par[pop.champion.id];
  L.push('','LE CHAMPION, toutes ses epreuves d\'entrainement et de validation : '+ligneNote(c));
  if(c&&c.instrument.n)L.push('  au sens strict de l\'epreuve (horloge partie ; '+(CFG.main?'main de robot : PAS comparable au 1,67 mesure a main humaine':'comparable au 1,67 du pilote d\'elite')+') : '+fr(r2(c.instrument.parMin))+' mort/min sur '+c.instrument.n+' epreuves');
  if(c&&c.vMoy!=null)L.push('  sa vitesse au sol : '+fr(Math.round(c.vMoy))+' m/s en moyenne'+(c.vSeuil?' (seuil du palier '+fr(Math.round(c.vSeuil))+' m/s)':'')+(c.lent!=null?' ; '+fr(Math.round(100*c.lent))+' % du temps sous ce seuil':''));
  if(c&&c.bonus)L.push('  flow '+fr(r2(c.flow))+' (niveau moyen), argent '+fr(Math.round(c.argentMin||0))+'/min : bonus '+fr(r2(c.bonus))+' retire a la note de morts ('+fr(r2(c.noteMort))+' -> '+fr(r2(c.note))+')');
  if(c&&c.morts)L.push('  ou il meurt : '+Object.entries(c.cartes).sort((a,b)=>b[1]-a[1]).map(e=>e[0]+' '+e[1]).join(', '));
  if(ch){const m=diff(ch.genome,pop.reference.genome);L.push('  ses genes changes ('+m.length+') : '+(m.slice(0,14).map(x=>x.cle+' '+(typeof x.ref==='number'?r2(x.ref):x.ref)+'->'+(typeof x.val==='number'?r2(x.val):x.val)).join(', ')||'aucun')+(m.length>14?'…':''));
    if(ch.sansRetouches)L.push('  (c\'est le pilote d\'avant : il ne porte aucune retouche, donc pas de frein)');
    else if(GX.length)L.push('  ses reglages d\'expert : '+GX.map(g=>g.cle+' '+fr(xRepare(ch.x)[g.cle])).join(', ')+' (au depart : '+GX.map(g=>fr(g.depart)).join(', ')+')');}
  L.push('','LES MEILLEURS (note = morts par minute a difficulte egale, tiree vers la moyenne quand le pilote a peu joue ; plus bas = mieux) :');
  for(const v of pop.vivants.filter(v=>N.par[v.id].n>0).sort((a,b)=>cmp(N.par[a.id].note,N.par[b.id].note)).slice(0,8))
    L.push('  '+v.id+(v.id===pop.champion.id?' *':'  ')+' note '+fr(r2(N.par[v.id].note))+' ; '+ligneNote(N.par[v.id])+' ; ne gen. '+v.ne+' ('+v.origine+(v.nom?' '+v.nom:'')+')');
  const neufs=pop.vivants.filter(v=>!N.par[v.id].n).length;if(neufs)L.push('  ('+neufs+' pilote(s) pas encore note(s))');
  L.push('','LES SACRES : '+(pop.sacres.length?pop.sacres.map(s=>'gen. '+s.generation+' '+s.id+' (p '+fr(s.p)+', rapport '+fr(s.rapport)+')').join(' ; '):'aucun encore'));
  const V=lireLignes(F.valid).filter(x=>x.epoque===pop.epoque).slice(-3);
  if(V.length)L.push('LES DERNIERES TENTATIVES : '+V.map(x=>'gen. '+x.generation+' '+x.pretendant+' contre '+x.champion+' : '+x.decision+' (morts '+x.dA+' contre '+x.dB+', p '+fr(x.p)+')').join(' ; '));
  const tout=[...idx.values()],pannes=tout.filter(l=>l.panne),hors=tout.filter(l=>!l.panne&&!l.compte).length;
  L.push('','EPREUVES de l\'epoque : '+tout.length+' ; '+pannes.length+' panne(s) depuis ce lancement'+(pannes.some(l=>l.tue)?' (dont '+pannes.filter(l=>l.tue).length+' tuee(s) par la garde de '+CFG.gardeMinutes+' min)':'')+
    ', '+hors+' qui ne comptent pas (refusees par l\'instrument : palier ou map) ; '+fr(r1(tout.reduce((s,l)=>s+(l.mur_s||0),0)/3600))+' h de calcul');
  if(pop.evenements.length)L.push('EVENEMENTS : '+pop.evenements.slice(-3).map(e=>'gen. '+e.generation+' '+e.quoi).join(' ; '));
  return L.join('\n')+'\n';
}

/* ---------- LE COFFRE et LE SACRE ---------- */
async function assurerCoffre(v,pop,idx,N){
  const G=grainesCoffre(),ok=await jouer(G.map(g=>({v,graine:g,usage:'coffre'})),pop,idx,N,'coffre de '+v.id);
  if(!ok)return false;
  const c=compte(G.map(g=>idx.get(cle(v.sha,g))));
  if(!lireLignes(F.coffre).some(l=>l.sha===v.sha&&l.epoque===pop.epoque))
    Cm.ajouterLigne(F.coffre,{generation:pop.generation,date:new Date().toISOString(),epoque:pop.epoque,id:v.id,sha:v.sha,n:c.n,morts:c.morts,minutes:r2(c.minutes),parMin:r2(c.brut),pannes:c.pannes,cartes:c.cartes});
  return true;
}
/* (12/12) LE DOSSIER DU CHAMPION (config sacre.dossier : {minutes}) : ses epreuves que PERSONNE N'A CHOISIES. Ce sont son coffre et ses epreuves
   d'entrainement jouees APRES son sacre (celles d'avant l'ont fait choisir comme pretendant : elles le flattent ; ses epreuves de validation
   aussi, il a gagne dessus). Le pilote de depart n'a jamais ete choisi : toutes ses epreuves d'entrainement comptent.
   Pourquoi : avant, a chaque regard, le champion rejouait les graines du pretendant, et le test ne regardait QUE ces epreuves-la, alors que son
   rythme est deja connu par des centaines d'epreuves (la graine n'explique que 6 % des ecarts de duree de vie : diagnostic du 11/12). Avec le
   dossier, le pretendant joue seul des que le dossier pese sacre.dossier.minutes : chaque regard coute moitie moins, et le test est plus sur.
   Mesure par tirage (puissance-sacre.js) et dans la vraie boucle (banc-selection.js) : voir LISEZ-MOI.md, « Le rythme de la selection ». */
function dossier(pop,idx,ch){
  const L=[],choisi=pop.sacres.some(s=>s.id===ch.id);
  for(const l of idx.values()){if(l.sha!==ch.sha||l.panne||!l.compte)continue;
    if(l.usage==='coffre'||(l.usage==='entrainement'&&(!choisi||l.gen>pop.champion.depuis)))L.push(l);}
  return compte(L);
}
/* un seul sacre par generation (pop.sacreFait) : un arret tombe apres la decision ne fait pas retenter un autre pretendant */
async function sacre(pop,idx,N,notes){
  const S=CFG.sacre,ch=vivant(pop,pop.champion.id),G=pop.generation,DS=S.dossier||null;
  if(!pop.validation){
    if(pop.sacreFait===G)return true;
    const cand=pop.vivants.filter(v=>v.id!==ch.id&&v.sha!==ch.sha&&notes.par[v.id].n>=S.epreuvesMin&&!(v.rejet!=null&&G-v.rejet<S.repos)&&notes.par[v.id].note<notes.par[ch.id].note*S.margeNote)
      .sort((a,b)=>cmp(notes.par[a.id].note,notes.par[b.id].note));
    if(!cand.length)return true;
    /* (13/12) sacre.memoire : les graines deja jouees par CE pretendant contre CE champion sont rejouees dans le test,
       au lieu d'etre jetees a chaque tentative ratee. Sans la cle : graines vides, comme avant. */
    let graines=[];
    const M=S.memoire&&pop.memoireSacre&&pop.memoireSacre.pretendant===cand[0].id&&pop.memoireSacre.champion===ch.id&&Array.isArray(pop.memoireSacre.graines)?pop.memoireSacre:null;
    if(M)graines=M.graines.slice(0,S.memoire|0);
    const depart=Math.floor(graines.length/S.graines);
    pop.validation={pretendant:cand[0].id,graines:graines,regard:depart,depart:depart};
  }
  const X=pop.validation,P=vivant(pop,X.pretendant);
  if(!P||P.id===ch.id){pop.validation=null;sauver(pop);return true;}
  for(;;){
    if(X.graines.length<=X.regard*S.graines){
      const plafond=S.memoire|0,manque=plafond>0?Math.min(S.graines,plafond-X.graines.length):S.graines;
      for(let k=0;k<manque;k++)X.graines.push(graine(CFG.graines.validation+pop.compteurs.validation++));sauver(pop);}
    /* le dossier est relu a chaque regard (il ne fait que grossir) ; tant qu'il est trop mince, le champion rejoue les graines du regard */
    const doss=DS?dossier(pop,idx,ch):null,seul=!!(doss&&doss.minutes>=DS.minutes);
    const taches=[];for(const g of X.graines){taches.push({v:P,graine:g,usage:'validation'});if(!seul)taches.push({v:ch,graine:g,usage:'validation'});}
    if(!await jouer(taches,pop,idx,N,'sacre : '+P.id+' contre le champion '+ch.id+(seul?' (son dossier : '+doss.morts+' morts en '+fr(r1(doss.minutes))+' min)':'')+', regard '+(X.regard+1)))return false;
    if(epoqueDe(pop)!==pop.epoque){RELANCE=true;return false;}
    const de=v=>compte(X.graines.map(g=>idx.get(cle(v.sha,g))));
    /* le champion : ce qu'il a joue sur les graines de cette tentative, plus son dossier quand la config le demande */
    const A=de(P),B0=de(ch),B=doss?{morts:B0.morts+doss.morts,minutes:B0.minutes+doss.minutes}:B0;if(doss)B.brut=B.minutes>0?B.morts/B.minutes:null;
    const p=pMoins(A.morts,A.minutes,B.morts,B.minutes),rapport=B.brut>0&&A.brut!=null?A.brut/B.brut:null;
    let decision=null;
    const plafond=S.memoire|0,assez=plafond>0&&X.graines.length>=plafond/2,vus=X.regard-(X.depart||0)+1;
    if(p<=S.alpha&&rapport!=null&&rapport<=S.rapportMax)decision='sacre';
    else if(plafond>0){if(X.graines.length>=plafond||vus>=S.regardsMax||(p>S.pAbandon&&assez))decision='rejete';}
    else if(vus>=S.regardsMax||p>S.pAbandon)decision='rejete';
    dire('sacre, regard '+(X.regard+1)+' : '+P.id+' '+A.morts+' morts en '+fr(r1(A.minutes))+' min, champion '+B.morts+' en '+fr(r1(B.minutes))+' min'+(doss?' (dont son dossier : '+doss.morts+' en '+fr(r1(doss.minutes))+')':'')+', p '+fr(+p.toFixed(4))+', rapport '+fr(r2(rapport))+' -> '+(decision||'un regard de plus'));
    if(!decision){X.regard++;sauver(pop);continue;}
    const ligne={generation:G,date:new Date().toISOString(),epoque:pop.epoque,pretendant:P.id,champion:ch.id,graines:X.graines.length,regards:X.regard+1,
      dA:A.morts,minA:r2(A.minutes),dB:B.morts,minB:r2(B.minutes),p:+p.toFixed(5),rapport:r2(rapport),decision};
    if(doss)ligne.dossier={morts:doss.morts,minutes:r2(doss.minutes),seul};
    pop.validation=null;pop.sacreFait=G;
    if(decision==='sacre'){
      pop.champion={id:P.id,depuis:G,nom:P.nom||null};pop.memoireSacre=null;pop.sacres.push({generation:G,id:P.id,sha:P.sha,p:+p.toFixed(5),rapport:r2(rapport),ancien:ch.id});
      const nom='g'+String(G).padStart(4,'0')+'-'+P.id;
      Cm.ecrireAtomiqueOctets(path.join(F.champions,nom+'.js'),fs.readFileSync(P.fichier));
      Cm.ecrireAtomique(path.join(F.champions,nom+'.json'),JSON.stringify({id:P.id,sha:P.sha,generation:G,genome:P.genome,x:xRepare(P.x),sansRetouches:!!P.sansRetouches,main:CFG.main||null,retouches:Cm.sha1(JSON.stringify(CFG.retouches||[])).slice(0,12),carte:CFG.carte||null,mutes:diff(P.genome,pop.reference.genome)},null,1)+'\n');
    }else{P.rejet=G;if(plafond>0)pop.memoireSacre={pretendant:P.id,champion:ch.id,graines:X.graines.slice(0,plafond)};}
    sauver(pop);Cm.ajouterLigne(F.valid,ligne);
    if(decision==='sacre'){dire('★ NOUVEAU CHAMPION : '+P.id+' (generation '+G+')');if(!await assurerCoffre(P,pop,idx,N))return false;}
    return true;
  }
}

/* ---------- LES NAISSANCES ---------- */
/* (12/12) LE CENTRE (config "centres" : combien par generation ; "centreElite" : sur combien de pilotes, 8 par defaut) : un nouveau-ne qui est la
   MOYENNE des mieux notes, reglage par reglage (les drapeaux et les choix : la valeur la plus frequente ; les deux petits reseaux : poids par
   poids ; les reglages d'expert : la moyenne de ceux qui ont la regle allumee, si c'est la majorite).
   Pourquoi : quand les gains a prendre sont petits (3 a 5 % par reglage), aucune note sur 8 epreuves ne distingue un bon pilote d'un chanceux ;
   la selection garde quand meme un peu plus souvent les bons reglages. Leur moyenne additionne ces petits avantages et gomme le hasard de
   chacun. Mesure au banc d'essai de la selection (banc-selection.js, variante « centre ») : voir LISEZ-MOI.md, « Le rythme de la selection ». */
function centreDe(E){
  const g=copier(E[0].genome),n=E.length,moy=V=>V.reduce((a,c)=>a+c,0)/V.length;
  for(const b of Gn.BORNES){if(b.fige)continue;const V=E.map(v=>v.genome.A[b.cle]);if(!V.every(v=>typeof v==='number'&&isFinite(v)))continue;
    if(b.type==='reel')g.A[b.cle]=moy(V);else if(b.type==='entier')g.A[b.cle]=Math.round(moy(V));
    else{const C=new Map();for(const v of V)C.set(v,(C.get(v)||0)+1);let m=V[0];for(const [v,k] of C)if(k>C.get(m))m=v;g.A[b.cle]=m;}}
  for(const t of ['WV','WS'])for(let i=0;i<g[t].length;i++){let s=0;for(const v of E)s+=v.genome[t][i];g[t][i]=s/n;}
  Gn.reparer(g,CFGG);
  const x={};for(const b of GX){const V=E.map(v=>xRepare(v.x)[b.cle]),al=b.eteint!=null?V.filter(v=>v!==b.eteint):V;x[b.cle]=b.eteint!=null&&al.length*2<=n?b.eteint:moy(al);}
  return {genome:g,x:xRepare(x)};
}
function renouveler(pop,notes){
  const rng=Gr.mulberry32(pop.rng),G=pop.generation,par=notes.par;
  const ordre=pop.vivants.filter(v=>v.id!==pop.champion.id).sort((a,b)=>cmp(par[b.id].note,par[a.id].note));   /* le pire d'abord */
  /* la population revient a sa taille : les renvois de la config, plus ce que des candidats deposes a la main ont ajoute */
  const renvoyes=ordre.slice(0,Math.min(CFG.renvois+Math.max(0,pop.vivants.length-CFG.population),ordre.length)),dehors=new Set(renvoyes.map(v=>v.id));
  const gardes=pop.vivants.filter(v=>!dehors.has(v.id)),vus=new Set(gardes.map(v=>v.id)),ch=vivant(pop,pop.champion.id),nes=[];
  /* (13/12) souche : l'immigre nait du mieux note qui a assez joue, pas forcement du champion encore en titre.
     Sans la cle : le champion, comme avant. */
  let mere=ch;
  if(CFG.souche){const min=CFG.sacre.epreuvesMin|0,elig=gardes.filter(v=>par[v.id]&&par[v.id].n>=min&&isFinite(par[v.id].note)).sort((a,b)=>cmp(par[a.id].note,par[b.id].note));if(elig.length)mere=elig[0];}
  const tournoi=()=>{let m=null;for(let i=0;i<CFG.tournoi;i++){const v=gardes[rng.entier(gardes.length)];if(!m||par[v.id].note<par[m.id].note)m=v;}return m;};
  const aNaitre=Math.max(0,CFG.population-gardes.length);
  /* les centres : la moyenne des `centreElite` mieux notes parmi ceux qui restent (le premier tel quel, les suivants avec une mutation ordinaire) */
  const NC=CFG.centres|0,elite=NC?gardes.filter(v=>par[v.id]&&par[v.id].n>0&&!v.sansRetouches).sort((a,b)=>cmp(par[a.id].note,par[b.id].note)).slice(0,CFG.centreElite||8):[];
  for(let i=0;i<aNaitre;i++){
    let g,x,parents,origine,essais=0;
    do{
      if(i<CFG.immigres){g=Gn.muter(mere.genome,rng,{phase:phaseDe(G),cfg:CFGG,genes:CFG.immigreGenes,sigma:CFG.immigreSigma}).genome;x=muterX(mere.x,rng);parents=[mere.id];origine='immigre';}
      else if(essais===0&&i<CFG.immigres+NC&&elite.length>=3){const c=centreDe(elite);g=c.genome;x=c.x;
        if(i>CFG.immigres){g=Gn.muter(g,rng,{phase:phaseDe(G),cfg:CFGG}).genome;x=muterX(x,rng);}
        parents=elite.map(v=>v.id);origine='centre';}
      else{const p1=tournoi();
        if(rng.suivant()<CFG.pCroisement){let p2=tournoi();for(let e=0;e<5&&p2.id===p1.id;e++)p2=tournoi();
          g=Gn.muter(Gn.croiser(p1.genome,p2.genome,rng),rng,{phase:phaseDe(G),cfg:CFGG}).genome;x=muterX(croiserX(p1.x,p2.x,rng),rng);parents=[p1.id,p2.id];origine='croisement';}
        else{g=Gn.muter(p1.genome,rng,{phase:phaseDe(G),cfg:CFGG}).genome;x=muterX(p1.x,rng);parents=[p1.id];origine='mutation';}}
      essais++;
    }while(vus.has(idDe(g,x))&&essais<30);
    const id=idDe(g,x);if(vus.has(id))continue;
    vus.add(id);nes.push(poser({id,genome:g,x,ne:G+1,parents,origine,nom:null,mutes:diff(g,vivant(pop,parents[0]).genome)}));
  }
  pop.vivants=gardes.concat(nes);pop.rng=rng.etat();
  return {renvoyes:renvoyes.map(v=>({id:v.id,note:r2(par[v.id].note),n:par[v.id].n})),nes:nes.map(v=>({id:v.id,parents:v.parents,origine:v.origine,mutes:v.mutes.length}))};
}

/* ---------- LA BOUCLE ---------- */
async function lancer(){
  fs.mkdirSync(ETAT,{recursive:true});
  if(fs.existsSync(F.verrou)){
    if(verrouVivant(F.verrou)){console.log('La selection de l\'expert tourne deja : rien n\'est lance.');process.exit(2);}
    try{fs.unlinkSync(F.verrou);}catch(e){}}
  const autre=path.join(EVO,'etat','verrou.json');
  if(!drapeau('avec-la-selection')&&fs.existsSync(autre)&&verrouVivant(autre)){
    console.log('La selection des bots (ml/evolution) tourne sur ce PC. Deux selections a la fois se volent le processeur.\n'+
      'Arrete-la d\'abord (ml\\evolution\\arreter.cmd), ou relance avec --avec-la-selection et un nombre plus petit.');process.exit(2);}
  const N=Math.max(1,(+opt('n',CFG.travailleurs))|0),MAXG=opt('generations',null)==null?Infinity:(+opt('generations'))|0;
  /* le verrou : cree en exclusif (deux lancements au meme instant : un seul passe) */
  try{const fd=fs.openSync(F.verrou,'wx');fs.writeSync(fd,JSON.stringify({pid:process.pid,date:new Date().toISOString()})+'\n');fs.closeSync(fd);}
  catch(e){console.log('La selection de l\'expert vient d\'etre lancee par ailleurs : rien n\'est lance.');process.exit(2);}
  if(fs.existsSync(F.stop))fs.unlinkSync(F.stop);
  let sorti=false;
  const finir=code=>{if(sorti)return;sorti=true;try{fs.unlinkSync(F.verrou);}catch(e){}try{if(fs.existsSync(F.stop))fs.unlinkSync(F.stop);}catch(e){}process.exit(code);};
  process.on('SIGINT',()=>{try{fs.writeFileSync(F.stop,'');}catch(e){}});
  process.on('uncaughtException',e=>{dire('ERREUR : '+(e&&e.stack||e));finir(1);});
  process.on('unhandledRejection',e=>{dire('ERREUR : '+(e&&e.stack||e));finir(1);});
  try{
    for(const f of [F.courses,F.gens,F.valid,F.coffre])Cm.reparerFin(f,dire);
    const pop=ouvrirEtat(),idx=charger(pop);
    dire('===== lancement : generation '+pop.generation+', '+N+' epreuves a la fois, palier '+CFG.palier+', '+idx.size+' epreuves deja jouees dans l\'epoque '+pop.epoque+' =====');
    const ecrireResume=m=>{try{Cm.ecrireAtomique(F.resume,resume(pop,idx,m));}catch(e){dire('⚠ resume non ecrit : '+e.message);}};
    const epoqueChangee=()=>{if(epoqueDe(pop)===pop.epoque)return false;if(!RELANCE){RELANCE=true;dire('⚠ un fichier de l\'epoque a change en route : arret, une nouvelle epoque s\'ouvrira au relancement');}return true;};
    let faites=0,continuer=true;
    /* le coffre du pilote de depart : la ligne de base, une fois par epoque */
    if(!await assurerCoffre(pop.referencePilote,pop,idx,N))continuer=false;
    else ecrireResume(true);
    while(continuer&&faites<MAXG){
      const G=pop.generation,t0=Date.now();
      if(epoqueChangee())break;
      /* le coffre du champion en titre (deja joue, sauf si un arret est tombe juste apres son sacre) */
      if(!await assurerCoffre(vivant(pop,pop.champion.id),pop,idx,N))break;
      if(!pop.grainesGeneration.length){for(let k=0;k<CFG.grainesParGeneration;k++)pop.grainesGeneration.push(graine(CFG.graines.entrainement+pop.compteurs.entrainement++));sauver(pop);}
      /* (12/12) LES VETERANS (config veterans : {epreuves, graines}) : un pilote qui a deja `epreuves` epreuves comptees AVANT cette generation
         (entrainement et validation) ne joue plus que les `graines` premieres graines de la generation. Sa note est deja connue a 10 % pres ;
         le rejouer huit fois par generation prenait 41 % du temps d'entrainement de la pepiniere (mesure du 12/12). Le champion joue toujours
         tout : c'est son dossier. Le compte ne regarde que les generations d'avant : une reprise en cours de generation redonne les memes taches. */
      const VT=CFG.veterans||null,deja=new Map();
      if(VT)for(const l of idx.values()){if(l.panne||!l.compte||!(l.gen<G)||(l.usage!=='entrainement'&&l.usage!=='validation'))continue;deja.set(l.sha,(deja.get(l.sha)||0)+1);}
      const taches=[];pop.grainesGeneration.forEach((g,k)=>{for(const v of pop.vivants){if(VT&&k>=VT.graines&&v.id!==pop.champion.id&&(deja.get(v.sha)||0)>=VT.epreuves)continue;taches.push({v,graine:g,usage:'entrainement'});}});
      if(VT){const nv=pop.vivants.filter(v=>v.id!==pop.champion.id&&(deja.get(v.sha)||0)>=VT.epreuves).length;if(nv)dire('generation '+G+' : '+nv+' veteran(s) ('+VT.epreuves+' epreuves ou plus) ne jouent que '+VT.graines+' graine(s) sur '+pop.grainesGeneration.length);}
      if(!await jouer(taches,pop,idx,N,'generation '+G))break;
      if(epoqueChangee())break;
      /* aucun renvoi sans mesure : si trop d'epreuves de la generation sont en panne, on s'arrete au lieu de trier du bruit */
      const mesurees=taches.filter(t=>{const l=idx.get(cle(t.v.sha,t.graine));return l&&!l.panne;}).length;
      if(mesurees<0.8*taches.length)throw new Error('generation '+G+' : '+mesurees+' epreuves mesurees sur '+taches.length+' ; aucun renvoi sans mesure');
      let notes=noter(pop,idx);
      if(!await sacre(pop,idx,N,notes))break;
      if(epoqueChangee())break;
      notes=noter(pop,idx);
      const chId=pop.champion.id,ch=notes.par[chId],meilleur=Object.keys(notes.par).filter(id=>notes.par[id].n>0).sort((a,b)=>cmp(notes.par[a].note,notes.par[b].note))[0]||chId;
      const population=Object.keys(notes.par).map(id=>({id,note:r2(notes.par[id].note),parMin:r2(notes.par[id].brut),n:notes.par[id].n,morts:notes.par[id].morts,minutes:r2(notes.par[id].minutes)}));
      const R=renouveler(pop,notes);
      /* la ligne de la generation d'abord, l'etat ensuite : une mort entre les deux rejoue la fin de generation (meme hasard, meme resultat) et
         ecrit la ligne une seconde fois, jamais zero ; qui relit generations.jsonl garde la DERNIERE ligne de chaque generation */
      Cm.ajouterLigne(F.gens,{generation:G,date:new Date().toISOString(),epoque:pop.epoque,duree_s:Math.round((Date.now()-t0)/1000),travailleurs:N,phase:phaseDe(G),r0:r2(notes.r0),
        champion:{id:chId,note:r2(ch&&ch.note),noteMort:r2(ch&&ch.noteMort),bonus:r2(ch&&ch.bonus),flow:r2(ch&&ch.flow),argentMin:r1(ch&&ch.argentMin),parMin:r2(ch&&ch.brut),n:ch&&ch.n,morts:ch&&ch.morts,minutes:r2(ch&&ch.minutes),cartes:ch&&ch.cartes},
        meilleur:{id:meilleur,note:r2(notes.par[meilleur].note),parMin:r2(notes.par[meilleur].brut),n:notes.par[meilleur].n},population,renvoyes:R.renvoyes,nes:R.nes});
      pop.generation=G+1;pop.grainesGeneration=[];sauver(pop);
      ecrireResume(true);faites++;
      dire('generation '+G+' finie en '+Math.round((Date.now()-t0)/60000)+' min : champion '+chId+' '+fr(r2(ch&&ch.brut))+' mort/min ('+(ch&&ch.n)+' epreuves) ; meilleur '+meilleur+' note '+fr(r2(notes.par[meilleur].note))+
        ' ; moyenne '+fr(r2(notes.r0))+' mort/min ; '+R.renvoyes.length+' renvoyes, '+R.nes.length+' nes');
    }
    ecrireResume(false);
    if(RELANCE){dire('je sors en « relance-moi » (code '+CODE_RELANCE+')');return finir(CODE_RELANCE);}
    dire(faites>=MAXG?'fini : '+faites+' generation(s) demandee(s)':'arrete proprement (la generation en cours reprendra ou elle en etait)');
    finir(0);
  }catch(e){dire('ERREUR : '+(e&&e.stack||e));finir(1);}
}
function verifier(){
  const {charger:chargerPilote}=require(path.join(RACINE,'ml','bot','piloter'));
  const pop=(fs.existsSync(F.pop)&&lirePop())||generation0();
  console.log('A BLANC : rien n\'est joue, rien n\'est ecrit. Epoque '+epoqueDe(pop)+', palier '+CFG.palier+', tmax '+CFG.tmax+' s, '+pop.vivants.length+' pilotes, jeu '+shaJeu()+', '+process.version+'.');
  let fautes=0;
  for(const v of pop.vivants){let t=null,sha=null,profil=null;
    try{t=texteDe(v.genome,v.x,v.sansRetouches);sha=Gn.shaPilote(t);profil=chargerPilote(v.id+'.js',{source:t}).profil;}catch(e){fautes++;console.log('  ⚠ '+v.id+' : '+e.message);continue;}
    const machine=profil===null||(profil&&profil.modele==='machine');if(!machine)fautes++;
    console.log('  '+v.id+' '+(v.origine+(v.nom?' '+v.nom:'')).padEnd(26)+' texte '+sha.slice(0,12)+' ('+t.length+' car.) ; main '+(machine?'de machine':'⚠ PAS de machine')+' ; '+v.mutes.length+' gene(s) change(s)'+
      (v.mutes.length?' : '+v.mutes.slice(0,5).map(m=>m.cle).join(', ')+(v.mutes.length>5?'…':''):'')+(v.sansRetouches?' ; SANS retouche':GX.length?' ; expert '+GX.map(g=>xRepare(v.x)[g.cle]).join('/'):''));}
  console.log('graines : entrainement a partir de '+graine(CFG.graines.entrainement)+', validation '+graine(CFG.graines.validation)+', coffre '+grainesCoffre()[0]+' a '+grainesCoffre().slice(-1)[0]);
  console.log('une generation : '+pop.vivants.length+' x '+CFG.grainesParGeneration+' = '+pop.vivants.length*CFG.grainesParGeneration+' epreuves ; un sacre : '+2*CFG.sacre.graines+' par regard ; un coffre : '+CFG.coffre.graines);
  console.log(fautes?fautes+' PROBLEME(S)':'tout se charge');process.exit(fautes?1:0);
}
if(CMD==='lancer')lancer();
else if(CMD==='verifier')verifier();
else if(CMD==='etat'){
  const pop=fs.existsSync(F.pop)||fs.existsSync(F.pop+'.avant')?lirePop():null;
  if(!pop){console.log('Aucun etat lisible dans '+ETAT+' : la selection de l\'expert n\'a jamais ete lancee ici.');process.exit(0);}
  for(const v of pop.vivants){const t=texteDe(v.genome,v.x,v.sansRetouches);v.sha=Gn.shaPilote(t);}
  pop.referencePilote={id:pop.reference.id,sha:Gn.shaPilote(texteDe(pop.reference.genome,pop.reference.x,pop.reference.sansRetouches))};
  const m=verrouVivant(F.verrou);
  process.stdout.write(resume(pop,charger(pop),m).replace(/^ecrit le .*$/m,'lu le '+heure()+' ; '+(m?'EN MARCHE':'A L\'ARRET')));
}else{console.log('commande inconnue « '+CMD+' » : lancer, etat ou verifier');process.exit(2);}
