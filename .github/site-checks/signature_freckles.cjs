'use strict';
// Una URL por intención. El HTML visible es la fuente de las respuestas y contactos.
const [bcn,gran,makeup,guide,region,spain,care,face,results]=[
  "tratamientos/freckles-barcelona.html",
  "tratamientos/micropigmentacion-pecas-granollers.html",
  "pecas/como-tener-pecas-naturales.html",
  "pecas/index.html",
  "tratamientos/freckles-valles-oriental.html",
  "tratamientos/freckles-espana.html",
  "guias/micropigmentacion-pecas-curacion-cuidados.html",
  "tratamientos/micropigmentacion-granollers.html",
  "resultados.html"
];
const pages=new Set([bcn,gran,makeup,guide,region,spain,care,face,results]);
const base='https://nohuska.com/', date='2026-12-20';
const poster=base+'assets/rediseno/img/pecas-estrella-poster.jpg';
const photo=base+'assets/rediseno/img/caso-micropigmentacion-pecas-nohuska-20261021.jpg';
const stills=new Set([bcn,makeup,guide,region,spain,care]);
const link=(file,label)=>'<a href="/'+file+'">'+label+'</a>';
const descriptions=new Map([
  [bcn,'Micropigmentación de pecas en Barcelona ciudad con Valentina. Signature Freckles desde 190 € según zona y diseño. Valoración gratuita y cita por WhatsApp.'],
  [makeup,'Cómo pintarte pecas naturales con lápiz, rotulador o sello facial. Compara el efecto, la duración y cuándo valorar unas pecas semipermanentes.'],
  [guide,'Pecas naturales en nariz y mejillas: prueba el efecto con maquillaje o descubre Signature Freckles, el diseño a mano de Valentina en Barcelona y Granollers.'],
  [care,'Pecas recién hechas y cicatrizadas: cómo comparar fotos, qué preguntar sobre la evolución del color y cuándo consultar con tu especialista.']
]);

function metadata(file,h){
  if(!pages.has(file))return h;
  // Reservar el tamaño final antes de recibir las dimensiones del vídeo o la foto.
  if(stills.has(file)||file===gran){
    const [tag,w,ht]=file===gran?['img',736,981]:['video',540,946];
    const rule='<style media="(max-width:820px)">main .page-hero .hero-video > '+tag+
      '{width:min(100%,'+w+'px,62svh * '+w+' / '+ht+');aspect-ratio:auto '+w+'/'+ht+'}</style>';
    if(!h.includes(rule))h=h.replace('</head>',rule+'\n</head>');
  }
  if(descriptions.has(file)){
    h=h.replace(/<meta content="[^"]*" (?:name="(?:twitter:)?description"|property="og:description")\s*\/?>/g,
      tag=>tag.replace(/content="[^"]*"/,'content="'+descriptions.get(file)+'"'));
  }
  if(file===makeup)h=h.replaceAll('Cómo pintarse pecas naturales y lograr un efecto Sun-Kissed','Cómo pintarse pecas naturales: lápiz, rotulador o sello');
  if(stills.has(file)||file===gran){
    const src=stills.has(file)?poster:photo;
    h=h.replace(/<meta content="[^"]*" (?:property="og:image"|name="twitter:image")\s*\/?>/g,
      tag=>tag.replace(/content="[^"]*"/,'content="'+src+'"'));
  }
  return h.replace(/<img\b[^>]*(?:caso-micropigmentacion-pecas-nohuska-20261021|rostro-lunar)\.jpg[^>]*>/g,tag=>{
    const lunar=tag.includes('rostro-lunar.jpg');
    if(!/\swidth=/.test(tag))tag=tag.replace('<img ',lunar?'<img width="475" height="445" ':'<img width="736" height="981" ');
    if(lunar)return tag;
    return tag.replace(/alt="[^"]*"/,'alt="Signature Freckles de Nohuska: pecas de distintos tamaños sobre el puente de la nariz y las mejillas"');
  });
}

