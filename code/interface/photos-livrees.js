/* ===== LES PHOTOS LIVRÉES AVEC LE JEU (24/12/2026, grande optimisation, Sacha : « il y a des freezes quand on a des récompenses ») =====
   MESURÉ sur l'iPhone (v1767, v1773) : prendre la photo d'une caisse au moment où on la montre fige l'image, 1,26 s en UN appel à l'écran de fin du Survivant ; l'écran
   de série, la révélation et le 777 restaient noirs ou vides jusqu'à 6 s en l'attendant ; au garage, chaque vignette neuve coûte une caisse bâtie deux fois.
   La photo d'usine d'une caisse est pourtant la MÊME chez tout le monde. Elle est donc prise une fois pour toutes, par le jeu lui-même au rendu maximum
   (node outils/photos-livrees.cjs), rangée dans assets/photos/<index>.webp (720 × 440, ~20 Ko), et carPhoto la sert au lieu d'allumer le studio.
   ELLE NE PEUT PAS MENTIR : PHOTOS_LIVREES porte la signature de chaque caisse (sa fiche et le texte de son dessin, sans les commentaires ni les espaces : la copie
   publiée, allégée, donne la même). Une caisse retouchée ou neuve n'a plus la bonne signature : le jeu reprend sa photo comme avant, jusqu'à ce qu'on relance
   l'outil. Un fichier absent ou un réseau coupé : pareil. Les photos en HABIT (peinture, ailes), les vitrines et les poses de la ronde ne changent pas.
   `?sans=photoslivrees` : comme avant. `dbgPhotosLivrees()` : qui est servie, qui ne l'est plus. */
