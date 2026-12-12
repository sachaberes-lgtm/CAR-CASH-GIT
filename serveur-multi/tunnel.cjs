/* ===== OUVRIR LE SERVEUR À INTERNET (jalon 6, 2026-12-11, Sacha : « rends la partie joignable depuis l'extérieur avec un tunnel cloudflared ») =====
   `node tunnel.cjs [--port 8787] [--sans-page]` (ou LANCER-REPETITION.cmd, qui lance aussi le serveur) :
     1. trouve cloudflared (dans le PATH, sinon %LOCALAPPDATA%\Programs\cloudflared, sinon Program Files) ;
     2. attend que le serveur réponde sur ce PC, ouvre un tunnel rapide Cloudflare vers lui (aucun compte) et lit l'adresse https://….trycloudflare.com ;
     3. vérifie que le serveur répond PAR cette adresse, puis l'annonce : dans la fenêtre, dans le presse-papiers, dans journal/ADRESSE.txt, et en QR code
        dans une page que le navigateur affiche (journal/ADRESSE.html) — le téléphone la vise au lieu de taper 70 caractères ;
     4. reste ouvert : il redit toute panne du tunnel et vérifie l'adresse toutes les 30 s. Le fermer ferme l'accès.
   L'ADRESSE DE RÉPÉTITION porte `?dev=1&lecon=non` : chaque tunnel est une adresse neuve, donc une sauvegarde vide sur chaque appareil, et le 1er JOUER d'une
   sauvegarde vide est l'auto-école (le choix SOLO / SURVIVANT ne s'affiche qu'après). `lecon=non` compte la leçon comme faite ; le jeu ne l'écoute qu'avec
   `dev=` (interface/icones-fenetre.js). L'adresse nue reste celle d'un vrai nouveau joueur.
   LIMITES du tunnel rapide : l'adresse CHANGE à chaque lancement, Cloudflare ne garantit pas ce service (prévu pour les essais). Voir LISEZ-MOI.md. */
'use strict';
const {spawn,execFileSync}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http'),https=require('https'),dns=require('dns');
const QR=require('./qr.cjs');
const arg=function(n,d){ const i=process.argv.indexOf('--'+n); return i>0?process.argv[i+1]:d; };
const PORT=+arg('port',process.env.PORT||8787),SANS_PAGE=process.argv.indexOf('--sans-page')>=0,WIN=process.platform==='win32';
const JOURNAL=path.join(__dirname,'journal'),PARAMS='?dev=1&lecon=non';
const heure=function(){ return new Date().toTimeString().slice(0,8); };
const dormir=function(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); };

function trouver(){
  const C=[];
  try{ C.push.apply(C,execFileSync(WIN?'where':'which',['cloudflared'],{stdio:['ignore','pipe','ignore']}).toString().split(/\r?\n/).filter(Boolean)); }catch(e){}
  for(const d of [process.env.LOCALAPPDATA&&path.join(process.env.LOCALAPPDATA,'Programs','cloudflared'),process.env['ProgramFiles(x86)']&&path.join(process.env['ProgramFiles(x86)'],'cloudflared'),process.env.ProgramFiles&&path.join(process.env.ProgramFiles,'cloudflared')])
    if(d)C.push(path.join(d,'cloudflared.exe'));
  return C.find(function(f){ try{ return fs.statSync(f).isFile(); }catch(e){ return false; } })||null;
}
function sante(base,ips){ /* la santé du serveur par cette adresse, ou null. `ips` : aller droit à ces adresses, sans demander le nom au résolveur de la maison */
  return new Promise(function(ok){
    let fini=false; const rend=function(v){ if(!fini){ fini=true; ok(v); } };
    try{
      const o={headers:{'User-Agent':'cashcar-tunnel'}};
      if(ips&&ips.length){ const ip=ips[Math.floor(Math.random()*ips.length)]; o.lookup=function(h,op,cb){ if(typeof op==='function'){ cb=op; op={}; } if(op&&op.all)cb(null,[{address:ip,family:4}]); else cb(null,ip,4); }; }
      const r=(/^https:/.test(base)?https:http).get(base+'/sante',o,function(res){
        let b=''; res.setEncoding('utf8'); res.on('data',function(x){ b+=x; }); res.on('end',function(){ try{ const o=JSON.parse(b); rend(o&&o.ok?o:null); }catch(e){ rend(null); } }); });
      r.on('error',function(){ rend(null); }); r.setTimeout(8000,function(){ r.destroy(); rend(null); });
    }catch(e){ rend(null); }
  });
}
/* ----- LA NAISSANCE DU NOM (constaté le 11/12 : le PC ne trouvait pas l'adresse pendant 2 min, alors qu'elle marchait) -----
   Une adresse de tunnel toute neuve n'existe dans le DNS que quelques secondes après avoir été donnée. La demander trop tôt au résolveur de la maison
   (la box) lui fait RETENIR « ce nom n'existe pas » : le navigateur de ce PC dit alors « site introuvable » une à deux minutes, pendant que le téléphone
   en 4G, lui, joue. On demande donc d'abord aux serveurs de noms de trycloudflare.com EUX-MÊMES (ils ne retiennent rien, et personne d'autre n'est
   trompé), et le résolveur de la maison n'entend parler du nom qu'une fois qu'il est né. Rend ses adresses IP, ou null si on n'a pas pu le savoir. */
