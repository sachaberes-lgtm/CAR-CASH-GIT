/* ===== LE FILM AVANT LE JEU, CÔTÉ FABRIQUE (26/12/2026, Sacha : « c'est juste le lancement du jeu, l'écran de démarrage […] c'était trop lent ») =====
   Appelé par preparer-www.js. Le film d'intro est dessiné par un Worker (code/moteur/film-worker.js) qui ne dépend plus du jeu… sauf pour NAÎTRE : ses fonctions de dessin vivent dans le script
   du jeu (7 Mo), que l'iPhone doit lire en entier avant d'en exécuter une ligne. Ici on les en SORT, telles quelles, dans un petit script posé juste après l'écran de démarrage de la page :
   le film part dès la première image, le jeu se lit et se construit dessous, puis reprend le film en route (film-worker.js, « LE FILM AVANT LE JEU »).
   RIEN N'EST RECOPIÉ À LA MAIN : les fonctions et les réglages sont pris dans la page qu'on fabrique, au moment où on la fabrique (acorn). Une retouche du film dans intro-161.js suit toute seule.
   LE SITE N'A RIEN DE TOUT CELA : ce script n'existe que dans la page de l'app.
   Ce qui est vérifié avant d'écrire (sinon : la page part SANS ce script, avec un avertissement, et l'app démarre comme avant) :
   · chaque nom dont le petit script a besoin a été trouvé, et rien d'autre ne lui manque ;
   · le texte du Worker se lit, et n'appelle aucun nom inconnu de lui (hors des branches mortes connues : MORTS). */
'use strict';
const vm=require('vm'),acorn=require('../../outils/vendor/acorn.js');
const OPT={ecmaVersion:'latest',sourceType:'script'};

/* ---- les noms qu'un bout de code emprunte à ce qui l'entoure ---- */
function motifs(p,out){if(!p)return out;
  if(p.type==='Identifier')out.push(p.name);
  else if(p.type==='ObjectPattern')for(const q of p.properties)motifs(q.type==='RestElement'?q.argument:q.value,out);
  else if(p.type==='ArrayPattern')for(const q of p.elements)motifs(q,out);
  else if(p.type==='AssignmentPattern')motifs(p.left,out);
  else if(p.type==='RestElement')motifs(p.argument,out);
  return out;}
const FONCTION=/^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/;
function enfants(n,f){for(const k in n){if(k==='type'||k==='start'||k==='end')continue;const v=n[k];if(Array.isArray(v)){for(const x of v)if(x&&typeof x.type==='string')f(x,k);}else if(v&&typeof v.type==='string')f(v,k);}}
function vars(n,out){ /* les `var` d'une fonction, où qu'ils soient dedans (pas dans ses fonctions internes) */
  enfants(n,function(x){if(FONCTION.test(x.type))return;if(x.type==='VariableDeclaration'&&x.kind==='var')for(const d of x.declarations)motifs(d.id,out);vars(x,out);});return out;}
function lexicaux(L,out){for(const x of L){if(!x)continue;if(x.type==='VariableDeclaration'&&x.kind!=='var')for(const d of x.declarations)motifs(d.id,out);
  else if((x.type==='FunctionDeclaration'||x.type==='ClassDeclaration')&&x.id)out.push(x.id.name);}return out;}
