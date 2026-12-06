/* (6/12/2026, casting de la video portfolio, chapitres 2 et 7 : « une course ou le palier monte de 1 a 30 ») LA MONTEE DU PALIER d'un rejeu NATUREL :
   piloter.rejouer() tel quel (seconde chance et garage compris), avec J.image enveloppe dans CE processus : toutes les 6 images, on LIT engTier
   (lecture seule) et on note chaque changement. Le rejeu doit rester exact (meme empreinte, meme nombre d'images) : sinon la lecture a derange
   la course et les chiffres ne valent rien. (mine-rejouer.js ne sert qu'aux epreuves, ou la seconde chance est refusee.)
   usage : node ml/ecurie/portfolio/video-portfolio/casting/paliers.js <rejeu.json> [--robot 3,2] */
'use strict';
const path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..','..');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const {HUMAIN}=require(path.join(RACINE,'ml','bot','doigts'));
if(opt('robot',null)){const q=opt('robot').split(',').map(Number);HUMAIN.decision=q[0];HUMAIN.appui=q[1];HUMAIN.repos=q[1];}
const L=require(path.join(RACINE,'ml','labo','labo'));
const {ouvrir,rejouer}=require(path.join(RACINE,'ml','bot','piloter'));
const rj=require(path.resolve(A[0])),T=L.decoderTouches(rj.touches);
const J=L.ensilence(()=>ouvrir({regime:(rj.jeu&&rj.jeu.regime)||'allege'}));
const i0=J.image.bind(J),PAL=[];let fr=0,e0=-1;
J.image=function(){const r=i0();fr++;if(fr%6===0){const e=+J.ev('engTier|0');if(e!==e0){e0=e;PAL.push({image:fr,t:+(fr/60).toFixed(2),palier:e+1});}}return r;};
const q=L.ensilence(()=>rejouer(J,rj.graine,T,{tmax:rj.tmax,garage:rj.garage}));
const ok=q.empreinte===rj.empreinte&&q.images===rj.images;
console.log(JSON.stringify({rejeu:path.basename(A[0]),exacte:ok,empreinte:q.empreinte,attendue:rj.empreinte,images:q.images,attendues:rj.images,paliers:PAL}));
process.exit(ok?0:2);