async function naissance(hote,maxMs){
  let serveurs=[];
  try{ const NS=await dns.promises.resolveNs(hote.split('.').slice(-2).join('.')); for(const ns of NS.slice(0,3))try{ serveurs=serveurs.concat(await dns.promises.resolve4(ns)); }catch(e){} }catch(e){}
  if(!serveurs.length)return null;
  const r=new dns.promises.Resolver({timeout:2500,tries:1}); r.setServers(serveurs.slice(0,4));
  for(const t0=Date.now();Date.now()-t0<maxMs;){ try{ const A=await r.resolve4(hote); if(A&&A.length)return A; }catch(e){} await dormir(1500); }
  return null;
}
function page(adresse){
  const jeu=adresse+'/'+PARAMS,e=function(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'); };
  return '<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>CASH CAR — adresse de la répétition</title>'
    +'<style>body{margin:0;background:#0d0f14;color:#eef1f6;font:16px/1.5 system-ui,Segoe UI,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center}'
    +'main{max-width:560px;padding:28px;text-align:center}h1{font-size:22px;letter-spacing:.08em;margin:0 0 6px}.qr{background:#fff;border-radius:18px;padding:14px;width:min(78vw,380px);margin:18px auto}'
    +'.qr svg{display:block;width:100%;height:auto}code{display:block;background:#1a1e27;border-radius:10px;padding:10px 12px;margin:8px 0;word-break:break-all;font:14px/1.4 Consolas,monospace;color:#ffd76a}'
    +'p{margin:10px 0;color:#b9c0cc}ol{text-align:left;color:#d5dae3;padding-left:22px}small{color:#7d8696}</style>'
    +'<main><h1>CASH CAR · MODE SURVIVANT</h1><p>Vise ce QR code avec l\'appareil photo du téléphone.</p><div class="qr">'+QR.svg(jeu)+'</div>'
    +'<p>ou ouvre cette adresse (téléphone et PC) :</p><code>'+e(jeu)+'</code>'
    +'<ol><li>JOUER → SURVIVANT → un pseudo → CRÉER UNE SALLE sur le PC.</li><li>Sur le téléphone : le même chemin, puis REJOINDRE avec le code à 4 lettres.</li><li>Ajoute des bots (+ BOT), JE SUIS PRÊT sur le téléphone, puis LANCER LA COURSE (l\'hôte).</li></ol>'
    +'<p><small>Adresse ouverte le '+e(new Date().toLocaleString('fr-FR'))+'. Elle change à chaque lancement et s\'éteint quand la fenêtre du tunnel se ferme.<br>La checklist : serveur-multi/REPETITION.md · le bilan mesuré : node bilan.cjs</small></p></main></html>';
}
function annoncer(adresse){
  const jeu=adresse+'/'+PARAMS,trait='  '+'═'.repeat(74);
  try{ fs.mkdirSync(JOURNAL,{recursive:true}); fs.writeFileSync(path.join(JOURNAL,'ADRESSE.txt'),jeu+'\r\n'+adresse+'/\r\n'); fs.writeFileSync(path.join(JOURNAL,'ADRESSE.html'),page(adresse)); }catch(e){}
  let colle=false; if(WIN)try{ execFileSync('clip',{input:jeu}); colle=true; }catch(e){}
  console.log('\n'+trait+'\n   LE JEU EST EN LIGNE ('+heure()+')\n\n   L\'adresse de la répétition, pour le téléphone ET pour le PC :\n\n       '+jeu+'\n');
  console.log('   · '+(SANS_PAGE?'son QR code : journal\\ADRESSE.html':'son QR code s\'ouvre dans le navigateur : vise-le avec le téléphone')+'\n   · '+(colle?'elle est dans le presse-papiers et ':'elle est ')+'dans journal\\ADRESSE.txt');
  console.log('   · sans « '+PARAMS+' » ('+adresse+'/), un appareil neuf passe d\'abord par l\'auto-école\n   · elle change à chaque lancement ; fermer cette fenêtre ferme l\'accès\n   · la checklist : REPETITION.md · après les courses : node bilan.cjs\n'+trait+'\n');
  if(!SANS_PAGE&&WIN)try{ spawn('cmd',['/c','start','',path.join(JOURNAL,'ADRESSE.html')],{detached:true,stdio:'ignore'}).unref(); }catch(e){}
}

(async function(){
  const exe=trouver();
  if(!exe){
    console.log('cloudflared est introuvable. Deux façons de l\'installer :\n'
      +'  · sans droits d\'administrateur : télécharger\n      https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe\n    et le ranger sous le nom  %LOCALAPPDATA%\\Programs\\cloudflared\\cloudflared.exe\n'
      +'  · ou, dans PowerShell :  winget install --id Cloudflare.cloudflared   (Windows demande alors d\'autoriser l\'installation)\npuis relancer.');
    process.exit(1);
  }
  const local='http://127.0.0.1:'+PORT; let s=null;
  for(let i=0;i<30&&!s;i++){ s=await sante(local); if(!s){ if(i===0)console.log('J\'attends le serveur sur le port '+PORT+'… (LANCER-SERVEUR.cmd)'); await dormir(1000); } }
  if(!s){ console.log('Le serveur ne répond pas sur http://localhost:'+PORT+' : lance LANCER-SERVEUR.cmd, puis relance ce tunnel.'); process.exit(1); }
  console.log(heure()+' serveur trouvé sur le port '+PORT+' · ouverture du tunnel ('+path.basename(path.dirname(exe))+path.sep+path.basename(exe)+')…');
  const cf=spawn(exe,['tunnel','--no-autoupdate','--url','http://localhost:'+PORT],{stdio:['ignore','pipe','pipe'],windowsHide:true});
  let adresse=null,dit=false,reste='',fin=[];
  const ligne=function(l){
    fin.push(l); if(fin.length>12)fin.shift();
    const m=/https:\/\/[a-z0-9-]+\.trycloudflare\.com/.exec(l); if(m&&!adresse){ adresse=m[0]; verifier(); return; }
    if(/Registered tunnel connection/.test(l)){ const lieu=/location=(\S+)/.exec(l); if(dit)console.log(heure()+' tunnel relié'+(lieu?' ('+lieu[1]+')':'')); }
    else if(/ ERR | WRN /.test(l)&&dit&&!/precheck|Cannot determine default origin certificate|cert\.pem/.test(l))console.log(heure()+' tunnel : '+l.replace(/^\S+\s+(ERR|WRN)\s+/,'').slice(0,200));
  };
  const lire=function(d){ reste+=d.toString(); const L=reste.split(/\r?\n/); reste=L.pop(); L.forEach(ligne); };
  cf.stdout.on('data',lire); cf.stderr.on('data',lire);
  cf.on('error',function(e){ console.log('cloudflared ne démarre pas : '+e.message); process.exit(1); });
  cf.on('exit',function(code){ console.log('\n'+heure()+' le tunnel s\'est fermé (code '+code+')'+(adresse?'':' sans donner d\'adresse :\n'+fin.join('\n'))+'\nL\'adresse n\'est plus joignable. Relancer pour en ouvrir une autre.'); process.exit(code||0); });
  const fermer=function(){ try{ cf.kill(); }catch(e){} };
  process.on('SIGINT',function(){ fermer(); process.exit(0); }); process.on('SIGTERM',function(){ fermer(); process.exit(0); }); process.on('exit',fermer);
  async function verifier(){
    console.log(heure()+' adresse reçue : '+adresse+' · j\'attends qu\'elle existe…');
    const hote=adresse.slice(8),ips=await naissance(hote,60000);
    if(!ips)await dormir(12000); else await dormir(2000); /* pas de réponse des serveurs de noms : on laisse au nom le temps de naître avant de le demander */
    /* 1. le tunnel porte-t-il jusqu'au serveur ? (droit sur les adresses trouvées : indépendant du DNS de ce PC) */
    let ok=null; for(let i=0;i<20&&!ok;i++){ ok=await sante(adresse,ips); if(!ok)await dormir(2000); }
    if(!ok)console.log(heure()+' ⚠ le serveur ne répond pas encore par cette adresse : essaie-la quand même, et regarde les lignes « tunnel : » ci-dessous.');
    /* 2. ce PC trouve-t-il le nom ? (le téléphone a son propre DNS : il n'est pas concerné) */
    let ici=null; if(ok&&ips){ for(let i=0;i<4&&!ici;i++){ ici=await sante(adresse); if(!ici)await dormir(2500); } }
    dit=true; annoncer(adresse);
    if(ok&&ips&&!ici)console.log('   ⚠ CE PC ne trouve pas encore ce nom (sa box a un temps de retard) ; le téléphone, lui, le trouve.\n     Sur ce PC, en attendant une minute ou deux : http://localhost:'+PORT+'/'+PARAMS+'  (même serveur, mêmes salles)\n');
    /* la veille : l'adresse est-elle toujours joignable de l'extérieur ? */
    let pannes=0;
    setInterval(async function(){
      const v=await sante(adresse,ips);
      if(!v){ pannes++; if(pannes===2)console.log(heure()+' ⚠ l\'adresse ne répond plus de l\'extérieur (le serveur tourne-t-il ? Internet ?)'); }
      else{ if(pannes>=2)console.log(heure()+' l\'adresse répond de nouveau'); pannes=0; }
    },30000);
  }
  setTimeout(function(){ if(!adresse)console.log(heure()+' toujours pas d\'adresse après 60 s. Les dernières lignes de cloudflared :\n'+fin.join('\n')); },60000);
})();
