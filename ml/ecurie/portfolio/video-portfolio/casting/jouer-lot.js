/* (6/12/2026, casting de la video portfolio) JOUER UN LOT DE COURSES SANS ECRAN, les garder comme REJEUX, et verifier que chacune SE REJOUE.
   C'est ml/ecurie/etude/trajectoire-dans-le-s/video/faire-rejeu-robot.js (une course naturelle gardee comme rejeu dans un labo a part), avec :
     · plusieurs courses par processus (le jeu se charge une fois par travailleur, pas une fois par course) et K travailleurs (4 au plus : SUIVI) ;
     · LE CONTROLE juste apres chaque course : piloter.rejouer() remet les touches gardees image par image, sans cerveau ; la course n'est
       « exacte » que si l'empreinte (six champs de la vue a chaque decision) et le nombre d'images sont les memes ;
     · --robot D,A : la main de robot de l'expert posee dans le processus (comme expert/epreuve.js), sans toucher a ml/bot.
   Rien ne s'ecrit dans ml/labo : tout va dans le labo donne (rejeux/, trajectoires/, cerveaux/) et dans <labo>/lots/<nom>.jsonl (une ligne par course).
   usage (racine du depot) :
     node ml/ecurie/portfolio/video-portfolio/casting/jouer-lot.js <lot.json> --labo <dossier> [--travailleurs 4] [--robot 3,2] [--sans-controle]
   lot.json : {"nom":"...", "tmax":120, "regime":"allege", "courses":[{"id":"...", "pilote":"<fichier.js>", "graine":6000740, "carte":null, "meteo":null}]}
   Une course deja jouee (meme id, meme graine, meme tmax, ligne « exacte » dans le .jsonl) n'est pas rejouee. */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),{fork}=require('child_process');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const RACINE=path.resolve(__dirname,'..','..','..','..','..');