function libres(racine){ /* → Map nom → nombre de lectures, pour tout ce que `racine` ne déclare pas lui-même */
  const R=new Map(),vu=function(nom,env){for(let e=env;e;e=e.h)if(e.n.has(nom))return;R.set(nom,(R.get(nom)||0)+1);};
  const motif=function(p,env){ /* un motif de déclaration : ses valeurs par défaut et ses clés calculées sont lues, ses noms non */
    if(!p)return;if(p.type==='Identifier')return;
    if(p.type==='ObjectPattern'){for(const q of p.properties){if(q.type==='RestElement'){motif(q.argument,env);continue;}if(q.computed)va(q.key,env);motif(q.value,env);}}
    else if(p.type==='ArrayPattern')p.elements.forEach(function(q){motif(q,env);});
    else if(p.type==='AssignmentPattern'){motif(p.left,env);va(p.right,env);}
    else if(p.type==='RestElement')motif(p.argument,env);
    else va(p,env);};
  function fonction(n,env){const N=new Set(['arguments']);if(n.type==='ArrowFunctionExpression')N.delete('arguments');if(n.type==='FunctionExpression'&&n.id)N.add(n.id.name);
    for(const p of n.params)motifs(p,[]).forEach(function(x){N.add(x);});
    if(n.body.type==='BlockStatement')vars(n.body,[]).forEach(function(x){N.add(x);});
    const e={n:N,h:env};for(const p of n.params)motif(p,e);va(n.body,e);}
  function va(n,env){if(!n)return;
    if(FONCTION.test(n.type)){fonction(n,env);return;}
    switch(n.type){
      case 'Identifier':vu(n.name,env);return;
      case 'MemberExpression':va(n.object,env);if(n.computed)va(n.property,env);return;
      case 'Property':if(n.computed)va(n.key,env);va(n.value,env);return;
      case 'MethodDefinition':case 'PropertyDefinition':if(n.computed)va(n.key,env);va(n.value,env);return;
      case 'LabeledStatement':va(n.body,env);return;
      case 'BreakStatement':case 'ContinueStatement':case 'MetaProperty':return;
      case 'VariableDeclarator':motif(n.id,env);va(n.init,env);return;
      case 'BlockStatement':case 'Program':case 'StaticBlock':{const e={n:new Set(lexicaux(n.body,[])),h:env};if(n.type==='Program')vars(n,[]).forEach(function(x){e.n.add(x);});n.body.forEach(function(x){va(x,e);});return;}
      case 'ForStatement':case 'ForInStatement':case 'ForOfStatement':{const d=n.type==='ForStatement'?n.init:n.left,e={n:new Set(d&&d.type==='VariableDeclaration'?lexicaux([d],[]):[]),h:env};enfants(n,function(x){va(x,e);});return;}
      case 'SwitchStatement':{va(n.discriminant,env);const L=[];for(const c of n.cases)L.push.apply(L,c.consequent);const e={n:new Set(lexicaux(L,[])),h:env};for(const c of n.cases){va(c.test,e);c.consequent.forEach(function(x){va(x,e);});}return;}
      case 'CatchClause':{const e={n:new Set(motifs(n.param,[])),h:env};motif(n.param,e);va(n.body,e);return;}
      case 'ClassDeclaration':case 'ClassExpression':{const e={n:new Set(n.id?[n.id.name]:[]),h:env};va(n.superClass,env);va(n.body,e);return;}
      default:enfants(n,function(x){va(x,env);});}}
  va(racine,null);return R;}

/* ---- le script du jeu et ses trois portées : le jeu, l'intro, l'ouvrier du film ---- */
function grosScript(h){const re=/<script>([\s\S]*?)<\/script>/g;let m,b=null;while((m=re.exec(h)))if(!b||m[1].length>b.length)b=m[1];if(!b||b.length<1e6)throw new Error('le script du jeu est introuvable dans la page');return b;}
function portees(src){const ast=acorn.parse(src,OPT),T=[];
  (function w(n){if(FONCTION.test(n.type)&&n.body.type==='BlockStatement'){const M=new Map();
      for(const x of n.body.body){if(x.type==='FunctionDeclaration')M.set(x.id.name,{a:x.start,texte:src.slice(x.start,x.end),n:x,fn:true});
        else if(x.type==='VariableDeclaration')for(const d of x.declarations)for(const nom of motifs(d.id,[]))M.set(nom,{a:d.start,texte:x.kind+' '+src.slice(d.start,d.end)+';',n:d});}
      T.push({M:M,n:n});}
    enfants(n,w);})(ast);
  const une=function(quoi,noms){const L=T.filter(function(t){return noms.every(function(k){return t.M.has(k);});});if(L.length!==1)throw new Error(quoi+' : '+L.length+' portée(s) trouvée(s), 1 attendue');return L[0];};
  return {src:src,jeu:une('le jeu',['LANG','LANG_CYCLE','langAuto']),intro:une('l\'intro',['dBoule','geoLabSphere','rendu0','PRES_FIN']),ouvrier:une('l\'ouvrier du film',['corpsW','source','envoieGeo'])};}
