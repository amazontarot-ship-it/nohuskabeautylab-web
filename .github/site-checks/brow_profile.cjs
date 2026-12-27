'use strict';
// Una sola carta de cejas. Los fragmentos conservan las URL indexadas y
// cada oferta comparte el identificador de su ficha, no un precio paralelo.
const updated='2026-12-15',origin='https://nohuska.com';
const file=slug=>'tratamientos/'+slug+'.html';
const general=file('cejas-granollers'),area=file('cejas-valles-oriental'),guide=file('guia-tratamientos-nohuska');
const pmu=file('micropigmentacion-cejas-granollers'),lam=file('nohuska-natural-brow-granollers');
const powder=file('powder-brows-granollers'),tint=file('tinte-hibrido-cejas-granollers');
const url=f=>origin+'/'+f,ref=id=>({'@id':id});
// Los mismos casos de la galería identifican la modalidad y la foto original.
const gallery='resultados.html';
const cases=[
 [2,'laminado-natural-brow-antes-despues-20261103.jpg','Antes y después de Natural Brow™: laminado y tinte híbrido de cejas'],
 [3,'natural-brow-antes-despues-3.jpg','Natural Brow™ en Granollers: diseño, laminado y tinte híbrido'],
 [4,'natural-brow-antes-despues-2.jpg','Antes y después del laminado de cejas sin tinte']
].map(([n,photo,caption])=>{
 const src=origin+'/assets/rediseno/img/'+photo;
 return {'@type':'ImageObject','@id':src,contentUrl:src,url:url(gallery)+'#resultado-'+n,
   caption,about:ref(url(lam)+(n===4?'#laminado-sin-tinte':'#service'))};
});
function laminationLinks(html){
 // Solo el título del trabajo. Mantener el aspecto, el precio y el visor de la foto.
 return html.replace(/<figcaption><strong>(Natural Brow™|Laminado de cejas sin tinte)<\/strong><span>Cejas · (45|55) €<\/span>/g,
  (caption,label,price)=>{
   const id=price==='55'?'natural-brow-con-tinte':'laminado-sin-tinte';
   return caption.replace(label,'<a href="/'+lam+'#'+id+'" style="text-decoration:inherit">'+label+'</a>');
  });
}
function imageSitemap(xml){
 const photos={
   [lam]:[origin+'/assets/rediseno/img/laminado-natural-brow-mirada-20261103.jpg',...cases.slice(0,2).map(c=>c.contentUrl)],
   [gallery]:cases.map(c=>c.contentUrl)
 };
 if(!xml.includes('xmlns:image='))xml=xml.replace(/<urlset [^>]+/,tag=>tag+' xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"');
 for(const [file,images] of Object.entries(photos)){
   const key='<url><loc>'+url(file)+'</loc>';
   const start=xml.indexOf(key),end=xml.indexOf('</url>',start);
   if(start<0||end<0)throw Error('Falta la URL de laminado en el sitemap: '+file);
   const entry=xml.slice(start,end);
   const extra=images.filter(src=>!entry.includes('<image:loc>'+src+'</image:loc>'))
       .map(src=>'<image:image><image:loc>'+src+'</image:loc></image:image>').join('');
   xml=xml.slice(0,end)+extra+xml.slice(end);
 }
 return xml;
}
const pages=new Set([general,area,guide,pmu,lam,powder,tint,gallery]);
const link=(f,hash,text)=>'<a href="/'+f+hash+'">'+text+'</a>';
const plain=s=>s.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').trim();
const menu={
 'mantenimiento-cejas':[general,'depilacion-cejas'],
 'diseno-cejas':[general,'diseno-cejas'],
 'tinte-hibrido':[tint,'tinte-cejas-solo'],
 'laminado-sin-tinte':[lam,'laminado-sin-tinte'],
 'natural-brow-con-tinte':[lam,'service','#natural-brow-con-tinte'],
 'microblading':[pmu,'microblading'],
 'nanoblading':[pmu,'nanoblading'],
 'powder-brows':[pmu,'powder-brows'],
 'tecnica-mixta':[pmu,'tecnica-mixta'],
 'correccion':[pmu,'correccion'],
 'repaso-nohuska':[pmu,'repaso-nohuska'],
 'retoque-anual-cejas':[general,'tarifa-retoque-anual-cejas'],
 'valoracion-cejas':[general,'tarifa-valoracion-cejas']
};
const rate=(key,label)=>link(general,'#tarifa-'+key,label);
const result=(n,label)=>link('resultados.html','#resultado-'+n,label);
const technique=(id,label)=>link(pmu,'#'+id,label);

