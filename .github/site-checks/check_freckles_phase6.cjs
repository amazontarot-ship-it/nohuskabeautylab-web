'use strict';

// Independent contract for the generated files. No imports from the builder,
// network, browser, Analytics, WhatsApp or mutations of the working tree.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const site = 'https://nohuska.com';
const whatsapp = 'https://wa.me/34624011715';
const cities = {
  granollers: {
    city: 'Granollers', branch: site + '/#business', postal: '08402', street: 'Avinguda Sant Esteve, 40',
    rates: [190,65,110,150,297,350,297], es: 'tratamientos/micropigmentacion-pecas-granollers.html'
  },
  barcelona: {
    city: 'Barcelona', branch: site + '/#barcelona', postal: '08008', street: 'Carrer de Provença, 238',
    rates: [199,69,119,159,325,375,325], es: 'tratamientos/freckles-barcelona.html'
  }
};
const words = {
  es: { appointment:/pedir cita|reservar/i, valuation:/valoración (?:personalizada )?gratuita/i, from:/desde|parte de/i, free:/gratuita/i, topic:/micropigmentación de pecas/i },
  en: { appointment:/book (?:an appointment|a|the|my)/i, valuation:/free (?:personalised )?consultation/i, from:/from|starting at/i, free:/free/i, topic:/freckle tattoo/i },
  ca: { appointment:/reservar (?:una )?cita/i, valuation:/valoració (?:personalitzada )?gratuïta/i, from:/des de/i, free:/gratuïta/i, topic:/micropigmentació de pigues/i }
};
const treatments = ['signature-freckles','beauty-spot','pack-duo','pack-fortuna','blush','contouring','ojeras'];
const names = [/Signature Freckles/i,/Beauty Spot|lunar de la suerte|beauty mark/i,/D[uú]o/i,/Fortuna/i,/blush/i,/contouring/i,/ojeras|under.eye|ulleres/i];
const minimum = new Set([0,4,5,6]);
const consultations = ['valoracion-gratuita','valoracion-lunares'];
const zones = ['pecas-nariz','pecas-mejillas','pecas-full-face'];
const forbidden = /\b(?:bajos|baixos|ground floor|puerta interior|Carolina Alfonzo|Booksy|Treatwell)\b/i;
const documents = new Map(), errors = new Set();
const counts = {pages:0,offers:0,faq:0,whatsapp:0,links:0,phone:0};
function read(file) {
  if (!documents.has(file)) documents.set(file,fs.readFileSync(path.join(root,file),'utf8'));
  return documents.get(file);
}
function routes(key) {
  return {es:cities[key].es, en:'en/freckles-tattoo-'+key+'.html', ca:'ca/micropigmentacio-pigues-'+key+'.html'};
}
const attr = (tag,name) => tag.match(new RegExp('\\s'+name+'="([^"]*)"'))?.[1]?.replaceAll('&amp;','&');
const plain = html => html.replace(/<\/(?:p|li|div|summary)>/g,' ').replace(/<[^>]+>|&shy;/g,'').replaceAll('&amp;','&').replace(/\s+/g,' ').trim();
const amounts = text => [...text.matchAll(/€\s*(\d+)|(\d+)\s*€/g)].map(m=>Number(m[1]||m[2]));
const many = value => [value].flat().filter(Boolean);
const hasId = (html,id) => html.split(' id="'+id+'"').length===2;
const urlFor = file => site + '/' + file;
const publicText = raw => raw.replace(/(?:%[0-9a-f]{2})+/gi,part=>{
  try { return decodeURIComponent(part); } catch { return part; }
});
function check(file,test,detail) {
  if (!test) errors.add(file+': '+detail);
}
function checkLink(file,href) {
  const u = new URL(href,urlFor(file));
  if (u.origin!==site) return;
  const target = decodeURIComponent(u.pathname.slice(1)) + (u.pathname.endsWith('/')?'index.html':'');
  if (!fs.existsSync(path.join(root,target))) return check(file,false,'falta destino '+href);
  if (u.hash) check(file,hasId(read(target),decodeURIComponent(u.hash.slice(1))),'ancla inexistente o duplicada '+href);
  counts.links++;
}

