"use strict";
// Owner's complete catalogue confirmed on 2026-12-08, independent of booking platforms.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file),'utf8');
const plain=s=>s.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const expected={
 'cejas-granollers':[
  ['Mantenimiento de cejas con depilación','10 €'],['Diseño de cejas personalizado con depilación','15 €'],['Tinte híbrido de cejas con visagismo','35 €'],['Laminado de cejas sin tinte','45 €'],['Natural Brow™ Firma','55 €'],
  ['Microblading','257 €'],['Nanoblading Firma','277 €'],['Powder Brows','287 €'],['Técnica mixta','327 €'],['Corrección de trabajos antiguos','Desde 350 €'],['Repaso a las 6-8 semanas','50 €'],['Retoque anual','177 €'],['Valoración personalizada','Gratis']],
 'pestanas-granollers':[
  ['Tinte de pestañas','10 €'],['Lifting coreano sin tinte','45 €'],['Lifting coreano con tinte vegano','55 €'],['Korean Gaze™ Firma','85 €'],['Primera puesta pelo a pelo o volumen','55 €'],['Relleno','35 €']],
 'micropigmentacion-labios-granollers':[
  ['Lip Blush · Candy Lips · Powder Lips','285 €'],['Labios 3D','325 €'],['Dark Lips · Neutralización','Desde 350 €'],['Repaso a las 6-8 semanas','60 €'],['Sesión adicional de neutralización','150 €'],['Retoque anual de labios','175 €'],['Valoración personalizada','Gratis'],['Hydra Lips','55 €'],['Hydra Lips Color','65 €'],['Bono Hydra Lips · 3 sesiones','145 €'],['Bono Hydra Lips Color · 3 sesiones','175 €']],
 'micropigmentacion-granollers':[
  ['Signature Freckles · pecas Firma','Desde 190 €'],['Micropigmentación Blush','Desde 297 €'],['Facial Contouring','Desde 350 €'],['Camuflaje de ojeras','Desde 297 €'],['Lunar de la suerte · Beauty Spot','65 €'],['Pack Dúo · 2 lunares','110 €'],['Pack Fortuna · 3 lunares','150 €'],['Valoración personalizada','Gratis']],
 'limpieza-facial-coreana-granollers':[
  ['K-Beauty Luxury Facial · Higiene facial vegana','50 €'],['Dermaplaning · Complemento K-Beauty','+15 €'],['K-Beauty + Dermaplaning · Silk Skin Ritual','65 €'],['Dermapen facial','85 €'],['Dermapen · Face & Neck','105 €'],['Dermapen · Rostro, cuello y escote','125 €'],['Bono Dermapen · 3 sesiones','225 €'],['Bono Dermapen · 5 sesiones','350 €'],['K-Beauty Skin Consulting · Rutina coreana personalizada','35 €'],['Valoración personalizada de la piel','Gratis'],['Nohuska · Luxury Skin Journey','135 €'],['Nohuska · Diamond Skin Journey','297 €']],
 'micropigmentacion-capilar-granollers':[
  ['Entradas','450 €'],['Coronilla','Desde 650 €'],['Densidad capilar localizada','Desde 550 €'],['Micropigmentación capilar completa','Desde 1.200 €'],['Densidad capilar femenina','Desde 750 €'],['Mantenimiento anual','Desde 250 €'],['Camuflaje de cicatrices localizadas','Desde 297 €'],['Camuflaje de cicatrices FUE','Desde 397 €'],['Camuflaje de cicatriz FUT/FUSS','Desde 497 €'],['Densificación después de injerto capilar','Desde 597 €'],['Valoración capilar personalizada','Gratis']],
 'nohuska-men-granollers':[
  ['Mantenimiento de cejas masculino','15 €'],['Diseño de cejas masculino Premium','25 €'],['Laminado de cejas masculino','45 €'],['Laminado con tinte híbrido','55 €'],['Laminado o alisado de bigote','49 €'],['K-Beauty Luxury Facial','50 €'],['Microblading','257 €'],['Nanoblading Firma','277 €'],['Powder Brows','287 €'],['Técnica mixta','327 €'],['Corrección de trabajos antiguos','Desde 350 €'],['Repaso a las 6–8 semanas','50 €'],['Retoque anual','177 €'],['Men Essential','72 €'],['Men Signature','90 €'],['Men Total','137 €'],['Men Diamond','177 €']]
};
// Check the links independently of the generator, including links on pages
// whose general WhatsApp destination changes with the selected technique.
const rateIds=new Set();
const brows=require('./test_laminado.cjs');
function checkRates(card,prices,men=false){
 const rates=[...card.matchAll(/<a href="(https:\/\/wa\.me\/[^"]+)" data-fixed-consultation="" data-rate-id="([^"]+)" data-service="([^"]+)" data-contact-intent="([^"]+)"[^>]*>/g)];
 assert.equal(rates.length,prices.length);
 rates.forEach(([tag,href,id,service,intent],index)=>{
   const price=prices[index],u=new URL(href),text=u.searchParams.get('text');
   assert.equal(u.pathname,'/34624011715');
   assert(!rateIds.has(id)&&id===service&&/^[a-z0-9-]+$/.test(id),id);
   rateIds.add(id);
   assert.doesNotMatch(text,/undefined|null/,id);
   if(card===smile){
     assert(!text.includes('Granollers')&&text.includes('WEB-'+id.toUpperCase()+'-SIN-ESPECIFICAR-'),id);
     for(const city of ['Granollers','Barcelona']){
       const local=tag.match(new RegExp('data-href-'+city.toLowerCase()+'="([^"]+)"'))?.[1];
       const link=new URL(local),message=link.searchParams.get('text');
       assert.equal(link.origin+link.pathname,'https://wa.me/34624011715');
       assert(message.includes('en '+city)&&message.includes('WEB-'+id.toUpperCase()+'-'+city.toUpperCase()+'-'),id);
       assert(!message.includes(city==='Barcelona'?'Granollers':'Barcelona'),id);
       const amount=city==='Granollers'?price:require('./tarifas.cjs').tarifa('barcelona',id).price;
       assert(amount==='Tras valoración'||message.includes('('+amount+')'),id);
     }
   }else assert(text.includes('Granollers'),id);
   assert(!text.includes('Barcelona ciudad'),id+' debe solicitar cita en Granollers');
   if(men)assert(text.includes('Nohuska Men'),id);
   if(brows.codes.includes(id))assert.equal(text,brows.message('granollers',id),id);
   else if(card===smile)assert(!text.includes('€'),id+' sin sede');
   else if(price!=='Tras valoración')assert(text.includes('('+price+')'),id);
   if(/^(Desde |Tras valoración|Gratis)/.test(price)||/^dermapen-|skin-journey$|^men-diamond$|^capilar-/.test(id)){
     assert.equal(intent,'valuation',id);
     assert.match(text,/valoración/i);
   }else assert.equal(intent,'appointment',id);
 });
}
const smile=read('smile.html');
let count=0;
for(const [file,rows] of Object.entries(expected)){
 const html=read('tratamientos/'+file+'.html');
 const carta=html.match(/<section\b[^>]*id="carta"[^>]*>([\s\S]*?)<\/section>/)?.[1];assert(carta,file);
 checkRates(carta,rows.map(r=>r[1]),file==='nohuska-men-granollers');
 const actual=[...carta.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].filter(m=>m[1].includes('class="amount"')).map(m=>[
  plain(m[1].match(/class="name">([\s\S]*?)<\/span>\s*<span class="amount"/)[1]),
  plain(m[1].match(/class="amount">([\s\S]*?)<\/span>/)[1])]);
 assert.deepEqual(actual,rows,file+': every treatment/price pair must match the owner list');count+=rows.length;
}
const smilePrices=['55 €','80 €','105 €','125 €','65 €','85 €','95 €','Desde 125 €','Tras valoración'];
assert.deepEqual([...smile.matchAll(/class="pack-price">([^<]+)<\/span>/g)].map(m=>m[1]),smilePrices);count+=smilePrices.length;
checkRates(smile,smilePrices);
assert.equal(rateIds.size,87);
const general=read('tratamientos/micropigmentacion-cejas-granollers.html'),men=read('tratamientos/nohuska-men-granollers.html');
// El mínimo de la primera sesión también aparece fuera de las cartas de precios.
for(const file of ['llms.txt','navidad-2026.html',...['cejas-granollers','cejas-valles-oriental',
  'guia-tratamientos-nohuska','micropigmentacion-granollers','micropigmentacion-barcelona',
  'micropigmentacion-cejas-granollers','micropigmentacion-cejas-barcelona','nohuska-men-granollers'
].map(slug=>'tratamientos/'+slug+'.html')]){
 const html=read(file);
 assert.doesNotMatch(html,/microblading(?: manual| masculino)?(?: · |: |%20(?:manual%20)?(?:%28|\()| \()277(?: €|%20%E2%82%AC)|nanoblading(?: manual)?(?: · |: |%20(?:manual%20)?(?:%28|\()| \()257(?: €|%20%E2%82%AC)/i,file);
 assert(html.includes(file.endsWith('-barcelona.html')?'279 €':'257 €'),file+': tarifa inicial de cejas');
}
for(const [id,label] of [['microblading','Microblading manual · 257 €'],['nanoblading','Nanoblading manual · 277 €'],['powder-brows','Powder Brows · 287 €'],['tecnica-mixta','Técnica mixta · 327 €'],['correccion','Corrección de un trabajo antiguo · Desde 350 €'],['repaso-nohuska','Repaso de Nohuska a las 6-8 semanas · 50 €']])assert.equal(general.match(new RegExp('<option\\b(?=[^>]*id="opcion-'+id+'")[^>]*>([^<]+)</option>'))?.[1],label);
assert(men.includes('Diseño de cejas masculino Premium · 25 €'));assert(men.includes('Laminado o alisado de bigote · 49 €'));
for(const file of ['cejas-granollers','cejas-valles-oriental','micropigmentacion-cejas-granollers','micropigmentacion-cejas-barcelona','guia-tratamientos-nohuska','micropigmentacion-barcelona','nohuska-men-granollers']){
 const html=read('tratamientos/'+file+'.html');
 // Las únicas menciones de 325 € en la guía son los dos «desde» de rostro,
 // en el nombre del enlace, su etiqueta accesible y su acción estructurada.
 const facial=/(?:Blush|Camuflaje de ojeras|camuflaje en Barcelona) · [Dd]esde 325 €/g;
 const guide=file==='guia-tratamientos-nohuska';
 if(guide)assert.equal((html.match(facial)||[]).length,6);
 assert(!/\b(?:230|297|48|18)\s*€/.test(guide?html.replace(facial,''):html),file+': no obsolete brow/moustache prices');
}
const graph=html=>[...html.matchAll(/type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(m=>{const data=JSON.parse(m[1]);return data['@graph']||[data]});
for(const [slug,price] of [['camuflaje-ojeras-granollers','297'],['facial-contouring-granollers','350'],['micropigmentacion-blush-granollers','297']]){
 const html=read('tratamientos/'+slug+'.html'),faq=graph(html).find(n=>n['@type']==='FAQPage');
 const answer=faq.mainEntity.find(q=>q.name.startsWith('¿Cuánto cuesta')).acceptedAnswer.text;
 assert(answer.includes('desde '+price+' €'),slug+': confirmed minimum, not a fixed total');
 assert(html.includes('<p>'+answer+'</p>'),slug+': visible and structured prices agree');
 assert(!html.includes('El precio es a valoración'),slug+': old price wording removed');
}
for(const [id,price] of [['microblading','257.00'],['nanoblading','277.00']])assert.equal(graph(general).find(v=>v['@id']?.endsWith('#'+id)).offers.price,price);
const bigote=read('tratamientos/laminado-bigote-granollers.html');assert.equal(graph(bigote).find(v=>v['@type']==='Service').offers.price,'49.00');
for(const link of bigote.matchAll(/href="(https:\/\/wa\.me\/[^\"]+)"/g))assert(!new URL(link[1]).searchParams.get('text').includes('48 €'));
const lips=read('tratamientos/micropigmentacion-labios-granollers.html');assert(graph(lips).find(v=>v['@type']==='Service').offers.description.includes('Dark Lips: desde 350 €.'));
const llms=read('llms.txt');for(const text of ['Microblading: 257 €. Nanoblading manual: 277 €','Powder Brows: 287 €. Técnica mixta: 327 €','Neutralización Dark Lips: desde 350 €.','Premium con visagismo, diseño personalizado y depilación 25 €','49 €, unos 50 minutos'])assert(llms.includes(text),text);
for(const file of ['tratamientos/lifting-pestanas-granollers.html','tratamientos/pestanas-granollers.html','tratamientos/guia-tratamientos-nohuska.html','guias/lifting-o-extensiones-pestanas.html','tratamientos/pestanas-valles-oriental.html','tratamientos/pestanas-barcelona.html','llms.txt']){
 const html=read(file);assert(!/45 (?:minutos|min aprox)/.test(html),file+': lifting appointment now 1 hour');
 assert(/1 hora|1 h aprox/.test(html),file+': appointment duration');
 if(/(?:lifting|pestanas)-granollers/.test(file))assert(html.includes('5–6 semanas'),file+': indicative result');
}
// Retirada selectiva: mantener el historial, nunca proponer el servicio en el catálogo activo.
const publicFiles=['','tratamientos','guias','pecas'].flatMap(dir=>fs.readdirSync(path.join(root,dir))
  .filter(n=>n.endsWith('.html')).map(n=>path.posix.join(dir,n)));
for(const f of [...publicFiles,'llms.txt','sitemap.xml','assets/nohuska-conversiones.js']){
  const doc=read(f);
  assert(!/click(?:[-+ _]|%20|%2d)*lash/i.test(doc),f+': oferta retirada');
  assert(!/extensiones de pestañas (?:en Granollers )?desde 35 €/i.test(doc),f+': precio de mantenimiento como primera puesta');
}
const extPage=read('tratamientos/extensiones-pestanas-granollers.html');
for(const [city,html] of [['granollers',extPage],['barcelona',read('tratamientos/pestanas-barcelona.html')]]){
  const {price,url}=require('./tarifas.cjs').tarifa(city,'retirada-extensiones');
  assert.equal(price,city==='barcelona'?'20 €':'15 €',city+': la retirada se cobra aparte');
  assert(html.includes('id="retirada"'),city+': enlace a la retirada');
  const msg=new URL(url).searchParams.get('text');
  assert(msg.includes(price)&&msg.includes('WEB-RETIRADA-EXTENSIONES-'+city.toUpperCase()+'-'),city);
  assert(html.includes('href="'+url+'"'),city+': cita para la retirada con su tarifa');
}
for(const code of ['primera-puesta','fox-eye','cat-eye','anime','medusa','natural']){
  const service='extensiones-'+code;
  const tags=[...extPage.matchAll(/<a [^>]+>/g)].map(m=>m[0]).filter(tag=>tag.includes('data-service="'+service+'"'));
  assert.equal(tags.length,1,service);
  assert(tags[0].includes('data-extension-type="'+service.replaceAll('-','_')+'"'));
  const u=new URL(tags[0].match(/href="([^"]+)"/)[1]);
  assert.equal(u.origin+u.pathname,'https://wa.me/34624011715');
  const msg=u.searchParams.get('text');
  assert(msg.includes('55 €')&&msg.includes('WEB-'+service.toUpperCase()+'-GRANOLLERS-'),service);
}
console.log('PASS: '+count+' owner-confirmed catalogue prices, distinct general/Men design fees, selectors, structured offers, WhatsApp and llms.txt.');
