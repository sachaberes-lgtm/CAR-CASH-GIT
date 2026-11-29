#!/usr/bin/env node
/* ===== UNE COURSE DE L'ESSAI « MURS » (29/11/2026, etude « murs des maps fermees » ; prediction.md ecrite AVANT la premiere course) =====
   La recette de ../echelle-de-bots/handicap-essai/course.js (allege, envelopper, optionsCourse, course, resultatCompact), plus la carte tenue
   toute la course : la fonction tenirLaCarte de ml/evolution/enfant.js, RECOPIEE ici (elle n'est pas exportee ; elle appelle le crochet du jeu
   dbgBancCarte apres le depart). Rien n'est modifie hors de ce dossier.
   Bras : temoin (le texte d'origine, handicap-essai/pilotes/temoin.js), ville0 (pilotes/temoin-ville0.js : raccCartes.ville = 0, aucun
   raccourci en ville), cap15 (pilotes/temoin-cap15.js : capLigne 0,30 -> 0,15, le cap demande pour rejoindre la ligne est borne deux fois plus bas).
   usage : node essai.js --bras ville0 --graine 7000000 --carte ville [--tmax 240]
   sortie : sorties/essai/<carte>-<bras>/<graine>.json.gz et une ligne JSON sur stdout (ajoutee par lot-essai.sh a sorties/essai/courses.jsonl) */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const ecrire=process.stdout.write.bind(process.stdout);
const versErr=function(){process.stderr.write(Array.prototype.map.call(arguments,String).join(' ')+'\n');};
console.log=versErr;console.info=versErr;console.warn=versErr;
const C9=require('./commun'),RACINE=C9.RACINE,EVO=path.join(RACINE,'ml','evolution');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const BRAS=opt('bras'),GRAINE=+opt('graine',NaN),CARTE=opt('carte'),TMAX=Math.min(900,+opt('tmax',240));
const FICH={temoin:path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','pilotes','temoin.js'),
  ville0:path.join(__dirname,'pilotes','temoin-ville0.js'),cap15:path.join(__dirname,'pilotes','temoin-cap15.js')};
if(!FICH[BRAS]||!(GRAINE>=0)||!CARTE){versErr('usage : node essai.js --bras temoin|ville0|cap15 --graine N --carte ville|grotte [--tmax 240]');process.exit(1);}
const Gn=require(path.join(EVO,'genome')),texte=fs.readFileSync(FICH[BRAS],'utf8');
const {envelopper,resultatCompact,optionsCourse}=require(path.join(EVO,'enfant'));
const {ouvrir,charger,course}=require(path.join(RACINE,'ml','bot','piloter'));
const J=ouvrir({regime:'allege'});const C=charger('evolution.js',{source:texte});const compte=envelopper(C);
/* tenirLaCarte, recopiee de ml/evolution/enfant.js (28/11/2026) */
(function tenirLaCarte(J,carte){const l0=J.lancer;J.lancer=function(graine,o){const etat=l0.call(J,graine,o);
  try{J.carteTenue=J.ev('(function(){const c=(LVL&&LVL.cur)||{};return dbgBancCarte('+JSON.stringify(carte)+',c.meteo||null);})()');}catch(e){J.carteTenue=0;}
  return etat;};})(J,CARTE);
const oc=optionsCourse({tmax:TMAX,carte:CARTE});const t0=Date.now();
const r=course(J,C,GRAINE,oc);
const res=resultatCompact(r,J,C,GRAINE,compte);
Object.assign(res,{bras:BRAS,carte:CARTE,tmax:TMAX,carteTenue:J.carteTenue,shaPilote:Gn.shaPilote(texte),msMur:Date.now()-t0});
const D=path.join(__dirname,'sorties','essai',CARTE+'-'+BRAS);fs.mkdirSync(D,{recursive:true});
fs.writeFileSync(path.join(D,GRAINE+'.json.gz'),zlib.gzipSync(JSON.stringify({resultat:res,partie:r.partie,touches:r.touches})));
ecrire(JSON.stringify(res)+'\n');process.exit(0);
