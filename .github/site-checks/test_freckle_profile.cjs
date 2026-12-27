'use strict';

// Probar el HTML final sin llamar a Analytics, WhatsApp ni al generador.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'..');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const site = 'https://nohuska.com/';
const bcn = 'tratamientos/freckles-barcelona.html';
const local = 'tratamientos/micropigmentacion-pecas-granollers.html';
const menu = 'tratamientos/micropigmentacion-granollers.html';
const results = 'resultados.html';
const files = [
  bcn, local, menu, results, 'tratamientos/micropigmentacion-barcelona.html',
  'tratamientos/freckles-espana.html', 'tratamientos/freckles-valles-oriental.html',
  'pecas/como-tener-pecas-naturales.html', 'pecas/index.html',
  'guias/micropigmentacion-pecas-curacion-cuidados.html'
];
const html = new Map(files.map(file=>[file,read(file)]));
const attr = (tag,name) => tag.match(new RegExp('\\s'+name+'=(["\'])(.*?)\\1','i'))?.[2];
const one = (items,label) => {assert.equal(items.length,1,label); return items[0];};
const graph = h => [...h.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]
  .flatMap(m=>{const parsed=JSON.parse(m[1]);return parsed['@graph']||[parsed]});
const playerPath = 'assets/rediseno/video/';
const photoPath = 'assets/rediseno/img/';
const real = site+photoPath+'caso-micropigmentacion-pecas-nohuska-20261021.jpg';
const films = {
  'pecas-estrella-bucle':['pecas-estrella-poster.jpg',60.466667,540,946],
  'rostro-pecas':['rostro-pecas-poster.jpg',10.5,480,860]
};
const noHealed = /\b(?:curad[ao]s?|cicatrizad[ao]s?|sanad[ao]s?|healed)\b/i;
const blocks = read('sitemap.xml').match(/<url>[\s\S]*?<\/url>/g) || [];
const imagesByUrl = new Map();
for (const block of blocks) {
  const url = block.match(/<loc>([^<]+)<\/loc>/)[1];
  assert(!imagesByUrl.has(url),'URL duplicada en sitemap: '+url);
  const links = [...block.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)].map(m=>m[1].trim());
  assert.equal(links.length,new Set(links).size,'Imagen duplicada en '+url);
  imagesByUrl.set(url,new Set(links));
}
function jpeg(file) {
  const bytes=fs.readFileSync(path.join(root,file));
  assert.equal(bytes.readUInt16BE(0),0xffd8,file);
  for (let i=2; bytes[i]===255; i+=2+bytes.readUInt16BE(i+2)) {
    if ([192,193,194].includes(bytes[i+1])) return [bytes.readUInt16BE(i+7),bytes.readUInt16BE(i+5)];
  }
  assert.fail('Sin dimensiones JPEG: '+file);
}
for (const [key,[poster,seconds,width,height]] of Object.entries(films)) {
  const bytes=fs.readFileSync(path.join(root,playerPath+key+'.mp4'));
  const [movie,track,media]=['mvhd','tkhd','mdhd'].map(box=>bytes.indexOf(box));
  assert([movie,track,media].every(offset=>offset>0 && bytes[offset+4]===0),key);
  // La pista de vídeo puede terminar antes que la película o que el material sin editar.
  const length=Math.min(bytes.readUInt32BE(track+24)/bytes.readUInt32BE(movie+16),
    bytes.readUInt32BE(media+20)/bytes.readUInt32BE(media+16));
  const end=track-4+bytes.readUInt32BE(track-4);
  assert.equal(Number(length.toFixed(6)),seconds,key);
  assert.equal(bytes.readUInt32BE(end-8)/65536,width,key);
  assert.equal(bytes.readUInt32BE(end-4)/65536,height,key);
  assert.deepEqual(jpeg(photoPath+poster),[width,height],key);
}
assert.deepEqual(jpeg(real.slice(site.length)),[736,981]);

