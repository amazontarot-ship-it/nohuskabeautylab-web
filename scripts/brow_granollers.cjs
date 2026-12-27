'use strict';
// La ficha conserva sus dos modalidades, selector, fotos y botones originales.
// Las alternativas tienen ficha propia. Se citan sin duplicarlas en el catálogo.
const {tarifa,combinado}=require('./tarifas.cjs');
const base='https://nohuska.com';
const file='/tratamientos/nohuska-natural-brow-granollers.html';
const url=base+file;
const rate=code=>tarifa('granollers',code);
const sin=rate('laminado-sin-tinte'),con=rate('natural-brow-con-tinte');
const combo=combinado('granollers','korean-gaze');
const extra=parseInt(con.price)-parseInt(sin.price);
const related=[
 '/tratamientos/cejas-granollers.html#depilacion-cejas',
 '/tratamientos/cejas-granollers.html#diseno-cejas',
 '/tratamientos/tinte-hibrido-cejas-granollers.html#tinte-cejas-solo'
];
function book(code,label){
 const t=rate(code);
 return '<a href="'+t.url+'" data-fixed-consultation="" data-service="'+code+'" data-contact-intent="appointment" data-cta-position="faq-'+code+'" data-studio-city="granollers" data-web-reference="" target="_blank" rel="noopener noreferrer">'+label+' por '+t.price+'</a>';
}
const result=(i,text)=>'<a href="/resultados.html?sede=granollers#resultado-'+i+'">'+text+'</a>';
const faq=[
 ['¿Qué incluye el laminado de cejas en Granollers por menos de 50 €?',
  'En Nohuska Beauty Lab, el <a href="'+file+'#laminado-sin-tinte">laminado de cejas sin tinte</a> cuesta '+sin.price+'. Incluye visagismo, diseño personalizado, depilación y laminado. Por '+extra+' € más, Natural Brow™ añade tinte híbrido ('+con.price+'). Reserva una hora aproximadamente para cualquiera de las dos opciones.'],
 ['¿Cómo sé si me quedará más natural con tinte o sin él?',
  'Péinate las cejas y mírate con luz natural. Si ya ves bien la cola y solo quieres conservar la dirección del pelo, compara el '+result(4,'antes y después sin tinte')+'. Si sueles dibujar las puntas con lápiz porque son muy claras, fíjate en el '+result(2,'acabado con tinte híbrido')+'. Elegimos el tono contigo antes de aplicarlo.'],
 ['Tengo las cejas rizadas y se me caen las puntas. ¿Puedo ordenarlas?',
  'El laminado permite guiar el pelo rebelde. Si ya te gusta cómo queda el inicio, podemos respetar esa dirección y orientar hacia fuera solo los pelos de la cola que crecen hacia abajo.'],
 ['¿Cómo consigo unas cejas más pobladas sin microblading?',
  'Para un efecto esponjoso, también llamado <em>fluffy brows</em>, abrimos ligeramente el pelo del inicio y lo distribuimos a lo largo del arco. El laminado aprovecha el pelo que tienes. No hace crecer pelo nuevo ni cubre una zona sin vello.'],
 ['¿Qué es el visagismo y para qué sirve si tengo las cejas asimétricas?',
  'Observamos dónde empieza cada ceja, a qué altura se curva y cómo cambia al sonreír. Antes de depilar, acordamos el grosor y la forma. A veces basta con conservar unos pelos en la parte inferior de un arco para equilibrar la mirada sin afinar la otra ceja.'],
 ['¿Necesito un diseño de cejas nuevo o solo mantenimiento?',
  'Si quieres conservar la forma, pide el '+book('mantenimiento-cejas','mantenimiento con depilación')+'. Para cambiar el arco o el grosor, elige el '+book('diseno-cejas','diseño de cejas con visagismo y depilación')+'. Ninguna de las dos opciones incluye laminado.'],
 ['¿Y si solo quiero dar color a mis cejas?',
  'Si el pelo mantiene la dirección que te gusta, puedes reservar el '+book('tinte-hibrido','tinte híbrido con visagismo')+'. Aporta color temporal sin cambiar el peinado. Consulta <a href="'+related[2]+'">cómo evoluciona el tinte sobre la piel y el pelo</a>.'],
 ['¿Qué diferencia hay entre el laminado y el nanoblading?',
  'El laminado ordena el pelo sin agujas. El microblading y el <a href="/tratamientos/micropigmentacion-cejas-granollers.html#nanoblading">nanoblading manual</a> dibujan trazos con pigmento. Si hay un hueco, primero vemos si el pelo de alrededor permite suavizarlo antes de valorar una micropigmentación.'],
 ['¿Cuánto dura el laminado y cuándo puedo repetirlo?',
  'El efecto del laminado de cejas suele durar entre 4 y 6 semanas, según el crecimiento del pelo y los cuidados. Antes de repetirlo, revisamos cómo vuelve a crecer y en qué estado se encuentra.'],
 ['¿Qué cuidados hay que seguir y cuánto dura el color?',
  'Evita mojar las cejas durante 48 horas. Después, péinalas e hidrátalas. En '+result(3,'Natural Brow™')+' el tinte puede durar hasta 7–10 días en la piel y hasta 6 semanas en el pelo. El tono sobre la piel se suaviza primero.'],
 ['¿También hacéis laminado de cejas para hombre?',
  'Sí. En Granollers cuesta '+rate('men-laminado').price+' sin tinte o '+rate('men-natural-brow').price+' con tinte híbrido. Si el pelo crece hacia abajo, adaptamos la dirección sin afinar la ceja. Para limpiar solo el contorno, pide el <a href="/tratamientos/nohuska-men-granollers.html?sede=granollers#diseno-masculino">mantenimiento de cejas masculino</a>. Para cambiar la forma, el <a href="/tratamientos/nohuska-men-granollers.html?sede=granollers#diseno-premium">diseño Premium</a> incluye visagismo y depilación.',
  'laminado-masculino'],
 ['¿Qué me conviene antes de una boda o de las vacaciones?',
  'Cuéntanos la fecha, si sueles maquillarte las cejas y si tienes previsto bañarte. Reserva margen para las primeras 48 horas sin mojarlas. Si quieres combinar cejas y pestañas, <a href="/tratamientos/nohuska-korean-gaze-granollers.html">Korean Gaze™</a> reúne Natural Brow™ y lifting coreano con tinte vegano por '+combo.price+' ('+combo.total+' por separado), en unos 90 minutos.'],
 ['¿Dónde puedo reservar un laminado de cejas en el Vallès Oriental?',
  'En Nohuska Beauty Lab, <a href="/contacto.html?sede=granollers#cita-granollers">Avinguda Sant Esteve, 40, 08402 Granollers</a>, con cita previa. Por WhatsApp puedes solicitar el '+book(sin.code,'laminado sin tinte')+' o '+book(con.code,'Natural Brow™ con tinte híbrido')+'. Si vienes de Canovelles, Les Franqueses del Vallès o Cardedeu, pide una <a href="#reserva-natural-brow-online">valoración gratuita</a> y confirma la hora antes de desplazarte.']
];
function format(h){
 const details=faq.map(([q,a,id])=>'<details'+(id?' id="'+id+'"':'')+'><summary>'+q+'</summary><p>'+a+'</p></details>').join('');
 const accordion=/<div class="faq narrow"[^>]*>\s*<details\b[^]*?<\/details>\s*<\/div>/;
 if(!accordion.test(h))throw Error('Granollers: falta el acordeón de laminado');
 h=h.replace(accordion,'<div class="faq narrow" id="faq">'+details+'</div>')
  .replace('<p class="lead">Laminado de cejas en Granollers con visagismo, diseño, depilación y tinte híbrido en una hora.</p>',
   '<p class="lead">Laminado de cejas en Granollers con visagismo, diseño y depilación. Sin tinte, '+sin.price+'. Con tinte híbrido personalizado, Natural Brow™ por '+con.price+'.</p>')
  .replace('Forma según tu crecimiento.','Acordamos el grosor y el arco contigo.')
  .replace('Definimos la forma acordada.','Retiramos el vello que queda fuera del dibujo.')
  .replace('Orientamos la dirección del pelo.','Guiamos el pelo desde el inicio hasta la cola.')
  .replace('Tono acordado contigo.','Solo en Natural Brow™. Ajustamos el tono a tu color.')
  .replace('Hay zonas sin pelo: nanoblading.','Si hay zonas sin pelo, valora el nanoblading.');
 return h.replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)<\/script>/g,(block,open,raw)=>{
  const doc=JSON.parse(raw),nodes=doc['@graph']||[doc];
  for(const node of nodes){
   if(node['@type']==='WebPage'){
    const mentions=node.mentions??=[];
    for(const href of related)if(!mentions.some(item=>item['@id']===base+href))mentions.push({'@id':base+href});
   }
   if(node['@type']==='FAQPage'){
    node['@id']=url+'#faq';
    node.inLanguage='es';
    node.isPartOf={'@id':url+'#webpage'};
    node.mainEntity=faq.map(([name,answer])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text:answer.replace(/<[^>]+>/g,'')}}));
   }
  }
  return open+JSON.stringify(doc).replaceAll('<','\\u003c')+'</script>';
 });
}
module.exports={format};
