'use strict';

// Validar los archivos que se sirven, no la salida en memoria del generador.
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..'), read=file=>fs.readFileSync(path.join(root,file),'utf8');
const site='https://nohuska.com/', file='tratamientos/micropigmentacion-cejas-granollers.html';
const page=site+file, hub='tratamientos/cejas-granollers.html', bcn='tratamientos/micropigmentacion-cejas-barcelona.html';
const html=read(file), llms=read('llms.txt'), business=site+'#business';
const attr=(tag,k)=>tag.match(new RegExp('\\s'+k+'="([^"]*)"'))?.[1];
const plain=s=>s.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').trim();
const nodes=h=>[...h.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)]
  .flatMap(m=>{const parsed=JSON.parse(m[1]);return parsed['@graph']||[parsed]});
const one=(items,label)=>{assert.equal(items.length,1,label);return items[0]};
const graph=nodes(html), byId=id=>one(graph.filter(n=>n['@id']===id),id);
const tags=html.match(/<[^>]+\sid="[^"]+"[^>]*>/g);
const anchor=id=>one(tags.filter(t=>attr(t,'id')===id),'Ancla única: #'+id);
const links=h=>h.match(/<a\b[^>]+>[\s\S]*?<\/a>/g)||[];
const fixedLinks=h=>links(h).filter(a=>attr(a,'data-brow-type'));
const alternative=links(one([...html.matchAll(/<noscript>([\s\S]*?)<\/noscript>/g)]
  .filter(m=>m[1].includes('wa.me/')),'Alternativa sin JS')[1]);
