'use strict';
// Última etapa para todo el catálogo, incluidos los documentos regenerados desde históricos.
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname,'..');
const base = 'https://nohuska.com/';
const name = 'Nohuska Beauty Lab Barcelona';
const page = 'barcelona.html';
const url = base + page;
const sedes = require('./sedes.cjs');
const lam = require('./laminado.cjs');
const multi = require('./multisede.cjs');
const cartas = require('./carta_barcelona.cjs');
const comercial = require('./comercial.cjs');
const fichas = require('./fichas_bcn.cjs');
const brows = require('./brow_routes.cjs');
const street = 'Carrer de Provença, 238, bajos';
const priority = new Set(['pestanas-granollers','extensiones-pestanas-granollers','lifting-pestanas-granollers',
  'nohuska-natural-brow-granollers','pestanas-valles-oriental','cejas-valles-oriental','micropigmentacion-valles-oriental']
  .map(slug=>'tratamientos/'+slug+'.html'));
const maps = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(street + ', 08008 Barcelona, España');
const date = '2026-12-27';
const ref = id => ({'@id': base+'#'+id});
const city = ref('barcelona'), brand = ref('organization'), artist = ref('valentina');
const oldPlace = base+'tratamientos/micropigmentacion-barcelona.html#estudio-barcelona';
const menu = 'tratamientos/guia-tratamientos-nohuska.html';
const sections = ['index.html','contacto.html','valentina.html',menu];
const local = f => /^tratamientos\/[^/]+-barcelona\.html$/.test(f);
const changed = f => local(f) || sections.includes(f) || f === page;
const cityLink = '<a href="/barcelona.html">Barcelona ciudad</a>';
const read = f => fs.readFileSync(path.join(root,f),'utf8').replace(/\r\n/g,'\n');
const esc = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;');
const json = obj => '<script type="application/ld+json">'+JSON.stringify(obj).replaceAll('<','\\u003c')+'</script>';
const ld = /(<script type="application\/ld\+json"[^>]*>)([^]*?)<\/script>/g;

const edits = [
 ['Valentina te facilita por privado la dirección del estudio de Barcelona ciudad.', 'En Barcelona, Valentina te atiende en el Eixample, cerca de Balmes.'],
 ['Te damos la dirección de Barcelona por privado al organizar tu visita.', 'En Barcelona te atendemos en '+street+', en el Eixample.'],
 ['Dirección por privado al contactar por WhatsApp.', street+', 08008 Barcelona.'],
 ['Atendemos con cita previa y te damos la dirección por privado.', 'Te atendemos con cita previa en '+street+', en el Eixample.'],
 ['Te confirmamos la disponibilidad y la dirección por WhatsApp en privado.', 'Pide cita por WhatsApp para '+street+', en el Eixample.'],
 ['Valentina te confirmará la fecha y la ubicación por privado.', 'Valentina confirmará contigo el estudio y la fecha.'],
 ['Te indicaremos por privado cómo llegar al estudio de Barcelona.', 'En el Eixample te atendemos en '+street+'.'],
 ['(dirección por privado)', '('+street+')'],
 ['Atendemos solo con cita previa y te indicamos cómo llegar por privado.', 'Te atendemos con cita previa en '+street+'.'],
 ['La dirección de Barcelona se facilita por privado.', 'En Barcelona estamos en '+street+', en el Eixample.'],
 ['por WhatsApp y recibir la dirección en privado', 'por WhatsApp. Te atendemos en '+street],
 ['Barcelona ciudad por WhatsApp, en '+street, 'Barcelona ciudad por WhatsApp. Te atendemos en '+street],
 ['<li>Barcelona ciudad<br/>Indicaciones por WhatsApp</li>','<li>Avinguda Sant Esteve, 40<br/>08402 Granollers</li>'],
 ['en Barcelona (Eixample): 45 € sin tinte o 55 € con tinte vegano. Extensiones pelo a pelo o volumen: primera puesta 55 €. Cita por WhatsApp.', 'en Barcelona (Eixample): 45 € sin tinte o 55 € con tinte vegano. Extensiones: primera puesta 55 €. Cita por WhatsApp.'],
 ['Te confirmamos la cita y la dirección del estudio de Barcelona ciudad en privado.', 'Te confirmamos la cita en '+street+', Barcelona.'],
 ['Cita previa y dirección en privado.', 'Solo con cita previa en '+street+', Eixample.'],
 ['Te indicamos cómo llegar por privado.', 'Estamos en '+street+', en el Eixample.'],
 ['consultar fechas y recibir las indicaciones por privado', 'consultar fechas en '+street],
 ['la dirección se facilita por privado.', 'estamos en '+street+', en el Eixample.'],
 ['Dirección por privado al contactar con Valentina.', street+', 08008 Barcelona, Eixample.'],
 ['dirección de Barcelona por privado', 'Barcelona: '+street],
 ['con cita previa y dirección privada', 'con cita previa en '+street]
];
const publicCopy = text => sedes.publicCopy(edits.reduce((out,[old,value]) => out.replaceAll(old,value),text)
  .replace('href="/tratamientos/micropigmentacion-barcelona.html">estudio de Barcelona','href="/barcelona.html">estudio de Barcelona'));

