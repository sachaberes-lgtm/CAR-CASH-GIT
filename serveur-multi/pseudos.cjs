/* ===== L'IDENTITÉ DES BOTS (2026-12-12, Sacha : « il faut que ça ait l'air d'être des vrais joueurs… des pseudos réalistes, pas Michel ou Grégoire ») =====
   Un bot reçoit ici, une fois, à son entrée dans la salle :
     · un PSEUDO comme en tapent les joueurs (prénom + département, année de naissance, plaque de voiture, lettres étirées, XX_…_XX…) : 9 signes au
       plus, en capitales (le jeu met tous les pseudos en capitales), jamais deux fois le même dans une salle ;
     · une CLASSE, de E (débutant) à S : (12/12, session PUBLIQUES) CELLE DE SA SALLE, que le serveur donne à identite(alea, pris, classe) — on roule entre
       pilotes de la même classe. Sans classe donnée (l'essai en ligne de commande) : tirée au hasard, comme avant ;
     · un NIVEAU, de 0 à 1, tiré de son alea : au départ, le serveur donne aux niveaux hauts les meilleures courses enregistrées (serveur.cjs, lancer) ;
     · un nombre ALEA, le même chez tous les joueurs : le jeu en tire sa voiture (dans la tranche de sa classe), et la session DA sa couleur, sa traînée.
   Tout le hasard vient de `alea` (un tirage par bot) : identite(alea, pris, classe) rend toujours la même chose pour le même nombre et la même classe
   (le pseudo et le niveau ne dépendent pas de la classe).
   Essai : node pseudos.cjs [nombre] */
'use strict';
const CLASSES=['E','D','C','B','A','S'],POIDS=[3,4,4,3,2,1];
const PRENOMS=('LUCAS ENZO NOAH YANIS RAYANE KYLIAN MATHIS HUGO LEO NATHAN ADAM ILYES MEHDI THEO TOM JULES MAEL NOLAN EVAN AXEL LENNY SAMY WASSIM '+
  'IBRA MOMO TITOUAN MAXIME ROMAIN BAPTISTE CLEMENT ANTOINE QUENTIN DYLAN KEVIN JORDAN BRYAN STEVEN ESTEBAN TIAGO DIEGO PABLO LUCA MATTEO NICO SOFIANE '+
  'AMINE BILAL ISMAEL YOUNES NASSIM MALO ELIOTT GABIN TIMEO NINO SOAN MILAN ISSA KENZO RYAN LIAM AARON ELIO EMMA LINA JADE INES LOLA SARAH CHLOE MANON '+
  'LEA NINA CAMILLE ZOE ROMANE CLARA LOUNA MAELYS ANAIS LISA JULIA ALEX MAX BEN JAY MIKE DANI SAM CHARLY').split(' ');
const SURNOMS=('NONO LULU TITI MAXOU LOLO JUJU DOUDOU TOTO KIKI ZAZA MIMI BIBI FANFAN GREG NICO TONIO BABAR PEPITO KIKOU POUPOU CHOUPI').split(' ');
const MOTS=('ZEKO SKYZO NEXO KAYZ DRAKO SHADOW TURBO NITRO DRIFT GHOST VIPER KIRA FURY RYZE BLAZE STORM FROST VENOM RAPTOR FALCON COBRA TITAN ROGUE '+
  'PIXEL GLITCH NOVA ORBIT COMET FLASH ZERO KING BOSS CHEF PILOTE FUSEE BOLIDE TORNADE CASH BILLET PATRON RAFALE MISTRAL WOLF TIGRE REQUIN PANDA').split(' ');
const AUTOS=('GTR AMG RS RS3 RS6 M3 M4 GTI V8 V12 TDI 206 CLIO TMAX 911 STI EVO R34 SVJ GT3 4X4 R5 C63').split(' ');
const DEPTS=('59 62 93 94 95 91 92 77 78 75 13 69 33 31 34 44 35 67 68 06 83 84 38 42 57 54 76 14 29 56 49 37 45 21 25 63 87 64 66 30 974 971 972').split(' ');
const FINS=('OFF YT TTV FR BTZ LB LH DZ MA PT BE CH QC PRO X XX HD TV GG').split(' ');
const AVANT=('LE EL MR ITS IM TTV THE').split(' ');

