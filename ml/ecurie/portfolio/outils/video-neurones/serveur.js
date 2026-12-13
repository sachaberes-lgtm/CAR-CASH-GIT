/* petit serveur local (127.0.0.1 seulement) : sert ce dossier et recoit la video fabriquee par la page (POST /sauver?nom=...). S'arrete seul apres 45 min. */
'use strict';
const http=require('http'),fs=require('fs'),path=require('path');
const ICI=__dirname,TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.mp4':'video/mp4','.webm':'video/webm'};
http.createServer((q,r)=>{
  const u=new URL(q.url,'http://x');
  if(q.method==='POST'&&u.pathname==='/sauver'){
    const nom=path.basename(u.searchParams.get('nom')||'video.bin').replace(/[^\w.\-]/g,'_'),morceaux=[];
    q.on('data',d=>morceaux.push(d));q.on('end',()=>{const b=Buffer.concat(morceaux);fs.writeFileSync(path.join(ICI,nom),b);console.log('recu',nom,b.length);r.writeHead(200,{'Content-Type':'text/plain'});r.end('ok '+b.length);});
    return;}
  const f=path.join(ICI,path.basename(decodeURIComponent(u.pathname)));
  fs.stat(f,(e,st)=>{if(e||!st.isFile()){r.writeHead(404);r.end('non');return;}
    const type=TYPES[path.extname(f)]||'application/octet-stream',range=q.headers.range;
    if(range){const m=/bytes=(\d+)-(\d*)/.exec(range),a=+m[1],b=m[2]?+m[2]:st.size-1;r.writeHead(206,{'Content-Type':type,'Content-Range':'bytes '+a+'-'+b+'/'+st.size,'Accept-Ranges':'bytes','Content-Length':b-a+1});fs.createReadStream(f,{start:a,end:b}).pipe(r);}
    else{r.writeHead(200,{'Content-Type':type,'Content-Length':st.size,'Accept-Ranges':'bytes','Cache-Control':'no-store'});fs.createReadStream(f).pipe(r);}});
}).listen(8766,'127.0.0.1',()=>console.log('pret sur 8766'));
setTimeout(()=>process.exit(0),45*60*1000);
