(()=>{const gl=dbgScene().rdr.getContext();if(window.__A){window.__A.J=[];window.__A.F=[];window.__A.t0=performance.now();return 'raz';}
const A=window.__A={J:[],F:[],t0:performance.now()};const T=()=>Math.round(performance.now()-A.t0);
const pile=()=>(new Error().stack||'').split('\n').slice(3,9).map(l=>(l.match(/at (\S+)/)||['',''])[1].replace(/^Object\./,'')+':'+((l.match(/:(\d+):\d+\)?$/)||['',''])[1])).join('<');
const h=(n,f)=>{const o=gl[n];gl[n]=function(){const t=performance.now(),r=o.apply(this,arguments),d=performance.now()-t;const x=f(arguments,d);if(x)A.J.push([T(),n,x,+d.toFixed(1),pile()]);return r;};};
h('linkProgram',()=>'prog');h('compileShader',(a,d)=>d>2?'sh':0);h('getProgramParameter',(a,d)=>d>2?'attente':0);h('getProgramInfoLog',(a,d)=>d>2?'attente':0);h('getActiveUniform',(a,d)=>d>2?'attente':0);h('getUniformLocation',(a,d)=>d>2?'attente':0);
h('texImage2D',(a,d)=>{const im=a[a.length-1];const w=a.length>6?a[3]:im&&(im.width||0),k=a.length>6?a[4]:im&&(im.height||0);return w*k>=65536||d>2?w+'x'+k:0;});h('texSubImage2D',(a,d)=>d>2?'sub':0);h('generateMipmap',(a,d)=>d>2?'mip':0);
h('bufferData',(a,d)=>{const s=typeof a[1]==='number'?a[1]:a[1]&&a[1].byteLength;return s>262144||d>2?(s/1024|0)+'Ko':0;});h('bufferSubData',(a,d)=>{const s=a[2]&&a[2].byteLength;return d>3?(s/1024|0)+'Ko':0;});
h('readPixels',()=>'lecture');h('renderbufferStorage',(a)=>a[2]+'x'+a[3]);
let p=performance.now();const im=()=>{const n=performance.now();A.F.push([T(),+(n-p).toFixed(1)]);p=n;requestAnimationFrame(im);};requestAnimationFrame(im);
try{new PerformanceObserver(l=>{for(const e of l.getEntries())A.J.push([T(),'tâche longue',Math.round(e.duration)+' ms',e.duration,''])}).observe({entryTypes:['longtask']});}catch(e){}
return 'posé';})()
