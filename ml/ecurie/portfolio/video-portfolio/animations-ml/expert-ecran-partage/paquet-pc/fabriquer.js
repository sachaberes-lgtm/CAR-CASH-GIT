/* FABRIQUER LE PAQUET POUR LE PC (25/12/2026) : plans, courses, mode d'emploi, controle ; un dossier et un .tar.gz, hors du depot.
   usage : VIDEO_LABO=<labo> node fabriquer.js --studio <checkout du jeu et du studio> --courses <labo des courses faites ici> --expert <labo de l'expert> --sortie <dossier> */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process');
const A=process.argv.slice(2),opt=n=>path.resolve(A[A.indexOf('--'+n)+1]),VL=path.resolve(process.env.VIDEO_LABO),ST=opt('studio'),CO=opt('courses'),EX=opt('expert'),S=opt('sortie'),ICI=__dirname;
const sha=f=>crypto.createHash('sha1').update(fs.readFileSync(f)).digest('hex'),lire=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const {L:AUTRES,plan:FAIRE,teinte}=require('./plans-pc.js');
const G=[
  {t:'L\'expert (plan long) et le premier bot (M2)',l:[[EX,'expert-g6000481','l\'expert à main de robot, 5 décors ; vu exact, plus de 40 fois'],[CO,'octobrenuages-g901','le bot d\'octobre, conduit par son seul réseau ; vu exact'],[CO,'octobrenuages-coupe-g901','le même, liaisons de sortie coupées : il tombe à 63 m']]},
  {t:'Les générations, même route (graine 6000888) ; il n\'existe pas de meneur de la génération 50, la 51 le remplace',l:[[VL+'/casting/max-entiere','meneur-g1-g6000888','génération 1'],[VL+'/casting/max-entiere','meneur-g10-g6000888','génération 10'],[VL+'/casting/max-entiere','meneur-g51-g6000888','génération 51 ; vu exact'],
    [VL+'/casting/max-entiere','meneur-g100-g6000888','génération 100 ; vu exact'],[VL+'/casting/max-entiere','meneur-g215-g6000888','génération 215 ; vu exact'],[CO,'gen418-g6000888','génération 418, la dernière']]},
  {t:'La grotte sans et avec frein (graine 7000645), une ÉPREUVE : grotte et palier 30 imposés, régime « allégé »',l:[[VL+'/casting/mine-epreuve','machine-g7000645','sans frein : meurt ; vu exact, plus de 30 fois'],[VL+'/casting/mine-epreuve','frein-60-g7000645','avec frein ; vu exact']]},
  {t:'Un parent et son enfant (génération 9, graine 24009) : la paire où l\'enfant gagne le plus',l:[[CO,'s9-v0-g24009','le parent'],[CO,'s9-v18-g24009','l\'enfant : 56 liaisons changées sur 324 réglages']]},
  {t:'24 voitures de la sélection, première génération (graine 24000), 15 s',re:/^s0-v\d+-g24000$/,d:CO},
  {t:'24 voitures de la sélection, douzième génération (graine 24011), 15 s',re:/^s11-v\d+-g24011$/,d:CO}];
