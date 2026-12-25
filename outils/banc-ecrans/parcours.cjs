/* ===== LES PARCOURS DES ÉCRANS (24/12/2026) =====
   UN seul Chrome, au doigt : le retour depuis chaque écran, le double appui, une fenêtre par-dessus une autre, la langue changée à chaud, le téléphone qui tourne,
   et la mesure de l'ouverture de la série de jours (--serie 1).
     NODE_PATH=<dossier qui contient ws> node outils/banc-ecrans/parcours.cjs --out <dossier> [--parties retour,double,fenetres,langue,rotation,serie]
   Chaque ligne : OK ou ✘, avec ce qui a été lu. */
const N=require('../nav.cjs'),RELEVE=require('./releve.cjs'),fs=require('fs'),path=require('path');
const A={};for(let i=2;i<process.argv.length;i+=2)A[process.argv[i].replace(/^--/,'')]=process.argv[i+1];
const OUT=path.resolve(A.out||'parcours');fs.mkdirSync(OUT,{recursive:true});
const PARTIES=(A.parties||'retour,double,fenetres,langue,rotation').split(',');
const SAVE={bank:48500,aura:1200,auraMax:3000,owned:[92,51],ex:{runs:12},plq:{m:'fr',x:'CC-161-RZ',ok:1},spinJ:0,shopVu:1,jour:{d:'',n:0}};
const ESC="document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}))";
/* où on est : la couche du dessus et l'écran de la coque */
const OU=`(function(){const v=s=>{const e=document.querySelector(s);return !!(e&&e.getClientRects().length&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden');};
  const g=document.getElementById('garage'),o=document.getElementById('overlay');
  if(v('#modale.on:not(.sortant)'))return 'fenetre:'+document.getElementById('modT').textContent;
  if(v('#confFen'))return 'confidentialite';if(v('#plq.on'))return 'plaque';if(v('#prof.on'))return 'profil';
  if(v('#serieW.on'))return 'serie';if(v('#coffreM.on'))return 'coffres';
  const m=document.querySelector('#multi .muP.on');if(m&&m.getClientRects().length)return 'multi:'+m.id;
  if(document.body.classList.contains('setPause'))return 'pause-reglages';
  if(v('#tPanel.open'))return 'pause';
  if(g&&g.classList.contains('on')&&!document.body.classList.contains('titreCiel')){if(g.classList.contains('missions'))return 'missions';if(document.getElementById('gBq')&&v('#gBqPan')&&g.classList.contains('bqOn'))return 'boutique';if(g.classList.contains('atelierInv'))return 'inventaire';if(v('#gBqPan'))return 'boutique';return 'garage';}
  const st=(window.dbgChance&&dbgChance())||{};if(document.body.classList.contains('play')&&st.mode&&!st.gameOver&&!(o&&o.getAttribute('data-ecran')==='home'&&v('#mHome.on')))return 'course:'+st.mode;
  return 'coque:'+(o?o.getAttribute('data-ecran'):'?');})()`;
