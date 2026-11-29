#!/usr/bin/env node
/* ===== LES DEUX PILOTES DE LA QUESTION 2 : LE TEMOIN, PLUS UNE REGLE DU CERVEAU (29/11/2026, etude « le delai de la main ») =====
   LA REGLE (une seule, a deux forces) : « viser depuis la place ou sera la caisse ». Au sol, le cerveau du temoin envoie a la main une ligne
   (l'ecart a l'axe vise). La main la suit avec un etat du jeu vieux de 0,15 s et un ordre qui part 0,2 s apres la decision : pendant ce temps,
   la caisse continue de glisser de cote (vitesse x sinus du cap). La regle retire de la ligne envoyee ce glissement prevu sur TAU secondes :
     ligne envoyee = ligne du temoin - vitesse x sin(cap) x TAU ; la correction ne peut pas pousser la ligne au-dela de la bande permise
     (max) du temoin, sauf si la ligne du temoin y etait deja.
   C'est ce que la question 1 designe (sorties/resume.txt) : Sacha roule deux fois moins en travers, son volant part plus tot et revient plus
   souvent en sens inverse (des contre-coups qui arretent la glisse). La main n'est pas touchee : meme profil, memes delais, memes coups.
   TAU = 0,2 s (pilote prevoit-20) et 0,4 s (prevoit-40).
   Le texte du temoin (../echelle-de-bots/handicap-essai/pilotes/temoin.js, identique octet pour octet a c0025 du banc, 6d76492dc893.js) est
   lu, jamais ecrit ; la seule ligne remplacee est « const ligne=v.lat+.9*vit*cl(... ,-.4,.4); » (une seule occurrence, sinon echec).
   PREUVE : le profil de la main, lu par piloter.charger (sans jeu), est le meme objet que celui du temoin ; le texte du PROFIL est identique ;
   les lignes qui different sont listees. usage : node fabriquer.js   (ecrit pilotes/*.js et sorties/fabriquer.txt ; code 1 si echec) */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const {charger}=require(path.join(RACINE,'ml','bot','piloter'));
const SRC=path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','pilotes','temoin.js');
const T=fs.readFileSync(SRC,'utf8');
const VIEUX="  const ligne=v.lat+.9*vit*cl(zActif?capVoulu+capZ:capVoulu,-.4,.4);\n";
const neuf=tau=>"  const ligne0=v.lat+.9*vit*cl(zActif?capVoulu+capZ:capVoulu,-.4,.4);\n"+
"  /* ===== LA MAIN QUI SE SAIT LENTE (29/11/2026, etude « le delai de la main » : « comment Sacha compense le delai de sa main ») =====\n"+
"     La main suit la ligne avec un etat vieux de 0,15 s et un ordre parti 0,2 s apres la decision : on retire de la ligne le glissement de cote\n"+
"     prevu pendant "+tau+" s (vitesse x sin du cap), comme un joueur qui vise depuis la place ou sera la caisse. La main ne change pas. */\n"+
"  let ligne=ligne0-vit*Math.sin(cl(+v.cap||0,-1,1))*"+tau+";   /* la regle ne pousse jamais la ligne au-dela de la bande permise plus que le temoin */\n"+
"  if(ligne>max&&ligne>ligne0)ligne=Math.max(max,ligne0);else if(ligne<-max&&ligne<ligne0)ligne=Math.min(-max,ligne0);\n";
const L=['source : '+path.relative(RACINE,SRC)+' ('+T.length+' octets)'];let faute=0;
const n=T.split(VIEUX).length-1;if(n!==1){console.error('la ligne a remplacer apparait '+n+' fois');process.exit(1);}
const profilDe=txt=>{const m=txt.match(/const PROFIL=[\s\S]*?;\n/);return m?m[0]:null;};
const ref=charger('temoin.js',{source:T}).profil;
for(const [nom,tau] of [['prevoit-20',.2],['prevoit-40',.4]]){
  const txt=T.replace(VIEUX,neuf(tau));fs.writeFileSync(path.join(__dirname,'pilotes',nom+'.js'),txt);
  const lu=charger(nom+'.js',{source:txt}).profil,memeObjet=JSON.stringify(lu)===JSON.stringify(ref),memeTexte=profilDe(txt)!=null&&profilDe(txt)===profilDe(T);
  const a=T.split('\n'),b=txt.split('\n'),diff=b.filter(x=>!a.includes(x));
  if(!memeObjet||!memeTexte)faute++;
  L.push('','== '+nom+' (TAU = '+tau+' s) : profil de la main lu par piloter.charger '+(memeObjet?'IDENTIQUE':'DIFFERENT')+' a celui du temoin ; texte du PROFIL '+(memeTexte?'identique':'DIFFERENT'),
    '   lignes du temoin absentes : '+a.filter(x=>!b.includes(x)).length+' ('+JSON.stringify(VIEUX.trim())+')','   lignes neuves : '+diff.length);
  for(const x of diff)L.push('   + '+x.trim().slice(0,170));}
L.push('','profil de la main du temoin (piloter.charger) : '+JSON.stringify(ref).slice(0,600));
L.push('','RESULTAT : '+(faute?faute+' ECHEC(S)':'deux pilotes ecrits ; la main est celle du temoin'));
fs.writeFileSync(path.join(__dirname,'sorties','fabriquer.txt'),L.join('\n')+'\n');console.log(L.join('\n'));process.exit(faute?1:0);
