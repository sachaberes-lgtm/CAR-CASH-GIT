/* LE TOUR GÉNÉRAL (24/12/2026, passe de sortie) : chaque carte à chacun de ses temps, la caméra du joueur, une photo tous les 1/n de route, du départ à l'arrivée ; les erreurs de page et la carte réellement tirée.
   node outils/banc-routes/canyon-final/pilote.mjs outils/banc-maps/tour-general.mjs cartes=nuages:matin,grotte:magma graine=1 n=6 format=portrait|ordi out=<dossier> */
import fs from 'node:fs';
export default async function(api,a){const out=a.out;fs.mkdirSync(out,{recursive:true});const F=a.format==='ordi'?[1280,720,1]:a.format==='paysage'?[844,390,1]:[390,844,1],N=+(a.n||6);
 for(const cm of String(a.cartes||'nuages:matin').split(',')){const [c,m,g]=cm.split(':');const t0=Date.now();
  try{await api.charger({carte:c,meteo:m||'matin',graine:+(g||a.graine||1),q:a.q||'',taille:F,attente:1,tel:a.format==='ordi'?0:1});
   const R=await api.ev("(function(){var r=dbgRoute();return {L:r.L,n:r.niveau&&(r.niveau.carte||r.niveau.id||r.niveau.nom),m:r.niveau&&r.niveau.meteo};})()");
   await api.ev("(function(){try{if(dbgState().paused)dbgCanyon('reprendre');}catch(e){}dbgImmortel(true);})()");
   for(let k=0;k<N;k++){const s=Math.round(300+(R.L-450)*k/Math.max(1,N-1));await api.ev(`dbgJadeAller(${s})`);await api.dort(+(a.dt||700));const r=await api.cdp('Page.captureScreenshot',{format:'jpeg',quality:82});
    fs.writeFileSync(`${out}/${c}-${m}-g${g||a.graine||1}-${k}.jpg`,Buffer.from(r.data,'base64'));}
   api.log(c,m,'tirée',JSON.stringify(R),Math.round((Date.now()-t0)/1000)+' s','erreurs',JSON.stringify(api.erreurs.slice(0,3)));
  }catch(e){api.log(c,m,'ÉCHEC',String(e&&e.message||e).slice(0,200),JSON.stringify(api.erreurs.slice(0,3)));}}}
