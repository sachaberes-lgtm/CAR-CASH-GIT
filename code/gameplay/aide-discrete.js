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
     4. EN L'AIR, POUCE LÂCHÉ — `aideVol`, refait le 12/12 au soir sur le retour de Sacha à l'iPhone (v1669 : « le magnétisme en airtime est trop
        fort, il te ramène trop brutalement […] quand tu essayes de voler, ça te ramène directement au milieu […] ça accompagne le mouvement
        du joueur, ça assiste […] s'il veut aller ailleurs, tu vas pas le forcer »). Elle ne vise PLUS le milieu : au-dessus de la route (70 %
        de sa largeur) elle ne fait RIEN. Elle regarde où la caisse sera dans `VT` s ; seulement si c'est HORS de cette bande, elle courbe
        doucement la trajectoire vers le BORD de la bande (accélération de côté plafonnée à `VOL` m/s², ~5 fois moins que la v1669), en
        fondu (`VTAU` s). Elle attend `VDEC` s après le décollage et `VATT` s après le dernier geste du pouce ; dès que le pouce bouge, elle lâche. Loin sous la route, elle s'efface.
        Mesuré (`outils/banc-aide/vol.mjs`) : au plus 7 % du volant (la v1669 en demandait 40 %), montée de 0,2 par seconde au plus, 0 au-dessus de la route.
     6. SUR LA ROUTE — `aideRoute` (même retour : « un léger magnétisme aussi quand tu roules, pour aider à prendre des virages, mais léger ») :
        quand la caisse SERA dehors dans `RT` s (au-delà de `RB` de la demi-route) et qu'elle s'en va vers le bord, son cap est redressé vers
        le PARALLÈLE à la route (jamais vers le milieu), à `RTE` rad/s au plus. Le pouce braqué vers le bord l'éteint : ce n'est pas un rail,
        on sort quand on veut. ⚠ `RTE` a un SEUIL (mesuré mains libres, même route : 6,75 s sans aide · 7,5 s à 0,08 · 6 s à 0,15 · 27 s à 0,22 ·
        39 s à 0,3) : au-delà de ~0,2 la caisse tient la route toute seule, ce n'est plus « léger ». Livré à 0,18.
     5. LA POSE — `BORD` m de plus de chaque côté (la caisse est ramenée dans la largeur), pose de travers pardonnée de `POSE` ° de plus.
   Et « ROULE OU CRÈVE » est retiré pour tous (boucle-2) : s'arrêter n'explose plus.
   REFUSÉS par Sacha (ne pas les remettre) : le rail au bord (il bloque le saut par le côté), la jauge de vol allongée (6 s), le manche haut/bas
   adouci en vol, les vies, et toute aide qui diffère d'un joueur à l'autre.
   Banc : `outils/banc-aide/aide.mjs` ; `dbgAide()` (les nombres et l'état), `dbgAide({VIR:.5})` (essayer un autre dosage, jusqu'au rechargement). */
const AIDE={VIR:.35,CAP:.7,LACET:.1,BORD:2.5,POSE:15,
  VOL:12,VT:1.2,VB:.7,VD:20,VMAX:.2,VTAU:.45,VDEC:.25,VATT:.35, /* en vol : m/s² de côté au plus · s d'avance · part de la demi-route sans aide · m d'écart pour le plein effet · part du volant au plus · fondu (s) · attente après le décollage · après le pouce */
  RTE:.18,RT:.8,RB:.72,                                     /* sur la route : rad/s au plus · s d'avance · part de la demi-route sans aide */
  l0:null,dl:0,va:0,vt:0,vf:0,ra:0};
