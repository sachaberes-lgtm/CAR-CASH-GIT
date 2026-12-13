#!/usr/bin/env node
/* ===== JOUER UN LOT D'EPREUVES, DEUX A LA FOIS, EN PRIORITE BASSE (12/12/2026, etude « morts-en-ville ») =====
   Le Xeon porte deja l'usine : ce lanceur ne joue jamais plus de --n epreuves a la fois (2 par defaut), en priorite « sous la normale », et
   attend quand il reste moins de --libre Go de memoire (1,3 par defaut ; une epreuve en prend 0,9). Il reprend ou il s'est arrete : une tache
   dont la cle est deja dans le fichier de sortie n'est pas rejouee.
   Une tache (une ligne JSON du fichier --taches) : {cle, bras, graine, pilote, [epreuve], [carte], [trace]}.
     · epreuve : 'epreuve.js' (defaut) ou 'epreuve-carte.js' (avec carte), dans ml/ecurie/expert ; avec trace : rejouer.js d'ici (meme course) ;
     · palier 30, tmax 600, apres 520, main de robot 3,2 : les reglages de la selection generale (ml/ecurie/expert/config.json).
   La ligne ecrite est celle de expert.js (fonction lecture, recopiee) : valide, type, expo_s, mort, compte, carte, cause… plus la cle et le bras.
   La sortie entiere de chaque epreuve est gardee dans --brut (hors git).
   usage (depuis la racine du depot) : node ml/ecurie/etude/morts-en-ville/lot.js --taches <f.jsonl> --sortie <f.jsonl> --brut <dossier> [--n 2] */
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
const RACINE=path.resolve(__dirname,'..','..','..','..'),EXPERT=path.join(RACINE,'ml','ecurie','expert');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const TACHES=opt('taches'),SORTIE=opt('sortie'),BRUT=opt('brut'),N=Math.max(1,Math.min(2,+opt('n',2)|0)),LIBRE=+opt('libre',1.3);
if(!TACHES||!SORTIE||!BRUT){process.stderr.write('usage : node lot.js --taches f.jsonl --sortie f.jsonl --brut dossier [--n 2]\n');process.exit(1);}
const CFG={palier:30,tmax:600,apres:520,main:'3,2'};
const lignes=f=>fs.existsSync(f)?fs.readFileSync(f,'utf8').split('\n').filter(Boolean).map(l=>{try{return JSON.parse(l);}catch(e){return null;}}).filter(Boolean):[];
const r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100;
/* la lecture d'une epreuve : recopiee de ml/ecurie/expert/expert.js (fonction lecture), avec apres = 520 ; « carte » : comme sa config a carte tenue */
function lecture(j,carte){
  const R=j.resultat||{};
  const o={valide:!!j.valide,raisons:j.raisons||[],phaseFin:j.phaseFin,morte:!!j.morte,cause:j.cause||null,tenu_s:j.tenu_s==null?null:j.tenu_s,censure:j.censure==null?null:!!j.censure,
    robot:j.robot||null,carte:j.mort&&j.mort.etat?j.mort.etat.carte:null,s:j.mort&&j.mort.etat?j.mort.etat.s:null,tFin:j.tFin,msMur:j.msMur,jeu_sha:R.jeu_sha||null,simulateur:R.simulateur||null};
  const I=j.imposition,E=j.entree,H=j.horloge;
  if(!I){o.type=j.morte?'avantPortail':'sansPortail';o.expo_s=0;o.mort=j.morte?1:0;o.compte=!!j.morte&&!carte;}
  else if(!E){o.type='transition';o.expo_s=Math.max(0,j.tFin-I.t);o.mort=j.morte?1:0;o.compte=!!j.morte&&!carte;}
  else{
    const montee=(H?H.t:j.tFin)-E.t,brut=H?j.tFin-H.t:0,tenue=Math.min(CFG.apres,brut);
    o.type=H?'tenue':'montee';o.expo_s=Math.max(0,montee)+Math.max(0,tenue);o.mort=j.morte&&!(H&&brut>CFG.apres)?1:0;
    o.compte=(H||!!j.morte)&&o.raisons.every(r=>/montee jamais finie|morte avant le premier portail/.test(r));}
  if(o.raisons.some(r=>/sonde|seconde chance|autre palier|autre map|non batie|descendu/.test(r)))o.compte=false;
  if(R.pannes>0||R.cause==='panne')o.compte=false;
  {const J9=(j.journal||[]).filter(x=>H&&x.t>=H.t&&x.mode==='drive'&&typeof x.vSol==='number');
    o.vMoy=J9.length?r1(J9.reduce((a,x)=>a+x.vSol,0)/J9.length):null;o.lent=J9.length&&j.vSeuil?r2(J9.filter(x=>x.vSol<j.vSeuil).length/J9.length):null;o.vSeuil=j.vSeuil||null;}
  /* en plus de expert.js, pour l'etude : le temps passe sur chaque map apres l'entree (d'apres les routes notees par l'epreuve) */
  {const parCarte={};const Rt=(j.routes||[]).filter(r=>E&&r.t>=E.t);for(let i=0;i<Rt.length;i++){const fin=i+1<Rt.length?Rt[i+1].t:j.tFin;parCarte[Rt[i].carte]=r1((parCarte[Rt[i].carte]||0)+Math.max(0,fin-Rt[i].t));}o.parCarte=parCarte;}
  o.expo_s=r2(o.expo_s);return o;
}
/* LE SOCLE : l'empreinte de tout ce qui change une epreuve hors du pilote (le jeu et les fichiers du bot que hache ml/evolution/commun.js, l'epreuve,
   genome.js, la version de Node), comme l'epoque de expert.js sans les retouches. Notee a chaque epreuve : deux bras ne se comparent que sur le meme socle
   (le dossier est partage avec d'autres sessions : si l'une change un de ces fichiers en route, cela se voit ici). */