function editorial(file,m){
  // Conservar los títulos y la composición de las fichas que ya posicionan.
  function edit(before,after){
    if(m.includes(after)||m.includes(require('./barcelona.cjs').publicCopy(after)))return;
    if(m.includes(require('./multisede.cjs').format(file,require('./barcelona.cjs').publicCopy(after))))return;
    if(m.split(before).length!==2)throw Error('Revisar texto en '+file+': '+before.slice(0,65));
    m=m.replace(before,after);
  }
  if(file===bcn){
    edit('el diseño y la sesión de pecas se hacen aquí, con cita previa. Solicita la dirección por WhatsApp.',
      'Valentina realiza aquí el diseño y la micropigmentación de pecas. Cita previa por WhatsApp.');
    edit('El diseño y la sesión se hacen en el estudio que elijas. En ambos atendemos solo con cita previa y aplicamos las mismas tarifas.',
      'Si eliges Barcelona, tanto la valoración presencial como el diseño y la sesión de Signature Freckles se hacen en Barcelona ciudad. Te confirmamos la disponibilidad y la dirección por WhatsApp en privado. Las tarifas son las mismas en ambos estudios.');
    edit('Sí. Para un efecto Sun-Kissed, '+link('valentina.html#valentina','Valentina')+' dibuja primero las pecas sobre la nariz o las mejillas. Ajustáis juntas la intensidad y el espacio entre ellas antes de trabajar a mano, punto a punto.',
      'Sí. En el estudio de Barcelona, '+link('valentina.html#valentina','Valentina')+' prueba el dibujo sobre tu piel. Si buscas pecas naturales, compara unos puntos en el puente de la nariz con un efecto Sun-Kissed que se extiende hacia los pómulos. Antes de empezar, decidís qué puntos suavizar, cuáles retirar y dónde dejar piel libre. Después Valentina trabaja a mano, punto a punto.');
    edit('Antes de viajar, confirma si la valoración y el tratamiento pueden organizarse en la misma visita. No reserves el desplazamiento suponiendo que una orientación por WhatsApp confirma una sesión.',
      'Al pedir cita, indica que prefieres el '+link('tratamientos/micropigmentacion-barcelona.html#estudio-barcelona','estudio de Barcelona ciudad')+' y qué días te van bien. Valentina te dirá si es posible hacer la valoración y la sesión en una misma visita.');
    edit('puedes ver cómo cambia el efecto al variar la distancia entre las pecas. Con la técnica manual <span id="handpoke">Handpoke</span>, Valentina varía el tamaño y la intensidad de cada punto para integrar las pecas con las tuyas.',
      'fíjate en el puente de la nariz: algunas pecas casi se tocan y otras dejan la piel a la vista. Con la técnica manual <span id="handpoke">Handpoke</span>, Valentina adapta el tamaño y el contraste de cada punto a tus rasgos y a tus pecas naturales.');
    edit('Hablamos del estilo, cantidad y zonas que te gustan.', 'Elige qué te inspira de una foto: el tono, la cantidad o la zona.');
    edit('Proponemos una distribución adaptada a tus rasgos y piel.', 'Probamos el dibujo en tu piel antes de pigmentar, sin plantillas.');
    edit('Explicamos el proceso de curación y el resultado esperado.', 'Te explicamos cómo cuidar la zona y valorar el tono al asentarse.');
    edit('La cita queda pendiente de confirmación.',
      'La cita queda pendiente de confirmación.</p><p>Si buscas un solo punto sobre el labio o en la mejilla, puedes '+link(bcn+'#valoracion-lunares','consultar por el lunar de la suerte en Barcelona')+'. Es un diseño de belleza sobre piel sana, nunca sobre un lunar existente ni una lesión.');
    edit('Pide tu cita de pecas en Barcelona</a> y te facilitaremos la dirección por privado.',
      'Solicita tu cita de pecas en Barcelona por WhatsApp</a>. Atendemos con cita previa y te damos la dirección por privado.</p><p lang="ca">Vols pigues naturals a Barcelona? Amb la Valentina pots provar el dibuix al nas i a les galtes abans de decidir-te. '+link(bcn+'#valoracion-gratuita','Demana una valoració gratuïta')+'.');
    edit('Son búsquedas utilizadas para referirse al diseño de pecas con pigmento. En Nohuska, Signature Freckles es una micropigmentación manual semipermanente. Ajustamos el tono a tu piel y evitamos las filas de puntos iguales.',
      'Si quieres tatuarte pecas, pregunta cómo se diseña el dibujo y qué pasa con el tiempo. Signature Freckles es el tatuaje cosmético de pecas de Nohuska: una micropigmentación semipermanente a mano. El tono puede suavizarse, pero no se garantiza que desaparezca por completo.');
    edit('Valentina puede valorar un diseño semipermanente con puntos de distinta intensidad en la nariz y las mejillas.',
      'prueba primero cómo cambia tu expresión al dejar algunas zonas sin puntos. El diseño semipermanente se decide contigo.</p><p lang="en">Looking for sunkissed freckles in Barcelona? Valentina sketches the pattern on your skin before your handpoke freckle tattoo. '+link(bcn+'#valoracion-gratuita','Ask for a free consultation in Barcelona')+' via WhatsApp. Visits are by appointment.');
    edit('Para comparar un acabado natural o hiperrealista, pide ver fotografías identificadas como resultado inicial o curado.',
      'Para comparar pecas recién hechas y cicatrizadas, pide fotos con la misma luz y pregunta cuánto tiempo ha pasado entre ellas.');
  }
  if(file===gran){
    edit('Combina tamaños, tonos y espacios ajustados a tus rasgos.',
      'Si ya tienes pecas, las usamos como referencia para decidir qué zonas dejar libres. Elige entre unos pocos puntos casi imperceptibles y un dibujo más marcado.');
    edit('5,0/5 en 55 reseñas, 15 de diciembre de 2026','5,0/5 en 57 reseñas, 20 de diciembre de 2026');
    edit('La intensidad evoluciona con el tiempo y depende de tu piel, del sol y de los cuidados.',
      'El contraste cambia con tu piel, el sol y los cuidados. El pigmento puede quedar visible aunque se atenúe.');
    edit('Valentina confirma el importe en la valoración gratuita.',
      'Valentina confirma el importe en la valoración gratuita. Para '+link(gran+'#valoracion-gratuita','consultar disponibilidad en Granollers por WhatsApp')+', indica qué zonas te interesan y cuándo puedes venir.');
  }
  if(file===makeup){
    edit(link(bcn,'micropigmentación de pecas en el estudio de Barcelona ciudad'),
      link(bcn+'#valoracion-gratuita','micropigmentación de pecas en el estudio de Barcelona ciudad'));
    edit('Maquillaje:</strong> con un lápiz de uso facial, dibuja puntos sueltos sobre la nariz y suaviza algunos con el dedo. Varía la presión y deja huecos en las mejillas.',
      'Lápiz o rotulador de pecas:</strong> el lápiz permite suavizar los bordes. Un rotulador de punta fina (freckle pen) ayuda a colocar puntos pequeños. Prueba primero unos pocos y varía la presión.');
    edit('Productos cosméticos temporales:</strong> utiliza únicamente fórmulas indicadas para uso facial y sigue sus instrucciones. Evita mezclas caseras o productos no diseñados para la piel.',
      'Sello o tinte:</strong> con un sello de pecas (freckle stamp), cambia el ángulo para no repetir el dibujo. Si prefieres un tinte cosmético (freckle tint), elige uno indicado para el rostro y sigue sus instrucciones de aplicación y retirada.');
    edit('crea un efecto semipermanente con pigmento. La profesional valora la piel, acuerda el diseño y explica la evolución antes de comenzar.',
      'si te gusta el dibujo incluso sin otro maquillaje, descubre cómo se diseña '+link(guide,'Signature Freckles')+'. Es una técnica profesional semipermanente, no un producto para aplicar en casa.');
    edit('Elige maquillaje si quieres cambiar de estilo a menudo o probar el efecto antes de decidir. Considera una valoración de micropigmentación si ya sabes que te gustan las pecas, deseas evitar el maquillaje diario y comprendes que el color y la fijación evolucionan de manera individual.',
      'Para un look sin apenas maquillaje, prueba primero unas pecas sutiles sobre la nariz. Para un efecto sunkissed, extiéndelas hacia los pómulos sin cubrir cada hueco. Haz una foto sin filtros y compara los dos dibujos antes de decidir.');
    edit('Sí. Las referencias y una prueba visual ayudan a definir el estilo; el diseño definitivo se revisa contigo en la valoración.',
      'Sí. Prueba con maquillaje y observa el efecto al final del día. Si buscas pecas que duren varios días, consulta la duración indicada en el envase. Resistente al agua no significa permanente. Si prefieres no dibujarlas a diario, lleva tus fotos a la valoración.');
    edit('Es semipermanente y se desvanece progresivamente. La duración y la retención dependen de factores individuales.',
      'Es semipermanente. A diferencia del maquillaje, no se retira con un limpiador. La intensidad cambia con el tiempo y no se puede garantizar que desaparezca todo el pigmento.');
  }
  if(file===guide){
    edit('<section class="section"><div class="container content"><div class="quick-answer"><strong>Respuesta rápida</strong>Para un efecto de piel',
      '<section class="section" id="estudios-pecas"><div class="container content"><div class="quick-answer"><strong>Respuesta rápida</strong>Para un efecto de piel');
    edit('El maquillaje permite probar el efecto durante unas horas y cambiarlo cada día. La henna y otros productos cosméticos dependen de su formulación y uso correcto. La micropigmentación deposita pigmento de forma superficial y se desvanece progresivamente, por lo que requiere valoración, diseño, cuidados y seguimiento profesional.',
      'Para un día, compara '+link(makeup,'lápiz, rotulador y sello de pecas')+'. Si quieres conservarlas al desmaquillarte, piensa en el dibujo que llevarías también sin base ni colorete. En Signature Freckles, Valentina lo prueba contigo antes de micropigmentar. El tono evoluciona con tu piel y puede quedar pigmento residual.');
    edit('No trabajamos sobre lunares naturales ni lesiones.', 'No pigmentamos lunares existentes ni lesiones. Si una mancha te preocupa, consulta primero con dermatología.');
  }
  if(file===region){
    edit('El pigmento se desvanece progresivamente. La duración depende de factores individuales y cuidados.',
      'Las pecas se atenúan de forma distinta en cada piel y puede quedar pigmento. Si estás comparando fotos, revisa '+link(care,'cómo cambia el color después de la sesión')+'.');
    edit('con Valentina antes de reservar.</p><p lang="ca">Vols pigues al nas o a les galtes?',
      'con Valentina antes de reservar. Si vienes desde otra localidad, pregunta por WhatsApp si es posible coordinar la valoración y la sesión en una visita. Confirma la cita antes de desplazarte.</p><p lang="ca">Vols pigues al nas o a les galtes?');
  }
  if(file===spain){
    edit('Son expresiones utilizadas para buscar este servicio. En Nohuska realizamos micropigmentación semipermanente y explicamos su evolución y mantenimiento.',
      'Freckles significa pecas. Si buscas un freckle tattoo, en Nohuska se hace mediante micropigmentación manual semipermanente. Para un efecto que puedas retirar, prueba '+link(makeup,'pecas de maquillaje')+'.</p><p lang="en">For a natural-looking freckle tattoo, ask to see the sketch first. Fresh freckles can look darker than healed freckles. Pigment may fade without disappearing completely. '+link(gran+'#valoracion-gratuita','Ask about a visit to Granollers')+'.');
  }
  if(file===care){
    edit('Suelen verse más visibles recién realizadas. El color cambia y se suaviza durante la evolución.',
      'Las pecas recién hechas pueden verse más intensas. Para comparar el antes y el después, busca la misma luz y distancia, sin filtros. Pregunta cuánto tiempo ha pasado desde la sesión: una foto del primer día no muestra las pecas cicatrizadas. En este '+link(results+'#resultado-10','caso de Signature Freckles')+' puedes observar la distribución, no predecir tu tono final.');
    edit('Se desvanecen progresivamente. Influyen la piel, el sol, la rutina cosmética, el metabolismo y los cuidados.',
      'No hay un plazo idéntico para todas las pieles. El sol, la rutina y los cuidados influyen en la evolución. Aunque se suavice el contraste, puede quedar pigmento. Antes de decidir un retoque, consulta cómo se ha asentado el diseño.');
  }
  if(file===face){
    edit('Si quieres tatuarte un lunar, prueba la posición con maquillaje y mira cómo queda al sonreír.',
      'Si buscas un tatuaje de lunar o beauty mark tattoo, prueba la posición con maquillaje y mira cómo queda al sonreír.');
    edit('Solo creamos puntos nuevos sobre piel sana, nunca sobre lunares naturales ni lesiones.',
      'El lunar de la suerte es un detalle estético nuevo, sobre piel sana. No pigmentamos lunares existentes ni lesiones. Si te preocupa una mancha, consulta con dermatología antes de pedir una '+link(face+'#valoracion-lunares','valoración de diseño')+'.');
  }
  if(file===results){
    if(m.includes('href="/'+guide+'#estudios-pecas"'))return m;
    edit('href="/'+gran+'#signature-freckles" style="color:inherit;text-decoration:inherit">Signature Freckles</a>',
      'href="/'+guide+'#estudios-pecas" style="color:inherit;text-decoration:inherit">Signature Freckles</a>');
  }
  return m;
}

