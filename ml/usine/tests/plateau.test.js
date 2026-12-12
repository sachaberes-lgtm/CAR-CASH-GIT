#!/usr/bin/env node
/* ===== LES TESTS DE LA STRATEGIE ANTI-PLATEAU (11/12/2026, ml/usine/plateau.js) : sans course, quelques secondes =====
   usage : node ml/usine/tests/plateau.test.js   (code 0 si tout passe)
   Ce qui est controle : la decision des trois crans (ouverture, fermeture, reprise sans doublon, sacre), le pas de mutation qui s'adapte,
   la config posee par-dessus celle d'une selection (bornes, aucune cle de l'epoque), les pilotes injectes (conformes, jamais deux fois les
   memes, identifiant d'expert.js), le centre de l'elite, et l'ancienne secousse du 10/12 laissee telle quelle. */
'use strict';
const fs=require('fs'),os=require('os'),path=require('path');
const D=fs.mkdtempSync(path.join(os.tmpdir(),'usine-plateau-'));
process.env.USINE_ETAT=path.join(D,'usine');process.env.USINE_PAQUET=path.join(D,'paquet');
const U=require('../commun'),P=require('../paquet'),Pl=require('../plateau'),{Gn,Cm,RACINE}=U;
const Gr=require(path.join(RACINE,'ml','evolution','graines'));
let ko=0,n=0;
function ok(nom,v,detail){n++;if(!v)ko++;process.stdout.write((v?'PASSE  ':'ECHOUE ')+nom+(detail?' : '+detail:'')+'\n');}
function leve(f){try{f();return false;}catch(e){return true;}}
const J=x=>JSON.stringify(x);

/* ---------- les reglages ---------- */
const PL=Pl.reglages({strategie:'paliers',apres:10,duree:3,repos:5});
ok('reglages : les valeurs par defaut completent usine.json',PL.pas.depart===1.5&&PL.injection.revenants===2&&PL.redemarrage.part===0.5&&PL.apres===10);
ok('reglages : l\'ancienne forme reste une secousse',Pl.reglages({apres:10,duree:3,config:{immigres:2}}).strategie==='secousse'&&Pl.reglages(null)===null);
ok('reglages : refuse une duree nulle, un pas qui ne grandit pas, une part de 1',leve(()=>Pl.reglages({strategie:'paliers',duree:0}))&&leve(()=>Pl.reglages({strategie:'paliers',pas:{croissance:1}}))&&leve(()=>Pl.reglages({strategie:'paliers',redemarrage:{part:1}})));

/* ---------- une histoire fabriquee : a chaque generation 4 nouveau-nes ; « passent » dit combien sont encore la deux lignes plus loin ---------- */
function histoire(jusqua,passent){
  const H=new Map(),nes=g=>[0,1,2,3].map(i=>({id:'n'+g+'-'+i,origine:'mutation'}));
  for(let g=0;g<=jusqua;g++){
    const pop=[{id:'champ',note:0.5,n:100}];
    for(let a=Math.max(0,g-6);a<g;a++){const k=g-a>=2?passent(a):4;for(let i=0;i<k;i++)pop.push({id:'n'+a+'-'+i,note:1,n:12});}
    H.set(g,{generation:g,nes:nes(g),population:pop});}
  return H;
}
const vue=(G,o)=>Object.assign({etat:'etat-test',generation:G,depuis:20,nSacres:2,stagnation:G-20,diversite:0.06,champion:'champ',cycle:4},o||{});
{const s=Pl.survie(histoire(12,g=>g<5?2:0),0,10);ok('survie : 2 sur 4 passent avant la generation 5, aucun apres',s.n===40&&s.s===10,J(s));}

