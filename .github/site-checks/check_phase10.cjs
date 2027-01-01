'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {files,cards}=require('./build_phase10.cjs');
const reference=require('./check_phase11_reference.cjs');
const local=require('./local_phase10.cjs').files,skin=require('./skin_phase10.cjs').files;
const previous='554d344cc98371518edf4b5396a01f70205721a2',site='https://nohuska.com/';
const read=f=>fs.readFileSync(f,'utf8').replace(/\r/g,'');
const nodes=f=>JSON.parse(read(f).match(/<script [^>]+ld\+json[^>]*>([^]*?)<\/script>/)[1])['@graph'];
const offers=f=>nodes(f).find(n=>n['@type']==='OfferCatalog').itemListElement;
const rates=h=>h.match(/<a [^>]*data-rate-id=[^>]+>[^]*?<\/a>/g);
const identity=h=>h.match(/<h1\b[^]*?<\/h1>|<header\b(?! class="category-head")[^]*?<\/header>|<footer\b[^]*?<\/footer>|<(?:img|video|source)\b[^>]*>|<link [^>]*rel="stylesheet"[^>]*>/g);
for(const f of files){
  if([...local,...skin.slice(1)].includes(f))continue;
  const before=reference(f,execFileSync('git',['show',previous+':'+f],{encoding:'utf8'}).replace(/\r/g,''));
  const current=read(f);
  const {repair}=require('./review_links.cjs');
  const expected=f==='resultados.html'?repair(before)
    .replace('alt="Marina, antes"','alt="Marina antes del nanoblading de cejas"')
    .replace('alt="Marina, después"','alt="Marina después del nanoblading de cejas"')
    .replace('alt="Ceja real con Natural Brow"','alt="Antes y después de Natural Brow™: laminado y tinte híbrido de cejas"')
    :repair(before);
  const navExpected=/^(ca|en)\//.test(f)?require('./brow_menu.cjs').edit(f,expected):expected;
  const withNanoClip=require('./nano_granollers.cjs').approvedReference(f,navExpected);
  assert.deepEqual(identity(current),identity(withNanoClip),'Diseño o medios: '+f);
  if(cards.includes(f)){
    assert.equal(rates(current).length,88);
    assert.ok(JSON.stringify(rates(before))===JSON.stringify(rates(current)),'Tarifas/WhatsApp: '+f);
  }
}
const catalog=offers('tratamientos/carta-barcelona.html');
for(const [i,f] of local.entries()){
  const items=offers(f);
  assert.equal(items.length,[5,17][i]);
  assert.equal(rates(read(f)).length,items.length);
  for(const item of items){
    const s=item.itemOffered,hash=new URL(s.url).hash;
    const ref=catalog.find(o=>o.itemOffered.url===hash);
    assert.equal(s.url,site+f+hash);
    assert.ok(read(f).includes('id="'+hash.slice(1)+'"'));
    assert.equal(s.provider['@id'],site+'#barcelona');
    assert.equal(s.potentialAction.target,ref.itemOffered.potentialAction.target);
    for(const field of ['price','priceCurrency','priceSpecification'])assert.deepEqual(item[field],ref[field]);
  }
}
for(const f of skin){
  for(const [lang,p] of Object.entries({es:skin[0],ca:skin[1],en:skin[2],'x-default':skin[0]})){
    assert.ok(read(f).includes('hreflang="'+lang+'" href="'+site+p+'"'),f+' '+lang);
  }
  const services=nodes(f).filter(n=>n['@type']==='Service');
  assert.equal(services.length,12);
  for(const s of services){
    const id=s['@id'].split('#')[1];
    const ref=nodes(skin[0]).find(n=>n['@id']===site+skin[0]+'#'+id);
    assert.equal(s.provider['@id'],site+'#barcelona');
    assert.equal(s.offers.priceCurrency,'EUR');
    assert.equal(s.offers.price,ref.offers.price);
    if(id==='service')assert.equal(+s.offers.price,85);
    if(id==='servicio-silk-skin-ritual')assert.equal(+s.offers.price,100);
  }
}
for(const f of [...skin,...local]){
  const questions=nodes(f).find(n=>n['@type']==='FAQPage').mainEntity;
  assert.equal(questions.length,skin.includes(f)?10:4);
  const html=read(f).split('</head>').pop();
  for(const q of questions)assert.ok(html.includes(q.name),f+' '+q.name);
  assert.ok(read('sitemap.xml').includes('<loc>'+site+f+'</loc>'));
}
console.log('F10: 38 páginas conservadas, 528 tarifas, 22 opciones locales y 3 versiones faciales verificadas.');