const ref=id=>({'@id':id});
const barcelonaStudio=base+'tratamientos/micropigmentacion-barcelona.html#estudio-barcelona';
const localServices=()=>[bcn,gran].map(file=>ref(base+file+'#service'));
function studioChannel(file){
  return {'@type':'ServiceChannel',serviceUrl:base+file+'#valoracion',
    serviceLocation:file===bcn?{'@type':'Place',...ref(barcelonaStudio),
      name:'Nohuska Beauty Lab · Estudio de Barcelona',containedInPlace:{'@type':'City',name:'Barcelona'}}:ref(base+'#business')};
}

// El caso ilustra la técnica. No se conoce dónde se fotografió.
function sharedCase(node){
  if(node?.['@type']==='ImageObject'&&node.contentUrl===photo){
    node.about=ref(base+guide+'#service');
    node.mentions=localServices();
  }
}

function studios(file,nodes,page){
  for(const n of nodes){
    sharedCase(n);
    sharedCase(n.primaryImageOfPage);
    for(const entry of [].concat(n.subjectOf||[]))sharedCase(entry);
    for(const row of n.itemListElement||[])sharedCase(row.item);
  }
  if(file===results){
    page.relatedLink=[...new Set(page.relatedLink.filter(url=>url!==base+gran+'#signature-freckles')
      .concat(base+guide+'#estudios-pecas',base+bcn,base+gran))];
  }
  if(![bcn,gran,guide,makeup,care,spain].includes(file))return;
  const provider=ref(base+'#business');
  const places=[studioChannel(bcn).serviceLocation,provider];
  const person=nodes.find(n=>n['@id']===base+'#valentina');
  if(person)person.workLocation=places;
  if(file===bcn){
    page.contentLocation=ref(barcelonaStudio);
    const channel=nodes.find(n=>n['@id']===base+bcn+'#service').availableChannel;
    channel.serviceLocation.url=barcelonaStudio;
    channel.serviceLocation.description='Estudio de Nohuska Beauty Lab en Barcelona ciudad. Atención presencial con cita previa en Carrer de Provença, 238, bajos.';
    if(!nodes.some(n=>n['@id']===provider['@id'])){
      nodes.push({'@type':'Organization',...provider,name:'Nohuska Beauty Lab',url:base,
        telephone:'+34624011715',areaServed:['Barcelona ciudad','Granollers']});
    }
  }
  if([guide,makeup,care].includes(file)){
    if(file===makeup){
      const links=[bcn,gran].map(f=>base+f+'#valoracion-gratuita');
      page.relatedLink=page.relatedLink.filter(url=>!links.includes(url)).concat(links);
    }
    const org=nodes.find(n=>n['@id']===base+'#business');
    if(org){
      org.areaServed=['Barcelona ciudad','Granollers'];
    }
    for(const n of nodes){
      if(n['@type']==='Article')n.about=localServices();
      if(n['@type']==='VideoObject'&&file===care)n.about=ref(base+guide+'#service');
      if(n['@type']==='Service'&&n['@id']===base+file+'#service'){
        n.availableChannel=[bcn,gran].map(studioChannel);
        n.isRelatedTo=localServices();
      }
    }
  }
}
const plain=s=>s.replace(/<[^>]+>/g,' ').replace(/&shy;/g,'').replace(/&amp;/g,'&')
  .replace(/&nbsp;/g,' ').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').trim();

