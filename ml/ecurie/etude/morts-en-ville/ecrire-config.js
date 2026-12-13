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
/* LA DEUXIEME MOITIE DE LA REGLE (12/12/2026, apres la mesure en ville tenue) : le portail vise en vol sur la seule foi du rayon « vers la route ».
   Reglable a part (portailRoute : 0 = eteinte, 1 = allumee) pour que chaque moitie se mesure seule. */
const NOM2='pas de portail en vol sur la seule foi du rayon vers la route (portailRoute)';
C.retouches.push({nom:NOM2,
  cherche:"      if(r&&r.issue==='portail'&&R.portailVol>0&&!sortir&&(+r.t||0)<=R.raccTmax){const s8=",
  remplace:"      /* RETOUCHE « pas de portail en vol sur la seule foi du rayon vers la route » (12/12/2026, etude morts-en-ville). MESURE (ville tenue, 64\n"+
"         courses : 32 sans la regle du dessus, 32 avec) : un portail promis par le seul rayon « vers la route » a ete vise 29 fois et a tue 13 fois\n"+
"         (la caisse vole 6 a 15 s sans jamais l'atteindre, ou prend une tour) ; promis par un autre rayon (rien, plane, viser), 26 fois dont 3\n"+
"         morts, 2 d'entre elles avec une tour annoncee a moins de 1,5 s (la regle du dessus). Sur une map a decor, ce portail-la n'est plus pris\n"+
"         quand aucun autre rayon du meme cote ne le traverse. portailRoute = 0 : regle eteinte. */\n"+
"      if(r&&r.issue==='portail'&&R.portailVol>0&&!sortir&&(+r.t||0)<=R.raccTmax&&!({{portailRoute}}>0.5&&DECOR[v.carte]&&r.m==='versRoute'&&!X.rayons.some(q=>q&&q!==r&&q.issue==='portail'&&q.m!=='versRoute'))){const s8="});
C.genesExpert.push({cle:'portailRoute',min:0,max:1,depart:+opt('portailRoute',1),eteint:0});
fs.writeFileSync(SORTIE,JSON.stringify(C,null,1)+'\n');
console.log('ecrit : '+SORTIE+' ('+C.retouches.length+' retouches, '+C.genesExpert.length+' reglages d expert ; depart : tourT '+C.genesExpert[C.genesExpert.length-2].depart+', portailRoute '+C.genesExpert[C.genesExpert.length-1].depart+')');
