#!/usr/bin/env node
/* ===== LES PILOTES TRACES (30/11/2026, agent de la session principale) : plus de notes, sans changer un ordre =====
   Recopie un pilote de figures-et-raccourcis/pilotes/ (lu, jamais modifie) et ajoute des notes (le compteur « tic » du pilote) :
     · V|E|… et V|R|… : la note d'engagement garde ses 8 champs, suivis de ce que le rayon retenu dit en plus : l'abscisse de la pose (s),
       l'ecart a l'axe a la pose (lat), l'angle d'arrivee (axe), l'air qui reste a la pose (air), la distance volee (d) ;
     · P|t0|tVol|facon|issue|t|issueVR|tVR|air|figure|lat|haut : a CHAQUE vue en vol d'un vol voulu (engage a t0), ce que dit le radar de la
       facon tenue (issue, duree restante t), celui de « vers la route », l'air qui reste, une figure en cours, l'ecart a l'axe et la hauteur ;
       sur une mort annoncee (choc), la cause est ajoutee a l'issue (choc:roche).
       Le pilote garde l'instant de son engagement dans m.t0v (un champ neuf, lu par cette note seule).
   Deux pilotes :
     · voltige-3-trace  = voltige-3 + les notes (question 1). PREUVE : la meme course que voltige-3 (q1-trace.js compare les empreintes) ;
     · racc-interdites  = le temoin suivi (suivi-temoin) + les notes + UN changement : raccCartes {} (le droit de couper dans la grotte, la jade
       et le canyon ; question 2). Ce n'est pas un candidat : une mesure.
   usage (racine du depot) : node ml/ecurie/etude/vols-annonces/fabriquer-trace.js   (ecrit pilotes/*.js, sorties/fabriquer-trace.txt) */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const {charger}=require(path.join(RACINE,'ml','bot','piloter'));
const FR=path.join(RACINE,'ml','ecurie','etude','figures-et-raccourcis','pilotes');
const combien=(t,a)=>t.split(a).length-1,L=[];let faute=0;
function remplacer(t,a,b,nom){if(combien(t,a)!==1){L.push('ECHEC '+nom+' : '+JSON.stringify(a.slice(0,50))+' apparait '+combien(t,a)+' fois');faute++;return t;}return t.replace(a,()=>b);}
const EN_PLUS="+'|'+X9.rs+'|'+X9.rl+'|'+X9.rx+'|'+X9.rair+'|'+X9.rd";
function tracer(src,nom,voltige){let t=src;
  /* le rayon retenu pour un raccourci (la derniere forme de « mieux », celle des poses) */
  t=remplacer(t,"if(!mieux||s>mieux.s)mieux={s:s,cote:","if(!mieux||s>mieux.s)mieux={rs:r.s,rl:r.lat,rx:r.axe,rair:r.air,rd:r.d,s:s,cote:",nom);
  t=remplacer(t,"+'|'+rc.facon+'|'+v.carte);","+'|'+rc.facon+'|'+v.carte"+EN_PLUS.replace(/X9/g,'rc')+");",nom);
  if(voltige){
    t=remplacer(t,"if(!b||s>b.s)b={vol:t,s:s,","if(!b||s>b.s)b={rs:r.s,rl:r.lat,rx:r.axe,rair:r.air,rd:r.d,vol:t,s:s,",nom);
    t=remplacer(t,"+'|'+b.facon+'|'+v.carte);","+'|'+b.facon+'|'+v.carte"+EN_PLUS.replace(/X9/g,'b')+");",nom);}
  t=remplacer(t,"tic('D|'+v.t.toFixed(2)","m.t0v=m.sortie?(+m.sortie.t0).toFixed(2):null;tic('D|'+v.t.toFixed(2)",nom);
  t=remplacer(t,"m.mal=sauve(mien)?0:(m.mal|0)+1;","m.mal=sauve(mien)?0:(m.mal|0)+1;"+
    "try{if(m.t0v!=null){const rv9=Y.find(x=>x&&x.m==='versRoute'),is9=r=>r.issue+(r.cause?':'+r.cause:'');tic('P|'+m.t0v+'|'+(+f.t||0).toFixed(2)+'|'+m.facon+'|'+(mien?is9(mien)+'|'+mien.t:'-|')+'|'+(rv9?is9(rv9)+'|'+rv9.t:'-|')+'|'+(f.air&&f.air.reste!=null?f.air.reste:'')+'|'+(f.figure?(f.figure.enCours|0):0)+'|'+(f.proche?(+f.proche.lat).toFixed(1)+'|'+(+f.proche.haut).toFixed(1):'|'));}}catch(e9){}   /* (vols-annonces) la trace du vol voulu */",nom);
  return t;}
const V3=fs.readFileSync(path.join(FR,'voltige-3.js'),'utf8'),TM=fs.readFileSync(path.join(FR,'suivi-temoin.js'),'utf8');
let racc=tracer(TM,'racc-interdites',false);
racc=remplacer(racc,"raccCartes:{jade:0,grotte:0,canyon:0}","raccCartes:{}",'racc-interdites');
for(const [n,txt,srcNom,src] of [['voltige-3-trace',tracer(V3,'voltige-3-trace',true),'voltige-3',V3],['racc-interdites',racc,'suivi-temoin',TM]]){
  fs.writeFileSync(path.join(__dirname,'pilotes',n+'.js'),txt);
  const p0=charger(srcNom+'.js',{source:src}),p=charger(n+'.js',{source:txt}),meme=JSON.stringify(p.profil)===JSON.stringify(p0.profil);if(!meme)faute++;
  const a=src.split('\n'),b=txt.split('\n');
  L.push('== '+n+' (depuis '+srcNom+') : '+b.length+' lignes ; lignes changees '+a.filter((x,i)=>x!==b[i]).length+' ; profil de la main '+(meme?'IDENTIQUE':'DIFFERENT')+' ('+p.profilSha+')');}
L.push('RESULTAT : '+(faute?faute+' ECHEC(S)':'deux pilotes ecrits'));
fs.writeFileSync(path.join(__dirname,'sorties','fabriquer-trace.txt'),L.join('\n')+'\n');console.log(L.join('\n'));process.exit(faute?1:0);
