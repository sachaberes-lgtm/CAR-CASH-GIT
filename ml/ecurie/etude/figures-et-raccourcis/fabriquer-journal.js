#!/usr/bin/env node
/* ===== LE PILOTE A JOURNAL : LE TEMOIN, PLUS UN CARNET DE SES DECISIONS (30/11/2026, etude « figures et raccourcis ») =====
   Le texte du temoin (../echelle-de-bots/handicap-essai/pilotes/temoin.js) est lu, jamais ecrit. On y ajoute, sans rien retirer :
     · journalAvant (debut de decide) : la barre de flow (niveau, pleine, ce qui la fait baisser) ; et le CACHE des sorties (voir plus bas) ;
     · journalSol (juste apres le calcul de « regarde » au sol) : l'entonnoir du raccourci, filtre par filtre, sur les sorties que les yeux
       proposent, que le cerveau les regarde ou non ;
     · journalApres (fin de decide) : l'engagement d'un raccourci ; et la DEMANDE des sorties a chaque vue au sol.
   LE CACHE : pour juger aussi les routes droites (ou le temoin ne demande pas les sorties), le pilote a journal les demande a CHAQUE vue au sol.
   Le cerveau du temoin ne doit pas les voir quand le temoin ne les aurait pas demandees : journalAvant les retire alors de la vue avant toute
   decision (le journal, lui, les garde). Les ordres rendus sont donc ceux du temoin, plus « regarder » et « declic » (le carnet, retire par
   l'enfant avant le jeu). PREUVE attendue : memes empreintes du jeu et des touches que la course enregistree du temoin, graine par graine.
   Le carnet passe par tic(nom) (le canal « declic » des compteurs) : il sort, compte par nom, dans resultat.declenchements. Une entree = une
   decision ou la chose est vraie (une decision tous les 0,1 s) ; « ep: » = un EPISODE (la premiere decision d'une suite ou elle est vraie).
   usage (depuis la racine) : node ml/ecurie/etude/figures-et-raccourcis/fabriquer-journal.js  (ecrit pilotes/journal.js, sorties/fabriquer-journal.txt) */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const {charger}=require(path.join(RACINE,'ml','bot','piloter'));
const SRC=path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','pilotes','temoin.js');
const T=fs.readFileSync(SRC,'utf8');
const JOURNAL=fs.readFileSync(path.join(__dirname,'journal-ajout.txt'),'utf8');
const REMPL=[
  ["  const regarde=permis&&(sortir||tourneLoin>R.raccVirage||offre||!!m.sortie);\n",
   "  const regarde=permis&&(sortir||tourneLoin>R.raccVirage||offre||!!m.sortie);\n  journalSol(v,m,couloir,permis,regarde,tourneLoin,sortir,offre,kGain);   /* (etude figures-et-raccourcis) le carnet */\n"],
  ["  decide:function(vue,m){DECL=null;","  decide:function(vue,m){DECL=null;journalAvant(vue,m);"],
  ["    if(DECL)o.declic=DECL;   /* (genes v4)","    journalApres(vue,m,o);if(DECL)o.declic=DECL;   /* (genes v4)"],
  ["\nmodule.exports={\n","\n"+JOURNAL+"\nmodule.exports={\n"]];
let txt=T;const L=['source : '+path.relative(RACINE,SRC)];let faute=0;
for(const [a,b] of REMPL){const n=txt.split(a).length-1;if(n!==1){L.push('ECHEC : '+JSON.stringify(a.slice(0,60))+' apparait '+n+' fois');faute++;continue;}txt=txt.replace(a,()=>b);}
if(!/function tourne\(/.test(T)){L.push('ECHEC : tourne() introuvable');faute++;}
const profilDe=s=>{const m=s.match(/const PROFIL=[\s\S]*?;\n/);return m?m[0]:null;};
const ref=charger('temoin.js',{source:T}).profil,lu=charger('journal.js',{source:txt}).profil;
const memeObjet=JSON.stringify(lu)===JSON.stringify(ref),memeTexte=profilDe(txt)!=null&&profilDe(txt)===profilDe(T);if(!memeObjet||!memeTexte)faute++;
const a=T.split('\n'),b=txt.split('\n');
L.push('profil de la main lu par piloter.charger : '+(memeObjet?'IDENTIQUE':'DIFFERENT')+' a celui du temoin ; texte du PROFIL '+(memeTexte?'identique':'DIFFERENT'),
  'lignes du temoin absentes du journal : '+a.filter(x=>!b.includes(x)).length+' (les deux lignes de decide, recopiees avec un appel en plus)','lignes neuves : '+b.filter(x=>!a.includes(x)).length);
fs.writeFileSync(path.join(__dirname,'pilotes','journal.js'),txt);
L.push('RESULTAT : '+(faute?faute+' ECHEC(S)':'pilotes/journal.js ecrit'));
fs.writeFileSync(path.join(__dirname,'sorties','fabriquer-journal.txt'),L.join('\n')+'\n');console.log(L.join('\n'));process.exit(faute?1:0);
