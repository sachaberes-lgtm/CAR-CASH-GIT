#!/usr/bin/env node
/* CASH CAR — prépare les images sources de @capacitor/assets (dossier assets/), puis `npx capacitor-assets generate --ios`
   en tire l'icône de l'app et l'écran de lancement (npm run icones fait les deux).
   · assets/icon-only.png  (1024 × 1024, SANS transparence — Apple refuse une icône avec un canal alpha) : rendu de
     ressources/icon.svg, le mot-symbole pixel CASH CAR, aplati sur le fond nuit du jeu ;
   · assets/splash.png et splash-dark.png (2732 × 2732) : NOIR UNI (2026-11-07, Sacha : « sur la version mobile quand on lance il y a
     un écran CASH CAR avec des néons au tout début, enlève-le ») : l'app s'ouvre sur le même noir que la 1re image du jeu (#splash,
     background:#000), sans titre ni grille néon. L'ancienne image reste dans ressources/lancement-2732.png, inutilisée.
   ⚠ icon.svg du dossier du jeu est l'émoji 💰 d'Apple (image protégée) : on ne s'en sert pas. */
'use strict';
const fs=require('fs'),path=require('path'),sharp=require('sharp');
const R=path.join(__dirname,'ressources'),A=path.join(__dirname,'assets'),FOND={r:18,g:8,b:31}; // #12081f
fs.mkdirSync(A,{recursive:true});
(async()=>{
  /* (2026-12-12, Sacha : « ajoute l'icône d'app que Léo a faite ») l'icône = ressources/icone-1024.png, la voiture qui explose de Léo (fond blanc, déjà sans transparence) ; icon.svg n'est plus la source */
  await sharp(path.join(R,'icone-1024.png')).resize(1024,1024).flatten({background:{r:255,g:255,b:255}}).removeAlpha().png().toFile(path.join(A,'icon-only.png'));
  for(const n of['splash.png','splash-dark.png'])
    await sharp({create:{width:2732,height:2732,channels:3,background:{r:0,g:0,b:0}}}).png().toFile(path.join(A,n));
  const m=await sharp(path.join(A,'icon-only.png')).metadata();
  if(m.width!==1024||m.height!==1024||m.hasAlpha)throw new Error('icône non conforme : '+JSON.stringify({w:m.width,h:m.height,alpha:m.hasAlpha}));
  console.log('✓ assets/ : icon-only.png 1024 × 1024 sans transparence, splash.png, splash-dark.png 2732 × 2732');
})().catch(e=>{console.error('✗ generer-icones : '+e.message);process.exit(1);});
