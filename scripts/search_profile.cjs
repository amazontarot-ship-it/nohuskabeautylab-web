'use strict';
const skinProfile=require('./skin_profile.cjs');
const lipProfile=require('./lip_profile.cjs');
const browProfile=require('./brow_profile.cjs');
const lashProfile=require('./lash_profile.cjs');
const extensions=require('./extension_profile.cjs');
// Fuente de las fichas de búsqueda; genera HTML estático, sin peticiones del navegador.
const home='https://nohuska.com/', business=home+'#business', website=home+'#website', founder=home+'#valentina';
const reviews={count:55,score:'5,0',checked:'14 de diciembre de 2026'};
const source='6f1a81d3e9feb648ecaa034bf9e9a7b2a2bc4005';
const signatureProfile=require('./signature_profile.cjs');
const cards={
 'contacto':[null,'Reserva tu valoración gratuita con Nohuska Beauty Lab por WhatsApp o teléfono. Avinguda Sant Esteve, 40, Granollers. Solo con cita previa.'],
 'the-soul-of-nohuska':[null,'Descubre quién inspira el nombre de Nohuska Beauty Lab y el compromiso de Valentina con la protección animal y la belleza vegana.'],
 'index':['Nohuska Beauty Lab · Granollers | Cejas y micropigmentación',null],
 'micropigmentacion-cejas-granollers':['Microblading en Granollers · Nanoblading de cejas | Nohuska','Micropigmentación de cejas en Granollers. Nanoblading pelo a pelo 277 € y microblading 257 €, sin repaso. Ver casos reales y pedir valoración gratuita.'],
 'micropigmentacion-granollers':['Micropigmentación en Granollers | Nohuska Beauty Lab','Micropigmentación en Granollers: cejas, labios, pecas y capilar. Consulta precios, descubre resultados reales y pide una valoración gratuita con Valentina.'],
 'powder-brows-granollers':['Powder Brows en Granollers · Sombreado de cejas | Nohuska','Powder Brows en Granollers: sombreado de cejas con un degradado suave y personalizado. Sesión de 287 € y repaso aparte de 50 €. Valoración gratuita.'],
 'cejas-valles-oriental':['Microblading, nanoblading y diseño de cejas en el Vallès Oriental','¿Buscas dónde hacerte las cejas en el Vallès Oriental? Compara diseño, laminado y nanoblading. Consulta tu caso antes de venir al estudio de Granollers.'],
 'micropigmentacion-cejas-barcelona':['Nanoblading y microblading cerca de Barcelona | Nohuska','¿Vienes desde Barcelona? En el estudio de Granollers, nanoblading manual 277 € y microblading 257 €, sin repaso. Consulta tu caso antes de desplazarte.'],
 'cejas-granollers':['Diseño de cejas en Granollers | Depilación y laminado · Nohuska','Diseño y depilación de cejas en Granollers con Valentina. Compara laminado, tinte y micropigmentación, mira resultados reales y pide tu valoración gratuita.'],
 'limpieza-facial-coreana-granollers':['Limpieza facial en Granollers · K-Beauty 50 € | Nohuska','Limpieza facial coreana vegana en Granollers con masaje facial, cervical y capilar. 50 € por unos 60 min. Reserva por WhatsApp en Nohuska Beauty Lab.'],
 'limpieza-facial-valles-oriental':['Limpieza facial en el Vallès Oriental | Nohuska Granollers','¿Buscas limpieza facial en el Vallès Oriental? Cita en Granollers: K-Beauty vegana con masaje facial, cervical y capilar, 50 € y unos 60 min. Reserva directa.'],
 'limpieza-facial-coreana-que-es':[null,'¿Qué incluye la limpieza facial coreana? Conoce el ritual vegano de Nohuska, cuándo se valora la extracción y cómo elegir entre K-Beauty y Silk Skin Ritual.'],
 'centro-estetica-granollers':[null,'Estudio de belleza de Valentina en Granollers: diseño de cejas, micropigmentación, lifting, K-Beauty y Nohuska Men. Tratamientos y valoración gratuita.'],
 'micropigmentacion-labios-barcelona':['Micropigmentación de labios cerca de Barcelona | Nohuska','Compara acabados y consulta el tono antes de venir desde Barcelona al estudio de Granollers. Lip Blush, Candy Lips, Powder Lips y neutralización.'],
 'tinte-hibrido-cejas-granollers':['Tinte híbrido de cejas en Granollers | Nohuska','Tinte híbrido de cejas con visagismo por 35 € en Granollers. Color temporal sin laminado. Consulta el tono y la intensidad con Nohuska antes de tu cita.'],
 'nohuska-men-granollers':['Estética masculina en Granollers | Cejas y limpieza facial · Nohuska Men','Cejas para hombre: mantenimiento 15 €, diseño Premium 25 €. Limpieza facial masculina K-Beauty 50 € · 60 min aprox. Ritual Men Essential con diseño 72 €.'],
 'lifting-o-extensiones-pestanas':[null,'¿Curvatura sin fibras o más longitud? Compara lifting coreano, Click Lash y extensiones pelo a pelo o de volumen en Granollers. Valoración gratuita.'],
 'extensiones-pestanas-granollers':['Extensiones de pestañas en Granollers desde 35 € | Nohuska','Click Lash por 35 € en unos 30 min. Extensiones de pestañas pelo a pelo o volumen por 55 € en Granollers. Valoración gratuita y reserva directa por WhatsApp.'],
 'nohuska-natural-brow-granollers':['Laminado de cejas en Granollers | Natural Brow™ · Nohuska','Laminado de cejas en Granollers con visagismo, diseño y depilación. Compara resultados reales sin tinte (45 €) y con tinte híbrido Natural Brow™ (55 €).'],
 'lifting-pestanas-granollers':[null,'Lifting de pestañas en Granollers: coreano sin tinte 45 € o con tinte vegano 55 €. Curva a medida e hidratación en ambos. 1 h aprox. Reserva por WhatsApp.'],
 'nohuska-korean-gaze-granollers':['Korean Gaze™ en Granollers | Natural Brow™ y lifting coreano','Korean Gaze™ combina Natural Brow™ y lifting coreano de pestañas con tinte vegano. Una cita de 90 minutos aprox. en Nohuska, Granollers. Pack: 85 €.'],
 'pestanas-granollers':[null,'Pestañas en Granollers: extensiones pelo a pelo o volumen 55 €, Click Lash 35 €, tinte 10 €, lifting coreano sin tinte 45 € o con tinte 55 € y Korean Gaze™ 85 €.'],
 'pestanas-valles-oriental':[null,'Lifting coreano para el Vallès Oriental en Granollers: 45 € sin tinte o 55 € con tinte vegano, una hora aprox. También tinte, extensiones y Korean Gaze™.'],
 'pestanas-barcelona':[null,'Pestañas en Granollers, provincia de Barcelona. Lifting coreano con o sin tinte, Korean Gaze™, tinte en varios tonos y extensiones. Consulta antes de venir.'],
 'resultados':[null,'Casos propios de nanoblading, Natural Brow™, lifting, labios, pecas y micropigmentación capilar en Granollers. Compara los resultados de Nohuska.']
};
const slug=file=>file.split('/').pop().replace(/\.html$/,'');
const pmuProfile=require('./pmu_profile.cjs');
const freckleProfile=require('./freckle_profile.cjs');
const scalpProfile=require('./scalp_profile.cjs');
const market=require('./market_profile.cjs');
const direct=require('./direct_routes.cjs');
const info=file=>market.cards[file]||scalpProfile.cards[file]||freckleProfile.cards[file]||pmuProfile.cards[file]||lipProfile.cards[file]||signatureProfile.cards[file]||cards[slug(file)]||[];
const ref=id=>({'@id':id});
const type=(t,id)=>({'@type':t,'@id':id});
const imageDir=home+'assets/rediseno/img/';
function preview(file,original,hero){
 const key=slug(file);
 if(file==='index.html'||['formacion','smile','the-soul-of-nohuska','valentina'].includes(key))return hero;
 if(key==='contacto'||key==='mapa-del-sitio'||key==='guia-tratamientos-nohuska')return imageDir+'estudio-diciembre-2026.jpeg';
 if(/freckles|pecas/.test(file))return home+'assets/caso-micropigmentacion-pecas-nohuska-20261021.jpg';
 if(/micropigmentacion-capilar/.test(file))return imageDir+'capilar-mujer-antes-despues-1.jpg';
 if(/pestanas-|lifting-o-extensiones|korean-gaze/.test(key)&&!key.startsWith('extensiones-'))return imageDir+'pestanas-lifting-poster.jpg';
 if(key==='facial-contouring-granollers')return imageDir+'estudio-diciembre-2026.jpeg';
 if(key==='micropigmentacion-granollers')return imageDir+'caso-micropigmentacion-pecas-nohuska-20261021.jpg';
 return original||hero;
}

