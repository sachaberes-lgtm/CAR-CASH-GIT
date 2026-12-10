/* ===== LE CHARGEUR DE BOTS DU SERVEUR (2026-12-10, Sacha : « un chargeur simple, facile à remplacer plus tard ») =====
   Le serveur ne connaît les bots que par cette porte :
     plan({graine,carte,nBots})  → {graine,carte} : la route de la course (plus tard : une route pour laquelle des traces existent) ;
     pilote({graine,carte,index}) → {source, etat(tMs)} : etat rend {e:[piste,dist,x,y,z,qx,qy,qz,qw,v,vol]} ou {mort:'cause'}.
   JALON 1 : un pilote FACTICE (tout droit, meurt à une heure tirée de la graine) pour que la salle et le classement se testent de bout en bout.
   JALON 4 : les traces enregistrées (bots/*.json, fabriquées depuis ml/paquet/) prennent sa place, sans toucher au serveur. */
'use strict';

function alea(graine){
  let a=graine>>>0;
  return function(){ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; };
}
const r2=function(x){ return Math.round(x*100)/100; };

function plan(o){ return {graine:o.graine,carte:o.carte||null}; }

function pilote(o){
  const r=alea(((o.graine>>>0)^Math.imul((o.index|0)+1,2654435761))>>>0);
  const v=24+10*r(),mortA=20000+70000*r(),phase=6.283*r();
  return {source:'factice',etat:function(t){
    if(t>=mortA)return {mort:'chute'};
    const s=v*t/1000;
    return {e:[0,r2(s),r2(1.5*Math.sin(t/900+phase)),0,r2(-s),0,0,0,1,r2(v),0]};
  }};
}

module.exports={plan:plan,pilote:pilote};
