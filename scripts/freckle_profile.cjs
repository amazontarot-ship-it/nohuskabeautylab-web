'use strict';
// Preserve the approved blocks. Price, area and direct-contact facts live together.
const base='https://nohuska.com/',dir='tratamientos/';
const bcn=dir+'freckles-barcelona.html',gran=dir+'micropigmentacion-pecas-granollers.html';
const facial=dir+'micropigmentacion-granollers.html',hub=dir+'micropigmentacion-barcelona.html';
const spain=dir+'freckles-espana.html',region=dir+'freckles-valles-oriental.html';
const guide='pecas/index.html',makeup='pecas/como-tener-pecas-naturales.html',care='guias/micropigmentacion-pecas-curacion-cuidados.html';
const dedicated=new Set([bcn,gran,spain,region,guide,makeup,care]);
const pages=new Set([...dedicated,facial,hub,'valentina.html','resultados.html']);
const cards={
 [bcn]:['Micropigmentación de pecas en Barcelona | Nohuska','Signature Freckles en Barcelona ciudad. Pecas hiperrealistas con técnica manual Handpoke desde 190 € según zona y diseño. Valoración gratuita con Valentina.'],
 [gran]:['Micropigmentación de pecas en Granollers | Nohuska','Pecas hiperrealistas en Granollers y el Vallès Oriental. Signature Freckles con técnica manual Handpoke desde 190 € según diseño. Pide tu valoración gratuita.'],
 [hub]:['Micropigmentación en Barcelona y Granollers | Nohuska','Estudios en Barcelona ciudad y Granollers: micropigmentación capilar, pecas Handpoke desde 190 € y lunares de belleza a 65 €. Valoración gratuita.'],
 [facial]:['Micropigmentación en Granollers | Nohuska Beauty Lab','Pecas Handpoke desde 190 € y micropigmentación de lunares en Granollers: 1 por 65 €, 2 por 110 € o 3 por 150 €. Pide tu valoración gratuita con Valentina.']
};
const offers={
 signature_freckles:['Signature Freckles · Pecas de autor','Desde 190 €','signature-freckles'],
 pecas_nariz:['Pecas en el puente de la nariz',null,'pecas-nariz'],
 pecas_mejillas:['Pecas en nariz y mejillas',null,'pecas-mejillas'],
 pecas_full_face:['Pecas Full Face',null,'pecas-full-face'],
 lunar_suerte:['Lunar de la suerte · Beauty Spot','65 €','beauty-spot'],
 pack_duo:['Pack Dúo · 2 lunares','110 €','pack-duo'],
 pack_fortuna:['Pack Fortuna · 3 lunares','150 €','pack-fortuna'],
 valoracion_pecas:['Valoración gratuita de pecas','Gratis','valoracion-gratuita'],
 valoracion_lunares:['Valoración gratuita de lunares','Gratis','valoracion-lunares']
};
const city=file=>file===bcn||file===hub?'barcelona':file===gran||file===facial||file===region?'granollers':'';
const alias={freckles_barcelona:'signature_freckles',freckles_granollers:'signature_freckles',beauty_spot:'lunar_suerte'};
function destination(file,type,intent,service){
 const [name,price]=offers[alias[type]||type],where=city(file);
 const place=where==='barcelona'?'Barcelona ciudad':where==='granollers'?'Granollers':'Granollers o Barcelona ciudad';
 const label=price==='Gratis'?name:price?name+' ('+price+')':name+' (Signature Freckles desde 190 €; presupuesto según zona y diseño)';
 const request=intent==='appointment'?'Quisiera pedir cita.':price==='Gratis'?'Quisiera solicitarla.':'Quisiera una valoración gratuita.';
 const origin=(where||'espana').toUpperCase();
 const msg='Hola, Nohuska Beauty Lab. Me interesa '+label+' en '+place+'. '+request+' ¿Qué disponibilidad tenéis?'+
    '\n\nReferencia: WEB-'+service.toUpperCase()+'-'+origin+'-DIRECTO-O-DESCONOCIDO';
 return 'https://wa.me/34624011715?text='+encodeURIComponent(msg);
}
function bind(file,type,tag,intent,anchor){
 const slug=tag.match(/data-rate-id="([^"]+)"/)?.[1]||type.replaceAll('_','-');
 let start=tag.replace(/ data-(?:contact-intent|service|fixed-consultation)="[^"]*"/g,'')
   .replace(/href="[^"]*"/,'href="'+destination(file,type,intent,slug)+'"');
 const attrs=' data-fixed-consultation="" data-service="'+slug+'" data-contact-intent="'+intent+'"';
 if(start.includes('data-rate-id'))start=start.replace(/ data-rate-id="[^"]+"/,' data-fixed-consultation=""$&'+attrs.slice(' data-fixed-consultation=""'.length));
 else start=start.slice(0,-1)+attrs+'>';
 return start.slice(0,-1)+' data-freckle-type="'+type+'"'+(city(file)?' data-freckle-location="'+city(file)+'"':'')+(anchor?' id="'+anchor+'"':'')+'>';
}
function direct(file,type,text,id,request='valuation'){
 // Preserve a visible target below the sticky header after web fonts settle on tablets.
 const offset=id==='valoracion-lunares'?';scroll-margin-top:96px':'';
 const a=bind(file,type,'<a href="" data-cta-position="detalle-'+type+'" style="color:inherit;text-decoration:inherit'+offset+'">',request,id);
 const label=/^\d+ €$/.test(text)?' aria-label="Pedir cita: '+offers[type][0]+', '+text+'"':'';
 return a.slice(0,-1)+label+'>'+text+'</a>';
}
const related=(url,label)=>'<a href="/'+url+'" style="color:inherit;text-decoration:inherit">'+label+'</a>';
function contacts(file,h){
 return h.replace(/<a [^>]*href="https:\/\/wa\.me\/34624011715\?text=[^"]+"[^>]*>/g,tag=>{
   const intent=tag.match(/data-contact-intent="(\w+)"/)?.[1]||'valuation';
   if(dedicated.has(file)){
     const type=intent==='valuation'?'valoracion_pecas':city(file)?'freckles_'+city(file):'signature_freckles';
     return bind(file,type,tag,intent);
   }
   if(file!==facial)return tag;
   const rate=tag.match(/data-rate-id="([^"]+)"/)?.[1];
   const item={'signature-freckles':'signature_freckles',lunar:'lunar_suerte','pack-duo':'pack_duo','pack-fortuna':'pack_fortuna'}[rate];
   if(item)return bind(file,item,tag,intent);
   if(/un lunar de la suerte/.test(decodeURIComponent(tag)))return bind(file,'valoracion_lunares',tag,'valuation','valoracion-lunares');
   return tag;
 });
}
function local(file,h){
 const reviews=' Consulta las <a href="https://www.google.com/maps/place/Nohuska+Beauty+Lab/@41.6034399,2.2902363,17z/data=!3m1!4b1!4m6!3m5!1s0x12a4c77ebd55dc5b:0x75c96dffffd853b8!8m2!3d41.6034399!4d2.2902363!16s%2Fg%2F11zyp2xncd" target="_blank" rel="noopener">opiniones del estudio de Granollers en Google</a> (5,0/5 en 55 reseñas, 15 de diciembre de 2026).';
 const wa=(type,label,id,mode)=>direct(file,type,label,id,mode);
 const zones=wa('pecas_nariz','solo en la nariz','pecas-nariz')+', '+wa('pecas_mejillas','en la nariz y las mejillas','pecas-mejillas')+' o '+wa('pecas_full_face','en todo el rostro (Full Face)','pecas-full-face');
 const price='Signature Freckles parte de 190 €. El presupuesto depende de la zona y del diseño, también en Full Face.';
 h=h.replace(/<span data-nosnippet>190 €<\/span>/g,'190 €')
   .replace('<div class="actions"><a id="valoracion"','<div class="actions" id="valoracion-gratuita"><a id="valoracion"')
   .replace('<a class="btn btn--line" href="/'+facial+'#carta">Ver precios','<a class="btn btn--line" href="'+(file===bcn?'#precios':'/'+facial+'#carta')+'">Ver precios');
 if(file===bcn){
   h=h.replace('>pecas en Granollers</a>.</p></details>','>pecas en Granollers</a>.'+reviews+'</p></details>')
    .replace('Si reservas en Barcelona, el diseño y la micropigmentación de pecas se realizan allí. Te facilitamos la dirección por privado.',
     'Si eliges Barcelona, tanto el diseño como la sesión se realizan en Barcelona ciudad. Te facilitamos la dirección por privado. '+related(bcn+'#valoracion-gratuita','Pide tu valoración en Barcelona')+'.')
    .replace('<a class="btn btn--white" data-cta-position="cierre-freckles-barcelona"', '<a id="cita-pecas" class="btn btn--white" data-cta-position="cierre-freckles-barcelona"')
    .replace('<span class="label">Signature Freckles','<span class="label" id="signature-freckles">Signature Freckles')
    .replace('<p class="lead">','<p class="lead" id="pecas-hiperrealistas">')
    .replace('<figure class="photo hero-video"','<figure id="resultados" class="photo hero-video"')
    .replace('<h3>Precio de las pecas semipermanentes','<h3 id="precios">Precio de las pecas semipermanentes')
    .replace('En nuestro estudio de Barcelona ciudad, Valentina diseña pecas hiperrealistas a mano. Con Signature Freckles, eliges la intensidad del efecto Sun-Kissed en la nariz y las mejillas antes de empezar.',
     'En nuestro estudio de Barcelona ciudad, Valentina diseña tus pecas a mano, punto a punto. Signature Freckles desde 190 € según zona y diseño. Valoración gratuita.')
    .replace('Valentina combina puntos de distinta intensidad con técnica manual Handpoke y elige el tono según tu piel.',
     'Con la técnica manual <span id="handpoke">Handpoke</span>, Valentina varía el tamaño y la intensidad de cada punto para integrar las pecas con las tuyas.')
    .replace(/<p>La micropigmentación de pecas tiene una tarifa desde [^<]+<\/p>/,
     '<p>¿Dónde te gustaría llevarlas? Pide tu diseño '+zones+'. '+price+'</p>')
    .replace('Freckle tattoo y micropigmentación: qué debes comparar','Freckle tattoo y micropigmen&shy;tación: qué debes comparar')
    .replace(/<p>Si has visto el nombre <strong>freckle tattoo[\s\S]*?<\/p>/,'<p>Si buscas un tatuaje de pecas o <em>freckle tattoo</em>, en Nohuska hacemos micropigmentación cosmética semipermanente, no tatuaje artístico convencional. La intensidad evoluciona con tu piel; no se puede prometer que el pigmento desaparezca por completo.</p>');
   h=h.replace(/<p>Para preparar tu cita en Barcelona puedes enviarnos referencias[^<]+<\/p>/,
    '<p id="lunares-de-la-suerte">¿Un lunar de belleza en Barcelona? '+wa('beauty_spot','Beauty Spot · 65 €','beauty-spot','appointment')+', '+wa('pack_duo','Pack Dúo · 2 por 110 €','pack-duo','appointment')+' o '+wa('pack_fortuna','Fortuna · 3 por 150 €','pack-fortuna','appointment')+'. Solo sobre piel sana. '+wa('valoracion_lunares','Valoración gratuita de lunares en Barcelona','valoracion-lunares')+'.</p>')
    .replace('En Nohuska realizamos una micropigmentación semipermanente y explicamos su evolución antes de la cita.',
     'En Nohuska, Signature Freckles es una micropigmentación manual semipermanente. Ajustamos el tono a tu piel y evitamos las filas de puntos iguales.')
    .replace('El aspecto inicial y el resultado curado no son idénticos.',
     'El vídeo muestra pecas recién hechas, no cicatrizadas.')
    .replace('Sí. Si ya te pintas pecas, puedes enseñar cómo te gusta llevarlas. Indica si las prefieres solo sobre el puente de la nariz o también en los pómulos. La consulta por WhatsApp no confirma la cita.',
     'Sí. Si te pintas pecas a diario, enséñale a Valentina una foto con tu maquillaje favorito. Para un efecto sutil, compara unos puntos en la nariz con un diseño que se extienda a las mejillas. '+wa('valoracion_pecas','Pide tu valoración gratuita en Barcelona ciudad')+'. La cita queda pendiente de confirmación.');
 }else{
   h=h.replace('>micropigmentación de pecas en el estudio de Barcelona ciudad</a> con cita previa.</p></details>',
     '>micropigmentación de pecas en el estudio de Barcelona ciudad</a> con cita previa.'+reviews+'</p></details>')
    .replace('<p class="lead">','<p class="lead" id="precios">')
    .replace('<figure class="reveal"><img alt="Signature Freckles','<figure id="resultados" class="reveal"><img alt="Signature Freckles')
    .replace('<h2>Parecen besadas','<h2 id="pecas-hiperrealistas">Parecen besadas')
    .replace('<h3>Técnica Handpoke','<h3 id="handpoke" style="scroll-margin-top:96px">Técnica Handpoke')
    .replace('Las pecas semipermanentes parten de 190 €, según la zona.',
     'Pecas semipermanentes desde 190 €, según zona y diseño.')
    .replace('Desde unas pequeñas pecas sobre el puente de la nariz hasta un rostro salpicado de luz y personalidad.',
     'Elige tus pecas '+zones+'.')
    .replace(/<p>Sí\. Se puede hacer desde una zona pequeña[^<]*<\/p>/,
     '<p>Sí. '+price+' Valentina confirma el importe en la valoración gratuita.</p>')
    .replace('No se borran al desmaquillarte.', 'El tatuaje de pecas de Nohuska es una micropigmentación semipermanente. No se borra al desmaquillarte.')
    .replace('Sí. Revisamos la piel, el efecto que buscas y si el tratamiento es adecuado antes de reservar la sesión.',
     'Sí. Valentina revisa tu piel y el efecto que buscas. Signature Freckles parte de 190 €. El '+related(facial+'#lunares','lunar de la suerte · Beauty Spot')+' es otro servicio: 65 € por un lunar, 110 € por dos (Dúo) o 150 € por tres (Fortuna). Puedes pedir cita en '+related(facial+'#lunares','Granollers')+' o en '+related(bcn+'#beauty-spot','Barcelona ciudad')+'.');
 }
 return h;
}
function beauty(h){
 h=h.replace('<strong>Lunares de la suerte</strong><span>Desde 65 €</span>',
     '<strong>'+related(facial+'#lunares','Lunares de la suerte')+'</strong><span>65 €</span>')
  .replace('<strong>Signature Freckles · pecas</strong>', '<strong>'+related(facial+'#signature-freckles','Signature Freckles · pecas')+'</strong>')
  .replace('Un pequeño detalle con personalidad: un lunar diseñado a medida en tamaño, tono y ubicación.',
     'Un lunar de belleza a tu medida. '+related(facial+'#lunares','Ver ubicación y packs de dos o tres lunares')+'.')
  .replace('<section class="section" id="lunares"><div class="container">','<section class="section" id="lunares"><div class="container" id="lunares-de-la-suerte">')
  .replace('<span class="label">Beauty Spot</span>','<span class="label" id="beauty-spot">Beauty Spot</span>')
  .replace('Un lunar bien colocado es un clásico de la belleza. Y, según la tradición popular, cada lugar del rostro trae su propia suerte.',
   '¿Sobre el labio, en la mejilla o en el pómulo? En Granollers y Barcelona ciudad, Valentina diseña tu lunar de belleza antes de micropigmentarlo.')
  .replace('Es tradición popular, no una promesa: lo que sí te garantizamos es un lunar diseñado para favorecerte.',
   'El significado es simbólico. Solo diseñamos lunares cosméticos sobre piel sana, nunca sobre lunares naturales o lesiones.')
  .replace('Diseñamos tamaño, tono y ubicación contigo antes de empezar. Valoración gratuita.',
   'Tamaño, tono, intensidad y ubicación a tu medida. Valoración gratuita en Granollers o '+related(bcn+'#beauty-spot','Barcelona ciudad')+'.')
  .replace('Dos lunares que se equilibran entre sí.','Dos lunares. Ahorras 20 € frente a dos individuales.')
  .replace('Tres lunares repartidos para un efecto natural.','Tres lunares. Ahorras 45 € frente a tres individuales.')
  .replace('Sí. El tamaño, la tonalidad y la ubicación del Beauty Spot se personalizan según tus facciones y preferencias. Nunca se trabaja sobre lunares naturales o lesiones cutáneas.',
   'Sí. Si quieres tatuarte un lunar, prueba la posición con maquillaje y mira cómo queda al sonreír. Sobre el labio enmarca la boca; en el pómulo acompaña la mirada. Con Valentina eliges tamaño, tono e intensidad. Solo creamos puntos nuevos sobre piel sana, nunca sobre lunares naturales ni lesiones.</p><p>En Granollers, '+related(facial+'#beauty-spot','un lunar cuesta 65 €')+', '+related(facial+'#pack-duo','dos 110 €')+' y '+related(facial+'#pack-fortuna','tres 150 €')+'. Mismos precios en '+related(bcn+'#beauty-spot','Barcelona ciudad')+'.');
 for(const [type,price,anchor] of [['lunar_suerte','65 €'],['pack_duo','110 €','pack-duo'],['pack_fortuna','150 €','pack-fortuna']]){
   const label='<span class="pack-price">'+price+'</span>';
   h=h.replace(label,'<span class="pack-price">'+direct(facial,type,price,anchor,'appointment')+'</span>');
 }
 return h;
}
function connect(file,h){
 if(file===facial)return beauty(h)
  .replace(/(<section class="section" id="signature-freckles">[\s\S]*?)<a [^>]+>Reserva tu valoración gratuita<\/a>/,
    (_,intro)=>intro+bind(file,'valoracion_pecas','<a class="btn btn--ink" href="" data-preserve-label="">','valuation')+'Reserva tu valoración gratuita</a>')
  .replace('Sí. Desde unas pecas delicadas sobre la nariz hasta un efecto sunkissed en nariz, mejillas o rostro completo. Cada diseño se adapta a tus preferencias y facciones.',
    'Sí. Elige la zona, el tono y la intensidad con Valentina. Consulta '+related(gran+'#precios','Signature Freckles en Granollers')+' o '+related(bcn+'#precios','pecas en Barcelona ciudad')+'.');
 if(file===hub)return h
  .replace('En ambos, Valentina realiza micropigmentación capilar y de pecas.', 'En ambos, Valentina realiza micropigmentación capilar, pecas y '+related(bcn+'#beauty-spot','lunares de belleza')+'.')
  .replace('Zona y distribución antes de cerrar el presupuesto; no se aplica el mismo diseño a todas las personas.', 'Diseño Handpoke a medida. '+related(bcn+'#precios','Ver zonas y pedir valoración en Barcelona')+'.')
  .replace('Puedes reservar ambos tratamientos también en nuestro estudio de Granollers.', 'También puedes reservar un '+related(bcn+'#beauty-spot','lunar de belleza en Barcelona')+' (65 €), el '+related(bcn+'#pack-duo','Pack Dúo de dos lunares')+' (110 €) o '+related(bcn+'#pack-fortuna','Fortuna de tres')+' (150 €). Los tres servicios están disponibles también en '+related(facial+'#lunares','Granollers')+'.');
 if(file==='valentina.html')return h.replace('pecas hiperrealistas</a>. Te damos la dirección por privado.',
    'pecas hiperrealistas</a>, además de '+related(bcn+'#beauty-spot','lunares de belleza')+'. Te damos la dirección por privado.');
 if(file==='resultados.html')return h.replace('<strong>Signature Freckles</strong><span>Rostro</span>',
   '<strong>'+related(gran+'#signature-freckles','Signature Freckles')+'</strong><span>Rostro</span>');
 if(file===bcn||file===gran)return local(file,h);
 if(file===region)h=h.replace('con Valentina antes de reservar.</p></details>',
    'con Valentina antes de reservar.</p><p lang="ca">Vols pigues al nas o a les galtes? A Granollers i Barcelona fem micropigmentació de pigues amb tècnica manual Handpoke. Des de 190 € segons el disseny. '+related(gran+'#valoracion-gratuita','Demana una valoració gratuïta')+'.</p></details>')
   .replace(/<p class="lead">.*?<\/p>/,
    '<p class="lead">En Granollers, Valentina diseña tus pecas a mano, sin plantillas. Signature Freckles desde 190 € según zona y diseño. Valoración gratuita para el Vallès Oriental.</p>');
 if(file===spain)h=h.replace('con Valentina antes de viajar.</p></details>',
    'con Valentina antes de viajar.</p><p lang="en">Looking for a natural freckle tattoo in Spain? Valentina designs each pattern by hand in Barcelona and Granollers. Signature Freckles starts at €190, depending on the area and design. '+related(bcn+'#valoracion-gratuita','Request a free consultation in Barcelona')+'.</p></details>')
   .replace(/<p class="lead">.*?<\/p>/,
    '<p class="lead">¿Viajas para hacerte pecas? Valentina realiza Signature Freckles con técnica manual Handpoke en Barcelona ciudad y Granollers. Desde 190 € según zona y diseño. Consulta gratuita antes del viaje.</p>');
 if(file===guide)h=h.replace('No se debe asumir. La valoración sirve para identificar zonas que no conviene pigmentar; ante dudas o cambios cutáneos se recomienda valoración sanitaria previa.',
   'No trabajamos sobre lunares naturales ni lesiones. Un '+related(facial+'#lunares','lunar de belleza o Beauty Spot')+' es un punto cosmético nuevo sobre piel sana. Puedes elegirlo en '+related(bcn+'#beauty-spot','Barcelona')+' o Granollers por 65 €. Si quieres hacerte dos o tres, consulta los '+related(facial+'#lunares','packs Dúo y Fortuna')+'.')
  .replace('Prueba primero con maquillaje.','¿Quieres tener pecas sin pintarlas cada día? Prueba el diseño con maquillaje.')
  .replace('Si quieres pecas sin dibujarlas cada mañana, la micropigmentación ofrece un efecto semipermanente. No consiste en estampar puntos iguales: el diseño natural combina tamaños, espacios, intensidades y un tono pensado para cómo puede asentarse en tu piel.',
    'Para un efecto de piel besada por el sol, Valentina dibuja las pecas contigo antes de trabajar a mano con técnica Handpoke. Signature Freckles parte de 190 € según zona y diseño. Pide tu valoración gratuita en '+related(bcn+'#valoracion-gratuita','Barcelona ciudad')+' o '+related(gran+'#valoracion-gratuita','Granollers')+'.')
 if(file===makeup)h=h.replace('y en el de Granollers. Puedes enviarle el maquillaje que te gusta como referencia para una valoración personalizada.',
      'y en '+related(gran+'#valoracion-gratuita','Granollers')+'. Signature Freckles desde 190 € según zona y diseño. '+direct(makeup,'valoracion_pecas','Pide una valoración gratuita')+' y cuéntanos qué efecto te gusta.')
   .replace('No pigmentes sobre lunares, lesiones o manchas sin una valoración adecuada.', 'En Nohuska no pigmentamos lunares naturales ni lesiones de la piel.')
   .replace('<h2>¿Maquillaje o micropigmentación de pecas?', '<h2>¿Maquillaje o micropigmen&shy;tación de pecas?');
 if(file===care)h=h.replace('Sí. Acordamos zonas y densidad y adaptamos tamaños, tono y patrón a tus facciones.',
    'Sí. Prueba primero unos puntos sobre el puente de la nariz y después prolonga el dibujo hacia las mejillas. '+direct(care,'valoracion_pecas','Consulta el diseño con Valentina')+' antes de decidir.').replace('<h2>¿Cuánto duran las pecas micropigmentadas?', '<h2>¿Cuánto duran las pecas micropigmen&shy;tadas?');
 return h;
}
const ref=id=>({'@id':id}), owner=ref(base+'#business'),artist=ref(base+'#valentina');
const places=[{'@type':'City',name:'Barcelona'},{'@type':'City',name:'Granollers'}];
function tariff(file,key,entity,action){
 const [name,price,slug]=offers[key],url=base+file+'#'+slug,minimum=price.startsWith('Desde');
 const value=price==='Gratis'?'0.00':price.match(/[0-9]+/)[0]+'.00';
 const offer={'@type':'Offer','@id':url+'-oferta',name,url,seller:owner,itemOffered:ref(entity),priceCurrency:'EUR'};
 if(minimum){
   offer.priceSpecification={'@type':'PriceSpecification',minPrice:value,priceCurrency:'EUR'};
   offer.description='Desde 190 € según zona y diseño. Valoración gratuita antes de confirmar el presupuesto.';
 }else offer.price=value;
 offer.potentialAction={'@type':'CommunicateAction',name:action==='appointment'?'Pedir cita: '+name:'Consultar: '+name,
  target:destination(file,key,action,key==='signature_freckles'?'freckles-'+city(file):
      key==='lunar_suerte' && file===bcn?'beauty-spot':key.replaceAll('_','-')),recipient:owner};
 return offer;
}
function services(file,graph){
 const url=base+file,primary=graph.find(n=>n['@type']==='Service'),items=[];
 const add=(key,svc,mode)=>{const offer=tariff(file,key,svc['@id'],mode);svc.offers=offer;items.push(ref(offer['@id']));};
 if(file===gran||file===bcn){
   primary.description='Signature Freckles de Valentina en '+(file===bcn?'Barcelona ciudad':'Granollers')+': micropigmentación semipermanente con técnica manual Handpoke. Desde 190 € según la zona y el diseño.';
   add('signature_freckles',primary,'appointment');
 }
 const location=primary.availableChannel.serviceLocation;
 if(file===facial)primary.serviceType.push('Micropigmentación de lunares de belleza');
 const codes=file===gran?['valoracion_pecas']:file===facial?['lunar_suerte','pack_duo','pack_fortuna','valoracion_lunares']:
    ['valoracion_pecas','lunar_suerte','pack_duo','pack_fortuna','valoracion_lunares'];
 for(const key of codes){
   const [name,price,slug]=offers[key],free=price==='Gratis',type=key==='valoracion_pecas'?'Signature Freckles':'Lunar de belleza · Beauty Spot';
   const node={'@type':'Service','@id':url+'#servicio-'+slug,url:url+'#'+slug,name,serviceType:free?name:type,
      provider:[owner,artist],areaServed:file===bcn?[places[0]]:[places[1]],
      availableChannel:{'@type':'ServiceChannel',serviceUrl:url+'#'+slug,serviceLocation:ref(location['@id'])},
      isRelatedTo:ref(key==='valoracion_pecas'||key==='lunar_suerte'?primary['@id']:url+'#servicio-beauty-spot')};
   if(!free)node.description=name+' en '+(file===bcn?'Barcelona ciudad':'Granollers')+': '+price+'. Diseño cosmético a medida sobre piel sana, nunca sobre lunares naturales ni lesiones.';
   if(key==='lunar_suerte')node.alternateName=['Lunar de belleza','Beauty Spot','Beauty mark'];
   add(key,node,free?'valuation':'appointment');graph.push(node);
 }
 const catalog={'@type':'OfferCatalog','@id':url+'#catalogo-firma',name:file===gran?'Signature Freckles':file===facial?'Lunares de la suerte':'Signature Freckles y lunares de belleza',itemListElement:items};
 graph.push(catalog);
 const page=graph.find(n=>n['@type']==='WebPage');
 page.mentions=[...[].concat(page.mentions||[]),ref(catalog['@id'])];
}
const plain=s=>s.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').replace(/&shy;/g,'').trim();
function format(file,h){
 if(!pages.has(file))return h;
 h=contacts(file,h).replace(/<main\b[\s\S]*?<\/main>/,body=>connect(file,body)).replaceAll(/nohuska-conversiones\.js\?v=[\w-]+/g,'nohuska-conversiones.js?v=20261215-freckles'+([bcn,gran,facial].includes(file)?'-2':''));
 const qa=[...h.matchAll(/<details[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map(([,q,a])=>[plain(q),plain(a)]);
 return h.replace(/(<script\b[^>]*type="application\/ld\+json"[^>]*>)([\s\S]*?)(<\/script>)/g,(m,open,body,close)=>{
   const data=JSON.parse(body),graph=data['@graph']||[data],faq=graph.find(x=>x['@type']==='FAQPage');
   if(faq)for(const question of faq.mainEntity){
     const visible=qa.find(([q])=>q===question.name);
     if(visible)question.acceptedAnswer.text=visible[1];
   }
   if([bcn,gran,facial].includes(file))services(file,graph);
   if(file===hub){
     const service=graph.find(n=>n['@type']==='Service');
     for(const [pathToPage,place] of [[bcn,base+hub+'#estudio-barcelona'],[facial,owner['@id']]]){
       service.availableChannel.push({'@type':'ServiceChannel',serviceLocation:ref(place),serviceUrl:base+pathToPage+'#valoracion-lunares'});
       service.isRelatedTo.push(ref(base+pathToPage+'#servicio-beauty-spot'));
     }
   }
   if(file===bcn){
     const preview=graph.find(n=>n['@type']==='WebPage')?.primaryImageOfPage;
     if(preview?.creator?.['@id']===artist['@id'] && preview.contentUrl===base+'assets/rediseno/img/caso-micropigmentacion-pecas-nohuska-20261021.jpg'){
       preview.creditText='Nohuska Beauty Lab';
       preview.width=736;
       preview.height=981;
     }
   }
   require('./freckle_media.cjs').enrich(file,graph,h);
   return open+JSON.stringify(data)+close;
 });
}
function sitemap(xml){
 const dated=xml.replace(/<url><loc>https:\/\/nohuska\.com\/([^<]+)<\/loc>(?:<lastmod>[^<]+<\/lastmod>)?/g,(old,path)=>pages.has(path)?
   '<url><loc>'+base+path+'</loc><lastmod>2026-12-15</lastmod>':old);
 return require('./freckle_media.cjs').sitemap(dated);
}
function text(s){
 return s.replace('Valentina realiza micropigmentación capilar y pecas hiperrealistas en ambos estudios con cita previa.', 'Valentina realiza micropigmentación capilar, pecas hiperrealistas y lunares de belleza en ambos estudios con cita previa.')
 .replace('/freckles-barcelona.html#reservar)', '/freckles-barcelona.html#cita-pecas)')
 .replace('/freckles-barcelona.html#informacion)', '/freckles-barcelona.html#valoracion-gratuita)')
 .replace('para pecas y micropigmentación capilar.', 'para pecas, lunares cosméticos y micropigmentación capilar.')
 .replace('Para pecas y micropigmentación capilar puedes', 'Para pecas, lunares cosméticos y micropigmentación capilar puedes')
 .replace(/^- \[Micropigmentación de pecas \(freckles\)\].*$/m,line=>line+'\n- Signature Freckles: micropigmentación semipermanente de pecas con técnica manual Handpoke, desde 190 € según zona y diseño. Full Face requiere presupuesto personalizado. [Valoración gratuita en Granollers]('+base+gran+'#valoracion-gratuita) · [Valoración en Barcelona ciudad]('+base+bcn+'#valoracion-gratuita).')
 .replace(/^- \[Micropigmentación de pecas en Barcelona ciudad\].*$/m,line=>line+'\n- Lunar de la suerte (Beauty Spot): 65 € por un lunar cosmético nuevo en piel sana. Pack Dúo (2): 110 €. Pack Fortuna (3): 150 €. [Granollers]('+base+facial+'#lunares) · [Barcelona ciudad]('+base+bcn+'#beauty-spot). Valoración gratuita; dirección de Barcelona por privado.')
 .replace(/^- Lunar de la suerte \(Beauty Spot\):.*$/m,line=>line+'\n- Pedir valoración gratuita de lunares: [Barcelona ciudad]('+base+bcn+'#valoracion-lunares) · [Granollers]('+base+facial+'#valoracion-lunares). Los importes de los packs corresponden a dos o tres lunares, no al tratamiento de pecas.');
}
module.exports={format,sitemap,text,cards,pages};
