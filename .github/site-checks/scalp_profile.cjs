'use strict';
// A single catalogue, two independent booking destinations. No street data for Barcelona.
const home='https://nohuska.com/',prefix='tratamientos/micropigmentacion-capilar-';
const bcn=prefix+'barcelona.html', gran=prefix+'granollers.html';
const woman='guias/micropigmentacion-capilar-mujer-densidad-entradas.html', guide='guias/micropigmentacion-capilar-precio-duracion-sesiones.html';
const pages=new Set([bcn,gran,woman,guide]);
const cards={
 [bcn]:['Micropigmentación capilar en Barcelona | Nohuska','Micropigmentación capilar en Barcelona ciudad con Valentina. Entradas: 450 € en total por 3 sesiones. Densidad femenina sin rapar. Pide valoración gratuita.'],
 [gran]:['Micropigmentación capilar en Granollers | Nohuska','Micropigmentación capilar en Granollers, Vallès Oriental. Entradas: 450 € por 3 sesiones. Densidad femenina y efecto rapado. Valoración gratuita con Valentina.']
};
const locations={barcelona:'Barcelona ciudad',granollers:'Granollers'};
const rates=[
 ['entradas','capilar-entradas','smp_entradas','Entradas',450],
 ['coronilla','capilar-coronilla','smp_coronilla','Coronilla',650],
 ['densidad','capilar-densidad','smp_densidad','Densidad capilar localizada',550],
 ['efecto-rapado','capilar-completa','smp_rapado','Micropigmentación capilar completa',1200],
 ['micropigmentacion-femenina','capilar-femenino','smp_mujer','Densidad capilar femenina',750],
 ['mantenimiento','capilar-mantenimiento','smp_mantenimiento','Mantenimiento anual',250],
 ['cicatrices','cicatrices-localizadas','smp_cicatrices','Camuflaje de cicatrices localizadas',297],
 ['cicatrices-fue','cicatrices-fue','smp_cicatrices','Camuflaje de cicatrices FUE',397],
 ['cicatriz-fut','cicatrices-fut','smp_cicatrices','Camuflaje de cicatriz FUT/FUSS',497],
 ['post-injerto','densificacion-injerto','smp_post_injerto','Densificación después de injerto capilar',597]
].map(([id,code,type,name,price],i)=>({id,code,type,name,price,label:(i?'Desde ':'')+(price===1200?'1.200':price)+' €'}));
const ref=id=>({'@id':id});
const field=(s,k)=>s.match(new RegExp(' '+k+'="([^"]*)"'))?.[1];
const plain=s=>s.replace(/<[^>]+>/g,'').replace(/&shy;/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const set=(a,k,v)=>field(a,k)!==undefined?a.replace(new RegExp(' '+k+'="[^"]*"'),' '+k+'="'+v+'"'):a.slice(0,-1)+' '+k+'="'+v+'">';
const wa='https://wa.me/34624011715?text=';
const amount=(i,text)=>'<a data-smp-rate="'+i+'" data-contact-intent="valuation" data-fixed-consultation="" data-cta-position="barcelona-'+rates[i].code+'" href="'+wa+'">'+text+'</a>';

function editorial(file,h){
 const ask=(route,label,id='valoracion-capilar')=>'<a href="/'+route+'#'+id+'">'+label+'</a>';
 if(file===woman||file===guide){
   const links='Valoración gratuita en '+ask(bcn,'Barcelona ciudad')+' o '+ask(gran,'Granollers')+'.';
   return h.replace(file===woman?'Valoración gratuita en Barcelona ciudad o Granollers.':'Valoración gratuita, límites claros y propuesta antes de reservar.',links)
     .replace('datetime="2026-12-14">14 de diciembre de 2026','datetime="2026-12-15">15 de diciembre de 2026');
 }
 if(file===gran){
   h=h.replace('<h2>Deja de esconder tu cabello.', '<h2 id="densidad-femenina">Deja de esconder tu cabello.')
    .replace('El presupuesto depende de la superficie, la complejidad y el número de sesiones. Incluye las sesiones previstas en el protocolo (habitualmente tres): no es un precio por sesión. Pulsa el precio para pedir tu valoración gratuita y presupuesto cerrado.',
    'Entradas: 450 € en total con las tres sesiones incluidas. Para las demás zonas, Valentina te indicará cuántas sesiones necesitas y el presupuesto antes de decidir. Pulsa el precio para pedir tu valoración gratuita en Granollers.')
    .replace('Desde 450 €. Para entradas, el precio es de 450 € en total e incluye las 3 sesiones del plan, no 450 € por sesión.', 'Entradas: 450 € en total por tres sesiones. Coronilla: desde 650 €. Densidad femenina: desde 750 €.')
    .replace('Avinguda Sant Esteve, 40, Granollers, en el Vallès Oriental.', 'Avinguda Sant Esteve, 40, 08402 Granollers, en el Vallès Oriental. Atención con cita previa.')
    .replace('¿Cuántas sesiones necesito?</summary><p>Habitualmente, el tratamiento se planifica en dos o tres sesiones, aunque pueden ser necesarias sesiones adicionales según la superficie, la piel y la retención del pigmento.', '¿Cuántas sesiones necesito?</summary><p>El tratamiento de entradas incluye tres sesiones por 450 € en total. En coronilla, densidad y otras zonas, el plan depende de la superficie, la piel y la evolución del pigmento.')
    .replace('Sí, en determinados casos y una vez completada la recuperación. Puede ayudar a mejorar visualmente la densidad o camuflar determinadas cicatrices, previa valoración y autorización médica cuando corresponda.',
     'Una vez completada la recuperación, distinguimos entre '+ask(gran,'densificación tras el injerto','post-injerto')+' y '+ask(gran,'camuflaje de cicatrices FUE o FUT/FUSS','cicatrices')+'. No todas las cicatrices son aptas. Valentina estudia el tejido y te indicará si hace falta autorización médica.')
    .replace('El resultado depende de cada caso.', 'El llamado «tatuaje capilar» o tricopigmentación simula folículos con pequeños puntos de pigmento. El resultado depende de cada caso.')
    .replace('Escríbenos qué quieres mejorar y qué día te va bien.', 'Pide tu valoración capilar en Granollers. Las fotos son opcionales.');
   for(const [section,id] of [['capilar-femenino','micropigmentacion-femenina'],['capilar-masculino','micropigmentacion-masculina'],['resultados-capilar','resultados'],['carta','precios']]){
     h=h.replace(new RegExp('(id="'+section+'"[^>]*>\\s*<div) class="container"'), '$1 id="'+id+'" class="container"');
   }
   return h;
 }
 const list=amount(0,'Entradas')+': 450 € en total por tres sesiones. '+amount(1,'Coronilla desde 650 €')+', '+amount(2,'densidad localizada desde 550 €')+' y '+amount(3,'efecto rapado completo desde 1.200 €')+'. La densidad capilar femenina sin rapar parte de 750 €. '+amount(5,'Mantenimiento anual desde 250 €')+'.';
 const scars='En la zona donante, Valentina distingue entre '+amount(6,'cicatrices localizadas desde 297 €')+', '+amount(7,'FUE desde 397 €')+' y '+amount(8,'FUT/FUSS desde 497 €')+'. La '+amount(9,'densificación después de un injerto parte de 597 €')+'. Solo se valoran tejidos recuperados y estables, con autorización médica cuando corresponda. No todas las cicatrices son aptas.';
 return h.replace('<h2 id="densidad-femenina">Densidad capilar femenina en Barcelona</h2>','<h2 id="densidad-femenina"><span id="micropigmentacion-femenina">Densidad capilar femenina en Barcelona</span></h2>')
  .replace('<h2>Efecto densidad o rapado: objetivos distintos.</h2>','<h2 id="micropigmentacion-masculina">Densidad o efecto rapado en hombres</h2>')
  .replace('El <strong>efecto rapado</strong> busca una apariencia de folículos con el cabello muy corto. La línea, el tono y la distribución se adaptan al patrón existente. No es el mismo objetivo que reforzar visualmente una zona entre pelo largo, ni se elige solo por ser mujer u hombre.',
    'Para un <strong>efecto rapado</strong> con el pelo muy corto, Valentina dibuja contigo la línea frontal. Lo que a veces se llama «tatuaje capilar» busca imitar los folículos, no dibujar un contorno continuo. La transición se adapta a tus entradas y al tono de tu cabello.')
  .replace('Qué fotos enviar</h3><p>Imágenes actuales con luz natural de la raya, las entradas o la zona de menor densidad, sin filtros. Si te tiñes, indica tu color habitual de raíz.', '¿Te apetece enviar una foto?</h3><p>Es opcional. Con luz natural y sin filtros, nos ayuda a orientarte antes de la cita. También puedes empezar con una pregunta.')
  .replace(/<h2>Precio y sesiones<\/h2><p>[^<]+Consulta la guía de /,'<h2 id="precios">Precio y sesiones en Barcelona</h2><p>'+list+' Consulta la guía de ')
  .replace('<h2>Resultados reales de micropigmen&shy;tación capilar</h2>', '<p>'+scars+'</p><h2>Resultados reales de micropigmen&shy;tación capilar</h2>')
  .replace('<h2>Resultados reales de micropigmen&shy;tación capilar</h2>', '<h2 id="resultados">Resultados reales de micropigmen&shy;tación capilar</h2>')
  .replace('efecto rapado</a>.</p></div></section><section class="section"><div class="container content faq">','efecto rapado</a> o el <a href="/resultados.html#resultado-15">camuflaje de una cicatriz en la nuca</a>.</p></div></section><section class="section"><div class="container content faq">')
  .replace(/<details><summary>¿Y las entradas\?<\/summary><p>[^]*?<\/details>/,'<details><summary>¿Y si tengo una cicatriz o poca densidad tras un injerto?</summary><p>Una cicatriz en la nuca y una zona con poca densidad pueden requerir diseños distintos. Consulta los <a href="#cicatrices">precios de camuflaje y densificación</a> y pide una valoración antes de decidir.</p></details>')
  .replace('Indica si prefieres coordinar la cita en Barcelona o acudir al estudio en Granollers.', 'No es imprescindible: puedes pedir orientación sin enviar fotografías.')
  .replace('Consulta disponibilidad en Barcelona ciudad o en Granollers.', 'Solicita tu valoración capilar en Barcelona ciudad con cita previa.');
}

function contacts(file,h){
 const city=file===bcn?'barcelona':file===gran?'granollers':'sin-especificar';
 const where=locations[city]?' en '+locations[city]:'';
 let segment='';
 return h.replace(/<section\b[^>]*>|<\/section>|<a [^>]*href="(?:tel:|https:\/\/wa\.me\/34624011715)[^"]*"[^>]*>/g,a=>{
   if(!a.startsWith('<a ')){segment=field(a,'id');return a}
   const old=field(a,'href'),pos=field(a,'data-cta-position')||'';
   const rate=rates.find(r=>r.code===field(a,'data-rate-id'))||rates[field(a,'data-smp-rate')];
   const tel=old.startsWith('tel:'),msg=tel?'':new URL(old).searchParams.get('text')||'';
   const male=segment==='capilar-masculino'||pos==='barcelona-capilar-masculina';
   const female=file===woman||segment==='capilar-femenino'||pos==='barcelona-capilar-femenina';
   const type=rate?.type||(male?'smp_hombre':female?'smp_mujer':pos==='barcelona-capilar-rapado'?'smp_rapado':
     segment==='cicatrices-injerto'?(/trasplante|injerto/.test(msg.split('esto: ').pop())?'smp_post_injerto':'smp_cicatrices'):'valoracion_capilar');
   a=set(set(a,'data-smp-type',type),'data-smp-location',city);
   if(tel)return a;
   const fixed=field(a,'id'), service=rate?.code||field(a,'data-service')||'micropigmentacion-capilar';
   const id=rate?.id||(pos==='barcelona-capilar-femenina'?'micropigmentacion-femenina':
     pos==='barcelona-capilar-masculina'||male&&field(a,'class')==='btn btn--ink'?'micropigmentacion-masculina':null);
   if(id){
     a=set(a,'data-smp-target',id);
     if(!fixed&&!id.startsWith('micropigmentacion-'))a=set(a,'id',id);
   }
   if(field(a,'data-rate-id')==='valoracion-capilar'||pos==='barcelona-capilar-valoracion-cierre')a=set(a,'id','valoracion-capilar');
   const intent=field(a,'data-contact-intent')||'valuation';
   a=set(set(a,'data-service',service),'data-contact-intent',intent);
   let request='solicitar una valoración gratuita de micropigmentación capilar'+(female?' femenina':male?' masculina':'')+where;
   if(rate){
     request='solicitar una valoración gratuita de micropigmentación capilar'+where+' para '+rate.name+' ('+rate.label+')';
     if(rate.id==='entradas')request+=' en total, con las tres sesiones incluidas';
     if(rate.id==='efecto-rapado')request+=' con efecto rapado';
   }else if(service==='valoracion-capilar')request+=' (Gratis)';
   else if(female)request+=' para valorar el efecto densidad sin rapar';
   else if(type==='smp_rapado')request+=' con efecto rapado';
   else if(segment==='cicatrices-injerto')request+=' para valorar cicatrices o densificación tras un injerto';
   if(msg.includes('Me identifico con esto:'))request+='. '+msg.slice(msg.indexOf('Me identifico con esto:')).split('¿')[0].trim().replace(/\.»$/,'»').replace(/[. ]+$/,'');
   else if(pos.includes('fotos'))request+=' y consultar si puedo enviar fotos para orientarme';
   else if(intent==='appointment')request+=' con cita previa';
   else if(!rate&&type==='valoracion_capilar')request+=' y conocer el presupuesto para mi caso';
   const pick=where?' ¿Qué disponibilidad tenéis?':' ¿Qué disponibilidad tenéis en Barcelona ciudad o Granollers?';
   const reference='WEB-'+service.toUpperCase()+'-'+city.toUpperCase()+'-DIRECTO-O-DESCONOCIDO';
   const message='Hola, Nohuska. Me gustaría '+request+'.'+pick+'\n\nReferencia: '+reference;
   return set(a,'href',wa+encodeURIComponent(message));
 });
}