const pmu=home+'tratamientos/micropigmentacion-cejas-granollers.html';
const lam=home+'tratamientos/nohuska-natural-brow-granollers.html';
const tint=home+'tratamientos/tinte-hibrido-cejas-granollers.html#tinte-cejas-solo';
const plainBrow=lam+'#laminado-sin-tinte',signature=lam+'#service',withTint=lam+'#natural-brow-con-tinte';
const lamCatalog={...type('OfferCatalog',lam+'#catalogo'),name:'Laminado de cejas sin tinte y Natural Brow™ con tinte híbrido',url:lam};
const lamAnswer='El laminado sin tinte cuesta 45 €. Por 10 € más, Natural Brow™ añade tinte híbrido (55 €). Ambos incluyen visagismo, diseño personalizado y depilación. Duración: 1 h aprox.';
const browCatalog={...type('OfferCatalog',pmu+'#catalogo'),name:'Micropigmentación de cejas en Granollers: microblading, nanoblading, Hair Stroke, Powder Brows y técnica mixta',url:pmu};
const browOffers=['microblading','nanoblading','powder-brows','tecnica-mixta','correccion'];
const nano=pmu+'#nanoblading';
const brows=home+'tratamientos/cejas-granollers.html',men=home+'tratamientos/nohuska-men-granollers.html';
const design=brows+'#diseno-cejas',clean=brows+'#depilacion-cejas';
// El ancla histórica «diseno-masculino» selecciona mantenimiento, no Premium.
const premium=men+'#diseno-premium',tidy=men+'#diseno-masculino';
const shapeCatalog={...type('OfferCatalog',brows+'#catalogo-diseno'),name:'Diseño y depilación de cejas',url:brows};
function answer(h,previous,html){
 return h.replace('<p>'+previous+'</p>','<p>'+html+'</p>').replace(previous,html.replace(/<[^>]+>/g,''));
}
function shapeService(url,name,ca,description,price){
 const service={...type('Service',url),url,name,description,alternateName:{'@language':'ca','@value':ca},
   provider:ref(business),areaServed:[{'@type':'City',name:'Granollers'},{'@type':'AdministrativeArea',name:'Vallès Oriental'}],
   availableChannel:{'@type':'ServiceChannel',serviceUrl:url,serviceLocation:ref(business)},
   offers:{'@type':'Offer',price:price.toFixed(2),priceCurrency:'EUR',url}};
 identifyOffer(service);
 return service;
}
function nanoPhoto(file,caption){
 const src=imageDir+file;
 return {...type('ImageObject',src),contentUrl:src,caption,about:ref(nano)};
}
const marina=[
 nanoPhoto('marina-rostro-antes-v3.jpg','Marina antes del nanoblading de cejas'),
 nanoPhoto('marina-rostro-despues-v3.jpg','Marina después del nanoblading de cejas')
];
const isPage=n=>/^(?:WebPage|CollectionPage|ContactPage|AboutPage)$/.test(n['@type']);
function enrich(nodes,url,title,description,image,html){
 const key=slug(url),page=nodes.find(isPage);
 const services=nodes.filter(n=>n['@type']==='Service'),article=nodes.find(n=>n['@type']==='Article');
 const crumbs=nodes.find(n=>n['@type']==='BreadcrumbList');
 const atHome=url===home;
 const businessNode=nodes.find(n=>n['@id']===business);
 if(businessNode?.founder?.name==='Valentina')businessNode.founder['@id']=founder;
 if(atHome){
   businessNode.contactPoint={...type('ContactPoint',home+'#contact'),telephone:businessNode.telephone,contactType:'Reservas y valoraciones',url:home+'contacto.html'};
   businessNode.hasOfferCatalog['@id']=home+'#catalogue';
   Object.assign(businessNode.hasOfferCatalog.itemListElement.find(c=>c.url===pmu),browCatalog);
   Object.assign(businessNode.hasOfferCatalog.itemListElement.find(c=>c.url===lam),lamCatalog);
   Object.assign(businessNode.hasOfferCatalog.itemListElement.find(c=>c.url===brows),shapeCatalog);
   nodes.push({...type('WebSite',website),name:businessNode.name,url:home,inLanguage:'es',publisher:ref(business)});
 }
 if(key==='resultados'){
   const cases=nodes.find(n=>n['@type']==='ItemList').itemListElement;
   const entry=cases.find(e=>e.name==='Nanoblading'&&e.url===url+'#resultado-1');
   entry.item={...type('CreativeWork',entry.url),name:'Nanoblading de cejas de Marina: antes y después',about:ref(nano),image:marina};
   for(const c of cases){
     const id=c.name==='Natural Brow™'?signature:c.name==='Laminado de cejas sin tinte'?plainBrow:null;
     if(id)Object.assign(c.item,{'@id':c.item.contentUrl,about:ref(id),url:c.url});
   }
 }
 if(crumbs)crumbs['@id']??=url+'#breadcrumbs';
 if(article){
   article['@id']??=url+'#article';
   if(article.author?.name==='Valentina')article.author['@id']=founder;
 }
 for(const s of services){
   s['@id']??=url+'#service';
   if(s.availableChannel?.serviceLocation?.name==='Nohuska Beauty Lab')s.availableChannel.serviceLocation['@id']=business;
   if(url===lam){
     const color=s['@id']===signature;
     const original=services.find(t=>t['@id']===signature);
     s.areaServed=original.areaServed;
     s.availableChannel={...original.availableChannel,serviceUrl:color?withTint:plainBrow};
     s.offers.url=s.availableChannel.serviceUrl;
     identifyOffer(s);
     if(color){
       s.name='Natural Brow™ · Laminado de cejas con tinte híbrido en Granollers';
       s.description='Tratamiento firma de Nohuska: visagismo, diseño personalizado, depilación, laminado y tinte híbrido. Aproximadamente 1 hora. El tono y la dirección se adaptan a cada ceja, sin micropigmentación.';
       s.alternateName=['Natural Brow™','Brow lamination con tinte',{'@value':'Laminat de celles amb tint híbrid','@language':'ca'}];
       s.isRelatedTo=[s.isRelatedTo,ref(plainBrow),ref(tint)];
     }else{
       s.alternateName=['Brow lamination sin tinte',{'@value':'Laminació de celles sense tint','@language':'ca'}];
       s.image=imageDir+'natural-brow-antes-despues-2.jpg';
       s.isRelatedTo=ref(signature);
     }
   }
   if(s['@id']===tint){
     identifyOffer(s);
     s.isRelatedTo=ref(signature);
   }
   if(s['@id']===pmu+'#service'){
     // Un solo catálogo: las tarifas y los mínimos se definen en la oferta de cada técnica.
     s.hasOfferCatalog={...browCatalog,itemListElement:browOffers.map(id=>ref(pmu+'#'+id+'-oferta'))};
   }
   if(s['@id']===nano){
     s.description='Nanoblading de cejas en Granollers. Trazos manuales finos pelo a pelo para un efecto hiperrealista. Sesión inicial de unas 2 horas; repaso no incluido.';
     s.subjectOf=[...marina,nanoPhoto('resultado-rostro-antes-despues.jpg','Marisa antes y después del nanoblading de cejas')];
   }
   if(s['@id']===pmu+'#microblading'){
     s.description='Microblading de cejas en Granollers con trazos manuales pelo a pelo. Diseño personalizado mediante visagismo y colorimetría. El repaso se reserva aparte.';
     s.image=imageDir+'educacion-microblading.jpg';
   }
   if(key==='micropigmentacion-granollers'){
     s.name='Micropigmentación en Granollers';
     s.description=description;
     s.isRelatedTo=['cejas','labios','pecas','capilar'].map(zone=>ref(home+'tratamientos/micropigmentacion-'+zone+'-granollers.html#service'));
   }
   if(key==='powder-brows-granollers')s.isRelatedTo=ref(pmu+'#powder-brows');
   if(s['@id']===pmu+'#nanoblading'||s['@id']===pmu+'#microblading'){
     s.areaServed=services.find(t=>t.url===pmu).areaServed;
     identifyOffer(s);
     const followUp=pmu+'#oferta-repaso';
     s.offers.addOn=s['@id']===pmu+'#nanoblading'?{
       ...type('Offer',followUp),name:'Repaso de cejas de Nohuska a las 6-8 semanas',
       price:'50.00',priceCurrency:'EUR',url:pmu+'#repaso-nohuska',seller:ref(business)
     }:ref(followUp);
   }
   if(key==='micropigmentacion-cejas-barcelona'){
     for(const offer of s.offers){
       const technique=offer.name.startsWith('Nano')?'nanoblading':'microblading';
       offer.url=pmu+'#'+technique;
       offer.itemOffered=ref(offer.url);
     }
   }
   if(key==='cejas-valles-oriental')s.serviceType=[...new Set([...s.serviceType,'Microblading manual','Nanoblading manual'])];
 }
 const web=page||{...type('WebPage',url+'#webpage'),url};
 web['@id']??=url+'#webpage';
 web.name=title;
 web.description=description;
 web.inLanguage='es';
 web.isPartOf??=ref(website);
 web.publisher??=ref(business);
 if(crumbs)web.breadcrumb=ref(crumbs['@id']);
 if(atHome||key==='cejas-granollers'){
   web.mentions=[ref(pmu+'#service'),ref(nano)];
   web.relatedLink=nano;
 }
 if(key==='resultados')web.relatedLink=[pmu+'#resultado-nanoblading',plainBrow,withTint];
 if(key==='cejas-granollers'||key==='cejas-valles-oriental'){
   web.mentions=[...(web.mentions||[]),ref(plainBrow),ref(signature),ref(tint)];
   web.relatedLink=[...(web.relatedLink?[web.relatedLink]:[]),lam];
 }
 if(!web.primaryImageOfPage&&image)web.primaryImageOfPage={...type('ImageObject',url+'#primaryimage'),contentUrl:image};
 if(key==='valentina')web.mainEntity={...type('Person',founder),name:'Valentina',url:url+'#valentina',worksFor:ref(business),jobTitle:'Fundadora de Nohuska Beauty Lab'};
 if(key==='cejas-valles-oriental')web.relatedLink.push(pmu);
 if(url===brows||url===men||key==='cejas-valles-oriental'){
   web.dateModified='2026-12-14';
   web.mentions=[...(web.mentions||[]),...[design,clean,premium,tidy].map(ref)];
 }
 if(url===brows){
   services[0].hasOfferCatalog={...shapeCatalog,itemListElement:[design,clean].map(id=>ref(id+'-oferta'))};
   web.relatedLink.push(premium,tidy);
   nodes.push(shapeService(design,'Diseño de cejas femenino con visagismo y depilación','Disseny de celles amb visagisme i depilació','Estudiamos las proporciones del rostro y dibujamos una nueva forma antes de depilar.',15),
     shapeService(clean,'Mantenimiento y depilación de cejas femenino','Depilació i manteniment de celles','Retiramos el vello que sobra respetando la forma que ya llevas, sin rediseñarla.',10));
 }
 if(url===men){
   const entry=web.mainEntity.itemListElement.find(e=>e.url===brows+'#cejas-masculinas');
   Object.assign(entry,{url:premium,item:ref(premium),name:'Diseño de cejas masculino Premium'});
   nodes.push(shapeService(premium,'Diseño de cejas masculino Premium con visagismo','Disseny de celles per a homes amb visagisme','Visagismo, diseño personalizado y depilación de cejas para hombre con acabado natural.',25),
     shapeService(tidy,'Mantenimiento y depilación de cejas para hombre','Depilació de celles per a homes','Limpieza del contorno sin cambiar la forma natural de la ceja masculina.',15));
 }
 if(key==='micropigmentacion-cejas-barcelona')web.relatedLink=pmu;
 if(url===pmu)web.relatedLink=[home+'resultados.html',home+'contacto.html'];
 if(!web.mainEntity){
   const primary=article||services.find(s=>s.url===url)||(services.length===1?services[0]:null);
   web.mainEntity=primary?ref(primary['@id']):services.length?services.map(s=>ref(s['@id'])):ref(business);
   if(!primary&&['mapa-del-sitio','guia-tratamientos-nohuska'].includes(key))web.mainEntity=ref(home+'#catalogue');
 }
 if(services.length>1&&!Array.isArray(web.mainEntity))web.mentions=services.filter(s=>s['@id']!==web.mainEntity['@id']).map(s=>ref(s['@id']));
 if(url===lam){
   web.dateModified='2026-12-14';
   web.mainEntity={...lamCatalog,itemListElement:[plainBrow,signature].map(id=>ref(id+'-oferta'))};
   web.mentions=[ref(plainBrow),ref(signature),ref(tint)];
   web.primaryImageOfPage.about=ref(signature);
   web.relatedLink=[home+'resultados.html#natural-brow',home+'tratamientos/cejas-valles-oriental.html'];
 }
 lashProfile.enrich(url,nodes,web,reviews);
 skinProfile.enrich(url,nodes,web);
 signatureProfile.enrich(url,nodes,web,html);
 require('./choice_profile.cjs').enrich(nodes,web,url);
 lipProfile.enrich(url,nodes,web,html);
 extensions.enrich(url,nodes,web,html);
 if(!page)nodes.push(web);
 if(url===pmu||key==='limpieza-facial-coreana-granollers'){
   const extra=url===pmu?['powder-brows','tecnica-mixta','correccion']:['dermapen','dermaplaning','rutina','programas'];
   web.mentions=[...(web.mentions||[]),...extra.map(id=>ref(url+'#'+id))];
 }
 return nodes;
}

