'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const profile=require('./capilar_local.cjs');
const bcn=require('./barcelona.cjs');
const root=path.resolve(__dirname,'..'), home='https://nohuska.com/';
const ref='29dcd7882e3bc1b98f5bf0039dec42aeaf9f73ce';
const old=f=>execFileSync('git',['show',ref+':'+f],{cwd:root,encoding:'utf8'}).replace(/\r/g,'');
const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r/g,'');
const protectedParts=h=>h.match(/<(header|footer|nav|h1|style|select|button)\b[^>]*>[^]*?<\/\1>|<(?:section|img|link|video|source|input|script src)\b[^>]*>|<a [^>]+href="(?:tel:|https:\/\/wa.me\/)[^"]*"[^>]*>[^]*?<\/a>/g);
const [b,g]=profile.pages;
const sitemap=read('sitemap.xml');
for(const [f,fn] of [['llms.txt',profile.llms],['sitemap.xml',profile.sitemap]]){
 const men360=require('./men360.cjs');
 assert.equal((f==='llms.txt'?men360.llms:men360.sitemap)(fn(require('./catalogue_history.cjs').before(f,'capilar_local'))),read(f));
 assert.equal((f==='llms.txt'?bcn.llms:bcn.sitemap)(fn(read(f))),read(f));
}
const files=Array.from(profile.pages);
for(const f of files){
 const h=read(f),before=old(f);
 assert.equal(bcn.format(f,profile.format(f,before)),h,f);
 assert.equal(bcn.format(f,profile.format(f,h)),h,'Repetición: '+f);
 const originalControls=(f===b?h.replace(bcn.format(f,require('./scalp_profile.cjs').densityPrice()),''):h)
   .replace(/<a data-cta-position="directo-densidad-(?:barcelona|guia)"[^>]*>[^<]+<\/a>/,'');
 assert.deepEqual(protectedParts(originalControls),protectedParts(bcn.format(f,before)),'Controles: '+f);
 const graph=[...h.matchAll(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)].flatMap(m=>JSON.parse(m[1])['@graph']||[]);
 const page=graph.find(n=>n['@type']==='WebPage');
 assert.equal(page.dateModified,f===b?'2026-12-27':f===files[2]?'2026-12-21':'2026-12-20');
 assert(sitemap.includes('<loc>'+home+f+'</loc><lastmod>'+page.dateModified+'</lastmod>'));
 const gallery=[...h.matchAll(/"@type":"ImageObject".*?"contentUrl":"([^"]*\/capilar-[^"]+\.jpg)"/g)];
 assert(gallery.length);
 function visit(n){
  if(!n||typeof n!=='object')return;
  assert(!n['@id']?.endsWith('#estudio-barcelona'),f+': referencia de ubicación anterior');
  if(n['@id']===home+'#barcelona'){
   assert(!n.geo&&!n.identifier&&!n.review&&!n.aggregateRating);
   if(n.address)assert.equal(n.address.streetAddress,'Carrer de Provença, 238, bajos 2');
  }
  if(n['@type']==='ImageObject'&&n.contentUrl?.includes('/capilar-')){
   assert(n.height&&n.width&&!n.contentLocation);
   assert(n.about[0]['@id'].startsWith(home+b+'#')&&n.about[1]['@id'].startsWith(home+g+'#'));
   if(f===g)assert(h.includes('src="'+new URL(n.contentUrl).pathname+'"'));
  }
  for(const entry of Object.values(n))visit(entry);
 }
 visit(graph);
 const city=f===b||f===g;
 if(city){
  const first=graph.find(x=>x['@id']===home+f+'#service');
  assert.deepEqual(first.provider.map(p=>p['@id']),[home+(f===b?'#barcelona':'#business'),home+'#valentina']);
  if(f===b)assert.equal(first.availableChannel.serviceLocation['@id'],home+'#barcelona');
  assert.equal(first.hasOfferCatalog.itemListElement.length,10);
  assert.deepEqual(first.hasOfferCatalog.itemListElement.map(o=>Number(o.price||o.priceSpecification.minPrice)),
   f===b?[540,720,590,1290,790,275,325,425,525,650]:[450,650,550,1200,750,250,297,397,497,597]);
  assert(h.includes('href="'+page.potentialAction.target+'"'));
  const dest=new URL(page.potentialAction.target);
  assert.equal(dest.origin+dest.pathname,'https://wa.me/34624011715');
  assert(dest.searchParams.get('text').includes(f===b?'Barcelona ciudad':'Granollers'));
  assert(read('llms.txt').includes(home+f+'#valoracion-capilar)'));
 }else{
  const anchor=f.includes('mujer-densidad')?'valoracion-densidad-femenina':'valoracion-capilar';
  assert(h.includes('href="/'+b+'#'+anchor+'"'));
  assert(h.includes('/'+g+'#valoracion-capilar'));
 }
}
const block=sitemap.split('<loc>'+home+g+'</loc>')[1].split('</url>')[0];
const images=new Set([...block.matchAll(/<image:loc>(.*?)<\/image:loc>/g)].map(t=>t[1]));
assert.equal(images.size,4);
for(const url of images)assert(read(g).includes('src="'+new URL(url).pathname+'"'));
// The commercial page, guides and result gallery must describe the same service.
const nodes=file=>[...read(file).matchAll(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)]
  .flatMap(m=>JSON.parse(m[1])['@graph']||[]);
