/* ===== LE TEMPÉRAMENT DES BOTS SUR LA LIGNE DE DÉPART (2026-12-13, Sacha : « le comportement des bots est pas réaliste sur la ligne de départ, certains
   doivent spammer les figures, d'autres ne pas en faire du tout, certains doivent faire des faux départs (surtout dans les premières ligues), d'autres
   doivent avoir des départs parfaits ») =====
   Chaque bot a deux traits :
     · f, ses FIGURES : 'spam' (à la chaîne tant que c'est permis), 'parfois' (une ou deux), 'jamais'. Un trait de caractère : tiré de son alea seul,
       il ne change pas d'une course à l'autre ;
     · d, son DÉPART de cette course : 'faux' | 'normal' | 'bon' | 'parfait', tiré selon la LIGUE (la classe, E … S) : beaucoup de faux départs en E,
       presque que des parfaits en S. Un bot garde un peu son habitude : une fois sur deux à peu près (55 %), c'est son réflexe à lui (tiré de son alea)
       qui joue, sinon le hasard de la course — un pied lourd cale souvent, un bon réflexe part souvent parfait.
   r, L'HEURE DE SON LÂCHER (ms après le GO, rendue à bots.cjs : pilote({retard})) : les parfaits partent d'abord, au GO ; puis les bons, les normaux ;
   un faux départ 1,2 s plus tard (le joueur, lui, reste étourdi 1 s). Au plus 3 faux départs sur 7 bots dans une salle. Toujours 0,35 s entre deux bots (ils partent tous du même point de leur trace).
   Le jeu (code/multi/multi-depart.js, D.botCase / D.botElan) reçoit tout dans depart{bots:{id:{d,f,r}}} et le montre sur la grille ; sans ce champ
   (un serveur d'avant), il tire le même tempérament avec les MÊMES TABLES, recopiées là-bas : les changer ici, c'est les changer là-bas aussi.
   Essai : node temperament.cjs [nombre de bots par classe] */
'use strict';
/* les probabilités, par classe : faux, normal, bon, parfait */
const DEP={E:[.30,.30,.25,.15],D:[.22,.30,.30,.18],C:[.14,.30,.33,.23],B:[.09,.26,.35,.30],A:[.05,.18,.35,.42],S:[.02,.10,.30,.58]};
/* spam, parfois, jamais — (2026-12-14, Sacha : « au départ ils font tous des figures, c'est nul… on peut faire des figures, mais beaucoup plus rares ») :
   avant 40/30/30 en E, une dizaine de figures sur la grille ; maintenant les trois quarts n'en font aucune, un sur cinq une seule, un rare frimeur trois au plus.
   Le jeu (multi-depart.js, TEMP_FIG) tire ce trait LUI-MÊME avec la même table (un serveur d'avant envoyait l'ancienne) : changer l'un, c'est changer l'autre. */
const FIG={E:[.03,.20,.77],D:[.03,.19,.78],C:[.03,.18,.79],B:[.02,.17,.81],A:[.02,.16,.82],S:[.02,.15,.83]};
const DEPS=['faux','normal','bon','parfait'],FIGT=['spam','parfois','jamais'];
const RANG={parfait:0,bon:1,normal:2,faux:3},EN_PLUS={parfait:0,bon:150,normal:400,faux:1200},DECALAGE=350,FIDELE=.55;

/* le même hachage que le jeu (multi-depart.js, hache) : le tirage de secours du jeu tombe sur la même chose */
function hache(s){ let h=2166136261; s=String(s); for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
function u01(s){ return hache(s)/4294967296; }
function choisir(x,P,N){ let c=0; for(let i=0;i<P.length;i++){ c+=P[i]; if(x<c)return N[i]; } return N[N.length-1]; }

/* (13/12 soir) style : celui de pseudos.cjs (il suit l'allure du bot). Un FRIMEUR enchaîne les figures sur la ligne (7 fois sur 10), un PRUDENT n'en fait
   presque jamais. Sans style (le tirage de secours du jeu, qui ne le connaît pas) : la table seule, comme avant. */
function tirer(alea,graine,classe,style){
  const c=DEP[classe]?classe:'C',a=alea>>>0,g=graine>>>0;
  const x=u01('fid/'+a+'/'+g)<FIDELE?u01('hab/'+a):u01('dep/'+a+'/'+g);
  let f=choisir(u01('fig/'+a),FIG[c],FIGT);
  if(style==='frimeur'&&u01('frime/'+a)<.7)f='spam'; else if(style==='prudent'&&f==='spam'&&u01('frime/'+a)<.75)f='jamais';
  return {d:choisir(x,DEP[c],DEPS),f:f};
}
/* bots : [{id, alea, classe}] dans l'ordre de la salle ; classe : celle de la salle (pour un bot sans classe) → {id:{d,f,r}} */
function lachers(bots,graine,classe){
  const T={};
  bots.forEach(function(j){ T[j.id]=tirer(j.alea,graine,j.classe||classe,j.style); });
  /* (vu à l'essai, salle E : 5 faux départs sur 7 bots — un tirage juste, 1 salle sur 30, mais qui a l'air truqué) au plus 3 faux départs sur 7 bots
     (43 %, au moins 1) : les suivants partent normalement */
  let nf=0; const maxF=Math.max(1,Math.round(bots.length*.43));
  bots.forEach(function(j){ if(T[j.id].d==='faux'&&++nf>maxF)T[j.id].d='normal'; });
  bots.map(function(j,i){ return {id:j.id,i:i}; })
    .sort(function(a,b){ return (RANG[T[a.id].d]-RANG[T[b.id].d])||(a.i-b.i); })
    .forEach(function(o,k){ T[o.id].r=k*DECALAGE+EN_PLUS[T[o.id].d]; });
  return T;
}
module.exports={tirer:tirer,lachers:lachers,DEP:DEP,FIG:FIG,DECALAGE:DECALAGE,EN_PLUS:EN_PLUS};

if(require.main===module){
  const n=Math.max(10,+process.argv[2]||4000);
  for(const c of Object.keys(DEP)){
    const nd={},nf={}; let habite=0;
    for(let i=0;i<n;i++){ const al=(Math.random()*4294967296)>>>0,t=tirer(al,(Math.random()*2147483647)|0,c); nd[t.d]=(nd[t.d]||0)+1; nf[t.f]=(nf[t.f]||0)+1;
      const t2=tirer(al,(Math.random()*2147483647)|0,c); if(t2.d===t.d)habite++; }
    const pc=function(o,L){ return L.map(function(k){ return k+' '+Math.round(100*(o[k]||0)/n)+'%'; }).join('  '); };
    console.log(c+'   '+pc(nd,DEPS)+'   |   '+pc(nf,FIGT)+'   |   même départ deux courses de suite : '+Math.round(100*habite/n)+'%');
  }
  const ex=lachers([1,2,3,4,5,6,7].map(function(i){ return {id:'b'+i,alea:(Math.random()*4294967296)>>>0}; }),12345,'E');
  console.log('une salle E :',Object.keys(ex).map(function(k){ return k+' '+ex[k].d+'/'+ex[k].f+' '+ex[k].r+'ms'; }).join(', '));
}