// Respuestas de los acordeones existentes. El texto de FAQPage sale del mismo HTML.
const answers={
 [general]:{
   '¿Cuánto dura el laminado de cejas?':'La cita dura alrededor de una hora. La dirección del pelo suele mantenerse entre 4 y 6 semanas, según su ciclo y los cuidados. Compara un '+result(4,'laminado sin tinte')+' con un '+result(2,'Natural Brow™ con tinte híbrido')+' para ver la diferencia de acabado.',
   '¿La micropigmentación de cejas queda natural?':'Si buscas que se distingan los pelitos, Valentina sigue la dirección de tu ceja con trazos finos. Si prefieres un inicio ligero y una cola más definida, la '+technique('tecnica-mixta','técnica mixta')+' combina pelo a pelo y sombreado. Antes de empezar, ves el dibujo y decides la forma.',
   '¿La valoración de cejas tiene algún coste?':'No. Puedes pedir una '+rate('valoracion-cejas','valoración gratuita de cejas')+' con Valentina en Nohuska Beauty Lab, Avinguda Sant Esteve, 40, Granollers. Cuéntanos si quieres mantener tu forma, corregir una asimetría o dar definición a zonas con poco pelo. Atendemos con cita previa.'
 },
 [pmu]:{
   '¿Incluye repaso?':'No. El '+technique('repaso-nohuska','repaso a las 6-8 semanas')+' cuesta 50 € aparte. El '+rate('retoque-anual-cejas','retoque anual')+' renueva el color y cuesta 177 €. Si llevas pigmento de otro centro, pide primero una '+technique('trabajo-otro-centro','valoración del trabajo anterior')+'.',
   '¿Cuánto dura la sesión?':'La primera sesión de nanoblading manual dura unas 2 horas. Si dudas entre microblading y nanoblading, Valentina valora cuánto pelo conservas, cómo crece y qué zonas quieres definir antes de elegir la técnica.',
   '¿Cómo evoluciona al curar?':'Recién hecho, el color puede verse más intenso. Se suaviza al cicatrizar y el acabado depende de tu piel. En los '+technique('resultado-nanoblading','casos de Marina y Marisa')+' puedes comparar el diseño con el punto de partida de cada ceja.'
 },
 [tint]:{
   '¿Cuánto dura el tinte de cejas?':'Como orientación, el tinte híbrido puede durar hasta 7–10 días en la piel y hasta 6 semanas en el pelo. Depende de tu piel y de los cuidados. El color sobre la piel se atenúa antes, así que el efecto de relleno no dura tanto como el tono del pelo.'
 },
 [lam]:{
   '¿Cuánto dura?':'El efecto del laminado de cejas suele durar entre 4 y 6 semanas, según el crecimiento del pelo y los cuidados. La cita dura alrededor de una hora, con o sin tinte. En '+result(3,'Natural Brow™')+' el color puede durar hasta 7–10 días en la piel y hasta 6 semanas en el pelo.',
   '¿Cuánto cuesta el laminado de cejas con diseño y tinte?':'En Nohuska Beauty Lab, en Granollers, el '+link(lam,'#laminado-sin-tinte','laminado de cejas sin tinte')+' cuesta 45 €. Por 10 € más, Natural Brow™ añade tinte híbrido (55 €). Ambas opciones incluyen visagismo, diseño y depilación.</p><p>Si te gusta tu color y el pelo crece hacia abajo, mira cómo queda el '+result(4,'laminado sin tinte')+'. Si las puntas son claras y buscas más definición, compara el '+result(2,'antes y después con tinte')+'. Si solo quieres color, el '+link(tint,'','tinte híbrido con visagismo')+' cuesta 35 €.</p><p>Valentina te ayuda a elegir en una '+link(lam,'#reserva-natural-brow-online','valoración gratuita')+' con cita previa en Avinguda Sant Esteve, 40, Granollers.'
 },
 [powder]:{
   '¿Cuánto cuestan los Powder Brows?':'La '+technique('powder-brows','sesión de Powder Brows')+' cuesta 287 €. El '+technique('repaso-nohuska','repaso a las 6-8 semanas')+' cuesta 50 € aparte. El '+rate('retoque-anual-cejas','retoque anual de color')+' es una cita distinta y cuesta 177 €.'
 }
};
function replaceOne(html,from,to){
 if(!html.includes(from))throw Error('Falta el texto de cejas: '+from.slice(0,70));
 return html.replace(from,()=>to);
}
// site.css usa aspect-ratio:auto!important en las fotos de formación.
// Reservar la proporción del JPG antes de la carga diferida evita que el
// navegador desplace el título al llegar desde un fragmento de otra ficha.
const dimensions={
 'visagismo-cejas':'718/634','educacion-laminado':'735/678',
 'educacion-tinte-hibrido':'577/663','educacion-nanoblading':'900/1200',
 'educacion-microblading':'705/658','educacion-powder-brows':'492/607',
 'educacion-tecnica-mixta':'756/682'
};
function copy(f,html){
 html=html.replace(/(<figure [^>]*visagismo-photo">\s*<img)( [^>]*src="\/assets\/rediseno\/img\/([\w-]+)\.jpg")/g,
   (tag,img,attrs,name)=>dimensions[name]?img+' style="aspect-ratio:auto '+dimensions[name]+'!important"'+attrs:tag);
 const change=(x,y)=>{html=replaceOne(html,x,y)};
 if(f===general||f===gallery)html=laminationLinks(html);
 if(f===lam){
   // Mantener todos los fragmentos públicos y llevar cada uno a su contenido.
   const move=(id,before)=>{
     const anchor='<span class="legacy-anchor" id="'+id+'"></span>';
     change(anchor,'');
     change(before,anchor+before);
   };
   move('preguntas-natural-brow','<div class="head reveal"><div><span class="label">Preguntas</span>');
   move('alternativas-cejas','<div class="fit">');
   move('laminado-tinte','<div class="head reveal"><div><span class="label">Qué incluye</span>');
   move('reserva-natural-brow-online','<section class="cta">');
   change('<span class="legacy-anchor" id="laminado-masculino"></span>','');
   change('<details><summary>¿También para hombre?', '<details id="laminado-masculino"><summary>¿También para hombre?');
   change('alt="Ceja real con Natural Brow"','alt="Antes y después de un laminado de cejas con tinte híbrido Natural Brow™"');
 }
 if(f===general){
   change('Diseño de cejas, laminado y nanoblading hiperrealista. Técnicas de precisión que realzan tu mirada respetando tu belleza natural.',
     'En Granollers, Valentina adapta el diseño de cejas a tus facciones. Del visagismo y el laminado al nanoblading pelo a pelo, sin perder tu expresión.');
   change('02 · Laminado de cejas</span>', '<a href="/'+lam+'" style="text-decoration:inherit">02 · Laminado de cejas</a></span>');
   change('id="visagismo">','data-consultation-value="opcion-visagismo-cejas" id="visagismo">');
   change('id="tinte-hibrido">','data-consultation-value="tinte-cejas" id="tinte-hibrido">');
   change('href="/'+pmu+'">Nanoblading</a>','href="/'+pmu+'#nanoblading">Nanoblading</a>');
   change('El tinte híbrido aporta color tanto al pelo natural como a la piel. Crea un efecto de mayor densidad y disimula visualmente las zonas menos pobladas.',
     '¿Te gusta la forma de tus cejas pero apenas se ven las puntas? El '+link(tint,'','tinte híbrido')+' define el pelo claro y deja un velo temporal de color en la piel.');
   change('Una belleza que respeta tus facciones. El microblading es una técnica de micropigmentación manual que recrea el pelo de la ceja mediante pequeños trazos de pigmento, aportando densidad, corrigiendo asimetrías y redefiniendo su forma.',
     'Si te dibujas la cola de la ceja cada mañana porque te falta pelo, el '+technique('microblading','microblading manual')+' permite recrear esos trazos. El diseño parte de tu ceja real y respeta el grosor que quieres conservar.');
   change('Un acabado delicadamente sofisticado. Powder Brows crea un efecto sombreado mediante la implantación gradual de pigmento, como el acabado suave y difuminado del maquillaje en polvo.',
     'Si te gusta el acabado de unas cejas maquilladas con polvo, '+link(powder,'','Powder Brows')+' crea un sombreado suave. Graduamos la intensidad de la cola al inicio para que el contorno no quede marcado.');
   change('En Nohuska equilibramos la intensidad del sombreado y la delicadeza de los trazos para conseguir unas cejas armoniosas, estructuradas y elegantes.',
     'Con la '+technique('tecnica-mixta','técnica mixta')+' podemos dibujar trazos donde falta pelo y reservar el sombreado para las zonas que necesitan más definición.');
   html=html.replace(/<li>(\s*<span class="name">[^\n]*<\/span>\s*<span class="amount"><a [^>]+data-rate-id="([^"]+)")/g,
     (_,body,key)=>'<li id="tarifa-'+key+'">'+body);
 }
 if(f===pmu){
   change('id="powder-brows">','data-consultation-value="opcion-powder-brows" id="powder-brows">');
   change('Prefieres un acabado sombreado: Powder Brows.', 'Prefieres un acabado sombreado: '+link(powder,'','Powder Brows')+'.');
 }
 if(f===tint||f===powder)
   change('href="/'+general+'#carta">Ver precios','href="/'+general+'#tarifa-'+(f===tint?'tinte-hibrido':'powder-brows')+'">Ver precios');
 if(f===guide){
   change('href="/'+pmu+'">Hair Stroke →','href="/'+pmu+'#hair-stroke">Hair Stroke →');
   change('href="/'+pmu+'">Revisión y retoque de cejas →','href="/'+pmu+'#repaso-nohuska">Revisión y retoque de cejas →');
   change('Valoramos cómo ha evolucionado el pigmento antes de decidir si conviene refrescarlo.', 'Diferencia entre el repaso a las 6-8 semanas y el '+rate('retoque-anual-cejas','retoque anual de color')+'.');
 }
 if(f===area){
   change(link(general,'#diseno-depilacion','Diseño y depilación')+'. Define forma y retira vello; no necesitas añadir laminado ni pigmentación.',
     'Para cambiar la forma, elige '+link(general,'#diseno-cejas','diseño con visagismo')+'. Para conservarla, pide '+link(general,'#depilacion-cejas','depilación de mantenimiento')+'.');
   change('<strong>15 €</strong> por diseño personalizado y depilación. Mantenimiento del diseño: <strong>10 €, según modalidad confirmada</strong>. Confirma el tiempo de cita antes de reservar.',
     '<strong>15 €</strong> por diseño personalizado con depilación. Mantenimiento de la forma actual: <strong>10 €</strong>.');
   change('Microblading: 257 €. Nanoblading: 277 €. Repaso no incluido en las técnicas manuales. Correcciones de trabajos antiguos: desde 350 €, tras valoración.',
     technique('microblading','Microblading')+': 257 €. '+technique('nanoblading','Nanoblading')+': 277 €. Repaso no incluido en las técnicas manuales. '+technique('correccion','Correcciones de trabajos antiguos')+': desde 350 €, tras valoración.');
   change('La hora de ambas modalidades de laminado es la duración aproximada de la sesión, no del resultado. La valoración permite confirmar la adecuación del servicio; todos se realizan en Granollers. Si ya sabes que buscas laminado, consulta su ficha específica en lugar de reservar micropigmentación.',
     'Si vienes desde La Roca del Vallès o Les Franqueses del Vallès y dudas entre dos técnicas, pide una '+rate('valoracion-cejas','valoración gratuita')+' antes de desplazarte. Las citas de cejas son en Nohuska Beauty Lab, Avinguda Sant Esteve, 40, Granollers. Para el laminado, con o sin tinte, reserva alrededor de una hora.');
 }
 for(const [question,body] of Object.entries(answers[f]||{})){
   const prefix='<summary>'+question+'</summary><p>',start=html.indexOf(prefix);
   if(start<0)throw Error('Falta FAQ: '+question);
   html=html.slice(0,start+prefix.length)+body+html.slice(html.indexOf('</p>',start));
 }
 return html;
}

