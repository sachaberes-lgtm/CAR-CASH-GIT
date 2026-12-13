#!/usr/bin/env node
/* ===== LE LANCEUR DE L'ESSAI « PALIER 30 ET GROTTE TENUE » (29/11/2026, session principale) =====
   Lance epreuve-grotte.js (ce dossier) pour un pilote, une map tenue, des graines 7000000 + 43 i ; DEUX courses a la fois au plus.
   Une course deja faite (fichier de sortie present) n'est jamais rejouee. Chaque depart est note dans sorties/essai-lancees.log (le compte du budget).
   usage (depuis la racine du depot) :
     node ml/ecurie/etude/entree-de-la-grotte/jouer.js --pilote machine --carte grotte --de 0 --n 16 [--paliers 30] [--max K]
   --pilote : machine (le texte de handicap-essai/pilotes/machine.js) ou le nom d'un fichier de pilotes/ (ce dossier).
   Sorties : sorties/essai-<carte>-p<palier>/<pilote>/<graine>.json (+ .partie.json.gz). */
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const ICI=__dirname,RACINE=path.resolve(ICI,'..','..','..','..');
const PIL=opt('pilote','machine'),CARTE=opt('carte','grotte'),DE=+opt('de',0),NB=+opt('n',16),MAX=+opt('max',1e9),PAL=+opt('palier',30);
const FICHIER=PIL==='machine'?path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','pilotes','machine.js'):path.join(ICI,'pilotes',PIL+'.js');
if(!fs.existsSync(FICHIER)){console.error('pilote introuvable : '+FICHIER);process.exit(1);}
const D=path.join(ICI,'sorties','essai-'+CARTE+'-p'+PAL,PIL);fs.mkdirSync(D,{recursive:true});
const LOG=path.join(ICI,'sorties','essai-lancees.log');
const note=t=>{const l=new Date().toISOString()+' '+t;console.log(l);fs.appendFileSync(LOG,l+'\n');};
const file=[];for(let i=DE;i<DE+NB;i++){const g=7000000+43*i;if(!fs.existsSync(path.join(D,g+'.json')))file.push(g);}
let lances=0,enCours=0;
function suivant(){
  while(enCours<2&&file.length&&lances<MAX){const g=file.shift();lances++;enCours++;note('DEPART '+PIL+' '+CARTE+' p'+PAL+' graine '+g);
    const args=[path.join(ICI,'epreuve-grotte.js'),'--graine',String(g),'--palier',String(PAL),'--carte',CARTE,'--pilote',path.relative(RACINE,FICHIER),
      '--sortie',path.join(D,g+'.json'),'--partie',path.join(D,g+'.partie.json.gz')];
    const err=fs.openSync(path.join(D,'err-'+g+'.txt'),'w');
    const p=cp.spawn(process.execPath,args,{cwd:RACINE,stdio:['ignore','ignore',err]});
    p.on('exit',code=>{fs.closeSync(err);enCours--;let r='?';try{const j=JSON.parse(fs.readFileSync(path.join(D,g+'.json'),'utf8'));
        r='valide '+j.valide+' phase '+j.phaseFin+' tenu '+j.tenu_s+' cause '+j.cause+(j.mort?' s '+j.mort.etat.s:'')+' calcul '+Math.round(j.msMur/1000)+' s'+(j.raisons.length?' | '+j.raisons.join(' ; '):'');}catch(e){r='ECHEC code '+code;}
      note('FIN '+PIL+' graine '+g+' : '+r);suivant();});}
  if(!enCours&&(!file.length||lances>=MAX))note('FINI '+PIL+' '+CARTE+' : '+lances+' courses lancees');}
suivant();
