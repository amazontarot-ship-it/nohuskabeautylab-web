'use strict';
// Fuente para las fichas estáticas. Una respuesta para HTML y FAQPage, sin depender de JS en la visita.
const base='https://nohuska.com/', root=base+'tratamientos/';
const lift=root+'lifting-pestanas-granollers.html',gaze=root+'nohuska-korean-gaze-granollers.html';
const lashes=root+'pestanas-granollers.html',dye=lashes+'#tinte-pestanas';
const local=root+'pestanas-valles-oriental.html',bcn=root+'pestanas-barcelona.html';
const result=base+'resultados.html#resultado-5',photo=base+'assets/rediseno/img/lifting-coreano-resultado-nohuska-20261103.png';
const ref=id=>({'@id':id}),ca=name=>({'@language':'ca','@value':name});
const link=(url,copy)=>'<a href="'+url.slice(base.length-1)+'">'+copy+'</a>';
const packQuestion='¿Qué es Nohuska Korean Gaze?';
const timeQuestion='¿Cuánto tiempo reservo y cuánto cuesta?';
const newQuestion='¿Puedo elegir solo el tinte de pestañas?';
const answers={
 [lift]:{
  '¿Qué incluye el lifting coreano de pestañas en Nohuska?':'Valentina estudia la longitud, la dirección y el estado de tus pestañas antes de elegir la curva contigo. Las hidratamos durante todo el tratamiento, con o sin tinte. En Nohuska, Lash Lift y lifting de pestañas se refieren al mismo protocolo coreano.',
  '¿Qué diferencia hay entre lifting y extensiones de pestañas?':'Si tus pestañas son rectas o crecen hacia abajo y quieres abrir la mirada sin añadir fibras, el lifting realza su curva natural. Con pestañas cortas o finas, valoramos qué elevación es posible sin forzar el rizo. Si buscas más longitud o volumen, compara el '+link(base+'guias/lifting-o-extensiones-pestanas.html','lifting y las extensiones')+'.',
  '¿Qué desventajas tiene el lifting de pestañas?':'No añade longitud ni densidad. La hidratación forma parte del protocolo, pero no evita todos los riesgos. Si notas las pestañas debilitadas, llevas extensiones o acabas de hacerte otro lifting, cuéntanoslo antes de reservar. Valoramos tu pestaña natural y, si conviene, aplazamos la cita.',
  [packQuestion]:'Es el '+link(gaze,'tratamiento de mirada de Nohuska')+': Natural Brow™ para las cejas y lifting coreano con tinte vegano para las pestañas. El pack cuesta 85 € (110 € por separado) y la cita dura unos 90 minutos.',
  '¿Cuánto cuesta el lifting de pestañas con tinte?':'En Granollers, el lifting coreano con tinte vegano cuesta 55 € y sin tinte, 45 €. Si tus puntas son claras, puedes elegir entre varios tonos para definirlas. Si solo buscas color, el '+link(dye,'tinte de pestañas sin lifting')+' cuesta 10 €.',
  '¿Dónde se realiza el lifting de pestañas?':'En Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers, con cita previa. Si vienes del '+link(local,'Vallès Oriental')+' o de '+link(bcn,'Barcelona')+', pide tu valoración gratuita antes de desplazarte.'
 },
 [lashes]:{
  '¿Lifting coreano o extensiones de pestañas?':'El '+link(lift,'lifting coreano de pestañas')+' eleva tu pestaña sin añadir fibras. Si ya te gusta la curva y solo buscas color, elige entre varios tonos de '+link(dye,'tinte de pestañas')+' (10 €). Para añadir longitud o volumen, valora las extensiones.',
  '¿Qué diferencia hay entre el lifting coreano y el tradicional?':'La palabra lifting describe la curvatura. En Nohuska solo trabajamos el protocolo coreano: elegimos el molde según tu pestaña y la hidratamos durante todo el tratamiento, con o sin tinte.',
  '¿Cuánto dura el lifting coreano de pestañas?':'La cita dura aproximadamente 1 hora, '+link(lift+'#lifting-sin-tinte','sin tinte (45 €)')+' o '+link(lift+'#lifting-con-tinte','con tinte vegano (55 €)')+'. La curva suele durar 5–6 semanas, según el ciclo de tus pestañas y los cuidados. Si también quieres definir tus cejas, '+link(gaze,'Korean Gaze™')+' incluye Natural Brow™ y lifting con tinte (85 €, unos 90 minutos).'
 },
 [local]:{
  '¿El lifting coreano incluye tinte?':'El '+link(lift+'#lifting-sin-tinte','lifting coreano sin tinte')+' cuesta 45 € y '+link(lift+'#lifting-con-tinte','con tinte vegano')+', 55 €. Ambas citas duran aproximadamente 1 hora en Granollers e incluyen hidratación y curvatura personalizada. Hay varios tonos de tinte.',
  '¿Qué incluye Korean Gaze™?':'Natural Brow™, lifting coreano y tinte vegano de pestañas en una cita de unos 90 minutos por 85 €.'
 },
 [bcn]:{
  [timeQuestion]:'Reserva aproximadamente 1 hora para el lifting coreano en Granollers: '+link(lift+'#lifting-sin-tinte','45 € sin tinte')+' o '+link(lift+'#lifting-con-tinte','55 € con tinte vegano')+'. Click Lash: unos 30 minutos (35 €). Primera puesta pelo a pelo o volumen: unos 90 minutos (55 €).',
  [newQuestion]:'Sí. El '+link(dye,'tinte de pestañas')+' cuesta 10 € y da color sin cambiar la curva. Puedes elegir entre varios tonos. Si buscas cejas y pestañas en una sola visita, '+link(gaze,'Korean Gaze™')+' combina Natural Brow™ y lifting con tinte por 85 € en unos 90 minutos.'
 },
 [gaze]:{
  '¿Qué incluye el protocolo?':'Korean Gaze™ es el tratamiento firma de Nohuska para cejas y pestañas. Valentina combina Natural Brow™ (diseño, laminado y tinte de cejas) con lifting coreano e hidratación durante el tratamiento. El tinte vegano de pestañas está incluido y se elige entre varios tonos.'
 },
 [root+'extensiones-pestanas-granollers.html']:{
  '¿También ofrecéis lifting?':'Sí. Si prefieres no añadir fibras, consulta el '+link(lift,'lifting coreano con o sin tinte')+'.'
 }
};
const contact={
 [lashes]:{
  appointment:'Hola Nohuska, quiero solicitar cita para mis pestañas en Granollers. ¿Podéis orientarme entre tinte, lifting coreano y extensiones?',
  valuation:'Hola Nohuska, me gustaría una valoración gratuita para elegir el tratamiento de pestañas más adecuado para mí.'
 },
 [gaze]:{
  appointment:'Hola, me gustaría reservar una cita para Korean Gaze™: Natural Brow™ y lifting coreano de pestañas con tinte vegano, 85 €. ¿Qué disponibilidad tenéis?',
  valuation:'Hola, me interesa Korean Gaze™ (Natural Brow™ y lifting coreano con tinte) y me gustaría una valoración gratuita de mis cejas y pestañas. ¿Podríais asesorarme?'
 }
};

