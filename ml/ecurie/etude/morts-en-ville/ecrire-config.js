#!/usr/bin/env node
/* ===== ECRIRE LA CONFIG D'ESSAI (12/12/2026, etude « morts-en-ville ») =====
   config-essai.json = ml/ecurie/expert/config.json tel quel, PLUS une troisieme retouche (« pas de raccourci vers le decor ») et son reglage
   d'expert (tourT). Ecrite par programme pour que le reste soit, a la lettre, la config de la selection generale : si config.json change,
   relancer ce fichier. config.json n'est pas touche. usage : node ecrire-config.js [--tourT 1.5] */
'use strict';
const fs=require('fs'),path=require('path');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const SOURCE=path.resolve(__dirname,'..','..','expert','config.json'),SORTIE=path.join(__dirname,'config-essai.json');
const C=JSON.parse(fs.readFileSync(SOURCE,'utf8'));
const NOM='pas de raccourci vers le decor (une sortie voulue n est pas prise du cote ou un rayon annonce un choc dans les tourT secondes)';
if(C.retouches.some(r=>r.nom===NOM)){process.stderr.write('config.json porte deja cette retouche\n');process.exit(1);}
C.retouches.push({nom:NOM,
  cherche:"    const X=S[nom];if(!X||!Array.isArray(X.rayons)||!(X.t<=R.raccAttente))continue;",
  remplace:"    const X=S[nom];if(!X||!Array.isArray(X.rayons)||!(X.t<=R.raccAttente))continue;\n"+
"    /* RETOUCHE « pas de raccourci vers le decor » (12/12/2026, etude morts-en-ville). Sur une map a decor, les yeux lancent depuis le bord de ce\n"+
"       cote plusieurs rayons (rien, plane, vers la route, viser, viser avec reacteur). Le pilote s'engageait des qu'UN rayon promettait une pose,\n"+
"       meme quand tous les autres annoncaient une tour a 0,2 s : au palier 30 la caisse sort a 520 m/s, la tour est a 40 m du bord, et la main\n"+
"       n'a pas le temps de jouer la loi du rayon qui sauvait. MESURE (14 morts en ville du banc du paquet rejouees) : 13 ont pour racine une\n"+
"       sortie voulue, et le choc le plus proche annonce a l'engagement etait a 0,12 a 0,38 s pour 12 d'entre elles, 0,88 s pour la 13e.\n"+
"       Desormais une sortie VOULUE n'est pas prise du cote ou un rayon annonce un choc contre le decor a moins de tourT secondes du decollage :\n"+
"       ni le raccourci, ni le portail vise en vol, ni la sortie de sous la dalle (sortir). tourT = 0 : regle eteinte. Un raccourci deja\n"+
"       engage n'est pas touche (tientEncore). */\n"+
"    if({{tourT}}>0&&DECOR[v.carte]&&X.rayons.some(r=>r&&r.issue==='choc'&&(+r.t||0)<{{tourT}}))continue;"});
C.genesExpert.push({cle:'tourT',min:0,max:3,depart:+opt('tourT',1.5),eteint:0});
fs.writeFileSync(SORTIE,JSON.stringify(C,null,1)+'\n');
console.log('ecrit : '+SORTIE+' ('+C.retouches.length+' retouches, '+C.genesExpert.length+' reglages d expert, tourT de depart '+C.genesExpert[C.genesExpert.length-1].depart+')');
