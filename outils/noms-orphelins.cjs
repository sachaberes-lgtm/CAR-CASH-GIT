/* ===== LES NOMS ORPHELINS (25/12/2026, après la réunion de l'ordinateur et du Mac : 32 conflits réglés à la main) =====
   Une fusion peut garder l'appel d'une fonction dont la définition est partie : la page se charge, et ne plante que le jour où un joueur passe par là.
   node --expose-internals outils/noms-orphelins.cjs "VERSION PRINCIPALE/index.html" [autre-version.html …]
   Dit les noms lus ou écrits qui ne sont déclarés nulle part (« NOUVEAU » = absents des autres versions données), et les const / let lus avant leur ligne dans la même fonction.
   Les 72 noms « déjà partout » sont les globales de window (dbgXxx, FIG…) et le code des travailleurs. L'analyseur est celui que Node porte en lui (acorn) : rien à installer. ~10 s par page. */
const fs=require('fs'),A=require('internal/deps/acorn/acorn/dist/acorn');
function analyse(f){const s=fs.readFileSync(f,'utf8'),r=/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g,out=new Map(),tdz=[];let m;
 while(m=r.exec(s)){let t;if(m[2].length<200000)continue;t=A.parse(m[2],{ecmaVersion:'latest',locations:true});const base=s.slice(0,m.index).split('\n').length;
  const portee=(p,fn)=>({p,fn:fn||p&&p.fn,d:new Map()});
  const pat=(n,cb)=>{if(!n)return;switch(n.type){case'Identifier':cb(n);break;case'ObjectPattern':n.properties.forEach(q=>pat(q.type==='RestElement'?q.argument:q.value,cb));break;case'ArrayPattern':n.elements.forEach(q=>pat(q,cb));break;case'AssignmentPattern':pat(n.left,cb);break;case'RestElement':pat(n.argument,cb);}};
  const hisse=(n,F)=>{/* var et fonctions de bloc */if(!n||typeof n.type!=='string')return;if(n.type==='VariableDeclaration'&&n.kind==='var')n.declarations.forEach(d=>pat(d.id,i=>F.d.set(i.name,{k:'var'})));if(/Function|Class/.test(n.type)){if(n.type==='FunctionDeclaration'&&n.id&&!F.d.has(n.id.name))F.d.set(n.id.name,{k:'fn'});return;}
   for(const k in n){if(k==='type'||k==='loc')continue;const v=n[k];if(Array.isArray(v))v.forEach(x=>x&&hisse(x,F));else if(v&&typeof v.type==='string')hisse(v,F);}};
  const bloc=(L,P)=>{for(const n of L){if(n.type==='VariableDeclaration'&&n.kind!=='var')n.declarations.forEach(d=>pat(d.id,i=>P.d.set(i.name,{k:n.kind,pos:d.end})));else if(n.type==='ClassDeclaration')P.d.set(n.id.name,{k:'class',pos:n.end});else if(n.type==='FunctionDeclaration')P.d.set(n.id.name,{k:'fn'});}};
  const ref=(n,P,ty)=>{for(let q=P;q;q=q.p){const e=q.d.get(n.name);if(e){if(e.pos&&n.start<e.pos&&q.fn===P.fn&&!ty)tdz.push(n.name+' l.'+(base+n.loc.start.line-1));return;}}if(!ty){const L=out.get(n.name)||[];L.push(base+n.loc.start.line-1);out.set(n.name,L);}};
  const va=(n,P)=>{if(!n)return;if(Array.isArray(n)){n.forEach(x=>va(x,P));return;}
   switch(n.type){case'Identifier':ref(n,P);return;
    case'FunctionDeclaration':case'FunctionExpression':case'ArrowFunctionExpression':{const F={p:P,d:new Map()};F.fn=F;if(n.type!=='ArrowFunctionExpression')F.d.set('arguments',{k:'a'});if(n.id&&n.type==='FunctionExpression')F.d.set(n.id.name,{k:'fn'});n.params.forEach(q=>pat(q,i=>F.d.set(i.name,{k:'p'})));if(n.body.type==='BlockStatement'){hisse({type:'x',b:n.body.body},F);bloc(n.body.body,F);}n.params.forEach(q=>defauts(q,F));n.body.type==='BlockStatement'?va(n.body.body,F):va(n.body,F);return;}
    case'BlockStatement':case'StaticBlock':{const B=portee(P);bloc(n.body,B);va(n.body,B);return;}
    case'ForStatement':case'ForInStatement':case'ForOfStatement':{const B=portee(P),i=n.init||n.left;if(i&&i.type==='VariableDeclaration'&&i.kind!=='var')i.declarations.forEach(d=>pat(d.id,x=>B.d.set(x.name,{k:i.kind})));for(const k of['init','left','right','test','update','body'])va(n[k],B);return;}
    case'SwitchStatement':{va(n.discriminant,P);const B=portee(P);n.cases.forEach(c=>bloc(c.consequent,B));n.cases.forEach(c=>{va(c.test,B);va(c.consequent,B);});return;}
    case'CatchClause':{const B=portee(P);pat(n.param,i=>B.d.set(i.name,{k:'p'}));va(n.body,B);return;}
    case'VariableDeclarator':defauts(n.id,P);va(n.init,P);if(n.init===null)return;return;
    case'MemberExpression':va(n.object,P);if(n.computed)va(n.property,P);return;
    case'Property':if(n.computed)va(n.key,P);va(n.value,P);return;
    case'MethodDefinition':case'PropertyDefinition':if(n.computed)va(n.key,P);va(n.value,P);return;
    case'ClassDeclaration':case'ClassExpression':va(n.superClass,P);va(n.body.body,P);return;
    case'LabeledStatement':va(n.body,P);return;case'BreakStatement':case'ContinueStatement':return;
    case'UnaryExpression':if(n.operator==='typeof'&&n.argument.type==='Identifier'){ref(n.argument,P,true);return;}va(n.argument,P);return;}
   for(const k in n){if(k==='type'||k==='loc')continue;const v=n[k];if(Array.isArray(v)||(v&&typeof v.type==='string'))va(v,P);}};
  const defauts=(n,P)=>{if(!n)return;switch(n.type){case'ObjectPattern':n.properties.forEach(q=>{if(q.type==='RestElement')return;if(q.computed)va(q.key,P);defauts(q.value,P);});break;case'ArrayPattern':n.elements.forEach(q=>defauts(q,P));break;case'AssignmentPattern':va(n.right,P);defauts(n.left,P);break;}};
  const G=portee(null);G.fn=G;hisse(t,G);bloc(t.body,G);va(t.body,G);}
 return {out,tdz};}