function copy(url,h){
 if(!answers[url])return h;
 // Barcelona traía dos veces la misma pregunta: mantener el segundo acordeón para el tinte solo.
 if(url===bcn){
   const heading='<summary>'+timeQuestion+'</summary>';
   if(h.indexOf(heading)!==h.lastIndexOf(heading)){
     const i=h.lastIndexOf(heading);
     h=h.slice(0,i)+h.slice(i).replace(timeQuestion,newQuestion);
   }
 }
 h=h.replace(/<summary>([^<]+)<\/summary><p>(.*?)<\/p>/g,(all,q)=>answers[url][q]?'<summary>'+q+'</summary><p>'+answers[url][q]+'</p>':all);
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
    (tag,intent)=>tag.replace(/\?text=[^"]+/, '?text='+encodeURIComponent(contact[url][intent])));
 return h;
}

function enrich(url,nodes,web){
 if(!answers[url]&&url!==base&&url!==base+'resultados.html')return;
 const main=nodes.find(x=>x['@type']==='Service'),faq=nodes.find(x=>x['@type']==='FAQPage');
 if(faq&&answers[url]){
   if(url===bcn&&!faq.mainEntity.some(q=>q.name===newQuestion))faq.mainEntity.push({'@type':'Question',name:newQuestion,acceptedAnswer:{'@type':'Answer'}});
   for(const q of faq.mainEntity){
     const markup=answers[url][q.name];
     if(markup)q.acceptedAnswer.text=markup.replace(/<[^>]+>/g,'');
   }
 }
 const liftRef=ref(lift+'#service'),gazeRef=ref(gaze+'#service'),dyeRef=ref(dye);
 const withTint=lift+'#lifting-con-tinte',without=lift+'#lifting-sin-tinte';
 const img={'@type':'ImageObject','@id':photo,contentUrl:photo,url:photo,caption:'Lifting coreano con tinte en Nohuska Beauty Lab, Granollers',creator:ref(base+'#business'),about:liftRef};
 if(url===base){
   for(const c of nodes.find(x=>x.hasOfferCatalog).hasOfferCatalog.itemListElement){
     if(c.url===lift)c.itemListElement=[without,withTint].map(id=>ref(id+'-oferta'));
     if(c.url===gaze)c.itemListElement=[ref(gaze+'#service-oferta')];
   }
   web.mentions.push(liftRef,gazeRef);
 }else if(url===base+'resultados.html'){
   const item=nodes.find(x=>x['@type']==='ItemList').itemListElement.find(c=>c.url===result);
   Object.assign(item.item,img,{url:result});
   web.relatedLink.push(withTint);
 }else if(url===lift){
   web.dateModified='2026-12-14';
   web.primaryImageOfPage={...web.primaryImageOfPage,...img};
   web.relatedLink=[result,gaze,dye,local,bcn];
   main.alternateName.push(ca('Lífting de pestanyes'),ca('Lifting coreà de pestanyes amb tint'));
   main.description='Valentina adapta la curvatura a la dirección, longitud y estado de la pestaña natural. Un solo protocolo coreano con hidratación durante todo el tratamiento. Una hora aproximadamente: 45 € sin tinte o 55 € con tinte vegano en varios tonos.';
   main.availableChannel.serviceUrl=lift;
   main.image=ref(photo);
   main.isRelatedTo=[gazeRef,dyeRef];
   for(const o of main.offers)Object.assign(o,{'@id':o.url+'-oferta',itemOffered:liftRef});
 }else if(url===gaze){
   web.relatedLink=[withTint,root+'nohuska-natural-brow-granollers.html'];
   main.alternateName.push(ca('Lifting coreà i laminat de celles'));
   main.description='Korean Gaze™ es el tratamiento firma de Nohuska en Granollers. En unos 90 minutos combina Natural Brow™ para las cejas y lifting coreano de pestañas con hidratación y tinte vegano. Pack: 85 €; por separado: 110 €.';
   main.availableChannel.serviceUrl=gaze;
   main.isRelatedTo=[main.isRelatedTo,liftRef];
   Object.assign(main.offers,{'@id':gaze+'#service-oferta',itemOffered:gazeRef});
 }else if(url===lashes){
   const tint=nodes.find(x=>x['@id']===dye);
   tint.description='Tinte de pestañas en varios tonos en Granollers, sin lifting ni extensiones. Solo da color, no cambia la curvatura.';
   tint.alternateName=[ca('Tint de pestanyes')];
   tint.areaServed=main.areaServed;
   tint.availableChannel={'@type':'ServiceChannel',serviceUrl:dye,serviceLocation:ref(base+'#business')};
   tint.isRelatedTo=liftRef;
   Object.assign(tint.offers,{'@id':dye+'-oferta',itemOffered:dyeRef,seller:ref(base+'#business')});
   web.relatedLink=[lift,without,withTint,gaze];
   main.isRelatedTo=[liftRef,dyeRef,gazeRef];
 }else if(url===local||url===bcn){
   web.relatedLink=[lift,gaze,dye];
   web.mentions=[liftRef,gazeRef,dyeRef];
 }else{
   web.relatedLink=[...new Set([].concat(web.relatedLink||[],lift))];
 }
}
module.exports={copy,enrich};
