'use strict';

// Enlaces tal como se entregan sin JavaScript. No llamar ni enviar mensajes o datos a terceros.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),read=file=>fs.readFileSync(path.join(root,file),'utf8');
const files=['','tratamientos','guias','pecas'].flatMap(dir=>fs.readdirSync(path.join(root,dir))
  .filter(name=>name.endsWith('.html')).map(name=>path.posix.join(dir,name)));
const attr=(tag,name)=>tag.match(new RegExp('\\s'+name+'="([^"]*)"'))?.[1];
const llms=read('llms.txt').replace(/\r/g,''),base='https://nohuska.com/';
const cards=new Map([
  ['cejas',13],['pestanas',6],['micropigmentacion-labios',11],['micropigmentacion',8],
  ['micropigmentacion-capilar',11],['limpieza-facial-coreana',12],['nohuska-men',17],['smile',9]
].map(([key,n])=>[key==='smile'?'smile.html':'tratamientos/'+key+'-granollers.html',n]));
const towns=['barcelona','granollers'];
const markets=['GRANOLLERS','BARCELONA','SIN-ESPECIFICAR','VALLES-ORIENTAL','ESPANA'];
const allRates=new Set();
const facial=require('./facial_barcelona.cjs').file;
let total=0,withRoutes=0,cityLinks=0,feedback=0;
assert(files.includes(facial));
assert(files.includes('barcelona.html'));
const brows=require('./test_laminado.cjs');
assert(files.includes(brows.file));
assert.equal(files.length,62);
const carta='tratamientos/carta-barcelona.html';
assert(files.includes(carta));
let linksBarcelona=0;
const barcelonaIntents=[];
const barcelonaRates=new Map(),approvedRates=new Map();
const amounts=message=>(message.match(/(?:desde |\+)?\d+(?:[.,]\d+)? €|gratis/ig)||[]).map(t=>t.toLowerCase());
// Las únicas variaciones frente al contrato histórico son la identificación
// del estudio, los nombres aprobados y la tarifa de cada técnica en Barcelona.
const approvedBCN=require('./test_tarifas_bcn.cjs');
function approvedMessage(city,code,old){
  if(city==='granollers'||brows.codes.includes(code))return brows.approved(city,code,old);
  return old.replace(/(?:Desde )?\+?[\d.]+ €/g,approvedBCN[code])
    .replace(/^Hola, Nohuska(?: Beauty Lab)?\./,'Hola, Nohuska Beauty Lab Barcelona.')
    .replace('¿Qué disponibilidad tenéis?', '¿Qué disponibilidad tiene Valentina?')
    .replace('¿Podéis orientarme y decirme qué días tenéis disponibles?', '¿Podría orientarme Valentina y decirme qué días tiene disponibles?')
    .replace('Diseño de cejas personalizado con depilación','Diseño de cejas personalizado con visagismo y depilación')
    .replace('Diseño de cejas masculino Premium','Diseño de cejas masculino Premium con visagismo y depilación')
    .replace('Nanoblading','Nanoblading hiperrealista');
}
const {tarifa}=require('./tarifas.cjs');
assert.throws(()=>tarifa('barcelona','sin-tarifa'));
assert.throws(()=>tarifa('sin-sede','microblading'));
const publishedDirectory=require('node:child_process').execFileSync('git',
  ['show','5f746241bd421bd72597b0f4cb31b3acea382203:llms.txt'],{cwd:root,encoding:'utf8'});