function format(file,original){
  if(!pages.has(file))return original;
  const h=metadata(file,original).replace(/<main\b[^]*?<\/main>/,m=>editorial(file,m));
  const main=h.match(/<main\b[^]*?<\/main>/)[0];
  const answers=new Map([...main.matchAll(/<details\b[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g)]
    .map(([,q,a])=>[plain(q),plain(a)]));
  const canonicalMain=main.replace(/ data-href-(?:granollers|barcelona)="[^"]*"/g,'').replace(/\?sede=(?:granollers|barcelona)(?=["#])/g,'');
  const related=[...canonicalMain.matchAll(/href="\/((?:tratamientos|pecas|guias)\/[^"]*(?:freckles|pecas)[^"]*|resultados\.html#resultado-10)"/g)]
    .map(m=>base+m[1]).filter(x=>!x.startsWith(base+file));
  const video=stills.has(file);
  if(video&&!main.includes('poster="'+new URL(poster).pathname+'"'))throw Error('Revisar el póster: '+file);
  return h.replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g,(block,open,raw,close)=>{
    const data=JSON.parse(raw);
    const nodes=data['@graph']||[data];
    const page=nodes.find(n=>['WebPage','CollectionPage'].includes(n['@type']));
    for(const n of nodes){
      const type=n['@type'];
      if(type==='FAQPage'){
        for(const q of n.mainEntity){
          if(!answers.has(q.name))throw Error(file+': '+q.name);
          q.acceptedAnswer.text=answers.get(q.name);
        }
      }
      if(n===page||type==='Article'){
        const revision=file===face?'2026-12-21':date;
        if(!n.dateModified||n.dateModified<revision)n.dateModified=revision;
        if(descriptions.has(file))n.description=descriptions.get(file);
        if(n===page&&file===makeup)n.name=h.match(/<title>(.+?)<\/title>/)[1];
        if(n===page&&related.length)n.relatedLink=[...new Set([...(n.relatedLink||[]),...related])];
        if(video){
          if(n===page)n.primaryImageOfPage={'@type':'ImageObject',...ref(poster),contentUrl:poster,
            width:540,height:946,creditText:'Nohuska Beauty Lab',publisher:ref(base+'#business'),
            caption:'Signature Freckles · Pecas recién hechas en nariz y mejillas. Fotograma del vídeo de Nohuska.'};
          else n.image=ref(poster);
        }
      }
      if(type!=='Service')continue;
      if(video&&n.image===photo)n.image=poster;
      if((file===guide||file===makeup)&&n['@id']===base+file+'#service'){
        n.description='Signature Freckles de Nohuska: Valentina diseña y micropigmenta pecas a mano en Barcelona ciudad y Granollers. Valoración gratuita y atención presencial con cita previa.';
      }
      const action=n.offers?.potentialAction;
      if(!action)continue;
      // Cita solicitada, no confirmada. La acción apunta al mismo mensaje que el botón.
      const primary=n['@id']===base+file+'#service';
      const id=primary?(file===bcn?'cita-pecas':'reservar'):n.availableChannel.serviceUrl.split('#')[1];
      if(!h.includes(' id="'+id+'"')||!h.includes('href="'+action.target+'"'))throw Error(file+': '+id);
      action.url=base+file+'#'+id;
      action['@id']=base+file+'#solicitud-'+id;
      n.potentialAction=action;
      if(primary){
        const city=file===bcn?'Barcelona ciudad':'Granollers';
        n.description='Signature Freckles de Nohuska en '+city+': micropigmentación de pecas hiperrealistas con técnica manual Handpoke. Valentina prueba el diseño contigo. Valoración gratuita y cita previa por WhatsApp.';
        n.brand=ref(base+'#business');
        n.alternateName=[...(n.alternateName||[])];
        for(const name of ['Nohuska Signature Freckles','Sunkissed Freckles']){
          if(!n.alternateName.includes(name))n.alternateName.push(name);
        }
      }else if(id==='beauty-spot'){
        n.description='Lunar de la suerte o Beauty Spot: un lunar cosmético nuevo, diseñado sobre piel sana. No se pigmentan lunares existentes ni lesiones.';
      }
    }
    if(page)studios(file,nodes,page);
    return open+JSON.stringify(data)+close;
  });
}