function accroche(P){let K=null,S=null;(function w(n){if(K)return;
    if(n.type==='CallExpression'&&n.callee.type==='MemberExpression'&&n.callee.property.name==='accroche'&&n.arguments[0]&&n.arguments[0].type==='ObjectExpression'){
      for(const p of n.arguments[0].properties){if(p.key&&p.key.name==='K')K=p.value;if(p.key&&p.key.name==='src')S=p.value;}}
    enfants(n,w);})(P.intro.n);
  if(!K||!S||K.type!=='ObjectExpression'||S.type!=='ObjectExpression')throw new Error('FILMW.accroche({… K, src …}) introuvable dans l\'intro');return {K:K,S:S};}

/* ce que le petit script a le droit de prendre dans la portée du JEU (tout le reste y est trop gros) */
const DU_JEU=['LANG','LANG_CYCLE','LANG_AUTO','langAuto'];
/* ce que tout navigateur donne */
const MONDE=new Set(('window document navigator location performance screen matchMedia innerWidth innerHeight devicePixelRatio setTimeout clearTimeout setInterval clearInterval requestAnimationFrame addEventListener removeEventListener '+
  'localStorage sessionStorage Worker Blob URL OffscreenCanvas ImageBitmap HTMLCanvasElement FontFace createImageBitmap atob Math Object Array String Number Boolean Date JSON RegExp Error Promise Set Map parseInt parseFloat isFinite isNaN '+
  'Float32Array Float64Array Int8Array Uint8Array Uint16Array Int16Array Int32Array Uint32Array ArrayBuffer undefined NaN Infinity console self').split(' '));
/* les noms lus par le Worker dans des branches qu'il n'atteint jamais (les anciens labels, la casse, la démo : rendu0 rend la main avant) */
const MORTS=new Set(('dEclats DEMO LABELS LAB_ID forceId PERIODE_DEMO ORDRE_LABELS NOMS_LABELS TL dActe3 VIG dIndice').split(' '));