const messagesBarcelona=new Map();
for(const line of publishedDirectory.split(/\r?\n/)){
  if(!line.includes('[WhatsApp Granollers]')||!line.includes('[WhatsApp Barcelona]'))continue;
  const url=line.match(/\[WhatsApp Barcelona\]\(([^)]+)\)$/)[1];
  const text=new URL(url).searchParams.get('text');
  const code=text.match(/\n\nReferencia: WEB-([A-Z0-9-]+)-BARCELONA-DIRECTO-O-DESCONOCIDO$/)[1].toLowerCase();
  assert(!messagesBarcelona.has(code),code);
  for(const city of towns){
    const local=tarifa(city,code),old=city==='barcelona'?url:line.match(/\[WhatsApp Granollers\]\(([^)]+)\)/)[1];
    const msg=approvedMessage(city,code,new URL(old).searchParams.get('text'));
    assert.equal(new URL(local.url).searchParams.get('text'),msg,city+' · '+code);
    assert.equal(local.code,code);
    assert.equal(new URL(local.url).origin+new URL(local.url).pathname,'https://wa.me/34624011715');
    if(brows.codes.includes(code)){
      assert.equal(local.price,brows.prices[city][brows.codes.indexOf(code)]+' €');
      assert.equal(local.intent,'appointment');
    }else assert(msg.includes('('+local.price+')')||local.price==='Tras valoración'&&local.intent==='valuation',city+' · '+code);
  }
  messagesBarcelona.set(code,approvedMessage('barcelona',code,text));
}
assert.equal(messagesBarcelona.size,87);
let direct=0,facialLinks=0,browLinks=0;
let professional=0;
for(const file of cards.keys())assert(files.includes(file),file);

