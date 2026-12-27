'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const local = require('./local17.cjs');
const reserva = require('./reserva_estudio.cjs');
const micro = require('./microblading.cjs');
const facial = require('./facial_barcelona.cjs');
const bcn = require('./barcelona.cjs');
const root = path.resolve(__dirname,'..');
const read = f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r/g,'');
const site = 'https://nohuska.com/';
const guide = 'tratamientos/guia-tratamientos-nohuska.html';
const pmu = 'tratamientos/micropigmentacion-cejas-granollers.html';
const graph = (f,html=read(f))=>[...html.matchAll(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)]
  .map(m=>JSON.parse(m[1])).flatMap(j=>j['@graph']||[j]);
const baseline = '0e2557a8f147d1e61acfd90abc6204058f101095';
const urls = [...read('sitemap.xml').matchAll(/<loc>https:\/\/nohuska\.com\/([^<]*)<\/loc>/g)]
  .map(m=>m[1]||'index.html');
const languages=require('./brow_routes.cjs').entries.map(e=>e.file);
assert.equal(languages.length,4);
for(const f of languages)assert(urls.includes(f));
assert.equal(urls.length,61);
assert.equal(new Set(urls).size,61);
const carta='tratamientos/carta-barcelona.html';
assert(urls.includes(carta));
assert.equal(read(carta),require('./carta_barcelona.cjs').render());
assert(urls.includes(facial.file));
assert(urls.includes('barcelona.html'));
assert.equal(read('barcelona.html'),bcn.render());
const browsBCN=require('./test_laminado.cjs').file;
assert(urls.includes(browsBCN));
assert.equal(read(browsBCN),require('./laminado.cjs').render());
const established = urls.filter(f=>!languages.includes(f)&&f!=='barcelona.html'&&f!==browsBCN&&f!==carta);
const files = established.filter(f=>f!==facial.file).concat('sitemap.xml');
// Verificar cada lote contra la versión publicada antes de aplicar el siguiente.
function snapshot(revision,paths) {
  const batch = execFileSync('git',['cat-file','--batch'],{
    cwd:root,input:paths.map(f=>revision+':'+f+'\n').join(''),maxBuffer:20e6
  });
  let offset=0;
  return new Map(paths.map(file=>{
    const end=batch.indexOf(10,offset);
    const size=Number(batch.subarray(offset,end).toString().split(' ')[2]);
    assert(size,revision+':'+file);
    const html=batch.subarray(end+1,end+size+1).toString().replace(/\r/g,'');
    offset=end+size+2;
    return [file,html];
  }));
}
const original=snapshot(baseline,files);
const previousLocations=snapshot('a158233',files);
const published=snapshot('c65223a434a73345f4b947bd1d11d5a5e79c6728',files.concat('llms.txt'));
const bookings=snapshot('5387f12d04df25d03b00e15dbef655c93330a053',files.concat(facial.file,'llms.txt'));
const manual=snapshot('3ada89821e7c2f34b7069e4b70406d224b50a2e5',files.concat(facial.file));
const updated=require('./refuerzo_local.cjs');
const extensions=require('./extensiones_local.cjs');
const brows=require('./cejas_local.cjs');
const signature=require('./signature_freckles.cjs');
const scalpNow=require('./capilar_local.cjs');
const lift=require('./lifting_local.cjs');
const liftBefore=snapshot('804bbfd026c62d22028fac9f35a9e69d6edebe8b',[...lift.pages]);
for(const [file,before] of liftBefore){
  const bodyWithoutAnswers=h=>h.slice(h.indexOf('<body')).replace(/(<details><summary>[^<]+<\/summary><p>)[^]*?(<\/p><\/details>)/g,'$1$2');
  const withFallback=require('./recuperacion.cjs').format(file,extensions.format(file,before));
  assert.equal(bodyWithoutAnswers(read(file)),bodyWithoutAnswers(bcn.format(file,withFallback)),'Misma interfaz: '+file);
  const contacts=h=>h.match(/<a [^>]+href="(?:tel:|https:\/\/wa.me\/)[^>]+>[^]*?<\/a>/g);
  assert.deepEqual(contacts(read(file)),contacts(bcn.format(file,withFallback)),'Mismas reservas por sede: '+file);
}
// La plantilla compartida de pestañas ya incorpora el pie actualizado de las dos sedes.
assert.equal(bcn.format(facial.file,bookings.get(facial.file)),bcn.format(facial.file,facial.renderBase()));
for(const [file,previous] of manual){
  const apply=file==='sitemap.xml'
    ?xml=>require('./men360.cjs').sitemap(scalpNow.sitemap(signature.sitemap(brows.sitemap(extensions.sitemap(lift.sitemap(updated.sitemap(xml)))))))
    :html=>require('./men360.cjs').format(file,scalpNow.format(file,signature.format(file,brows.format(file,extensions.format(file,lift.format(file,updated.format(file,html)))))));
  assert.equal(read(file),apply(previous),'Integración de las rutas locales '+file);
  assert.equal(read(file),apply(read(file)),'Idempotencia de las rutas locales '+file);
}
const fixed = /<(?:link|img|video|source|script src|select|option|button|input)\b[^>]*>|<(nav|h1|style|title)\b[^>]*>[^]*?<\/\1>|<a [^>]*href="(?:tel:|https:\/\/wa\.me\/)[^"]*"[^>]*>/g;
// test_expansion comprueba el importe exacto de las tres reservas de Barcelona.
const controls=doc=>(doc.match(fixed)||[]).filter(tag=>!tag.includes('data-cta-position="directo-'))
  .map(tag=>/data-cta-position="sede-(microblading|pelo-a-pelo|volumen)"/.test(tag)
    ? tag.replace(/href="https:\/\/wa\.me\/[^"]+"/,'href="whatsapp"') : tag);
function checkLink(href) {
  const url = new URL(href,site);
  assert.equal(url.origin,'https://nohuska.com');
  const target=url.pathname.slice(1)||'index.html';
  if(['aviso-legal.html','cookies.html','privacidad.html','opina.html'].includes(target)){
    assert(!urls.includes(target));
    assert.match(read(target),/<meta name="robots" content="noindex,follow"/);
  }else assert(urls.includes(target),target);
  if (url.hash) assert.equal(read(target).split(' id="'+url.hash.slice(1)+'"').length,2,href);
}
for (const file of files) {
  const prior=original.get(file), h=published.get(file), previous=bookings.get(file), current=read(file);
  if (file==='sitemap.xml') {
    assert.equal(h,local.sitemap(prior));
    assert.equal(h.split('<lastmod>2026-12-17</lastmod>').length-1,local.pages.size);
    assert.equal(previous,reserva.sitemap(h));
    assert.equal(previous,reserva.sitemap(previous),'Idempotencia sitemap de reservas');
    assert.equal(manual.get(file),micro.sitemap(previous));
    assert.equal(manual.get(file),micro.sitemap(manual.get(file)),'Idempotencia sitemap de microblading');
    continue;
  }
  assert.equal(h,local.format(file,prior),file);
  assert.equal(h,local.format(file,h),'Idempotencia '+file);
  assert.deepEqual(h.match(fixed),prior.match(fixed),file);
  // El enlace de diseño de 2026-12-17 debe leerse de la guía de ese mismo lote.
  assert.equal(previous,reserva.format(file,h,f=>bookings.get(f)),file);
  assert.equal(previous,reserva.format(file,previous,f=>bookings.get(f)),'Idempotencia de reservas '+file);
  assert.equal(previous!==h,reserva.pages.has(file),'Alcance de reservas '+file);
  assert.deepEqual(controls(previous),controls(h),file);
  for(const html of [h,previous,current]){
    const footer=html.split('<footer class="footer">').at(-1);
    if(html===current){
      assert(footer.includes('Granollers')&&footer.includes('Barcelona')&&/href="\/?barcelona\.html"/.test(footer),file);
    }else assert(footer.includes('en Granollers y Barcelona ciudad.'),file);
    const locationBaseline=html===current?require('./sedes.cjs').publicCopy(previousLocations.get(file)):prior;
    assert.deepEqual(html.match(/"streetAddress":"[^"]+"|"latitude":[^,}]+|"longitude":[^,}]+/g),
      locationBaseline.match(/"streetAddress":"[^"]+"|"latitude":[^,}]+|"longitude":[^,}]+/g),file);
    for(const [,href] of html.matchAll(/<a [^>]*href="(\/[^"]+)"/g)) {
      if (!prior.includes('href="'+href+'"')) checkLink(href);
    }
  }
}

const changed = new Set();
for (const file of established) {
  const previous=bookings.get(file), current=manual.get(file);
  assert.equal(current,micro.format(file,previous),file);
  assert.equal(current,micro.format(file,current),'Idempotencia de microblading '+file);
  if(current!==previous) changed.add(file);
  // El nuevo lote conserva incluso los enlaces directos y sus importes de WhatsApp.
  const expected=file===pmu ? previous.replace(
    '<h1>Micropigmentación de cejas en Granollers y Vallès Oriental: compara las técnicas</h1>',
    '<h1>Microblading de cejas en Granollers</h1>') : previous;
  assert.deepEqual(current.match(fixed),expected.match(fixed),'Controles de microblading '+file);
}
assert.deepEqual(changed,micro.pages,'Alcance de microblading');
for (const city of ['granollers','barcelona']) {
  const file='tratamientos/micropigmentacion-cejas-'+city+'.html';
  const html=read(file), main=html.match(/<main\b[^]*?<\/main>/)[0];
  const nodes=graph(file);
  const service=nodes.find(n=>n['@id']===site+file+'#microblading');
  const booking=main.match(/<a data-cta-position="directo-microblading"[^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/);
  assert.match(main,/<h1>Microblading[^<]+<\/h1>/);
  assert(main.indexOf(booking[0])<main.search(/nanoblading manual/i),file);
  assert.match(booking[2],city==='barcelona'?/microblading.+279 €/:/microblading.+257 €/);
  assert.equal(booking[1],service.potentialAction.target);
  const text=new URL(booking[1]).searchParams.get('text');
  assert.match(text,city==='barcelona'?/Microblading manual \(279 €\)/:/Microblading manual \(257 €\)/);
  assert(text.includes('WEB-MICROBLADING-'+city.toUpperCase()+'-'));
  const localAnchor=city==='barcelona' ? 'bcn-correccion' : 'cita-microblading';
  if(city==='barcelona')assert(main.includes('href="#'+localAnchor+'"'));
  else assert(main.includes('data-cta-position="reserva-local-microblading">Pedir cita de microblading en Granollers · 257 €</a>'));
  assert.equal(main.split(' id="'+localAnchor+'"').length,2);
  assert.equal(main.includes('href="/'+pmu+'#correcciones"'),city==='granollers');
  const faq=nodes.find(n=>n['@type']==='FAQPage');
  assert.deepEqual(faq.mainEntity.map(q=>[q.name,q.acceptedAnswer.text]),
    [...main.matchAll(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/g)]
      .map(([,name,body])=>[name,body.replace(/<[^>]+>/g,'')]));
  assert(faq.mainEntity.some(q=>/microblading/.test(q.name)&&q.acceptedAnswer.text.includes(city==='barcelona'?'80 €':'50 €')));
}
assert.equal(bookings.get('llms.txt'),reserva.llms(published.get('llms.txt'),f=>bookings.get(f)));
const priorDirectory=extensions.llms(lift.llms(updated.microbladingRate('llms.txt',bookings.get('llms.txt'))));
assert.equal(read('llms.txt'),require('./men360.cjs').llms(scalpNow.llms(signature.llms(brows.llms(priorDirectory,read)))),'Tarifas y citas directas por ciudad en llms.txt');
assert.equal(read('llms.txt'),bcn.llms(brows.llms(read('llms.txt'),read)),'Idempotencia del directorio de cejas');
assert.equal(read('llms.txt'),bcn.llms(reserva.llms(read('llms.txt'))),'Idempotencia llms.txt');
const routes = doc=>doc.split('## Consultas por tratamiento y estudio')[1].split('## ')[0];
const links = section=>[...section.matchAll(/\]\((https:\/\/nohuska\.com\/[^)]+)\)/g)].map(m=>m[1]);
const section = routes(read('llms.txt'));
const destinations = links(section);
assert.equal(destinations.length,8);
assert.deepEqual(destinations,links(routes(published.get('llms.txt'))).map(url=>
  url===site+guide+'#higiene-barcelona'?site+facial.file+'#reservar':url));
