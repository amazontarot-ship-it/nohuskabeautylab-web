'use strict';
// A separate invariant from the F11 pricing snapshot. No new CTA or tariff is permitted.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const exec=require('node:child_process').execFileSync;
const root=path.resolve(__dirname,path.basename(__dirname)==='scripts'?'..':'../..');
const before='c8a4ec31f62f12f833d5f55a7d6cec0813d28c45';
const snapshot=process.argv[2]||root;
const read=f=>fs.readFileSync(path.join(snapshot,f),'utf8').replace(/\r/g,'');
const prior=f=>exec('git',['show',before+':'+f],{cwd:root,encoding:'utf8'}).replace(/\r/g,'');
const {files}=require('./dominio_2027.cjs');
const graph=h=>[...h.matchAll(/<script [^>]+ld\+json[^>]*>([^]*?)<\/script>/g)]
 .flatMap(m=>JSON.parse(m[1])['@graph']||[JSON.parse(m[1])]);
const clean=s=>s.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const rows=h=>[...h.matchAll(/<details[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g)].map(m=>[clean(m[1]),m[2]]);
const actions=h=>h.match(/(?:https:\/\/wa\.me\/|tel:)[^"'\s<>]+/g);
const shell=h=>h.split('<body').at(-1).replace(/(<\/summary>)<p>[^]*?<\/p><\/details>/g,'$1</details>');
const amounts=s=>s.match(/\d+(?:[.,]\d{3})?\s*€/g);
const origin='https://nohuska.com/';
let links=0,questions=0,descs=0;
assert.equal(new Set(files).size,24);
for(const f of files){
 const a=prior(f),b=read(f);
 assert.equal(shell(a),shell(b),f+' body outside answers');
 assert.deepEqual(actions(a),actions(b),f+' WhatsApp / phone');
 const left=rows(a),right=rows(b);
 assert.deepEqual(left.map(x=>x[0]),right.map(x=>x[0]),f);
 const changed=right.filter((x,i)=>x[1]!==left[i][1]);
 assert.equal(changed.length,1,f);
 const [[question,answer]]=changed;
 assert.deepEqual(amounts(answer),amounts(left.find(x=>x[0]===question)[1]),f);
 const nodes=graph(b),page=nodes.find(x=>x['@type']==='WebPage');
 const faq=nodes.find(x=>x['@type']==='FAQPage').mainEntity;
 assert.equal(faq.find(q=>q.name===question).acceptedAnswer.text,clean(answer),f);
 questions++;
 const meta=h=>h.match(/<meta content="([^"]*)" name="description"/)[1];
 const title=h=>h.match(/<title>(.+?)<\/title>/)[1];
 assert.deepEqual(amounts(title(a)),amounts(title(b)),f+' title prices');
 if(title(a)!==title(b)){
  assert.equal(f,'tratamientos/limpieza-facial-barcelona.html');
  assert.equal(title(b),page.name,f);
  for(const field of ['property="og:title"','name="twitter:title"']){
   assert(b.includes('content="'+title(b)+'" '+field),f);
  }
 }
 assert.equal(meta(b),page.description,f);
 if(meta(a)!==meta(b)){
  assert(meta(b).length<=160&&b.includes('content="'+meta(b)+'" property="og:description"'),f);
  descs++;
 }
 for(const [,value] of answer.matchAll(/href="([^"]+)"/g)){
  const url=new URL(value,origin+f);
  assert(page.relatedLink.includes(url.href)&&url.origin+'/'===origin,f);
  const target=read(url.pathname.slice(1));
  assert(!url.hash||target.includes('id="'+url.hash.slice(1)+'"'),url.href);
  if(url.hash){
   const prefix=target.split('id="'+url.hash.slice(1)+'"')[0];
   // A fragment on the details element itself leaves the answer closed.
   // Browser QA also checks visibility of descendant targets after navigation.
   assert(!/<details\b[^>]*$/.test(prefix),url.href+' targets the closed FAQ itself');
  }
  if(f.endsWith('-barcelona.html'))assert(!url.pathname.includes('granollers'),f);
  else assert(!url.pathname.includes('barcelona'),f);
  links++;
 }
 // Freeze offers, prices (including "from"), providers and contacts throughout JSON-LD.
 const commercial=h=>{
  const result=[];
  JSON.parse(JSON.stringify(graph(h)),(k,v)=>{
   if(['price','minPrice','maxPrice','priceCurrency','priceSpecification','provider','seller','potentialAction','address','telephone'].includes(k))result.push([k,v]);
   return v;
  });return result;
 };
 assert.deepEqual(commercial(b),commercial(a),f);
 assert(read('sitemap.xml').includes('<loc>'+origin+f+'</loc><lastmod>2026-12-29'),f);
}
const section=read('llms.txt').split('## Guías locales por idioma')[1].split('## Consultas de Barcelona')[0];
const translations=[...section.matchAll(/\((https:\/\/nohuska.com\/(?:ca|en)\/[^)]+)\)/g)];
assert.equal(translations.length,18);
for(const [,url] of translations)assert(read(url.slice(origin.length)).includes('href="'+url+'"'),url);
console.log('PASS Local 2027',{questions,links,descs,translations:translations.length});
