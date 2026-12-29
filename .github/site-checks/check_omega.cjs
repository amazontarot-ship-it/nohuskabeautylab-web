'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const exec=require('node:child_process').execFileSync;
const root=path.resolve(__dirname,path.basename(__dirname)==='scripts'?'..':'../..');
const base='c4f7c84e92af411e96b7697fad7ec0858475dded';
const {files,edit,plans,ld,row}=require('./omega.cjs');
const {plain}=require('./geo_bcn_2027.cjs');
const read=f=>fs.readFileSync(path.join(process.argv[2]||root,f),'utf8').replace(/\r/g,'');
const graph=h=>[...h.matchAll(ld)].flatMap(m=>JSON.parse(m[2])['@graph']||[JSON.parse(m[2])]);
const fixed=h=>h.replace(ld,'').replace(/<title>[^<]+<\/title>/,'').replace(/<meta [^>]+(?:description|og:title|twitter:title)[^>]*>/g,'').replace(row,'$1$4');
const contacts=h=>h.replace(ld,'').match(/(?:https:\/\/wa\.me\/|tel:)[^"'\s<>]+/g);
const commerce=h=>graph(h).map(n=>[n['@id'],n.offers,n.potentialAction,n.provider,n.seller,n.price,n.address,n.hasMap,n.telephone,n.itemListElement]);
let questions=0,links=0;
assert.equal(files.length,26);
for(const f of files){
 const a=exec('git',['show',base+':'+f],{cwd:root,encoding:'utf8'}).replace(/\r/g,''),b=read(f);
 assert(edit(f,a)===b&&edit(f,b)===b&&a!==b,f+' generation');
 assert(fixed(a)===fixed(b),f+' public shell');
 assert.deepEqual(contacts(a),contacts(b),f+' contacts');
 assert.deepEqual(commerce(a),commerce(b),f+' tariffs');
 const graphB=graph(b),keys=graphB.find(n=>n['@type']==='WebPage').significantLink;
 for(const u of keys){
  assert(contacts(a).includes(u)&&u.startsWith('https://wa.me/34624011715?text='),f+' published contact');
  links++;
 }
 if(f.endsWith('barcelona.html'))assert(!/bajos? 2|local 2|baixos 2/i.test(b));
 for(const [i,m] of [...b.matchAll(row)].entries()){
  if(!plans[f].answers[i])continue;
  const faq=graphB.find(n=>n['@type']==='FAQPage').mainEntity.find(x=>x.name===m[2]);
  assert.equal(plain(m[3]),plain(faq.acceptedAnswer.text),f);
  for(const [,url] of m[3].matchAll(/href="([^"]+)"/g)){
   const u=new URL(url,'https://nohuska.com/'+f);
   assert.equal(u.host,'nohuska.com');
   const h=read(u.pathname.slice(1));
   if(u.hash)assert(h.includes('id="'+u.hash.slice(1)+'"'),url);
  }
  questions++;
 }
}
console.log('PASS Omega:',files.length,'pages,',questions,'answers,',links,'pre-existing booking links.');