function checkMessages(file,html,key,lang) {
  const {city,rates} = cities[key];
  const anchors = html.match(/<a\b[^>]*>/g)||[];
  const messages = new Map(), seen = new Set();
  for (const tag of anchors) {
    const href = attr(tag,'href');
    if (!href) continue;
    checkLink(file,href);
    if (href.startsWith('tel:')) {
      check(file,href==='tel:+34624011715','teléfono incorrecto');
      counts.phone++;
    }
    if (!/wa\.me|whatsapp\.com/.test(href) && attr(tag,'data-f6')===undefined) continue;
    const url = new URL(href);
    const msg = url.searchParams.get('text') || '';
    const service = attr(tag,'data-service'), i = treatments.indexOf(service);
    const intent = attr(tag,'data-contact-intent'), type = attr(tag,'data-freckle-type');
    const code = attr(tag,'lang') || lang;
    const label = [attr(tag,'id'),service,code,intent].filter(Boolean).join(' · ');
    const test = (ok,note) => check(file,ok,'WhatsApp '+label+' · '+note);
    test(href.startsWith(whatsapp+'?') && [...url.searchParams.keys()].join()==='text' && !url.hash,'destino');
    test(i>=0 && ['appointment','valuation'].includes(intent) && !!words[code],'servicio, intención o idioma');
    if (i<0 || !words[code]) continue;
    test(attr(tag,'data-studio-city')===key && attr(tag,'data-freckle-location')===key,'atributos de sede');
    const zone = type?.replaceAll('_','-');
    const ref = zones.includes(zone)?zone:service;
    const kind = intent==='appointment'?'RESERVA':'VALORACION';
    const suffix = '\n\nReferencia: WEB-'+[ref,key,code,kind,'DIRECTO-O-DESCONOCIDO'].join('-').toUpperCase();
    test(msg.endsWith(suffix) && msg.split('Referencia:').length===2,'referencia');
    const body = msg.split('\n\nReferencia:')[0];
    test(body.includes('Nohuska Beauty Lab '+city) && body.includes('Valentina') &&
      !body.includes(key==='barcelona'?'Granollers':'Barcelona') && !forbidden.test(body),'identidad o ubicación');
    test(words[code][intent]?.test(body) && names[i].test(body),'idioma, petición o técnica');
    test(amounts(body).join()===String(rates[i]) && words[code].from.test(body)===minimum.has(i),'precio fijo/mínimo');
    const expectedType = i===0 ? (intent==='appointment'?'freckles_'+key:'valoracion_pecas') : service.replaceAll('-','_');
    if (zones.includes(zone)) test(service==='signature-freckles' && intent==='valuation' &&
      (!attr(tag,'id') || attr(tag,'id')===zone),'zona');
    else test(type===expectedType || (i===1 && intent==='valuation' && type==='valoracion_lunares'),'modalidad de medición');
    if (code===lang) seen.add(ref+'-'+intent);
    messages.set(href,{service,intent,code});
    counts.whatsapp++;
  }
  for (const service of treatments) for (const intent of ['appointment','valuation']) {
    check(file,seen.has(service+'-'+intent),service+' sin '+intent);
  }
  for (const zone of zones) check(file,seen.has(zone+'-valuation'),zone+' sin valoración');
  check(file,anchors.some(a=>attr(a,'href')==='tel:+34624011715'),'sin teléfono');
  for (const [id,intent] of [['reservar','appointment'],['valoracion','valuation']]) {
    const tag=anchors.find(a=>attr(a,'id')===id);
    const msg=tag && messages.get(attr(tag,'href'));
    check(file,msg?.service==='signature-freckles' && msg?.intent===intent && msg?.code===lang,'destino de #'+id);
  }
  return messages;
}

