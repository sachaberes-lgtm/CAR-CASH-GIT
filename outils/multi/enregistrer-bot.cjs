#!/usr/bin/env node
/* ===== ENREGISTRER LES BOTS DU MULTIJOUEUR (2026-12-10, Sacha : « branchement minimal des bots, dossier/JSON facile à remplacer » · « enregistré puis direct ») =====
   Fait rouler les pilotes de ml/paquet/ dans le VRAI jeu sans écran, sur LA ROUTE D'UNE SALLE (la graine de salle, son plan de zones, ses paliers, ni départ
   avancé ni seconde chance : MULTI.horsLigne, code/multi/multi-coeur.js), et écrit ce que les joueurs de cette salle auraient reçu d'eux : leurs poses,
   10 fois par seconde, jusqu'à leur mort. Le serveur (serveur-multi/bots.cjs) rejoue ces fichiers tels quels.

     node outils/multi/enregistrer-bot.cjs --ecurie <dossier> [--carte nuages] [--graine 12345 …] [--nombre 1] [--pilote tout-public …]
                                           [--variantes 2] [--tmax 180] [--regime allege] [--sortie serveur-multi/bots]

   --ecurie    la racine d'un arbre qui contient ml/bot/piloter.js, ml/reel/ et ml/paquet/ (branche bots-ecurie). Par défaut ce dépôt, s'il les a.
               L'outil ne MODIFIE AUCUN de ces fichiers et ne touche ni modele.js, ni yeux.js, ni doigts.js : il les charge.
               ⚠ piloter.js lit le jeu dans <ecurie>/VERSION PRINCIPALE et <ecurie>/code : ce doit être LE JEU DE CETTE BRANCHE (celui qui a MULTI),
               donc soit l'arbre lui-même, soit des liens vers ce dépôt (mklink /J).
   --graine    la graine de SALLE (répétable). Sans elle : --nombre graines tirées au hasard.
   --pilote    un niveau de ml/paquet/index.json (tout-public, expert) ou le chemin d'un cerveau (répétable). Sans lui : tous ceux du paquet.
   --variantes le même pilote rejoue la route avec une autre main (le hasard de ses gestes et du jeu) : autant de bots différents par pilote.
   --palier    le palier de départ de la salle (1 à 30, 1 par défaut) : la piste ET le moteur des bots. Un fichier par palier (…-p3.json).
   --tmax      secondes de jeu au plus ; un bot encore en vie à la fin « abandonne » à cette seconde-là.

   Un fichier par route : <sortie>/<carte>-<graine>.json (format route-bots-1, voir bots.cjs). Un bot du même nom y est remplacé, les autres gardés.
   Sort avec 0 si au moins une trace a été écrite. */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const RACINE=path.join(__dirname,'..','..');
const A={ecurie:null,carte:'nuages',graines:[],nombre:1,pilotes:[],variantes:2,tmax:180,regime:'allege',palier:1,classe:null,sortie:path.join(RACINE,'serveur-multi','bots')};
for(let i=2;i<process.argv.length;i++){
  const k=process.argv[i],v=process.argv[i+1];
  if(k==='--ecurie'){ A.ecurie=v; i++; } else if(k==='--carte'){ A.carte=v; i++; } else if(k==='--graine'){ A.graines.push(+v>>>0); i++; }
  else if(k==='--nombre'){ A.nombre=Math.max(1,+v|0); i++; } else if(k==='--pilote'){ A.pilotes.push(v); i++; } else if(k==='--variantes'){ A.variantes=Math.max(1,+v|0); i++; }
  else if(k==='--classe'){ A.classe=/^[EDCBAS]$/.test(String(v))?String(v):null; i++; } /* (12/12) la classe des bots de ce passage (ml/paquet/echelle/classes.json) : le serveur ne les donne qu'aux salles de cette classe */
  else if(k==='--palier'){ A.palier=Math.max(1,Math.min(30,+v|0)); i++; }
  else if(k==='--tmax'){ A.tmax=Math.max(5,+v|0); i++; } else if(k==='--regime'){ A.regime=v==='max'?'max':'allege'; i++; } else if(k==='--sortie'){ A.sortie=path.resolve(v); i++; }
  else{ console.error('option inconnue : '+k); process.exit(2); }
}
const ECURIE=path.resolve(A.ecurie||process.env.ECURIE||RACINE);
if(!fs.existsSync(path.join(ECURIE,'ml','bot','piloter.js'))){ console.error('pas de ml/bot/piloter.js sous '+ECURIE+' : donner --ecurie (un arbre de la branche bots-ecurie)'); process.exit(2); }
const P=require(path.join(ECURIE,'ml','bot','piloter.js'));

