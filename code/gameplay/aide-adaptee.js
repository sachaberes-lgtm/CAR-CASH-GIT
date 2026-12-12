/* ===== L'AIDE DISCRÈTE (2026-12-12, session GAMEPLAY ENFANTS — Sacha : « le jeu est trop difficile à jouer pour les enfants […] ils n'arrivent
   pas à le jouer […] sur mobile surtout […] plein de petites techniques pour améliorer le gameplay sans changer des trucs genre la génération
   de la route » ; puis, idée par idée : « virage suivi, c'est bien · cap qui revient, c'est bien · volant plus doux, léger · rail invisible, c'est
   pas bien, ça bloque quand tu veux sauter · roule ou crève, ok tu enlèves · vol plus long, non, on laisse 6 secondes · retour vers la route en
   vol, c'est bien · manche moins sensible en vol, non · pose plus large, pose de travers pardonnée, oui · une ou deux vies en plus, non · il
   faut que tous ces trucs soient très discrets et que ça nuise pas le gameplay d'un mec fort ; faut qu'ils aident vraiment, mais discrètement ») =====
   PAS DE MODE, PAS DE QUESTION, PAS DE RÉGLAGE, RIEN À L'ÉCRAN. Un NIVEAU D'AIDE `k` de 0 à 1, gardé dans la sauvegarde (`SAVE.d.aide`), que le jeu
   règle SEUL à chaque fin de partie :
     · une partie de moins de 20 s : +0,5 · de moins de 40 s : +0,3 · et +0,2 de plus si c'est la 2e partie courte d'affilée ;
     · une partie de plus de 100 s : −0,35 · de plus de 200 s : −0,6.
   Un enfant qui tombe deux fois en 30 s a toute l'aide à sa 3e partie ; un joueur fort qui tient ses parties reste à 0 (ou y revient en deux
   parties) : pour lui CHAQUE ligne ci-dessous rend la valeur d'avant, au bit près (×1, +0) — ne jamais laisser une aide fuir hors de `aideK()`.
   Une sauvegarde NEUVE part à 0,5, une sauvegarde qui a déjà roulé part à 0.
   CE QUE k RÈGLE (six lignes du moteur, rien d'autre) :
     1. VIRAGES — la caisse suit 80 % × k de chaque virage de la route (`aideVir`, dans les deux `psi-=…` de la conduite).
     2. CAP — pouce lâché, le nez revient dans l'axe de la route (`aideCap`, 1,6/s × k).
     3. VOLANT UN PEU PLUS DOUX — le plein pouce braque 15 % × k de moins (`aideLacet`).
     4. PLUS DE « ROULE OU CRÈVE » dès que k > 0 : s'arrêter n'explose plus.
     5. EN L'AIR, POUCE LÂCHÉ — la caisse revient d'elle-même au-dessus de la route (`aideVol`, le pilote du banc dosé par k). Le pouce garde la main.
     6. LA POSE — 5 m × k de plus de chaque côté (`aideBord`, la caisse est ramenée dans la largeur), pose de travers pardonnée de 30° × k de plus.
   REFUSÉS par Sacha (ne pas les remettre) : le rail au bord (il bloque le saut par le côté), la jauge de vol allongée (6 s pour tous), le manche
   haut/bas adouci en vol, les vies. Le bord lâche donc dans le vide comme avant, à tout niveau d'aide.
   JAMAIS à l'auto-école, au bac à sable, au parc, en balade ni en Survivant. Banc : `outils/banc-aide/aide.mjs` ; `dbgAide()` (l'état),
   `dbgAide({k:.8})` (pose le niveau), `dbgAide('mort')` (provoque une chute). */
const AIDE={k:0,serie:0,juge:false,l0:null,
  NEUF:.5,       /* le niveau d'une sauvegarde neuve (le même nombre est écrit en dur dans sauvegarde.js, lue avant ce morceau) */
  VIR:.8,CAP:1.6,LACET:.15, /* au sol : part du virage suivie · retour du cap (1/s) · braquage retiré au plein pouce */
  VOL:.9,        /* en l'air : le poids du retour vers la route, pouce lâché */
  BORD:5,POSE:30, /* la pose : m de plus de chaque côté · ° de plus */
  ECLAIR:20,COURT:40,LONG:100,LONG2:200}; /* s de partie : les seuils du réglage automatique */
