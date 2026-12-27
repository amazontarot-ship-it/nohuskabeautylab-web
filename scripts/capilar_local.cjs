'use strict';
// Last editorial pass. Preserve the existing components, offers, media and contact tracking.
const root='https://nohuska.com/';
const {pages:scalpPages,densityPrice}=require('./scalp_profile.cjs');
const [bcn,gran,woman,price]=scalpPages;
const pages=new Set([bcn,gran,woman,price]);
const ref=id=>({'@id':id});
const plain=s=>s.replace(/<[^>]+>/g,'').replace(/&shy;/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const cases=[
 ['capilar-mujer-antes-despues-2.jpg',13,420,679,'Antes (arriba) y después (abajo) de densidad femenina en la raya y la zona frontal','densidad-femenina','capilar-femenino'],
 ['capilar-mujer-antes-despues-1.jpg',14,405,681,'Entradas femeninas: después arriba y antes abajo','densidad-femenina','capilar-femenino'],
 ['capilar-cicatriz-antes-despues.jpg',15,736,558,'Antes y después del camuflaje de una cicatriz lineal en la nuca','servicio-cicatrices','servicio-cicatrices'],
 ['capilar-hombre-antes-despues.jpg',16,795,409,'Antes y después de micropigmentación capilar masculina con efecto rapado','servicio-efecto-rapado','capilar-masculino']
];
const assets=root+'assets/rediseno/img/';
const valuation='valoracion-densidad-femenina';
const femaleURL=root+bcn+'#'+valuation;
const title='Micropigmentación capilar Barcelona: densidad femenina | Nohuska';
const snippet='Micropigmentación capilar femenina en Barcelona desde 750 €. Entradas: 450 € en total (3 sesiones). Casos reales y valoración gratuita por WhatsApp.';
const updated='2026-12-21';
// The price link remains the single source for the service, city, text and campaign code.
const booking=densityPrice().match(/href="([^"]+)"/)[1];
const direct=(position,label)=>'<a data-cta-position="directo-densidad-'+position+'" data-contact-intent="valuation" data-fixed-consultation="" data-service="capilar-femenino" data-smp-type="smp_mujer" data-smp-location="barcelona" href="'+booking+'">'+label+'</a>';
const editorial={
 [bcn]:[
  ['Valentina realiza la micropigmentación capilar en ambos. Para una cita en Barcelona, solicita la dirección por WhatsApp.', 'Valentina realiza la micropigmentación capilar en ambos. Puedes <a href="#valoracion-capilar">solicitar una valoración gratuita en Barcelona ciudad</a> por WhatsApp y recibir la dirección en privado.'],
  ['En nuestro estudio de Barcelona ciudad, Valentina realiza micropigmentación capilar femenina y masculina. Si se te marca la raya, valoramos el efecto densidad sin rapar.', 'Valentina realiza la micropigmentación capilar femenina en Barcelona ciudad. Si se te marca la raya o se transparenta la coronilla, valora si es posible trabajar entre tu pelo sin rapar.', 'En nuestro estudio de Barcelona ciudad, Valentina realiza micropigmentación capilar femenina y masculina. Si se te marca la raya, valoramos si es posible trabajar sin rapar.'],
  ['Con la tricopigmentación o <span lang="en">scalp micropigmentation</span> (SMP) trabajamos entre los cabellos que conservas.', 'La tricopigmentación o <span lang="en">scalp micropigmentation</span> (SMP) reduce el contraste entre la raíz y la piel.'],
  ['Crea un <strong>efecto visual de densidad</strong> con puntos de pigmento: no genera pelo ni trata la causa de la caída.', 'Si tienes el pelo largo o fino, consulta nuestra <a href="/'+woman+'">guía de densidad femenina sin rapar</a>. Es un <strong>efecto visual de densidad</strong>: no genera pelo ni trata la causa de la caída.'],
  ['<strong>Ubicación:</strong> nuestro estudio de Barcelona ciudad atiende con cita previa. Pídenos la dirección por WhatsApp. También puedes reservar en', '<strong>Densidad femenina desde 750 €.</strong> '+direct('barcelona','Reservar valoración gratuita por WhatsApp')+' en Barcelona ciudad. Cita previa y dirección en privado. También en'],
  ['<p>Amplía la información en la <a href="/'+woman+'">guía de densidad capilar femenina</a>. <a data-contact-intent="valuation" data-cta-position="barcelona-capilar-masculina"', '<p><a data-contact-intent="valuation" data-cta-position="barcelona-capilar-masculina"'],
  ['</a>. La densidad capilar femenina sin rapar parte de 750 €. <a data-smp-rate="5"', '</a>. Densidad femenina: '+densityPrice()+'. <a data-smp-rate="5"'],
  ['Para un <strong>efecto rapado</strong> hiperrealista, Valentina dibuja contigo la <a href="#entradas">línea frontal</a> y adapta la transición a tu corte. Lo que a veces se llama «tatuaje capilar» busca imitar los folículos, no dibujar un contorno continuo. El tono se elige junto a tu pelo natural.', 'Para un <strong>efecto rapado</strong>, Valentina dibuja contigo la <a href="#entradas">línea frontal</a> o <span lang="en">hairline</span>. ¿Prefieres mantener las entradas o suavizarlas? El diseño tiene en cuenta tus facciones, tu edad y la transición hacia las sienes. Los puntos imitan el pelo muy corto, sin trazar una línea continua.'],
  ['Una peluca o prótesis cubre la zona; la micropigmentación capilar crea un efecto visual de densidad. No frena la caída, no genera pelo y no sustituye la valoración de un dermatólogo.', 'Las fibras y el maquillaje capilar disimulan los claros de forma temporal. Una prótesis aporta volumen físico. La micropigmentación reduce el contraste con la piel, pero no genera pelo ni frena la caída.'],
  ['Sí. En el estudio de Barcelona, Valentina valora la', 'En algunos casos, sí. En el estudio de Barcelona, Valentina valora la'],
  ['con tu peinado habitual. Si llevas la raya al lado o sueles recogerte el pelo, se estudia cómo queda a la vista cada zona. Mira este', 'con tu peinado habitual. Si cambias de lado la raya, comparamos ambos lados. En la coronilla observamos cómo se abre el pelo alrededor del remolino. Mira este'],
  ['Sí. Una foto de la zona con luz natural, sin filtros ni fibras capilares, ayuda a orientar la consulta.', 'Sí. Para la raya o la coronilla, toma la foto desde arriba. Para las entradas, de frente y de lado. Utiliza luz natural, sin filtros ni fibras capilares.'],
  ['En la valoración gratuita, Valentina te explica qué opción encaja con tu caso, cuántas sesiones prevé y el presupuesto total.', 'La densidad localizada parte de 550 €, la coronilla de 650 € y el efecto rapado completo de 1.200 €. Pide tu <a href="#valoracion-capilar">valoración gratuita en Barcelona por WhatsApp</a> para concretar el plan y las sesiones.'],
  ['¿Cómo organizo las sesiones en Barcelona?</summary><p>Si eliges Barcelona, la valoración y el tratamiento se realizan en el estudio de Barcelona ciudad. Valentina te indicará por privado cómo llegar.', '¿Cómo reservo una valoración capilar en Barcelona?</summary><p>Elige <a href="#densidad-femenina">densidad femenina</a> o consulta los <a href="#precios">precios por zona</a>. Pulsa el precio para abrir WhatsApp y dinos qué días te van bien. La valoración es gratuita. Te confirmamos la cita y la dirección del estudio de Barcelona ciudad en privado.', '¿Cómo organizo las sesiones en Barcelona?</summary><p>La valoración y las sesiones se realizan en Barcelona ciudad con cita previa. Indica qué días te van bien y confirma la disponibilidad antes de desplazarte. Te facilitamos la dirección en privado.'],
  ['</summary><p>El plan de entradas cuesta 450 € en total por tres sesiones. La densidad capilar femenina sin rapar parte de 750 €.', '</summary><p>El plan de entradas cuesta 450 € en total por tres sesiones. La densidad capilar femenina parte de 750 €. Valentina te indicará si es posible trabajar sin rapar.'],
  ['Indica tu color de raíz y si tienes una coloración prevista; te explicamos cómo coordinarla con las citas.', 'Cuéntanos qué tono llevas en la raíz y si tienes previsto cambiarlo. Al valorar la densidad nos fijamos en el contraste con el pelo que nace, no solo en el color de las puntas.'],
  ['Una cicatriz en la nuca y una zona con poca densidad pueden requerir diseños distintos. Consulta los <a href="#cicatrices">precios de camuflaje y densificación</a> y pide una valoración antes de decidir.', 'El injerto traslada folículos; la micropigmentación solo cambia el aspecto de la piel. Si se nota la zona donante, distinguimos las <a href="#cicatrices-fue">marcas puntuales de FUE</a> de una <a href="#cicatriz-fut">cicatriz lineal de FUT o FUSS</a>. Si se transparenta la zona receptora, valoramos la <a href="#post-injerto">densidad entre el pelo injertado</a>. No hay un plazo único: la piel debe estar recuperada y estable y, cuando corresponda, contar con autorización médica.']
 ],
 [gran]:[
  ['Sí. Valentina dibuja contigo la línea frontal antes de pigmentar. En las entradas se respeta la dirección del cabello y se gradúa la densidad para evitar un borde recto.', 'Sí. Antes de pigmentar, Valentina dibuja contigo la línea frontal o <span lang="en">hairline</span>. Se puede conservar una entrada que forma parte de tu expresión y suavizar solo la transición hacia la sien. Probamos la altura y el contorno con tu corte habitual.'],
  ['Entradas: 450 € en total por tres sesiones. Coronilla: desde 650 €. Densidad femenina: desde 750 €. Las demás zonas y objetivos se presupuestan tras una valoración gratuita.', 'En Nohuska Granollers, los 450 € cubren las tres sesiones de entradas. La densidad localizada parte de 550 €, la coronilla de 650 € y la densidad femenina de 750 €. El efecto rapado completo parte de 1.200 €. Consulta la <a href="#carta">tarifa por zona</a> o pide tu <a href="#valoracion-capilar">valoración gratuita por WhatsApp</a>.'],
  ['En coronilla, densidad y otras zonas, el plan depende de la superficie, la piel y la evolución del pigmento.', 'En coronilla, densidad y otras zonas, el plan depende de la superficie, la piel y la evolución del pigmento. Si vienes desde Canovelles, Les Franqueses del Vallès o La Roca del Vallès, pregunta antes de desplazarte qué visitas prevé tu plan en Granollers.']
 ],
 [woman]:[
  ['¿Cuántas sesiones y qué precio tiene?', '¿Cuánto cuesta la micropigmentación capilar femenina y cuántas sesiones necesito?'],
  ['El número de sesiones depende de la zona y del cabello que conservas. Valentina te explica el plan y el importe total en la valoración gratuita.', 'El número de sesiones depende de la zona y del cabello que conservas. Los 450 € por tres sesiones corresponden al plan de entradas, no a la densidad femenina. En la '+direct('guia','valoración gratuita en Barcelona por WhatsApp')+' o en <a href="/'+gran+'#capilar-femenino">Granollers</a>, Valentina te explica el plan y el importe total.'],
  ['Valoración gratuita en <a href="/'+bcn+'#valoracion-capilar">Barcelona ciudad</a>', 'Valoración gratuita en <a href="/'+bcn+'#'+valuation+'">Barcelona ciudad</a>'],
  ['La estabilidad de la zona importa. Si la pérdida es reciente, rápida, difusa o se acompaña de irritación, dolor o una alteración activa, puede ser necesario consultar primero con un profesional sanitario.', 'Si la pérdida de cabello es reciente, progresiva o no conoces la causa, consulta primero con un profesional sanitario. Lo mismo si notas dolor o irritación. La valoración estética puede esperar.'],
  ['No. Si la caída es activa, reciente o no está valorada, puede ser necesario consultar primero con un profesional sanitario.', 'No. Si la caída es activa, reciente o no conoces la causa, consulta primero con un profesional sanitario. La micropigmentación no detiene la pérdida de cabello.'],
  ['Se estudia el contraste y la distribución entre el cabello existente.', 'Con la raya en tu sitio habitual, observamos dónde se ve más cuero cabelludo entre las raíces.'],
  ['Se valora una transición proporcionada sin crear una línea artificial.', 'Al recoger el pelo, valoramos cómo unir visualmente las sienes con la zona frontal.'],
  ['Se revisan superficie, tono, estabilidad y objetivo posible.', 'En la coronilla, distinguimos el remolino natural de los claros que quieres disimular.'],
  ['Sí, se puede valorar sin rapar. Valentina observa tu raya habitual y cómo se ve la coronilla al cambiar de peinado. El objetivo es que el diseño se integre con el cabello que conservas, también cuando lo recoges.', 'Se puede valorar sin rapar, pero no en todos los casos. Con pelo largo y fino, las fibras o los polvos de raíz ofrecen cobertura temporal. Si prefieres no maquillarte la raya cada día, la micropigmentación puede reducir el contraste de la piel, sin aportar volumen ni cambiar la textura de tu pelo.'],
  ['antes de confirmar el tratamiento.', 'antes de confirmar el tratamiento. Para consultar por la raya, las sienes o la coronilla, pide una <a href="/'+bcn+'#valoracion-densidad-femenina">valoración de densidad femenina en Barcelona</a> o consulta el <a href="/'+gran+'#capilar-femenino">tratamiento en Granollers</a>.']
 ],
 [price]:[
  ['con un plan personalizado. Puedes solicitar una valoración en Barcelona ciudad o Granollers.', 'con un plan personalizado. Puedes solicitar una valoración de densidad femenina en <a href="/'+bcn+'#'+valuation+'">Barcelona ciudad</a> o <a href="/'+gran+'#capilar-femenino">Granollers</a>.'],
  ['Puede plantearse un diseño de entradas o línea capilar cuando la valoración confirma que el objetivo es viable y proporcionado.', 'Si llevas el pelo corto y quieres suavizar las entradas, empieza por el <a href="/'+bcn+'#micropigmentacion-masculina">diseño de línea frontal en Barcelona</a> o el <a href="/'+gran+'#capilar-masculino">efecto rapado en Granollers</a>. Valentina compara contigo el nacimiento del pelo y las sienes. Un plan de entradas no cubre toda la cabeza.'],
  ['Indica tu ciudad a Valentina al reservar.', 'Indica tu ciudad a Valentina al reservar. <span lang="ca">Vols demanar una valoració de micropigmentació capil·lar? Tria <a href="/'+bcn+'#valoracion-capilar">Barcelona ciutat</a> o <a href="/'+gran+'#valoracion-capilar">Granollers</a> i consulta disponibilitat per WhatsApp.</span>'],
  ['Valentina delimita contigo la zona, estudia el contraste con tu cabello y te explica el número de sesiones previsto.', 'Valentina distingue una zona de menor densidad de una cicatriz. Tras un injerto, pide un presupuesto específico para <a href="/'+bcn+'#cicatrices-fue">marcas FUE en la zona donante</a>, <a href="/'+bcn+'#cicatriz-fut">cicatriz lineal FUT/FUSS</a> o <a href="/'+bcn+'#post-injerto">densidad en la zona receptora</a>. Consulta primero con el equipo que realizó la intervención si sigues en recuperación.'],
  ['En Nohuska la valoración es gratuita. Después de estudiar el caso explicamos el objetivo posible, las fases y el presupuesto antes de reservar.', 'En ambos estudios la valoración es gratuita. Si dudas entre cubrir un claro y simular un corte muy corto, compara la <a href="/'+bcn+'#densidad">densidad localizada</a> con el <a href="/'+bcn+'#efecto-rapado">efecto rapado completo en Barcelona</a>.']
 ]
};

