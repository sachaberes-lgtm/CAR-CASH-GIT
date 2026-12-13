#!/usr/bin/env node
/* ===== LES PILOTES « VOLTIGE » : L'IDEE DE SACHA, EN PLUS FRANC (30/11/2026, session principale) =====
   Sacha : « ca manque de bot qui aurait l'air de s'enuyer quand la route est normal et qui du coup se mettrai a sortir expres de la route pour
   faire des figure ». Les pilotes « ennui » et « flow » de l'agent jouent peu (27 et 35 courses sur 48 identiques au temoin). Le suivi des vols
   voulus (suivi-analyse.js, 48 graines) dit : une sortie voulue de leur regle porte 1,3 figure par vol pose ; elle dure souvent plus qu'annonce
   (39 % des vols : 1 s de plus) ; ses 3 morts sur 45 vols sont toutes des jauges d'air vides, sur des vols ANNONCES a 3,38 s ou plus (0 mort sur
   29 vols annonces a moins de 3,3 s).
   UNE REGLE, DEUX DOSES : la regle de l'agent (regle-ajout.txt, dans pilotes/ennui.js) avec trois changements :
     1. plus de condition de route calme ni de flow : des que les yeux offrent une sortie propre, aux nuages et dans l'espace ;
     2. le vol annonce dure 2,6 a 3,3 s au plus (au lieu de 3,6) : la marge mesuree contre la jauge d'air vide ;
     3. le repos apres une pose : 3 s (voltige-3) ou 8 s (voltige-8).
   Les pilotes naissent SUIVIS (les notes V|E, V|R, D de fabriquer-suivi.js) : une seule serie de courses donne le verdict et le suivi.
   La main ne change pas : le profil lu par piloter.charger est compare a celui du temoin.
   usage (racine du depot) : node ml/ecurie/etude/figures-et-raccourcis/fabriquer-voltige.js   (ecrit pilotes/voltige-3.js, voltige-8.js, sorties/fabriquer-voltige.txt) */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const {charger}=require(path.join(RACINE,'ml','bot','piloter'));
const TEMOIN=fs.readFileSync(path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','pilotes','temoin.js'),'utf8');
const SRC=fs.readFileSync(path.join(__dirname,'pilotes','ennui.js'),'utf8');
const combien=(t,a)=>t.split(a).length-1,L=[];let faute=0;
function remplacer(t,a,b,nom){if(combien(t,a)!==1){L.push('ECHEC '+nom+' : '+JSON.stringify(a.slice(0,50))+' apparait '+combien(t,a)+' fois');faute++;return t;}return t.replace(a,()=>b);}
/* les notes du suivi (les memes que fabriquer-suivi.js) */
const A="attente:rc.attente,t0:v.t};m.nRacc=(m.nRacc|0)+1;";
const A2=A+"tic('V|R|'+v.t.toFixed(2)+'|'+(+rc.attente||0).toFixed(2)+'|'+(+rc.vol||0).toFixed(2)+'|'+Math.round(+rc.gain||0)+'|'+rc.facon+'|'+v.carte);";
const B="if(!b||s>b.s)b={s:s,",B2="if(!b||s>b.s)b={vol:t,s:s,";
const C="m.nRacc=(m.nRacc|0)+1;m.nEnnui=(m.nEnnui|0)+1;";
const C2=C+"tic('V|E|'+v.t.toFixed(2)+'|'+(+b.attente||0).toFixed(2)+'|'+(+b.vol||0).toFixed(2)+'|'+Math.round(+b.gain||0)+'|'+b.facon+'|'+v.carte);";
const D="m.tFacon=v.t;m.voulu=!!m.sortie;";
const D2=D+"tic('D|'+v.t.toFixed(2)+'|'+(m.sortie?'1|'+(+m.sortie.t0).toFixed(2):'0|'));";
const ref=charger('temoin.js',{source:TEMOIN}).profil;
for(const repos of [3,8]){const nom='voltige-'+repos;let t=SRC;
  t=remplacer(t,"&&(!(tourneLoin>R.raccVirage)&&!offre)){","&&(true)){   /* VOLTIGE (30/11, session principale) : plus de condition de route calme */",nom);
  t=remplacer(t,"if(t<2.6||t>R.raccTmax||","if(t<2.6||t>3.3||",nom);
  t=remplacer(t,"&&m.ePose!=null&&v.t-m.ePose>=3&&","&&m.ePose!=null&&v.t-m.ePose>="+repos+"&&",nom);
  t=remplacer(t,A,A2,nom);t=remplacer(t,B,B2,nom);t=remplacer(t,C,C2,nom);t=remplacer(t,D,D2,nom);
  fs.writeFileSync(path.join(__dirname,'pilotes',nom+'.js'),t);
  const p=charger(nom+'.js',{source:t}),meme=JSON.stringify(p.profil)===JSON.stringify(ref);if(!meme)faute++;
  const a=SRC.split('\n'),b=t.split('\n');
  L.push('== '+nom+' : '+b.length+' lignes ('+a.length+' pour ennui) ; lignes changees contre ennui '+a.filter((x,i)=>x!==b[i]).length+' ; profil de la main '+(meme?'IDENTIQUE':'DIFFERENT')+' a celui du temoin ('+p.profilSha+')');}
L.push('RESULTAT : '+(faute?faute+' ECHEC(S)':'deux pilotes ecrits ; la main est celle du temoin'));
fs.writeFileSync(path.join(__dirname,'sorties','fabriquer-voltige.txt'),L.join('\n')+'\n');console.log(L.join('\n'));process.exit(faute?1:0);
