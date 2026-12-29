/* ===== LE STUDIO : LE SERVEUR (6/12/2026, session studio de la video portfolio) =====
   Un serveur LOCAL (127.0.0.1 seulement). Il sert au navigateur sans fenetre :
     · le vrai jeu, charge comme la salle de projection le charge (ml/labo/projection.js : memes scripts, memes portes de lecture, meme prelude
       ml/labo/projection/prelude.js — horloge du jeu, hasard a graine, aucun son, aucune entree) ; rien n'est modifie dans le jeu ;
     · les rejeux du labo du studio, et la MEME COURSE SANS ECRAN (ml/labo/rejouer.js --serie, un processus neuf, gardee au tampon) : son etat
       a chaque decision sert au CONTROLE D'EXACTITUDE, son hasard a chaque image sert a recaler le navigateur ;
     · la page du studio (studio.html) et le plan de tournage.
   Il recoit : le verdict de chaque voiture (controle), les images finies du film (encodees AU FIL DE L'EAU par ffmpeg), la planche contact,
   la piste des evenements sonores. Rien d'autre ne s'ecrit sur le disque.
   usage : LABO_DIR=<labo du studio> node serveur.js --plan <plan.json> --sortie <dossier> [--port 0]   (lance par tourner.js) */
'use strict';
const http=require('http'),fs=require('fs'),path=require('path'),{spawnSync,spawn,execFileSync}=require('child_process');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
if(!process.env.LABO_DIR){console.error('LABO_DIR obligatoire (le labo du studio)');process.exit(1);}
const DEPOT=path.resolve(__dirname,'..','..','..','..','..'),ML=path.join(DEPOT,'ml'),JEU=path.join(DEPOT,'VERSION PRINCIPALE'),ICI=__dirname;
const L=require(path.join(ML,'labo','labo'));
const {nomsHautNiveau,REQUETE,REQUETES}=require(path.join(ML,'reel','jeu-reel'));
const {PORTES}=require(path.join(ML,'reel','sim-env-reel'));
const PLAN_F=path.resolve(opt('plan','')),SORTIE=path.resolve(opt('sortie','.')),PORT0=+opt('port',0);
fs.mkdirSync(SORTIE,{recursive:true});
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png',
  '.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav',
  '.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.glb':'model/gltf-binary','.gz':'application/gzip','.webmanifest':'application/manifest+json'};
const journal=path.join(SORTIE,'serveur.log'),dire=s=>{try{fs.appendFileSync(journal,'['+new Date().toTimeString().slice(0,8)+'] '+s+'\n');}catch(e){}};

/* LA PAGE DU JEU : exactement celle de la salle de projection (ml/labo/projection.js, pageJeu) */
/* ===== LE STOCKAGE DU SIMULATEUR (6/12, ch2 et chef : « tmax ») =====
   La sauvegarde du jeu se lit et s'ecrit par PROPRIETE (localStorage[SAVE.K], code/sauvegarde.js), pas par getItem/setItem : le prelude, qui ne
   bouche que ces trois methodes, la laissait passer. Une course du navigateur qui allait jusqu'a sa fin ecrivait donc la vraie sauvegarde de
   l'origine du studio, et la page suivante (le second essai du controle, ou la voiture suivante du plan) partait avec : de l'argent en banque,
   le x2 du jour deja pris, ECOD.k = 1 au lieu de 2 (denom 0,75 au lieu de 1,5 ; MESURE : main-ch2-g6000481, « argent 3,26 contre 4,91 a 4,2 s »).
   Le simulateur (ml/reel/sim-env-reel.js) donne au jeu deux objets simples : getItem rend null, une ecriture par propriete reste dans la page.
   La page de projection recoit exactement les memes, avant le jeu. */
const STOCKAGE_SIM='<script>(function(){function neuf(){return {getItem(){return null;},setItem(){},removeItem(){}};}const l=neuf(),s=neuf();'+
  'try{Object.defineProperty(window,"localStorage",{configurable:true,get:function(){return l;}});}catch(e){}'+
  'try{Object.defineProperty(window,"sessionStorage",{configurable:true,get:function(){return s;}});}catch(e){}'+
  'window.__STOCKAGE_SIM=(window.localStorage===l&&window.sessionStorage===s);})();</script>';
