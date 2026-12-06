/* ===== CHAPITRE 2 : PREPARER LE MONTAGE (6/12/2026, matin, session ch2) =====
   La page montage/montage.html relit les films du studio image par image (LecteurPlan), pose la charte par-dessus et passe tout a l'encodeur
   commun. Elle ne calcule rien : ce script lui ecrit $VIDEO_LABO/ch2/montage/<nom>.json, avec pour CHAQUE image du chapitre :
     · le plan (le film du studio) et l'image a y lire (les images d'avance coupees : `rogner` du plan) ;
     · le temps de course de cette image (images.json du studio) et les VRAIES donnees du jeu a cet instant, lues dans la course du plan :
       le palier (le compte des pieces, outils/lire.js), les figures payees (somme des evenements figure_payee de la trajectoire, comme
       ml/bot/mesures.js) et les raccourcis (les vols « raccourci » de lire.js, comptes a la pose) ;
   et la liste des textes (titre, noms de map, compteurs), aux images de DECOUPAGE.md. Le nom de chaque map est celui que le jeu a ecrit dans la
   course (routes[].nm), a l'instant du plan.
   Le plan lu est la copie gardee a cote du film (<film>/plan-rendu.json : ses images d elan, rogner / rognerFin), sinon plans/<id>.json.
   Puis la partition des sons du jeu (outils/partition.cjs -> son/mixer.cjs) : <nom>.wav, que la page donne a l'encodeur.
   usage : VIDEO_LABO=… node montage.cjs [--nom ch2-montage] [--depuis 366] [--jusqua 518]   (--depuis / --jusqua : premiere et derniere image du
   chapitre, pour un essai ; --depuis tombe sur le debut d'un plan. Les textes gardent leurs images du chapitre, decalees.) */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib'),{execFileSync}=require('child_process');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const LABO=process.env.VIDEO_LABO;if(!LABO){console.error('VIDEO_LABO manque');process.exit(1);}
const ICI=path.resolve(__dirname,'..'),VP=path.resolve(ICI,'..','..'),NOM=opt('nom','ch2-montage'),JUSQUA=+opt('jusqua',2099),DEPUIS=+opt('depuis',0);
const FILMS=path.join(LABO,'ch2','films'),SORTIE=path.join(LABO,'ch2','montage');fs.mkdirSync(SORTIE,{recursive:true});

/* la grille du chapitre (DECOUPAGE.md ; la meme que outils/plans.js) */
const SEG=[['A1',0,213],['A2',214,365],['A3',366,518],['A4',519,670],['A5',671,823],['A6',824,975],
  ['B01',976,1036],['B02',1037,1097],['B03',1098,1158],['B04',1159,1219],['B05',1220,1250],['B06',1251,1280],['B07',1281,1311],['B08',1312,1341],
  ['B09',1342,1372],['B10',1373,1402],['B11',1403,1418],['B12',1419,1433],['B13',1434,1463],['C',1464,2099]].filter(s=>s[1]<=JUSQUA&&s[1]>=DEPUIS);
if(!SEG.length||SEG[0][1]!==DEPUIS){console.error('--depuis '+DEPUIS+' : pas le debut d\'un plan');process.exit(1);}
const LIEU={A1:100,A2:226,A3:378,A4:531,A5:683,A6:836};   /* l'image d'entree du nom de map (12 images apres la coupe ; A1 : apres le titre) */

const lecture={},traj={};
const lect=rj=>lecture[rj]||(lecture[rj]=JSON.parse(fs.readFileSync(path.join(LABO,'ch2','labo','lecture-'+rj+'.json'),'utf8')));
const figuresPayees=rj=>{if(traj[rj])return traj[rj];const nomT=rj.replace(/^a2-/,'main-');   /* a2-g6001184 = la copie coupee de main-g6001184 */
  let b=fs.readFileSync(path.join(LABO,'ch2','labo','trajectoires',nomT+'.json.gz'));b=zlib.gunzipSync(b);const o=JSON.parse(b.toString('utf8')),c=o.format==='cashcar-jeurec-1'?o:o.partie;
  return traj[rj]=c.ev.filter(e=>e[1]==='figure_payee').map(e=>[e[0],e[2]|0]);};

