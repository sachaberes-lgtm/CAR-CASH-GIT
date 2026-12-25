/* LES PLANS CONFIES AU PC (25/12/2026) : un fichier par plan, camera simple et calme derriere la voiture, vitesse reelle.
   rend [{nom, titre, voitures, plan}] ; fabriquer.js les ecrit dans plans/ et en tire la fiche du mode d'emploi. */
'use strict';
const plan=(nom,note,o)=>({nom,note,priorite:1,ips:60,duree:o.b-o.a,sortie:{largeur:1920,hauteur:1080,rendu:[3840,2160],sousImages:5,obturateur:.5},voitures:o.v,hote:o.hote||o.v[0].rejeu,
  temps:[{a:0,course:o.a},{a:o.b-o.a,course:o.b}],plans:[Object.assign({de:0,a:o.b-o.a,camera:'poursuite',cible:o.hote||o.v[0].rejeu,recul:9,hauteur:2.8,vise:6,fov:60,haut:'caisse',hautLissage:20,lissage:9},o.cam||{})],ombres:{carte:4096,rayon:80},...(o.plus||{})});
const seul=(r,nom)=>[{rejeu:r,nom}];
/* 24 teintes regulieres, meme caisse */
const teinte=k=>{const h=k/24*6,x=1-Math.abs(h%2-1),c=[[1,x,0],[x,1,0],[0,1,x],[0,x,1],[x,0,1],[1,0,x]][h|0];return '#'+c.map(z=>Math.round((.18+.82*z)*255).toString(16).padStart(2,'0')).join('');};
const meute=(g,graine,hote)=>[...Array(24).keys()].map(v=>({rejeu:'s'+g+'-v'+v+'-g'+graine,nom:'voiture '+(v+1),teinte:{couleur:teinte((v*7)%24),force:.7}})).sort((a,b)=>(b.rejeu===hote)-(a.rejeu===hote));
const L=[];
for(const g of [1,10,51,100,215])L.push({t:'M7',p:plan('m7-generation-'+g,'Generation '+g+' : meme route, meme instant de course, meme camera que les autres generations.',{a:38,b:46,v:seul('meneur-g'+g+'-g6000888','generation '+g)})});
L.push({t:'M7',p:plan('m7-generation-418','Generation 418, la derniere : meme route, meme instant, meme camera.',{a:38,b:46,v:seul('gen418-g6000888','generation 418')})});
/* M3 : huit voitures de la toute premiere generation, toutes tombees avant 13,5 s ; l'hote (qui fournit le monde) doit vivre tout le plan : c'est la seule encore en route a 15 s, cachee */
L.push({t:'M3',p:plan('m3-premiere-generation','Huit voitures de la premiere generation, au hasard complet : toutes tombent. La camera suit celle qui va le plus loin.',{a:3,b:13,hote:'s0-v2-g24000',v:[{rejeu:'s0-v2-g24000',nom:'hote cache : la seule encore en route a 15 s',visible:false},...[15,1,10,14,17,6,7,5].map((v,k)=>({rejeu:'s0-v'+v+'-g24000',nom:'voiture '+(v+1),teinte:{couleur:teinte(k*3),force:.7}}))],cam:{cible:'s0-v15-g24000',recul:14,hauteur:5,vise:8,fov:62}})});
L.push({t:'M4',p:plan('m4-24-voitures','Les 24 voitures de la douzieme generation, meme depart, meme caisse, 24 couleurs. La camera suit celle qui va le plus loin.',{a:.5,b:15.5,hote:'s11-v11-g24011',v:meute(11,24011,'s11-v11-g24011'),cam:{recul:[13,20],hauteur:[4,8],vise:8,fov:62}})});
L.push({t:'M5',p:plan('m5-parent-et-enfant','Un parent et son enfant (56 reglages changes), meme route. Le parent tombe a 10 s, l\'enfant continue. La camera suit l\'enfant.',{a:3,b:13,hote:'s9-v18-g24009',v:[{rejeu:'s9-v18-g24009',nom:'enfant',teinte:{couleur:'#ffd75e',force:.6}},{rejeu:'s9-v0-g24009',nom:'parent',teinte:{couleur:'#6f6a8a',force:.6}}],cam:{recul:13,hauteur:4.5,vise:8}})});
L.push({t:'M6',p:plan('m6-roule-sans-voler','Generation 418 sur la meme route que M7 : aucun decollage et aucun choc sur toute la premiere route.',{a:44,b:54,v:seul('gen418-g6000888','generation 418')})});
L.push({t:'M8',p:plan('m8-epreuve-grotte-sans-frein','EPREUVE (grotte et palier 30 imposes, regime allege) : sans frein, il sort du virage et meurt a 50,1 s.',{a:41,b:51,v:seul('machine-g7000645','sans frein')})});
L.push({t:'M8',p:plan('m8-epreuve-grotte-avec-frein','EPREUVE (grotte et palier 30 imposes, regime allege) : meme route, meme cerveau, avec le frein ; il passe.',{a:43,b:53,v:seul('frein-60-g7000645','avec frein')})});
module.exports={L,plan,teinte};
