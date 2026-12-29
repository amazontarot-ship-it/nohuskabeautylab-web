'use strict';
// Dos intenciones distintas: escoger la forma sin pigmentar y comparar los rituales de Men.
// Precios, intenciones, nombres y acciones salen de la carta publicada, no de una segunda tabla.
const assert=require('node:assert/strict');
const priceBCN=code=>require('./tarifas.cjs').tarifa('barcelona',code).price;
const site='https://nohuska.com', card='/tratamientos/carta-barcelona.html', other='/tratamientos/carta-granollers.html';
const pages=[
 {
  slug:'diseno-cejas',label:'Diseño y depilación de cejas',title:'Diseño y depilación de cejas en Barcelona | Nohuska',
  desc:'Visagismo y diseño de cejas con depilación en el Eixample, Barcelona. Compara el diseño de 20 € y el mantenimiento de 15 €. Pide cita por WhatsApp.',
  heading:'Diseño de cejas en <em>Barcelona</em>',tag:'Visagismo · Eixample',
  lead:'¿Te gusta la forma de tus cejas o quieres cambiarla? En Nohuska Barcelona, el mantenimiento cuesta 15 €. Si quieres revisar el arco, el grosor o dónde empieza cada ceja, el diseño con visagismo y depilación cuesta 20 €.',
  img:'visagismo-cejas.jpg',alt:'Líneas de visagismo sobre las cejas para estudiar la forma antes de depilar',width:718,height:634,
  service:'diseno-cejas',other:'cejas',
  intro:'Antes de retirar el primer pelo.',
  paras:[
   'Hay una diferencia entre un pelo que sobra y uno que ayuda a cerrar un hueco. Por eso miramos primero las dos cejas de frente, en reposo y al gesticular. Te enseñamos dónde empezarían, cómo caería la cola y qué parte conviene dejar crecer.',
   'Si una ceja parece más alta al sonreír, afinar la otra para igualarlas puede cambiar tu expresión. Marcamos contigo la forma antes de depilar. Si prefieres conservar una ceja ancha, nos lo puedes decir desde el principio.'
  ],
  groups:[['Forma y color',['mantenimiento-cejas','diseno-cejas','tinte-hibrido']],['Si quieres peinar el pelo',['laminado-sin-tinte','natural-brow-con-tinte']]],
  qa:[
   ['¿Qué incluye el diseño de cejas en Barcelona por 20 €?','Visagismo, propuesta de forma y depilación. Si quieres mantener el dibujo que ya llevas, la depilación de mantenimiento cuesta 15 €. El tinte y el laminado son opciones distintas.'],
   ['¿Tengo que dejarme crecer las cejas antes de la cita?','Si quieres recuperar grosor, deja sin depilar las zonas que te gustaría rellenar. Podemos estudiar el diseño que tienes hoy y señalar qué pelos conviene conservar.'],
   ['¿Y si quiero ver la ceja más llena sin micropigmentación?','Si el pelo es claro, el tinte híbrido con visagismo aporta color temporal. Si crece en varias direcciones, el laminado ordena el pelo existente. Ninguno crea pelo nuevo.'],
   ['¿Dónde puedo reservar diseño de cejas para hombre?','En Nohuska Men Barcelona puedes elegir mantenimiento por 15 € o diseño Premium con visagismo y depilación por 29 €. Consulta las opciones de la carta masculina antes de reservar.']
  ],
  related:[['laminado-cejas','Laminado y Natural Brow™'],['nohuska-men','Cejas para hombre'],['micropigmentacion-cejas','Trazos y sombreado']]
 },
 {
  slug:'nohuska-men',label:'Nohuska Men',title:'Cejas para hombre y limpieza facial en Barcelona | Nohuska Men',
  desc:'Cejas masculinas en Barcelona: mantenimiento 15 €, diseño Premium 29 € y laminado desde 49 €. Compara los rituales con limpieza facial en el Eixample.',
  heading:'Cejas y cuidado facial para hombre en <em>Barcelona</em>',tag:'Nohuska Men · Eixample',
  lead:'Puedes limpiar el entrecejo y conservar el grosor de tus cejas, ordenar el pelo o cambiar la forma. En Nohuska Barcelona, el mantenimiento cuesta 15 € y el diseño Premium con visagismo y depilación, 29 €.',
  img:'men-antes-despues.jpg',alt:'Antes y después de un nanoblading masculino realizado por Nohuska',width:1536,height:1024,
  service:'men-premium',other:'nohuska-men',
  intro:'¿Qué quieres conservar?',
  paras:[
   'Si te gusta el grosor, indica qué zona te incomoda: el entrecejo, los pelos largos o el extremo que cae. Para un pelo que se levanta o se cruza podemos valorar laminado sin tinte antes de plantear un cambio de forma.',
   'La imagen muestra otro tipo de trabajo: nanoblading masculino. Para disimular un hueco con trazos, valoramos primero la piel y la dirección del pelo. No necesitas micropigmentación para una depilación de mantenimiento.'
  ],
  groups:[['Cejas, bigote y piel',['men-mantenimiento','men-premium','men-laminado','men-natural-brow','men-bigote','men-facial']],['Rituales Nohuska Men',['men-essential','men-signature','men-total','men-diamond']],['Micropigmentación de cejas',['men-microblading','men-nanoblading','men-powder-brows','men-tecnica-mixta']],['Continuidad y corrección',['men-correccion','men-repaso','men-retoque']]],
  qa:[
   ['¿Puedo hacerme las cejas sin que queden finas?','Sí. Acordamos antes qué grosor y qué bordes quieres conservar. El mantenimiento respeta la forma actual; el diseño Premium permite revisar las proporciones.'],
   ['¿Qué incluye la limpieza facial para hombre en Barcelona?','K-Beauty Luxury Facial cuesta '+priceBCN('men-facial')+' y dura unos 60 minutos. Es una higiene facial vegana con masaje facial, cervical y capilar. Puedes pedirla sola o combinarla con cejas en un ritual Men.'],
   ['¿Qué diferencia hay entre Men Essential y Men Signature?','Essential combina diseño Premium y limpieza facial por 99 €. Signature combina laminado sin tinte y limpieza facial por 115 €. Si también quieres alisado de bigote, consulta Men Total.'],
   ['¿El repaso está incluido en el nanoblading masculino?','No. En Barcelona la primera sesión cuesta '+priceBCN('men-nanoblading')+'. El repaso a las 6–8 semanas cuesta '+priceBCN('men-repaso')+' aparte. Si ya llevas pigmento, pide una valoración antes de reservar.']
  ],
  related:[['limpieza-facial','Limpieza facial coreana'],['micropigmentacion-cejas','Cejas pelo a pelo'],['micropigmentacion-capilar','Efecto rapado y densidad capilar']]
 }
];
const files=pages.map(p=>'tratamientos/'+p.slug+'-barcelona.html');
const schema=/<script type="application\/ld\+json">([^]*?)<\/script>/;
function localPage(cardHtml,i){
 const p=pages[i],url=site+'/'+files[i],otherUrl=other+'#'+p.other;
 const original=JSON.parse(cardHtml.match(schema)[1])['@graph'];
 const ref=s=>({'@id':s}),part=k=>ref(url+'#'+k);
 const org=original.filter(a=>['Organization','Person'].includes(a['@type'])||a.branchCode==='BCN');
 const offers=original.find(a=>a['@type']==='OfferCatalog').itemListElement;
 const list=[];
 const row=k=>{
  const item=offers.find(a=>a.itemOffered?.url==='#tarifa-'+k);
  assert(item,k);list.push({...item,itemOffered:{...item.itemOffered,url:url+'#tarifa-'+k}});
  const content=cardHtml.match(new RegExp('<li id="tarifa-'+k+'">[^]*?</li>'))[0];
  return content.replace('data-cta-position="carta-', 'data-cta-position="ficha-');
 };
 const groups=p.groups.map(([name,keys])=>'<div><h3>'+name+'</h3><ul>'+keys.map(row).join('\n')+'</ul></div>').join('\n');
 const pic='/assets/rediseno/img/'+p.img;
 const msg=book=>'https://wa.me/34624011715?text='+encodeURIComponent('Hola, Nohuska Barcelona. '+(book?'Quisiera pedir cita':'Quisiera una valoración gratuita')+' para '+p.label+'. ¿Qué disponibilidad tenéis?\n\nReferencia: WEB-'+p.slug.toUpperCase()+'-'+(book?'CITA':'VALORACION')+'-BARCELONA-ES-DIRECTO-O-DESCONOCIDO');
 const changeContact=a=>{
  const book=a.includes('data-contact-intent="appointment"');
  return a.replace(/href="[^"]+"/,'href="'+msg(book)+'"').replace('data-service="consulta"','data-service="'+p.slug+'"');
 };
 const data={'@context':'https://schema.org','@graph':[
  ...org,
  {'@type':'WebPage',...part('webpage'),name:p.title,url,description:p.desc,inLanguage:'es',isPartOf:ref(site+'/#website'),contentLocation:ref(site+'/#barcelona'),mainEntity:part('catalogo'),breadcrumb:part('breadcrumbs'),primaryImageOfPage:part('foto')},
  {'@type':'ImageObject',...part('foto'),contentUrl:site+pic,caption:p.alt,width:p.width,height:p.height},
  {'@type':'OfferCatalog',...part('catalogo'),name:p.label+' · Barcelona',url:url+'#precios',numberOfItems:list.length,itemListElement:list},
  {'@type':'BreadcrumbList',...part('breadcrumbs'),itemListElement:[['Inicio','/'],['Barcelona','/barcelona.html'],[p.label,'/'+files[i]]].map(([name,item],j)=>({'@type':'ListItem',position:j+1,name,item:site+item}))},
  {'@type':'FAQPage',...part('faq'),isPartOf:part('webpage'),inLanguage:'es',mainEntity:p.qa.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}
 ]};
 const main=`<main class="indexed-article" id="main">
<section class="page-hero page-hero--bleed"><div class="container"><div>
<nav aria-label="Ruta de navegación" class="crumbs"><ol><li><a href="/">Inicio</a></li><li><a href="/barcelona.html">Barcelona</a></li><li aria-current="page">${p.label}</li></ol></nav>
<span class="label">${p.tag}</span><h1>${p.heading}</h1>
<p class="lead">${p.lead}</p>
<div class="actions"><a class="btn btn--ink" href="#precios">Ver precios</a><a class="btn btn--line" data-contact-intent="valuation" data-service="${p.slug}" data-f9="" data-studio-city="barcelona" data-fixed-consultation="" href="${msg(false)}">Valoración gratuita</a></div>
</div><figure class="photo"><img alt="${p.alt}" width="${p.width}" height="${p.height}" fetchpriority="high" src="${pic}"/></figure></div></section>
<section class="section"><div class="container content"><h2>${p.intro}</h2>${p.paras.map(t=>'<p>'+t+'</p>').join('')}</div></section>
<section class="section section--alt" id="precios"><div class="container">
<h2>Precios en <em>Barcelona.</em></h2>
<p>Pulsa el precio para consultar disponibilidad por WhatsApp. <a href="${otherUrl}" data-cambio-sede="granollers" data-cambio-tratamiento="">Ver precios en Granollers</a>.</p>
<div class="prices">${groups}</div></div></section>
<section class="section" id="faq"><div class="container content faq"><h2>Antes de reservar.</h2>
${p.qa.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('\n')}</div></section>
<section class="section section--alt"><div class="container"><h2>También en Barcelona.</h2>
<div class="related">${p.related.map(([f,text])=>'<a href="/tratamientos/'+f+'-barcelona.html">'+text+' →</a>').join('')}</div></div></section>
<section class="cta" id="reservar"><div class="container"><h2>Tu cita en el <em>Eixample.</em></h2>
<p><a href="/barcelona.html#como-llegar">Carrer de Provença, 238 · 08008 Barcelona</a>. Atendemos con cita previa. Acordamos el día y la hora contigo por WhatsApp.</p>
<div class="actions"><a class="btn btn--ink" data-contact-intent="appointment" data-service="${p.slug}" data-f9="" data-studio-city="barcelona" data-fixed-consultation="" href="${msg(true)}">Pedir cita por WhatsApp</a><a class="btn btn--line" href="${card}#${p.other}">Carta completa</a></div>
</div></section></main>`;
 const anchors=p.groups.flatMap(g=>g[1]).map(k=>'tarifa-'+k+'='+encodeURIComponent(other+'#tarifa-'+k)).join('&amp;');
 return cardHtml.replace(schema,'').replace(/<link rel="alternate" [^>]+>/g,'')
  .replaceAll(site+card,url).replaceAll(cardHtml.match(/<title>(.*?)<\/title>/)[1],p.title)
  .replaceAll(cardHtml.match(/<meta content="([^"]*)" name="description"/)[1],p.desc)
  .replaceAll('/assets/rediseno/img/pestanas-lifting-poster.jpg',pic)
  .replace('</head>',()=>'<script type="application/ld+json">'+JSON.stringify(data).replaceAll('<','\\u003c')+'</script>\n</head>')
  .replace(/<body [^>]+>/,'<body data-sede="barcelona" data-cambio-defecto="'+otherUrl+'" data-cambio-anclas="'+anchors+'">')
  .replace(/<a [^>]+href="https:\/\/wa\.me[^>]*>/g,changeContact)
  .replace(/<a [^>]*data-cambio-tratamiento[^>]*>/g,a=>a.replace(/href="[^"]+"/,'href="'+otherUrl+'"'))
  .replace(/<main\b[^]*?<\/main>/,()=>main);
}
module.exports={files,localPage};
