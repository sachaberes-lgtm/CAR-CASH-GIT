#!/usr/bin/env node
/* ===== LA NOTE « SPECTACLE » ESSAYEE SUR DES PILOTES CONNUS (30/11/2026, session principale) =====
   Avant d'envoyer la nouvelle note au Ryzen : que classe-t-elle devant, parmi les pilotes deja joues ici sur les memes graines ?
   Les courses de la selection du Ryzen ne sont pas dans le depot ; on prend donc les courses naturelles du Xeon et on les met au format
   des lignes de la selection ({id, graine, palier, survie_s, mesures}), avec ressemblance.mesuresPartie, la fonction que le Ryzen emploie.
   Deux notes cote a cote, par ml/evolution/note.js : celle d'avant (poidsEcart 4, pas de spectacle) et celle du depot.
   Deux lots : (1) les barreaux de l'echelle, graines i = 0 a 47 ; (2) le bot qui sort expres (voltige-3) contre le temoin, i = 48 a 191.
   usage (racine du depot) : node ml/ecurie/etude/note-spectacle/classement.js      ecrit sorties/classement.txt */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const RACINE=process.cwd(),N=require(path.join(RACINE,'ml','evolution','note.js')),R=require(path.join(RACINE,'ml','bot','ressemblance.js'));
const CFG=JSON.parse(fs.readFileSync(path.join(RACINE,'ml','evolution','config.json'),'utf8'));
const AVANT=JSON.parse(JSON.stringify(CFG));AVANT.note.poidsEcart=4;delete AVANT.note.spectacle;
const REF=N.referenceEpoque();
const ET=path.join('ml','ecurie','etude'),ED=path.join(ET,'echelle-de-bots'),FR=path.join(ET,'figures-et-raccourcis','parties');
function lignes(id,dossier,is){const L=[];for(const i of is){const g=6000000+37*i,f=path.join(RACINE,dossier,g+'.json.gz');if(!fs.existsSync(f))continue;
  const d=JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString('utf8'));let m=null;try{m=R.mesuresPartie(d.partie)||null;}catch(e){}
  L.push({id,graine:g,palier:d.resultat.palier,survie_s:d.resultat.survie_s,mesuree:true,usage:'entrainement',mesures:m});}return L;}
const plage=(a,b)=>{const r=[];for(let i=a;i<b;i++)r.push(i);return r;};
const f2=x=>x==null?'  -  ':(x>=0?' ':'')+x.toFixed(2);
const S=[];const dire=s=>{S.push(s);console.log(s);};
function tableau(titre,groupes){
  const L=[].concat(...groupes),ids=[...new Set(L.map(l=>l.id))];
  const a=N.noter(L,{REF,cfg:AVANT,ids}),n=N.noter(L,{REF,cfg:CFG,ids});
  dire('== '+titre);
  dire('   pilote              courses  palier(â)  figures/min  raccourcis/min  ecart E   NOTE D\'AVANT (rang)   NOTE SPECTACLE (rang)');
  const ra=ids.slice().sort((x,y)=>a.par[y].F-a.par[x].F),rn=ids.slice().sort((x,y)=>n.par[y].F-n.par[x].F);
  for(const id of rn){const x=n.par[id],y=a.par[id];
    dire('   '+id.padEnd(20)+String(x.n).padStart(6)+'   '+f2(x.ahat)+'      '+f2(x.figures)+'        '+f2(x.raccourcis)+'        '+f2(x.E)+'    '+f2(y.F)+' ± '+y.se_F.toFixed(2)+' ('+(ra.indexOf(id)+1)+')       '+f2(x.F)+' ± '+x.se_F.toFixed(2)+' ('+(rn.indexOf(id)+1)+')');}
  return {a,n};}
tableau('LES BARREAUX DE L\'ECHELLE, 48 graines (i = 0 a 47)',[
  lignes('main-lente',path.join(ED,'handicap-essai','parties','main-lente'),plage(0,48)),
  lignes('temoin',path.join(ED,'handicap-essai','parties','temoin'),plage(0,48)),
  lignes('champion-ryzen',path.join('ml','ecurie','echelle','parties','champion-ryzen'),plage(0,48)),
  lignes('sans-coups',path.join(ED,'main-decomposee','parties','sans-coups'),plage(0,48))]);
dire('');
const T=lignes('temoin',path.join(FR,'suivi-temoin'),plage(48,192)),V=lignes('voltige-3',path.join(FR,'voltige-3'),plage(48,192));
tableau('LE BOT QUI SORT EXPRES (voltige-3) CONTRE LE TEMOIN, 144 graines (i = 48 a 191)',[T,V]);
dire('');
for(const [nom,cfg] of [['note d\'avant',AVANT],['note spectacle',CFG]]){const c=N.comparer(V,T,{REF,cfg,tirages:400});
  dire('   le sacre de voltige-3 contre le temoin, '+nom+' : dF '+f2(c.dF)+' ± '+c.se_dF.toFixed(2)+' · dPalier '+f2(c.dPalier)+' ± '+c.se_dPalier.toFixed(2)+(c.dS!=null?' · dS '+f2(c.dS):'')+
    ' · criteres a '+c.criteres.a+', b '+c.criteres.b+', c '+c.criteres.c+' -> '+(c.sacre?'SACRE':'pas sacre'));}
fs.mkdirSync(path.join(__dirname,'sorties'),{recursive:true});fs.writeFileSync(path.join(__dirname,'sorties','classement.txt'),S.join('\n')+'\n');
