/* ===== LES COURSES ENREGISTRÉES SUR LA ROUTE BÂTIE PAR LE JEU, PAR CLASSE ET PAR ZONE (16/12/2026, Sacha : « les bots s'envolent tous dans l'espace ») =====
   Sans navigateur ni serveur : le vrai jeu sans écran (ml/reel) bâtit la route d'une salle, zone après zone (MULTI.horsLigne, puis dbgSaut à chaque portail),
   et chaque pose de chaque course de serveur-multi/bots/ est mesurée sur cette route (dalleProche, la dalle de l'atterrissage du joueur) :
     · haut : mètres au-dessus du bitume (négatif : dessous) ; cote : mètres du milieu de la route.
   Une course rejouée sur SA route : au sol, haut ≈ 0 et cote < la demi-route. Sur une AUTRE route (même graine, mais pas la même piste) : des centaines de mètres.
     node outils/multi/mesure-traces-route.cjs [--memoire=propre|sale] [--zones=4] [--fichiers=espace-530303.json,…] [--dossier=serveur-multi/bots] [--query=&sans=x]
   --memoire=propre : le jeu sort du chargement, comme à l'enregistrement des bots.
   --memoire=sale   : un appareil qui a déjà joué — trois parties solo (espace, jade, grotte) avant la course : les générateurs de ces cartes gardent une mémoire
                      des routes d'avant (moteur/route-memoire.js, gameplay/route-uniques.js), c'est elle qui change la route d'une graine.
   Rend : par fichier et par zone, la carte bâtie et la part des poses « au sol » qui sont sur la route ; par classe (E à S), la hauteur au sol (médiane, 95e
   centile, part à plus de 3 m et de 10 m, hors largeur), la part de poses en vol et leur hauteur ; et, lus dans les fichiers seuls, les arrêts et les fins. */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const RACINE=path.resolve(__dirname,'..','..');
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const MEM=opt.memoire==='sale'?'sale':'propre',ZMAX=Math.max(0,+(opt.zones==null?4:opt.zones)|0),DOSSIER=path.resolve(RACINE,opt.dossier||path.join('serveur-multi','bots'));
const BOTS=require(path.join(RACINE,'serveur-multi','bots.cjs'));
const {creer}=require(path.join(RACINE,'ml','reel','jeu-reel.js'));
const centile=function(a,p){if(!a.length)return null;const b=a.slice().sort(function(x,y){return x-y;});return b[Math.min(b.length-1,Math.floor(p*b.length))];};
const r1=function(x){return x==null?null:Math.round(x*10)/10;},f=function(x,n){return String(x==null?'—':x).padStart(n);};
const pct=function(a,g){return a.length?r1(100*a.filter(g).length/a.length):null;};

const t00=Date.now();
const J=creer({silence:true,query:'&allege=1'+(opt.query||'')});
J.ev('COTON_OUV.file.length=0;cotonTranche=function(){};1'); /* les nuages ne sont pas calculés sans écran (serveur-multi/tests/client-reel.cjs) : ils se tirent APRÈS la route */
try{Object.defineProperty(J.g.sandbox,'__introCouvre',{get:function(){return false;},set:function(){},configurable:true});}catch(e){}
J.ev('(function(){ const r0=resetGame; resetGame=function(){ const h=window.__mjHL; if(h)MULTI.horsLigne(h.graine,h.carte,h.palier); const x=r0.apply(this,arguments); if(h)MULTI.moteur(); return x; }; return 1; })()'); /* comme outils/multi/enregistrer-bot.cjs */
J.ev('window.__hautDe=function(P){ const R=new Array(P.length/3*2); let g=-1; for(let k=0,o=0;k<P.length;k+=3,o+=2){ const x=P[k],y=P[k+1],z=P[k+2],i=dalleProche(x,y,z,1,9e6,g); if(i<0){ R[o]=null; R[o+1]=null; continue; } g=i; const q=pts[i],n=Nn[i],t=T[i],dx=x-q.x,dy=y-q.y,dz=z-q.z,h=dx*n.x+dy*n.y+dz*n.z,l=dx*t.x+dy*t.y+dz*t.z; R[o]=h; R[o+1]=Math.sqrt(Math.max(0,dx*dx+dy*dy+dz*dz-h*h-l*l)); } return R; };1');
const empreinte=function(){const K=J.g.sandbox.__TRK(),h=crypto.createHash('sha1');h.update(K.NP+'|'+Math.round(K.L*100)+'|');
  for(let i=0;i<K.NP;i+=5){const p=K.pts[i];h.update(Math.round(p.x*100)+','+Math.round(p.y*100)+','+Math.round(p.z*100)+';');}return h.digest('hex').slice(0,12);};
const attendPiste=function(zone){let n=0,der='',stable=0; /* la piste de la zone est là, et ne change plus d'une image à l'autre */
  while(n<4000){J.image();n++;const K=J.g.sandbox.__TRK();if(!(K.NP>0)||(J.ev('runStats.zones')|0)!==zone)continue;const e=K.NP+'|'+K.L;if(e===der){if(++stable>=6)break;}else{der=e;stable=0;}}
  return n;};