function entities(brandVoice=false){
  return [
    {...brand,'@type':'Organization',name:'Nohuska Beauty Lab',url:base,founder:artist,
      subOrganization:[ref('business'),city]},
    {...artist,'@type':'Person',name:'Valentina',url:base+'valentina.html#valentina'},
    {...city,'@type':['BeautySalon','LocalBusiness'],name,url,branchCode:'BCN',
      parentOrganization:brand, telephone:'+34624011715',priceRange:'€€',hasMap:maps,
      address:{'@type':'PostalAddress',streetAddress:street,addressLocality:'Barcelona',
        postalCode:'08008',addressRegion:'Barcelona',addressCountry:'ES'},
      description:brandVoice?'Nohuska Beauty Lab en el Eixample de Barcelona. Atención exclusivamente con cita previa.':'Nohuska Beauty Lab en el Eixample de Barcelona. Valentina te atiende exclusivamente con cita previa.',
      contactPoint:{'@type':'ContactPoint',telephone:'+34624011715',contactType:'Reservas',
        url:url+'#reservar'},employee:artist}
  ];
}
function connect(value,inCity=false){
  if(!value || typeof value!=='object')return value;
  if(Array.isArray(value))return value.map(v=>connect(v,inCity));
  if(value['@id']===oldPlace)return city;
  if(value['@id']===base+'#business' && value.address?.addressLocality==='Granollers'){
    value.parentOrganization=brand;
    value.branchCode='GRA';
    return value;
  }
  const bcn=inCity || /-barcelona\.html#|#bcn-/.test(value['@id']||'') ||
    value.availableChannel?.serviceLocation?.['@id']===oldPlace;
  if(bcn && value['@type']==='Service'){
    value.provider=Array.isArray(value.provider)?[city,artist]:city;
    if(value.availableChannel?.['@type']==='ServiceChannel')value.availableChannel.serviceLocation=city;
  }
  if(bcn && value['@type']==='Offer')value.seller=city;
  if(bcn && value['@type']==='CommunicateAction' && value.recipient?.['@id']===base+'#business')
    value.recipient=city;
  for(const [k,v] of Object.entries(value)){
    if(k==='serviceLocation' && v?.['@id']===oldPlace)value[k]=city;
    else if(typeof v==='object')value[k]=connect(v,bcn);
  }
  return value;
}
// Las URL históricas explican una baja, no son servicios ni ofertas reservables.
const retired=new Set(['tratamientos/henna-lips-granollers.html','tratamientos/ritual-nohuska-masaje-granollers.html']);
function archiveMetadata(file,html){
  const url=base+file;
  const title=html.match(/<title>([^<]+)<\/title>/)[1];
  const description=html.match(/<meta content="([^"]+)" name="description"/)[1];
  return html.replace(ld,(block,open,raw)=>{
    const graph=JSON.parse(raw)['@graph'];
    const trail=graph?.find(n=>n['@type']==='BreadcrumbList');
    if(!trail)return block;
    const crumbs={'@id':url+'#breadcrumbs'};
    const page={'@type':'WebPage','@id':url+'#webpage',url,name:title,description,
      inLanguage:'es',breadcrumb:crumbs,publisher:ref('business')};
    const place=multi.sede.granollers;
    const publisher={'@type':['BeautySalon','LocalBusiness'],'@id':place.id,
      name:'Nohuska Beauty Lab',url:base,telephone:'+34624011715',parentOrganization:brand,
      address:{'@type':'PostalAddress',streetAddress:place.address,addressLocality:place.name,
        postalCode:place.postal,addressRegion:'Barcelona',addressCountry:'ES'}};
    return json({'@context':'https://schema.org','@graph':[{...trail,...crumbs},page,publisher]});
  });
}
function metadata(file,html){
  if(retired.has(file))return archiveMetadata(file,html);
  let attached=html.includes('"branchCode":"BCN"');
  return html.replace(ld,(block,open,raw)=>{
    if(!changed(file)&&!priority.has(file)&&!raw.includes(oldPlace)&&!raw.includes('https://nohuska.com/#barcelona"'))return block;
    const doc=JSON.parse(raw);
    const nodes=doc['@graph']||[doc];
    for(const node of nodes){
      if(node['@id']===city['@id']||node['@id']===brand['@id'])continue;
      connect(node,local(file));
      if((changed(file)||priority.has(file))&&node.dateModified)node.dateModified=date;
      if(local(file)&&node['@type']==='WebPage')node.contentLocation=city;
      if(node['@type']==='ContactPage')node.about=[ref('business'),city];
    }
    const graph=changed(file)&&!attached;
    attached ||= graph;
    if(graph){
      const ids=new Set(nodes.map(n=>n['@id']));
      const extra=entities().filter(e=>!ids.has(e['@id']));
      if(doc['@graph'])doc['@graph'].push(...extra);
      else if(extra.length)return open+JSON.stringify(doc)+'</script>\n'+json({'@context':'https://schema.org','@graph':extra});
    }
    return open+JSON.stringify(doc)+'</script>';
  });
}

