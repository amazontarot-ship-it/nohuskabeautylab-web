"use strict";
// Un solo destino de reserva por técnica, también sin el selector dinámico.
const base='https://nohuska.com/', file='tratamientos/extensiones-pestanas-granollers.html';
const page=base+file, business={'@id':base+'#business'};
const ref=id=>({'@id':page+'#'+id});
const products=[
 ['click-lash','Click Lash',35,'click_lash','click-lash'],
 ['pelo-a-pelo','Extensiones pelo a pelo',55,'extensiones_pelo_a_pelo','extensiones-pelo-a-pelo'],
 ['volumen','Extensiones de volumen',55,'extensiones_volumen','extensiones-volumen'],
 ['relleno','Relleno de extensiones',35,'relleno_extensiones','relleno-extensiones'],
 ['retirada','Retirada de extensiones',15,'retirada_extensiones','retirada-extensiones'],
 ['valoracion-gratuita','Valoración gratuita',0,'valoracion_extensiones','valoracion-extensiones']
].map(([id,name,price,type,service])=>{
 const label=price?name+' · '+price+' €':name;
 const msg=price?'Quiero reservar '+label+' en Granollers. ¿Qué disponibilidad tenéis?':
  'Quiero una valoración gratuita para saber qué extensiones de pestañas me favorecen en Granollers.';
 return {id,name,price,label,type,service,message:'Hola, Nohuska. '+msg};
});
const wa=message=>'https://wa.me/34624011715?text='+encodeURIComponent(message);
function contact(item,text=item.label,position='faq'){
 const {label,message,type,service,id,price}=item;
 return '<a href="'+wa(message)+'" data-fixed-consultation="" data-service="'+service+'" data-extension-type="'+type+'" data-contact-intent="'+(price?'appointment':'valuation')+'" data-cta-position="'+position+'-'+id+'" aria-label="'+label+' por WhatsApp">'+text+'</a>';
}
const [click,hair,volume,fill,remove,advice]=products;
const internal=(label,id='',inherit=false)=>'<a href="/'+file+(id?'#'+id:'')+'" style="'+(inherit?'color:inherit;':'')+'text-decoration:inherit">'+label+'</a>';
const inline=(label,id)=>internal(label,id,true);
function copy(path,h,rating){
 if(path==='tratamientos/guia-tratamientos-nohuska.html'){
   return h.replace('<strong>Primera puesta: 55 €</strong>, con cualquier efecto, forma o volumen. <strong>Click Lash: 35 €</strong>, en unos 30 minutos. El relleno de extensiones cuesta 35 € y la retirada, 15 €.',
     '<strong>'+inline('Click Lash: 35 €',click.id)+'</strong> en unos 30 min. <strong>'+inline('Pelo a pelo',hair.id)+' o '+inline('volumen',volume.id)+': 55 €</strong> en unos 90 min, con el efecto incluido. Si ya llevas extensiones: '+inline('relleno',fill.id)+' 35 € o '+inline('retirada',remove.id)+' 15 €.');
 }
 if(path==='resultados.html'||path==='tratamientos/pestanas-granollers.html'){
   h=h.replace('<strong>Extensiones de pestañas</strong>','<strong>'+internal('Extensiones de pestañas','volumen')+'</strong>');
   h=h.replace('<span>Cualquier volumen y efecto · 55 €</span>','<span>Volumen · primera puesta · 55 €</span>');
   if(path==='resultados.html')return h;
   return h.replace('<span class="label">Extensiones de pestañas</span>','<span class="label">'+internal('Extensiones de pestañas')+'</span>')
    .replace('<span class="name">Click Lash</span>','<span class="name">'+internal('Click Lash','click-lash')+'</span>')
    .replace('Lifting coreano y extensiones de pestañas personalizadas.', 'Lifting coreano y '+inline('extensiones de pestañas')+' personalizadas.')
    .replace('<span class="name">Primera puesta pelo a pelo o volumen</span>',
      '<span class="name">Primera puesta '+inline('pelo a pelo',hair.id)+' o '+inline('volumen',volume.id)+'</span>')
    .replace('<span class="name">Relleno</span>','<span class="name">'+inline('Relleno',fill.id)+'</span>')
    .replace('Resultado orientativo de dos semanas · 30 min aprox.','Extensiones en unos 30 min · resultado orientativo de dos semanas');
 }
 if(path!==file)return h;
 const seen=new Set();
 const faqs={
  '¿Realizáis Click Lash en Granollers?':['¿Dónde puedo ponerme extensiones en media hora?',
   'En Nohuska Beauty Lab, Granollers, '+contact(click,'Click Lash cuesta 35 €')+' y se coloca en unos 30 minutos. Es una puesta rápida, no un relleno. Si quieres probar las extensiones para una boda o un viaje, cuéntanos la fecha.'],
  '¿Qué opciones de pestañas postizas ofrecéis en Granollers?':['¿Qué pestañas elegir si quiero dejar el rímel?',
   'Si buscas alargar sin que se note, valora el pelo a pelo clásico. Para una mirada más intensa, el volumen permite jugar con la densidad. Si tienes pocas pestañas o son cortas, Valentina te orienta según tu base natural.'],
  '¿Cuánto cuestan las extensiones y cuánto dura la cita?':['¿Cuánto cuestan las extensiones de pestañas en Granollers?',
   'Reserva directamente por WhatsApp: '+contact(click)+' (unos 30 minutos), '+contact(hair)+' o '+contact(volume)+' (unos 90 minutos en ambos casos). Fox Eye, Cat Eye, Anime y Medusa se incluyen sin suplemento en la primera puesta estándar de 55 €.'],
  '¿Puedo venir si ya llevo extensiones?':['¿Puedo venir si ya llevo extensiones?',
   'Sí. Cuéntanos cuándo te las pusiste y cómo las notas. Si quieres mantener el diseño, consulta un '+contact(fill,'relleno de extensiones por 35 €')+'. Si prefieres quitarlas, pide una '+contact(remove,'retirada de extensiones por 15 €')+'. Son servicios para quien ya lleva extensiones.'],
  '¿Dónde se realiza?':['¿Dónde puedo reservar extensiones en Granollers?',
   'En Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers. Si vienes del <a href="/tratamientos/pestanas-valles-oriental.html">Vallès Oriental</a>, pide una '+contact(advice,'valoración gratuita')+' antes de venir. Consulta las <a href="https://share.google/avmiWneWwmrhqdJWC">'+rating.count+' reseñas del estudio en Google</a>: '+rating.score+'/5 (15 de diciembre de 2026).']
 };
 // El selector sigue en su lugar. Sin JavaScript se ofrecen los mismos destinos, sin controles inertes.
 h=h.replace('<div class="consultation-choice">','<div class="consultation-choice" id="reservar">')
    .replace('<noscript><p>Indica en WhatsApp qué técnica te interesa; sin JavaScript no se añade al mensaje.</p></noscript>',
     '<noscript><p>Elige tu cita por WhatsApp:</p><ul>'+products.map(p=>'<li>'+contact(p,p.label,'alternativa')+'</li>').join('')+'</ul></noscript>')
    .replace('Un diseño natural o más definido, adaptado a tus ojos y pestañas.',
     'Click Lash 35 € en unos 30 min. Pelo a pelo o volumen 55 € en unos 90 min.')
    .replace('<h3>Cómo cuidar tus extensiones</h3>','<h3 id="cuidados-extensiones">Cómo cuidar tus extensiones</h3>')
    .replace('<span class="legacy-anchor" id="cuidados-extensiones"></span>','')
    .replace('<span class="legacy-anchor" id="primera-puesta">','<span class="legacy-anchor" data-consultation-value="opcion-retirada" id="retirada"></span><span class="legacy-anchor" id="primera-puesta">')
    .replace('<figure class="photo hero-video"','<figure id="resultados" class="photo hero-video"')
    .replace('<div class="faq narrow">','<div class="faq narrow" id="precios">')
    .replace('<section class="cta">','<section class="cta" id="valoracion-gratuita">')
    .replace(/<summary>([^<]+)<\/summary><p>(.*?)<\/p>/g,(all,q)=>{
     if(!faqs[q])return all;
     seen.add(q);
     const [title,answer]=faqs[q];
     return '<summary>'+title+'</summary><p>'+answer+'</p>';
    });
 if(seen.size!==Object.keys(faqs).length)throw Error('Revisar las preguntas de extensiones');
 for(const item of products.filter(p=>p.price)){
   const tail='>'+item.label+'</option>';
   if(!h.includes(tail))throw Error(item.label);
   const extra=(item===remove?' id="opcion-retirada"':'')+([fill,remove].includes(item)?' data-reference-service="'+item.service+'"':'');
   h=h.replace(tail,extra+' data-booking-message="'+item.message+'"'+tail);
 }
 // Un enlace profundo debe apuntar al selector, también cuando la foto se muestra primero.
 const markers=[];
 h=h.replace(/<span class="legacy-anchor" data-consultation-value="[^"]+" id="[^"]+"><\/span>/g,
   tag=>{markers.push(tag);return '';});
 if(markers.length!==5)throw Error('Faltan anclas del selector de extensiones');
 return h.replace('<div class="consultation-choice" id="reservar">',tag=>tag+markers.join(''));
}

