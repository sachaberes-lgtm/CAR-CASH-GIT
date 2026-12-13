/* ===== L'USINE : LES OUTILS COMMUNS (10/12/2026) =====
   L'usine pilote de l'exterieur les deux selections qui existent (ml/ecurie/expert/expert.js et ml/evolution/evoluer.js). Elle ne modifie
   aucun de leurs fichiers : elle les lance, lit leur etat, mesure, et tient a jour ml/paquet/ (ce que le jeu lit).
   Ici : les chemins, la lecture et l'ecriture sans fichier abime, les verrous, les reglages, et les deux tests statistiques du banc. */
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process'),os=require('os');
const RACINE=path.resolve(__dirname,'..','..');
const Cm=require(path.join(RACINE,'ml','evolution','commun')),Gn=require(path.join(RACINE,'ml','evolution','genome'));
/* Trois variables d'environnement deplacent tout dans un bac a part (les essais de bout en bout) : rien de vrai n'est alors touche. */
const ETAT=path.resolve(process.env.USINE_ETAT||path.join(__dirname,'etat'));
const PAQUET=path.resolve(process.env.USINE_PAQUET||path.join(RACINE,'ml','paquet'));
const CONFIG=path.resolve(process.env.USINE_CONFIG||path.join(__dirname,'usine.json'));

const abs=p=>path.isAbsolute(p)?p:path.join(RACINE,...String(p).split(/[\\/]/));
const rel=p=>path.relative(RACINE,p).split(path.sep).join('/');
const r2=x=>x==null||!isFinite(x)?null:Math.round(x*100)/100,r4=x=>x==null||!isFinite(x)?null:Math.round(x*10000)/10000;
const fr=x=>x==null?'?':String(x).replace('.',',');
const p2=n=>String(n).padStart(2,'0');
const heure=d=>{d=d||new Date();return p2(d.getDate())+'/'+p2(d.getMonth()+1)+' '+p2(d.getHours())+':'+p2(d.getMinutes())+':'+p2(d.getSeconds());};
const dormir=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- LIRE ET ECRIRE : jamais de fichier a moitie ecrit (un fichier temporaire, puis un renommage) ---------- */
function lireJson(f,defaut){try{return JSON.parse(fs.readFileSync(f,'utf8'));}catch(e){return defaut===undefined?null:defaut;}}
/* (relecture du 10/12, B1) le contenu est VIDE SUR LE DISQUE (fsync) avant le renommage : sans cela une coupure de courant peut laisser le
   bon nom sur un fichier vide. Le renommage reessaie quand l'antivirus tient le fichier (commun.js de la selection). */
function ecrireSur(f,donnees){
  fs.mkdirSync(path.dirname(f),{recursive:true});const tmp=f+'.'+process.pid+'.tmp',fd=fs.openSync(tmp,'w');
  try{fs.writeSync(fd,donnees);fs.fsyncSync(fd);}finally{fs.closeSync(fd);}
  Cm.renommerSur(tmp,f);
}
function ecrireJson(f,o){ecrireSur(f,JSON.stringify(o,null,1)+'\n');}
function ecrireTexte(f,t){ecrireSur(f,Buffer.from(t,'utf8'));}
function ajouterLigne(f,o){fs.mkdirSync(path.dirname(f),{recursive:true});Cm.ajouterLigne(f,o);}
/* un journal relu sans jamais lever : une ligne coupee par une panne de courant est ignoree */
function lireLignes(f){let t;try{t=fs.readFileSync(f,'utf8');}catch(e){return [];}
  const r=[];for(const s of t.split('\n')){if(!s.trim())continue;try{r.push(JSON.parse(s));}catch(e){}}return r;}
function journal(nom){const f=path.join(ETAT,nom,'usine.log');
  return t=>{const l='['+heure()+'] '+t;try{console.log(l);}catch(e){}try{fs.mkdirSync(path.dirname(f),{recursive:true});fs.appendFileSync(f,l+'\n');}catch(e){}};}

/* ---------- LES VERROUS : un seul processus par filiere, quoi qu'il arrive ----------
   Un verrou est tenu si son pid vit, s'il a ete ecrit depuis le dernier demarrage du PC, et si ce pid est bien un node (Windows recycle les
   numeros). Le fichier est cree en exclusif : deux lancements au meme instant, un seul passe. */
