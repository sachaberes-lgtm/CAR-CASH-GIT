/* LA VUE LIBRE (24/12/2026) : v=abscisse:écart:hauteur:cap(°):piqué, … (repère horizontal de la route) ; dit=1 imprime dbgCanyonSonde. */
import fs from 'node:fs';
/* vues libres : v=s:lat:haut:cap(deg):pique,… (repère horizontal de la route) */
export default async function(api,a){const g=a.graine||5;await api.charger({graine:+g,meteo:a.meteo||'matin',q:a.q||'',taille:[844,390,2],attente:2});
 await api.ev("(function(){const c=dbgScene().rdr.domElement;let e=c;while(e&&e!==document.body){const p=e.parentElement;if(!p)break;for(const f of p.children)if(f!==e&&f.tagName!=='SCRIPT'&&f.tagName!=='STYLE'){f.style.setProperty('visibility','hidden','important');for(const h of f.querySelectorAll('*'))h.style.setProperty('visibility','hidden','important');}e=p;}return 1;})()");
 for(const v of a.v.split(',')){const [s,lat,h,cap,pi]=v.split(':').map(Number);
  const js=`(function(){const R=dbgRoute(),i=Math.max(0,Math.min(R.pts.length-1,Math.round(${s}/R.L*(R.pts.length-1)))),p=R.pts[i],t=R.T[i],l=Math.hypot(t.x,t.z)||1,tx=t.x/l,tz=t.z/l,px=p.x-tz*${lat},pz=p.z+tx*${lat},c=${cap}*Math.PI/180,dx=tx*Math.cos(c)-tz*Math.sin(c),dz=tz*Math.cos(c)+tx*Math.sin(c),y=p.y+${h};dbgAudit('vue',{p:[px,y,pz],c:[px+dx*100,y-100*${pi},pz+dz*100],fov:60});return JSON.stringify(typeof dbgCanyonSonde==='function'?dbgCanyonSonde(${s},${lat}):0);})()`;
  await api.ev(js);await api.dort(150);const r=await api.ev(js);await api.dort(150);const q=await api.cdp('Page.captureScreenshot',{format:'jpeg',quality:85});fs.writeFileSync(`${a.out}/${a.tag||'l'}g${g}-${v.replace(/:/g,'_')}.jpg`,Buffer.from(q.data,'base64'));if(a.dit)api.log(v,r);}
 api.log('g'+g,JSON.stringify(api.erreurs.slice(0,2)));}
