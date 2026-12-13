#!/usr/bin/env node
/* ===== UNE COURSE D'UNE VARIANTE DU HANDICAP, AVEC SA PARTIE ENREGISTREE (28/11/2026, etude « l'echelle de bots », l'auteur des outils de l'essai) =====
   La recopie de ../tri/course-tri.js (lui-meme la recopie de ml/evolution/enfant.js, jouer : ouvrir le jeu en allege, charger le pilote en texte,
   envelopper les compteurs, optionsCourse({tmax}), piloter.course, resultatCompact) ; rien de ml/evolution ni de ml/bot n'est modifie : ce fichier
   les REQUIERT. Une seule difference : le texte vient de pilotes/<variante>.js (ecrit par fabriquer.js), et son empreinte doit etre celle que
   variantes.json donne (sinon la course est refusee, rien n'est joue).
   La partie complete (r.partie, format cashcar-jeurec-1, celui que lisent juge-calibre.js, ../tri/juger.js et ml/bot/discerner.js) et les touches
   sont gardees dans --sortie (gzip), ecrite d'abord en .tmp puis renommee : un fichier present est une course finie.
   usage : node ml/ecurie/etude/echelle-de-bots/handicap-essai/course.js --variante temoin --graine 6000000 [--tmax 900] [--sortie f.json.gz]
   stdout : une ligne JSON (le resultat compact) ; stderr : le bavardage du jeu. NE PAS LANCER pendant une vague du banc (jouer.js le dit). */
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
const V=TABLE.variantes.find(v=>v.nom===NOM);
if(!(GRAINE>=0)||!(TMAX>0)||!V){versErr('usage : node course.js --variante <'+TABLE.variantes.map(v=>v.nom).join('|')+'> --graine N [--tmax 900] [--sortie f.json.gz]');process.exit(1);}
const Gn=require(path.join(EVO,'genome'));
const texte=fs.readFileSync(path.join(__dirname,V.fichier),'utf8');
if(Gn.shaPilote(texte)!==V.shaPilote){versErr('REFUS : '+V.fichier+' a l\'empreinte '+Gn.shaPilote(texte)+', variantes.json dit '+V.shaPilote+' (refaire : node fabriquer.js)');process.exit(2);}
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
