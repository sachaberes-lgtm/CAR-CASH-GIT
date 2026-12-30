/* la liste des voitures jouables, lue dans le jeu -> voitures.json */
const l=console.log;console.log=console.error=console.warn=()=>{};const J=require(require('../moteur')+'/ml/bot/piloter').ouvrir({regime:'max'});
const V=JSON.parse(J.ev('JSON.stringify(CARS.map(function(c,i){return c.retire?null:{i:i,nom:c.name};}).filter(Boolean))'));
require('fs').writeFileSync(__dirname+'/../voitures.json',JSON.stringify(V));l(V.length+' voitures');process.exit(0);
