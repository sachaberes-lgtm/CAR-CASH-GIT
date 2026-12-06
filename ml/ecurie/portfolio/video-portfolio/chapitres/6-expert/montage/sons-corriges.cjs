#!/usr/bin/env node
/* ===== CHAPITRE 6 : LE SONS.JSON CORRIGE D'UN FILM DU STUDIO (6/12/2026, session ch6 ; verdict essai v2, point 4 : « la copie corrigee tiree
   des trajectoires est ACCORDEE en attendant le correctif du studio ») =====
   Le sons.json du studio porte km/h = 0 et argent = 0 pour toutes les voitures. On les refait depuis les trajectoires sans ecran, chacune a SON
   temps de course (temps de l'hote + avance) :
     km/h   = le compteur du jeu au sol : kmh x vm (code/moteur/enregistreur-jeu.js : kmh = |vA| x SPD x 3,6 ; vm = vitMult) ; -1 en vol (jamais affiche) ;
     argent = le nombre de pieces ramassees (evenements « piece ») : ne sert qu'a poser les sons de piece au mixeur.
   Avec --garder <fichier.json> ({garder:[[de,a),…]] en images du film), seules ces images sont gardees, bout a bout (sons.json ET images.json) :
   le son se fait alors directement a la longueur du montage.
   usage : node sons-corriges.cjs <dossier du film> <labo des trajectoires> <dossier de sortie> [--garder <fichier.json>] */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const [FILM,LABO,SORTIE]=A;
const S=JSON.parse(fs.readFileSync(path.join(FILM,'sons.json'),'utf8')),IM=JSON.parse(fs.readFileSync(path.join(FILM,'images.json'),'utf8'));
const av=IM.avance||IM.voitures.map(()=>0);
const LISTE=[];if(opt('garder')){for(const [a,b] of JSON.parse(fs.readFileSync(opt('garder'),'utf8')).garder)for(let i=a;i<b;i++)LISTE.push(i);}
else for(let i=0;i<IM.images.length;i++)LISTE.push(i);
const apres=(L,t)=>{let lo=0,hi=L.length;while(lo<hi){const m=(lo+hi)>>1;if(L[m]<=t)lo=m+1;else hi=m;}return lo;};
const bilan=[];
S.voitures.forEach((v,k)=>{
  const f=path.join(LABO,'trajectoires',v.rejeu+'.json'),T=fs.existsSync(f)?JSON.parse(fs.readFileSync(f,'utf8')):JSON.parse(zlib.gunzipSync(fs.readFileSync(f+'.gz')));
  const c=n=>T.cols.indexOf(n),iT=c('t'),iK=c('kmh'),iV=c('vm'),iM=c('m'),ts=T.ech.map(r=>r[iT]),pc=T.ev.filter(e=>e[1]==='piece').map(e=>e[0]).sort((a,b)=>a-b);
  let vol=0;const kmhStudio=v.images.some(x=>+x[3]>0),argentStudio=v.images.some(x=>+x[2]>0);   /* studio 62ad55a0a et apres : km/h exacts, gardes tels quels */
  v.images=LISTE.map(i=>{const x=v.images[i].slice(),tc=IM.images[i].course+(av[k]||0),r=T.ech[Math.max(0,apres(ts,tc)-1)];
    if(!kmhStudio)x[3]=r[iM]===0?Math.round(r[iK]*(iV>=0?r[iV]:1)):-1;if(x[0]!==1||x[3]<0)vol++;if(!argentStudio)x[2]=apres(pc,tc);return x;});
  bilan.push(v.rejeu+' : '+vol+' images en vol, km/h '+(kmhStudio?'du studio':'refaits')+', argent '+(argentStudio?'du studio':'refait')+', '+(v.images[v.images.length-1][2]-v.images[0][2])+' pieces');});
S.aide=(S.aide||'')+' || ch6 '+new Date().toISOString().slice(0,10)+' : COPIE CORRIGEE (sons-corriges.cjs) : km/h = le compteur du jeu (kmh x vm de la trajectoire, au sol ; -1 en vol), argent = le nombre de pieces ramassees, au temps de course de chaque voiture'+(opt('garder')?' ; seules les images gardees ('+opt('garder')+')':'')+'.';
IM.images=LISTE.map(i=>IM.images[i]);
fs.mkdirSync(SORTIE,{recursive:true});
fs.writeFileSync(path.join(SORTIE,'sons.json'),JSON.stringify(S));fs.writeFileSync(path.join(SORTIE,'images.json'),JSON.stringify(IM));
console.log(LISTE.length+' images\n'+bilan.join('\n'));