function checkMedia(file,h) {
  const url=site+file, nodes=graph(h), images=imagesByUrl.get(url);
  assert(images,'Falta en sitemap: '+url);
  const web=one(nodes.filter(n=>['WebPage','CollectionPage'].includes(n['@type']) && n.url===url),url);
  const ids=nodes.map(n=>n['@id']).filter(Boolean);
  assert.equal(ids.length,new Set(ids).size,'@id repetido: '+file);
  const expected=file===menu ? Object.keys(films) : [local,results].includes(file) ? [] : ['pecas-estrella-bucle'];
  const players=h.match(/<video\b[^>]*>[\s\S]*?<\/video>/g)||[];
  const videos=nodes.filter(n=>n['@type']==='VideoObject' && /pecas/.test(n.contentUrl));
  assert.equal(videos.length,expected.length,'Vídeos de pecas en '+file);
  for (const key of expected) {
    const [poster,seconds,width,height]=films[key];
    const src=site+playerPath+key+'.mp4';
    const player=one(players.filter(v=>v.includes(key+'.mp4')),file+': '+key);
    const video=one(videos.filter(v=>v.contentUrl===src),src);
    assert.equal(new URL(attr(player,'src'),url).href,src);
    assert.equal(video.thumbnailUrl,site+photoPath+poster);
    assert.equal(new URL(attr(player,'poster'),url).href,video.thumbnailUrl);
    assert(images.has(video.thumbnailUrl),file+': '+poster);
    assert.equal(video['@id'],src);
    assert.equal(video.publisher['@id'],site+(file.endsWith('-barcelona.html')?'#organization':'#business'));
    assert.equal(video.isPartOf['@id'],web['@id']);
    assert.equal(video.about['@id'],site+(file===menu ? local : file.startsWith('guias/') ? 'pecas/index.html' :
      file==='tratamientos/micropigmentacion-barcelona.html' ? bcn : file)+'#service');
    one(web.video.filter(r=>r['@id']===src),file+': vídeo enlazado desde la página');
    assert.equal(video.uploadDate,'2026-12-08T20:01:45+01:00');
    assert.equal(video.duration,'PT'+seconds+'S');
    assert.deepEqual([video.width,video.height],[width,height]);
    assert.match(video.name,/pecas/i);
    assert.match(video.description,/Nohuska/i);
    assert.doesNotMatch(video.name+' '+video.description,noHealed);
  }
  const photos=[web.primaryImageOfPage,...nodes,...nodes.filter(n=>n['@type']==='ItemList')
    .flatMap(n=>n.itemListElement.map(row=>row.item))].filter(n=>n?.['@type']==='ImageObject');
  assert(!photos.some(n=>n.contentUrl?.endsWith('/rostro-lunar.jpg')),file+': no asumir que el lunar sea un caso');
  assert(!images.has(site+photoPath+'rostro-lunar.jpg'));
  const visible=(h.match(/<img\b[^>]+>/gi)||[]).some(tag=>new URL(attr(tag,'src'),url).href===real);
  assert.equal(visible,[menu,local,results].includes(file),file+': foto de Signature Freckles');
  assert.equal(images.has(real),visible,file+': presencia de la foto en sitemap');
  if (visible) {
    const pic=one(photos.filter(n=>n.contentUrl===real),file+': una sola foto real');
    one(web.image.filter(r=>r['@id']===pic['@id']),file+': foto enlazada');
    assert.equal(pic.creator['@id'],site+'#valentina');
    assert.equal(pic.creditText,'Nohuska Beauty Lab');
    assert.equal(pic.url,site+'resultados.html#resultado-10');
    assert.deepEqual([pic.width,pic.height],[736,981]);
    assert.match(pic.caption,/Signature Freckles/i);
    assert.doesNotMatch(pic.caption,noHealed);
  }
}
for (const [file,h] of html) checkMedia(file,h);

