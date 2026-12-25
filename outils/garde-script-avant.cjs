#!/usr/bin/env node
/* LE SCRIPT DE LA VERSION D'AVANT RESTE EN LIGNE (25/12/2026) — appelé par vercel-build.sh sur .vercel-static/jouer, TOUT À LA FIN (après l'empreinte du jeu, qu'il ne doit pas changer).
   POURQUOI : une publication remplace le site d'un coup. Un joueur qui a reçu la page une seconde avant demande encore `jeu.<ancienne empreinte>.js` : 404, et le jeu ne démarre pas (vu sur le site
   le 25/12 ; la page se relit alors toute seule, voir « LE SCRIPT DISPARU » dans code/page/tete.html). Ici on évite la 404 elle-même : le script que cite la page EN LIGNE au moment de la construction est
   recopié à côté du nouveau. Un seul fichier (~7 Mo sur le site, que seuls ces joueurs-là téléchargent), jamais la chaîne des versions d'avant.
   SÛRETÉ : le nom du fichier EST l'empreinte de son contenu (publie-script-externe.cjs) ; il n'est écrit que si elle colle. Hors de Vercel (VERCEL absent) : rien, aucune requête, sauf avec --site <adresse>.
   Site muet, page inattendue, empreinte fausse : rien n'est écrit, et la publication continue (sortie 0).
   Usage : node outils/garde-script-avant.cjs <dossier publié> [--site https://…/jouer/] */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const DOS=process.argv[2],iS=process.argv.indexOf('--site');
const SITE=iS>0?process.argv[iS+1]:process.env.VERCEL?'https://car-cash-git.vercel.app/jouer/':'';
const fin=m=>{console.log('garde-script-avant : '+m);process.exit(0);};
if(!DOS||!fs.existsSync(path.join(DOS,'index.html'))){console.error('garde-script-avant : pas d\'index.html dans '+DOS);process.exit(2);}
if(!SITE)fin('hors de Vercel, rien à faire');
async function lit(u,ms){const r=await fetch(u,{signal:AbortSignal.timeout(ms),cache:'no-store'});if(!r.ok)throw new Error(r.status+' sur '+u);return Buffer.from(await r.arrayBuffer());}
(async()=>{
  const noms=[...new Set((await lit(SITE,15000)).toString('utf8').match(/jeu\.[0-9a-f]{10}\.js/g)||[])];
  if(noms.length!==1)fin('la page en ligne cite '+noms.length+' script(s) du jeu, rien écrit');
  const nom=noms[0],f=path.join(DOS,nom);
  if(fs.existsSync(f))fin(nom+' : le même script, rien à garder');
  const b=await lit(new URL(nom,SITE).href,45000),h=crypto.createHash('sha1').update(b).digest('hex').slice(0,10);
  if(nom!=='jeu.'+h+'.js')fin(nom+' : empreinte '+h+', rien écrit');
  fs.writeFileSync(f,b);fin(nom+' gardé à côté du nouveau ('+(b.length/1048576).toFixed(2)+' Mo)');
})().catch(e=>fin('site injoignable ('+(e&&e.message||e)+'), rien écrit'));
