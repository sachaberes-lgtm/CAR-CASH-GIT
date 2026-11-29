#!/usr/bin/env node
/* ===== LA SONDE : REJOUER UNE COURSE DEJA JOUEE ET GARDER CE QUE LE PILOTE VOYAIT (29/11/2026, etude « murs des maps fermees ») =====
   Rejoue une course de l'essai du handicap (meme texte de pilote, meme graine, meme recette que ../echelle-de-bots/handicap-essai/course.js :
   allege, envelopper, optionsCourse) en enveloppant decide() d'une couche qui NE FAIT QUE LIRE : a chaque decision, un resume de la vue et de
   l'ordre est copie (rien n'est ecrit dans la vue ni dans l'ordre). A la fin, l'enregistrement rejoue est compare a celui garde (echantillons
   et evenements, au caractere pres) : c'est le controle « une course se rejoue a l'identique ».
   usage : node sonde.js --pilote temoin --graine 6000962 [--brut 1 (imprime une vue au sol et une en vol, entieres)]
   sortie : sorties/sondes/<pilote>-<graine>.json.gz  {verif, decisions:[...]} et une ligne sur stdout. UNE COURSE A LA FOIS. */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const ecrire=process.stdout.write.bind(process.stdout);
const versErr=function(){process.stderr.write(Array.prototype.map.call(arguments,String).join(' ')+'\n');};
console.log=versErr;console.info=versErr;console.warn=versErr;
const C9=require('./commun'),RACINE=C9.RACINE,EVO=path.join(RACINE,'ml','evolution');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const PIL=opt('pilote','temoin'),GRAINE=+opt('graine',NaN),BRUT=!!opt('brut',null);
const HE=path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai');
const TABLE=JSON.parse(fs.readFileSync(path.join(HE,'variantes.json'),'utf8')),V=TABLE.variantes.find(v=>v.nom===PIL);
const Gn=require(path.join(EVO,'genome')),texte=fs.readFileSync(path.join(HE,V.fichier),'utf8');
if(Gn.shaPilote(texte)!==V.shaPilote){versErr('REFUS : empreinte du pilote');process.exit(2);}
const garde=C9.lire(path.join(C9.PARTIES,PIL,GRAINE+'.json.gz'));
const {envelopper,resultatCompact,optionsCourse}=require(path.join(EVO,'enfant'));
const {ouvrir,charger,course}=require(path.join(RACINE,'ml','bot','piloter'));
const J=ouvrir({regime:'allege'});const C=charger('evolution.js',{source:texte});const compte=envelopper(C);
const n2=x=>typeof x==='number'?Math.round(x*100)/100:x;
const pris=(o,ks)=>{if(!o||typeof o!=='object')return o==null?null:o;const r={};for(const k of ks)if(o[k]!==undefined)r[k]=n2(o[k]);return r;};
const D=[];let brutSol=!BRUT,brutVol=!BRUT;
const d1=C.decide;
C.decide=function(vue){const ordre=d1.call(C,vue);
  try{if(!brutSol&&!vue.vol&&vue.vitesse>30){brutSol=true;versErr('VUE AU SOL : '+JSON.stringify(vue).slice(0,6000));}
    if(!brutVol&&vue.vol&&vue.vol.t>.3){brutVol=true;versErr('VUE EN VOL : '+JSON.stringify(vue).slice(0,6000));}
    const x={t:n2(vue.t),s:n2(vue.s),carte:vue.carte,lat:n2(vue.lat),cap:n2(vue.cap),v:n2(vue.vitesse),demi:n2(vue.demi),pal:vue.palier&&vue.palier.n,
      vmaxPal:vue.palier&&n2(vue.palier.vmax),nitroOn:vue.nitroOn?1:0,jauge:n2((vue.nitro||0)+(vue.reserve||0)),glisse:vue.glisse?1:0,rebond:vue.rebond?1:0,
      rayonMin:n2(vue.rayonMin),lacetRoute:n2(vue.lacetRoute),lacetMax:n2(vue.lacetMax),
      virage:pris(vue.virage,['d','sens','rayon','angle','vSure','vCorde','marge','braquage']),
      mur:pris(vue.mur,['ici','bord','angle','mortel']),couloir:Array.isArray(vue.couloirs)&&vue.couloirs[0]?pris(vue.couloirs[0],['d0','d1','genre']):null,
      tenue:pris(vue.tenue,['tient','t','cote','mur','mortel']),
      route:Array.isArray(vue.route)?vue.route.slice(0,4).map(r=>n2(r.virage)):null,
      ordre:pris(ordre,['ligne','volant','nitro','manche','regarder','cible','saut','drift','facon'])};
    if(vue.sorties)x.sorties=Object.fromEntries(Object.entries(vue.sorties).map(([k,s])=>[k,s&&typeof s==='object'?{t:n2(s.t),cote:s.cote,issue:s.issue,
      rayons:Array.isArray(s.rayons)?s.rayons.map(r=>r&&[r.m,r.issue,n2(r.t)]):null}:s]));
    if(vue.vol){const w=vue.vol;x.vol={t:n2(w.t),proche:pris(w.proche,['lat','haut','axe','envers']),air:w.air&&n2(w.air.reste),
      radar:w.radar&&Array.isArray(w.radar.rayons)?w.radar.rayons.map(r=>r&&[r.m,r.issue,n2(r.t)]):null};}
    D.push(x);}catch(e){D.push({erreur:String(e)});}
  return ordre;};
const t0=Date.now();
const r=course(J,C,GRAINE,optionsCourse({tmax:+(garde.resultat.tmax||900)}));
const res=resultatCompact(r,J,C,GRAINE,compte);
const memeEch=JSON.stringify(r.partie.ech)===JSON.stringify(garde.partie.ech),memeEv=JSON.stringify(r.partie.ev)===JSON.stringify(garde.partie.ev);
const verif={memeEch,memeEv,pieces:[res.pieces,garde.resultat.pieces],survie:[res.survie_s,garde.resultat.survie_s],msMur:Date.now()-t0};
fs.mkdirSync(path.join(__dirname,'sorties','sondes'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'sorties','sondes',PIL+'-'+GRAINE+'.json.gz'),zlib.gzipSync(JSON.stringify({pilote:PIL,graine:GRAINE,verif,decisions:D})));
ecrire(JSON.stringify({pilote:PIL,graine:GRAINE,verif,decisions:D.length})+'\n');
process.exit(0);