/* ---------- la decision ---------- */
/* comme dans une vraie selection : a la generation G, le journal porte les lignes 0 a G-1 */
const calme=g=>2,dec=(s,G,o,passent)=>Pl.decider(PL,s,vue(G,o),histoire(G-1,passent||calme));let d;
d=dec({},25);
ok('avant le plateau : rien ne s\'ouvre, le cycle s\'arrete ou l\'episode doit s\'ouvrir',!d.episode&&!d.ouvert&&d.K===4&&d.suivi.cran===0,'K '+d.K);
d=dec(d.suivi,28);ok('a 2 generations du plateau : le cycle est raccourci a 2',!d.episode&&d.K===2,'K '+d.K);
d=dec(d.suivi,30);
ok('10 generations sans sacre : episode de cran 1, pas de depart, 3 generations',d.ouvert&&d.episode.cran===1&&d.episode.pas===1.5&&d.episode.debut===30&&d.episode.fin===33&&d.K===3,J({cran:d.episode&&d.episode.cran,pas:d.episode&&d.episode.pas,K:d.K}));
{const d2=dec(d.suivi,30);ok('reprise au meme point (coupure) : le meme episode, rien de ferme, rien de rouvert',!d2.ouvert&&d2.episode.debut===30&&d2.fermes.length===0&&J(d2.suivi)===J(d.suivi));}
d=dec(d.suivi,32);ok('en cours d\'episode : il continue, le cycle ne depasse pas sa fin',!d.ouvert&&d.episode.debut===30&&d.K===1&&d.fermes.length===0);
d=dec(d.suivi,33);
ok('a son terme l\'episode se ferme (une ligne, diversite apres) et rien ne se rouvre',d.fermes.length===1&&d.fermes[0].finReelle===33&&d.fermes[0].diversiteApres===0.06&&d.fermes[0].sacrePendant===false&&!d.episode&&d.K===4&&d.bilans.length===0,'K '+d.K);
{const d2=dec(d.suivi,33);ok('reprise apres la fermeture : pas de seconde ligne',d2.fermes.length===0&&!d2.episode);}
d=dec(d.suivi,34);ok('le bilan attend que les derniers nouveau-nes de l\'episode soient juges',d.bilans.length===0);
d=dec(d.suivi,35);
ok('le bilan de l\'episode tombe alors, une seule fois',d.bilans.length===1&&d.bilans[0].debut===30&&d.bilans[0].nouveauNes.nes===12&&d.bilans[0].nouveauNes.passes===6&&d.bilans[0].reference.nes>0&&dec(d.suivi,36).bilans.length===0,J(d.bilans[0]&&{nouveauNes:d.bilans[0].nouveauNes,reference:d.bilans[0].reference}));
d=dec(d.suivi,37);ok('pendant le repos : rien, le cycle s\'arrete a l\'ouverture suivante',!d.episode&&d.K===1,'K '+d.K);
d=dec(d.suivi,38);
ok('5 generations plus tard, toujours sans sacre : cran 2, et le pas GRANDIT (les nouveau-nes ont passe comme d\'habitude)',d.ouvert&&d.episode.cran===2&&d.episode.pas===2.25,J({cran:d.episode&&d.episode.cran,pas:d.episode&&d.episode.pas,raison:d.episode&&d.episode.raisonDuPas}));
const s38=d.suivi;
d=dec(s38,41);d=dec(d.suivi,46);
ok('puis cran 3, pas x3 au plus ; la generation du redemarrage se joue seule',d.ouvert&&d.episode.cran===3&&d.episode.pas===3&&d.K===1,J({cran:d.episode&&d.episode.cran,pas:d.episode&&d.episode.pas,K:d.K}));
{const d2=dec(d.suivi,47);ok('la generation suivante de l\'episode de cran 3 n\'est plus limitee a 1',d2.K===2&&d2.episode.cran===3);}
d=dec(d.suivi,49);d=dec(d.suivi,54);
ok('le cran ne depasse pas 3',d.ouvert&&d.episode.cran===3&&d.episode.pas===3);
/* le pas rapetisse quand les nouveau-nes de l'episode sont renvoyes en masse */
{const masse=g=>g>=30&&g<33?0:2;let x=dec({},30,null,masse);x=dec(x.suivi,33,null,masse);x=dec(x.suivi,38,null,masse);
  ok('nouveau-nes de l\'episode tous renvoyes : le pas RAPETISSE (jamais sous 1)',x.ouvert&&x.episode.cran===2&&x.episode.pas===1,J({pas:x.episode&&x.episode.pas,raison:x.episode&&x.episode.raisonDuPas}));}
{const troue=G=>new Map([...histoire(G-1,calme)].filter(([g])=>g<31||g>36));let x=Pl.decider(PL,{},vue(30),troue(30));x=Pl.decider(PL,x.suivi,vue(33),troue(33));x=Pl.decider(PL,x.suivi,vue(38),troue(38));
  ok('trop peu de nouveau-nes juges : le pas ne change pas',x.ouvert&&x.episode.cran===2&&x.episode.pas===1.5,J({pas:x.episode&&x.episode.pas,raison:x.episode&&x.episode.raisonDuPas}));}
