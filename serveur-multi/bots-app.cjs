/* ===== LE PAQUET DE BOTS DE L'APP, SERVI PAR LE SERVEUR DE SALLES (2026-12-16, session maj-bots-serveur) =====
   L'app (code/multi/bots-maj.js) lit ici les nouveaux bots sans passer par l'App Store :
     GET /bots-app/manifeste.json   {corps, sig} — le corps signé (ECDSA P-256) par outils/multi/publier-bots-app.cjs ; jamais en cache (no-store)
     GET /bots-app/f/<sha256>       un fichier du paquet, rangé par son empreinte : immuable, mis en cache un an
   Le dossier servi : serveur-multi/bots-app/publie (ou BOTS_APP=<dossier>). Pas de dossier, pas de manifeste : 404, l'app garde ses bots embarqués.
   Ce module ne vérifie rien lui-même (c'est l'app qui vérifie la signature et les empreintes) : il ne sert QUE ce qui est dans le dossier, sous un nom d'empreinte
   (64 chiffres hexadécimaux) — aucun autre chemin ne sort. Ouvert à toutes les origines (le paquet est public et signé ; l'app est capacitor://localhost). */
'use strict';
const fs=require('fs'),path=require('path');
let DOSSIER=process.env.BOTS_APP||path.join(__dirname,'bots-app','publie');
const ENTETES={'Access-Control-Allow-Origin':'*','X-Content-Type-Options':'nosniff'};
function dossier(d){ if(d)DOSSIER=path.resolve(d); return DOSSIER; }
/* rend true si la requête était pour lui (réponse envoyée) */
function servir(req,res){
  const chemin=String(req.url||'').split('?')[0];
  if(chemin.indexOf('/bots-app/')!==0)return false;
  if(req.method!=='GET'&&req.method!=='HEAD'){ res.writeHead(405,ENTETES); res.end(); return true; }
  let fichier=null,type='application/json',cache='no-store';
  if(chemin==='/bots-app/manifeste.json')fichier=path.join(DOSSIER,'manifeste.json');
  else{ const m=/^\/bots-app\/f\/([0-9a-f]{64})$/.exec(chemin); if(m){ fichier=path.join(DOSSIER,'f',m[1]); type='application/octet-stream'; cache='public, max-age=31536000, immutable'; } }
  if(!fichier){ res.writeHead(404,ENTETES); res.end(); return true; }
  fs.readFile(fichier,function(e,d){
    if(e){ res.writeHead(404,Object.assign({'Cache-Control':'no-store'},ENTETES)); return res.end(); }
    res.writeHead(200,Object.assign({'Content-Type':type,'Content-Length':d.length,'Cache-Control':cache},ENTETES));
    res.end(req.method==='HEAD'?undefined:d);
  });
  return true;
}
/* ce que /sante en dit : le numéro publié (null : aucun paquet) */
function numero(){ try{ return JSON.parse(JSON.parse(fs.readFileSync(path.join(DOSSIER,'manifeste.json'),'utf8')).corps).numero; }catch(e){ return null; } }
module.exports={servir,dossier,numero};
