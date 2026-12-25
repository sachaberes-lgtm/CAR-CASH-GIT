/* LE STUDIO PHOTO : une session Chrome qui reste ouverte ; on lui envoie du code par HTTP (corps = fonction async (api, S)) */
import http from 'node:http';import fs from 'node:fs';
export default async function(api,a){const AF=Object.getPrototypeOf(async function(){}).constructor;const S={};
 await new Promise(fin=>{const srv=http.createServer((q,r)=>{let b='';q.on('data',d=>b+=d);q.on('end',async()=>{if(b.trim()==='FIN'){r.end('fini');srv.close();fin();return;}
   try{const v=await new AF('api','S','fs',b)(api,S,fs);r.end(typeof v==='string'?v:JSON.stringify(v===undefined?null:v));}catch(e){r.statusCode=500;r.end('ERREUR '+String(e&&e.stack||e).slice(0,1500));}});});
  srv.listen(+(a.port||8799),'127.0.0.1',()=>console.log('studio prêt'));});}
