const E=__dirname,ML=require('path').resolve(E,'..','..','ml');process.env.LABO_DIR=E+'/labo';const L=require(ML+'/labo/labo');const J=L.ensilence(()=>require(ML+'/bot/piloter').ouvrir({regime:'max'}));
console.log(J.ev('CARS.map(function(c,i){return i+" "+(c.retire?"(retiree) ":"")+c.name+" "+(c.rar||"");}).join(" | ")'));process.exit(0);
