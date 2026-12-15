'use strict';
// Confirmación de la propiedad 15/12: todo el catálogo, misma tarifa en los dos estudios.
// Barcelona solo se representa a nivel de ciudad. No reutilizar la dirección de Granollers.
const base='https://nohuska.com/',dir='tratamientos/';
const path=slug=>dir+slug+'.html';
const bc=path('micropigmentacion-barcelona'),brow=path('micropigmentacion-cejas-barcelona');
const lip=path('micropigmentacion-labios-barcelona'),lashes=path('pestanas-barcelona');
const guide=path('guia-tratamientos-nohuska'),region=path('micropigmentacion-valles-oriental');
const directory='mapa-del-sitio.html';
const home='index.html',contact='contacto.html',bio='valentina.html';
const cities=new Set([bc,brow,lip,lashes]);
const pages=new Set([...cities,directory,guide,region,home,contact,bio,'navidad-2026.html']);
const cards={
 [home]:['Nohuska Beauty Lab · Granollers | Cejas y micropigmentación','Nohuska Beauty Lab en Granollers y Barcelona ciudad: cejas, pestañas, micropigmentación y cuidado facial. Casos reales y valoración gratuita por WhatsApp.'],
 [directory]:['Mapa del sitio | Nohuska Barcelona y Granollers','Localiza cada tratamiento de Nohuska Beauty Lab, las guías de cuidados, los casos reales y la reserva en Granollers o Barcelona ciudad.'],
 [brow]:['Microblading y nanoblading en Barcelona | Nohuska','Microblading manual 257 € y nanoblading 277 € en Barcelona ciudad. Diseño con Valentina. Repaso aparte: 50 € a las 6–8 semanas. Valoración gratuita.'],
 [lip]:['Micropigmentación de labios en Barcelona | Nohuska','Lip Blush, Candy Lips y Powder Lips: 285 € en Barcelona ciudad. Labios 3D 325 € y Dark Lips desde 350 €. Repaso aparte. Valoración gratuita con Valentina.'],
 [lashes]:['Lifting y extensiones de pestañas en Barcelona | Nohuska','Lifting coreano en Barcelona ciudad: 45 € sin tinte o 55 € con tinte vegano. Click Lash 35 € y extensiones pelo a pelo o volumen 55 €. Cita por WhatsApp.'],
 [bc]:['Micropigmentación en Barcelona y Granollers | Nohuska','Micropigmentación de cejas, labios y capilar en Barcelona ciudad y Granollers. Pecas Handpoke desde 190 € y lunares de belleza a 65 €. Valoración gratuita.'],
 [contact]:['Contacto y citas en Barcelona y Granollers | Nohuska','Elige Barcelona ciudad o Granollers para tu cita con Nohuska Beauty Lab. Mismas tarifas, atención personalizada y contacto directo con Valentina por WhatsApp.'],
 [guide]:['Tratamientos y precios en Barcelona y Granollers | Nohuska','Compara tratamientos, precios y resultados de Nohuska Beauty Lab. El mismo catálogo en Granollers y Barcelona ciudad, con cita previa por WhatsApp.']
};
const offers={
 [brow]:[['microblading','Microblading manual',257],['nanoblading','Nanoblading manual',277]],
 [lip]:[['lip-blush','Lip Blush',285],['candy-lips','Candy Lips',285],['powder-lips','Powder Lips',285],['labios-3d','Labios 3D',325],['dark-lips','Dark Lips',350,true]],
 [lashes]:[['lifting-sin-tinte','Lifting coreano sin tinte',45],['lifting-con-tinte','Lifting coreano con tinte vegano',55],['click-lash','Click Lash',35],['pelo-a-pelo','Extensiones pelo a pelo',55],['volumen','Extensiones de volumen',55],['tinte-pestanas','Tinte de pestañas',10],['korean-gaze','Korean Gaze™',85]]
};
const services={
 [brow]:['micropigmentacion-cejas','microblading y nanoblading'],
 [lip]:['micropigmentacion-labios','micropigmentación de labios'],
 [lashes]:['pestanas','lifting y extensiones de pestañas'],
 [bc]:['micropigmentacion','micropigmentación']
};
const plain=s=>s.replace(/<\/p>/g,' ').replace(/<[^>]+>/g,'').replace(/&shy;/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const attr=(s,k)=>s.match(new RegExp(' '+k+'="([^"]*)"'))?.[1];
const set=(a,k,v)=>attr(a,k)!==undefined?a.replace(new RegExp(' '+k+'="[^"]*"'),' '+k+'="'+v+'"'):a.slice(0,-1)+' '+k+'="'+v+'">';
const wa='https://wa.me/34624011715?text=';
const loc='Barcelona ciudad';
const studio=base+bc+'#estudio-barcelona';
const ref=id=>({'@id':id});
const city={'@type':'City',name:'Barcelona'};
const place={'@type':'Place','@id':studio,name:'Nohuska Beauty Lab · Estudio de Barcelona',containedInPlace:city};
const link=(file,label,hash='')=>'<a href="/'+file+hash+'">'+label+'</a>';
const tap=(id,label,intent='valuation')=>'<a id="'+id+'" data-contact-intent="'+intent+'" data-fixed-consultation="" data-cta-position="sede-'+id+'" href="'+wa+'">'+label+'</a>';

function localCopy(file,h){
 h=h.replace('Estudio en Granollers · provincia de Barcelona','Nohuska · Barcelona ciudad con cita previa')
   .replace('para cejas, nuestro estudio de Granollers está en Avinguda Sant Esteve, 40.', 'Barcelona ciudad, con cita previa. Te indicamos cómo llegar por privado.')
   .replace('para labios, nuestro estudio de Granollers está en Avinguda Sant Esteve, 40.', 'Barcelona ciudad. Consulta fechas por WhatsApp; la dirección se facilita por privado.');
 if(file===brow)return h
   .replaceAll('nanoblading para Barcelona','nanoblading en Barcelona')
   .replace('Si vienes desde Barcelona, podemos orientarte por fotos antes del viaje; la técnica se confirma en persona. Las citas de cejas se realizan en Nohuska Beauty Lab, Granollers.', 'En Barcelona ciudad, Valentina estudia la dirección del pelo y dibuja contigo la forma antes de empezar. Puedes pedir una valoración gratuita con o sin fotos.')
   .replace('href="/tratamientos/cejas-granollers.html#carta"','href="#precios-cejas-barcelona"')
   .replace('en su estudio de Avinguda Sant Esteve, 40, Granollers (provincia de Barcelona).','en su estudio de Barcelona ciudad.')
   .replace('<td>277 €</td>','<td>'+tap('nanoblading','277 €','appointment')+'</td>')
   .replace('<td>257 €</td>','<td>'+tap('microblading','257 €','appointment')+'</td>')
   .replace(/<h2>Cómo llegar desde Barcelona<\/h2>[^]*?<\/section>/,
    '<h2>Tu cita de cejas en Barcelona</h2><p><strong>Antes de reservar:</strong> si quieres cubrir huecos, cuéntale a Valentina qué parte de la ceja sueles maquillar. Con un trabajo anterior, el pigmento que queda puede cambiar la elección.</p><p><strong>El día de la cita:</strong> revisa la forma y el grosor en el espejo. La sesión empieza cuando estés de acuerdo con el diseño.</p><div class="guide-nav">'+
    tap('cita-cejas','Pedir cita en Barcelona','appointment')+link(path('micropigmentacion-cejas-granollers'),'Prefiero Granollers')+'</div><p>El repaso no está incluido en los 277 € del nanoblading. Valentina te orientará sobre cuándo revisar el resultado y cómo organizar el seguimiento.</p></div></section>')
   .replace('Preguntas sobre cejas para Barcelona','Preguntas sobre cejas en Barcelona')
   .replace(/Sí\. Para cejas te atendemos[^]*?<\/p>/,'Sí. En el '+link(bc,'estudio de Barcelona ciudad')+' puedes realizar la valoración, el diseño y la sesión con cita previa. Te facilitamos la dirección por privado.</p>')
   .replace('En Granollers, el <a','En Barcelona ciudad, el <a')
   .replace(/href="[^"]+granollers.html#nanoblading" style/g,'href="#nanoblading" style')
   .replace(/href="[^"]+granollers.html#cita-microblading" style/g,'href="#microblading" style')
   .replace(/¿Cómo llego desde Barcelona\?<\/summary><p>[^]*?<\/details>/,'¿Cómo llego al estudio de Barcelona?</summary><p>Escríbenos por WhatsApp para consultar fechas y recibir las indicaciones por privado. También puedes elegir Granollers al reservar.</p></details>')
   .replace('antes de viajar','antes de decidir la técnica')
   .replace('Labios para Barcelona','Labios en Barcelona')
   .replace('Valoración gratuita por fotos y tratamiento presencial en Granollers.','Valoración gratuita y tratamiento presencial en Barcelona ciudad.');

 if(file===lip)return h
   .replaceAll('de labios para Barcelona','de labios en Barcelona')
   .replace(/<p class="lead">[^]*?<\/p>/,'<p class="lead">Recuperar el tono o definir el contorno sin perder tu expresión. Valentina te ayuda a elegir el tono y el acabado en una valoración gratuita en Barcelona ciudad con cita previa.</p>')
   .replace('href="/tratamientos/micropigmentacion-labios-granollers.html#carta"','href="#precios-labios"')
   .replace(/Sí\. Las citas de labios son en Granollers\.[^]*?<\/p>/,'Sí. Valentina realiza micropigmentación labial en el '+link(bc,'estudio de Barcelona ciudad')+' y en Granollers. Mismas tarifas, siempre con cita previa.</p>')
   .replace(/Sí\. Puedes <a [^>]+>solicitar una valoración gratuita[^]*?<\/p>/,'Sí. Puedes '+tap('consulta-labios','pedir orientación')+' sobre el tono o '+tap('cita-labios','solicitar cita en Barcelona','appointment')+' por WhatsApp. Las fotos son opcionales.</p>')
   .replace(/<details><summary>¿Qué técnicas trabajáis\?<\/summary><p>[^]*?<\/details>/,
     '<details id="precios-labios"><summary>¿Qué técnicas trabajáis?</summary><p>'+tap('lip-blush','Lip Blush')+', '+tap('candy-lips','Candy Lips')+' y '+tap('powder-lips','Powder Lips')+': 285 € cada una. '+tap('labios-3d','Labios 3D')+': 325 €. '+tap('dark-lips','Neutralización Dark Lips')+': desde 350 €. Repaso aparte a las 6–8 semanas: 60 €.</p></details>')
   .replace('Consulta previa y tratamiento presencial en Granollers.', 'Consulta previa y tratamiento presencial en Barcelona ciudad.');
 if(file===lashes){
   h=h.replaceAll('Pestañas cerca de Barcelona','Pestañas en Barcelona')
    .replace('Click Lash · Pelo a pelo · Estudio en Granollers','Click Lash · Pelo a pelo · Lifting coreano')
    .replace('Si vienes desde Barcelona, te orientamos por WhatsApp antes del viaje. El lifting curva tu pestaña natural; las extensiones añaden longitud o volumen. La cita es en Granollers.', 'En Barcelona ciudad, Valentina adapta la mirada a tu estilo y a la forma de tus ojos. El lifting coreano curva tu pestaña natural; las extensiones añaden longitud o volumen. Solo con cita previa.')
    .replace('href="/tratamientos/pestanas-granollers.html#carta"','href="#tarifas-pestanas"')
    .replace('Antes de venir, confirma tu cita en Avinguda Sant Esteve, 40, Granollers.', 'Consulta disponibilidad en Barcelona por WhatsApp. Te indicamos cómo llegar por privado.')
    .replace(/Las citas de pestañas son en Granollers\.[^]*?<\/p>/,'Sí. En el '+link(bc,'estudio de Barcelona ciudad')+' puedes reservar lifting coreano con o sin tinte, extensiones y Korean Gaze™. También atendemos en Granollers.</p>')
    .replace('Pregunta por tu tratamiento antes de organizar el viaje.', 'Consulta fechas para tu cita en Barcelona ciudad.')
    .replace('<details><summary>¿Cuánto tiempo reservo y cuánto cuesta?', '<details id="tarifas-pestanas"><summary>¿Cuánto tiempo reservo y cuánto cuesta?')
    .replace('lifting coreano en Granollers:', 'lifting coreano en Barcelona:');
   return h.replace(/<details id="tarifas-pestanas"[^]*?<\/div><\/section>/,part=>part.replace(/<a href="[^"]+">([^<]+)<\/a>/g,(m,label)=>{
     const idx=['45 € sin tinte','55 € con tinte vegano','Click Lash','pelo a pelo','volumen','tinte de pestañas','Korean Gaze™'].indexOf(label);
     return idx<0?m:tap(offers[lashes][idx][0],label,'appointment');
   }));
 }
 return h.replace('Las citas de cejas y labios son en Granollers.', 'También puedes elegir aquí tu cita de cejas o labios.')
   .replace('Citas en Granollers. Repaso aparte.', 'Ambos estudios. Repaso aparte.')
   .replace('href="/tratamientos/micropigmentacion-granollers.html#carta"','href="#precios-barcelona"')
   .replace('<table class="comparison">','<table class="comparison" id="precios-barcelona">')
   .replace('Microblading y nanoblading para Barcelona','Microblading y nanoblading en Barcelona')
   .replace('/micropigmentacion-labios-granollers.html">Micropigmentación de labios','/micropigmentacion-labios-barcelona.html">Micropigmentación de labios')
   .replace('Consulta disponibilidad antes de desplazarte.', 'Consulta disponibilidad en Barcelona ciudad con cita previa.');
}