fs.rmSync(S,{recursive:true,force:true});for(const d of ['plans','labo/rejeux','labo/trajectoires','labo/cerveaux'])fs.mkdirSync(path.join(S,d),{recursive:true});
const plans={'expert-essai':'plan-essai','expert-long':'plan-long','premier-bot-essai':'plan-reseau-essai','premier-bot-long':'plan-reseau-long','premier-bot-coupe':'plan-reseau-coupe'};
for(const p in plans)fs.copyFileSync(path.join(ICI,'..',plans[p]+'.json'),path.join(S,'plans',p+'.json'));
for(const x of AUTRES)fs.writeFileSync(path.join(S,'plans',x.p.nom+'.json'),JSON.stringify(x.p,null,1));
let txt='',manque=[];
/* M10 : les trainees de lumiere, toutes les courses differentes en regime max de la meme route (graine 6000740) */
{const D=path.join(S,'trainees');fs.mkdirSync(D);const vus=new Set(),T=[];(function voir(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory()){if(!/paquet-pc/.test(e.name))voir(f);continue;}
    if(!/-g6000740\.json\.gz$/.test(e.name)||path.basename(d)!=='trajectoires')continue;const b=path.join(d,'..','rejeux',e.name.replace(/\.gz$/,''));if(!fs.existsSync(b))continue;const J=lire(b);if((J.jeu.regime||'max')!=='max'||J.jeu.version!=='cashcar-v1627'||vus.has(J.empreinte))continue;
    vus.add(J.empreinte);T.push({f,n:'c'+String(T.length+1).padStart(2,'0')+'.json.gz',d:J.images/60});}})(VL);
  T.forEach(x=>fs.copyFileSync(x.f,path.join(D,x.n)));fs.copyFileSync(path.join(VL,'casting/max/rejeux/temoin-g6000740.json'),path.join(S,'labo/rejeux/temoin-g6000740.json'));
  /* la camera de l'essai deja filme par le studio (plans/essai-pose-longue.json) : elle monte puis redescend un peu */
  const p=FAIRE('m10-trainees',T.length+' vraies courses sur la meme route, dessinees en trainees de lumiere.',{a:3,b:18,v:[{rejeu:'temoin-g6000740',nom:'temoin'}],
    plus:{poseLongue:{trajectoires:T.map((x,k)=>({fichier:'trainees/'+x.n,couleur:teinte(k*7%24),apparait:+(.6+k*10.5/T.length).toFixed(2),trace:2})),largeur:.8,eclat:.7,tete:1.5,ecranPoints:0}}});
  p.plans=[{de:0,a:15,camera:'montee',cible:'temoin-g6000740',hauteur:{cles:[[0,3],[.3,260],[1,140]]},recul:10,devant:[150,220],fov:[55,62]}];fs.writeFileSync(path.join(S,'plans/m10-trainees.json'),JSON.stringify(p,null,1));console.log('trainees : '+T.length);}
const FI=['| plan | fichier | graine | régime | main | fenêtre | course (empreinte) | |','|---|---|---|---|---|---|---|---|'];
for(const g of G){const l=g.l||fs.readdirSync(g.d+'/rejeux').map(f=>f.replace(/\.json$/,'')).filter(f=>g.re.test(f)).sort((a,b)=>a.localeCompare(b,'fr',{numeric:true})).map(f=>[g.d,f,'']);
  txt+='### '+g.t+'\n\n| course | durée | fin | décors | |\n|---|---|---|---|---|\n';
  for(const [d,n,dit] of l){const r=path.join(d,'rejeux',n+'.json'),t=path.join(d,'trajectoires',n+'.json.gz');if(!fs.existsSync(r)){manque.push(n);continue;}
    const J=lire(r);if(J.jeu.version!=='cashcar-v1627')throw new Error(n+' : '+J.jeu.version);fs.copyFileSync(r,path.join(S,'labo/rejeux',n+'.json'));if(fs.existsSync(t))fs.copyFileSync(t,path.join(S,'labo/trajectoires',n+'.json.gz'));
    /* le pilote, pour le plan de secours (filmer le bot en direct) */
    const ce=J.cerveau&&J.cerveau.code&&path.join(d,J.cerveau.code);if(ce&&fs.existsSync(ce)&&fs.statSync(ce).size<4e5)fs.copyFileSync(ce,path.join(S,'labo/cerveaux',path.basename(ce)));
    txt+='| `'+n+'` | '+(J.images/60).toFixed(1).replace('.',',')+' s | '+(J.fin.cause==='temps'?'roule encore':J.fin.cause)+' | '+(J.cartes||[]).slice(0,4).join(', ')+((J.cartes||[]).length>4?'…':'')+' | '+dit+' |\n';}
  txt+='\n';}