const R=process.argv.slice(2).map(analyse),D=R[0];
const nav=new Set(Object.getOwnPropertyNames(globalThis).concat('window document navigator location localStorage sessionStorage innerWidth innerHeight devicePixelRatio requestAnimationFrame cancelAnimationFrame Image Audio AudioContext webkitAudioContext THREE matchMedia screen history caches Worker OffscreenCanvas createImageBitmap addEventListener removeEventListener dispatchEvent getComputedStyle confirm alert prompt open close parent top self name KeyboardEvent MouseEvent PointerEvent TouchEvent Element HTMLElement HTMLCanvasElement HTMLMediaElement HTMLVideoElement MutationObserver ResizeObserver IntersectionObserver PerformanceObserver FileReader DOMParser XMLHttpRequest ImageData Path2D FontFace WebGL2RenderingContext WebGLRenderingContext MediaRecorder speechSynthesis SpeechSynthesisUtterance indexedDB scrollTo visualViewport DOMMatrix Node NodeFilter requestIdleCallback cancelIdleCallback CanvasRenderingContext2D OfflineAudioContext AudioNode AudioParam event postMessage scrollY scrollX HTMLImageElement VideoFrame VideoDecoder EncodedVideoChunk ImageDecoder'.split(' ')));
const autres=R.slice(1);console.log('noms inconnus :',[...D.out].filter(([k])=>!nav.has(k)).length,'· dans les autres versions :',autres.map(x=>[...x.out].filter(([k])=>!nav.has(k)).length).join(', '));
for(const [k,L] of D.out)if(!nav.has(k))console.log((autres.every(x=>x.out.has(k))?'  déjà partout ':'  NOUVEAU       ')+k+' ×'+L.length+' l.'+L.slice(0,4).join(','));
console.log('zone morte possible :',D.tdz.length,D.tdz.slice(0,20).join(' · '));
