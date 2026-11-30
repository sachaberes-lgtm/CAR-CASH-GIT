#!/usr/bin/env node
/* ===== LES DEUX PILOTES DE LA QUESTION 3 : LE TEMOIN, PLUS « LA MAIN QUI SAIT CE QU'ELLE VIENT DE FAIRE » (30/11/2026, etude « les contre-coups ») =====
   CE QUE LES QUESTIONS 1 ET 2 ONT MONTRE (LISEZ-MOI.md) : chez le temoin, un coup suivi d'un contre-coup glisse PLUS qu'un coup laisse seul, et
   la glisse etait deja la avant le coup : son contre-coup arrive APRES la glissade, en reaction. Chez Sacha, non. Et la main du bot calcule le
   volant voulu sur l'etat du jeu d'il y a 150 ms (doigts.js, consigne() et percu()) : les coups donnes pendant ces 150 ms n'y sont pas encore.
   LA REGLE (une seule, a deux forces) : la COPIE DE L'ORDRE. Le cerveau voit le volant qu'il tient (vue.volant, son propre geste, pas l'etat de
   la route) ; il garde en memoire celui de sa decision precedente (0,1 s plus tot). Le cap que ce volant donnera a la caisse pendant TAU secondes
   (volant moyen x lacet au plein volant x TAU) n'est pas encore dans l'etat que la main lit ; on le retire de la ligne envoyee, comme la main le
   ferait si elle le savait :
     ligne envoyee = ligne du temoin - (0,9 + TAU / 2) x vitesse x lacetMax x volant moyen x TAU,
   bornee comme dans ../delai-de-la-main/fabriquer.js (jamais au-dela de la bande permise plus loin que la ligne du temoin). Aucune donnee plus
   fraiche sur la route n'est utilisee (ni l'ecart a l'axe ni le cap du moment) : seulement ce que fait la main elle-meme.
   TAU = 0,15 s (pilote copie-15 : le retard de vue de la main) et 0,30 s (copie-30 : retard de vue + le repos avant l'autre fleche).
   Le texte du temoin est lu, jamais ecrit ; la seule ligne remplacee est celle de ../delai-de-la-main/fabriquer.js (une seule occurrence, sinon echec).
   PREUVE : le profil de la main lu par piloter.charger est le meme objet que celui du temoin ; le texte du PROFIL est identique.
   usage (depuis ce dossier) : node fabriquer.js   (ecrit pilotes/*.js et sorties/fabriquer.txt ; code 1 si echec) */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const {charger}=require(path.join(RACINE,'ml','bot','piloter'));
const SRC=path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','pilotes','temoin.js');
const T=fs.readFileSync(SRC,'utf8');
const VIEUX="  const ligne=v.lat+.9*vit*cl(zActif?capVoulu+capZ:capVoulu,-.4,.4);\n";
const neuf=tau=>"  const ligne0=v.lat+.9*vit*cl(zActif?capVoulu+capZ:capVoulu,-.4,.4);\n"+
"  /* ===== LA COPIE DE L'ORDRE (30/11/2026, etude « les contre-coups » : « le bot peut-il prevoir l'effet de ses propres coups ») =====\n"+
"     La main lit un etat vieux de 0,15 s : le volant tenu depuis n'y est pas. On retire de la ligne le cap que ce volant (le sien, vu par le\n"+
"     cerveau ; moyenne avec celui de la decision d'avant) donnera en "+tau+" s. La main ne change pas. */\n"+
"  const wIci=cl(+v.volant||0,-1,1),wMoy=(m.cpT!=null&&v.t-m.cpT<.25)?(wIci+m.cpW)/2:wIci;m.cpT=v.t;m.cpW=wIci;\n"+
"  let ligne=ligne0-("+(0.9+tau/2).toFixed(3)+")*vit*lmax*wMoy*"+tau+";   /* la regle ne pousse jamais la ligne au-dela de la bande permise plus que le temoin */\n"+
"  if(ligne>max&&ligne>ligne0)ligne=Math.max(max,ligne0);else if(ligne<-max&&ligne<ligne0)ligne=Math.min(-max,ligne0);\n";
const L=['source : '+path.relative(RACINE,SRC)+' ('+T.length+' octets)'];let faute=0;
const n=T.split(VIEUX).length-1;if(n!==1){console.error('la ligne a remplacer apparait '+n+' fois');process.exit(1);}
if(!/lmax=Math\.max\(\.05,v\.lacetMax\|\|1\)/.test(T)){console.error('lmax introuvable dans le temoin');process.exit(1);}
const profilDe=txt=>{const m=txt.match(/const PROFIL=[\s\S]*?;\n/);return m?m[0]:null;};
const ref=charger('temoin.js',{source:T}).profil;
fs.mkdirSync(path.join(__dirname,'pilotes'),{recursive:true});fs.mkdirSync(path.join(__dirname,'sorties'),{recursive:true});
for(const [nom,tau] of [['copie-15',.15],['copie-30',.3]]){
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