const pageOf=file=>nodes(file).find(n=>n['@type']==='WebPage');
const service=home+b+'#densidad-femenina';
const female=nodes(b).find(n=>n['@id']===service);
const cta=home+b+'#valoracion-densidad-femenina';
assert.equal(female.availableChannel.serviceUrl,cta);
assert(pageOf(b).significantLink.includes(cta));
assert(female.description.includes('desde 790 €'));
const snippet=pageOf(b).description;
assert(snippet.includes('Micropigmentación capilar femenina en Barcelona (Eixample) desde 790 €')&&snippet.includes('540 € en total (3 sesiones)'));
for(const name of ['name="description"','property="og:description"','name="twitter:description"'])
  assert(read(b).includes('<meta content="'+snippet+'" '+name));
const body=read(b).split('<main').pop().split('</main>')[0];
const intro=body.split('id="densidad-femenina"')[1].split('</section>')[0];
assert(intro.includes('desde 790 €')&&intro.includes('/'+files[2]));
const priceLink=body.match(/<a data-smp-rate="4"[^>]+>Desde 790 €<\/a>/g);
assert.equal(priceLink.length,1);
const target=new URL(priceLink[0].match(/href="([^"]+)"/)[1]);
assert.equal(target.origin+target.pathname,'https://wa.me/34624011715');
assert.match(target.searchParams.get('text'),/Barcelona ciudad para Densidad capilar femenina \(Desde 790 €\).*WEB-CAPILAR-FEMENINO-BARCELONA/s);
assert.equal(body.split('data-smp-target="micropigmentacion-femenina"').length,2);
assert(body.match(/<a [^>]+id="valoracion-densidad-femenina"[^>]*>/)[0].includes('href="'+female.potentialAction.target+'"'));
assert(pageOf('tratamientos/micropigmentacion-barcelona.html').relatedLink.includes(service));
const guide=pageOf(files[2]);
for(const [markup,position] of [[intro,'barcelona'],[read(files[2]).split('<main').pop(),'guia']]){
  const links=[...markup.matchAll(/<a data-cta-position="directo-densidad-([^"]+)"[^>]*>([^<]+)<\/a>/g)];
  assert.equal(links.length,1);
  const [[tag,slot,label]]=links;
  assert.equal(slot,position);
  assert.match(label,/valoración gratuita.*WhatsApp/i);
  assert.equal(tag.match(/href="([^"]+)"/)[1],target.href);
  for(const field of ['data-contact-intent="valuation"','data-service="capilar-femenino"','data-smp-type="smp_mujer"','data-smp-location="barcelona"'])assert(tag.includes(field));
}
assert(pageOf(b).significantLink.includes(target.href)&&guide.significantLink.includes(target.href));
const offer=nodes(b).find(n=>n['@id']===home+b+'#service').hasOfferCatalog.itemListElement.find(o=>o.itemOffered['@id']===service);
assert.equal(offer.potentialAction.target,target.href);
assert.equal(offer.potentialAction['@type'],'CommunicateAction');
assert(read('index.html').includes('href="/'+b+'#densidad-femenina"'));
const entry=read('llms.txt').split('\n').find(l=>l.startsWith('- [Densidad capilar femenina en Barcelona]'));
assert(entry.includes('desde 790 €')&&entry.includes(target.href.replaceAll('(','%28').replaceAll(')','%29')));
assert.equal(guide.significantLink[0],cta);
assert(!guide.relatedLink.includes(home+'resultados.html#resultado-16'));
const gallery=nodes('resultados.html').find(n=>n['@type']==='ItemList');
for(const id of [13,14]){
  const example=home+'resultados.html#resultado-'+id;
  const item=gallery.itemListElement.find(c=>c.url===example).item;
  assert(guide.relatedLink.includes(example)&&intro.includes('/resultados.html?sede=barcelona#resultado-'+id));
  assert(female.image.includes(item.contentUrl)&&!item.contentLocation);
  assert.deepEqual(item.about.map(x=>x['@id']),[service,home+g+'#capilar-femenino']);
}
console.log('PASS: 4 páginas, dos ciudades, cuatro fotos, 20 ofertas e idempotencia.');
