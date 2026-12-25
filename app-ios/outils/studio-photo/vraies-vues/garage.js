/* LE GARAGE FINAL : node … studio.mjs ouvert, puis cat base.js menu.js garage.js > x.js; ./go.sh x.js */
const r=[];for(const L of ['fr','en']){r.push(await S.menu(L,97,{owned:[97,4,15],bank:48250,eco:3,best:18420,aura:1240,auraMax:3200,ex:{runs:30,kmh:412,eng:8}}));await api.dort(2000);await S.clic('#mHome [data-m="garage"]');await S.vu('#gShopBas');await api.dort(3000);
for(const d of [3,6]){await S.js("try{LOUPE.force=0;loupeToile(renderer,false);}catch(e){}curDPR="+d+";applyDPR();garageAng=.6;GAR.vA=GAR.vAc=0;GAR.vW=0;GAR.fige=true;return 1");await api.dort(1200);r.push(await S.js("return renderer.getContext().drawingBufferWidth+' '+curDPR"));await S.brut('garage412-'+L+'-d'+d);}}
return r;
