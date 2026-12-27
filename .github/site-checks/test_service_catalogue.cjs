'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),base='a4d1b3751ae992692bbeb32fa929871dc9df102d';
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/\r/g,'');
const before=p=>execFileSync('git',['show',base+':'+p],{cwd:root,encoding:'utf8'}).replace(/\r/g,'');
const files=['','tratamientos','guias','pecas'].flatMap(d=>fs.readdirSync(path.join(root,d)).filter(n=>n.endsWith('.html')).map(n=>path.posix.join(d,n)));
const pmu='tratamientos/micropigmentacion-cejas-granollers.html',skin='tratamientos/limpieza-facial-coreana-granollers.html';
const expected={
 [pmu]:{
  'powder-brows':[['Powder Brows','287.00']],
  'tecnica-mixta':[['Técnica mixta','327.00']],
  'correccion':[['Corrección de trabajos antiguos','350.00']]
 },
 [skin]:{
  'dermapen':[['Dermapen facial','85.00'],['Dermapen rostro y cuello','105.00'],['Dermapen rostro, cuello y escote','125.00'],['Bono Dermapen de 3 sesiones','225.00'],['Bono Dermapen de 5 sesiones','350.00']],
  'dermaplaning':[['Silk Skin Ritual','65.00']],
  'rutina':[['K-Beauty Skin Consulting','35.00']],
  'programas':[['Luxury Skin Journey','135.00'],['Diamond Skin Journey','297.00']]
 }
};
const block=/<script type="application\/ld\+json" id="catalogue-services">([\s\S]*?)<\/script>\n/g;
function checkUrl(value,file){
 const url=new URL(value);assert.equal(url.origin,'https://nohuska.com');assert.equal(url.pathname,'/'+file);
 assert(url.hash&&read(file).includes('id="'+url.hash.slice(1)+'"'),value+': existing visible destination');
}
let serviceCount=0,offerCount=0;
const partners='nohuska-partners.html';
const facial=require('./facial_barcelona.cjs');
const browsBCN=require('./test_laminado.cjs').file;
const {carta,groups}=require('./multisede.cjs');
assert(files.includes(partners)&&files.includes(facial.file)&&files.includes('barcelona.html')&&files.includes(browsBCN)&&files.includes(carta)&&files.length===62);
for(const file of files){
 const html=read(file),blocks=[...html.matchAll(block)];
 assert.equal(blocks.length,expected[file]?1:0,file+': exact schema scope');
 if(file===carta){
   assert.equal(html,require('./carta_barcelona.cjs').render(),file);
   const graph=JSON.parse(html.match(/type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/)[1])['@graph'];
   const entries=graph.filter(n=>n['@type']==='Service');
   assert.equal(entries.length,groups.flatMap(g=>g.codes).length);
   for(const service of entries){
     assert.equal(service.provider['@id'],'https://nohuska.com/#barcelona');
     checkUrl(service.offers.url,file);
     assert.equal(service.offers.url,new URL(service.url,'https://nohuska.com/'+file).href);
     assert.equal(service.offers.seller['@id'],service.provider['@id']);
   }
   continue;
 }
 if(file===browsBCN){
   assert.equal(html,require('./laminado.cjs').render(),file);
   for(const id of ['laminado-sin-tinte','natural-brow-con-tinte','valoracion-gratuita'])checkUrl('https://nohuska.com/'+file+'#'+id,file);
   continue; // Ficha nueva, sin versión anterior.
 }
 if(file==='barcelona.html'){
   assert.equal(html,require('./barcelona.cjs').render(),file);
   const salon=[...html.matchAll(/type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
     .flatMap(m=>{const obj=JSON.parse(m[1]);return obj['@graph']||[obj]})
     .find(n=>n['@id']==='https://nohuska.com/#barcelona');
   assert.equal(salon.hasOfferCatalog['@type'],'OfferCatalog');
   assert(salon.hasOfferCatalog.itemListElement.length>0);
   continue;
 }
 if(file===facial.file){
   assert.equal(html,facial.render(),file);
   for(const id of ['reservar','valoracion'])checkUrl('https://nohuska.com/'+file+'#'+id,file);
   continue; // This page did not exist in the baseline commit.
 }
 if(file===partners){
   assert.equal(require('./partner_profile.cjs').format(file,html),html,'Partner navigation is complete');
   assert(html.includes('<link rel="canonical" href="https://nohuska.com/'+file+'">'));
   continue; // This page did not exist in the baseline commit.
 }
 assert.equal(html.replace(block,''),require('./search_profile.cjs').format(file,before(file)),file+': only approved metadata, review counter and service catalogue; preserve media and contact');
 if(!expected[file])continue;
 assert(html.indexOf(blocks[0][0])<html.indexOf('</head>'),'Schema stays in head');
 const data=JSON.parse(blocks[0][1]);assert.equal(data['@context'],'https://schema.org');
 assert.deepEqual(data['@graph'].map(n=>new URL(n['@id']).hash.slice(1)),Object.keys(expected[file]));
 for(const service of data['@graph']){
  serviceCount++;const id=new URL(service['@id']).hash.slice(1);
  assert.equal(service['@type'],'Service');assert.equal(service.url,service['@id']);checkUrl(service.url,file);
  assert.deepEqual(service.provider,{'@id':'https://nohuska.com/#business'});
  assert.deepEqual(service.areaServed,{'@type':'City',name:'Granollers'});
  assert(!service.aggregateRating&&!service.review&&!service.address,'No invented reviews or locations');
  const offers=[].concat(service.offers);
  assert.deepEqual(offers.map(o=>[o.name,o.price||o.priceSpecification?.minPrice]),expected[file][id]);
  for(const offer of offers){
   offerCount++;assert.equal(offer['@type'],'Offer');checkUrl(offer.url,file);
   if(id==='correccion'){
    assert(!Object.hasOwn(offer,'price'),'A minimum is not a fixed price');
    assert.deepEqual(offer.priceSpecification,{'@type':'PriceSpecification',minPrice:'350.00',priceCurrency:'EUR'});
    assert.equal(offer.description,'Desde 350 €, tras valoración.');
   }else{assert.equal(offer.priceCurrency,'EUR');assert(!offer.priceSpecification)}
  }
  if(id==='dermaplaning')assert(service.description.includes('complemento de 15 €'),'Do not advertise the complete facial for 15 €');
  if(id==='rutina')assert(service.description.includes('no equivale al servicio completo'),'Free assessment is not free consulting');
 }
}
assert.equal(serviceCount,7);assert.equal(offerCount,12);
const llms=read('llms.txt');
for(const m of llms.matchAll(/\]\((https:\/\/nohuska\.com\/tratamientos\/limpieza-facial-coreana-granollers\.html#[^)]+)\)/g))checkUrl(m[1],skin);
for(const id of ['ritual','dermapen','dermaplaning','rutina','programas'])assert(llms.includes('https://nohuska.com/'+skin+'#'+id));
let sitemap=before('sitemap.xml');
for(const file of [pmu,skin])sitemap=sitemap.replace('https://nohuska.com/'+file+'</loc><lastmod>2026-12-08','https://nohuska.com/'+file+'</loc><lastmod>2026-12-09');
assert.equal(read('sitemap.xml'),require('./search_profile.cjs').sitemap(sitemap),'Only approved URLs and dates change');
console.log('PASS: '+files.length+' pages, 7 catalogue services, 12 confirmed offers, Barcelona catalogue services and existing anchor destinations; Partners and Barcelona facial have no catalogue block.');
