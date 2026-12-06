#!/usr/bin/env node
/* ===== LA TRANCHE MONTRÉE DES SONS D'UN FILM (6/12/2026, session ch1 : le son du chapitre, « sons du jeu seuls ») =====
   Le mixeur pose les sons du sons.json d'un film depuis son image 0 : l'élan (40 images) tomberait sur le plan d'avant. On recopie sons.json
   et images.json en ne gardant que les images [de, a[ du film, dans un dossier à part (le film du studio n'est pas touché) ; l'image de/de+1
   repart de 0, donc la piste « studio » du mixeur se pose à l'image du chapitre où le plan commence.
   usage : node sons-tranche.js <dossier du film> <de> <a> <dossier de sortie> */
'use strict';
const fs = require('fs'), path = require('path'), [dos, de, a, sortie] = [process.argv[2], +process.argv[3], +process.argv[4], process.argv[5]];
const S = JSON.parse(fs.readFileSync(path.join(dos, 'sons.json'), 'utf8')), I = JSON.parse(fs.readFileSync(path.join(dos, 'images.json'), 'utf8'));
S.voitures.forEach(v => { v.images = v.images.slice(de, a); });
I.images = I.images.slice(de, a);
S.tranche = I.tranche = { film: path.basename(dos), de, a };
fs.mkdirSync(sortie, { recursive: true });
fs.writeFileSync(path.join(sortie, 'sons.json'), JSON.stringify(S));
fs.writeFileSync(path.join(sortie, 'images.json'), JSON.stringify(I));
console.log('tranche', path.basename(dos), de + '–' + a, '→', sortie, '·', S.voitures.length, 'voitures,', I.images.length, 'images');
