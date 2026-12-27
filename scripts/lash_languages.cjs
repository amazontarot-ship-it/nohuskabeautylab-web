'use strict';
// A separate service page for each city and language; no redirects between studios.
const fs=require('node:fs'),path=require('node:path');
const {tarifa}=require('./tarifas.cjs');
const base='https://nohuska.com';
const photo='/assets/rediseno/img/extensiones-pestanas-volumen.jpg';
const prefixes={es:'/tratamientos/extensiones-pestanas-',en:'/en/eyelash-extensions-',ca:'/ca/extensions-pestanyes-'};
const types={
 'primera-puesta':'extensiones_primera_puesta',
 'extensiones-natural':'extensiones_natural',
 'extensiones-volumen':'extensiones_volumen',
 relleno:'relleno_extensiones',
 'retirada-extensiones':'retirada_extensiones',
 'extensiones-pestanas':'valoracion_extensiones'
};
const anchors=['primera-puesta','pelo-a-pelo','volumen','relleno','retirada','valoracion-gratuita','reservar','precios','faq','cuidados-extensiones','resultados'];
const full='primera-puesta',natural='extensiones-natural',volume='extensiones-volumen',fill='relleno',remove='retirada-extensiones',advice='extensiones-pestanas';
function route(city,lang){
 if(!Object.hasOwn(prefixes,lang)||!['barcelona','granollers'].includes(city))throw Error('Unknown city/language');
 return prefixes[lang]+city+'.html';
}
function local(city,lang){
 const here=route(city,lang),bcn=city==='barcelona',town=bcn?'Barcelona':'Granollers';
 const address=bcn?'Carrer de Provença, 238':'Avinguda Sant Esteve, 40',postal=bcn?'08008':'08402';
 const l=(es,en,ca)=>lang==='en'?en:lang==='ca'?ca:es;
 const amount=code=>tarifa(city,code).price;
 const price=code=>lang==='en'?'€'+parseInt(amount(code)):amount(code);
 return {city,lang,here,bcn,town,address,postal,l,price};
}
function whatsapp(city,lang,code){
 if(!Object.hasOwn(types,code))throw Error('Unknown lash service '+code);
 const {town,bcn,l,price,address}=local(city,lang);
 const cost=price([fill,remove].includes(code)?code:full);
 const available=l('¿Qué disponibilidad tenéis?','Could you please let me know your availability?','Quina disponibilitat teniu?');
 const intro=l('Hola, Nohuska Beauty Lab ','Hello Nohuska Beauty Lab ','Hola, Nohuska Beauty Lab ')+town+'. ';
 const messages={
  [full]:bcn?l(
   'Me gustaría reservar una primera puesta de extensiones de pestañas por '+cost+', con volumen y efecto personalizados sin suplementos. ¿Qué disponibilidad tenéis en '+address+'?',
   'I would like to book a full set of eyelash extensions for '+cost+', including my choice of available volume and style at no extra charge. '+available,
   'Voldria reservar una primera posada d’extensions de pestanyes per '+cost+', amb el volum i l’efecte que triï del catàleg, sense suplements. '+available):
   l('Me gustaría reservar una primera puesta de extensiones de pestañas por ','I would like to book a full set of eyelash extensions for ','Voldria reservar una primera posada d’extensions de pestanyes per ')+cost+'. '+available,
  [natural]:l('Me gustaría ponerme extensiones de pestañas con un acabado natural por '+cost+'. ¿Podéis orientarme y decirme qué disponibilidad tenéis?',
   'I’d like a natural-looking full set of lash extensions for '+cost+'. Could you advise me and let me know when you’re available?',
   'Voldria posar-me extensions de pestanyes amb un acabat natural per '+cost+'. Em podeu orientar i dir-me quan teniu disponibilitat?'),
  [volume]:l('Me interesa una primera puesta de extensiones de pestañas con volumen personalizado por ',
    'I’m interested in a full set of personalised volume lashes for ','M’interessa una primera posada d’extensions de pestanyes amb volum personalitzat per ')+cost+'. '+available,
  [fill]:l('Me gustaría consultar disponibilidad para un relleno de extensiones de pestañas por '+cost+'. ¿Podéis orientarme?',
    'Could you check whether my set is suitable for a lash refill at '+cost+' and let me know when you’re available?',
    'Voldria saber si teniu disponibilitat per fer un reompliment d’extensions de pestanyes per '+cost+'. Em podeu orientar?'),
  [remove]:l('Me gustaría solicitar una retirada de extensiones de pestañas por ','I would like to book eyelash extension removal for ','Voldria demanar cita per retirar-me les extensions de pestanyes per ')+cost+'. '+available
 };
 const request=code===advice?l(
  'Hola, Nohuska. Me gustaría ponerme extensiones de pestañas, pero no sé qué efecto me favorecería más. Quisiera solicitar orientación personalizada en vuestra sede de '+town+'. ¿Podéis ayudarme?',
  'Hello Nohuska. I’d like eyelash extensions but I’m not sure which style would suit me. Could I arrange a consultation at your '+town+' studio?',
  'Hola, Nohuska. Em vull posar extensions de pestanyes, però no sé quin efecte m’afavoriria més. Voldria demanar una valoració personalitzada a '+town+'. Em podeu ajudar?'):intro+messages[code];
 const reference='WEB-'+[code,city,...(lang==='es'?[]:[lang])].join('-').toUpperCase()+'-DIRECTO-O-DESCONOCIDO';
 return 'https://wa.me/34624011715?text='+encodeURIComponent(request+'\n\nReferencia: '+reference);
}
function book(ctx,code,label,position,attrs=''){
 const intent=code===advice?'valuation':'appointment';
 return '<a '+attrs+' data-service="'+code+'" data-extension-type="'+types[code]+'" data-contact-intent="'+intent+'" data-studio-city="'+ctx.city+
   '" data-cta-position="'+position+'" data-web-reference="" data-preserve-label="" data-fixed-consultation="" href="'+whatsapp(ctx.city,ctx.lang,code)+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
}
module.exports={render,route,whatsapp};
function render(city,lang){
 const ctx=local(city,lang);
 const data=require('./lash_copy.cjs')(ctx,book);
 return assemble(ctx,data);
}
const ref=id=>({'@id':id});
const pictureAlt=l=>l('Resultado real de extensiones de pestañas con volumen en Nohuska','Volume eyelash extensions by Nohuska Beauty Lab','Resultat real d’extensions de pestanyes amb volum a Nohuska');
function schema(ctx,data){
 const {city,lang,town,address,postal,bcn,l,here}=ctx;
 const {headline,desc,services,faq,hub}=data;
 const url=base+here,web=ref(url+'#webpage'),pic=ref(url+'#foto'),crumb=ref(url+'#breadcrumbs'),catalogue=ref(url+'#catalogo');
 const provider=ref(base+(bcn?'/#barcelona':'/#business')),brand=ref(base+'/#organization'),person=ref(base+'/#valentina');
 const action=code=>({'@type':'CommunicateAction',name:code===advice?l('Solicitar valoración','Request a consultation','Demana una valoració'):l('Solicitar cita por WhatsApp','Request an appointment on WhatsApp','Demana cita per WhatsApp'),target:whatsapp(city,lang,code),recipient:provider});
 const treatments=services.map(([code,id,label,description])=>{
  const target=url+'#'+id,service=ref(url+'#servicio-'+id);
  return {...service,'@type':'Service',name:label+l(' en ',' in ',' a ')+town,serviceType:label,url:target,description,provider,
   areaServed:{'@type':'City',name:town},availableChannel:{'@type':'ServiceChannel',serviceLocation:provider,serviceUrl:target},
   ...(code===full?{image:pic}:{}),
   offers:{'@type':'Offer','@id':url+'#oferta-'+id,name:label,url:target,price:parseInt(ctx.price(code).replace('€','')).toFixed(2),priceCurrency:'EUR',seller:provider,itemOffered:service},
   potentialAction:action(code)};
 });
 const crumbs=[[l('Inicio','Home','Inici'),'/'],[l('Pestañas','Lashes','Pestanyes'),hub],[headline,here]];
 return {'@context':'https://schema.org','@graph':[
  {...web,'@type':'WebPage',name:headline,description:desc,url,inLanguage:lang,breadcrumb:crumb,
    mainEntity:catalogue,about:provider,primaryImageOfPage:pic,potentialAction:action(advice)},
  {...brand,'@type':'Organization',name:'Nohuska Beauty Lab',url:base+'/',founder:person,subOrganization:[ref(base+'/#business'),ref(base+'/#barcelona')]},
  {...person,'@type':'Person',name:'Valentina',url:base+'/valentina.html#valentina'},
  {...provider,'@type':['BeautySalon','LocalBusiness'],name:'Nohuska Beauty Lab'+(bcn?' Barcelona':''),branchCode:bcn?'BCN':'GRA',
    parentOrganization:brand,employee:person,url:base+(bcn?'/barcelona.html':'/'),telephone:'+34624011715',
    address:{'@type':'PostalAddress',streetAddress:address,addressLocality:town,postalCode:postal,addressRegion:'Barcelona',addressCountry:'ES'}},
  {...catalogue,'@type':'OfferCatalog',name:headline,itemListElement:treatments.map(x=>ref(x.offers['@id']))},
  ...treatments,
  {...pic,'@type':'ImageObject',contentUrl:base+photo,caption:pictureAlt(l),about:ref(treatments[0]['@id'])},
  {...crumb,'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,href],i)=>({'@type':'ListItem',name,position:i+1,item:base+href}))},
  {'@type':'FAQPage','@id':url+'#faq',isPartOf:web,inLanguage:lang,mainEntity:faq.map(([name,answer])=>({'@type':'Question',inLanguage:lang,name,acceptedAnswer:{'@type':'Answer',inLanguage:lang,text:answer.replace(/<[^>]+>/g,'')}}))}
 ]};
}
// Preserve the previous phase's local navigation, typography and consent controls.
// Read only the shell: its service-specific main, metadata and contacts are replaced.
function shell(ctx,data,there){
 const {city,lang,here}=ctx;
 const source=require('./brow_languages.cjs').route(city,lang);
 const original=fs.readFileSync(path.join(__dirname,'..',source),'utf8').replace(/\r/g,'');
 const head=original.split('<script type="application/ld+json"')[0]
  .replaceAll(original.match(/<title>(.+?)<\/title>/)[1],data.title)
  .replaceAll(original.match(/<meta content="(.+?)" name="description"/)[1],data.desc)
  .replaceAll(base+source,base+here)
  .replaceAll(base+'/assets/rediseno/img/laminado-natural-brow-mirada-20261103.jpg',base+photo)
  .replace(/<link [^>]+hreflang="[^"]+"[^>]*>/g,'');
 function adapt(h){
  return h.replace(/(Carrer de Provença, 238), (?:bajos|baixos)\b/g,'$1')
   .replace(/href="\/tratamientos\/(?:pestanas-barcelona\.html#pelo-a-pelo|extensiones-pestanas-(?:granollers|barcelona)\.html)"/g,'href="'+here+'"')
   .replace(/<a [^>]*data-cambio-tratamiento=""[^>]*>/g,t=>t.replace(/href="[^"]+"/,'href="'+there+'"'))
   .replace(/<a [^>]*href="tel:[^>]*>/g,t=>t.replace(/ data-(?:service|studio-city)="[^"]+"/g,'').slice(0,-1)+' data-service="'+advice+'" data-studio-city="'+city+'">')
   .replace(/<a [^>]*href="https:\/\/wa\.me[^"]+"[^>]*>/g,t=>{
     const code=t.includes('data-contact-intent="valuation"')?advice:full;
     return t.replace(/href="[^"]+"/,'href="'+whatsapp(city,lang,code)+'"')
      .replace(/data-service="[^"]+"/,'data-service="'+code+'" data-extension-type="'+types[code]+'"');
   });
 }
 return {head,top:adapt(original.slice(original.indexOf('<a class="skip"'),original.indexOf('<main'))),foot:adapt(original.slice(original.indexOf('<footer')))};
}
function assemble(ctx,data){
 const {city,lang,town,bcn,l}=ctx;
 const {hub,studio,name,intro,minutes,faq,first,refill,off,link,services}=data;
 const other=bcn?'granollers':'barcelona',there=route(other,lang);
 const {head,top,foot}=shell(ctx,data,there);
 const change=new URLSearchParams(anchors.map(k=>[k,there+'#'+k])).toString().replaceAll('&','&amp;');
 const languages=['es','ca','en'].map(code=>'<a lang="'+code+'" hreflang="'+code+'" href="'+route(city,code)+'"'+(lang===code?' aria-current="page"':'')+'>'+({es:'Español',en:'English',ca:'Català'})[code]+'</a>').join(' · ');
 const changeCity='<a href="'+there+'" data-cambio-sede="'+other+'" data-cambio-tratamiento="">'+name+l(' en ',' in ',' a ')+(bcn?'Granollers':'Barcelona')+'</a>';
 const visit=bcn?l(
  'Tu cita es con Valentina de Nohuska Beauty Lab Barcelona. Te atendemos en una cabina privada en el corazón del Eixample. Te enviaremos las indicaciones de acceso al confirmar tu cita.',
  'Your appointment is with Valentina at Nohuska Beauty Lab Barcelona, in a private treatment room in the heart of Eixample. We’ll send you access details when we confirm your appointment.',
  'La teva cita és amb la Valentina de Nohuska Beauty Lab Barcelona. T’atenem en una cabina privada al cor de l’Eixample. T’enviarem les indicacions d’accés quan et confirmem la cita.'):
  l('Si vienes de Canovelles, Les Franqueses del Vallès o Cardedeu, consulta con Valentina si necesitas una primera puesta o un relleno antes de organizar el viaje.',
    'Coming from Canovelles, Les Franqueses del Vallès or Cardedeu? Ask Valentina whether you need a full set or a refill before planning your journey.',
    'Vens de Canovelles, les Franqueses del Vallès o Cardedeu? Consulta amb la Valentina si et cal una primera posada o un reompliment abans de planificar el viatge.');
 const travel=bcn?l('Puedes llegar en FGC a Provença o en metro a Diagonal (L3 y L5).','Take the FGC to Provença or the metro to Diagonal (L3 or L5).','Hi pots arribar amb FGC fins a Provença o amb metro fins a Diagonal (L3 o L5).'):
   l('Confirma el día y la hora por WhatsApp.','Confirm your date and time on WhatsApp.','Confirma el dia i l’hora per WhatsApp.');
 const btn=(code,label,position,attrs='')=>book(ctx,code,label,position,attrs+' class="btn btn--ink"');
 const info=l('Valoración gratuita','Free consultation','Valoració gratuïta');
 const card=(id,code,label,text,title)=>'<div class="panel" id="'+id+'"><h3>'+label+' · '+first+'</h3><p>'+text+'</p><div class="actions">'+btn(code,title,'panel-'+code)+'</div></div>';
 const choices=card('pelo-a-pelo',natural,l('Pelo a pelo','Classic lashes','Pèl a pèl'),
  l('Si lo primero que quieres ver en el espejo son tus ojos, empezamos con una línea ligera. Ajustamos cada largo para que las puntas se mezclen con las tuyas.',
    'For a soft finish, we follow your lash line and vary the length so the tips blend with your own. A little extra length can be enough.',
    'Per a un acabat discret, seguim la línia de les pestanyes i ajustem la llargada perquè les puntes es barregin amb les teves.'),
  l('Efecto natural','Natural look','Efecte natural'))+
 card('volumen',volume,l('Volumen','Volume lashes','Volum'),
  l('Si te gusta cómo queda el rímel en la raíz, podemos marcar más la línea y dejar las puntas ligeras. Elegimos la densidad según tu base natural.',
    'If you like what mascara does at the roots, we can define the lash line while keeping the tips soft. Your natural lashes guide how much volume we add.',
    'Si t’agrada com queda el rímel arran de les pestanyes, podem definir la línia i deixar les puntes lleugeres. Triem la densitat segons la teva base natural.'),
  l('Pedir volumen','Book volume','Demana volum'));
 const example=link('/resultados.html?sede='+city+'#resultado-6',l('resultado real en Granollers','real result from Granollers','resultat real de Granollers'));
 const reviews='<a href="/index.html?sede=granollers#opiniones"'+(bcn?' data-cambio-sede="granollers"':'')+'>'+l('opiniones del estudio de Granollers','Granollers studio reviews','opinions de l’estudi de Granollers')+'</a>';
 const ethos=link('/the-soul-of-nohuska.html?sede='+city,l('protección animal','animal welfare','protecció animal'));
 const examples=l('En este '+example+', fíjate en cómo cambia la longitud desde el lagrimal. Si te gusta un detalle, coméntalo con Valentina. Consulta las '+reviews+'.',
   'Look at how the lash length changes from the inner corner in this '+example+'. Tell Valentina which details you like. Read our '+reviews+'.',
   'Fixa’t en com canvia la llargada des de la part interna de l’ull en aquest '+example+'. Explica a la Valentina què t’agrada. Llegeix les '+reviews+'.');
 const cause=l('En Nohuska destinamos el 5 % de nuestros beneficios a la '+ethos+'.','Nohuska gives 5% of its profits to '+ethos+'.','A Nohuska destinem el 5 % dels beneficis a la '+ethos+'.');
 const details=faq.map(([q,a],i)=>'<details lang="'+lang+'"'+(i===13?' id="cuidados-extensiones"':'')+'><summary>'+q+'</summary><p>'+a+'</p></details>').join('\n');
 const location=link(bcn?'/barcelona.html#como-llegar':'/contacto.html?sede=granollers#cita-granollers',studio);
 const body=`<main class="indexed-article" id="main"><section class="page-hero" id="primera-puesta"><div class="container"><div>
<nav aria-label="${l('Ruta de navegación','Breadcrumb','Fil d’Ariadna')}" class="crumbs"><ol><li><a href="/index.html?sede=${city}">${l('Inicio','Home','Inici')}</a></li><li>${link(hub,l('Pestañas','Lashes','Pestanyes'))}</li><li aria-current="page">${name}</li></ol></nav>
<span class="label">Nohuska Beauty Lab · ${bcn?'Eixample':'Vallès Oriental'}</span>
<h1>${name+l(' en ',' in ',' a ')}<em>${town}</em></h1>
<p class="lead">${intro} ${minutes}.<br/>${languages}</p>
<div class="actions" id="reservar">${btn(full,l('Reservar por WhatsApp','Book on WhatsApp','Reserva per WhatsApp'),'hero-extensiones')}
${book(ctx,advice,info,'hero-valoracion','class="btn btn--line" id="valoracion-gratuita"')}</div></div>
<figure class="photo"><img alt="${pictureAlt(l)}" width="447" height="675" fetchpriority="high" src="${photo}"/></figure></div></section>
<section class="section section--alt" id="precios"><div class="container"><span class="label">${town} · ${l('Primera puesta','Full set','Primera posada')}</span>
<h2>${l('¿Más longitud o <em>más densidad?</em>','More length or <em>more fullness?</em>','Més llargada o <em>més densitat?</em>')}</h2><div class="two-col">${choices}</div></div></section>
<section class="section"><div class="container content" id="resultados"><span class="label">${l('Resultados reales','Real results','Resultats reals')} · Nohuska</span>
<h2>${l('¿Ya llevas <em>extensiones?</em>','Already wearing <em>extensions?</em>','Ja portes <em>extensions?</em>')}</h2>
<p>${services[1][3]} ${services[2][3]}</p><p>${examples}</p><div class="actions">
${btn(fill,l('Relleno','Refill','Reompliment')+' · '+refill,'reserva-relleno','id="relleno"')}
${book(ctx,remove,l('Retirada','Removal','Retirada')+' · '+off,'reserva-retirada','class="btn btn--line" id="retirada"')}</div></div></section>
<section class="section section--alt"><div class="container content faq" id="faq"><h2>${l('Antes de <em>reservar.</em>','Before you <em>book.</em>','Abans de <em>reservar.</em>')}</h2>
${details}</div></section>
<section class="section"><div class="container content"><span class="label">${town} · ${l('Solo con cita previa','By appointment only','Només amb cita prèvia')}</span>
<h2>${l('Tu visita a ','Your visit to ','La teva visita a ')}<em>${town}.</em></h2>
<p>${location}. ${travel}</p><p>${visit} ${changeCity}.</p><p>${cause}</p>
<div class="actions">${btn(advice,l('Pedir orientación','Ask for advice','Demana orientació'),'cierre-consulta')}<a class="btn btn--line" data-studio-city="${city}" data-service="${advice}" href="tel:+34624011715">${l('Llamar','Call','Truca')} · 624 011 715</a></div></div></section></main>
`;
 return head+'<script type="application/ld+json">'+JSON.stringify(schema(ctx,data)).replaceAll('<','\\u003c')+'</script><noscript><link rel="stylesheet" href="/assets/rediseno/css/sedes-sin-js.css"></noscript></head>\n'+
  '<body data-sede="'+city+'" data-cambio-defecto="'+there+'" data-cambio-anclas="'+change+'">\n'+top+body+foot;
}