function sitemap(xml){
  return xml.replace(/(<url><loc>https:\/\/nohuska\.com\/([^<]*)<\/loc>)(?:<lastmod>[^<]+<\/lastmod>)?/g,
    (match,loc,file)=>pages.has(file)?loc+'<lastmod>'+(file===face?'2026-12-21':date)+'</lastmod>':match);
}

function llms(s){
  const intro='- [Pecas con maquillaje: lápiz, rotulador o sello]';
  const lines=[
    intro+'('+base+makeup+') · [Pecas recién hechas y evolución del color]('+base+care+').',
    '- [Signature Freckles en Barcelona ciudad]('+base+bcn+'): Valentina realiza la valoración presencial, el diseño y la micropigmentación de pecas en el estudio de Barcelona, con cita previa y dirección privada. [Solicitar cita en Barcelona por WhatsApp]('+base+bcn+'#cita-pecas).',
    '- [Signature Freckles en Granollers]('+base+gran+'): misma técnica manual Handpoke y mismas tarifas. [Solicitar cita en Granollers por WhatsApp]('+base+gran+'#reservar). Una consulta no confirma una cita.'
  ];
  if(s.includes(intro))return s.replace(/^- Nohuska Signature Freckles · diseño manual Handpoke\..*$/m,lines.slice(1).join('\n'));
  return s.replace(/^- \[Cómo pintarse pecas naturales\].*$/m,line=>line+'\n'+lines.join('\n'));
}
module.exports={format,metadata,pages,sitemap,llms};
