/* Les groupes d'écrans du tour (outils/banc-ecrans/tour.cjs) : chaque groupe part d'une page fraîche, sur l'accueil. */
const ESC="document.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',key:'Escape',bubbles:true}));";
module.exports={
  async menus(b){const {js,tap,prend,defile,ferme,accueil,at}=b;
    await prend('01-accueil');
    await js("__mGo('set')",1200);await prend('04-reglages');await defile('#mSet .c6Corps',9999);await prend('05-reglages-bas');
    await js("document.querySelector('#mSet [data-m=exp]').click()",900);await prend('06-f-sauvegarde');await js("document.querySelector('#modale.on .modB .pbtn').click()",350);await prend('10-toast');await ferme();
    await js("document.querySelector('#mSet [data-m=code]').click()",900);await prend('07-f-code');await ferme();
    await js("document.querySelector('#mSet [data-m=wipe]').click()",1100);await prend('08-f-effacer');await ferme();
    await js("document.querySelector('#mSet [data-m=conf]').click()",900);await prend('09-confidentialite');await js("var c=document.querySelector('#confFen');c&&c.querySelector('.pbtn,[role=button],button').click()",500);
    await js("__mGo('shop')",1500);await prend('11-achat');await js("var o=document.querySelector('#mShop [data-m=shopSoon][data-car]');o&&o.click()",1500);await prend('13-achat-fenetre');await js(ESC,900);await defile('#mShop',9999);await prend('12-achat-bas');
    await accueil();await js("dbgSerie('ecran',3)",3800);await prend('14-serie');await js("var k=document.querySelector('#serieW .swBt');k&&k.click()",900);
    await js("dbgSerie('ecran',7)",6800);await prend('15-serie-7');},
  async profil(b){const {js,tap,prend,accueil}=b;
    await js("dbgProfil()",1200);await prend('20-profil');await js("document.querySelector('#prof .pfChg').click()",1200);await prend('21-plaque');
    await js("dbgPlaque('clavier',"+Math.round(b.h*.42)+")",500);await prend('22-plaque-clavier');},
  async garage(b){const {js,tap,prend,at}=b;
    await tap('#mHome [data-m="garage"]',3200);await prend('30-garage');
    await tap('#gvCof',2400);await prend('31-inventaire');
    let i=2;for(const t of ['voiture','peinture','aile','trainee','figure']){if(await tap('.gTab[data-tab="'+t+'"]',2600))await prend('3'+(i++)+'-inv-'+t);}
    await tap('#gvCof',1400);await tap('#gShopBas',5200,.82,.84);await prend('40-boutique');
    i=1;for(const c of ['voiture','peinture','aile','trainee','figure','achat']){if(await b.ev("!!document.querySelector('#gBqCats [data-c=\""+c+"\"]')"))if(await tap('#gBqCats [data-c="'+c+'"]',2200))await prend('4'+(i++)+'-bq-'+c);}
    await tap('#gBqPan .bqK.b-legendaire',3000);await prend('48-bq-legendaire');await tap('#gBqCats [data-c="voiture"]',1800);await tap('#gBqPan .bqK.vo:not(.acq)',3200);await prend('46-bq-a-vendre');await js("var b=document.getElementById('gBuy');b&&b.click()",2600);await prend('47-bq-achetee');},
  async missions(b){const {js,tap,prend}=b;
    await tap('#mHome [data-m="garage"]',3000);await tap('#gvMis',2600);await prend('50-missions');
    await js("dbgCadeau('pret')",1500);await prend('52-missions-cadeau');
    await b.defile('#gMis',9999);await prend('51-missions-bas');},
  async fetes(b){const {js,prend,at}=b;
    await js("dbgFeteCaisse(5)",3600);await prend('55-fete-caisse');await b.charge();
    await js("dbgRevelation('legendaire')",4200);await prend('56-revelation');await b.dort(3500);await prend('57-revelation-fin');await b.charge();
    await js("dbgRevelation('ligue b')",4200);await prend('58-ligue');await b.dort(3500);await prend('59-ligue-fin');},
  async course(b){const {js,prend,at,tap}=b;
    await js("dbgJouer()",500);await at("dbgChance().mode==='drive'&&!dbgChance().gameOver&&dbgChance().t>1.2",30000);await prend('60-course');
    await js("dbgLeFil('TONNEAU +45')",350);await prend('61-course-fil');
    await js("__panBascule()",1300);await prend('62-pause');
    await js("document.querySelector('#tPanel [data-a=quit]').click()",900);await prend('63-f-quitter');await b.ferme();
    await js("document.querySelector('#tPanel [data-a=reset]').click()",900);await prend('64-f-recommencer');await b.ferme();
    await js("document.querySelector('#tPanel [data-a=tous]').click()",1200);await prend('65-pause-reglages');await js("document.querySelector('#mSet .mBack').click()",900);
    await js("__panBascule()",900);
    await js("dbgChance('t',45);dbgChance('$',8200);dbgChance('mort')",3600);await prend('66-mort-offre');
    for(let i=0;i<6;i++){const st=await b.ev("(document.querySelector('#mvW.on')?'mv':document.querySelector('#serieW.on')?'serie':'')");if(!st)break;if(i<2)await prend('67-mort-'+st);await js(ESC,1300);}
    await b.dort(9000);await prend('68-mort');},
  async coffres(b){const {js,prend,at}=b;
    await js("dbgJouer()",500);await at("dbgChance().mode==='drive'&&!dbgChance().gameOver&&dbgChance().t>0.8",30000);
    await js("dbgCoffre(2,'sac');dbgChance('t',5);dbgChance('mort')",500);
    await at("(function(){var c=dbgCoffre();if(/serieW|m2rev|mvW/.test(c.bloque))"+ESC+"return c.ouvert&&c.etat==='libre'})()",25000);await b.dort(700);await prend('70-coffres');
    await js("document.querySelector('#coffreM .cfInfo').click()",600);await prend('71-coffres-chances');await js("document.querySelector('#coffreM .cfChances').click()",400);
    await js("document.querySelectorAll('#coffreM .cfCar')[1].click()",300);await at("dbgCoffre().etat==='fini'",14000);await b.dort(700);await prend('72-coffres-gain');},
  async ecole(b){const {js,prend,at}=b;
    await b.charge(null,'&lecon=non');await js("dbgBienvenue('raz')",300);await js("dbgJouer()",500);await b.dort(6500);await prend('75-ecole-titre');
    await js("dbgTuto('etape')",1200);await prend('76-ecole-1');await js("dbgTuto(1)",1200);await prend('77-ecole-2');await js("dbgTuto(3)",1200);await prend('78-ecole-3');
    await js("dbgTuto('permis')",2600);await prend('79-permis');},
  async survivant(b){const {js,prend,at,ferme}=b;
    await js("dbgMultiEcran('muChoix')",3000);await prend('80-su-choix');
    await js("dbgMultiEcran('muEntree')",2000);await prend('81-su-entree');
    await js("var c=document.querySelector('#muProg [data-cl=\"B\"]');c&&c.click()",900);await prend('82-su-classe-b');
    await js("var d=document.getElementById('muDefMini');d&&!d.hidden&&d.click()",900);await prend('83-su-defis');await js("dbgMultiEcran('muChoix');dbgMultiEcran('muEntree')",700);await js("var d=document.getElementById('muDefMini');d&&d.getAttribute('aria-expanded')==='true'&&d.click()",400);
    await js("document.getElementById('muFeuille').hidden=false",700);await prend('84-su-prive');await js("document.getElementById('muFeuille').hidden=true",200);
    await js("dbgModeration('regles')",900);await prend('85-su-regles');await ferme();
    await js("dbgMuEcrans('recherche')",2200);await prend('86-su-recherche');
    await js("document.querySelector('#muPlaces [data-mid=b1]').click()",900);await prend('87-su-pilote');
    await js("document.querySelector('#modale .pb-red').click()",300);await b.dort(500);await js("var q=document.querySelector('#modale.on .pb-red');q&&q.click()",900);await prend('88-su-signaler');
    await js("document.querySelectorAll('#modale.on .modB .pbtn')[0].click()",1200);await prend('89-su-signale');await ferme();
    await js("dbgMuEcrans('trouve')",1800);await prend('90-su-trouve');
    await js("dbgMultiEcran('muSalle')",1200);await prend('91-su-salle');
    await js("dbgMuEcrans('fin',{rang:3,n:8,raison:'survivant',dernier:{d:12,p0:40,p:52,c0:1,c:1,prime:5000}})",3000);await prend('92-su-fin3');
    await js("dbgMuEcrans('fin',{rang:1,n:8,raison:'survivant',dernier:{d:22,p0:60,p:82,c0:1,c:1,prime:20000}})",3000);await prend('93-su-fin1');
    await js("dbgMuEcrans('fin',{rang:6,n:8,raison:'bots_seuls',dernier:{d:-6,p0:30,p:24,c0:1,c:1}})",3000);await prend('94-su-fin6');
    await js("dbgMultiEcran(null);dbgMultiEcran('verdict')",1800);await prend('95-su-elimine');
    await js("dbgMultiEcran('muAband')",1000);await prend('96-su-abandon');
    await js("dbgMultiEcran('muPerdu')",1000);await prend('97-su-perdu');
    await js("dbgMultiEcran(null);dbgPodium({joueurs:8,place:2,pieces:4200,gains:{prime:8000,d:14,p0:40,p:54,c0:1,c:1}})",500);await b.dort(9000);await prend('98-su-podium');if(b.lg==='en')console.log(b.cle,'SURVIVANT sans anglais :',await b.ev('JSON.stringify(window.dbgMuLangue?dbgMuLangue().manque:[])'));},
  async survcourse(b){const {js,prend,at}=b,et=()=>b.ev("(function(){var v=document.querySelector('#multi .muP.on');return (v?v.id:'')+'|'+dbgChance().mode})()");
    await js("dbgMultiEcran('muEntree')",1500);await js("document.getElementById('muJouerClasse').click()",3000);await prend('a0-sc-recherche');
    for(let i=0;i<30;i++){await b.dort(500);if(/^muRecherche/.test(await et())&&await b.ev("/TROUV|FOUND/.test(document.getElementById('muRechT').textContent)")){await b.dort(700);await prend('a1-sc-trouvee');break;}}
    await at("!document.querySelector('#multi .muP.on')",30000);await b.dort(1500);await prend('a2-sc-grille');await b.dort(5000);await prend('a3-sc-decompte');
    await b.dort(9000);await prend('a4-sc-course');await js("__panBascule()",1200);await prend('a5-sc-abandon');await js("var n=document.getElementById('muAbandNon');n&&n.click()",1500);
    await js("dbgChance('mort')",2600);await prend('a6-sc-elimine');await b.dort(5000);await prend('a7-sc-spectateur');await js("var q=document.getElementById('muSpectQuit');q&&q.click()",2500);await prend('a8-sc-apres');if(b.lg==='en')console.log(b.cle,'SURVIVANT (course) sans anglais :',await b.ev('JSON.stringify(window.dbgMuLangue?dbgMuLangue().manque:[])'));}
};
