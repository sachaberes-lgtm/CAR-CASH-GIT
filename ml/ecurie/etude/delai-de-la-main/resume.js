#!/usr/bin/env node
/* ===== LE RESUME DE LA QUESTION 1 : LES MESURES CLES, TRANCHE PAR TRANCHE, SACHA CONTRE LE TEMOIN ET L'ECHELLE (29/11/2026) =====
   Lit sorties/mesures.json (fait par mesurer.js) ; ecrit sorties/resume.txt et l'affiche (moins de quarante lignes).
   usage : node resume.js */
'use strict';
const fs=require('fs'),path=require('path');
const M=JSON.parse(fs.readFileSync(path.join(__dirname,'sorties','mesures.json'),'utf8'));
const CLES=[['avance','lag_pic_s'],['virage','depart_moy_s'],['virage','centre_moy_s'],['placement','lat_sup07'],['vitesse','v_sur_croisiere'],['vitesse','nitro_sol'],
  ['dosage','duree_coup_s'],['dosage','part_inverses'],['dosage','sens_par_s'],['dosage','travers'],['rattrapage','sorties_min_sol'],['rattrapage','part_mortelles']];
const P=['sacha','main-lente','temoin','reaction-50','reaction-0','sans-coups','machine'];
const L=['mesure | tranche | '+P.join(' | ')+'   (Sacha et temoin : intervalle a 95 % par tirage des parties)'];
for(const [g,k] of CLES)for(const tr of ['4-6','7-9','10-12','13-15','4-15']){if(tr!=='4-15'&&!['lag_pic_s','depart_moy_s','travers','part_mortelles','part_inverses'].includes(k))continue;
  const f=p=>{const o=M[g][tr][p];if(!o||o[k]==null)return '-';const ic=o[k+'_ic'];return o[k]+((p==='sacha'||p==='temoin')&&ic?'['+ic.join(';')+']':'');};
  L.push(k+' | '+tr+' | '+P.map(f).join(' | '));}
fs.writeFileSync(path.join(__dirname,'sorties','resume.txt'),L.join('\n')+'\n');console.log(L.join('\n'));
