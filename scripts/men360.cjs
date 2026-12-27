'use strict';
// Adaptación editorial de las páginas existentes. Nunca se crean sedes ni ofertas
// a partir de una búsqueda: importes, textos de reserva y destinos salen de la carta.
const men='tratamientos/nohuska-men-granollers.html';
const school='formacion.html',partner='nohuska-partners.html',skin='tratamientos/limpieza-facial-barcelona.html';
const local='tratamientos/centro-estetica-granollers.html';
const bcn='tratamientos/micropigmentacion-barcelona.html';
const guide='guias/limpieza-facial-coreana-que-es.html';
const lashes='guias/lifting-o-extensiones-pestanas.html';
const pages=new Set([men,school,partner,skin,'valentina.html',local,bcn,guide,lashes]);
const site='https://nohuska.com/',ref=id=>({'@id':id}),provider=ref(site+'#business');
const clean=s=>s.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const attr=(s,key)=>s.match(new RegExp(' '+key+'="([^"]*)"'))?.[1];
const titleMap={
 [local]:['Centro de estética en Granollers | Cejas y facial · Nohuska','Estudio privado de Valentina en Granollers. Diseño de cejas, lifting coreano, micropigmentación y limpieza facial vegana. Valoración gratuita por WhatsApp.'],
 [bcn]:['Micropigmentación en Barcelona | Técnicas y precios · Nohuska','Cejas pelo a pelo, labios, pecas y micropigmentación capilar en Barcelona ciudad. Compara precios y pide tu valoración gratuita con Valentina por WhatsApp.'],
 [guide]:['Limpieza facial coreana: pasos, masaje y precio | Nohuska','¿Qué incluye la limpieza facial coreana de 50 €? Masaje facial, cervical y capilar en una hora. Cuándo elegir K-Beauty y cuándo añadir dermaplaning.'],
 [men]:['Estética masculina en Granollers | Cejas y facial · Nohuska Men','Limpieza facial masculina con tres masajes, 50 €. Depilación de cejas 15 € o diseño con visagismo 25 €. Cita en Granollers y Barcelona por WhatsApp.'],
 [school]:['Cursos de micropigmentación en Granollers | Nohuska Academy','Formación privada 1:1 con Valentina en Granollers: nanoblading, diseño de cejas, pecas y micropigmentación capilar. Pide el dossier de tu especialidad.'],
 [partner]:['Micropigmentadora para centros en Barcelona | Nohuska Partners','Valentina se desplaza a clínicas, centros de estética y barberías de Barcelona, Granollers y alrededores. Colaboración profesional por jornadas. Pide propuesta.']
};
const agenda='Limpieza facial masculina K-Beauty con cosmética vegana y masaje facial, cervical y capilar. Unos 60 minutos. Valentina adapta la exfoliación, la extracción si procede y la mascarilla a tu piel.';
function metadata(file,h){
 if(!pages.has(file))return h;
 if([men,school,partner,skin].includes(file))h=h.replace(/(nohuska-conversiones\.js|nohuska-recorrido\.js)\?v=[\w-]+/g,'$1?v=20261221-men');
 const pair=titleMap[file];
 if(!pair)return h;
 const [title,desc]=pair;
 h=h.replace(/<title>.*?<\/title>/,'<title>'+title+'</title>').replace(/<meta [^>]+>/g,t=>{
   const k=attr(t,'name')||attr(t,'property');
   if(!/^(?:description|(?:twitter|og):(?:title|description))$/.test(k))return t;
   return t.replace(/content="[^"]*"/,'content="'+(k.endsWith('title')?title:desc)+'"');
 });
 if(file===school){
   const sizes={'caso-micropigmentacion-pecas-nohuska-20261021':[736,981],'educacion-nanoblading':[900,1200],'capilar-hombre-antes-despues':[795,409],'natural-brow-antes-despues-3':[1536,1024]};
   h=h.replace(/<img [^>]*loading="lazy"[^>]*>/g,tag=>{
     const dim=sizes[attr(tag,'src').split('/').pop().split('.')[0]];
     return !dim||attr(tag,'width')?tag:tag.replace(' loading=', ' width="'+dim[0]+'" height="'+dim[1]+'" loading=');
   });
 }
 return h;
}
function menBody(h){
 h=h.replace(/<p class="lead">Diseño de cejas, cuidado facial y estética masculina en Granollers[^]*?<\/p>/,
  '<p class="lead">Limpieza facial masculina, diseño y depilación de cejas. Elige tu cita en <a href="#cita-granollers">Granollers</a> o <a href="#cita-barcelona">Barcelona ciudad</a>.</p>')
  .replace('Precios para ambas sedes.</p>','Mismas tarifas. <a data-men-switch="" href="#cita-barcelona">Ver carta para Barcelona</a>.</p>')
  .replace('Micropigmentación capilar hiperrealista para hombres: entradas, coronilla, efecto densidad y efecto rapado.',
   'Micropigmentación capilar masculina: diseño de la línea frontal, efecto rapado o densidad visual en la coronilla. Valoramos también cicatrices de injerto.')
  .replace('Cuéntanos qué deseas mejorar. También puedes consultar','¿Cejas con huecos? Valoramos el <a href="/tratamientos/micropigmentacion-cejas-barcelona.html">pelo a pelo en Barcelona</a> o en <a href="/tratamientos/micropigmentacion-cejas-granollers.html">Granollers</a>. También puedes consultar');
 const notes={
   mantenimiento:'¿Solo el entrecejo o el contorno? La depilación mantiene tu forma y grosor, sin rediseñar.',
   premium:'Visagismo y depilación. Estudiamos tus facciones y acordamos el grosor y la forma antes de perfilar.',
   laminado:'Orienta el pelo rebelde sin añadir color. Incluye diseño y depilación.',
   'natural-brow':'Visagismo, diseño y depilación con laminado y color.',
   facial:'60 min aprox. · Higiene coreana vegana con masaje facial, cervical y capilar. ¿Tu primera vez? Consulta el ritual en <a href="/tratamientos/limpieza-facial-coreana-granollers.html#facial-hombre">Granollers</a> o en <a href="/tratamientos/limpieza-facial-barcelona.html#facial-hombre">Barcelona</a>.'
 };
 return h.replace(/<li id="tarifa-men-([^"]+)">[^]*?<\/li>/g,(row,id)=>{
   if(!notes[id])return row;
   const note='<span class="detail">'+notes[id]+'</span>';
   if(row.includes('class="detail"'))return row.replace(/<span class="detail">[^]*?<\/span>/,note);
   return row.replace('</li>',note+'\n</li>');
 });
}
function menuRows(h){
 return [...h.matchAll(/<li id="tarifa-men-([^"]+)">([^]*?)<\/li>/g)].map(([,id,body])=>{
  const a=body.match(/<a [^>]*data-rate-id=[^>]+>(.*?)<\/a>/);
  const target=attr(a[0],'href'),name=clean(body.split('<span class="amount">')[0]).replace(/Firma$/,'').trim();
  const price=Number(clean(a[1]).replace(/\D/g,'')).toFixed(2);
  const detail=clean(body.match(/<span class="detail">([^]*?)<\/span>/)?.[1]||'');
  return {id,name,price,detail,target,min:/Desde/.test(a[1]),intent:attr(a[0],'data-contact-intent')};
 });
}
const toBarcelona=url=>url.replace('en%20Granollers','en%20Barcelona%20ciudad').replace('-GRANOLLERS-','-BARCELONA-').replaceAll('(','%28').replaceAll(')','%29');
const action=(name,target)=>({'@type':'CommunicateAction',name,target});
function menGraph(nodes,h){
 const rows=menuRows(h);
 if(rows.length!==17)throw Error('Carta Men incompleta');
 const ids={premium:'diseno-premium',mantenimiento:'diseno-masculino',facial:'facial',essential:'men-essential',signature:'men-signature',total:'men-total',diamond:'men-diamond'};
 const page=nodes.find(n=>n['@type']==='CollectionPage'),entries=[];
 const areas=[{'@type':'City',name:'Granollers'},{'@type':'AdministrativeArea',name:'Vallès Oriental'},{'@type':'City',name:'Barcelona'}];
 for(const row of rows){
   const {id,name,price,min,target,detail}=row,url=site+men+'#'+(ids[id]||'tarifa-men-'+id);
   let service=nodes.find(n=>n['@id']===url);
   if(!service){
     const label=name+' · Nohuska Men';
     const cost=min?{priceSpecification:{'@type':'PriceSpecification',minPrice:price,priceCurrency:'EUR'}}:{price,priceCurrency:'EUR'};
     service={'@type':'Service','@id':url,url,name:label,provider,offers:{'@type':'Offer','@id':url+'-oferta',name:label,url,...cost,itemOffered:ref(url),seller:provider}};
     nodes.push(service);
   }
   service.areaServed=areas;
   service.availableChannel={'@type':'ServiceChannel',serviceUrl:url};
   if(detail)service.description=detail;
   if(id==='facial'){
     service.description=agenda;
     service.alternateName=['Higiene facial masculina','Neteja facial per a homes','Men’s facial with massage'];
   }
   const verb=row.intent==='valuation'?'Pedir valoración':'Solicitar cita';
   service.potentialAction=[action(verb+' en Granollers · '+name,target),action(verb+' en Barcelona ciudad · '+name,toBarcelona(target))];
   entries.push(ref(url));
 }
 page.mainEntity={'@type':'ItemList',name:'Carta Nohuska Men',numberOfItems:rows.length,itemListElement:entries.map((item,i)=>({'@type':'ListItem',position:i+1,item}))};
}

