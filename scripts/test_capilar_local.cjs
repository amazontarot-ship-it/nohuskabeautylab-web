'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const profile=require('./capilar_local.cjs');
const root=path.resolve(__dirname,'..'), home='https://nohuska.com/';
const ref='29dcd7882e3bc1b98f5bf0039dec42aeaf9f73ce';
const old=f=>execFileSync('git',['show',ref+':'+f],{cwd:root,encoding:'utf8'}).replace(/\r/g,'');
const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r/g,'');
const protectedParts=h=>h.match(/<(header|footer|nav|h1|style|select|button)\b[^>]*>[^]*?<\/\1>|<(?:section|img|link|video|source|input|script src)\b[^>]*>|<a [^>]+href="(?:tel:|https:\/\/wa.me\/)[^"]*"[^>]*>[^]*?<\/a>/g);
const [b,g]=profile.pages;
const sitemap=read('sitemap.xml');
for(const [f,fn] of [['llms.txt',profile.llms],['sitemap.xml',profile.sitemap]]){
 assert.equal(fn(old(f)),read(f)); assert.equal(fn(read(f)),read(f));
}
const files=Array.from(profile.pages);
for(const f of files){
 const h=read(f),before=old(f);
 assert.equal(profile.format(f,before),h,f);
 assert.equal(profile.format(f,h),h,'Repetición: '+f);
 assert.deepEqual(protectedParts(h),protectedParts(before),'Controles: '+f);
 const graph=[...h.matchAll(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)].flatMap(m=>JSON.parse(m[1])['@graph']||[]);
 const page=graph.find(n=>n['@type']==='WebPage');
 assert.equal(page.dateModified,'2026-12-20');
 const gallery=[...h.matchAll(/"@type":"ImageObject".*?"contentUrl":"([^"]*\/capilar-[^"]+\.jpg)"/g)];
 assert(gallery.length);
 function visit(n){
  if(!n||typeof n!=='object')return;
  if(n['@id']?.endsWith('#estudio-barcelona'))assert(!n.address&&!n.geo&&!n.hasMap);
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
  assert.equal(first.hasOfferCatalog.itemListElement.length,10);
  assert.deepEqual(first.hasOfferCatalog.itemListElement.map(o=>Number(o.price||o.priceSpecification.minPrice)),
   [450,650,550,1200,750,250,297,397,497,597]);
  assert(h.includes('href="'+page.potentialAction.target+'"'));
  const dest=new URL(page.potentialAction.target);
  assert.equal(dest.origin+dest.pathname,'https://wa.me/34624011715');
  assert(dest.searchParams.get('text').includes(f===b?'Barcelona ciudad':'Granollers'));
  assert(read('llms.txt').includes(home+f+'#valoracion-capilar)'));
 }else{
  assert(h.includes('/'+b+'#valoracion-capilar'));
  assert(h.includes('/'+g+'#valoracion-capilar'));
 }
}
const block=sitemap.split('<loc>'+home+g+'</loc>')[1].split('</url>')[0];
const images=new Set([...block.matchAll(/<image:loc>(.*?)<\/image:loc>/g)].map(t=>t[1]));
assert.equal(images.size,4);
for(const url of images)assert(read(g).includes('src="'+new URL(url).pathname+'"'));
console.log('PASS: 4 páginas, dos ciudades, cuatro fotos, 20 ofertas e idempotencia.');