const zones=['pecas_nariz','pecas_mejillas','pecas_full_face'];
const cities = new Map([
  [bcn,'barcelona'],['tratamientos/micropigmentacion-barcelona.html','barcelona'],
  [local,'granollers'],[menu,'granollers'],['tratamientos/freckles-valles-oriental.html','granollers']
]);
const expectedTypes = {
  signature_freckles:[/Signature Freckles/i,190],freckles_granollers:[/Signature Freckles/i,190],
  freckles_barcelona:[/Signature Freckles/i,190],pecas_nariz:[/nariz/i,190],
  pecas_mejillas:[/nariz y mejillas/i,190],pecas_full_face:[/Full Face/i,190],
  beauty_spot:[/beauty spot/i,65],lunar_suerte:[/lunar de la suerte/i,65],
  pack_duo:[/Pack Dúo.*2 lunares/i,110],pack_fortuna:[/Pack Fortuna.*3 lunares/i,150],
  valoracion_pecas:[/valoración gratuita de pecas/i,0],valoracion_lunares:[/valoración gratuita de lunares/i,0]
};
const seen=new Set(), byPage=new Map();
const anchor=(file,id)=>one((html.get(file).match(/<[a-z][^>]*\sid=["'][^"']+["'][^>]*>/gi)||[])
  .filter(tag=>attr(tag,'id')===id),file+': ancla única #'+id);