/* un sacre */
{const x=dec(s38,39,{nSacres:3,depuis:39,stagnation:0,champion:'neuf'});
  ok('un sacre pendant l\'episode : il se ferme (« sacre pendant »), retour au cran 0, pas 1',x.fermes.length===1&&x.fermes[0].sacrePendant===true&&x.fermes[0].finReelle===39&&!x.episode&&x.suivi.cran===0&&x.suivi.pas===1&&x.suivi.revenus.length===0);
  const y=dec(x.suivi,48,{nSacres:3,depuis:39,stagnation:9,champion:'neuf'}),z=dec(y.suivi,49,{nSacres:3,depuis:39,stagnation:10,champion:'neuf'});
  ok('apres ce sacre le compte repart : rien a 9 generations, cran 1 a 10',!y.episode&&z.ouvert&&z.episode.cran===1&&z.episode.pas===1.5);}
{const x=dec(s38,38,{etat:'autre-etat'});ok('une autre selection : le suivi repart de zero',x.suivi.etat==='autre-etat'&&x.episode&&x.episode.cran===1);}
{const x=dec({etat:'etat-test',secousse:{debut:30,fin:33,diversiteAvant:0.05,sacresAvant:2}},31);
  ok('une secousse ouverte par l\'usine du 10/12 finit comme un episode de cran 1',x.episode&&x.episode.cran===1&&x.episode.pas===1.5&&!x.ouvert);}

/* ---------- la config d'un episode ---------- */
const FE={nom:'expert',genre:'expert',niveau:'expert'},FP={nom:'public',genre:'public',niveau:'tout-public'};
const base=U.lireJson(path.join(RACINE,'ml','ecurie','expert','config-mine.json')),GX=base.genesExpert||[];
const PERMIS=new Set(['immigres','immigreGenes','immigreSigma','mutation','pGeneExpert','sigmaGeneExpert','renvois']);
for(const [cran,pas] of [[1,1.5],[2,2.25],[3,3]]){
  const e={debut:70,fin:73,cran,pas},r=Pl.reglageEpisode(FE,base,e,PL,70),r2=Pl.reglageEpisode(FE,base,e,PL,71);
  ok('expert, cran '+cran+' : seules des cles hors de l\'epoque sont posees',Object.keys(r).every(k=>PERMIS.has(k))&&!['palier','tmax','apres','retouches','carte','main','epreuve'].some(k=>k in r),Object.keys(r).join(' '));
  ok('expert, cran '+cran+' : les pas grandissent et restent sous leurs plafonds',r.immigreGenes>base.immigreGenes&&r.immigreGenes<=32&&r.immigreSigma>base.immigreSigma&&r.immigreSigma<=0.6&&r.mutation.sigmaMutation<=0.5&&r.mutation.poissonMutations>0&&r.pGeneExpert<=0.6&&r.sigmaGeneExpert<=0.35&&r.immigres>=2,J(r));
  ok('expert, cran '+cran+' : '+(cran===3?'redemarrage partiel a la premiere generation seulement, le champion et un autre au moins restent':'aucun renvoi de plus'),
    cran===3?(r.renvois===8&&r.renvois<=base.population-2&&r.immigres>=4&&r2.renvois===undefined):(r.renvois===undefined&&r2.renvois===undefined),J({renvois:r.renvois,immigres:r.immigres}));
  /* le texte d'un pilote (donc son empreinte, donc ses epreuves gardees) ne change pas sous cette config */
  const g=Gn.genomeTemoin(Object.assign({},Cm.lireConfig(null),{temoin:'c0025'})),x=Pl.xRange({},GX);
  ok('expert, cran '+cran+' : un pilote garde la meme empreinte sous la config de l\'episode',Gn.shaPilote(P.texteExpert(g,x,base))===Gn.shaPilote(P.texteExpert(g,x,Object.assign({},base,r))));
}
{const evo=Cm.lireConfig(null),r1=Pl.reglageEpisode(FP,evo,{debut:5,fin:10,cran:1,pas:1.5},PL,5),r3=Pl.reglageEpisode(FP,evo,{debut:5,fin:10,cran:3,pas:3},PL,5);
  ok('tout public : seulement les trois reglages des immigres, jamais plus d\'immigres que de naissances',J(Object.keys(r1).sort())===J(['immigreGenes','immigreSigma','immigres'])&&J(Object.keys(r3).sort())===J(['immigreGenes','immigreSigma','immigres'])&&r3.immigres<=evo.lambda&&r3.immigres>=r1.immigres&&r1.immigres>=2,J(r1)+' '+J(r3));}
