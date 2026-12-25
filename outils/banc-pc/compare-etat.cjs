/* DEUX VERSIONS DU JEU DESSINENT-ELLES LA MÊME IMAGE ? (24/12/2026, la détection de l'ordinateur : « un PC qui tient 60 images/s reste au maximum au pixel près »)
   Compare l'`etat` relevé en fin de course par lent.cjs (toile, ombres, passes, programmes, régime, cran…) entre deux lots d'un même résultat.
     node outils/banc-pc/compare-etat.cjs <tag>          (les lots « @commit … » contre les lots de même adresse sans commit)
   Une ligne par réglage différent ; `permis` à changer sans changer l'image : poste.k0, poste.mpx0 (la version d'avant ne les a pas). */
const fs=require('fs'),path=require('path'),os=require('os');const R=JSON.parse(fs.readFileSync(path.join(os.tmpdir(),'cc-banc-pc','resultats',process.argv[2]+'.json'),'utf8'));
const plat=(o,p,v)=>{if(o&&typeof o==='object'&&!Array.isArray(o))for(const k in o)plat(o[k],p?p+'.'+k:k,v);else v[p]=JSON.stringify(o);return v;};
const V=R.visites.filter(v=>v.etat),cle=v=>v.q.replace(/^@[0-9a-f]+ /,'')+'|'+v.cpux+'|'+(v.ecran||[]).join('x');let mal=0;
for(const a of V.filter(v=>/^@/.test(v.q)))for(const b of V.filter(v=>!/^@/.test(v.q)&&cle(v)===cle(a))){const x=plat(a.etat,'',{}),y=plat(b.etat,'',{}),D=[];
  for(const k of new Set(Object.keys(x).concat(Object.keys(y))))if(x[k]!==y[k])D.push(k+' : '+String(x[k]).slice(0,160)+' → '+String(y[k]).slice(0,160));
  const c=v=>v.course?v.course.tout.ips+' i/s, '+Math.max(0,v.course.reglages.length-1)+' changement(s)':'?';
  console.log(cle(a)+' · avant '+c(a)+' · après '+c(b)+' · '+(D.length?D.length+' réglage(s) différent(s)':'✔ TOUT EST PAREIL ('+Object.keys(x).length+' réglages)'));for(const d of D)console.log('   '+d);if(D.length)mal++;}
process.exitCode=mal?1:0;
