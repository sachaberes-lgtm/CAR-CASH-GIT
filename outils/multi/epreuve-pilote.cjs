/* ===== L'ÉPREUVE DU NIVEAU DE PILOTE (24/12/2026 : « ligues et sauvegarde après une course quittée ») =====
   Le vrai jeu, sans écran : 60 000 courses SURVIVANT jugées au hasard, dont une sur dix perdue parce que l'appli a été fermée. Classe, points, bouclier, série, défis et banque restent justes ;
   une course ne compte qu'une fois. `node outils/multi/epreuve-pilote.cjs` : 20 s, aucun navigateur, code 0 si tout est juste. */
'use strict';
const R=require('path').join(__dirname,'..','..');
const J=require(R+'/ml/reel/jeu-reel.js').creer({silence:true,query:'&allege=1'});const ev=J.ev;
ev('try{carScan=function(){return [];};}catch(e){}1');
const r=ev(`(function(){
  var K=[],vus={},n=0; function ko(m,o){ if(!vus[m]){vus[m]=0;} vus[m]++; if(vus[m]<=3)K.push(m+' '+JSON.stringify(o)); }
  var g=12345; function al(){ g=(g*1103515245+12345)&0x7fffffff; return g/0x7fffffff; }
  SAVE.flush=function(){}; SAVE.mark=function(){};
  RUNX.prive=false; RUNX.plafond=20000;
  var J0=PILOTE.jour,j=0; PILOTE.jour=function(){ return 'J'+Math.floor(j/7); };
  var stat={montees:0,descentes:0,surclasses:0,proteges:0,x2:0,defis:0};
  for(var k=0;k<60000;k++){
    if(k%400===0){ SAVE.d.pilote={c:Math.floor(al()*6),p:Math.floor(al()*100),max:0,n:0,v:0,pod:0,b:0}; SAVE.d.pilote.max=SAVE.d.pilote.c; SAVE.d.bank=1000; }
    j++;
    var N=al()<.8?8:1+Math.floor(al()*8), rg=al()<.15?1:1+Math.floor(al()*N), P=PILOTE.etat(), c0=P.c,p0=P.p,max0=P.max,b0=bank(),n0=P.n|0,bou0=P.b|0;
    if(N>1&&al()<.1){ /* l'appli fermée en pleine course, puis relancée : la sauvegarde relue, la course jugée une fois, sans argent */
      P.ec={t:Date.now(),n:N,c:c0}; var s0=P.s|0; SAVE.d.piloteEnCours={n:N,r:rg,t:Date.now()}; SAVE.d=SAVE.san(JSON.parse(JSON.stringify(SAVE.d))); var g0=JSON.stringify([SAVE.d.pilote.c,SAVE.d.pilote.p,SAVE.d.pilote.n,SAVE.d.pilote.s|0,SAVE.d.pilote.b|0]);
      if(g0!==JSON.stringify([c0,p0,n0,s0,bou0]))ko('la sauvegarde relue change le pilote',{av:[c0,p0,n0,s0,bou0],ap:g0}); var a1=PILOTE.jugerAbsent(),a2=PILOTE.jugerAbsent(),Q=SAVE.d.pilote; n++; stat.absents=(stat.absents||0)+1;
      if(!a1||a1.r!==rg)ko('course quittée non jugée à sa place',{a:a1,rg:rg}); if(a2)ko('course quittée jugée deux fois',{}); if((Q.n|0)!==n0+1||Q.ec||SAVE.d.piloteEnCours)ko('course quittée : compte ou drapeau',Q); if(bank()!==b0)ko('une course quittée paie quelque chose',{});
      if(!(Q.c>=0&&Q.c<=5)||Math.abs(Q.c-c0)>1||!(Q.p>=0)||(Q.c<5&&Q.p>99))ko('course quittée : classe ou points hors bornes',Q); if(bou0>0&&Q.c<c0)ko('course quittée : descente sous bouclier',{}); if(Q.c>c0)ko('course quittée : montée de classe',{}); continue; }
    MULTI.course={classe:'',ordre:new Array(N).fill('x')}; MULTI.salle={publique:true,classe:PILOTE.CLASSES[Math.min(5,c0+(al()<.1?1:0))]};
    var o=PILOTE.juger(rg,N), o2=PILOTE.juger(rg,N); n++;
    if(!o)ko('pas de jugement',{rg:rg,N:N}); if(o2)ko('jugée deux fois',{});
    if(!(P.c>=0&&P.c<=5)||P.c!==(P.c|0))ko('classe hors bornes',P); if(!(P.p>=0)||P.p!==Math.round(P.p)||(P.c<5&&P.p>99))ko('points hors bornes',{p:P.p,c:P.c});
    if(P.max<max0||P.max<P.c)ko('plus haute classe perdue',P); if(Math.abs(P.c-c0)>1)ko('saut de deux classes',{c0:c0,c:P.c});
    if((P.n|0)!==n0+1)ko('compte des courses',{}); 
    var att=o.prime+o.survie+o.defis.reduce(function(a,x){return a+x.r;},0); if(Math.abs(bank()-b0-att)>.01)ko('banque ≠ annonce',{av:b0,ap:bank(),att:att});
    if(!(o.prime>=0)||!(o.survie>=0)||(o.prime>0&&o.survie>0))ko('prime et survie',o); if(rg===N&&N>1&&(o.prime>0||o.survie>0))ko('le dernier est payé',{rg:rg,N:N,prime:o.prime,s:o.survie});
    if(rg===1&&N>=4&&P.c<c0)ko('un gagnant descend',{}); if(rg===1&&N>1&&c0<5&&o.d<=0)ko('une victoire sans point',o);
    if(bou0>0&&P.c<c0)ko('descente sous bouclier',{b0:bou0}); if(o.saut===1&&P.c!==c0+1)ko('montée mal dite',{}); if(o.saut===-1&&P.c!==c0-1)ko('descente mal dite',{});
    if(o.saut===0&&!o.protege&&P.c===c0&&c0<5&&P.p!==Math.max(0,Math.min(99,p0+o.d)))ko('points ≠ p0+d',{p0:p0,d:o.d,p:P.p});
    if(o.saut===1)stat.montees++; if(o.saut===-1)stat.descentes++; if(o.surclasse)stat.surclasses++; if(o.protege)stat.proteges++; if(o.x2)stat.x2++; stat.defis+=o.defis.length;
  }
  PILOTE.jour=J0; MULTI.course=null; MULTI.salle=null;
  return JSON.stringify({courses:n,stat:stat,defauts:vus,exemples:K});
})()`);
const o=JSON.parse(r),k=Object.keys(o.defauts);console.log(o.courses+' courses jugées : '+JSON.stringify(o.stat));k.forEach(function(x){console.log('  KO  '+x+' ×'+o.defauts[x]);});o.exemples.forEach(function(x){console.log('      '+x.slice(0,300));});console.log(k.length?'PILOTE KO':'PILOTE OK');process.exit(k.length?1:0);
