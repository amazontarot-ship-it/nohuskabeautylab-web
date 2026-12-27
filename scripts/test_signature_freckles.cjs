'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const s=require('./signature_freckles.cjs');
const bcn=require('./barcelona.cjs');
const root=path.resolve(__dirname,'..');
const base='https://nohuska.com/';
const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r/g,'');
const before=f=>require('./catalogue_history.cjs').before(f,'signature_freckles');
const graph=h=>[...h.matchAll(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)]
  .flatMap(m=>{const obj=JSON.parse(m[1]);return obj['@graph']||[obj]});
const keep=h=>h.match(/<(header|footer|nav|h1|style|select|button)\b[^>]*>[^]*?<\/\1>|<(?:link|video|source|input|script src)\b[^>]*>|<a [^>]*href="(?:tel:|https:\/\/wa.me\/)[^"]*"[^>]*>[^]*?<\/a>|"(?:latitude|longitude|streetAddress|postalCode)":[^,}]+/g);
const prices=h=>h.replace(/<script\b[^>]*>[^]*?<\/script>/g,'').match(/(?:[Dd]esde )?[\d.,]+ €|Gratis/g);
// Mantener las tarifas visibles de Granollers y distinguir las menciones de Barcelona
// en páginas compartidas. Estas expectativas no se calculan con el generador de la web.
const revisedPrices=new Map([
  ['tratamientos/freckles-barcelona.html',[...Array(4).fill('desde 199 €'),'69 €','119 €','159 €','199 €','Desde 199 €']],
  ['pecas/como-tener-pecas-naturales.html',['desde 190 €','desde 199 €']],
  ['pecas/index.html',['190 €','desde 199 €','69 €','65 €']],
  ['tratamientos/freckles-valles-oriental.html',['desde 190 €','190 €','199 €']],
  ['tratamientos/freckles-espana.html',['Desde 190 €','desde 199 €']]
]);
let controls=0,images=0;
for(const file of s.pages){
  const orig=before(file),h=read(file),url=base+file;
  assert.equal(bcn.format(file,require('./capilar_local.cjs').format(file,s.format(file,orig))),h,file);
  assert.equal(bcn.format(file,s.format(file,h)),h,'Repetición '+file);
  const expected=file.endsWith('/micropigmentacion-pecas-granollers.html')?'<style media="(max-width:820px)">main .page-hero .hero-video > img{width:min(100%,736px,62svh * 736 / 981);aspect-ratio:auto 736/981}</style>':
    /^(?:pecas\/|guias\/|tratamientos\/freckles-)/.test(file)?'<style media="(max-width:820px)">main .page-hero .hero-video > video{width:min(100%,540px,62svh * 540 / 946);aspect-ratio:auto 540/946}</style>':'';
  if(expected)assert.equal(h.split(expected).length,2,'Reserva de espacio móvil: '+file);
  assert.deepEqual(keep(h.replace(expected,'')),keep(bcn.format(file,orig)),file);
  assert.deepEqual(prices(h),revisedPrices.get(file)??prices(orig),file);
  assert(!/fantasma dorada|contraste avellana|canela cálida|(?:nº|número) 1 de Barcelona/i.test(h));
  const sources=d=>(d.match(/<img\b[^>]*>/g)||[]).map(t=>t.replace(/ (?:alt|width|height)="[^"]*"/g,''));
  assert.deepEqual(sources(h),sources(orig),file);
  const nodes=graph(h),page=nodes.find(n=>['WebPage','CollectionPage'].includes(n['@type']));
  assert.equal(page.dateModified,file.endsWith('-barcelona.html')?'2026-12-27':
    file.endsWith('/micropigmentacion-granollers.html')?'2026-12-21':'2026-12-20');
  assert.equal(page.url,url);
  if(file!=='resultados.html'){
    const image=page.primaryImageOfPage.contentUrl;
    assert(h.includes('content="'+image+'" property="og:image"'));
    assert(h.includes('src="'+new URL(image).pathname+'"')||h.includes('poster="'+new URL(image).pathname+'"'));
    images++;
  }
  for(const n of nodes.filter(n=>n['@type']==='Service'&&n.offers?.potentialAction)){
    const a=n.potentialAction;
    assert.deepEqual(a,n.offers.potentialAction);
    const id=new URL(a.url).hash.slice(1);
    const tag=' id="'+id+'"';
    assert.equal(h.split(tag).length,2,file+tag);
    const start=h.lastIndexOf('<',h.indexOf(tag));
    const scope=h.slice(start).split(id==='beauty-spot'&&file.endsWith('/micropigmentacion-granollers.html')?
      '</section>':'</a>')[0];
    assert(scope.includes('href="'+a.target+'"'),file+tag);
    assert(scope.includes('data-freckle-location="'+(file.endsWith('-barcelona.html')?'barcelona':'granollers')+'"'));
    assert(scope.includes('data-contact-intent="'+(id.startsWith('valoracion')?'valuation':'appointment')+'"'));
    controls++;
  }
}
assert.equal(controls,12);
assert.equal(images,8);
const capilar=require('./capilar_local.cjs');
assert.equal(require('./men360.cjs').llms(capilar.llms(s.llms(before('llms.txt')))),read('llms.txt'));
assert.equal(bcn.llms(s.llms(read('llms.txt'))),read('llms.txt'));
assert.equal(require('./men360.cjs').sitemap(capilar.sitemap(s.sitemap(before('sitemap.xml')))),read('sitemap.xml'));

// Un mismo caso se puede consultar desde ambas ciudades. El lugar del servicio
// no es la ubicación de la fotografía ni la dirección de la sede de Granollers.
const barcelona='tratamientos/freckles-barcelona.html';
const granollers='tratamientos/micropigmentacion-pecas-granollers.html';
const hub='pecas/index.html';
const place=base+'#barcelona';
const studios=[place,base+'#business'];
const services=[barcelona,granollers].map(f=>base+f+'#service');
let cases=0;
function inspect(n){
  if(!n||typeof n!=='object')return;
  assert(!n['@id']?.endsWith('#estudio-barcelona'));
  if(n['@id']===place){
    assert(!n.geo&&!n.identifier&&!n.review&&!n.aggregateRating);
    if(n.address)assert.equal(n.address.streetAddress,'Carrer de Provença, 238, bajos 2');
  }
  if(n['@type']==='ImageObject'&&n.contentUrl?.endsWith('caso-micropigmentacion-pecas-nohuska-20261021.jpg')){
    assert.equal(n.about['@id'],base+hub+'#service');
    assert.deepEqual(n.mentions.map(o=>o['@id']),services);
    assert(!n.locationCreated&&!n.contentLocation);
    cases++;
  }
  Object.values(n).forEach(inspect);
}
for(const f of s.pages)inspect(graph(read(f)));
assert.equal(cases,4);
const cityGraph=graph(read(barcelona));
assert.equal(cityGraph.find(n=>n['@id']===place).url,base+'barcelona.html');
assert.equal(cityGraph.find(n=>n['@type']==='WebPage').contentLocation['@id'],place);
assert.match(read(barcelona),/la valoración presencial como el diseño y la sesión de Signature Freckles se hacen en Barcelona ciudad/);
assert(read('resultados.html').split('id="resultado-10"')[1].split('</figure>')[0].includes('href="/'+hub+'#estudios-pecas"'));
const choice=read(hub).split('id="estudios-pecas"')[1].split('</div>')[0];
for(const file of [hub,'pecas/como-tener-pecas-naturales.html']){
  const service=graph(read(file)).find(n=>n['@id']===base+file+'#service');
  assert.deepEqual(service.availableChannel.map(c=>c.serviceLocation['@id']),studios);
  for(const [i,f] of [barcelona,granollers].entries()){
    assert.equal(service.availableChannel[i].serviceUrl,base+f+'#valoracion');
    assert(choice.includes('href="/'+f+'#valoracion-gratuita"'));
  }
}
console.log('PASS: '+s.pages.size+' páginas, '+images+' imágenes principales y '+controls+' acciones de servicio verificadas.');