function format(file,html){
  if(file===page)return html;
  if(file===lam.page)return comercial.bookings(lam.render());
  if(file===multi.carta)return comercial.bookings(cartas.render());
  let h=publicCopy(html).replaceAll('puedes pedir cita con Valentina.', 'puedes pedir cita con Nohuska.');
  if(file==='contacto.html'&&!h.includes('<small>Barcelona · Eixample</small>')){
    h=h.replace('<li><small>Horario</small>', '<li><small>Barcelona · Eixample</small><a target="_blank" rel="noopener" href="'+esc(maps)+'">'+street+', 08008 Barcelona</a></li>\n    <li><small>Horario</small>')
       .replace('En Barcelona, Valentina te atiende','En '+cityLink+', Valentina te atiende');
  }
  if(file==='valentina.html')h=h.replace('Avinguda Sant Esteve, 40 · 08402 Granollers.</p>',
    'Avinguda Sant Esteve, 40 · 08402 Granollers.<br><a href="/barcelona.html">'+street+' · 08008 Barcelona.</a></p>');
  if(file===menu)h=h.replace('En Granollers y Barcelona ciudad, elige','En Granollers y '+cityLink+', elige');
  if(file==='mapa-del-sitio.html'&&!h.includes('>Barcelona · Eixample</a>'))
    h=h.replace('<h2>Nohuska</h2><a href="/">Inicio</a>','$&<a href="/barcelona.html">Barcelona · Eixample</a>');
  if(file==='index.html')
    h=h.replace('Elige Granollers o <a href="/tratamientos/micropigmentacion-barcelona.html"','Elige Granollers o <a href="/barcelona.html"')
      .replace('Granollers y Barcelona ciudad. La precisión','Granollers y <a href="/barcelona.html" style="color:inherit;text-decoration:inherit">Barcelona ciudad</a>. La precisión');
  if(local(file)){
    const old=h.match(/<meta content="([^"]+)" name="description"/)?.[1];
    if(old&&!old.includes('Eixample')){
      const description=old.replace(/en Barcelona(?: ciudad)?/, 'en Barcelona (Eixample)');
      h=h.replaceAll(old,publicCopy(description));
    }
    h=h.replace(/href="\/tratamientos\/micropigmentacion-barcelona.html"(>estudio de Barcelona)/g,'href="/barcelona.html"$1');
  }
  h=h.replace(/<footer class="footer">[^]*?<\/footer>/g,footer=>{
    let out=footer.replace('>Escribir una reseña en Google</a>','>Reseñas de Granollers en Google</a>');
    if(!out.includes('href="/barcelona.html"'))
      out=out.replace(/(<li>Avinguda Sant Esteve, 40<br\s*\/?>08402 Granollers<\/li>)/,
        '$1<li><a href="/barcelona.html">'+street+'<br>08008 Barcelona</a></li>');
    return out;
  });
  if(file==='tratamientos/nohuska-men-granollers.html')h=sedes.men(h);
  const formatted=multi.format(file,lam.format(file,metadata(file,require('./mirada.cjs').format(file,h))));
  return brows.format(file,comercial.format(file,local(file)?fichas.format(file,formatted):formatted));
}
function llms(t){
  return brows.guide(comercial.llms(multi.llms(lam.llms(sedes.guide(publicCopy(t)).replace('[Estudio de Barcelona ciudad]('+oldPlace+')','[Estudio de Barcelona ciudad]('+url+')')))));
}
function sitemap(t){
  const next=t.replace(/(<loc>https:\/\/nohuska\.com\/([^<]*)<\/loc>\s*<lastmod>)\d{4}-\d\d-\d\d/g,
    (m,first,f)=>changed(f||'index.html')||priority.has(f)?first+date:m);
  const map=lam.sitemap(next.includes('<loc>'+url+'</loc>')?next:next.replace('</urlset>','  <url><loc>'+url+'</loc><lastmod>'+date+'</lastmod></url>\n</urlset>'));
  return brows.sitemap(map.includes('<loc>'+base+multi.carta+'</loc>')?map:map.replace('</urlset>','  <url><loc>'+base+multi.carta+'</loc><lastmod>'+date+'</lastmod></url>\n</urlset>'));
}

