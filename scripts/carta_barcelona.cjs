'use strict';
// Una carta operativa para las categorías sin página de detalle propia en Barcelona.
// El menú, el pie, los botones y las listas son los componentes publicados.
const fs=require('node:fs'),path=require('node:path');
const {carta,sede,groups,format,destino}=require('./multisede.cjs');
const {tarifa,combinaciones,combinado}=require('./tarifas.cjs');
const base='https://nohuska.com/',url=base+carta;
const ref=id=>({'@id':id}),local=ref(sede.barcelona.id);
const title='Carta de tratamientos y precios en Barcelona | Nohuska';
const description='Consulta los precios de Nohuska Beauty Lab Barcelona en el Eixample. Elige tratamiento y pide tu cita por WhatsApp en Carrer de Provença, 238, bajos 2.';
const pages=['micropigmentacion-cejas-barcelona','pestanas-barcelona','micropigmentacion-labios-barcelona',
  'micropigmentacion-barcelona','limpieza-facial-barcelona','micropigmentacion-capilar-barcelona'];
const labels={'natural-brow-con-tinte':'Natural Brow™ · Laminado con tinte híbrido','men-natural-brow':'Laminado masculino con tinte híbrido',
  'men-laminado':'Laminado masculino sin tinte','korean-gaze':'Korean Gaze™ · Natural Brow™ y lifting con tinte',
  'diseno-cejas':'Diseño personalizado con visagismo y depilación',
  'men-premium':'Diseño Premium con visagismo y depilación',
  'nanoblading':'Nanoblading hiperrealista','men-nanoblading':'Nanoblading masculino hiperrealista',
  'silk-skin-ritual-complemento':'Dermaplaning · Solo como complemento K-Beauty'};
