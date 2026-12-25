/* ===== L'ÉPREUVE DE L'ÉCONOMIE (24/12/2026 : « l'économie du solo sans argent créé ni perdu ») =====
   Le vrai jeu, sans écran (ml/reel/jeu-reel.js) : des milliers d'opérations tirées au hasard — courses finies, courses reprises, courses tuées en arrière-plan, ×2 par pub, courses
   à plusieurs plafonnées, achats de voitures, de peintures, d'ailes et de figures, coffres, missions, jours qui passent, appli fermée puis rouverte. Un livre de comptes tenu à côté dit
   ce que la banque DOIT valoir après chacune ; il doit tomber juste à la pièce près, et rien de ce qui est à toi ne doit disparaître.
   `node outils/banc-sauvegarde/epreuve-economie.cjs [opérations] [graine]` : une minute, aucun navigateur, code 0 si tout est juste. */
'use strict';
const path=require('path'),R=path.join(__dirname,'..','..');
const N=+process.argv[2]||20000,G0=+process.argv[3]||12345;
const J=require(R+'/ml/reel/jeu-reel.js').creer({silence:true,query:'&allege=1'}),ev=J.ev;
const r=ev(`(function(){
  var g=${G0}>>>0; function al(){ g=(Math.imul(g,1103515245)+12345)&0x7fffffff; return g/0x7fffffff; } function ent(n){ return Math.floor(al()*n); }
  Math.random=al; /* les coffres, la série et les tirages suivent la même graine */
  var K=[],vus={},stat={}; function ko(m,o){ vus[m]=(vus[m]||0)+1; if(vus[m]<=3)K.push(m+' '+JSON.stringify(o)); } function st(k){ stat[k]=(stat[k]||0)+1; }
  var EUR0=typeof ACHAT_EUR!=='undefined'?ACHAT_EUR:null;
  function pres(a,b){ return Math.abs(a-b)<=Math.max(.02,Math.abs(b)*1e-9); }
  function biens(){ var D=SAVE.d; return {v:(D.owned||[]).slice(),f:(D.figs||[]).slice(),h:(D.shop.own||[]).slice(),m:(D.m2&&D.m2.pr||[]).slice(),cl:D.spinJ|0,co:D.chanceG|0,bo:D.spinBoost|0}; }
  function garde(av,ap,op){ ['v','f','h','m'].forEach(function(k){ var S={}; ap[k].forEach(function(x){ if(S[x])ko('un bien en double ('+k+')',{op:op,x:x}); S[x]=1; }); av[k].forEach(function(x){ if(!S[x])ko('un bien a disparu ('+k+')',{op:op,x:x}); }); }); }
  function course(multi,prive){ /* le départ : les mêmes remises à zéro que le jeu */
    MULTI.on=!!multi; CHANCE.used=false; CHANCE.rs=null; CHANCE.prix=0; CHANCE.v1=0; TUTO.quitte=false; TUTO.on=false; ecoDebutMaj(); RUNX.multi=!!multi; RUNX.plafond=multi?PILOTE.plafond(PILOTE.etat().c):Infinity; jourMaj(); dblRaz();
    MULTI.on=false; RUNX.t=al()<.15?5:20+ent(200); money=START_CASH; auraRun=0; RUNX.verse=null;
    runStats.tricks=ent(40); runStats.gaps=ent(5); runStats.bumps=ent(5); runStats.surv=ent(100); runStats.zones=ent(6); runStats.chainMax=ent(9); runStats.vmax=ent(700); }
  function gain(){ return al()<.1?0:al()<.05?NaN:Math.round(Math.exp(al()*13)*100)/100; }
  SAVE.d.tuto=1; SAVE.d.gamme=3; SAVE.d.eco=3; SAVE.d.bank=5000; SAVE.flush(); SAVE.load();
  var B=bank(); if(!pres(B,5000))ko('la sauvegarde neuve ne garde pas sa banque',{B:B});
  for(var k=0;k<${N};k++){
    if(k%600===599){ /* un joueur neuf, plus ou moins riche : sinon tout est vite acheté */ var gm=SAVE.d; SAVE.d=SAVE.san({v:gm.v,gamme:3,eco:3,tuto:1,bank:Math.round(Math.exp(6+al()*11)),spinJ:ent(10)}); SAVE.flush(); SAVE.load(); m2Etat(); /* le compte « argent gagné » naît ici, à la valeur de la banque */ B=bank(); for(var z9=0;z9<carWas.length;z9++)carWas[z9]=false; }
    var a=al(),av=biens(),d=0,op='',D=SAVE.d,g0=(D.m2&&D.m2.c&&D.m2.c.gagne)||0,ganes=0;
    if(a<.30){ op='course'; var mu=al()<.15; if(mu)op='course à plusieurs'; course(mu); var x=gain(); money=START_CASH+x; auraRun=ent(500); var brut=x===x?x:0,attendu=mu?Math.min(RUNX.plafond,brut):brut; JOUR.fin=null; commitExploits();
      d=attendu+(JOUR.fin?JOUR.fin.p|0:0); ganes=d; if(mu&&JOUR.fin)ko('une course à plusieurs a pris la case du jour',{}); if(!pres(commitExploits._vire,attendu))ko('le virement annoncé est faux',{v:commitExploits._vire,a:attendu});
      if(JOUR.fin)st('jours de série');
      if(!mu&&al()<.3&&dblGain()>=DBL.min){ op='course puis ×2'; var v=dblGain(); SAVE.d.bank=Math.min(1e30,bank()+v); d+=v; if(Math.abs(v-Math.floor(attendu))>1)ko('le ×2 double autre chose que le gain',{v:v,a:attendu}); ganes=-1; }
      else if(!mu&&al()<.3){ op='course reprise'; /* la seconde chance : la 2e fin ne verse que le surplus */ CHANCE.used=true; CHANCE.m0=money===money?money:START_CASH; CHANCE.a0=auraRun; CHANCE.v1=commitExploits._vire; CHANCE.rs={tr:runStats.tricks|0,ga:runStats.gaps|0,bu:runStats.bumps|0,sv:runStats.surv|0};
        var r0=SAVE.d.ex.runs; money=CHANCE.m0; var y=Math.round(al()*3000); money+=y; JOUR.fin=null; commitExploits(); d+=y+(JOUR.fin?JOUR.fin.p|0:0); ganes=d; if(SAVE.d.ex.runs!==r0)ko('une reprise compte une partie de plus',{}); CHANCE.used=false; } }
    else if(a<.36){ op='tuée en arrière-plan'; course(false); var z=gain(); if(z!==z)z=3; auraRun=ent(300); SAVE.d.enCours={v:z,a:auraRun,aTot:auraRun,e:1,tr:1,ga:0,bu:0,sv:0,zo:1,ch:1,km:200,f:0,s:z,rprs:0}; SAVE.flush(); SAVE.load(); d=z; ganes=z; if(SAVE.d.enCours)ko('un instantané versé reste dans la sauvegarde',{}); }
    else if(a<.50){ op='achat voiture'; var i=ent(CARS.length+2)-1,p=CARS[i]?carPrice(i):0,had=carOwned(i),b0=bank(),o=carBuy(i); if(o.ok){ st('voitures achetées'); d=-p; if(had)ko('une voiture achetée deux fois',{i:i}); if(b0<p)ko('achat à découvert',{i:i,b:b0,p:p}); if(!(p>0))ko('voiture gratuite',{i:i}); if(carRetiree(i))ko('une voiture retirée se vend',{i:i}); if(!carOwned(i))ko('payée, pas reçue',{i:i}); }
      else if(p&&!had&&b0>=p)ko('achat refusé à tort',{i:i,r:o.raison}); }
    else if(a<.68){ var cat=['peinture','aile','trainee','figure'][ent(4)],j=ent(COSM[cat].length+1),h=COSM[cat][j]; op='achat '+cat; var b1=bank(),ha=h?shopOwned(cat,h.id):false,o1=shopBuy(cat,j); if(o1.ok){ st(cat+' achetées'); d=-h.p; if(ha)ko('un article acheté deux fois',{cat:cat,id:h.id}); if(b1<h.p)ko('achat à découvert',{id:h.id}); if(!(h.p>0))ko('article gratuit',{id:h.id}); if(!shopOwned(cat,h.id))ko('payé, pas reçu',{id:h.id}); } else if(h&&h.p&&!ha&&b1>=h.p)ko('achat refusé à tort',{cat:cat,id:h.id,r:o1.raison}); }
    else if(a<.80){ op='coffre'; if((SAVE.d.spinJ|0)<=0){ var gg=clesAjoute(1+ent(12)); if(SAVE.d.spinJ>9||gg!==SAVE.d.spinJ)ko('le tableau de clés déborde',{g:gg,s:SAVE.d.spinJ}); }
      var c0=SAVE.d.spinJ|0,L=coffreTire(),nv=(SAVE.d.owned||[]).length,bon=L.bon?SAVE.d[L.bon]|0:0; SAVE.d.spinJ=c0-1; var o2=coffreDonne(L); d=o2.cash; ganes=d; st('lot '+L.id); if(o2.plein)st('bon en trop, payé'); if(o2.car>=0){ st('épiques gagnées'); if(SAVE.d.owned.length!==nv+1)ko('voiture épique non reçue',{i:o2.car}); if(o2.cash)ko('voiture ET argent',{}); }
      if(L.cle&&SAVE.d.spinJ!==c0)ko('la clé gagnée manque',{c0:c0,s:SAVE.d.spinJ}); if(!L.cle&&SAVE.d.spinJ!==c0-1)ko('le coffre a mal pris la clé',{}); if(!(o2.cash>0)&&!L.cle&&o2.car<0&&!(L.bon&&(SAVE.d[L.bon]|0)===bon+1))ko('un coffre vide',{l:L.id}); }
    else if(a<.90){ op='mission'; var M=M2[ent(M2.length)],s=m2Etat(); if(al()<.5&&s.ok.indexOf(M.id)<0)s.ok.push(M.id); var pris=s.pr.indexOf(M.id)>=0,ok1=s.ok.indexOf(M.id)>=0,o3=m2Prend(M.id); if(o3){ st('missions prises'); d=o3.cash||0; ganes=d; if(pris||!ok1)ko('une mission payée à tort',{id:M.id}); if(m2Prend(M.id))ko('une mission payée deux fois',{id:M.id}); } }
    else if(a<.95){ op='un jour passe'; var q=al()<.85?1:2+ent(3); JOUR.dec+=q; BQ_DECALE+=q; /* la boutique du jour : huit objets distincts, en vente, gardés toute la journée ; on en achète un, au prix écrit sur sa carte */
      var W=bqVitrine(),W2=bqVitrine(),vu9={}; if(W.l.length!==BQ_N.une+BQ_N.jour||JSON.stringify(W.l)!==JSON.stringify(W2.l))ko('boutique du jour incomplète ou changeante',W); W.l.forEach(function(k9){ if(vu9[k9]||!bqValide(k9)||(k9[0]==='v'&&carEuros(+k9.slice(2))))ko('boutique du jour : article en double ou hors vente',{k:k9}); vu9[k9]=1; });
      var k8=W.l[ent(W.l.length)],a8=bqA(k8),c8=bqCos(k8),p8=k8[0]==='v'?CAR_UNLOCK[+k8.slice(2)].p:c8.d.p,h8=bqCarte(k8,false),b8=bank(),o8; if(!a8&&h8.indexOf(fmtC(p8))<0)ko('boutique du jour : le prix écrit n\\'est pas le prix payé',{k:k8});
      o8=k8[0]==='v'?carBuy(+k8.slice(2)):shopBuy(c8.cat,COSM[c8.cat].indexOf(c8.d)); if(o8.ok){ d=-p8; st('achats du jour'); if(a8&&k8[0]!=='v')ko('boutique du jour : payé un article déjà à moi',{k:k8}); if(!bqA(k8))ko('boutique du jour : payé, pas reçu',{k:k8}); } else if(!a8&&b8>=p8)ko('boutique du jour : achat refusé à tort',{k:k8,r:o8.raison}); }
    else { op='fermer et rouvrir'; var t0=JSON.stringify(biens()); SAVE.flush(); SAVE.load(); var t1=JSON.stringify(biens()); if(t0!==t1)ko('la sauvegarde relue est différente',{av:t0.length,ap:t1.length}); }
    st(op); B+=d; if(!pres(bank(),B)){ ko('la banque ne tombe pas juste : '+op,{attendu:B,banque:bank(),ecart:bank()-B}); B=bank(); }
    if(!(bank()>=0)||!isFinite(bank()))ko('banque négative ou illisible',{op:op,b:bank()}); var ap=biens(); garde(av,ap,op); if(ap.cl<0||ap.cl>9)ko('clés hors bornes',{op:op,n:ap.cl});
    if(ganes>0){ var g1=(SAVE.d.m2&&SAVE.d.m2.c&&SAVE.d.m2.c.gagne)||0; if(!pres(g1-g0,ganes))ko('le total « argent gagné » ne suit pas : '+op,{d:g1-g0,a:ganes}); }
    if((SAVE.d.bankMax||0)<bank()-.02&&op!=='course puis ×2')ko('le record de banque est sous la banque : '+op,{m:SAVE.d.bankMax,b:bank()});
    if(op==='course puis ×2')bankMaxMaj();
  }
  return JSON.stringify({stat:stat,defauts:vus,exemples:K,banque:Math.round(bank()),voitures:(SAVE.d.owned||[]).length});
})()`);
const o=JSON.parse(r),n=Object.keys(o.defauts).length;
console.log('L\'ÉPREUVE DE L\'ÉCONOMIE — '+N+' opérations, graine '+G0); console.log(Object.keys(o.stat).map(function(k){ return '  '+k+' : '+o.stat[k]; }).join('\n'));
console.log('  à la fin : '+o.banque+' en banque, '+o.voitures+' voitures');
if(n){ console.log('\nDÉFAUTS :'); Object.keys(o.defauts).forEach(function(k){ console.log('  KO  '+k+' ×'+o.defauts[k]); }); o.exemples.forEach(function(x){ console.log('      '+x.slice(0,300)); }); }
else console.log('ÉCONOMIE OK — les comptes tombent juste');
process.exit(n?1:0);
