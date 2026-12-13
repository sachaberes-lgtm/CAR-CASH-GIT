#!/usr/bin/env node
/* ===== LE SUIVI DES VOLS VOULUS (30/11/2026, session principale) : ce que le bot annonce quand il s'engage, pour le comparer a ce qui arrive =====
   L'etude de l'agent dit : « on ne sait pas relier un engagement du bot au vol qui suit dans une partie enregistree ». Ce fabricant ajoute a un
   pilote trois notes (par le compteur « tic » que le temoin a deja) sans changer aucun de ses ordres :
     V|R|t0|attente|vol|gain|facon|carte   le cerveau s'engage dans un RACCOURCI a l'instant t0 : il annonce « vol » secondes de vol et « gain » metres ;
     V|E|t0|attente|vol|gain|facon|carte   de meme pour une sortie voulue de la regle « ennui » ou « flow » ;
     D|t|1|t0  ou  D|t|0|                  premiere decision en vol a l'instant t : vol voulu (engage a t0) ou subi.
   Chaque note porte son instant : elle n'apparait qu'une fois dans les declenchements du resultat. suivi-analyse.js relie ensuite chaque
   engagement au vol de la partie (ml/bot/voltige.js) : sa duree vraie, son gain vrai, pose ou mort.
   PREUVE a faire par le lanceur : un pilote suivi rend LA MEME COURSE que son original (memes empreintes du jeu et des touches).
   usage (racine du depot) : node ml/ecurie/etude/figures-et-raccourcis/fabriquer-suivi.js   (ecrit pilotes/suivi-temoin.js, suivi-ennui.js, suivi-flow.js) */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const {charger}=require(path.join(RACINE,'ml','bot','piloter'));
const SOURCES={temoin:path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','pilotes','temoin.js'),
  ennui:path.join(__dirname,'pilotes','ennui.js'),flow:path.join(__dirname,'pilotes','flow.js')};
const A="attente:rc.attente,t0:v.t};m.nRacc=(m.nRacc|0)+1;";
const A2=A+"tic('V|R|'+v.t.toFixed(2)+'|'+(+rc.attente||0).toFixed(2)+'|'+(+rc.vol||0).toFixed(2)+'|'+Math.round(+rc.gain||0)+'|'+rc.facon+'|'+v.carte);";
const B="if(!b||s>b.s)b={s:s,",B2="if(!b||s>b.s)b={vol:t,s:s,";
const C="m.nRacc=(m.nRacc|0)+1;m.nEnnui=(m.nEnnui|0)+1;";
const C2=C+"tic('V|E|'+v.t.toFixed(2)+'|'+(+b.attente||0).toFixed(2)+'|'+(+b.vol||0).toFixed(2)+'|'+Math.round(+b.gain||0)+'|'+b.facon+'|'+v.carte);";
const D="m.tFacon=v.t;m.voulu=!!m.sortie;";
const D2=D+"tic('D|'+v.t.toFixed(2)+'|'+(m.sortie?'1|'+(+m.sortie.t0).toFixed(2):'0|'));";
const combien=(t,a)=>t.split(a).length-1,L=[];let faute=0;
for(const nom in SOURCES){const T=fs.readFileSync(SOURCES[nom],'utf8'),regle=nom!=='temoin';
  const attendu=[[A,1],[D,1],[B,regle?1:0],[C,regle?1:0]];
  for(const [a,n] of attendu)if(combien(T,a)!==n){L.push('ECHEC '+nom+' : '+JSON.stringify(a.slice(0,40))+' apparait '+combien(T,a)+' fois, attendu '+n);faute++;}
  let txt=T.replace(A,()=>A2).replace(D,()=>D2);if(regle)txt=txt.replace(B,()=>B2).replace(C,()=>C2);
  fs.writeFileSync(path.join(__dirname,'pilotes','suivi-'+nom+'.js'),txt);
  const p0=charger(nom+'.js',{source:T}),p1=charger('suivi-'+nom+'.js',{source:txt}),meme=JSON.stringify(p0.profil)===JSON.stringify(p1.profil);if(!meme)faute++;
  const a=T.split('\n'),b=txt.split('\n');
  L.push('== suivi-'+nom+' : '+a.length+' lignes -> '+b.length+' ; lignes changees '+a.filter((x,i)=>x!==b[i]).length+' ; profil de la main '+(meme?'IDENTIQUE':'DIFFERENT')+' ('+p1.profilSha+')');}
L.push('RESULTAT : '+(faute?faute+' ECHEC(S)':'trois pilotes suivis ecrits'));
fs.writeFileSync(path.join(__dirname,'sorties','fabriquer-suivi.txt'),L.join('\n')+'\n');console.log(L.join('\n'));process.exit(faute?1:0);