const Cm=require(path.join(RACINE,'ml','evolution','commun')),crypto=require('crypto');
const sha1=x=>crypto.createHash('sha1').update(x).digest('hex');
const socle=ep=>{try{return sha1(JSON.stringify({fichiers:Cm.shaFichiersEpoque(),epreuve:sha1(fs.readFileSync(path.join(EXPERT,ep))),genome:sha1(fs.readFileSync(path.join(RACINE,'ml','evolution','genome.js'))),node:process.version})).slice(0,12);}catch(e){return 'illisible';}};
const faites=new Set(lignes(SORTIE).map(l=>l.cle)),file=lignes(TACHES).filter(t=>!faites.has(t.cle));
fs.mkdirSync(BRUT,{recursive:true});fs.mkdirSync(path.dirname(path.resolve(SORTIE)),{recursive:true});
process.stderr.write('lot : '+file.length+' epreuve(s) a jouer, '+faites.size+' deja faite(s), '+N+' a la fois\n');
let enCours=0,fini=0,attente=0;const total=file.length,t00=Date.now();
function suivante(){
  if(!file.length){if(!enCours){process.stderr.write('lot : fini ('+total+' epreuves, '+Math.round((Date.now()-t00)/60000)+' min)\n');process.exit(0);}return;}
  if(enCours>=N)return;
  /* la memoire : on attend (10 minutes au plus quand rien ne tourne ici : un autre lot ou l'usine finira bien une epreuve) */
  if(os.freemem()/1e9<LIBRE&&(enCours>0||(attente+=15)<=600)){setTimeout(suivante,15000);return;}
  attente=0;
  const T=file.shift(),brut=path.join(BRUT,T.cle+'.json');
  const script=T.trace?path.join(__dirname,'rejouer.js'):path.join(EXPERT,T.epreuve||'epreuve.js');
  const args=[script,'--graine',String(T.graine),'--palier',String(CFG.palier),'--pilote',T.pilote,'--tmax',String(CFG.tmax),'--apres',String(CFG.apres),'--robot',CFG.main]
    .concat(T.carte?['--carte',T.carte]:[]).concat(T.trace?['--trace',T.trace,'--epreuve',T.epreuve||'epreuve.js']:[]);
  const socle0=socle(T.epreuve||'epreuve.js');
  const t0=Date.now(),c=spawn(process.execPath,args,{cwd:RACINE,stdio:['ignore','pipe','pipe'],windowsHide:true});
  try{os.setPriority(c.pid,os.constants.priority.PRIORITY_BELOW_NORMAL);}catch(e){}
  enCours++;let out='',err='';c.stdout.on('data',d=>{out+=d;});c.stderr.on('data',d=>{err=(err+d).slice(-2000);});
  const garde=setTimeout(()=>{try{c.kill();}catch(e){}},90*60000);
  c.on('close',code=>{clearTimeout(garde);enCours--;fini++;
    let j=null;try{j=JSON.parse(out.trim().split('\n').pop());}catch(e){}
    let l;
    if(!j||code!==0||!j.resultat){l={cle:T.cle,bras:T.bras,graine:T.graine,panne:true,compte:false,code:code,erreur:err.slice(-300)};}
    else{fs.writeFileSync(brut,JSON.stringify(j)+'\n');l=Object.assign({cle:T.cle,bras:T.bras,graine:T.graine,sha:j.shaPilote,socle:socle0,mur_s:Math.round((Date.now()-t0)/1000)},lecture(j,T.carte));
      if(T.carte&&j.carteTenue)l.carteTenue=j.carteTenue.crochet===undefined?j.carteTenue:j.carteTenue.crochet;}
    if(!l.panne)fs.appendFileSync(SORTIE,JSON.stringify(l)+'\n');   /* une panne n'est pas ecrite : elle sera rejouee au lancement suivant */
    process.stderr.write('['+fini+'/'+total+'] '+T.cle+' : '+(l.panne?'PANNE (code '+code+') '+String(l.erreur||'').replace(/\s+/g,' ').slice(-160):(l.morte?'morte '+l.carte+'/'+l.cause:'en vie')+', '+l.expo_s+' s au palier, '+l.mur_s+' s de mur'+(l.compte?'':' [ne compte pas : '+l.raisons.join(' ; ')+']'))+'\n');
    suivante();});
  setTimeout(suivante,3000);
}
suivante();