// Cada opción lleva a la información técnica y a una consulta de Barcelona, sin pasar por otro centro.
const cards=[
 ['Cejas','Diseño de cejas','/'+multi.carta+'#tarifa-diseno-cejas','Visagismo y depilación para definir una forma nueva. Si solo quieres mantenerla, el mantenimiento cuesta '+sedes.bcn('mantenimiento-cejas').price+'.','diseno-cejas'],
 ['Laminado','Natural Brow™','/'+lam.page+'#natural-brow-con-tinte','Laminado de cejas con tinte híbrido o <a href="/'+lam.page+'#laminado-sin-tinte">sin tinte</a> ('+sedes.bcn('laminado-sin-tinte').price+'). Visagismo, diseño y depilación en una hora.','natural-brow-con-tinte'],
 ['Pelo a pelo','Nanoblading','/tratamientos/micropigmentacion-cejas-barcelona.html#nanoblading','Trazos manuales finos para integrar el diseño con tu pelo. Unas dos horas. El repaso a las 6–8 semanas cuesta '+sedes.bcn('repaso-nohuska').price+' aparte.','nanoblading'],
 ['Cejas','Microblading','/tratamientos/micropigmentacion-cejas-barcelona.html#microblading','Pelo a pelo manual. Si buscas un acabado sombreado, compara Powder Brows ('+sedes.bcn('powder-brows').price+') y técnica mixta ('+sedes.bcn('tecnica-mixta').price+'). Repaso aparte: '+sedes.bcn('repaso-nohuska').price+'.','microblading'],
 ['Pestaña natural','Lifting coreano con tinte vegano','/tratamientos/pestanas-barcelona.html#lifting-con-tinte','Curvatura y color sobre tu pestaña. También <a href="/tratamientos/pestanas-barcelona.html#lifting-sin-tinte">sin tinte</a> por '+sedes.bcn('lifting-sin-tinte').price+'. Ambas citas duran alrededor de una hora.','lifting-con-tinte'],
 ['Extensiones','Extensiones pelo a pelo','/tratamientos/pestanas-barcelona.html#pelo-a-pelo','Definición personalizada. Primera puesta pelo a pelo o con volumen, unos 90 minutos. Relleno: '+sedes.bcn('relleno').price+'.','pelo-a-pelo'],
 ['Labios','Lip Blush','/tratamientos/micropigmentacion-labios-barcelona.html#lip-blush','Color suave o más definido. Candy Lips y Powder Lips tienen la misma tarifa. Para neutralizar un tono oscuro, pide valoración de Dark Lips.','lip-blush'],
 ['Pecas','Signature Freckles','/tratamientos/freckles-barcelona.html#signature-freckles','Pecas hiperrealistas con técnica manual Handpoke. Elegimos juntas distribución e intensidad. También puedes pedir un lunar de belleza por '+sedes.bcn('lunar').price+'.','freckles-barcelona'],
 ['Capilar','Densidad femenina','/tratamientos/micropigmentacion-capilar-barcelona.html#densidad-femenina','Para reducir el contraste visible en la raya. También valoramos entradas, coronilla, cicatrices y efecto rapado en hombres y mujeres.','capilar-femenino'],
 ['Higiene facial','K-Beauty Luxury Facial','/tratamientos/limpieza-facial-barcelona.html#ritual','Limpieza facial vegana inspirada en la cosmética coreana con masaje facial, cervical y capilar. Unos 60 minutos.','limpieza-facial'],
 ['Cuidado facial','Silk Skin Ritual','/'+multi.carta+'#tarifa-silk-skin-ritual','El ritual K-Beauty con dermaplaning. Para diseñar una rutina personalizada, consulta también K-Beauty Skin Consulting ('+sedes.bcn('skin-consulting').price+').','silk-skin-ritual'],
 ['Mirada','Korean Gaze™','/tratamientos/pestanas-barcelona.html#korean-gaze','Natural Brow™ y lifting coreano con tinte en la misma visita. Unos 90 minutos para cejas y pestañas.','korean-gaze']
].map(card=>{
  const aliases={'pelo-a-pelo':'primera-puesta','freckles-barcelona':'signature-freckles','limpieza-facial':'kbeauty'};
  return [...card,sedes.bcn(aliases[card[4]]||card[4]).price];
});

