/* ===== LES TEXTES SANS ANGLAIS (24/12/2026) =====
   Sans Chrome : lit les morceaux de code/, rassemble le dictionnaire (I18N={…}, Object.assign(I18N,{…}) et le dictionnaire du SURVIVANT), puis cherche chaque texte
   passé à TR('…') qui n'y est pas : en anglais il resterait en français, sans erreur (repli silencieux de TR).
     node outils/banc-ecrans/traductions.cjs            la liste ; code de sortie 1 s'il en reste */
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.join(__dirname,'..','..','code');
const F=fs.readFileSync(path.join(R,'ORDRE.txt'),'utf8').split('\n').map(l=>l.trim().split(/\s+/)[0]).filter(l=>/\.(js|html)$/.test(l)&&fs.existsSync(path.join(R,l)));
const S={};for(const f of F)S[f]=fs.readFileSync(path.join(R,f),'utf8');
S['figures.js']=fs.readFileSync(path.join(R,'..','VERSION PRINCIPALE','figures.js'),'utf8');
/* le littéral d'objet qui commence en i (accolades équilibrées, chaînes et commentaires sautés) */
function objet(s,i){let n=0,q=null;for(let k=i;k<s.length;k++){const c=s[k];if(q){if(c==='\\'){k++;continue;}if(c===q)q=null;continue;}
  if(c==='/'&&s[k+1]==='*'){k=s.indexOf('*/',k)+1;continue;}if(c==='/'&&s[k+1]==='/'){k=s.indexOf('\n',k);continue;}
  if(c==='"'||c==="'"||c==='`'){q=c;continue;}if(c==='{')n++;else if(c==='}'&&--n===0)return s.slice(i,k+1);}return null;}
const I={},M={};let rates=[];
for(const f in S)for(const m of S[f].matchAll(/(?:I18N\s*=\s*|assign\(\s*I18N\s*,\s*)\{/g)){const o=objet(S[f],m.index+m[0].length-1);if(!o)continue;try{Object.assign(I,vm.runInNewContext('('+o+')',{}));}catch(e){rates.push(f+' '+e.message);}}
if(S['multi/multi-langue.js'])for(const m of S['multi/multi-langue.js'].matchAll(/=\s*\{/g)){const o=objet(S['multi/multi-langue.js'],m.index+m[0].length-1);if(!o||o.length<400)continue;try{const v=vm.runInNewContext('('+o+')',{});for(const k in v)if(typeof v[k]==='string')M[k]=v[k];}catch(e){}}
/* d'autres façons d'ajouter au dictionnaire (for … of Object.entries({…}), un module à part) : « le texte » suivi d'un « : '…' » quelque part suffit */
const TOUT=Object.values(S).join('\n'),paire=t=>['"',"'"].some(q=>{const k=q+t.replace(/\\/g,'\\\\').split(q).join('\\'+q)+q;for(let i=TOUT.indexOf(k);i>=0;i=TOUT.indexOf(k,i+1))if(/^\s*:\s*['"]/.test(TOUT.slice(i+k.length,i+k.length+6)))return true;return false;});
const pareil=/^[\s\d·×+%°.,:—\-/()A-Z]{0,3}$/,vus=new Map();
const lit=s=>{try{return vm.runInNewContext(s,{});}catch(e){return null;}};
for(const f in S)for(const m of S[f].matchAll(/\bTR\(\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")/g)){const t=lit(m[1]);if(t==null||I[t]!==undefined||pareil.test(t))continue;
  const c=/^(.*?\S)(\s*[×+][\s\d.,×+%°]*)$/.exec(t);if(c&&I[c[1]]!==undefined)continue;if(!vus.has(t))vus.set(t,f+':'+(S[f].slice(0,m.index).split('\n').length));}
/* les libellés des écrans posés dans le HTML : data-fr, aria-label */
for(const f of F.filter(f=>/html$/.test(f)))for(const m of S[f].matchAll(/(?:data-fr|aria-label)="([^"]+)"/g)){const t=m[1].replace(/&amp;/g,'&').replace(/&#39;/g,"'");if(I[t]===undefined&&M[t]===undefined&&!pareil.test(t)&&!vus.has(t))vus.set(t,f+':'+(S[f].slice(0,m.index).split('\n').length));}
console.log(Object.keys(I).length+' textes au dictionnaire, '+Object.keys(M).length+' au SURVIVANT'+(rates.length?' ; illisibles : '+rates.join(' ; '):''));
const MEMES=new Set(['SOLO','GARAGE','MISSIONS','MENU','AUDIO','PAUSE','NITRO','AURA','TURBO','OK','CASH','RECORD','TOTAL','COMBO','SURVIVANT','SHIMMY','SALTO','RODEO','LUXEMBOURG','FRANCE']);
let n=0;for(const [t,ou] of vus)if(!MEMES.has(t)&&!paire(t)){n++;console.log('  '+ou+'  « '+t+' »');}
console.log(n+' texte(s) sans anglais');process.exit(n?1:0);