const memSig=function(){try{return crypto.createHash('sha1').update(J.ev('rmSig().join("|")')).digest('hex').slice(0,8);}catch(e){return '?';}};

console.log('COURSES ENREGISTRÉES ↔ ROUTE BÂTIE — mémoire '+MEM+' — jeu '+((fs.readFileSync(path.join(RACINE,'VERSION PRINCIPALE','sw.js'),'utf8').match(/cashcar-v\d+/)||['?'])[0])+' — '+ZMAX+' portail(s) au plus');
const memDepart=memSig();
if(MEM==='sale'){ /* un appareil qui a déjà joué : SON sac des routes uniques (relevé dans un vrai Chrome après une piste d'espace et une de Jade en solo, outils/multi/sac-appareil.json),
     puis une partie solo sur l'espace et une sur la grotte, lancées SANS remise à neuf (J.lancer remettrait la mémoire d'après chargement, comme l'enregistreur) */
  const sac=fs.readFileSync(path.resolve(opt.sac||path.join(__dirname,'sac-appareil.json')),'utf8');JSON.parse(sac);
  J.ev('RU.H='+sac+';RU.lu=1;RU.P.clear();1');
  console.log('  le sac de l\'appareil posé — mémoire des routes '+memSig());
  J.g.sandbox.__mjHL=null;
  for(const c of ['espace','grotte']){const t9=Date.now();try{J.lacher();J.ev('if(MULTI.on)MULTI.arreter();SF.force={carte:"'+c+'",meteo:null,teinte:null};SF.prochain=null;SF.prochainDer=null;SF.tirage=[];SF.der=null;SF.neuf=false;1');J.ev('(resetGame(),1)');J.ev('last=performance.now()');attendPiste(0);for(let i=0;i<20;i++)J.image();}catch(e){console.log('  (partie solo '+c+' : '+String(e&&e.message).slice(0,80)+')');}
    console.log('  partie solo sur '+c+' ('+String(J.ev('LVL.cur?LVL.cur.carte:"?"'))+') : '+Math.round((Date.now()-t9)/100)/10+' s — mémoire des routes '+memSig());}
  J.ev('SF.force=null;1');
}
console.log('  mémoire des routes : au chargement '+memDepart+', au départ de la mesure '+memSig());

