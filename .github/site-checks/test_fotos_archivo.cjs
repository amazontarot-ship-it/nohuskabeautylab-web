'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {photos}=require('./fotos_adaptativas.cjs');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
let count=0;
for(const p of photos){
  const tags=read(p.page).match(/<img\b[^>]*>/g).filter(tag=>tag.includes(p.original+' '));
  assert.equal(tags.length,1,p.page+' '+p.name);
  const tag=tags[0];
  const attr=name=>tag.match(new RegExp(' '+name+'="([^"]*)"'))?.[1];
  assert(attr('alt')&&attr('sizes'));
  assert.equal(Number(attr('width')),p.width);
  assert.equal(Number(attr('height')),p.height);
  assert.equal(attr('src'),p.source(p.widths[1]));
  assert(fs.statSync(path.join(root,attr('src'))).size<=450000);
  const candidates=attr('srcset').split(', ');
  assert.equal(candidates.at(-1),p.original+' '+p.width+'w');
  for(const entry of candidates){
    const [file,size]=entry.split(' ');
    const bytes=fs.readFileSync(path.join(root,file));
    assert.equal(bytes.toString('ascii',8,16),'WEBPVP8L',file+' debe ser WebP sin pérdida');
    assert.equal(bytes[20],0x2f);
    const bits=bytes.readUInt32LE(21);
    const w=1+(bits&16383),h=1+((bits>>>14)&16383);
    assert.equal(size,w+'w');
    assert.equal(h,Math.round(p.height*w/p.width));
    if(file!==p.original)count++;
  }
}
for(const slug of ['henna-lips-granollers','ritual-nohuska-masaje-granollers']){
  const file='tratamientos/'+slug+'.html',html=read(file);
  const graph=[...html.matchAll(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)]
    .flatMap(m=>JSON.parse(m[1])['@graph']);
  const page=graph.find(n=>n['@type']==='WebPage');
  const brand=graph.find(n=>n['@id']==='https://nohuska.com/#business');
  const crumbs=graph.find(n=>n['@type']==='BreadcrumbList');
  assert.equal(page.url,'https://nohuska.com/'+file);
  assert.equal(page.name,html.match(/<title>([^<]+)<\/title>/)[1]);
  assert.match(page.name,/no disponible/i);
  assert.equal(page.breadcrumb['@id'],crumbs['@id']);
  assert.equal(page.publisher['@id'],brand['@id']);
  assert.equal(brand.address.addressLocality,'Granollers');
  assert(!/"(?:Service|Offer|OfferCatalog|ReserveAction|BuyAction|offers|price)"/.test(JSON.stringify(graph)),file);
}
console.log('PASS: '+count+' variantes sin pérdida, 4 originales y 2 fichas sin oferta comercial.');
