'use strict';
// Independent prices and site invariants, not the renderer's own expected output.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),origin='https://nohuska.com';
const git=(...args)=>require('node:child_process').execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:8000000}).replace(/\r/g,'');
const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r/g,'');
const old=f=>require('./review_links.cjs').repair(git('show','da25414c069461892d0c475f1f12c4f8ab509705:'+f));
const plain=t=>t.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const pages=git('ls-files','*.html').trim().split('\n');
const staticTags=html=>html.match(/<(?:img|source|video|link [^>]+stylesheet)[^>]*>/g)?.map(t=>t.replace(/alt="[^"]*"/g,''));
let offerCount=0,questions=0,contacts=0;
for(const c of ['granollers','barcelona']){
 const b=c==='barcelona',file='tratamientos/micropigmentacion-cejas-'+c+'.html',id=origin+(b?'/#barcelona':'/#business');
 const prior=old(file),h=read(file),hd=s=>s.match(/<(?:title|h1)>.+?<\/(?:title|h1)>/g);
 const headings=hd(prior);
 if(!b)headings[0]='<title>Microblading y nanoblading en Granollers | Nohuska</title>';
 else headings[0]='<title>Microblading 279 € y nanoblading 319 € en Barcelona | Nohuska</title>';
 assert.deepEqual(hd(h),headings);assert.equal(hd(h).length,2);
 assert.deepEqual(staticTags(h),staticTags(prior));
 for(const [,anchor] of prior.matchAll(/\sid="([^"]+)"/g))assert(h.includes('id="'+anchor+'"'),anchor);
 const nodes=[...h.matchAll(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)].flatMap(x=>JSON.parse(x[1])['@graph']);
 const entity=nodes.find(x=>x['@id']===id);
 assert.equal(entity.address.addressLocality,b?'Barcelona':'Granollers');
 assert.equal(entity.address.streetAddress,b?'Carrer de Provença, 238':'Avinguda Sant Esteve, 40');
 const amounts=b?[279,319,289,339,375,80,177,0]:[257,277,287,327,350,50,177,0];
 const anchors=['microblading','nanoblading','powder-brows','tecnica-mixta','correccion','repaso-nohuska','retoque-anual-cejas',b?'valoracion':'valoracion-gratuita'];
 const catalog=nodes.find(x=>x.hasOfferCatalog?.['@type']==='OfferCatalog'&&x['@type']==='Service').hasOfferCatalog.itemListElement;
 assert.equal(catalog.length,4);
 for(const [i,key] of anchors.entries()){
  const anchor=b&&i>=2&&i<=6?'bcn-'+key:key;
  const url=origin+'/'+file+'#'+anchor,s=nodes.find(x=>x['@type']==='Service'&&x.url===url);
  assert(s&&h.includes('id="'+anchor+'"'),url);
  const a=s.offers,price=i===4?a.priceSpecification:a;
  assert.equal(+(i===4?price.minPrice:price.price),amounts[i],key);
  assert.equal(price.priceCurrency,'EUR');
  if(i===4)assert(!Object.hasOwn(a,'price'));
  assert.equal(s.provider['@id'],id);assert.equal(a.seller['@id'],id);
  assert.equal(a.itemOffered['@id'],s['@id']);
  assert.equal(catalog.some(x=>x['@id']===a['@id']),i<4);
  if(i<4)assert(plain(h.split('<main').pop()).includes((amounts[i]+amounts[5])+' €'),key);
  for(const action of [s.potentialAction].flat()){
    const u=new URL(action.target),msg=u.searchParams.get('text');
    assert.equal(u.origin+u.pathname,'https://wa.me/34624011715');
    assert(msg.includes(c.toUpperCase())&&msg.includes(b?'Barcelona':'Granollers'),msg);
    if(i!==7)assert(msg.includes(amounts[i]+' €'),key);
    assert(!/undefined|NaN|�/.test(msg));contacts++;
  }
  offerCount++;
 }
 const details=[...h.matchAll(/<details[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g)].map(([,q,a])=>[plain(q),plain(a)]);
 assert.deepEqual(details,nodes.find(x=>x['@type']==='FAQPage').mainEntity.map(x=>[x.name,x.acceptedAnswer.text]));
 for(const [,label] of prior.matchAll(/<summary[^>]*>([^]*?)<\/summary>/g))assert(details.some(([q])=>q===plain(label)),label);
 questions+=details.length;
 for(const [,url] of h.matchAll(/<a [^>]*href="(https:\/\/wa.me[^"]+)"/g)){
  const msg=new URL(url).searchParams.get('text');assert(msg.includes(c.toUpperCase())&&!msg.includes(b?'GRANOLLERS':'BARCELONA'),msg);
 }
}
const gaze=require('./diamond_gaze.cjs');
function browExpected(f,html){
 const brow=require('./brow_local.cjs');
 const i=brow.pages.indexOf(f);
 if(i<0||i>2)return html;
 const candidate=brow.edit(i,html);
 const script=/<script type="application\/ld\+json">([^]*?)<\/script>/;
 const nodes=s=>JSON.parse(s.match(script)[1])['@graph'];
 const services=s=>nodes(s).filter(n=>n['@type']==='Service');
 const commercial=s=>services(s).map(x=>[x['@id'],x.name,x.offers.price,x.offers.priceCurrency,x.offers.url,x.potentialAction]);
 assert.deepEqual(commercial(candidate),commercial(html));
 const fixed=s=>s.split('<body')[1].replace(script,'').replace(/(<details[^>]*><summary[^>]*>.*?<\/summary><p>).*?<\/p><\/details>/gs,'$1</p></details>');
 assert.equal(fixed(candidate),fixed(html));
 const rate=n=>services(candidate).find(x=>Number(x.offers.price)===n);
 assert.match(rate(55).description,/integral|Complete brow treatment/);
 assert.notDeepEqual(rate(45).image,rate(55).image);
 const faqs=nodes(candidate).find(x=>x['@type']==='FAQPage').mainEntity;
 const question=faqs[i===0?0:1];
 assert.match(question.acceptedAnswer.text,/Natural Brow™/);
 for(const price of [45,55,10])assert(question.acceptedAnswer.text.includes(i===2?'€'+price:price+' €'));
 assert(plain(candidate).includes(question.acceptedAnswer.text));
 return candidate;
}
const localize=(f,h)=>require('./geo_bcn_2027.cjs').edit(f,require('./elite_2027.cjs').edit(f,require('./dominio_2027.cjs').localize(f,h)));
const expectedLashes=f=>require('./omega.cjs').edit(f,localize(f,require('./phase11_brows.cjs').update(f,gaze.files.includes(f)?gaze.format(f,old(f)):old(f))));
for(const f of pages){
 const h=read(f);
 assert(!/257\s*€.{0,8}(?:en|a)\s*Barcelona|([0-9]+)\s*€\s*\[CIUDAD\]/i.test(h),f);
 if(f==='tratamientos/nohuska-natural-brow-granollers.html'){
  const baseline=browExpected(f,localize(f,gaze.format(f,require('./granollers_mirada.cjs').laminado(old(f)))));
  assert.equal(h,require('./mirada_directa.cjs').edit(f,baseline),f);
 }else if(/\/(?:eyelash-extensions-|extensions-pestanyes-|laminat-celles-|brow-lamination-)/.test(f)){
  // F10: solo un enlace a precios en la franja de idiomas y sus referencias de sede.
  const city=f.includes('barcelona')?'Barcelona':'Granollers',ca=f.startsWith('ca/');
  const card=(ca?'/ca/tractaments-preus-':'/en/treatments-prices-')+city.toLowerCase()+'.html';
  const url=card+(f.includes('extensions')?'#pestanas':'#cejas');
  const anchor=' · <a href="'+url+'">'+(ca?'Tractaments i preus a ':'Treatments and prices in ')+city+'</a>';
  assert.equal(h.split(anchor).length,2,f);
  const script=/<script type="application\/ld\+json">([^]*?)<\/script>/;
  const baseline=browExpected(f,require('./brow_menu.cjs').edit(f,expectedLashes(f)));
  const expected=JSON.parse(baseline.match(script)[1]);
  const branch=expected['@graph'].find(n=>n.address?.addressLocality===city);
  branch.hasOfferCatalog={'@id':origin+card+'#catalogo'};
  const page=expected['@graph'].find(n=>n['@type']==='WebPage');
  page.relatedLink=[].concat(page.relatedLink||[],origin+url);
  const withCard=baseline.replace(script,()=>'<script type="application/ld+json">'+JSON.stringify(expected)+'</script>');
  const localized=require('./lash_local.cjs').edit(f,withCard);
  assert.equal(h.replace(anchor,'').replace(script,''),localized.replace(script,''),f);
  assert.deepEqual(JSON.parse(h.match(script)[1]),JSON.parse(localized.match(script)[1]),f);
 }else if(/\/(?:laminado-cejas-barcelona|extensiones-pestanas-)/.test(f)){
  const baseline=require('./lash_local.cjs').edit(f,expectedLashes(f));
  assert.equal(h,require('./mirada_directa.cjs').edit(f,baseline),f);
 }
}
console.log('PASS: PMU ES & retained URLs, prices, FAQ, media and previous language pages.',{questions,offerCount,contacts});
