'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),base='81d48240025a69cc077fe4b6efc503cf72c42eb3';
const read=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/\r/g,'');
const before=p=>execFileSync('git',['show',base+':'+p],{cwd:root,encoding:'utf8'}).replace(/\r/g,'');
const files=['','tratamientos','guias','pecas'].flatMap(d=>fs.readdirSync(path.join(root,d)).filter(n=>n.endsWith('.html')).map(n=>path.posix.join(d,n)));
const withoutSchema=h=>h.replace(/<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g,'');
const body=h=>withoutSchema(h).slice(withoutSchema(h).search(/<body\b/)).replace(/>\s+</g,'><');
const matches=(h,re)=>[...h.matchAll(re)].map(m=>m[0]);
const visibleChanges=new Set(['tratamientos/cejas-granollers.html','tratamientos/micropigmentacion-cejas-granollers.html','tratamientos/nohuska-natural-brow-granollers.html']);
const confirmedFacialFaq={
 'tratamientos/camuflaje-ojeras-granollers.html':['El precio es a valoración, porque depende del tipo de ojera y de las sesiones. La valoración es gratuita y te damos el presupuesto antes de reservar.','El camuflaje de ojeras tiene un precio desde 297 €. La valoración es gratuita: revisamos si es adecuado para tu caso y confirmamos el presupuesto antes de reservar.'],
 'tratamientos/facial-contouring-granollers.html':['El precio es a valoración, porque depende de las zonas y la intensidad. La valoración es gratuita y te damos el presupuesto antes de reservar.','Facial Contouring tiene un precio desde 350 €, según las zonas y la intensidad. La valoración es gratuita y confirmamos el presupuesto antes de reservar.'],
 'tratamientos/micropigmentacion-blush-granollers.html':['El precio es a valoración, según la zona y la intensidad. La valoración es gratuita y te damos el presupuesto antes de reservar.','La micropigmentación Blush tiene un precio desde 297 €, según la zona y la intensidad. La valoración es gratuita y confirmamos el presupuesto antes de reservar.']
};
const partners='nohuska-partners.html';
const facial=require('./facial_barcelona.cjs');
const browsBCN=require('./test_laminado.cjs').file;
const {carta}=require('./multisede.cjs');
assert(files.includes(partners)&&files.includes(facial.file)&&files.includes('barcelona.html')&&files.includes(browsBCN)&&files.includes(carta)&&files.length===62);
for(const file of files){
 if(file===carta){
   const page=read(file);
   assert.equal(page,require('./carta_barcelona.cjs').render(),file);
   assert.deepEqual(matches(page,/<h1\b[^>]*>[^]*?<\/h1>/g).map(h=>h.replace(/<[^>]+>/g,'')),['Tu carta en Barcelona.']);
   assert(page.includes('href="https://nohuska.com/'+file+'"'));
   continue;
 }
 if(file===browsBCN){
   const page=read(file);
   assert.equal(page,require('./laminado.cjs').render(),file);
   assert.deepEqual(matches(page,/<h1\b[^>]*>[^]*?<\/h1>/g).map(h=>h.replace(/<[^>]+>/g,'')),['Laminado de cejas en Barcelona']);
   assert(page.includes('href="https://nohuska.com/'+file+'"'));
   continue; // Ficha nueva, sin versión anterior.
 }
 if(file==='barcelona.html'){
   const page=read(file);
   assert.equal(page,require('./barcelona.cjs').render(),file);
   assert.deepEqual(matches(page,/<h1\b[^>]*>[^]*?<\/h1>/g).map(h=>h.replace(/<[^>]+>/g,'')),['Nohuska Beauty Lab Barcelona']);
   assert(page.includes('href="https://nohuska.com/barcelona.html"'));
   continue;
 }
 if(file===facial.file){
   const page=read(file);
   assert.equal(page,facial.render(),file);
   assert.deepEqual(matches(page,/<h1\b[^>]*>[^]*?<\/h1>/g),['<h1>Limpieza facial en Barcelona</h1>']);
   assert(page.includes('href="https://nohuska.com/'+file+'" rel="canonical"'));
   continue; // This page has no historic source.
 }
 if(file===partners){
   const page=read(file);
   assert.equal(require('./partner_profile.cjs').format(file,page),page,'Partner navigation is complete');
   assert.equal(matches(page,/<h1\b/g).length,1);
   assert(!page.includes('data-rate-id='),'No customer rate selector on Partners');
   continue; // No previous version of this B2B page.
 }
 const h=read(file),old=require('./search_profile.cjs').format(file,before(file));
 if(file==='index.html'||file==='tratamientos/micropigmentacion-cejas-granollers.html'){
  const videos=matches(h,/<video\b[^>]*>/g);
  assert.equal(videos.length,file==='index.html'?5:3);
  assert(videos.every(v=>v.includes('loading="lazy"')&&v.includes('preload="none"')&&v.includes('poster="')&&/\scontrols\b/.test(v)),file+': defer posters and retain native video controls');
  const hero=h.match(/<img\b[^>]*>/)[0];
  assert(hero.includes('fetchpriority="high"')&&!hero.includes('loading="lazy"'),file+': primary image stays eager');
  if(file!=='index.html')assert(hero.includes('width="1536" height="1024"'));
 }
 const faq=confirmedFacialFaq[file];
 let expectedBody=faq?body(old).replace(faq[0],faq[1]).replace('Tina y Valentina hacen la valoración.','Valentina realiza la valoración.'):body(old);
 if(['tratamientos/lifting-pestanas-granollers.html','tratamientos/pestanas-granollers.html','tratamientos/guia-tratamientos-nohuska.html','guias/lifting-o-extensiones-pestanas.html'].includes(file)){
  for(const [from,to] of [
   ['Dura entre 45 minutos y 1 hora. La curvatura suele mantenerse unas 6–8 semanas','La cita dura aproximadamente 1 hora. La curvatura suele mantenerse unas 5–6 semanas'],
   ['Entre 6 y 8 semanas, dependiendo del ciclo natural de renovación de tus pestañas y los cuidados posteriores.','Unas 5–6 semanas, dependiendo del ciclo natural de renovación de tus pestañas y los cuidados posteriores. Es una orientación, no una garantía.'],
   ['La cita dura unos 45 minutos sin tinte o aproximadamente 1 hora con tinte vegano.','La cita dura aproximadamente 1 hora, con o sin tinte vegano.'],
   ['No debe confundirse con la cita: unos 45 minutos sin tinte o aproximadamente 1 hora con tinte.','No debe confundirse con la cita: aproximadamente 1 hora, con o sin tinte.'],
   ['unos 45 minutos','aproximadamente 1 hora'],['Curvatura sobre tu pestaña, sin fibras · 45 min aprox.','Curvatura sobre tu pestaña, sin fibras · 1 h aprox.'],
   ['cita de unos <strong>45 minutos</strong>','cita de aproximadamente <strong>1 hora</strong>']
 ])expectedBody=expectedBody.replaceAll(from,to);
 if(file.startsWith('guias/'))expectedBody=require('./comercial.cjs').format(file,expectedBody);
 }
 for(const re of [/<h1\b[\s\S]*?<\/h1>/g,/<link[^>]*rel="canonical"[^>]*>/g,/<(?:img|video|source)\b[^>]*>/g,/<option\b[\s\S]*?<\/option>/g,/href="(?:https:\/\/wa\.me\/|tel:)[^"]*"/g])assert.deepEqual(matches(h,re),matches(old,re),file+': protected identity/contact field');
 assert.deepEqual(matches(body(h),/\d+(?:[.,]\d+)?\s*(?:€|&euro;)/g),matches(expectedBody,/\d+(?:[.,]\d+)?\s*(?:€|&euro;)/g),file+': confirmed visible prices');
 if(!visibleChanges.has(file))assert.equal(body(h),expectedBody,file+': entire visible body unchanged except exact confirmed facial FAQ');
 if(!['smile.html','tratamientos/lifting-pestanas-granollers.html'].includes(file))assert.equal(h.match(/<title>(.*?)<\/title>/)[1],old.match(/<title>(.*?)<\/title>/)[1],file+': established title unchanged');
}
const site='assets/rediseno/css/site.css';
const desktopNav='a#dark-lips[data-fixed-consultation],a#korean-gaze[data-fixed-consultation]{scroll-margin-top:var(--header-h,76px)}\n@media (min-width:1281px){\n  .nav>a,.nav-item>button{white-space:nowrap;padding-inline:clamp(4px,calc(5vw - 60px),14px)}\n}\n';
assert.equal(read(site),before(site).replace('/* ---------- Responsive ---------- */\n','$&'+desktopNav),'Only desktop menu spacing accommodates Partners');
for(const file of ['assets/rediseno/css/indexed.css','robots.txt'])assert.equal(read(file),before(file),file+': no design or indexing change');
const ui='assets/rediseno/js/site.js';
const withoutMap=js=>js.replace(/\/\/ Google map only[^]*?(?=\/\/ Google reviews through)/,'');
assert.equal(withoutMap(read(ui)),withoutMap(require('./menu_expected.cjs')(before(ui))),'Menu labels localised; only contact map switches by city; all other interactions are unchanged');
assert(read(ui).includes('window.addEventListener("nohuska:sede"'));
assert(read(ui).includes('Carrer de Provença, 238, bajos, 08008 Barcelona'));
assert(read(ui).includes('Avinguda Sant Esteve 40, Granollers'));
assert(read(ui).includes('frame.style.cssText = "width:100%;height:320px;border:0;border-radius:10px"'));
const journey='assets/nohuska-recorrido.js';
const classicJourney=read(journey)
 .replace('      if (original.intent === "appointment" && switchTown && choice.dataset.studioCity === "barcelona" && option.dataset.bookingBarcelona) selectedMessage = option.dataset.bookingBarcelona;\n      else if (original.intent === "appointment" && option.dataset.bookingMessage)',
   '      if (original.intent === "appointment" && option.dataset.bookingMessage)')
 .replace(/  \/\/ En Men, la elección[^]*?  var manualChoice/,'  var manualChoice')
 .replace(/  if \(switchTown\) \{\n[^]*?  window.addEventListener\("hashchange", followSection\);/,'  window.addEventListener("hashchange", followSection);')
 .replace('switchTown ? withTown(url.toString(), choice.dataset.studioCity) : url.toString()', 'url.toString()');
const reveal=`  // Solo sustituir los enlaces de reserva directa si el selector ya funciona.
  var fallback = document.querySelector("[data-choice-fallback]");
  if (fallback) {
    document.querySelectorAll("[data-choice-enhanced]").forEach(function (field) {
      field.hidden = false;
    });
    fallback.hidden = true;
  }
`;
assert.equal(classicJourney,before(journey).replace('choice.value.toUpperCase()', '(option.dataset.referenceService || choice.value).toUpperCase()').replace('  followSection();\n})();','  followSection();\n'+reveal+'})();'),'Outside Men studio selection: maintenance reference and progressive enhancement only');
// Preserve consent and attribution in order, accounting for the city override and shared click guard.
const amendedLines=new Map([
 ['      if (message.indexOf("Referencia: WEB-") === -1) {','      if (link.dataset.contactIntent !== "partnership" && message.indexOf("Referencia: WEB-") === -1) {'],
 ["  function buildReference(serviceName) {","  function buildReference(serviceName, contactLocation) {"],
 ["    var result = \"WEB-\" + serviceName.toUpperCase() + \"-\" + locationName.toUpperCase() + \"-\" + source.toUpperCase();","    var result = \"WEB-\" + serviceName.toUpperCase() + \"-\" + (contactLocation || locationName).toUpperCase() + \"-\" + source.toUpperCase();"],
 ["    if (eventName === \"click_whatsapp\" || eventName === \"click_call\") addExtensionType(eventData, link);","    if (eventName === \"click_whatsapp\" || eventName === \"click_call\") {"],
 ["    if (eventName === \"click_whatsapp\" || eventName === \"click_call\") addBrowType(eventData, link);","      addExtensionType(eventData, link);"],
 ["        url.searchParams.set(\"text\", message + \"\\n\\nReferencia: \" + buildReference(linkService));","        url.searchParams.set(\"text\", message + \"\\n\\nReferencia: \" + buildReference(linkService, contactLocation(link)));"]
]);
const tracking='assets/nohuska-conversiones.js';
// prepareWhatsApp también se usa al cambiar de sede. Comprobar el orden del
// controlador original recomponiendo la llamada en su punto de registro.
const script=read(tracking);
const prepare=script.match(/  function prepareWhatsApp\(link\) \{\n(    try \{[^]*?)(    \} catch \(error\) \{[^]*?\n    \})\n  \}/);
assert(prepare,'Preserve WhatsApp recovery if URL parsing is unavailable');
const originalFlow=script.replace(/    prepareWhatsApp\(link\);\n(    if \(!link\.dataset\.ctaPosition\)[^]*?\n    \}\);)/,
  (_,listener)=>prepare[1]+listener.replace(/^/gm,'  ')+'\n'+prepare[2]);
