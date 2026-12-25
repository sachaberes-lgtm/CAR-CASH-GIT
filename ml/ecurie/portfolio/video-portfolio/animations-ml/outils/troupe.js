/* ===== TOUTE UNE GENERATION SUR LA MEME ROUTE (25/12/2026, animations ML de la video portfolio) =====
   Fait conduire des cerveaux gardes par evolution-24.js, un par un, sur UNE route (la meme graine pour toutes les generations), comme ml/reel/worker.js, et garde
   image par image la place de chaque voiture jusqu'a sa chute ou la limite.
   usage : node troupe.js --gen <genNNN.json> --graine 24000 --tmax 9 --sortie t.json [--de 0 --a 24] ; node troupe.js --routes 1,2,3 --sortie r.json : les routes seules */
'use strict';
const fs=require('fs'),path=require('path'),RACINE=path.resolve(__dirname,'../../../../../..'),{creer}=require(path.join(RACINE,'ml/reel/jeu-reel')),C=require(path.join(RACINE,'ml/reel/cerveau'));
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;},r3=v=>Math.round(v*1e3)/1e3,log=console.error;console.log=()=>{};
const J=creer({silence:true}),Q=()=>J.g.sandbox.__TRK(),route=()=>{const T=Q(),n=Math.min(T.NP,Math.ceil(2600/(T.L/(T.NP-1)))),v3=a=>Array.from({length:n},(_,i)=>[r3(a[i].x),r3(a[i].y),r3(a[i].z)]);return {NP:n,L:T.L*(n-1)/(T.NP-1),rh:J.etat().rh,pts:v3(T.pts),B:v3(T.B),N:v3(T.Nn)};};
if(opt('routes',null)){const o={};for(const g of opt('routes').split(',').map(Number)){J.lancer(g);o[g]=route();o[g].carte=J.ev('LVL.cur?(LVL.cur.carte||LVL.cur.id||null):null');}fs.writeFileSync(opt('sortie'),JSON.stringify(o));process.exit(0);}
const G=JSON.parse(fs.readFileSync(opt('gen'),'utf8')),graine=+opt('graine',24000),N=Math.round(+opt('tmax',9)*60),K={L:'ArrowLeft',R:'ArrowRight',U:'ArrowUp',D:'ArrowDown',N:'Space'},S={gen:G.gen,graine,cars:[]};
for(let c=+opt('de',0);c<Math.min(G.pop.length,+opt('a',99));c++){
  J.lancer(graine);if(!S.route)S.route=route();const w=Float64Array.from(G.pop[c]),inp=new Float64Array(C.NIN),out=new Float64Array(C.NOUT),tenu={},poses=[];let fin='temps',trk=Q(),pS=0,arret=0;
  const poser=(k,on)=>{if(!!tenu[k]!==on){tenu[k]=on;J.touche(K[k],on);}};
  for(let f=0;f<N;f++){const e=J.etat();if(e.gameOver||e.mode==='boom'){fin='mort';break;}
    if(f%6===0){C.entrees(e,trk,inp);C.forward(w,inp,out);poser('U',out[1]>0);poser('D',out[3]>0);poser('L',out[0]>.33);poser('R',out[0]<-.33);poser('N',out[2]>0);if(e.vA<5)arret++;else arret=0;if(arret>30){fin='arret';break;}}
    poses.push(JSON.parse(J.ev('(carGroup.updateMatrixWorld(true),JSON.stringify(Array.from(carGroup.matrixWorld.elements)))')).map(r3).concat([r3(e.s),r3(e.lat),e.mode==='fall'?1:0,tenu.N?1:0]));J.image();}
  J.lacher();S.cars.push({c,fin,poses});log('gen',G.gen,'voiture',c,fin,poses.length,'images, s',poses[poses.length-1][16]);
}
fs.writeFileSync(opt('sortie'),JSON.stringify(S));process.exit(0);