function detail(code){
  if(/^(men-)?(microblading|nanoblading|powder-brows|tecnica-mixta)$/.test(code)){
    const price=id=>parseInt(tarifa('barcelona',id).price);
    const extra=price(code.startsWith('men-')?'men-repaso':'repaso-nohuska');
    return 'Primera sesión. Repaso a las 6–8 semanas aparte: '+extra+' €. Total con un repaso: '+(price(code)+extra)+' €.';
  }
  return ({
    'natural-brow-con-tinte':'Visagismo, diseño personalizado, depilación, laminado y tinte híbrido personalizado.',
    'laminado-sin-tinte':'Visagismo, diseño personalizado, depilación y laminado.',
    'capilar-entradas':'Precio total por tres sesiones.',
    'kbeauty':'Limpieza personalizada y masaje facial, cervical y capilar · 60 min aprox.',
    'luxury-skin-journey':'Silk Skin Ritual y una sesión de Dermapen facial · Validez: 3 meses.',
    'diamond-skin-journey':'Silk Skin Ritual, tres sesiones de Dermapen facial y rutina coreana · Validez: 6 meses.',
    'men-essential':'Diseño Premium y limpieza facial.',
    'men-signature':'Laminado sin tinte y limpieza facial.',
    'men-total':'Laminado sin tinte, alisado de bigote y limpieza facial.',
    'men-diamond':'Laminado con tinte, limpieza facial y Dermapen facial.'
  })[code];
}
const escape=text=>text.replaceAll('&','&amp;').replaceAll('"','&quot;');
function render(){
  const shell=fs.readFileSync(path.resolve(__dirname,'../tratamientos/pestanas-barcelona.html'),'utf8').replace(/\r/g,'');
  const head=shell.split('<script type="application/ld+json">')[0]
    .replaceAll(shell.match(/<title>(.+?)<\/title>/)[1],title)
    .replaceAll(shell.match(/<meta content="(.+?)" name="description"/)[1],description)
    .replaceAll(base+'tratamientos/pestanas-barcelona.html',url);
  const localize=s=>s.replaceAll('data-service="pestanas"','data-service="consulta"')
    .replace(/<a [^>]+href="https:\/\/wa\.me[^>]+>/g,tag=>tag.replace(/href="[^"]+"/,
      'href="'+require('./barcelona.cjs').whatsapp('consulta','',tag.includes('"valuation"'))+'"'));
  const services=[],offers=[];
  function item(code,group){
    const t=tarifa('barcelona',code),name=labels[code]||t.name;
    const target=destino('barcelona',code),id=ref(url+'#servicio-'+code);
    const amount=t.price==='Gratis'?0:Number(t.price.replace(/[^\d]/g,''));
    const price=t.price==='Tras valoración'?{}:t.price.startsWith('Desde')?
      {priceSpecification:{'@type':'PriceSpecification',minPrice:amount.toFixed(2),priceCurrency:'EUR'}}:
      {price:amount.toFixed(2),priceCurrency:'EUR'};
    // Los identificadores de oferta se resuelven en esta misma carta.
    const offer={'@type':'Offer','@id':'#oferta-'+code,url:target,seller:local,...price};
    const label=name+' · '+t.price+' · WhatsApp Barcelona';
    services.push({...id,'@type':'Service',name:group+' · '+name,url:'#tarifa-'+code,provider:local,areaServed:'Barcelona',offers:offer});
    offers.push(ref(offer['@id']));
    const pack=combinaciones.includes(code)?combinado('barcelona',code):null;
    return '<li id="tarifa-'+code+'"><span class="name">'+escape(name)+'</span><span class="amount">'+
      '<a href="'+t.url+'" data-rate-id="'+code+'" data-fixed-consultation="" data-service="'+code+
      '" data-studio-city="barcelona" data-contact-intent="'+t.intent+'" data-cta-position="carta-'+code+
      '" data-web-reference="" rel="noopener noreferrer" target="_blank" aria-label="'+escape(label)+'">'+t.price+'</a></span>'+
      (detail(code)?'<small>'+detail(code)+'</small>':'')+
      (pack&&pack.saving!=='0 €'?'<small>Por separado, '+pack.total+' · Ahorro de '+pack.saving+'</small>':'')+'</li>';
  }
  const list=groups.map(({name,codes,id},i)=>'<div id="'+id+'"><h3>'+name+'</h3><ul>'+
    codes.map(c=>item(c,name)).join('\n')+'</ul>'+
    (pages[i]?'<a href="/tratamientos/'+pages[i]+'.html">Ver '+name.toLowerCase()+' en Barcelona →</a>':'')+
    (i===0?' · <a href="/tratamientos/laminado-cejas-barcelona.html">Laminado y Natural Brow™ →</a>':'')+'</div>').join('\n');
  const catalog=ref(url+'#precios'),breadcrumb=ref(url+'#breadcrumbs');
  const graph=[...require('./barcelona.cjs').entities(true),{'@type':'WebPage','@id':url+'#webpage',url,name:title,
    inLanguage:'es',description,mainEntity:catalog,contentLocation:local,breadcrumb,
    potentialAction:{'@type':'CommunicateAction',name:'Pedir cita en Barcelona',recipient:local,target:require('./barcelona.cjs').whatsapp()}},
    {...breadcrumb,'@type':'BreadcrumbList',itemListElement:[['Inicio',base],['Barcelona',base+'barcelona.html'],['Carta',url]]
      .map(([name,item],i)=>({'@type':'ListItem',name,item,position:i+1}))},
    {...catalog,'@type':'OfferCatalog',name:'Carta de Barcelona',itemListElement:offers},...services];
  return format(carta,head+'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph})+
    '</script>'+localize(shell.slice(shell.indexOf('</head>'),shell.indexOf('<main')))+
    '<main class="indexed-article" id="main"><section class="page-hero"><div class="container"><div>'+
    '<nav aria-label="Ruta de navegación" class="crumbs"><ol><li><a href="/index.html">Inicio</a></li><li><a href="/barcelona.html">Barcelona</a></li><li aria-current="page">Carta</li></ol></nav>'+
    '<span class="label">Nohuska Beauty Lab · Eixample</span><h1>Tu carta en <em>Barcelona.</em></h1>'+
    '<p class="lead">Pulsa el precio para pedir cita con Valentina de Nohuska Beauty Lab Barcelona por WhatsApp. La reserva se confirma cuando acordamos el día y la hora.</p>'+
    '<p><a href="/barcelona.html#como-llegar">Carrer de Provença, 238, bajos 2 · 08008 Barcelona</a></p>'+
    '<div class="actions"><a class="btn btn--ink" href="#precios">Ver precios</a><a class="btn btn--line" href="/contacto.html#cita-granollers">Prefiero Granollers</a></div>'+
    '</div></div></section><section class="section section--alt" id="precios"><div class="container"><div class="prices">'+list+
    '</div></div></section></main>'+localize(shell.slice(shell.indexOf('</main>')+7)));
}
module.exports={render};
