/* ===== LA VILLE DU CODE : les données (6/12/2026, session ch3 : à la place du plan « le collectif au travail », Sacha : « on veut juste leur
   couper le souffle ») =====
   Une tour par fichier : les morceaux du jeu (code/ORDRE.txt, dans l'ordre) et les programmes du machine learning (ml/bot, ml/evolution,
   ml/ecurie). Pour chaque fichier : son quartier (le dossier), son nombre de lignes, et le PROFIL de ses lignes (la longueur moyenne des lignes,
   par paquets, au plus 160 paquets) : c'est ce profil qui s'allume sur la façade de la tour. Lit le dépôt, n'y écrit que donnees/ville-du-code.json.
   usage (racine du dépôt) : node ml/ecurie/portfolio/video-portfolio/chapitres/3-le-defi/outils/ville-du-code.js */
'use strict';
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const RACINE=path.resolve(__dirname,'../../../../../../..'),SORTIE=path.join(__dirname,'..','donnees','ville-du-code.json');
const MAXP=160;
function profil(f){const L=fs.readFileSync(f,'utf8').split('\n');const n=L.length,p=Math.min(MAXP,n),o=[];
  for(let i=0;i<p;i++){const a=Math.floor(i*n/p),b=Math.max(a+1,Math.floor((i+1)*n/p));let s=0;for(let j=a;j<b;j++)s+=Math.min(160,L[j].replace(/\t/g,'  ').length);o.push(Math.round(s/(b-a)));}
  return {lignes:n,profil:o};}
const jeu=fs.readFileSync(path.join(RACINE,'code','ORDRE.txt'),'utf8').split('\n').map(l=>l.replace(/#.*$/,'').trim()).filter(Boolean)
  .map(c=>Object.assign({chemin:'code/'+c,quartier:c.includes('/')?c.split('/')[0]:'racine'},profil(path.join(RACINE,'code',c))));
const ml=execFileSync('git',['ls-files','ml/bot','ml/evolution','ml/ecurie'],{cwd:RACINE,encoding:'utf8'}).trim().split('\n')
  .filter(f=>/\.(js|cjs)$/.test(f)&&!/portfolio\/video-portfolio/.test(f))
  .map(f=>Object.assign({quartier:f.split('/')[1]},profil(path.join(RACINE,f))));   /* sans le chemin : certains noms de dossiers nomment une machine */
const commit=execFileSync('git',['rev-parse','--short','HEAD'],{cwd:RACINE,encoding:'utf8'}).trim();
const somme=a=>a.reduce((s,x)=>s+x.lignes,0);
const D={source:'node …/3-le-defi/outils/ville-du-code.js, au commit '+commit+' : code/ORDRE.txt (le jeu) et git ls-files ml/bot ml/evolution ml/ecurie (.js, .cjs)',
  jeu:{fichiers:jeu.length,lignes:somme(jeu),tours:jeu},ml:{fichiers:ml.length,lignes:somme(ml),tours:ml}};
fs.writeFileSync(SORTIE,JSON.stringify(D));
console.log('jeu',jeu.length,'fichiers',somme(jeu),'lignes ; ml',ml.length,'fichiers',somme(ml),'lignes ;',(fs.statSync(SORTIE).size/1024).toFixed(0),'Ko');
const q={};for(const t of jeu)q[t.quartier]=(q[t.quartier]||0)+1;console.log(q);
const m={};for(const t of ml)m[t.quartier]=(m[t.quartier]||0)+1;console.log(m, 'max lignes', Math.max(...jeu.map(t=>t.lignes)), Math.max(...ml.map(t=>t.lignes)));
