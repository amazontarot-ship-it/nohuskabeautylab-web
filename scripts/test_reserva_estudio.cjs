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
  ['limpieza-facial-barcelona','service',50,'kbeauty'],
  ['extensiones-pestanas-granollers','pelo-a-pelo',55,'extensiones-pelo-a-pelo'],
  ['pestanas-barcelona','pelo-a-pelo',55,'pelo-a-pelo'],
  ['micropigmentacion-cejas-granollers','microblading',257,'microblading'],
  ['micropigmentacion-cejas-barcelona','microblading',257,'microblading'],
  ['cejas-granollers','diseno-cejas',15,'diseno-cejas'],
  ['guia-tratamientos-nohuska','bcn-diseno-cejas-servicio',15,'diseno-cejas']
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
const html = read(facial);
assert.doesNotMatch(html,/streetAddress|postalCode|latitude|longitude|hasMap|maps\.google|Sagrada Familia|Sant Esteve|[0-9]{5} Barcelona/i);
assert.match(html,/<link href="https:\/\/nohuska\.com\/tratamientos\/limpieza-facial-barcelona\.html" rel="canonical"/);
const faq = graph(facial).find(n=>n['@type']==='FAQPage');
const visible = [...html.matchAll(/<summary>([^<]+)<\/summary><p>([^<]+)<\/p>/g)].map(m=>m.slice(1));
assert.equal(visible.length,4);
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
console.log('PASS: 8 reservas con importe y ciudad en HTML, JSON-LD y llms, valoración aparte, FAQ y privacidad BCN.');
