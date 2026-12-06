/* ===== LE SERVEUR DU CHAPITRE 3 (6/12/2026, session ch3) =====
   Sert la page de l'animatique (et plus tard celle du montage) sur 127.0.0.1 seulement : les pages de chapitres/3-le-defi/animatique/,
   l'échelle (echelle/echelle.js), la partition, les données (donnees/*.json) et la police du jeu (Press Start 2P, lue dans VERSION PRINCIPALE).
   Reçoit la vidéo fabriquée par la page : POST /sauver?nom=x.mp4 → $VIDEO_LABO/ch3/ (ne s'écrit jamais dans le dépôt).
   usage : VIDEO_LABO=<labo> node outils/serveur.js [--port 8793] */
'use strict';
const http=require('http'),fs=require('fs'),path=require('path');
const A=process.argv.slice(2),PORT=+(A.indexOf('--port')>=0?A[A.indexOf('--port')+1]:8793);
const CH=path.resolve(__dirname,'..'),RACINE=path.resolve(CH,'../../../../../..');
const LABO=process.env.VIDEO_LABO?path.join(path.resolve(process.env.VIDEO_LABO),'ch3'):null;
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.woff2':'font/woff2','.mp4':'video/mp4','.png':'image/png'};
const POLICE=path.join(RACINE,'VERSION PRINCIPALE','assets','fonts','pressstart2p.woff2');
const DOSSIERS=[path.join(CH,'animatique'),path.join(CH,'echelle'),path.join(CH,'ville'),CH,path.join(CH,'donnees')];
http.createServer((q,r)=>{
  try{
    const hote=String(q.headers.host||'').replace(/:\d+$/,'');
    if(hote!=='127.0.0.1'&&hote!=='localhost'){r.writeHead(403);r.end('non');return;}
    const u=new URL(q.url,'http://x');
    if(q.method==='POST'&&u.pathname==='/sauver'){
      const nom=path.basename(u.searchParams.get('nom')||'');
      if(!LABO||!/^[\w.\-]+\.(mp4|png)$/.test(nom)){r.writeHead(400);r.end('non');return;}
      const m=[];q.on('data',d=>m.push(d));q.on('end',()=>{try{fs.mkdirSync(LABO,{recursive:true});const b=Buffer.concat(m);fs.writeFileSync(path.join(LABO,nom),b);console.log('recu',nom,b.length);r.writeHead(200);r.end('ok '+b.length);}catch(e){r.writeHead(500);r.end('echec');}});
      return;}
    /* le fond de la maquette (les vrais films du jeu, collés par monter-maquette.js) : lu dans le labo, avec les plages (la page y cherche
       chaque image) */
    if(u.pathname.startsWith('/labo/')){
      const n=path.basename(decodeURIComponent(u.pathname)),f=LABO&&path.join(LABO,n);
      if(!f||!/^[\w.\-]+\.mp4$/.test(n)||!fs.existsSync(f)){r.writeHead(404);r.end('non');return;}
      const taille=fs.statSync(f).size,pl=/bytes=(\d*)-(\d*)/.exec(q.headers.range||'');
      if(pl){const a=pl[1]?+pl[1]:0,b=pl[2]?Math.min(+pl[2],taille-1):taille-1;
        r.writeHead(206,{'Content-Type':'video/mp4','Content-Range':'bytes '+a+'-'+b+'/'+taille,'Content-Length':b-a+1,'Accept-Ranges':'bytes','Cache-Control':'no-store'});
        fs.createReadStream(f,{start:a,end:b}).pipe(r);}
      else{r.writeHead(200,{'Content-Type':'video/mp4','Content-Length':taille,'Accept-Ranges':'bytes','Cache-Control':'no-store'});fs.createReadStream(f).pipe(r);}
      return;}
    const nom=path.basename(decodeURIComponent(u.pathname))||'animatique.html';
    const f=nom==='pressstart2p.woff2'?POLICE:DOSSIERS.map(d=>path.join(d,nom)).find(x=>{try{return fs.statSync(x).isFile();}catch(e){return false;}});
    const type=f&&TYPES[path.extname(f)];
    if(!type){r.writeHead(404);r.end('non');return;}
    r.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'});fs.createReadStream(f).pipe(r);
  }catch(e){try{r.writeHead(400);r.end('non');}catch(e2){}}
}).listen(PORT,'127.0.0.1',()=>console.log('pret sur '+PORT));
setTimeout(()=>process.exit(0),6*3600*1000);
