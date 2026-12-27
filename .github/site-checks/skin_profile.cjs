'use strict';
// Cada intención tiene un destino de la web actual. No generar páginas por municipio.
const home='https://nohuska.com/', root=home+'tratamientos/';
const facial=root+'limpieza-facial-coreana-granollers.html', men=root+'nohuska-men-granollers.html';
const area=root+'limpieza-facial-valles-oriental.html', studio=root+'centro-estetica-granollers.html';
const guide=home+'guias/limpieza-facial-coreana-que-es.html', gift=home+'navidad-2026.html';
const forMen=men+'#facial', ritual=facial+'#ritual', assessment=facial+'#valoracion-piel';
const ref=id=>({'@id':id}), business=ref(home+'#business');
const link=(url,copy)=>'<a href="'+url.slice(home.length-1)+'">'+copy+'</a>';
const ca=name=>({'@value':name,'@language':'ca'});
const updated='2026-12-15', soul=home+'the-soul-of-nohuska.html';
const appointment=facial+'#reservar';
const message='Hola, Nohuska. Quiero reservar una limpieza facial coreana vegana K-Beauty de 50 € en Granollers. ¿Qué disponibilidad tenéis?';
const whatsapp='https://wa.me/34624011715?text='+encodeURIComponent(message);
const purpose='Nohuska Beauty Lab destina el 5 % de sus beneficios a la protección animal.';
const description='K-Beauty Luxury Facial es la limpieza facial coreana vegana de Nohuska Beauty Lab en Granollers. Por 50 € incluye limpieza e hidratación adaptadas a tu piel y masaje facial, cervical y capilar. La cita dura unos 60 minutos.';
const direct='<a href="'+whatsapp+'" data-contact-intent="appointment" data-service="kbeauty" data-fixed-consultation="" data-cta-position="faq-kbeauty">Reservar limpieza facial en Granollers por WhatsApp</a>';
const faq={
 [facial]:{
  '¿Qué es la higiene facial coreana K-Beauty?':description+' '+purpose+' '+direct+'.',
  '¿Los productos utilizados son veganos?':'Sí. Utilizamos cosmética vegana y cruelty-free de inspiración coreana. En '+link(soul,'The Soul of Nohuska')+' te contamos por qué destinamos el 5 % de nuestros beneficios a la protección animal. No se calcula sobre la facturación ni sobre el precio de cada cita.',
  '¿Cuánto cuesta la limpieza facial en Nohuska?':'La limpieza facial en Granollers cuesta <strong>50 €</strong>. El precio incluye exfoliación, mascarilla, hidratación y los tres masajes, sin suplemento. Valentina valora si conviene realizar extracciones de puntos negros. Si quieres conocer la experiencia de una clienta, lee su '+link(home+'#opiniones','opinión sobre la higiene facial')+'.',
  '¿Qué diferencia hay entre una limpieza facial tradicional y una limpieza facial coreana?':'En nuestro '+link(guide,'ritual de inspiración coreana')+' adaptamos la limpieza y la hidratación a tu piel. Si buscas una limpieza de cutis profunda, valoramos si conviene realizar extracciones. Si buscas retirar vello fino, el '+link(facial+'#dermaplaning','Dermaplaning')+' solo se añade a K-Beauty (+15 €): Silk Skin Ritual completo, 65 €.',
  '¿Es adecuado para todo tipo de piel?':'Antes de empezar, Valentina valora cómo notas tu piel y qué buscas. Para una primera '+link(forMen,'limpieza facial masculina')+', cuéntanos si llevas barba o notas sensibilidad después del afeitado. En '+link(men+'#experiencias','Nohuska Men')+' también puedes combinar el ritual con el cuidado de las cejas.',
  '¿Puedo recibir asesoramiento sobre mi rutina facial?':'La '+link(assessment,'valoración de tu piel')+' es gratuita y sin compromiso. Si buscas una rutina coreana personalizada para casa, '+link(facial+'#rutina','K-Beauty Skin Consulting')+' cuesta 35 €. No necesitas contratarlo para pedir orientación sobre una cita.',
  '¿Puedo regalar la experiencia K-Beauty Luxury Facial?':'Sí. Pide un vale regalo personalizado para K-Beauty Luxury Facial (50 €) o consulta los '+link(facial+'#programas','programas faciales')+'. Luxury Skin Journey cuesta 135 € y tiene 3 meses de validez; Diamond Skin Journey, 297 € y 6 meses. No son bonos de Dermapen.',
  '¿Dónde puedo realizarme una limpieza facial coreana en Granollers?':'Te esperamos en Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers (Barcelona). Si vienes del '+link(area,'Vallès Oriental')+', puedes '+link(appointment,'pedir cita para la limpieza facial')+' o consultar tu piel antes de venir. Te confirmamos el día y la hora por WhatsApp en el 624 011 715.',
  '¿La valoración de la piel tiene algún coste?':'No. Es gratuita y sin compromiso. Si te interesa '+link(facial+'#dermapen','Dermapen facial (microneedling)')+', puedes consultar qué zona valorar: rostro 85 €, rostro y cuello 105 € o rostro, cuello y escote 125 €. Los bonos son de 3 sesiones (225 €) o 5 (350 €).'
 },
 [area]:{
  '¿Qué significa enfoque K-Beauty?':'Nuestra '+link(ritual,'limpieza facial coreana en Granollers')+' combina cosmética vegana y masaje facial, capilar y cervical. Reserva unos 60 minutos (50 €). Si quieres añadir Dermaplaning, '+link(facial+'#dermaplaning','Silk Skin Ritual')+' cuesta 65 € en total.',
  '¿La cosmética es vegana?':'Sí. La limpieza y la hidratación se adaptan a tu piel con cosmética vegana de inspiración coreana. '+purpose+' Conoce '+link(soul,'la historia de Nohuska')+'. También puedes consultar la '+link(forMen,'limpieza facial para hombres')+' o los '+link(men+'#experiencias','rituales Nohuska Men')+' que combinan cuidado facial y cejas.',
  '¿Dónde se realiza?':'En nuestro '+link(studio,'estudio de Granollers')+', Avinguda Sant Esteve, 40, 08402 Granollers. Si vienes de Canovelles, Les Franqueses del Vallès o La Roca del Vallès, puedes '+link(appointment,'reservar tu limpieza facial de 50 €')+' antes de desplazarte. Para otros cuidados, consulta los precios de '+link(facial+'#dermapen','Dermapen')+', '+link(facial+'#rutina','asesoramiento de rutina')+' o '+link(facial+'#programas','programas de cuidado facial')+'. La valoración de la piel es gratuita.'
 },
 [guide]:{
  '¿Qué es una limpieza facial coreana?':'En Nohuska es una higiene facial personalizada con cosmética vegana. '+link(ritual,'K-Beauty Luxury Facial')+' cuesta 50 € e incluye masaje facial, capilar y cervical. Si quieres exfoliación superficial y retirar el vello fino, '+link(facial+'#dermaplaning','Silk Skin Ritual')+' incluye el facial y el complemento por 65 €.',
  '¿Dónde se realiza?':'En Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers. Puedes '+link(appointment,'reservar la limpieza facial coreana de 50 €')+' (unos 60 minutos), pedir una '+link(assessment,'valoración gratuita de la piel')+' o consultar la '+link(forMen,'higiene facial de Nohuska Men')+'. Si buscas una rutina para casa, '+link(facial+'#rutina','K-Beauty Skin Consulting')+' cuesta 35 €.'
 },
 [studio]:{
  '¿Qué tratamientos ofrece?':'Micropigmentación, cejas, pestañas, freckles, labios, camuflaje de ojeras, capilar y '+link(facial,'limpieza facial en Granollers')+'. También puedes consultar '+link(forMen,'Nohuska Men')+', '+link(facial+'#dermaplaning','Dermaplaning')+' y '+link(facial+'#dermapen','Dermapen')+'.'
 },
 [gift]:{
  '¿Puedo solicitar una tarjeta regalo?':'Sí. Puedes consultar un vale para '+link(ritual,'K-Beauty Luxury Facial')+', los '+link(men+'#experiencias','rituales Men')+' o los '+link(facial+'#programas','programas faciales')+'. Confirma el tratamiento o importe y las condiciones antes de prepararla.'
 }
};
const assessText='Hola, me gustaría solicitar una valoración gratuita de mi piel para saber qué tratamiento facial me recomendáis.';
const packs=[
 ['Men Essential',72,'Diseño de cejas Premium y ritual facial K-Beauty.'],
 ['Men Signature',90,'Laminado de cejas masculino y ritual facial K-Beauty.'],
 ['Men Total',137,'Laminado de cejas, alisado de bigote y ritual facial K-Beauty.'],
 ['Men Diamond',177,'Laminado con tinte híbrido, ritual facial K-Beauty y Dermapen en sesión independiente, previa valoración de la piel.']
];
const packId=name=>name.toLowerCase().replaceAll(' ','-');
const zones=['dermapen-facial','dermapen-cuello','dermapen-escote','dermapen-3','dermapen-5'];
const journeys=['luxury-skin-journey','diamond-skin-journey'];