const PHOTOS_LIVREES={/*@PHOTOS@*/0:'1et7des',1:'ucllcr',4:'1ljmtxm',5:'1lkttud',7:'1f3ete0',8:'1avgqrc',11:'1venjik',15:'ka8b0m',18:'hy0wi2',26:'13h6byi',31:'1yjyyvc',32:'nwvfgi',33:'1aacy4m',39:'wdqqli',40:'18yey6u',42:'68gtem',43:'1w78gqi',47:'1qmbny',48:'1jguk51',49:'10ozqje',52:'xur8e5',54:'h48cl4',55:'1cu7a1t',56:'mhps8k',57:'1fsx13f',58:'1chcpeo',59:'5xvfuu',60:'ruiita',61:'1bn71aq',62:'ve5bsi',64:'1h8wmvv',68:'5bkgin',69:'2jgto4',70:'70vu7b',72:'10zmrmg',76:'1j17gdi',83:'m9gomh',84:'8vbclh',85:'1v5gd64',87:'6jiaeo',89:'1j3vyxk',90:'1b8ewvk',91:'1qg9nac',92:'avhm9y',93:'1xgujqv',94:'wfsp3o',95:'3buctl',96:'ts5r6o',97:'13cbxtu'/*@FIN@*/};
const PHLIV={on:!/[?&]sans=[^&]*photoslivrees/.test(location.search),ok:{},vol:{},rate:{},n:0};
function photoLivreeSig(i){const c=CARS[i],f=c&&SHAPES[c.shape];if(!c||c.retire||typeof f!=='function')return '';
  const o={};for(const k in c)if(!/^(name|desc|maxKmh|accel|turn|rar|revenue)$/.test(k))o[k]=c[k];
  const s=JSON.stringify(o)+String(f).replace(/\/\*[\s\S]*?\*\//g,'').replace(/\/\/[^\n]*/g,'').replace(/\s+/g,'');
  let h=2166136261;for(let q=0;q<s.length;q++){h^=s.charCodeAt(q);h=Math.imul(h,16777619);}return (h>>>0).toString(36);}
function photoLivree(i){ /* l'adresse de la photo livrée de la caisse i, ou '' (pas livrée, plus à jour, ou déjà ratée) */
  if(!PHLIV.on||PHLIV.rate[i])return '';
  if(PHLIV.ok[i]===undefined){let v=false;try{v=!!PHOTOS_LIVREES[i]&&PHOTOS_LIVREES[i]===photoLivreeSig(i);}catch(e){}PHLIV.ok[i]=v;}
  return PHLIV.ok[i]?'assets/photos/'+i+'.webp':'';}
function photoLivreeVa(i,cb){ /* la lit et la range dans PHOTO.cache ; cb(adresse) dès qu'elle y est, cb(null) si le fichier ne vient pas (l'appelant prend alors la photo lui-même) */
  const V=PHLIV.vol;if(V[i]){if(cb)V[i].push(cb);return;}
  const L=V[i]=cb?[cb]:[];let fait=false;
  const fin=function(u){if(fait)return;fait=true;delete V[i];if(!u)PHLIV.rate[i]=1;else if(!PHOTO.cache[i]){PHOTO.cache[i]=u;PHLIV.n++;}
    for(const f of L)try{f(PHOTO.cache[i]||null);}catch(e){console.warn('photo livrée',e);}};
  setTimeout(function(){fin(null);},4000);
  try{const x=new XMLHttpRequest();x.open('GET','assets/photos/'+i+'.webp');x.responseType='blob';
    x.onload=function(){const b=x.response;if((x.status&&x.status!==200)||!b||b.size<500){fin(null);return;}let u=null;try{u=URL.createObjectURL(b.type?b:new Blob([b],{type:'image/webp'}));}catch(e){}fin(u);};
    x.onerror=function(){fin(null);};x.send();}catch(e){fin(null);}}
/* ===== LES BOÎTES LIVRÉES AVEC LE JEU (24/12/2026, grande optimisation) =====
   MESURÉ : la boutique ouverte, ses boîtes de verre restaient VIDES plus de 5 s (iPhone couché, puce au repos), puis se remplissaient une par une : chacune bâtit la caisse, la
   dessine deux fois, relit la puce et monte l'image. La boîte d'une caisse est la même chez tout le monde : elle est donc prise une fois pour toutes (node outils/photos-livrees.cjs,
   720 × 440, assets/vitrines/<index>.webp, <index>s.webp pour la silhouette d'une secrète) et posée telle quelle. Signature : celle de la caisse, plus l'objectif, le style et la
   version de la vitrine (VITM) et la couleur de la rareté — l'un d'eux change, le jeu refait la boîte lui-même, comme avant. Sur l'ordinateur la grande boîte de l'offre (1200)
   reste prise sur place, la livrée l'attend. `?sans=vitrineslivrees` : comme avant. */
const VITRINES_LIVREES={/*@VITRINES@*/0:'1gfefg0',1:'c7w8uo',4:'18wpr8p',5:'1gfkei7',7:'noqyc1',8:'14fu7bk',11:'agxqo1',15:'7mizf9',18:'1s1pm7y',26:'gefr1t',31:'1p16zji',32:'1mw2ov6',33:'1q37rh9',39:'mh5atr',40:'8z5jpc',42:'1jwr7h6',43:'aozyll',47:'lwurwg',48:'volrco',49:'81i59h',52:'s1fwc9',54:'18q28vr',55:'12e8jp0',56:'289phb',57:'1x1ltni',58:'11pljt9',59:'1qlocld',60:'18ls17e',61:'1d6lug5',62:'k8vlim',64:'153vgop',68:'83znze',69:'7cv6k0',70:'1he87pt',72:'o98isi',76:'18sr4zt',83:'wjtiv7',84:'1g65tj4',85:'zpqwx0',87:'6713b6',89:'ry8n8s',90:'ejlejm',91:'1pym1ge',92:'15hv0tf',93:'3e4m35',94:'ltea2o',95:'g07up1',96:'c9xmcb',97:'4x7oq0','7s':'1yiwud5','8s':'vidstk','11s':'8pohtr','26s':'1vz18kv','49s':'1qbmf1f','64s':'gl5uas','76s':'rq1fhw'/*@FINV@*/};
const VTLIV={on:PHLIV.on&&!/[?&]sans=[^&]*vitrineslivrees/.test(location.search),ok:{},rate:{},vol:{},q:[],nb:0,n:0,larg:720};
function vitSecrete(i){try{const m=m2DeCaisse(i);return !!(m&&m.f==='secret');}catch(e){return false;}} /* sa boîte existe aussi en silhouette */
function vitLivreeSig(i,sec){const s=photoLivreeSig(i);if(!s||typeof VITM==='undefined')return '';let h=2166136261;const c=sec?'#ff3ec8':(rarInfo(carRar(i)).c||'#b9c4d6'),
    t=[s,sec?'s':'',c,VITM.ver,VITM.style,VITM.az,VITM.el,VITM.fov,VITM.L,VITM.P,VITM.Hc,VITM.ph,VITM.po,VITM.remp].join('|');
  for(let q=0;q<t.length;q++){h^=t.charCodeAt(q);h=Math.imul(h,16777619);}return (h>>>0).toString(36);}
function vitLivree(i,sec,w){ /* la boîte livrée de la caisse i sert-elle à la largeur w ? */
  const k=i+(sec?'s':'');if(!VTLIV.on||VTLIV.rate[k]||(w||0)>VTLIV.larg)return false;
  if(VTLIV.ok[k]===undefined){let v=false;try{v=!!VITRINES_LIVREES[k]&&VITRINES_LIVREES[k]===vitLivreeSig(i,sec);}catch(e){}VTLIV.ok[k]=v;}
  return VTLIV.ok[k];}
function vitLivreeVa(i,sec,ck,cb){ /* la lit et la range sous ck dans PHOTO.cache ; cb(adresse), ou cb(null) si le fichier ne vient pas — six lectures à la fois */
  if(PHOTO.cache[ck]){cb(PHOTO.cache[ck]);return;}
  const V=VTLIV.vol;if(V[ck]){V[ck].push(cb);return;}V[ck]=[cb];VTLIV.q.push([i+(sec?'s':''),ck]);vitLivreeTour();}
function vitLivreeTour(){while(VTLIV.nb<6&&VTLIV.q.length){const e=VTLIV.q.shift(),k=e[0],ck=e[1];VTLIV.nb++;let fait=false;
    const fin=function(b){if(fait)return;fait=true;VTLIV.nb--;const L=VTLIV.vol[ck]||[];delete VTLIV.vol[ck];let u=null;
      if(b)try{u=PHOTO.cache[ck]||URL.createObjectURL(b.type?b:new Blob([b],{type:'image/webp'}));}catch(x){}
      if(!u)VTLIV.rate[k]=1;else if(!PHOTO.cache[ck]){PHOTO.cache[ck]=u;VTLIV.n++;photoGarde(ck,u,b.size);}
      for(const f of L)try{f(u);}catch(x){console.warn('vitrine livrée',x);}vitLivreeTour();};
    setTimeout(function(){fin(null);},5000);
    try{const x=new XMLHttpRequest();x.open('GET','assets/vitrines/'+k+'.webp');x.responseType='blob';
      x.onload=function(){const b=x.response;fin((x.status&&x.status!==200)||!b||b.size<900?null:b);};x.onerror=function(){fin(null);};x.send();}catch(x){fin(null);}}}
window.dbgPhotosLivrees=function(sig){const o={on:PHLIV.on,servies:PHLIV.n,livrees:[],perimees:[],ratees:Object.keys(PHLIV.rate),vitrines:VTLIV.n,vPerimees:[]};if(sig){o.sig={};o.vsig={};
    for(let i=0;i<CARS.length;i++){if(!CARS[i]||CARS[i].retire||!CARS[i].shape)continue;for(const s9 of (vitSecrete(i)?[0,1]:[0])){const k=i+(s9?'s':''),s=vitLivreeSig(i,!!s9);o.vsig[k]=s;if(VITRINES_LIVREES[k]!==s)o.vPerimees.push(k);}}}
  for(let i=0;i<CARS.length;i++){if(!CARS[i]||CARS[i].retire||!CARS[i].shape)continue;const s=photoLivreeSig(i);if(sig)o.sig[i]=s;(PHOTOS_LIVREES[i]===s?o.livrees:o.perimees).push(i);}return o;};
