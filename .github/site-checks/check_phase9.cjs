'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {context,page,langs,codes,files}=require('./build_phase9.cjs');
const {tarifa}=require('./tarifas.cjs');
const read=f=>fs.readFileSync(f,'utf8');
const attr=(s,k)=>s.match(new RegExp(' '+k+'="([^"]*)"'))?.[1];
const html=s=>s.split('</head>')[1];
const clean=s=>s.replace(/<\/(?:p|li|div|ul)>|<br\s*\/?>|&nbsp;/gi,' ').replace(/<[^>]*>|&shy;/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const text=href=>new URL(href).searchParams.get('text');
const graph=h=>[...h.matchAll(/<script [^>]*type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)].flatMap(m=>JSON.parse(m[1])['@graph']||[JSON.parse(m[1])]);
const sm=read('sitemap.xml');
let messages=0,prices=0,faq=0;
function links(f){
 const h=read(f);
 for(const tag of html(h).match(/<a [^>]+>/g)||[]){
  const wa=attr(tag,'href')||'';
  assert(!/booksy\.com|treatwell\./.test(wa),f);
  if(!wa.includes('wa.me'))continue;
  const msg=text(wa);
  assert(wa.startsWith('https://wa.me/34624011715?text=')&&msg&&!msg.includes('�')&&(msg.match(/WEB-/g)||[]).length<2,f);
  messages++;
 }
 const rows=[...html(h).matchAll(/<details[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g)];
 const questions=graph(h).find(n=>n['@type']==='FAQPage')?.mainEntity;
 if(questions){
  const visible=rows.map(r=>[clean(r[1]),clean(r[2])]);
  // El generador histórico de cejas concatena listas sin espacios; HTML las separa por bloques.
  const words=t=>clean(t).replace(/\s/g,'');
  questions.forEach(q=>assert(visible.some(([k,v])=>k===clean(q.name)&&words(v)===words(q.acceptedAnswer.text)),f+' '+q.name));
  faq+=questions.length;
 }
}
assert.equal(codes.length,88);
for(const b of [0,1])for(const l of langs){
 const x=context(b,l),f=page(b,l),h=read(f),doc=html(h);
 links(f);
 assert(sm.includes('<loc>'+x.url+'</loc>'));
 assert(h.includes('href="'+x.url+'" rel="canonical"'));
 assert(doc.includes(x.address)&&!doc.includes('data-smp-'));
 for(const k of langs)assert(h.includes('hreflang="'+k+'" href="https://nohuska.com/'+page(b,k)+'"'));
 const items=graph(h).find(v=>v['@type']==='OfferCatalog').itemListElement;
 assert.equal(items.length,88);
 const tags=[...doc.matchAll(/<li id="tarifa-([^"]+)">([^]*?)<\/li>/g)];
 assert.equal(tags.length,88);
 for(const [i,[,key,row]] of tags.entries()){
  assert.equal(key,codes[i]);const r=tarifa(x.slug,key);
  const a=row.match(/(<a [^>]*data-rate-id=[^>]+>)(.*?)<\/a>/),wa=attr(a[1],'href'),msg=text(wa);
  const price=r.price==='Gratis'?['Gratis','Gratuïta','Free'][x.n]:r.price==='Tras valoración'?['Tras valoración','Preu a consulta','On request'][x.n]:x.n===2?r.price.replace('Desde','From').replace(/([\d.]+) €/g,(_,p)=>'€'+p.replace('.',',')):r.price.replace('Desde',x.n?'Des de':'Desde');
  assert.equal(a[2],price);
  assert(msg.includes('('+price+')')&&msg.includes(x.city+'.')&&msg.includes('WEB-'+[key,x.slug,l].join('-').toUpperCase()+'-DIRECTO-O-DESCONOCIDO'),f+key);
  assert.equal(attr(a[1],'data-contact-intent'),r.intent);
  const o=items[i],service=o.itemOffered||o;
  assert.equal(new URL(service.url,x.url).href,x.url+'#tarifa-'+key);
  assert.equal(service.potentialAction.target,wa);
  assert.equal(service.provider['@id'],'https://nohuska.com/#'+(b?'barcelona':'business'));
  if(key==='signature-smile')assert(!o.price&&!o.priceSpecification);
  else assert.equal(+(r.price.startsWith('Desde')?o.priceSpecification.minPrice:o.price),Number(r.price.replace(/\D/g,'')),f+key);
  prices++;
 }
 const grid=doc.split('<div class="prices">')[1].split('</section>')[0];
 for(const m of grid.matchAll(/href="(\/[^"]+)"/g)){
  const u=new URL(m[1],x.url);
  if(u.pathname==='/smile.html')assert.equal(m[1],'/smile.html?sede='+x.slug+'#precios');
  else assert(u.pathname.endsWith('-'+x.slug+'.html')&&!u.searchParams.has('sede'),f+m[1]);
 }
 for(const m of doc.matchAll(/<a [^>]*class="btn btn--ink"[^>]+>[^<]+/g)){
  if(m[0].includes('wa.me'))assert.equal(attr(m[0],'data-contact-intent'),'appointment');
 }
}
files.forEach(links);
console.log('PASS F9: '+prices+' prices; '+messages+' WhatsApp; '+faq+' FAQ; '+(files.length+6)+' pages');
