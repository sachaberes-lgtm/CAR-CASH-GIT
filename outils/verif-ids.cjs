/* ===== DEUX ÉLÉMENTS, DEUX NOMS (24/12/2026) =====
   La plaque « CONNEXION PERDUE » du Survivant se fabriquait sous le nom `muSolo`, déjà pris par le BOUTON SOLO de la page : getElementById rendait le bouton, son texte était effacé et il
   disparaissait — plus de partie solo jusqu'au rechargement de l'app. Ce contrôle compare les noms donnés par script (`x.id='…'`, `id="…"` dans un texte HTML fabriqué) à ceux de la page.
   Un script qui REFAIT un élément de la page après l'avoir retiré est permis : la liste PERMIS dit pourquoi.   node outils/verif-ids.cjs */
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..','code');
const PERMIS={splash:'dbgIntro.voir (banc) rend son nom au voile d\'entrée',muSpectNouv:'fabriqué seulement s\'il manque dans la page'};
const page=new Map(),pris=[];
(function lis(d){for(const f of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,f.name);if(f.isDirectory()){lis(p);continue;}const r=path.relative(R,p),t=fs.readFileSync(p,'utf8');
  if(r.startsWith('page'+path.sep)){for(const m of t.replace(/<!--[\s\S]*?-->/g,'').matchAll(/\sid="([\w-]+)"/g)){if(page.has(m[1]))pris.push([m[1],r,'deux fois dans la page ('+page.get(m[1])+')']);else page.set(m[1],r);}}
  else if(/\.js$/.test(f.name))for(const m of t.matchAll(/\.id\s*=\s*(['"])([\w-]+)\1(?!\s*\+)/g))pris.push([m[2],r+':'+t.slice(0,m.index).split('\n').length,'script']);}})(R);
const mal=pris.filter(x=>x[2]!=='script'||(page.has(x[0])&&!PERMIS[x[0]]));
for(const m of mal)console.log('✗ #'+m[0]+' · '+m[1]+' · '+(m[2]==='script'?'déjà dans '+page.get(m[0]):m[2]));
console.log(mal.length?'NOMS EN DOUBLE : '+mal.length:'NOMS OK — '+page.size+' éléments de la page, '+pris.length+' fabriqués, aucun nom pris deux fois');process.exit(mal.length?1:0);