function academy(nodes,h){
 const page=nodes.find(n=>n['@type']==='WebPage');
 if(!page)return;
 const programs=[...h.matchAll(/<article class="academy-card reveal">([^]*?)<\/article>/g)].map(([,card])=>{
   const a=card.match(/<a [^>]*id="academy-[^"]+"[^>]*>/)[0];
   const id=attr(a,'id'),url=site+school+'#'+id;
   const name=clean(card.match(/<span class="label">([^]*?)<\/span>/)[1]);
   const description=clean(card.match(/<p[^>]*>([^]*?)<\/p>/)[1]);
   return {'@type':'Course','@id':url+'-curso',url,name,description,provider,
     image:site+attr(card,'src'),
     teaches:[...card.matchAll(/<li[^>]*>([^]*?)<\/li>/g)].map(m=>clean(m[1])),
     hasCourseInstance:{'@type':'CourseInstance',courseMode:'Privada 1:1',location:{'@type':'City',name:'Granollers'},instructor:{'@type':'Person',name:'Valentina',url:site+'valentina.html'}},
     potentialAction:action('Solicitar dossier · '+name,attr(a,'href'))};
 });
 if(programs.length!==4)throw Error('Revisar programas de Academy');
 page.mainEntity=programs;
}
function body(file,h){
 h=metadata(file,h);
 if(file===men)return menBody(h).replace('<span class="name">Laminado o alisado de bigote</span>',
   '<span class="name"><a href="/tratamientos/laminado-bigote-granollers.html" style="color:inherit;text-decoration:inherit">Laminado o alisado de bigote</a></span>');
 if(file===lashes)return h.replace('Consulta disponibilidad antes de desplazarte.</p>',
   'Para una cita en <a href="/tratamientos/pestanas-barcelona.html">Barcelona ciudad</a>, consulta disponibilidad.</p>');
 if(file===bcn)return h.replace('La sesión inicial de nanoblading dura aproximadamente 2 horas. Las correcciones de trabajos antiguos tienen un precio desde 350 €, tras valoración.',
   'Nanoblading: unas 2 h. <a href="/tratamientos/micropigmentacion-cejas-barcelona.html#bcn-powder-brows" style="color:inherit;text-decoration:inherit">Powder Brows: 287 €</a>. <a href="/tratamientos/micropigmentacion-cejas-barcelona.html#bcn-tecnica-mixta" style="color:inherit;text-decoration:inherit">Técnica mixta: 327 €</a>. Correcciones de trabajos antiguos desde 350 €, tras valoración.');
 if(file===school)return h.replace('Formaciones especializadas en micropigmentación, hiperrealismo y diseño avanzado de la mirada.',
  'Formación privada 1:1 con Valentina en Granollers. Elige nanoblading, cejas, pecas o micropigmentación capilar.')
  .replace('En Nohuska Beauty Lab, Granollers, Barcelona.</p>','En Granollers, Vallès Oriental (provincia de Barcelona). Si vienes de Barcelona ciudad o de otra comarca, consulta las fechas antes de organizar el viaje.</p>')
  .replace('Cada programa se adapta al nivel de experiencia y a los requisitos previos de la alumna.',
   'Cada programa se adapta a tu experiencia. Si prefieres que Valentina se desplace a tu centro para atender a tus clientes, consulta <a href="nohuska-partners.html">Nohuska Partners</a>.');
 if(file===partner)return h
  .replace('Valentina colabora con centros de estética, clínicas capilares y de medicina estética, peluquerías y profesionales de la belleza.',
   'Valentina se desplaza a centros de estética, clínicas capilares y de medicina estética, peluquerías y barberías de Barcelona, Granollers y alrededores.')
  .replace('>Micropigmentación labial</a>','>Micropigmentación labial · Lip Blush</a>')
  .replace('>Neutralización de labios</a>','>Neutralización de labios · Dark Lips</a>')
  .replace('Un centro de estética puede empezar con microblading o nanoblading. Para una clínica capilar, Nohuska puede valorar densidad, línea frontal o camuflaje de cicatrices. La elección depende de tus clientes y de las condiciones del espacio.</p>',
    'Una barbería puede consultar por cejas masculinas o micropigmentación capilar; una clínica de trasplante, por densidad visual, línea frontal o camuflaje de cicatrices. Para un centro de estética valoramos nanoblading, Lip Blush o pecas. Si quieres aprender la técnica, consulta <a href="formacion.html">Nohuska Academy</a>.</p>');
 if(file==='valentina.html')return h.replace('Formación de profesionales · Nohuska Academy.</span>','Formación de profesionales · <a href="formacion.html">Nohuska Academy</a>.</span>');
 if(file===skin&&!h.includes('id="facial-hombre"')){
  const label='¿Cómo es mi primera limpieza facial masculina en Barcelona?';
  const msg='Hola, Nohuska. Me interesa Nohuska Men · K-Beauty Luxury Facial (50 €) en Barcelona ciudad. Quisiera pedir cita. ¿Qué disponibilidad tenéis?\n\nReferencia: WEB-MEN-FACIAL-BARCELONA-DIRECTO-O-DESCONOCIDO';
  const link='https://wa.me/34624011715?text='+encodeURIComponent(msg).replaceAll('(','%28').replaceAll(')','%29');
  const reply='El ritual de <a href="/'+men+'#cita-barcelona">Nohuska Men</a> cuesta 50 € y dura unos 60 minutos. Valentina te atiende de forma individual. Cuéntale si llevas barba, cómo notas la piel tras el afeitado o si te preocupan los puntos negros. Adapta la limpieza, la exfoliación y la mascarilla a tu piel y valora si conviene hacer extracciones. Incluye cosmética vegana y masaje facial, cervical y capilar. <a data-cta-position="directo-men-facial-bcn" data-fixed-consultation="" data-studio-city="barcelona" data-contact-intent="appointment" data-service="men-facial" data-web-reference="" href="'+link+'">Pedir cita en Barcelona por WhatsApp</a>.';
  return h.replace('Si buscas una higiene facial con masaje, elige este ritual.','Para tu <a href="#facial-hombre">primera limpieza facial masculina</a> o una higiene con masaje, elige este ritual.')
   .replace('<details><summary>¿Qué puedo consultar gratis','<details id="facial-hombre"><summary>'+label+'</summary><p>'+reply+'</p></details>\n<details><summary>¿Qué puedo consultar gratis');
 }
 return h;
}
function format(file,h){
 if(!pages.has(file))return h;
 h=body(file,h);
 const faq=[...h.matchAll(/<details(?: [^>]*)?><summary>([^<]+)<\/summary><p>((?:(?!<\/details>)[^])*)<\/p><\/details>/g)]
  .map(([,q,a])=>({'@type':'Question',name:clean(q),acceptedAnswer:{'@type':'Answer',text:clean(a)}}));
 return h.replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)<\/script>/g,(block,open,raw)=>{
  const data=JSON.parse(raw),nodes=data['@graph']||[data];
  for(const n of nodes){
   if(['WebPage','CollectionPage'].includes(n['@type'])){
    if(titleMap[file])[n.name,n.description]=titleMap[file];
    n.dateModified='2026-12-21';
   }
   if(n['@type']==='FAQPage'&&[school,partner,skin].includes(file)){
    if(faq.length!==(file===school?10:file===skin?5:4))throw Error(file+': preguntas incompletas');
    n.mainEntity=faq;
   }
   if(file===partner&&n['@type']==='Service'){
     n.description=titleMap[partner][1];
     n.audience={'@type':'BusinessAudience',audienceType:'Centros de estética, clínicas, peluquerías y barberías'};
     n.alternateName=['Micropigmentadora col·laboradora per a centres','Micropigmentation services for salons and clinics'];
   }
  }
  if(file===men&&nodes.some(n=>n['@type']==='CollectionPage'))menGraph(nodes,h);
  if(file===school)academy(nodes,h);
  return open+JSON.stringify(data)+'</script>';
 });
}
function sitemap(xml){
 for(const f of pages)xml=xml.replace(new RegExp('('+site+f+'</loc>\\s*<lastmod>)\\d{4}-\\d{2}-\\d{2}'),'$12026-12-21');
 return xml;
}
// Conservar servicio, intención y referencia de las dos cartas, sin acortar
// los mensajes ni confundir una valoración con una reserva.
function officialContacts(t){
 return t.split('\n').map(line=>{
   if(!line.includes('[WhatsApp Barcelona]'))return line;
   line=line.replace(/\[WhatsApp Granollers\]\([^)]+\) · /,'');
   return line.replace(/(\[Ver en Barcelona\]\([^)]+\) · )?\[WhatsApp Barcelona\]\((https:\/\/wa\.me\/34624011715\?text=[^)]+)\)$/, (link,view,url)=>{
     const msg=new URL(url).searchParams.get('text');
     if(!msg.includes('Barcelona ciudad')||!msg.includes('-BARCELONA-'))throw Error('Destino de carta sin ciudad');
     const gr=msg.replace('Barcelona ciudad','Granollers').replace('-BARCELONA-','-GRANOLLERS-');
     return '[WhatsApp Granollers](https://wa.me/34624011715?text='+encodeURIComponent(gr).replace(/\(/g,'%28').replace(/\)/g,'%29')+') · '+link;
   });
 }).join('\n');
}
function llms(t){
 t=officialContacts(t);
 return t.replace('sección del mismo centro en Granollers, no una marca o sede independiente.',
   'línea de estética masculina de Nohuska Beauty Lab. Cita previa con las mismas tarifas en Granollers (Vallès Oriental) y [Barcelona ciudad]('+site+men+'#cita-barcelona).')
  .replace('K-Beauty Luxury Facial, 50 € / unos 60 minutos. Elige cita o valoración de la piel gratuita.',
   'K-Beauty Luxury Facial, 50 € / unos 60 minutos, cosmética vegana y masaje facial, cervical y capilar. [Primera limpieza facial masculina en Barcelona]('+site+skin+'#facial-hombre). Valoración de la piel gratuita.')
  .replace('micropigmentacion-cejas-granollers.html#cejas-masculinas): microblading 257','nohuska-men-granollers.html#tarifa-men-microblading): microblading 257')
  .replace('Valentina se desplaza a centros de estética, clínicas y peluquerías de Barcelona','Valentina se desplaza a centros de estética, clínicas, barberías y peluquerías de Barcelona')
  .replace(/### Formación y regalos\n(?!\n\[Nohuska Academy)/,'### Formación y regalos\n\n[Nohuska Academy]('+site+school+'): formación privada 1:1 con Valentina en Granollers (Vallès Oriental). El dossier de cada programa detalla requisitos, práctica y duración. Para recibir a una profesional en tu centro, consulta [Partners]('+site+partner+').\n');
}
const recovery=require('./recuperacion.cjs');
const barcelonaSite=require('./barcelona.cjs');
module.exports={
  format:(f,h)=>barcelonaSite.format(f,recovery.format(f,format(f,h))),
  metadata:(f,h)=>barcelonaSite.format(f,recovery.metadata(f,metadata(f,h))),
  sitemap:xml=>barcelonaSite.sitemap(recovery.sitemap(sitemap(xml))),
  llms:t=>barcelonaSite.llms(recovery.llms(llms(t))),
  pages
};