function aideCap(dt,drifte,m){if(!drifte&&Math.abs(steer)<.1)psi*=Math.exp(-dt*AIDE.CAP*m);} /* m = spdMult : en autant de MÈTRES qu'à ×1 */
function aideFondu(x){x=x<0?0:x>1?1:x;return x*x*(3-2*x);}
/* SUR LA ROUTE : la caisse qui s'en va vers le bord est redressée vers le parallèle à la route — jamais vers le milieu, jamais contre le pouce. */
function aideRoute(dt,drifte,m){
  AIDE.ra=0;if(drifte||dt<=0)return;
  const g=vA*driveDir<0?-1:1,vl=vL*driveDir*SPD*m,p=lat+vl*AIDE.RT,ex=Math.abs(p)-ROAD_HALF*AIDE.RB;
  if(ex<=0)return;const c=p>0?1:-1;
  if(vl*c<=0||psi*c*g<=0)return;                                   /* elle ne s'en va pas : rien à redresser */
  const libre=1-THREE.MathUtils.clamp(steer*c*g/.25,0,1);          /* le pouce braqué vers le bord : le joueur veut sortir */
  const d=Math.min(Math.abs(psi),AIDE.RTE*Math.min(1,ex/(ROAD_HALF*.4))*libre*dt*m);
  psi-=c*g*d;AIDE.ra=d/dt;
}
/* EN VOL : la trajectoire qui va quitter le dessus de la route est courbée doucement vers le bord de la bande — voir l'en-tête (4). */
function aideVol(t,dt){
  if(fallT<AIDE.vf||!curNear){AIDE.l0=null;AIDE.dl=0;AIDE.va=0;AIDE.vt=9;}AIDE.vf=fallT;   /* un vol neuf (ou plus de route au radar) : tout repart de zéro */
  if(!curNear||dt<=0)return t;
  const brut=AIDE.l0==null?0:THREE.MathUtils.clamp((curLatOff-AIDE.l0)/dt,-80,80);AIDE.l0=curLatOff;
  AIDE.dl+=(brut-AIDE.dl)*(1-Math.exp(-dt*6));                     /* la vitesse de côté, lissée (le radar change de dalle par à-coups) */
  if(Math.abs(t)>.12){AIDE.vt=0;AIDE.va*=Math.exp(-dt*12);}else AIDE.vt+=dt; /* le pouce bouge : l'aide lâche tout de suite */
  const p=curLatOff+AIDE.dl*AIDE.VT,ex=Math.abs(p)-ROAD_HALF*AIDE.VB;let veut=0;
  if(ex>0&&AIDE.VOL>0){const v=Math.max(20,fallVel.length()),bi=tryLand._bi,
      sg=bi>=0&&Nn[bi]&&FLY_U.dot(Nn[bi])<0?-1:1;                  /* sous la dalle, à l'envers : le volant est inversé par rapport à la route */
    veut=-(p>0?1:-1)*sg*Math.min(AIDE.VMAX,AIDE.VOL*Math.min(1,ex/AIDE.VD)/(v*lacetVol(v)))
      *aideFondu((fallT-AIDE.VDEC)/.6)*aideFondu((AIDE.vt-AIDE.VATT)/.7)*aideFondu((curHOff+45)/30);} /* loin sous la route (15 à 45 m) elle s'efface : plus rien à rattraper */
  AIDE.va+=(veut-AIDE.va)*(1-Math.exp(-dt/AIDE.VTAU));
  return THREE.MathUtils.clamp(t+AIDE.va*(1-Math.min(1,Math.abs(t)/.3)),-1,1);
}
window.dbgAide=function(o){
  if(o&&typeof o==='object')for(const n9 of ['VIR','CAP','LACET','BORD','POSE','VOL','VT','VB','VD','VMAX','VTAU','VDEC','VATT','RTE','RT','RB'])if(o[n9]!=null&&isFinite(+o[n9]))AIDE[n9]=+o[n9];
  return {VIR:AIDE.VIR,CAP:AIDE.CAP,LACET:AIDE.LACET,VOL:AIDE.VOL,RTE:AIDE.RTE,BORD:AIDE.BORD,POSE:AIDE.POSE,
    volAide:+AIDE.va.toFixed(3),volPouce:+steer.toFixed(3),latVol:+curLatOff.toFixed(1),hVol:+curHOff.toFixed(1),vCote:+AIDE.dl.toFixed(1),vVol:+fallVel.length().toFixed(1),tVol:+fallT.toFixed(2),routeAide:+AIDE.ra.toFixed(3),airMax:+airMax().toFixed(2),t:+(RUNX.t||0).toFixed(1),
    etat:mode,gameOver:!!gameOver,kmh:Math.round(Math.abs(vA)*3.6*SPD),lat:+lat.toFixed(2),psi:+psi.toFixed(3),demiRoute:+ROAD_HALF.toFixed(1)};};