function alea(graine){
  let a=graine>>>0;
  return function(){ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; };
}
/* ===== DES PSEUDOS COMME EN TAPENT VRAIMENT LES JOUEURS (2026-12-13 soir, Sacha : « leurs noms ils sont pas réalistes, il en faut plus qui s'appellent
   juste JOUEUR ou qui ont écrit n'importe quoi ») =====
   Ce qui trahissait encore les bots : des pseudos trop travaillés, et jusqu'à 12 signes quand la case du jeu n'en prend que 9 (code/page/ecrans-multi.html,
   maxlength="9") ; aucun JOUEUR (le pseudo de qui ne tape rien) ; aucun pseudo bâclé. Dans une vraie salle, on voit en gros :
     · JOUEUR tout court (il n'a rien tapé), parfois JOUEUR1, JOUEUR 2 ;
     · n'importe quoi : une rangée du clavier (AZERTY, QSDFG, JKLM), des touches voisines tapées au hasard (DFGFDS), une lettre répétée (AAAAAA),
       un mot pour rien (MDR, JSP, TEST, PSEUDO, CACA), des chiffres (1234), une ou deux lettres ;
     · le prénom tout seul, ou avec un chiffre, son département, son âge, son année (LUCAS, ENZO13, INES 59, NOAH2K14) ;
     · le gamin sur le téléphone de ses parents (MAMAN, PAPA, TONTON) ;
     · et les pseudos de joueurs d'avant (XX_…, TTV, plaques, mots qui claquent), moins souvent.
   `niv`, le niveau du bot (0 à 1) : les plus faibles s'appellent plus souvent JOUEUR ou n'importe quoi, les meilleurs ont plus souvent un « vrai » pseudo.
   Les espaces sont permises (le jeu les garde). 9 signes au plus (MAX_PSEUDO). */
const MAX_PSEUDO=9;
const RANGEES=['AZERTYUIOP','QSDFGHJKLM','WXCVBN'];
/* (24/12/2026) ni MOI ni TOI : le jeu appelle « TOI » le joueur lui-même */
const POUR_RIEN='MDR|PTDR|LOL|XD|JSP|OKLM|WESH|WSH|YO|SALUT|COUCOU|TEST|TESTE|PSEUDO|NOM|BOF|TKT|CACA|PROUT|NUL|NOOB|BG|LE BG|OUI|NON|BONJOUR|OK|OKOK|BLABLA|HEHE|HAHA|???|...|TRUC|JE SAIS|RIEN|VOITURE|JSP MDR|AAA|LOLOL'.split('|');
const FAMILLE='MAMAN|PAPA|PAPI|MAMIE|TONTON|TATA|MON FILS|FRERE|LE PETIT|BEBE|PAPOU'.split('|');
function pseudo(r,niv){
  niv=+niv||0;
  const de=function(L){ return L[Math.floor(r()*L.length)]; };
  const lettre=function(){ return String.fromCharCode(65+Math.floor(r()*26)); };
  const annee=function(){ const a=6+Math.floor(r()*10); return r()<.45?('2K'+a):r()<.5?String(2000+a):(a<10?'0'+a:String(a)); };
  const sep=function(){ const x=r(); return x<.45?'':x<.72?'_':x<.84?' ':x<.93?'.':'-'; };
  const joueur=function(){ const x=r(); return x<.72?'JOUEUR':x<.84?'JOUEUR'+(1+Math.floor(r()*9)):x<.92?'JOUEUR '+(1+Math.floor(r()*9)):x<.96?'JOUEURR':'JOUEUR'+(10+Math.floor(r()*90)); };
  const nimp=function(){
    const x=r();
    if(x<.26){ const R=de(RANGEES),n=3+Math.floor(r()*5),i=r()<.6?0:Math.floor(r()*Math.max(1,R.length-n+1)); return R.substr(i,n); } /* AZERTY, QSDF, JKLM */
    if(x<.50){ const R=de(RANGEES),n=4+Math.floor(r()*5); let i=Math.floor(r()*R.length),s=''; /* des touches voisines, le pouce qui glisse */
      for(let k=0;k<n;k++){ s+=R.charAt(i); i=Math.max(0,Math.min(R.length-1,i+(r()<.5?-1:1)*(r()<.75?1:2))); } return s; }
    if(x<.62){ const c=lettre(); return c+c+c+c.repeat(Math.floor(r()*5)); }                          /* AAAAAA */
    if(x<.88)return de(POUR_RIEN)+(r()<.12?String(Math.floor(r()*100)):'');                           /* MDR, TEST, PSEUDO */
    if(x<.95)return de(['123','1234','12345','000','111','777','2013','2014','0']);
    return lettre()+(r()<.4?lettre():'');                                                              /* A, XZ */
  };
  const prenomSeul=function(){ const n=de(PRENOMS),x=r();
    if(x<.45)return n; if(x<.58)return n+String(Math.floor(r()*10)); if(x<.74)return n+(r()<.3?' ':'')+de(DEPTS);
    if(x<.88)return n+(r()<.25?' ':'')+(9+Math.floor(r()*7)); /* son âge */ return n+'2K'+(10+Math.floor(r()*6)); };
  const pj=.15-.09*niv,pn=.15-.08*niv,pp=.20,pf=.03,y=r();
  if(y<pj)return joueur();
  if(y<pj+pn)return nimp();
  if(y<pj+pn+pp)return prenomSeul();
  if(y<pj+pn+pp+pf)return de(FAMILLE);
  const etire=function(s){ const c=s.charAt(s.length-1); return s+c+(r()<.4?c:''); };
  const leet=function(s){ return s.replace(/[AEO]/,function(c){ return c==='A'?'4':c==='E'?'3':'0'; }); };
  const nom=r()<.78?de(PRENOMS):de(SURNOMS),x=r(); let p;
  if(x<.20)p=nom+sep()+de(DEPTS);
  else if(x<.34)p=nom+sep()+annee();
  else if(x<.46)p=nom+sep()+de(AUTOS);
  else if(x<.56)p=nom+sep()+de(FINS);
  else if(x<.64)p=etire(nom)+(r()<.4?String(Math.floor(r()*100)):'');
  else if(x<.72)p='XX_'+nom+'_XX';
  else if(x<.82)p=de(MOTS)+(r()<.6?sep()+(r()<.5?de(DEPTS):String(Math.floor(r()*1000))):'');
  else if(x<.90)p=de(AVANT)+(r()<.6?'_':'')+(r()<.5?nom:de(MOTS));
  else if(x<.96)p=de(MOTS)+sep()+nom;
  else p=nom+String(Math.floor(r()*10))+String(Math.floor(r()*10))+String(Math.floor(r()*10));
  if(r()<.07)p=leet(p);
  return p;
}
/* flambe(alea) : 0..1, ce que le pilote a dépensé pour son allure (0 : tout d'origine, 1 : tout changé, et cher). ⚠ Le MÊME calcul que le jeu
   (code/multi/multi-coeur.js : MULTI.u01('habit/z/'+alea), FNV-1a) : changer l'un, c'est changer l'autre. */
