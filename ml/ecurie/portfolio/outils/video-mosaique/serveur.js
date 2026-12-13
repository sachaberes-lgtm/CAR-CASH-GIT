/* (5/12/2026) LA MOSAIQUE : petit serveur local (127.0.0.1 seulement). Sert mosaique.html (ce dossier), mosaique.json (<dossier>) et les films
   (<labo>/videos), par TRANCHES (en-tete Range : la page lit 8 films de front, 4 Mo a la fois — huit lectures tenues ouvertes bloqueraient le
   navigateur, qui n'ouvre que 6 connexions vers un meme hote), et recoit la video fabriquee par la page (POST /sauver?nom=x.mp4 -> <dossier>).
   Ne repond qu'a 127.0.0.1 / localhost, n'ecrit que des .mp4, refuse un POST venu d'une autre page. S'arrete seul apres 4 heures.
   usage : node ml/ecurie/portfolio/outils/video-mosaique/serveur.js <dossier> <labo> [--port 8767] */
'use strict';
const http=require('http'),fs=require('fs'),path=require('path');
const A=process.argv.slice(2);if(A.length<2){console.error('usage : serveur.js <dossier> <labo> [--port 8767]');process.exit(1);}
const DOS=path.resolve(A[0]),VID=path.join(path.resolve(A[1]),'videos'),PORT=+(A.indexOf('--port')>=0?A[A.indexOf('--port')+1]:8767);
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.mp4':'video/mp4','.webm':'video/webm'};
http.createServer((q,r)=>{
  try{
    const hote=String(q.headers.host||'').replace(/:\d+$/,'');
    if(hote!=='127.0.0.1'&&hote!=='localhost'){r.writeHead(403);r.end('non');return;}
    const u=new URL(q.url,'http://x');
    if(q.method==='POST'&&u.pathname==='/sauver'){
      const nom=path.basename(u.searchParams.get('nom')||'');
      if(!/^[\w.\-]+\.mp4$/.test(nom)||(q.headers['sec-fetch-site']&&q.headers['sec-fetch-site']!=='same-origin')){r.writeHead(400);r.end('non');return;}
      const morceaux=[];
      q.on('data',d=>morceaux.push(d));q.on('end',()=>{try{const b=Buffer.concat(morceaux);fs.writeFileSync(path.join(DOS,nom),b);console.log('recu',nom,b.length);r.writeHead(200,{'Content-Type':'text/plain'});r.end('ok '+b.length);}catch(e){r.writeHead(500);r.end('echec');}});
      return;}
    const nom=path.basename(decodeURIComponent(u.pathname)),f=[path.join(__dirname,nom),path.join(DOS,nom),path.join(VID,nom)].find(x=>{try{return fs.statSync(x).isFile();}catch(e){return false;}});
    const type=f&&TYPES[path.extname(f)];
    if(!type){r.writeHead(404);r.end('non');return;}
    const st=fs.statSync(f),m=/^bytes=(\d+)-(\d*)$/.exec(q.headers.range||'');
    if(m){const a=+m[1],b=Math.min(st.size-1,m[2]?+m[2]:st.size-1);
      if(a>=st.size){r.writeHead(416,{'Content-Range':'bytes */'+st.size});r.end();return;}
      r.writeHead(206,{'Content-Type':type,'Content-Range':'bytes '+a+'-'+b+'/'+st.size,'Accept-Ranges':'bytes','Content-Length':b-a+1,'Cache-Control':'no-store'});fs.createReadStream(f,{start:a,end:b}).pipe(r);}
    else{r.writeHead(200,{'Content-Type':type,'Content-Length':st.size,'Accept-Ranges':'bytes','Cache-Control':'no-store'});fs.createReadStream(f).pipe(r);}
  }catch(e){try{r.writeHead(400);r.end('non');}catch(e2){}}
}).listen(PORT,'127.0.0.1',()=>console.log('pret sur '+PORT));
setTimeout(()=>process.exit(0),4*3600*1000);