const faq=fixedLinks(html.replace(/<noscript>[\s\S]*?<\/noscript>/g,''));
const officialLine=one(llms.split(/\r?\n/).filter(s=>s.includes(']('+page+'#reservar)')),'Reserva oficial en llms.txt');
const priceLine=one(llms.split(/\r?\n/).filter(s=>s.includes(']('+page+'):')),'Tarifas en llms.txt');
const choices=[
  ['microblading','cita-microblading','microblading',257,/microblading manual/i],
  ['nanoblading','nanoblading','nanoblading',277,/nanoblading manual/i],
  ['powder-brows','cita-powder-brows','powder_brows',287,/powder brows/i],
  ['tecnica-mixta','cita-tecnica-mixta','tecnica_mixta',327,/técnica mixta/i],
  ['correccion','correcciones','correccion_cejas',350,/correcci[óo]n/i],
  ['repaso-nohuska','repaso-nohuska','repaso_cejas',50,/repaso.*6-8 semanas/i],
  ['retoque-anual-cejas','retoque-anual-cejas','retoque_anual_cejas',177,/retoque anual/i],
  ['valoracion-cejas','valoracion-gratuita','valoracion_cejas',0,/valoración gratuita/i]
];
function message(href){
  const u=new URL(href);
  assert.equal(u.origin+u.pathname,'https://wa.me/34624011715');
  const body=one(u.searchParams.getAll('text'),'Mensaje único');
  assert.match(body,/Granollers/);
  return body;
}
function amount(text,price,label){
  const prices=[...text.matchAll(/\b(\d+)\s*€/g)].map(m=>Number(m[1]));
  assert.deepEqual(prices,price?[price]:[],label);
  if(price===350)assert.match(text,/desde 350 €/i,label);
}
const catalogue=nodes(read(hub)).find(n=>n['@type']==='Service').hasOfferCatalog.flatMap(c=>c.itemListElement);
assert.equal(alternative.length,8);
assert.equal(faq.length,8);
assert.match(html,/<noscript><style>[^<]*#reservar select\s*\{display:none/);
assert.match(html,/href="tel:\+34624011715"/);
const main=byId(page+'#service');
assert.equal(main.availableChannel.serviceUrl,page+'#reservar');
assert.match(anchor('reservar'),/consultation-choice/);
for(const [key,id,type,price,title] of choices){
  const jump=page+'#'+id;
  const target=anchor(id);
  const external=['retoque-anual-cejas','valoracion-cejas'].includes(key);
  const service=byId(external?site+hub+'#tarifa-'+key:page+'#'+key);
  assert.equal(service['@type'],'Service');
  assert.equal(service.availableChannel.serviceUrl,jump);
  assert.equal(service.availableChannel.serviceLocation['@id'],business);
  assert.equal(service.potentialAction['@type'],'CommunicateAction');
  assert.equal(service.potentialAction.recipient['@id'],business);
  const suffix='\n\nReferencia: WEB-'+key.toUpperCase()+'-GRANOLLERS-DIRECTO-O-DESCONOCIDO';
  const full=message(service.potentialAction.target);
  assert(full.endsWith(suffix),key+' official fallback');
  const request=full.slice(0,-suffix.length);
  assert(!request.includes('Referencia:'));
  assert.match(request,title);
  amount(request,price,key);
  const intent=price===0?'valuation':price===350?'quote':'appointment';
  assert.match(request,intent==='appointment'?/cita/i:/valoración gratuita/i);
  for(const group of [alternative,faq]){
    const link=one(group.filter(a=>attr(a,'data-service')===key),'WhatsApp: '+key);
    assert.equal(attr(link,'data-contact-intent'),intent);
    assert.equal(attr(link,'data-brow-type'),type);
    assert.equal(attr(link,'data-fixed-consultation'),'');
    assert.match(plain(link),title);
    amount(plain(link),price,key);
    assert.equal(message(attr(link,'href')),request+suffix);
  }
  const label=one([...officialLine.matchAll(/\[([^\]]+)\]\(([^)]+)\)/g)].filter(m=>m[2]===jump),'llms.txt: '+jump)[1];
  assert.match(label,title);
  if(price){
    assert.equal(attr(target,'data-consultation-value'),'opcion-'+key);
    const choice=anchor('opcion-'+key);
    assert.equal(attr(choice,'data-reference-service'),key);
    assert.equal(attr(choice,'data-booking-message'),request);
    assert.match(attr(choice,'data-valuation-message'),/valoración gratuita/i);
  }else assert.equal(service.potentialAction.target,main.potentialAction.target);
  const offer=external?one(catalogue.filter(o=>o['@id']===service.offers['@id']),key):
    key==='repaso-nohuska'?byId(page+'#nanoblading').offers.addOn:service.offers;
  assert.equal(offer['@type'],'Offer');
  assert.equal(offer.itemOffered['@id'],service['@id']);
  assert.equal(offer.seller['@id'],business);
  const specification=offer.priceSpecification||offer;
  assert.equal(specification.priceCurrency,'EUR');
  assert.equal(Number(price===350?specification.minPrice:specification.price),price,key);
  if(price===350)assert.equal(offer.price,undefined);
}
assert.equal(byId(page+'#microblading').offers.addOn['@id'],byId(page+'#nanoblading').offers.addOn['@id']);
for(const key of ['retoque-antiguo','trabajo-otro-centro']){
  const option=anchor('opcion-'+key);
  assert.equal(attr(option,'data-reference-service'),'correccion');
  assert.match(attr(option,'data-booking-message'),/valoración gratuita.*desde 350 €/i);
}
assert.match(priceLine,/Microblading: 257 €.*Nanoblading manual: 277 €, sin repaso.*Powder Brows: 287 €.*Técnica mixta: 327 €.*6-8 semanas: 50 €.*anual: 177 €.*desde 350 €/i);
for(const m of llms.matchAll(/\]\(([^)]+)\)/g))if(m[1].startsWith(page+'#'))anchor(m[1].split('#')[1]);
for(const id of ['reservar','precios','resultados','resultado-nanoblading','valoracion-gratuita','correcciones'])anchor(id);
const resultAnchor=html.indexOf(anchor('resultado-nanoblading')), gallery=html.indexOf(anchor('resultado'));
assert.ok(resultAnchor>html.indexOf('</select>') && Math.abs(resultAnchor-gallery)<350,'Results must point to the gallery, not to the selector');

