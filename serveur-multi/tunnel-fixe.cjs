/* ===== L'ADRESSE FIXE ET GRATUITE DU SERVEUR (2026-12-12 soir, Sacha : « ce PC + tunnel fixe », puis « non, gratuit ») =====
   `node tunnel-fixe.cjs [--port 8787] [--une-fois]` (ou LANCER-PUBLIC.cmd, qui lance aussi le serveur) :
     1. trouve Tailscale (déjà installé et connecté sur ce PC) et lit le nom fixe de la machine : https://<machine>.<réseau>.ts.net ;
     2. ouvre « Funnel » vers le serveur de salles (`tailscale funnel --bg <port>`) : cette adresse est alors joignable de tout Internet, sans compte en
        plus, sans nom de domaine, et elle ne change jamais. C'est elle qui est dans `MULTI.ADRESSE` (code/multi/multi-coeur.js) ;
     3. GARDE LA LIAISON DIRECTE. Mesuré le 12/12 : laissé à lui-même, Funnel fait passer les joueurs par un relais (533 ms d'aller-retour médian, des
        pointes à 2 s : injouable). Dès qu'on demande une liaison directe avec ses points d'entrée (`tailscale ping --until-direct`), le même tunnel
        tombe à 70 ms (p90 100 ms). Toutes les 10 s ce gardien regarde donc les points d'entrée : ceux qui servent des joueurs par un relais
        sont remis en direct, et seulement ceux-là ;
     4. vérifie que le serveur répond PAR l'adresse publique (en allant droit à son adresse Internet, pas par le réseau privé de ce PC) et le redit.
   Le fermer ne ferme PAS l'accès (Funnel reste ouvert en arrière-plan) : pour fermer, `tailscale funnel --https=443 off` (LANCER-PUBLIC.cmd le dit).
   Sans ce gardien l'adresse marche encore, mais lentement. */
'use strict';
const {execFile,execFileSync}=require('child_process'),fs=require('fs'),path=require('path'),http=require('http'),https=require('https');
const arg=function(n,d){ const i=process.argv.indexOf('--'+n); return i>0?process.argv[i+1]:d; };
const PORT=+arg('port',process.env.PORT||8787),UNE_FOIS=process.argv.indexOf('--une-fois')>=0,WIN=process.platform==='win32';
const JOURNAL=path.join(__dirname,'journal');
const heure=function(){ return new Date().toTimeString().slice(0,8); };
const dormir=function(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); };

function trouver(){
  const C=[];
  try{ C.push.apply(C,execFileSync(WIN?'where':'which',['tailscale'],{stdio:['ignore','pipe','ignore']}).toString().split(/\r?\n/).filter(Boolean)); }catch(e){}
  for(const d of [process.env.ProgramFiles,process.env['ProgramFiles(x86)']])if(d)C.push(path.join(d,'Tailscale','tailscale.exe'));
  return C.find(function(f){ try{ return fs.statSync(f).isFile(); }catch(e){ return false; } })||null;
}
function lance(exe,args,ms){ /* la sortie d'une commande tailscale ({code, texte}), jamais d'exception */
  return new Promise(function(ok){ execFile(exe,args,{timeout:ms||15000,windowsHide:true,maxBuffer:1<<24},function(e,so,se){ ok({code:e?(e.code||1):0,texte:String(so||'')+String(se||'')}); }); });
}
async function etat(exe){ const r=await lance(exe,['status','--json']); try{ return JSON.parse(r.texte); }catch(e){ return null; } }
function entrees(S){ return Object.values((S&&S.Peer)||{}).filter(function(p){ return p.HostName==='funnel-ingress-node'&&p.TailscaleIPs&&p.TailscaleIPs.length; }); }
/* l'adresse Internet du nom (par le DNS public, en https : le résolveur de ce PC répond par le réseau privé, ce qui ne prouve rien) */
function adressesPubliques(nom){
  return new Promise(function(ok){
    const q=https.get({host:'cloudflare-dns.com',path:'/dns-query?name='+encodeURIComponent(nom)+'&type=A',headers:{accept:'application/dns-json'},timeout:8000},function(r){
      let b=''; r.on('data',function(d){ b+=d; }); r.on('end',function(){ try{ ok((JSON.parse(b).Answer||[]).filter(function(a){ return a.type===1; }).map(function(a){ return a.data; })); }catch(e){ ok([]); } }); });
    q.on('error',function(){ ok([]); }); q.on('timeout',function(){ q.destroy(); ok([]); });
  });
}
function santePublique(nom,ip){ /* /sante demandé à l'entrée publique `ip` : {ok, ms} */
  return new Promise(function(ok){
    const t0=Date.now(); let fini=false; const rend=function(v){ if(!fini){ fini=true; ok(v); } };
    const q=https.get({host:nom,path:'/sante',servername:nom,timeout:10000,lookup:function(h,o,cb){ if(o&&o.all)cb(null,[{address:ip,family:4}]); else cb(null,ip,4); }},function(r){
      let b=''; r.on('data',function(d){ b+=d; }); r.on('end',function(){ let j=null; try{ j=JSON.parse(b); }catch(e){} rend({ok:!!(j&&j.ok),ms:Date.now()-t0,sante:j}); }); });
    q.on('error',function(){ rend({ok:false,ms:Date.now()-t0}); }); q.on('timeout',function(){ q.destroy(); rend({ok:false,ms:Date.now()-t0}); });
  });
}
function santeLocale(){ return new Promise(function(ok){ http.get('http://127.0.0.1:'+PORT+'/sante',function(r){ r.resume(); ok(r.statusCode===200); }).on('error',function(){ ok(false); }); }); }

