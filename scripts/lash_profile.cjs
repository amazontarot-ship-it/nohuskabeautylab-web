'use strict';
// Fuente para las fichas estáticas. Una respuesta para HTML y FAQPage, sin depender de JS en la visita.
const base='https://nohuska.com/', root=base+'tratamientos/';
const lift=root+'lifting-pestanas-granollers.html',gaze=root+'nohuska-korean-gaze-granollers.html';
const lashes=root+'pestanas-granollers.html',dye=lashes+'#tinte-pestanas';
const local=root+'pestanas-valles-oriental.html',bcn=root+'pestanas-barcelona.html';
const result=base+'resultados.html#resultado-5',photo=base+'assets/rediseno/img/lifting-coreano-resultado-nohuska-20261103.png';
const ext=root+'extensiones-pestanas-granollers.html',compare=base+'guias/lifting-o-extensiones-pestanas.html';
const lashResult=base+'resultados.html#resultado-6',reviews=base+'#opiniones';
const classic=ext+'#pelo-a-pelo',volume=ext+'#volumen',click=ext+'#click-lash',refill=ext+'#relleno';
const ref=id=>({'@id':id}),ca=name=>({'@language':'ca','@value':name});
const link=(url,copy)=>'<a href="'+url.slice(base.length-1)+'">'+copy+'</a>';
const updated='2026-12-15';
const poster=base+'assets/rediseno/img/pestanas-lifting-poster.jpg';
const opinion='https://share.google/avmiWneWwmrhqdJWC';
const maps='https://www.google.com/maps/place/Nohuska+Beauty+Lab/@41.6034399,2.2902363,17z/data=!3m1!4b1!4m6!3m5!1s0x12a4c77ebd55dc5b:0x75c96dffffd853b8!8m2!3d41.6034399!4d2.2902363!16s%2Fg%2F11zyp2xncd';
const modes=[
 {id:'lifting-sin-tinte',name:'Lifting coreano sin tinte',price:'45 €'},
 {id:'lifting-con-tinte',name:'Lifting coreano con tinte vegano',price:'55 €'}
];
function appointment({id,name,price}){
 const attrs=require('./rate_contacts.cjs').contact('pestanas',id,name,price,'faq');
 return '<a '+attrs+' target="_blank" rel="noopener noreferrer">'+name+' · '+price+'</a>';
}
const packQuestion='¿Qué es Nohuska Korean Gaze?';
const timeQuestion='¿Cuánto tiempo reservo y cuánto cuesta?';
const newQuestion='¿Puedo elegir solo el tinte de pestañas?';
const answers={
 [lift]:{
  '¿Qué incluye el lifting coreano de pestañas en Nohuska?':'Valentina estudia la longitud, la dirección y el estado de tus pestañas antes de elegir la curva contigo. Las hidratamos durante todo el tratamiento, con o sin tinte. En Nohuska, Lash Lift y lifting de pestañas se refieren al mismo protocolo coreano. Puedes ver un '+link(result,'resultado real de lifting con tinte')+' y leer la <a href="'+opinion+'">reseña de Alba Castelló sobre su lifting con tinte en Google</a>.',
  '¿Qué diferencia hay entre lifting y extensiones de pestañas?':'Si tus pestañas son rectas o crecen hacia abajo y quieres abrir la mirada sin añadir fibras, el lifting realza su curva natural. Con pestañas cortas o finas, valoramos qué elevación es posible sin forzar el rizo. Si buscas más longitud o volumen, compara el '+link(base+'guias/lifting-o-extensiones-pestanas.html','lifting y las extensiones')+'.',
  '¿Qué desventajas tiene el lifting de pestañas?':'No añade longitud ni densidad. La hidratación forma parte del protocolo, pero no evita todos los riesgos. Si notas las pestañas debilitadas, llevas extensiones o acabas de hacerte otro lifting, cuéntanoslo antes de reservar. Valoramos tu pestaña natural y, si conviene, aplazamos la cita.',
  [packQuestion]:'Es el '+link(gaze,'tratamiento de mirada de Nohuska')+': Natural Brow™ para las cejas y lifting coreano con tinte vegano para las pestañas. El pack cuesta 85 € (110 € por separado) y la cita dura unos 90 minutos.',
  '¿Cuánto cuesta el lifting de pestañas con tinte?':'En Nohuska Beauty Lab, Granollers, el lifting coreano sin tinte cuesta 45 €. El lifting coreano con tinte vegano cuesta 55 € en total. Ambas citas duran aproximadamente 1 hora e incluyen hidratación. Pide cita por WhatsApp: '+appointment(modes[0])+' o '+appointment(modes[1])+'. Si solo buscas color, el '+link(dye,'tinte de pestañas sin lifting')+' cuesta 10 €.',
  '¿Dónde se realiza el lifting de pestañas?':rating=>'En Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers, con cita previa. Si vienes del '+link(local,'Vallès Oriental')+' o de '+link(bcn,'Barcelona')+', pide tu valoración gratuita antes de desplazarte. Nohuska Beauty Lab tiene una valoración de '+rating.score+'/5 en Google, con <a href="'+maps+'">'+rating.count+' reseñas del estudio</a> a 15 de diciembre de 2026.'
 },
 [lashes]:{
  '¿El volumen de las extensiones tiene un coste adicional?':'No. La primera puesta de '+link(ext,'extensiones de pestañas en Granollers')+' cuesta 55 € y dura unos 90 minutos, tanto '+link(classic,'pelo a pelo')+' como en '+link(volume,'volumen')+'. Puedes elegir Fox Eye, Cat Eye, Anime o Medusa sin suplemento por efecto. '+link(ext+'#reservar','Reservar extensiones directamente con Nohuska')+'.',
  '¿Cuánto duran las extensiones de pestañas?':'Si buscas un resultado de unas dos semanas, '+link(click,'Click Lash')+' cuesta 35 € y se coloca en unos 30 minutos. Para mantener las extensiones pelo a pelo o de volumen, solemos recomendar un '+link(refill,'relleno de 35 €')+' cada 2–3 semanas, según tu pestaña y los cuidados.',
  '¿Puedo elegir el efecto de mis extensiones?':'Sí. Valentina adapta la longitud, el peso y la curvatura a tu pestaña natural. Antes de reservar puedes ver un '+link(lashResult,'trabajo de extensiones')+' y leer las '+link(reviews,'opiniones sobre el estudio')+'.',
  '¿Lifting coreano o extensiones de pestañas?':'El '+link(lift,'lifting coreano de pestañas')+' eleva tu pestaña sin añadir fibras. Si ya te gusta la curva y solo buscas color, elige entre varios tonos de '+link(dye,'tinte de pestañas')+' (10 €). Para añadir longitud o volumen, valora las extensiones.',
  '¿Qué diferencia hay entre el lifting coreano y el tradicional?':'La palabra lifting describe la curvatura. En Nohuska solo trabajamos el protocolo coreano: elegimos el molde según tu pestaña y la hidratamos durante todo el tratamiento, con o sin tinte.',
  '¿Cuánto dura el lifting coreano de pestañas?':'La cita dura aproximadamente 1 hora, '+link(lift+'#lifting-sin-tinte','sin tinte (45 €)')+' o '+link(lift+'#lifting-con-tinte','con tinte vegano (55 €)')+'. La curva suele durar 5–6 semanas, según el ciclo de tus pestañas y los cuidados. Si también quieres definir tus cejas, '+link(gaze,'Korean Gaze™')+' incluye Natural Brow™ y lifting con tinte (85 €, unos 90 minutos).'
 },
 [local]:{
  '¿Realizáis Click Lash y extensiones pelo a pelo?':'Sí, en nuestro estudio de Granollers. '+link(click,'Click Lash')+': 35 €, unos 30 minutos y un resultado orientativo de dos semanas. Primera puesta '+link(classic,'pelo a pelo')+' o de '+link(volume,'volumen')+': 55 € y unos 90 minutos. Relleno: 35 €. <span lang="ca">'+link(ext+'#reservar','Demana cita per a extensions de pestanyes a Granollers')+'.</span>',
  '¿El lifting coreano incluye tinte?':'El '+link(lift+'#lifting-sin-tinte','lifting coreano sin tinte')+' cuesta 45 € y '+link(lift+'#lifting-con-tinte','con tinte vegano')+', 55 €. Ambas citas duran aproximadamente 1 hora en Granollers e incluyen hidratación y curvatura personalizada. Hay varios tonos de tinte.',
  '¿Qué incluye Korean Gaze™?':'Natural Brow™, lifting coreano y tinte vegano de pestañas en una cita de unos 90 minutos por 85 €.'
 },
 [bcn]:{
  [timeQuestion]:'Reserva aproximadamente 1 hora para el lifting coreano en Granollers: '+link(lift+'#lifting-sin-tinte','45 € sin tinte')+' o '+link(lift+'#lifting-con-tinte','55 € con tinte vegano')+'. '+link(click,'Click Lash')+': unos 30 minutos (35 €). Primera puesta '+link(classic,'pelo a pelo')+' o '+link(volume,'volumen')+': unos 90 minutos (55 €).',
  [newQuestion]:'Sí. El '+link(dye,'tinte de pestañas')+' cuesta 10 € y da color sin cambiar la curva. Puedes elegir entre varios tonos. Si buscas cejas y pestañas en una sola visita, '+link(gaze,'Korean Gaze™')+' combina Natural Brow™ y lifting con tinte por 85 € en unos 90 minutos.'
 },
 [gaze]:{
  '¿Qué incluye el protocolo?':'Korean Gaze™ es el tratamiento firma de Nohuska para cejas y pestañas. Valentina combina Natural Brow™ (diseño, laminado y tinte de cejas) con lifting coreano e hidratación durante el tratamiento. El tinte vegano de pestañas está incluido y se elige entre varios tonos.'
 },
 [compare]:{
  '¿Realizáis Click Lash y extensiones actualmente?':'Sí, en Granollers. Si solo tienes media hora, '+link(click,'Click Lash')+' cuesta 35 € y suele durar unas dos semanas. Para una primera puesta '+link(classic,'pelo a pelo')+' o de '+link(volume,'volumen')+', reserva unos 90 minutos. Cuesta 55 € en ambos casos. '+link(ext+'#reservar','Pide cita directamente en Nohuska')+'.'
 },
 [ext]:{
  '¿Realizáis Click Lash en Granollers?':'Sí. En Nohuska Beauty Lab, Click Lash cuesta 35 € y la cita dura unos 30 minutos. Es una opción para una ocasión especial o si quieres probar un cambio de mirada durante unas dos semanas.',
  '¿Qué diferencia hay entre Click Lash y pelo a pelo?':'Si buscas realzar la mirada en media hora, '+link(click,'Click Lash')+' es una alternativa a la primera puesta '+link(classic,'pelo a pelo')+' o de '+link(volume,'volumen')+'. Para cuidar tu pestaña natural, Valentina valora qué peso admite y adapta la longitud y la curvatura a tu mirada.',
  '¿Cuánto cuestan las extensiones y cuánto dura la cita?':'La primera puesta en Nohuska cuesta 55 € y dura unos 90 minutos, tanto en pelo a pelo como en volumen. Fox Eye, Cat Eye, Anime y Medusa tienen el mismo precio. Click Lash: 35 € y unos 30 minutos. '+link(refill,'Relleno')+': 35 €. Retirada: 15 €.',
  '¿Cuánto dura Click Lash?':'El resultado de Click Lash suele durar unas dos semanas, según los cuidados y el ciclo de tu pestaña. Es un plazo similar al que puede pasar hasta el primer relleno de las extensiones convencionales (2–3 semanas).',
  '¿Puedo elegir un efecto natural?':'Sí. Si quieres que se note la mirada y no la extensión, podemos seguir la dirección de tus pestañas con fibras individuales. Para dar más densidad usamos abanicos finos. Mira un '+link(lashResult,'resultado de extensiones en Nohuska')+' antes de elegir.',
  '¿Puedo venir si ya llevo extensiones?':'Sí. Cuéntanos cuándo te las pusiste y cómo las notas. Antes de reservar, valoramos si conviene un relleno (35 €), una retirada (15 €) o una primera puesta (55 €).',
  '¿Cada cuánto se mantienen las extensiones pelo a pelo?':'Para mantener el diseño solemos valorar un relleno a las 2–3 semanas. Depende de cómo se renueve tu pestaña y de las extensiones que conserves. El relleno cuesta 35 €.',
  '¿Dónde se realiza?':rating=>'En Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers. Si vienes del '+link(local,'Vallès Oriental')+', puedes pedir una valoración gratuita antes de desplazarte. El estudio cuenta con '+link(reviews,rating.count+' reseñas en Google')+' y una valoración de '+rating.score+'/5 ('+rating.checked+').',
  '¿También ofrecéis lifting?':'Sí. Si prefieres no añadir fibras, consulta el '+link(lift,'lifting coreano con o sin tinte')+'.'
 }
};
const contact={
 [compare]:{
  valuation:'Hola Nohuska, quiero una valoración gratuita para elegir entre lifting coreano, Click Lash y extensiones de pestañas en Granollers.'
 },
 [lashes]:{
  appointment:'Hola Nohuska, quiero solicitar cita para mis pestañas en Granollers. ¿Podéis orientarme entre tinte, lifting coreano y extensiones?',
  valuation:'Hola Nohuska, me gustaría una valoración gratuita para elegir el tratamiento de pestañas más adecuado para mí.'
 },
 [gaze]:{
  appointment:'Hola, me gustaría reservar una cita para Korean Gaze™: Natural Brow™ y lifting coreano de pestañas con tinte vegano, 85 €. ¿Qué disponibilidad tenéis?',
  valuation:'Hola, me interesa Korean Gaze™ (Natural Brow™ y lifting coreano con tinte) y me gustaría una valoración gratuita de mis cejas y pestañas. ¿Podríais asesorarme?'
 }
};

