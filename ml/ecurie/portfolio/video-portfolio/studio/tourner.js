/* ===== LE STUDIO : TOURNER UN PLAN (6/12/2026, session studio de la video portfolio) =====
   Le chef de plateau, sans ecran. Dans l'ordre :
     1. verifie le disque (au moins 8 Go libres, regle du SUIVI) ;
     2. prend le verrou du tournage ($VIDEO_LABO/verrou-tournage : un tournage a la fois sur la machine) puis une place du banc
        (verrou-banc.sh, deux navigateurs sans fenetre a la fois au plus) ; l'heure de la place est recrite toutes les 10 minutes ;
     3. lance le serveur du studio et UN navigateur sans fenetre, profil neuf (jete a la fin), muet ;
     4. la page (studio.html) fait le CONTROLE de chaque voiture (passe 1), puis le TOURNAGE si toutes sont exactes (passe 2) ;
     5. ferme tout et rend les verrous, meme apres un echec.
   usage (racine du depot) :
     VIDEO_LABO=<labo commun> node ml/ecurie/portfolio/video-portfolio/studio/tourner.js <plan.json> [--sortie <dossier>] [--controle-seul]
        [--essai <images>] [--priorite 1|2|3] [--sans-verrou-tournage] [--sonde] [--camera-seule]   (--controle-seul : passe 1 seulement, sans film ; --camera-seule : passe 1 et camera.json, sans film ; ni l'un ni l'autre ne prend le verrou du tournage)
   Les rejeux sont lus dans le labo du studio ($VIDEO_LABO/studio/labo, ou --labo). La sortie va par defaut dans $VIDEO_LABO/studio/films/<nom du plan>/ :
   <nom>.mp4, planche.jpg, controle.json, sons.json, images.json, tourner.log, serveur.log. */
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),{spawn,execFileSync}=require('child_process'),NV=require('./navigateur.js');
const MAIN_R=require('./main-du-rejeu.js');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;},a=n=>A.includes('--'+n);
const VL=process.env.VIDEO_LABO;if(!VL){console.error('VIDEO_LABO obligatoire (le labo commun, hors du depot)');process.exit(1);}
if(!A[0]||!fs.existsSync(A[0])){console.error('usage : tourner.js <plan.json> [--sortie <dossier>] [--controle-seul] [--essai <images>]');process.exit(1);}
const PLAN_F=path.resolve(A[0]),PLAN=JSON.parse(fs.readFileSync(PLAN_F,'utf8')),NOM=String(PLAN.nom||path.basename(PLAN_F,'.json')).replace(/[^\w-]/g,'');
const LABO=path.resolve(opt('labo',path.join(VL,'studio','labo'))),SORTIE=path.resolve(opt('sortie',path.join(VL,'studio','films',NOM)));
const SONDE=a('sonde'),CAMS9=a('camera-seule'),ETAL9=a('essai-etalonnage'),DIAG=opt('diag',null),SEUL=a('controle-seul')||SONDE||CAMS9||ETAL9||!!DIAG,VERROU_T=path.join(VL,'verrou-tournage'),BANC=path.resolve(__dirname,'..','..','..','..','..','..','..','verrou-banc.sh');
/* le verrou du banc : verrou-banc.sh (ce Mac) ; ailleurs (Windows, une machine de rendu seule) : --verrou-banc <script>, ou aucun (dit au journal) */
const BANC_F=[opt('verrou-banc',null),BANC,path.join(os.homedir(),'cash-car','verrou-banc.sh')].find(f=>f&&fs.existsSync(f))||null;
fs.mkdirSync(SORTIE,{recursive:true});
const journal=path.join(SORTIE,'tourner.log'),dire=s=>{const l='['+new Date().toTimeString().slice(0,8)+'] '+s;fs.appendFileSync(journal,l+'\n');console.log(l);};
const dors=ms=>new Promise(r=>setTimeout(r,ms));
const QUI='studio-'+NOM+'-'+process.pid;
function disqueLibreGo(){try{const st=fs.statfsSync(VL);return st.bavail*st.bsize/1073741824;}catch(e){return -1;}}  /* (Mac et Windows) */
let tientTournage=false,tientBanc=false,serveur=null,N=null,ticket=null;
function rendreTout(){
  if(N){try{NV.fermer(N);}catch(e){}N=null;}
  if(serveur){try{if(process.platform==='win32')serveur.kill();else process.kill(-serveur.pid,'SIGKILL');}catch(e){}serveur=null;}
  /* (6/12, session chef) rendre SA place : « rendre » libere la plus ancienne, qui peut etre celle d'un autre ; « rendre-qui » celle prise avec QUI
     (un script de place d'une autre machine qui ne le connait pas garde « rendre ») */
  if(tientBanc){try{let rq=false;try{rq=fs.readFileSync(BANC_F,'utf8').indexOf('rendre-qui')>=0;}catch(e){}execFileSync(BANC_F,rq?['rendre-qui',QUI]:['rendre'],{stdio:'ignore'});}catch(e){}tientBanc=false;}
  if(tientTournage){try{fs.rmSync(VERROU_T,{recursive:true,force:true});}catch(e){}tientTournage=false;}
  if(ticket){try{fs.rmSync(ticket,{force:true});}catch(e){}ticket=null;}
}
process.on('exit',()=>{if(ticket){try{fs.rmSync(ticket,{force:true});}catch(e){}}});
for(const sig of ['SIGINT','SIGTERM','SIGHUP'])process.on(sig,()=>{dire('arret demande ('+sig+') : tout est rendu');rendreTout();process.exit(2);});
/* la place du banc : on recrit son heure (sinon une place tenue plus de 15 min est reprise par une autre session) */
function rafraichirPlace(){try{for(const f of fs.readdirSync('/private/tmp')){if(!/^cashcar-banc\.lock(\.\d+)?$/.test(f))continue;const q=path.join('/private/tmp',f,'qui');
  const t=fs.readFileSync(q,'utf8');if(t.includes(QUI)){const m=t.trim().split(' ');m[1]=String(Math.floor(Date.now()/1000));fs.writeFileSync(q,m.join(' ')+'\n');}}}catch(e){}}
