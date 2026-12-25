/* ===== DE VRAIES PARTIES SURVIVANT, DU MENU AU MENU (24/12/2026, avant la sortie) =====
   Le vrai jeu dans un Chrome sans fenêtre et muet (outils/nav.cjs), le vrai serveur sur ce poste. Rien ne sort du Mac.
     node outils/multi/verif-parties-survivant.cjs [--carte=espace] [--classe=E] [--duree=250] [--mort=rien|abandon|vol|chute] [--mortA=45] [--lang=fr|en] [--debout=1] [--photos=<dossier>] [--q=<plus>] [--rejoue=1] [--coupe=20] [--gagne=1]
   --carte : une course d'essai sur cette carte (sinon la partie publique complète : JOUER, recherche, grille). --mort=vol : ABANDONNER pendant un vol ; =abandon : au sol ; =chute : la caisse saute.
   --coupe=20 : le serveur ne répond plus à 20 s de course, pour de bon : la partie doit continuer « en solo », puis finir sur l'écran de mort, sans ×2 par pub.
   Rend : le fil des états, le relevé des rivaux (hauteur, largeur, téléportations, gels, invisibles), la bombe (écart à la caisse qui la porte), le classement et les gains, les erreurs de la page. */
'use strict';
const N=require('../nav.cjs'),fs=require('fs'),path=require('path');
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const DUREE=+(opt.duree||250),MORT=opt.mort||'rien',MORTA=+(opt.mortA||45),PH=opt.photos;if(PH)fs.mkdirSync(PH,{recursive:true});
const debout=opt.debout==='1',c50=function(a,p){if(!a.length)return null;const b=a.slice().sort(function(x,y){return x-y;});return +b[Math.min(b.length-1,Math.floor(p*b.length))].toFixed(2);};
(async()=>{
  /* --gagne=1 : les traces des bots coupées entre 16 et 28 s (dossier temporaire, effacé à la fin) : ils tombent tous, je gagne une vraie partie publique, podium et prime compris */
  let dosBots=''; if(opt.gagne==='1'){ dosBots=fs.mkdtempSync(path.join(require('os').tmpdir(),'bots-courts-')); const f=(opt.trace||'espace-530303')+'.json',T=JSON.parse(fs.readFileSync(path.join(__dirname,'..','..','serveur-multi','bots',f),'utf8'));
    T.bots.forEach(function(b,i){ const D=16000+(i%9)*1500; let k=0; while(k<b.t.length&&b.t[k]<=D)k++; b.t=b.t.slice(0,k); b.e=b.e.slice(0,k); b.duree=b.t[k-1]; b.dist=b.e[k-1][1]; b.mort='chute'; }); fs.writeFileSync(path.join(dosBots,f),JSON.stringify(T)); }
  const p=await N.ouvre({multi:true,env:dosBots?{BOTS:dosBots}:null,relais:!!opt.coupe,w:debout?390:844,h:debout?844:390,dpr:2,save:{bank:48500,owned:[0,1,2,3],ex:{runs:12},reglesMulti:1,gamme:3,eco:3},avant:"try{localStorage.setItem('cashcarMultiRegles','1');"+(opt.lang?"localStorage.setItem('ccLang','"+(opt.lang==='en'?'en':'fr')+"');":'')+"}catch(e){}",
    q:'bots=7'+(opt.carte?'&essai=1&palier=1&carte='+opt.carte+(opt.classe?'&classe='+opt.classe:''):(opt.classe?'&classe='+opt.classe:''))+(opt.lang?'&lang='+opt.lang:'')+(opt.q?'&'+opt.q:'')});
  const L=[],T0=Date.now(),s0=()=>((Date.now()-T0)/1000).toFixed(1),note=s=>{const l=s0()+' '+s;L.push(l);console.log(l.slice(0,700));};let nPh=0;
  const photo=async n=>{if(PH)try{await p.photo(path.join(PH,String(++nPh).padStart(2,'0')+'-'+n+'.jpg'));}catch(e){}};
  const etat=async()=>JSON.parse(await p.ev("(function(){var m=dbgMulti(),e=dbgMuEcrans(),r=dbgBotsRoute(),b=dbgEmotes(),vis=function(i){var x=document.getElementById(i);if(!x)return '';var q=x.getBoundingClientRect();return q.height>0&&getComputedStyle(x).visibility!=='hidden'?x.innerText.replace(/\\s+/g,' ').trim().slice(0,400):'';};"+
    "return JSON.stringify({ec:e.ouvert||'',on:m.on,ph:m.phase||'',z:m.zone,carte:m.carte,g:m.graine,moi:m.moi&&m.moi.id,mode:m.jeu.mode,parti:m.jeu.parti,fini:m.jeu.fini,pause:m.jeu.pause,kmh:m.jeu.kmh,r:r,bombe:b.bombe,chance:!!(document.getElementById('chance')&&document.getElementById('chance').classList.contains('on')),hud:vis('muHud')||vis('muTete'),verdict:document.body.classList.contains('muVerdictOn'),home:document.getElementById('overlay').getAttribute('data-ecran'),bank:Math.round(dbgEco().bank),money:dbgEco().money})})()"));
  const relR=[],HUD=[];let hudT=0;let e=null,der='',echec='';
  const cle=x=>[x.ec,x.on,x.ph,x.z,x.parti,x.fini,x.pause,x.chance,x.verdict,x.ec?'':x.mode==='boom'?'boom':''].join('|');
  const suis=async()=>{e=await etat();const k=cle(e);if(k!==der){der=k;note([e.ec||'(jeu)',e.on?'EN COURSE':'',e.ph,'zone '+e.z,e.carte||'',e.mode,e.pause?'PAUSE':'',e.chance?'SECONDE CHANCE':'',e.verdict?'VERDICT':'',e.fini?'FINI':'','home='+e.home].filter(Boolean).join(' · '));}return e;};
  const attend=async(f,ms,pas)=>{const t=Date.now();while(Date.now()-t<ms){try{const x=await suis();if(f(x))return x;}catch(er){}await N.dort(pas||200);}return null;};
  try{
    if(!opt.carte){ if(!await p.pret(60000))throw new Error('le menu ne vient pas');await N.dort(500);await photo('menu');
      await p.ev("(dbgMultiEcran('muChoix'),document.getElementById('muSurv').click(),1)");await N.dort(900);await photo('entree');
      await p.ev("(document.getElementById('muJouerClasse').click(),1)");await N.dort(500);
      await p.ev("(function(){var b=[].filter.call(document.querySelectorAll('#modale.on .pbtn'),function(e){return /AGREE|ACCEPTE/.test(e.textContent)})[0];if(b)b.click();return 1})()");
      if(!await attend(x=>x.ec==='muRecherche',8000))throw new Error('la recherche ne s\'ouvre pas');await N.dort(3500);await photo('recherche');
    }else{ for(let i=0;i<200&&!(e&&e.on);i++){try{await suis();}catch(er){}if(!(e&&e.on)){await p.touche(p.w/2,p.h*.45);await N.dort(700);}} }
    const PILOTEA="dbgAuto(true,0,{vol:true,saut:"+(MORT==='vol'?'6,imp:16':'0')+"})";
    for(let tour=0;tour<(opt.rejoue==='1'?2:1);tour++){
      if(!await attend(x=>x.on&&x.r.autres.length>0,70000))throw new Error('la course ne part pas');
      await photo('grille1');await N.dort(2500);await photo('grille2');
      if(!await attend(x=>x.r.t0&&x.r.t>=x.r.t0,40000))throw new Error('pas de GO');
      await p.ev(PILOTEA+";1");await p.ev("dbgBotsTrace(40000)");await p.ev("(function(){if(window.__bombes)return;window.__bombes=[];(function f(){var b=null;try{b=dbgEmotes().ecart;}catch(e){}if(b!=null&&window.__bombes.length<20000)window.__bombes.push(b);requestAnimationFrame(f);})();})()");note('GO  banque '+e.bank+' graine '+e.g+' carte '+e.carte+' rivaux '+e.r.autres.length);await N.dort(700);await photo('go');
      const go=Date.now();let mortFaite=false,phT=0,finVue=false;
      while(Date.now()-go<DUREE*1000){
        await suis();const t=(Date.now()-go)/1000;
        relR.push({t:t,x:e});if(t-(hudT||0)>=5){hudT=t;try{HUD.push([+t.toFixed(1),await p.ev("(function(){var x=[].filter.call(document.querySelectorAll('#muHud,#muTete,.muHud,[id^=muH]'),function(e){return e.getBoundingClientRect().height>0})[0];var v=0,d=[],m=dbgMulti();for(var k in m.autres)if(m.autres[k].vivant)v++;return (x?x.innerText.replace(/\\s+/g,' ').trim().slice(0,90):'(pas de HUD)')+' [vivants autres '+v+']'})()")]);}catch(er){}}
        if(t-phT>=(dosBots&&t>24?1.5:t<20?5:15)&&!e.ec){phT=t;await photo('course-'+Math.round(t)+'s');}
        if(!mortFaite&&MORT!=='rien'&&t>MORTA&&e.on&&!e.fini&&!e.chance){
          if(MORT==='vol'&&e.mode!=='fall'){await N.dort(30);continue;}
          mortFaite=true;note('>>> '+MORT.toUpperCase()+' (mode '+e.mode+')');
          if(MORT==='chute')await p.ev("(dbgExplo('chute'),1)");
          else{await p.ev("(dbgMultiEcran('muAband'),1)");await N.dort(120);await p.ev("(document.getElementById('muAbandOui').click(),1)");}
          for(let i=0;i<8;i++){await N.dort(250);await suis();}await photo('apres-'+MORT);
        }
        if(opt.coupe&&t>+opt.coupe){await p.reseau('coupe');note('>>> LE SERVEUR NE RÉPOND PLUS');break;}
        if(e.ec==='muFin'){finVue=true;break;}
        if(e.ec==='muPerdu'){echec='CONNEXION PERDUE';break;}
        await N.dort(200);
      }
      if(opt.coupe){ if(e.on)await attend(x=>!x.on,90000);note('LIEN PERDU '+cle(e)+' · dit à l\'écran : '+await p.ev("(function(){var x=document.getElementById('muSoloDit')||{},m=document.getElementById('msg'),vu=function(n){return n&&n.getBoundingClientRect&&n.getBoundingClientRect().height>0&&+getComputedStyle(n).opacity>.3};return vu(x)?x.textContent:vu(m)?m.textContent:'RIEN'})()"));await photo('perdu');await N.dort(4000);await suis();await photo('en-solo');note('en solo : roule '+(e.parti&&!e.fini)+', argent '+e.money);
        await p.ev("(dbgExplo('chute'),1)");await attend(x=>x.home==='dead',30000);await N.dort(5000);await photo('mort-solo');note('×2 PAR PUB '+await p.ev('JSON.stringify(dbgDouble())')+' · niveau de pilote '+await p.ev('JSON.stringify((function(){var d=dbgPilote();return {classe:d.classe,points:d.points,courses:d.courses,dernier:d.dernier&&{rang:d.dernier.rang,d:d.dernier.d,prime:d.dernier.prime}}})())'));
        await p.ev("(function(){var b=[].filter.call(document.querySelectorAll('.pbtn,button'),function(x){var r=x.getBoundingClientRect();return r.height>8&&/^(MENU|ACCUEIL|HOME|RETOUR|PASSER|SKIP)/.test(x.innerText.trim())})[0];if(b)b.click();return b?b.innerText:''})()");await N.dort(2500);await photo('apres-mort-solo');break; }
      if(!finVue&&!echec){note('durée atteinte, la caisse saute');await p.ev("(dbgExplo('chute'),1)");finVue=!!await attend(x=>x.ec==='muFin',30000);}
      await N.dort(1500);await photo('fin1');await N.dort(4500);await photo('fin2');await suis();
      note('FIN '+await p.ev("(function(){var t=function(i){var x=document.getElementById(i);return x?x.innerText.replace(/\\s+/g,' ').trim():''};return [t('muFinT'),t('muFinS'),t('muClassement').slice(0,420),t('muGains').slice(0,300)].join(' || ')})()"));note('banque '+e.bank+' argent de course '+e.money);
      if(tour===0&&opt.rejoue==='1'){await p.ev("(document.getElementById('muRejouer').click(),1)");await N.dort(1200);await photo('rejouer');note('REJOUER');}
    }
    if(!opt.coupe)await p.ev("(document.getElementById('muMenu').click(),1)");const m=await attend(x=>x.home==='home'&&!x.on&&!x.ec,9000);note(m?'MENU retrouvé, banque '+m.bank:'MENU NON RETROUVÉ '+cle(e));await N.dort(900);await photo('menu-retour');await N.dort(2600);await photo('menu-retour2');await N.dort(4000);await photo('menu-retour3');note('AU MENU '+await p.ev("(function(){var t=[].filter.call(document.querySelectorAll('button,.pbtn,h1,h2,b'),function(e){var r=e.getBoundingClientRect();return r.height>4&&r.width>4&&r.bottom>0&&r.top<innerHeight&&getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>.2}).map(function(e){return e.innerText.replace(/\\s+/g,' ').trim()}).filter(Boolean);return t.slice(0,16).join(' | ')})()"));
    const reste=await p.ev("(function(){var m=dbgMulti();return JSON.stringify({on:m.on,autres:Object.keys(m.autres).length,lien:m.lien,phase:m.phase||null,pause:m.jeu.pause,classes:document.body.className})})()");note('APRÈS '+reste);
  }catch(er){echec=er.message;note('ÉCHEC '+er.message);await photo('echec');}
  /* ----- le relevé des rivaux ----- */
  try{const B={};for(const r of relR){for(const a of r.x.r.autres){const o=B[a.id]=B[a.id]||{n:a.pseudo,vu:0,cache:0,cacheS:0,sol:[],vol:0,volH:[],hors:0,travers:0,sortie:'',jm:0,prec:null,fixe:0,fixeMax:0};
      if(a.vivant===false){o.sortie=a.sortie||'?';o.prec=null;continue;}
      if(!a.vu||a.haut==null){o.cache++;o.prec=null;continue;}o.vu++;
      if(a.vol){o.vol++;o.volH.push(a.haut);}else{o.sol.push(Math.abs(a.haut));if(a.cote>r.x.r.demiRoute+1.5)o.hors++;if(a.haut<-1.5)o.travers++;}
      if(o.prec&&r.t>7){const d=Math.hypot(a.aff[0]-o.prec[0],a.aff[1]-o.prec[1],a.aff[2]-o.prec[2]),dt=r.t-o.prec[3];if(d/dt<2){o.fixe+=dt;o.fixeMax=Math.max(o.fixeMax,o.fixe);}else o.fixe=0;}o.prec=a.aff.concat(r.t);}}
    console.log('RIVAUX (relevés 4 fois par seconde)');for(const id in B){const o=B[id];console.log('  '+id.padEnd(4)+o.n.padEnd(14)+' montré '+String(o.vu).padStart(4)+' caché '+String(o.cache).padStart(3)+' │ au sol méd '+c50(o.sol,.5)+' p95 '+c50(o.sol,.95)+' max '+c50(o.sol,1)+' m · hors largeur '+o.hors+' · sous la route '+o.travers+' │ en vol '+o.vol+' (max '+c50(o.volH,1)+' m) │ arrêt max '+o.fixeMax.toFixed(1)+' s │ '+(o.sortie||'en vie'));}
    /* (25/12/2026) le pas se compte à l'heure de l'IMAGE (r[0]), celle qui pose les rivaux, plus à l'horloge lue quand le code tourne (r[1]) : sur la ville, « 6,4 m en 19 ms » (339 m/s) était
       6,4 m en 33,3 ms (193 m/s, 196 juste avant) : une image calculée 14 ms en retard, aucun saut à l'écran. */
    const R=JSON.parse(await p.ev("JSON.stringify(dbgBotsTrace()||[])"));if(PH)fs.writeFileSync(path.join(PH,'images.json'),JSON.stringify(R));const P={};let img=0,saut=0,LS=[];
    for(const r of R){img++;for(let i=5;i<r.length;i+=4){const id=r[i],q=P[id];if(q&&r[0]-q.i<200&&r[0]>q.i){const d=Math.hypot(r[i+1]-q.x,r[i+2]-q.y,r[i+3]-q.z),dt=(r[0]-q.i)/1000,v=d/dt;if(q.v!=null&&d>6&&v>2.2*Math.max(20,q.v)&&v>190){saut++;if(LS.length<12)LS.push(id+' '+d.toFixed(1)+' m en '+Math.round(dt*1000)+' ms (allait à '+Math.round(q.v)+' m/s) à '+(r[1]-R[0][1]>0?((r[1]-R[0][1])/1000).toFixed(1):0)+' s');}P[id]={x:r[i+1],y:r[i+2],z:r[i+3],i:r[0],v:v};}else P[id]={x:r[i+1],y:r[i+2],z:r[i+3],i:r[0],v:null};}}
    console.log('TÉLÉPORTATIONS '+saut+' sur '+img+' images  '+LS.join(' ; '));
  }catch(er){console.log('relevé impossible : '+er.message);}
  if(PH)fs.writeFileSync(path.join(PH,'releves.json'),JSON.stringify(relR));
  try{const b=JSON.parse(await p.ev('JSON.stringify(window.__bombes||[])'));console.log('BOMBE accrochée à sa caisse, écart en px sur '+b.length+' images : méd '+c50(b,.5)+' p95 '+c50(b,.95)+' max '+c50(b,1));}catch(er){}
  console.log('HUD '+HUD.map(x=>x[0]+'s '+x[1]).join(' ; ').slice(0,3000));
  const g=await p.gels().catch(()=>[]);console.log('GELS > 70 ms : '+g.length+', le pire '+(g.length?Math.max.apply(null,g):0)+' ms');
  console.log('ERREURS DE PAGE '+p.err.length+' '+JSON.stringify([...new Set(p.err)].slice(0,8)).slice(0,1200));
  p.ferme();if(dosBots)try{fs.rmSync(dosBots,{recursive:true,force:true});}catch(er){}process.exit(echec?1:0);
})();
