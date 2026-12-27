'use strict';
// Cada cita publicada se puede seguir desde la ficha, el grafo y el índice de consultas.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const facial = require('./facial_barcelona.cjs').file;
const site = 'https://nohuska.com/';
const read = file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8').replace(/\r/g,'');
const graph = file=>[...read(file).matchAll(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)]
  .flatMap(m=>JSON.parse(m[1])['@graph']||[JSON.parse(m[1])]);
const routes = [
  ['limpieza-facial-coreana-granollers','service',50,'kbeauty'],
  ['limpieza-facial-barcelona','service',75,'kbeauty'],
  ['extensiones-pestanas-granollers','pelo-a-pelo',55,'extensiones-pelo-a-pelo'],
  ['pestanas-barcelona','pelo-a-pelo',65,'pelo-a-pelo'],
  ['micropigmentacion-cejas-granollers','microblading',257,'microblading'],
  ['micropigmentacion-cejas-barcelona','microblading',279,'microblading'],
  ['cejas-granollers','diseno-cejas',15,'diseno-cejas'],
  ['guia-tratamientos-nohuska','bcn-diseno-cejas-servicio',20,'diseno-cejas']
];
const directory = read('llms.txt').split('## Consultas por tratamiento y estudio')[1].split('## ')[0];
const links = [...directory.matchAll(/\]\((https:\/\/wa\.me\/[^)]+)\)/g)].map(m=>m[1]);
assert.equal(new Set(links).size,8);
for (const [slug,anchor,price,code] of routes) {
  const file = 'tratamientos/'+slug+'.html';
  const ns = graph(file);
  const city = slug.endsWith('-granollers') ? 'Granollers' : 'Barcelona';
  const service = ns.find(n=>n['@id']===site+file+'#'+anchor);
  assert.equal(service['@type'],'Service',slug);
  const offer = service.offers.price ? service.offers :
    ns.find(n=>n['@id']===site+file+'#service').offers.find(o=>o['@id']===service.offers['@id']);
  assert.equal(offer.priceCurrency,'EUR',slug);
  assert.equal(Number(offer.price),price,slug);
  const action = service.potentialAction.target ? service.potentialAction :
    ns.find(n=>n['@type']==='CollectionPage').potentialAction.find(a=>a['@id']===service.potentialAction['@id']);
  const url = new URL(action.target);
  assert.equal(url.origin+url.pathname,'https://wa.me/34624011715');
  const message = url.searchParams.get('text');
  assert(message.includes(price+' €') && message.includes(city==='Barcelona'?'Barcelona ciudad':city),message);
  assert(message.endsWith('WEB-'+code.toUpperCase()+'-'+city.toUpperCase()+'-DIRECTO-O-DESCONOCIDO'),slug);
  assert(links.some(link=>new URL(link).searchParams.get('text')===message),slug);
  const tags = read(file).match(/<a [^>]+>/g);
  assert(tags.some(t=>t.includes('href="'+action.target+'"') && t.includes('data-contact-intent="appointment"')),slug);
}
// En las cuatro fichas, la cita de texto lleva al mismo chat que el botón principal.
// Comprobación independiente de las tarifas y de la procedencia, sin enviar mensajes.
for(const [slug,id,price,code] of routes.filter(([,id,amount])=>[50,75].includes(amount)||id==='microblading')){
  const file='tratamientos/'+slug+'.html';
  const page=graph(file).find(n=>n['@type']==='WebPage');
  const service=graph(file).find(n=>n['@id']===site+file+'#'+id);
  const anchor=read(file).match(/<a [^>]+data-cta-position="reserva-local-[^"]+"[^>]*>/g);
  assert.equal(anchor?.length,1,file);
  const city=slug.endsWith('-barcelona')?'barcelona':'granollers';
  const snippets=[...read(file).matchAll(/<meta content="([^"]*)" (?:name="(?:twitter:)?description"|property="og:description")/g)].map(m=>m[1]);
  assert.deepEqual(snippets,Array(3).fill(page.description),file);
  assert(page.description.toLowerCase().includes(city) && page.description.includes(price+' €') && page.description.includes('WhatsApp'),file);
  assert(page.description.length<=165,file);
  for (const attr of ['data-contact-intent="appointment"','data-fixed-consultation=""',
    'data-service="'+code+'"','data-studio-city="'+city+'"','href="'+service.potentialAction.target+'"'])
    assert(anchor[0].includes(attr),file+' · '+attr);
  const request=page.potentialAction[0];
  assert.equal(request.target,service.potentialAction.target);
  assert.equal(request.object['@id'],service['@id']);
  assert.match(request.name,/por WhatsApp$/);
  assert(!read(file).match(/href="https?:\/\/[^"]*(?:booksy|treatwell)/i));
  const faqs=graph(file).find(n=>n['@type']==='FAQPage').mainEntity;
  const answer=faqs.find(q=>q.name.startsWith(code==='kbeauty'?'¿Cuánto cuesta':'¿Qué incluyen los 257') ||
    q.name.startsWith('¿Cuánto cuestan el microblading')).acceptedAnswer.text;
  assert(answer.toLowerCase().includes(city),file);
  assert(answer.includes(price+' €'),file);
  if(code==='kbeauty')assert.match(answer,/60 minutos.*vegana.*masaje facial, cervical y capilar/);
  else assert.match(answer,city==='barcelona'?/80 €.*6[-–]8 semanas|6[-–]8 semanas.*80 €/:/50 €.*6[-–]8 semanas|6[-–]8 semanas.*50 €/);
}
const html = read(facial);
const salon=graph(facial).find(n=>n['@id']===site+'#barcelona');
assert.equal(salon.address.streetAddress,'Carrer de Provença, 238, bajos 2');
assert.equal(salon.address.postalCode,'08008');
assert.equal(salon.address.addressLocality,'Barcelona');
assert.equal(salon.url,site+'barcelona.html');
assert.doesNotMatch(html,/latitude|longitude|Sagrada Fam[ií]lia|\b(?!08008)\d{5} Barcelona/i);
assert.doesNotMatch(html.match(/<main\b[^]*?<\/main>/)[0],/Sant Esteve|08402|cómo llegar por privado/i);
assert.equal(graph(facial).find(n=>n['@id']===site+facial+'#service').provider['@id'],site+'#barcelona');
assert.match(html,/<link href="https:\/\/nohuska\.com\/tratamientos\/limpieza-facial-barcelona\.html" rel="canonical"/);
const faq = graph(facial).find(n=>n['@type']==='FAQPage');
const visible = [...html.matchAll(/<summary>([^<]+)<\/summary><p>(.*?)<\/p>/g)].map(m=>[m[1],m[2].replace(/<\/?a\b[^>]*>/g,'')]);
assert.equal(visible.length,5);
assert(visible.some(([q,a])=>q.includes('masculina')&&a.includes('75 €')&&a.includes('60 minutos')&&a.includes('masaje facial, cervical y capilar')));
assert.deepEqual(visible,faq.mainEntity.map(q=>[q.name,q.acceptedAnswer.text]));
const consultation = graph(facial).find(n=>n['@id']===site+facial+'#valoracion');
assert.equal(consultation.offers.price,'0.00');
assert(!links.includes(consultation.potentialAction.target));
assert(html.includes('href="'+consultation.potentialAction.target+'"'));
for (const [,target] of html.matchAll(/<a [^>]+href="(\/[^"]+)"/g)) {
  const [file,id] = target.slice(1).split('#');
  const body = read(file||'index.html');
  if (id) assert(body.includes('id="'+id+'"'),target);
}
const brows = read('tratamientos/micropigmentacion-cejas-barcelona.html');
assert(brows.includes('href="#valoracion"'));
assert(!brows.includes('micropigmentacion-cejas-granollers.html#valoracion-gratuita'));
for (const file of ['micropigmentacion-cejas-barcelona','pestanas-barcelona']) {
  const page = graph('tratamientos/'+file+'.html').find(n=>n['@type']==='WebPage');
  assert(page.mentions.length>1 && page.mentions.every(r=>!r['@id'].includes('-granollers.html#')));
}
console.log('PASS: 8 reservas con importe y ciudad en HTML, JSON-LD y llms, valoración aparte, FAQ y ubicación pública BCN.');