(async function(){
  const libre=disqueLibreGo();dire('plan '+NOM+' ('+PLAN_F+') · sortie '+SORTIE+' · disque libre '+libre.toFixed(1)+' Go');
  if(!SEUL&&libre>=0&&libre<8){dire('ECHEC : moins de 8 Go libres sur le disque : rien n\'est tourne (regle du SUIVI)');process.exit(1);}
  /* LES COURSES SANS ECRAN (la reference du controle) d'abord, 3 a la fois, HORS des verrous : rejouer.js --serie (plusieurs minutes chacune) */
  {const RJ=path.resolve(__dirname,'..','..','..','..','labo','rejouer.js'),tampon=path.join(LABO,'tampon');fs.mkdirSync(tampon,{recursive:true});
    const a9=PLAN.voitures.map(v=>v.rejeu).filter((x,i,A)=>A.indexOf(x)===i).filter(n=>{const r=path.join(LABO,'rejeux',n+'.json'),s=path.join(tampon,'serie-'+n+'.json');
      if(!fs.existsSync(r))throw new Error('rejeu introuvable dans le labo du studio : '+n);if(!fs.existsSync(s)||fs.statSync(s).mtimeMs<fs.statSync(r).mtimeMs)return true;
        /* une course a main de robot : sa serie doit avoir ete faite a sa cadence (marque serie-<n>.main-<D>, 6/12) */
        const m9=MAIN_R.mainDe(JSON.parse(fs.readFileSync(r,'utf8')));return !!m9&&!fs.existsSync(s.replace(/\.json$/,'.main-'+m9.decision));});
    if(a9.length)dire('courses sans ecran a rejouer d\'abord : '+a9.join(', '));
    let i=0;const un=()=>new Promise(ok=>{const n=a9[i++];if(!n)return ok();const t=Date.now();
      let ecr9=false;try{ecr9=!!JSON.parse(fs.readFileSync(path.join(LABO,'rejeux',n+'.json'),'utf8')).ecritures;}catch(e){}
      const p=spawn(process.execPath,[ecr9?path.join(__dirname,'rejouer-ecritures.js'):path.join(__dirname,'rejouer-main.js'),path.join(LABO,'rejeux',n+'.json'),'--serie',path.join(tampon,'serie-'+n+'.json')],{env:Object.assign({},process.env,{LABO_DIR:LABO}),stdio:'ignore'});
      p.on('close',c=>{{const m9=MAIN_R.mainDe(JSON.parse(fs.readFileSync(path.join(LABO,'rejeux',n+'.json'),'utf8')));if(m9)fs.writeFileSync(path.join(tampon,'serie-'+n+'.main-'+m9.decision),'main de robot '+m9.decision+','+m9.appui+'\n');}dire('  sans ecran '+n+' : '+(c===0?'exacte':'DIFFERENTE de son rejeu (code '+c+')')+' en '+Math.round((Date.now()-t)/1000)+' s');un().then(ok);});});
    await Promise.all(Array.from({length:Math.max(1,Math.min(3,+opt('a-la-fois',3)))},un));}
  if(!SEUL&&!a('sans-verrou-tournage')){
    /* ===== LA FILE A TICKETS (6/12/2026, session chef : « la file du tournage est le goulot ») =====
       Avant : chaque tourner.js interrogeait le verrou toutes les 15 s et le premier qui tombait dessus passait (des brouillons passaient
       devant un essai qui attendait depuis plus d'une heure). Maintenant : un ticket $VIDEO_LABO/file-tournage/<prio>-<horodatage>-<qui>-<pid> ;
       seule la TETE de file (priorite la plus forte, puis la plus ancienne) prend le verrou. Les tickets d'un processus mort sont jetes,
       un verrou tenu par un processus mort aussi. Priorite : --priorite 1|2|3 ou "priorite" dans le plan ; 1 = essai de 10 s a soumettre,
       2 = plan accorde d'un chapitre (defaut), 3 = brouillon, pose longue (defaut si le nom du plan dit « brouillon » ou si le plan a une
       poseLongue). Un tourner.js d'avant cette file (sans ticket) peut encore prendre le verrou au hasard : il n'y en aura plus apres lui. */
    const FILE_T=path.join(VL,'file-tournage');fs.mkdirSync(FILE_T,{recursive:true});
    const PRIO=Math.max(1,Math.min(3,Math.round(+(opt('priorite',null)||PLAN.priorite||(/brouillon/i.test(NOM)||PLAN.poseLongue?3:2)))||2));
    /* --horodatage <ms> (6/12, session chef) : un plan sorti de la file puis remis y reprend SON rang (l'heure de son premier ticket) */
    const H9=+opt('horodatage',0),H0=H9>0&&H9<=Date.now()?Math.floor(H9):Date.now();
    ticket=path.join(FILE_T,PRIO+'-'+String(H0).padStart(13,'0')+'-'+NOM.slice(0,60)+'-'+process.pid);
    fs.writeFileSync(ticket,JSON.stringify({pid:process.pid,plan:PLAN_F,nom:NOM,priorite:PRIO,depuis:new Date().toISOString()})+'\n');
    const vivant=pid=>{try{process.kill(pid,0);return true;}catch(e){return e.code==='EPERM';}};
    const teteDeFile=()=>{let L=[];try{L=fs.readdirSync(FILE_T).filter(x=>/^[1-3]-\d{13}-.*-\d+$/.test(x));}catch(e){}
      L=L.filter(x=>{const pid=+x.slice(x.lastIndexOf('-')+1);if(pid===process.pid||vivant(pid))return true;try{fs.rmSync(path.join(FILE_T,x),{force:true});}catch(e){}return false;});
      L.sort();return {tete:L[0],rang:L.indexOf(path.basename(ticket))+1,n:L.length};};
    const verrouMort=()=>{try{const q=fs.readFileSync(path.join(VERROU_T,'qui'),'utf8');const m=/pid (\d+)/.exec(q);const age=Date.now()-fs.statSync(VERROU_T).mtimeMs;
      if(m&&!vivant(+m[1])&&age>30000){fs.rmSync(VERROU_T,{recursive:true,force:true});dire('verrou du tournage laisse par un processus mort ('+q.trim()+') : jete');}}catch(e){}};
    dire('file du tournage : ticket '+path.basename(ticket)+' (priorite '+PRIO+')');
    for(let n=0;;n++){const F=teteDeFile();
      if(F.tete===path.basename(ticket)){verrouMort();try{fs.mkdirSync(VERROU_T);fs.writeFileSync(path.join(VERROU_T,'qui'),'studio · plan '+NOM+' · depuis '+new Date().toISOString()+' · pid '+process.pid+'\n');tientTournage=true;
        try{fs.rmSync(ticket,{force:true});}catch(e){}ticket=null;dire('verrou du tournage pris (tete de file, priorite '+PRIO+')');break;}catch(e){}}
      if(n%60===0){let q='';try{q=fs.readFileSync(path.join(VERROU_T,'qui'),'utf8').trim();}catch(x){}dire('file du tournage : rang '+F.rang+' sur '+F.n+(q?' ; verrou tenu ('+q+')':'')+' : j\'attends');}
      await dors(F.tete===path.basename(ticket||'')?2000:5000);}
  }
  if(BANC_F){dire('place du banc : j\'attends mon tour…');execFileSync(BANC_F,['prendre',QUI],{stdio:'ignore'});tientBanc=true;dire('place du banc prise');}else dire('pas de verrou-banc.sh sur cette machine : aucun verrou de banc pris');
  const minuterie=setInterval(rafraichirPlace,10*60*1000);
  let fin='ECHEC : inconnu';
  try{
    serveur=spawn(process.execPath,[path.join(__dirname,'serveur.js'),'--plan',PLAN_F,'--sortie',SORTIE],{env:Object.assign({},process.env,{LABO_DIR:LABO}),stdio:['ignore','pipe','ignore'],detached:process.platform!=='win32'});
    const port=await new Promise((ok,ko)=>{let s='';const t=setTimeout(()=>ko(new Error('le serveur ne repond pas')),20000);serveur.stdout.on('data',d=>{s+=d;const m=/PORT (\d+)/.exec(s);if(m){clearTimeout(t);ok(+m[1]);}});});
    const NAV=NV.trouver(opt('navigateur',null));if(!NAV)throw new Error('aucun navigateur trouve (--navigateur <chemin>)');
    const q=['x=1'];if(DIAG){q.push('diag='+encodeURIComponent(DIAG));if(a('diag-rendu'))q.push('diagRendu=1');if(a('diag-temps'))q.push('diagTemps=1');}else if(SONDE)q.push('sonde=1');else if(ETAL9)q.push('essaiEtal=1');else if(CAMS9)q.push('camSeule=1');else if(SEUL)q.push('controleSeul=1');if(opt('essai',null))q.push('essai='+(+opt('essai')|0));if(opt('sous-images',null))q.push('sous='+(+opt('sous-images')|0));
    N=await NV.lancer(NAV,path.join(os.tmpdir(),'studio-profil-'+process.pid+'-'+Date.now()),'http://127.0.0.1:'+port+'/studio.html?'+q.join('&'),'1920,1200');
    dire('navigateur sans fenetre lance (profil neuf) : studio.html?'+q.join('&'));
    const t0=Date.now();let dernier='',fige=0,n=0;
    for(;;){await dors(5000);
      const E=await NV.valeur(N,'JSON.stringify(window.__etat||null)',20000);let e=null;try{e=JSON.parse(E);}catch(x){}
      const t=e?e.phase+' · '+e.texte:'(pas de reponse)';
      if(e&&e.phase==='fini'){fin='FINI · '+e.texte;break;}
      if(e&&e.phase==='erreur'){fin='ECHEC · '+e.texte;break;}
      if(t===dernier)fige++;else{fige=0;dernier=t;}
      if(n%12===0)dire('charge de la machine : '+os.loadavg().map(x=>x.toFixed(1)).join(' / ')+' ('+os.cpus().length+' coeurs)');
      if(++n%12===0||(e&&e.phase!==(dernier.split(' · ')[0])))dire('… '+t.slice(0,200));
      if(fige>=120){fin='ECHEC : la page ne bouge plus depuis 10 minutes ('+t.slice(0,160)+')';break;}
      if(Date.now()-t0>4*3600*1000){fin='ECHEC : plus de 4 h';break;}
    }
  }catch(e){fin='ECHEC : '+(e&&e.message||e);}
  finally{clearInterval(minuterie);rendreTout();}
  /* les caisses qui se traversent (controle.json, _plan.traversees) : le plan est signale en echec, le film reste */
  let trav=null;try{trav=JSON.parse(fs.readFileSync(path.join(SORTIE,'controle.json'),'utf8'))._plan;trav=trav&&trav.traversees;}catch(e){}
  if(trav&&trav.echec){fin+=' · TRAVERSEE : '+trav.paires.filter(p=>p.echec).map(p=>p.paire+' '+p.max+' im. ('+p.de_s+'-'+p.a_s+' s)').join(' ; ')+' → PLAN EN ECHEC';}
  /* (6/12) le cadre a l'ecran (taille, occultation, recouvrement, camera dans le decor) : _plan.cadre ; le film reste */
  let cad=null;try{cad=JSON.parse(fs.readFileSync(path.join(SORTIE,'controle.json'),'utf8'))._plan;cad=cad&&cad.cadre;}catch(e){}
  if(cad&&cad.echec){fin+=' · CADRE ('+(cad.motifs||[]).join(', ')+') → PLAN EN ECHEC (controle.json, _plan.cadre)';}
  dire(fin+' · charge '+os.loadavg().map(x=>x.toFixed(1)).join(' / '));process.exit(/^FINI/.test(fin)&&!(trav&&trav.echec)&&!(cad&&cad.echec)?0:1);
})().catch(e=>{dire('ECHEC : '+(e&&e.message||e));rendreTout();process.exit(1);});
