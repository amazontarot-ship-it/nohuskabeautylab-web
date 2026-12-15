'use strict';
// Una ficha comercial, una guía y una página de procedencia. Sin duplicar la sede.
const home='https://nohuska.com/', file='tratamientos/micropigmentacion-labios-granollers.html';
const area='tratamientos/micropigmentacion-labios-barcelona.html', guide='guias/micropigmentacion-labios-curacion-cuidados.html';
const url=home+file, path='/'+file, updated='2026-12-15', pages=new Set([file,area,guide]);
const cards={
 [file]:['Micropigmentación de labios en Granollers | Nohuska',
 'Micropigmentación labial en Granollers: Lip Blush, Candy Lips y Powder Lips 285 €, Labios 3D 325 €, Dark Lips desde 350 €. Valoración gratuita por WhatsApp.']
};
const rates=[
 ['lip-blush','Lip Blush',285,'Un velo de color para labios pálidos y un acabado natural.'],
 ['candy-lips','Candy Lips',285,'Color más vivo y efecto maquillaje.'],
 ['powder-lips','Powder Lips',285,'Color difuminado con efecto acuarela.'],
 ['labios-3d','Labios 3D',325,'Definición del contorno y dimensión visual, sin aumentar el volumen físico.'],
 ['dark-lips','Dark Lips',350,'Neutralización de labios oscuros según valoración. Puede requerir más de una sesión.'],
 ['repaso-labios','Repaso de labios',60,'A las 6–8 semanas si es necesario. No incluido en la sesión inicial.'],
 ['neutralizacion-adicional','Sesión adicional de neutralización',150,'Sesión adicional de Dark Lips, no la primera.'],
 ['retoque-anual-labios','Retoque anual de labios',175,'Renovación del color.'],
 ['valoracion-gratuita','Valoración de micropigmentación labial',0,'Valoración personalizada gratuita y sin compromiso.']
];
const reviewURL='https://www.google.com/maps/place/Nohuska+Beauty+Lab/@41.6034399,2.2902363,17z/data=!3m1!4b1!4m6!3m5!1s0x12a4c77ebd55dc5b:0x75c96dffffd853b8!8m2!3d41.6034399!4d2.2902363!16s%2Fg%2F11zyp2xncd';
const consult='Hola, Nohuska. Me gustaría reservar una valoración gratuita para micropigmentación de labios. ¿Qué disponibilidad tenéis?';
const book='Hola, Nohuska. Quiero reservar una cita para micropigmentación de labios en Granollers. ¿Qué disponibilidad tenéis?';
const wa=txt=>'https://wa.me/34624011715?text='+encodeURIComponent(txt);
const plain=s=>s.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').trim();
const link=(href,text,attrs='')=>'<a href="'+href+'" style="color:inherit;text-decoration:inherit"'+attrs+'>'+text+'</a>';
function contact(intent,text){
 const advice=intent==='valuation';
 return '<a class="btn '+(advice?'btn--ink':'btn--line')+'" data-fixed-consultation="" data-preserve-label="" data-service="micropigmentacion-labios" data-cta-position="hero-labios-'+intent+'" data-contact-intent="'+intent+'" href="'+wa(advice?consult:book)+'" target="_blank" rel="noopener noreferrer" aria-label="'+(advice?'Solicitar valoración gratuita de micropigmentación de labios':'Reservar micropigmentación de labios en Granollers')+' por WhatsApp (pestaña nueva)">'+text+'</a>';
}
function techniqueContact([id,name,price]){
 const intent=id==='dark-lips'?'valuation':'appointment';
 const message=intent==='valuation'?'Hola, Nohuska. Quisiera una valoración gratuita de Dark Lips (desde 350 €) en Granollers. ¿Qué disponibilidad tenéis?':
  'Hola, Nohuska. Quiero reservar '+name+' ('+price+' €) en Granollers. ¿Qué disponibilidad tenéis?';
 return {intent,href:wa(message)};
}
function technique(rate){
 const [id,name]=rate, {intent,href}=techniqueContact(rate);
 return link(href,name,' id="'+id+'" data-service="'+id+'" data-contact-intent="'+intent+'" data-fixed-consultation="" data-cta-position="tecnica-labios" target="_blank" rel="noopener noreferrer" aria-label="'+(intent==='valuation'?'Solicitar valoración de ':'Reservar ')+name+' por WhatsApp (pestaña nueva)"');
}
function faq(html,question,answer){
 const start='<summary>'+question+'</summary><p>', i=html.indexOf(start),end=html.indexOf('</p></details>',i);
 if(i<0||end<0)throw Error('Pregunta labial no encontrada: '+question);
 return html.slice(0,i+start.length)+answer+html.slice(end);
}
function landing(html,reviews){
 const targets=rates.slice(0,5).map(technique);
 html=html.replace(/<p class="lead">Color y forma propios,[^]*?<\/div>/,
    '<p class="lead" id="reservar">Micropigmentación de labios en Granollers '+link('#precios','desde 285 €',' aria-label="Ver precios de micropigmentación labial desde 285 €"')+'.</p>\n<div class="actions" id="valoracion-gratuita">'+contact('valuation','Valoración gratuita')+contact('appointment','Reservar cita')+'</div>')
  .replace('fetchpriority="high" src="/assets/rediseno/img/labios-micropigmentacion-proceso.jpg"', 'fetchpriority="high" width="541" height="673" src="/assets/rediseno/img/labios-micropigmentacion-proceso.jpg"')
  .replace('Elegimos la técnica y el tono según tu piel y el color natural de tus labios.', 'Valentina estudia el tono de tus labios y diseña el contorno contigo.')
  .replace('<div class="grid-3">','<div class="grid-3" id="resultados">')
  .replace('Color y definición sin maquillaje, con el tono elegido para ti. Arriba antes, abajo recién hecho.',link('/resultados.html#r-labios','Caso de Nohuska: antes y recién hecho.')+' El color aún debe suavizarse.')
  .replace('Para labios oscuros o con tonos violáceos: la colorimetría neutraliza el tono y devuelve un rosado natural.', 'Para tonos marrones o violáceos. Valoramos el color de partida y si conviene neutralizarlo.')
  .replace('Los labios cambian mucho durante la curación.', 'El color cambia durante la '+link('/'+guide,'cicatrización')+'.')
  .replace('id="carta"><div class="container">','id="carta"><div class="container" id="precios">')
  .replace('Lip Blush · Candy Lips · Powder Lips</span>',targets.slice(0,3).join(' · ')+'</span>')
  .replace('class="name">Labios 3D</span>','class="name">'+targets[3]+'</span>')
  .replace('class="name">Dark Lips · Neutralización</span>','class="name">'+targets[4]+' · Neutralización</span>')
  .replace('Diseño y tono personalizados</span>','Diseño y tono personalizados · repaso aparte</span>')
  .replace('Pulsa el precio para consultar por WhatsApp. Confirmamos el importe antes de empezar.', 'Elige el nombre de la técnica o pulsa el precio para pedir cita por WhatsApp.')
  .replace('Escríbenos qué quieres mejorar y qué día te va bien.','¿Dudas entre dos tonos? Valentina te orienta sin compromiso.')
  .replace(/(<a class="btn btn--white"[^>]*data-service="micropigmentacion-labios" href=")[^"]+"/,'$1'+wa(consult)+'" aria-label="Solicitar una valoración gratuita de labios por WhatsApp"')
  .replace(/<li>(\s*<span class="name">)(Repaso a las 6-8 semanas|Sesión adicional de neutralización|Retoque anual de labios)<\/span>/g,
    (_,gap,label)=>'<li id="'+rates.find(([,name])=>name===(label.startsWith('Repaso')?'Repaso de labios':label))[0]+'">'+gap+label+'</span>');
 const reputation=link(reviewURL,reviews.score+'/5 en '+reviews.count+' reseñas de Google',' target="_blank" rel="noopener"');
 html=faq(html,'¿Qué diferencia hay entre Lip Blush, Candy Lips y Powder Lips?',
   'Si buscas recuperar un tono rosado natural, '+link('#lip-blush','Lip Blush')+' aporta un velo de color. '+link('#candy-lips','Candy Lips')+' da un acabado más vivo y jugoso. '+link('#powder-lips','Powder Lips')+' difumina el color como una acuarela. Cada opción cuesta 285 €, sin repaso.');
 html=faq(html,'¿Qué es la micropigmentación de labios 3D?',
   'Si notas el contorno desdibujado, '+link('#labios-3d','Labios 3D')+' combina tonos y degradados para dar definición y dimensión visual. No añade volumen físico. La sesión cuesta 325 €.');
 html=faq(html,'¿Se pueden micropigmentar labios oscuros?',
   'Si el tono es marrón o violáceo, Valentina valora si conviene neutralizarlo con '+link('#dark-lips','Dark Lips')+' (desde 350 €). El número de sesiones depende de la evolución. Cada sesión adicional de neutralización cuesta 150 €.');
 html=faq(html,'¿El repaso está incluido?',
   'No. Si es necesario, el repaso se realiza a las 6–8 semanas y cuesta 60 €. El retoque anual de 175 € es un servicio distinto.');
 html=faq(html,'¿Qué diferencia hay entre Hydra Lips y la micropigmentación?',
   'Para hidratar, elige '+link('#hydra-lips','Hydra Lips')+'. Para dar color durante más tiempo o redefinir el contorno sin relleno, consulta la micropigmentación labial. Si dudas, pide una '+link('#valoracion-gratuita','valoración gratuita')+'.');
 html=faq(html,'¿La valoración tiene algún coste?',
   'Es gratuita y sin compromiso. Valentina te orienta sobre el tono y la técnica en Avinguda Sant Esteve, 40, Granollers. Si vienes del Vallès Oriental, '+inTextContact('valuation','pide cita antes de desplazarte')+'.');
 html=faq(html,'¿Cuánto cuesta la micropigmentación de labios?',
   'En Nohuska Beauty Lab, Granollers, Lip Blush, Candy Lips y Powder Lips cuestan 285 €. Labios 3D: 325 €. Dark Lips: desde 350 €. Repaso no incluido: 60 € a las 6–8 semanas. '+inTextContact('appointment','Reservar micropigmentación labial')+'.');
 return html.replace('¿La valoración tiene algún coste?', '¿Dónde puedo pedir una valoración gratuita en Granollers?')
   .replace('Sí. En Nohuska, la tonalidad se selecciona mediante un estudio personalizado de colorimetría, teniendo en cuenta tu tono natural, tus facciones y tus preferencias.',
     'Sí. Valentina estudia tu tono natural y tus facciones contigo antes de elegir el color. Puedes ver '+link('#resultados','un trabajo real')+' y consultar las opiniones del estudio ('+reputation+', a '+reviews.checked+').');
}
const overview='tratamientos/guia-tratamientos-nohuska.html';
const general='tratamientos/micropigmentacion-granollers.html';
const province='tratamientos/micropigmentacion-barcelona.html';
const region='tratamientos/micropigmentacion-valles-oriental.html';
const connected=new Set(['index.html','valentina.html','resultados.html',overview,general,province,region]);
function inTextContact(intent,text){
 const label=intent==='valuation'?'Solicitar valoración gratuita de labios':'Pedir cita para micropigmentación labial';
 return link(wa(intent==='valuation'?consult:book),text,' data-service="micropigmentacion-labios" data-contact-intent="'+intent+'" data-preserve-label="" data-fixed-consultation="" data-cta-position="faq-labios" target="_blank" rel="noopener noreferrer" aria-label="'+label+' por WhatsApp (pestaña nueva)"');
}
function overviewLinks(html){
 const destinations=[
   ['Hydra Lips','/index.html#labios','hydra-lips'],['Candy Lips / Powder Lips',path,'precios'],
   ['Labios 3D',path,'labios-3d'],['Dark Lips',path,'dark-lips'],['Revisión y retoque de labios',path,'repaso-labios']
 ];
 for(const [label,old,id] of destinations){
   html=html.replace('href="'+old+'">'+label+' →','href="'+path+'#'+id+'">'+label+' →');
 }
 return html
   .replace('Micropigmentación de labios: tarifa de referencia de <strong>285 €</strong>. Confirma la técnica y el alcance del presupuesto antes de reservar.',
     link(path+'#lip-blush','Lip Blush')+', Candy Lips o Powder Lips: <strong>285 €</strong> cada uno. Repaso aparte. '+link(path+'#reservar','Pide cita en Granollers')+' o solicita tu '+link(path+'#valoracion-gratuita','valoración gratuita')+'.')
   .replace('Trabajo de matices para aportar dimensión visual respetando el volumen real.', 'Matices y degradados para definir el contorno sin añadir volumen. 325 €.')
   .replace('Valoración específica para armonizar visualmente labios con pigmentación irregular u oscura.', 'Neutralización de labios oscuros desde 350 €. Valoramos tu tono antes de empezar.')
   .replace('Revisión del color curado antes de decidir intensidad y zonas a refrescar.', 'Repaso a las 6–8 semanas: 60 €. '+link(path+'#retoque-anual-labios','Retoque anual')+': 175 €.');
}
function copy(f,html,reviews){
 if(f===overview)return overviewLinks(html);
 if(f===province)return html.replace('Tono, propuesta y condiciones según la valoración del labio y de trabajos anteriores.',
   'Lip Blush, Candy Lips o Powder Lips. Citas en Granollers. Repaso aparte.');
 if(f===file)return landing(html,reviews);
 if(f===guide){
   html=html.replace('<h1>Micropigmentación de labios: curación y cuidados</h1>', '<h1>Labios: curación y cuidados</h1>')
     .replace('Guía profesional · actualizada en septiembre de 2026','Guía profesional · actualizada en diciembre de 2026')
     .replace('Servicio de labios en Granollers','Micropigmentación de labios en Granollers')
     .replace('una micropigmentación labial, qué decisiones','una '+link(path,'micropigmentación labial')+', qué decisiones')
     .replace('>Valoración gratuita de micropigmentación labial en Granollers.</p>','>Consulta tu tono o '+link(path+'#reservar','pide cita para micropigmentación labial en Granollers')+'.</p>');
   return faq(html,'¿Lip Blush, Candy Lips y Powder Lips son iguales?',
    'No. Lip Blush aporta color natural, Candy Lips realza el tono y Powder Lips deja un acabado difuminado. En Granollers, '+link(path+'#precios','cada técnica cuesta 285 €')+', sin repaso. '+inTextContact('valuation','Pide una valoración gratuita')+'.');
 }
 if(f===area){
   html=html.replace('Guía completa de labios →','Micropigmentación labial en Granollers →')
    .replace('Si buscas Lip Blush, Candy Lips, Powder Lips o una valoración de neutralización, puedes realizar una primera consulta antes de desplazarte. Las citas de labios son en Nohuska Beauty Lab, Granollers.',
    'Si vienes de Barcelona o del Vallès Oriental, consulta el tono antes de desplazarte. Valentina realiza la '+link(path,'micropigmentación de labios en Granollers')+', con valoración gratuita.');
   html=faq(html,'¿Puedo consultar antes de desplazarme?',
    'Sí. Puedes '+link(path+'#valoracion-gratuita','solicitar una valoración gratuita')+' o '+link(path+'#reservar','pedir cita para tus labios')+' por WhatsApp. Confirma la hora antes de venir a Granollers.');
   return faq(html,'¿Qué técnicas trabajáis?',
    'Lip Blush, Candy Lips y Powder Lips: 285 €. Labios 3D: 325 €. Neutralización Dark Lips: desde 350 €. El repaso no está incluido. '+link(path+'#precios','Ver los precios de labios')+'.');
 }
 if(f==='index.html')return html.replace('id="labios" href=', 'id="labios" aria-label="Labios · Micropigmentación de labios en Granollers y cuidado Hydra Lips" href=');
 if(f==='valentina.html')return html.replace('>Micropigmentación labial y facial.</span>', '>'+link(path,'Micropigmentación labial')+' y facial.</span>');
 if(f==='resultados.html')return html.replace('href="'+file+'">Ver tratamiento y precios', 'href="'+file+'" aria-label="Ver tratamiento y precios de micropigmentación de labios en Granollers">Ver tratamiento y precios');
 if(f===general)return html.replace('Labios: 285 €; pecas:',link(path+'#precios','Labios')+': Lip Blush, Candy Lips o Powder Lips 285 €, Labios 3D 325 € y Dark Lips desde 350 €. '+link(path+'#reservar','Pedir cita de labios')+'. Pecas:');
 return html;
}
const ref=id=>({'@id':id});
const company=home+'#business';
const serviceId=url+'#service';
const catalogId=url+'#precios';
const action=(name,id,target)=>({'@type':'CommunicateAction',name,url:url+'#'+id,target});
const list=value=>value?[].concat(value):[];
// Las páginas de apoyo enlazan la misma entidad y las tarifas de la ficha.
// No reproducir importes en páginas que no los muestran.
function connect(f,nodes,web){
 if(!connected.has(f))return;
 web.mentions=[...list(web.mentions).filter(x=>x['@id']!==serviceId),ref(serviceId)];
 web.relatedLink=[...new Set([...list(web.relatedLink),url,catalogId,url+'#reservar'])];
 if(f==='index.html'){
   const catalog=nodes.find(x=>x['@id']===company).hasOfferCatalog.itemListElement.find(c=>c.url===url);
   catalog['@id']=catalogId;
   catalog.itemListElement=rates.map(([id])=>ref(url+'#oferta-'+id));
 }
 if(f==='resultados.html'){
   const examples=nodes.find(x=>x['@type']==='ItemList').itemListElement;
   for(const e of examples.filter(x=>x.name==='Micropigmentación de labios')){
     Object.assign(e.item,{'@id':e.item.contentUrl,about:ref(serviceId),url:e.url});
   }
 }
}
function enrich(page,nodes,web,html){
 const f=page.slice(home.length);
 connect(page===home?'index.html':f,nodes,web);
 if(!pages.has(f)&&f!==general)return;
 const faqNode=nodes.find(x=>x['@type']==='FAQPage');
 if(faqNode){
   const qas=[...html.matchAll(/<details\b[^>]*>\s*<summary[^>]*>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)];
   if(qas.length!==faqNode.mainEntity.length)throw Error('Revisar FAQ '+f);
   faqNode.mainEntity=qas.map(([,q,a])=>({'@type':'Question',name:plain(q),acceptedAnswer:{'@type':'Answer',text:plain(a)}}));
 }
 if(!pages.has(f))return;
 web.dateModified=updated;
 if(f===guide){
   const article=nodes.find(x=>x['@type']==='Article');
   article.dateModified=updated;
   Object.assign(article.about,ref(serviceId),{url,provider:ref(company)});
   web.relatedLink=[url,catalogId,url+'#reservar'];
   return;
 }
 const main=nodes.find(x=>x['@id']===page+'#service');
 const channel=main.availableChannel;
 Object.assign(channel.serviceLocation,{'@id':company,'@type':['BeautySalon','LocalBusiness'],telephone:'+34624011715',url:home,
   priceRange:'€€',image:home+'assets/espacio-nohuska-beauty-lab.webp'});
 channel.serviceUrl=url+'#reservar';
 if(f===area){
   main.description='Consulta desde Barcelona y el Vallès Oriental. Las citas de micropigmentación labial son en Granollers.';
   main.isRelatedTo=ref(serviceId);
   web.relatedLink=[url,catalogId,url+'#valoracion-gratuita',url+'#reservar'];
   return;
 }
 main.serviceType=['Micropigmentación de labios','Micropigmentación labial','Maquillaje semipermanente de labios'];
 main.alternateName.push('Micropigmentació de llavis a Granollers','Lip blush Granollers','Labios 3D','Dark Lips');
 main.potentialAction=[action('Solicitar valoración gratuita de labios','valoracion-gratuita',wa(consult)),
   action('Pedir cita de micropigmentación labial en Granollers','reservar',wa(book))];
 main.subjectOf=[ref(home+guide+'#article'),{'@type':'CollectionPage',url:home+'resultados.html#r-labios'}];
 main.description='En Granollers, Valentina personaliza el tono y el diseño de los labios. Valoración gratuita y solicitud de cita por WhatsApp.';
 main.image={'@type':'ImageObject',contentUrl:home+'assets/rediseno/img/micropigmentacion-labios-antes-recien-realizado-nohuska.png',caption:'Antes y recién realizado en Nohuska. No es el color cicatrizado.'};
 main.offers.description='Lip Blush, Candy Lips y Powder Lips: 285 € cada uno. Labios 3D: 325 €. Dark Lips: desde 350 €. Repaso aparte a las 6–8 semanas: 60 €.';
 main.offers.url=url+'#lip-blush';
 main.offers.seller=ref(company);
 main.offers.itemOffered=rates.slice(0,3).map(([id])=>ref(url+'#servicio-'+id));
 const offers=rates.map(([id,name,price,description],i)=>{
   const offer={'@type':'Offer','@id':url+'#oferta-'+id,name,description,url:url+'#'+id,seller:ref(company),
     itemOffered:{'@type':'Service','@id':url+'#servicio-'+id,name,description,provider:ref(company)}};
   if(i<5){
     const {intent,href}=techniqueContact(rates[i]);
     offer.potentialAction=action((intent==='valuation'?'Solicitar valoración de ':'Pedir cita para ')+name,id,href);
   }else if(id==='valoracion-gratuita')offer.potentialAction=main.potentialAction[0];
   if(id==='dark-lips')offer.priceSpecification={'@type':'PriceSpecification',minPrice:price.toFixed(2),priceCurrency:'EUR'};
   else Object.assign(offer,{price:price.toFixed(2),priceCurrency:'EUR'});
   return offer;
 });
 main.hasOfferCatalog={'@type':'OfferCatalog','@id':catalogId,name:'Micropigmentación labial',url:catalogId,itemListElement:offers};
 web.relatedLink=[home+guide,home+'resultados.html#r-labios',reviewURL];
}
module.exports={cards,pages,updated,copy,enrich,connected};
