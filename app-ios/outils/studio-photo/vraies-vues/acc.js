const r=[];for(const L of ['fr','en']){r.push(await S.menu(L,97,{owned:[97,4,15],bank:48250,eco:3,best:18420,aura:1240,auraMax:3200,ex:{runs:30,kmh:412,eng:8}}));await api.dort(2500);
await S.js("try{LOUPE.force=0;loupeToile(renderer,false);}catch(e){}curDPR=3;FLOU_OK=false;applyDPR();return 1");
for(let k=0;k<8;k++){await api.dort(700);await S.brut('acc-'+L+'-'+k);}r.push(await S.js("return renderer.getContext().drawingBufferWidth+' '+curDPR"));}
return r;
