'use strict';
// Segunda pasada: preguntas reales y enlaces a los tratamientos ya publicados.
// No modifica títulos, navegación, componentes ni tarifas.
const base='https://nohuska.com/';
const ref=id=>({'@id':id});
const route=(key,hash='')=>'/tratamientos/'+key+'-granollers.html'+hash;
const link=(key,label,hash)=>'<a href="'+route(key,hash)+'">'+label+'</a>';
const face='limpieza-facial-coreana',men='nohuska-men',brow='micropigmentacion-cejas';
const lam='nohuska-natural-brow',tint='tinte-hibrido-cejas',ext='extensiones-pestanas';
const lift='lifting-pestanas',gaze='nohuska-korean-gaze';
const questions={
 'cejas-granollers':{
  '¿Qué diferencia hay entre el laminado y la micropigmentación?':
    'Si tienes cejas rebeldes, el '+link(lam,'laminado sin tinte','#laminado-sin-tinte')+' orienta el pelo que ya tienes. Si es claro y solo buscas definición, puedes elegir '+link(tint,'tinte híbrido')+'. Cuando hay huecos sin pelo, el laminado no los rellena: valoramos trazos de '+link(brow,'microblading','#microblading')+' o un sombreado con '+link('powder-brows','Powder Brows')+'.',
  '¿Qué diferencia hay entre el nanoblading y el microblading?':
    'Ambas técnicas dibujan pelo a pelo. El nanoblading manual permite trazos especialmente finos. Si una ceja parece más alta que la otra, Valentina estudia primero la expresión y el diseño de ambas. Puedes comparar <a href="/resultados.html#resultado-1">un antes y después de nanoblading</a> antes de decidir.',
  '¿Se puede corregir una micropigmentación antigua?':
    'Depende del color, la forma y la saturación del pigmento. Para valorar una '+link(brow,'corrección de cejas','#correccion')+', indica cuándo te las hiciste y cómo se ven hoy sin maquillaje. No equivale al repaso de un trabajo de Nohuska.'
 },
 'nohuska-natural-brow-granollers':{
  '¿También para hombre?':'Sí, con los mismos precios. Si el pelo crece hacia abajo, adaptamos la dirección sin afinar la ceja. Si solo quieres limpiar el contorno, puedes pedir '+link(men,'mantenimiento de cejas masculino','#diseno-masculino')+'. Para cambiar la forma, el '+link(men,'diseño Premium','#diseno-premium')+' incluye visagismo y depilación.'
 },
 'tinte-hibrido-cejas-granollers':{
  '¿Cambia la dirección del pelo?':'No. El tinte da color. Si el pelo crece en varias direcciones, puedes elegir '+link(lam,'laminado sin tinte','#laminado-sin-tinte')+' para peinarlo o '+link(lam,'Natural Brow™','#natural-brow-con-tinte')+' para combinar laminado y color. Si apenas tienes pelo en una zona, conviene valorar primero los huecos.'
 },
 'powder-brows-granollers':{
  '¿Powder Brows es lo mismo que microblading?':'No. Powder Brows crea un sombreado suave. El '+link(brow,'microblading','#microblading')+' dibuja trazos que imitan el pelo y la '+link(brow,'técnica mixta','#tecnica-mixta')+' combina trazos y sombra. La elección depende de tu piel, del pelo que conservas y del acabado que prefieres.',
  '¿Se puede realizar sobre micropigmentación anterior?':'Antes de sombrear hay que valorar la forma y el pigmento que queda. Para consultar una '+link(brow,'corrección','#correccion')+', envía una foto actual sin filtros e indica cuándo te hiciste las cejas. No todos los trabajos se pueden cubrir.'
 },
 'pestanas-granollers':{
  '¿Lifting coreano o extensiones de pestañas?':'Si tienes las pestañas rectas, el '+link(lift,'lifting coreano de pestañas')+' abre la mirada sin añadir fibras. Si ya te gusta la curva y solo quieres color, hay varios tonos de '+link('pestanas','tinte de pestañas','#tinte-pestanas')+' (10 €). Para añadir longitud o densidad, compara '+link(ext,'Click Lash','#click-lash')+' y '+link(ext,'extensiones pelo a pelo','#pelo-a-pelo')+'.'
 },
 'extensiones-pestanas-granollers':{
  '¿Puedo elegir un efecto natural?':'Sí. Para un efecto natural seguimos la dirección de tus pestañas con fibras individuales. Para un efecto máscara, Valentina ajusta el volumen y la curva a tu pestaña. Si es para una boda o un evento, dinos la fecha y qué acabado te gusta de este <a href="/resultados.html#resultado-6">trabajo de extensiones</a>.',
  '¿También ofrecéis lifting?':'Sí. Si prefieres realzar tu pestaña sin fibras, el '+link(lift,'lifting coreano')+' trabaja la curvatura natural. Si también quieres definir las cejas, '+link(gaze,'Korean Gaze™')+' combina Natural Brow™ y lifting con tinte vegano. No incluye extensiones.'
 },
 'nohuska-korean-gaze-granollers':{
  '¿Es micropigmentación?':'No. Korean Gaze™ trabaja el pelo natural de cejas y pestañas en una misma visita, sin micropigmentación ni extensiones. Si quieres añadir longitud con fibras, compara el <a href="/guias/lifting-o-extensiones-pestanas.html">lifting y las extensiones</a> antes de elegir.'
 },
 'lifting-pestanas-granollers':{
  '¿Qué diferencia hay entre lifting y extensiones de pestañas?':'Si tus pestañas son rectas o crecen hacia abajo, el lifting realza su curva sin añadir fibras. Si son cortas, Valentina valora qué elevación es posible sin forzar el rizo. Para añadir longitud, compara <a href="/guias/lifting-o-extensiones-pestanas.html">lifting y extensiones</a> o consulta la '+link(ext,'primera puesta pelo a pelo','#pelo-a-pelo')+'.'
 },
 'lifting-o-extensiones-pestanas':{
  '¿Qué diferencia hay entre lifting y extensiones?':'El lifting curva tu pestaña; las extensiones añaden fibras. Para una boda o un evento, indica la fecha y si buscas un efecto discreto o de máscara. Compara el <a href="/resultados.html#resultado-5">lifting con tinte</a> y las <a href="/resultados.html#resultado-6">extensiones</a> en dos trabajos de Nohuska.'
 },
 'limpieza-facial-coreana-granollers':{
  '¿La limpieza facial coreana ayuda a reducir los poros?':'Si te preocupan los puntos negros o notas la piel apagada, Valentina valora si conviene realizar extracciones durante la higiene. Limpiar las impurezas puede mejorar el aspecto de los poros, pero no cambia su tamaño de forma permanente.',
  '¿Qué masajes incluye el ritual?':'Los 50 € de K-Beauty Luxury Facial incluyen masaje facial, masaje cervical y masaje capilar. No necesitas contratar un extra para disfrutar de los tres. El '+link(face,'Dermaplaning','#dermaplaning')+' es un complemento opcional para retirar el vello fino.'
 },
 'limpieza-facial-coreana-que-es':{
  '¿Cada cuánto conviene hacerla?':'No hay una pauta única. Para tu primera limpieza de cutis, cuenta qué usas en casa y cómo notas la piel después de lavarte. Si buscas varias sesiones, consulta las diferencias entre los '+link(face,'programas faciales','#programas')+' y los bonos de '+link(face,'Dermapen','#dermapen')+' antes de elegir. La higiene se puede reservar por separado.'
 },
 'centro-estetica-granollers':{
  '¿Por qué elegir un centro de estética especializado?':'Para comparar centros, mira trabajos con un punto de partida parecido al tuyo y qué incluye la cita. En Nohuska, <a href="/valentina.html#valentina">Valentina</a> valora tu piel y tu pelo natural antes de definir la mirada o elegir un ritual facial. Puedes leer <a href="/index.html#opiniones">opiniones del estudio</a> y pedir orientación sin compromiso.'
 },
 'cejas-valles-oriental':{
  '¿Dónde se realizan los tratamientos?':'En Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers. Si vienes de Canovelles, Bellavista o Corró d’Avall y no sabes si necesitas diseño o mantenimiento, cuéntanos qué forma te gustaría conservar antes de reservar.'
 },
 'pestanas-valles-oriental':{
  '¿Dónde se realizan los tratamientos?':'En Avinguda Sant Esteve, 40, Granollers, con cita previa. Si vienes desde La Torreta, Montornès del Vallès o Vilanova del Vallès para un evento, indica la fecha y si buscas curvatura o más longitud para que podamos orientarte.'
 },
 'limpieza-facial-valles-oriental':{
  '¿Sirve para piel sensible?':'Cuéntanos qué productos usas y si notas tirantez o irritación. Valentina adapta la higiene al estado de tu piel o te indica si es mejor esperar. Puedes pedir una '+link(face,'valoración gratuita de la piel','#valoracion-piel')+' antes de reservar.'
 }
};
const passages={
 'cejas-valles-oriental':[
   ['<h2>No todas las cejas necesitan micropigmentación.</h2>','<h2>¿Diseño, laminado o pigmento?</h2>'],
   ['Una ceja con pelo suficiente puede mejorar con diseño, depilación, laminado o tinte. Cuando existen zonas con poca densidad, asimetrías o se busca una definición más duradera, valoramos micropigmentación y Powder Brows.',
    'Si una ceja parece más alta, Valentina estudia primero el gesto y el crecimiento del pelo. Para recuperar visualmente la forma sin agujas, compara diseño, laminado y tinte. Si hay huecos sin pelo, se valora la micropigmentación.']
 ],
 'limpieza-facial-coreana-que-es':[
   ['No es una receta idéntica para todas las pieles. El enfoque coreano trabaja por fases y pone el diagnóstico, la constancia y una rutina sencilla por delante de las promesas rápidas.',
    '¿Es tu primera limpieza de cutis? Valentina te explica cómo adapta la higiene facial coreana a tu piel y cuándo merece la pena añadir un complemento.'],
   ['La guía responde qué es este cuidado; la ficha del tratamiento reúne lo que incluye la cita, la ubicación y la consulta de disponibilidad. No son dos servicios distintos ni se reservan por separado.',
    'Si notas la piel apagada y te apetece desconectar, el ritual ya incluye los tres masajes. Para retirar también el vello fino, elige Silk Skin Ritual. Si lo que buscas es empezar una rutina coreana en casa, el asesoramiento se reserva aparte.']
 ],
 'limpieza-facial-coreana-granollers':[
   ['Descubre los programas exclusivos de cuidado facial de Nohuska. Una combinación de belleza coreana, renovación cutánea y cuidado personalizado para acompañar la evolución de tu piel.',
    'Ambos programas parten de Silk Skin Ritual. Luxury suma una sesión de Dermapen facial; Diamond, tres y una rutina coreana. Valentina valora tu piel antes de elegir contigo.']
 ],
 'limpieza-facial-valles-oriental':[
   ['Si buscas limpieza facial desde otro municipio del Vallès Oriental, consulta disponibilidad antes de desplazarte. La sesión se realiza en Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers.',
    'Si vienes de La Garriga, L’Ametlla del Vallès o Santa Eulàlia de Ronçana, reserva alrededor de una hora para la higiene facial, además del trayecto. Te atendemos en Avinguda Sant Esteve, 40, 08402 Granollers.'],
   ['El enfoque <strong>K-Beauty</strong> no significa acumular productos. En Nohuska se traduce en trabajar por fases, cuidar la barrera y construir una rutina constante que puedas mantener. La selección del protocolo se adapta al diagnóstico y no a una tendencia genérica.',
    'Para tu primera limpieza de cutis <strong>K-Beauty</strong>, cuéntanos qué notas al lavarte la cara y qué productos usas. Si quieres empezar una rutina coreana en casa, el asesoramiento cosmético es un servicio distinto de la higiene en cabina.']
 ],
 'nohuska-men-granollers':[
   ['<p class="program-text">Diseño de cejas Premium y ritual facial K-Beauty.</p>',
    '<p class="program-text">Diseño de cejas Premium y '+link(face,'ritual facial K-Beauty','#ritual')+'.</p>'],
   ['<a href="/tratamientos/micropigmentacion-cejas-granollers.html">Nanoblading</a>',
    link(brow,'Nanoblading','#nanoblading')]
 ]
};
const regions={
 'cejas-valles-oriental':['Canovelles','Les Franqueses del Vallès','Cardedeu','Llinars del Vallès','Sant Celoni','Mollet del Vallès','Parets del Vallès','Montmeló'],
 'pestanas-valles-oriental':['La Roca del Vallès','Vilanova del Vallès','Montornès del Vallès','Martorelles','Canovelles','Les Franqueses del Vallès','Cardedeu'],
 'limpieza-facial-valles-oriental':['Canovelles','Les Franqueses del Vallès','La Roca del Vallès','La Garriga','L’Ametlla del Vallès','Santa Eulàlia de Ronçana','Lliçà d’Amunt','Lliçà de Vall','Bigues i Riells del Fai','Caldes de Montbui']
};
const keyOf=file=>file.split('/').pop().replace(/\.html$/,'');
function copy(file,html){
 const key=keyOf(file);
 for(const [from,to] of passages[key]||[]){
   if(!html.includes(from))throw Error(file+': falta el texto de '+from.slice(0,40));
   html=html.replace(from,to);
 }
 for(const [q,answer] of Object.entries(questions[key]||{})){
   const marker='<summary>'+q+'</summary><p>',start=html.indexOf(marker);
   if(start<0)throw Error(file+': falta '+q);
   const end=html.indexOf('</p>',start);
   if(end<0||html.slice(start,end).includes('</details>'))throw Error(file+': HTML de respuesta inesperado');
   html=html.slice(0,start+marker.length)+answer+html.slice(end);
 }
 return html;
}
const service=(key,hash='service')=>base.slice(0,-1)+route(key,'#'+hash);
const founders=['Diseño de cejas y visagismo','Natural Brow™','Lifting coreano de pestañas','Extensiones de pestañas','Higiene facial vegana K-Beauty'];
function enrich(nodes,web,url){
 const key=keyOf(url);
 if(url===base){
   const studio=nodes.find(x=>x['@id']===base+'#business');
   studio.founder.knowsAbout=[...new Set([...studio.founder.knowsAbout,...founders])];
   const categories=studio.hasOfferCatalog.itemListElement;
   for(const c of categories){
     if([face,ext,lift,gaze].some(t=>service(t)===c.url+'#service'))c['@id']=c.url+'#catalogo';
   }
   return;
 }
 if(!questions[key]&&!passages[key])return;
 const faq=nodes.find(x=>x['@type']==='FAQPage');
 for(const [name,answer] of Object.entries(questions[key]||{})){
   const q=faq?.mainEntity.find(x=>x.name===name);
   if(!q)throw Error('Falta la pregunta en el esquema de '+key+': '+name);
   q.acceptedAnswer.text=answer.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').trim();
 }
 const services=nodes.filter(x=>x['@type']==='Service');
 const person=base+'#valentina',business=base+'#business';
 const founder={...ref(person),'@type':'Person',name:'Valentina',url:base+'valentina.html#valentina',worksFor:ref(business),jobTitle:'Fundadora de Nohuska Beauty Lab'};
 if(services.length||key==='centro-estetica-granollers'){
    if(!nodes.some(x=>x['@id']===person))nodes.push(founder);
    web.mentions=[...(web.mentions||[]),ref(person)];
 }
 const primary=services.find(x=>x['@id']===url+'#service');
 if(regions[key]){
   // Origen de la clientela, no sucursales ni ubicaciones del tratamiento.
   primary.audience={'@type':'Audience',geographicArea:regions[key].map(name=>({'@type':'City',name}))};
   const target=key.startsWith('cejas')?'cejas':key.startsWith('pestanas')?'pestanas':face;
   primary.availableChannel={...primary.availableChannel,'@type':'ServiceChannel',
     serviceUrl:base.slice(0,-1)+route(target,target===face?'#reservar':'#carta')};
   primary.isRelatedTo=ref(service(target));
 }
 relateServices(key,services);
 // Misma identidad para el catálogo enlazado desde portada y la ficha.
 if([lift,ext,gaze,face].includes(key.replace(/-granollers$/,'')))web.mentions.push(ref(url+'#catalogo'));
 const links=[...Object.values(questions[key]||{}),...(passages[key]||[]).map(x=>x[1])];
 const added=links.flatMap(text=>[...text.matchAll(/href="(\/[^"]+)"/g)].map(m=>new URL(m[1],base).href));
 if(added.length)web.relatedLink=[...new Set([].concat(web.relatedLink||[],added))];
}
function relateServices(key,services){
 const related=(id,...other)=>{
    const node=services.find(x=>x['@id']===id);
    const prev=[].concat(node.isRelatedTo||[]);
    node.isRelatedTo=[...prev,...other.filter(o=>!prev.some(x=>x['@id']===o)).map(ref)];
 };
 const skin=id=>service(face,id),male=id=>service(men,id);
 if(key===men+'-granollers'){
   related(male('diseno-premium'),male('men-essential'),male('diseno-masculino'),service(brow));
   related(male('men-essential'),male('diseno-premium'),male('facial'));
   related(male('men-diamond'),skin('dermapen'),male('facial'));
 }
 if(key===face+'-granollers'&&services.some(x=>x['@id']===skin('dermaplaning'))){
   related(skin('dermaplaning'),skin(),skin('programas'));
   related(skin('dermapen'),skin('valoracion-piel'),skin('programas'));
   related(skin('programas'),skin('dermaplaning'),skin('dermapen'),skin('rutina'));
   related(skin('rutina'),skin('valoracion-piel'));
 }
 if(key===ext+'-granollers')related(service(ext,'click-lash'),service(ext,'pelo-a-pelo'),service(ext,'volumen'));
 if(key===tint+'-granollers')related(service(tint,'tinte-cejas-solo'),service(lam,'laminado-sin-tinte'));
 if(key==='cejas-granollers')related(service('cejas','diseno-cejas'),service(lam,'laminado-sin-tinte'),service(tint,'tinte-cejas-solo'));
}
module.exports={copy,enrich,relateServices};