function answer(url,q,rating){
 const text=answers[url][q];
 return typeof text==='function'?text(rating):text;
}
function copy(url,h,rating){
 if(url===base+'resultados.html'||url===lashes){
   const caption='Lifting coreano con tinte';
   h=h.replace('<strong>'+caption+'</strong>','<strong><a href="'+lift.slice(base.length-1)+'#lifting-con-tinte" style="text-decoration:inherit">'+caption+'</a></strong>');
 }
 if(url===lashes)h=h.replace('<span class="label">Lifting coreano</span>','<span class="label"><a href="'+lift.slice(base.length-1)+'" style="text-decoration:inherit">Lifting coreano</a></span>');
 if(!answers[url])return h;
 // Barcelona traía dos veces la misma pregunta: mantener el segundo acordeón para el tinte solo.
 if(url===bcn){
   const heading='<summary>'+timeQuestion+'</summary>';
   if(h.indexOf(heading)!==h.lastIndexOf(heading)){
     const i=h.lastIndexOf(heading);
     h=h.slice(0,i)+h.slice(i).replace(timeQuestion,newQuestion);
   }
 }
 h=h.replace(/<summary>([^<]+)<\/summary><p>(.*?)<\/p>/g,(all,q)=>answers[url][q]?'<summary>'+q+'</summary><p>'+answer(url,q,rating)+'</p>':all);
 if(url===local)h=h.replace('Sin tinte: 45 € · unos 45 minutos','Sin tinte: 45 € · aprox. 1 hora')
    .replace('pestanas-granollers.html">Tinte de pestañas','pestanas-granollers.html#tinte-pestanas">Tinte de pestañas');
 if(url===gaze)h=h.replace('lifting-pestanas-granollers.html">lifting de pestañas con tinte por separado','lifting-pestanas-granollers.html#lifting-con-tinte">lifting de pestañas con tinte por separado')
    .replace('data-cta-position="cierre-korean-gaze-solicitud"','data-contact-intent="appointment" data-cta-position="cierre-korean-gaze-solicitud"')
    .replace('data-cta-position="cierre-korean-gaze"','data-contact-intent="valuation" data-cta-position="cierre-korean-gaze"');
 if(url===lashes)h=h.replace('<span class="legacy-anchor" id="tinte-pestanas"></span>','')
    .replace('<div class="reveal"><h3>Pestaña natural','<div class="reveal" id="tinte-pestanas"><h3>Pestaña natural')
    .replace('Solo color, sin lifting','Varios tonos, sin lifting')
    .replace('Cada piel evoluciona distinto y el pigmento se suaviza al curar: en la valoración te explicamos qué resultado es realista para ti.',
      'En la valoración estudiamos la longitud y la dirección de tus pestañas para elegir contigo una curva y un acabado naturales.');
 if(url===lashes||url===lift)h=h.replace('Con el tinte vegano se ven más oscuras y definidas, sin máscara.','Elige entre varios tonos de tinte vegano para definir tu mirada.');
 if(contact[url])h=h.replace(/<a [^>]+data-contact-intent="(appointment|valuation)"[^>]+href="https:\/\/wa\.me\/34624011715\?text=[^"]+"/g,
    (tag,intent)=>contact[url][intent]?tag.replace(/\?text=[^"]+/, '?text='+encodeURIComponent(contact[url][intent])):tag);
 return h;
}

function enrich(url,nodes,web,rating){
 if(!answers[url]&&url!==base&&url!==base+'resultados.html')return;
 const main=nodes.find(x=>x['@type']==='Service'),faq=nodes.find(x=>x['@type']==='FAQPage');
 if(faq&&answers[url]){
   if(url===bcn&&!faq.mainEntity.some(q=>q.name===newQuestion))faq.mainEntity.push({'@type':'Question',name:newQuestion,acceptedAnswer:{'@type':'Answer'}});
   for(const q of faq.mainEntity){
     const markup=answer(url,q.name,rating);
     if(markup)q.acceptedAnswer.text=markup.replace(/<[^>]+>/g,'');
   }
 }
 const extensionRefs=[classic,volume,click,ext+'#servicio-relleno'].map(ref);
 const liftRef=ref(lift+'#service'),gazeRef=ref(gaze+'#service'),dyeRef=ref(dye);
 const withTint=lift+'#lifting-con-tinte',without=lift+'#lifting-sin-tinte';
 const img={'@type':'ImageObject','@id':photo,contentUrl:photo,url:photo,caption:'Lifting coreano con tinte en Nohuska Beauty Lab, Granollers',creator:ref(base+'#business'),about:liftRef};
 if(url===base){
   for(const c of nodes.find(x=>x.hasOfferCatalog).hasOfferCatalog.itemListElement){
     if(c.url===ext)c.itemListElement=[ext+'#primera-puesta',click+'-oferta',refill+'-oferta',ext+'#retirada-oferta'].map(ref);
     if(c.url===lift)c.itemListElement=[without,withTint].map(id=>ref(id+'-oferta'));
     if(c.url===gaze)c.itemListElement=[ref(gaze+'#service-oferta')];
   }
   web.mentions.push(liftRef,gazeRef,...extensionRefs);
 }else if(url===base+'resultados.html'){
   const item=nodes.find(x=>x['@type']==='ItemList').itemListElement.find(c=>c.url===result);
   Object.assign(item.item,img,{url:result});
   const work=nodes.find(x=>x['@type']==='ItemList').itemListElement.find(c=>c.url===lashResult).item;
   Object.assign(work,{'@id':work.contentUrl,url:lashResult,creator:ref(base+'#business'),about:ref(volume)});
   web.relatedLink.push(withTint,ext);
 }else if(url===lift){
   web.dateModified=updated;
   web.primaryImageOfPage={'@type':'ImageObject','@id':poster,contentUrl:poster,url:poster,
     caption:'Antes y después del lifting de pestañas en Nohuska Beauty Lab, Granollers',creator:main.provider,about:liftRef};
   web.relatedLink=[without,withTint,result,gaze,dye,local,bcn];
   main.alternateName.push(ca('Lífting de pestanyes'),ca('Lifting coreà de pestanyes amb tint'));
   main.description='En Nohuska Beauty Lab, Granollers, el lifting coreano sin tinte cuesta 45 €. El lifting coreano con tinte vegano cuesta 55 € en total. En ambos casos Valentina personaliza la curvatura e hidrata tu pestaña natural. La cita dura aproximadamente 1 hora.';
   main.availableChannel.serviceUrl=lift;
   main.image=ref(poster);
   main.isRelatedTo=[gazeRef,dyeRef];
   main.hasOfferCatalog={'@type':'OfferCatalog','@id':lift+'#catalogo',name:'Lifting coreano de pestañas con o sin tinte',url:lift,
     itemListElement:modes.map(m=>ref(lift+'#'+m.id+'-oferta'))};
   for(const o of main.offers){
     const mode=modes.find(m=>o.url===lift+'#'+m.id);
     if(!mode||o.name!==mode.name||Number(o.price)+' €'!==mode.price)throw Error('Modalidad de lifting incoherente: '+o.url);
     o['@id']=o.url+'-oferta';
     o.itemOffered={'@type':'Service','@id':o.url,url:o.url,name:o.name,provider:main.provider,areaServed:main.areaServed,
       description:o.name+' en Granollers: '+mode.price+'. Curvatura personalizada e hidratación. Cita de aproximadamente 1 hora.',
       availableChannel:{'@type':'ServiceChannel',serviceLocation:main.provider,serviceUrl:o.url}};
     if(o.url===withTint)o.itemOffered.subjectOf={...img,url:result};
   }
 }else if(url===gaze){
   web.relatedLink=[withTint,root+'nohuska-natural-brow-granollers.html'];
   main.alternateName.push(ca('Lifting coreà i laminat de celles'));
   main.description='Korean Gaze™ es el tratamiento firma de Nohuska en Granollers. En unos 90 minutos combina Natural Brow™ para las cejas y lifting coreano de pestañas con hidratación y tinte vegano. Pack: 85 €; por separado: 110 €.';
   main.availableChannel.serviceUrl=gaze;
   main.isRelatedTo=[main.isRelatedTo,liftRef];
   Object.assign(main.offers,{'@id':gaze+'#service-oferta',itemOffered:gazeRef});
 }else if(url===ext){
   const business=ref(base+'#business');
   web.dateModified='2026-12-14';
   web.relatedLink=[lashes,lift,compare,local,lashResult,reviews];
   Object.assign(web.primaryImageOfPage,{about:ref(volume),creator:business,url:lashResult});
   const byUrl=url=>nodes.find(n=>n.url===url);
   const hair=byUrl(classic),fan=byUrl(volume),express=byUrl(click),fill=byUrl(refill);
   hair.alternateName=[ca('Extensions de pestanyes pèl a pèl'),'Extensiones de pestañas clásicas'];
   hair.description='Primera puesta pelo a pelo en Granollers: diseño personalizado de longitud y curvatura sobre la pestaña natural. Unos 90 minutos, 55 €.';
   fan.alternateName=[ca('Extensions de pestanyes de volum')];
   fan.image=web.primaryImageOfPage.contentUrl;
   express.serviceType='Extensiones de pestañas Click Lash';
   express.description='Click Lash en Granollers: 35 € y unos 30 minutos de colocación. Resultado orientativo de dos semanas, según la renovación de la pestaña y los cuidados.';
   fill.description='Mantenimiento de extensiones pelo a pelo o de volumen. Relleno orientativo cada 2–3 semanas, según valoración.';
   const removal={'@type':'Service','@id':ext+'#servicio-retirada',name:'Retirada de extensiones',provider:business,url:ext,
     offers:{'@type':'Offer','@id':ext+'#retirada-oferta',name:'Retirada de extensiones',url:ext,price:'15.00',priceCurrency:'EUR',seller:business,itemOffered:ref(ext+'#servicio-retirada')}};
   nodes.push(removal);
   for(const service of [hair,fan,express,fill,removal]){
     service.availableChannel={'@type':'ServiceChannel',serviceUrl:service.url,serviceLocation:business};
     service.areaServed=[{'@type':'City',name:'Granollers'},{'@type':'AdministrativeArea',name:'Vallès Oriental'}];
   }
   Object.assign(hair.offers,{seller:business,itemOffered:[ref(classic),ref(volume)]});
   for(const service of [express,fill]){
     Object.assign(service.offers,{'@id':service.url+'-oferta',url:service.url,seller:business,itemOffered:ref(service['@id'])});
   }
   hair.isRelatedTo=fan.isRelatedTo=ref(fill['@id']);
 }else if(url===lashes){
   web.dateModified=updated;
   const tint=nodes.find(x=>x['@id']===dye);
   tint.description='Tinte de pestañas en varios tonos en Granollers, sin lifting ni extensiones. Solo da color, no cambia la curvatura.';
   tint.alternateName=[ca('Tint de pestanyes')];
   tint.areaServed=main.areaServed;
   tint.availableChannel={'@type':'ServiceChannel',serviceUrl:dye,serviceLocation:ref(base+'#business')};
   tint.isRelatedTo=liftRef;
   Object.assign(tint.offers,{'@id':dye+'-oferta',itemOffered:dyeRef,seller:ref(base+'#business')});
   web.relatedLink=[lift,without,withTint,gaze,ext,click,classic,volume,refill,lashResult,reviews];
   main.isRelatedTo=[liftRef,dyeRef,gazeRef,...extensionRefs];
 }else if(url===local||url===bcn||url===compare){
   web.relatedLink=[...new Set([...(web.relatedLink||[]),lift,gaze,dye,ext,click,classic,volume])];
   web.mentions=[liftRef,gazeRef,dyeRef,...extensionRefs];
 }else{
   web.relatedLink=[...new Set([].concat(web.relatedLink||[],lift))];
 }
}
module.exports={copy,enrich,updated,updatedPages:new Set([lift,lashes,local,bcn,compare].map(url=>url.slice(base.length)))};
