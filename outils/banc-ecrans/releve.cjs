/* LE RELEVÉ D'UN ÉCRAN (24/12/2026), évalué dans la page par tour.cjs et parcours.cjs : RELEVE + '(' + JSON des marges sûres + ')' rend
   {racine, petit (touche < 44 px), hors, marge (sous l'encoche ou la barre du bas), coupe, couvert, chevauche, textes} de la couche du dessus. */
module.exports=`(function(I){const W=innerWidth,H=innerHeight,RAC=(function(){for(const q of ['#modale.on','#confFen','#pubR:not([hidden])','#coffreM.on','#serieW.on','#mvW.on','#m2Rev.on','#ecPermis.on','#plq.on','#prof.on','#multi .muP.on','#tPanel.on','#achatPop.on']){const e=document.querySelector(q);if(e&&e.getClientRects().length&&getComputedStyle(e).display!=='none')return e;}return document;})(),o={racine:RAC.id||'page',petit:[],hors:[],marge:[],coupe:[],couvert:[],chevauche:[],textes:[]};
 const op=new Map();const vis=e=>{for(let p=e;p&&p!==document.documentElement;p=p.parentElement){let v=op.get(p);if(v===undefined){const c=getComputedStyle(p);v=!(c.display==='none'||c.visibility==='hidden'||+c.opacity<.06);op.set(p,v);}if(!v)return false;}const b=e.getBoundingClientRect();return b.width>=2&&b.height>=2&&b.right>0&&b.bottom>0&&b.left<W&&b.top<H;};
 const nom=e=>{const f=x=>x.tagName.toLowerCase()+(x.id?'#'+x.id:'')+(typeof x.className==='string'&&x.className?'.'+x.className.trim().split(/\\s+/).slice(0,2).join('.'):'')+(x.dataset&&x.dataset.m?'[m='+x.dataset.m+']':'')+(x.dataset&&x.dataset.a?'[a='+x.dataset.a+']':'');let p=e.closest('[id]');return (p&&p!==e?'#'+p.id+' ':'')+f(e);};
 const dessus=(e,x,y)=>{const t=document.elementFromPoint(x,y);return !t||t===e||e.contains(t)||t.contains(e)?null:t;};
 /* la part visible d'un élément, une fois rognée par ses parents qui coupent */
 const rogne=e=>{let b=e.getBoundingClientRect(),r={l:b.left,t:b.top,r:b.right,b:b.bottom};for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const c=getComputedStyle(p);if(c.overflowX!=='visible'||c.overflowY!=='visible'){const q=p.getBoundingClientRect();if(c.overflowX!=='visible'){r.l=Math.max(r.l,q.left);r.r=Math.min(r.r,q.right);}if(c.overflowY!=='visible'){r.t=Math.max(r.t,q.top);r.b=Math.min(r.b,q.bottom);}}}return r;};
 const inter=[...RAC.querySelectorAll('button,[role=button],[role=tab],[role=checkbox],[data-m],[data-a],.pbtn,input,select,.gTab,.mLigne')].filter(e=>vis(e)&&getComputedStyle(e).pointerEvents!=='none');
 for(const e of inter){const b=e.getBoundingClientRect(),r=rogne(e);if(r.r-r.l<3||r.b-r.t<3)continue;const cx=(r.l+r.r)/2,cy=(r.t+r.b)/2;if(cx<0||cy<0||cx>W||cy>H)continue;const t=dessus(e,cx,cy);
  if(t){o.couvert.push(nom(e)+' par '+nom(t));continue;}
  if((b.width<43.5||b.height<43.5)&&e.type!=='range')o.petit.push(nom(e)+' '+Math.round(b.width)+'x'+Math.round(b.height));
  if(b.left<-1||b.right>W+1||((b.top<-1||b.bottom>H+1)&&r.b-r.t>=b.height-1))o.hors.push(nom(e)+' '+[b.left,b.top,b.right,b.bottom].map(Math.round));
  if(r.l<I.left-1||r.r>W-I.right+1||r.t<I.top-1||r.b>H-I.bottom+1)o.marge.push(nom(e)+' '+[r.l,r.t,r.r,r.b].map(Math.round));}
 const T=[];for(const e of RAC===document?document.querySelectorAll('body *'):RAC.querySelectorAll('*')){if(e.closest('script,style,svg,noscript'))continue;let t='';for(const n of e.childNodes)if(n.nodeType===3)t+=n.textContent;t=t.replace(/\\s+/g,' ').trim();
  const al=e.getAttribute('aria-label')||e.getAttribute('placeholder');if(!t&&!al)continue;if(!vis(e))continue;if(al)o.textes.push('['+al+']');if(!t)continue;
  const R=document.createRange();let l=1e9,tp=1e9,ri=-1e9,bo=-1e9;for(const n of e.childNodes)if(n.nodeType===3&&n.textContent.trim()){R.selectNodeContents(n);for(const q of R.getClientRects()){l=Math.min(l,q.left);tp=Math.min(tp,q.top);ri=Math.max(ri,q.right);bo=Math.max(bo,q.bottom);}}
  if(ri<l)continue;const c=getComputedStyle(e),v=rogne(e.firstElementChild||e.childNodes.length?e:e);const k=nom(e)+' «'+t.slice(0,40)+'»';o.textes.push(t);
  /* rogné par un parent qui coupe : la part visible du texte lui-même */
  let r={l:l,t:tp,r:ri,b:bo};for(let p=e;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p),q=p.getBoundingClientRect();if(s.overflowX!=='visible'){r.l=Math.max(r.l,q.left);r.r=Math.min(r.r,q.right);}if(s.overflowY!=='visible'){r.t=Math.max(r.t,q.top);r.b=Math.min(r.b,q.bottom);}}
  const vw=r.r-r.l,vh=r.b-r.t;if(vw<2||vh<2)continue;
  if(vw<ri-l-2)o.coupe.push(k+' largeur '+Math.round(vw)+'/'+Math.round(ri-l));
  /* tranché en hauteur par une carte qui ne défile pas (overflow ou clip-path) */
  {let q0=null,bas=bo,ht=tp;for(let p=e;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(/auto|scroll/.test(s.overflowY)&&p.scrollHeight>p.clientHeight+2)break;if(s.overflowY!=='visible'||s.clipPath!=='none'){const q=p.getBoundingClientRect();if(q.bottom<bas-2||q.top>ht+2){bas=Math.min(bas,q.bottom);ht=Math.max(ht,q.top);q0=p;}}}
   if(q0&&bas-ht<bo-tp-3)o.coupe.push(k+' hauteur '+Math.round(bas-ht)+'/'+Math.round(bo-tp)+' par '+nom(q0));}
  if(l<-1||ri>W+1)o.hors.push(k+' '+[l,tp,ri,bo].map(Math.round));
  if(l<I.left-1||ri>W-I.right+1||(tp<I.top-1&&bo>0)||(bo>H-I.bottom+1&&tp<H))o.marge.push(k+' '+[l,tp,ri,bo].map(Math.round));
  if(!dessus(e,(r.l+r.r)/2,(r.t+r.b)/2)||c.pointerEvents==='none')T.push([e,r,k]);}
 for(let i=0;i<T.length;i++)for(let j=i+1;j<T.length;j++){const a=T[i][1],b=T[j][1];if(T[i][0].contains(T[j][0])||T[j][0].contains(T[i][0]))continue;const x=Math.min(a.r,b.r)-Math.max(a.l,b.l),y=Math.min(a.b,b.b)-Math.max(a.t,b.t);if(x>3&&y>3)o.chevauche.push(T[i][2]+' × '+T[j][2]+' '+Math.round(x)+'x'+Math.round(y));}
 for(const k in o)if(Array.isArray(o[k]))o[k]=[...new Set(o[k])];return JSON.stringify(o);})`;