// Precios leídos de la carta visible, sin convertir mínimos en tarifas cerradas.
function catalogue(html){
 const items=[],matches=html.matchAll(/<li id="tarifa-([^"]+)">\s*<span class="name">(.+)<\/span>\s*<span class="amount"><a [^>]+>([^<]+)<\/a>/g);
 for(const [,key,title,amount] of matches){
   const [page,id,hash]=menu[key],service=url(page)+'#'+id;
   const name=plain(title.replace('<span class="sig">Firma</span>',''));
   if(id==='diseno-cejas'||id==='depilacion-cejas'){
     items.push(ref(service+'-oferta'));
     continue;
   }
   const repaso=key==='repaso-nohuska',price=amount==='Gratis'?'0.00':amount.replace(/^(?:Desde )?(\d+) €$/,'$1.00');
   if(!/^\d+\.00$/.test(price))throw Error('Precio de cejas no reconocido: '+amount);
   const item={
     '@type':'Offer','@id':repaso?url(pmu)+'#oferta-repaso':service+'-oferta',
     name,url:page===tint?url(tint):hash?url(page)+hash:service,
     itemOffered:{'@type':'Service','@id':service,name},
     seller:ref(origin+'/#business')
   };
   if(amount.startsWith('Desde '))item.priceSpecification={'@type':'PriceSpecification',minPrice:price,priceCurrency:'EUR'};
   else Object.assign(item,{price,priceCurrency:'EUR'});
   items.push(item);
 }
 if(new Set(items.map(x=>x['@id'])).size!==Object.keys(menu).length)throw Error('Carta incompleta de cejas');
 const id=url(general)+'#carta';
 return {'@type':'OfferCatalog','@id':id,name:'Tratamientos de cejas en Granollers',url:id,itemListElement:items};
}
function format(f,html){
 if(!pages.has(f))return html;
 html=copy(f,html);
 return html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g,(tag,open,raw,close)=>{
   const data=JSON.parse(raw),g=data['@graph'];
   if(!g)return tag;
   const page=g.find(v=>['WebPage','CollectionPage'].includes(v['@type']));
   if(!page)return tag;
   page.dateModified=updated;
   const faq=g.find(v=>v['@type']==='FAQPage');
   for(const [question,body] of Object.entries(answers[f]||{})){
     const q=faq?.mainEntity.find(v=>v.name===question);
     if(!q)throw Error('Falta FAQ en JSON-LD: '+question);
     q.acceptedAnswer.text=plain(body);
   }
   const service=g.find(v=>v['@type']==='Service');
   if(f===lam){
     for(const photo of cases){
       const target=g.find(n=>n['@id']===photo.about['@id']);
       (target.subjectOf??=[]).push(photo);
     }
     page.relatedLink=[...new Set([...(page.relatedLink||[]),...cases.map(c=>c.url)])];
   }
   if(f===gallery){
     const entries=g.find(n=>n['@type']==='ItemList').itemListElement;
     for(const photo of cases){
       const row=entries.find(e=>e.url===photo.url);
       if(row?.item.contentUrl!==photo.contentUrl)throw Error('Revisar el caso de laminado: '+photo.url);
       row.item.caption=photo.caption;
     }
   }
   if(f===general){
     service.availableChannel.serviceUrl=url(general)+'#carta';
     service.description='Valentina personaliza el diseño de cejas según tus facciones y el crecimiento del pelo. Valoración gratuita con cita previa en Granollers.';
     service.hasOfferCatalog=[service.hasOfferCatalog,catalogue(html)];
   }
   if(f===area)service.hasOfferCatalog=ref(url(general)+'#carta');
   if(f===powder){
     service.offers=ref(url(pmu)+'#powder-brows-oferta');
     service.image=origin+'/assets/rediseno/img/educacion-powder-brows.jpg';
   }
   if(f===powder||f===tint){
     service.availableChannel={'@type':'ServiceChannel',serviceLocation:ref(origin+'/#business'),
       serviceUrl:url(general)+'#tarifa-'+(f===powder?'powder-brows':'tinte-hibrido')};
   }
   return open+JSON.stringify(data)+close;
 });
}
module.exports={format,pages,updated,imageSitemap};
