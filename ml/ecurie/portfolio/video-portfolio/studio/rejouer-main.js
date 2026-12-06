#!/usr/bin/env node
/* ===== REJOUER A LA MAIN DE SON ENREGISTREMENT (6/12/2026, studio de la video portfolio) =====
   ml/labo/rejouer.js tel quel (rien n'est change dans ml/), mais avec la main du rejeu posee avant (main-du-rejeu.js) : une course a main de
   robot 3,2 se rejoue en regardant le jeu toutes les 3 images, comme elle a ete faite. tourner.js passe par ici pour la reference sans ecran.
   usage : node rejouer-main.js <rejeu.json> [--serie etat.json]   (memes sorties que rejouer.js) */
'use strict';
const fs=require('fs'),path=require('path');
const ML=path.resolve(__dirname,'..','..','..','..');
const f=process.argv[2];if(!f||!fs.existsSync(f)){console.log('usage : node rejouer-main.js <rejeu.json> [--serie etat.json]');process.exit(1);}
const m=require('./main-du-rejeu').poserMain(require(path.join(ML,'bot','doigts')).HUMAIN,JSON.parse(fs.readFileSync(f,'utf8')));
if(m)console.log('main du rejeu : robot, decision toutes les '+m.decision+' images, appui '+m.appui+', repos '+m.repos);
process.argv=[process.argv[0],path.join(ML,'labo','rejouer.js')].concat(process.argv.slice(2));
require(path.join(ML,'labo','rejouer.js'));