function pageJeu(){
  let html=fs.readFileSync(path.join(JEU,'index.html'),'utf8');
  const blocs=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)],b=blocs.find(m=>m[1].includes('survTick')&&m[1].includes('buildTrack'));
  if(!b)throw new Error('script principal introuvable dans index.html');
  const k9=b.index+'<script>'.length+b[1].lastIndexOf('})();');
  html=html.slice(0,k9)+PORTES+html.slice(k9);
  html=html.replace(/<script([^>]*?)\ssrc="([^"]+)"([^>]*)><\/script>/g,(m,a,src)=>/^(vendor\/|figures\.js)/.test(src)?m:'<!-- (studio) pas charge, comme dans le simulateur : '+src+' -->');
  return html.replace(/<head>/i,'<head><script src="/__labo/prelude.js"></script>'+STOCKAGE_SIM+'<style>#splash{display:none!important}</style>');
}
const dedans=(racine,f)=>{const r=path.relative(racine,f);return !!r&&!r.startsWith('..')&&!path.isAbsolute(r);};
function module9(f){
  const base=path.resolve(f.startsWith('labo:')?path.join(L.RACINE,f.slice(5)):path.join(ML,f)),ok=/\.js$/i.test(base)&&(dedans(ML,base)||dedans(L.RACINE,base));
  if(!ok||!fs.existsSync(base))return null;
  const rel=path.relative(DEPOT,base).split(path.sep).join('/');
  return '__def('+JSON.stringify(f)+',function(module,exports,require){var __filename='+JSON.stringify(rel)+',__dirname='+JSON.stringify(rel.replace(/\/[^/]*$/,''))+';'+fs.readFileSync(base,'utf8')+'\n});';
}
function statique(racine,rel,res,transforme){
  const f=path.resolve(racine,decodeURIComponent(rel));
  if(!dedans(racine,f)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){res.writeHead(404);res.end('introuvable');return;}
  let d=fs.readFileSync(f);if(transforme)d=Buffer.from(transforme(d.toString('utf8')));
  res.writeHead(200,{'Content-Type':MIME[path.extname(f).toLowerCase()]||'application/octet-stream','Content-Length':d.length,'Cache-Control':'no-store'});res.end(d);
}
const corps=req=>new Promise(ok=>{const B=[];req.on('data',c=>B.push(c));req.on('end',()=>ok(Buffer.concat(B)));});
const nom9=n=>String(n==null?'':n).replace(/[^a-z0-9-]/gi,'').slice(0,80);
const rejeuDe=n=>{n=nom9(n);if(!n)return null;const f=path.join(L.D.rejeux,n+'.json');return fs.existsSync(f)?f:null;};
const lisJson=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'));}catch(e){return null;}};

/* LA COURSE SANS ECRAN (la reference du controle) : rejouee une fois dans un processus neuf, gardee au tampon du labo du studio, refaite si le
   rejeu, le code qui rejoue ou le jeu ont change (la meme regle que la salle de projection) */
const CODE_REJEU=[path.join(ML,'labo','rejouer.js'),path.join(__dirname,'rejouer-ecritures.js'),path.join(ML,'labo','labo.js')].concat(['piloter','yeux','doigts','mesures'].map(n=>path.join(ML,'bot',n+'.js')),
  ['jeu-reel','sim-env-reel'].map(n=>path.join(ML,'reel',n+'.js')));