assert.equal(section.match(/\]\(https:\/\/wa\.me\/34624011715\?text=[^)]+\)/g).length,8);
destinations.forEach(checkLink);
const originalGuide=published.get(guide),nodes=graph(guide,originalGuide);
for (const [id,price,code] of [['bcn-diseno-cejas',15,'DISENO-CEJAS'],['higiene-barcelona',50,'LIMPIEZA-FACIAL']]) {
  const url=site+guide+'#'+id;
  const service=nodes.find(n=>n['@type']==='Service'&&n.url===url);
  assert.deepEqual(service.areaServed,{'@type':'City',name:'Barcelona'});
  assert.equal(service.offers.availableAtOrFrom['@id'],site+'tratamientos/micropigmentacion-barcelona.html#estudio-barcelona');
  assert.equal(service.offers.price,price+'.00');
  const action=service.potentialAction.target?service.potentialAction:nodes.find(n=>n['@type']==='CollectionPage')
    .potentialAction.find(a=>a['@id']===service.potentialAction['@id']);
  assert(new URL(action.target).searchParams.get('text').includes('WEB-'+code+'-BARCELONA-'));
  for(const html of [originalGuide,read(guide)])
    assert(html.split('id="'+id+'"')[1].split('>')[0].includes('href="'+(html===originalGuide?action.target:require('./comercial.cjs').reservation(action.target))+'"'));
}
// La valoración histórica permanece en la guía; la cita de 50 € ahora tiene ficha propia.
const catalogue=graph(guide);
const designId=site+guide+'#bcn-diseno-cejas-servicio';
const design=catalogue.find(n=>n['@id']===designId);
assert.equal(design.offers.availableAtOrFrom['@id'],site+'#barcelona');
assert.deepEqual(design,graph(guide,bcn.format(guide,originalGuide)).find(n=>n['@id']===designId));
const facialService=graph(facial.file).find(n=>n['@id']===site+facial.file+'#service');
assert.equal(facialService.offers.price,'75.00');
assert.deepEqual(facialService.areaServed,[{'@type':'City',name:'Barcelona'}]);
assert.equal(facialService.offers.availableAtOrFrom['@id'],site+'#barcelona');
assert.deepEqual(catalogue.find(n=>n['@id']===facialService['@id']),facialService);
assert(destinations.includes(site+facial.file+'#reservar'));
assert(section.includes(']('+facialService.potentialAction.target+')'));
const lashes=graph('tratamientos/extensiones-pestanas-granollers.html');
for(const [id,price,label] of [['pelo-a-pelo',55,'Primera puesta'],['volumen',55,'Primera puesta'],
  ['relleno',35,'Mantenimiento'],['retirada',15,'Retirada']]){
  const offer=lashes.find(n=>n['@type']==='Service'&&n.url.endsWith('#'+id)).offers;
  assert.equal(offer.price,price+'.00');
  assert.equal(offer.category,label);
}
const freckles=graph('tratamientos/freckles-barcelona.html');
const answer=freckles.find(n=>n['@type']==='FAQPage').mainEntity.find(q=>q.name==='¿Dónde hacerme pecas semipermanentes en Barcelona?');
assert.match(answer.acceptedAnswer.text,/estudio de Nohuska Beauty Lab en Barcelona ciudad/);
assert(!answer.acceptedAnswer.text.includes('Granollers'));
console.log('PASS:',urls.length,'URL, tarifas, dos estudios, 8 rutas y destinos de contacto.');
