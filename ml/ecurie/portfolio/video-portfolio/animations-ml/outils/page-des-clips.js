/* fabrique la page qui montre tous les clips dans l'ordre du texte. usage : node page-des-clips.js <dossier des films> ; elle s'ecrit dedans, sous le nom clips.html */
'use strict';const fs=require('fs'),path=require('path'),D=path.resolve(process.argv[2]);
const P=[["Le texte de la voix, dans l'ordre",[
 ['bots-ensemble','Des bots conduisent et volent seuls','26 vraies courses sur la même route, superposées. Voitures agrandies.'],
 ['reseau-simple-10s',"Le cerveau d'un bot",'Le réseau d’octobre, à un vrai instant de course. 8 neurones montrés sur 16.'],
 ['selection','24 voitures, on garde les meilleures, on recommence','Recette d’octobre rejouée le 25/12 dans le vrai jeu, courses de 15 secondes. La fin est lissée.'],
 ['enfant','Un enfant : une copie un peu changée','Un vrai parent et son vrai enfant : 62 liaisons changées sur 304.'],
 ['arbre-genealogique',"L'arbre de l'évolution",'2 534 pilotes, 419 générations. La lignée du champion est en or.'],
 ['adn','Les 129 réglages du champion','Du premier pilote au champion : 84 réglages ont changé.'],
 ['compteur','Un point = une course','135 379 courses en 18 jours de calcul, dans le simulateur rapide.'],
 ['crash-frein','La grotte, sans frein puis avec','Deux vraies courses, au ralenti. Le frein est une règle écrite à la main.'],
 ['classes','Les 17 bots, de E à S','Niveau moyen de chaque bot sur 32 courses.']]],
["Les graphiques de l'inventaire",[
 ['graphiques/01-progres-de-zero','300 générations, 0 figure','« 0 figure » : le meilleur cerveau, rejoué sur 24 voitures.'],
 ['graphiques/02-champion-contre-depart',"Est-ce que ça apprend ?",'Niveau moyen sur 40 courses jamais vues : 6,15 au départ, 11,1 à la fin.'],
 ['graphiques/03-premiere-mort','Combien de temps avant le crash','12 courses par bot. La génération 10 fait moins bien que la première.'],
 ['graphiques/04-expert-contre-215',"L'expert contre le bot évolué","Le pilote écrit à la main gagne 10 fois sur 12."],
 ['graphiques/05-cinq-champions','Cinq champions de suite','Deux vrais progrès, puis plus rien.'],
 ['graphiques/06-niveaux-atteints','Les niveaux atteints','20 parties de joueurs (14 dans l’inventaire).'],
 ['graphiques/07-une-course-ne-suffit-pas','Une seule course ne suffit pas','Le moins bon des deux fait aussi bien ou mieux 7 fois sur 24.'],
 ['graphiques/08-ressembler-ou-gagner','Ressembler ou gagner','Cinq versions du pilote, notées sur 15 gestes de joueur.'],
 ['graphiques/09-frise-du-projet','La frise du projet','À l’échelle : un jour a toujours la même longueur.'],
 ['graphiques/10-argent',"L'argent dépensé",'154 € au 10 décembre, estimation. L’inventaire disait 36,92 € (au 25 novembre seulement).'],
 ['graphiques/11-course-vue-de-dessus',"Une course vue de dessus",'Une vraie course de 160 secondes. Or : au sol. Blanc : en vol.'],
 ['graphiques/12-radar','Le radar du bot','Un vrai vol, au ralenti. Voiture agrandie 3 fois.'],
 ['graphiques/13-la-main','La main du bot et celle de Sacha','20 secondes, deux fois plus vite que la réalité. Les touches de Sacha sont déduites du volant et de la nitro.'],
 ['graphiques/14-justesse-du-radar','Le radar se trompe de combien','57 prédictions en vol, comparées à l’endroit où la voiture s’est vraiment posée.'],
 ['graphiques/15-premier-simulateur','Le tout premier simulateur','Rejoué avec l’outil d’origine.'],
 ['graphiques/16-arbre-des-cerveaux',"L'arbre des cerveaux",'112 versions (108 dans l’inventaire).']]]];
let n=0,manque=[];const corps=P.map(([t,L])=>'<h2>'+t+'</h2><div class="g">'+L.map(([f,a,b])=>{const v=f+'.mp4';if(!fs.existsSync(path.join(D,v))){manque.push(v);return '';}n++;return '<figure><video src="'+v+'" controls loop muted playsinline preload="metadata"></video><figcaption><b>'+a+'</b>'+(b?'<span>'+b+'</span>':'')+'<code>'+v+'</code></figcaption></figure>';}).join('')+'</div>').join('');
fs.writeFileSync(path.join(D,'clips.html'),`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Les clips de la vidéo</title><style>
body{margin:0;background:#12101c;color:#e9e6f2;font:16px/1.45 -apple-system,system-ui,sans-serif;padding:32px 4vw 60px}h1{font-size:26px;margin:0 0 4px}p{color:#a49fbd;margin:0 0 10px}h2{font-size:18px;margin:34px 0 14px;color:#ffd84a}
.g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,430px),1fr));gap:22px}figure{margin:0}video{width:100%;aspect-ratio:16/9;display:block;border-radius:8px;background:#0c0a14}figcaption{padding:8px 2px 0}b,span,code{display:block}span{color:#a49fbd;font-size:14px}code{color:#767091;font-size:12px;margin-top:2px;overflow-wrap:anywhere}</style>
<h1>Les clips de la vidéo</h1><p>${n} clips sans son, 1920 × 1080, 60 images par seconde. Un clic pour lire.</p>${corps}</html>`);console.log(n+' clips'+(manque.length?' ; manquent : '+manque.join(', '):''));
