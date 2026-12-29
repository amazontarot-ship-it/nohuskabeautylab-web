'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const exec=require('node:child_process').execFileSync;
const root=path.resolve(__dirname,path.basename(__dirname)==='scripts'?'..':'../..');
const before='4ac72e7c9a2dad1a331126da13937e8ec860609d';
const read=f=>fs.readFileSync(path.join(process.argv[2]||root,f),'utf8').replace(/\r/g,'');
const prior=f=>exec('git',['show',before+':'+f],{cwd:root,encoding:'utf8'}).replace(/\r/g,'');
const {files,edit,edits,plain}=require('./geo_bcn_2027.cjs');
const graph=h=>[...h.matchAll(/<script [^>]+ld\+json[^>]*>([^]*?)<\/script>/g)]
 .flatMap(m=>JSON.parse(m[1])['@graph']||[JSON.parse(m[1])]);
const rows=h=>[...h.matchAll(/<details[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g)].map(m=>[plain(m[1]),m[2]]);
const actions=h=>h.match(/(?:https:\/\/wa\.me\/|tel:)[^"'\s<>]+/g);
const shell=h=>h.replace(/<script [^>]+ld\+json[^>]*>[^]*?<\/script>/g,'').replace(/(<\/summary>)<p>[^]*?<\/p><\/details>/g,'$1</details>');
const offers=h=>JSON.stringify(graph(h).flatMap(n=>[n.offers,n.potentialAction,n.provider,n.seller,n.price,n.address,n.hasMap,n.telephone]));
const origin='https://nohuska.com/';
let links=0,questions=0;
assert.equal(files.length,22);
for(const f of files){
 const a=prior(f),b=read(f);
 assert(edit(f,a)===b,f+' generation');
 if(f==='tratamientos/guia-tratamientos-nohuska.html'){
  const phrase=h=>h.match(/¿Se ensancha la raya\?[^]*?<\/p>/)[0];
  assert.equal(plain(phrase(b)),'¿Se ensancha la raya? Consulta los precios de la densidad capilar femenina según la sede: Barcelona desde 790 € y Granollers desde 750 €.');
  assert.deepEqual(phrase(a).match(/<[^>]+>/g),phrase(b).match(/<[^>]+>/g));
  assert(a.replace(phrase(a),phrase(b))===b);
  continue;
 }
 const expected=f==='tratamientos/micropigmentacion-cejas-barcelona.html'
  ? shell(a).replaceAll('Nanoblading en Barcelona | Microblading · Nohuska','Microblading 279 € y nanoblading 319 € en Barcelona | Nohuska') : shell(a);
 assert(expected===shell(b),f+' presentation');
 assert.deepEqual(actions(a),actions(b),f+' WhatsApp / phone');
 assert(offers(a)===offers(b),f+' commercial data');
 const left=rows(a),right=rows(b);
 assert.deepEqual(left.map(x=>x[0]),right.map(x=>x[0]),f);
 const changed=right.filter((x,i)=>x[1]!==left[i][1]);
 assert.equal(changed.length,Object.keys(edits[f]).length,f);
 const faq=graph(b).find(n=>n['@type']==='FAQPage');
 for(const [q,answer] of changed){
  assert.equal(plain(answer),plain(faq.mainEntity.find(r=>r.name===q).acceptedAnswer.text),f);
  assert(!/wa\.me|tel:|data-contact/.test(answer));
  for(const [,link] of answer.matchAll(/href="([^"]+)"/g)){
   const u=new URL(link,origin+f);
   assert.equal(u.host,'nohuska.com');
   const target=read(u.pathname.slice(1));
   if(u.hash)assert(target.includes('id="'+u.hash.slice(1)+'"'),f+' '+link);
   links++;
  }
  questions++;
 }
 if(f.endsWith('barcelona.html')){
  assert(!/bajos? 2|local 2|baixos 2/i.test(b));
  const city=graph(b).find(n=>n['@id']===origin+'#barcelona');
  if(city){assert.equal(city.address.streetAddress,'Carrer de Provença, 238');assert.equal(city.telephone,'+34624011715');}
 }
}
console.log('PASS GEO BCN:',files.length,'pages,',questions,'answers synchronised,',links,'links, no CTA/offer/UI changes.');