function verrouVivant(f){
  const v=lireJson(f);if(!v||!Cm.vivant(v.pid))return null;
  const d=Date.parse(v.date||v.battement||v.debut||'');if(isFinite(d)&&d<Date.now()-os.uptime()*1000-60000)return null;
  if(process.platform==='win32'){try{if(!/^"node(\.exe)?"/i.test(cp.execFileSync('tasklist',['/FI','PID eq '+v.pid,'/FO','CSV','/NH'],{encoding:'utf8',timeout:15000,windowsHide:true}).trim()))return null;}catch(e){}}
  return v;
}
/* (relecture du 10/12, S5 : deux processus pouvaient tenir le meme verrou)
   · le verrou n'est jamais vu vide : il est ecrit a cote, puis LIE sous son nom (le lien echoue si le nom existe : un seul gagnant) ;
   · le verrou d'un mort ne se reprend qu'a un seul a la fois : un fichier « .reprise » cree en exclusif entoure « verifier qu'il est bien
     mort, l'effacer, recreer ». Un second lancement au meme instant rend « deja pris » au lieu d'effacer le verrou tout neuf du premier. */
function prendreVerrou(f,plus){
  fs.mkdirSync(path.dirname(f),{recursive:true});
  const contenu=JSON.stringify(Object.assign({pid:process.pid,date:new Date().toISOString()},plus||{}))+'\n';
  const creer=()=>{
    const tmp=f+'.'+process.pid+'.'+Date.now()+'.tmp';fs.writeFileSync(tmp,contenu);
    try{fs.linkSync(tmp,f);return true;}
    catch(e){if(e.code==='EEXIST')return false;
      /* un disque sans liens : creation exclusive directe */
      try{const fd=fs.openSync(f,'wx');fs.writeSync(fd,contenu);fs.closeSync(fd);return true;}catch(x){if(x.code==='EEXIST')return false;throw x;}}
    finally{try{fs.unlinkSync(tmp);}catch(e){}}
  };
  if(creer())return true;
  if(verrouVivant(f))return false;
  const rep=f+'.reprise';
  try{fs.closeSync(fs.openSync(rep,'wx'));}
  catch(e){try{if(Date.now()-fs.statSync(rep).mtimeMs>60000)fs.unlinkSync(rep);}catch(x){}return false;}   /* quelqu'un d'autre le reprend (ou un reste de plus d'une minute, retire pour la fois suivante) */
  try{if(verrouVivant(f))return false;try{fs.unlinkSync(f);}catch(e){}return creer();}
  finally{try{fs.unlinkSync(rep);}catch(e){}}
}
function rendreVerrou(f){const v=lireJson(f);if(v&&v.pid===process.pid){try{fs.unlinkSync(f);}catch(e){}}}

/* ---------- LES REGLAGES : usine.json (dans le depot), puis ce que ce PC a choisi (etat/reglages.json, hors depot) ---------- */
function fusion(a,b){if(!b||typeof b!=='object'||Array.isArray(b))return b===undefined?a:b;const r=Object.assign({},a&&typeof a==='object'&&!Array.isArray(a)?a:{});for(const k of Object.keys(b))r[k]=fusion(r[k],b[k]);return r;}
function reglages(){
  const base=lireJson(CONFIG);if(!base||!base.filieres)throw new Error('usine.json illisible ('+CONFIG+')');
  /* (relecture, M2) des reglages locaux qui existent mais ne se lisent pas : on ne lance RIEN (les ignorer ferait partir l'usine sur une autre
     selection que celle de ce PC) */
  const fl=path.join(ETAT,'reglages.json');let local={};
  if(fs.existsSync(fl)){try{local=JSON.parse(fs.readFileSync(fl,'utf8'));}catch(e){throw new Error('les reglages de ce PC sont illisibles ('+rel(fl)+' : '+e.message+') : les corriger ou supprimer ce fichier, puis relancer avec les options --etat, --config, --n');}}
  return fusion(base,local);
}
function retenir(nom,choix){const f=path.join(ETAT,'reglages.json'),r=lireJson(f,{});r.filieres=r.filieres||{};r.filieres[nom]=fusion(r.filieres[nom]||{},{selection:choix});ecrireJson(f,r);}
function retenirFiliere(nom,plus){const f=path.join(ETAT,'reglages.json'),r=lireJson(f,{});r.filieres=r.filieres||{};r.filieres[nom]=fusion(r.filieres[nom]||{},plus);ecrireJson(f,r);}
function filiere(nom){const R=reglages(),F=R.filieres[nom];if(!F)throw new Error('filiere inconnue « '+nom+' » ; il y a : '+Object.keys(R.filieres).join(', '));return Object.assign({nom},F);}