function identifyOffer(service){
 Object.assign(service.offers,{'@id':service['@id']+'-oferta',itemOffered:ref(service['@id']),seller:ref(business)});
}
function updateCount(h){
 return h.replace('class="hero-rating" href=', 'class="hero-rating" style="min-inline-size:min(100%,17.78711rem)" href=')
   .replace('5,0 · 50 reseñas en Google',reviews.score+' · '+reviews.count+' reseñas en Google')
   .replace('50 reseñas públicas (consultado el 8 de diciembre de 2026)',reviews.count+' reseñas públicas (consultado el '+reviews.checked+')');
}
const attr=(t,n)=>t?.match(new RegExp('\\s'+n+'="([^"]*)"','i'))?.[1];
const meta=(h,k)=>attr((h.match(/<meta [^>]+>/gi)||[]).find(t=>t.includes('"'+k+'"')),'content');
// Same 1084 × 1451 photograph. Deliver the original JPEG directly instead of
// the larger lossless WebP generated from a PNG copy. Keep the social image.
function originalPhoto(file, html) {
  if (file !== 'index.html') return html;
  const previous = 'assets/rediseno/img/valentina-mascarilla-diciembre.webp';
  const original = 'assets/rediseno/img/valentina-trabajando.jpg';
  return html
    .replace('<link rel="preload" as="image" href="'+previous+'"',
             '<link rel="preload" as="image" href="'+original+'"')
    .replace('<figure class="hero-media"><img src="'+previous+'"',
             '<figure class="hero-media"><img src="'+original+'" width="1084" height="1451"');
}

