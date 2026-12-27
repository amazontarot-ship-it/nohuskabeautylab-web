'use strict';
// Dos destinos de reserva, un catálogo por sede. Los componentes visuales son los ya publicados.
const fs=require('node:fs'),path=require('node:path');
const {tarifa}=require('./tarifas.cjs');
const combinados=require('./combinados.cjs');
const base='https://nohuska.com/',page='tratamientos/laminado-cejas-barcelona.html',
  gran='tratamientos/nohuska-natural-brow-granollers.html', url=base+page;
const codes=['laminado-sin-tinte','natural-brow-con-tinte'];
const rates=city=>codes.map(code=>tarifa(city,code));
const [sin,con]=rates('barcelona');
const title='Laminado de cejas en Barcelona desde '+sin.price+' | Nohuska';
const desc='Laminado de cejas en Barcelona, Eixample: '+sin.price+' con visagismo, diseño y depilación. Natural Brow™ con tinte híbrido '+con.price+'. Una hora. Reserva por WhatsApp.';
const h1='Laminado de cejas en Barcelona';
const photo='assets/rediseno/img/laminado-natural-brow-mirada-20261103.jpg';
const ref=id=>({'@id':id});
const cite=(city,valuation=true)=>'https://wa.me/34624011715?text='+encodeURIComponent(
  (valuation?(city==='barcelona'?'Hola, Nohuska Beauty Lab Barcelona.':'Hola, Nohuska.')+' Me gustaría mejorar el aspecto de mis cejas, pero no sé qué tratamiento elegir. Quisiera solicitar una valoración personalizada gratuita en vuestra sede de '+(city==='barcelona'?'Barcelona. ¿Puede orientarme Valentina?':'Granollers. ¿Podéis orientarme?'):
    'Hola, Nohuska Beauty Lab '+(city==='barcelona'?'Barcelona. Me gustaría reservar un laminado de cejas. ¿Qué disponibilidad tiene Valentina?':'Granollers. Me gustaría reservar un laminado de cejas. ¿Qué disponibilidad tenéis?'))
  +'\n\nReferencia: WEB-LAMINADO-CEJAS-'+city.toUpperCase()+'-DIRECTO-O-DESCONOCIDO');
