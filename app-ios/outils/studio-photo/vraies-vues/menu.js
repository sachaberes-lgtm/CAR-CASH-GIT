S.clic=sel=>api.ev(`(function(){var e=document.querySelector(${JSON.stringify(sel)});if(!e)return 'absent '+${JSON.stringify(sel)};e.click();return 'ok';})()`);
S.vu=(sel,ms)=>api.attend(`(function(){var e=document.querySelector(${JSON.stringify(sel)});return !!e&&e.getBoundingClientRect().width>0;})()`,ms||15000);
S.prix={};fs.readFileSync('/Users/sachaberes/cash-car/app-apple/app-ios/outils/produits.csv','utf8').trim().split(/\r?\n/).slice(1).forEach(l=>{const c=l.split(',');S.prix[c[0]]=c[c.length-1].replace('.',',')+' €';});
S.menu=async(L,car,plus)=>{if(S.id)await api.cdp('Page.removeScriptToEvaluateOnNewDocument',{identifier:S.id});
 S.id=(await api.cdp('Page.addScriptToEvaluateOnNewDocument',{source:`try{localStorage.setItem('cashcarSave',${JSON.stringify(JSON.stringify(S.sauve(L,car,plus)))});localStorage.setItem('ccLang','${L}');localStorage.setItem('__appstore',${JSON.stringify(JSON.stringify({tx:[],n:1000,local:true,regle:{feuille:'ok',reseau:true,catalogue:null,prix:S.prix}}))});addEventListener('DOMContentLoaded',function(){var s=document.documentElement.style;s.setProperty('--ccT','62px');s.setProperty('--ccB','34px');s.setProperty('--ccL','0px');s.setProperty('--ccR','0px');});}catch(e){}`})).identifier;
 await api.cdp('Emulation.setTouchEmulationEnabled',{enabled:true});await api.taille(402,874,3);const o=await api.ev('location.origin').catch(()=>'' );
 await api.cdp('Page.navigate',{url:S.org+'/www/index.html?intro=ancien&tel=1'});await api.dort(1500);
 if(!await api.attend('window.__gameReady',180000))throw new Error('pas prêt');
 for(let i=0;i<60&&await api.ev('!!window.__introCouvre');i++){await api.cdp('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter'});await api.cdp('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter'});await api.dort(400);}
 await api.attend("document.body.classList.contains('titreCiel')",60000);for(let i=0;i<8&&await api.ev("!!document.getElementById('splash')");i++){await api.ev("(function(){const e=document.getElementById('splash');try{e.click();}catch(x){}})()");await api.dort(500);}return 'menu';};
S.brut=async nom=>{const r=await api.cdp('Page.captureScreenshot',{format:'jpeg',quality:95});fs.writeFileSync(ST+'/out/'+nom+'.jpg',Buffer.from(r.data,'base64'));return nom;};
S.org=S.org||await api.ev('location.origin');
