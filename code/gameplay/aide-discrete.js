/* ===== L'AIDE DISCRÈTE (2026-12-12, session GAMEPLAY ENFANTS — Sacha : « le jeu est trop difficile à jouer pour les enfants […] ils n'arrivent
   pas à le jouer […] sur mobile surtout […] plein de petites techniques pour améliorer le gameplay sans changer des trucs genre la génération
   de la route » ; puis, idée par idée : « virage suivi, c'est bien · cap qui revient, c'est bien · volant plus doux, léger · rail invisible, c'est
   pas bien, ça bloque quand tu veux sauter · roule ou crève, ok tu enlèves · vol plus long, non, on laisse 6 secondes · retour vers la route en
   vol, c'est bien · manche moins sensible en vol, non · pose plus large, pose de travers pardonnée, oui · une ou deux vies en plus, non · il
   faut que tous ces trucs soient très discrets et que ça nuise pas le gameplay d'un mec fort ; faut qu'ils aident vraiment, mais discrètement » ;
   puis, devant la 1re version (un niveau d'aide par joueur, v1668) : « non, tout le monde doit avoir les mêmes aides ») =====
   LES MÊMES AIDES POUR TOUT LE MONDE, TOUT LE TEMPS : cinq nombres fixes, aucun niveau par joueur, rien dans la sauvegarde, rien à l'écran.
     1. VIRAGES — la caisse suit `VIR` de chaque virage de la route (dans les deux `psi-=…` de la conduite). Le reste est au pouce : lâchée dans
        un virage, elle sort toujours (ce n'est pas l'« aimant » de la conduite v2, qui en suivait 78 % et se recentrait).
     2. CAP — pouce lâché, le nez revient doucement dans l'axe de la route (`aideCap`, `CAP` par seconde).
     3. VOLANT UN PEU PLUS DOUX — le plein pouce braque `LACET` de moins.
     4. EN L'AIR, POUCE LÂCHÉ — la caisse revient d'elle-même vers la route survolée (`aideVol`, le calcul du pilote du banc, au poids `VOL`).
        Le pouce garde la main : à mi-course il ne reste rien de l'aide.
     5. LA POSE — `BORD` m de plus de chaque côté (la caisse est ramenée dans la largeur), pose de travers pardonnée de `POSE` ° de plus.
   Et « ROULE OU CRÈVE » est retiré pour tous (boucle-2) : s'arrêter n'explose plus.
   REFUSÉS par Sacha (ne pas les remettre) : le rail au bord (il bloque le saut par le côté), la jauge de vol allongée (6 s), le manche haut/bas
   adouci en vol, les vies, et toute aide qui diffère d'un joueur à l'autre.
   Banc : `outils/banc-aide/aide.mjs` ; `dbgAide()` (les nombres et l'état), `dbgAide({VIR:.5})` (essayer un autre dosage, jusqu'au rechargement). */
const AIDE={VIR:.35,CAP:.7,LACET:.1,VOL:.4,BORD:2.5,POSE:15,l0:null};
function aideCap(dt,drifte,m){if(!drifte&&Math.abs(steer)<.1)psi*=Math.exp(-dt*AIDE.CAP*m);} /* m = spdMult : en autant de MÈTRES qu'à ×1 */
/* EN VOL, POUCE LÂCHÉ : le volant revient vers l'axe de la route survolée (l'écart latéral du radar de tryLand et sa dérive — le calcul du pilote de
   mesure `dbgAutoVol`). Au-dessus du milieu de la route : rien. */
function aideVol(t,dt){
  if(!curNear){AIDE.l0=null;return t;}
  const dl=AIDE.l0==null?0:THREE.MathUtils.clamp((curLatOff-AIDE.l0)/Math.max(dt,1e-3),-60,60);AIDE.l0=curLatOff;
  if(Math.abs(curLatOff)<ROAD_HALF*.35&&Math.abs(dl)<6)return t;
  const a=THREE.MathUtils.clamp((-curLatOff*1.2-dl)/Math.max(20,fallVel.length())*4,-1,1),libre=1-Math.min(1,Math.abs(t)/.5);
  return THREE.MathUtils.clamp(t+a*AIDE.VOL*libre,-1,1);
}
window.dbgAide=function(o){
  if(o&&typeof o==='object')for(const n9 of ['VIR','CAP','LACET','VOL','BORD','POSE'])if(o[n9]!=null&&isFinite(+o[n9]))AIDE[n9]=+o[n9];
  return {VIR:AIDE.VIR,CAP:AIDE.CAP,LACET:AIDE.LACET,VOL:AIDE.VOL,BORD:AIDE.BORD,POSE:AIDE.POSE,airMax:+airMax().toFixed(2),t:+(RUNX.t||0).toFixed(1),
    etat:mode,gameOver:!!gameOver,kmh:Math.round(Math.abs(vA)*3.6*SPD),lat:+lat.toFixed(2),psi:+psi.toFixed(3),demiRoute:+ROAD_HALF.toFixed(1)};};