function images(node){
 if(!node||typeof node!=='object')return;
 if(node['@type']==='ImageObject'){
   const item=cases.find(c=>node.contentUrl===assets+c[0]);
   if(!item)return;
   const [,id,width,height,caption,a,b]=item;
   // Same portfolio on both sites. Describes the service, not where the photo was taken.
   Object.assign(node,{width,height,caption,creator:ref(root+'#valentina'),url:root+'resultados.html#resultado-'+id,
     about:[ref(root+bcn+'#'+a),ref(root+gran+'#'+b)]});
   return;
 }
 for(const v of Object.values(node))images(v);
}

function metadata(file,h){
 if(file!==bcn)return h;
 return h.replaceAll('Micropigmentación capilar en Barcelona | Nohuska',title)
   .replaceAll('Micropigmentación capilar en Barcelona ciudad con Valentina. Entradas: 450 € en total por 3 sesiones. Densidad femenina sin rapar. Pide valoración gratuita.',snippet)
   .replaceAll('Micropigmentación capilar en Barcelona. Densidad femenina desde 750 € y entradas por 450 € en total (3 sesiones). Casos reales y valoración gratis por WhatsApp.',snippet);
}

function format(file,h){
 if(file==='index.html'){
   return h.replace('"dateModified":"2026-12-20"','"dateModified":"'+updated+'"')
     .replace('<figcaption><strong>Densidad capilar femenina</strong>',
     '<figcaption><strong><a href="/'+bcn+'#densidad-femenina" style="text-decoration:none" aria-label="Densidad capilar femenina en Barcelona">Densidad capilar femenina</a></strong>');
 }
 // These two supporting pages already link to Barcelona. Match only their
 // existing structured references, without replacing their content or controls.
 if(file==='resultados.html'||file==='tratamientos/micropigmentacion-barcelona.html'){
   return h.replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g,(m,open,raw,close)=>{
     const graph=JSON.parse(raw);
     for(const node of graph['@graph']||[]){
       if(node['@type']==='ItemList')images(node);
       if(file!=='resultados.html'&&node['@type']==='WebPage'&&h.includes('href="/'+bcn+'#densidad-femenina"')){
         node.relatedLink=[...new Set([...(node.relatedLink||[]),root+bcn+'#densidad-femenina'])];
       }
     }
     return open+JSON.stringify(graph)+close;
   });
 }
 if(!pages.has(file))return h;
 if(file===woman)h=h.replace('<a href="/'+bcn+'#'+valuation+'">valoración gratuita en Barcelona</a>',direct('guia','valoración gratuita en Barcelona por WhatsApp'));
 if(file===bcn){
   h=metadata(file,h)
      .replace('<a href="#'+valuation+'">Valoración gratuita</a> por WhatsApp',direct('barcelona','Reservar valoración gratuita por WhatsApp'))
      .replace('La micropigmentación capilar (SMP o tricopigmentación) trabaja entre los cabellos que conservas, sin rapar.', 'Con la tricopigmentación o <span lang="en">scalp micropigmentation</span> (SMP) trabajamos entre los cabellos que conservas.');
 }
 h=h.replace(/<main\b[^]*?<\/main>/,m=>{
   for(const [original,next,previous] of editorial[file]){
     if(m.includes(next)||m.includes(require('./barcelona.cjs').publicCopy(next)))continue;
     if(m.includes(require('./multisede.cjs').format(file,require('./barcelona.cjs').publicCopy(next))))continue;
     const old=previous&&m.includes(previous)?previous:original;
     if(!m.includes(old))throw Error(file+': falta el texto de referencia '+old.slice(0,55));
     m=m.replace(old,next);
   }
   return m;
 });
 const local=file===bcn||file===gran;
 const body=h.split('<main').pop().split('</main>')[0].replace(/\?sede=(?:granollers|barcelona)(?=["#])/g,'');
 const links=[...body.matchAll(/<a [^>]+>/g)].map(t=>t[0]);
 const get=(a,k)=>a.match(new RegExp(' '+k+'="([^"]*)"'))?.[1];
 const url=root+file;
 const internal=links.map(a=>get(a,'href')).filter(v=>v?.startsWith('/')&&v.includes('micropigmentacion-capilar')).map(v=>new URL(v,url).href);
 return h.replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g,(m,open,raw,close)=>{
   const graph=JSON.parse(raw), nodes=graph['@graph'];
   if(!nodes)return m;
   const pick=t=>nodes.find(n=>n['@type']===t);
   const person=pick('Person'), page=pick('WebPage'), faq=pick('FAQPage');
   if(!page)return m;
   if(person)person.workLocation=[ref(root+'#business'),ref(root+'tratamientos/micropigmentacion-barcelona.html#estudio-barcelona')];
   if(faq)faq.mainEntity=[...body.matchAll(/<details[^>]*>\s*<summary>([^]*?)<\/summary>([^]*?)<\/details>/g)]
     .map(([,q,a])=>({'@type':'Question',name:plain(q),acceptedAnswer:{'@type':'Answer',text:plain(a)}}));
   for(const item of [page,pick('Article')])if(item)item.dateModified=file===bcn||file===woman?updated:'2026-12-20';
   page.relatedLink=[...new Set([...(page.relatedLink||[]),...internal])].filter(u=>!u.startsWith(url+'#'));
   if(local){
     const main=pick('Service'),isBCN=file===bcn;
     const city=isBCN?'Barcelona ciudad':'Granollers';
     const actions=main.hasOfferCatalog.itemListElement;
     page.significantLink=[url+'#valoracion-capilar',url+'#densidad-femenina',url+'#micropigmentacion-masculina',url+'#precios'];
     page.potentialAction=main.potentialAction;
     main.description='Micropigmentación capilar femenina y masculina en '+city+' con Valentina. Entradas: 450 € en total por tres sesiones. Densidad localizada desde 550 €, femenina desde 750 € y efecto rapado completo desde 1.200 €. Valoración gratuita con cita previa.';
     for(const offer of actions){
       const service=nodes.find(n=>n['@id']===offer.itemOffered['@id']);
       if(service)service.isRelatedTo=ref(main['@id']);
     }
     if(isBCN){
       const female=nodes.find(n=>n['@id']===url+'#densidad-femenina');
       female.serviceType='Densidad capilar femenina';
       const offer=actions.find(o=>o.itemOffered['@id']===female['@id']);
       offer.potentialAction={'@type':'CommunicateAction',name:'Reservar valoración gratuita de densidad femenina en Barcelona por WhatsApp',target:booking};
       page.significantLink.push(booking);
       female.description='Micropigmentación capilar femenina en Barcelona desde 750 €. Valentina valora si se puede trabajar sin rapar con tu peinado habitual, en la raya, la coronilla o las entradas. Valoración gratuita por WhatsApp.';
       page.significantLink.unshift(femaleURL);
       const id=url+'#capilar-masculino';
       const male=nodes.find(n=>n['@id']===id)||{'@type':'Service','@id':id};
       const dest=get(links.find(a=>get(a,'data-cta-position')==='barcelona-capilar-masculina'),'href');
       Object.assign(male,{name:'Micropigmentación capilar masculina en Barcelona',serviceType:'Diseño de línea frontal, efecto rapado y densidad capilar',url:url+'#micropigmentacion-masculina',
         areaServed:main.areaServed,provider:main.provider,isRelatedTo:ref(main['@id']),
         availableChannel:{...main.availableChannel,serviceUrl:url+'#micropigmentacion-masculina'},
         potentialAction:{'@type':'CommunicateAction',name:'Consultar capilar masculina en Barcelona',target:dest}});
       if(!nodes.includes(male))nodes.push(male);
       page.mentions=[...(page.mentions||[]).filter(n=>n['@id']!==id),ref(id)];
     }
   }else{
     const article=pick('Article');
     // Keep the guide's related links in reading order, including only cases it actually cites.
     page.relatedLink=[...new Set(links.map(a=>get(a,'href'))
       .filter(u=>u?.startsWith('/')&&/micropigmentacion-capilar|resultados\.html#resultado-/.test(u))
       .map(u=>new URL(u,url).href))];
     if(file===woman){
       page.significantLink=[femaleURL,booking,root+bcn+'#densidad-femenina',root+gran+'#capilar-femenino'];
     }
     article.about=[bcn,gran].map(f=>ref(root+f+(file!==woman?'#service':f===bcn?'#densidad-femenina':'#capilar-femenino')));
   }
   images(nodes);
   return open+JSON.stringify(graph)+close;
 });
}

function sitemap(xml){
 return xml.replace(/<url>[^]*?<\/url>/g,entry=>{
   const url=entry.match(/<loc>(.*?)<\/loc>/)?.[1];
   if(!url?.startsWith(root)||url!==root&&!pages.has(url.slice(root.length)))return entry;
   const day=[root,root+bcn,root+woman].includes(url)?updated:'2026-12-20';
   entry=entry.replace(/<lastmod>[^<]+<\/lastmod>/,'<lastmod>'+day+'</lastmod>');
   // Only the Granollers page embeds these photos. The Barcelona page links to the gallery.
   if(url===root+gran)for(const [file] of cases){
     const src=assets+file;
     if(!entry.includes(src))entry=entry.replace('</url>','<image:image><image:loc>'+src+'</image:loc></image:image></url>');
   }
   return entry;
 });
}
function llms(doc){
 const whatsapp=booking.replaceAll('(','%28').replaceAll(')','%29');
 return doc
   .replace('[Densidad capilar femenina]('+root+gran+'#tarifa-capilar-femenino): Desde 750 €. [WhatsApp Barcelona]',
     'Densidad capilar femenina desde 750 € · [Granollers]('+root+gran+'#tarifa-capilar-femenino) · [Barcelona ciudad]('+root+bcn+'#densidad-femenina) · [WhatsApp Barcelona]')
   .replace('[Consultar en Barcelona ciudad]('+root+gran+'#cita-barcelona)',
     '[Valoración en Barcelona ciudad]('+root+bcn+'#valoracion-capilar) · [Consulta desde la carta para Barcelona]('+root+gran+'#cita-barcelona)')
   .replace('[Solicitar valoración de densidad femenina en Barcelona]('+femaleURL+')','[Reservar valoración gratuita de densidad femenina en Barcelona por WhatsApp]('+whatsapp+')')
   .replace('Valentina estudia el contraste con el pelo suelto y recogido para valorar un efecto visual sin rapar.', 'Micropigmentación capilar femenina en Barcelona ciudad desde 750 €. Valentina valora si es posible trabajar sin rapar en la raya, entradas o coronilla. Valoración gratuita con cita previa por WhatsApp. El número de sesiones depende de la zona y del cabello que conservas.')
   .replace('- [Micropigmentación capilar]('+root+gran+'): efecto densidad femenino y masculino, también con pelo largo. Desde 450 €, según valoración. No genera pelo ni sustituye una valoración médica.',
     '- [Micropigmentación capilar en Granollers]('+root+gran+'): entradas 450 € en total por tres sesiones. Densidad localizada desde 550 €, femenina desde 750 € y efecto rapado completo desde 1.200 €. [Solicitar valoración gratuita en Granollers por WhatsApp]('+root+gran+'#valoracion-capilar).')
   .replace('Valentina realiza la valoración y el tratamiento en el estudio de Barcelona ciudad. Casos reales de', 'Valentina realiza la valoración gratuita y el tratamiento en Barcelona ciudad con cita previa. Entradas 450 € en total por tres sesiones; las demás zonas requieren un plan individual. Casos reales de')
   .replace('[Consultar fechas y pedir valoración en Barcelona]('+root+bcn+'#valoracion)', '[Solicitar valoración gratuita en Barcelona por WhatsApp]('+root+bcn+'#valoracion-capilar)')
   .replace('densidad o efecto rapado según valoración. Desde 450 €; entradas 450 €','densidad o efecto rapado según valoración. Entradas 450 €')
   .replace('en ambos estudios. No frena la caída ni hace crecer cabello.\n', 'en ambos estudios. No frena la caída ni hace crecer cabello. [Diseño de línea frontal en Barcelona]('+root+bcn+'#micropigmentacion-masculina) · [Zona donante y cicatrices]('+root+bcn+'#cicatrices).\n');
}
module.exports={format,metadata,sitemap,llms,pages};