const shaping=['mantenimiento-cejas','diseno-cejas','tinte-hibrido'].map(code=>tarifa('barcelona',code));
const [maintenance,design,tint]=shaping;
const faq=[
 ['es','¿Qué incluye el laminado de cejas sin tinte en Barcelona?',
  'Por '+sin.price+' estudiamos las proporciones de tu rostro, diseñamos la forma, depilamos el contorno y orientamos el pelo. Si te gusta el tono de tus cejas, no necesitas tinte.'],
 ['es','¿Puedo añadir color al laminado?',
  'Sí. En Barcelona, Natural Brow™ cuesta '+con.price+' en total. Por 10 € más añadimos tinte híbrido personalizado al laminado. Es una opción si las puntas son claras y sueles maquillarlas para definirlas.'],
 ['es','¿Qué diferencia hay entre el tinte y el efecto peinado?',
  'El tinte aporta color, pero no cambia la dirección del pelo. El laminado, también llamado lifting de cejas, permite peinarlo hacia donde necesitas. Podemos dejar el inicio más suelto y ordenar solo la parte que cae.'],
 ['es','¿Laminado o microblading si tengo poco pelo?',
  'Al orientar el pelo que ya tienes, la ceja puede parecer más poblada sin agujas. El laminado no rellena zonas sin pelo. Si hay huecos, podemos valorar contigo un diseño pelo a pelo antes de decidir.'],
 ['es','¿Cuánto dura la cita y cuándo tendré que repetir?',
  'Reserva alrededor de una hora, con o sin tinte. El efecto del peinado suele durar de 4 a 6 semanas, según el crecimiento y los cuidados. Evita mojar las cejas las primeras 48 horas.'],
 ['es','¿También hacéis laminado de cejas para hombre?',
  'Sí. Podemos ordenar el pelo que crece hacia abajo sin estrechar la ceja. Consulta las tarifas masculinas en Nohuska Men.'],
 ['es','¿Y si quiero llevar las cejas naturales para mi boda?',
  'Cuéntanos la fecha y cómo te maquillas habitualmente. En la valoración gratuita elegimos la dirección del pelo y decidimos si merece la pena añadir color.'],
 ['es','¿Qué puedo hacer si el pelo de mis cejas se riza o cae hacia abajo?',
  'Prueba a peinar las puntas hacia la sien. Si te gusta la forma pero el pelo vuelve a caer, un laminado sin tinte permite trabajar la dirección sin oscurecerlo. Si solo te sobran algunos pelitos, quizá baste con el mantenimiento.'],
 ['es','¿Se puede conseguir un efecto fluffy sin dejar las cejas de punta?',
  'Sí. Podemos abrir ligeramente el inicio, peinar el centro en diagonal y dejar que la cola siga tu arco. Antes de empezar, vemos juntas cuánto volumen te gusta de frente y de perfil.'],
 ['es','¿Cómo se diseñan dos cejas con arcos diferentes?',
  'Con el visagismo comparamos el inicio, el punto alto y la cola de cada ceja con el rostro en reposo. Ajustamos cada lado por separado, sin quitar grosor solo para intentar que sean idénticas.'],
 ['es','¿Cuándo basta con depilación, diseño o tinte híbrido?',
  'En Barcelona, mantener la forma con depilación cuesta '+maintenance.price+'. Si quieres replantear el arco, el diseño con visagismo y depilación cuesta '+design.price+'. Para intensificar el tono sin cambiar la dirección del pelo, el tinte híbrido con visagismo cuesta '+tint.price+'.'],
 ['es','¿Natural Brow™ es lo mismo que el nanoblading?',
  'No. Natural Brow™ combina laminado y tinte híbrido sobre el pelo existente. El nanoblading es una técnica de micropigmentación que dibuja trazos en la piel. Si dudas entre las dos, te orientamos antes de reservar.'],
 ['es','¿Cuánto dura el tinte híbrido en la piel y en el pelo?',
  'La intensidad cambia poco a poco. El color puede durar hasta 7–10 días en la piel y hasta 6 semanas en el pelo. Si tienes una celebración, dinos la fecha para elegir el momento de tu cita.'],
 ['es','¿Cómo reservo mi laminado en el Eixample de Barcelona?',
  'Escríbenos por WhatsApp al +34 624 011 715. Si aún no tienes claro el acabado, pide una valoración gratuita. Tu cita es con Valentina de Nohuska Beauty Lab Barcelona, en Carrer de Provença, 238, bajos.'],
 ['ca','On puc reservar un laminat de celles a l’Eixample?',
  'A Nohuska Barcelona, al carrer de Provença, 238, baixos. El laminat amb disseny i depilació costa '+sin.price+' sense tint i '+con.price+' amb tint híbrid. Demana cita per WhatsApp.'],
 ['en','Can I book brow lamination in Barcelona with shaping and tint?',
  'Yes. Brow mapping, shaping, hair removal and lamination cost €'+parseInt(sin.price)+' in Barcelona. Natural Brow™ includes a customised hybrid tint for €'+parseInt(con.price)+' in total. Contact us on WhatsApp to book in Eixample.']
];
function graph(){
  const provider=ref(base+'#barcelona'),web=ref(url+'#webpage'),pic=ref(url+'#foto'),crumb=ref(url+'#breadcrumbs');
  const services=rates('barcelona').map((rate,i)=>{
    const target=url+'#'+rate.code,service=ref(url+'#servicio-'+rate.code);
    const name=i?'Natural Brow™ · Laminado con tinte híbrido':'Laminado de cejas sin tinte';
    return {...service,'@type':'Service',name:name+' en Barcelona',serviceType:name,provider,url:target,
      areaServed:{'@type':'City',name:'Barcelona'},image:pic,
      description:'Visagismo, diseño personalizado, depilación y laminado'+(i?' con tinte híbrido.':' sin tinte.')+' Una hora aproximadamente.',
      offers:{'@type':'Offer','@id':url+'#oferta-'+rate.code,url:target,seller:provider,itemOffered:service,
        price:parseInt(rate.price).toFixed(2),priceCurrency:'EUR'},
      potentialAction:{'@type':'CommunicateAction',name:'Solicitar cita por WhatsApp',target:rate.url}};
  });
  const catalog=ref(url+'#modalidades');
  return {'@context':'https://schema.org','@graph':[
    {...web,'@type':'WebPage',name:h1,url,description:desc,mainEntity:catalog,about:provider,inLanguage:'es',
      mentions:shaping.map(r=>ref(base+'tratamientos/carta-barcelona.html#servicio-'+r.code)),
      primaryImageOfPage:pic,breadcrumb:crumb,potentialAction:{'@type':'CommunicateAction',name:'Pedir valoración gratuita',target:cite('barcelona')}},
    {...catalog,'@type':'OfferCatalog',name:h1,itemListElement:services.map(s=>ref(s.offers['@id']))},
    ...services, ...require('./barcelona.cjs').entities(true),
    {...pic,'@type':'ImageObject',contentUrl:base+photo,caption:'Resultado de Natural Brow™ de Nohuska Beauty Lab'},
    {...crumb,'@type':'BreadcrumbList',itemListElement:[['Inicio',base],['Barcelona',base+'barcelona.html'],[h1,url]].map(([name,item],i)=>({'@type':'ListItem',name,item,position:i+1}))},
    {'@type':'FAQPage','@id':url+'#faq',isPartOf:web,mainEntity:faq.map(([inLanguage,name,text])=>({'@type':'Question',inLanguage,name,acceptedAnswer:{'@type':'Answer',text}}))}
  ]};
}
function render(){
  const template=fs.readFileSync(path.join(__dirname,'../tratamientos/pestanas-barcelona.html'),'utf8').replace(/\r/g,'');
  const head=template.split('<script type="application/ld+json">')[0]
    .replaceAll(template.match(/<title>(.+?)<\/title>/)[1],title)
    .replaceAll(template.match(/<meta content="(.+?)" name="description"/)[1],desc)
    .replaceAll(base+'tratamientos/pestanas-barcelona.html',url)
    .replaceAll('assets/rediseno/img/pestanas-lifting-poster.jpg',photo);
  const localize=s=>s.replaceAll('data-service="pestanas"','data-service="laminado-cejas"')
    .replace(/<a [^>]+href="https:\/\/wa\.me[^>]+>/g,tag=>tag.replace(/href="[^"]+"/,
      'data-web-reference="" data-fixed-consultation="" href="'+cite('barcelona',tag.includes('"valuation"'))+'"'));
  const nav=localize(template.slice(template.indexOf('</head>'),template.indexOf('<main')));
  const tail=localize(template.slice(template.indexOf('</main>')));
  const link=(rate,text,attrs)=>'<a '+attrs+' data-cta-position="ficha-'+(rate?.code||'valoracion-laminado')+
    '" data-service="'+(rate?.code||'laminado-cejas')+'" data-studio-city="barcelona" data-contact-intent="'+
    (rate?'appointment':'valuation')+'" data-web-reference="" data-fixed-consultation="" href="'+
    (rate?.url||cite('barcelona'))+'" target="_blank" rel="noopener noreferrer">'+text+'</a>';
  const faqs=faq.map(([lang,q,a])=>'<details lang="'+lang+'"><summary>'+q+'</summary><p>'+
    a.replace('Nohuska Men','<a href="/tratamientos/nohuska-men-granollers.html#cita-barcelona">Nohuska Men</a>')+'</p></details>').join('\n');
  return require('./brow_routes.cjs').links('barcelona','es',require('./multisede.cjs').format(page,head+'<script type="application/ld+json">'+JSON.stringify(graph())+'</script>'+nav+
    '<main class="indexed-article" id="main"><section class="page-hero"><div class="container"><div>'+
    '<nav aria-label="Ruta de navegación" class="crumbs"><ol><li><a href="/index.html">Inicio</a></li><li><a href="/barcelona.html">Barcelona</a></li><li aria-current="page">Laminado de cejas</li></ol></nav>'+
    '<span class="label">Nohuska Beauty Lab · Eixample</span><h1>Laminado de cejas en <em>Barcelona</em></h1>'+
    '<p class="lead">Unas cejas que siguen siendo tuyas. Estudiamos tus facciones y la dirección del pelo para diseñar contigo un acabado natural. Visagismo, diseño, depilación y laminado sin tinte por '+sin.price+'. Con tinte híbrido personalizado, Natural Brow™ por '+con.price+'.</p>'+
    '<div class="actions"><a class="btn btn--ink" href="#reservar">Elige tu laminado</a>'+
    link(null,'Pedir valoración gratuita','id="valoracion-gratuita" class="btn btn--line"')+'</div></div>'+
    '<figure class="photo"><img alt="Antes y después de Natural Brow™ en Nohuska" width="1200" height="1600" fetchpriority="high" src="/'+photo+'"/></figure></div></section>\n'+
    '<section class="section section--alt" id="reservar"><div class="container"><span class="label">Barcelona · Una hora aprox.</span><h2>¿Forma o <em>forma y color?</em></h2>'+
    '<div class="two-col"><div class="panel" id="'+sin.code+'"><h3>Laminado sin tinte · '+sin.price+'</h3>'+
    '<p>Si la cola se despeina o el pelo cae hacia abajo, ajustamos la dirección sin cambiar tu color. Incluye visagismo, diseño personalizado, depilación y laminado.</p>'+
    '<div class="actions">'+link(sin,'Reservar sin tinte','class="btn btn--ink"')+'</div></div>'+
    '<div class="panel" id="'+con.code+'"><h3>Natural Brow™ · '+con.price+'</h3>'+
    '<p>Si al peinarte aún necesitas lápiz para marcar las puntas, añadimos tinte híbrido al mismo ritual. Elegimos el tono contigo para dar presencia al pelo más claro.</p>'+
    '<div class="actions">'+link(con,'Reservar Natural Brow™','class="btn btn--ink"')+'</div></div></div></div></section>\n'+
    '<section class="section"><div class="container content"><span class="label">Resultados reales · Nohuska</span><h2>Fíjate en <em>las puntas.</em></h2>'+
    '<p>En el <a href="/resultados.html#resultado-4">antes y después sin tinte</a>, sigue la dirección del pelo desde el inicio hasta la cola. En el <a href="/resultados.html#resultado-3">resultado con tinte híbrido</a>, mira cómo se ve el vello más claro. Son trabajos propios, publicados con autorización. Tu punto de partida será distinto.</p>'+
    '<p>Si no necesitas laminado, puedes pedir cita directamente para '+link(maintenance,'mantenimiento · '+maintenance.price,'id="mantenimiento-cejas"')+', '+link(design,'diseño con depilación · '+design.price,'id="diseno-cejas"')+' o '+link(tint,'tinte híbrido · '+tint.price,'id="tinte-hibrido"')+'.</p>'+
    '<p>Conoce <a href="/valentina.html#valentina">la trayectoria de Nohuska</a> y consulta las <a href="/#opiniones">opiniones del estudio de Granollers</a>.</p></div></section>\n'+
    '<section class="section section--alt"><div class="container content faq" id="faq"><h2>Antes de <em>elegir.</em></h2>'+faqs+
    '<p>Si buscas dibujar trazos donde no hay pelo, conoce la <a href="/tratamientos/micropigmentacion-cejas-barcelona.html">micropigmentación de cejas en Barcelona</a>.</p></div></section>\n'+
    '<section class="section"><div class="container content"><span class="label">Barcelona · Con cita previa</span><h2>Nos vemos en <em>Provença.</em></h2>'+
    '<p>Estamos en <a href="/barcelona.html#como-llegar">Carrer de Provença, 238, bajos, 08008 Barcelona</a>. Puedes venir en FGC hasta Provença o en metro hasta Diagonal (L3 y L5).</p>'+
    '<p>Tu cita queda reservada cuando confirmamos contigo el día y la hora por WhatsApp. Al llegar, pregunta por Valentina de Nohuska Beauty Lab. Te atenderá en una cabina privada dentro de un espacio compartido. Si prefieres el Vallès Oriental, consulta el <a href="/'+gran+'">laminado de cejas en Granollers</a>.</p>'+
    '<div class="actions">'+link(null,'Consultar por WhatsApp','class="btn btn--ink"')+'<a class="btn btn--line" data-studio-city="barcelona" data-service="laminado-cejas" href="tel:+34624011715">Llamar · 624 011 715</a></div></div></section>'+tail));
}
const directory='tratamientos/guia-tratamientos-nohuska.html';
function format(file,h){
  // Conservar los identificadores públicos y las referencias de campañas por sede.
  h=h.replace(/https:\/\/wa\.me\/34624011715\?text=[^"<>\s]*?WEB-(LAMINADO-SIN-TINTE|NATURAL-BROW-CON-TINTE)-(BARCELONA|GRANOLLERS)-DIRECTO-O-DESCONOCIDO/g,
    (_,code,city)=>tarifa(city.toLowerCase(),code.toLowerCase()).url);
  if(file===gran||file==='tratamientos/cejas-granollers.html'){
    h=h.replace(/<option [^>]+value="(laminado-cejas|nohuska-brow)"[^>]*>/g,(tag,value)=>{
      const code=codes[value==='laminado-cejas'?0:1];
      const msg=new URL(tarifa('granollers',code).url).searchParams.get('text').split('\n\n')[0];
      return tag.replace(/ data-reference-service="[^"]+"/,'')
        .replace(/data-booking-message="[^"]+"/,'data-reference-service="'+code+'" data-booking-message="'+msg+'"');
    });
  }
  if(file===gran){
    h=h.replaceAll('elegir%20entre%20con%20tinte%20o%20sin%20tinte.', 'elegir%20entre%20con%20tinte%20o%20sin%20tinte%20en%20Granollers.')
      .replaceAll('Valentina te ayuda a elegir en una','Te ayudamos a elegir en una')
      .replace('Visagismo, diseño, depilación, laminado y tinte híbrido de cejas en una hora.',
        'Laminado de cejas en Granollers con visagismo, diseño, depilación y tinte híbrido en una hora.')
      .replaceAll('¿Cuánto cuesta el laminado de cejas con diseño y tinte?', '¿Qué incluye el laminado de cejas en Granollers por menos de 50 €?');
  }
  if(file===directory){
    h=h.replace('depilación y laminado. Elige <a href="/'+gran+'#laminado-sin-tinte">',
      'depilación y laminado. En Granollers: <a href="/'+gran+'#laminado-sin-tinte">')
      .replace('En Barcelona: <a id="bcn-laminado-sin-tinte"','En <a href="/'+page+'">Barcelona</a>: <a id="bcn-laminado-sin-tinte"');
    for(const [i,r] of rates('barcelona').entries()){
      const label=i?'Natural Brow™':'Laminado de cejas sin tinte';
      h=h.replaceAll('Consultar en Barcelona ciudad: '+label+' · '+tarifa('granollers',r.code).price,
        'Consultar en Barcelona ciudad: '+label+' · '+r.price)
        .replace(new RegExp('<a id="bcn-'+r.code+'"[^>]+>[^<]+</a>'),a=>a
          .replace(/· \d+ € en Barcelona/,'· '+r.price+' en Barcelona')
          .replace(/>[^<]+<\/a>/,'>'+(i?'Natural Brow™ con tinte':'sin tinte')+' por '+r.price+'</a>'));
    }
  }
  if(file==='tratamientos/micropigmentacion-cejas-barcelona.html'){
    for(const code of codes)h=h.replaceAll('/'+directory+'#bcn-'+code,'/'+page+'#'+code);
    h=h.replaceAll('laminado sin tinte (45 €)','laminado sin tinte ('+sin.price+')')
      .replaceAll('Natural Brow™ con tinte híbrido (55 €)','Natural Brow™ con tinte híbrido ('+con.price+')');
  }
  if(file==='tratamientos/pestanas-barcelona.html'){
    const retiro=tarifa('barcelona','retirada-extensiones');
    h=h.replace(/y Natural Brow™(?= por \d+ € \(\d+ € por separado)/,
      'y <a href="/'+page+'#'+con.code+'">Natural Brow™</a>')
      .replace(/La retirada cuesta (?:<a id="retirada" [^>]+>)?\d+ €(?:<\/a>)?\. Si vienes de otro centro, <a /,
        'La retirada cuesta <a id="retirada" data-service="'+retiro.code+'" data-extension-type="retirada_extensiones" data-cta-position="faq-retirada" '+
        'data-studio-city="barcelona" data-contact-intent="'+retiro.intent+'" data-fixed-consultation="" data-web-reference="" '+
        'aria-label="Retirada de extensiones en Barcelona · '+retiro.price+' por WhatsApp" href="'+retiro.url+'" '+
        'style="color:inherit;text-decoration:inherit" target="_blank" rel="noopener noreferrer">'+retiro.price+'</a>. Si vienes de otro centro, <a ')
      .replace(/La retirada cuesta \d+ €\. Si vienes de otro centro, consulta/,'La retirada cuesta '+retiro.price+'. Si vienes de otro centro, consulta');
  }
  if(file==='tratamientos/cejas-valles-oriental.html')
    h=h.replace('Desde Mollet, Parets, Montmeló, Cardedeu, Llinars o Sant Celoni, confirma la duración antes de salir.',
     'Si vienes desde Mollet del Vallès, Parets del Vallès, Montmeló, Cardedeu, La Roca del Vallès, Llinars o Sant Celoni, reserva una hora para el <a href="/'+gran+'">laminado en Granollers</a>.');
  if(file==='mapa-del-sitio.html'&&!h.includes('/'+page))
    h=h.replace('>Barcelona · Eixample</a>','$&<a href="/'+page+'">'+h1+'</a>');
  if(file==='resultados.html')
    h=h.replace(/(<figure [^>]+id="resultado-[234]">[^]*?<figcaption>[^]*?<span>)Cejas · (45|55) €/g,'$1Granollers · $2 €');
  return combinados.format(file,h);
}
function llms(t){
  const local='- [Laminado de cejas en Barcelona]('+url+'): Eixample, Carrer de Provença, 238, bajos. Cita previa. Visagismo, diseño y depilación. Sin tinte '+sin.price+'; Natural Brow™ con tinte híbrido '+con.price+'. Una hora aproximadamente. [Valoración gratuita en Barcelona]('+cite('barcelona')+').';
  t=t.replace(/^- \[Laminado de cejas en Barcelona\]\(.+$/m,()=>local);
  if(!t.includes(']('+url+')'))t=t.replace('- [Laminado de cejas en Granollers',local+'\n- [Laminado de cejas en Granollers');
  const men=city=>tarifa(city,'men-laminado').price+' sin tinte o '+tarifa(city,'men-natural-brow').price+' con tinte híbrido';
  return combinados.format('llms.txt',t).replace('tratamiento firma de Nohuska, 55 € en total.','tratamiento firma de Nohuska en Granollers, 55 € en total.')
    .replace(/^(- \[Laminado masculino\]\([^)]+\): ).+?(?= Aproximadamente 1 hora;)/m,
       (_,prefix)=>prefix+'en Granollers '+men('granollers')+'; en Barcelona '+men('barcelona')+'.')
    .replace('): 45 €, aproximadamente 1 hora, con visagismo', '): 45 € en Granollers, aproximadamente 1 hora, con visagismo');
}
function sitemap(t){
  const latest=t.replace(/(<loc>https:\/\/nohuska\.com\/(?:tratamientos\/(?:cejas-granollers|nohuska-men-granollers)|resultados|mapa-del-sitio)\.html<\/loc><lastmod>)[\d-]+/g,(_,prefix)=>prefix+'2026-12-27');
  const entry='<url><loc>'+url+'</loc><lastmod>2026-12-27</lastmod><image:image><image:loc>'+base+photo+'</image:loc></image:image></url>';
  return latest.includes('<loc>'+url+'</loc>')?latest.replace(/<url><loc>https:\/\/nohuska\.com\/tratamientos\/laminado-cejas-barcelona\.html<\/loc>[^]*?<\/url>/,entry):latest.replace('</urlset>','  '+entry+'\n</urlset>');
}
module.exports={page,render,format,llms,sitemap};