function schema(file,h){
 const url=home+file,city=file===bcn;
 const anchor=id=>h.match(new RegExp('<a [^>]*(?:data-smp-target|id)="'+id+'"[^>]*>'))?.[0];
 return h.replace(/(<script type="application\/ld\+json">)([^]*?)(<\/script>)/g,(m,open,raw,close)=>{
   const data=JSON.parse(raw),nodes=data['@graph'];
   if(!nodes)return m;
   const page=nodes.find(x=>x['@type']==='WebPage'),faq=nodes.find(x=>x['@type']==='FAQPage');
   if(faq)faq.mainEntity=[...h.matchAll(/<details[^>]*>\s*<summary>([^]*?)<\/summary>([^]*?)<\/details>/g)]
    .map(([,q,a])=>({'@type':'Question',name:plain(q),acceptedAnswer:{'@type':'Answer',text:plain(a)}}));
   if(file===woman||file===guide){
     page.significantLink=[bcn,gran].map(f=>home+f+'#valoracion-capilar');
     for(const n of nodes)if(n.dateModified)n.dateModified='2026-12-15';
     return open+JSON.stringify(data)+close;
   }
   const service=nodes.find(x=>x['@type']==='Service'),loc=service.availableChannel.serviceLocation;
   const area=city?service.areaServed:service.areaServed.filter(a=>a.name!=='Barcelona');
   service.areaServed=area;
   page.spatialCoverage=area[0];
   const market=city?'Barcelona ciudad':'Granollers';
   function action(id,name){
      const link=anchor(id);
      if(!link)throw Error('Missing booking link: '+file+'#'+id);
      return {'@type':'CommunicateAction',name:'Solicitar valoración capilar en '+market+' · '+name,target:field(link,'href')};
   }
   service.potentialAction=action('valoracion-capilar','gratuita');
   const catalog=service.hasOfferCatalog||{'@type':'OfferCatalog','@id':url+'#catalogo',url,name:'Micropigmentación capilar'};
   const old=catalog.itemListElement;
   catalog.itemListElement=rates.map(({id,name,price},i)=>{
     const prior=i===4?nodes.find(n=>n['@id']===url+(city?'#densidad-femenina':'#capilar-femenino')):null;
     const target=url+'#'+id, cost=price.toFixed(2),svcId=prior?.['@id']||url+'#servicio-'+id;
     const item={'@type':'Service','@id':svcId,name:name+' en '+market,serviceType:name,url:target,areaServed:area,
       provider:service.provider,availableChannel:{'@type':'ServiceChannel',serviceLocation:loc,serviceUrl:target},
       potentialAction:action(id,name)};
     const offer={'@type':'Offer','@id':old?.[i]?.['@id']||url+'#oferta-'+id,name,url:target,
       seller:ref(home+'#business'),itemOffered:ref(svcId)};
     if(i===0)Object.assign(offer,{price:cost,priceCurrency:'EUR',description:'Precio total de las tres sesiones de entradas.'});
     else offer.priceSpecification={'@type':'PriceSpecification',minPrice:cost,priceCurrency:'EUR'};
     item.offers=ref(offer['@id']);
     if(prior)Object.assign(prior,{offers:item.offers,potentialAction:item.potentialAction});else nodes.push(item);
     return offer;
   });
   service.hasOfferCatalog=catalog;
   if(city){
      const src=home+'assets/rediseno/img/capilar-cicatriz-antes-despues.jpg';
      service.subjectOf.push({'@type':'ImageObject','@id':src,contentUrl:src,url:home+'resultados.html#resultado-15',
         caption:'Camuflaje de una cicatriz lineal en la nuca: antes y después',about:ref(url+'#servicio-cicatrices')});
   }else{
      for(const node of nodes)if(node['@type']==='Service'&&node.areaServed instanceof Array)node.areaServed=area;
   }
   return open+JSON.stringify(data)+close;
 });
}
function format(file,h){
 if(!pages.has(file))return h;
 h=h.replace('nohuska-conversiones.js?v=20261208-consent','nohuska-conversiones.js?v=20261215-smp');
 h=h.replace(/<main\b[^]*?<\/main>/,m=>editorial(file,m));
 return schema(file,contacts(file,h));
}
function sitemap(xml){
 for(const f of pages)xml=xml.replace(new RegExp('(<loc>'+home+f+'</loc><lastmod>)[^<]+'),(_,open)=>open+'2026-12-15');
 return xml;
}
// Same rate and WhatsApp template as the other prices. The hero already
// owns the female section target used by sticky links.
function densityPrice(){
 const i=rates.findIndex(r=>r.code==='capilar-femenino');
 return contacts(bcn,amount(i,rates[i].label)).replace(' data-smp-target="micropigmentacion-femenina"','');
}
module.exports={format,sitemap,cards,pages,densityPrice};