const noms=(opt.fichiers?opt.fichiers.split(','):fs.readdirSync(DOSSIER).filter(function(n){return /\.json$/i.test(n);}).sort());
const PAR={}; /* classe → {sol:[h…], hors:[0/1…], vol:[h…], n} */
const ZONES=[];
for(const nom of noms){
  const d=JSON.parse(fs.readFileSync(path.join(DOSSIER,nom),'utf8'));
  if(d.format!==BOTS.FORMAT)continue;
  const zFin=Math.min(ZMAX,Math.max.apply(null,d.bots.map(function(b){return b.e[b.e.length-1][0];})));
  /* le départ de la course : dans l'état où l'appareil se trouve (sale), ou remis comme à l'enregistrement (propre : J.lancer remet l'état d'après chargement) */
  J.g.sandbox.__mjHL={graine:d.graine,carte:d.carte,palier:d.palier||1};
  if(MEM==='propre')J.lancer(0);
  else{J.lacher();J.ev('(resetGame(),1)');J.ev('last=performance.now()');}
  attendPiste(0);
  const tirage=J.ev('JSON.stringify(MULTI.tirage.map(function(x){return x.carte;}))');
  console.log('\n'+nom+' — graine '+d.graine+', palier '+(d.palier||1)+', '+d.bots.length+' courses — plan des zones '+tirage);
  for(let z=0;z<=zFin;z++){
    if(z>0){const r=J.ev('window.dbgSaut()');if(typeof r==='string'&&/pas de course/.test(r)){J.ev('gameOver=false;started=true;1');J.ev('window.dbgSaut()');}attendPiste(z);}
    const demi=+J.ev('ROAD_HALF'),carte=String(J.ev('LVL.cur?LVL.cur.carte:"?"')),sha=empreinte();
    const sol=[],ok=[];let nb=0;
    for(const b of d.bots){
      const E=b.e;let i0=-1,i1=-1;for(let i=0;i<E.length;i++)if(E[i][0]===z){if(i0<0)i0=i;i1=i;}
      if(i0<0)continue;i0=Math.min(i1,i0+2); /* les deux premiers relevés d'une zone : parfois encore sur l'ancienne piste (bots.cjs, tenirPortails) */
      const P=[];for(let i=i0;i<=i1;i++)P.push(E[i][2],E[i][3],E[i][4]);
      const R=J.g.sandbox.__hautDe(P),cl=BOTS.classeDe(b)||'?',C=PAR[cl]=PAR[cl]||{sol:[],hors:[],vol:[],n:0};nb++;
      for(let i=i0,o=0;i<=i1;i++,o+=2){const h=R[o],c=R[o+1];if(h==null)continue;C.n++;
        if(E[i][10]){C.vol.push(h);}else{C.sol.push(h);C.hors.push(c>demi+1.5?1:0);sol.push(h);ok.push(Math.abs(h)<=3&&c<=demi+1.5?1:0);}}
    }
    const Z={fichier:nom,zone:z,carte:carte,sha:sha,courses:nb,solSurRoute:pct(ok,function(x){return x;}),medHaut:r1(centile(sol.map(Math.abs),.5))};ZONES.push(Z);
    console.log('  zone '+z+' '+carte.padEnd(8)+' piste '+sha+(z===0&&d.piste?(sha===String(d.piste.sha).slice(0,12)?' = celle du fichier':' ≠ celle du fichier ('+d.piste.sha+')'):'')+' · '+f(nb,2)+' courses · poses au sol sur la route : '+f(Z.solSurRoute,5)+' % · |haut| médian '+f(Z.medHaut,6)+' m');
  }
}
console.log('\nPAR CLASSE (toutes les zones mesurées) — au sol : la pose dit « conduite » ; en vol : elle dit « en vol »');
const BIL={};
for(const cl of 'EDCBAS?'.split('')){const C=PAR[cl];if(!C)continue;const abs=C.sol.map(Math.abs);
  BIL[cl]={poses:C.n,solMed:r1(centile(abs,.5)),solP95:r1(centile(abs,.95)),solPlus3:pct(abs,function(x){return x>3;}),solPlus10:pct(abs,function(x){return x>10;}),solHaut:C.sol.length?r1(Math.max.apply(null,C.sol)):null,solBas:C.sol.length?r1(Math.min.apply(null,C.sol)):null,
    horsLargeur:pct(C.hors,function(x){return x;}),volPart:C.n?r1(100*C.vol.length/C.n):null,volHaut:C.vol.length?r1(Math.max.apply(null,C.vol)):null,volMed:r1(centile(C.vol,.5))};
  const B=BIL[cl];
  console.log('  '+cl+' '+f(B.poses,7)+' poses │ sol : méd '+f(B.solMed,6)+' m  p95 '+f(B.solP95,7)+' m  >3 m '+f(B.solPlus3,5)+' %  >10 m '+f(B.solPlus10,5)+' %  de '+f(B.solBas,8)+' à '+f(B.solHaut,7)+' m  hors largeur '+f(B.horsLargeur,5)+' % │ vol '+f(B.volPart,5)+' % des poses, haut médian '+f(B.volMed,6)+' m, jusqu\'à '+f(B.volHaut,7)+' m');}

/* ----- lus dans les fichiers seuls : les arrêts et les fins, par classe (ils ne dépendent pas de la route bâtie) ----- */
console.log('\nDANS LES FICHIERS, PAR CLASSE — arrêts (moins de 2 m/s pendant 2 s ou plus, après 7 s) et fins');
const FIN={};
for(const nom of noms){const d=JSON.parse(fs.readFileSync(path.join(DOSSIER,nom),'utf8'));if(d.format!==BOTS.FORMAT)continue;
  for(const b of d.bots){const cl=BOTS.classeDe(b)||'?',F=FIN[cl]=FIN[cl]||{courses:0,arrets:0,arretS:0,fins:{},duree:[],vols:0};F.courses++;F.fins[b.mort]=(F.fins[b.mort]|0)+1;F.duree.push(b.duree/1000);
    let t0=null,volT=null;for(let i=1;i<b.e.length;i++){const lent=b.t[i]>7000&&(b.e[i][9]||0)<2&&b.e[i][0]===b.e[i-1][0];
      if(lent){if(t0==null)t0=b.t[i-1];}else{if(t0!=null&&b.t[i-1]-t0>=2000){F.arrets++;F.arretS+=(b.t[i-1]-t0)/1000;}t0=null;}
      if(b.e[i][10]){if(volT==null)volT=b.t[i];}else{if(volT!=null&&b.t[i]-volT>=2500)F.vols++;volT=null;}}
    if(t0!=null&&b.t[b.t.length-1]-t0>=2000){F.arrets++;F.arretS+=(b.t[b.t.length-1]-t0)/1000;}}}
for(const cl of 'EDCBAS?'.split('')){const F=FIN[cl];if(!F)continue;
  console.log('  '+cl+' '+f(F.courses,3)+' courses · durée médiane '+f(r1(centile(F.duree,.5)),6)+' s · arrêts '+f(F.arrets,3)+' ('+f(r1(F.arretS),6)+' s) · vols de 2,5 s ou plus '+f(F.vols,4)+' · fins '+JSON.stringify(F.fins));}
if(opt.json)fs.writeFileSync(path.resolve(opt.json),JSON.stringify({memoire:MEM,zones:ZONES,classes:BIL,fichiers:FIN},null,1));
console.log('\n('+Math.round((Date.now()-t00)/1000)+' s)');
process.exit(0);
