/* (6/12/2026, casting de la video portfolio, chapitres 2 et 7 : « pour chaque map, la course qui y fait les plus belles images ») Une voiture seule :
   ici toutes les routes comptent, pas seulement la route 0. Pour chaque partie deja jouee et chaque route d'une map, la meilleure fenetre de
   --fenetre secondes sur cette route : vols (temps en l'air, hauteur), figures, raccourcis, vitesse ; la mort n'y entre pas (un plan de la map
   doit etre beau, pas finir dans le mur). Note de spectacle (choix du casting) : 2 par raccourci, 2 par figure payee, 1 par figure lancee,
   1 par atterrissage d'un beau vol, + secondes en l'air x 0,5 + vitesse moyenne / 500.
   pilotes.json : {pilotes:[{nom, parties, pilote}]} ; ou, pour les courses du casting, {pilotes:[{parties:'<labo>/trajectoires', rejeux:'$VIDEO_LABO/.../rejeux'}]}
   (le nom du pilote est alors lu dans le nom du fichier).
   usage : node ml/ecurie/portfolio/video-portfolio/casting/maps-une-par-une.js <pilotes.json> [--fenetre 10] [--par-map 5] [--sortie f.json] */
'use strict';
const fs=require('fs'),path=require('path'),M=require('./moments');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const C=JSON.parse(fs.readFileSync(A[0],'utf8')),W=+opt('fenetre',10),NB=+opt('par-map',5);
const W8={raccourci:2,figure_payee:2,figure:1,atterrissage:1};
const parMap={};
for(const p of C.pilotes)for(const f of fs.readdirSync(p.parties).filter(f=>/\.json\.gz$/.test(f))){
  const P=M.charger(path.join(p.parties,f)),c=P.partie,col={};c.cols.forEach((n,i)=>col[n]=i);
  const pistes=M.poser([P],{route:'toutes'}),mo=M.chercher(pistes,{route:'toutes'}),E=c.ech,g=(e,n)=>e[col[n]];
  const morts=(c.ev||[]).filter(e=>e[1]==='mort').map(e=>e[0]);
  for(let r=0;r<c.routes.length;r++){
    const R=E.filter(e=>g(e,'r')===r);if(R.length<20)continue;const t0=g(R[0],'t'),t1=g(R[R.length-1],'t'),carte=c.routes[r].carte;
    let best=null;
    for(let a=t0;a+W<=t1+0.01;a+=1){
      if(morts.some(t=>t>=a&&t<=a+W+1.5))continue;
      const S=R.filter(e=>g(e,'t')>=a&&g(e,'t')<a+W);if(!S.length)continue;
      const air=S.filter(e=>g(e,'m')===1||g(e,'m')===2).length*0.11,kmh=S.reduce((x,e)=>x+g(e,'kmh'),0)/S.length,haut=Math.max(...S.map(e=>g(e,'h')));
      const m=mo.filter(x=>x.t>=a&&x.t<a+W&&W8[x.type]);
      const note=m.reduce((x,y)=>x+W8[y.type],0)+0.5*air+kmh/500;
      if(!best||note>best.note)best={note:+note.toFixed(2),t0:a,t1:a+W,air_s:+air.toFixed(1),kmh_moyen:Math.round(kmh),haut_max_m:Math.round(haut),
        moments:m.map(x=>x.type+(x.nom?' '+x.nom:'')+(x.gain_m?' '+x.gain_m+' m':'')+' @'+x.t).join(', ')};}
    if(!best)continue;
    (parMap[carte]=parMap[carte]||[]).push(Object.assign({pilote:p.nom||f.replace(/-g\d+\.json\.gz$/,''),fichier_pilote:p.pilote||null,rejeu:p.rejeux?p.rejeux+'/'+f.replace(/\.json\.gz$/,'.json'):null,graine:c.bot.graine,route:r,meteo:c.routes[r].meteo,
      palier_course:P.resultat&&P.resultat.palier,duree_course_s:c.fin&&c.fin.t},best));}
}
const sortie={scene:'maps-une-par-une',fenetre_s:W,regle:'note = 2 x raccourci + 2 x figure payee + 1 x figure + 1 x atterrissage d un beau vol + 0,5 x secondes en l air + vitesse moyenne / 500 ; fenetre sans mort (jusqu a 1,5 s apres) ; choix du casting',
  maps:{}};
for(const [k,L] of Object.entries(parMap)){L.sort((a,b)=>b.note-a.note);
  /* pas deux fois la meme course */
  const pris=[];for(const x of L){if(pris.length>=NB)break;if(pris.some(y=>y.pilote===x.pilote&&y.graine===x.graine))continue;pris.push(x);}
  sortie.maps[k]={routes_vues:L.length,meteos:[...new Set(L.map(x=>x.meteo))],meilleures:pris};}
if(opt('sortie',null))fs.writeFileSync(opt('sortie'),JSON.stringify(sortie,null,1));
for(const [k,v] of Object.entries(sortie.maps)){console.log(k,'('+v.routes_vues+' routes, meteos '+v.meteos.join('/')+')');
  for(const x of v.meilleures)console.log('   ',x.note,x.pilote,x.graine,'route',x.route,x.meteo,x.t0+'-'+x.t1+' s',x.kmh_moyen+' km/h','air '+x.air_s+' s','haut '+x.haut_max_m+' m','|',x.moments.slice(0,120));}
