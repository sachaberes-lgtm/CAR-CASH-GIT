/* (6/12/2026, casting de la video portfolio, chapitre 5 « la mine ») PRECHARGEMENT (node -r) pour l'epreuve « palier impose, grotte tenue »
   (ml/ecurie/etude/entree-de-la-grotte/epreuve-grotte.js, inchangee) : il garde la course comme un REJEU que le studio peut refaire.
   L'epreuve ECRIT dans le jeu : (1) juste apres le depart, dbgBancCarte('grotte', meteo de la 1re map) tient la map a chaque portail ;
   (2) apres certaines images, le palier et les pieces (P.poser / P.tenir, c'est-a-dire window.dbgTremble({tier}) ou coinsGot ramene au seuil
   du palier, qui est exactement ce que fait dbgTremble({tier}) quand le palier est deja le bon). Un rejeu des seules touches ne suffit donc pas.
   Ici, piloter.course est enveloppe (dans CE processus seulement, ml/bot n'est pas touche) : apres chaque image on compare (engTier, coinsGot)
   avant et apres le regard de l'epreuve ; s'ils ont change, l'image et le palier sont notes. A la fin, le rejeu est ecrit dans le labo
   (format cashcar-rejeu-1 + un champ « ecritures » : {carteTenue, apresImage:[[image, tier], ...]}), avec la partie.
   usage : [CASTING_REGIME=max] LABO_DIR=<labo> CASTING_ID=<id> node -r ./ml/ecurie/portfolio/video-portfolio/casting/mine-enregistre.js \
             ml/ecurie/etude/entree-de-la-grotte/epreuve-grotte.js --graine <g> --palier 30 --carte grotte --pilote <p.js> --sortie <f.json>
   Le controle : mine-rejouer.js (les touches + ces ecritures, dans un processus neuf ; meme empreinte, meme nombre d'images). */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const RACINE=path.resolve(__dirname,'..','..','..','..','..');
const PIL=require(path.join(RACINE,'ml','bot','piloter'));
/* (6/12, 4 h 50) LE REGIME : l'epreuve ouvre le jeu en allege (ouvrir({regime:'allege'})) ; le tournage veut le MAX. CASTING_REGIME=max remplace le
   regime demande, dans CE processus seulement (piloter.js n'est pas touche ; l'epreuve lit ouvrir dans le module apres ce prechargement). */
const REG=process.env.CASTING_REGIME||null,o0=PIL.ouvrir;
if(REG)PIL.ouvrir=function(o){return o0.call(this,Object.assign({},o||{},{regime:REG}));};
const c0=PIL.course;
let dernier=null;
PIL.course=function(J,C,graine,o){
  o=o||{};const im=o.image,ecr=[];
  const lire=()=>J.ev('(engTier|0)+","+(coinsGot|0)');
  o.image=function(J9,fr){const a=lire();if(im)im(J9,fr);const b=lire();
    if(b!==a){const [e,c]=b.split(',').map(Number),seuil=+J.ev('ENGINE_TIERS['+e+'].coins|0');
      ecr.push([fr,e]);if(c!==seuil)ecr.push([fr,'pieces',c]);}};
  const r=c0.call(this,J,C,graine,o);
  dernier={J:J,C:C,graine:graine,o:o,r:r,ecr:ecr};
  return r;};
process.on('exit',()=>{
  if(!dernier||!process.env.LABO_DIR)return;
  const L=require(path.join(RACINE,'ml','labo','labo'));
  for(const d of ['cerveaux','rejeux','trajectoires'])fs.mkdirSync(path.join(process.env.LABO_DIR,d),{recursive:true});
  const A=process.argv,opt=(n,d0)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d0;};
  const src=path.resolve(RACINE,opt('pilote','')),id=process.env.CASTING_ID||'mine',sha=crypto.createHash('sha1').update(fs.readFileSync(src)).digest('hex').slice(0,12);
  const code='cerveaux/'+id+'-'+sha+'.js';fs.copyFileSync(src,path.join(process.env.LABO_DIR,code));
  const {r,graine,o,ecr}=dernier;
  const ligne={id:id,nom:id,sha:sha,code:code,etape:'C',generation:0,jeu:Object.assign({},L.versionJeu(),{regime:REG||'allege'}),tmax:o.tmax};
  const rj=L.garder(ligne,{graine:graine,bilan:r.bilan,partie:r.partie,touches:r.touches},['casting de la video portfolio (6/12) : epreuve palier '+opt('palier','?')+', carte tenue '+opt('carte','?')]);
  const f=path.join(process.env.LABO_DIR,'rejeux',L.nomCourse(id,graine)+'.json');
  rj.ecritures={carteTenue:opt('carte',null),palier:+opt('palier',0),apresImage:ecr,
    aide:'apres l\'image i (J.image puis l\'enregistreur), appeler window.dbgTremble({tier:t}) pour chaque [i, t] ; [i,\'pieces\',c] : coinsGot=c (ne doit pas arriver) ; juste apres le depart : dbgBancCarte(carteTenue, meteo de la 1re map)'};
  rj.empreinte=r.bilan.empreinte;rj.images=r.bilan.images;
  fs.writeFileSync(f,JSON.stringify(rj,null,1));
  process.stderr.write('casting : rejeu ecrit '+f+' ('+ecr.length+' ecritures, '+r.bilan.images+' images, empreinte '+r.bilan.empreinte+')\n');
});
