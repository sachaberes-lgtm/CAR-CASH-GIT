S.gb=async L=>{const r=[];await S.menu(L,62,S.sv(62));await api.dort(1500);await S.clic('#mHome [data-m="garage"]');await S.vu('#gShopBas');await api.dort(2300);await S.js(S.net3.replace('return ','garageAng=.6;GAR.vA=GAR.vAc=0;GAR.vW=0;GAR.fige=true;return '));await api.dort(900);await S.brut('fg-'+L);
 await S.clic('#gShopBas');await S.vu('#gBqCats [data-c]');await api.dort(2500);
 r.push(await api.ev(`(function(){var e=[...document.querySelectorAll('.bqK')].filter(function(e){return /FLAMANT|FLAMINGO/.test(e.textContent);})[0];if(!e)return 'rien '+document.querySelectorAll('.bqK').length;e.click();return 'ok';})()`));
 await S.js(S.net3);await api.dort(2600);for(let k=0;k<5;k++){await api.dort(700);await S.brut('fb-'+L+'-'+k);}r.push(await S.js(S.net3));return r;};