function flambe(n){ const s='habit/z/'+(n>>>0); let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0)/4294967296; }
/* identite(alea, pris, classe) : `pris` = les pseudos déjà dans la salle (un objet ou un Set) ; le pseudo rendu n'y est pas. `classe` = celle de la salle
   (n'importe quel nom de classe que le serveur connaît) ; absente : tirée de l'alea. */
function identite(n,pris,classe){
  const r=alea(n>>>0),a=r();
  let s=0,k=0; const tot=POIDS.reduce(function(x,y){ return x+y; },0); for(;k<POIDS.length-1;k++){ s+=POIDS[k]/tot; if(a<s)break; }
  const deja=function(p){ return !!pris&&(typeof pris.has==='function'?pris.has(p):!!pris[p]); };
  let p='';
  for(let i=0;i<40;i++){ p=pseudo(r,a); if(p.length>=1&&p.length<=MAX_PSEUDO&&!deja(p))break; p=''; }
  if(!p)p='JOUEUR'+(10+Math.floor(r()*90));
  /* (13/12/2026, pistes SURVIVANT 14 et 21) son STYLE (prudent, normal, kamikaze, frimeur) et son PING (fibre, wifi ou 4G), tirés après le pseudo :
     le même alea rend toujours le même pilote. Le serveur en fait sa cadence, ses chutes, ses emotes, son lag (serveur.cjs, lancer). */
  /* (13/12 soir) LE STYLE VA AVEC L'ALLURE : le jeu habille chaque bot d'après `flambe` (code/multi/multi-coeur.js, MULTI.habitBot : le même hachage, le même
     texte) — celui qui a tout changé, peinture et ailes chères, est le plus souvent un FRIMEUR (emotes, figures à la chaîne) ; celui qui roule tout d'origine,
     plutôt PRUDENT. Les autres : normal ou kamikaze, au hasard comme avant. */
  const z=flambe(n),st=r();
  const style=(z>.72&&st<.65)?'frimeur':(z<.28&&st<.55)?'prudent':st<.2?'prudent':st<.72?'normal':'kamikaze';
  const pp=r(),ping=Math.round(pp<.7?18+52*r():pp<.95?60+80*r():140+80*r());
  return {pseudo:p,classe:(typeof classe==='string'&&classe)?classe:CLASSES[k],alea:n>>>0,niveau:a,style:style,ping:ping};
}
module.exports={identite:identite,flambe:flambe,CLASSES:CLASSES,rang:function(c){ const i=CLASSES.indexOf(c); return i<0?2:i; }};
if(require.main===module){
  const n=Math.max(1,+process.argv[2]||40),pris=new Set(),L=[],cl=process.argv[3]||null; /* node pseudos.cjs 40 B : 40 pilotes de classe B */
  for(let i=0;i<n;i++){ const x=identite((Math.random()*4294967296)>>>0,pris,cl); pris.add(x.pseudo); L.push(x.classe+' '+x.pseudo); }
  console.log(L.join('   '));
}
