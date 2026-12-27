'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const {pages,format}=require('./cejas_local.cjs');
const bcn=require('./barcelona.cjs');
const protectedElements=/<(?:img|video|source|script src|link|select|option|input|button)\b[^>]*>|<(nav|h1|header|footer|title|style)\b[^>]*>[^]*?<\/\1>|"(?:latitude|longitude|streetAddress)":[^,}]+/g;
const contacts=h=>h.match(/<a [^>]*href="(?:tel:|https:\/\/wa\.me\/)[^"]*"[^>]*>/g)||[];
let faqs=0,offers=0;
for(const file of pages){
  const before=require('./catalogue_history.cjs').before(file,'cejas_local');
  const h=fs.readFileSync(path.join(root,file),'utf8').replace(/\r/g,'');
  const consolidated=require('./men360.cjs');
  assert.equal(consolidated.format(file,require('./capilar_local.cjs').format(file,format(file,before))),h,file);
  assert.equal(bcn.format(file,format(file,h)),h,'Idempotencia '+file);
  const manual=file.includes('micropigmentacion-cejas-');
  const preserved=manual?before
    .replace(/nohuska-conversiones\.js\?v=20261215-(directo|sedes)/,'nohuska-conversiones.js?v=20261220-cejas')
    .replace('<title>Microblading y nanoblading en Barcelona | Nohuska</title>','<title>Nanoblading en Barcelona | Microblading · Nohuska</title>'):consolidated.metadata(file,before);
  assert.deepEqual(h.match(protectedElements),bcn.format(file,preserved).match(protectedElements),file);
  assert(!/href="[^"]*(?:booksy|treatwell)/i.test(h),file);
  const local=file.includes('-barcelona.');
  const expected=local?before.replaceAll('Nanoblading%20manual%20en%20Barcelona%20ciudad.', 'Nanoblading%20manual%20%28277%20%E2%82%AC%29%20en%20Barcelona%20ciudad.'):before;
  const added=contacts(h).filter(tag=>/data-cta-position="directo-(faq-microblading|caso-microblading|nanoblading|cita-nanoblading)"/.test(tag));
  assert.equal(added.length,manual?2:0,file);
  assert.deepEqual(contacts(h).filter(tag=>!added.includes(tag)),contacts(bcn.format(file,expected)),file);
  const nodes=[...h.matchAll(/<script type="application\/ld\+json">([^]*?)<\/script>/g)].flatMap(([,raw])=>{
    const d=JSON.parse(raw);
    return d['@graph']||[d];
  });
  const faq=nodes.find(x=>x['@type']==='FAQPage');
  if(faq){
    const visible=[...h.matchAll(/<details><summary>([^<]+)<\/summary><p>([^]*?)<\/p><\/details>/g)].map(([,q,a])=>[q,a.replaceAll('</p><p>',' ').replace(/<[^>]+>/g,'')]);
    assert.deepEqual(faq.mainEntity.map(q=>[q.name,q.acceptedAnswer.text]),visible);
    faqs+=visible.length;
  }
  if(file==='index.html'||file.endsWith('cejas-granollers.html')){
    assert(h.includes('href="/tratamientos/micropigmentacion-cejas-barcelona.html#nanoblading"'));
  }
  if(!manual){
    const fragment=local?'barcelona.html#nanoblading':'granollers.html#microblading';
    assert(h.includes('href="/tratamientos/micropigmentacion-cejas-'+fragment+'"'));
    continue;
  }
  assert(!/Les Corts|El Clot|Passeig de Gràcia|Sagrada Família|Sagrada Familia/i.test(h));
  if(local)assert(h.includes('exclusivamente con cita previa. Consulta la disponibilidad por WhatsApp'));
  for(const key of ['microblading','nanoblading']){
    const svc=nodes.find(n=>n['@id']==='https://nohuska.com/'+file+'#'+key);
    const target=svc.potentialAction.target;
    if(key===(local?'nanoblading':'microblading')){
      assert(added.every(tag=>tag.includes('href="'+target+'"')));
      const page=nodes.find(x=>x['@type']==='WebPage');
      assert.equal(page.name,h.match(/<title>([^<]+)<\/title>/)[1]);
      if(local){
        assert.equal(page.contentLocation['@id'],'https://nohuska.com/#barcelona');
        const offer=nodes.find(n=>n['@id']?.endsWith('#service')).offers.find(o=>o.itemOffered['@id']===svc['@id']);
        assert.equal(offer.potentialAction['@id'],svc.potentialAction['@id']);
      }else assert.equal(svc.offers.potentialAction.target,target);
      const section=local?h.match(/<p class="lead">.*?<\/p>/)[0]:h.match(/<details><summary>¿Qué incluyen los 257[^]*?<\/details>/)[0];
      assert(added.some(tag=>section.includes(tag)));
      assert(section.includes('WhatsApp')&&section.includes(local?'299 €':'257 €')&&section.includes(local?'80 €':'50 €'));
      const actions=nodes.find(x=>x['@type']==='WebPage').potentialAction;
      assert.equal(actions.filter(a=>a.object?.['@id']===svc['@id']&&a.target===target).length,1);
      const md=fs.readFileSync(path.join(root,'llms.txt'),'utf8');
      assert(md.includes(']('+target.replaceAll('(','%28').replaceAll(')','%29')+')'));
    }
    assert(contacts(h).some(tag=>tag.includes('href="'+target+'"')),key+' '+file);
    const url=new URL(target),msg=url.searchParams.get('text');
    assert.equal(url.origin+url.pathname,'https://wa.me/34624011715');
    const price=key==='microblading'?(local?279:257):(local?299:277);
    assert(msg.toLowerCase().includes(key+' manual ('+price+' €)'));
    assert(msg.includes('WEB-'+key.toUpperCase()+'-'+(local?'BARCELONA':'GRANOLLERS')+'-'));
    offers++;
  }
}
assert.equal(offers,4);
console.log('PASS: '+pages.size+' páginas, '+faqs+' FAQ, '+offers+' acciones de cita y controles originales.');
