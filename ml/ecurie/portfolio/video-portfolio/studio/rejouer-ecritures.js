#!/usr/bin/env node
/* ===== LA COURSE SANS ECRAN D'UNE EPREUVE A PALIER IMPOSE (6/12/2026, studio de la video portfolio : la mine de ch5, la grotte de ch6) =====
   Comme ml/labo/rejouer.js --serie (la reference du controle du studio), pour un rejeu qui porte des ECRITURES (casting, mine-enregistre.js) :
     ecritures.carteTenue  -> juste apres le depart (avant __JR.debut), dbgBancCarte(carteTenue, meteo de la 1re map)
     ecritures.apresImage  -> pour chaque [i, t] : apres l'image i (J.image puis l'enregistreur), window.dbgTremble({tier: t}) ;
                              [i, 'pieces', n] : coinsGot = n
   La boucle est celle de rejouer() (ml/bot/piloter.js), recopiee, avec ces ecritures aux endroits de mine-rejouer.js (casting). Rien ne s'ecrit
   dans ml/. Exacte = la meme empreinte et le meme nombre d'images que le rejeu.
   usage : node rejouer-ecritures.js <rejeu.json> --serie <serie.json>     (sortie : le meme format que rejouer.js --serie) */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ML=path.resolve(__dirname,'..','..','..','..');
const L=require(path.join(ML,'labo','labo'));
const {ouvrir,HASARD_CODE,sauvegardeDe,normaliserGarage}=require(path.join(ML,'bot','piloter'));
const Y=require(path.join(ML,'bot','yeux'));
const {HUMAIN,TOUCHE,REPRISE}=require(path.join(ML,'bot','doigts'));
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const fichier=A[0];if(!fichier||!fs.existsSync(fichier)){console.log('usage : node rejouer-ecritures.js <rejeu.json> --serie <serie.json>');process.exit(1);}
const R=JSON.parse(fs.readFileSync(fichier,'utf8')),E=R.ecritures||{apresImage:[]},MAIN=require('./main-du-rejeu').poserMain(HUMAIN,R),jeu=L.versionJeu(),sim=L.simulateurDe(R.jeu);
const parImage=new Map();for(const e of (E.apresImage||[])){if(!parImage.has(e[0]))parImage.set(e[0],[]);parImage.get(e[0]).push(e);}
const touches=L.decoderTouches(R.touches),t0=Date.now();
const r=L.ensilence(()=>{
  const J=ouvrir({regime:R.jeu&&R.jeu.regime,simulateur:sim});
  const N=Math.round((R.tmax||480)*60),JR=J.g.sandbox.__JR,h=crypto.createHash('sha1'),serie=[];
  const SAUV=sauvegardeDe(R.garage?normaliserGarage({figures:R.garage}):null);
  J.lancer(R.graine,Object.assign(R.carte?{carte:R.carte,meteo:R.meteo}:{},SAUV?{sauvegarde:SAUV}:{}));
  if(E.carteTenue)J.ev('(function(){const c=(LVL&&LVL.cur)||{};return dbgBancCarte('+JSON.stringify(E.carteTenue)+',c.meteo||null);})()');
  J.ev('__JR.debut()');
  let fr=0,k=0,vue=null,RC=null;const hasard=[],appels=[],etat=J.ev('Math.random.__etat');
  J.ev(HASARD_CODE);const HAS=J.g.sandbox.__HAS;HAS.mode='note';
  while(fr<N){
    if(RC&&RC.etat==='pub'&&Y.modeDe(J)!=='boom'){J.ev('__JR.debut()');RC=null;}
    hasard.push(etat());HAS.cur=[];HAS.prof=0;
    if(fr%HUMAIN.decision===0){
      vue=Y.voir(J,{radar:false});
      h.update(vue.mode+'|'+(vue.s||0)+'|'+(vue.lat||0)+'|'+(vue.vitesse||0)+'|'+vue.nitro+'|'+vue.argent+';');
      serie.push([fr,vue.mode,vue.s||0,vue.lat||0,vue.vitesse||0,vue.nitro,vue.argent]);
      if(vue.fini){
        if(!RC){let c=false;for(let j=k;j<touches.length;j++)if(touches[j][1]==='C'){c=true;break;}
          if(!c)break;J.ev('__JR.fin()');RC={etat:'attend',image:-1};}
        else if(RC.etat==='abandon'||(RC.etat==='pub'&&fr-RC.image>REPRISE.REPRISE_MAX))break;}
    }
    while(k<touches.length&&touches[k][0]<=fr){if(touches[k][0]===fr){const t=touches[k];
        if(t[1]==='C'){if(t[2]){J.ev('chanceJoue()');if(RC){RC.etat='pub';RC.image=fr;}}else if(RC){RC.etat='abandon';RC.image=fr;}}
        else J.touche(TOUCHE[t[1]],!!t[2]);}
      k++;}
    J.image();JR.image();
    for(const e of parImage.get(fr)||[]){if(e[1]==='pieces')J.ev('coinsGot='+(e[2]|0));else J.ev('window.dbgTremble({tier:'+(e[1]|0)+'})');}
    fr++;
    appels.push(HAS.cur);
  }
  HAS.mode=null;J.lacher();
  return {images:fr,empreinte:h.digest('hex').slice(0,12),serie:serie,hasard:{images:hasard,noms:HAS.noms,appels:appels}};
});
if(opt('serie',null))L.ecrireAtomique(opt('serie'),JSON.stringify({rejeu:path.basename(fichier),jeu:jeu,regime:(R.jeu&&R.jeu.regime)||'max',simulateur:sim,ecritures:true,serie:r.serie,hasard:r.hasard}));
const exact=r.empreinte===R.empreinte&&r.images===R.images;
console.log(JSON.stringify({fichier:path.basename(fichier),exact:exact,ecritures:(E.apresImage||[]).length+(E.carteTenue?' + carte '+E.carteTenue:''),empreinte:[R.empreinte,r.empreinte],images:[R.images,r.images],ms:Date.now()-t0}));
process.exit(exact?0:1);
