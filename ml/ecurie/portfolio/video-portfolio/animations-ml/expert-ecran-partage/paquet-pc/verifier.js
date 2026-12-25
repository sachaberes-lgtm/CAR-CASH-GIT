/* LE CONTROLE DU PAQUET, avant de filmer sur une autre machine (25/12/2026).
   usage, depuis la racine du depot prepare selon LISEZ-MOI.md : node <paquet>/verifier.js
   Verifie : les fichiers du jeu et du studio (au caractere pres), Node, ffmpeg, la place, les courses du paquet. N'ecrit rien. */
'use strict';
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process'),crypto=require('crypto'),sha=b=>crypto.createHash('sha1').update(b).digest('hex');
const A=JSON.parse(fs.readFileSync(path.join(__dirname,'attendu.json'),'utf8'));let mal=0;const dire=(ok,t)=>{if(!ok)mal++;console.log((ok?'ok      ':'A REVOIR ')+t);};
const nette=b=>Buffer.from(b.toString('latin1').replace(/\r\n/g,'\n'),'latin1');
for(const f in A.depot){if(!fs.existsSync(f)){dire(false,f+' : absent');continue;}const b=fs.readFileSync(f);dire(sha(b)===A.depot[f],f+(sha(b)===A.depot[f]?'':sha(nette(b))===A.depot[f]?' : fins de ligne Windows (refaire le checkout avec core.autocrlf=false)':' : autre version'));}
for(const f in A.paquet){const g=path.join(__dirname,f);dire(fs.existsSync(g)&&sha(fs.readFileSync(g))===A.paquet[f],'paquet '+f);}
const V=+process.versions.node.split('.')[0];dire(V>=18,'Node '+process.version+' (les courses ont ete calculees avec '+A.node+')');
for(const x of ['ffmpeg','ffprobe'])dire(spawnSync(x,['-version']).status===0,x);
try{const s=fs.statfsSync('.'),go=s.bavail*s.bsize/1073741824;dire(go>=8,'place libre : '+go.toFixed(1)+' Go (8 au moins)');}catch(e){dire(false,'place libre : illisible');}
console.log(mal?mal+' point(s) a revoir':'TOUT EST BON');process.exit(mal?1:0);