/* l'epoque d'expert.js ne lit aucune des cles posees (si ce controle echoue un jour, un episode remettrait toutes les notes a zero) */
{const src=fs.readFileSync(path.join(RACINE,'ml','ecurie','expert','expert.js'),'utf8'),m=src.match(/function epoque\(\)\{[\s\S]*?\n\}/);
  ok('expert.js : son epoque ne lit ni les immigres, ni les mutations, ni les renvois',!!m&&!/immigre|mutation|renvois|pGeneExpert|sigmaGeneExpert|population/.test(m[0]));}

/* ---------- les pilotes injectes ---------- */
const cfgG=Object.assign({},Cm.lireConfig(null),{temoin:'c0025'},base.mutation||{}),T=Gn.genomeTemoin(cfgG),rng=Gr.rngDe('tests-plateau');
const pilote=(g,x,o)=>Object.assign({genome:g,x:Pl.xRange(x,GX),id:Pl.idExpert(g,Pl.xRange(x,GX),GX),ne:0,origine:'mutation'},o||{});
const vivants=[pilote(T,{freinKF:0.5})];
for(let i=0;i<7;i++)vivants.push(pilote(Gn.muter(T,rng,{phase:'A',cfg:cfgG,genes:5,sigma:0.2}).genome,{freinKF:0.5+0.05*i,apresK:i<3?0.6:1.5}));
const etat=path.join(D,'selection');fs.mkdirSync(path.join(etat,'champions'),{recursive:true});
const ancien=pilote(Gn.muter(T,rng,{phase:'A',cfg:cfgG,genes:6,sigma:0.3}).genome,{freinKF:0.7});
fs.writeFileSync(path.join(etat,'champions','g0003-'+ancien.id+'.json'),J({id:ancien.id,generation:3,genome:ancien.genome,x:ancien.x,retouches:P.idRetouches(base)}));
fs.writeFileSync(path.join(etat,'champions','g0009-'+vivants[0].id+'.json'),J({id:vivants[0].id,generation:9,genome:vivants[0].genome,x:vivants[0].x,retouches:P.idRetouches(base)}));
fs.writeFileSync(path.join(etat,'champions','g0001-autresretouches.json'),J({id:'autresretouches',generation:1,genome:T,x:{freinKF:1},retouches:'000000000000'}));
const S={existe:true,etat,generation:40,champion:vivants[0].id,depuis:9,pop:{vivants}};
const Hf=new Map([[39,{generation:39,population:vivants.map((v,i)=>({id:v.id,note:0.8+0.05*i,n:i===6?5:60}))}]]);
const ep={debut:40,fin:43,cran:2,pas:2.25};
const C1=Pl.fabriquer(FE,S,base,ep,PL,Hf,[]),C2=Pl.fabriquer(FE,S,base,ep,PL,Hf,[]);
ok('injection : toujours les memes pilotes pour le meme etat (une reprise ne depose rien deux fois)',J(C1)===J(C2)&&C1.length>0,C1.map(c=>c.type).join(' '));
ok('injection : un ancien champion revient, deux explorateurs, un centre de l\'elite',C1.filter(c=>c.type==='revenant').length===1&&C1.filter(c=>c.type==='explorateur').length===2&&C1.filter(c=>c.type==='centre').length===1,C1.map(c=>c.type+' '+c.id).join(', '));
ok('injection : l\'ancien champion est bien celui du dossier ; ni le champion vivant ni celui d\'autres retouches ne reviennent',C1.find(c=>c.type==='revenant').id===ancien.id);
ok('injection : chaque pilote est conforme, nouveau dans la population, et porte ses reglages d\'expert et ses retouches',C1.every(c=>!Gn.valider(c.contenu.genome,cfgG)&&!vivants.some(v=>v.id===c.id)&&c.contenu.retouches===P.idRetouches(base)&&GX.every(b=>c.contenu.x[b.cle]>=b.min&&c.contenu.x[b.cle]<=b.max))&&new Set(C1.map(c=>c.id)).size===C1.length);
ok('injection : chaque pilote donne un texte de pilote (les retouches s\'y posent)',C1.every(c=>{try{return P.texteExpert(c.contenu.genome,c.contenu.x,base).length>1000;}catch(e){return false;}}));
ok('injection : un ancien champion deja revenu ne revient pas une seconde fois',Pl.fabriquer(FE,S,base,ep,PL,Hf,[ancien.id]).every(c=>c.type!=='revenant'));
ok('injection : les explorateurs vont plus loin que les immigres ordinaires',(()=>{const ex=C1.filter(c=>c.type==='explorateur').map(c=>Gn.distance(c.contenu.genome,T));let m=0;const r=Gr.rngDe('ordinaire');for(let i=0;i<20;i++)m+=Gn.distance(Gn.muter(T,r,{phase:'B',cfg:cfgG,genes:base.immigreGenes,sigma:base.immigreSigma}).genome,T)/20;return ex.every(x=>x>m);})());
ok('injection : rien pour le tout public (sa selection n\'a pas de porte pour des candidats)',Pl.fabriquer(FP,S,base,ep,PL,Hf,[]).length===0);
/* le centre de l'elite */
{const el=vivants.slice(0,5),c=Pl.centre(el,GX),reels=Gn.BORNES.filter(b=>!b.fige&&b.type==='reel');
  ok('centre : chaque gene reel est entre le plus petit et le plus grand de l\'elite',reels.every(b=>{const V=el.map(e=>e.genome.A[b.cle]);return c.genome.A[b.cle]>=Math.min(...V)-1e-9&&c.genome.A[b.cle]<=Math.max(...V)+1e-9;}),reels.length+' genes reels');
  const m=Pl.centre([vivants[2],vivants[2],vivants[2]],GX);
  ok('centre : trois fois le meme pilote redonne ce pilote',Pl.idExpert(Gn.reparer(m.genome,cfgG),m.x,GX)===vivants[2].id);
  ok('centre : une regle eteinte chez la majorite reste eteinte, sinon la moyenne de ceux qui l\'ont',Pl.centre([vivants[5],vivants[6],vivants[1]],GX).x.apresK===1.5&&Math.abs(Pl.centre([vivants[1],vivants[2],vivants[5]],GX).x.apresK-0.6)<1e-9);
  const moins=Pl.centre(el,GX),plus=Pl.centre(el.slice().reverse(),GX);
  ok('centre : le mieux note pese le plus',Math.abs(moins.x.freinKF-el[0].x.freinKF)<Math.abs(plus.x.freinKF-el[0].x.freinKF),moins.x.freinKF.toFixed(3)+' contre '+plus.x.freinKF.toFixed(3));}
