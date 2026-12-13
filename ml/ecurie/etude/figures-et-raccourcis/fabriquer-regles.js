#!/usr/bin/env node
/* ===== LES DEUX PILOTES DE LA QUESTION 3 : LE TEMOIN PLUS UNE REGLE (30/11/2026, etude « figures et raccourcis ») =====
   ennui : sur une route calme (pas de virage au sens de raccVirage, pas de troncon offert), le bot sort expres pour voler et faire ses figures
           (l'idee (a) de Sacha). flow : quand la barre de flow baisse au sol (niveau 0 a 2, nitro eteinte), il sort de meme, virage ou non
           (l'idee (b)). Le bloc commun est regle-ajout.txt ; il se colle juste avant le dernier « return » de auSol, apres le raccourci du
           temoin (qui garde la priorite). Une ligne en tete de auSol note l'heure de la derniere pose et le flow de la decision d'avant.
   Le texte du temoin est lu, jamais ecrit ; chaque ancre doit apparaitre une seule fois, sinon echec.
   PREUVE : le profil de la main lu par piloter.charger est le meme objet que celui du temoin ; le texte du PROFIL est identique.
   usage (racine du depot) : node ml/ecurie/etude/figures-et-raccourcis/fabriquer-regles.js  (ecrit pilotes/ennui.js, pilotes/flow.js, sorties/fabriquer-regles.txt) */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const {charger}=require(path.join(RACINE,'ml','bot','piloter'));
const SRC=path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','pilotes','temoin.js');
const T=fs.readFileSync(SRC,'utf8'),BLOC=fs.readFileSync(path.join(__dirname,'regle-ajout.txt'),'utf8');
const FIN="  return regarde?{ligne:ligne,nitro:m.nitro,regarder:'sorties'}:{ligne:ligne,nitro:m.nitro};\n";
const DEBUT="function auSol(v,m){\n";
const TETE=DEBUT+"  if(m.eSol==null||v.t-m.eSol>.25)m.ePose=v.t;m.eSol=v.t;m.eFp=m.eF;m.eF=+v.flow||0;   /* (etude figures-et-raccourcis) la derniere pose ; le flow d'avant */\n";
const PILOTES={
  ennui:{TITRE:"L'ENNUI",CITATION:"ca manque de bot qui aurait l'air de s'enuyer quand la route est normal et qui du coup se mettrai a sortir expres de la route pour faire des figure",
    REGLE:"sur une route sans difficulte (le temoin n'y regarde pas les sorties : ni virage, ni troncon offert), le bot sort expres, vole et revient se poser.",
    CONDITION:"!(tourneLoin>R.raccVirage)&&!offre",TMIN:"2.6"},
  flow:{TITRE:"TENIR LE FLOW",CITATION:"on pourrait aussi mettre comme objectif de garder remplie la barre de flow",
    REGLE:"quand la barre de flow baisse au sol (niveau 0 a 2, nitro eteinte : elle fuit ou brule), le bot sort expres pour un vol a figure, le geste qui la remplit le plus, virage ou non.",
    CONDITION:"(v.flowNiveau|0)<3&&m.eFp!=null&&m.eF<m.eFp-.001&&!v.nitroOn",TMIN:"2.6"}};
const profilDe=s=>{const m=s.match(/const PROFIL=[\s\S]*?;\n/);return m?m[0]:null;};
const ref=charger('temoin.js',{source:T}).profil;
const L=['source : '+path.relative(RACINE,SRC)];let faute=0;
for(const a of [FIN,DEBUT]){const n=T.split(a).length-1;if(n!==1){L.push('ECHEC : '+JSON.stringify(a.slice(0,50))+' apparait '+n+' fois');faute++;}}
for(const nom in PILOTES){const P=PILOTES[nom];
  let bloc=BLOC.replace('ENNUI_MODE','true');for(const k in P)bloc=bloc.split('@@'+k+'@@').join(P[k]);
  if(/@@/.test(bloc)){L.push('ECHEC : trou non rempli dans '+nom);faute++;}
  const txt=T.replace(DEBUT,()=>TETE).replace(FIN,()=>bloc+FIN);
  fs.writeFileSync(path.join(__dirname,'pilotes',nom+'.js'),txt);
  const C=charger(nom+'.js',{source:txt}),lu=C.profil,memeObjet=JSON.stringify(lu)===JSON.stringify(ref),memeTexte=profilDe(txt)!=null&&profilDe(txt)===profilDe(T);
  if(!memeObjet||!memeTexte)faute++;
  const a=T.split('\n'),b=txt.split('\n');
  L.push('== '+nom+' : profil de la main lu par piloter.charger '+(memeObjet?'IDENTIQUE':'DIFFERENT')+' a celui du temoin ; texte du PROFIL '+(memeTexte?'identique':'DIFFERENT')+
    ' ; empreinte du profil '+C.profilSha+' (temoin : '+charger('temoin.js',{source:T}).profilSha+')',
    '   lignes du temoin absentes : '+a.filter(x=>!b.includes(x)).length+' ; lignes neuves : '+b.filter(x=>!a.includes(x)).length);}
L.push('RESULTAT : '+(faute?faute+' ECHEC(S)':'deux pilotes ecrits ; la main est celle du temoin'));
fs.writeFileSync(path.join(__dirname,'sorties','fabriquer-regles.txt'),L.join('\n')+'\n');console.log(L.join('\n'));process.exit(faute?1:0);
