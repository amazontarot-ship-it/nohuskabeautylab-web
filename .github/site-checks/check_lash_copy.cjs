'use strict';
// Deliberately independent of the generator, price functions and WhatsApp builders.
// Reads a built review tree. No browser, network, Analytics requests or messages.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const site='https://nohuska.com';
const files={
 es:'/tratamientos/extensiones-pestanas-',
 en:'/en/eyelash-extensions-',
 ca:'/ca/extensions-pestanyes-'
};
const scope=['barcelona','granollers'].flatMap(city=>Object.keys(files)
 .filter(lang=>city==='barcelona'||lang!=='es').map(lang=>({city,lang,pathname:files[lang]+city+'.html'})));
const contract={
 barcelona:{name:'Barcelona',address:'Carrer de Provença, 238',zip:'08008',branch:'#barcelona',rates:[65,40,20]},
 granollers:{name:'Granollers',address:'Avinguda Sant Esteve, 40',zip:'08402',branch:'#business',rates:[55,35,15]}
};
const codes=['primera-puesta','extensiones-natural','extensiones-volumen','relleno','retirada-extensiones','extensiones-pestanas'];
const modalities=['extensiones_primera_puesta','extensiones_natural','extensiones_volumen','relleno_extensiones','retirada_extensiones','valoracion_extensiones'];
const exact={
 es:[
  'Hola, Nohuska Beauty Lab Barcelona. Me gustaría reservar una primera puesta de extensiones de pestañas por 65 €, con volumen y efecto personalizados sin suplementos. ¿Qué disponibilidad tenéis en Carrer de Provença, 238?',
  'Hola, Nohuska Beauty Lab Barcelona. Me gustaría ponerme extensiones de pestañas con un acabado natural por 65 €. ¿Podéis orientarme y decirme qué disponibilidad tenéis?',
  'Hola, Nohuska Beauty Lab Barcelona. Me interesa una primera puesta de extensiones de pestañas con volumen personalizado por 65 €. ¿Qué disponibilidad tenéis?',
  'Hola, Nohuska Beauty Lab Barcelona. Me gustaría consultar disponibilidad para un relleno de extensiones de pestañas por 40 €. ¿Podéis orientarme?',
  'Hola, Nohuska Beauty Lab Barcelona. Me gustaría solicitar una retirada de extensiones de pestañas por 20 €. ¿Qué disponibilidad tenéis?',
  'Hola, Nohuska. Me gustaría ponerme extensiones de pestañas, pero no sé qué efecto me favorecería más. Quisiera solicitar orientación personalizada en vuestra sede de Barcelona. ¿Podéis ayudarme?'
 ],
 en:['Hello Nohuska Beauty Lab Barcelona. I would like to book a full set of eyelash extensions for €65, including my choice of available volume and style at no extra charge. Could you please let me know your availability?']
};
const attr=(s,key)=>s.match(new RegExp('\\s'+key+'="([^"]*)"'))?.[1].replaceAll('&amp;','&');
const plain=s=>s.replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replaceAll('&nbsp;',' ').replace(/\s+/g,' ').trim();
const decode=s=>s.replace(/(?:%[0-9A-F]{2})+/gi,t=>decodeURIComponent(t));
function check(read){
 const qa=['# Extensiones · preguntas y respuestas verificadas','','Estas cinco páginas son borradores, no publicaciones. Se cotejó cada respuesta visible con su copia en JSON-LD. Las preguntas comunes se mantienen por sede para contrastar precios y ubicaciones.'];
 const wa=['# Extensiones · destinos de WhatsApp','','Borradores de revisión. Cada enlace abre un mensaje precargado en el teléfono oficial. Se comprobaron los textos y referencias sin enviarlos. El canal de origen se conserva como desconocido salvo identificación real. Las cifras de enlaces no representan solicitudes.'];
 const counts={pages:0,faq:0,wa:0,destinations:0,exact:0,offers:0,internal:0,phones:0};
 const titles=new Set(),descriptions=new Set();
 for(const {city,lang,pathname} of scope){
  const html=read(pathname),url=site+pathname,doc=contract[city],branch=site+'/'+doc.branch;
  const price=n=>lang==='en'?'€'+n:n+' €';
  assert.ok(html.includes('<html lang="'+lang+'">'),pathname);
  assert.doesNotMatch(decode(html),/\b(?:bajos|baixos|ground floor)\b|click[- +]?lash|booksy|treatwell|aggregateRating|noindex|nofollow|(?:desde|from|des de)\s*(?:€\s*)?65\b/i,pathname);
  const title=html.match(/<title>(.+?)<\/title>/)[1],desc=attr(html.match(/<meta [^>]+name="description"[^>]*>/)[0],'content');
  for(const s of [title,desc])assert(s.includes(doc.name)&&s.includes(price(doc.rates[0])),pathname+' · '+s);
  assert(desc.length<=160&&desc.length>=100,pathname);
  assert(!titles.has(title)&&!descriptions.has(desc),pathname+' · duplicado');
  titles.add(title);descriptions.add(desc);
  assert.equal(html.match(/<h1\b/g)?.length,1,pathname);
  assert(plain(html.match(/<h1\b[^>]*>[^]*?<\/h1>/)[0]).includes(doc.name),pathname);
  const links=html.match(/<link [^>]+>/g);
  assert.deepEqual(links.filter(t=>attr(t,'rel')==='canonical').map(t=>attr(t,'href')),[url]);
  const alternates=links.filter(t=>attr(t,'hreflang'));
  assert.equal(alternates.length,4,pathname+' · hreflang');
  for(const code of ['es','ca','en','x-default']){
   const other=files[code==='x-default'?'es':code]+city+'.html';
   assert.equal(attr(alternates.find(l=>attr(l,'hreflang')===code)||'','href'),site+other,pathname+' · '+code);
   if(code!==lang&&code!=='x-default'){
    assert(html.includes('hreflang="'+code+'" href="'+other+'"'),pathname+' · enlace visible '+code);
    assert((read(other).match(/<link [^>]+>/g)||[]).some(t=>attr(t,'hreflang')===lang&&attr(t,'href')===url),other+' · reciprocidad '+lang);
   }
  }
  const main=plain(html.match(/<main\b[^>]*>([^]*?)<\/main>/)[1]);
  assert(main.includes(doc.address+', '+doc.zip+' '+doc.name),pathname);
  assert.doesNotMatch(main,/al llegar, pregunta|when you arrive, please ask|quan arribis, demana/i,pathname);
  if(city==='barcelona')assert.match(main,/indicaciones de acceso|access details|indicacions d’accés/,pathname);
  assert(main.includes('90 min')&&main.includes('Valentina')&&main.includes('2–3'),pathname);
  for(const amount of doc.rates)assert(main.includes(price(amount)),pathname+' · '+amount);
  // The Granollers comparison FAQ links to three non-extension treatments.
  // Validate price, language and tariff row before excluding just these links.
  let extensions=html.match(/<main\b[^>]*>([^]*?)<\/main>/)[1];
  if(city==='granollers' && lang!=='es'){
   const card=lang==='ca'?'/ca/tractaments-preus-granollers.html':'/en/treatments-prices-granollers.html';
   for(const [code,n] of [['tinte-pestanas',10],['lifting-sin-tinte',45],['lifting-con-tinte',55]]){
    const ref=card+'#tarifa-'+code;
    const links=[...extensions.matchAll(/<a [^>]+>[^<]+<\/a>/g)].filter(m=>attr(m[0],'href')===ref);
    assert.equal(links.length,1,ref);
    const phrase=links[0][0]+(lang==='ca'&&code==='tinte-pestanas'?' costa 10 €':'');
    assert.ok(extensions.includes(phrase),ref);
    assert.deepEqual(plain(phrase).match(/€\d+|\d+\s*€/g),[price(n)],ref);
    const row=read(card).split('<li id="tarifa-'+code+'">')[1].split('</li>')[0];
    assert.ok(plain(row).includes(price(n)),ref);
    extensions=extensions.replace(phrase,'');
   }
  }
  const amounts=[...plain(extensions).matchAll(/€(\d+)|(\d+)\s*€/g)].map(m=>Number(m[1]||m[2]));
  assert(amounts.every(n=>doc.rates.includes(n)),pathname+' · importe de otra sede: '+amounts);
  assert.equal(amounts[0],doc.rates[0],pathname+' · importe destacado');
  if(city==='barcelona')assert.match(main,/sin suplementos|no extra charge|sense suplements/i,pathname);
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,pathname+' · id duplicado');
  const opposite=files[lang]+(city==='barcelona'?'granollers':'barcelona')+'.html';
  const bodyTag=html.match(/<body\b[^>]*>/)[0];
  assert.equal(attr(bodyTag,'data-sede'),city);
  assert.equal(attr(bodyTag,'data-cambio-defecto'),opposite);
  const anchorMap=new URLSearchParams(attr(bodyTag,'data-cambio-anclas'));
  for(const id of ['primera-puesta','pelo-a-pelo','volumen','relleno','retirada','valoracion-gratuita','reservar','precios','cuidados-extensiones','resultados']){
   assert(ids.includes(id),pathname+' #'+id);
   assert.equal(anchorMap.get(id),opposite+'#'+id,pathname+' · cambio '+id);
   assert(read(opposite).includes('id="'+id+'"'),opposite+' #'+id);
  }
  const actions=new Map();
  for(const a of html.match(/<a\b[^>]*>/g)){
   const href=attr(a,'href');if(!href)continue;
   const dest=new URL(href,url);
   if(a.includes('data-cambio-tratamiento'))assert.equal(dest.pathname,opposite,pathname+' · cambio de sede');
   if(dest.origin===site){
    const target=read(dest.pathname==='/'?'/index.html':dest.pathname);
    if(dest.hash)assert(target.includes('id="'+decodeURIComponent(dest.hash.slice(1))+'"'),pathname+' → '+href);
    counts.internal++;
   }
   if(dest.protocol==='tel:'){
    assert.equal(href,'tel:+34624011715');
    assert.equal(attr(a,'data-studio-city'),city);
    assert.equal(attr(a,'data-service'),'extensiones-pestanas');
    counts.phones++;
   }
   if(dest.hostname!=='wa.me')continue;
   const code=attr(a,'data-service'),idx=codes.indexOf(code);
   assert(idx!==-1,code);
   assert.equal(attr(a,'data-studio-city'),city);
   assert.equal(attr(a,'data-extension-type'),modalities[idx]);
   assert.equal(attr(a,'data-contact-intent'),idx===5?'valuation':'appointment');
   assert(a.includes('data-web-reference')&&a.includes('data-fixed-consultation'),a);
   assert.equal(dest.origin+dest.pathname,'https://wa.me/34624011715');
   assert.deepEqual([...dest.searchParams.keys()],['text']);
   const [msg,ref]=dest.searchParams.get('text').split('\n\nReferencia: ');
   assert.equal(ref,('WEB-'+code+'-'+city+(lang==='es'?'':'-'+lang)+'-DIRECTO-O-DESCONOCIDO').toUpperCase());
   assert(msg.includes(doc.name)&&!msg.includes(city==='barcelona'?'Granollers':'Barcelona'),msg);
   if(idx<5)assert(msg.includes(price(doc.rates[[0,0,0,1,2][idx]])),msg);
   else assert(!msg.includes('€'),msg);
   if(city==='barcelona'&&exact[lang]?.[idx]){assert.equal(msg,exact[lang][idx]);counts.exact++}
   if(actions.has(code))assert.equal(actions.get(code).href,href,pathname+' '+code);
   actions.set(code,{msg,ref,href});
   counts.wa++;
  }
  assert.equal(actions.size,6,pathname+' · modalidades');
  counts.destinations+=actions.size;
  const nodes=[...html.matchAll(/<script [^>]*type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)].flatMap(m=>JSON.parse(m[1])['@graph']);
  assert.equal(nodes.find(n=>n['@type']==='WebPage').url,url);
  const studio=nodes.find(n=>n['@id']===branch);
  assert.equal(studio.address.streetAddress,doc.address);
  assert.equal(studio.address.postalCode,doc.zip);
  assert.equal(studio.telephone,'+34624011715');
  const services=nodes.filter(n=>n['@type']==='Service');
  assert.equal(services.length,3,pathname);
  for(const [i,id] of ['primera-puesta','relleno','retirada'].entries()){
   const service=services.find(n=>n.url===url+'#'+id),offer=service.offers;
   assert.equal(service.provider['@id'],branch);
   assert.equal(offer.seller['@id'],branch);
   assert.equal(offer.itemOffered['@id'],service['@id']);
   assert.equal(offer.priceCurrency,'EUR');
   assert.equal(Number(offer.price),doc.rates[i]);
   assert.equal(offer.url,service.url);
   assert.equal(service.potentialAction.target,actions.get(codes[[0,3,4][i]]).href);
   counts.offers++;
  }
  const questions=nodes.find(n=>n['@type']==='FAQPage').mainEntity;
  const visible=[...html.matchAll(/<details\b[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g)].map(m=>[plain(m[1]),plain(m[2])]);
  assert(visible.length>=14);
  assert.equal(new Set(visible.map(q=>q[0])).size,visible.length);
  assert.deepEqual(visible,questions.map(q=>[q.name,q.acceptedAnswer.text]),pathname+' · FAQ/JSON-LD');
  counts.faq+=visible.length;counts.pages++;
  const heading='## '+doc.name+' · '+lang.toUpperCase()+'\n\nRuta prevista: '+pathname;
  qa.push('',heading);
  visible.forEach(([q,a],i)=>qa.push('','**'+(i+1)+'. '+q+'**','',a));
  wa.push('',heading);
  for(const code of codes){
   const {msg,href,ref}=actions.get(code);
   wa.push('','### '+code,'',msg,'','Referencia: '+ref,'','[Abrir borrador en WhatsApp]('+href+')');
  }
 }
 return {counts,faq:qa.join('\n')+'\n',wa:wa.join('\n')+'\n'};
}
module.exports={check};
if(require.main===module){
 assert(process.argv[2],'node scripts/check_lash_copy.cjs ../../outputs/fase3-lash/revision [--anexos]');
 const root=fs.realpathSync(process.argv[2]);
 const cache=new Map();
 const report=check(pathname=>{
  if(!cache.has(pathname))cache.set(pathname,fs.readFileSync(path.join(root,pathname),'utf8'));
  return cache.get(pathname);
 });
 if(process.argv.includes('--anexos')){
  const target=path.resolve(__dirname,'../../../outputs/fase3-lash');
  assert.equal(root,path.join(target,'revision'),'Los anexos solo se emiten en la carpeta de revisión');
  fs.writeFileSync(path.join(target,'faq-extensiones.md'),report.faq,'utf8');
  fs.writeFileSync(path.join(target,'whatsapp-extensiones.md'),report.wa,'utf8');
 }
 console.log('PASS · comprobación estática de fichas de extensiones:',report.counts);
}
