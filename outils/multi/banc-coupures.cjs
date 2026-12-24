/* LES COUPURES DU SURVIVANT (24/12/2026) : le vrai jeu, un relais entre lui et le serveur, une coupure au moment choisi.
   node outils/multi/banc-coupures.cjs <quand> <comment> <secondes> [photo.jpg]
   quand : connexion | recherche | grille | course | mort ; comment : coupe (fermé net) | muet (la 4G perdue, rien ne se ferme) | fond (l'app en arrière-plan, le jeu gelé) */
const N=require('../nav.cjs'),[,,quand='course',comment='coupe',S='5',photo]=process.argv;
(async()=>{const p=await N.ouvre({multi:true,relais:true,q:'bots=7',save:{bank:48500,owned:[0,1,2,3],ex:{runs:12},reglesMulti:1}});
 const L=[],T0=Date.now(),note=s=>{const l=((Date.now()-T0)/1000).toFixed(1)+' '+s;L.push(l);};
 const etat=async()=>{try{return JSON.parse(await p.ev("(function(){var m=dbgMulti(),e=dbgMuEcrans(),t=function(i){var x=document.getElementById(i);return x&&x.getBoundingClientRect().height>0?x.textContent.trim().slice(0,60):''};return JSON.stringify({ec:e.ouvert||'',on:m.on,lien:m.lien,ph:m.phase||'',parti:m.jeu.parti,fini:m.jeu.fini,km:m.jeu.kmh,pause:m.jeu.pause,im:dbgMulti('images').rappels,d:m.jeu.pose?Math.round(m.jeu.pose[1]):0,viv:Object.keys(m.autres).filter(function(k){return m.autres[k].vivant}).length,dep:!document.getElementById('muDepart').hidden,tete:t('muVie'),err:t('muErr1'),rech:t('muRechT')+' / '+t('muRechS')+' / '+t('muPrepaT'),finS:t('muFinS'),finT:t('muFinT'),perdu:t('muPerduS'),gain:t('mGain'),pod:!!document.querySelector('#muPodium.on'),annonce:(document.getElementById('muFil')||{}).textContent||'',msg:(document.getElementById('msg')||{}).textContent||''})})()"));}catch(e){return {rate:e.message.slice(0,80)};}};
 try{await p.pret();await N.dort(400);await p.ev("(localStorage.setItem('cashcarMultiRegles','1'),1)");if(quand==='connexion')p.reseau(comment);
  await p.ev("(dbgMultiEcran('muChoix'),document.getElementById('muSurv').click(),1)");await N.dort(900);await p.ev("(document.getElementById('muJouerClasse').click(),1)");if(quand!=='connexion')await N.dort(900);
  await p.ev("(function(){var b=[].filter.call(document.querySelectorAll('#modale.on .pbtn'),function(e){return /AGREE|ACCEPTE/.test(e.textContent)})[0];if(b)b.click();return 1})()");
  const attend=async(f,ms)=>{const t=Date.now();while(Date.now()-t<ms){const e=await etat();if(!e.rate&&f(e))return e;await N.dort(quand==='connexion'?20:200);}return null;};
  const la={connexion:e=>e.ec==='muRecherche'&&e.lien!=='ouvert',recherche:e=>e.ec==='muRecherche'&&e.lien==='ouvert'&&e.ph==='attente',grille:e=>e.dep,course:e=>e.on&&e.parti&&!e.dep&&e.d>300,mort:e=>e.ec==='muFin'}[quand];
  if(quand==='mort'){await attend(e=>e.on&&e.parti&&!e.dep&&e.d>200,50000);await p.ev("try{mortCause='test';}catch(e){};1");}
  if(!await attend(la,70000))throw new Error('moment jamais atteint : '+JSON.stringify(await etat()));
  if(quand==='grille')await N.dort(1500);let av=await etat();note('AVANT '+JSON.stringify(av));
  if(comment==='fond'){await p.ev("(function(){Object.defineProperty(document,'hidden',{configurable:true,get:function(){return !!window.__fond}});Object.defineProperty(document,'visibilityState',{configurable:true,get:function(){return window.__fond?'hidden':'visible'}});window.__fond=1;document.dispatchEvent(new Event('visibilitychange'));document.dispatchEvent(new Event('pause'));return 1})()");await N.dort(300);p.gele(true);await N.dort(+S*1000);p.gele(false);await N.dort(100);await p.ev("(window.__fond=0,document.dispatchEvent(new Event('visibilitychange')),document.dispatchEvent(new Event('resume')),1)");note('RETOUR');}
  else p.reseau(comment);
  let der='',t1=Date.now(),remis=comment==='fond',apres=0;
  for(;;){await N.dort(500);const e=await etat();if(!remis&&Date.now()-t1>=+S*1000){p.reseau('ok');remis=true;t1=Date.now();note('RÉSEAU REVENU');}
   const cle=[e.ec,e.pause,e.on,e.lien,e.parti,e.fini,e.dep,e.err,e.finS,e.perdu,e.pod,e.tete.replace(/\d+/g,'#'),e.rech.replace(/\d+/g,'#')].join('|');if(cle!==der){der=cle;note(JSON.stringify(Object.fromEntries(Object.entries(e).filter(([k,v])=>v!==''&&v!==false&&v!==' /  / '))));}
   if(remis&&Date.now()-t1>(+process.env.APRES||14)*1000)break;}
  if(photo)await p.photo(photo);const f=await etat();note('FIN '+JSON.stringify(f));
 }catch(e){note('ÉCHEC '+e.message);}
 console.log('=== '+quand+' / '+comment+' / '+S+' s\n'+L.map(l=>l.slice(0,420)).join('\n')+'\nerreurs '+JSON.stringify(p.err.slice(0,5)));p.ferme();process.exit(0);})();