function checkLink(file,a,type,city) {
  const hint=file+': '+type, service=attr(a,'data-service');
  assert(Object.hasOwn(expectedTypes,type),hint);
  assert.equal(attr(a,'data-fixed-consultation'),'',hint);
  assert.equal(attr(a,'data-freckle-location')||'espana',city,hint);
  assert.equal(service,attr(a,'data-rate-id') || type.replaceAll('_','-'),hint);
  const href=attr(a,'href');
  assert(href?.startsWith('https://wa.me/34624011715?text='),hint+': enlace WhatsApp ausente o incorrecto');
  const destination=new URL(href);
  assert.equal(destination.origin+destination.pathname,'https://wa.me/34624011715',hint);
  const msg=one(destination.searchParams.getAll('text'),hint);
  assert.match(msg,/Nohuska Beauty Lab/,hint);
  assert.match(msg,/disponibilidad/i,hint);
  assert.equal((msg.match(/Referencia: WEB-/g)||[]).length,1,hint);
  const suffix='\n\nReferencia: WEB-'+service.toUpperCase()+'-'+city.toUpperCase()+'-DIRECTO-O-DESCONOCIDO';
  assert(msg.endsWith(suffix),hint+': referencia de reserva');
  const body=msg.slice(0,-suffix.length);
  const sharedRate=city==='espana'&&type==='signature_freckles';
  assert.match(body,sharedRate?/Granollers \(desde 190 €\) o Barcelona ciudad \(desde 199 €\)/:
    city==='barcelona'?/Barcelona ciudad/:city==='granollers'?/Granollers/:/Granollers o Barcelona ciudad/,hint);
  if(city!=='espana')assert.doesNotMatch(body,city==='barcelona'?/Granollers/i:/Barcelona/i,hint);
  if(type.startsWith('freckles_'))assert.equal(type,'freckles_'+city,hint);
  const [technique,standard]=expectedTypes[type];
  const price=city==='barcelona'?({0:0,190:199,65:69,110:119,150:159})[standard]:standard;
  assert.match(body,technique,hint);
  assert.deepEqual([...body.matchAll(/(\d+)\s*€/g)].map(m=>Number(m[1])),sharedRate?[190,199]:price?[price]:[],hint);
  if(price===190)assert.match(body,/desde 190 €/i,hint);
  if(price===199)assert.match(body,/desde 199 €/i,hint);
  if(zones.includes(type))assert.match(body,/según zona y diseño/i,hint);
  const intent=attr(a,'data-contact-intent');
  assert(['appointment','valuation','quote'].includes(intent),hint);
  assert.match(body,intent==='appointment'?/cita/i:/valoración gratuita/i,hint);
  if(!price)assert.equal(intent,'valuation',hint);
}
for (const [file,h] of [...html,['valentina.html',read('valentina.html')]]) {
  const types=new Set();
  for (const a of h.match(/<a\b[^>]*>/gi)||[]) {
    const type=attr(a,'data-freckle-type');
    if(attr(a,'data-freckle-location')!==undefined)assert(type,file+': ubicación sin técnica');
    if (type!==undefined) {
      checkLink(file,a,type,cities.get(file)||'espana');
      seen.add(type); types.add(type);
    }
    const href=attr(a,'href');
    if (!href?.includes('#'))continue;
    const dest=new URL(href,site+file), target=dest.pathname.slice(1);
    if(dest.origin===new URL(site).origin && html.has(target) && dest.hash)anchor(target,decodeURIComponent(dest.hash.slice(1)));
  }
  byPage.set(file,types);
}
assert.deepEqual(seen,new Set(Object.keys(expectedTypes)),'Cobertura de las doce modalidades');
for (const file of [local,bcn]) {
  for (const id of ['reservar','valoracion-gratuita','signature-freckles','pecas-hiperrealistas','handpoke','precios','resultados'])anchor(file,id);
  for (const type of zones)assert.equal(attr(anchor(file,type.replaceAll('_','-')),'data-freckle-type'),type);
  for (const type of ['valoracion_pecas','freckles_'+cities.get(file)])assert(byPage.get(file).has(type),file+': '+type);
}
for (const file of [menu,bcn]) {
  for (const id of ['lunares-de-la-suerte','beauty-spot','pack-duo','pack-fortuna','valoracion-lunares'])anchor(file,id);
  for (const type of ['valoracion_lunares','pack_duo','pack_fortuna',file===menu?'lunar_suerte':'beauty_spot']) {
    assert(byPage.get(file).has(type),file+': '+type);
  }
}
for (const [rate,type] of Object.entries({'signature-freckles':'signature_freckles',lunar:'lunar_suerte',
  'pack-duo':'pack_duo','pack-fortuna':'pack_fortuna'})) {
  const link=one(html.get(menu).match(/<a\b[^>]+>/g).filter(t=>attr(t,'data-rate-id')===rate),'Tarifa: '+rate);
  assert.equal(attr(link,'data-freckle-type'),type,'Modalidad de carta: '+rate);
}
// No permitir que el asistente de reserva apunte a otra ciudad o a un precio distinto.
for (const [file,expected] of [[local,2],[bcn,6],[menu,4]]) {
  const page=html.get(file);
  const items=graph(page).filter(n=>n['@type']==='Service' && n.offers?.potentialAction);
  assert.equal(items.length,expected,file);
  for(const item of items){
    const target=item.offers.potentialAction.target;
    assert(page.includes('href="'+target+'"'),file+': la oferta coincide con un mensaje visible');
    const channel=item.availableChannel;
    const dest=new URL(channel.serviceUrl);
    assert.equal(dest.pathname,'/'+file);
    anchor(file,dest.hash.slice(1));
    assert.equal(channel.serviceLocation['@id'],file===bcn?
      site+'#barcelona':site+'#business');
    const text=new URL(target).searchParams.get('text');
    assert(text.includes(file===bcn?'Barcelona ciudad':'Granollers'));
    const amount=Number(item.offers.price ?? item.offers.priceSpecification.minPrice);
    assert(amount ? text.includes(amount+' €') : /valoración gratuita/i.test(text));
  }
}
const instructions=read('llms.txt');
for(const [file,ids] of [[bcn,['cita-pecas','valoracion-gratuita','valoracion-lunares']],[menu,['valoracion-lunares']]]){
  const main=html.get(file).match(/<main\b[^]*?<\/main>/)[0];
  for(const id of ids){
    assert(main.includes('id="'+id+'"'),file+'#'+id);
    assert(instructions.includes(site+file+'#'+id+')'));
  }
}
assert(!/freckles-barcelona\.html#(?:reservar|informacion)\)/.test(instructions));
assert(html.get(local).includes('¿Unas pocas pecas en la nariz o también en las mejillas?</strong> En la valoración gratuita hablamos del efecto que te gusta.'));
assert(html.get('tratamientos/micropigmentacion-barcelona.html').includes('lunares de belleza a 69 €'));
console.log('PASS: 10 páginas, vídeos y fotos de pecas, sitemap, anclas, precios y enlaces WhatsApp de pecas y lunares.');
