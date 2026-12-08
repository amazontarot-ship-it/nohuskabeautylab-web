'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),base='81d48240025a69cc077fe4b6efc503cf72c42eb3';
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/\r/g,'');
const before=p=>execFileSync('git',['show',base+':'+p],{cwd:root,encoding:'utf8'}).replace(/\r/g,'');
const files=['','tratamientos','guias','pecas'].flatMap(d=>fs.readdirSync(path.join(root,d)).filter(n=>n.endsWith('.html')).map(n=>path.posix.join(d,n)));
const withoutSchema=h=>h.replace(/<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g,'');
const body=h=>withoutSchema(h).slice(withoutSchema(h).indexOf('<body>')).replace(/>\s+</g,'><');
const matches=(h,re)=>[...h.matchAll(re)].map(m=>m[0]);
const visibleChanges=new Set(['tratamientos/cejas-granollers.html','tratamientos/micropigmentacion-cejas-granollers.html','tratamientos/nohuska-natural-brow-granollers.html']);
for(const file of files){
 const h=read(file),old=before(file);
 for(const re of [/<h1\b[\s\S]*?<\/h1>/g,/<link[^>]*rel="canonical"[^>]*>/g,/<(?:img|video|source)\b[^>]*>/g,/<option\b[\s\S]*?<\/option>/g,/href="(?:https:\/\/wa\.me\/|tel:)[^"]*"/g])assert.deepEqual(matches(h,re),matches(old,re),file+': protected identity/contact field');
 assert.deepEqual(matches(body(h),/\d+(?:[.,]\d+)?\s*(?:€|&euro;)/g),matches(body(old),/\d+(?:[.,]\d+)?\s*(?:€|&euro;)/g),file+': visible prices unchanged');
 if(!visibleChanges.has(file))assert.equal(body(h),body(old),file+': entire visible body unchanged');
 if(file!=='smile.html')assert.equal(h.match(/<title>(.*?)<\/title>/)[1],old.match(/<title>(.*?)<\/title>/)[1],file+': established title unchanged');
}
for(const file of ['assets/rediseno/css/site.css','assets/rediseno/css/indexed.css','assets/rediseno/js/site.js','assets/nohuska-recorrido.js','assets/nohuska-conversiones.js','sitemap.xml','robots.txt'])assert.equal(read(file),before(file),file+': no design, tracking or indexing change');
for(const slug of ['micropigmentacion-cejas-granollers','extensiones-pestanas-granollers','nohuska-natural-brow-granollers','lifting-pestanas-granollers','limpieza-facial-coreana-granollers']){
 const h=read('tratamientos/'+slug+'.html'),meta=[...h.matchAll(/<meta content="([^"]*)" (?:name="(?:description|twitter:description)"|property="og:description")/g)].map(m=>m[1]);
 assert.equal(meta.length,3);assert.equal(new Set(meta).size,1);assert(meta[0].length>=100&&meta[0].length<=160);
 assert(!/mejor(?:es)? de|más barato|número uno|top 1/i.test(meta[0]),'No unsupported superiority claim');
}
const pmu=read('tratamientos/micropigmentacion-cejas-granollers.html');
assert(pmu.includes('href="#resultado">Ver resultados reales'));
assert(pmu.includes('href="/index.html#opiniones">Leer opiniones de Nohuska'));
assert(pmu.includes('id="resultado"'));assert(read('index.html').includes('id="opiniones"'));
assert(pmu.includes('Trazos pelo a pelo o sombreado, según la técnica elegida.'));
assert(read('tratamientos/cejas-granollers.html').includes('href="/tratamientos/micropigmentacion-cejas-granollers.html#nanoblading">Descubre el nanoblading'));
assert(!read('tratamientos/nohuska-natural-brow-granollers.html').includes('pigmento se suaviza al curar'));
const smile=read('smile.html'),nodes=[...smile.matchAll(/type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
assert.equal(smile.match(/<title>(.*?)<\/title>/)[1],'Gemas dentales en Granollers | Nohuska Smile');
const service=nodes.find(n=>n['@type']==='Service'),page=nodes.find(n=>n['@type']==='WebPage');
assert.equal(service['@id'],'https://nohuska.com/smile.html#service');assert.equal(page.mainEntity['@id'],service['@id']);
assert.equal(service.provider['@id'],'https://nohuska.com/#business');assert.equal(service.url,'https://nohuska.com/smile.html');
assert.deepEqual(service.offers.filter(o=>o.price).map(o=>[o.name,o.price]),[['Diamond Touch','55.00'],['Diamond Duo','80.00'],['Diamond Trio','105.00'],['Diamond Quartet','125.00'],['Fantasy Gem','65.00'],['Vampire Smile','85.00'],['Butterfly','95.00']]);
const constellation=service.offers.find(o=>o.name==='Diamond Constellation');assert.equal(constellation.priceSpecification.minPrice,'125.00');assert(!constellation.price);assert(constellation.description.startsWith('Desde 125 €'));
assert(!service.offers.some(o=>o.name==='Signature Smile'));assert(service.description.includes('Signature Smile tiene precio tras valoración'));
for(const offer of service.offers){assert.equal(offer.url,'https://nohuska.com/smile.html#carta');assert.equal(offer.priceCurrency||offer.priceSpecification.priceCurrency,'EUR')}
assert(!JSON.stringify(nodes).includes('AggregateRating'));assert(!JSON.stringify(nodes).includes('Review'));
const llms=read('llms.txt');assert(llms.includes('Fundadora: Valentina'));assert(!llms.includes('Tina y Valentina'));assert(!llms.includes('R8'));assert(llms.includes('https://nohuska.com/resultados.html'));assert(llms.includes('https://nohuska.com/smile.html'));
console.log('PASS: 57 pages preserve design/media/H1/canonicals/prices/contacts; 3 limited visible edits; premium metadata, real evidence links and Smile Service verified.');