(async function(){
  const exe=trouver();
  if(!exe){ console.log('Tailscale est introuvable sur ce PC. Installe-le (tailscale.com), connecte-toi, puis relance.'); process.exit(1); }
  let S=await etat(exe);
  if(!S||S.BackendState!=='Running'||!S.Self||!S.Self.DNSName){ console.log('Tailscale n\'est pas connecté (état : '+(S&&S.BackendState)+'). Ouvre Tailscale, connecte-toi, puis relance.'); process.exit(1); }
  const nom=String(S.Self.DNSName).replace(/\.$/,''),adresse='https://'+nom,ws='wss://'+nom;
  for(let i=0;i<40&&!(await santeLocale());i++){ if(i===0)console.log('J\'attends le serveur de salles sur le port '+PORT+'…'); await dormir(1500); }
  if(!(await santeLocale())){ console.log('Le serveur de salles ne répond pas sur le port '+PORT+' : lance LANCER-SERVEUR.cmd d\'abord.'); process.exit(1); }
  const f=await lance(exe,['funnel','--bg',String(PORT)],40000);
  if(!/Funnel started|Available on the internet/i.test(f.texte)){ console.log('Funnel ne s\'est pas ouvert :\n'+f.texte.trim()+'\n(S\'il demande de l\'autoriser, ouvre le lien qu\'il donne, accepte, puis relance.)'); process.exit(1); }
  try{ fs.mkdirSync(JOURNAL,{recursive:true}); fs.writeFileSync(path.join(JOURNAL,'ADRESSE-FIXE.txt'),adresse+'\n'+ws+'\n'); }catch(e){}
  console.log('\n  L\'ADRESSE FIXE DU SERVEUR : '+adresse+'\n  (dans le jeu : '+ws+')\n');

  let tour=0,derniere='';
  const directe=async function(p){ const r=await lance(exe,['ping','--until-direct','--c','6','--timeout','2s',p.TailscaleIPs[0]],16000); const L=r.texte.trim().split(/\r?\n/).filter(function(l){ return /pong from/.test(l); }),d=L.length?L[L.length-1]:''; return !!d&&!/via DERP/.test(d); }; /* le dernier « pong » dit par où il est passé */
  /* UNE PASSE (toutes les 10 s) : seuls les points d'entrée qui SERVENT en ce moment et passent par un relais sont remis en direct. (Le 12/12, une
     1re version redemandait la liaison à tous les points d'entrée d'Europe à chaque passe : le tunnel devenait instable, des réponses à 18 s. Le trafic
     des joueurs suffit à garder une liaison directe une fois qu'elle existe.) Une fois par minute : le serveur répond-il par Internet ? */
  const passe=async function(){
    S=await etat(exe); const E=entrees(S),A=E.filter(function(p){ return p.Active&&!p.CurAddr; }); let refaites=0;
    for(let i=0;i<A.length;i+=4)await Promise.all(A.slice(i,i+4).map(function(p){ return directe(p).then(function(ok9){ if(ok9)refaites++; }); }));
    let r={ok:true};
    if(refaites||tour%6===0){
      if(refaites)S=await etat(exe);
      const E2=entrees(S),act=E2.filter(function(p){ return p.Active; }),d2=act.filter(function(p){ return p.CurAddr; }).length;
      let sp=null; if(tour%6===0){ const ips=await adressesPubliques(nom); if(ips.length)sp=await santePublique(nom,ips[(tour/6)%ips.length]); r.ok=!!(sp&&sp.ok); }
      const ligne=(sp?(sp.ok?'répond par Internet en '+sp.ms+' ms':'NE RÉPOND PAS par Internet')+' · ':'')+'points d\'entrée qui servent : '+act.length+', en direct : '+d2+(sp&&sp.sante?' · '+sp.sante.voitures+' voiture(s), '+sp.sante.salles+' salle(s)':'');
      if(refaites||ligne!==derniere||tour%30===0){ console.log('['+heure()+'] '+ligne+(refaites?' · '+refaites+' remise(s) en direct':'')); derniere=ligne; }
    }
    tour++;
    return r;
  };
  const r=await passe();
  if(UNE_FOIS)process.exit(r.ok?0:1);
  console.log('Laisse cette fenêtre ouverte : elle garde la liaison rapide. (La fermer ne coupe pas l\'accès : `tailscale funnel --https=443 off` le coupe.)');
  for(;;){ await dormir(10000); try{ await passe(); }catch(e){ console.log('['+heure()+'] passe ratée : '+e.message); } }
})();
