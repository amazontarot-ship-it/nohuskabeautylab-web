'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {context,page,langs,ids}=require('./build_phase8.cjs');
const rates=[[450,650,550,1200,750,250,297,397,497,597,0],[540,720,590,1290,790,275,325,425,525,650,0]];
const read=f=>fs.readFileSync(f,'utf8');
let wa=0,offers=0,faq=0;
for(const b of [0,1])for(const l of langs){
 const x=context(b,l),f=page(b,l),h=read(f);
 const body=h.split('</head>')[1];
 const data=JSON.parse(h.match(/application\/ld\+json">([^]*?)<\/script>/)[1])['@graph'];
 const nodes=data.filter(n=>n['@type']==='Service'&&n.offers);
 assert.equal(nodes.length,11);
 assert(read('sitemap.xml').includes('<loc>https://nohuska.com/'+f+'</loc>'));
 assert(!/data-service="[^"]*cejas"/.test(h),f);
 for(const k of langs)assert(h.includes('hreflang="'+k+'" href="https://nohuska.com/'+page(b,k)+'"'));
 for(const [i,n] of nodes.entries()){
  const o=n.offers;
  assert.equal(+(i===0||i===10?o.price:o.priceSpecification.minPrice),rates[b][i]);
  assert.equal(o.seller['@id'],'https://nohuska.com/#'+(b?'barcelona':'business'));
  if(i<10)assert(body.includes(x.rate(i).split(' ').find(s=>/\d/.test(s))),f);
  offers++;
 }
 const faqItems=data.find(n=>n['@type']==='FAQPage').mainEntity;
 assert.equal(faqItems.length,(body.match(/<summary/g)||[]).length);
 faq+=faqItems.length;
 for(const n of data.filter(n=>n['@type']==='Service')){
  assert(body.includes('href="'+n.potentialAction.target+'"'),f+' '+n.name);
  if(n.serviceType==='Nohuska Nano Capilar™')assert(!n.offers&&!decodeURIComponent(n.potentialAction.target).includes('€'));
 }
 for(const id of ids)assert(body.includes('id="'+id+'"'),f+' #'+id);
 for(const m of body.matchAll(/<a [^>]*href="(https:\/\/wa.me[^"]+)"[^>]*>/g)){
  const u=new URL(m[1]),msg=u.searchParams.get('text');
  assert.equal(u.pathname,'/34624011715');
  const city=m[0].match(/data-smp-location="([^"]+)"/)[1];
  assert(city===x.slug||m[0].includes('id="cita-'+city+'"'));
  assert(msg.includes('-'+city.toUpperCase()+'-'+l.toUpperCase()+'-')&&msg.toLowerCase().includes('lab '+city+'.'));
  assert(!msg.includes('�')&&msg.endsWith('DIRECTO-O-DESCONOCIDO'));
  if(msg.includes('tres sesiones')||msg.includes('tres sessions')||msg.includes('three sessions'))assert(msg.includes('CAPILAR-ENTRADAS'));
  wa++;
 }
}
console.log('PASS F8', {wa,offers,faq});