function checkSchema(file,graph,key,lang,links) {
  const {branch,rates} = cities[key];
  const services = graph.filter(n=>n['@type']==='Service');
  const catalog = graph.find(n=>n['@type']==='OfferCatalog')?.itemListElement || [];
  check(file,services.length===9 && catalog.length===9,'7 tratamientos y 2 valoraciones en catálogo');
  const ids = [...treatments,...consultations];
  for (const [i,id] of ids.entries()) {
    const validate = (ok,note) => check(file,ok,'JSON-LD #'+id+' · '+note);
    const service = services.find(n=>n.offers?.url===urlFor(file)+'#'+id);
    validate(service,'ausente');
    if (!service) continue;
    const offer = service.offers, free = i>=treatments.length, amount = free?0:rates[i];
    const channel = service.availableChannel;
    const serviceName = free?treatments[i-treatments.length]:id;
    validate(offer['@type']==='Offer' && offer.itemOffered?.['@id']===service['@id'] &&
      catalog.filter(n=>n['@id']===offer['@id']).length===1,'relación de la oferta');
    validate(many(service.provider).some(n=>n['@id']===branch) && offer.seller?.['@id']===branch &&
      offer.availableAtOrFrom?.['@id']===branch && channel?.serviceLocation?.['@id']===branch, 'sede');
    validate(offer.priceCurrency==='EUR' && (minimum.has(i)
      ? Number(offer.priceSpecification?.minPrice)===amount && offer.price===undefined && offer.priceSpecification?.priceCurrency==='EUR'
      : Number(offer.price)===amount && offer.priceSpecification?.minPrice===undefined), 'importe o tipo de precio');
    validate(free ? words[lang].free.test(offer.name) : names[i].test(offer.name),'nombre de la oferta');
    checkLink(file,offer.url);
    checkLink(file,channel.serviceUrl);
    const seen = new Set();
    for (const action of many(service.potentialAction)) {
      const match = links.get(action.target);
      validate(action['@type']==='CommunicateAction' && action.recipient?.['@id']===branch &&
        match?.service===serviceName && match?.code===lang, 'la acción no coincide con un enlace visible');
      if (match) seen.add(match.intent);
    }
    const purchase = offer.potentialAction;
    validate(seen.has('valuation') && (free ? seen.size===1 : seen.has('appointment')), 'tipos de acción');
    validate(purchase?.recipient?.['@id']===branch && many(service.potentialAction).some(a=>a.target===purchase?.target) &&
      links.get(purchase?.target)?.intent===(free?'valuation':'appointment'), 'intención de la oferta');
    counts.offers++;
  }
}

function checkFAQ(file,main,faq,key,lang,links) {
  const {rates} = cities[key], test = (ok,msg)=>check(file,ok,'FAQ · '+msg);
  const items = [...main.matchAll(/<details\b[^>]*>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)];
  test(items.length>=7 && items.length===faq.length,'número de preguntas');
  const text = items.map(([,q,a],j)=>{
    test(plain(q)===faq[j]?.name && plain(a)===faq[j]?.acceptedAnswer?.text, 'divergencia en '+plain(q));
    counts.faq++;
    return plain(a);
  }).join(' ');
  const savings = [2*rates[1]-rates[2],3*rates[1]-rates[3]];
  const prices = amounts(text);
  test(words[lang].free.test(text), 'falta valoración gratuita');
  const firstRate = lang==='en'?'€'+rates[0]:rates[0]+' €';
  test(new RegExp('(?:desde|parte de|des de|from|starting at) '+firstRate,'i').test(text),'mínimo de Signature Freckles');
  const rows = [...main.matchAll(/<p><strong>([^<]*€[^<]*)<\/strong>([\s\S]*?)<\/p>/g)];
  for (const [i,service] of treatments.entries()) {
    if (i===0) continue;
    const row=rows.find(([,label])=>names[i].test(label));
    test(row && amounts(row[1]).join()===String(rates[i]) &&
      words[lang].from.test(row[1])===minimum.has(i), 'precio con nombre de '+service);
    if (!row) continue;
    const choices=[...row[2].matchAll(/<a\b[^>]*>/g)].map(([a])=>links.get(attr(a,'href')));
    test(choices.length===2 && ['valuation','appointment'].every(intent=>choices.some(
      m=>m?.service===service && m.intent===intent && m.code===lang)), 'botones de '+service);
  }
  for (const rate of new Set([...rates,...savings])) {
    test(prices.filter(p=>p===rate).length>=rates.filter(p=>p===rate).length && prices.includes(rate),'falta tarifa o ahorro '+rate);
  }
  for (const p of amounts(plain(main))) test([...rates,...savings].includes(p),'importe inesperado en el texto visible: '+p);
}

