'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const sync=require('./men360.cjs');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8').replace(/\r/g,'');
const index=read('llms.txt').split('\n');
const barcelonaRates={
  'MEN-PREMIUM':29,'MEN-MANTENIMIENTO':15,'MEN-FACIAL':75,'MEN-ESSENTIAL':99,
  'MEN-SIGNATURE':115,'MEN-TOTAL':159,'MEN-DIAMOND':209,'MEN-LAMINADO':49,
  'MEN-NATURAL-BROW':59,'MEN-BIGOTE':49,'MEN-MICROBLADING':279,'MEN-NANOBLADING':299,
  'MEN-POWDER-BROWS':289,'MEN-TECNICA-MIXTA':329,'MEN-CORRECCION':375,'MEN-REPASO':80,'MEN-RETOQUE':177
};
const nodes=h=>[...h.matchAll(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)]
  .flatMap(m=>{const doc=JSON.parse(m[1]);return doc['@graph']||[doc]});
for(const f of sync.pages){
  const h=read(f);
  assert.equal(sync.format(f,h),h,'Repetir la edición en '+f+' no debe cambiar la página');
  if(f==='formacion.html'){
    const courses=nodes(h).flatMap(n=>n.mainEntity||[]).filter(n=>n['@type']==='Course');
    assert.equal(courses.length,4);
    for(const c of courses)assert(h.includes('id="'+c.url.split('#')[1]+'"'),c.url);
  }
  if(!f.includes('nohuska-men-'))continue;
  const services=nodes(h).filter(n=>n['@type']==='Service');
  assert.equal(services.length,17);
  const links=new Set();
  for(const s of services){
    assert.equal(s.potentialAction.length,2);
    const code=s['@id'].split('#tarifa-')[1];
    assert.deepEqual(s.offers.eligibleRegion,{'@type':'City',name:'Granollers'});
    if(['men-laminado','men-natural-brow'].includes(code)){
      assert.equal(s.offers.price,code==='men-laminado'?'45.00':'55.00');
    }
    for(const city of ['Granollers','Barcelona']){
      const action=s.potentialAction.find(a=>a.name.includes(city));
      assert.equal(action['@type'],'CommunicateAction');
      const u=new URL(action.target);
      assert.equal(u.origin+u.pathname,'https://wa.me/34624011715');
      const msg=u.searchParams.get('text');
      assert(msg.includes('en '+city)&&msg.includes('-'+city.toUpperCase()+'-'),s.name);
      if(city==='Granollers'){
        const amount=s.offers.price??s.offers.priceSpecification.minPrice;
        assert(msg.includes(Number(amount)+' €'),s.name);
      }else{
        const code=msg.match(/WEB-(MEN-[A-Z-]+)-BARCELONA-/)[1];
        assert.deepEqual([...msg.matchAll(/(\d+) €/g)].map(m=>Number(m[1])),[barcelonaRates[code]],code);
        assert.equal(/desde 375 €/i.test(msg),code==='MEN-CORRECCION');
        assert(msg.includes('Valentina'),code);
        assert.doesNotMatch(msg,/Granollers/i);
      }
      const token='[WhatsApp '+city+'](';
      const listed=index.some(line=>{
        if(!line.includes('#tarifa-men-')||!line.includes(token))return false;
        return new URL(line.split(token)[1].split(')')[0]).searchParams.get('text')===msg;
      });
      assert(listed,s.name+' · '+city+': no coincide la carta pública');
      links.add(msg);
    }
  }
  assert.equal(links.size,34);
}
console.log('PASS: edición reproducible, cuatro cursos y 34 acciones distintas de Men por servicio y ciudad.');
