#!/usr/bin/env node
/* ===== UNE COURSE D'UNE VARIANTE DE « LA MAIN DECOMPOSEE » (28/11/2026 au soir, session principale) =====
   La recopie de ../handicap-essai/course.js, a deux differences pres : la table et les textes sont ceux de CE dossier ; et --variante temoin
   lit le texte du temoin de l'essai du handicap (../handicap-essai/pilotes/temoin.js), pour le controle du lanceur.
   usage : node ml/ecurie/etude/echelle-de-bots/main-decomposee/course.js --variante reaction-0 --graine 6000000 [--tmax 900] [--sortie f.json.gz]
   stdout : une ligne JSON (le resultat compact) ; stderr : le bavardage du jeu. */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const RACINE=path.resolve(__dirname,'..','..','..','..','..');
const EVO=path.join(RACINE,'ml','evolution');
const ecrire=process.stdout.write.bind(process.stdout);
const versErr=function(){process.stderr.write(Array.prototype.map.call(arguments,String).join(' ')+'\n');};
console.log=versErr;console.info=versErr;console.warn=versErr;
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const GRAINE=+opt('graine',NaN),TMAX=+opt('tmax',900),NOM=opt('variante',null),SORTIE=opt('sortie',null);
const TABLE=JSON.parse(fs.readFileSync(path.join(__dirname,'variantes.json'),'utf8'));
const V=NOM==='temoin'?{nom:'temoin',fichier:path.join('..','handicap-essai','pilotes','temoin.js'),shaPilote:TABLE.references.temoin,genome:'19e3767cc346'}
  :TABLE.variantes.find(v=>v.nom===NOM);
if(!(GRAINE>=0)||!(TMAX>0)||!V){versErr('usage : node course.js --variante <temoin|'+TABLE.variantes.map(v=>v.nom).join('|')+'> --graine N [--tmax 900] [--sortie f.json.gz]');process.exit(1);}
const Gn=require(path.join(EVO,'genome'));
const texte=fs.readFileSync(path.join(__dirname,V.fichier),'utf8');
if(Gn.shaPilote(texte)!==V.shaPilote){versErr('REFUS : '+V.fichier+' a l\'empreinte '+Gn.shaPilote(texte)+', la table dit '+V.shaPilote);process.exit(2);}
const {envelopper,resultatCompact,optionsCourse}=require(path.join(EVO,'enfant'));
const {ouvrir,charger,course}=require(path.join(RACINE,'ml','bot','piloter'));
const J=ouvrir({regime:'allege'});
const C=charger('evolution.js',{source:texte});
const compte=envelopper(C);
const oc=optionsCourse({tmax:TMAX});
const t0=Date.now();
const r=course(J,C,GRAINE,oc);
const res=resultatCompact(r,J,C,GRAINE,compte);
res.tmax=TMAX;res.variante=NOM;res.shaPilote=Gn.shaPilote(texte);res.genome=V.genome;res.msMur=Date.now()-t0;
if(SORTIE){fs.mkdirSync(path.dirname(path.resolve(SORTIE)),{recursive:true});const tmp=SORTIE+'.tmp';
  fs.writeFileSync(tmp,zlib.gzipSync(JSON.stringify({resultat:res,partie:r.partie,touches:r.touches})));fs.renameSync(tmp,SORTIE);}
ecrire(JSON.stringify(res)+'\n');
process.exit(0);
