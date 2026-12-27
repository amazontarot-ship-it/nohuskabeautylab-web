'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {tarifa}=require('./tarifas.cjs');
const intl=require('./pmu_languages.cjs');
const base='https://nohuska.com', langs=['es','ca','en'], cities=['granollers','barcelona'];
const root=path.resolve(__dirname,'..');
const ref=id=>({'@id':id});
const route=(c,l='es')=>intl.route(c,l);
const direct=(c,k,intent='valuation',l='es')=>intl.whatsapp(c,l,k,intent);
const attr=(s,k)=>s.match(new RegExp('\\s'+k+'="([^"]*)"'))?.[1];
const plain=s=>s.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const codes=['microblading','nanoblading','powder-brows','tecnica-mixta','correccion','repaso-nohuska','retoque-anual-cejas','valoracion-cejas'];
const labels=['Microblading manual','Nanoblading manual hiperrealista','Powder Brows','Técnica mixta','Corrección de trabajos anteriores','Repaso de cejas a las 6–8 semanas','Retoque anual de cejas','Valoración personalizada de cejas'];
const types=['microblading','nanoblading','powder_brows','tecnica_mixta','correccion_cejas','repaso_cejas','retoque_anual_cejas','valoracion_cejas'];
function context(city){
 const bc=city==='barcelona', town=bc?'Barcelona':'Granollers', url=base+route(city);
 const ids=bc?['microblading','nanoblading','bcn-powder-brows','bcn-tecnica-mixta','bcn-correccion','bcn-repaso-nohuska','bcn-retoque-anual-cejas','valoracion']:['microblading','nanoblading','powder-brows','tecnica-mixta','correccion','repaso-nohuska','retoque-anual-cejas','valoracion-gratuita'];
 const price=codes.map(k=>tarifa(city,k).price),n=price.map(x=>Number(x.match(/\d+/)?.[0]||0));
 const provider=ref(base+(bc?'/#barcelona':'/#business'));
 function link(i,label,intent='valuation',id=''){
  return '<a '+(id?'id="'+id+'" ':'')+'href="'+direct(city,codes[i],intent)+'" data-brow-type="'+types[i]+'" data-contact-intent="'+intent+'" data-service="'+codes[i]+'" data-cta-position="pmu-'+codes[i]+'" data-fixed-consultation="" data-web-reference="" data-studio-city="'+city+'">'+label+'</a>';
 }
 return {bc,city,town,url,ids,price,n,provider,link};
}
function questions({bc,city,town,ids,price,n,link}){
 const totals=n.slice(0,4).map((a,i)=>labels[i]+' '+(a+n[5])+' €').join('; ');
 const advice=link(7,'solicitar una valoración gratuita por WhatsApp');
 return [
 [bc?'¿Qué debo comparar si busco microblading en el centro de Barcelona?':'¿Dónde puedo ver resultados de microblading y nanoblading antes de pedir cita?',
  (bc?'Si vienes desde Passeig de Gràcia o Diagonal, la cita es en el Eixample, en Carrer de Provença, 238. Compara el diseño previo, el acabado que quieres y el coste con repaso. Puedes ver el <a href="#caso-nanoblading">antes y después de Marina</a>. ':
   'Fíjate en cómo cambia la dirección del trazo en el <a href="#microblading">ejemplo de microblading</a> y compara los <a href="#resultados">casos de nanoblading de Marina y Marisa</a>. Las imágenes de la sesión no predicen el resultado cicatrizado. ')+
   'Consulta el <a href="/valentina.html?sede='+city+'#higiene">protocolo de higiene de Nohuska</a> y las <a href="/index.html?sede='+city+'#opiniones">opiniones del estudio de Granollers</a>. Nohuska destina el 5 % de sus beneficios a la protección animal.'],
 ['¿Cuánto cuesta cada técnica con un repaso en '+town+'?',
  'La primera sesión y el repaso se pagan por separado. Si haces un repaso a las 6–8 semanas ('+price[5]+'), el total en '+town+' es: '+totals+'. El '+link(6,'retoque anual ('+price[6]+')','appointment',bc?ids[6]:'')+' es otro servicio: renueva el color y no sustituye al repaso.'],
 [bc?'¿Dónde puedo hacerme un nanoblading manual en el Eixample?':'¿Cómo se diseñan unas cejas pelo a pelo en Granollers?',
  (bc?'En Nohuska Beauty Lab Barcelona, en Carrer de Provença, 238, 08008 Barcelona, con cita previa. ':'En Nohuska Beauty Lab Granollers, en Avinguda Sant Esteve, 40, 08402 Granollers, con cita previa. ')+
  'Valentina estudia el nacimiento, la inclinación y el color del pelo. Antes de empezar, ves el dibujo y eliges qué zonas quieres definir. El nanoblading hiperrealista se trabaja a mano, no con dermógrafo como los nano brows a máquina. La primera sesión dura unas dos horas y cuesta '+price[1]+'. Puedes '+link(1,'pedir una valoración de nanoblading')+' o '+link(1,'reservar la primera sesión','appointment')+'.'],
 [bc?'¿Puedo rellenar la cola de la ceja sin marcar todo el arco?':'Me depilé demasiado las cejas. ¿Cómo relleno los huecos sin dibujarlas a diario?',
  'Si solo falta definición en la cola, podemos dejar el inicio tal como está. Si ya hay pelo, puede bastar con darle forma o peinarlo con un <a href="/tratamientos/'+(bc?'laminado-cejas-barcelona':'nohuska-natural-brow-granollers')+'.html">laminado</a>. Cuando queda piel a la vista, el pelo a pelo simula trazos en esos huecos. Para valorar la forma, el grosor y la diferencia entre ambas cejas puedes '+link(0,'consultar por microblading en '+town+' ('+price[0]+')')+'.'],
 ['¿Qué diferencia hay entre el pelo a pelo, Powder Brows y la técnica mixta?',
  'Con microblading o nanoblading distinguimos cada trazo. Si buscas el efecto de un lápiz difuminado, '+link(2,'Powder Brows ('+price[2]+')')+' aporta sombra. Para mantener un inicio ligero y definir más la cola, la '+link(3,'técnica mixta ('+price[3]+')')+' combina ambos acabados. Antes de elegir valoramos tu piel y el pigmento que pueda quedar. El repaso no está incluido.'],
 ['¿Puedo recuperar un aspecto natural a los 40, 50 o 60 años?',
  'Sí, podemos estudiar un diseño que conserve tu expresión. Si durante años llevaste las cejas muy finas, una foto anterior puede ayudarnos a escoger el grosor y el arco que te gustan. La edad por sí sola no determina la técnica: revisamos la piel y el pelo que queda. Es un cambio visual, no un tratamiento para que crezca el pelo.'],
 ['¿Y si ya llevo un tatuaje de cejas o un microblading antiguo?',
  'No siempre conviene añadir pigmento. El color de fondo, su intensidad y la forma anterior pueden ocultar un trazo fino. Antes de pedir cita para otra sesión, te proponemos '+link(4,'valorar el trabajo anterior')+'. En '+town+' la corrección parte de '+n[4]+' € y solo se plantea si es viable.'],
 ['¿Cómo se trabajan las cejas masculinas poco pobladas?',
  'En <a href="/tratamientos/'+(bc?'carta-barcelona.html#nohuska-men':'nohuska-men-granollers.html#huecos')+'">Nohuska Men</a> seguimos la dirección de cada pelo sin perfilar todo el contorno. Podemos trabajar solo una zona o suavizar una asimetría. En '+town+', microblading masculino: '+tarifa(city,'men-microblading').price+'; nanoblading masculino: '+tarifa(city,'men-nanoblading').price+'. Repaso aparte: '+price[5]+'.'],
 [bc?'Estoy de visita en Barcelona. ¿Cómo organizo la cita y el repaso?':'¿Puedo consultar desde otro municipio del Vallès Oriental antes de venir?',
  (bc?'Antes de reservar en el Eixample, dinos las fechas de tu estancia. ':'Si vienes de Canovelles, Les Franqueses o Cardedeu, por ejemplo, puedes comenzar la consulta antes de desplazarte a Granollers. ')+
  'Puedes '+advice+', con o sin fotos. Para ver el acabado, distingue el color recién aplicado del que se aprecia tras cicatrizar. Si necesitas un repaso, planifica poder volver a las 6–8 semanas. La cita queda acordada cuando confirmamos contigo la fecha.']
 ];
}
function runtime(s){
 const js=s.replace(/  var pmuPage = .*;\n/,'')
 .replace('  var serviceRules = [',String.raw`  var pmuPage = /^\/(?:tratamientos\/micropigmentacion-cejas|en\/microblading-nanoblading|ca\/micropigmentacio-celles)-(?:granollers|barcelona)\.html$/.test(path);
  var pmuLanguage = pmuPage ? (path.startsWith("/tratamientos/") ? "es" : path.slice(1, 3)) : "";
  if (pmuPage && pmuLanguage !== "es") browLanguage = pmuLanguage;
  var serviceRules = [`)
 .replace('    if (browLanguage) return "laminado-cejas";','    if (pmuPage) return "micropigmentacion-cejas";\n    if (browLanguage) return "laminado-cejas";')
 .replaceAll('if (browLanguage || lashLanguage)', 'if (pmuPage || browLanguage || lashLanguage)')
 .replaceAll('page_language = lashLanguage || browLanguage','page_language = pmuLanguage || lashLanguage || browLanguage')
 .replace('if (lashLanguage) data.page_language = lashLanguage;', 'if (pmuPage || lashLanguage) data.page_language = pmuLanguage || lashLanguage;')
 .replace('if (pmuPage && /^(microblading|nanoblading)$/.test(data.service)) code = data.service;', 'if (pmuPage && browCode(data.service)) code = browCode(data.service);');
 assert(js.includes('var pmuLanguage')&&js.includes('if (pmuPage) return'));
 return js;
}
function localized(h,city,lang){
 const alternates=[...langs,'x-default'].map(l=>'<link rel="alternate" hreflang="'+l+'" href="'+base+route(city,l==='x-default'?'es':l)+'"/>').join('');
 return h.replace('</head>',alternates+'</head>').replaceAll('nohuska-conversiones.js?v=20261227-lash5','nohuska-conversiones.js?v=20261227-pmu6');
}
function contacts(h,{city}){
 return h.replace(/<a\b[^>]+href="https:\/\/wa\.me[^"]+"[^>]*>/g,tag=>{
  const k=attr(tag,'data-service'),intent=attr(tag,'data-contact-intent');
  if(![...codes,'micropigmentacion-cejas'].includes(k)||!intent||attr(tag,'data-studio-city')!==city)return tag;
  return tag.replace(/href="[^"]+"/,'href="'+direct(city,k,intent)+'"');
 }).replace(/<option [^>]+data-reference-service="([^"]+)"[^>]*>/g,(tag,k)=>{
   const message=intent=>new URL(direct(city,k,intent)).searchParams.get('text').split('\n\nReferencia:')[0].replaceAll('\n','&#10;');
   if(!codes.includes(k))return tag;
   return tag.replace(/data-valuation-message="[^"]*"/,'data-valuation-message="'+message('valuation')+'"')
     .replace(/data-booking-message="[^"]*"/,'data-booking-message="'+message('appointment')+'"');
 });
}
function structured(h,ctx,desc){
 const {bc,city,town,url,provider,n,ids,price}=ctx;
 const docs=[...h.matchAll(/<script type="application\/ld\+json"[^>]*>([^]*?)<\/script>/g)].map(x=>JSON.parse(x[1]));
 const nodes=docs.flatMap(x=>x['@graph']||[x]), graph=docs.at(-1)['@graph'];
 const page=nodes.find(x=>x['@type']==='WebPage'), hub=nodes.find(x=>x['@id']===url+'#service');
 const faq=nodes.find(x=>x['@type']==='FAQPage');
 const all=[...h.matchAll(/<details[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g)];
 assert(all.length===faq.mainEntity.length+9);
 faq.mainEntity=all.map(([,q,a])=>({'@type':'Question',name:plain(q),acceptedAnswer:{'@type':'Answer',text:plain(a)}}));
 const area={'@type':'City',name:town};
 const person=ref(base+'/#valentina');
 const action=(code,intent)=>({'@type':'CommunicateAction',name:(intent==='appointment'?'Pedir cita':'Solicitar valoración gratuita')+' por WhatsApp · '+town,target:direct(city,code,intent),recipient:provider});
 page.description=desc;page.dateModified='2026-12-27';page.potentialAction=action('valoracion-cejas','valuation');
 page.primaryImageOfPage.creator=person;
 page.primaryImageOfPage.creditText='Nohuska Beauty Lab';
 page.primaryImageOfPage.caption='Marina, antes y después del nanoblading manual de Nohuska Beauty Lab';
 hub.areaServed=bc?area:[area,{'@type':'AdministrativeArea',name:'Vallès Oriental'}];
 hub.description=desc;
 hub.potentialAction=page.potentialAction;
 // Keep the historical IDs. Describe each separately, never combine a free assessment
 // or a subsequent appointment with the first session in a single price range.
 const catalog=[];
 const descriptions=[
 'Trazos manuales pelo a pelo, con diseño y elección del tono.',
 'Nanoblading hiperrealista a mano, sin dermógrafo. Unas dos horas para la primera sesión.',
 'Sombreado suave, con intensidad adaptada a la ceja.',
 'Trazos pelo a pelo y sombreado en un mismo diseño.',
 'Corrección de pigmento anterior sujeta a valoración de color y forma.',
 'Revisión del resultado a las 6–8 semanas. No es una primera sesión.',
 'Renovación del color al año, distinta del repaso inicial.',
 'Consulta con o sin fotos para elegir técnica, sin sesión de pigmentación.'];
 for(const [i,k] of codes.entries()){
  const dest=url+'#'+ids[i],service=nodes.find(x=>x['@type']==='Service'&&x.url===dest)||{'@type':'Service','@id':dest};
  if(!nodes.includes(service))graph.push(service);
  const old=service.offers||{};
  const oid=old['@id']||dest+'-oferta';
  const first=i<4, contact=i===4||i===7?'valuation':'appointment';
  let offer={...old,'@type':'Offer','@id':oid,name:labels[i]+(first?' · primera sesión':''),url:dest,seller:provider,itemOffered:ref(service['@id'])};
  if(i===4){
    offer.priceSpecification={'@type':'PriceSpecification',minPrice:n[i].toFixed(2),priceCurrency:'EUR'};
    offer.description=price[i]+', tras valoración.';delete offer.price;
  }else{
    offer.price=n[i].toFixed(2);offer.priceCurrency='EUR';
  }
  offer.potentialAction=action(k,contact);
  Object.assign(service,{name:labels[i]+' en '+town,serviceType:labels[i],url:dest,provider,areaServed:hub.areaServed,
    description:descriptions[i]+(first?' Repaso no incluido: '+price[5]+' a las 6–8 semanas.':''),
    availableChannel:{'@type':'ServiceChannel',serviceLocation:provider,serviceUrl:dest},
    mainEntityOfPage:ref(page['@id']),offers:offer,potentialAction:first?[action(k,'valuation'),offer.potentialAction]:offer.potentialAction});
  if(first)catalog.push(ref(oid));
 }
 if(bc)delete hub.offers; // The two old offer IDs now live directly on the matching services.
 hub.hasOfferCatalog={'@type':'OfferCatalog','@id':url+'#catalogo',name:'Micropigmentación de cejas en '+town+' · primeras sesiones',url,itemListElement:catalog};
 return h.replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g,(_,tag,data,tail)=>tag+JSON.stringify(docs.shift()).replaceAll('<','\\u003c')+tail);
}
function spanish(h,city){
 const ctx=context(city),{bc,town,ids,price,link}=ctx;
 const desc=bc?'Nanoblading manual en Barcelona: '+price[1]+' · 2 h aprox. Microblading: '+price[0]+'. Repaso aparte: '+price[5]+'. Valoración gratuita y reserva por WhatsApp en el Eixample.':
 'Microblading en Granollers: '+price[0]+'. Nanoblading manual hiperrealista: '+price[1]+'. Repaso aparte: '+price[5]+'. Consulta gratuita y reserva directa por WhatsApp.';
 const old=attr(h.match(/<meta [^>]+name="description"[^>]*>/)[0],'content');
 h=h.replaceAll(old,desc);
 const extras=questions(ctx).map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('');
 const last=h.lastIndexOf('</details>')+10;
 assert(last>10);
 h=h.slice(0,last)+extras+h.slice(last);
 h=h.replace(/<p class="lead">([^]*?)<\/p>/,(_,lead)=>{
  lead=lead.replace('Valentina diseña tus cejas contigo.','En Nohuska Granollers diseñamos tus cejas contigo.')
   .replace('En Barcelona ciudad, Valentina dibuja contigo la forma de tus cejas antes de empezar.','En Nohuska Barcelona, en el Eixample, dibujamos contigo la forma antes de empezar.')
   .replace('Nanoblading manual hiperrealista, '+price[1],link(1,'Nanoblading manual hiperrealista, '+price[1],'appointment'));
  return '<p class="lead">'+lead+'</p>';
 });
 h=h.replace(/(<p class="lead">[^]*?<\/p>)/,'$1'+
 '<p class="small"><a href="'+route(city)+'" hreflang="es" aria-current="page">Español</a> · <a href="'+route(city,'ca')+'" lang="ca" hreflang="ca">Català</a> · <a href="'+route(city,'en')+'" lang="en" hreflang="en">English</a></p>');
 if(!bc)h=h.replace('alt="Marina, antes"','alt="Cejas de Marina antes del nanoblading manual"').replace('alt="Marina, después"','alt="Cejas de Marina después del nanoblading manual"');
 else h=h.replace('Antes y después de un nanoblading manual realizado en Nohuska, publicado con autorización','Antes y después de Marina, un trabajo de nanoblading manual de Nohuska en Granollers, publicado con autorización');
 h=contacts(h,ctx);
 return localized(structured(h,ctx,desc),city,'es');
}
function build(src,target){
 const read=f=>fs.readFileSync(path.join(src,f),'utf8').replace(/\r/g,'');
 const save=(f,s)=>fs.writeFileSync(path.join(target,f),s);
 let map=read('sitemap.xml'),index=read('mapa-del-sitio.html'),guide=read('llms.txt').trimEnd()+'\n\n## Micropigmentación de cejas · Nohuska Beauty Lab\n';
 for(const city of cities){
  const {town,price,bc}=context(city);
  for(const lang of langs){
   const f=route(city,lang).slice(1),url=base+'/'+f;
   const page=lang==='es'?spanish(read(f),city):localized(intl.render(city,lang),city,lang);
   save(f,page);
   if(lang!=='es'){
    const anchor=new RegExp('(<a [^>]*href="'+route(city)+'"[^>]*>[^<]+</a>)');
    assert(anchor.test(index));
    index=index.replace(anchor,'$1<a lang="'+lang+'" data-cambio-sede="'+city+'" href="/'+f+'">'+(lang==='ca'?'Micropigmentació de celles':'Microblading and nanoblading')+' · '+town+'</a>');
    map=map.replace('</urlset>','  <url><loc>'+url+'</loc><lastmod>2026-12-27</lastmod></url>\n</urlset>');
   }
   const name=lang==='ca'?'Micropigmentació de celles':lang==='en'?'Eyebrow micropigmentation':'Micropigmentación de cejas';
   guide+='\n- ['+name+' · '+town+']('+url+'): '+(bc?'Carrer de Provença, 238, 08008 Barcelona · Eixample':'Avinguda Sant Esteve, 40, 08402 Granollers')+'. '+(lang==='ca'?'Repàs a part':lang==='en'?'Separate touch-up':'Repaso aparte')+' ('+price[5]+'). ['+(lang==='ca'?'Valoració gratuïta':lang==='en'?'Free consultation':'Valoración gratuita')+']('+direct(city,codes[7],'valuation',lang)+'). '+codes.slice(0,4).map((code,i)=>'['+['Microblading','Nanoblading manual','Powder Brows',lang==='en'?'Combination brows':lang==='ca'?'Tècnica mixta':'Técnica mixta'][i]+' '+price[i]+']('+direct(city,code,'appointment',lang)+')').join(' · ')+'\n';
  }
 }
 const g=route('granollers'),b=route('barcelona');
 const cross=[
  ['formacion.html','<p>Formación especializada en nanoblading manual y recreación hiperrealista del pelo natural.','<p>Formación especializada en nanoblading manual y recreación hiperrealista del pelo natural. Si buscas el tratamiento, consulta el <a href="'+g+'#nanoblading" data-cambio-sede="granollers">nanoblading en Granollers</a>.'],
  ['tratamientos/tinte-hibrido-cejas-granollers.html','conviene valorar primero los huecos.</p>','conviene valorar primero los huecos. Compara <a href="'+g+'#microblading">microblading y nanoblading en Granollers</a>.</p>'],
  ['tratamientos/nohuska-korean-gaze-granollers.html','<p>No. Korean Gaze™ trabaja el pelo natural de cejas y pestañas en una misma visita, sin micropigmentación ni extensiones. Para añadir','<p>No. Korean Gaze™ trabaja el pelo natural de cejas y pestañas en una misma visita, sin micropigmentación ni extensiones. Si buscas dibujar pelo donde falta, consulta el <a href="'+g+'#nanoblading">nanoblading manual</a>. Para añadir'],
  ['tratamientos/carta-barcelona.html','Ver cejas en Barcelona →','Microblading y nanoblading en Barcelona →'],
  ['contacto.html','Tu cita se confirma al acordar tratamiento, lugar, fecha y hora.</p>','Tu cita se confirma al acordar tratamiento, lugar, fecha y hora. Para una valoración de cejas, elige <a href="'+b+'#valoracion" data-cambio-sede="barcelona">Barcelona</a> o <a href="'+g+'#valoracion-gratuita" data-cambio-sede="granollers">Granollers</a>.</p>']
 ];
 for(const [f,source,repl] of cross){
  let html=read(f);
  assert.equal(html.split(source).length,2,f);
  html=html.replace(source,repl);
  if(f.includes('tinte-hibrido')||f.includes('korean-gaze')){
   const qa=[...html.matchAll(/<details[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g)];
   html=html.replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g,(block,tag,json,end)=>{
    const obj=JSON.parse(json),faq=(obj['@graph']||[obj]).find(n=>n['@type']==='FAQPage');
    if(!faq)return block;
    for (const [,q,a] of qa.filter(row=>row[2].includes(g))){
     const item=faq.mainEntity.find(n=>n.name===plain(q));assert(item,f);item.acceptedAnswer.text=plain(a);
    }
    return tag+JSON.stringify(obj).replaceAll('<','\\u003c')+end;
   });
  }
  save(f,html);
 }
 save('sitemap.xml',map);save('mapa-del-sitio.html',index);save('llms.txt',guide);
 save('assets/nohuska-conversiones.js',runtime(read('assets/nohuska-conversiones.js')));
}
if(require.main===module){
 const input=path.resolve(process.argv[2]);
 assert.notEqual(root,input);assert.equal(path.basename(input),'lash-export');
 build(input,root);
}
module.exports={build};