/* ---------- LES EMPREINTES ---------- */
const sha1=x=>Cm.sha1(x);
const shaFichier=f=>sha1(fs.readFileSync(f));
/* le jeu sur le disque : la meme formule que ml/bot/piloter.js et les selections (index.html + figures.js) */
function shaJeu(){try{const d=path.join(RACINE,'VERSION PRINCIPALE');return sha1(Buffer.concat([fs.readFileSync(path.join(d,'index.html')),fs.readFileSync(path.join(d,'figures.js'))])).slice(0,12);}catch(e){return null;}}
const empreinteModele=()=>shaFichier(path.join(RACINE,'ml','evolution','modele.js'));
/* l'instrument : tout ce qui change le resultat d'une course (le jeu, les fichiers du bot que les selections hachent, Node) plus ce que
   l'appelant ajoute (l'epreuve, le palier, la main...). Deux mesures ne se comparent que sous la meme cle. */
function cleInstrument(plus){return sha1(JSON.stringify({fichiers:Cm.shaFichiersEpoque(),jeu:shaJeu(),node:process.version,plus:plus||null})).slice(0,12);}

/* ---------- LES DEUX TESTS DU BANC ---------- */
/* Moins de morts par minute ? Test exact : sachant le total des morts, celles du pretendant suivent une loi binomiale de part tA/(tA+tB)
   s'il n'est pas meilleur. Rend la probabilite d'en voir aussi peu par hasard. (La meme formule que le sacre de l'expert.) */
function pMoins(dA,tA,dB,tB){
  const D=dA+dB;if(D===0||!(tA>0)||!(tB>0))return 1;
  const q=tA/(tA+tB);let p=0,lc=0;
  for(let x=0;x<=dA;x++){if(x>0)lc+=Math.log(D-x+1)-Math.log(x);p+=Math.exp(lc+x*Math.log(q)+(D-x)*Math.log(1-q));}
  return Math.min(1,p);
}
/* la fourchette a 95 % d'un rythme (morts par minute), approximation de Byar */
function byar(d,min){if(!(min>0))return [null,null];const z=1.96,bas=d?d*Math.pow(1-1/(9*d)-z/(3*Math.sqrt(d)),3):0,e=d+1,haut=e*Math.pow(1-1/(9*e)+z/(3*Math.sqrt(e)),3);return [r2(Math.max(0,bas)/min),r2(haut/min)];}
/* Des ecarts graine par graine (pretendant - titulaire) sont-ils au-dessus de zero ? Test par permutation des signes, a graine fixe : le meme
   resultat a chaque fois. Rend la probabilite d'une moyenne aussi haute si les deux pilotes se valaient. */
function pSignes(ecarts,tirages){
  const n=ecarts.length;if(!n)return 1;const obs=ecarts.reduce((a,b)=>a+b,0);
  let etat=20261210>>>0,plus=0;const N=tirages||20000;
  const alea=()=>{etat=(etat+0x6D2B79F5)>>>0;let t=etat;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
  for(let k=0;k<N;k++){let s=0;for(let i=0;i<n;i++)s+=alea()<.5?ecarts[i]:-ecarts[i];if(s>=obs-1e-12)plus++;}
  return (plus+1)/(N+1);
}
/* la diversite d'une population : la distance moyenne entre deux pilotes (genome.js, la meme mesure que le tableau de la selection des bots) */
function diversite(vivants){let s=0,n=0;for(let i=0;i<vivants.length;i++)for(let j=i+1;j<vivants.length;j++){s+=Gn.distance(vivants[i].genome,vivants[j].genome);n++;}return n?r4(s/n):0;}

module.exports={RACINE,ETAT,PAQUET,CONFIG,Cm,Gn,abs,rel,r2,r4,fr,heure,dormir,lireJson,ecrireJson,ecrireTexte,ajouterLigne,lireLignes,journal,
  verrouVivant,prendreVerrou,rendreVerrou,fusion,reglages,retenir,retenirFiliere,filiere,sha1,shaFichier,shaJeu,empreinteModele,cleInstrument,pMoins,byar,pSignes,diversite};