function sansEcran(nom){
  nom=nom9(nom);const f=rejeuDe(nom);if(!f)return null;
  const R=lisJson(f),v=L.versionJeu();if(!R||!R.jeu||R.jeu.sha!==v.sha)return null;
  fs.mkdirSync(L.D.tampon,{recursive:true});
  const ref=path.join(L.D.tampon,'serie-'+nom+'.json'),date=g=>fs.existsSync(g)?fs.statSync(g).mtimeMs:0;
  const bon=()=>{if(!fs.existsSync(ref))return null;const t=date(ref);if(t<date(f)||CODE_REJEU.some(g=>t<date(g)))return null;
    const j=lisJson(ref);return j&&j.jeu&&j.jeu.sha===v.sha&&j.hasard?j:null;};
  let j=bon();
  /* une epreuve a palier impose (rejeu avec « ecritures ») : la reference les refait (studio/rejouer-ecritures.js) */
  const RJ9=R.ecritures?path.join(__dirname,'rejouer-ecritures.js'):path.join(ML,'labo','rejouer.js');
  if(!j){dire('course sans ecran : '+nom+' ('+path.basename(RJ9)+' --serie)…');spawnSync(process.execPath,[RJ9,f,'--serie',ref],{stdio:'ignore',env:process.env});j=bon();}
  return j;
}
/* LE CONTROLE D'EXACTITUDE d'une voiture : la serie relevee dans le navigateur contre celle de la course sans ecran.
   EXACT = chaque decision identique (image, mode, s, lat, vitesse, nitro, argent), autant de decisions des deux cotes, aucune image coupee.
   L'ecart en metres est dit aussi (l'ecart qui compte a l'oeil), mais « 0 m » seul ne suffit pas (video-mosaique, piege 1). */
function controle(R){
  if(!R||!Array.isArray(R.serie))return {erreur:'resultat illisible'};
  const nom=nom9(R.rejeu),ref=sansEcran(nom);if(!ref)return {rejeu:nom,erreur:'la course sans ecran n\'a pas pu etre rejouee (rejeu inconnu, ou d\'une autre version du jeu)'};
  const S0=ref.serie,S1=R.serie,n=Math.min(S0.length,S1.length);
  let k=-1;for(let i=0;i<n;i++)if(JSON.stringify(S0[i])!==JSON.stringify(S1[i])){k=i;break;}
  let pire=0;for(let i=0;i<n;i++)if(S0[i][1]===S1[i][1])pire=Math.max(pire,Math.abs(S0[i][2]-S1[i][2]),Math.abs(S0[i][3]-S1[i][3]));
  const b={rejeu:nom,date:new Date().toISOString(),jeu:L.versionJeu(),
    exact:k<0&&S0.length===S1.length&&!(R.imageCoupee|0)&&!(R.hasard&&R.hasard.images),
    decisions:[S0.length,S1.length],ecartMaxMetres:+pire.toFixed(3),imageCoupee:R.imageCoupee|0,hasardDecale:R.hasard?R.hasard.images:null,hasardPremieres:R.hasard&&R.hasard.premieres?R.hasard.premieres:null,
    premiereDifference:k<0?null:{decision:k,image:S0[k][0],seconde:+(S0[k][0]/60).toFixed(2),sansEcran:S0[k],avecImage:S1[k]},
    images:R.images,aide:'serie : [image, mode, s, lat, vitesse, nitro, argent] a chaque decision ; exact = toutes identiques, meme nombre, aucune image coupee, aucun ecart de hasard'};
  /* (29/12, studio vertical) la seconde chance peut decaler la jauge de nitro PENDANT l'explosion (0 m d'ecart, tout est remis d'accord apres).
     Le film est accepte si TOUTES les differences sont dans une explosion, hors du passage filme (une seconde de marge), avec autant de decisions.
     Le verdict strict reste ecrit (exactStrict), et la liste des differences aussi. */
  b.exactStrict=b.exact;
  if(!b.exact&&PLAN&&PLAN.temps){const T=PLAN.temps,F0=T[0].course*60-60,F1=T[T.length-1].course*60+60,D=[];
    for(let i=0;i<n;i++)if(JSON.stringify(S0[i])!==JSON.stringify(S1[i]))D.push(S0[i]);
    const HP=(R.hasard&&R.hasard.premieres)||[],hors=x=>x<F0||x>F1;
    b.differences={nombre:D.length,modes:[...new Set(D.map(x=>x[1]))],images:D.length?[D[0][0],D[D.length-1][0]]:null,fenetre:[Math.round(F0),Math.round(F1)]};
    /* ce qui differe APRES le passage n'a pas pu le changer (le film s'arrete avant) ; AVANT, seulement pendant une explosion */b.exact=n>0&&S0[n-1][0]>F1&&!(R.imageCoupee|0)&&D.every(x=>x[0]>F1||(x[1]==='boom'&&x[0]<F0))&&(!R.hasard||(R.hasard.images<=HP.length&&HP.every(x=>hors(x.image))));
    if(b.exact)b.exactDans='la fenetre filmee';dire('differences : '+JSON.stringify(b.differences)+(b.exact?' : EXACT dans la fenetre filmee':''));}
  return b;
}
const PLAN=fs.existsSync(PLAN_F)?lisJson(PLAN_F):null;
/* LES REGLAGES D'ENCODAGE : ceux de charte-son ($VIDEO_LABO/signaux/REGLAGES-PRETS dit ou ; le fichier reglages/reglages.json du depot une fois
   fusionne), sinon ceux d'attente du SUIVI : H.264 High, CRF 14 (un original de montage, pas un envoi), image cle chaque seconde. */