assert.notEqual(originalFlow,script,'Each WhatsApp link still registers a click action');
amendedLines.set('        location: locationName,','        location: studioCity(link) || locationName,');
// En las cuatro fichas traducidas se intercala el idioma entre la sede y el origen.
// Normalizar únicamente este bloque exacto para comparar el resto con el flujo original.
const referenceBase='    var result = "WEB-" + serviceName.toUpperCase() + "-" + (contactLocation || locationName).toUpperCase()';
const localizedReference=referenceBase+';\n    if (browLanguage) result += "-" + browLanguage.toUpperCase();\n    result += "-" + source.toUpperCase();';
assert(script.includes(localizedReference),'Keep city, optional language and traffic source in this order');
// La rama de campaña de Barcelona precede a la detección de procedencia genérica.
const lines=originalFlow
 .replace(localizedReference,referenceBase+' + "-" + source.toUpperCase();')
 .replace('"perfil_empresa_granollers", "perfil_empresa_barcelona",','"perfil_empresa_granollers",')
 .replace('    } else if (campaignSource) {\n      source = allowedSources.', '    if (campaignSource) {\n      source = allowedSources.')
 .split('\n');
let line=-1;
for(const original of before(tracking).split('\n')){
 line=lines.indexOf(amendedLines.get(original)||original,line+1);
 assert(line!==-1,'Existing tracking line removed or changed: '+original);
}
let expectedSitemap=before('sitemap.xml');
for(const slug of ['micropigmentacion-cejas-granollers','limpieza-facial-coreana-granollers'])expectedSitemap=expectedSitemap.replace('https://nohuska.com/tratamientos/'+slug+'.html</loc><lastmod>2026-12-08','https://nohuska.com/tratamientos/'+slug+'.html</loc><lastmod>2026-12-09');
assert.equal(read('sitemap.xml'),require('./search_profile.cjs').sitemap(expectedSitemap),'Only dated catalogue, review and search edits change lastmod');
for(const slug of ['micropigmentacion-cejas-granollers','extensiones-pestanas-granollers','nohuska-natural-brow-granollers','lifting-pestanas-granollers','limpieza-facial-coreana-granollers']){
 const h=read('tratamientos/'+slug+'.html'),meta=[...h.matchAll(/<meta content="([^"]*)" (?:name="(?:description|twitter:description)"|property="og:description")/g)].map(m=>m[1]);
 assert.equal(meta.length,3);assert.equal(new Set(meta).size,1);assert(meta[0].length>=100&&meta[0].length<=160);
 assert(!/mejor(?:es)? de|más barato|número uno|top 1/i.test(meta[0]),'No unsupported superiority claim');
}
const pmu=read('tratamientos/micropigmentacion-cejas-granollers.html');
for(const [slug,topic] of [
 ['micropigmentacion-cejas-granollers','Microblading en Granollers'],
 ['micropigmentacion-granollers','Micropigmentación en Granollers'],
 ['powder-brows-granollers','Powder Brows en Granollers']
]){
 const html=read('tratamientos/'+slug+'.html');
 const title=html.match(/<title>(.*?)<\/title>/)[1];
 assert(title.startsWith(topic)&&html.includes('content="'+title+'" property="og:title"'));
 assert.equal(matches(html,/data-nosnippet/g).length,1);
 assert(html.includes('<footer class="footer"><div class="container">\n<div class="footer-grid" data-nosnippet>'));
 assert(read('llms.txt').includes('/tratamientos/'+slug+'.html)'));
}
assert(pmu.includes('"image":"https://nohuska.com/assets/rediseno/img/educacion-microblading.jpg"'));
assert(read('tratamientos/micropigmentacion-granollers.html').includes('content="https://nohuska.com/assets/rediseno/img/caso-micropigmentacion-pecas-nohuska-20261021.jpg" property="og:image"'));
const lifting=read('tratamientos/lifting-pestanas-granollers.html'),liftingTitle='Lifting de pestañas en Granollers · Coreano | Nohuska';
assert.equal(lifting.match(/<title>(.*?)<\/title>/)[1],liftingTitle);
for(const name of ['og:title','twitter:title'])assert(lifting.includes('content="'+liftingTitle+'" '+(name.startsWith('og:')?'property':'name')+'="'+name+'"'));
for(const name of ['og:image','twitter:image'])assert(lifting.includes('content="https://nohuska.com/assets/rediseno/img/pestanas-lifting-poster.jpg" '+(name.startsWith('og:')?'property':'name')+'="'+name+'"'));
assert(lifting.includes('poster="/assets/rediseno/img/pestanas-lifting-poster.jpg"'),'Share preview uses the existing lifting video poster, not a brow result');
assert(pmu.includes('href="#resultado">Ver resultados reales'));
assert(pmu.includes('href="/index.html?sede=granollers#opiniones">Leer opiniones de Nohuska'));
assert(pmu.includes('id="resultado"'));assert(read('index.html').includes('id="opiniones"'));
assert(pmu.includes('Trazos pelo a pelo o sombreado, según la técnica elegida.'));
assert(read('tratamientos/cejas-granollers.html').includes('href="/tratamientos/micropigmentacion-cejas-granollers.html#nanoblading">Descubre el nanoblading'));
assert(!read('tratamientos/nohuska-natural-brow-granollers.html').includes('pigmento se suaviza al curar'));
const smile=read('smile.html'),nodes=[...smile.matchAll(/type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map(m=>JSON.parse(m[1]));
assert.equal(smile.match(/<title>(.*?)<\/title>/)[1],'Gemas dentales en Granollers | Nohuska Smile');
const service=nodes.find(n=>n['@type']==='Service'),page=nodes.find(n=>n['@type']==='WebPage');
assert.equal(service['@id'],'https://nohuska.com/smile.html#service');assert.equal(page.mainEntity['@id'],service['@id']);
assert.equal(service.provider['@id'],'https://nohuska.com/#business');assert.equal(service.url,'https://nohuska.com/smile.html');
assert.deepEqual(service.offers.filter(o=>o.price).map(o=>[o.name,o.price]),[['Diamond Touch','55.00'],['Diamond Duo','80.00'],['Diamond Trio','105.00'],['Diamond Quartet','125.00'],['Fantasy Gem','65.00'],['Vampire Smile','85.00'],['Butterfly','95.00']]);
const constellation=service.offers.find(o=>o.name==='Diamond Constellation');assert.equal(constellation.priceSpecification.minPrice,'125.00');assert(!constellation.price);assert(constellation.description.startsWith('Desde 125 €'));
assert(!service.offers.some(o=>o.name==='Signature Smile'));assert(service.description.includes('Signature Smile tiene precio tras valoración'));
for(const offer of service.offers){assert.equal(offer.url,'https://nohuska.com/smile.html#carta');assert.equal(offer.priceCurrency||offer.priceSpecification.priceCurrency,'EUR')}
assert(!JSON.stringify(nodes).includes('AggregateRating'));assert(!JSON.stringify(nodes).includes('Review'));
const llms=read('llms.txt');assert(llms.includes('Fundadora: Valentina'));assert(!llms.includes('Tina y Valentina'));assert(!llms.includes('R8'));assert(llms.includes('https://nohuska.com/resultados.html'));assert(llms.includes('https://nohuska.com/smile.html'));
console.log('PASS: '+files.length+' pages including Barcelona; approved copy, design, media, metadata, prices, contacts and Smile Service verified.');