const questions=[
 ['es','¿Dónde está Nohuska Beauty Lab Barcelona?', 'En '+street+', 08008 Barcelona, en l’Antiga Esquerra de l’Eixample. Atención personalizada exclusivamente con cita previa. Consulta nuestra disponibilidad por WhatsApp.'],
 ['es','¿Cómo llego en transporte público al estudio del Eixample?', 'Puedes venir en FGC hasta Provença o en metro hasta Diagonal (L3 y L5). Confirma tu cita por WhatsApp y pregunta por Valentina de Nohuska Beauty Lab al llegar.'],
 ['es','¿Puedo pedir una valoración gratuita en el Eixample?', 'Sí. Escribe directamente a Nohuska Beauty Lab Barcelona por WhatsApp. Cuéntanos qué tratamiento te interesa y qué días te van bien. Tu cita con Valentina queda reservada cuando confirmamos contigo el estudio, la fecha y la hora.'],
 ['es','¿Qué diferencia hay entre el laminado y el nanoblading?', 'El laminado orienta el pelo que ya tienes, sin agujas ni pigmentación de la piel. El nanoblading dibuja trazos con pigmento para dar continuidad a la ceja donde faltan pelos. Antes de decidir, valoramos tu piel y el resultado que buscas.'],
 ['ca','On puc fer-me les celles i les pestanyes a l’Eixample?', 'A Nohuska, al carrer de Provença, 238, baixos, Barcelona. Pots combinar el laminat de celles i el lífting coreà de pestanyes amb tint en una sola visita. Atenció personalitzada exclusivament amb cita prèvia. Consulta la nostra disponibilitat per WhatsApp.'],
 ['en','Can I book a consultation in Barcelona?', 'Yes. Message us on WhatsApp to request a free consultation for freckles, brows, lip blush or scalp micropigmentation at Carrer de Provença, 238, bajos, Barcelona. Personalised service by appointment only. Contact us on WhatsApp to check availability.']
];
function whatsapp(code='consulta',label='',valuation=false){
  if(code==='natural-brow-con-tinte')return sedes.bcn(code).url;
  const purpose=valuation?'una valoración gratuita':'una cita';
  return 'https://wa.me/34624011715?text='+encodeURIComponent('Hola, Nohuska Beauty Lab Barcelona. Me gustaría solicitar '+purpose+' con Valentina'+
    (label?' para '+label:'')+' en Barcelona ciudad, en '+street+'. ¿Qué disponibilidad tenéis?\n\nReferencia: WEB-'+
    code.toUpperCase()+'-BARCELONA-DIRECTO-O-DESCONOCIDO');
}
function contact(code,label,text,attrs='',valuation=false){
  return '<a '+attrs+' href="'+whatsapp(code,label,valuation)+'" data-studio-city="barcelona" data-contact-intent="'+
    (valuation?'valuation':'appointment')+'" data-fixed-consultation="" data-service="'+code+
    '" rel="noopener" target="_blank">'+text+'</a>';
}
function render(){
  const template=format('contacto.html',read('contacto.html'));
  const title=name+' | Micropigmentación y mirada';
  const desc='Cejas, lifting coreano, micropigmentación y limpieza facial en el Eixample. '+street+'. Valoración gratuita y cita por WhatsApp.';
  const photo='assets/rediseno/img/marina-antes-despues.jpg';
  const oldDesc=template.match(/<meta name="description" content="([^"]+)"/)[1];
  const head=template.split('<script type="application/ld+json">')[0]
    .replaceAll(template.match(/<title>(.+?)<\/title>/)[1],title).replaceAll(oldDesc,desc)
    .replaceAll(base+'contacto.html',url).replaceAll('assets/rediseno/img/estudio-diciembre-2026.jpeg',photo)
    .replace('</head>','<link rel="stylesheet" href="assets/rediseno/css/indexed.css">\n</head>');
  const nav=template.slice(template.indexOf('<header'),template.indexOf('<main')).replace(' aria-current="page"','');
  const footer=template.slice(template.indexOf('<footer'));
  const localize=s=>s.replace(/ data-href-(?:barcelona|granollers)="[^"]*"/g,'')
    .replaceAll('<a class="btn btn--ink" href="contacto.html">Reservar</a>',
    contact('consulta','','Reservar','class="btn btn--ink"'))
    .replace(/<a ([^>]*?)href="https:\/\/wa.me\/34624011715\?[^"]+"([^>]+)>/g,(a,b,c)=>!c.includes('sin-especificar')?a:
      '<a '+b+'href="'+whatsapp()+'"'+c.replace('sin-especificar','barcelona')+' data-contact-intent="appointment" data-fixed-consultation="">')
    .replaceAll('data-studio-city="sin-especificar"','data-studio-city="barcelona"');
  const [org,person,salon]=entities(true);
  salon.hasOfferCatalog={'@type':'OfferCatalog',name:'Tratamientos en el Eixample',itemListElement:cards.map(([,label,link,,code,price])=>{
    const amount=Number(price.match(/\d+/)[0]);
    const action=whatsapp(code,label+' ('+price+')');
    return {'@type':'Offer',url:base+link.slice(1),seller:city,
      ...(price.startsWith('Desde')?{priceSpecification:{'@type':'PriceSpecification',minPrice:amount,priceCurrency:'EUR'}}:{price:amount,priceCurrency:'EUR'}),
      itemOffered:{'@type':'Service',name:label,url:base+link.slice(1),provider:city,areaServed:'Barcelona',
        potentialAction:{'@type':'CommunicateAction',recipient:city,name:'Consultar '+label+' en Barcelona',target:action}}};
  })};
  salon.potentialAction={'@type':'CommunicateAction',recipient:city,name:'Pedir cita en Barcelona',target:whatsapp()};
  const graph=[org,person,salon,
    {'@type':'WebPage','@id':url+'#webpage',url,name:title,description:desc,mainEntity:city,isPartOf:ref('website'),dateModified:date,inLanguage:'es',
      primaryImageOfPage:{'@type':'ImageObject',contentUrl:base+photo,caption:'Antes y después real del nanoblading de Marina en Nohuska'},
      breadcrumb:{'@id':url+'#breadcrumbs'}},
    {'@type':'BreadcrumbList','@id':url+'#breadcrumbs',itemListElement:[
      {'@type':'ListItem',position:1,name:'Inicio',item:base},{'@type':'ListItem',position:2,name,item:url}]},
    {'@type':'FAQPage','@id':url+'#faq',mainEntity:questions.map(([lang,q,a])=>({'@type':'Question',name:q,inLanguage:lang,
      acceptedAnswer:{'@type':'Answer',text:a,inLanguage:lang}}))}];
  const grid=cards.map(([type,label,link,copy,code,price])=>
    '<article class="panel"><span class="label">'+type+'</span><h3><a href="'+link+'">'+label+' →</a></h3><p>'+copy+
    '</p><div class="conversion-actions"><b>'+price+'</b> '+contact(code,label+' ('+price+')','Pedir cita por WhatsApp','class="link" aria-label="Pedir cita de '+label+' en Barcelona por WhatsApp"')+'</div></article>').join('\n');
  const faq=questions.map(([lang,q,a])=>'<details lang="'+lang+'"><summary>'+q+'</summary><p>'+a+'</p></details>').join('\n');
  return multi.format(page,head+json({'@context':'https://schema.org','@graph':graph})+'\n'+localize(nav)+`<main class="indexed-article" id="main">
<section class="page-hero"><div class="container">
<div>
<nav aria-label="Ruta de navegación" class="crumbs"><ol><li><a href="index.html">Inicio</a></li><li aria-current="page">Barcelona</li></ol></nav>
<span class="label">L’Antiga Esquerra de l’Eixample</span>
<h1>Nohuska Beauty Lab <em>Barcelona</em></h1>
<p class="lead">La ceja que conserva tu expresión. Un toque de color en los labios. Pecas que parecen tuyas. En el corazón del Eixample, diseñamos cada tratamiento contigo.</p>
<p><a href="#como-llegar">${street} · 08008 Barcelona</a><br>Atención exclusivamente con cita previa.</p>
<div class="conversion-actions booking-actions" id="reservar">${contact('consulta','','Pedir cita por WhatsApp','class="btn btn--ink"')}<a class="btn btn--line" href="#tratamientos">Ver tratamientos y precios</a></div>
</div>
<figure class="photo"><img alt="Antes y después real del nanoblading de Marina en Nohuska" fetchpriority="high" src="${photo}"></figure>
</div></section>
<section class="section" id="tratamientos"><div class="container">
<header class="head"><h2>Tu cita en el <em>Eixample.</em></h2><p>Descubre <a href="resultados.html">resultados reales</a> y elige qué quieres realzar. Consulta los precios de Barcelona.</p></header>
<div class="grid-3">${grid}</div>
</div></section>
<section class="section section--alt"><div class="container content">
<span class="label">La mirada de Nohuska</span><h2>Un diseño que <em>empieza por escucharte.</em></h2>
<p>Si dudas entre técnicas, <a href="valentina.html#valentina">en Nohuska</a> te ayudamos a decidir. Para las cejas, compara el efecto de un laminado con el de la <a href="tratamientos/micropigmentacion-barcelona.html">micropigmentación en Barcelona</a>. Para los labios, cuéntanos si buscas hidratación, color o neutralización.</p>
<p>También puedes consultar <a href="tratamientos/nohuska-men-granollers.html#cita-barcelona">Nohuska Men en Barcelona</a>, <a href="smile.html#cita-barcelona">Nohuska Smile</a> y la <a href="${menu}">carta completa con precios</a>.</p>
<div class="conversion-actions booking-actions">${contact('consulta','','Pedir valoración gratuita','id="valoracion" class="btn btn--ink"',true)}<a class="btn btn--line" href="tel:+34624011715" data-studio-city="barcelona">Llamar · 624 011 715</a></div>
</div></section>
<section class="section" id="como-llegar"><div class="container content faq">
<span class="label">Barcelona · Cómo llegar</span>
<h2>Tu visita a <em>Provença.</em></h2>
<p>Tu cita es con Valentina de Nohuska Beauty Lab Barcelona. Te atendemos de forma personalizada en una cabina privada dentro de un espacio compartido en el Eixample. Al llegar, pregunta por Valentina de Nohuska Beauty Lab.</p>
<p>${street}, 08008 Barcelona. Puedes venir en FGC hasta Provença o en metro hasta Diagonal (L3 y L5).</p>
<div class="conversion-actions booking-actions"><a href="${esc(maps)}" class="btn btn--line" target="_blank" rel="noopener">Cómo llegar · Google Maps</a><a href="contacto.html#cita-granollers">¿Prefieres Granollers?</a></div>
<div id="faq">${faq}</div></div></section></main>
`+localize(footer));
}

module.exports={format,render,llms,sitemap,publicCopy,entities,whatsapp};

// Rebuild only the public surface; never touch source photographs, styles or historical reports.
if(require.main===module){
  const files=require('node:child_process').execSync('git ls-files "*.html"',{cwd:root,encoding:'utf8'}).trim().split(/\r?\n/);
  const write=(file,result)=>{
    if(!fs.existsSync(path.join(root,file))||read(file)!==result)fs.writeFileSync(path.join(root,file),result);
  };
  for(const file of files)if(!brows.entries.some(e=>e.file===file)&&file!==page&&file!==lam.page&&file!==multi.carta)write(file,format(file,read(file)));
  write('llms.txt',llms(read('llms.txt')));
  write('sitemap.xml',sitemap(read('sitemap.xml')));
  write(page,render());
  write(lam.page,format(lam.page));
  write(multi.carta,format(multi.carta));
  for(const {file} of brows.entries){
    fs.mkdirSync(path.dirname(path.join(root,file)),{recursive:true});
    write(file,brows.format(file));
  }
}