const offers=['click-lash-oferta','primera-puesta','volumen-oferta','relleno-oferta','retirada-oferta','valoracion-oferta'];
const placement=[click,hair,volume];
function offer(item,serviceId){
 return {'@type':'Offer',...ref(offers[products.indexOf(item)]),name:item.name,price:item.price.toFixed(2),
   priceCurrency:'EUR',url:page+'#'+item.id,seller:business,itemOffered:{'@id':serviceId}};
}
function placementCatalog(inlineOffers){
 return {'@type':'OfferCatalog',...ref('catalogo-colocacion'),name:'Colocación de extensiones de pestañas en Granollers',
   url:page+'#reservar',itemListElement:placement.map(p=>inlineOffers?offer(p,page+'#'+p.id):ref(offers[products.indexOf(p)]))};
}
function credit(photo){
 photo.creator={...business,'@type':'Organization',name:'Nohuska Beauty Lab'};
 photo.creditText=photo.creator.name;
 photo.caption='Extensiones de pestañas de volumen en Nohuska Beauty Lab, Granollers';
}
function enrich(url,nodes,web,html){
 if(url===base){
   const salon=nodes.find(x=>x['@id']===business['@id']);
   const cat=salon.hasOfferCatalog.itemListElement.find(c=>c.url===page);
   cat.itemListElement=offers.map(ref);
   cat.name='Extensiones de pestañas en Granollers: Click Lash, pelo a pelo y volumen';
   return;
 }
 // Resolver las referencias de ubicación y autoría sin tener que descargar la portada.
 if([file,'tratamientos/pestanas-granollers.html','tratamientos/pestanas-valles-oriental.html',
     'tratamientos/pestanas-barcelona.html','guias/lifting-o-extensiones-pestanas.html'].includes(url.slice(base.length))){
   const studio=nodes.find(x=>x['@id']===business['@id'])||{...business};
   if(!nodes.includes(studio))nodes.push(studio);
   Object.assign(studio,{'@type':['BeautySalon','LocalBusiness'],name:'Nohuska Beauty Lab',url:base,
     telephone:'+34624011715',priceRange:'€€',image:base+'assets/espacio-nohuska-beauty-lab.webp',
     address:{'@type':'PostalAddress',streetAddress:'Avinguda Sant Esteve, 40',postalCode:'08402',
       addressLocality:'Granollers',addressRegion:'Barcelona',addressCountry:'ES'}});
 }
 // En la carta solo se comparan las puestas: la retirada, el relleno y la consulta no son precios de entrada.
 if(url===base+'tratamientos/pestanas-granollers.html'){
   web.mentions.push(placementCatalog(true));
   web.relatedLink.push(page+'#reservar');
 }
 if(url===base+'resultados.html'){
   const image=nodes.find(x=>x['@type']==='ItemList').itemListElement.find(c=>c.item?.about?.['@id']===page+'#volumen').item;
   credit(image);
   web.mentions.push(ref('volumen'));
   web.relatedLink.push(page+'#volumen');
 }
 if(url===base+'tratamientos/guia-tratamientos-nohuska.html'){
   web.isPartOf={'@id':base+'#website'};
   web.mentions.push(...placement.map(p=>ref(p.id)),ref('servicio-relleno'),ref('servicio-retirada'));
   web.relatedLink.push(page,...products.filter(p=>p.price).map(p=>page+'#'+p.id));
 }
 if(url===base+'guias/lifting-o-extensiones-pestanas.html'){
   const article=nodes.find(x=>x['@type']==='Article');
   article.about={'@id':base+'tratamientos/pestanas-granollers.html#service'};
   article.mentions=web.mentions;
 }
 if(url!==page)return;
 const by=id=>nodes.find(n=>n['@id']===page+'#'+id);
 const consult={'@type':'Service',...ref('servicio-valoracion'),name:'Valoración gratuita de extensiones de pestañas',
   provider:business,url:page+'#valoracion-gratuita',areaServed:by('click-lash').areaServed,
   description:'Orientación personalizada antes de elegir una técnica en Nohuska Beauty Lab. No incluye una puesta de extensiones.'};
 nodes.push(consult);
 const services=[by('click-lash'),by('pelo-a-pelo'),by('volumen'),by('servicio-relleno'),by('servicio-retirada'),consult];
 const cat={'@type':'OfferCatalog',...ref('catalogo'),name:'Extensiones de pestañas en Granollers: Click Lash, pelo a pelo y volumen',
   url:page,itemListElement:offers.map(ref)};
 web.dateModified='2026-12-15';
 // Google Images requiere Organization o Person explícitos para el crédito ya existente.
 credit(web.primaryImageOfPage);
 web.mentions.push(placementCatalog(false));
 web.mainEntity=cat;
 web.about=services.map(s=>({'@id':s['@id']})).concat(ref('colores-extensiones'));
 web.relatedLink.push(page+'#reservar',page+'#precios',page+'#valoracion-gratuita');
 services[0].alternateName=[{'@language':'ca','@value':'Extensions de pestanyes en 30 minuts a Granollers'}];
 services[2].description='Primera puesta de volumen en Granollers: 55 €, unos 90 minutos. Fox Eye, Cat Eye, Anime o Medusa sin suplemento, según valoración.';
 services[4].description='Solo para quitar extensiones existentes. No es una primera puesta.';

 services.forEach((s,i)=>{
   const item=products[i],target=page+'#'+item.id;
   s.url=target;
   s.availableChannel={'@type':'ServiceChannel',serviceUrl:target,serviceLocation:business};
   s.offers=offer(item,s['@id']);
   s.potentialAction={'@type':'CommunicateAction',name:item.price?'Solicitar cita: '+item.name:item.name,
     target:wa(item.message),recipient:business};
 });
 // Mantener las respuestas sincronizadas con los mismos acordeones leídos por las clientas.
 const plain=s=>s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').trim();
 const faq=nodes.find(x=>x['@type']==='FAQPage');
 faq.mainEntity=[...html.matchAll(/<details><summary>([^<]+)<\/summary><p>(.*?)<\/p><\/details>/g)]
  .map(([,q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:plain(a)}}));
}
module.exports={file,copy,enrich};