txt+='Une course montre une course : sur une seule route, une génération plus récente ne va pas toujours plus loin. Ne pas présenter ces images comme une preuve.\n';
/* la fiche de chaque plan, lue dans les fichiers du paquet eux-memes */
for(const f of fs.readdirSync(path.join(S,'plans')).sort((a,b)=>a.localeCompare(b,'fr',{numeric:true}))){const p=lire(path.join(S,'plans',f)),q=path.join(S,'labo/rejeux',p.hote+'.json');if(!fs.existsSync(q)||p.voitures.some(v=>!fs.existsSync(path.join(S,'labo/rejeux',v.rejeu+'.json')))){manque.push('plan '+f);continue;}
  const J=lire(q),t=p.temps,rob=/main de robot\s*(\d)\s*,\s*(\d)/i.exec((J.pourquoi||[]).join(' ')),re=/^(s\d+-|octobre)/.test(p.hote);
  FI.push('| '+(/^m\d/.test(f)?f.split('-')[0].toUpperCase():/^expert/.test(f)?'E1':'M2')+' | `plans/'+f+'` | '+J.graine+' | '+(J.jeu.regime||'max')+' | '+(rob?'robot '+rob[1]+','+rob[2]:re?'10 décisions par seconde':'humaine')+' | '+String(t[0].course).replace('.',',')+' à '+String(t[t.length-1].course).replace('.',',')+' s | `'+p.hote+'` ('+J.empreinte+')'+(p.voitures.length>1?' + '+(p.voitures.length-1)+' autres':'')+' | '+(p.note||'').replace(/\|/g,'/')+' |');}
txt=FI.join('\n')+'\n\n'+txt;
fs.writeFileSync(path.join(S,'LISEZ-MOI.md'),fs.readFileSync(path.join(ICI,'LISEZ-MOI.md'),'utf8').replace(/COURSES\s*$/,()=>txt));fs.copyFileSync(path.join(ICI,'verifier.js'),path.join(S,'verifier.js'));
const V='ml/ecurie/portfolio/video-portfolio/studio/',depot={},paquet={};
for(const f of ['VERSION PRINCIPALE/index.html','VERSION PRINCIPALE/sw.js','VERSION PRINCIPALE/figures.js','ml/labo/rejouer.js','ml/labo/labo.js','ml/bot/piloter.js',...fs.readdirSync(path.join(ST,V)).filter(f=>/\.(js|html)$/.test(f)).map(f=>V+f)])depot[f]=sha(path.join(ST,f));
for(const d of ['plans','labo/rejeux','trainees'])for(const f of fs.readdirSync(path.join(S,d)))paquet[d+'/'+f]=sha(path.join(S,d,f));
fs.writeFileSync(path.join(S,'attendu.json'),JSON.stringify({node:process.version,depot,paquet},null,1));
/* rien de prive */
const prive=[];(function voir(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=path.join(d,e.name);if(e.isDirectory())voir(f);else{let b=fs.readFileSync(f);if(/\.gz$/.test(f))b=require('zlib').gunzipSync(b);if(/\/Users\/|[A-Z]:\\\\Users|@gmail|sachaberes|local_[0-9a-f]{8}/i.test(b.toString('latin1')))prive.push(path.relative(S,f));}}})(S);
if(prive.length){console.error('PRIVE : '+prive.join(', '));process.exit(1);}
(function noms(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){if(!/^[\w.-]+$/.test(e.name))throw new Error('nom a eviter : '+e.name);if(e.isDirectory())noms(path.join(d,e.name));}})(S);
/* l'archive ne porte ni le nom du compte ni les attributs du Mac */
const TG=S+'.tar.gz';fs.rmSync(TG,{force:true});execFileSync('tar',['--no-xattrs','--no-mac-metadata','--uid','0','--gid','0','--uname','pc','--gname','pc','-czf',TG,path.basename(S)],{cwd:path.dirname(S),env:Object.assign({},process.env,{COPYFILE_DISABLE:'1'})});
const s256=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');fs.writeFileSync(TG+'.sha256',s256(TG)+'  '+path.basename(TG)+'\n');
console.log(fs.readdirSync(path.join(S,'labo/rejeux')).length+' courses, '+fs.readdirSync(path.join(S,'plans')).length+' plans, '+(fs.statSync(TG).size/1e6).toFixed(1)+' Mo, sha256 '+s256(TG)+(manque.length?' ; manquent : '+manque.join(', '):''));