/* ----- les pilotes ----- */
const INDEX=(function(){ try{ return JSON.parse(fs.readFileSync(path.join(ECURIE,'ml','paquet','index.json'),'utf8')); }catch(e){ return {bots:[]}; } })();
const voulus=A.pilotes.length?A.pilotes:INDEX.bots.map(function(b){ return b.niveau; });
const PILOTES=voulus.map(function(n){
  const b=INDEX.bots.find(function(x){ return x.niveau===n; });
  const fichier=b?path.join(ECURIE,'ml','paquet',b.pilote):path.resolve(n);
  if(!fs.existsSync(fichier)){ console.error('pilote introuvable : '+n); process.exit(2); }
  return {nom:b?b.niveau:path.basename(fichier,'.js'),id:b?b.id:null,fichier:fichier,source:b?('ml/paquet/'+b.pilote):path.basename(fichier)};
});
if(!PILOTES.length){ console.error('aucun pilote (ml/paquet/index.json vide ?)'); process.exit(2); }
const GRAINES=A.graines.length?A.graines:Array.from({length:A.nombre},function(){ return crypto.randomInt(1,2147483647); });

/* ----- le jeu ----- */
const t00=Date.now();
const J=P.ouvrir({regime:A.regime});
if(!J.ev('typeof MULTI==="object"&&typeof MULTI.horsLigne==="function"')){ console.error('ce jeu n\'a pas MULTI.horsLigne : '+path.join(ECURIE,'VERSION PRINCIPALE')+' doit être le jeu de la branche multijoueur'); process.exit(2); }
/* à chaque départ (resetGame, appelé par le jeu sans écran), la route de la salle est posée d'abord */
J.ev('(function(){ const r0=resetGame; resetGame=function(){ const h=window.__mjHL; if(h)MULTI.horsLigne(h.graine,h.carte,h.palier); const x=r0.apply(this,arguments); if(h)MULTI.moteur(); return x; }; return 1; })()');
const PROTO=J.ev('MULTI.PROTO')|0;
let actif=false,img=0,releves=null,mortA=-1,pisteDepart=null;
/* la mort est guettée à CHAQUE image (son heure à 17 ms près) ; la pose est relevée toutes les 6 images */
const mortVue=function(){ if(mortA<0&&J.ev('mode==="boom"||gameOver'))mortA=Math.round(img*1000/60); return mortA>=0; };
const prendre=function(){ if(mortVue())return; releves.t.push(Math.round(img*1000/60)); releves.e.push(JSON.parse(J.ev('JSON.stringify(MULTI.pose())'))); };
const empreinte=function(){
  const K=J.g.sandbox.__TRK(),h=crypto.createHash('sha1');
  h.update(K.NP+'|'+Math.round(K.L*100)+'|');
  for(let i=0;i<K.NP;i+=5){ const p=K.pts[i]; h.update(Math.round(p.x*100)+','+Math.round(p.y*100)+','+Math.round(p.z*100)+';'); }
  return {sha:h.digest('hex').slice(0,12),L:Math.round(K.L),NP:K.NP};
};
const lancer0=J.lancer,image0=J.image;
/* un relevé toutes les 6 images (10 par seconde) : le serveur interpole entre deux, comme les joueurs entre deux poses reçues */
J.lancer=function(){ actif=false; const x=lancer0.apply(J,arguments); try{ pisteDepart=empreinte(); pisteDepart.vue=String(J.ev('LVL.cur?LVL.cur.carte+"/"+LVL.cur.meteo:"?"')); }catch(e){ pisteDepart=null; } img=0; mortA=-1; actif=true; prendre(); return x; };
J.image=function(){ const x=image0.apply(J,arguments); if(actif&&mortA<0){ img++; if(img%6===0)prendre(); else mortVue(); } return x; };
console.log('jeu '+J.version+' ('+A.regime+') ouvert en '+((Date.now()-t00)/1000).toFixed(1)+' s · pilotes : '+PILOTES.map(function(p){ return p.nom; }).join(', ')+' · carte '+A.carte+' · palier '+A.palier+' · '+GRAINES.length+' route(s) × '+A.variantes+' main(s)');

