#!/usr/bin/env node
/* ===== UNE COURSE NATURELLE D'UN PILOTE DE L'ETUDE « LE DELAI DE LA MAIN » (29/11/2026, session principale) =====
   La recopie de ../../echelle-de-bots/main-decomposee/course.js, a une difference pres : le pilote est un FICHIER (--pilote), pas une ligne
   d'une table. Meme jeu, meme simulateur, meme regime (allege), meme duree (900 s au plus), la partie entiere est gardee.
   usage (depuis la racine du depot) : node ml/ecurie/etude/delai-de-la-main/naturel/course.js --pilote <fichier.js> --nom <nom> --graine N [--sortie f.json.gz]
   stdout : une ligne JSON (le resultat compact) ; stderr : le bavardage du jeu. */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const RACINE=path.resolve(__dirname,'..','..','..','..','..');
const EVO=path.join(RACINE,'ml','evolution');
const ecrire=process.stdout.write.bind(process.stdout);
const versErr=function(){process.stderr.write(Array.prototype.map.call(arguments,String).join(' ')+'\n');};
console.log=versErr;console.info=versErr;console.warn=versErr;
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const GRAINE=+opt('graine',NaN),TMAX=+opt('tmax',900),NOM=opt('nom',null),PILOTE=opt('pilote',null),SORTIE=opt('sortie',null);
if(!(GRAINE>=0)||!(TMAX>0)||!NOM||!PILOTE){versErr('usage : node course.js --pilote <fichier.js> --nom <nom> --graine N [--tmax 900] [--sortie f.json.gz]');process.exit(1);}
const Gn=require(path.join(EVO,'genome'));
const texte=fs.readFileSync(path.resolve(RACINE,PILOTE),'utf8');
const {envelopper,resultatCompact,optionsCourse}=require(path.join(EVO,'enfant'));
const {ouvrir,charger,course}=require(path.join(RACINE,'ml','bot','piloter'));
const J=ouvrir({regime:'allege'});
const C=charger('evolution.js',{source:texte});
const compte=envelopper(C);
const oc=optionsCourse({tmax:TMAX});
const t0=Date.now();
const r=course(J,C,GRAINE,oc);
const res=resultatCompact(r,J,C,GRAINE,compte);
res.tmax=TMAX;res.variante=NOM;res.shaPilote=Gn.shaPilote(texte);res.msMur=Date.now()-t0;
if(SORTIE){fs.mkdirSync(path.dirname(path.resolve(SORTIE)),{recursive:true});const tmp=SORTIE+'.tmp';
  fs.writeFileSync(tmp,zlib.gzipSync(JSON.stringify({resultat:res,partie:r.partie,touches:r.touches})));fs.renameSync(tmp,SORTIE);}
ecrire(JSON.stringify(res)+'\n');
process.exit(0);
