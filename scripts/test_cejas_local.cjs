'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const {pages,format}=require('./cejas_local.cjs');
const protectedElements=/<(?:img|video|source|script src|link|select|option|input|button)\b[^>]*>|<(nav|h1|header|footer|title|style)\b[^>]*>[^]*?<\/\1>|"(?:latitude|longitude|streetAddress)":[^,}]+/g;
const contacts=h=>h.match(/<a [^>]*href="(?:tel:|https:\/\/wa\.me\/)[^"]*"[^>]*>/g)||[];
let faqs=0,offers=0;
for(const file of pages){
  const before=execFileSync('git',['show','b1e3131d3e862cd2dce6b23385ecebb792196494:'+file],{encoding:'utf8',cwd:root}).replace(/\r/g,'');
  const h=fs.readFileSync(path.join(root,file),'utf8').replace(/\r/g,'');
  assert.equal(format(file,before),h,file);
  assert.equal(format(file,h),h,'Idempotencia '+file);
  assert.deepEqual(h.match(protectedElements),before.match(protectedElements),file);
  const local=file.includes('-barcelona.');
  const expected=local?before.replaceAll('Nanoblading%20manual%20en%20Barcelona%20ciudad.', 'Nanoblading%20manual%20%28277%20%E2%82%AC%29%20en%20Barcelona%20ciudad.'):before;
  assert.deepEqual(contacts(h),contacts(expected),file);
  const nodes=[...h.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)].flatMap(([,raw])=>{
    const d=JSON.parse(raw);
    return d['@graph']||[d];
  });
  const faq=nodes.find(x=>x['@type']==='FAQPage');
  if(faq){
    const visible=[...h.matchAll(/<details><summary>([^<]+)<\/summary><p>([^]*?)<\/p><\/details>/g)].map(([,q,a])=>[q,a.replace(/<[^>]+>/g,'')]);
    assert.deepEqual(faq.mainEntity.map(q=>[q.name,q.acceptedAnswer.text]),visible);
    faqs+=visible.length;
  }
  if(!file.includes('micropigmentacion-cejas-')){
    assert(h.includes('href="/tratamientos/micropigmentacion-cejas-granollers.html#microblading"'));
    continue;
  }
  assert(!/Les Corts|El Clot|Passeig de Gràcia|Sagrada Família|Sagrada Familia/i.test(h));
  if(local)assert(h.includes('exclusivamente con cita previa. Consulta la disponibilidad por WhatsApp'));
  for(const key of ['microblading','nanoblading']){
    const svc=nodes.find(n=>n['@id']==='https://nohuska.com/'+file+'#'+key);
    const target=svc.potentialAction.target;
    assert(contacts(h).some(tag=>tag.includes('href="'+target+'"')),key+' '+file);
    const url=new URL(target),msg=url.searchParams.get('text');
    assert.equal(url.origin+url.pathname,'https://wa.me/34624011715');
    assert(msg.toLowerCase().includes(key+' manual (277 €)'));
    assert(msg.includes('WEB-'+key.toUpperCase()+'-'+(local?'BARCELONA':'GRANOLLERS')+'-'));
    offers++;
  }
}
assert.equal(offers,4);
console.log('PASS: '+pages.size+' páginas, '+faqs+' FAQ, '+offers+' acciones de cita y controles originales.');