(async()=>{
  let bon=0,mauvais=[];const g=await N.ouvre({w:390,h:844,dpr:2,multi:true,save:SAVE,delai:40000,q:A.q||''}),{ev,call}=g;
  const marges=async(w,h)=>{const I=w>h?{top:0,left:47,right:47,bottom:21}:{top:47,left:0,right:0,bottom:34};try{await call('Emulation.setSafeAreaInsetsOverride',{insets:{top:I.top,topMax:I.top,left:I.left,leftMax:I.left,bottom:I.bottom,bottomMax:I.bottom,right:I.right,rightMax:I.right}});}catch(e){}return I;};
  const tourne=async(w,h)=>{await call('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:2,mobile:true,screenWidth:w,screenHeight:h,screenOrientation:{type:w>h?'landscapePrimary':'portraitPrimary',angle:w>h?90:0}});return marges(w,h);};
  const js=async(e,ms)=>{let r;try{r=await ev('(function(){'+e+'})()');}catch(x){console.log('   js',e.slice(0,70),x.message.slice(0,160));}await N.dort(ms==null?900:ms);return r;};
  const ou=()=>ev(OU);
  const attend=async(re,ms)=>{const t0=Date.now();let v='';while(Date.now()-t0<(ms||6000)){v=await ou();if(re.test(v))return v;await N.dort(120);}return v;};
  const centre=async(sel,fx,fy)=>JSON.parse(await ev(`(function(){for(const e of document.querySelectorAll(${JSON.stringify(sel)})){const b=e.getBoundingClientRect();if(b.width<2||b.height<2)continue;return JSON.stringify([b.left+b.width*${fx||.5},b.top+b.height*${fy||.5}]);}return 'null'})()`));
  const tap=async(sel,ms,fx,fy)=>{const r=await centre(sel,fx,fy);if(!r){console.log('   introuvable',sel);return false;}await g.touche(r[0],r[1]);await N.dort(ms==null?900:ms);return true;};
  const deux=async(sel,ms,fx,fy)=>{const r=await centre(sel,fx,fy);if(!r){console.log('   introuvable',sel);return false;}for(let i=0;i<2;i++){await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r[0],y:r[1]}]});await N.dort(30);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await N.dort(70);}await N.dort(ms==null?1600:ms);return true;};
  const dit=(nom,ok,lu)=>{if(ok)bon++;else mauvais.push(nom+' : '+lu);console.log((ok?'OK  ':'✘   ')+nom+(lu!=null?'  ['+lu+']':''));};
  const va=async(nom,re,ms)=>{const v=await attend(re,ms);dit(nom,re.test(v),v);return re.test(v);};
  const accueil=async()=>{await js("window.__mGo&&__mGo('home')",900);return attend(/^coque:home/,5000);};
  const photo=n=>g.photo(path.join(OUT,n+'.jpg'));
  try{
    await marges(390,844);await g.pret(60000);await N.dort(1500);
    if(PARTIES.includes('retour')){
      console.log('--- LE RETOUR DEPUIS CHAQUE ÉCRAN');
      await tap('#mHome [data-m="set"]',1000);await va('accueil → réglages',/^coque:set/);await tap('#mSet .mBack',900);await va('réglages → RETOUR → accueil',/^coque:home/);
      await tap('#mHome [data-m="shop"]',1200);await va('accueil → achat',/^coque:shop/);await tap('#mShop .mBack',900);await va('achat → RETOUR → accueil',/^coque:home/);
      await tap('#mHome [data-m="set"]',900);await js("document.querySelector('#mSet [data-m=conf]').click()",700);await va('réglages → confidentialité',/^confidentialite/);
      await js("document.querySelector('#confFen .confX').scrollIntoView()",200);await tap('#confFen .confX',700);await va('confidentialité → FERMER → réglages',/^coque:set/);await tap('#mSet .mBack',800);
      await tap('#mHome [data-m="garage"]',2600);await va('accueil → garage',/^garage/);
      await tap('#gvCof',1500);await va('garage → inventaire',/^inventaire/);await tap('#gvCof',1500);await va('inventaire → RETOUR → garage',/^garage/);
      await tap('#gShopBas',4500,.82,.84);await va('garage → boutique',/^boutique/);await tap('#gBqDock .bqRet, #gBqRet, [data-bq=ret], #gShopBas',2200);await va('boutique → ◀ → garage',/^garage/);
      await tap('#gvMis',2000);await va('garage → missions',/^missions/);await tap('#gMis .gmHome',2000);await va('missions → RETOUR',/^(garage|coque:home)/);
      if(!/^garage/.test(await ou())){await accueil();await tap('#mHome [data-m="garage"]',2600);}
      await tap('#gProf',1300);await va('garage → profil',/^profil/);await js("document.querySelector('#prof .pfChg').click()",1000);await va('profil → plaque',/^plaque/);
      await tap('#plq .plRet',900);await va('plaque → RETOUR → profil',/^profil/);await tap('#prof .pfRet',900);await va('profil → RETOUR → garage',/^garage/);
      await tap('#gHomeBas',2200);await va('garage → MENU → accueil',/^coque:home/);
      await js("dbgMultiEcran('muChoix')",1800);await tap('#muChoix .mBack, #muChoix [data-mu=ret], #muChoixRetour',1000);await va('SOLO / SURVIVANT → RETOUR → accueil',/^coque:home/);
      await js("dbgMultiEcran('muChoix')",1200);await js("dbgMultiEcran('muEntree')",1200);await tap('#muEntreeRetour',1000);await va('SURVIVANT → ◀',/^(multi:muChoix|coque:home)/);
      await js('dbgMultiEcran(null)',500);await accueil();
      await js('dbgJouer()',600);await attend(/^course:drive/,40000);await N.dort(2500);await js('__panBascule()',1100);await va('course → pause',/^pause$/);
      await js("document.querySelector('#tPanel [data-a=tous]').click()",1000);await va('pause → réglages',/^(pause-reglages|coque:set)/);await tap('#mSet .mBack',1000);await va('réglages de pause → RETOUR → pause',/^pause$/);
      await tap('#tPanel [data-a=close]',900);await va('pause → REPRENDRE → course',/^course/);
      await js('__panBascule()',900);await js("document.querySelector('#tPanel [data-a=quit]').click()",900);await va('pause → QUITTER ?',/^fenetre/);await js(ESC,700);await va('QUITTER ? → Échap → pause',/^pause$/);
      await js("document.querySelector('#tPanel [data-a=quit]').click()",1000);await tap('#modale .modB .pb-red',2600);await va('QUITTER confirmé → accueil',/^coque:(home|dead)/);await accueil();
    }
    if(PARTIES.includes('double')){
      console.log('--- LE DOUBLE APPUI');
      await accueil();await deux('#mHome [data-m="set"]');await va('réglages en double',/^coque:set/);await deux('#mSet .mBack');await va('RETOUR en double (rien d’autre ne part)',/^coque:home/);
      await deux('#mHome [data-m="shop"]');await va('achat en double',/^coque:shop/);await deux('#mShop .mBack');await va('RETOUR d’achat en double',/^coque:home/);
      await deux('#mHome [data-m="garage"]',3200);await va('garage en double (aucune touche du garage prise au vol)',/^garage/);
      await deux('#gvCof',2200);await va('inventaire en double (il reste ouvert, ou revient au garage : jamais autre chose)',/^(inventaire|garage)/);if(/^inventaire/.test(await ou()))await tap('#gvCof',1400);
      await deux('#gvMis',2400);await va('missions en double',/^missions/);await deux('#gMis .gmHome',2400);await va('RETOUR des missions en double',/^(garage|coque:home)/);
      await accueil();await tap('#mHome [data-m="set"]',900);await js("document.querySelector('#mSet [data-m=wipe]').click()",60);
      const r=await centre('#modale .modB .pb-red');if(r){await g.touche(r[0],r[1]);await N.dort(500);}await va('EFFACER tapé dans la foulée : la fenêtre reste (bouton armé après 0,4 s)',/^fenetre/);await js(ESC,600);await va('Échap annule EFFACER',/^coque:set/);
      const b=await ev("JSON.parse(localStorage.cashcarSave).bank");dit('la sauvegarde est intacte',b>0,b);await tap('#mSet .mBack',800);
    }
    if(PARTIES.includes('fenetres')){
      console.log('--- UNE FENÊTRE PAR-DESSUS UNE AUTRE');
      await accueil();await tap('#mHome [data-m="set"]',900);await js("document.querySelector('#mSet [data-m=exp]').click()",700);const s0=await ev("document.getElementById('modC').scrollTop");dit('MA SAUVEGARDE montre le début du code',s0===0,'défilement '+s0);
      await js("document.querySelector('#modale.on .modB .pbtn').click()",250);const tst=await ev("document.getElementById('toast').classList.contains('on')+' '+document.getElementById('toast').textContent");dit('COPIER : le message paraît',/^true/.test(tst),tst);await js(ESC,600);
      await js("document.querySelector('#mSet [data-m=wipe]').click()",700);await js(ESC,500);await va('Échap ne ferme que la fenêtre du dessus (réglages dessous)',/^coque:set/);
      await js("document.querySelector('#mSet [data-m=conf]').click()",700);await js(ESC,500);await va('Échap ne ferme que la confidentialité',/^coque:set/);
      await js(ESC,900);await va('Échap ferme les réglages',/^coque:home/);
      await js("dbgMultiEcran('muEntree')",1300);await js("document.getElementById('muRegles').click()",900);await va('SURVIVANT → les règles par-dessus',/^fenetre/);
      const z=await ev("(function(){const r=document.querySelector('#modale .modIn').getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+30);return !!(t&&t.closest('#modale'))})()");dit('les règles sont au-dessus des écrans du SURVIVANT',z,z);
      await js("[...document.querySelectorAll('#modale.on .modB .pbtn')].slice(-1)[0].click()",700);await va('règles fermées → SURVIVANT',/^multi:muEntree/);await js('dbgMultiEcran(null)',500);
    }
    if(PARTIES.includes('langue')){
      console.log('--- LA LANGUE CHANGÉE À CHAUD (français → anglais, sans recharger)');
      /* chaque écran est d'abord montré en français (ses textes sont écrits), puis la langue change dans les réglages et on les relit */
      const T={};const lis=async(k,c)=>{const r=JSON.parse(await ev(RELEVE+"({top:0,left:0,bottom:0,right:0})"));T[k]=T[k]||{};T[k][c]=r.textes;};
      const visite=async c=>{
        await accueil();await lis('accueil',c);
        await js("__mGo('set')",900);await lis('réglages',c);await js("__mGo('shop')",1300);await lis('achat',c);await accueil();
        await tap('#mHome [data-m="garage"]',2600);await lis('garage',c);await tap('#gvCof',1500);await lis('inventaire',c);await tap('.gTab[data-tab="aile"]',900);await lis('inventaire ailes',c);await tap('.gTab[data-tab="figure"]',900);await lis('inventaire figures',c);await tap('#gvCof',1300);
        await tap('#gvMis',1800);await lis('missions',c);await tap('#gMis .gmHome',1800);if(!/^garage/.test(await ou())){await accueil();await tap('#mHome [data-m="garage"]',2600);}
        await tap('#gShopBas',4200,.82,.84);await lis('boutique',c);for(const q of ['peinture','aile','figure'])if(await tap('#gBqCats [data-c="'+q+'"]',1500))await lis('boutique '+q,c);
        await accueil();await js('dbgProfil()',1000);await lis('profil',c);await js("document.querySelector('#prof .pfChg').click()",800);await lis('plaque',c);await js("document.querySelector('#plq .plRet').click()",600);await js("document.querySelector('#prof .pfRet').click()",600);await accueil();
        await js("dbgMultiEcran('muChoix')",1300);await lis('solo / survivant',c);await js("dbgMultiEcran('muEntree')",1300);await lis('survivant',c);await js("dbgMuEcrans('recherche')",1300);await lis('recherche',c);await js("dbgMuEcrans('fin',{rang:3,n:8,raison:'survivant',dernier:{d:12,p0:40,p:52,c0:1,c:1,prime:5000}})",2600);await lis('fin du survivant',c);await js('dbgMultiEcran(null)',500);await accueil();};
      await visite('fr');
      await js("__mGo('set')",900);for(let i=0;i<4&&(await ev('document.documentElement.lang'))!=='en';i++)await js("document.querySelector('#mSet [data-m=lang]').click()",900);
      const lg=await ev('document.documentElement.lang');dit('LANGUE passe à EN',lg==='en',lg);
      await visite('en');
      const PAREIL=/^(\[?(GARAGE|MISSIONS|MENU|AUDIO|SOLO|PAUSE|NITRO|TURBO|MAX|OFF|ON|OK|AURA|RECORD|TOTAL|CASH|CAR|CASH CAR|FRANCE|RETRO|USA|NEON|ARCADE|PORTUGAL|LUXEMBOURG|TAIL WHIP|ELDORADO|PIGEON|RODEO|FR|EN|2 TAPS|GLISSE|SALTO|SUPERMAN|ROCKET|JOUEUR|TOI|CC|PILOTE\d*|[A-Z_0-9-]*\d+[A-Z_0-9-]*)\]?)$/i;
      let reste=[];for(const k in T){const F=new Set(T[k].fr||[]);for(const t of T[k].en||[])if(F.has(t)&&/[A-Za-zÀ-ÿ]{3}/.test(t)&&!PAREIL.test(t))reste.push(k+' « '+t+' »');}
      reste=[...new Set(reste)];dit('aucun mot français ne reste après le changement',!reste.length,reste.slice(0,40).join(' ; ')||'rien');
      fs.writeFileSync(path.join(OUT,'langue-a-chaud.json'),JSON.stringify(T,null,1));
      await js("__mGo('set')",800);for(let i=0;i<4&&(await ev('document.documentElement.lang'))!=='fr';i++)await js("document.querySelector('#mSet [data-m=lang]').click()",800);await accueil();
    }
    if(PARTIES.includes('rotation')){
      console.log('--- LE TÉLÉPHONE TOURNE (debout → couché → debout) SUR CHAQUE ÉCRAN');
      const boites=()=>ev("(function(){const o={};for(const e of document.querySelectorAll('[id],.pbtn,.mLigne')){if(!e.getClientRects().length)continue;const s=getComputedStyle(e);if(s.visibility==='hidden'||+s.opacity<.05||/canvas|script|style/i.test(e.tagName))continue;const b=e.getBoundingClientRect();if(b.width<2||b.height<2||b.right<0||b.bottom<0||b.left>innerWidth||b.top>innerHeight)continue;const k=(e.id||e.className)+'|'+(e.textContent||'').trim().slice(0,14);if(!(k in o))o[k]=[b.left,b.top,b.width,b.height].map(Math.round);}return JSON.stringify(o)})()").then(JSON.parse);
      const essai=async(nom,ouvre,ferme)=>{await ouvre();const av=await boites();let I=await tourne(844,390);await N.dort(1500);const r=JSON.parse(await ev(RELEVE+'('+JSON.stringify(I)+')'));await photo('rot-'+nom+'-couche');
        await tourne(390,844);await N.dort(1500);const ap=await boites();await photo('rot-'+nom+'-debout');
        const bouge=[];for(const k in av)if(ap[k]){const d=Math.max(...av[k].map((v,i)=>Math.abs(v-ap[k][i])));if(d>6)bouge.push(k.replace(/\s+/g,' ').slice(0,34)+' '+av[k]+' → '+ap[k]);}
        dit('rotation : '+nom+', couché rien ne sort de l’écran',!r.hors.length,r.hors.slice(0,4).join(' ; ')||'rien');dit('rotation : '+nom+', revenu debout tout est à sa place',!bouge.length,bouge.slice(0,5).join(' ; ')||'rien');if(ferme)await ferme();};
      await accueil();await essai('accueil',async()=>{});
      await essai('reglages',()=>js("__mGo('set')",900),accueil);await essai('achat',()=>js("__mGo('shop')",1300),accueil);
      await essai('garage',()=>tap('#mHome [data-m="garage"]',2800));await essai('inventaire',()=>tap('#gvCof',1500),()=>tap('#gvCof',1300));
      await essai('missions',()=>tap('#gvMis',1800),async()=>{await accueil();await tap('#mHome [data-m="garage"]',2600);});await essai('boutique',()=>tap('#gShopBas',4500,.82,.84),accueil);
      await essai('profil',()=>js('dbgProfil()',1000),()=>js("document.querySelector('#prof .pfRet').click()",600));await accueil();
      await essai('fenetre',async()=>{await js("__mGo('set')",800);await js("document.querySelector('#mSet [data-m=wipe]').click()",800);},async()=>{await js(ESC,500);await accueil();});
      await essai('survivant',()=>js("dbgMultiEcran('muEntree')",1400));await essai('fin-survivant',()=>js("dbgMuEcrans('fin',{rang:3,n:8,raison:'survivant',dernier:{d:12,p0:40,p:52,c0:1,c:1,prime:5000}})",3000),async()=>{await js('dbgMultiEcran(null)',500);await accueil();});
      await essai('pause',async()=>{await js('dbgJouer()',600);await attend(/^course:drive/,40000);await N.dort(2000);await js('__panBascule()',1100);},()=>js('__panBascule()',600));
      await essai('mort',async()=>{await js("dbgChance('t',45);dbgChance('$',8200);dbgChance('mort')",4500);await js(ESC,1200);await N.dort(8000);},accueil);
    }
    if(PARTIES.includes('serie')){
      console.log('--- L’OUVERTURE DE LA SÉRIE DE JOURS (processeur ralenti ×4, comme un téléphone chaud)');
      await accueil();await N.dort(6000);await call('Emulation.setCPUThrottlingRate',{rate:4});await call('Profiler.enable');await call('Profiler.setSamplingInterval',{interval:250});
      for(let k=1;k<=3;k++){
        await g.gels();await call('Profiler.start');
        const r=await ev("(async function(){window.__lt=[];try{window.__po=new PerformanceObserver(function(l){for(const e of l.getEntries())window.__lt.push([Math.round(e.startTime-window.__t0),Math.round(e.duration)])});window.__po.observe({entryTypes:['longtask']})}catch(e){}const t0=window.__t0=performance.now();dbgSerie('ecran',3);const t1=performance.now();await new Promise(r=>requestAnimationFrame(r));const t2=performance.now();await new Promise(r=>requestAnimationFrame(r));return [t1-t0,t2-t1,performance.now()-t2].map(Math.round)})()");
        await N.dort(3000);const {profile}=await call('Profiler.stop');const gels=await g.gels(),lt=await ev('window.__po&&window.__po.disconnect(),JSON.stringify(window.__lt)');
        const P=new Map(),self=new Map();for(const n of profile.nodes)P.set(n.id,n);const par=new Map();for(const n of profile.nodes)for(const c of n.children||[])par.set(c,n.id);
        const tot=new Map();let t=profile.startTime;profile.samples.forEach((id,i)=>{t+=profile.timeDeltas[i];const d=profile.timeDeltas[i]/1000;const n=P.get(id),f=n.callFrame.functionName||'(anonyme)';self.set(f,(self.get(f)||0)+d);const vu=new Set();for(let q=id;q;q=par.get(q)){const m=P.get(q).callFrame.functionName||'(anonyme)';if(!vu.has(m)){vu.add(m);tot.set(m,(tot.get(m)||0)+d);}}});
        const haut=(M,n)=>[...M].sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]+' '+Math.round(x[1])).join(', ');
        console.log('ouverture',k,': JS',r[0],'ms, 1re image',r[1],'ms, 2e',r[2],'ms ; trous',JSON.stringify(gels),'; tâches longues [début, durée]',lt);console.log('   en propre :',haut(self,14));console.log('   en tout   :',haut(tot,26));
        await js("var k=document.querySelector('#serieW .swBt');k&&k.click()",1600);if(/^serie/.test(await ou()))await js("var k=document.querySelector('#serieW .swBt');k&&k.click()",1600);await N.dort(1500);}
      await call('Emulation.setCPUThrottlingRate',{rate:1});
    }
  }catch(e){console.log('ÉCHEC',e.message);mauvais.push('ÉCHEC '+e.message);}
  finally{console.log('\nPARCOURS : '+bon+' bons, '+mauvais.length+' mauvais');for(const m of mauvais)console.log('  ✘ '+m);if(g.err.length)console.log('erreurs de page',[...new Set(g.err)].slice(0,8));g.ferme();process.exit(0);}
})();
