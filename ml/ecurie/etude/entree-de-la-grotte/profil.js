#!/usr/bin/env node
/* ===== QUESTION 2a : LE TRACE DES TROIS PREMIERS KILOMETRES (29/11/2026, session principale) =====
   Aucune course jouee. Lit le trace enregistre (routes[r].P : x, y, z, cap, pente, devers, envers, un point tous les « pas » m) de TOUTES les
   grottes et de tous les canyons des parties gardees de l'essai du handicap (six pilotes, 288 parties), et dessine, route par route, les 3 premiers
   kilometres en cases de 100 m :
     .  presque droit (le cap tourne de moins de 2 degres sur les 100 m)
     g/d  virage doux a gauche/droite (2 a 8 degres sur 100 m, rayon > 700 m)
     G/D  virage franc (8 degres ou plus sur 100 m : rayon < 700 m)
     ^/v  pente : la route monte / descend de plus de 8 % (marque seulement si la case est droite)
     @  la route est hors de l'endroit (envers non nul)
   Le palier de construction = le palier a l'entree sur la route (meme regle que murs-des-maps-fermees/commun.js).
   Le code du jeu (code/maps/grottes-1.js:449-450, lu, pas modifie) dit : la grotte commence par une « bande d'adaptation » de 3,6 s de croisiere
   (bandeL(170*KM,0,3,6) : 3,6 x vPalier()), dont la seconde moitie tourne de 12 degres, puis LA MINE (galerie etroite, demi-largeur d'air 44 m
   pour une route de 28 m de demi-largeur, plafond a 33 m) avec trois virages en S (a, -1,25 a, 0,7 a ; a = 32 a 42 degres ; rayon 1,55 a 1,7 rM).
   Ce script mesure si le trace enregistre le confirme : l'abscisse du premier virage franc apres la bande, par palier.
   usage (depuis ce dossier) : node profil.js    sorties : sorties/profil.txt, sorties/profil.json */
'use strict';
const fs=require('fs'),path=require('path');
const K=require('./commun'),C9=require(path.join(K.ETUDE,'murs-des-maps-fermees','commun'));
const L=[],say=s=>{L.push(s);console.log(s);},out=[];
const PILOTES=fs.readdirSync(C9.PARTIES).filter(d=>fs.statSync(path.join(C9.PARTIES,d)).isDirectory());
/* cap horizontal (degres) entre deux points ; on deroule pour suivre les tours complets */
function profil(route,sMax){const P=route.P,pas=route.pas,n=Math.min(P.length,Math.floor(sMax/pas)+2),cap=[];let prev=null,off=0;
  for(let k=0;k+1<n;k++){const a=P[k],b=P[k+1];let c=Math.atan2(b[0]-a[0],b[2]-a[2])*180/Math.PI;if(prev!=null){while(c+off-prev>180)off-=360;while(c+off-prev<-180)off+=360;}c+=off;cap.push(c);prev=c;}
  const cases=[],par=Math.round(100/pas);
  for(let i=0;(i+1)*par<cap.length;i++){const d=cap[(i+1)*par]-cap[i*par],k0=i*par,k1=(i+1)*par;
    const dy=P[k1][1]-P[k0][1],h=Math.hypot(P[k1][0]-P[k0][0],P[k1][2]-P[k0][2])||1,pente=dy/h;
    const env=P.slice(k0,k1+1).some(p=>p[6]);
    /* signe : le cap est mesure dans le repere du monde ; on ne cherche pas quel signe est « gauche », seulement le changement de sens */
    let c=Math.abs(d)<2?'.':Math.abs(d)<8?(d>0?'g':'d'):(d>0?'G':'D');
    if(c==='.'&&pente>.08)c='^';else if(c==='.'&&pente<-.08)c='v';if(env)c='@';
    cases.push({c,d:+d.toFixed(1),pente:+pente.toFixed(3)});}
  return cases;}
for(const pil of PILOTES){for(const g of C9.partiesDe(pil)){const c=g.partie,pal=C9.palierAuTemps(c),iR=c.cols.indexOf('r'),entree={};
  for(const e of c.ech)if(entree[e[iR]]===undefined)entree[e[iR]]=e[0];
  c.routes.forEach((r,i)=>{if((r.carte!=='grotte'&&r.carte!=='canyon')||!r.P||entree[i]===undefined)return;
    const N=pal(entree[i]),cs=profil(r,3000);
    /* le premier virage franc apres 600 m, et la premiere case ou le sens du virage franc s'inverse (le S) */
    let k1=cs.findIndex((x,j)=>j>=6&&(x.c==='G'||x.c==='D'));
    out.push({pilote:pil,graine:g.graine,r:i,carte:r.carte,palier:N,L:r.L,dessin:cs.map(x=>x.c).join(''),premierFranc_m:k1>=0?k1*100:null,cases:cs});});}}
for(const carte of ['grotte','canyon']){say('\n=== '+carte.toUpperCase()+' : les 3 premiers km, une case = 100 m (0 a gauche) ===');
  for(const [a,b] of [[1,10],[11,20],[21,25],[26,30]]){const R=out.filter(x=>x.carte===carte&&x.palier>=a&&x.palier<=b);if(!R.length)continue;
    const f=R.map(x=>x.premierFranc_m).filter(x=>x!=null);
    say('\npaliers '+a+'-'+b+' : '+R.length+' routes ; premier virage franc apres 600 m : mediane '+K.med(f)+' m (min '+Math.min(...f)+', max '+Math.max(...f)+') ; routes sans virage franc avant 3 km : '+(R.length-f.length));
    say('          0         1 km      2 km      3 km');
    for(const x of R.slice().sort((u,v)=>u.palier-v.palier).slice(0,carte==='grotte'&&a>=21?40:12))say(('p'+x.palier+' '+x.pilote.slice(0,6)).padEnd(10)+x.dessin);}}
fs.writeFileSync(path.join(__dirname,'sorties','profil.json'),JSON.stringify(out.map(x=>{const y=Object.assign({},x);delete y.cases;return y;}),null,0)+'\n');
fs.writeFileSync(path.join(__dirname,'sorties','profil.txt'),L.join('\n')+'\n');
