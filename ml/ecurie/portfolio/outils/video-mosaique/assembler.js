/* (5/12/2026) LA MOSAIQUE, etape 4 : ASSEMBLE la video, sans ecran. Lance le petit serveur (serveur.js), ouvre mosaique.html?encoder=1 dans un
   navigateur du PC sans fenetre (Edge ou Chrome, --headless=new, profil jetable), suit la ligne d'etat de la page et s'arrete quand elle dit
   FINI ou ECHEC. Les MP4 arrivent dans <dossier> (celui de mosaique.json, ecrit par faire-mosaique.js).
   usage (racine du depot) : node ml/ecurie/portfolio/outils/video-mosaique/assembler.js <dossier> <labo> [--port 8767] [--essai 300] [--debit 3500000] [--debitLeger 560000] [--coupeLeger <s>] [--navigateur <chemin>]
   Le journal est <dossier>/assembler.log ; sa derniere ligne commence par FINI ou ECHEC. */
'use strict';
const fs=require('fs'),path=require('path'),{spawn,execFileSync}=require('child_process'),NV=require('./navigateur.js');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
if(A.length<2){console.error('usage : assembler.js <dossier> <labo> [--port 8767] [--essai 300]');process.exit(1);}
const DOS=path.resolve(A[0]),LABO=path.resolve(A[1]),PORT=+opt('port',8767);
const NAV=NV.trouver(opt('navigateur',null));
if(!NAV){console.error('aucun navigateur trouve : --navigateur <chemin>');process.exit(1);}
const journal=path.join(DOS,'assembler.log'),heure=()=>new Date().toTimeString().slice(0,5),dire=s=>{fs.appendFileSync(journal,'['+heure()+'] '+s+'\n');console.log(s);};
const dors=ms=>new Promise(r=>setTimeout(r,ms));
const etat=N=>NV.valeur(N,'String(window.__etat||document.getElementById("etat").textContent)');
function tuer(p){if(!p||p.exitCode!==null)return;try{if(process.platform==='win32')execFileSync('taskkill',['/pid',String(p.pid),'/T','/F'],{stdio:'ignore'});else p.kill('SIGKILL');}catch(e){}}
(async function(){
  const serveur=spawn(process.execPath,[path.join(__dirname,'serveur.js'),DOS,LABO,'--port',String(PORT)],{stdio:'ignore'});await dors(1500);
  const q=['encoder=1'];for(const k of ['essai','debit','debitLeger','coupeLeger','nom'])if(opt(k,null))q.push(k+'='+encodeURIComponent(opt(k)));
  const N=await NV.lancer(NAV,path.join(DOS,'profil-'+Date.now()),'http://127.0.0.1:'+PORT+'/mosaique.html?'+q.join('&'));
  dire('depart : '+path.basename(NAV)+' sans fenetre, '+q.join('&'));
  const t0=Date.now();let dernier='',fige=0,fin=null,n=0;
  try{
    for(;;){await dors(10000);let t=null;try{t=await etat(N);}catch(e){}
      if(t&&/^(FINI|ECHEC)/.test(t)){fin=t;break;}
      if(t===dernier)fige++;else{fige=0;dernier=t;}
      if(++n%30===0)dire('… '+String(t).slice(0,120));
      if(fige>=60){fin='ECHEC : la page est figee depuis 10 minutes ('+String(t).slice(0,120)+')';break;}
      if(Date.now()-t0>3.5*3600*1000){fin='ECHEC : plus de 3 h 30';break;}
    }
  }finally{NV.fermer(N);tuer(serveur);await dors(1000);}
  dire(fin+' ; '+Math.round((Date.now()-t0)/1000)+' s');process.exit(/^FINI \[/.test(fin)?0:1);
})().catch(e=>{dire('ECHEC : '+(e&&e.message||e));process.exit(1);});
