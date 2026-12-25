if(!S.org||S.org==='null'){await api.charger({carte:'nuages',graine:1,taille:[402,874,2],attente:0});S.org=await api.ev('location.origin');}
S.surv=async(L,car,carte,o)=>{o=o||{};if(S.id)await api.cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:S.id});
 S.id=(await api.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`(function(){var d=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');Object.defineProperty(HTMLInputElement.prototype,'value',{get:d.get,set:function(v){d.set.call(this,v==='ESSAI'?'SKY':v);},configurable:true});})();try{localStorage.setItem('cashcarSave',${JSON.stringify(JSON.stringify(S.sauve(L,car,Object.assign({facile:1},o.plus||{}))))});localStorage.setItem('ccLang','${L}');localStorage.setItem('cashcarMultiRegles','1');addEventListener('DOMContentLoaded',function(){var s=document.documentElement.style;s.setProperty('--ccT','62px');s.setProperty('--ccB','34px');s.setProperty('--ccL','0px');s.setProperty('--ccR','0px');});}catch(e){}`})).identifier;
 await api.cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await api.taille(402,874,3);
 await api.cdp('Page.navigate',{url:S.org+'/www/index.html?dev=1&lecon=non&plaque=0&essai=1&palier='+(o.palier||3)+'&carte='+carte+'&bots=7&tel=1'+(o.classe?'&classe='+o.classe:'')+'&serveur=ws://127.0.0.1:8897'});await api.dort(1500);
 let ph='';for(let i=0;i<60;i++){if(S.cars)S.hk=await S.hook(S.cars,S.noms,S.pl).catch(e=>String(e).slice(0,90));await api.cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:201,y:520}]}).catch(()=>0);await api.dort(50);await api.cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}).catch(()=>0);await api.dort(600);
  ph=await api.ev("(function(){try{var d=dbgMulti();return d?(d.on?'on:':'off:')+(d.phase||'')+' '+d.lien+' '+d.url:'';}catch(e){return 'err';}})()").catch(()=>'?');if(/^on:/.test(ph))break;}
 S.ph=ph;return ph;};
/* attend le vert puis photographie n fois */
S.apres=async(nom,n,pas,vis)=>{let v=0;const t0=Date.now();
 await S.js("try{LOUPE.force=0;loupeToile(renderer,false);}catch(e){}curDPR=3;FLOU_OK=false;if(typeof QL!=='undefined'&&typeof CAD!=='undefined')CAD.ok=false;applyDPR();return 1");
 while(Date.now()-t0<30000){v=await api.ev("dbgMulti().jeu.kmh").catch(()=>0);if(v>30)break;await api.dort(120);}
 await api.ev("dbgAuto(true,"+(vis||0)+",{vol:true,nit:1})").catch(()=>0);
 const j=[];const t1=Date.now();for(let k=0;k<n;k++){const e=await S.js("if(renderer.getContext().drawingBufferWidth!==1206){LOUPE.force=0;loupeToile(renderer,false);curDPR=3;applyDPR();}FLOU_OK=false;const ds=[];for(const id in MULTI.autres){const A=MULTI.autres[id];if(A.vivant&&A.aff)ds.push(Math.round(A.aff[0]-s));}return Math.round(vKmh())+' '+mode+' s'+Math.round(s)+' '+renderer.getContext().drawingBufferWidth+' ['+ds.join(' ')+']'").catch(e=>String(e).slice(0,80));
  const r=await api.cdp('Page.captureScreenshot',{format:'jpeg',quality:95,optimizeForSpeed:true});fs.writeFileSync(ST+'/out/s/'+nom+'-'+String(k).padStart(2,'0')+'.jpg',Buffer.from(r.data,'base64'));j.push(((Date.now()-t1)/1000).toFixed(1)+' '+e);await api.dort(pas);}
 return j;};