if(process.env.CASTING_TRAVAILLEUR){
  /* ---------- un travailleur : charge le jeu une fois, joue ce qu'on lui envoie ---------- */
  const LABO=process.env.LABO_DIR,ROBOT=process.env.CASTING_ROBOT||null;
  for(const d of ['journal','cerveaux','rejeux','trajectoires','tampon','videos'])fs.mkdirSync(path.join(LABO,d),{recursive:true});
  const H=require(path.join(RACINE,'ml','bot','doigts')).HUMAIN;
  if(ROBOT){const q=ROBOT.split(',').map(Number);H.decision=q[0];H.appui=q[1];H.repos=q[1];}
  const L=require(path.join(RACINE,'ml','labo','labo'));
  const {ouvrir,charger,course,rejouer}=require(path.join(RACINE,'ml','bot','piloter'));
  const regime=process.env.CASTING_REGIME||'allege';
  const J=L.ensilence(()=>ouvrir({regime:regime}));
  process.on('message',t=>{
    if(t==='fin'){process.exit(0);}
    const t0=Date.now();let res;
    try{
      const src=path.resolve(RACINE,t.pilote),sha=crypto.createHash('sha1').update(fs.readFileSync(src)).digest('hex').slice(0,12);
      const code='cerveaux/'+t.id+'-'+sha+'.js';fs.copyFileSync(src,path.join(LABO,code));
      const C=L.ensilence(()=>charger(path.join(LABO,code)));
      const o={tmax:t.tmax};if(t.carte){o.carte=t.carte;o.meteo=t.meteo||null;}
      const r=L.ensilence(()=>course(J,C,t.graine,o));
      const ligne={id:t.id,nom:t.nom||t.id,sha:sha,code:code,etape:'C',generation:t.generation==null?0:t.generation,jeu:Object.assign({},L.versionJeu(),{regime:regime}),tmax:t.tmax};
      const rj=L.garder(ligne,{graine:t.graine,bilan:r.bilan,partie:r.partie,touches:r.touches},['casting de la video portfolio (6/12) : '+(ROBOT?'main de robot '+ROBOT:'main humaine')+(t.pourquoi?' ; '+t.pourquoi:'')]);
      let controle=null;
      if(!t.sansControle){
        const T=L.decoderTouches(rj.touches),o2={tmax:t.tmax,garage:rj.garage};if(t.carte){o2.carte=t.carte;o2.meteo=t.meteo||null;}
        const q=L.ensilence(()=>rejouer(J,t.graine,T,o2));
        controle={empreinte:q.empreinte,images:q.images,exacte:q.empreinte===r.bilan.empreinte&&q.images===r.bilan.images,
          palier:q.bilan.palier,duree_s:q.bilan.duree_s};}
      const b=r.bilan;
      res={id:t.id,nom:t.nom||t.id,pilote:t.pilote,sha:sha,graine:t.graine,carte:t.carte||null,tmax:t.tmax,main:ROBOT?'robot '+ROBOT:'humaine',jeu:ligne.jeu.version,jeu_sha:ligne.jeu.sha,
        rejeu:'rejeux/'+L.nomCourse(t.id,t.graine)+'.json',trajectoire:'trajectoires/'+L.nomCourse(t.id,t.graine)+'.json.gz',
        palier:b.palier,duree_s:b.duree_s,cause:b.cause,cartes:b.cartes,figures_payees:b.figures_payees,raccourcis:b.raccourcis,morts:b.causesMorts||null,
        chancePrise:b.chancePrise||false,images:b.images,empreinte:b.empreinte,controle:controle,exacte:controle?controle.exacte:null,ms:Date.now()-t0};
    }catch(e){res={id:t.id,graine:t.graine,erreur:String(e&&e.stack||e).slice(0,600),ms:Date.now()-t0};}
    process.send(res);
  });
  process.send({pret:true});
}else{
  /* ---------- le chef : distribue le lot ---------- */
  if(!A[0]||!opt('labo',null)){console.error('usage : jouer-lot.js <lot.json> --labo <dossier> [--travailleurs 4] [--robot 3,2]');process.exit(1);}
  const LOT=JSON.parse(fs.readFileSync(A[0],'utf8')),LABO=path.resolve(opt('labo')),K=Math.min(4,+opt('travailleurs',4)),ROBOT=opt('robot',LOT.robot||null);
  fs.mkdirSync(path.join(LABO,'lots'),{recursive:true});
  const sortie=path.join(LABO,'lots',(LOT.nom||path.basename(A[0],'.json'))+'.jsonl');
  const faits=new Set();
  if(fs.existsSync(sortie))for(const l of fs.readFileSync(sortie,'utf8').split('\n'))if(l.trim()){try{const x=JSON.parse(l);if(x.exacte||(x.exacte===null&&!x.erreur))faits.add(x.id+'|'+x.graine+'|'+x.tmax);}catch(e){}}
  const tmax=LOT.tmax||900;
  const file=LOT.courses.map(c=>Object.assign({tmax:c.tmax||tmax,sansControle:A.includes('--sans-controle')},c)).filter(c=>!faits.has(c.id+'|'+c.graine+'|'+c.tmax));
  const total=file.length;let finis=0,exactes=0;const t0=Date.now();
  console.log(new Date().toTimeString().slice(0,5)+' lot '+(LOT.nom||'')+' : '+total+' courses a jouer ('+(LOT.courses.length-total)+' deja faites), '+K+' travailleurs, '+(ROBOT?'main de robot '+ROBOT:'main humaine'));
  if(!total)process.exit(0);
  const env=Object.assign({},process.env,{CASTING_TRAVAILLEUR:'1',LABO_DIR:LABO,CASTING_REGIME:LOT.regime||'allege'},ROBOT?{CASTING_ROBOT:ROBOT}:{});
  for(let k=0;k<Math.min(K,total);k++){
    const w=fork(__filename,[],{env:env,cwd:RACINE});
    const donner=()=>{const t=file.shift();if(t)w.send(t);else w.send('fin');};
    w.on('message',m=>{
      if(m.pret){donner();return;}
      fs.appendFileSync(sortie,JSON.stringify(m)+'\n');finis++;if(m.exacte)exactes++;
      console.log(new Date().toTimeString().slice(0,5)+' ['+finis+'/'+total+'] '+m.id+' g'+m.graine+' : '+(m.erreur?'ERREUR '+m.erreur.split('\n')[0]:'palier '+m.palier+', '+m.duree_s+' s, '+m.cause+', '+(m.exacte===null?'sans controle':m.exacte?'EXACTE':'DIFFERENTE')+' ('+Math.round(m.ms/1000)+' s)'));
      donner();});
    w.on('exit',c=>{if(c)console.log('travailleur sorti, code '+c);});
  }
  process.on('exit',()=>console.log('FINI : '+finis+' courses, '+exactes+' exactes, '+Math.round((Date.now()-t0)/1000)+' s'));
}