/* ----- les courses ----- */
let ecrites=0;
fs.mkdirSync(A.sortie,{recursive:true});
for(const graine of GRAINES){
  J.ev('window.__mjHL='+JSON.stringify({graine:graine,carte:A.carte,palier:A.palier})+';1');
  const bots=[]; let piste=null,carteVue=null;
  for(const pil of PILOTES){
    let cerveau; try{ cerveau=P.charger(pil.fichier); }catch(e){ console.log('  '+pil.nom+' : cerveau refusé ('+(e&&e.message)+')'); continue; }
    for(let v=0;v<A.variantes;v++){
      releves={t:[],e:[]}; const t0=Date.now(); let panne=null;
      try{ P.course(J,cerveau,(graine+7919*v)>>>0,{carte:A.carte,tmax:A.tmax}); }catch(e){ panne=e&&e.message||String(e); }
      actif=false;
      if(pisteDepart){ if(!piste){ piste={sha:pisteDepart.sha,L:pisteDepart.L,NP:pisteDepart.NP}; carteVue=pisteDepart.vue; } else if(piste.sha!==pisteDepart.sha){ console.log('  ⚠ '+pil.nom+' : piste '+pisteDepart.sha+' ≠ '+piste.sha+' — même graine, autre piste : trace écartée'); continue; } }
      const n=releves.t.length,nom=pil.nom+(A.variantes>1?'-'+(v+1):'');
      if(panne||n<30){ console.log('  '+nom+' : écarté ('+(panne||('seulement '+n+' relevés'))+')'); continue; }
      const duree=mortA>=0?mortA:releves.t[n-1]+100,cause=mortA>=0?String(J.ev('mortCause||"chute"')):'abandon',der=releves.e[n-1];
      bots.push({nom:nom,classe:A.classe,source:pil.source,id:pil.id,main:v,mort:cause,duree:duree,dist:der[1],zones:der[0],t:releves.t,e:releves.e});
      console.log('  '+nom+' : '+(duree/1000).toFixed(1)+' s de course · '+Math.round(der[1])+' m · zone '+der[0]+' · fin : '+cause+' · '+n+' relevés · calculé en '+((Date.now()-t0)/1000).toFixed(1)+' s');
    }
  }
  if(!bots.length){ console.log('route '+A.carte+' '+graine+' : aucune trace'); continue; }
  const fichier=path.join(A.sortie,A.carte+'-'+graine+(A.palier>1?'-p'+A.palier:'')+'.json');
  let gardes=[]; try{ const d=JSON.parse(fs.readFileSync(fichier,'utf8')); if(d&&d.format==='route-bots-1'&&Array.isArray(d.bots))gardes=d.bots.filter(function(b){ return !bots.some(function(x){ return x.nom===b.nom; }); }); }catch(e){}
  const doc={format:'route-bots-1',proto:PROTO,jeu:J.version,regime:A.regime,graine:graine,carte:A.carte,palier:A.palier,piste:piste,vue:carteVue,ecrit:new Date().toISOString(),bots:gardes.concat(bots)};
  /* un relevé par ligne : le fichier reste lisible et se compare d'une version à l'autre */
  const texte=JSON.stringify(doc,function(k,val){ return (k==='t'||k==='e')?'@@'+JSON.stringify(val)+'@@':val; },1).replace(/"@@(.*?)@@"/g,function(_,s){ return s.replace(/\\"/g,'"'); });
  fs.writeFileSync(fichier,texte+'\n'); ecrites+=bots.length;
  console.log('route '+A.carte+' '+graine+' : '+doc.bots.length+' bot(s) → '+path.relative(RACINE,fichier)+' ('+Math.round(texte.length/1024)+' Ko) · piste '+(piste?piste.sha+' '+piste.L+' m':'?')+' · '+(carteVue||'?'));
}
try{ J.ev('MULTI.arreter()'); }catch(e){}
console.log(ecrites?('FAIT : '+ecrites+' trace(s) en '+((Date.now()-t00)/1000).toFixed(0)+' s'):'RIEN D\'ÉCRIT');
process.exit(ecrites?0:1);