for(const h of [html,read(bcn)]){
  const questions=one(nodes(h).filter(n=>n['@type']==='FAQPage'),'FAQPage').mainEntity;
  const details=[...h.matchAll(/<details\b[^>]*>\s*<summary>(.*?)<\/summary>([\s\S]*?)<\/details>/g)]
    .map(([,q,a])=>[plain(q),plain(a)]);
  assert.ok(details.length>=4);
  assert.equal(new Set(details.map(([q])=>q.toLowerCase())).size,details.length,'Duplicate visible FAQ');
  assert.deepEqual(questions.map(q=>[q.name,q.acceptedAnswer.text]),details,'FAQ text and schema must agree');
}
const bcnPage=site+bcn,bcnHtml=read(bcn);
const bcnService=one(nodes(bcnHtml).filter(n=>n['@id']===bcnPage+'#service'),'Servicio de cejas en Barcelona');
assert.equal(bcnService['@type'],'Service');
const bcnOffers=bcnService.offers;
assert.deepEqual(bcnOffers.map(o=>[o.name,o.price,o.priceCurrency]),[
  ['Nanoblading manual','277.00','EUR'],['Microblading manual','257.00','EUR']
]);
for(const [i,key] of ['nanoblading','microblading'].entries()){
  const offer=bcnOffers[i],local=byId(page+'#'+key).offers, target=bcnPage+'#'+key;
  assert.equal(offer['@type'],'Offer');
  assert.equal(offer['@id'],bcnPage+'#oferta-'+key);
  assert.equal(offer.itemOffered['@id'],target);
  assert.equal(offer.url,target);
  assert.equal(offer.seller['@id'],site+'#barcelona');
  assert.equal(offer.priceSpecification,undefined);
  for(const field of ['name','price','priceCurrency'])assert.equal(offer[field],local[field],key+' '+field);
  one([...bcnHtml.matchAll(/<[^>]+\sid="[^"]+"[^>]*>/g)].filter(m=>attr(m[0],'id')===key),target);
  assert.match(offer.description,/Barcelona ciudad.*repaso aparte a las 6[-–]8 semanas: 50 €/i);
  assert.doesNotMatch(offer.description,/Granollers/i);
}

// Contrastar JSON-LD con los vídeos integrados y las cabeceras reales de los MP4.
const videos=byId(page+'#webpage').video;
const players=html.match(/<video\b[^>]*>[\s\S]*?<\/video>/g)||[];
assert.equal(players.length,3);
assert.equal(videos.length,players.length);
for(const person of ['marina','marisa','regina']){
  const key='historia-'+person;
  const video=one(videos.filter(v=>v['@id']===page+'#'+key),key);
  const player=one(players.filter(v=>v.includes(key+'.mp4')),key);
  assert.equal(video['@type'],'VideoObject');
  assert.equal(video.about['@id'],page+'#nanoblading');
  assert.equal(video.publisher['@id'],business);
  assert.ok(Number.isFinite(Date.parse(video.uploadDate)));
  assert.match(video.name,new RegExp(person,'i'));
  const src='/assets/rediseno/video/'+key+'.mp4', poster='/assets/rediseno/img/'+key+'-poster.jpg';
  assert.equal(attr(player,'src'),src);
  assert.equal(attr(player,'poster'),poster);
  assert.equal(video.contentUrl,new URL(src,site).href);
  assert.equal(video.thumbnailUrl,new URL(poster,site).href);
  assert.ok(fs.statSync(path.join(root,poster)).size>0,poster);
  const bytes=fs.readFileSync(path.join(root,src)), mvhd=bytes.indexOf('mvhd'), tkhd=bytes.indexOf('tkhd');
  assert.ok(mvhd>0 && tkhd>0 && bytes[mvhd+4]===0,src);
  const seconds=bytes.readUInt32BE(mvhd+20)/bytes.readUInt32BE(mvhd+16);
  assert.equal(video.duration,'PT'+seconds.toFixed(3)+'S');
  const end=tkhd-4+bytes.readUInt32BE(tkhd-4);
  assert.equal(video.width,bytes.readUInt32BE(end-8)/65536);
  assert.equal(video.height,bytes.readUInt32BE(end-4)/65536);
}

const guide='tratamientos/guia-tratamientos-nohuska.html', hair=/hair[\s_-]*stroke/i;
assert.doesNotMatch(llms,hair);
for(const folder of ['','tratamientos/','guias/','pecas/']){
  for(const name of fs.readdirSync(path.join(root,folder)).filter(f=>f.endsWith('.html'))){
    const f=folder+name, h=read(f);
    assert.doesNotMatch(JSON.stringify(nodes(h)),hair,f);
    if(f!==guide && f!==file){assert.doesNotMatch(h,hair,f);continue;}
    const block=one(h.match(/<(p|article)\b[^>]*\sid="hair-stroke"[^>]*>[\s\S]*?<\/\1>/g)||[],f);
    assert.doesNotMatch(h.replace(block,''),hair,f);
    assert.doesNotMatch(block,/data-consultation|wa\.me|<option|€/,f);
    assert.match(plain(block),/nanoblading.*nano brows.*máquina.*Hair Stroke.*no .*ofre/i,f);
    if(f===guide)assert.ok(block.includes('/'+file+'#hair-stroke'));
  }
}
console.log('PASS: PMU fares, 8 fallback and 8 FAQ contacts, anchors, 3 MP4s, Barcelona FAQs, comparative Hair Stroke and llms.txt.');