/* (6/12, 5 h, charte-son) les films du studio sont des INTERMEDIAIRES (les chapitres les relisent, posent la charte, reencodent) : H.264 CRF 8,
   le preset et les couleurs de reglages.json ; l'etalonnage commun est fait UNE fois, ici (voir reglagesImage). */
function encodage(){const d={preset:'slow',crf:8,g:60};
  for(const f of [path.join(DEPOT,'ml','ecurie','portfolio','video-portfolio','reglages','reglages.json')]){const j=lisJson(f);if(j&&j.video){const v=j.video;
    if(v.crf_intermediaire!=null)d.crf=+v.crf_intermediaire;if(v.preset)d.preset=String(v.preset).replace(/[^a-z]/g,'');if(v.gop)d.g=+v.gop;
    const o=v.ffmpegSortie;if(Array.isArray(o)){const i=o.indexOf('-preset');if(i>=0)d.preset=String(o[i+1]).replace(/[^a-z]/g,'');}}}
  return d;}
/* l'etalonnage et la lueur communs : reglages.json du depot s'il existe, sinon les valeurs de charte-son au commit 3a82e323c */
function reglagesImage(){const j=lisJson(path.join(DEPOT,'ml','ecurie','portfolio','video-portfolio','reglages','reglages.json'));
  if(j&&j.etalonnage&&j.lueur)return {source:'reglages/reglages.json du depot',etalonnage:j.etalonnage,lueur:j.lueur};
  return {source:'valeurs de charte-son, commit 3a82e323c (reglages/ pas encore fusionne)',etalonnage:{noir:0.03,contraste:1.18,pivot:0.42,vibrance:0.22,ombre:[0.010,-0.004,0.018],lumiere:[0.010,0.003,-0.010]},
    lueur:{seuil:0.55,force:0.30,rayon:7.0}};}
const VERDICTS={};let film=null,filmInfo=null;
/* LA POSE LONGUE : une trajectoire du casting (format cashcar-jeurec-1, .json ou .json.gz, chemin RELATIF a $VIDEO_LABO, lue seulement) ;
   rend la route 0 seule : [t, x, y, z] a plat, l'empreinte de la route 0 (sha1 de ses points), la graine, le regime, la version du jeu */
