/* ===== DEUX TERMES AJOUTES A LA NOTE (13/12/2026, Sacha : « ne reecris pas le systeme de recompense ;
   garde la note existante et ajoute-lui le flow et l'argent ») =====
   La note d'avant reste le nombre qui decide. Ce module ne calcule qu'un bonus, toujours >= 0, toujours plafonne.
   Pas de flow ni d'argent sur la course : le bonus vaut 0, et la note d'avant est inchangee au chiffre pres.
   flow : le niveau de la jauge (FLOW.lv, 0 a flowPlein ; 4 = frenesie). argentMin : l'argent gagne par minute.
   Le plafond est petit devant la note de survie : un pilote qui meurt beaucoup plus ne se rattrape pas en ramassant. */
'use strict';
const nombre=x=>typeof x==='number'&&x===x&&isFinite(x);
function bonusDe(flow,argentMin,R){
  if(!R)return 0;
  const aDu=nombre(flow)||nombre(argentMin);if(!aDu)return 0;
  const fp=R.flowPlein==null?4:R.flowPlein,ap=R.argentPlein==null?20000:R.argentPlein;
  const f=nombre(flow)&&fp>0?Math.max(0,Math.min(1,flow/fp)):0;
  const a=nombre(argentMin)&&ap>0?Math.max(0,Math.min(1,argentMin/ap)):0;
  const wF=nombre(R.poidsFlow)?R.poidsFlow:0,wA=nombre(R.poidsArgent)?R.poidsArgent:0;
  const brut=wF*f+wA*a,plafond=nombre(R.plafond)?R.plafond:wF+wA;
  return Math.min(Math.max(0,plafond),Math.max(0,brut));
}
module.exports={bonusDe};
