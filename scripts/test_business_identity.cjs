"use strict";
// Public identity regression checks. Does not access accounts or send reviews.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const internalFiles=require('node:child_process').execFileSync('git',['ls-files','outputs/','docs/','backups/','SEO-*.md','ANTES-DE-PUBLICAR.md'],{cwd:root,encoding:'utf8'}).trim();
assert.equal(internalFiles,'','Internal documents and backups must not be deployed from this public repository');
const directories=['','tratamientos','guias','pecas'];
const officialFeature='0x12a4c77ebd55dc5b:0x75c96dffffd853b8';
const officialPlace='ChIJW9xVvX7HpBIRuFPY__9tyXU';
const reviewUrl='https://g.page/r/CbhT2P__bcl1EBM/review';
const walk=(v,fn)=>{if(Array.isArray(v))v.forEach(x=>walk(x,fn));else if(v&&typeof v==='object'){fn(v);Object.values(v).forEach(x=>walk(x,fn));}};
let files=0,mapsLinks=0;
for(const dir of directories){for(const name of fs.readdirSync(path.join(root,dir))){if(!name.endsWith('.html'))continue;const file=path.join(dir,name),html=fs.readFileSync(path.join(root,file),'utf8');files++;
 for(const [,url] of html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)){
   assert.doesNotMatch(new URL(url.replaceAll('&amp;','&')).searchParams.get('text')||'',/os he encontrado en google/i,file+': un mensaje de reserva no debe inventar la procedencia');
 }
 assert(!/nuodermoestetica|Nuo Dermo|Plaça de la Porxada|931\s*41\s*48\s*60/i.test(html),file+' foreign business identity');
 // The owner has not authorized publishing a replacement opening schedule.
 assert(!/openingHoursSpecification|horario habitual.{0,20}lunes a sábado/i.test(html),file+' unapproved opening hours');
 for(const m of html.matchAll(/https?:\/\/[^"<>\s]+/g)){const url=m[0];if(/google\.com\/maps|maps\.google\.com/.test(url)){mapsLinks++;for(const id of url.matchAll(/0x[0-9a-f]+:0x[0-9a-f]+/gi))assert.equal(id[0],officialFeature,file+' Maps feature');const place=url.match(/(?:query_place_id|destination_place_id|placeid)=([^&]+)/i);if(place)assert.equal(place[1],officialPlace,file+' place ID');}}
 for(const block of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([^]*?)<\/script>/gi)){walk(JSON.parse(block[1]),v=>{const types=[].concat(v['@type']||[]);if(v['@id']==='https://nohuska.com/#business'){if(v.name)assert.equal(v.name,'Nohuska Beauty Lab');if(v.telephone)assert.equal(v.telephone,'+34624011715');}if(types.some(t=>['BeautySalon','HealthAndBeautyBusiness','LocalBusiness','Organization'].includes(t))){assert(!v.aggregateRating&&!v.review,file+' self-serving business review markup');}if(types.includes('PostalAddress')){assert.equal(v.streetAddress,'Avinguda Sant Esteve, 40',file+' street');assert.equal(v.addressLocality,'Granollers',file+' city');if(v.postalCode)assert.equal(v.postalCode,'08402',file+' postcode');}});}
}}
const home=fs.readFileSync(path.join(root,'index.html'),'utf8'),opina=fs.readFileSync(path.join(root,'opina.html'),'utf8');
const business=JSON.parse(home.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1]);assert.equal(business.identifier.value,officialPlace);assert(business.hasMap.includes(officialFeature));
assert.equal(business.address.postalCode,'08402');
assert(business.sameAs.some(u=>u.includes('maps.apple.com/place?place-id=IDBEF4062C5D5DD17')),'verified Apple identity');
assert(opina.includes('href="'+reviewUrl+'"'));assert(opina.includes('noindex,follow'));assert(opina.includes('No necesitas seguir un guion ni incluir palabras clave'));
assert(opina.includes('href="https://www.treatwell.es/establecimiento/nohuska-beauty-lab/"'));
assert(opina.includes('no un formulario directo de reseña'));
const brow=fs.readFileSync(path.join(root,'tratamientos/micropigmentacion-cejas-granollers.html'),'utf8');
const browGraph=JSON.parse(brow.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'];
const nano=browGraph.find(v=>v['@id']==='https://nohuska.com/tratamientos/micropigmentacion-cejas-granollers.html#nanoblading');
assert.equal(nano.serviceType,'Nanoblading manual');assert.equal(nano.offers.price,'277.00');assert.equal(nano.offers.priceCurrency,'EUR');
assert(brow.includes('id="nanoblading"'));assert(nano.image.endsWith('/nanoblading-cejas-antes-despues-nohuska.jpg'));
const hair=browGraph.find(v=>v['@id']?.endsWith('#hair-stroke'));assert.equal(hair.provider['@id'],'https://nohuska.com/#business');assert(brow.includes('id="hair-stroke"'));
const priceAnswer=browGraph.find(v=>v['@type']==='FAQPage').mainEntity.find(v=>v.name==='¿Cuánto cuesta la micropigmentación de cejas?').acceptedAnswer.text;
const visiblePrice=brow.match(/<summary>¿Cuánto cuesta la micropigmentación de cejas\?<\/summary><p>([^]*?)<\/p>/)[1].replace(/<[^>]+>/g,'');
assert.equal(visiblePrice,priceAnswer,'Visible and structured brow prices must agree');
assert(priceAnswer.includes('micropigmentación de cejas cuesta 230 €') && priceAnswer.includes('microblading cuesta 257 € y el nanoblading manual 277 €, sin repaso incluido'));
assert(priceAnswer.includes('corregir una micropigmentación antigua, el precio se determina tras valorar'));
const menu=fs.readFileSync(path.join(root,'tratamientos/guia-tratamientos-nohuska.html'),'utf8');
assert(menu.includes('Micropigmentación de cejas: 230 €') && menu.includes('Microblading: 257 €. Nanoblading manual: 277 €, sin repaso'));
const browCards=(menu.match(/<article\b[^>]*>[\s\S]*?<\/article>/g)||[]).filter(card=>card.includes('href="nohuska-natural-brow-granollers.html"'));
assert.equal(browCards.length,1,'Keep the comparison on one card linking the same canonical page');
for(const detail of ['id="laminado-cejas"','id="experiencia-brow"','45 €','55 €','1 hora'])assert(browCards[0].includes(detail),'Keep both incoming anchors and the confirmed offer');
const llms=fs.readFileSync(path.join(root,'llms.txt'),'utf8');
assert(llms.includes('Micropigmentación de cejas: 230 €') && llms.includes('Microblading: 257 €. Nanoblading manual: 277 €, sin repaso incluido') && llms.includes('correcciones de trabajos antiguos cuestan desde 350 €, con presupuesto tras valoración'));
const barcelona=fs.readFileSync(path.join(root,'tratamientos/micropigmentacion-cejas-barcelona.html'),'utf8');
const barcelonaGraph=JSON.parse(barcelona.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'];
const offers=barcelonaGraph.find(v=>v['@type']==='Service').offers;
for(const name of ['Nanoblading manual','Microblading manual']){const offer=offers.find(v=>v.name===name);assert.equal(offer.price,name==='Nanoblading manual'?'277.00':'257.00');assert.equal(offer.priceCurrency,'EUR');assert(offer.description.includes('Retoque no incluido'));}
const barcelonaPrice=barcelonaGraph.find(v=>v['@type']==='FAQPage').mainEntity.find(v=>v.name==='¿Cuánto cuesta el nanoblading?').acceptedAnswer.text;
assert.equal(barcelona.match(/<summary>¿Cuánto cuesta el nanoblading\?<\/summary><p>([^]*?)<\/p>/)[1],barcelonaPrice,'Visible and structured Barcelona prices must agree');
assert(barcelonaPrice.includes('microblading cuesta 257 € y el nanoblading manual 277 €') && barcelonaPrice.includes('micropigmentación de cejas cuesta 230 €') && barcelonaPrice.includes('corregir un trabajo anterior'));
assert(barcelonaPrice.includes('no incluyen retoque'));
const bcnDescription=barcelona.match(/<meta name="description" content="([^"]+)"/)[1];
assert(bcnDescription.includes("257 €")&&bcnDescription.includes("277 €")&&bcnDescription.includes("230 €")&&bcnDescription.includes("repaso no incluido"));
assert.equal(bcnDescription,barcelona.match(/<meta property="og:description" content="([^"]+)"/)[1]);
assert.equal([...barcelona.matchAll(/<img\b[^>]*src="\.\.\/assets\/nanoblading-cejas-antes-despues-nohuska\.jpg"/g)].length,1,'Barcelona must show its existing case once, not duplicate it');
assert(barcelona.indexOf('src="../assets/nanoblading-cejas-antes-despues-nohuska.jpg"')<barcelona.indexOf('<div class="facts">'),'Barcelona must show the real case in the hero');
assert(barcelona.includes('id="caso-nanoblading"'),'Keep the existing case-context fragment');
const regionalBrows=fs.readFileSync(path.join(root,'tratamientos/cejas-valles-oriental.html'),'utf8');
assert(regionalBrows.includes('href="nohuska-natural-brow-granollers.html#natural-brow-con-tinte">Natural Brow con tinte'));
assert(regionalBrows.includes('55 € · aproximadamente 1 hora')&&regionalBrows.includes('Repaso no incluido'));
const generalBrows=fs.readFileSync(path.join(root,'tratamientos/cejas-granollers.html'),'utf8');
assert(!generalBrows.includes('href="nohuska-natural-brow-granollers.html#laminado-tinte"'),'Enter the service at its offer and evidence, rather than skipping them');
const regionalLashes=fs.readFileSync(path.join(root,'tratamientos/pestanas-valles-oriental.html'),'utf8');
const regionalLashGraph=JSON.parse(regionalLashes.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'];
const regionalTint=regionalLashGraph.find(v=>v['@type']==='FAQPage').mainEntity.find(v=>v.name==='¿El lifting coreano incluye tinte?').acceptedAnswer.text;
assert.equal(regionalLashes.match(/<summary>¿El lifting coreano incluye tinte\?<\/summary><p>([^]*?)<\/p>/)[1],regionalTint,'Regional visible and structured tint inclusion must agree');
assert(regionalTint.includes('sin tinte por 45 €')&&regionalTint.includes('45 minutos')&&regionalTint.includes('con tinte vegano por 55 €')&&regionalTint.includes('1 hora'));
assert(regionalLashes.includes('href="../resultados.html#lifting-coreano"'));
for(const file of ['micropigmentacion-cejas-barcelona.html','micropigmentacion-capilar-barcelona.html']){
 const html=fs.readFileSync(path.join(root,'tratamientos',file),'utf8');
 const graph=JSON.parse(html.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'];
 const answer=graph.find(v=>v['@type']==='FAQPage').mainEntity.find(v=>v.name==='¿Cómo llego desde Barcelona?').acceptedAnswer.text;
 assert.equal(html.match(/<summary>¿Cómo llego desde Barcelona\?<\/summary><p>([^]*?)<\/p>/)[1],answer,file+' visible and structured travel instructions');
 assert(answer.includes('La R8 no pasa por Barcelona ciudad')&&answer.includes('verifica horarios y alteraciones'));
}
for(const file of ['micropigmentacion-cejas-barcelona.html','micropigmentacion-capilar-barcelona.html','micropigmentacion-capilar-granollers.html','micropigmentacion-barcelona.html']){
 const html=fs.readFileSync(path.join(root,'tratamientos',file),'utf8');
 assert(!html.includes('R2 Nord o R8 hasta'),file+' misleading direct Barcelona route');
 assert(html.includes('https://rodalies.gencat.cat/ca/alteracions_del_servei'),file+' official travel updates');
}
for(const file of ['micropigmentacion-cejas-barcelona.html','cejas-valles-oriental.html','pestanas-valles-oriental.html','limpieza-facial-valles-oriental.html'])assert(menu.includes('href="'+file+'"'),'Treatment guide must link to '+file);
const comarca=fs.readFileSync(path.join(root,'tratamientos/micropigmentacion-valles-oriental.html'),'utf8');
assert(comarca.includes('href="micropigmentacion-cejas-granollers.html"'));
assert(!comarca.match(/<meta name="description"[^>]+>/)[0].includes('Natural Brow'),'Natural Brow is not micropigmentation');
assert(menu.includes('285 €') && menu.includes('Primera puesta: 55 €') && menu.includes('cualquier efecto, forma o volumen') && /Click Lash: 35 €<\/strong>, en unos 30 minutos/.test(menu) && menu.includes('El relleno de extensiones cuesta 35 €'));
assert(llms.includes('primera puesta 55 € para cualquier efecto, forma y volumen') && llms.includes('relleno 35 €, retirada 15 €. Click Lash™: 35 €'));
const extensions=fs.readFileSync(path.join(root,'tratamientos/extensiones-pestanas-granollers.html'),'utf8');
const extensionsGraph=JSON.parse(extensions.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'];
for(const [fragment,price] of [['pelo-a-pelo','55.00'],['click-lash','35.00']]){const service=extensionsGraph.find(v=>(v['@id']||'').endsWith('#'+fragment));assert.equal(service.offers.price,price);assert.equal(service.offers.priceCurrency,'EUR');}
const extensionsPrice=extensionsGraph.find(v=>v['@type']==='FAQPage').mainEntity.find(v=>v.name==='¿Cuánto cuestan las extensiones y cuánto dura la cita?').acceptedAnswer.text;
assert.equal(extensions.match(/<summary>¿Cuánto cuestan las extensiones y cuánto dura la cita\?<\/summary><p>([^]*?)<\/p>/)[1].replace(/<[^>]+>/g,''),extensionsPrice,'Visible and structured extension prices must agree');
assert(extensionsPrice.includes('La primera puesta cuesta 55 € para cualquier efecto, forma o volumen y dura unos 90 minutos. Relleno: 35 €. Retirada: 15 €. Click Lash™: 35 €'));
assert(extensionsPrice.includes('cita de unos 30 minutos'));
const lashes=fs.readFileSync(path.join(root,'tratamientos/pestanas-granollers.html'),'utf8');
const lashesGraph=JSON.parse(lashes.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'];
const clickAnswer=lashesGraph.find(v=>v['@type']==='FAQPage').mainEntity.find(v=>v.name==='¿Qué es Click Lash?').acceptedAnswer.text;
assert.equal(lashes.match(/<summary>¿Qué es Click Lash\?<\/summary><p>([^]*?)<\/p>/)[1],clickAnswer,'Visible and structured Click Lash price must agree');
assert(clickAnswer.includes('La tarifa es de 35 €.')&&clickAnswer.includes('30 minutos'));
assert(home.includes('Selección de opiniones facilitada por Nohuska') && home.includes('Son experiencias personales, no promesas de resultados'));
assert(home.includes('https://g.page/r/CbhT2P__bcl1EBM/review'));
assert(home.includes('href="tratamientos/pestanas-granollers.html"'));
const results=fs.readFileSync(path.join(root,'resultados.html'),'utf8');
const resultGraph=JSON.parse(results.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'];
const caseList=resultGraph.find(v=>v['@type']==='ItemList');
assert.equal(caseList.numberOfItems,caseList.itemListElement.length,'Case count must match structured entries');
assert.equal(caseList.numberOfItems,[...results.matchAll(/<figure\b[^>]*\bid="/g)].length,'Every listed case must have a visible figure');
for(const item of caseList.itemListElement)assert(results.includes('id="'+new URL(item.url).hash.slice(1)+'"'),'Case fragment must exist');
assert(results.includes('href="tratamientos/cejas-granollers.html"')); assert(generalBrows.includes('micropigmentacion-cejas-granollers.html'));
assert(brow.includes('href="../resultados.html#nanoblading"'),'Existing brow case must connect to the collection');
const extensionOptions=extensionsGraph.find(v=>v['@type']==='FAQPage').mainEntity.find(v=>v.name==='¿Qué opciones de pestañas postizas ofrecéis en Granollers?').acceptedAnswer.text;
assert.equal(extensions.match(/<summary>¿Qué opciones de pestañas postizas ofrecéis en Granollers\?<\/summary><p>([^]*?)<\/p>/)[1],extensionOptions,'Visible and structured extension choices must agree');
assert(!extensions.includes('Dos opciones para añadir presencia'),'Three active extension services must not be introduced as two');
for(const file of ['nohuska-natural-brow-granollers.html','lifting-pestanas-granollers.html','limpieza-facial-coreana-granollers.html','extensiones-pestanas-granollers.html']){
 const html=fs.readFileSync(path.join(root,'tratamientos',file),'utf8');
 assert(/\d+ reseñas del centro/.test(html),file+' must label the rating as business-wide');
 assert(/<time datetime="\d{4}-\d{2}-\d{2}">/.test(html),file+' must date the Google snapshot');
 assert(!/"@type"\s*:\s*"(?:Review|AggregateRating)"/.test(html),file+' must not turn its own reviews into rich-result markup');
}
for(const file of ['nohuska-natural-brow-granollers.html','lifting-pestanas-granollers.html']){
 const html=fs.readFileSync(path.join(root,'tratamientos',file),'utf8');
 const description=html.match(/<meta name="description" content="([^"]+)"/)[1];
 assert.equal(description,html.match(/<meta property="og:description" content="([^"]+)"/)[1],file+' search and social descriptions must agree');
 assert(description.includes('55 €')&&/1 (?:hora|h)\b/.test(description)&&description.includes('valoración gratuita'),file+' snippet must reflect the confirmed offer');
 if(file==='lifting-pestanas-granollers.html')assert(description.includes('sin tinte 45 €/45 min')&&description.includes('con tinte vegano 55 €/1 h'),'Snippet must distinguish both lifting variants');
}
const naturalSnippet=fs.readFileSync(path.join(root,'tratamientos/nohuska-natural-brow-granollers.html'),'utf8');
assert.equal([...naturalSnippet.matchAll(/<div class="fact" data-nosnippet>/g)].length,2,'Exclude only the duplicate price/time cards from snippets');
assert(naturalSnippet.includes('Natural Brow incluye visagismo, diseño, laminado, depilación y tinte híbrido de cejas'),'Natural Brow must make the complete package scope explicit');
assert(naturalSnippet.includes('5,0/5 · 42 reseñas del centro') && naturalSnippet.includes('<time datetime="2026-11-30">30 de noviembre de 2026</time>'));
assert(!/<(?:main|body)[^>]*data-nosnippet/.test(naturalSnippet),'Keep the treatment content available for search snippets');
const bcnNanoTime=barcelonaGraph.find(v=>v["@type"]==="FAQPage").mainEntity.find(v=>v.name==="¿Cuánto tiempo debo reservar para nanoblading?").acceptedAnswer.text;
assert.equal(barcelona.match(/<summary>¿Cuánto tiempo debo reservar para nanoblading\?<\/summary><p>([^]*?)<\/p>/)[1],bcnNanoTime);
assert(bcnNanoTime.includes("aproximadamente 2 horas")&&bcnNanoTime.includes("no está incluido en los 277 €"));
const bcnHub=fs.readFileSync(path.join(root,"tratamientos/micropigmentacion-barcelona.html"),"utf8");
assert(bcnHub.includes("micropigmentacion-cejas-barcelona.html#precios-cejas-barcelona")&&barcelona.includes("id=\"precios-cejas-barcelona\""));
assert(bcnHub.includes("285 €")&&bcnHub.includes("Desde 190 €")&&bcnHub.includes("Desde 450 €"));
const volumeOffer=extensionsGraph.find(v=>v["@id"]==="https://nohuska.com/tratamientos/extensiones-pestanas-granollers.html#volumen");
const firstOffer=extensionsGraph.find(v=>v['@id']?.endsWith('#pelo-a-pelo')).offers;
assert.equal(volumeOffer.offers['@id'],firstOffer['@id']);assert(firstOffer['@id'].endsWith('#primera-puesta'));assert.equal(firstOffer.price,'55.00');assert.equal(extensionsGraph.find(v=>v.url?.endsWith('#relleno')).offers.price,'35.00');assert(extensions.includes("id=\"volumen\""));
assert(extensions.includes("Click Lash, pelo a pelo o volumen, fecha aproximada"));
assert(extensions.includes("Primera puesta: 55 € para cualquier efecto, forma o volumen. Click Lash™ y relleno: 35 € cada uno"));
const liftingPage=fs.readFileSync(path.join(root,'tratamientos/lifting-pestanas-granollers.html'),'utf8');
const liftingGraph=JSON.parse(liftingPage.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'];
const liftingOffers=liftingGraph.find(v=>v['@type']==='Service').offers;
assert.equal(liftingOffers.length,2,'One Korean protocol, exactly two confirmed tint options');
for(const [fragment,name,price] of [['lifting-sin-tinte','Lifting coreano sin tinte','45.00'],['lifting-con-tinte','Lifting coreano con tinte vegano','55.00']]){
 const offer=liftingOffers.find(o=>o.url.endsWith('#'+fragment));
 assert(offer,'Each lifting price must link its actual variant');
 assert.equal(offer.name,name);assert.equal(offer.price,price);assert.equal(offer.priceCurrency,'EUR');assert.equal(offer.seller['@id'],'https://nohuska.com/#business');
 assert(liftingPage.includes('id="'+fragment+'" data-consultation-value="opcion-'+fragment+'"'));
 assert(home.includes('href="tratamientos/pestanas-granollers.html"'),'The new homepage routes to the existing category');
 for(const file of ['tratamientos/pestanas-granollers.html','tratamientos/pestanas-valles-oriental.html','tratamientos/guia-tratamientos-nohuska.html','guias/lifting-o-extensiones-pestanas.html'])
  assert(fs.readFileSync(path.join(root,file),'utf8').includes('lifting-pestanas-granollers.html#'+fragment),file+' must route both lifting options to the canonical landing');
}
for(const question of liftingGraph.find(v=>v['@type']==='FAQPage').mainEntity){
 const visible=[...liftingPage.matchAll(/<summary>([^]*?)<\/summary><p>([^]*?)<\/p>/g)].find(m=>m[1]===question.name);
 assert(visible,'Missing visible lifting answer: '+question.name);
 assert.equal(visible[2].replace(/<[^>]+>/g,''),question.acceptedAnswer.text);
}
assert(liftingPage.includes('mismo protocolo coreano')&&liftingPage.includes('hidratación durante el tratamiento'));
assert(llms.includes('sin tinte, 45 € / unos 45 minutos; con tinte vegano, 55 € / aproximadamente 1 hora'));
const liftingResult=JSON.parse(liftingPage.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'].find(v=>v['@type']==='FAQPage').mainEntity.find(v=>v.name==='¿Cuánto dura el resultado del lifting?').acceptedAnswer.text;
assert.equal(liftingPage.match(/<summary>¿Cuánto dura el resultado del lifting\?<\/summary><p>([^]*?)<\/p>/)[1],liftingResult,'Visible and structured owner-confirmed lifting duration must agree');
assert(liftingResult.includes('5–6 semanas')&&liftingResult.includes('no una garantía')&&liftingResult.includes('1 hora'));
assert(business.hasOfferCatalog.itemListElement.some(v=>v.name==='Extensiones de pestañas: pelo a pelo, volumen y Click Lash'&&v.url==='https://nohuska.com/tratamientos/extensiones-pestanas-granollers.html'),'Homepage catalog must identify the existing extensions service');
for(const [name,price,fragment] of [['Click Lash','35','click-lash'],['Extensiones de pestañas pelo a pelo','55','pelo-a-pelo'],['Extensiones de pestañas de volumen','55','volumen']]){
 const target=typeof url==='string'?url:'extensiones-pestanas-granollers.html#'+fragment;
 const [file,anchor]=target.split('#'), page=fs.readFileSync(path.join(root,'tratamientos',file),'utf8');
 assert(page.includes(price+' €'),'The linked specialist page retains the confirmed price for '+name);
 if(anchor)assert(page.includes('id="'+anchor+'"'),'Keep the treatment anchor');
}
const liftingHero=liftingPage.match(/<section class="hero">([^]*?)<\/section>/)[1];
const liftingLimits=JSON.parse(liftingPage.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'].find(v=>v['@type']==='FAQPage').mainEntity.find(v=>v.name==='¿Qué desventajas tiene el lifting de pestañas?').acceptedAnswer.text;
assert.equal(liftingPage.match(/<summary>¿Qué desventajas tiene el lifting de pestañas\?<\/summary><p>([^]*?)<\/p>/)[1],liftingLimits,'Visible and structured lifting limitations must agree');
for(const [name,price,url] of [['Lifting de pestañas · Lash Lift','55','lifting-pestanas-granollers.html'],['Nohuska Korean Gaze™','85','nohuska-korean-gaze-granollers.html'],['Laminado de cejas','45','nohuska-natural-brow-granollers.html#laminado-sin-tinte'],['Natural Brow™','55','nohuska-natural-brow-granollers.html#natural-brow-con-tinte'],['Tinte híbrido','35','tinte-hibrido-cejas-granollers.html']]){
 const target=typeof url==='string'?url:'extensiones-pestanas-granollers.html#'+fragment;
 const [file,anchor]=target.split('#'), page=fs.readFileSync(path.join(root,'tratamientos',file),'utf8');
 assert(page.includes(price+' €'),'The linked specialist page retains the confirmed price for '+name);
 if(anchor)assert(page.includes('id="'+anchor+'"'),'Keep the treatment anchor');
}
assert(liftingHero.indexOf('55 €')<liftingHero.indexOf('<img'),'Show the confirmed lifting offer before its photo');
assert(liftingHero.includes('sin tinte')&&liftingHero.includes('45 €')&&liftingHero.includes('45 min aprox.')&&liftingHero.includes('tinte vegano')&&liftingHero.includes('1 h aprox.'));
assert.match(liftingHero,/hidratación incluida y curvatura personalizada[^]*?Sin tinte: 45 €/,'Show the included care and personalized curvature before the prices');
assert(liftingPage.includes('42 reseñas del centro · consulta del <time datetime="2026-11-30">30/11/2026</time>'),'Keep the verified Google count dated and business-wide');
const extensionHero=extensions.match(/<section class="hero">([^]*?)<\/section>/)[1];
for(const price of ['Primera puesta: 55 €','Relleno: 35 €','Click Lash™: 35 €'])assert(extensionHero.indexOf(price)>=0&&extensionHero.indexOf(price)<extensionHero.indexOf('<img'),'Show the initial fee, refill and Click Lash price before the photo');
assert(lashesGraph.find(v=>v['@type']==='Service').serviceType.includes('Extensiones de pestañas de volumen'));
assert(lashes.includes('href="extensiones-pestanas-granollers.html#volumen"'),'The hub must route volume searches to the specialist page');
const lashHubCta=lashes.match(/<a [^>]*data-cta-position="hero-extensiones"[^>]*>/)[0];
const lashHubMessage=new URL(lashHubCta.match(/href="([^"]+)"/)[1]).searchParams.get('text');
assert(lashHubCta.includes('data-service="extensiones-pestanas"')&&/pelo a pelo y volumen/i.test(lashHubMessage),'The general extensions CTA must not preselect one technique');
const lashPhotoCaption=lashes.match(/<figcaption>([^]*?)<\/figcaption>/)[1];
assert.equal(lashPhotoCaption.replace(/<[^>]+>/g,''),'Lifting con tinte sobre pestaña natural; no son extensiones.','Identify the actual lifting photo, never claim an extensions result');
assert(lashPhotoCaption.includes('href="lifting-pestanas-granollers.html"'),'The lifting image must point to its own treatment');
const colorService=extensionsGraph.find(v=>v.url?.endsWith('#colores-extensiones'));
assert(colorService && !colorService.offers,'Do not invent a color price or reuse the standard first-placement offer');
assert.equal(colorService.provider['@id'],'https://nohuska.com/#business');
assert(colorService.description.includes('consulta disponibilidad y precio antes de reservar') && !/\d+\s*€/.test(colorService.description),'Color selection has no assumed price');
const colorFaq=extensionsGraph.find(v=>v['@type']==='FAQPage').mainEntity.find(v=>v.name==='¿Hay extensiones marrones o de colores?');
assert.equal(colorFaq.acceptedAnswer.text,colorService.description);
assert(extensions.includes('<summary>'+colorFaq.name+'</summary><p>'+colorFaq.acceptedAnswer.text+'</p>'));
const extensionBody=extensions.split('<main>')[1];
let prior=-1;
for(const id of ['pelo-a-pelo','volumen','colores-extensiones','click-lash','cuidados-extensiones']){
 const position=extensionBody.indexOf('id="'+id+'"');
 assert(position>prior,'Extensions first, then colors, Click Lash and maintenance'); prior=position;
}
for(const file of ['tratamientos/pestanas-granollers.html','guias/lifting-o-extensiones-pestanas.html','tratamientos/pestanas-valles-oriental.html']){
 const html=fs.readFileSync(path.join(root,file),'utf8');
 const colorBlock=[...html.matchAll(/<(p|li)>([^]*?)<\/\1>/g)].find(m=>m[2].includes('extensiones-pestanas-granollers.html#colores-extensiones'));
 assert(colorBlock,'The color route must be visible in a useful paragraph or list item');
 const colorContext=colorBlock[2].replace(/<[^>]+>/g,'');
 assert(/consulta|confirman/i.test(colorContext) && /tono/.test(colorContext) && /disponibilidad y (?:el )?precio/.test(colorContext),'Supporting pages must link the real color service with price and availability to confirm');
}
const lashGuide=fs.readFileSync(path.join(root,'guias/lifting-o-extensiones-pestanas.html'),'utf8');
const lashGuideGraph=JSON.parse(lashGuide.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'];
const guideTint=lashGuideGraph.find(v=>v['@type']==='FAQPage').mainEntity.find(v=>v.name==='¿Se puede combinar el lifting con tinte?').acceptedAnswer.text;
assert.equal(lashGuide.match(/<summary>¿Se puede combinar lifting con tinte\?<\/summary><p>([^]*?)<\/p>/)[1],guideTint,'Guide visible and structured tint inclusion must agree');
assert(guideTint.includes('con tinte vegano por 55 €')&&guideTint.includes('sin tinte por 45 €')&&guideTint.includes('45 minutos')&&guideTint.includes('1 hora')&&guideTint.includes('no se suma a los 55 €'));
assert(lashGuide.includes('55 € · aproximadamente 1 hora · tinte incluido')&&lashGuide.includes('55 € · primera puesta alrededor de 90 minutos'));
for(const fragment of ['pelo-a-pelo','volumen','click-lash'])assert(lashGuide.includes('extensiones-pestanas-granollers.html#'+fragment));
const guideImage=lashGuideGraph.find(v=>v['@type']==='Article').image;
assert.equal(guideImage,lashGuide.match(/<meta property="og:image" content="([^"]+)"/)[1]);
assert(lashGuide.includes('no son extensiones'),'Never present the existing lifting photo as an extensions result');
assert(lashGuide.includes('data-service="lifting-pestanas" data-cta-position="cierre-guia-lifting"'),'The lifting CTA must not inherit extensions attribution from the guide filename');
assert(lashGuide.includes('data-service="pestanas" data-cta-position="hero-guia-pestanas"'),'An undecided visitor must retain generic eyelash attribution');
const naturalGraph=JSON.parse(naturalSnippet.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'];
const noTint=naturalGraph.find(v=>v['@type']==='Service' && (v.url||'').endsWith('#laminado-sin-tinte'));assert.equal(Number(noTint.offers.price),45);assert.equal(noTint.offers.priceCurrency,'EUR');
const naturalFaq=naturalGraph.find(v=>v['@type']==='FAQPage');
const naturalService=naturalGraph.find(v=>v['@type']==='Service');
for(const component of ['Diseño de cejas','Tinte híbrido de cejas']){
 assert(naturalService.serviceType.includes(component),'Natural Brow includes '+component);
 assert(!naturalService.alternateName.includes(component+' Granollers'),'The package is not an alias for the standalone service: '+component);
}
for(const question of ['¿Qué incluye el laminado de cejas Natural Brow?','¿Qué diferencia hay entre Natural Brow™ y Korean Gaze™?','¿Cuánto cuesta el laminado de cejas con diseño y tinte?','¿Cuánto dura el resultado del laminado y del tinte?','¿Qué cuidados indicáis después de Natural Brow?']){
 const visible=[...naturalSnippet.matchAll(/<summary>([^]*?)<\/summary><p>([^]*?)<\/p>/g)].find(m=>m[1]===question);
 assert(visible,'Natural Brow must answer the commercial question '+question);
 assert.equal(visible[2],naturalFaq.mainEntity.find(v=>v.name===question).acceptedAnswer.text,'Visible and structured Natural Brow answers must agree');
}
const naturalPrice=naturalFaq.mainEntity.find(v=>v.name==='¿Cuánto cuesta el laminado de cejas con diseño y tinte?').acceptedAnswer.text;
assert(naturalPrice.includes('servicio completo Natural Brow es de 55 €')&&naturalPrice.includes('El tinte no se suma como un suplemento'));
const naturalDuration=naturalFaq.mainEntity.find(v=>v.name==='¿Cuánto dura el resultado del laminado y del tinte?').acceptedAnswer.text;
assert(naturalDuration.includes('5–6 semanas')&&naturalDuration.includes('tinte sobre la piel')&&naturalDuration.includes('7–9 días')&&naturalDuration.includes('no describe su duración sobre el pelo'));
assert(naturalFaq.mainEntity.find(v=>v.name==='¿Qué cuidados indicáis después de Natural Brow?').acceptedAnswer.text.includes('primeras 48 horas'));
const naturalFinish=naturalSnippet.match(/<section[^>]*aria-labelledby="elegir-natural-brow"[^>]*>([^]*?)<\/section>/)[1];
assert(naturalFinish.includes('fluffy') && naturalFinish.includes('pelo disponible') && naturalFinish.includes('tono y la intensidad') && naturalFinish.includes('data-consultation-finish'));
const naturalHero=naturalSnippet.match(/<section class="hero">([^]*?)<\/section>/)[1];
for (const detail of ['Sin tinte: 45 €', 'con tinte: 55 €', 'aproximadamente 1 hora', 'visagismo, diseño personalizado, depilación y laminado']) assert(naturalHero.includes(detail));
for (const anchor of ['laminado-sin-tinte','natural-brow-con-tinte']) assert(naturalHero.includes('id="'+anchor+'" data-consultation-value="opcion-'+anchor+'"'));
const browAdvice=new URL(naturalHero.match(/data-contact-intent="valuation"[^>]*href="(https:\/\/wa\.me\/[^"]+)"/)[1]);
assert(browAdvice.pathname==='/34624011715' && /valoración gratuita/i.test(browAdvice.searchParams.get('text')) && /laminado/i.test(browAdvice.searchParams.get('text')) && !/micropigmentación/i.test(browAdvice.searchParams.get('text')),'Brow advice must not assume the client requested PMU');
const naturalChoice=naturalSnippet.match(/<section[^>]*aria-labelledby="alternativas-cejas"[^>]*>([^]*?)<\/section>/)[1];
assert(naturalChoice.includes('<caption>Qué opción valorar según tu objetivo</caption>'));
assert.equal([...naturalChoice.matchAll(/<th scope="row">/g)].length,3,'Keep other intentions secondary without repeating the two main offers');
assert(naturalChoice.includes('Korean Gaze™ · 85 € · aprox. 90 minutos'));
for(const target of ['cejas-granollers.html','tinte-hibrido-cejas-granollers.html#tinte-cejas-solo','nohuska-korean-gaze-granollers.html','micropigmentacion-cejas-granollers.html'])assert(naturalChoice.includes('href="'+target+'"'),'Alternative intentions must point to their existing service, not compete on this page');
assert(naturalPrice.includes('El tinte no se suma como un suplemento')&&naturalChoice.includes('No incluye extensiones ni micropigmentación'));
assert(naturalSnippet.indexOf('id="resultados-natural-brow"')<naturalSnippet.indexOf('id="elegir-natural-brow"') && naturalSnippet.indexOf('id="preguntas-natural-brow"')<naturalSnippet.indexOf('id="alternativas-cejas"'),'Show the own evidence first and reserve alternatives for after the essential care');
for (const question of ['¿Puedo reservar laminado de cejas sin tinte?', '¿Puedo elegir un acabado natural o más elevado?', '¿Cuánto dura la cita con o sin tinte?']) {
 const answer=naturalFaq.mainEntity.find(v=>v.name===question).acceptedAnswer.text;
 assert(naturalSnippet.includes('<summary>'+question+'</summary><p>'+answer+'</p>'));
}
assert(!naturalSnippet.includes('sin un procedimiento semipermanente'),'Distinguish laminating from micropigmentation, not by claiming it has no temporary effect');
for(const file of ['lifting-pestanas-granollers.html','nohuska-natural-brow-granollers.html']){
 const html=fs.readFileSync(path.join(root,'tratamientos',file),'utf8');
 const graph=JSON.parse(html.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'];
 const page=graph.find(v=>v['@type']==='WebPage'),image=page.primaryImageOfPage;
 assert.equal(page.url,html.match(/rel="canonical" href="([^"]+)"/)[1]);
 assert.equal(image['@type'],'ImageObject');assert.equal(image.creator['@id'],'https://nohuska.com/#business');
 assert.equal(image.contentUrl,html.match(/<meta property="og:image" content="([^"]+)"/)[1]);
 assert.equal(image.url,image.contentUrl);assert(image.width>0&&image.height>0&&image.caption);
 assert(html.match(/<section class="hero">([^]*?)<\/section>/)[1].includes('src="../assets/'+path.basename(image.contentUrl)+'"'),'The primary image must be the actual authorized hero, not a different business or treatment');
}
for(const [html,graph,question] of [[extensions,extensionsGraph,'¿Puedo elegir un efecto natural?'],[liftingPage,JSON.parse(liftingPage.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'],'¿Qué diferencia hay entre lifting y extensiones de pestañas?']]){
 const answer=graph.find(v=>v['@type']==='FAQPage').mainEntity.find(v=>v.name===question).acceptedAnswer.text;
 const visible=[...html.matchAll(/<summary>([^]*?)<\/summary><p>([^]*?)<\/p>/g)].find(m=>m[1]===question);
 assert.equal(visible[2],answer,'Service choice explanations must agree in visible and structured content');
}
assert(extensions.includes('<strong>no incluye extensiones</strong>'),'Korean Gaze must not be offered as an extensions bundle');
const gazePage=fs.readFileSync(path.join(root,'tratamientos/nohuska-korean-gaze-granollers.html'),'utf8');
const gazeHero=gazePage.match(/<section class="hero">([^]*?)<\/section>/)[1];
for(const offer of ['85 €','aproximadamente 90 minutos'])assert(gazeHero.indexOf(offer)>=0&&gazeHero.indexOf(offer)<gazeHero.indexOf('<img'),'Show the confirmed Korean Gaze offer before its photos');
assert(gazePage.includes('No documentan una secuencia antes y después de una misma sesión de Korean Gaze'),'Separate component references from evidence of one complete pack result');
assert(!naturalSnippet.includes('Cómo organizar el cuidado después'),'Keep the confirmed care instructions in their FAQ, without repeating the old care block');
const tintPage=fs.readFileSync(path.join(root,'tratamientos/tinte-hibrido-cejas-granollers.html'),'utf8');
const tintGraph=JSON.parse(tintPage.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'];
const tintServices=tintGraph.filter(v=>v['@type']==='Service');
assert.equal(tintServices.length,1,'Offer only hybrid eyebrow tint');
assert(tintServices[0].alternateName.includes('Tinte de cejas Granollers'),'Keep standalone tint on its own offer');
assert.equal(tintServices[0].offers.price,'35.00');assert.equal(tintServices[0].offers.priceCurrency,'EUR');
assert(tintServices[0].description.includes('visagismo')&&tintPage.includes('id="tinte-cejas-solo"'));
for(const q of tintGraph.find(v=>v['@type']==='FAQPage').mainEntity)
 assert(tintPage.includes('<summary>'+q.name+'</summary><p>'+q.acceptedAnswer.text+'</p>'),'Visible and structured tint FAQ must agree');
const tintChoice=tintPage.match(/<section class="section" id="tinte-cejas-solo">([^]*?)<\/section>/)[1];
assert(tintChoice.includes('visagismo · 35 €')&&tintChoice.includes('laminado y tinte por 55 €'));
for(const tag of tintPage.matchAll(/<a\b[^>]*href="(https:\/\/wa\.me\/[^"]+)"/g)){
 const u=new URL(tag[1]);assert.equal(u.pathname,'/34624011715');
 assert(u.searchParams.get('text').includes('tinte híbrido de cejas'),'Every tint message should request the real service');
}
for(const page of [tintPage,home,naturalSnippet,fs.readFileSync(path.join(root,'tratamientos/cejas-granollers.html'),'utf8')])
 assert.doesNotMatch(page,/(?:tinte de cejas (?:solo|general)[^<>.]{0,40}25\s*€|tinte de cejas general por 25 euros)/i);
assert.doesNotMatch(tintPage,/25(?:\.00|\s*€)|tinte de cejas general/i);
assert(liftingPage.includes('<q>Me hice el lifting de pestañas + tinte. Me ha encantado</q> — Alba Castelló.'),'The lifting excerpt must remain a faithful attributed quotation, not an invented testimonial');
assert(liftingPage.includes('href="https://share.google/avmiWneWwmrhqdJWC"')&&liftingPage.includes('es una opinión individual, no acredita el caso fotografiado ni garantiza un resultado'),'Keep the verified review source without implying the reviewer is the photographed client or guaranteeing a result');
assert(home.includes('href="tratamientos/micropigmentacion-cejas-granollers.html#nanoblading"'));
assert(brow.includes('277 €') && brow.includes('2 horas') && brow.includes('repaso no incluido'),'The linked specialist page retains price, duration and follow-up exclusions');
// Men remains a service section of the same business, without invented male result photographs.
const menPage=fs.readFileSync(path.join(root,'tratamientos/nohuska-men-granollers.html'),'utf8');
const moustachePage=fs.readFileSync(path.join(root,'tratamientos/laminado-bigote-granollers.html'),'utf8');
for(const [slug,html] of [['nohuska-men-granollers',menPage],['laminado-bigote-granollers',moustachePage]]){
 const url='https://nohuska.com/tratamientos/'+slug+'.html';
 assert(html.includes('rel="canonical" href="'+url+'"') && html.includes('content="index,follow'));
 assert(html.includes('Nohuska Beauty Lab · Avinguda Sant Esteve, 40 · 08402 Granollers · +34 624 011 715'));
 assert(html.includes('href="tel:+34624011715"') && html.includes('src="../assets/logo-nohuska-recortado.png"'));
 assert(html.includes('fotografía') || html.includes('Fotografía'));
 for(const img of html.matchAll(/<img\b[^>]*src="([^"]+)"/g)) assert(['../assets/logo-nohuska-recortado.png','../assets/espacio-nohuska-beauty-lab.webp'].includes(img[1]),'No unverified treatment result in '+slug);
 const graph=JSON.parse(html.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'];
 walk(graph,node=>{
  assert(![].concat(node['@type']||[]).some(type=>['LocalBusiness','BeautySalon','Organization','HealthAndBeautyBusiness'].includes(type)),'Do not create a separate Men business');
  if(node.provider) assert.equal(node.provider['@id'],'https://nohuska.com/#business');
  assert(!node.review && !node.aggregateRating,'No invented Men rating');
 });
 assert.doesNotMatch(html,/adsbygoogle|googlesyndication|fbq\(/,'This preparation must not introduce advertising');
}
const menGraph=JSON.parse(menPage.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'];
assert.equal(menGraph.find(node=>node['@type']==='CollectionPage').about['@id'],'https://nohuska.com/#business');
const menOptions=[...menPage.matchAll(/<option\b[^>]*value="([^"]*)"[^>]*>([^<]+)<\/option>/g)];
assert.deepEqual(menOptions.map(m=>[m[1],m[2]]),[
 ['','Necesito orientación para elegir'],['cejas','Mantenimiento y depilación de cejas masculino · 15 €'],['cejas','Diseño de cejas masculino Premium · 18 €'],
 ['laminado-cejas','Laminado de cejas masculino sin tinte · 45 €'],['nohuska-brow','Natural Brow con tinte híbrido para hombre · 55 €'],['laminado-bigote','Laminado o alisado de bigote · 48 €'],
 ['limpieza-facial','Limpieza facial coreana para hombre · 50 €'],['micropigmentacion-cejas','Microblading masculino · 257 €'],['micropigmentacion-cejas','Nanoblading masculino · 277 €'],
 ['micropigmentacion-cejas','Micropigmentación de cejas para hombre · 230 €'],['micropigmentacion-capilar','Micropigmentación capilar masculina · A valorar']
]);
assert(!/visagismo|diseño personalizado/.test(menOptions[1][0]) && /visagismo, diseño personalizado y depilación/.test(menOptions[2][0]),'Keep basic maintenance separate from Premium');
assert(menOptions[7][0].includes('repaso no incluido') && menOptions[8][0].includes('2 horas; repaso no incluido'));
assert(!menOptions[7][0].includes('2 horas'),'Do not copy nanoblading duration to microblading');
assert(menPage.includes('no detiene la caída ni hace crecer pelo') && /no son nombres intercambiables/i.test(menPage));
const moustacheGraph=JSON.parse(moustachePage.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'];
const moustacheService=moustacheGraph.find(node=>node['@type']==='Service');
assert.equal(moustacheService.provider['@id'],'https://nohuska.com/#business');
assert.equal(moustacheService.offers.seller['@id'],'https://nohuska.com/#business');
assert.equal(moustacheService.offers.price,'48.00');assert.equal(moustacheService.offers.priceCurrency,'EUR');
for(const question of moustacheGraph.find(node=>node['@type']==='FAQPage').mainEntity) assert(moustachePage.includes('<summary>'+question.name+'</summary><p>'+question.acceptedAnswer.text+'</p>'),'Bigote FAQ must match visible text');
assert(moustachePage.includes('50 minutos') && moustachePage.includes('productos aptos para esta zona') && moustachePage.includes('no muestra un resultado de laminado de bigote'));
const maleCapilar=fs.readFileSync(path.join(root,'tratamientos/micropigmentacion-capilar-granollers.html'),'utf8');
assert(maleCapilar.includes('450 € cubren las 3 sesiones del plan') && maleCapilar.includes('no 450 € por sesión'),'Entradas price is the complete three-session plan');

// Capilar: confirmed entradas package, separate objectives and contextual enquiries.
const capilarConfirmedPrice="Desde 450 €. Para entradas, el precio es de 450 € en total e incluye las 3 sesiones del plan, no 450 € por sesión. Las demás zonas y objetivos se presupuestan tras una valoración gratuita.";
const capilarWomanMessage="Hola Nohuska, quiero solicitar una valoración de micropigmentación capilar para mujer. Me gustaría mejorar visualmente la densidad de una zona.";
const capilarManMessage="Hola Nohuska, quiero información sobre micropigmentación capilar masculina y solicitar una valoración.";
const capilarShavedMessage="Hola Nohuska, quiero consultar la micropigmentación capilar efecto rapado y conocer el presupuesto.";
const capilarBarcelona=fs.readFileSync(path.join(root,'tratamientos/micropigmentacion-capilar-barcelona.html'),'utf8');
const capilarWomenGuide=fs.readFileSync(path.join(root,'guias/micropigmentacion-capilar-mujer-densidad-entradas.html'),'utf8');
const capilarPriceGuide=fs.readFileSync(path.join(root,'guias/micropigmentacion-capilar-precio-duracion-sesiones.html'),'utf8');
for(const [html,question,visible] of [[maleCapilar,'¿Cuánto cuesta la micropigmentación capilar en Granollers?','¿Cuánto cuesta en Granollers?'],[capilarBarcelona,'¿Cuánto cuesta?','¿Cuánto cuesta?'],[capilarPriceGuide,'¿Cuánto cuesta la micropigmentación capilar?','¿Cuánto cuesta la micropigmentación capilar?']]){
 const graph=JSON.parse(html.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'];
 const answer=graph.find(n=>n['@type']==='FAQPage').mainEntity.find(q=>q.name===question).acceptedAnswer.text;
 assert.equal(answer,capilarConfirmedPrice,'450 EUR covers the complete three-session entradas plan only');
 const displayed=[...html.matchAll(/<summary>([^]*?)<\/summary><p>([^]*?)<\/p>/g)].find(m=>m[1]===visible)[2];
 assert.equal(displayed,answer,'Visible and structured capilar pricing must agree');
}
const capilarPriceFaq=JSON.parse(capilarPriceGuide.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'].find(n=>n['@type']==='FAQPage');
const capilarSessions=capilarPriceFaq.mainEntity.find(q=>q.name==='¿Cuántas sesiones se necesitan?').acceptedAnswer.text;
assert.equal(capilarSessions,"Para entradas, el plan confirmado incluye 3 sesiones por 450 € en total. Para otras zonas no hay un número fijo: depende de la piel, de cómo se distribuye el cabello y del acabado que buscas.");
assert.equal(capilarPriceGuide.match(/<summary>¿Cuántas sesiones se necesitan\?<\/summary><p>([^]*?)<\/p>/)[1],capilarSessions);
for(const html of [maleCapilar,capilarBarcelona]){
 const service=JSON.parse(html.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'].find(n=>n['@type']==='Service');
 assert(service.serviceType.includes('Efecto rapado'));
 assert.match(service.description,/mujeres y hombres/);
 assert.match(service.description,/efecto rapado/);
}
assert(!capilarBarcelona.includes('Muchas consultas que recibimos desde Barcelona'));
assert.match(capilarBarcelona,/efecto densidad[\s\S]*efecto rapado/i);
assert.match(maleCapilar,/43 reseñas del centro · consulta del <time datetime="2026-11-30">30\/11\/2026<\/time>/);
for(const [html,position,expected] of [[maleCapilar,'capilar-mujer-valoracion',capilarWomanMessage],[capilarBarcelona,'barcelona-capilar-masculina',capilarManMessage],[capilarBarcelona,'barcelona-capilar-rapado',capilarShavedMessage]]){
 const tag=html.match(new RegExp('<a\\b[^>]*data-cta-position="'+position+'"[^>]*>'))[0];
 assert(tag.includes('data-service="micropigmentacion-capilar"') && tag.includes('data-contact-intent="valuation"') && tag.includes('data-fixed-consultation'));
 assert.equal(new URL(tag.match(/href="([^"]+)"/)[1]).searchParams.get('text'),expected);
}
for(const [html,purpose] of [[capilarWomenGuide,'woman'],[capilarPriceGuide,'price']]){
 const contacts=[...html.matchAll(/<a\b[^>]*href="(https:\/\/wa.me\/[^"]+)"[^>]*>/g)];
 assert.equal(contacts.length,4);
 for(const [index,match] of contacts.entries()){
  const text=new URL(match[1]).searchParams.get('text');
  for(const attr of ['data-service="micropigmentacion-capilar"','data-contact-intent="valuation"','data-fixed-consultation','data-cta-position='])assert(match[0].includes(attr));
  if(purpose==='woman'){assert.match(text,/para mujer/);if(index!==1)assert.equal(text,capilarWomanMessage);}
  else assert.match(text,/presupuesto/);
  if(index===1)assert.match(text,/fotografías/,'Do not turn the photo enquiry into a generic valuation');
  assert.doesNotMatch(text,/solicitar cita|450\s*€/);
 }
}
assert(capilarWomenGuide.includes('href="../resultados.html#capilar"'));
for(const [position,expected] of [['capilar-caida-orientacion','Hola Nohuska, noto caída o poca densidad y quiero saber si la micropigmentación capilar puede encajar con mi caso'],['capilar-fotos-orientacion','Hola Nohuska, quiero enviar fotografías para una valoración de micropigmentación capilar. Referencia: WEB-CAPILAR-FOTOS'],['capilar-desplazamiento-orientacion','Hola Nohuska, quiero enviar fotografías para una valoración capilar. Referencia: WEB-CAPILAR-ZONA']]){
 const tag=maleCapilar.match(new RegExp('<a\\b[^>]*data-cta-position="'+position+'"[^>]*>'))[0];
 assert(tag.includes('data-contact-intent="valuation"')&&tag.includes('data-service="micropigmentacion-capilar"')&&tag.includes('data-fixed-consultation'));
 assert.equal(new URL(tag.match(/href="([^"]+)"/)[1]).searchParams.get('text'),expected,'Keep the original motive and legacy reference');
}
const capilarBcnBooking=capilarBarcelona.match(/<a\b[^>]*data-contact-intent="appointment"[^>]*href="([^"]+)"[^>]*>/g);
assert.equal(capilarBcnBooking.length,1);
assert.equal(new URL(capilarBcnBooking[0].match(/href="([^"]+)"/)[1]).searchParams.get('text'),"Hola Nohuska, quiero solicitar cita para micropigmentación capilar en Granollers, tras confirmar mi valoración y presupuesto. ¿Qué disponibilidad tenéis?");
assert(capilarBarcelona.includes('href="tel:+34624011715"') && capilarBarcelona.includes('Una consulta por WhatsApp no confirma una reserva'));
for(const [position,text] of [['barcelona-capilar-fotos-hero','Hola Nohuska, vengo desde Barcelona y quiero valorar micropigmentación capilar'],['barcelona-capilar-fotos-panel','Hola Nohuska, quiero enviar fotos para valorar micropigmentación capilar desde Barcelona'],['barcelona-capilar-valoracion-cierre','Hola Nohuska, quiero valorar micropigmentación capilar desde Barcelona'],['barcelona-capilar-valoracion-movil','Hola Nohuska, quiero información sobre micropigmentación capilar']]){
 const tag=capilarBarcelona.match(new RegExp('<a\\b[^>]*data-cta-position="'+position+'"[^>]*>'))[0];
 assert.equal(new URL(tag.match(/href="([^"]+)"/)[1]).searchParams.get('text'),text,'Preserve the original Barcelona motive and origin');
}
const originalNanoContact=brow.match(/<a\b[^>]*data-cta-position="caso-nanoblading"[^>]*>/)[0];
assert(originalNanoContact.includes('data-fixed-consultation') && originalNanoContact.includes('data-contact-intent="valuation"'));
assert.match(new URL(originalNanoContact.match(/href="([^"]+)"/)[1]).searchParams.get('text'),/valoración gratuita.*nanoblading.*antes y después/i,'Keep the own-case nanoblading enquiry specific');
// Confirmed facial offer: the cervical massage is included, not a medical claim or surcharge.
const facialOfferPage=fs.readFileSync(path.join(root,'tratamientos/limpieza-facial-coreana-granollers.html'),'utf8');
const centreOfferPage=fs.readFileSync(path.join(root,'tratamientos/centro-estetica-granollers.html'),'utf8');
const facialGuidePage=fs.readFileSync(path.join(root,'guias/limpieza-facial-coreana-que-es.html'),'utf8');
const facialVallesPage=fs.readFileSync(path.join(root,'tratamientos/limpieza-facial-valles-oriental.html'),'utf8');
const facialBookingMessage="Hola Nohuska, quiero solicitar cita para la higiene facial vegana K-Beauty de 50 €, con masaje facial, capilar y de cervicales incluidos. ¿Qué disponibilidad tenéis?";
const facialAdviceMessage="Hola Nohuska, quiero consultar si vuestra higiene facial encaja con las necesidades de mi piel.";
const facialGraph=JSON.parse(facialOfferPage.match(/type="application\/ld\+json"[^>]*>([^]*?)<\/script>/i)[1])['@graph'];
const facialService=facialGraph.find(node=>node['@type']==='Service');
assert.equal(facialService.offers.price,'50.00');assert.equal(facialService.offers.priceCurrency,'EUR');
assert.equal(facialService.provider['@id'],'https://nohuska.com/#business');
assert.match(facialService.description,/exfoliación.*extracción.*mascarilla.*facial, capilar y de cervicales.*50 EUR.*1 hora/);
const normalizeFacial=text=>text.replace(/<[^>]+>/g,'').replace(/EUR/g,'€').replace(/\s+/g,' ').trim();
for(const name of ['¿Qué incluye la limpieza facial profunda?','¿Cuánto cuesta la limpieza facial en Nohuska?','¿La valoración facial es gratuita?']){
 const question=facialGraph.find(node=>node['@type']==='FAQPage').mainEntity.find(item=>item.name===name);
 const visible=[...facialOfferPage.matchAll(/<summary>([^]*?)<\/summary><p>([^]*?)<\/p>/g)].find(item=>item[1]===name);
 assert(question && visible,name);assert.equal(normalizeFacial(question.acceptedAnswer.text),normalizeFacial(visible[2]),name+' must match its visible answer');
}
for(const html of [facialOfferPage,centreOfferPage,facialGuidePage,facialVallesPage,menPage,menu]){
 assert.match(html,/facial, capilar y (?:de cervicales|cervical)/,'Keep the confirmed included massages coherent');
 assert.doesNotMatch(html,/sin química|cero irritación|apto para cualquier piel|trata(?:r)? (?:dolor cervical|contracturas)/i);
}
for(const [file,html,count] of [['facial',facialOfferPage,8],['centro',centreOfferPage,2],['guía facial',facialGuidePage,5],['Vallès facial',facialVallesPage,6]]){
 const facialContacts=[...html.matchAll(/<a\b[^>]*data-service="limpieza-facial"[^>]*href="(https:\/\/wa\.me\/[^\"]+)"[^>]*>/g)];
 assert.equal(facialContacts.length,count,file+' facial contacts');
 for(const match of facialContacts){
  const tag=match[0],url=new URL(match[1]),message=url.searchParams.get('text');
  assert.equal(url.origin+url.pathname,'https://wa.me/34624011715');assert.match(message,/higiene facial|limpieza facial/);
  assert.doesNotMatch(message,/lifting|cejas|micropigmentación|CAMPANA-OTRA/);
  const intent=tag.match(/data-contact-intent="([^"]+)"/)[1];
  if(intent==='appointment'){assert.match(message,/solicitar cita/);assert.match(message,/50 €/);}
  else{assert.equal(intent,'valuation');assert.doesNotMatch(message,/solicitar cita/);}
  if(/data-cta-position="men-facial-/.test(tag)){
   const expected=intent==='appointment'?'Hola Nohuska, quiero solicitar cita para limpieza facial coreana para hombre, de 50 € y aproximadamente 1 hora. ¿Qué disponibilidad tenéis?':'Hola Nohuska, quiero una valoración gratuita para limpieza facial coreana para hombre. Quiero explicar cómo está mi piel antes de reservar.';
   assert.equal(message,expected,'Preserve the specific male enquiry');
  }else assert.equal(message,intent==='appointment'?facialBookingMessage:facialAdviceMessage,file+' exact facial message');
 }
}
for(const html of [facialOfferPage,facialGuidePage,facialVallesPage]){
 assert.match(html,/extracción(?: de puntos negros)? cuando sea adecuada/);
 assert.match(html,/Una consulta por WhatsApp no confirma una reserva/);
 assert.equal((html.match(/href="tel:\+34624011715"/g)||[]).length,2,'A phone link is available in the hero and closing');
 for(const tag of html.matchAll(/<a\b[^>]*href="https:\/\/wa.me\/[^"]+"[^>]*>/g))assert.match(tag[0],/data-contact-intent="(?:appointment|valuation)"/);
}
assert.match(facialGuidePage,/En Nohuska la extracción se adapta a la piel; Dermapen y dermaplaning no forman parte de esta higiene\./);
assert.doesNotMatch(facialGuidePage,/Si buscas extracción, Dermapen|>Reservar valoración</);
assert.match(facialOfferPage,/42 reseñas del centro · consulta del <time datetime="2026-11-30">30\/11\/2026<\/time>/);
assert.match(facialOfferPage,/Carla Andrés Ruiz[^]*?datetime="2026-11-09">9 de noviembre de 2026<\/time>/);
assert.match(facialOfferPage,/valoración gratuita es opcional/);
assert.match(centreOfferPage,/id="cuidado-facial"/);
assert.match(centreOfferPage,/data-service="general"[^>]*data-contact-intent="valuation"/);
// Freckles: a request for an appointment is distinct from a free valuation, never a fixed-price booking.
for(const [file,count] of [['freckles-barcelona.html',4],['micropigmentacion-pecas-granollers.html',5]]){
 const html=fs.readFileSync(path.join(root,'tratamientos',file),'utf8');
 const contacts=[...html.matchAll(/<a\b[^>]*href="(https:\/\/wa\.me\/[^\"]+)"[^>]*>/g)];
 assert.equal(contacts.length,count,file+' WhatsApp contacts');
 assert.match(html,/Avinguda Sant Esteve, 40, 08402 Granollers/);assert.match(html,/desde 190 €|Desde 190 €/);
 assert.match(html,/Una consulta por WhatsApp no confirma una reserva/);
 const intents=[];
 for(const match of contacts){
  const tag=match[0],url=new URL(match[1]),message=url.searchParams.get('text');
  assert.equal(url.origin+url.pathname,'https://wa.me/34624011715');assert.match(tag,/data-service="pecas"/);
  assert.match(tag,/data-cta-position="[^"]+"/);assert.match(message,/pecas/);
  assert.doesNotMatch(message,/190|vengo desde Barcelona|CAMPANA-OTRA|lifting|cejas/);
  const intent=tag.match(/data-contact-intent="([^"]+)"/)[1];intents.push(intent);
  if(intent==='appointment'){assert.match(message,/solicitar cita/);assert.match(message,/disponibilidad y presupuesto/);assert.match(message,/Granollers/);}
  else{assert.equal(intent,'valuation');assert.match(message,/valoración gratuita/);assert.doesNotMatch(message,/solicitar cita/);}
 }
 assert.equal(intents.filter(intent=>intent==='appointment').length,2,file+' hero and closing appointment routes');
 assert.match(html,/<a class="mobile-contact"[^>]*data-contact-intent="valuation"/);
}
console.log(`PASS: ${files} public HTML; ${mapsLinks} Maps references; official identity, confirmed facial offer and treatment-specific contact intentions.`);
