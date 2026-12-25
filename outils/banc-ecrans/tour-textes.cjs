/* D'autres groupes pour tour.cjs (25/12/2026) : les écrans dont le TEXTE change et que le tour ne montrait qu'une fois.
     node outils/banc-ecrans/tour.cjs --plan outils/banc-ecrans/tour-textes.cjs --out <dossier> --formats 320x568 --langs en [--groupes ecole2,noms]
   ecole2 : les six leçons (la carte-titre puis le geste), un bravo, le permis.
   noms : TOUS les noms de voiture, dans la langue du tour, mesurés un par un au garage et dans la fenêtre d'achat ; la liste de ceux qui débordent s'écrit sur la sortie
   (la fenêtre d'achat n'ouvre en vrai que les voitures en euros : `eur:` dans voitures/deblocage.js). */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..','..','code');
function noms(lg){const s=fs.readFileSync(path.join(R,'voitures/cars.js'),'utf8'),L=[...s.matchAll(/\bname:\s*(['"])((?:\\.|(?!\1).)*)\1/g)].map(m=>m[2].replace(/\\(.)/g,'$1')).filter(n=>n);
  if(lg==='fr')return [...new Set(L)];
  let tout='';(function v(d){for(const f of fs.readdirSync(d,{withFileTypes:true}))f.isDirectory()?v(path.join(d,f.name)):/\.js$/.test(f.name)&&(tout+=fs.readFileSync(path.join(d,f.name),'utf8')+'\n');})(R);
  return [...new Set(L.map(n=>{for(const q of ['"',"'"]){const k=q+n.split(q).join('\\'+q)+q,re=/^\s*:\s*(['"])((?:\\.|(?!\1).)*)\1/;for(let i=tout.indexOf(k);i>=0;i=tout.indexOf(k,i+1)){const m=re.exec(tout.slice(i+k.length,i+k.length+90));if(m)return m[2].replace(/\\(.)/g,'$1');}}return n;}))];}
module.exports={
  async ecole2(b){const {js,prend}=b;
    await b.charge(null,'&lecon=non');await js("dbgBienvenue('raz')",300);await js("dbgJouer()",500);await b.dort(6000);await prend('75-ecole-titre');
    for(let i=0;i<6;i++){await js("dbgTuto("+i+")",1000);await prend('e'+i+'a-ecole-titre');await b.dort(1900);await prend('e'+i+'b-ecole-geste');}
    await js("dbgTuto(0)",900);await js("dbgTuto('figure')",700);await prend('e6-ecole-bravo');
    await js("dbgTuto(0)",300);await js("dbgTuto('permis')",2600);await prend('79-permis');},
  async noms(b){const {js,tap,prend}=b,L=noms(b.lg),dit=(ou,x)=>console.log(b.cle,'noms',ou,':',x.length?x.length+' débordent':'0 déborde sur '+L.length,x.slice(0,14).join(' | '));
    await tap('#mHome [data-m="garage"]',3200);
    dit('garage',JSON.parse(await b.ev('(function(){const e=document.getElementById("gName"),v=document.getElementById("gLvl"),t0=e.textContent,o=[];for(const n of '+JSON.stringify(L)+'){e.style.setProperty("--nL",Math.max(8,n.length));e.textContent=n;const r=document.createRange();r.selectNodeContents(e);const q=[...r.getClientRects()],d=Math.max(...q.map(x=>x.right)),l=v&&v.getClientRects().length?v.getBoundingClientRect():null;if(q.length>1||d>innerWidth-4||(l&&(l.right>innerWidth-2||(l.left<d-1&&l.top<q[0].bottom&&l.bottom>q[0].top))))o.push(n+" ("+q.length+" lignes, finit à "+Math.round(d)+(l?", rang à "+Math.round(l.right):"")+")");}e.textContent=t0;e.style.setProperty("--nL",Math.max(8,t0.length));return JSON.stringify(o)})()')));
    await js("__mGo('home')",900);await js("__mGo('shop')",1500);await js("var o=document.querySelector('#mShop [data-m=shopSoon][data-car]');o&&o.click()",1700);
    dit('fenêtre d\'achat',JSON.parse(await b.ev('(function(){const e=document.querySelector("#spNom");if(!e)return "[\\"pas de fenêtre\\"]";const t0=e.textContent,o=[];for(const n of '+JSON.stringify(L)+'){e.textContent=n;const p=e.parentElement.getBoundingClientRect(),r=document.createRange();r.selectNodeContents(e);const q=[...r.getClientRects()];if(q.some(x=>x.right>p.right-6)||q.length>2)o.push(n+" ("+q.length+" lignes)");}e.textContent=t0;return JSON.stringify(o)})()')));},
};