function contact(tag){
 const msg=decodeURIComponent(tag.match(/\?text=([^"]*)"/)[1]);
 let service='limpieza-facial', intent='valuation', text=msg;
 if(tag.includes('data-contact-intent=')){
   if(tag.includes('data-contact-intent="appointment"')){
     text=message;
   }else text=assessText;
   return tag.replace(/\?text=[^"]+"/,'?text='+encodeURIComponent(text)+'"');
 }
 if(msg.includes('Dermapen')){
   service='dermapen';
   if(msg.includes('Advanced Skin Ritual'))text='Hola, me gustaría solicitar una valoración para conocer qué tratamiento de Dermapen sería adecuado para mi piel.';
 }else if(msg.includes('Dermaplaning')){
   service='silk-skin-ritual';
   if(msg.includes('+15 €')){
     intent='appointment';
     text='Hola, me interesa la limpieza facial coreana con Dermaplaning de 65 €. ¿Podría solicitar una cita?';
   }
 }else if(msg.includes('rutina facial coreana')){
   service='skin-consulting';
   if(msg.includes('35 €'))intent='appointment';
 }else if(msg.includes('Skin Journey')){
   service=msg.includes('Diamond')?journeys[1]:journeys[0];
 }else if(msg.includes('regalar')){
   service='regalo-k-beauty';
   intent='gift';
 }
 return tag.replace('<a ','<a data-contact-intent="'+intent+'" data-service="'+service+'" ')
           .replace(/\?text=[^"]+"/,'?text='+encodeURIComponent(text)+'"');
}

// Mismos dos botones: la consulta de piel y la solicitud de cita son acciones distintas.
function bookingHero(url,h){
 const place=url===facial?'hero':url===area?'valles':'guia';
 const label='Reservar limpieza facial en Granollers por WhatsApp · K-Beauty Luxury Facial · 50 €';
 // Mantener precio, valoración y reserva a la vista al llegar desde un enlace externo.
 if(url===facial)h=h.replace('<p class="lead">','<p class="lead" id="reservar">');
 const button='<a class="btn btn--line" href="'+whatsapp+'" data-contact-intent="appointment" data-fixed-consultation="" data-service="kbeauty" data-cta-position="'+place+'-kbeauty" aria-label="'+label+'">Reservar limpieza</a>';
 return h.replace(/<a class="btn btn--line" [^>]+>Reservar valoración<\/a>/,button);
}
function copy(url,h){
 if(url===home){
   h=h.replace('id="skincare" href=', 'id="skincare" aria-label="Skincare · Descubrir la limpieza facial coreana vegana en Granollers" href=')
      .replace('<span class="label">Higiene facial</span><p><q>','<span class="label"><a href="'+facial.slice(home.length-1)+'" style="text-decoration:inherit">Higiene facial</a></span><p><q>');
 }
 if(url===home+'valentina.html')h=h.replace('<span>Belleza coreana y cuidado facial avanzado.</span>',
   '<span><a href="'+facial.slice(home.length-1)+'" style="text-decoration:inherit">Belleza coreana y cuidado facial avanzado.</a></span>');
 if(faq[url])h=h.replace(/<summary>([^<]+)<\/summary><p>(.*?)<\/p>/g,
   (all,q)=>faq[url][q]?'<summary>'+q+'</summary><p>'+faq[url][q]+'</p>':all);
 if(url===men){
   h=h.replace('id="opcion-men-facial"', 'id="opcion-men-facial" data-booking-message="Hola, me gustaría reservar el ritual K-Beauty Luxury Facial de Nohuska Men por 50 €. ¿Qué disponibilidad tenéis?" data-valuation-message="Hola, me gustaría recibir información sobre los rituales faciales para hombres de Nohuska MEN. ¿Qué tratamiento me recomendaríais? Me interesa una valoración gratuita de la piel."')
     .replace('granollers.html">K-Beauty Luxury Facial</a>', 'granollers.html#facial-hombre">K-Beauty Luxury Facial</a>');
   for(const [name] of packs){
     const id=packId(name);
     h=h.replace('<h3>'+name+'</h3>','<h3 id="'+id+'">'+name+'</h3>');
     h=h.replace(/<a [^>]+wa\.me[^>]+>/g,t=>decodeURIComponent(t).includes('experiencia '+name+' (')?
       t.replace('<a ','<a data-contact-intent="appointment" data-service="'+id+'" '):t);
   }
 }
 if(url===facial){
   h=h.replace(/<a (?![^>]*data-cta-position="faq-kbeauty")[^>]+wa\.me\/34624011715\?text=[^>]+>/g,contact)
      .replace('Un ritual de belleza inspirado en la cosmética coreana. Pureza, hidratación y bienestar en una experiencia sensorial que devuelve luminosidad a tu piel.',
        'Limpieza facial coreana vegana en Granollers. K-Beauty Luxury Facial: unos 60 minutos de calma con masaje facial, cervical y capilar por 50 €.')
      .replace('En Nohuska Beauty Lab, Granollers, la higiene facial vegana K-Beauty combina técnicas de limpieza, hidratación y cuidado personalizado para eliminar impurezas, mejorar la apariencia de la textura cutánea y recuperar la luminosidad natural del rostro.',
        'En Nohuska Beauty Lab, Valentina adapta la limpieza y la hidratación a tu piel con cosmética vegana de inspiración coreana. Tu ritual dura unos 60 minutos e incluye los tres masajes, sin suplemento. Destinamos el '+link(soul,'5 % de nuestros beneficios a la protección animal')+'.')
      .replace('fetchpriority="high" src="/assets/rediseno/img/skincare-kbeauty.jpg"','fetchpriority="high" width="525" height="664" src="/assets/rediseno/img/skincare-kbeauty.jpg"')
      .replace('<h3>Luxury Skin Journey</h3>','<h3 id="luxury-skin-journey">Luxury Skin Journey</h3>')
      .replace('<h3>Diamond Skin Journey</h3>','<h3 id="diamond-skin-journey">Diamond Skin Journey</h3>');
   const labels=['Dermapen facial','Dermapen · Face &amp; Neck','Dermapen · Rostro, cuello y escote','Bono Dermapen · 3 sesiones','Bono Dermapen · 5 sesiones','Valoración personalizada de la piel'];
   labels.forEach((name,i)=>{
     const id=zones[i]||'valoracion-piel';
     h=h.replace('<span class="name">'+name+'</span>','<span id="'+id+'" class="name">'+name+'</span>');
   });
 }
 if([facial,area,guide].includes(url))h=bookingHero(url,h);
 if(url===root+'guia-tratamientos-nohuska.html')h=h.replace('granollers.html">Rutina personalizada →','granollers.html#rutina">Rutina personalizada →').replace('granollers.html">Valoración de la piel →','granollers.html#valoracion-piel">Valoración de la piel →');
 if(url===root+'cejas-granollers.html'){
   const extra=' Si prefieres combinarlo con una '+link(forMen,'limpieza facial masculina')+', '+link(men+'#men-essential','Men Essential')+' cuesta 72 €.';
   h=h.replace('>diseño Premium</a> 25 €.','>diseño Premium</a> 25 €.'+extra)
      .replace('o diseño Premium 25 €.','o diseño Premium 25 €.'+extra.replace(/<[^>]+>/g,''));
 }
 return h;
}

function offer(id,name,price){
 return {'@type':'Offer','@id':id+'-oferta',name,price:price.toFixed(2),priceCurrency:'EUR',url:id,itemOffered:ref(id),seller:business};
}
function service(id,name,price,description){
 return {'@type':'Service','@id':id,url:id,name,description,provider:business,
   areaServed:[{'@type':'City',name:'Granollers'},{'@type':'AdministrativeArea',name:'Vallès Oriental'}],
   availableChannel:{'@type':'ServiceChannel',serviceUrl:id,serviceLocation:business},offers:offer(id,name,price)};
}
function catalogue(services){
 for(const s of services){
   const key=s.url.split('#')[1];
   const names={dermapen:'Microneedling facial',dermaplaning:'Neteja facial amb dermaplaning',rutina:'Assessorament de cosmètica coreana',programas:'Programes de cura facial'};
   s.alternateName=[...[].concat(s.alternateName||[]),ca(names[key])];
   const ids={dermapen:zones,programas:journeys}[key];
   for(const [index,o] of [].concat(s.offers).entries()){
     if(ids)o.url=facial+'#'+ids[index];
     Object.assign(o,{'@id':o.url+'-oferta',seller:business,itemOffered:ref(s.url)});
     if(key==='programas')o.description=index===0
       ?'K-Beauty, Dermaplaning y 1 Dermapen facial. Validez: 3 meses. Por separado 150 €; ahorro 15 €.'
       :'K-Beauty, Dermaplaning, 3 Dermapen facial y rutina coreana personalizada. Validez: 6 meses. Por separado 355 €; ahorro 58 €.';
   }
   if(key==='dermaplaning')s.offers.description='Ritual completo: K-Beauty Luxury Facial (50 €) más Dermaplaning (+15 €). El complemento no se reserva por separado.';
 }
}

const updatedPages=new Set([facial,area,guide].map(url=>url.slice(home.length)));
function enrich(url,nodes,web){
 if([facial,area,guide].includes(url)){
   web.dateModified=updated;
   if(url===facial||url===area){
      // La sede y el empleador de Valentina son la misma empresa de la portada.
      const place=nodes.find(x=>x['@id']===url+'#service').availableChannel.serviceLocation;
      Object.assign(place,{
         '@id':business['@id'],'@type':['BeautySalon','LocalBusiness'],telephone:'+34624011715',url:home,
         priceRange:'€€',image:home+'assets/espacio-nohuska-beauty-lab.webp'
      });
   }
   if(url===guide){
      const article=nodes.find(x=>x['@type']==='Article');
      if(article)article.dateModified=updated;
   }
 }
 const qs=nodes.find(x=>x['@type']==='FAQPage');
 if(qs&&faq[url])for(const q of qs.mainEntity){
   const html=faq[url][q.name];
   if(html)q.acceptedAnswer.text=html.replace(/<[^>]+>/g,'');
 }
 if(url===home){
   const card=nodes.find(x=>x.hasOfferCatalog)?.hasOfferCatalog.itemListElement.find(c=>c.url===facial);
   if(card){
     card.name='K-Beauty Luxury Facial · Higiene facial vegana';
     card.itemListElement=[ref(facial+'#service-oferta'),ref(facial+'#dermaplaning-oferta')];
     web.mentions=[].concat(web.mentions||[],ref(facial+'#service'),ref(forMen));
   }
 }else if(url===men){
   const skin=service(forMen,'Limpieza facial masculina en Granollers · K-Beauty Luxury Facial',50,
     'Higiene facial coreana para hombre, unos 60 minutos. Limpieza, exfoliación, extracción adaptada si procede, mascarilla y masaje facial, capilar y cervical.');
   skin.alternateName=[ca('Neteja facial per a homes'),ca('Higiene facial masculina')];
   skin.isRelatedTo=[ref(facial+'#service'),ref(men+'#diseno-premium')];
   const options=packs.map(([name,price,description])=>service(men+'#'+packId(name),name,price,description));
   skin.isRelatedTo.push(...options.map(x=>ref(x.url)));
   const list=web.mainEntity.itemListElement;
   Object.assign(list.find(x=>x.url===facial+'#facial-hombre'),{url:forMen,name:skin.name,item:ref(forMen)});
   list.push({'@type':'ListItem',position:list.length+1,url:men+'#experiencias',name:'Experiencias exclusivas · Nohuska Men',
     item:{'@type':'OfferCatalog','@id':men+'#experiencias',name:'Experiencias exclusivas · Nohuska Men',itemListElement:options.map(s=>ref(s.offers['@id']))}});
   if(web.mainEntity.numberOfItems)web.mainEntity.numberOfItems=list.length;
   nodes.push(skin,...options);
   web.relatedLink=[...new Set([].concat(web.relatedLink||[],facial+'#facial-hombre',ritual))];
 }else if(url===facial){
   const k=nodes.find(x=>x['@id']===facial+'#service');
   k.name='Limpieza facial en Granollers · K-Beauty Luxury Facial';
   k.alternateName.push('K-Beauty Luxury Facial',ca('Neteja facial coreana'),ca('Higiene facial vegana'),ca('Neteja de cutis amb massatge'));
   k.description=description+' '+purpose;
   k.serviceType=['Limpieza facial coreana vegana','Higiene facial profunda','Limpieza de cutis con masaje'];
   k.image=ref(web.primaryImageOfPage['@id']);
   k.hasOfferCatalog={'@type':'OfferCatalog','@id':facial+'#catalogo',url:facial,name:'K-Beauty Luxury Facial · Higiene facial vegana',
     itemListElement:[ref(facial+'#service-oferta'),ref(facial+'#dermaplaning-oferta')]};
   // WhatsApp abre una conversación, no una confirmación ni una promesa de disponibilidad.
   k.potentialAction={'@type':'CommunicateAction',name:'Solicitar cita de limpieza facial en Granollers por WhatsApp',target:whatsapp,recipient:business};
   Object.assign(k.offers,{'@id':facial+'#service-oferta',name:'K-Beauty Luxury Facial',url:appointment,description:'50 € por unos 60 minutos. Incluye masaje facial, cervical y capilar sin suplemento.',itemOffered:ref(k['@id']),seller:business});
   k.availableChannel.serviceUrl=appointment;
   k.availableChannel.servicePhone={'@type':'ContactPoint',telephone:'+34624011715',contactType:'Citas'};
   k.isRelatedTo=[ref(forMen),ref(assessment),...['dermapen','dermaplaning','rutina','programas'].map(id=>ref(facial+'#'+id))];
   nodes.push(service(assessment,'Valoración personalizada de la piel',0,'Valoración estética gratuita y sin compromiso. No incluye la rutina coreana personalizada de 35 €.'));
   web.relatedLink=[appointment,guide,area,forMen,men+'#experiencias',soul,home+'#opiniones'];
 }else if(url===area){
   const serviceArea=nodes.find(x=>x['@id']===area+'#service');
   serviceArea.description=description+' Atención con cita previa en Granollers para el Vallès Oriental.';
   Object.assign(serviceArea.offers,{'@id':facial+'#service-oferta',url:appointment,itemOffered:ref(facial+'#service'),seller:business});
   web.relatedLink=[facial,appointment,studio,soul,forMen];
 }else if(url===guide){
   web.relatedLink=[...new Set([].concat(web.relatedLink||[],facial,appointment,area,forMen))];
 }else if(faq[url]){
   web.relatedLink=[...new Set([].concat(web.relatedLink||[],facial,url===gift?men+'#experiencias':forMen))];
 }
}
module.exports={copy,catalogue,enrich,updated,updatedPages};