function trajectoire(rel){
  const VL=process.env.VIDEO_LABO;if(!VL||!rel)return {erreur:'VIDEO_LABO ou chemin manquant'};
  const f=path.resolve(VL,String(rel));if(!f.startsWith(path.resolve(VL)+path.sep)||!/\.json(\.gz)?$/.test(f))return {erreur:'chemin refuse : '+rel};
  if(!fs.existsSync(f))return {erreur:'introuvable : '+rel};
  let d=null;try{let b=fs.readFileSync(f);if(/\.gz$/.test(f))b=require('zlib').gunzipSync(b);d=JSON.parse(b.toString('utf8'));}catch(e){return {erreur:'illisible : '+rel};}
  if(!d||d.format!=='cashcar-jeurec-1'||!Array.isArray(d.ech)||!d.routes||!d.routes[0])return {erreur:'pas une trajectoire cashcar-jeurec-1 : '+rel};
  const c=d.cols||[],it=c.indexOf('t'),ir=c.indexOf('r'),ix=c.indexOf('x'),iy=c.indexOf('y'),iz=c.indexOf('z');
  const pts=[];for(const e of d.ech)if(e[ir]===0)pts.push(e[it],e[ix],e[iy],e[iz]);
  const b=d.bot||{};
  return {fichier:rel,graine:b.graine,regime:b.regime||'max',jeu:b.jeu,jeu_sha:b.jeu_sha,route0:require('crypto').createHash('sha1').update(JSON.stringify(d.routes[0].P)).digest('hex').slice(0,12),
    carte:d.routes[0].carte||d.routes[0].id,pts:pts,fin:d.fin||null};
}
const HOTES=new Set(['localhost','127.0.0.1']);
const srv=http.createServer(async function(req,res){
  try{
    const h=String(req.headers.host||'').toLowerCase().replace(/:\d+$/,'');if(!HOTES.has(h)){res.writeHead(403);return res.end('refuse');}
    const o=req.headers.origin;if(o!=null){try{const u0=new URL(o);if(!HOTES.has(u0.hostname)){res.writeHead(403);return res.end('refuse');}}catch(e){res.writeHead(403);return res.end('refuse');}}
    const u=new URL(req.url,'http://localhost'),p=u.pathname;
    if(p==='/'||p==='/studio.html')return statique(ICI,'studio.html',res);
    /* l'etalonnage commun (charte-son) : l'original de reglages/ s'il est dans le depot, sinon la copie du studio */
    if(p==='/studio/etalonnage-commun.js'){const o=path.join(DEPOT,'ml','ecurie','portfolio','video-portfolio','reglages');if(fs.existsSync(path.join(o,'etalonnage.js')))return statique(o,'etalonnage.js',res);}
    if(p==='/__reglages'){res.writeHead(200,{'Content-Type':MIME['.json']});return res.end(JSON.stringify(reglagesImage()));}
    if(/^\/studio\/[\w.-]+\.js$/.test(p))return statique(ICI,p.slice(8),res);
    if(p==='/__labo/prelude.js')return statique(path.join(ML,'labo','projection'),'prelude.js',res);
    if(p==='/__noms'){res.writeHead(200,{'Content-Type':MIME['.json']});return res.end(JSON.stringify({noms:nomsHautNiveau(),requete:REQUETE,requetes:REQUETES,jeu:L.versionJeu()}));}
    if(p==='/__plan'){res.writeHead(200,{'Content-Type':MIME['.json']});return res.end(JSON.stringify(PLAN));}
    if(p==='/__cjs'){const m=module9(u.searchParams.get('f')||'');if(!m){res.writeHead(404);return res.end('module introuvable');}res.writeHead(200,{'Content-Type':MIME['.js'],'Cache-Control':'no-store'});return res.end(m);}
    if(p==='/__rejeu'){const f=rejeuDe(u.searchParams.get('f'));if(!f){res.writeHead(404);return res.end('{}');}return statique(L.D.rejeux,path.basename(f),res);}
    if(p==='/__hasard'){const j=sansEcran(u.searchParams.get('f'));if(!j){res.writeHead(404);return res.end('{}');}res.writeHead(200,{'Content-Type':MIME['.json']});return res.end(JSON.stringify(j.hasard));}
    if(p==='/__controle'&&req.method==='POST'){let R0=null;try{R0=JSON.parse((await corps(req)).toString('utf8'));}catch(e){}const b=controle(R0);
      if(b.rejeu)VERDICTS[b.rejeu]=b;
      dire('controle '+(b.rejeu||'?')+' : '+(b.erreur?'ERREUR '+b.erreur:(b.exact?'EXACT':'DIFFERENT')+' · decisions '+b.decisions.join(' / ')+' · ecart max '+b.ecartMaxMetres+' m'+(b.premiereDifference?' · 1re difference a '+b.premiereDifference.seconde+' s':'')+(b.imageCoupee?' · image coupee '+b.imageCoupee:'')));
      fs.writeFileSync(path.join(SORTIE,'controle.json'),JSON.stringify(VERDICTS,null,1));
      res.writeHead(200,{'Content-Type':MIME['.json']});return res.end(JSON.stringify(b));}
    /* le controle du PLAN entier (les caisses qui se traversent, le regime de chaque voiture) : range sous « _plan » dans controle.json */
    /* une donnee JSON du labo (lue seulement, chemin relatif a $VIDEO_LABO) : les fantomes transposes (ch5) */
    if(p==='/__donnee'){const VL=process.env.VIDEO_LABO,rel=u.searchParams.get('f')||'',f=VL?path.resolve(VL,rel):'';
      if(!VL||!f.startsWith(path.resolve(VL)+path.sep)||!/\.json$/.test(f)||!fs.existsSync(f)){res.writeHead(404,{'Content-Type':MIME['.json']});return res.end(JSON.stringify({erreur:'donnee refusee ou introuvable : '+rel}));}
      return statique(path.dirname(f),path.basename(f),res);}
    if(p==='/__trajectoire'){const j=trajectoire(u.searchParams.get('f'));res.writeHead(j.erreur?404:200,{'Content-Type':MIME['.json']});return res.end(JSON.stringify(j));}
    if(p==='/__plan-controle'&&req.method==='POST'){let R0=null;try{R0=JSON.parse((await corps(req)).toString('utf8'));}catch(e){}
      VERDICTS._plan=Object.assign(VERDICTS._plan||{},R0||{erreur:'illisible'});fs.writeFileSync(path.join(SORTIE,'controle.json'),JSON.stringify(VERDICTS,null,1));
      if(R0&&R0.traversees&&R0.traversees.echec)dire('TRAVERSEE : des caisses se traversent ; plan signale en echec (controle.json, _plan.traversees)');
      if(R0&&R0.coupesPile)dire('COUPE PILE SUR UNE IMAGE : '+R0.coupesPile.coupes.map(x=>x.coupe+' s = image '+x.image+', recue par le plan '+x.recoit+(x.juste?'':' (le plan d\'avant : SECOUSSE)')).join(', ')+' (controle.json, _plan.coupesPile)');
      if(R0&&R0.chocRalenti&&R0.chocRalenti.avertissement)dire('CHOC EN AVANCE AU RALENTI : '+R0.chocRalenti.voitures.filter(x=>x.avertissement).map(x=>x.rejeu+' image '+x.imageFilm+' (x'+x.ralenti+', '+x.imagesFilmParPas+' images par pas, caisse dessinee a '+x.distanceDessinee_m+' m du choc)').join(', ')+' (controle.json, _plan.chocRalenti)');
      if(R0&&R0.cadre&&R0.cadre.echec)dire('CADRE : plan signale en echec ('+(R0.cadre.motifs||[]).join(', ')+') (controle.json, _plan.cadre)');
      res.writeHead(200,{'Content-Type':MIME['.json']});return res.end('{}');}
    /* LE FILM : ffmpeg, au fil de l'eau. La page envoie les images FINIES (1920 x 1080, RGBA, de haut en bas, deja melangees et etalonnees) ;
       ffmpeg les convertit en BT.709 plage limitee et les encode (H.264 High, reglages communs : reglages.json de charte-son si present,
       sinon ceux d'attente). Aucune image n'est ecrite sur le disque. /__film/debut?nom=&w=&h=&ips=  /__film/images (n images RGBA collees)  /__film/fin?ok=1 */
    if(p==='/__film/debut'&&req.method==='POST'){const nom=nom9(u.searchParams.get('nom'))||'film';
      filmInfo={nom:nom,w:+u.searchParams.get('w'),h:+u.searchParams.get('h'),ips:+u.searchParams.get('ips')||60,fichier:path.join(SORTIE,nom+'.mp4'),images:0};
      const E9=encodage(),pro=PLAN&&PLAN.sortie&&PLAN.sortie.codec==='prores';if(pro)filmInfo.fichier=filmInfo.fichier.replace(/\.mp4$/,'.mov');
      /* ProRes 422 HQ (plan.sortie.codec = 'prores') : un intermediaire de montage sans perte visible ; sinon H.264 High */
      const enc=pro?['-c:v','prores_ks','-profile:v','3','-vendor','apl0','-pix_fmt','yuv422p10le']:['-c:v','libx264','-profile:v','high','-preset',E9.preset,'-crf',String(E9.crf),'-g',String(E9.g),'-bf','2','-pix_fmt','yuv420p','-movflags','+faststart'];
      const args=['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',filmInfo.w+'x'+filmInfo.h,'-r',String(filmInfo.ips),'-i','-',
        '-vf','scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int'].concat(enc,['-r',String(filmInfo.ips),'-fps_mode','cfr',
        '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-metadata','comment=CASH CAR studio '+nom,filmInfo.fichier+'.part'+(pro?'.mov':'.mp4')]);
      film=spawn('ffmpeg',args,{stdio:['pipe','ignore','pipe']});film.err='';film.stderr.on('data',d=>{film.err=(film.err+d).slice(-2000);});
      film.fin=new Promise(ok=>film.on('close',c=>ok(c)));film.on('error',e=>{film.err+=String(e);});
      dire('film ouvert : '+nom+'.mp4 '+filmInfo.w+'x'+filmInfo.h+' '+filmInfo.ips+' i/s · ffmpeg '+args.slice(10).join(' '));res.writeHead(200);return res.end('{}');}
    if(p==='/__film/images'&&req.method==='POST'){const d=await corps(req);if(!film){res.writeHead(400);return res.end('pas de film ouvert');}
      const t=filmInfo.w*filmInfo.h*4;if(d.length%t){res.writeHead(400);return res.end('envoi coupe ('+d.length+' octets)');}
      if(film.exitCode!==null){res.writeHead(500);return res.end('ffmpeg arrete : '+film.err);}
      await new Promise(ok=>{if(film.stdin.write(d))ok();else film.stdin.once('drain',ok);});filmInfo.images+=d.length/t;
      res.writeHead(200,{'Content-Type':MIME['.json']});return res.end(JSON.stringify({total:filmInfo.images}));}
    if(p==='/__film/fin'&&req.method==='POST'){if(!film){res.writeHead(400);return res.end('pas de film ouvert');}
      film.stdin.end();const c=await film.fin,ok=u.searchParams.get('ok')==='1';
      const final=ok?filmInfo.fichier:filmInfo.fichier.replace(/(\.\w+)$/,'-refuse$1');
      if(c===0)fs.renameSync(filmInfo.fichier+'.part'+path.extname(filmInfo.fichier),final);
      let pr=null;try{pr=JSON.parse(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-count_frames','-show_entries','stream=nb_read_frames,width,height,r_frame_rate,pix_fmt,color_space,color_primaries,color_transfer,color_range,profile','-of','json',final],{encoding:'utf8'})).streams[0];}catch(e){}
      const r={fichier:final,code:c,images:filmInfo.images,duree_s:+(filmInfo.images/filmInfo.ips).toFixed(3),octets:c===0?fs.statSync(final).size:0,ffprobe:pr,erreur:c?film.err:null};
      film=null;dire('film ferme : '+JSON.stringify(r));
      res.writeHead(200,{'Content-Type':MIME['.json']});return res.end(JSON.stringify(r));}
    /* fichiers annexes du film : planche contact (jpeg), evenements sonores et journal des images (json) */
    if(p==='/__annexe'&&req.method==='POST'){const n=String(u.searchParams.get('nom')||'').replace(/[^\w.-]/g,'');if(!/\.(jpg|png|json)$/.test(n)){res.writeHead(400);return res.end('nom refuse');}
      const d=await corps(req);fs.writeFileSync(path.join(SORTIE,n),d);dire('annexe ecrite : '+n+' ('+Math.round(d.length/1024)+' Ko)');res.writeHead(200);return res.end('{}');}
    if(p==='/__dit'&&req.method==='POST'){dire('page : '+(await corps(req)).toString('utf8').slice(0,2000));res.writeHead(200);return res.end('{}');}
    if(p==='/jeu/__projection.html'){res.writeHead(200,{'Content-Type':MIME['.html'],'Cache-Control':'no-store'});return res.end(pageJeu());}
    if(p.startsWith('/jeu/vendor/'))return statique(JEU,p.slice(5),res,t=>t.replace(/Math\.random\(\)/g,'__NATIF.random()'));
    if(p.startsWith('/jeu/'))return statique(JEU,p.slice(5),res);
    res.writeHead(404);res.end('introuvable');
  }catch(e){dire('erreur : '+e.message);try{res.writeHead(500);res.end(String(e.message));}catch(x){}}
});
srv.listen(PORT0,'127.0.0.1',()=>{const pt=srv.address().port;dire('studio : http://127.0.0.1:'+pt+'/ (labo '+L.RACINE+')');console.log('PORT '+pt);});
