/* LE PAQUET DE BOTS DE L'APP CÔTÉ SERVEUR (2026-12-16, session maj-bots-serveur) : node tests/bots-app.cjs
   Le vrai serveur (demarrer) sert-il /bots-app/ comme l'app l'attend, et rien d'autre ? Le manifeste publié est-il bien signé pour la clé embarquée
   dans le jeu (code/multi/bots-maj.js, BOTSMAJ.CLE) ? Le banc dans le vrai jeu (Chrome) : outils/multi/banc-bots-app.cjs. */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {demarrer}=require('../serveur.cjs');
const DIR=path.join(__dirname,'..','bots-app','publie');
let ok=0,ko=0; const t=(nom,c,d)=>{ c?ok++:ko++; console.log((c?'✓ ':'✗ ')+nom+(d!==undefined?'  '+JSON.stringify(d):'')); };
(async()=>{
  const s=await demarrer({port:0,journal:null,jeu:''}); const B='http://127.0.0.1:'+s.port;
  try{
    const r=await fetch(B+'/bots-app/manifeste.json'); const txt=await r.text();
    t('manifeste servi (200, JSON, no-store, CORS *)',r.status===200&&/json/.test(r.headers.get('content-type'))&&r.headers.get('cache-control')==='no-store'&&r.headers.get('access-control-allow-origin')==='*',{status:r.status});
    const man=JSON.parse(txt),c=JSON.parse(man.corps);
    const cle=(fs.readFileSync(path.join(__dirname,'..','..','code','multi','bots-maj.js'),'utf8').match(/CLE:'([A-Za-z0-9+/=]+)'/)||[])[1];
    const pub=crypto.createPublicKey({key:Buffer.from(cle,'base64'),format:'der',type:'spki'});
    t('signature bonne pour la clé embarquée dans le jeu',crypto.verify('sha256',Buffer.from(man.corps,'utf8'),{key:pub,dsaEncoding:'ieee-p1363'},Buffer.from(man.sig,'base64')),{numero:c.numero});
    t('format et contrat',c.format==='bots-app-1'&&c.contrat===1);
    for(const f of c.fichiers){ const q=await fetch(B+'/bots-app/f/'+f.h),b=Buffer.from(await q.arrayBuffer());
      t('fichier '+f.f+' : taille, empreinte, cache immuable',q.status===200&&b.length===f.o&&crypto.createHash('sha256').update(b).digest('hex')===f.h&&/immutable/.test(q.headers.get('cache-control')||'')); }
    const code=async u=>(await fetch(B+u)).status;
    t('empreinte inconnue → 404',await code('/bots-app/f/'+'0'.repeat(64))===404);
    t('chemins hors empreinte → 404',(await Promise.all(['/bots-app/f/..%2F..%2Fserveur.cjs','/bots-app/../serveur.cjs','/bots-app/f/abc','/bots-app/','/bots-app/source/logique.js'].map(code))).every(x=>x===404));
    t('POST → 405',(await fetch(B+'/bots-app/manifeste.json',{method:'POST'})).status===405);
    t('/sante répond toujours',(await code('/sante'))===200);
  }finally{ await s.fermer(); }
  console.log('\n'+(ko?'✗':'✓')+' '+ok+' justes, '+ko+' faux'); process.exit(ko?1:0);
})().catch(e=>{ console.error(e); process.exit(2); });
