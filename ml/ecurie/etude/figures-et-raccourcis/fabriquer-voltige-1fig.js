#!/usr/bin/env node
/* ===== « VOLTIGE-3-1FIG » : UNE SEULE FIGURE PAR SORTIE VOULUE DE LA REGLE (30/11/2026, session principale) =====
   Le suivi (sorties/suivi.txt et suivi-temoin-voltige-3-voltige-8-neuves.txt, 162 sorties voulues de la regle volees) : avec 2 figures, le vol
   dure 1,44 s de plus qu'annonce en mediane et 9 vols sur 55 finissent jauge d'air vide ; avec 1 figure, 0,46 s de plus et 3 morts sur 89 ; sans
   figure, 0,29 s et 0 mort sur 18. C'est une observation, pas une preuve : un vol qui s'allonge laisse aussi le temps d'une seconde figure.
   L'ESSAI QUI DEPARTAGE : le pilote voltige-3, a un seul changement pres : dans un vol parti d'une sortie voulue de la regle, UNE figure au plus
   (au lieu de figMax = 2). Les raccourcis et les vols subis gardent leurs figures.
   usage (racine du depot) : node ml/ecurie/etude/figures-et-raccourcis/fabriquer-voltige-1fig.js   (ecrit pilotes/voltige-3-1fig.js) */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const {charger}=require(path.join(RACINE,'ml','bot','piloter'));
const TEMOIN=fs.readFileSync(path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','pilotes','temoin.js'),'utf8');
const SRC=fs.readFileSync(path.join(__dirname,'pilotes','voltige-3.js'),'utf8');
const combien=(t,a)=>t.split(a).length-1,L=[];let faute=0,t=SRC;
function remplacer(a,b){if(combien(t,a)!==1){L.push('ECHEC : '+JSON.stringify(a.slice(0,50))+' apparait '+combien(t,a)+' fois');faute++;return;}t=t.replace(a,()=>b);}
/* 1. la sortie de la regle se signale ; 2. le vol s'en souvient au decollage ; 3. une figure au plus dans ce vol */
remplacer("gain:b.gain,attente:b.attente,t0:v.t};","gain:b.gain,attente:b.attente,t0:v.t,regle:1};");
remplacer("m.tFacon=v.t;m.voulu=!!m.sortie;","m.tFacon=v.t;m.voulu=!!m.sortie;m.vRegle=!!(m.sortie&&m.sortie.regle);");
remplacer("const nMax=parentOk?R.figMax:R.largeMax;","const nMax=m.vRegle?1:(parentOk?R.figMax:R.largeMax);   /* (30/11) une seule figure dans une sortie voulue de la regle */");
fs.writeFileSync(path.join(__dirname,'pilotes','voltige-3-1fig.js'),t);
const p=charger('voltige-3-1fig.js',{source:t}),meme=JSON.stringify(p.profil)===JSON.stringify(charger('temoin.js',{source:TEMOIN}).profil);if(!meme)faute++;
const a=SRC.split('\n'),b=t.split('\n');
L.push('== voltige-3-1fig : lignes changees contre voltige-3 '+a.filter((x,i)=>x!==b[i]).length+' ; profil de la main '+(meme?'IDENTIQUE':'DIFFERENT')+' a celui du temoin ('+p.profilSha+')');
L.push('RESULTAT : '+(faute?faute+' ECHEC(S)':'pilote ecrit ; la main est celle du temoin'));
fs.writeFileSync(path.join(__dirname,'sorties','fabriquer-voltige-1fig.txt'),L.join('\n')+'\n');console.log(L.join('\n'));process.exit(faute?1:0);