/* les reglages d'expert pousses loin restent dans leurs bornes */
{const r=Gr.rngDe('xloin');let bon=true,bouge=0;for(let i=0;i<200;i++){const x=Pl.xLoin(vivants[1].x,GX,r,0.6,0.3);for(const b of GX){if(!(x[b.cle]>=b.min&&x[b.cle]<=b.max))bon=false;if(x[b.cle]!==vivants[1].x[b.cle])bouge++;}}
  ok('reglages d\'expert pousses loin : toujours dans leurs bornes, et ils bougent',bon&&bouge>200,bouge+' changements sur '+200*GX.length);}
/* l'identifiant : celui que la vraie pepiniere donne a ses pilotes (si son etat est sur ce PC ; il n'est jamais dans le depot) */
{const f=path.join(RACINE,'ml','ecurie','expert','etat-xeon-mine','population.json'),pop=U.lireJson(f);
  if(pop&&Array.isArray(pop.vivants)){const faux=pop.vivants.filter(v=>Pl.idExpert(v.genome,v.x,GX)!==v.id);
    ok('identifiant : celui d\'expert.js, sur les '+pop.vivants.length+' pilotes de la pepiniere de ce PC',faux.length===0,faux.length+' different(s)');}
  else process.stdout.write('SAUTE  identifiant compare a une vraie pepiniere (aucun etat sur ce PC)\n');}
/* la regle du sacre rejouee au hasard : un pilote egal passe rarement, un pilote deux fois meilleur passe souvent */
{const S9={graines:12,regardsMax:3,alpha:0.02,pAbandon:0.6,rapportMax:0.95},a=Pl.puissanceSacre(S9,0.42,420,1,3000).part,b=Pl.puissanceSacre(S9,0.42,420,0.5,3000).part;
  ok('puissance du sacre : egal '+(100*a).toFixed(1)+' %, deux fois meilleur '+(100*b).toFixed(1)+' %',a<0.06&&b>0.6);}

try{fs.rmSync(D,{recursive:true,force:true});}catch(e){}
process.stdout.write('\n'+(ko?ko+' ECHEC(S) sur '+n:'les '+n+' controles passent')+'\n');process.exit(ko?1:0);
