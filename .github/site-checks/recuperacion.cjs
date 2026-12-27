'use strict';
// Recuperación 23/12. Aplicar después de consolidar la carta y las sedes.
const page=slug=>'tratamientos/'+slug+'.html';
const brow=page('cejas-granollers'), natural=page('nohuska-natural-brow-granollers');
const lift=page('lifting-pestanas-granollers'), gaze=page('nohuska-korean-gaze-granollers');
const ext=page('extensiones-pestanas-granollers'), lashes=page('pestanas-barcelona');
const pmu=page('micropigmentacion-cejas-granollers'), pmuBCN=page('micropigmentacion-cejas-barcelona');
const area=page('cejas-valles-oriental'), xmas='navidad-2026.html';
const pages=new Set([brow,natural,lift,gaze,ext,lashes,pmu,pmuBCN,area,xmas]);
const serviceOptions={
 [natural]:[['laminado-sin-tinte','Laminado de cejas sin tinte',45],['natural-brow-con-tinte','Natural Brow™ con tinte híbrido',55]],
 [lift]:[['lifting-sin-tinte','Lifting coreano sin tinte',45],['lifting-con-tinte','Lifting coreano con tinte vegano',55]]
};
function metadata(file,h){
 if(file===lashes){
   for(const [name,price] of [['Tinte de pestañas',10],['Korean Gaze™',85]]){
     const from=encodeURIComponent(name+' en Barcelona ciudad.');
     const to=encodeURIComponent(name)+'%20%28'+price+'%20%E2%82%AC%29%20en%20Barcelona%20ciudad.';
     h=h.replaceAll(from,to);
   }
 }
 if(file===brow)h=h.replace(/<option [^>]+>Depilación de cejas con hilo<\/option>/,'');
 if(file===brow||file===natural)h=h.replace(/data-booking-message="([^"]+)"/g,(t,m)=>{
   if(m.includes('Granollers'))return t;
   return 'data-booking-message="'+m.replace(' y tinte.',' y tinte híbrido.').replace('. ¿Qué disponibilidad',' en Granollers. ¿Qué disponibilidad')+'"';
 });
 if(serviceOptions[file])h=h.replace('nohuska-recorrido.js?v=20261208-diseno-indexadas','nohuska-recorrido.js?v=20261223-reservas');
 if(file===lashes)h=h.replaceAll('Extensiones de pestañas en Barcelona ciudad: primera puesta pelo a pelo o de volumen 55 €. Lifting coreano desde 45 €. Solo con cita previa.',
   'Lifting coreano de pestañas en Barcelona: 45 € sin tinte o 55 € con tinte vegano. Extensiones pelo a pelo o volumen: primera puesta 55 €. Cita por WhatsApp.');
 return h;
}
function fallback([code,name,price]){
 const label=name+' · '+price+' €';
 const text='Hola, Nohuska. Me interesa '+name+' ('+price+' €) en Granollers. Quisiera pedir cita. ¿Qué disponibilidad tenéis?\n\nReferencia: WEB-'+code.toUpperCase()+'-GRANOLLERS-DIRECTO-O-DESCONOCIDO';
 return '<a href="https://wa.me/34624011715?text='+encodeURIComponent(text)+'" data-fixed-consultation="" data-service="'+code+'" data-contact-intent="appointment" data-cta-position="reserva-local-'+code+'" target="_blank" rel="noopener noreferrer" data-studio-city="granollers" data-web-reference="">'+label+'</a>';
}
function selector(file,h){
 if(h.includes('data-choice-fallback'))return h;
 // Sin recorrido.js no mostramos un selector inerte. Cada enlace es autónomo.
 const direct='<div class="consultation-choice" data-choice-fallback="">Elige tu cita en Granollers por WhatsApp:<br>'+serviceOptions[file].map(fallback).join('<br>')+'</div>';
 return h.replace(/<div class="consultation-choice">(?=<label for="consultation-)/g,'<div class="consultation-choice" hidden data-choice-enhanced="">')
    .replace(/<noscript><p>Indica en WhatsApp[^<]+<\/p><\/noscript><\/div>/,'</div>'+direct);
}
// Respuestas breves y enlaces en los acordeones existentes. La misma respuesta alimenta FAQPage.
const answers={
 [lift]:['¿Puedo maquillar las pestañas después?', body=>body.replace('Te indicaremos cuándo retomar maquillaje, agua y productos habituales según el protocolo realizado. Sigue esas pautas para no alterar el resultado inicial.',
 'Te indicaremos cuándo volver a usar máscara y cómo cuidar la curva. Si quieres que se noten las puntas claras sin maquillarlas cada mañana, el <a href="#lifting-con-tinte">lifting con tinte vegano</a> aporta color. Si ya te gusta tu tono, elige <a href="#lifting-sin-tinte">solo la curva</a>. Para un evento, dinos la fecha al consultar disponibilidad.')],
 [natural]:['¿Cuánto cuesta el laminado de cejas con diseño y tinte?',body=>body.includes('Korean Gaze™')?body:body.replace('con cita previa en Avinguda Sant Esteve, 40, Granollers.</p>',
 'con cita previa en Avinguda Sant Esteve, 40, Granollers.</p><p>Si quieres peinar las cejas y curvar las pestañas en una misma cita, <a href="/tratamientos/nohuska-korean-gaze-granollers.html">Korean Gaze™</a> reúne Natural Brow™ y lifting coreano con tinte vegano por 85 € (110 € por separado), en unos 90 minutos.</p>').replace('Si te gusta tu color y el pelo crece hacia abajo,','Si tienes las cejas rebeldes y quieres conservar tu color,')],
 [gaze]:['¿Dónde se realiza?',body=>body.replace('En Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers, con cita previa.',
 'En Granollers, en Avinguda Sant Esteve, 40, o en <a href="/tratamientos/pestanas-barcelona.html#korean-gaze">Barcelona ciudad</a>, siempre con cita previa. Si preparas tu mirada para una boda o una fiesta, indícanos la fecha y el estudio que prefieres. Te confirmaremos disponibilidad por WhatsApp.')],
 [ext]:['¿Y si ya llevo extensiones de otro centro?',body=>body.replace('Antes de reservar, cuéntanos cuándo te las pusieron y qué acabado quieres conservar. Primero revisamos el trabajo anterior. No reserves directamente un relleno: te orientaremos sobre la retirada y, si procede, una nueva puesta.',
 'El relleno de 35 € es para extensiones puestas en Nohuska. Si las llevas de otro centro, cuéntanos cuándo te las pusieron. Antes de reservar, valoramos si conviene retirarlas (15 €) y hacer una primera puesta (55 €). Si tienes una fecha especial, consúltanos con antelación.')],
 [lashes]:['¿Cuánto cuestan el lifting y las extensiones de pestañas en Barcelona?',body=>body.replace('Reserva aproximadamente 1 hora para el lifting coreano en Barcelona:',
 'Si tienes las pestañas rectas y te gusta su longitud, el lifting coreano en Barcelona realza la curva de tu pestaña natural. Incluye hidratación y dura aproximadamente 1 hora:').replace('Si ya llevas extensiones, el relleno cuesta 35 € y la retirada, 15 €.',
 'El relleno de 35 € es solo para extensiones realizadas en Nohuska. La retirada cuesta 15 €. Si vienes de otro centro, <a href="#valoracion">consulta tu caso antes de reservar</a>.')],
 [pmu]:['¿Microblading o nanoblading si tengo huecos?',body=>body.replace('Para decidir, valoramos tu piel, el pelo y cualquier pigmento anterior.',
 'Si ya llevas pigmento gris o una forma que quieres cambiar, pide una <a href="#trabajo-otro-centro">valoración del trabajo anterior</a>. Primero vemos si se distinguirían los trazos. Para una boda o un evento, cuenta con la evolución del color y el posible repaso antes de elegir fecha.')],
 [pmuBCN]:['¿Y si no quiero micropigmentar?',body=>body.replace(/^<p>Compara .*<\/p>$/,
 '<p>Si tienes pelo y quieres ordenarlo sin agujas, en Barcelona ciudad ofrecemos <a href="/tratamientos/guia-tratamientos-nohuska.html#bcn-laminado-sin-tinte">laminado sin tinte (45 €)</a> o <a href="/tratamientos/guia-tratamientos-nohuska.html#bcn-natural-brow-con-tinte">Natural Brow™ con tinte híbrido (55 €)</a>. Ambos incluyen visagismo, diseño y depilación. Si solo buscas color, el <a href="/tratamientos/guia-tratamientos-nohuska.html#bcn-tinte-hibrido">tinte híbrido con visagismo</a> cuesta 35 €. Si faltan pelos, el tinte no dibuja trazos nuevos: <a href="#valoracion">pide una valoración gratuita</a> para comparar las opciones.</p>')],
 [area]:['¿Qué diferencia hay entre tinte y micropigmentación?',body=>body.replace('El tinte da color al pelo que tienes. Si faltan pelos, el microblading permite dibujar trazos en esos huecos. Si ya llevas pigmento, pide una valoración gratuita antes de reservar.',
 'El <a href="/tratamientos/tinte-hibrido-cejas-granollers.html">tinte híbrido</a> da color al pelo existente. Si hay huecos, podemos estudiar un diseño pelo a pelo con <a href="/tratamientos/micropigmentacion-cejas-granollers.html#microblading">microblading (257 €)</a> o nanoblading manual (277 €). El repaso a las 6–8 semanas cuesta 50 € aparte. <span lang="ca">Vens del Vallès Oriental? Demana una <a href="#valoracion-gratuita">valoració gratuïta a Granollers</a> abans de triar la tècnica.</span>')]
};
function format(file,h){
 if(!pages.has(file))return h;
 if(file===xmas)return require('./temporada.cjs')(h);
 h=metadata(file,h);
 if(serviceOptions[file])h=selector(file,h);
 if(file===brow)h=h.replace(',"Depilación de cejas con hilo"','');
 const [question,rewrite]=answers[file]||[];
 const responses=new Map();
 if(question)h=h.replace(/(<details[^>]*><summary>)([^<]+)<\/summary>([^]*?)<\/details>/g,(block,open,q,body)=>{
   const route=file===gaze&&q==='¿Es micropigmentación?';
   if(q!==question&&!route)return block;
   const content=route?body.replace('Si quieres añadir longitud con fibras, compara el','Para añadir longitud con fibras, puedes elegir <a href="/tratamientos/extensiones-pestanas-granollers.html">extensiones pelo a pelo o de volumen en Granollers</a> (primera puesta, 55 €). Si dudas, compara el'):rewrite(body);
   const answer=content.replace(/<\/p>/g,' ').replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
   responses.set(q,answer);
   return open+q+'</summary>'+content+'</details>';
 });
 const action=(code,name)=>{
   const a=[...h.matchAll(/<a [^>]+>/g)].map(m=>m[0]).find(s=>s.includes('data-service="'+code+'"')&&s.includes('data-fixed-consultation')&&s.includes('data-contact-intent="appointment"'));
   if(!a)return;
   const target=a.match(/href="([^"]+)"/)[1];
   return {'@type':'CommunicateAction',name:'Solicitar cita de '+name+' en Granollers',target};
 };
 return h.replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)<\/script>/g,(block,open,raw)=>{
   const doc=JSON.parse(raw);
   for(const node of doc['@graph']||[doc]){
     if(['WebPage','CollectionPage'].includes(node['@type']))node.dateModified='2026-12-23';
     if(node['@type']==='FAQPage')for(const entry of node.mainEntity){
       if(responses.has(entry.name))entry.acceptedAnswer.text=responses.get(entry.name);
     }
     if(node['@type']!=='Service')continue;
     if(file===natural){
       const [code,label]=serviceOptions[file][node['@id'].endsWith('#laminado-sin-tinte')?0:1];
       node.potentialAction=action(code,label);
     }
     if(file===gaze)node.potentialAction=action('korean-gaze','Korean Gaze™');
   }
   return open+JSON.stringify(doc)+'</script>';
 });
}
function sitemap(xml){
 return xml.replace(/(<loc>https:\/\/nohuska\.com\/([^<]+)<\/loc>\s*<lastmod>)\d{4}-\d\d-\d\d/g,
  (match,loc,file)=>pages.has(file)?loc+'2026-12-23':match);
}
function llms(t){
 return t.replace('Hilo, cera o pinzas.','Cera o pinzas.');
}
function updatedAnswer(file,body){
 return answers[file]?answers[file][1](body):body;
}
module.exports={format,metadata,pages,llms,sitemap,updatedAnswer};