function checkPage(file,key,lang) {
  const html = read(file), url = urlFor(file), {city,branch,street,postal} = cities[key];
  const test = (ok,msg)=>check(file,ok,msg);
  const head = html.split('</head>')[0];
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
  const page = graph.find(n=>n['@type']==='WebPage');
  const salon = graph.find(n=>n['@id']===branch);
  const title = plain(head.match(/<title>(.+?)<\/title>/)[1]);
  const description = attr(head.match(/<meta [^>]+name="description"[^>]*>/)[0],'content');
  const heading = [...main.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)];
  test(!forbidden.test(publicText(html)),'identidad o detalle de acceso no permitido');
  test(plain(main).includes(street+', '+postal+' '+city),'dirección pública de la sede');
  test(head.includes('<html lang="'+lang+'"') && heading.length===1 && [title,plain(heading[0][1])].every(h=>h.includes(city)&&words[lang].topic.test(h)), 'idioma, título o H1');
  test(head.includes('content="'+url+'" property="og:url"') && page.url===url &&
    page.inLanguage===lang && page.name===title && page.description===description, 'WebPage y cabecera');
  test(!/\bnoindex\b|\bnofollow\b/i.test(head) && head.includes('name="robots"'),'indexación');
  const tags = head.match(/<link\b[^>]+>/g)||[];
  test(tags.filter(tag=>attr(tag,'rel')==='canonical').map(tag=>attr(tag,'href')).join()===url,'canónica');
  const alternates=tags.filter(tag=>attr(tag,'hreflang'));
  const files=routes(key);
  const other=key==='barcelona'?'granollers':'barcelona';
  const switchPath='/'+routes(other)[lang];
  const body=html.match(/<body\b[^>]*>/)[0];
  const changes=new URLSearchParams(attr(body,'data-cambio-anclas'));
  test(attr(body,'data-sede')===key && attr(body,'data-cambio-defecto')===switchPath,'sede de origen/destino');
  test((html.match(/<a\b[^>]*data-cambio-tratamiento[^>]*>/g)||[]).some(a=>
    attr(a,'href')===switchPath && attr(a,'data-cambio-sede')===other),'selector de sede');
  for (const id of [...treatments,...consultations,'precios','reservar','valoracion','resultados']) {
    test(changes.get(id)===switchPath+'#'+id,'cambio de sede para #'+id);
  }
  for (const [id,dest] of changes) {
    test(hasId(html,id),'origen de cambio de sede #'+id);
    checkLink(file,dest);
  }
  test(alternates.length===4,'alternativas de idioma');
  for (const [code,target] of Object.entries({...files,'x-default':files.es})) {
    test(alternates.some(t=>attr(t,'rel')==='alternate' && attr(t,'hreflang')===code && attr(t,'href')===urlFor(target)),'hreflang '+code);
    if (code!==lang && code!=='x-default') test((main.match(/<a\b[^>]*>/g)||[]).some(
      a=>attr(a,'hreflang')===code && attr(a,'href')==='/'+target), 'enlace de idioma '+code);
  }
  test(salon?.telephone==='+34624011715' && salon.address?.streetAddress===street && salon.address?.addressLocality===city &&
    salon.address?.postalCode===postal,'teléfono o dirección del estudio');
  for (const id of [...treatments,...consultations,...zones,'precios','reservar','valoracion']) test(hasId(html,id),'falta o se repite #'+id);
  for (const tag of html.match(/<(?:img|source|video|script)\b[^>]+>/g)||[]) {
    for (const name of ['src','poster']) if (attr(tag,name)) checkLink(file,attr(tag,name));
  }
  const links=checkMessages(file,html,key,lang);
  checkFAQ(file,main,graph.find(n=>n['@type']==='FAQPage').mainEntity,key,lang,links);
  checkSchema(file,graph,key,lang,links);
  const map=read('sitemap.xml').match(/<url>[\s\S]*?<\/url>/g).filter(b=>b.includes('<loc>'+url+'</loc>'));
  check('sitemap.xml',map.length===1 && map[0].includes('<image:loc>'+page.primaryImageOfPage.contentUrl+'</image:loc>'),'ficha o imagen '+file);
  const llms=read('llms.txt');
  check('llms.txt',llms.includes(url),'sin enlace a '+file);
  if (lang==='es') {
    const row=llms.split('\n').find(l=>l.startsWith('- '+city+' · Signature Freckles '));
    check('llms.txt',row?.includes('desde '+cities[key].rates[0]+' €'), 'precio '+city);
    for(const intent of ['valuation','appointment']) {
      check('llms.txt',[...links].some(([href,m])=>m.service==='signature-freckles' && m.intent===intent &&
        m.code===lang && row?.includes(href)),city+' sin enlace directo '+intent);
    }
  }
  counts.pages++;
}

for (const file of ['llms.txt','sitemap.xml']) check(file,!forbidden.test(publicText(read(file))),'privacidad o perfil externo');
for (const key of Object.keys(cities)) for (const [lang,file] of Object.entries(routes(key))) {
  try { checkPage(file,key,lang); }
  catch (e) { errors.add(file+': '+e.message+' '+e.stack.split('\n')[1]); }
}
if (errors.size) {
  console.error([...errors].join('\n'));
  process.exitCode = 1;
}
console.log(errors.size?'FAIL':'PASS',counts,'· verificaciones locales, sin envíos.');
