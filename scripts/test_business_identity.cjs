"use strict";
// Test business facts independently of the approved editorial layout.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const baseline=p=>execFileSync('git',['show','933813aa6da4df78f77da0609c0334a4ff5be68d:'+p],{cwd:root,encoding:'utf8'});
const graphs=html=>[...html.matchAll(/type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(m=>{const v=JSON.parse(m[1]);return v['@graph']||[v]});
const walk=(v,fn)=>{if(Array.isArray(v))v.forEach(x=>walk(x,fn));else if(v&&typeof v==='object'){fn(v);Object.values(v).forEach(x=>walk(x,fn))}};
const plain=s=>s.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').trim();
const facts=nodes=>nodes.filter(n=>n['@type']!=='FAQPage').map(n=>{n=structuredClone(n);walk(n,v=>{delete v.image;delete v.primaryImageOfPage});return n});
const confirmedFacts=nodes=>{const result=facts(nodes);walk(result,n=>{
 if(n['@type']==='Person'&&n.name==='Valentina'&&n.url==='https://nohuska.com/#nohuska')n.url='https://nohuska.com/valentina.html#valentina';
 if(n['@type']==='Service'&&n.name==='Lifting de pestañas en Granollers')n.description=n.description.replace('unos 45 minutos','aproximadamente 1 hora');
 if(n['@type']==='WebPage'&&n.url==='https://nohuska.com/tratamientos/lifting-pestanas-granollers.html')n.name='Lifting de pestañas en Granollers · Coreano | Nohuska';
 if(n['@type']==='Service'&&n.name==='Laminado o alisado de bigote en Granollers'){n.description=n.description.replace('48 €','49 €');n.offers.price='49.00'}
 if(n['@type']==='Service'&&n.name==='Nanoblading manual de cejas en Granollers')n.offers.price='277.00';
 if(n['@type']==='Service'&&n.name==='Microblading manual de cejas en Granollers')n.offers.price='257.00';
 if(n['@type']==='Offer'&&n.name==='Nanoblading manual')n.price='277.00';
 if(n['@type']==='Offer'&&n.name==='Microblading manual')n.price='257.00';
 if(n['@type']==='Offer'&&n.description?.includes('Dark Lips: según valoración.'))n.description=n.description.replace('Dark Lips: según valoración.','Dark Lips: desde 350 €.');
});return result};
const files=['','tratamientos','guias','pecas'].flatMap(d=>fs.readdirSync(path.join(root,d)).filter(n=>n.endsWith('.html')).map(n=>path.posix.join(d,n)));
const catalogueServices={
 'tratamientos/micropigmentacion-cejas-granollers.html':['powder-brows','tecnica-mixta','correccion'],
 'tratamientos/limpieza-facial-coreana-granollers.html':['dermapen','dermaplaning','rutina','programas']
};
assert.equal(execFileSync('git',['ls-files','outputs/','docs/','backups/','SEO-*.md','ANTES-DE-PUBLICAR.md'],{cwd:root,encoding:'utf8'}).trim(),'','No internal records published');
for(const file of files){
 const html=read(file),before=baseline(file),nodes=graphs(html);
 const expectedFacts=confirmedFacts(graphs(before)),actualFacts=facts(nodes);
 if(file==='smile.html'){
  const page=expectedFacts.find(n=>n['@type']==='WebPage');
  page.name='Gemas dentales en Granollers | Nohuska Smile';
  page.description='Gemas dentales y tooth gems en Granollers, colocadas por una Técnico Superior en Higiene Bucodental. Diseño personalizado y valoración gratuita en Nohuska.';
  page.mainEntity={'@id':'https://nohuska.com/smile.html#service'};
  assert.equal(actualFacts.filter(n=>n['@id']==='https://nohuska.com/smile.html#service').length,1);
 }
 const addedIds=(catalogueServices[file]||[]).map(id=>'https://nohuska.com/'+file+'#'+id);
 assert.deepEqual(actualFacts.filter(n=>n['@id']!=='https://nohuska.com/smile.html#service'&&!addedIds.includes(n['@id'])),expectedFacts,file+': preserve business/service facts; exact added services are covered by test_service_catalogue');
 assert(!/nuodermoestetica|Nuo Dermo|Plaça de la Porxada|931\s*41\s*48\s*60/i.test(html),file);
 assert(!/openingHoursSpecification/.test(html),'No invented opening schedule');
 assert(!/\bTina\b/.test(html),file+': obsolete professional attribution');
 walk(nodes,n=>{
  const types=[].concat(n['@type']||[]);
  if(n['@id']==='https://nohuska.com/#business'){if(n.name)assert.equal(n.name,'Nohuska Beauty Lab');if(n.telephone)assert.equal(n.telephone,'+34624011715')}
  if(types.some(t=>['BeautySalon','LocalBusiness','Organization','HealthAndBeautyBusiness'].includes(t)))assert(!n.aggregateRating&&!n.review,'No self-serving review markup');
  if(types.includes('PostalAddress')){assert.equal(n.streetAddress,'Avinguda Sant Esteve, 40');assert.equal(n.addressLocality,'Granollers');if(n.postalCode)assert.equal(n.postalCode,'08402')}
 });
 for(const m of html.matchAll(/https?:\/\/[^"<>\s]+/g))if(/google\.com\/maps|maps\.google\.com/.test(m[0])){
  for(const id of m[0].matchAll(/0x[0-9a-f]+:0x[0-9a-f]+/gi))assert.equal(id[0],'0x12a4c77ebd55dc5b:0x75c96dffffd853b8');
  const id=m[0].match(/(?:query_place_id|destination_place_id|placeid)=([^&]+)/i);if(id)assert.equal(id[1],'ChIJW9xVvX7HpBIRuFPY__9tyXU');
 }
 if(html.includes('indexed.css')){
  const visible=[...html.matchAll(/<details\b[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map(m=>[plain(m[1]),plain(m[2])]);
  for(const q of nodes.find(n=>n['@type']==='FAQPage')?.mainEntity||[])assert(visible.some(([name,answer])=>name===q.name&&answer===q.acceptedAnswer.text),file+': visible/structured FAQ '+q.name);
 }
}
const home=read('index.html'),business=graphs(home)[0];
assert.equal(business.identifier.value,'ChIJW9xVvX7HpBIRuFPY__9tyXU');
assert(business.sameAs.some(u=>u.includes('maps.apple.com/place?place-id=IDBEF4062C5D5DD17')));
assert(read('opina.html').includes('https://g.page/r/CbhT2P__bcl1EBM/review'));
for(const file of ['index.html','resultados.html','valentina.html','the-soul-of-nohuska.html','formacion.html','contacto.html'])assert.equal(read(file).replace(/\r/g,''),baseline(file).replace(/\r/g,''),file+': approved identity page unchanged');
assert.equal(read('smile.html').slice(read('smile.html').indexOf('<header')).replace(/\r/g,''),baseline('smile.html').slice(baseline('smile.html').indexOf('<header')).replace(/\r/g,''),'Smile visible design and content unchanged');
assert.equal(read('assets/rediseno/css/site.css').replace(/\r/g,''),baseline('assets/rediseno/css/site.css').replace(/\r/g,''));
assert.equal(read('assets/rediseno/js/site.js').replace(/\r/g,''),baseline('assets/rediseno/js/site.js').replace(/\r/g,''));
console.log('PASS: 57 pages preserve business identity, structured service facts/prices, authentic Maps links and visible FAQ; approved identity pages/CSS/JS unchanged.');
