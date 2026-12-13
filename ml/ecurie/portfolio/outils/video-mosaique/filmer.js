/* (5/12/2026) LA MOSAIQUE, etape 2 : FILME les courses d'une liste, une a la fois, SANS ECRAN et sans le volet de l'application.
   Pour chaque course : un navigateur du PC (Edge ou Chrome) lance sans fenetre (navigateur.js) sur la salle de projection
   (ml/labo/projection.js, /projection?rejeu=<course>&film=1), avec un PROFIL NEUF. Les pieges mesures le 5/12 (LISEZ-MOI.md) :
   · LA SAUVEGARDE DU JEU reste dans le navigateur d'un film a l'autre (localStorage « cashcarSave », par origine) : apres une longue course, le
     record garde change les courses suivantes (film different de la course sans ecran, de 63 a 85 m, ou mort avancee de 3,6 s avec « ecart 0 m »).
     Un profil neuf par film, et la sauvegarde videe juste avant le film = une sauvegarde vierge, comme le simulateur.
   · LE VOLET CACHE : quand la session Windows est deconnectee ou le volet du navigateur de l'application cache, l'encodeur du film s'arrete
     (course figee a 96 %). Un navigateur sans fenetre ne depend ni du volet ni de l'ecran.
   · LE JEU PAS ENCORE CHARGE : a froid, la page lance la course avant que le jeu tourne (« differente a partir de 0,1 s ») : on chauffe d'abord,
     et ce cas-la (lui seul) a droit a un second tournage.
   Une course deja filmee et bonne n'est pas refaite. Un film qui n'est pas bon est mis de cote dans <labo>/rate/ et compte comme un echec : un
   ecart qui revient avec une sauvegarde vierge est une vraie difference entre le navigateur et le simulateur.
   usage (racine du depot) : node ml/ecurie/portfolio/outils/video-mosaique/filmer.js <liste.json> <labo> [--port 3190] [--seulement b2,b8] [--navigateur <chemin de msedge.exe ou chrome.exe>]
   Le journal est <labo>/filmer.log ; sa derniere ligne est « FINI : n bons sur m ». */
'use strict';
const fs=require('fs'),path=require('path'),{spawn,execFileSync}=require('child_process'),NV=require('./navigateur.js');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
if(A.length<2){console.error('usage : filmer.js <liste.json> <labo> [--port 3190] [--seulement b2,b8]');process.exit(1);}
const LISTE=JSON.parse(fs.readFileSync(A[0],'utf8')),LABO=path.resolve(A[1]),PORT=+opt('port',3190),SEUL=opt('seulement',null);
const NAV=NV.trouver(opt('navigateur',null));
if(!NAV){console.error('aucun navigateur trouve : --navigateur <chemin>');process.exit(1);}
for(const d of ['rate','profils'])fs.mkdirSync(path.join(LABO,d),{recursive:true});
const journal=path.join(LABO,'filmer.log'),heure=()=>new Date().toTimeString().slice(0,5),dire=s=>{fs.appendFileSync(journal,'['+heure()+'] '+s+'\n');console.log(s);};
const dors=ms=>new Promise(r=>setTimeout(r,ms));
const lireJ=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'));}catch(e){return null;}};
/* un film est bon si la page dit « la meme course que sans ecran, a chaque decision » (exact) : avec une sauvegarde vierge, meme le compteur
   d'argent est le meme. « Ecart 0 m » seul ne suffit pas : mesure le 5/12, deux films a 0 m mouraient 3,6 s plus tot ou 0,5 s plus tard. */
const bon=C=>!!(C&&C.exact===true&&C.ecartMaxMetres===0&&C.decisions&&C.decisions[0]===C.decisions[1]&&!C.imageCoupee&&C.film&&C.film.mode==='exact');
const texte=N=>NV.valeur(N,'document.body.innerText');
const SALLE='http://localhost:'+PORT;
/* LA CHAUFFE : dans un profil neuf, rien n'est en cache ; la page attend 2,5 s que le jeu charge, ce qui ne suffit pas a froid (MESURE le 5/12 :
   « differente a partir de 0,1 s », 600 images en 0,1 s : le jeu ne tournait pas encore). On projette donc d'abord 10 s de la course, sans film,
   jusqu'a ce que la page dise « ecart max 0 m » (au 2e passage ce jour-la). */
