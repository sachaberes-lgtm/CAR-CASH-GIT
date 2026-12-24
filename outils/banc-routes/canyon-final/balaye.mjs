/* LE BALAYAGE DU CANYON (24/12/2026, Sacha : « il y a toujours plusieurs bugs dans la map canyon […] sur la génération des parois ») : l'œil du joueur, tout le long
   de la route, pour VOIR les parois au lieu de tester seulement le couloir de conduite.
   node outils/banc-routes/canyon-final/pilote.mjs outils/banc-routes/canyon-final/balaye.mjs graines=3,7 [meteo=matin] [pas=160] [de=60] [a=99999] [q=sans=…] [cotes=1] [dpr=1] out=dossier
   cotes=1 : deux photos de plus par arrêt, tournées de 55° vers la paroi de gauche et celle de droite. Une planche par graine se colle avec outils/planche-photos.py. */
import fs from 'node:fs';
export default async function(api,a){
  const out=a.out||'.',pas=+(a.pas||160);
  for(const g of String(a.graines||3).split(','))for(const meteo of (a.meteo||'matin').split(',')){
    await api.charger({graine:+g,meteo,q:a.q||'',taille:[844,390,+(a.dpr||1)],attente:2});
    const L=await api.ev('Math.round(dbgRoute().L)'),fin=Math.min(L-40,+(a.a||1e9));let n=0;
    await api.ev("(function(){const c=dbgScene().rdr.domElement;let e=c;while(e&&e!==document.body){const p=e.parentElement;if(!p)break;for(const f of p.children)if(f!==e&&f.tagName!=='SCRIPT'&&f.tagName!=='STYLE')f.style.setProperty('visibility','hidden','important');e=p;}return 1;})()");
    const prise=async f=>{const r=await api.cdp('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(f,Buffer.from(r.data,'base64'));n++;};
    for(let s=+(a.de||60);s<fin;s+=pas){const base=`${out}/g${g}-${meteo}-${String(s).padStart(5,'0')}`;
      await api.ev(`dbgCanyonVoute('vueS',${s})`);await api.dort(160);await api.ev(`dbgCanyonVoute('vueS',${s})`);await api.dort(120);await prise(base+'.jpg');
      if(a.cotes)for(const c of [-55,55]){await api.ev(`dbgCanyonVoute('vueS',${s},${c})`);await api.dort(120);await prise(base+(c<0?'-g':'-d')+'.jpg');}}
    api.log('graine',g,meteo,'L',L,n,'photos',JSON.stringify(api.erreurs.slice(0,3)));}
}