function format(file,h){
 const facial=require('./facial_barcelona.cjs');
 if(file===facial.file)return facial.render();
 h=require('./partner_profile.cjs').format(file,h);
 if(file==='nohuska-partners.html')return require('./local17.cjs').format(file,h);
 if(file==='formacion.html'){
   // Solo Academy cambia de retrato; Partners conserva la foto original.
   h=h.replaceAll('assets/rediseno/img/valentina-academy-diciembre.webp','assets/rediseno/img/valentina-academy-instagram.jpg')
      .replace('alt="Valentina, formadora de Nohuska Academy, con guantes negros y traje marrón"',
               'width="1086" height="1448" alt="Valentina, formadora de Nohuska Academy, muestra el perfil de Instagram de Nohuska en su móvil"');
 }
 if(!h.includes('application/ld+json'))return require('./extensiones_local.cjs').format(file,h);
 if(/\/(henna-lips|ritual-nohuska-masaje)-/.test(file)){
   const legacy=require('./local17.cjs').format(file,direct.format(file,h));
   return require('./refuerzo_local.cjs').format(file,legacy);
 }
 const url=home+(file==='index.html'?'':file);
 h=lashProfile.copy(url,h,reviews);
 if(url===lam){
   // Misma respuesta en el acordeón y en FAQPage.
   // En móvil el CSS de la imagen usa ancho y alto automáticos: reservar el marco 3:4 antes de la descarga.
   h=h.replace('</head>','<style media="(max-width:820px)">.page-hero figure.photo{aspect-ratio:3/4;max-height:62svh}</style></head>')
      .replaceAll('El precio del servicio completo Natural Brow es de 55 € e incluye visagismo, diseño, laminado, depilación y tinte híbrido de cejas. El tinte no se suma como un suplemento.',lamAnswer)
      .replace('fetchpriority="high" src="/assets/rediseno/img/laminado-natural-brow-mirada-20261103.jpg"','fetchpriority="high" width="1200" height="1600" src="/assets/rediseno/img/laminado-natural-brow-mirada-20261103.jpg"');
 }
 if(url===brows){
   h=answer(h,'Depende de tu pelo natural, tu tipo de piel y el resultado que deseas conseguir. Nohuska ofrece una valoración gratuita para ayudarte a elegir la técnica más adecuada.',
     'Para mantener la forma, depilación (10 €). Para cambiarla, diseño con visagismo y depilación (15 €). Nohuska Men: <a href="'+tidy.slice(home.length-1)+'">mantenimiento</a> 15 € o <a href="'+premium.slice(home.length-1)+'">diseño Premium</a> 25 €.');
   const reserve='Hola, me gustaría reservar un diseño personalizado de cejas con visagismo y depilación de 15 €. ¿Qué disponibilidad tenéis?';
   h=h.replace('Hola Nohuska, quiero solicitar cita para diseño personalizado de cejas con depilación. ¿Qué disponibilidad tenéis?',reserve)
      .replace('Hola Nohuska, quiero información sobre diseño de cejas con visagismo y solicitar una cita.',reserve)
      .replace('Hola Nohuska, quiero solicitar cita para mantenimiento y depilación de cejas.','Hola, me gustaría reservar un mantenimiento de cejas de 10 €. ¿Qué disponibilidad tenéis?')
      .replace(/solicitar cita para mantenimiento y depilación de cejas con (hilo|cera|pinzas)\."/g,'solicitar cita para mantenimiento y depilación de cejas de 10 € con $1. ¿Qué disponibilidad tenéis?" data-brow-maintenance=""');
   h=h.replace('nohuska-natural-brow-granollers.html">Natural Brow™</a><span class="sig">','nohuska-natural-brow-granollers.html#natural-brow-con-tinte">Natural Brow™</a><span class="sig">');
 }
 // El resumen de búsqueda debe describir la ficha, no el catálogo común del pie.
 if(url===pmu||['micropigmentacion-granollers','powder-brows-granollers'].includes(slug(file))){
   h=h.replace('<div class="footer-grid">','<div class="footer-grid" data-nosnippet>');
 }
 if(url===men){
   h=h.replace('diseño de cejas masculino Premium con visagismo y depilación por 25 €','diseño de cejas masculino Premium con acabado natural, visagismo y depilación por 25 €');
 }
 if(slug(file)==='cejas-valles-oriental'){
   h=answer(h,'Si te desplazas desde otro municipio del Vallès Oriental, consulta disponibilidad antes de organizar la visita. Todos los tratamientos se realizan en el estudio de Granollers.',
     'Sí. Si vienes del Vallès Oriental, pide cita en Granollers para <a href="/tratamientos/cejas-granollers.html#diseno-cejas">diseño de cejas femenino</a> o <a href="/tratamientos/nohuska-men-granollers.html#diseno-premium">masculino Premium</a>. Ambos incluyen visagismo y depilación.');
 }
 if(url===brows||url===men||slug(file)==='cejas-valles-oriental'){
   h=h.replace(/fetchpriority="high" src="\/assets\/rediseno\/img\/(marina|men)-antes-despues.jpg"/,
     'fetchpriority="high" width="1536" height="1024" src="/assets/rediseno/img/$1-antes-despues.jpg"')
     .replace('</head>','<style media="(max-width:820px)">main .page-hero figure.photo img{width:min(100%,93svh);aspect-ratio:auto 3/2}</style></head>');
 }
 // Solo historias fuera de pantalla: preload="none" por sí solo no aplaza los pósteres.
 if(url===home||url===pmu){
   h=h.replace(/<video (?=[^>]*preload="none")(?![^>]*loading=)/g,'<video loading="lazy" ')
      .replace(/<img [^>]*marina-rostro-(?:antes|despues)-v3\.jpg[^>]*>/g,
        tag=>tag.includes('fetchpriority=')?tag:tag.replace('loading="lazy"','loading="lazy" fetchpriority="low"'));
 }
 if(url===pmu)h=h.replace('fetchpriority="high" src="/assets/rediseno/img/marina-antes-despues.jpg"',
   'fetchpriority="high" width="1536" height="1024" src="/assets/rediseno/img/marina-antes-despues.jpg"');
 h=skinProfile.copy(url,h);
 h=signatureProfile.copy(file,h);
 h=require('./choice_profile.cjs').copy(file,h);
 h=h.replace(/<main\b[\s\S]*?<\/main>/,body=>lipProfile.copy(file,body,{...reviews,checked:'15 de diciembre de 2026'}));
 h=h.replace(/<main\b[\s\S]*?<\/main>/,body=>extensions.copy(file,body,reviews));
 if(file===extensions.file){
   h=h.replace('</head>','<noscript><style>#reservar label,#reservar select{display:none}</style></noscript></head>');
 }
 const [newTitle,newDesc]=info(file),title=newTitle||h.match(/<title>(.*?)<\/title>/)[1],desc=newDesc||meta(h,'description');
 const hero=h.match(/<img [^>]+>/i)?.[0],src=attr(hero,'src');
 const heroURL=src&&new URL(src,url).href;
 const image=preview(file,meta(h,'og:image'),heroURL);
 h=updateCount(h).replace(/<title>.*?<\/title>/,'<title>'+title+'</title>');
 const fields={'description':desc,'og:title':title,'og:description':desc,'og:url':url,'og:site_name':'Nohuska Beauty Lab','og:locale':'es_ES','og:type':meta(h,'og:type')||'website','twitter:title':title,'twitter:description':desc,'twitter:card':'summary_large_image'};
 if(image){fields['og:image']=image;fields['twitter:image']=image;}
 h=h.replace(/<meta [^>]+>/gi,t=>{
   const k=attr(t,'name')||attr(t,'property');
   if(!Object.hasOwn(fields,k))return t;
   const content=fields[k];delete fields[k];
   return t.replace(/content="[^"]*"/,'content="'+content+'"');
 });
 const extra=Object.entries(fields).map(([k,v])=>'<meta '+(k.startsWith('og:')?'property':'name')+'="'+k+'" content="'+v+'">');
 if((url===lam||file===extensions.file||['tratamientos/micropigmentacion-pecas-granollers.html','index.html','tratamientos/micropigmentacion-cejas-granollers.html','tratamientos/micropigmentacion-cejas-barcelona.html','tratamientos/limpieza-facial-coreana-granollers.html','tratamientos/micropigmentacion-labios-granollers.html'].includes(file))&&heroURL&&!h.includes('as="image"')){
   h=h.replace(/<link [^>]*as="font"[^>]*>/,m=>m+'\n<link rel="preload" as="image" href="'+src+'" fetchpriority="high">');
 }
 if(file==='tratamientos/micropigmentacion-labios-granollers.html'){
   // Cargar las dos variantes que intervienen en el primer ajuste de líneas de la portada.
   const fonts=['dm-sans-latin-wght-normal','cormorant-latin-wght-italic']
     .map(font=>'<link as="font" crossorigin="" href="/assets/rediseno/fonts/'+font+'.woff2" rel="preload" type="font/woff2"/>');
   h=h.replace('<link rel="preload" as="image"',fonts.join('\n')+'\n<link rel="preload" as="image"');
 }
 h=originalPhoto(file,h);
 if(extra.length)h=h.replace('</head>',extra.join('\n')+'\n</head>');
 // Los bloques de catálogo ya tienen identificadores y tarifas contrastados.
 h=h.replace(/(<script type="application\/ld\+json"(?: id="catalogue-services")?>)([\s\S]*?)(<\/script>)/g,(m,open,raw,close)=>{
   const j=JSON.parse(raw);
   if(open.includes('catalogue-services')){
     if(url===pmu)j['@graph'].forEach(identifyOffer);
     else if(slug(file)==='limpieza-facial-coreana-granollers'){
       skinProfile.catalogue(j['@graph']);
       require('./choice_profile.cjs').relateServices(slug(file),j['@graph']);
     }
     else return m;
     return open+'\n'+JSON.stringify(j,null,2)+'\n'+close;
   }
   if(j['@graph']){
     enrich(j['@graph'],url,title,desc,image,h);
   }else if(file==='index.html'){
     const {'@context':context,...entity}=j;
     return open+JSON.stringify({'@context':context,'@graph':enrich([entity],url,title,desc,image,h)})+close;
   }else if(j['@type']==='FAQPage'&&file==='valentina.html'){
     // Estudio publica las preguntas fuera del grafo de AboutPage.
     signatureProfile.syncFaq(file,j);
   }else if(isPage(j)){
     enrich([j],url,title,desc,image,h);
   }else return m;
   return open+JSON.stringify(j)+close;
 });
 h=freckleProfile.format(file,pmuProfile.format(file,browProfile.format(file,require('./rate_contacts.cjs').format(file,h))));
 const expanded=require('./expansion_profile.cjs').format(file,direct.format(file,market.format(file,scalpProfile.format(file,h))));
 const local=require('./local17.cjs').format(file,require('./cierre_seo.cjs').format(file,expanded));
 const manual=require('./microblading.cjs').format(file,require('./reserva_estudio.cjs').format(file,local));
 return require('./capilar_local.cjs').format(file,require('./signature_freckles.cjs').format(file,require('./cejas_local.cjs').format(file,require('./extensiones_local.cjs').format(file,require('./lifting_local.cjs').format(file,require('./refuerzo_local.cjs').format(file,manual))))));
}
function sitemap(xml){
 const dated=xml.replace(/<url><loc>https:\/\/nohuska\.com\/([^<]*)<\/loc>(?:<lastmod>[^<]+<\/lastmod>)?<\/url>/g,(m,path)=>{
   const file=path||'index.html';
   if(lipProfile.pages.has(file)||lipProfile.connected.has(file))return '<url><loc>'+home+path+'</loc><lastmod>'+lipProfile.updated+'</lastmod></url>';
   if(skinProfile.updatedPages.has(file))return '<url><loc>'+home+path+'</loc><lastmod>'+skinProfile.updated+'</lastmod></url>';
   if(file===extensions.file||lashProfile.updatedPages.has(file))return '<url><loc>'+home+path+'</loc><lastmod>'+lashProfile.updated+'</lastmod></url>';
   if(browProfile.pages.has(file))return '<url><loc>'+home+path+'</loc><lastmod>'+browProfile.updated+'</lastmod></url>';
   return info(file).length||['index.html','valentina.html','navidad-2026.html','tratamientos/guia-tratamientos-nohuska.html'].includes(file)?'<url><loc>'+home+path+'</loc><lastmod>2026-12-14</lastmod></url>':m;
 });
 const expanded=require('./expansion_profile.cjs').sitemap(direct.sitemap(market.sitemap(scalpProfile.sitemap(freckleProfile.sitemap(pmuProfile.sitemap(browProfile.imageSitemap(dated)))))));
 const local=require('./local17.cjs').sitemap(require('./partner_profile.cjs').sitemap(expanded));
 return require('./capilar_local.cjs').sitemap(require('./signature_freckles.cjs').sitemap(require('./cejas_local.cjs').sitemap(require('./extensiones_local.cjs').sitemap(require('./lifting_local.cjs').sitemap(require('./refuerzo_local.cjs').sitemap(require('./microblading.cjs').sitemap(require('./reserva_estudio.cjs').sitemap(local))))))));
}
const men360=require('./men360.cjs');
module.exports={format:(file,h)=>men360.format(file,format(file,h)),sitemap:xml=>men360.sitemap(sitemap(xml)),updateCount,info,reviews,source};
