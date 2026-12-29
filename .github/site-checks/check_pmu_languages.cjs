'use strict';
// node scripts/check_pmu_languages.cjs [publication-directory]
// Read-only checks against the exported pages. No outbound requests or messages.
const {route,whatsapp}=require('./pmu_languages.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const base='https://nohuska.com';
const languages=['es','en','ca'];
const stamps=new Set();
const pages=new Map();
function read(file){
 if(!pages.has(file))pages.set(file,fs.readFileSync(path.join(root,file==='/'?'index.html':file),'utf8'));
 return pages.get(file);
}
const attr=(tag,k)=>tag.match(new RegExp('\\b'+k+'="([^"]*)"'))?.[1];
const plain=s=>s.replace(/<[^>]*>/g,'').trim();
const first=['microblading','nanoblading','powder-brows','tecnica-mixta'];
const amount=(code,city)=>({
 barcelona:{microblading:279,nanoblading:319,'powder-brows':289,'tecnica-mixta':339,correccion:375,'repaso-nohuska':80,'retoque-anual-cejas':177,'valoracion-cejas':0},
 granollers:{microblading:257,nanoblading:277,'powder-brows':287,'tecnica-mixta':327,correccion:350,'repaso-nohuska':50,'retoque-anual-cejas':177,'valoracion-cejas':0}
})[city][code];
function checkAlternates(city){
 for(const lang of languages){
  const file=route(city,lang),head=read(file).split('</head>')[0];
  const variants=head.match(/<link [^>]+hreflang="[^"]+"[^>]*>/g)||[];
  assert.equal(variants.length,4,file+' hreflang count');
  for(const key of [...languages,'x-default']){
   const tag=variants.find(x=>attr(x,'hreflang')===key);
   assert(tag,file+' alternate missing: '+key);
   assert.equal(attr(tag,'href'),base+route(city,key==='x-default'?'es':key));
  }
 }
}
function check(city,lang){
 const file=route(city,lang),h=read(file),main=h.match(/<main[\s\S]*?<\/main>/)[0];
 const b=city==='barcelona',en=lang==='en',town=b?'Barcelona':'Granollers';
 const cost=n=>en?'€'+n:n+' €';
 assert.equal(h.match(/<h1/g).length,1);assert(h.includes('<html lang="'+lang+'">'));
 assert(!/\b(?:baixos|ground floor|bajos|undefined|NaN)\b/i.test(h));
 assert(h.includes(base+file+'" rel="canonical"'));assert(h.includes('index,follow'));
 assert(h.includes('src="/assets/nohuska-conversiones.js?v=20261227-pmu6"'));
 assert.equal(h.match(/<img /g).length,1);assert(h.includes('marina-antes-despues.jpg'));
 const title=h.match(/<title>(.+?)<\/title>/)[1];assert(!stamps.has(title));stamps.add(title);
 const ids=[...h.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
 assert.equal(read('sitemap.xml').split('<loc>'+base+file+'</loc>').length,2,file+' sitemap');
 assert(read('mapa-del-sitio.html').includes('href="'+file+'"'));assert(read('llms.txt').includes(base+file));
 const graph=JSON.parse(h.match(/<script type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph'];
 const provider=graph.find(x=>x['@type'].includes('BeautySalon'));
 assert.equal(provider['@id'],base+'/#'+(b?'barcelona':'business'));
 assert.equal(provider.address.streetAddress,b?'Carrer de Provença, 238':'Avinguda Sant Esteve, 40');
 assert.equal(provider.address.addressLocality,town);
 assert.equal(provider.telephone,'+34624011715');
 const faq=graph.find(x=>x['@type']==='FAQPage').mainEntity;
 const htmlQA=[...main.matchAll(/<summary>(.+?)<\/summary><p>(.+?)<\/p>/g)].map(m=>[plain(m[1]),plain(m[2])]);
 assert.equal(faq.length,20);assert.deepEqual(htmlQA,faq.map(x=>[x.name,x.acceptedAnswer.text]));
 const wa=new Set(),modes=new Set();
 let links=0,count=0;
 for(const tag of h.match(/<a [^>]+>/g)){
  const href=attr(tag,'href');assert(href,tag);
  const u=new URL(href,base+file);
  if(u.host==='nohuska.com'){
   const page=read(u.pathname);links++;
   if(u.hash) assert(page.includes('id="'+u.hash.slice(1)+'"')||page.includes("id='"+u.hash.slice(1)+"'"),file+' '+href);
  }
  if(u.protocol==='tel:')assert.equal(href,'tel:+34624011715');
  if(u.host!=='wa.me')continue;
  count++;wa.add(href);
  assert.equal(u.pathname,'/34624011715');
  const text=u.searchParams.get('text'),code=attr(tag,'data-service'),intent=attr(tag,'data-contact-intent');
  assert.equal(attr(tag,'data-studio-city'),city);
  assert(attr(tag,'data-brow-type'));assert(tag.includes('data-fixed-consultation'));assert(tag.includes('data-web-reference'));
  assert.equal(href,whatsapp(city,lang,code,intent),file+' stale CTA '+code+' · '+intent);
  assert(text.includes(town),text);assert.equal(text.match(/Referencia:/g).length,1);
  assert(text.endsWith('Referencia: WEB-'+[code,city,lang].join('-').toUpperCase()+'-DIRECTO-O-DESCONOCIDO'),text);
  if(amount(code,city))assert(text.includes(cost(amount(code,city))),text);
  if(code==='nanoblading'&&b&&en&&intent==='valuation')assert.equal(text.split('\n')[0],'Hello Nohuska Beauty Lab Barcelona. I am interested in hyperrealistic nanoblading for €319 and would like to request a free consultation. I am looking for a natural-looking result. Could you please let me know your availability?');
  if(code==='valoracion-cejas'&&b&&en)assert.equal(text.split('\n')[0],'Hello Nohuska Beauty Lab Barcelona. I am interested in natural-looking eyebrow micropigmentation and would like to request a free personalised consultation with Valentina. Could you please let me know your availability?');
  modes.add(code+':'+intent);
 }
 assert.equal(wa.size,13);assert.equal(count,20);
 const services=graph.filter(x=>x['@type']==='Service');assert.equal(services.length,8);
 const catalogue=graph.find(x=>x['@type']==='OfferCatalog').itemListElement;
 assert.deepEqual(catalogue.map(x=>x['@id']).sort(),first.map(code=>base+file+'#oferta-'+code).sort());
 for(const s of services){
  const code=s.url.split('#')[1];assert(ids.includes(code));assert.equal(s.provider['@id'],provider['@id']);
  assert.equal(s.offers.priceCurrency,'EUR');
  assert.equal(Number(code==='correccion'?s.offers.priceSpecification.minPrice:s.offers.price),amount(code,city));
  assert.equal(s.url,base+file+'#'+code);
  for(const a of s.potentialAction)assert(wa.has(a.target),a.target);
  if(first.includes(code)){
   assert(modes.has(code+':appointment'));assert(modes.has(code+':valuation'));
   const card=main.split('id="'+code+'"')[1].split('</div>')[0].replace(/[\u202f\u2007](?=€)/g,' ');
   assert(card.includes(cost(amount(code,city)))&&card.includes(cost(amount(code,city)+amount('repaso-nohuska',city))),file+' '+code);
  }
 }
 for(const s of languages)assert(main.includes('href="'+route(city,s)+'"'));
 const other=route(b?'granollers':'barcelona',lang);
 assert.equal(attr(h.match(/<body [^>]+>/)[0],'data-cambio-defecto'),other);
 const changes=new URLSearchParams(attr(h.match(/<body [^>]+>/)[0],'data-cambio-anclas').replaceAll('&amp;','&'));
 for(const [id,target] of changes){
  assert(ids.includes(id));assert.equal(target,other+'#'+id);assert(read(other).includes('id="'+id+'"'));
 }
 console.log(file,links+' internal',count+' WA',wa.size+' unique',services.length+' services',faq.length+' FAQs OK');
}
for(const city of ['barcelona','granollers']){
 checkAlternates(city);
 for(const lang of ['en','ca'])check(city,lang);
}
