/* ===== LES PHOTOS LIVRÉES AVEC LE JEU (24/12/2026, grande optimisation, Sacha : « il y a des freezes quand on a des récompenses ») =====
   MESURÉ sur l'iPhone (v1767, v1773) : prendre la photo d'une caisse au moment où on la montre fige l'image, 1,26 s en UN appel à l'écran de fin du Survivant ; l'écran
   de série, la révélation et le 777 restaient noirs ou vides jusqu'à 6 s en l'attendant ; au garage, chaque vignette neuve coûte une caisse bâtie deux fois.
   La photo d'usine d'une caisse est pourtant la MÊME chez tout le monde. Elle est donc prise une fois pour toutes, par le jeu lui-même au rendu maximum
   (node outils/photos-livrees.cjs), rangée dans assets/photos/<index>.webp (720 × 440, ~20 Ko), et carPhoto la sert au lieu d'allumer le studio.
   ELLE NE PEUT PAS MENTIR : PHOTOS_LIVREES porte la signature de chaque caisse (sa fiche et le texte de son dessin, sans les commentaires ni les espaces : la copie
   publiée, allégée, donne la même). Une caisse retouchée ou neuve n'a plus la bonne signature : le jeu reprend sa photo comme avant, jusqu'à ce qu'on relance
   l'outil. Un fichier absent ou un réseau coupé : pareil. Les photos en HABIT (peinture, ailes), les vitrines et les poses de la ronde ne changent pas.
   `?sans=photoslivrees` : comme avant. `dbgPhotosLivrees()` : qui est servie, qui ne l'est plus. */
const PHOTOS_LIVREES={/*@PHOTOS@*/0:'1et7des',1:'ucllcr',4:'1ljmtxm',5:'1lkttud',7:'1f3ete0',8:'1avgqrc',11:'1venjik',15:'ka8b0m',18:'hy0wi2',26:'13h6byi',31:'1yjyyvc',32:'nwvfgi',33:'1aacy4m',39:'wdqqli',40:'18yey6u',42:'68gtem',43:'1w78gqi',47:'1qmbny',48:'1jguk51',49:'10ozqje',52:'xur8e5',54:'h48cl4',55:'1cu7a1t',56:'mhps8k',57:'1fsx13f',58:'1chcpeo',59:'5xvfuu',60:'ruiita',61:'1bn71aq',62:'ve5bsi',64:'1h8wmvv',68:'5bkgin',69:'2jgto4',70:'70vu7b',72:'16ddcn6',76:'1j17gdi',83:'m9gomh',84:'8vbclh',85:'1v5gd64',87:'6jiaeo',89:'1j3vyxk',90:'1b8ewvk',91:'1qg9nac',92:'avhm9y',93:'1xgujqv',94:'wfsp3o',95:'3buctl',96:'ts5r6o',97:'13cbxtu'/*@FIN@*/};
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
window.dbgPhotosLivrees=function(sig){const o={on:PHLIV.on,servies:PHLIV.n,livrees:[],perimees:[],ratees:Object.keys(PHLIV.rate)};if(sig)o.sig={};
  for(let i=0;i<CARS.length;i++){if(!CARS[i]||CARS[i].retire||!CARS[i].shape)continue;const s=photoLivreeSig(i);if(sig)o.sig[i]=s;(PHOTOS_LIVREES[i]===s?o.livrees:o.perimees).push(i);}return o;};