const images=[],plans=[];
for(const [id,a,b] of SEG){
  const dir=path.join(FILMS,id),PR=path.join(dir,'plan-rendu.json'),P=JSON.parse(fs.readFileSync(fs.existsSync(PR)?PR:path.join(ICI,'plans',id+'.json'),'utf8')),rj=P.hote,rog=P.rogner|0,fin=P.rognerFin|0;
  const film=path.join(dir,'ch2-'+id+'.mp4');if(!fs.existsSync(film)){console.error('MANQUE le film de '+id+' : '+film);process.exit(2);}
  const IM=JSON.parse(fs.readFileSync(path.join(dir,'images.json'),'utf8')).images,n=b-a+1;
  if(IM.length!==n+rog+fin){console.error(id+' : '+IM.length+' images au studio, '+(n+rog+fin)+' attendues');process.exit(2);}
  const L=lect(rj),FP=figuresPayees(rj),racc=L.vols.filter(v=>v.raccourci&&v.tPose!=null).map(v=>v.tPose);
  const palierA=t=>{let p=1;for(const x of L.paliers)if(x.t<=t+1e-6)p=x.p;return p;};
  const fig=t=>FP.reduce((s,e)=>s+(e[0]<=t+1e-6?e[1]:0),0),rac=t=>racc.filter(x=>x<=t+1e-6).length;
  const route=t=>{let r=L.routes[0];for(const x of L.routes)if(x.de<=t)r=x;return r;};
  plans.push({id:id,debut:a-DEPUIS,fin:b-DEPUIS,film:'/labo/'+path.relative(LABO,film).split(path.sep).join('/'),rogner:rog,rognerFin:fin,rejeu:rj,images:IM.length});
  for(let j=0;j<n;j++){const t=IM[j+rog].course;images.push({p:plans.length-1,j:j+rog,t:+t.toFixed(4),palier:palierA(t),figures:fig(t),raccourcis:rac(t)});}
  if(LIEU[id]!=null){const t=IM[rog+Math.round(n/2)].course;plans[plans.length-1].lieu={image:LIEU[id],nom:route(t).nom,meteo:route(t).meteo};}
}
const N=images.length;if(N!==SEG[SEG.length-1][2]+1-DEPUIS){console.error('trou dans la grille : '+N+' images');process.exit(2);}

/* les textes (DECOUPAGE.md ; tailles et places : la charte) */
let textes=[{quoi:'titre',de:0,a:59,numero:2,titre:'LE JEU'}];const FIN=DEPUIS+N;   /* FIN : 1re image du chapitre APRES le montage */
for(const p of plans)if(p.lieu)textes.push({quoi:'lieu',de:p.lieu.image,a:p.lieu.image+59,nom:p.lieu.nom});
if(FIN>976)textes.push({quoi:'compteur',etiquette:'PALIER',donnee:'palier',de:976,a:1494,entree:8,sortie:[1464,1494],but:30,seuils:[[30,'or']]});
/* le palier de B est celui de la course du pilote d'elite : son chiffre porte « CETTE COURSE » (verdict essai v1, point 7), en coin bas droit */
if(FIN>976)textes.push({quoi:'mention',de:976,a:1463,texte:'CETTE COURSE',coin:'bd'});
if(FIN>1617)textes.push({quoi:'compteur',etiquette:'FIGURES',donnee:'figures',de:1617,a:2044,entree:8,sortie:[2014,2044],couleur:'magenta'});
if(FIN>1861)textes.push({quoi:'compteur',etiquette:'RACCOURCIS',donnee:'raccourcis',de:1861,a:2044,entree:8,sortie:[2014,2044],couleur:'cyan',x:840});
/* une donnee montree n'est jamais tenue au-dela de sa course : le compteur PALIER lit la course de B jusqu'a 1 463 ; sur C (une autre course),
   il garde la valeur de la derniere image de B pendant qu'il sort (signale a la chef) */
for(const tx of textes)if(tx.donnee){tx.valeurs=[];for(let i=tx.de;i<=Math.min(tx.a,FIN-1);i++){const k=(tx.donnee==='palier'&&i>1463)?1463:i;tx.valeurs.push(images[Math.max(0,k-DEPUIS)][tx.donnee]);}}
/* un essai qui commence plus loin (--depuis) : les textes passes sont retires, les autres decales (un compteur entame garde son image f) */
textes=textes.filter(t=>t.a>=DEPUIS).map(t=>Object.assign({},t,{de:t.de-DEPUIS,a:t.a-DEPUIS},t.sortie?{sortie:t.sortie.map(x=>x-DEPUIS)}:{}));

/* les sons du jeu : partition des plans, puis mixer.cjs */
const part=path.join(SORTIE,NOM+'-partition.json'),wav=path.join(SORTIE,NOM+'.wav');
execFileSync(process.execPath,[path.join(ICI,'outils','partition.cjs'),part,...plans.map(p=>path.join(FILMS,p.id)+'::'+p.rogner+'::'+p.rognerFin)],{stdio:'inherit'});
execFileSync(process.execPath,[path.join(VP,'son','mixer.cjs'),part,'--sortie',wav],{stdio:'inherit',env:process.env});
fs.writeFileSync(path.join(SORTIE,NOM+'.json'),JSON.stringify({nom:NOM,images:N,plans:plans,textes:textes,wav:'/labo/'+path.relative(LABO,wav).split(path.sep).join('/'),donnees:images}));
console.log('montage '+NOM+' : '+N+' images, '+plans.length+' plans, '+textes.length+' textes ('+textes.map(t=>t.quoi+(t.nom?' '+t.nom:t.etiquette?' '+t.etiquette:'')).join(', ')+')');