function sharedCopy(file,h){
 if(cities.has(file)){
   h=localCopy(file,h).replace('Preguntas sobre labios para Barcelona','Preguntas sobre labios en Barcelona')
    .replace(/<details id="(tarifas-pestanas|precios-labios)">(<summary>[^<]+<\/summary>)<p>/,'<details>$2<p id="$1" style="scroll-margin-top:2.5rem">')
    .replace('También puedes elegir aquí tu cita de cejas o labios.', 'También atendemos '+link(brow,'cejas')+' y '+link(lip,'labios')+'.')
    .replace('Puedes consultar disponibilidad por WhatsApp. Para determinados tratamientos recomendamos valoración previa.', 'Elige '+tap('cita-barcelona','Barcelona ciudad','appointment')+' o '+tap('cita-granollers','Granollers','appointment')+' por WhatsApp. Todo el '+link(guide,'catálogo')+' tiene las mismas tarifas en ambos estudios. La dirección de Barcelona se facilita por privado.');
   if(!h.includes('id="valoracion"'))h=h.replace(/<a (?=[^>]+href="https:\/\/wa.me)/,'<a id="valoracion" ');
   return h;
 }
 if(file===directory)return h.replace(/<p class="lead">[^<]+<\/p>/,'<p class="lead">Descubre los tratamientos de Nohuska en Barcelona ciudad y Granollers. Consulta las guías, los resultados y las opciones de cita en cada estudio.</p>').replaceAll(' para Barcelona</a>',' en Barcelona</a>');
 if(file===home||file===bio)h=h.replaceAll('<span>Autoría pendiente de confirmar</span>','<span>Experiencia en Nohuska</span>');
 if(file===home)return h
   .replace('Ocho especialidades.', '<a href="/'+guide+'" style="color:inherit;text-decoration:inherit">Ocho especialidades</a>.')
   .replace('Escríbenos qué quieres mejorar y qué día te va bien.', 'Elige Granollers o <a href="/'+bc+'" style="color:inherit;text-decoration:inherit">Barcelona ciudad</a> y dinos qué día te va bien.');
 if(file===bio)return h.replaceAll('En Barcelona atendemos con cita previa para ', 'Mismo catálogo y tarifas en ambos estudios, incluidos ').replaceAll('Te damos la dirección por privado.', 'Cita previa. La dirección de Barcelona se facilita por privado.');
 if(file===contact)return h.replace('Cuéntanos qué te interesa y, si puedes, envía una foto con luz natural.', 'Pide cita en '+tap('cita-barcelona','Barcelona ciudad','appointment')+' o '+tap('cita-granollers','Granollers','appointment')+'. Mismas tarifas.')
   .replace('<small>Dirección</small>','<small>Granollers</small>').replace('class="label">Mapa</span>','class="label">Mapa de Granollers</span>')
   .replace('Un mensaje no confirma la cita: acordamos contigo tratamiento, fecha y hora.', 'La dirección de Barcelona se facilita por privado. Tu cita se confirma al acordar tratamiento, lugar, fecha y hora.');
 if(file===guide){
   h=h.replace('Guía de tratamientos · Granollers','Tratamientos · Barcelona y Granollers')
     .replace('Todos los servicios se realizan en Avinguda Sant Esteve, 40, Granollers. Consulta primero el tratamiento y el tiempo de cita para organizar tu desplazamiento.', 'Mismos servicios y tarifas en '+tap('cita-granollers','Granollers','appointment')+' (Avinguda Sant Esteve, 40) y '+tap('cita-barcelona','Barcelona ciudad','appointment')+' (dirección por privado). También '+link(path('nohuska-men-granollers'),'Nohuska Men')+' y '+link('smile.html','Smile')+'.')
     .replace('Microblading y nanoblading: información para venir desde Barcelona →','Microblading y nanoblading en Barcelona →')
     .replace('/index.html#rostro">Beauty Spot','/'+path('micropigmentacion-granollers')+'#lunares">Beauty Spot');
   for(const [label,id] of [['Corrección de entradas','entradas'],['Efecto densidad parcial','densidad'],['Micropigmentación capilar completa','efecto-rapado'],['Valoración capilar personalizada','valoracion-capilar']])
     h=h.replace('capilar-granollers.html">'+label,'capilar-granollers.html#'+id+'">'+label);
   return h.replace('Elige la zona que te interesa y compara los tratamientos.', 'Compara precios y consulta el '+link(directory,'mapa de tratamientos')+'.')
    .replace('Diseño, definición y técnicas adaptadas a la cantidad y dirección de tu pelo.', 'Diseño, laminado y '+link(brow,'cejas pelo a pelo en Barcelona')+' y Granollers.')
    .replace('Opciones para realzar tu pestaña natural o añadir fibras según el acabado que buscas.', 'Compara '+link(lashes,'lifting y extensiones en Barcelona')+' según el efecto que buscas.')
    .replace('Hidratación visual, definición y color escogidos según tu tono natural.', 'Hidratación y '+link(lip,'micropigmentación de labios en Barcelona')+' según tu tono natural.')
    .replace('Técnicas de autor para aportar frescura, armonía y pequeños detalles personalizados.', 'Pecas y '+link(path('freckles-barcelona'),'lunares en Barcelona')+', rubor, contorno y camuflaje de ojeras.')
    .replace('Conocer y cuidar la piel para tomar mejores decisiones de tratamiento.', 'Elige entre '+tap('higiene-barcelona','limpieza facial en Barcelona')+', '+link(path('limpieza-facial-coreana-granollers'),'Dermapen','#dermapen')+' y asesoramiento.')
    .replace('Soluciones visuales diseñadas según patrón, densidad y punto de partida.', 'Compara '+link(path('micropigmentacion-capilar-barcelona'),'densidad y efecto rapado en Barcelona')+' según tu punto de partida.');
 }
 if(file===region)return h.replace('Para capilar y pecas, también atendemos en Barcelona ciudad con cita concertada.', 'También puedes elegir '+link(bc,'Barcelona ciudad')+' con cita previa y las mismas tarifas.');
 return h.replace('<h2>Micropigmentación: decide','<h2>Micropigmen&shy;tación: decide');
}
function contacts(file,h){
 return h.replace(/<a [^>]*href="(?:tel:|https:\/\/wa\.me\/34624011715)[^"]*"[^>]*>/g,a=>{
   const id=attr(a,'id'),chosen=id==='cita-granollers'?'granollers':['cita-barcelona','higiene-barcelona'].includes(id)?'barcelona':'';
   if(!chosen&&!cities.has(file))return [home,bio,contact,guide,directory].includes(file)?set(a,'data-studio-city','sin-especificar'):a;
   const town=chosen||'barcelona',where=town==='barcelona'?loc:'Granollers';
   const [key,name]=id==='higiene-barcelona'?['limpieza-facial','limpieza facial K-Beauty']:(offers[file]||[]).find(([key])=>id===key)||services[file]||['consulta','una cita'];
   const intent=attr(a,'data-contact-intent')||'valuation';
   a=set(set(a,'data-studio-city',town),'data-service',key);
   if(attr(a,'href').startsWith('tel:'))return a;
   let line=intent==='appointment'?'Quisiera pedir cita':'Me gustaría solicitar una valoración gratuita';
   if(key!=='consulta')line+=' para '+name;
   const text='Hola, Nohuska. '+line+' en '+where+'. ¿Qué disponibilidad tenéis?\n\nReferencia: WEB-'+key.toUpperCase()+'-'+town.toUpperCase()+'-DIRECTO-O-DESCONOCIDO';
   return set(set(a,'data-contact-intent',intent),'href',wa+encodeURIComponent(text));
 });
}
function schema(file,h){
 const url=base+file,listing=offers[file];
 const action=id=>{
    const a=h.match(new RegExp('<a [^>]*id="'+id+'"[^>]*>'))?.[0];
    if(!a)throw Error('Falta contacto '+file+':'+id);
    return {'@type':'CommunicateAction',target:attr(a,'href')};
 };
 const faqs=[...h.matchAll(/<details[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g)];
 return h.replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g,(m,open,raw,close)=>{
   const data=JSON.parse(raw),nodes=data['@graph']||[data];
   for(const node of [...nodes]){
     const type=node['@type'];
     if(type==='FAQPage'&&faqs.length&&cities.has(file)){
        node.mainEntity=faqs.map(([,q,a])=>({'@type':'Question',name:plain(q),acceptedAnswer:{'@type':'Answer',text:plain(a)}}));
     }
     if(['WebPage','CollectionPage','ContactPage'].includes(type)&&cards[file]){
       [node.name,node.description]=cards[file];
       node.spatialCoverage=listing?city:[city,{'@type':'City',name:'Granollers'}];
       if(node.dateModified)node.dateModified='2026-12-15';
     }
     if(type==='BreadcrumbList'&&cities.has(file))node.itemListElement.at(-1).name=plain(h.match(/<h1[^>]*>([^]*?)<\/h1>/)[1]);
     if(type!=='Service'||!cities.has(file))continue;
     node.description=cards[file][1];
     if(file===bc){
       for(const local of [brow,lip])node.availableChannel.push({'@type':'ServiceChannel',serviceLocation:place,serviceUrl:base+local+'#valoracion'});
       continue;
     }
     node.name=node.name.replace(/(?:para|cerca de) Barcelona/,'en Barcelona ciudad');
     node.areaServed=[city];
     node.availableChannel={'@type':'ServiceChannel',serviceLocation:place,serviceUrl:url+'#valoracion'};
     node.potentialAction=action('valoracion');
     const rows=file===brow?[...listing].reverse():listing;
     node.offers=rows.map(([key,name,cost,min])=>{
       const item=url+'#'+key,offer=url+'#oferta-'+key;
       nodes.push({'@type':'Service','@id':item,name:name+' en Barcelona ciudad',serviceType:name,provider:node.provider,url:item,areaServed:city,
          availableChannel:{'@type':'ServiceChannel',serviceLocation:ref(studio),serviceUrl:item},offers:ref(offer),potentialAction:action(key)});
       const o={'@type':'Offer','@id':offer,name,url:item,itemOffered:ref(item),seller:ref(base+'#business')};
       if(min)o.priceSpecification={'@type':'PriceSpecification',minPrice:cost.toFixed(2),priceCurrency:'EUR'};
       else Object.assign(o,{price:cost.toFixed(2),priceCurrency:'EUR'});
       if(file===brow)o.description=name+' en Barcelona ciudad.'+(cost===277?' Unas 2 horas.':'')+' Repaso aparte a las 6–8 semanas: 50 €.';
       if(file===lip)o.description=name+' en Barcelona ciudad. Repaso aparte a las 6–8 semanas: 60 €.';
       return o;
     });
   }
   return open+JSON.stringify(data)+close;
 });
}
const preload=[path('micropigmentacion-capilar-barcelona'),path('micropigmentacion-capilar-granollers'),path('nohuska-natural-brow-granollers'),bio];
pages.add(preload[2]);
function format(file,h){
 if(preload.includes(file))h=h.replace(/<link [^>]*as="font"[^>]*>/,m=>m+['dm-sans-latin-wght-normal','cormorant-latin-wght-italic'].map(font=>'<link as="font" crossorigin="" href="/assets/rediseno/fonts/'+font+'.woff2" rel="preload" type="font/woff2"/>').join(''));
 if(!pages.has(file)||file===preload[2])return h;
 h=h.replace(/<main\b[^]*?<\/main>/,m=>sharedCopy(file,m));
 if(file==='navidad-2026.html')return h;
 if(cities.has(file)||[guide,contact,home,bio,directory].includes(file))h=h.replace(/nohuska-conversiones\.js\?v=[\w-]+/,'nohuska-conversiones.js?v=20261215-sedes');
 return schema(file,contacts(file,h));
}
function text(t){
 return t.replace(/^> Centro de estética.+$/m,'> Nohuska Beauty Lab tiene estudio en Barcelona ciudad y en Granollers (Vallès Oriental), con cita previa y las mismas tarifas en ambos estudios. [Catálogo oficial](https://nohuska.com/tratamientos/guia-tratamientos-nohuska.html).')
   .replace('atención presencial con cita previa para pecas, lunares cosméticos y micropigmentación capilar.', 'atención presencial con cita previa para todo el catálogo.')
   .replace(/^- Cejas, labios, pestañas, limpieza facial y rituales Nohuska Men .+$/m,'- Cejas, labios, pestañas, higiene facial, Dermapen, programas de piel, tratamientos faciales, pecas y lunares, capilar, Men y Smile en ambas ciudades. Elige tu estudio al pedir cita por WhatsApp: [Barcelona ciudad](https://nohuska.com/contacto.html#cita-barcelona) o [Granollers](https://nohuska.com/contacto.html#cita-granollers).')
   .replace('nanoblading para Barcelona','nanoblading en Barcelona')
   .replace('la cita de cejas se realiza en el estudio de Granollers.', '257 € y 277 € respectivamente. Repaso aparte: 50 € a las 6–8 semanas.')
   .replace('labios para Barcelona','labios en Barcelona')
   .replace('micropigmentacion-labios-barcelona.html)', 'micropigmentacion-labios-barcelona.html): Lip Blush, Candy Lips y Powder Lips 285 €, Labios 3D 325 €, Dark Lips desde 350 €. Repaso aparte 60 €.\n- [Lifting y extensiones en Barcelona](https://nohuska.com/tratamientos/pestanas-barcelona.html#tarifas-pestanas): lifting coreano sin tinte 45 € o con tinte vegano 55 €, 1 hora en ambos casos. Click Lash 35 €; pelo a pelo o volumen 55 €.')
   .replace('Otras zonas y objetivos tienen presupuesto individual.', 'Coronilla desde 650 €, densidad localizada desde 550 €, capilar completa desde 1.200 €, densidad femenina desde 750 € y mantenimiento anual desde 250 € en ambos estudios.');
}
function sitemap(xml){
 for(const f of [...cities,directory,guide,region,home,contact,bio]){
   xml=xml.replace(new RegExp('(<loc>'+base+(f===home?'':f)+'</loc><lastmod>)[^<]+'),(_,open)=>open+'2026-12-15');
 }
 return xml;
}
module.exports={format,sitemap,cards,pages,text};