for(const file of files){
  const html=read(file),ids=new Map(),prices=new Set(),places=new Set(),lists=[];
  for(const [,id] of html.matchAll(/<[^>]*\sid="([^"]+)"[^>]*>/g))ids.set(id,(ids.get(id)||0)+1);
  let count=0;
  // Conservar los destinos históricos de tarifa que identifican el li en vez del enlace.
  for(const [tag] of html.matchAll(/<li\b[^>]*>|<\/li\s*>|<a\b[^>]*>/gi)){
    if(/^<li\b/i.test(tag)){lists.push(attr(tag,'id'));continue;}
    if(/^<\/li/i.test(tag)){lists.pop();continue;}
    const href=attr(tag,'href')||'', id=attr(tag,'id'), rate=attr(tag,'data-rate-id');
    const chosen=towns.find(town=>id==='cita-'+town);
    if(rate===undefined&&!(chosen&&cards.has(file))&&!href.startsWith('https://wa.me/'))continue;
    const label=file+' · enlace '+(++count);
    assert(href.startsWith('https://wa.me/34624011715?'),label+': destino WhatsApp');
    const url=new URL(href.replaceAll('&amp;','&'));
    assert.equal(url.origin+url.pathname,'https://wa.me/34624011715',label);
    assert.deepEqual([...url.searchParams.keys()],['text'],label);
    const service=attr(tag,'data-service'), message=url.searchParams.get('text');
    if(file==='nohuska-partners.html'){
      assert.equal(service,'partners');
      assert.equal(attr(tag,'data-contact-intent'),'partnership');
      assert.equal(message,'Hola, Valentina. Tengo un centro y me gustaría recibir información sobre Nohuska Partners para incorporar vuestros tratamientos mediante una colaboración profesional. ¿Podemos hablar?');
      professional++;
      continue;
    }
    // El enlace de atención posvisita no solicita una cita ni es una tarifa comercial.
    if(file==='opina.html'&&!html.includes('application/ld+json')&&!service){
      assert.equal(message,'Hola Nohuska, quiero comentaros mi experiencia');
      feedback++;
      continue;
    }
    assert(service&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(service),label+': servicio explícito');
    assert.equal((message.match(/Referencia:/gi)||[]).length,1,label+': referencia única');
    assert.equal((message.match(/WEB-/gi)||[]).length,1,label+': código WEB único');
    const [body,ref]=message.split('\n\nReferencia: WEB-');
    assert(body.trim().length>5 && ref,label+': mensaje y referencia separados');
    const city=attr(tag,'data-studio-city')||attr(tag,'data-smp-location')||attr(tag,'data-freckle-location');
    const market=markets.find(m=>ref===service.toUpperCase()+'-'+m+'-DIRECTO-O-DESCONOCIDO');
    assert(market,label+': servicio, mercado u origen no válidos');
    // Vallès Oriental identifica la procedencia; la cita corresponde a Granollers.
    if(market==='VALLES-ORIENTAL'){
      assert.match(file,/-valles-oriental\.html$/);
      assert.equal(city,'granollers',label);
      assert.match(body,/Granollers/i,label);
    }else if(city)assert.equal(market,city.toUpperCase(),label+': ciudad de atribución');
    if(file===carta){
      linksBarcelona++;
      assert.equal(city,'barcelona',label);
      assert.match(body,/Barcelona/);
      assert.doesNotMatch(body,/Granollers/i);
      if(rate!==undefined){
        const approved=tarifa('barcelona',rate);
        assert.equal(approved.price,approvedBCN[rate],label);
        assert.equal(service,rate,label);
        assert.equal(attr(tag,'data-contact-intent'),approved.intent,label);
        assert.equal(href,approved.url,label);
        assert.equal(ids.get('tarifa-'+rate),1,label);
        assert(!prices.has(rate),label);
        prices.add(rate);
      }
      continue;
    }else if(file==='barcelona.html'){
      assert.equal(city,'barcelona',label);
      assert.match(body,/Barcelona/);
      assert.doesNotMatch(body,/Granollers/i);
      const intent=attr(tag,'data-contact-intent');
      if(service==='consulta')barcelonaIntents.push(intent);
      else{
        assert(['appointment','valuation'].includes(intent),label);
        assert(!barcelonaRates.has(service),label+': tarifa repetida en la ficha');
        assert(amounts(body).length,label+': falta el importe');
        barcelonaRates.set(service,amounts(body));
      }
    }else if(file===brows.file){
      assert.equal(city,'barcelona',label);
      assert.match(body,/Barcelona/);
      assert.doesNotMatch(body,/Granollers/i);
      if(brows.codes.includes(service))assert.equal(message,brows.message(city,service),label);
      browLinks++;
    }else if(file===brows.granollers&&attr(tag,'data-cta-position')==='faq-'+service){
      assert.equal(city,'granollers',label);
      assert(['mantenimiento-cejas','diseno-cejas','tinte-hibrido',...brows.codes].includes(service),label);
      assert.equal(href,tarifa(city,service).url,label);
      browLinks++;
    }else if(file===facial){
      assert.equal(city,'barcelona',label);
      assert.match(body,/Barcelona ciudad/);
      assert.doesNotMatch(body,/Granollers/i);
      facialLinks++;
    }else if(/^directo-densidad-(barcelona|guia)$/.test(attr(tag,'data-cta-position'))){
      assert.equal(attr(tag,'data-fixed-consultation'),'',label);
      assert.equal(attr(tag,'data-contact-intent'),'valuation',label);
      assert.equal(city,'barcelona',label);
      assert.equal(service,'capilar-femenino',label);
      assert.match(body,/valoración gratuita.*Barcelona ciudad.*Densidad capilar femenina \(Desde 790 €\)/);
      direct++;
    }else if(/^(directo-|reserva-local-)/.test(attr(tag,'data-cta-position'))){
      assert.equal(attr(tag,'data-fixed-consultation'),'',label);
      assert.equal(attr(tag,'data-contact-intent'),'appointment',label);
      assert(towns.includes(city),label);
      assert(body.includes(city==='barcelona'?'Barcelona ciudad':'Granollers'),label);
      assert.match(body,/\d+ €/);
      direct++;
    }
    if(rate!==undefined){
      assert(cards.has(file),label+': tarifa fuera de carta');
      assert.equal(service,rate,label+': servicio distinto de la tarifa');
      assert.equal(attr(tag,'data-contact-intent'),tarifa('granollers',service).intent,label+': intención de la tarifa local');
      assert(!prices.has(rate),label+': tarifa duplicada');
      const target=id||lists.at(-1),jump=base+file+'#'+target;
      assert(target&&ids.get(target)===1,label+': falta ancla única para '+rate);
      assert(llms.includes(']('+jump+')'),label+': falta en llms.txt '+jump);
      const line=llms.split('\n').find(l=>l.includes(']('+jump+')')&&l.includes('[WhatsApp Barcelona]'));
      const local=new URL(line.match(/\[WhatsApp Granollers\]\(([^)]+)\)/)[1]);
      assert.equal(local.origin+local.pathname,'https://wa.me/34624011715');
      assert.deepEqual([...local.searchParams.keys()],['text']);
      const gr=file==='smile.html'?new URL(attr(tag,'data-href-granollers')).searchParams.get('text'):message;
      assert.equal(local.searchParams.get('text'),gr,label+': contacto Granollers distinto de la carta');
      assert.equal(line.split('[WhatsApp Granollers]').length,2,label+': contacto duplicado');
      const alternate=new URL(line.match(/\[WhatsApp Barcelona\]\(([^)]+)\)$/)[1]);
      assert.equal(alternate.origin+alternate.pathname,'https://wa.me/34624011715');
      assert.deepEqual([...alternate.searchParams.keys()],['text']);
      const bcn=alternate.searchParams.get('text');
      if(file==='smile.html')assert.equal(new URL(attr(tag,'data-href-barcelona')).searchParams.get('text'),bcn,label);
      assert.match(bcn,brows.codes.includes(service)?/Barcelona/:/Barcelona ciudad/);
      assert.doesNotMatch(bcn,/granollers/i);
      assert.equal(bcn,messagesBarcelona.get(service),label+': mensaje de Barcelona distinto de su última tarifa publicada');
      assert(bcn.endsWith('WEB-'+service.toUpperCase()+'-BARCELONA-DIRECTO-O-DESCONOCIDO'),label);
      approvedRates.set(service,amounts(bcn));
      assert(!allRates.has(jump),label+': dos tarifas comparten ancla');
      allRates.add(jump);
      prices.add(rate);
    }
    if(chosen&&cards.has(file)){
      assert.equal(ids.get(id),1,label+': ancla de ciudad duplicada');
      assert(llms.includes(']('+base+file+'#'+id+')'),label+': falta la cita por ciudad en llms.txt');
      assert.equal(attr(tag,'data-studio-city'),chosen,label+': destino de ciudad');
      assert.equal(market,chosen.toUpperCase(),label+': referencia de ciudad');
      assert(body.includes(chosen==='barcelona'?'Barcelona':'Granollers'),label+': ciudad ausente');
      assert(!body.includes(chosen==='barcelona'?'Granollers':'Barcelona'),label+': dos destinos en una cita');
      places.add(chosen);
    }
  }
  if(file===carta)assert.deepEqual(prices,new Set([...messagesBarcelona.keys(),'retirada-extensiones']),file);
  else assert.equal(prices.size,cards.get(file)||0,file+': número de tarifas');
  if(cards.has(file)){
    assert.deepEqual(places,new Set(towns),file+': faltan citas por estudio');
    cityLinks+=places.size;
  }
  if(count)withRoutes++;
  total+=count;
}
assert.equal(allRates.size,87);
assert.equal(approvedRates.size,messagesBarcelona.size);
assert.equal(professional,4);
assert.equal(direct,20); // 14 citas, dos valoraciones en Barcelona y cuatro alternativas sin script.
assert.equal(facialLinks,10); // Incluye el enlace de higiene masculina de Barcelona.
assert.deepEqual(barcelonaIntents.sort(),['appointment','appointment','appointment','appointment','appointment','valuation']);
assert.equal(barcelonaRates.size,12);
const catalogueCodes={'pelo-a-pelo':'primera-puesta','freckles-barcelona':'signature-freckles','limpieza-facial':'kbeauty'};
for(const [service,values] of barcelonaRates)assert.deepEqual(values,approvedRates.get(catalogueCodes[service]||service),service+': precio de Barcelona distinto de la carta');
assert(browLinks>=3);
assert.equal(total-feedback-professional-direct-facialLinks-browLinks-barcelonaIntents.length-barcelonaRates.size-linksBarcelona,675); // + retirada en la FAQ de Barcelona
assert.equal(cityLinks,16);
assert.equal(feedback,1);
assert(withRoutes>=55,'Han desaparecido enlaces de contacto de una página');
console.log('PASS: '+files.length+' HTML, '+(total-feedback-professional)+' WhatsApp con referencia, '+professional+' profesionales, '+feedback+' posvisita; '+cards.size+' cartas, '+allRates.size+' anclas de tarifa en llms.txt y '+cityLinks+' contactos por estudio.');