async function chauffe(N,course){
  for(let essai=1;essai<=4;essai++){
    if(essai>1)await NV.cdp(N,'Page.navigate',{url:SALLE+'/projection?rejeu='+course+'&images=600&cadence=libre&essai='+essai});
    let t=null;for(let i=0;i<80;i++){await dors(3000);t=await texte(N).catch(()=>null);if(t&&/✔|✘|ERREUR|introuvable|pas pu|ne s'est pas charg/.test(t))break;}
    if(t&&(/✔/.test(t)||/écart max 0 m/.test(t)))return essai;
  }
  return 0;
}
/* LA SAUVEGARDE REDEVIENT VIERGE : les 10 s de chauffe la changent deja (MESURE le 5/12 : apres une chauffe, le compteur d'argent differe des
   4,2 s et deux courses sur quatre meurent a un autre moment). On quitte la page du jeu (elle peut ecrire en partant), on vide ce que le jeu
   garde dans ce profil, puis on ouvre le film. Le cache du navigateur, lui, reste chaud. Jusqu'a 4 essais (la page change encore parfois). */
async function vider(N){
  let v=null;
  for(let essai=1;essai<=4;essai++){
    await NV.cdp(N,'Page.navigate',{url:SALLE+'/'});await dors(2500*essai);
    v=await NV.valeur(N,'(async function(){if(!/^\\/?$/.test(location.pathname))return "pas encore sur l\'accueil";localStorage.clear();sessionStorage.clear();var n=0;try{if(indexedDB.databases){var L=await indexedDB.databases();for(var d of L){indexedDB.deleteDatabase(d.name);n++;}}}catch(e){}return "vide, "+localStorage.length+" cle(s), "+n+" base(s)";})()').catch(()=>null);
    if(v&&/^vide, 0 cle/.test(v))return true;
  }
  dire('   la sauvegarde n\'a pas pu etre videe ('+String(v).slice(0,100)+')');return false;
}
/* un tournage : rend {ok, froid, C, page} ; « froid » = le jeu n'etait pas charge au depart (difference des la premiere decision) */
async function tourner(N,course,fC,fV,t0){
  for(const f of [fC,fV])if(fs.existsSync(f))fs.renameSync(f,path.join(LABO,'rate',Date.now()+'-'+path.basename(f)));
  if(!await vider(N))return {ok:false,froid:false,C:null,page:'sauvegarde pas videe'};
  await NV.cdp(N,'Page.navigate',{url:SALLE+'/projection?rejeu='+course+'&film=1'});
  let dernier='',fige=0,t=null;
  for(;;){await dors(15000);
    if(bon(lireJ(fC))&&fs.existsSync(fV))break;
    t=await texte(N).catch(()=>null);
    const ligne=t?t.split('\n').slice(1,3).join(' | ').slice(0,200):'(page muette)';
    if(ligne!==dernier){dernier=ligne;fige=0;}else fige++;
    if(t&&/fini ·/.test(t)){await dors(1500);break;}
    if(t&&/ERREUR|introuvable|n'a pas pu|ne s'est pas charg/.test(t))break;
    if(fige>=40){dire('   '+course+' : figee depuis 10 minutes ('+ligne+')');break;}
    if(Date.now()-t0>4*3600*1000){dire('   '+course+' : plus de 4 heures, abandon');break;}
  }
  const C=lireJ(fC),ok=bon(C)&&fs.existsSync(fV);
  return {ok:ok,froid:!ok&&/à partir de 0[.,][0-2] s/.test(dernier),C:C,page:dernier};
}
function tuer(p){if(!p||p.exitCode!==null)return;try{if(process.platform==='win32')execFileSync('taskkill',['/pid',String(p.pid),'/T','/F'],{stdio:'ignore'});else p.kill('SIGKILL');}catch(e){}}
(async function(){
  const serveur=spawn(process.execPath,[path.join('ml','labo','projection.js'),'--port',String(PORT)],{env:Object.assign({},process.env,{LABO_DIR:LABO}),stdio:'ignore'});
  await dors(2500);
  const bots=LISTE.bots.filter(b=>!SEUL||SEUL.split(',').includes(b.id));let bons=0,faits=0;
  dire('depart : '+bots.length+' course(s), navigateur '+path.basename(NAV)+' sans fenetre, un profil neuf par film');
  try{
    for(const b of bots){
      const course=b.id+'-g'+b.graine,fC=path.join(LABO,'tampon','projection-'+course+'.json'),fV=path.join(LABO,'videos',course+'.webm');
      if(!fs.existsSync(path.join(LABO,'rejeux',course+'.json'))){dire(course+' : pas de rejeu (jouer.js d\'abord)');faits++;continue;}
      if(bon(lireJ(fC))&&fs.existsSync(fV)){dire(course+' : deja filmee et bonne');bons++;faits++;continue;}
      for(const f of [fC,fV])if(fs.existsSync(f))fs.renameSync(f,path.join(LABO,'rate',Date.now()+'-'+path.basename(f)));
      const t0=Date.now();let N=null,r={ok:false,froid:false,C:null,page:''},essais=0;
      try{
        N=await NV.lancer(NAV,path.join(LABO,'profils',course+'-'+Date.now()),SALLE+'/projection?rejeu='+course+'&images=600&cadence=libre');
        const chaud=await chauffe(N,course).catch(()=>0);
        if(fs.existsSync(fC))fs.renameSync(fC,path.join(LABO,'rate',Date.now()+'-chauffe-'+path.basename(fC)));   /* le controle des 10 s de chauffe n'est pas celui du film */
        if(!chaud)r.page='le jeu ne charge pas (4 chauffes sans « ecart max 0 m »)';
        else do{essais++;r=await tourner(N,course,fC,fV,t0);}while(!r.ok&&r.froid&&essais<2);
      }finally{NV.fermer(N);await dors(1500);}
      const C=r.C;faits++;if(r.ok)bons++;
      dire(course+' ('+b.nom+') : '+(r.ok?'BON':'PAS BON')+' en '+Math.round((Date.now()-t0)/1000)+' s'+(essais>1?' ('+essais+' tournages, le premier a froid)':'')+' ; '
        +(C?'ecart '+C.ecartMaxMetres+' m, decisions '+JSON.stringify(C.decisions)+', exact '+C.exact+', '+C.imagesParSeconde+' images/s':'pas de controle')+' ; page : '+r.page);
      if(!r.ok)for(const f of [fC,fV])if(fs.existsSync(f))fs.renameSync(f,path.join(LABO,'rate',Date.now()+'-'+path.basename(f)));
    }
  }finally{tuer(serveur);}
  dire('FINI : '+bons+' bons sur '+faits);process.exit(0);
})().catch(e=>{dire('ECHEC : '+(e&&e.message||e));process.exit(1);});