function aideNiveau(){return THREE.MathUtils.clamp(+(SAVE.d&&SAVE.d.aide)||0,0,1);} /* ce que la PROCHAINE partie recevra */
function aideK(){return AIDE.k>0&&!(PARK.on||TUTO.on||SANDBOX||BALADE||SURV.on)?AIDE.k:0;} /* le niveau de CETTE partie — 0 = le jeu d'avant, au bit près */
function aideVir(){return AIDE.VIR*aideK();}
function aideLacet(){return 1-AIDE.LACET*aideK();}
function aideBord(){return AIDE.BORD*aideK();}
function aideDepart(){AIDE.k=aideNiveau();AIDE.juge=false;AIDE.l0=null;} /* start() ET resetGame() : la partie neuve prend le niveau de la sauvegarde */
function aideCap(dt,drifte,m){const k=aideK();if(k>0&&!drifte&&Math.abs(steer)<.1)psi*=Math.exp(-dt*AIDE.CAP*k*m);} /* m = spdMult : en autant de MÈTRES qu'à ×1 */
/* EN VOL, POUCE LÂCHÉ : le volant revient vers l'axe de la route survolée (l'écart latéral du radar de tryLand et sa dérive — le calcul du pilote de
   mesure `dbgAutoVol`), dosé par k. Le pouce garde la main : à mi-course il ne reste rien de l'aide. Au-dessus du milieu de la route : rien. */
function aideVol(t,dt){
  const k=aideK();if(k<=0||!curNear){AIDE.l0=null;return t;}
  const dl=AIDE.l0==null?0:THREE.MathUtils.clamp((curLatOff-AIDE.l0)/Math.max(dt,1e-3),-60,60);AIDE.l0=curLatOff;
  if(Math.abs(curLatOff)<ROAD_HALF*.35&&Math.abs(dl)<6)return t;
  const a=THREE.MathUtils.clamp((-curLatOff*1.2-dl)/Math.max(20,fallVel.length())*4,-1,1),libre=1-Math.min(1,Math.abs(t)/.5);
  return THREE.MathUtils.clamp(t+a*k*AIDE.VOL*libre,-1,1);
}
/* LE RÉGLAGE AUTOMATIQUE : à la PREMIÈRE vraie fin de la partie (endGame après une explosion — ni QUITTER, ni la reprise de la seconde chance). */
function aideFin(){
  if(AIDE.juge||mode!=='boom'||!started)return;AIDE.juge=true;
  if(PARK.on||SURV.on||BALADE||SANDBOX||TUTO.on)return;
  const t=RUNX.t||0,k0=aideNiveau();let k=k0;
  if(t<AIDE.COURT){AIDE.serie++;k+=(t<AIDE.ECLAIR?.5:.3)+(AIDE.serie>1?.2:0);}
  else{AIDE.serie=0;if(t>AIDE.LONG)k-=t>AIDE.LONG2?.6:.35;}
  k=Math.round(THREE.MathUtils.clamp(k,0,1)*100)/100;
  if(k!==k0){SAVE.d.aide=k;SAVE.mark();}
}
window.dbgAide=function(o){
  if(o==='mort'){if(started&&!gameOver&&mode!=='boom')explode('vide');}
  else if(o&&typeof o==='object'&&o.k!=null){SAVE.d.aide=THREE.MathUtils.clamp(+o.k||0,0,1);SAVE.mark();AIDE.k=aideNiveau();}
  return {sauve:+(SAVE.d.aide||0),k:AIDE.k,kJeu:aideK(),serie:AIDE.serie,airMax:+airMax().toFixed(2),t:+(RUNX.t||0).toFixed(1),
    etat:mode,gameOver:!!gameOver,lat:+lat.toFixed(2),psi:+psi.toFixed(3),demiRoute:+ROAD_HALF.toFixed(1)};};