function fabrique(html,gabarit,police){
  const P=portees(grosScript(html)),A=accroche(P);
  const pose=new Set();{const g=acorn.parse(gabarit,OPT);let F=null;(function w(n){if(F)return;if(FONCTION.test(n.type)&&n.body.type==='BlockStatement'){F=n;return;}enfants(n,w);})(g);
    if(!F)throw new Error('natif/film-avant.js : forme inattendue');
    (function dans(n){enfants(n,function(x){if(x.type==='FunctionDeclaration')pose.add(x.id.name);if(FONCTION.test(x.type))return;if(x.type==='VariableDeclaration')for(const d of x.declarations)motifs(d.id,[]).forEach(function(k){pose.add(k);});dans(x);});})(F.body);} /* tout ce que le gabarit déclare lui-même, blocs compris */
  const pris=new Map(),texteSeul=new Set(),manque=new Set();
  const trouve=function(nom){if(P.intro.M.has(nom))return ['i',P.intro.M.get(nom)];if(P.ouvrier.M.has(nom))return ['o',P.ouvrier.M.get(nom)];if(DU_JEU.indexOf(nom)>=0&&P.jeu.M.has(nom))return ['a',P.jeu.M.get(nom)];return null;};
  const prend=function(nom,dessous,par){if(nom==='corpsW')dessous=false; /* jamais appelé dans la page : `source` n'en lit que le texte */ /* dessous = il est EXÉCUTÉ ici : ce qu'il lit doit suivre ; sinon seul son texte part au Worker */
    if(pose.has(nom))return;const t=trouve(nom);if(!t){if(!MONDE.has(nom))manque.add(nom+(par?' (lu par '+par+')':''));return;}
    const deja=pris.get(nom);if(deja&&(deja.dessous||!dessous))return;
    pris.set(nom,{o:t[0],a:t[1].a,texte:t[1].texte,dessous:dessous});if(dessous){texteSeul.delete(nom);for(const x of libres(t[1].n).keys())if(x!==nom)prend(x,true,nom);}else texteSeul.add(nom);};
  for(const p of A.S.properties)prend(p.value.name||'?',false);
  prend('corpsW',false);
  for(const nom of libres(A.K).keys())prend(nom,true);
  /* ce que le gabarit appelle lui-même */
  for(const nom of libres(acorn.parse(gabarit,OPT)).keys())prend(nom,true);
  if(manque.size)throw new Error('noms introuvables : '+Array.from(manque).join(', '));
  const L=Array.from(pris.values()).sort(function(x,y){return x.o<y.o?-1:x.o>y.o?1:x.a-y.a;}).map(function(x){return x.texte;});
  const met=function(t,de,vers){if(t.split(de).length!==2)throw new Error('natif/film-avant.js : le repère '+de+' doit y être une fois');return t.split(de).join(vers);};
  let s=met(gabarit,'/*@FILM@*/',L.join('\n'));
  s=met(s,'/*@K@*/{}',P.src.slice(A.K.start,A.K.end));s=met(s,'/*@SRC@*/{}',P.src.slice(A.S.start,A.S.end));s=met(s,"/*@POLICE@*/''","'"+police.toString('base64')+"'");
  if(/<\/script|<!--/i.test(s))throw new Error('le petit script contient une balise');
  const reste=Array.from(libres(acorn.parse(s,OPT)).keys()).filter(function(x){return !MONDE.has(x);}); /* les noms que seules les fonctions « texte » lisent : ils existent dans le Worker */
  const duTexte=new Set();for(const nom of texteSeul)for(const x of libres(trouve(nom)[1].n).keys())duTexte.add(x);
  const inconnus=reste.filter(function(x){return !duTexte.has(x);});if(inconnus.length)throw new Error('le petit script lit des noms inconnus : '+inconnus.join(', '));
  /* le texte du Worker, tel que l'iPhone le fera, relu ici */
  const boite=vm.createContext({location:{search:''},navigator:{languages:['fr'],language:'fr'},localStorage:{},window:{},document:{getElementById:function(){return null;}},performance:{now:function(){return 0;}},devicePixelRatio:3,innerWidth:390,innerHeight:844});
  const corps=L.join('\n'),ouvrier=vm.runInContext('(function(){'+"'use strict';"+'const TEL_NATIF=true,ALLEGE=true,PC_CLAVIER=false,TL={fondu:5.95},sp=null,cv=null,T=null,F={vite:true};let geoEtale=true;\n'+corps+'\nconst A={K:'+P.src.slice(A.K.start,A.K.end)+',src:'+P.src.slice(A.S.start,A.S.end)+'};return source();})()',boite,{timeout:20000});
  const perdus=Array.from(libres(acorn.parse(ouvrier,OPT)).keys()).filter(function(x){return !MONDE.has(x)&&!MORTS.has(x);});if(perdus.length)throw new Error('le Worker du film appellerait des noms inconnus : '+perdus.join(', '));
  return {script:s,noms:pris.size,ouvrier:ouvrier.length};}

/* → {h: la page avec le petit script, dit: ce qui a été fait}. Lève une erreur si quoi que ce soit manque. */
function pose(html,gabarit,police){
  const ANCRE='<div id="spFlash"></div>\n</div>';if(html.split(ANCRE).length!==2)throw new Error('l\'écran de démarrage (#spFlash, fin de #splash) est introuvable');
  const r=fabrique(html,gabarit,police);
  return {h:html.split(ANCRE).join(ANCRE+'\n<script>'+r.script+'</script>'),script:r.script,dit:r.noms+' fonctions et réglages, '+Math.round(r.script.length/1024)+' Ko avec la police, Worker de '+Math.round(r.ouvrier/1024)+' Ko'};}
module.exports={pose:pose,fabrique:fabrique,libres:libres};
