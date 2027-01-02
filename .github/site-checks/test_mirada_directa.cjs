'use strict';
// Control independiente de la versión publicada antes del ajuste de Granollers.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const before='25e2bda1cda60feb9030f2ed501c97bd89e97147';
const snapshot=f=>execFileSync('git',['show',before+':'+f],{encoding:'utf8'}).replace(/\r/g,'');
const read=f=>fs.readFileSync(f,'utf8').replace(/\r/g,'');
const attr=(a,k)=>a.match(new RegExp(' '+k+'="([^"]*)"'))?.[1];
const prices={laminado:45,natural:55,tinte:35,primera:55,'primera-puesta':55,relleno:35,retirada:15,lifting:null};
const site='https://nohuska.com/';
const nodes=h=>[...h.matchAll(/<script [^>]+application\/ld\+json[^>]*>([^]*?)<\/script>/g)].flatMap(m=>JSON.parse(m[1])['@graph']||[]);
const fixed=h=>h.match(/<h1\b[^]*?<\/h1>|<(?:header|footer)\b[^]*?<\/(?:header|footer)>|<(?:img|source|video|link|style|script [^>]*src=)\b[^>]*>|<a [^>]*class="btn[^>]+>[^]*?<\/a>/g);
const offers=h=>nodes(h).filter(x=>x['@type']==='Service').flatMap(x=>[].concat(x.offers||[]).map(o=>[x['@id'],o.url,o.price,o.priceSpecification?.minPrice,o.priceCurrency]));
const contacts=h=>h.match(/<a [^>]*href="(?:tel:|https:\/\/wa.me\/)[^>]+>/g)||[];
const clean=s=>s.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const slots=[];
const pages=['cejas-granollers','nohuska-natural-brow-granollers','tinte-hibrido-cejas-granollers',
 'lifting-pestanas-granollers','pestanas-granollers','extensiones-pestanas-granollers',
 'micropigmentacion-cejas-granollers','micropigmentacion-valles-oriental','centro-estetica-granollers'];
for(const slug of pages){
 const file='tratamientos/'+slug+'.html', prior=snapshot(file), h=read(file);
 assert.deepEqual(fixed(h),fixed(prior),file);
 assert.deepEqual(offers(h),offers(prior),file);
 assert.deepEqual(contacts(h).filter(a=>!a.includes('data-cta-position="faq-gr-')),contacts(prior),file);
 assert(read('sitemap.xml').includes('<loc>'+site+file+'</loc><lastmod>2027-01-02</lastmod>'));
 const graph=nodes(h);
 const web=graph.find(x=>x['@type']==='WebPage');
 if(web){
  assert.equal(web.name,h.match(/<title>(.*?)<\/title>/)[1],file);
  assert.equal(web.dateModified,'2027-01-02',file);
 }
 const faq=graph.find(x=>x['@type']==='FAQPage');
 if(faq)for(const m of h.matchAll(/<details[^>]*>\s*<summary[^>]*>(.*?)<\/summary>(.*?)<\/details>/gs)){
  const q=faq.mainEntity.find(q=>q.name===clean(m[1]));
  if(q)assert.equal(clean(m[2]),clean(q.acceptedAnswer.text),m[1]);
 }
 for(const a of contacts(h)){
  const slot=attr(a,'data-cta-position')?.match(/^faq-gr-(.*)/)?.[1];
  if(!slot)continue;
  slots.push(slot);
  const u=new URL(attr(a,'href')),body=u.searchParams.get('text');
  assert.equal(u.origin+u.pathname,'https://wa.me/34624011715');
  assert.equal(attr(a,'data-studio-city'),'granollers');
  assert.equal(attr(a,'data-fixed-consultation'),'');
  assert(body.includes('Granollers')&&!body.includes('Barcelona'));
  assert(body.includes('WEB-'+attr(a,'data-service').toUpperCase()+'-GRANOLLERS-'));
  assert.equal(attr(a,'data-contact-intent'),prices[slot]?'appointment':'valuation');
  if(prices[slot])assert(body.includes(prices[slot]+' €'),slot);
  else assert.match(body,/valoración gratuita/i);
 }
 for(const x of graph.filter(x=>x['@type']==='Service' && /#(depilacion-cejas|tinte-cejas-solo)$/.test(x['@id']))){
  const href=x.potentialAction.target;
  assert.equal(x.potentialAction['@type'],'CommunicateAction');
  assert.equal(href,x.offers.potentialAction.target);
  assert(h.includes('href="'+href+'"'));
  assert(new URL(href).searchParams.get('text').includes(Number(x.offers.price)+' €'));
 }
}
assert.deepEqual(slots.sort(),Object.keys(prices).sort());
console.log('Granollers: identidad, tarifas, contactos originales y ocho accesos directos verificados.');
