/* LES CAPTURES DE LA FICHE APP STORE, LES ÉCRANS (25/12/2026) : le jeu TEL QUE L'APP L'EMBARQUE (preparer-www --essai, faux StoreKit du banc), 440 × 956 points × 3 = 1320 × 2868, marges d'encoche comprises.
   node outils/captures-fiche/menus.cjs <dossier de sortie> <fr|en> [voiture (index dans CARS)] */
const fs=require('fs'),path=require('path'),os=require('os');const P=require('../banc-achats/pilote.cjs'),dormir=P.dormir;
const OUT=process.argv[2],LG=process.argv[3]||'fr',V=+(process.argv[4]||4),TL=(process.env.TAILLE||'440x956x3').split('x').map(Number), /* TAILLE=402x874x3 : 1206 × 2622, l'emplacement obligatoire d'App Store Connect */
  R=path.resolve(__dirname,'..','..');
const prix={};fs.readFileSync(R+'/app-ios/outils/produits.csv','utf8').trim().split(/\r?\n/).slice(1).forEach(l=>{const c=l.split(',');prix[c[0]]=c[c.length-1].replace('.',',')+' €';});
(async()=>{fs.mkdirSync(OUT,{recursive:true});
  const d=path.join(os.tmpdir(),'capt-fiche-www');if(!fs.existsSync(d+'/index.html')||process.env.REFAIT)P.fabrique(d);
  const J=await P.ouvre({dossier:d}),c=J.c;global.__J=J;
  await c.send('Emulation.setDeviceMetricsOverride',{width:TL[0],height:TL[1],deviceScaleFactor:TL[2],mobile:true,screenOrientation:{type:'portraitPrimary',angle:0}});
  await c.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await J.vide();await J.ev(`localStorage.clear();sessionStorage.clear();localStorage.ccLang='${LG}';localStorage.__appstore=${JSON.stringify(JSON.stringify({tx:[],n:1000,local:true,regle:{feuille:'ok',reseau:true,catalogue:null,prix}}))};return 1;`);
  await J.seme({bank:48250,gamme:3,owned:[V],equipped:V,bestCar:V,ex:{runs:30}});
  await J.lance(120000);
  await J.ev(`var s=document.documentElement.style;s.setProperty('--ccT','62px');s.setProperty('--ccB','34px');s.setProperty('--ccL','0px');s.setProperty('--ccR','0px');dispatchEvent(new Event('resize'));return 1;`);
  const photo=async n=>{const s=await c.send('Page.captureScreenshot',{format:'jpeg',quality:93},60000);fs.writeFileSync(path.join(OUT,LG+'-'+n+'.jpg'),Buffer.from(s.data,'base64'));console.log(LG,n);};
  const vu=s=>`(function(){var e=document.querySelector(${JSON.stringify(s)});return !!e&&e.getBoundingClientRect().width>0;})()`;
  const attend=async(s,ms)=>{const t0=Date.now();while(Date.now()-t0<ms){if(await J.ev('return '+vu(s)+';').catch(()=>0))return true;await dormir(300);}return false;};
  const clic=async(s,puis,ms=12000)=>{for(let i=0;i<5;i++){await J.touche(s);if(!puis||await attend(puis,ms))return true;}console.log('PAS VU',s,puis);return false;};
  await dormir(6000);await photo('accueil');
  await clic('#mHome [data-m="garage"]','#gShopBas');await dormir(6000);await photo('garage');
  await clic('#gShopBas','#gBqCats [data-c]');await dormir(7000);await photo('boutique');
  const cats=await J.ev(`return JSON.stringify([...document.querySelectorAll('#gBqCats [data-c]')].map(e=>e.dataset.c));`);console.log('rayons',cats);
  for(const k of (process.env.RAYONS||'peinture').split(',')){await J.touche(`#gBqCats [data-c="${k}"]`);await dormir(5500);
    const L=JSON.parse(await J.ev(`return JSON.stringify([...document.querySelectorAll('#gBqPan [data-k]')].map(e=>e.dataset.k).slice(0,60));`));console.log(k,L.slice(0,60).join(' '));
    await photo('rayon-'+k);}
  console.log('erreurs',J.erreurs.slice(0,4));await J.ferme();
})().catch(async e=>{console.error(e);try{await global.__J.ferme();}catch(_){}process.exit(1);});
