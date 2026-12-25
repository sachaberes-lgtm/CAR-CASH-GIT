S.net3="try{LOUPE.force=0;loupeToile(renderer,false);}catch(e){}curDPR=3;FLOU_OK=false;applyDPR();return renderer.getContext().drawingBufferWidth";
S.sv=(car,plus)=>Object.assign({owned:[97,4,15,car],bank:748250,eco:3,best:18420,aura:1240,auraMax:3200,ex:{runs:30,kmh:412,eng:8}},plus||{});
S.acga=async(L,car,nom)=>{const r=[];await S.menu(L,car,S.sv(car));await api.dort(1600);r.push(await S.js(S.net3));for(let k=0;k<2;k++){await api.dort(700);await S.brut(nom+'-acc'+k);}
 await S.clic('#mHome [data-m="garage"]');await S.vu('#gShopBas');await api.dort(2300);await S.js(S.net3.replace('return ','garageAng=.6;GAR.vA=GAR.vAc=0;GAR.vW=0;GAR.fige=true;return '));await api.dort(900);await S.brut(nom+'-gar');return r;};
