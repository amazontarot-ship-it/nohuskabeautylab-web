"use strict";
// Test business facts independently of the approved editorial layout.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const profile=require('./search_profile.cjs');
const facial=require('./facial_barcelona.cjs');
const baseline=p=>{
 const original=execFileSync('git',['show',profile.source+':'+p],{cwd:root,encoding:'utf8'});
 return p.endsWith('.html')?profile.format(p,original):original;
};
const graphs=html=>[...html.matchAll(/type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(m=>{const v=JSON.parse(m[1]);return v['@graph']||[v]});
const walk=(v,fn)=>{if(Array.isArray(v))v.forEach(x=>walk(x,fn));else if(v&&typeof v==='object'){fn(v);Object.values(v).forEach(x=>walk(x,fn))}};
const plain=s=>s.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').trim();
// The approved Dec 9 snapshot already contains the corrected prices and Smile offers.
const files=['','tratamientos','guias','pecas'].flatMap(d=>fs.readdirSync(path.join(root,d)).filter(n=>n.endsWith('.html')).map(n=>path.posix.join(d,n)));
assert(files.includes(facial.file));
const branchId='https://nohuska.com/#barcelona';
const branchURL='https://nohuska.com/barcelona.html';
const cityPages=files.filter(f=>f.startsWith('tratamientos/')&&f.endsWith('-barcelona.html'));
const browsBCN=require('./test_laminado.cjs');
assert.equal(cityPages.length,9);
assert(cityPages.includes('tratamientos/carta-barcelona.html'));
assert(cityPages.includes(browsBCN.file));
const branches=new Set([...cityPages,'barcelona.html','index.html','contacto.html','valentina.html','tratamientos/guia-tratamientos-nohuska.html']);
for(const file of branches)assert(files.includes(file),file);
const street='Carrer de Provença, 238, bajos';
const reviewPages=new Set(['index.html','valentina.html',...['extensiones-pestanas','lifting-pestanas',
  'micropigmentacion-labios','micropigmentacion-pecas'].map(slug=>'tratamientos/'+slug+'-granollers.html')]);
const oldLocation=/(?:dirección|ubicación|indicaciones|cómo llegar)[^.<"]{0,55}(?:privad[ao]|por WhatsApp|al reservar)|(?:por|en) privado (?:la dirección|cómo llegar|la ubicación)|próximamente en Barcelona|Barcelona sin dirección/i;
function checkAddress(address){
 assert.equal(address['@type'],'PostalAddress');
 if(address.addressLocality==='Barcelona'){
   assert.equal(address.streetAddress,street);
   assert.equal(address.postalCode,'08008');
   assert.equal(address.addressCountry,'ES');
 }else{
   assert.equal(address.streetAddress,'Avinguda Sant Esteve, 40');
   assert.equal(address.addressLocality,'Granollers');
   if(address.postalCode)assert.equal(address.postalCode,'08402');
 }
}
function checkCommercialCopy(file,html){
 // Incluir los mensajes de WhatsApp, las consultas de Maps, las FAQ y el JSON-LD.
 const decoded=html.replace(/(?:%[0-9a-f]{2})+/gi,t=>decodeURIComponent(t));
 assert.doesNotMatch(decoded,oldLocation,file);
 assert.doesNotMatch(decoded,/Provença,?\s+238\b(?!,\s+(?:bajos|baixos)\b)|(?:bajos|baixos)\s+\d+\b/i,file+': dirección incompleta o con puerta');
 // La FAQ sobre laminado masculino no compara establecimientos.
 const text=plain(decoded).replaceAll('Sí, con los mismos precios. Si el pelo crece hacia abajo','Si el pelo crece hacia abajo');
 assert.doesNotMatch(text,/\bmismas (?:técnicas y )?(?:tarifas|precios)\b|tarifas (?:son )?las mismas|\bmismos precios\b|precios (?:son )?los mismos|(?:precios|tarifas) (?:idéntic[oa]s|iguales) en ambas/i,file+': no equiparar tarifas de estudios distintos');
 assert.doesNotMatch(text,/Granollers · Granollers/,file+': sede duplicada');
 assert.doesNotMatch(text,/\b(?:55|57) reseñas\b/i,file+': recuento de reseñas desactualizado');
 if(reviewPages.has(file)){
   const visible=plain(html.slice(html.indexOf('<body')).replace(/<script\b[^>]*>[^]*?<\/script>/g,''));
   assert.match(visible,/\b59 reseñas\b/i,file);
   assert.match(visible,/27 de diciembre de 2026/,file);
   assert.match(visible,/Granollers.{0,220}59 reseñas|59 reseñas.{0,220}Granollers/i,file+': atribución de reseñas');
 }
}
function checkFacts(file,html,nodes){
 checkCommercialCopy(file,html);
 assert(!/nuodermoestetica|Nuo Dermo|Plaça de la Porxada|931\s*41\s*48\s*60/i.test(html),file);
 assert(!/openingHoursSpecification/.test(html),'No invented opening schedule');
 assert(!/\bTina\b/.test(html),file+': obsolete professional attribution');
 walk(nodes,n=>{
  const types=[].concat(n['@type']||[]);
  if(n['@id']==='https://nohuska.com/#business'){
   if(n.name)assert.equal(n.name,'Nohuska Beauty Lab');
   if(n.telephone)assert.equal(n.telephone,'+34624011715');
   if(n.address)assert.equal(n.address.addressLocality,'Granollers');
  }
  if(types.some(t=>['BeautySalon','LocalBusiness','Organization','HealthAndBeautyBusiness'].includes(t)))assert(!n.aggregateRating&&!n.review,'No self-serving review markup');
  if(types.includes('PostalAddress'))checkAddress(n);
  assert(!n['@id']?.endsWith('#estudio-barcelona'),file+': antiguo identificador de ubicación');
 });
 for(const m of html.matchAll(/https?:\/\/[^"<>\s]+/g))if(/google\.com\/maps|maps\.google\.com/.test(m[0])){
  for(const id of m[0].matchAll(/0x[0-9a-f]+:0x[0-9a-f]+/gi))assert.equal(id[0],'0x12a4c77ebd55dc5b:0x75c96dffffd853b8');
  const id=m[0].match(/(?:query_place_id|destination_place_id|placeid)=([^&]+)/i);if(id)assert.equal(id[1],'ChIJW9xVvX7HpBIRuFPY__9tyXU');
 }
 if(html.includes('indexed.css')||file==='valentina.html'){
  const visible=[...html.matchAll(/<details\b[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map(m=>[plain(m[1]),plain(m[2])]);
  for(const q of nodes.find(n=>n['@type']==='FAQPage')?.mainEntity||[])assert(visible.some(([name,answer])=>name===q.name&&answer===q.acceptedAnswer.text),file+': visible/structured FAQ '+q.name);
 }
}
function checkBarcelona(file,html,nodes){
 walk(nodes,n=>{
   if((cityPages.includes(file)||file==='barcelona.html')&&n['@type']==='Offer'){
     assert.equal(n.seller?.['@id'],branchId,file+': tarifa sin vendedor de Barcelona');
     if(n.url)assert.doesNotMatch(n.url,/granollers/i,file+': oferta enviada a la otra sede');
   }
   if(n['@type']==='CommunicateAction' && n.recipient && typeof n.target==='string' && n.target.startsWith('https://wa.me/')){
     const body=new URL(n.target).searchParams.get('text');
     if(/Barcelona/i.test(body)&&!/Granollers/i.test(body))assert.equal(n.recipient['@id'],branchId,file+': receptor de la cita');
   }
 });
 const matches=nodes.filter(n=>n['@id']===branchId);
 assert.equal(matches.length,1,file+': una sola sede de Barcelona');
 const [salon]=matches;
 assert([].concat(salon['@type']).includes('BeautySalon'),file);
 assert.equal(salon.name,'Nohuska Beauty Lab Barcelona');
 assert.equal(salon.url,branchURL);
 assert.equal(salon.telephone,'+34624011715');
 assert.equal(salon.branchCode,'BCN');
 assert.equal(salon.parentOrganization['@id'],'https://nohuska.com/#organization');
 const brand=nodes.find(n=>n['@id']===salon.parentOrganization['@id']);
 assert.equal(brand.name,'Nohuska Beauty Lab');
 assert.deepEqual(brand.subOrganization.map(s=>s['@id']).sort(),[branchId,'https://nohuska.com/#business']);
 assert.equal(salon.contactPoint.telephone,salon.telephone);
 assert.equal(salon.contactPoint.url,branchURL+'#reservar');
 assert.equal(salon.address.addressLocality,'Barcelona');
 checkAddress(salon.address);
 for(const field of ['geo','latitude','longitude','openingHours','openingHoursSpecification','identifier','aggregateRating','review'])
   assert(!Object.hasOwn(salon,field),file+': dato no verificado en Barcelona: '+field);
 const map=new URL(salon.hasMap);
 assert.equal(map.origin,'https://www.google.com');
 assert(map.pathname.startsWith('/maps/'));
 const destination=map.searchParams.get('query')||map.searchParams.get('destination')||'';
 assert(destination.includes(street)&&destination.includes('08008 Barcelona'),file+': destino de Maps');
 assert(![...map.searchParams.keys()].some(k=>k.includes('place_id')),file);
 assert.doesNotMatch(JSON.stringify(salon),/ChIJW9xVvX7HpBIRuFPY__9tyXU|0x75c96dffffd853b8|g\.page\/|08402|Sant Esteve/);
 const visible=plain(html.slice(html.indexOf('<body')).replace(/<script\b[^>]*>[^]*?<\/script>/g,''));
 assert(visible.includes(street)&&visible.includes('08008 Barcelona'),file+': dirección visible');
 if(cityPages.includes(file)||file==='barcelona.html'){
   const main=html.match(/<main\b[^>]*>([^]*?)<\/main>/)[1];
   for(const [,href,text] of main.matchAll(/<a\b[^>]*\shref="([^"]+)"[^>]*>([^]*?)<\/a>/g)){
     if(!/\d+\s*€/.test(plain(text)))continue;
     const target=new URL(href.replaceAll('&amp;','&'),'https://nohuska.com/'+file);
     if(target.hostname==='wa.me'){
       const msg=target.searchParams.get('text');
       assert.match(msg,/-BARCELONA-/);assert.doesNotMatch(msg,/Granollers/i);
     }else{
       assert.equal(target.origin,'https://nohuska.com');
       assert.doesNotMatch(target.pathname+target.hash,/granollers/i,file+' · '+href);
     }
   }
 }
 if(cityPages.includes(file)){
   const services=nodes.filter(n=>n['@type']==='Service');
   assert(services.length,file);
   for(const service of services){
     const providers=[].concat(service.provider).map(p=>p['@id']);
     assert(providers.includes(branchId)&&!providers.includes('https://nohuska.com/#business'),service['@id']);
   }
 }
 if(file==='barcelona.html'){
   assert.match(visible,/Eixample/);
   assert.match(visible,/cita previa/i);
   assert.match(visible,/Nohuska Beauty Lab Barcelona/);
   assert.equal(salon.employee['@id'],'https://nohuska.com/#valentina');
   assert(html.includes('href="'+salon.hasMap.replaceAll('&','&amp;')+'"')||html.includes('href="'+salon.hasMap+'"'));
   assert(nodes.some(n=>n['@type']==='WebPage'&&n.url===branchURL));
   assert(nodes.some(n=>n['@type']==='FAQPage'&&n.mainEntity.length));
   for(const target of cityPages)assert(html.includes('href="/'+target)||html.includes('href="'+target),target);
 }
}
// Barcelona: el catálogo autorizado se valida sin tomar importes del generador ni de otros canales.
const barcelonaRates=new Map([
 ['tratamientos/micropigmentacion-cejas-barcelona.html',[
   ['nanoblading','Nanoblading manual',299],['microblading','Microblading manual',279]
 ]],
 ['tratamientos/micropigmentacion-labios-barcelona.html',[
   ['lip-blush','Lip Blush',299],['candy-lips','Candy Lips',299],['powder-lips','Powder Lips',299],
   ['labios-3d','Labios 3D',325],['dark-lips','Dark Lips',350,true]
 ]],
 ['tratamientos/pestanas-barcelona.html',[
   ['lifting-sin-tinte','Lifting coreano sin tinte',49],['lifting-con-tinte','Lifting coreano con tinte vegano',59],
   ['pelo-a-pelo','Extensiones pelo a pelo',65],['volumen','Extensiones de volumen',65],
   ['tinte-pestanas','Tinte de pestañas',15],['korean-gaze','Korean Gaze™',95]
 ]]
]);
for(const file of barcelonaRates.keys())assert(files.includes(file),file);
const shapePrices=new Map([
 ['cejas-granollers.html#diseno-cejas','15.00'],['cejas-granollers.html#depilacion-cejas','10.00'],
 ['nohuska-men-granollers.html#diseno-premium','25.00'],['nohuska-men-granollers.html#diseno-masculino','15.00']
].map(([key,p])=>['https://nohuska.com/tratamientos/'+key,p]));
const prices=values=>{const list=[];walk(values,n=>{
 if(n['@type']==='Offer'&&shapePrices.has(n.url)){
   assert.deepEqual([n['@id'],n.itemOffered['@id'],n.seller['@id'],n.price,n.priceCurrency],
     [n.url+'-oferta',n.url,'https://nohuska.com/#business',shapePrices.get(n.url),'EUR']);
   return;
 }
 if(n['@id']==='https://nohuska.com/tratamientos/micropigmentacion-cejas-granollers.html#oferta-repaso'){
   if(n['@type'])assert.deepEqual([n['@type'],n.price,n.priceCurrency,new URL(n.url).hash],['Offer','50.00','EUR','#repaso-nohuska']);
 }else if(n.price||n.minPrice)list.push([n.name,n.price,n.minPrice,n.priceCurrency]);
});return list};
assert.equal(execFileSync('git',['ls-files','outputs/','docs/','backups/','SEO-*.md','ANTES-DE-PUBLICAR.md'],{cwd:root,encoding:'utf8'}).trim(),'','No internal records published');
for(const file of files){
 const html=read(file),nodes=graphs(html);
 checkFacts(file,html,nodes);
 if(branches.has(file))checkBarcelona(file,html,nodes);
 if(html.includes('<footer class="footer">')){
   const footer=html.split('<footer class="footer">')[1].split('</footer>')[0];
   assert(footer.includes('href="/barcelona.html"')&&plain(footer).includes(street+' 08008 Barcelona'),file);
   assert(plain(footer).includes('Avinguda Sant Esteve, 40 08402 Granollers'),file);
   assert.match(footer,/<a href="https:\/\/g\.page\/r\/CbhT2P__bcl1EBM\/review"[^>]*>Reseñas de Granollers en Google<\/a>/,file);
 }
 if(file==='barcelona.html'){
   assert.equal(html.replace(/\r/g,''),require('./barcelona.cjs').render());
   const offers=nodes.find(n=>n['@id']===branchId).hasOfferCatalog.itemListElement;
   const cards=[...html.matchAll(/<article class="panel">([^]*?)<\/article>/g)];
   assert.equal(cards.length,12);
   assert.equal(offers.length,cards.length);
   for(const [i,offer] of offers.entries()){
     const card=cards[i][1],service=offer.itemOffered;
     const rate=offer.priceSpecification||offer;
     assert.equal(offer.seller['@id'],branchId);
     assert.equal(service.provider['@id'],branchId);
     assert.equal(service.url,offer.url);
     const location=new URL(service.url);
     assert.equal(location.origin,'https://nohuska.com');
     const detail=location.pathname.slice(1);
     assert(cityPages.includes(detail),service.url);
     assert(location.hash&&read(detail).includes('id="'+location.hash.slice(1)+'"'),service.url);
     if(detail==='tratamientos/carta-barcelona.html'){
       const code=card.match(/\bdata-service="([^"]+)"/)[1];
       assert.equal(location.hash,'#tarifa-'+code,service.url);
     }
     assert(card.includes('href="'+location.pathname+location.hash+'"'),service.name);
     assert.equal(rate.priceCurrency,'EUR');
     if(rate.minPrice)assert.equal(offer.price,undefined);
     const display=(rate.minPrice?'Desde '+rate.minPrice:rate.price)+' €';
     assert(card.includes('<b>'+display+'</b>')&&card.includes(service.name),service.name);
     const target=service.potentialAction.target;
     assert(card.includes('href="'+target+'"'),service.name);
     const msg=new URL(target).searchParams.get('text');
     if(card.includes('data-service="natural-brow-con-tinte"')){
       assert.equal(detail,browsBCN.file);
       assert.equal(location.hash,'#natural-brow-con-tinte');
       assert.equal(display,'65 €');
       assert.equal(msg,browsBCN.message('barcelona','natural-brow-con-tinte'));
     }else assert(msg.includes(service.name+' ('+display+')'));
   }
   // Ambas opciones de cada técnica, con y sin tinte, deben llevar a la
   // solicitud correcta de Barcelona, sin depender de un selector JavaScript.
   for(const [detail,option,amount] of [
     ['laminado-cejas-barcelona','laminado-sin-tinte',55],
     ['laminado-cejas-barcelona','natural-brow-con-tinte',65],
     ['pestanas-barcelona','lifting-sin-tinte',49],
     ['pestanas-barcelona','lifting-con-tinte',59]
   ]){
     const file='tratamientos/'+detail+'.html',code=option.replace(/^bcn-/,'');
     assert(html.includes('href="/'+file+'#'+option+'"'),option);
     const doc=read(file);
     const link=browsBCN.codes.includes(code)?
       doc.split('id="'+option+'"')[1]?.split('</div>')[0].match(new RegExp('<a\\b[^>]*\\sdata-service="'+code+'"[^>]*>'))?.[0]:
       doc.match(new RegExp('<a\\b[^>]*\\sid="'+option+'"[^>]*>'))?.[0];
     assert(link&&link.includes('data-studio-city="barcelona"')&&link.includes('data-contact-intent="appointment"'),option);
     const msg=new URL(link.match(/\bhref="([^"]+)"/)[1]).searchParams.get('text');
     if(browsBCN.codes.includes(code))assert.equal(msg,browsBCN.message('barcelona',code));
     else assert(msg.includes('('+amount+' €)')&&msg.includes('WEB-'+code.toUpperCase()+'-BARCELONA-'),option);
   }
   continue;
 }
 if(file==='tratamientos/carta-barcelona.html'){
   assert.equal(html.replace(/\r/g,''),require('./carta_barcelona.cjs').render(),file);
   const services=nodes.filter(n=>n['@type']==='Service');
   const catalog=nodes.find(n=>n['@type']==='OfferCatalog');
   assert.equal(services.length,88); // 87 tratamientos y la retirada independiente.
   assert.deepEqual(catalog.itemListElement.map(o=>o['@id']),services.map(s=>s.offers['@id']));
   const rows=new Map([...html.matchAll(/<li id="tarifa-([^"]+)">([^]*?)<\/li>/g)].map(([,id,row])=>[id,row]));
   assert.equal(rows.size,88);
   for(const service of services){
     const code=service['@id'].split('#servicio-')[1],row=rows.get(code);
     assert(row,code);
     const {offers:offer}=service;
     const price=offer.priceSpecification?.minPrice??offer.price;
     assert.equal(service.provider['@id'],branchId);
     assert.equal(offer.seller['@id'],branchId);
     assert.equal(offer.url,'https://nohuska.com/'+file+'#tarifa-'+code);
     assert(row.includes('href="'+require('./tarifas.cjs').tarifa('barcelona',code).url+'"')&&row.includes('data-rate-id="'+code+'"'),code);
     const cost=plain(row.match(/<a [^>]+>(.*?)<\/a>/)[1]);
     if(code==='signature-smile'){
       assert.equal(cost,'Tras valoración');
       assert.equal(price,undefined);
     }else{
       assert.equal((offer.priceSpecification||offer).priceCurrency,'EUR',code);
       assert.equal(cost==='Gratis'?0:Number(cost.replace(/\D/g,'')),Number(price),code);
       assert.equal(cost.startsWith('Desde '),Boolean(offer.priceSpecification),code);
     }
   }
   assert(rows.get('korean-gaze').includes('Por separado, 124 € · Ahorro de 29 €'));
   continue;
 }
 if(file===browsBCN.file){
   assert.equal(html.replace(/\r/g,''),require('./laminado.cjs').render(),file);
   const offers=[];
   walk(nodes,n=>{if(n['@type']==='Offer'&&n.price!==undefined)offers.push(n)});
   const amounts=new Set(offers.filter(o=>Number(o.price)>0).map(o=>o.price));
   assert.deepEqual(amounts,new Set(['55.00','65.00']));
   assert(offers.every(o=>o.priceCurrency==='EUR'&&o.seller?.['@id']===branchId));
   continue; // Ficha nueva: contrato completo en test_laminado.cjs.
 }
 if(file==='nohuska-partners.html'){
   assert.equal(nodes.filter(n=>n['@type']==='Service'&&n.name==='Nohuska Partners').length,1);
   assert.deepEqual(prices(nodes),[]);
   assert(!html.includes('€'));
   continue;
 }
 const before=file===facial.file?facial.render():baseline(file);
 assert.deepEqual(nodes,graphs(before),file+': exact business, pages, images, offers and FAQ');
 // La ficha facial de Barcelona no existía en el histórico; confirmar sus dos importes de forma independiente.
 const approved=file===facial.file?null:execFileSync('git',['show',profile.source+':'+file],{cwd:root,encoding:'utf8'});
 const expected=file===facial.file?[
   ['Limpieza facial en Barcelona ciudad · K-Beauty Luxury Facial','75.00',undefined,'EUR'],
   ['Valoración gratuita de la piel en Barcelona ciudad','0.00',undefined,'EUR']
 ]:prices(graphs(approved));
 if(file==='tratamientos/micropigmentacion-cejas-granollers.html'){
   assert.deepEqual(expected.slice(-2).map(row=>row[1]),['277.00','257.00']);
   expected.at(-2)[0]='Nanoblading manual';
   expected.at(-1)[0]='Microblading manual';
 }
 if(file==='tratamientos/micropigmentacion-cejas-barcelona.html'){
   const micro=expected.find(row=>row[0]==='Microblading manual');
   assert.equal(micro[1],'257.00','Tarifa del histórico de diciembre');
   micro[1]='279.00';
   expected.find(row=>row[0]==='Nanoblading manual')[1]='299.00';
 }
 if(barcelonaRates.has(file)){
   const url='https://nohuska.com/'+file, rates=barcelonaRates.get(file);
   const services=nodes.filter(n=>n['@id']===url+'#service'&&n['@type']==='Service');
   assert.equal(services.length,1,file);
   const offers=services[0].offers;
   assert.equal(offers.length,rates.length,file);
   rates.forEach(([id,name,price,minimum],i)=>{
     const target=url+'#'+id, offer=offers[i], amount=price.toFixed(2);
     assert.deepEqual([offer['@type'],offer['@id'],offer.name,offer.url,offer.itemOffered['@id'],offer.seller['@id']],
       ['Offer',url+'#oferta-'+id,name,target,target,branchId],target);
     const variants=nodes.filter(n=>n['@id']===target);
     assert.equal(variants.length,1,target);
     const [variant]=variants;
     assert.deepEqual([variant['@type'],variant.url,variant.serviceType,variant.offers['@id'],variant.provider['@id']],
       ['Service',target,name,offer['@id'],offer.seller['@id']],target);
     assert.deepEqual(variant.areaServed,{'@type':'City',name:'Barcelona'});
     assert.equal(variant.availableChannel.serviceLocation['@id'],branchId);
     assert.equal(variant.availableChannel.serviceUrl,target);
     const tags=html.match(new RegExp('<[^>]+\\sid="'+id+'"[^>]*>','g'))||[];
     assert.equal(tags.length,1,target);
     const action=variant.potentialAction;
     assert.equal(action['@type'],'CommunicateAction');
     assert(tags[0].startsWith('<a ')&&tags[0].includes('href="'+action.target+'"')&&
       tags[0].includes('data-studio-city="barcelona"')&&tags[0].includes('data-service="'+id+'"'),target);
     const wa=new URL(action.target),message=wa.searchParams.get('text');
     assert.equal(wa.origin+wa.pathname,'https://wa.me/34624011715');
     assert(message.includes(name)&&message.includes('Barcelona ciudad')&&!message.includes('Granollers'),target);
     assert(message.endsWith('Referencia: WEB-'+id.toUpperCase()+'-BARCELONA-DIRECTO-O-DESCONOCIDO'),target);
     assert.equal(offer.minPrice,undefined,target);
     if(minimum){
       assert.equal(offer.price,undefined,target);
       assert.deepEqual(offer.priceSpecification,{'@type':'PriceSpecification',minPrice:amount,priceCurrency:'EUR'},target);
       expected.push([undefined,undefined,amount,'EUR']);
     }else{
       assert.equal(offer.priceSpecification,undefined,target);
       assert.deepEqual([offer.price,offer.priceCurrency],[amount,'EUR'],target);
       // En cejas ya se ha aplicado arriba la corrección aprobada del microblading.
       if(file!=='tratamientos/micropigmentacion-cejas-barcelona.html')expected.push([name,amount,undefined,'EUR']);
     }
   });
 }
 assert(!/el estudio no está en Barcelona ciudad|no tenemos sede en Barcelona|el estudio está únicamente en|Valentina se desplaza a Barcelona|No\. Todas las citas se realizan en/i.test(html),file+': inconsistent studio location');
 if(/(?:micropigmentacion-capilar|freckles-|micropigmentacion-pecas|^pecas\/)/.test(file)){
   const city=file.endsWith('-barcelona.html'), freckles=!file.includes('capilar');
   assert(nodes.some(s=>s['@type']==='Person'&&s['@id']==='https://nohuska.com/#valentina'&&s.worksFor['@id']==='https://nohuska.com/#'+(city?'organization':'business')));
   if(city){
     const service=nodes.find(s=>s['@type']==='Service');
     assert(service.areaServed.some(x=>x['@type']==='City'&&x.name==='Barcelona'));
     assert(!/todas las citas se realizan|todas las citas se hacen/i.test(plain(html)),file);
     const place=service.availableChannel.serviceLocation;
     assert.equal(place['@id'],branchId);
     assert.equal(service.availableChannel.serviceUrl,service.url+'#valoracion');
     assert.deepEqual(service.areaServed,[{'@type':'City',name:'Barcelona'}]);
     const main=html.split('<main').pop().split('</main>')[0];
     assert.match(plain(main),/estudio (?:de|en) Barcelona ciudad/);
     assert(plain(main).includes(street),file+': ubicación pública en el contenido');
     assert(!/Avinguda Sant Esteve|Rodalies/.test(main));
     if(!freckles){
       const density=nodes.find(x=>x['@id']===service.url+'#densidad-femenina');
       assert(density&&density.areaServed.name==='Barcelona');
       assert.deepEqual(density.availableChannel.serviceLocation,place);
       assert.equal(density.availableChannel.serviceUrl,service.url+'#valoracion-densidad-femenina');
       const cta=main.match(/<a [^>]+id="valoracion-densidad-femenina"[^>]+>/)[0];
       const request=new URL(cta.match(/href="([^"]+)"/)[1]).searchParams.get('text');
       assert(cta.includes('data-contact-intent="valuation"')&&/capilar femenina \(Desde 790 €\) en Barcelona ciudad.*densidad sin rapar/i.test(request));
       assert(main.includes('id="densidad-femenina"')&&main.includes('540 € en total por tres sesiones')&&main.includes('densidad capilar femenina parte de 790 €'));
       assert(main.includes('si es posible trabajar sin rapar')&&density.serviceType==='Densidad capilar femenina');
       const crumbs=nodes.find(x=>x['@type']==='BreadcrumbList').itemListElement;
       assert.deepEqual(crumbs.map(x=>x.item),['https://nohuska.com/',service.url]);
       for(const guide of ['mujer-densidad-entradas','precio-duracion-sesiones']){
         const doc=read('guias/micropigmentacion-capilar-'+guide+'.html');
         const outside=doc.replace(/<details\b[\s\S]*?<\/details>/g,'');
         assert(outside.includes('href="/'+file+'#densidad-femenina"'));
       }
     }
     const locations=nodes.find(x=>x['@type']==='FAQPage').mainEntity.find(x=>x.name==='¿Nohuska está en Barcelona ciudad?');
     assert.match(locations.acceptedAnswer.text,/^Sí\. Nohuska Beauty Lab tiene estudio en Barcelona ciudad y en Granollers/);
     for(const image of service.subjectOf){
       const target=new URL(image.url);
       assert.equal(target.origin,'https://nohuska.com');
       target.searchParams.set('sede','barcelona');
       assert(main.includes('href="'+target.pathname+target.search+target.hash+'"'),image.url);
     }
   }
   if(freckles){
     const local=city||file.endsWith('micropigmentacion-pecas-granollers.html');
     for(const m of html.matchAll(/<title>.*?<\/title>|<meta [^>]+>/g)){
       if(local&&/description"/.test(m[0]))assert.match(m[0],city?/desde 199 € según/:/desde 190 € según/,file);
       else assert(!/€|EUR\b/.test(m[0]),file);
     }
     if(local)assert(!html.includes('data-nosnippet>190 €'),file);
     assert(html.includes('id="informacion"'));
   }
   for(const id of ['reservar','valoracion'])assert(html.includes('id="'+id+'"'));
   for(const [,value] of html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)){
     const url=new URL(value),msg=url.searchParams.get('text');
     assert.equal(url.pathname,'/34624011715');
     if(freckles){
       assert(/pecas|freckles|lunar/i.test(msg)&&msg.includes('Nohuska Beauty Lab')&&msg.includes('Referencia: WEB-'),file);
       if(!msg.includes('Me interesa Valoración gratuita de'))assert((city?/(?:[Dd]esde 199|69|119|159) €/:/(?:[Dd]esde 190|65|110|150) €/).test(msg),file);
     }else assert(/capilar/i.test(msg),file);
     if(city)assert(msg.includes('Barcelona')&&!msg.includes('Granollers'),file);
   }
 }
 if(file==='tratamientos/micropigmentacion-capilar-barcelona.html'){
   expected.push(['Entradas','540.00',undefined,'EUR']);
   for(const min of [720,590,1290,790,275,325,425,525,650])expected.push([undefined,undefined,min.toFixed(2),'EUR']);
 }
 if(file==='tratamientos/micropigmentacion-capilar-granollers.html'){
   const card=source=>[...source.split('id="carta"').pop().replace(/<a [^>]+data-rate-id="[^"]+"[^>]*>([^<]+)<\/a>/g,'$1').matchAll(/<span class="name">([^<]+)<\/span>\s*<span class="amount">(Desde )?([\d.]+) €<\/span>/g)]
     .map(([,name,from,amount])=>[name,!!from,Number(amount.replaceAll('.','')).toFixed(2)]);
   const original=card(approved);
   assert.equal(original.length,10);
   assert.deepEqual(card(html),original,'Visible scalp prices and qualifiers must not change');
   const offers=nodes.find(x=>x['@id']==='https://nohuska.com/'+file+'#service').hasOfferCatalog.itemListElement;
   assert.equal(offers.length,original.length);
   original.forEach(([name,minimum,amount],i)=>{
     const o=offers[i];
     assert.equal(o.name,name);
     assert.equal(o.seller['@id'],'https://nohuska.com/#business');
     assert(nodes.some(s=>s['@type']==='Service'&&s['@id']===o.itemOffered['@id']));
     if(minimum){
       assert.equal(o.price,undefined);
       assert.deepEqual(o.priceSpecification,{'@type':'PriceSpecification',minPrice:amount,priceCurrency:'EUR'});
       expected.push([undefined,undefined,amount,'EUR']);
     }else expected.push([name,amount,undefined,'EUR']);
   });
 }
 if(file==='tratamientos/pestanas-granollers.html'){
   const detail='tratamientos/extensiones-pestanas-granollers.html', url='https://nohuska.com/'+detail;
   const source=graphs(read(detail));
   const placements=graph=>graph.find(n=>n['@type']==='WebPage').mentions.find(x=>x['@id']===url+'#catalogo-colocacion');
   const choices=placements(nodes);
   assert.equal(choices.url,url+'#reservar');
   assert.equal(choices.itemListElement.length,2);
   assert.deepEqual(choices.itemListElement.map(o=>o['@id']),placements(source).itemListElement.map(o=>o['@id']));
   const rates=[['pelo-a-pelo','Extensiones pelo a pelo','55.00'],['volumen','Extensiones de volumen','55.00']];
   for(const [i,[id,name,amount]] of rates.entries()){
     const option=choices.itemListElement[i];
     assert.deepEqual(option,source.find(n=>n['@id']===url+'#'+id).offers);
     assert.equal(option.url,url+'#'+id);
     expected.push([name,amount,undefined,'EUR']);
   }
   const rows=[...html.matchAll(/<span class="name">([^]*?)<\/span>/g)].map(m=>m[1]).join(' ');
   for(const id of ['pelo-a-pelo','volumen','relleno']){
     assert(rows.includes('href="/'+detail+'#'+id+'"'),id);
     assert(read('tratamientos/guia-tratamientos-nohuska.html').includes('href="/'+detail+'#'+id+'"'));
   }
   assert(html.includes('href="/'+detail+'#reservar"'));
   assert(read('tratamientos/guia-tratamientos-nohuska.html').includes('href="/'+detail+'#retirada"'));
 }
 if(file==='tratamientos/extensiones-pestanas-granollers.html'){
   const url='https://nohuska.com/'+file;
   const removal=nodes.find(s=>s['@id']===url+'#servicio-retirada');
   assert(approved.includes('Retirada de extensiones · 15 €')&&html.includes('Retirada de extensiones · 15 €'));
   assert.equal(removal.offers.itemOffered['@id'],removal['@id']);
   assert.equal(removal.offers.seller['@id'],'https://nohuska.com/#business');
   assert.equal(removal.offers.url,url+'#retirada');
   assert.deepEqual(expected.map(row=>row[1]),['55.00','35.00','35.00']);
   const checks=[['pelo-a-pelo','Extensiones pelo a pelo',55],['volumen','Extensiones de volumen',55],
    ['relleno','Relleno de extensiones',35],['retirada','Retirada de extensiones',15],['valoracion-gratuita','Valoración gratuita',0]];
   const image=nodes.find(x=>x['@type']==='WebPage').primaryImageOfPage;
   assert.deepEqual(image.creator,{'@id':'https://nohuska.com/#business','@type':'Organization',name:'Nohuska Beauty Lab'});
   assert.equal(image.creditText,image.creator.name);
   const result=graphs(read('resultados.html')).find(n=>n['@type']==='ItemList').itemListElement.find(c=>c.item?.contentUrl===image.contentUrl).item;
   for(const prop of ['creator','caption','creditText','about','url'])assert.deepEqual(result[prop],image[prop]);
   assert.equal(result.about['@id'],url+'#volumen');
   assert(html.includes('rel="preload" as="image" href="'+new URL(image.contentUrl).pathname+'"'));
   const cat=nodes.find(x=>x['@type']==='WebPage').mainEntity;
   assert.equal(cat['@type'],'OfferCatalog');
   assert.equal(new Set(cat.itemListElement.map(o=>o['@id'])).size,checks.length);
   expected.length=0; // Check the two standard modes separately and retain every approved price.
   for(const [id,name,amount] of checks){
     const svc=nodes.find(n=>n.url===url+'#'+id&&n['@type']==='Service');
     const price=amount.toFixed(2),label=amount?name+' · '+amount+' €':name;
     expected.push([name,price,undefined,'EUR']);
     assert.equal(svc.offers.url,svc.availableChannel.serviceUrl);
     assert.equal(svc.offers.url,svc.url);
     assert.equal(svc.offers.itemOffered['@id'],svc['@id']);
     assert.equal(svc.offers.seller['@id'],'https://nohuska.com/#business');
     assert(cat.itemListElement.some(o=>o['@id']===svc.offers['@id']));
     assert(html.includes('id="'+id+'"'));
     const wa=new URL(svc.potentialAction.target);
     assert.equal(wa.origin+wa.pathname,'https://wa.me/34624011715');
     assert(wa.searchParams.get('text').toLowerCase().includes(label.toLowerCase()));
     assert(html.includes('href="'+wa.href+'" data-fixed-consultation'));
     assert(html.includes('data-cta-position="alternativa-'+id+'"')&&html.includes('data-cta-position="faq-'+id+'"'));
   }
   for(const id of ['reservar','precios','resultados'])assert(html.includes('id="'+id+'"'));
   assert.equal(nodes.find(n=>n['@type']==='FAQPage').mainEntity.length,12);
   assert(html.includes('<title>Extensiones de pestañas en Granollers · 55 € | Nohuska</title>'));
 }
 if(file==='tratamientos/limpieza-facial-coreana-granollers.html'){
   const k=expected.find(row=>row[0]===undefined&&row[1]==='50.00');
   assert(k,'K-Beauty price preserved');k[0]='K-Beauty Luxury Facial';
   expected.push(['Valoración personalizada de la piel','0.00',undefined,'EUR']);
 }
 if(file==='tratamientos/nohuska-men-granollers.html'){
   const names=['Limpieza facial masculina en Granollers · K-Beauty Luxury Facial','Men Essential','Men Signature','Men Total','Men Diamond'];
   const ids=['facial','men-essential','men-signature','men-total','men-diamond'];
   names.forEach((name,i)=>{
     expected.push([name,[50,72,90,137,177][i].toFixed(2),undefined,'EUR']);
     const url='https://nohuska.com/'+file+'#'+ids[i],s=nodes.find(x=>x['@id']===url);
     assert(html.includes('id="'+ids[i]+'"')&&s.name===name);
     assert.equal(s.offers.itemOffered['@id'],url);
     assert.equal(s.offers.seller['@id'],'https://nohuska.com/#business');
     assert.equal(s.offers.url,url);
   });
 }
 if(file==='tratamientos/nohuska-men-granollers.html'){
   for(const [name,price] of [['Laminado de cejas masculino',45],['Laminado con tinte híbrido',55],['Laminado o alisado de bigote',49],['Microblading',257],['Nanoblading',277],['Powder Brows',287],['Técnica mixta',327],['Corrección',350],['Repaso a las 6–8 semanas',50],['Retoque anual',177]]){
     expected.push(price===350?[undefined,undefined,'350.00','EUR']:[name+' · Nohuska Men',price.toFixed(2),undefined,'EUR']);
   }
 }
 if(file==='tratamientos/cejas-granollers.html'){
   const catalog=nodes.find(x=>x['@id']==='https://nohuska.com/'+file+'#service').hasOfferCatalog.find(c=>c['@id'].endsWith('#carta'));
   const rates=catalog.itemListElement.map(o=>o['@type']?o:nodes.find(n=>n.offers?.['@id']===o['@id']).offers);
   assert.deepEqual(rates.map(o=>o.price??o.priceSpecification.minPrice),
     ['10.00','15.00','35.00','45.00','55.00','257.00','277.00','287.00','327.00','350.00','50.00','177.00','0.00']);
   assert(!rates[9].price&&rates[9].priceSpecification.minPrice==='350.00');
   for(const [index,name] of ['Tinte híbrido de cejas con visagismo','Laminado de cejas sin tinte','Natural Brow™','Microblading','Nanoblading','Powder Brows','Técnica mixta','Corrección de trabajos antiguos','Repaso a las 6-8 semanas','Retoque anual','Valoración personalizada'].entries()){
     const o=rates[index+2];
     assert.equal(o.name,name);
     assert.equal(o.seller['@id'],'https://nohuska.com/#business');
     assert.equal(o.priceCurrency??o.priceSpecification.priceCurrency,'EUR');
     if(index===7)expected.push([undefined,undefined,'350.00','EUR']);
     else if(index!==8)expected.push([name,o.price,undefined,'EUR']); // Repaso validado aparte en prices().
   }
 }
 if(file==='tratamientos/micropigmentacion-labios-granollers.html'){
   const url='https://nohuska.com/'+file;
   const svc=nodes.find(x=>x['@id']===url+'#service');
   const approvedLip=[['Lip Blush',285],['Candy Lips',285],['Powder Lips',285],['Labios 3D',325],['Dark Lips',350],
     ['Repaso de labios',60],['Sesión adicional de neutralización',150],['Retoque anual de labios',175],['Valoración de micropigmentación labial',0]];
   const offers=svc.hasOfferCatalog.itemListElement;
   assert.equal(offers.length,approvedLip.length);
   approvedLip.forEach(([name,price],i)=>{
     const o=offers[i];
     assert.equal(o.name,name);
     assert.equal(o.itemOffered.name,name);
     assert(o.url.startsWith(url+'#') && html.includes(' id="'+new URL(o.url).hash.slice(1)+'"'),o.url);
     expected.push(name==='Dark Lips'?[undefined,undefined,price.toFixed(2),'EUR']:[name,price.toFixed(2),undefined,'EUR']);
   });
   assert.equal(svc.availableChannel.serviceUrl,url+'#reservar');
   assert.deepEqual(svc.potentialAction.map(a=>a.url),[url+'#valoracion-gratuita',url+'#reservar']);
   const anchors=[...html.matchAll(/<a\s[^>]*>/g)].map(m=>m[0]);
   const direct=(action,attribute)=>{
     const target=anchors.find(t=>t.includes(' '+attribute));
     assert(target&&target.includes('href="'+action.target+'"'),attribute+': visible WhatsApp link and service action differ');
     const dest=new URL(action.target);
     assert.equal(dest.origin+dest.pathname,'https://wa.me/34624011715');
     return dest.searchParams.get('text');
   };
   const [advice,book]=svc.potentialAction;
   assert.match(direct(advice,'data-cta-position="hero-labios-valuation"'),/valoración gratuita.*micropigmentación de labios/);
   assert.match(direct(book,'data-cta-position="hero-labios-appointment"'),/reservar una cita.*micropigmentación de labios en Granollers/);
   assert.deepEqual(anchors.filter(a=>a.includes('data-cta-position="faq-labios"')).map(a=>a.match(/href="([^"]+)"/)[1]),[advice.target,book.target]);
   assert.deepEqual(svc.offers.itemOffered,offers.slice(0,3).map(o=>({'@id':o.itemOffered['@id']})));
   for(const o of offers.slice(0,5)){
     const text=direct(o.potentialAction,'id="'+new URL(o.url).hash.slice(1)+'"');
     assert(text.includes(o.name)&&text.includes(o.price?Number(o.price)+' €':'desde 350 €'));
     assert(!text.includes('Hydra'));
   }
   const salon=graphs(read('index.html'))[0];
   const lip=salon.hasOfferCatalog.itemListElement.find(c=>c.url===url);
   assert.equal(lip['@id'],svc.hasOfferCatalog['@id']);
   assert.deepEqual(lip.itemListElement,offers.map(o=>({'@id':o['@id']})));
   const guide=read('tratamientos/guia-tratamientos-nohuska.html');
   for(const id of ['hydra-lips','precios','labios-3d','dark-lips','repaso-labios','reservar','valoracion-gratuita']){
     assert(guide.includes('href="/'+file+'#'+id+'"')&&html.includes(' id="'+id+'"'),id);
   }
   for(const f of ['index.html','valentina.html','resultados.html','tratamientos/micropigmentacion-valles-oriental.html']){
     const page=graphs(read(f)).find(x=>['AboutPage','WebPage','CollectionPage'].includes(x['@type']));
     assert(page.mentions.some(m=>m['@id']===svc['@id'])&&page.relatedLink.includes(url+'#reservar'),f);
   }
   for(const a of svc.potentialAction)assert(read('llms.txt').includes(']('+a.target+')'));
 }
 if(['tratamientos/freckles-barcelona.html','tratamientos/micropigmentacion-pecas-granollers.html'].includes(file))
   expected.push([undefined,undefined,file.endsWith('-barcelona.html')?'199.00':'190.00','EUR'],['Valoración gratuita de pecas','0.00',undefined,'EUR']);
 if(['tratamientos/freckles-barcelona.html','tratamientos/micropigmentacion-granollers.html'].includes(file)){
   for(const [name,price] of [['Lunar de la suerte · Beauty Spot','65.00'],['Pack Dúo · 2 lunares','110.00'],['Pack Fortuna · 3 lunares','150.00'],['Valoración gratuita de lunares','0.00']])
     expected.push([name,file.endsWith('-barcelona.html')?({'65.00':'69.00','110.00':'119.00','150.00':'159.00'}[price]||price):price,undefined,'EUR']);
 }
 if(file==='tratamientos/guia-tratamientos-nohuska.html'){
   expected.push(['Diseño de cejas en Barcelona ciudad','20.00',undefined,'EUR'],
                 ['Limpieza facial en Barcelona ciudad · K-Beauty Luxury Facial','75.00',undefined,'EUR']);
 }
 assert.deepEqual(prices(nodes),expected,file+': confirmed tariffs including minimum prices');
}
const info=read('llms.txt');
checkCommercialCopy('llms.txt',info);
assert(info.includes(branchURL)&&info.includes(street)&&info.includes('08008 Barcelona'));
assert(info.includes('tiene estudio en Barcelona ciudad y en Granollers'));
assert(!/se desplaza a Barcelona|no en Barcelona ciudad/i.test(info));
assert(read('tratamientos/micropigmentacion-barcelona.html').includes('id="estudio-barcelona"'));
const home=read('index.html'),business=graphs(home)[0];
assert.equal(business['@id'],'https://nohuska.com/#business');
assert.equal(business.address.addressLocality,'Granollers');
assert.equal(business.address.postalCode,'08402');
assert.equal(business.branchCode,'GRA');
assert.equal(business.parentOrganization['@id'],'https://nohuska.com/#organization');
for(const f of ['tratamientos/extensiones-pestanas-granollers.html','tratamientos/pestanas-granollers.html',
 'tratamientos/pestanas-valles-oriental.html','tratamientos/pestanas-barcelona.html','guias/lifting-o-extensiones-pestanas.html']){
 const salon=graphs(read(f)).find(x=>x['@id']===business['@id']);
 for(const k of ['@type','name','url','address','telephone','priceRange'])assert.deepEqual(salon[k],business[k],f+': same studio: '+k);
 assert(business.image.includes(salon.image));
}
const pmu='https://nohuska.com/tratamientos/micropigmentacion-cejas-granollers.html';
const browPage=read(new URL(pmu).pathname.slice(1)),services=graphs(browPage).filter(n=>n['@type']==='Service');
const catalog=services.find(s=>s.url===pmu).hasOfferCatalog;
assert.equal(business.hasOfferCatalog.itemListElement.find(c=>c.url===pmu)['@id'],catalog['@id']);
const priced=services.filter(s=>s.offers?.['@type']==='Offer');
    const followUps=services.filter(s=>s.offers&&!s.offers['@type']);
    assert.deepEqual(followUps.map(s=>s.offers['@id']),['retoque-anual-cejas','valoracion-cejas'].map(k=>'https://nohuska.com/tratamientos/cejas-granollers.html#tarifa-'+k+'-oferta'));
    assert.equal(priced.length,5);
assert.deepEqual(catalog.itemListElement.map(o=>o['@id']).sort(),priced.map(s=>s.offers['@id']).sort());
for(const s of priced){
 assert.equal(s.offers.itemOffered['@id'],s['@id']);
 assert.equal(s.offers.seller['@id'],business['@id']);
 assert.equal(s.offers.url,s.url);
}
const results=read('resultados.html'),gallery=graphs(results).find(n=>n['@type']==='ItemList');
// La tarifa, la consulta de piel y el enlace de cita son destinos distintos incluso sin JS.
const facialURL='https://nohuska.com/tratamientos/limpieza-facial-coreana-granollers.html';
const facialHTML=read(new URL(facialURL).pathname.slice(1));
const ritual=graphs(facialHTML).find(x=>x['@id']===facialURL+'#service');
assert.equal(ritual.offers.price,'50.00');
assert.equal(ritual.offers.priceCurrency,'EUR');
assert.equal(ritual.offers.url,facialURL+'#reservar');
assert.equal(ritual.availableChannel.serviceUrl,ritual.offers.url);
assert.equal(ritual.potentialAction['@type'],'CommunicateAction');
assert.equal(ritual.potentialAction.target,new URL(ritual.potentialAction.target).href);
assert(ritual.description.includes('5 % de sus beneficios a la protección animal'));
assert(ritual.description.includes('masaje facial, cervical y capilar'));
assert(ritual.description.includes('60 minutos'));
assert.equal(facialHTML.split('id="reservar"').length,2);
assert(info.includes(ritual.offers.url));
assert.deepEqual(ritual.hasOfferCatalog,business.hasOfferCatalog.itemListElement.find(c=>c.url===facialURL));
for(const file of [new URL(facialURL).pathname.slice(1),'tratamientos/limpieza-facial-valles-oriental.html','guias/limpieza-facial-coreana-que-es.html']){
 const html=read(file),hero=html.split('<main')[1].split('</section>')[0];
 const buttons=[...hero.matchAll(/<a class="btn [^>]+>/g)].map(m=>m[0]);
 assert.equal(buttons.length,2);
 const guide=file.startsWith('guias/');
 const find=(intent,attr=guide&&intent==='appointment'?'data-href-granollers':'href')=>new URL(
   buttons.find(b=>b.includes('data-contact-intent="'+intent+'"')).match(new RegExp(' '+attr+'="([^"]+)"'))[1]);
 if(guide){
   const bc=find('appointment','data-href-barcelona');
   assert.equal(bc.origin+bc.pathname,'https://wa.me/34624011715');
   assert.match(bc.searchParams.get('text'),/75 €\) en Barcelona ciudad.*\n\nReferencia: WEB-KBEAUTY-BARCELONA-/);
   assert.match(find('valuation').searchParams.get('text'),/WEB-LIMPIEZA-FACIAL-SIN-ESPECIFICAR-/);
   assert.match(find('appointment','href').searchParams.get('text'),/WEB-KBEAUTY-SIN-ESPECIFICAR-/);
 }
 const wa=find('appointment');
 assert.equal(wa.href,ritual.potentialAction.target);
 assert.equal(wa.origin+wa.pathname,'https://wa.me/34624011715');
 assert.match(wa.searchParams.get('text'),/reservar una limpieza facial coreana vegana K-Beauty de 50 € en Granollers/);
 assert(!find('valuation').searchParams.get('text').includes('€'));
 if(file.startsWith('tratamientos/')){
    const parts=graphs(html);
    const channel=parts.find(n=>n['@id']==='https://nohuska.com/'+file+'#service').availableChannel;
    assert.equal(channel.serviceUrl,ritual.offers.url);
    assert.deepEqual(channel.serviceLocation['@type'],business['@type']);
    assert.equal(channel.serviceLocation['@id'],parts.find(n=>n['@id']==='https://nohuska.com/#valentina').worksFor['@id']);
    assert.equal(channel.serviceLocation.telephone,business.telephone);
    assert.equal(channel.serviceLocation.priceRange,business.priceRange);
    assert(business.image.includes(channel.serviceLocation.image));
 }
}
const liftingUrl='https://nohuska.com/tratamientos/lifting-pestanas-granollers.html';
const liftingHtml=read(new URL(liftingUrl).pathname.slice(1));
const liftingService=graphs(liftingHtml).find(n=>n['@id']===liftingUrl+'#service');
assert.deepEqual(liftingService.hasOfferCatalog,business.hasOfferCatalog.itemListElement.find(c=>c.url===liftingUrl));
assert.equal(liftingService.offers.length,2);
for(const [id,price,name] of [['lifting-sin-tinte',45,'Lifting coreano sin tinte'],['lifting-con-tinte',55,'Lifting coreano con tinte vegano']]){
 const url=liftingUrl+'#'+id;
 const offer=liftingService.offers.find(o=>o.url===url);
 assert.deepEqual([offer.name,offer.price,offer.priceCurrency,offer.itemOffered['@id'],offer.itemOffered.availableChannel.serviceUrl],
   [name,price+'.00','EUR',url,url]);
 assert(liftingService.hasOfferCatalog.itemListElement.some(o=>o['@id']===offer['@id']));
 assert(offer.itemOffered.description.includes('1 hora'));
 assert(liftingHtml.includes('data-consultation-value="opcion-'+id+'" id="'+id+'"')&&info.includes(']('+url+')'));
 const anchor=liftingHtml.match(new RegExp('<a [^>]+data-cta-position="faq-'+id+'"[^>]*>[^<]+</a>'))[0];
 const wa=new URL(anchor.match(/href="([^"]+)"/)[1]);
 assert.equal(wa.origin+wa.pathname,'https://wa.me/34624011715');
 assert(anchor.includes('data-fixed-consultation')&&anchor.includes('data-service="'+id+'"')&&anchor.includes('data-contact-intent="appointment"'));
 assert(wa.searchParams.get('text').includes(name+' ('+price+' €) en Granollers'));
}
assert(liftingHtml.includes('href="https://share.google/avmiWneWwmrhqdJWC"'));
assert.match(liftingHtml,/59 reseñas de Granollers<\/a> a 27 de diciembre de 2026/);
assert(liftingHtml.includes('5,0/5 en Google'));
assert(!/aggregateRating|"reviewRating"/.test(liftingHtml));
const liftPage=graphs(liftingHtml).find(n=>n['@type']==='WebPage');
const liftVideo=graphs(liftingHtml).find(n=>n['@type']==='VideoObject');
assert.equal(liftVideo['@id'],liftPage.video['@id']);
assert.equal(liftVideo.duration,'PT8S');
assert(liftingHtml.includes('src="'+new URL(liftVideo.contentUrl).pathname+'"'));
assert(liftingHtml.includes('poster="'+new URL(liftVideo.thumbnailUrl).pathname+'"'));
const requests=[liftingService.potentialAction,...liftingService.offers.map(o=>o.itemOffered.potentialAction)];
assert.deepEqual(liftPage.potentialAction.map(a=>a['@id']).sort(),requests.map(a=>a['@id']).sort());
for(const [i,request] of requests.entries()){
 const text=new URL(request.target).searchParams.get('text');
 assert.equal(request['@type'],'CommunicateAction');
 assert(liftingHtml.includes('href="'+request.target+'"'));
 assert(info.includes(']('+request.target.replaceAll('(','%28').replaceAll(')','%29')+')'));
 assert(request.target.startsWith('https://wa.me/34624011715?text='));
 assert(text.includes('en Granollers')&&text.includes('GRANOLLERS-'));
 if(i===0) assert.match(text,/valoración gratuita/);
 else {
   const offer=liftingService.offers[i-1];
   assert.equal(request.object['@id'],offer.itemOffered['@id']);
   assert(text.includes(offer.name+' ('+Number(offer.price)+' €)'));
 }
}
assert.match(liftingHtml,/55 € con tinte vegano incluido o 45 € sin tinte/);
assert.match(liftingHtml,/5 % de sus beneficios/);
for(const doc of [results,read('tratamientos/pestanas-granollers.html')]){
 assert(doc.replace(/ data-href-(?:granollers|barcelona)="[^"]+"/g,'')
   .includes('href="'+new URL(liftingUrl).pathname+'#lifting-con-tinte" style="text-decoration:inherit">Lifting coreano con tinte</a>'));
}
const comparison=gallery.itemListElement.find(e=>e.url.endsWith('#resultado-1')).item;
const nano=services.find(s=>s.url===pmu+'#nanoblading');
assert.equal(comparison.about['@id'],nano['@id']);
assert.deepEqual(comparison.image,nano.subjectOf.slice(0,2));
assert.deepEqual(comparison.image.map(im=>new URL(im.contentUrl).pathname.split('/').pop()),['marina-rostro-antes-v3.jpg','marina-rostro-despues-v3.jpg']);
for(const photo of nano.subjectOf){
 const src=new URL(photo.contentUrl).pathname;
 assert.equal(photo.about['@id'],nano['@id']);
 assert(browPage.includes('src="'+src+'"')&&fs.existsSync(path.join(root,src)));
 if(comparison.image.some(im=>im.contentUrl===photo.contentUrl))assert(results.includes('src="'+src.slice(1)+'"'));
}
assert(read('llms.txt').includes(pmu+'#resultado-nanoblading)'));
const lam='https://nohuska.com/tratamientos/nohuska-natural-brow-granollers.html';
const page=read(new URL(lam).pathname.slice(1)),lamNodes=graphs(page);
const lamCatalog=lamNodes.find(n=>n['@type']==='WebPage').mainEntity;
assert.equal(lamCatalog['@id'],business.hasOfferCatalog.itemListElement.find(c=>c.url===lam)['@id']);
assert.equal(lamCatalog.itemListElement.length,2);
for(const [id,anchor,price,examples] of [
 ['laminado-sin-tinte','laminado-sin-tinte','45.00',[4]],
 ['service','natural-brow-con-tinte','55.00',[2,3]]
]){
 const service=lamNodes.find(n=>n['@id']===lam+'#'+id);
 assert.deepEqual(service.areaServed.map(z=>z.name),['Granollers','Vallès Oriental']);
 const offer=service.offers;
 assert(lamCatalog.itemListElement.some(o=>o['@id']===offer['@id']));
 assert.equal(offer.itemOffered['@id'],service['@id']);
 assert.deepEqual([offer.price,offer.priceCurrency,offer.seller['@id']], [price,'EUR',business['@id']]);
 assert.equal(offer.url,lam+'#'+anchor);
 assert.equal(service.availableChannel.serviceUrl,offer.url);
 assert(page.includes('data-consultation-value="opcion-'+anchor+'" id="'+anchor+'"'));
 assert(read('llms.txt').includes(offer.url+')'));
 for(const pos of examples){
   const image=gallery.itemListElement.find(e=>e.position===pos).item;
   const photo=service.subjectOf.find(v=>v['@id']===image['@id']);
   assert.equal(image.about['@id'],service['@id']);
   assert.equal(photo.contentUrl,image.contentUrl);
   assert.equal(photo.url,image.url);
   assert.equal(photo.caption,image.caption);
   assert.equal(photo.about['@id'],service['@id']);
   const card=results.split('id="resultado-'+pos+'">')[1].split('</figure>')[0];
   assert(card.includes('href="'+new URL(offer.url).pathname+'#'+anchor+'"'), 'Resultado vinculado a su modalidad: '+pos);
 }
}
const xml=read('sitemap.xml');
assert(xml.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'));
for(const [url,doc] of [[lam,page],['https://nohuska.com/resultados.html',results]]){
 const entry=xml.split('<loc>'+url+'</loc>')[1].split('</url>')[0];
 const images=[...entry.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m=>m[1]);
 const cases=images.filter(img=>img.endsWith('/caso-micropigmentacion-pecas-nohuska-20261021.jpg'));
 assert.equal(cases.length,url===lam?0:1);
 assert.equal(new Set(images.filter(img=>!cases.includes(img))).size,3);
 for(const img of images){
   const path=new URL(img).pathname.slice(1);
   assert(doc.includes(path)&&fs.existsSync(path),'Imagen de resultado ausente: '+path);
 }
}
assert(page.includes('Por 10 € más, Natural Brow™ añade tinte híbrido (55 €)'));
assert(page.includes('<style media="(max-width:820px)">.page-hero figure.photo{aspect-ratio:3/4;max-height:62svh}</style>'));
const colorOnly=graphs(read('tratamientos/tinte-hibrido-cejas-granollers.html')).find(n=>n['@type']==='Service');
assert.equal(colorOnly.offers.price,'35.00');
assert(colorOnly.description.includes('sin laminado'));
for(const [url,price] of shapePrices){
 const {pathname,hash}=new URL(url),html=read(pathname.slice(1));
 const services=graphs(html).filter(n=>n['@id']===url);
 assert.equal(services.length,1);
 const [s]=services;
 assert.deepEqual([s['@type'],s.offers.price,s.offers.url,s.availableChannel.serviceUrl],['Service',price,url,url]);
 assert.deepEqual(s.areaServed.map(z=>z.name),pathname.endsWith('nohuska-men-granollers.html')?['Granollers','Vallès Oriental','Barcelona']:['Granollers','Vallès Oriental']);
 const target=html.match(new RegExp('data-consultation-value="([^"]+)" id="'+hash.slice(1)+'"'))[1];
 const option=html.match(new RegExp('<option [^>]+id="'+target+'"[^>]*>'))[0];
 assert(option.includes(Number(price)+' €')&&option.includes('disponibilidad'));
 assert.equal(option.includes('visagismo'),/premium|diseno-cejas/.test(hash));
}
assert(browPage.includes('data-consultation-value="opcion-nanoblading" id="resultado-nanoblading"'));
assert.equal(business.identifier.value,'ChIJW9xVvX7HpBIRuFPY__9tyXU');
assert(business.sameAs.some(u=>u.includes('maps.apple.com/place?place-id=IDBEF4062C5D5DD17')));
assert(read('opina.html').includes('https://g.page/r/CbhT2P__bcl1EBM/review'));
for(const file of ['index.html','resultados.html','valentina.html','the-soul-of-nohuska.html','formacion.html','contacto.html'])assert.equal(read(file).replace(/\r/g,''),baseline(file).replace(/\r/g,''),file+': approved identity page unchanged');
assert.equal(read('smile.html').slice(read('smile.html').indexOf('<header')).replace(/\r/g,''),baseline('smile.html').slice(baseline('smile.html').indexOf('<header')).replace(/\r/g,''),'Smile visible design and content unchanged');
const desktopMenu='a#dark-lips[data-fixed-consultation],a#korean-gaze[data-fixed-consultation]{scroll-margin-top:var(--header-h,76px)}\n@media (min-width:1281px){\n  .nav>a,.nav-item>button{white-space:nowrap;padding-inline:clamp(4px,calc(5vw - 60px),14px)}\n}\n';
assert.equal(read('assets/rediseno/css/site.css').replace(/\r/g,''),baseline('assets/rediseno/css/site.css').replace(/\r/g,'').replace('@media (max-width:1280px){',desktopMenu+'@media (max-width:1280px){'));
// Se autoriza adaptar la carga del mapa a la sede, no el resto del comportamiento.
const script='assets/rediseno/js/site.js',js=read(script).replace(/\r/g,'');
const mapBlock=/\/\/ Google map only after an explicit click[^]*?(?=\/\/ Google reviews through)/;
assert.equal(js.replace(mapBlock,''),require('./menu_expected.cjs')(baseline(script).replace(/\r/g,'')).replace(mapBlock,''));
const mapJS=js.match(mapBlock)[0];
assert(mapJS.includes('nohuska:sede')&&mapJS.includes(street)&&mapJS.includes('Granollers'));
assert.match(mapJS,/button\.addEventListener\("click"[^]*?document\.createElement\("iframe"\)[^]*?https:\/\/www\.google\.com\/maps\?q=/);
assert(mapJS.includes('width:100%;height:320px;border:0;border-radius:10px'));
console.log('PASS: '+files.length+' pages checked for business identity, structured service facts/prices, authentic Maps links and visible FAQ; approved identity, CSS and map activation preserved.');
