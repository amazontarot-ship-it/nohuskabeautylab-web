'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
const read = f => fs.readFileSync(f, 'utf8').replace(/\r/g,'');
const origin = 'https://nohuska.com';
const pages = [
  "tratamientos/lifting-pestanas-granollers.html",
  "tratamientos/extensiones-pestanas-granollers.html",
  "tratamientos/pestanas-granollers.html",
  "tratamientos/micropigmentacion-cejas-granollers.html",
  "tratamientos/nohuska-natural-brow-granollers.html",
  "tratamientos/cejas-granollers.html",
  "tratamientos/pestanas-valles-oriental.html",
  "guias/lifting-o-extensiones-pestanas.html",
  "tratamientos/cejas-valles-oriental.html",
  "index.html"
];
const plain = s => s.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const attr = (s,k) => s.match(new RegExp(' '+k+'="([^"]*)"'))?.[1];
const ld = /<script [^>]*type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g;
const html = pages.map(read);
const graphs = html.map(h => [...h.matchAll(ld)].flatMap(x => JSON.parse(x[1])['@graph'] || [JSON.parse(x[1])]));
const base = '3987d40f689aa74fb2f8756788662b25ef076ee9';
const identity = h => h.match(/<title>[^]*?<\/title>|<h1\b[^]*?<\/h1>|<header\b[^]*?<\/header>|<(?:img|source|video)\b[^>]*>|<link [^>]*rel="(?:stylesheet|canonical)"[^>]*>/g);
let questions = 0;
pages.forEach((f,i)=>{
  const before = execFileSync('git',['show',base+':'+f],{encoding:'utf8'}).replace(/\r/g,'');
  const mixed=['guias/lifting-o-extensiones-pestanas.html','tratamientos/pestanas-valles-oriental.html'].includes(f);
  const expected=mixed?require('./review_links.cjs').repairLashBooking(f,before):before;
  const protectedTags=identity(f==='index.html'?require('./review_links.cjs').repair(expected):expected);
  if(f==='tratamientos/cejas-granollers.html'){
    assert.equal(protectedTags[0],'<title>Diseño de cejas en Granollers | Depilación y laminado · Nohuska</title>');
    protectedTags[0]='<title>Diseño y depilación de cejas en Granollers | Nohuska</title>';
  }
  if(f==='tratamientos/pestanas-granollers.html'){
    assert.equal(protectedTags[0],'<title>Pestañas en Granollers | Lifting y extensiones · Nohuska</title>');
    protectedTags[0]='<title>Pestañas en Granollers | Tinte, lifting y extensiones · Nohuska</title>';
  }
  if(f==='tratamientos/micropigmentacion-cejas-granollers.html'){
    assert.equal(protectedTags[0],'<title>Microblading en Granollers | Nanoblading manual · Nohuska</title>');
    protectedTags[0]='<title>Microblading y nanoblading en Granollers | Nohuska</title>';
  }
  if(f==='tratamientos/pestanas-valles-oriental.html'){
    assert.equal(protectedTags[0],'<title>Pestañas en el Vallès Oriental | Cita en Granollers · Nohuska</title>');
    protectedTags[0]='<title>Lifting y extensiones de pestañas en el Vallès Oriental | Nohuska</title>';
  }
  assert.deepEqual(identity(html[i]),protectedTags,f);
  if(mixed){
    const buttons=html[i].match(/<a [^>]+>Reservar<\/a>/g);
    assert.equal(buttons.length,2);
    for(const tag of buttons){
      for(const field of f.startsWith('guias/')?['href','data-href-barcelona','data-href-granollers']:['href']){
        const u=new URL(attr(tag,field));
        assert.equal(u.origin+u.pathname,'https://wa.me/34624011715');
        const city=field==='data-href-barcelona'?'Barcelona':field==='data-href-granollers'||!f.startsWith('guias/')?'Granollers':'';
        const body=u.searchParams.get('text');
        assert.ok(body.startsWith('Hola, Nohuska. Me gustaría pedir cita para mis pestañas'+(city?' en '+city:'')+'. ¿Qué disponibilidad tenéis?\n\nReferencia: WEB-PESTANAS-'+(city.toUpperCase()||'SIN-ESPECIFICAR')+'-'));
        assert.doesNotMatch(body,/volumen|primera puesta|extensiones|€|lifting/i);
      }
    }
  }
  if (i===4) {
    const fixed = h => h.replace(ld,'').replace(/<details>[^]*?<\/details>/,'');
    const updated=require('./dominio_2027.cjs').localize(f,require('./review_links.cjs').repair(before));
    assert.equal(fixed(html[i]),fixed(updated),'Laminado: FAQ locales y destino de lectura de opiniones');
  }
  if (i===1 || i===9) return;
  const faq = graphs[i].find(x=>x['@type']==='FAQPage').mainEntity;
  const rows = [...html[i].matchAll(/<details[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g)];
  assert.deepEqual(rows.map(r=>[plain(r[1]),plain(r[2])]),faq.map(q=>[plain(q.name),plain(q.acceptedAnswer.text)]),f);
  questions += rows.length;
});
for (const i of [0,4]) {
  const local = graphs[i].find(x=>x['@id']===origin+'/#business');
  assert.equal(local.telephone,'+34624011715');
  assert.equal(local.address.postalCode,'08402');
  assert.equal(local.address.addressLocality,'Granollers');
  const offers=graphs[i].filter(x=>x['@type']==='Service').flatMap(x=>x.offers);
  assert.deepEqual(offers.map(x=>Number(x.price)).sort(),[45,55]);
  assert.ok(offers.every(x=>x.priceCurrency==='EUR'));
}
const list = graphs[2].find(x=>x['@type']==='WebPage').mentions.find(x=>x['@type']==='ItemList');
assert.equal(list.numberOfItems,7);
assert.equal(list.itemListElement.length,7);
list.itemListElement.forEach((item,i)=>{
  const amount = [10,45,55,85,55,35,15][i]+' €';
  assert.equal(item.position,i+1);
  assert.ok(item.name.endsWith('· '+amount));
  const wa = new URL(item.potentialAction.target);
  assert.equal(wa.origin+wa.pathname,'https://wa.me/34624011715');
  const message = wa.searchParams.get('text');
  assert.ok(message.includes(amount) && message.includes('Granollers') && !message.includes('Barcelona'));
});
assert.ok(list.itemListElement[6].url.endsWith('#retirada'));
for (const [prefix,price] of [['Microblading',257],['Nanoblading',277],['Repaso de cejas',50]]) {
  assert.equal(Number(graphs[3].find(x=>x.name?.startsWith(prefix)&&x.offers).offers.price),price);
}
const cta = html[3].match(/<a [^>]*data-cta-position="pmu-microblading-orientacion"[^>]*>/)[0];
assert.equal(attr(cta,'data-contact-intent'),'valuation');
assert.match(new URL(attr(cta,'href')).searchParams.get('text'),/Granollers.*microblading.*257 €.*valoración.*gratuita/);
function target(url) {
  const u = new URL(url,origin);
  assert.equal(u.origin,origin);
  const h = read(u.pathname.slice(1));
  if (u.hash) assert.ok(h.includes('id="'+u.hash.slice(1)+'"'),url);
}
const prices = [...html[7].matchAll(/<a ([^>]+)>(\d+) € en (Granollers|Barcelona)<\/a>/g)];
assert.deepEqual(prices.map(m=>Number(m[2])),[45,49,55,59,55,65,85,105,45,49,55,59]);
for (const m of prices) {
  const city = m[3].toLowerCase();
  assert.equal(attr(m[0],'data-cambio-sede'),city);
  const href = attr(m[0],'href');
  assert.ok(href.includes('-'+city+'.html'));
  target(href);
}
const refs = read('llms.txt').split('\n').filter(l=>l.includes('[Barcelona](')&&/\.html#(laminado-sin-tinte|natural-brow-con-tinte|microblading|nanoblading|lifting-sin-tinte|lifting-con-tinte|primera-puesta|relleno)\)/.test(l));
assert.equal(refs.length,8);
for (const line of refs) {
  const urls = [...line.matchAll(/\((https:\/\/nohuska\.com\/tratamientos\/[^)]+)\)/g)].map(m=>m[1]);
  const primary=urls.filter(u=>!u.includes('/guia-tratamientos-nohuska.html#'));
  assert.equal(primary.length,3);
  assert.equal(primary[2],origin+'/tratamientos/carta-barcelona.html#tarifa-'+new URL(urls[0]).hash.slice(1));
  assert.ok(urls[0].includes('-granollers.html#') && urls[1].includes('-barcelona.html#'));
  assert.equal(new URL(urls[0]).hash,new URL(urls[1]).hash);
  urls.forEach(target);
}
console.log('Granollers: identidad de 10 páginas, '+questions+' FAQ, 7 tarifas, 12 enlaces de la guía y 8 pares en llms.txt OK');
