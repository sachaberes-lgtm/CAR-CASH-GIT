/* (6/12/2026, casting de la video portfolio, demande de la session chef : « une meute de NIVEAUX DIFFERENTS, ou les 6 a 8 trajectoires se
   SEPARENT nettement en vol au decollage (ecart lateral et vertical visible pendant au moins 1 s) ; avec des cerveaux identiques, le studio
   obtient un bloc de caisses qui se traversent »)
   Pour une graine : les courses du lot sont posees sur la route 0 (moments.js, grille de 0,1 s). Un DECOLLAGE GROUPE : au moins --min voitures
   (6 par defaut) en l'air en meme temps, dans --fenetre metres de route (60 : ce qui tient dans un cadre). Pour chaque decollage groupe, sur les cases ou elles sont en l'air ensemble :
     · l'ecart minimal entre deux voitures en vol (distance 3D : abscisse, lateral, hauteur) ;
     · l'etalement lateral (lat max - lat min) et vertical (h max - h min) des voitures en vol ;
     · la duree « SEPAREE » : le temps ou l'etalement lateral >= --lat (5 m) ET vertical >= --haut (3 m) ET aucune paire a moins de --colle (2 m).
   Note (choix du casting) = duree separee x nombre de voitures en vol ; on garde ceux qui tiennent >= 1 s.
   usage : node ml/ecurie/portfolio/video-portfolio/casting/separation-en-vol.js --lot <jsonl> --labo <dossier> [--graines a,b] [--min 6]
             [--lat 5] [--haut 3] [--colle 2] [--sortie f.json] */
'use strict';
const fs=require('fs'),path=require('path'),M=require('./moments');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
/* --exclus a,b : des pilotes a ne pas compter (meneur-g1 fait au metre pres la course du temoin : meme cerveau, 6/12) */
const EXC=(opt('exclus','')||'').split(',').filter(Boolean);
const FEN=+opt('fenetre',60),LABO=opt('labo'),MIN=+opt('min',6),LAT=+opt('lat',5),HAUT=+opt('haut',3),COLLE=+opt('colle',2);
const lig=fs.readFileSync(opt('lot'),'utf8').trim().split('\n').map(l=>JSON.parse(l)).filter(x=>x.exacte&&!x.erreur&&!EXC.includes(x.id));
const graines=opt('graines',null)?opt('graines').split(',').map(Number):[...new Set(lig.map(x=>x.graine))];
const d3=(p,q)=>Math.hypot(p.s-q.s,p.lat-q.lat,p.h-q.h);
const res=[];
for(const g of graines){
  const S=lig.filter(x=>x.graine===g);if(S.length<MIN)continue;
  const pi=M.poser(S.map(x=>M.charger(path.join(LABO,x.trajectoire))),{route:0,noms:S.map(x=>x.id)});
  const n=Math.max(...pi.map(p=>p.cases.length));
  /* le GROUPE en vol : le plus grand ensemble de voitures en l'air dont les abscisses tiennent dans --fenetre metres (60 : un cadre) */
  const air=i=>{const a=pi.map((p,k)=>[k,p.cases[i]]).filter(([k,q])=>q&&q.m>0).sort((x,y)=>x[1].s-y[1].s);let best=[];
    for(let x=0,y=0;x<a.length;x++){while(a[x][1].s-a[y][1].s>FEN)y++;if(x-y+1>best.length)best=a.slice(y,x+1);}return best;};
  let i=0;
  while(i<n){
    if(air(i).length<MIN){i++;continue;}
    const i0=i;let sep=0,minD=1e9,latS=0,hS=0,nb=0,qui=new Set(),nmax=0;
    while(i<n&&air(i).length>=MIN){const a=air(i);nb++;nmax=Math.max(nmax,a.length);a.forEach(([k])=>qui.add(k));
      let md=1e9;for(let x=0;x<a.length;x++)for(let y=x+1;y<a.length;y++)md=Math.min(md,d3(a[x][1],a[y][1]));
      const lats=a.map(([,q])=>q.lat),hs=a.map(([,q])=>q.h),el=Math.max(...lats)-Math.min(...lats),eh=Math.max(...hs)-Math.min(...hs);
      minD=Math.min(minD,md);latS+=el;hS+=eh;if(el>=LAT&&eh>=HAUT&&md>=COLLE)sep++;i++;}
    /* l'instant du decollage : la premiere voiture du groupe qui quitte le sol dans les 2 s avant */
    let td=i0;for(let j=i0;j>=Math.max(0,i0-20);j--){if(air(j).length>0)td=j;else break;}
    res.push({graine:g,carte:pi[0].partie.routes[0].carte,meteo:pi[0].partie.routes[0].meteo,decollage_t:+(td*M.PAS).toFixed(1),groupe_t0:+(i0*M.PAS).toFixed(1),
      duree_groupe_s:+(nb*M.PAS).toFixed(1),voitures_en_vol_max:nmax,qui:[...qui].map(k=>S[k].id),
      ecart_min_m:+minD.toFixed(1),etalement_lateral_moyen_m:+(latS/nb).toFixed(1),etalement_vertical_moyen_m:+(hS/nb).toFixed(1),
      duree_separee_s:+(sep*M.PAS).toFixed(1),note:+(sep*M.PAS*nmax).toFixed(1)});
  }
}
res.sort((a,b)=>b.note-a.note);
const sortie={scene:'meute-niveaux',regle:'decollage groupe = au moins '+MIN+' voitures en l air ; separee = etalement lateral >= '+LAT+' m ET vertical >= '+HAUT+' m ET aucune paire a moins de '+COLLE+' m ; note = duree separee x voitures en vol (choix du casting)',
  regimes:[...new Set(lig.map(x=>x.regime))],decollages:res};
if(opt('sortie',null))fs.writeFileSync(opt('sortie'),JSON.stringify(sortie,null,1));
console.log('regimes des courses lues :',sortie.regimes.join(', '));
for(const r of res.slice(0,15))console.log(r.note,r.graine,r.carte+'/'+r.meteo,'decolle a',r.decollage_t,'s ;',r.voitures_en_vol_max,'en vol pendant',r.duree_groupe_s,'s ; separees',r.duree_separee_s,'s ; ecart min',r.ecart_min_m,'m ; lat',r.etalement_lateral_moyen_m,'haut',r.etalement_vertical_moyen_m);
