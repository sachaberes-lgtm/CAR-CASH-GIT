/* ===== LE FANTÔME DE SACHA : LES VRAIES HAUTEURS (6/12/2026, session ch5 : « Sacha vole très haut, le bot reste collé à la route ») =====
   Lit deux parties ENREGISTRÉES (format cashcar-jeurec-1, 10 relevés par seconde) et en garde une fenêtre chacune, en temps réel :
     · Sacha : ml/bot/etalon/cashcar-parties-2026-11-23-1950.json, la partie commencée le 23/11 à 19 h 44 (route 0 : nuages), le vol posé
       à t = 13,25 s (221 m de haut, 4,68 s ; repéré par le casting, casting/scenes/sacha-leo.json) ;
     · le bot témoin (c0025, le bot officiel) sur la graine 6000740 (nuages, la graine de la meute), AUX MÊMES SECONDES de course :
       ml/ecurie/etude/echelle-de-bots/handicap-essai/parties/temoin/6000740.json.gz.
   Dans le film, la course de Sacha est posée sur la route 0 de 6000740 (abscisse, écart, hauteur réels) : c'est dit à l'écran.
   Et recompte les deux médianes affichées (hauteur maximale d'un vol posé, champ 6 de l'événement « pose ») : 38 m pour Sacha, 5 m pour le témoin.
   ⚠ Ce n'est PAS un rejeu : les parties de joueurs ne gardent ni la graine ni les touches (code/moteur/enregistreur-jeu.js) ; ce sont des
   relevés de position. Le fantôme 3D sur la même route demande une partie rejouable (voir SUIVI.md).
   Lancer depuis la racine du dépôt : node ml/ecurie/portfolio/video-portfolio/chapitres/5-galeres/extraire-fantome.js */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const ICI=__dirname,DUREE=8.5; /* la fenêtre gardée, en secondes (le plan du fantôme dure 18 temps à 128 BPM = 8,44 s) */
const ETALON=path.join('ml','bot','etalon'),TEMOIN=path.join('ml','ecurie','etude','echelle-de-bots','handicap-essai','parties','temoin');
const SACHA_FICHIERS=['cashcar-parties-2026-11-23-1950.json','cashcar-parties-2026-11-23-2020.json','cashcar-parties-2026-11-24-1213.json',
  'cashcar-parties-2026-11-28-1715.json','cashcar-parties-2026-11-28-1731.json']; /* les fichiers de Sacha (ml/bot/etalon/LISEZ-MOI.md) ; Léo à part */
const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b[b.length>>1];};
/* une fenêtre : du décollage moins `avant` secondes, DUREE secondes ; colonnes t (depuis le début de la fenêtre), s (depuis le début), lat, h, mode */
function fenetre(p,tPose,avant,t0Impose){
  const C=p.cols,iT=C.indexOf('t'),iS=C.indexOf('s'),iL=C.indexOf('lat'),iH=C.indexOf('h'),iM=C.indexOf('m'),iK=C.indexOf('kmh');
  const pose=tPose==null?p.ev.filter(e=>e[1]==='pose'&&e[0]>=t0Impose&&e[0]<=t0Impose+DUREE).sort((a,b)=>b[6]-a[6])[0]:p.ev.find(e=>e[1]==='pose'&&Math.abs(e[0]-tPose)<.01);
  if(!pose)throw new Error('vol introuvable');
  const t0=t0Impose!=null?t0Impose:pose[0]-pose[5]-avant;const R=p.ech.filter(r=>r[iT]>=t0&&r[iT]<=t0+DUREE);
  const s0=R[0][iS];/* s0abs : l'abscisse réelle au début de la fenêtre (les deux voitures partent ensemble : l'écart entre elles est vrai) */
  return {t0:+t0.toFixed(2),s0abs:s0,vol:{tPose:pose[0],duree_s:pose[5],hMax_m:pose[6],figures:pose[7],kmh:pose[4]},
    cols:['t','s','lat','h','mode','kmh'],P:R.map(r=>[+(r[iT]-t0).toFixed(2),Math.round(r[iS]-s0),r[iL],r[iH],r[iM],r[iK]])};
}
/* Sacha : les vols posés de toutes ses parties (une partie en double est comptée une fois, comme etalon.js) */
const vu=new Set(),hSacha=[];let fenSacha=null;
for(const f of SACHA_FICHIERS){const j=JSON.parse(fs.readFileSync(path.join(ETALON,f),'utf8'));
  j.parties.forEach((p,i)=>{if(vu.has(p.debut)||p.tuto)return;vu.add(p.debut);
    for(const e of p.ev)if(e[1]==='pose')hSacha.push(e[6]);
    if(f==='cashcar-parties-2026-11-23-1950.json'&&p.debut==='2026-11-23T19:44:25.887Z')fenSacha=fenetre(p,13.25,2);});}
/* le témoin : ses 48 courses */
const hTemoin=[];let P740=null;
for(const f of fs.readdirSync(TEMOIN).filter(f=>f.endsWith('.json.gz')).sort()){
  const p=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(TEMOIN,f)))).partie;
  for(const e of p.ev)if(e[1]==='pose')hTemoin.push(e[6]);
  if(f==='6000740.json.gz')P740=p;}
const fenTemoin=fenetre(P740,null,0,fenSacha.t0); /* les mêmes secondes de course que Sacha */
const sortie={ecart0_m:Math.round(fenSacha.s0abs-fenTemoin.s0abs),fait:'node ml/ecurie/portfolio/video-portfolio/chapitres/5-galeres/extraire-fantome.js',
  mediane_vol_pose_m:{sacha:med(hSacha),temoin:med(hTemoin)},vols_poses:{sacha:hSacha.length,temoin:hTemoin.length},parties_sacha:vu.size,
  sacha:Object.assign({source:'ml/bot/etalon/cashcar-parties-2026-11-23-1950.json, partie du 23/11 à 19:44:25'},fenSacha),
  temoin:Object.assign({source:'ml/ecurie/etude/echelle-de-bots/handicap-essai/parties/temoin/6000740.json.gz'},fenTemoin)};
fs.writeFileSync(path.join(ICI,'donnees','fantome.json'),JSON.stringify(sortie));
fs.writeFileSync(path.join(ICI,'animatique','fantome.js'),'window.FANTOME_DONNEES='+JSON.stringify(sortie)+';\n'); /* la même chose, lisible par l'animatique sans serveur */
console.log('médianes : Sacha',sortie.mediane_vol_pose_m.sacha,'m sur',hSacha.length,'vols (',vu.size,'parties ) ; témoin',sortie.mediane_vol_pose_m.temoin,'m sur',hTemoin.length,'vols');
console.log('fenêtre Sacha :',fenSacha.P.length,'relevés, vol',JSON.stringify(fenSacha.vol),' ; témoin :',fenTemoin.P.length,'relevés, vol',JSON.stringify(fenTemoin.vol));
