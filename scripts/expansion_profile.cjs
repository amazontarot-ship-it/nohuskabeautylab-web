'use strict';
// A partir de las cartas aprobadas: una sola fuente para técnica, intención, precio y referencia.
const fs=require('node:fs'),path=require('node:path');
const {cards,rates}=require('./direct_routes.cjs');
const home='https://nohuska.com/', guide='guia-tratamientos-nohuska';
const fileFor=key=>'tratamientos/'+key+'.html';
const wa='https://wa.me/34624011715?text=';
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const attr=(t,k)=>t.match(new RegExp(' '+k+'="([^"]*)"'))?.[1];
const plain=s=>s.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const link=(key,label)=>'<a href="/'+fileFor(key.split('#')[0])+(key.includes('#')?'#'+key.split('#')[1]:'')+'">'+label+'</a>';
const cap='micropigmentacion-capilar-barcelona',brows='micropigmentacion-cejas-barcelona',lips='micropigmentacion-labios-barcelona';
let catalog;
function getRate(code){
 if(!catalog){
   catalog=new Map();
   for(const file of Object.keys(cards)){
     const html=read(file);
     for(const r of rates(html)){
       const tag=html.match(new RegExp('<a [^>]+data-rate-id="'+r.code+'"[^>]*>'))[0];
       const message=new URL(r.href).searchParams.get('text');
       if(!message.includes('Granollers')||!message.includes('-GRANOLLERS-')||catalog.has(r.code))throw Error(r.code);
       const bcn=message.replace('Granollers','Barcelona ciudad').replace('-GRANOLLERS-','-BARCELONA-');
       catalog.set(r.code,{...r,intent:attr(tag,'data-contact-intent'),url:wa+encodeURIComponent(bcn).replaceAll('(','%28').replaceAll(')','%29')});
     }
   }
 }
 if(!catalog.has(code))throw Error('Tarifa desconocida: '+code);
 return catalog.get(code);
}
function consult(code,label,show=true){
 const r=getRate(code);
 return '<a id="bcn-'+code+'" href="'+r.url+'" data-fixed-consultation="" data-studio-city="barcelona" data-service="'+code+
   '" data-contact-intent="'+r.intent+'" data-cta-position="consulta-bcn-'+code+'" aria-label="Consultar '+r.name+' · '+r.price+
   ' en Barcelona ciudad por WhatsApp">'+label+(show?' · '+r.price.replace(/^Desde/,'desde'):'')+'</a>';
}
function change(m,from,to){
 if(!m.includes(from))throw Error('Falta el texto original: '+from);
 return m.replace(from,()=>to);
}
function directory(m){
 const swap=(from,to)=>{m=change(m,from,to)};
 // La cabecera fija solapa el primer título al saltar desde otra ficha.
 swap('<section class="category" id="cejas">','<section class="category" id="cejas" style="scroll-margin-top:2.5rem">');
 swap('Estudiamos proporciones, expresión y crecimiento natural para definir la forma más favorecedora.',
   '¿Quieres otra forma? En Barcelona, pide '+consult('diseno-cejas','diseño con visagismo y depilación')+'.');
 swap('Retiramos únicamente el pelo necesario para limpiar y conservar el diseño.',
   'Si te gusta la forma, basta con perfilarla. En Barcelona: '+consult('mantenimiento-cejas','mantenimiento')+'.');

 swap('(aprox. <strong>1 hora</strong> con tinte).','(aprox. <strong>1 hora</strong>). En Barcelona: '+consult('laminado-sin-tinte','sin tinte',false)+' o '+consult('natural-brow-con-tinte','Natural Brow™',false)+'.');
 swap('Coloración adaptada para definir el pelo y reforzar visualmente la forma diseñada.',
   'En Barcelona, consulta el '+consult('tinte-hibrido','tinte híbrido',false)+'.');
 swap('En Nohuska el nanoblading es manual. Los nano brows a máquina se realizan con un dermógrafo.',
   'En '+link(brows+'#nanoblading','nanoblading en Barcelona')+', Valentina traza cada pelo a mano. Los nano brows a máquina usan dermógrafo.');
 swap('Sombreado progresivo con intensidad suave para aportar forma sin crear un bloque de color.',
   'Sombreado suave y gradual. '+link(brows+'#bcn-powder-brows','Powder Brows en Barcelona: 287 €')+'.');
 swap('Experiencia orientada a mejorar el aspecto hidratado y cuidado de los labios.',
   'Hidratación sin micropigmentación. '+link(lips+'#bcn-hydra-lips','Hydra Lips en Barcelona: 55 €')+'.');
 swap('Coloración semipermanente con acabado fresco o empolvado según el efecto elegido.',
   'Compara los '+link(lips+'#precios-labios','acabados y precios en Barcelona')+'.');
 swap('Efecto rubor estratégico adaptado al subtono y estructura del rostro.',
   'Rubor según tu subtono. En Barcelona: '+consult('blush','Blush')+'.');
 swap('Matices suaves de luz y sombra para equilibrar visualmente los volúmenes.',
   'Luz y sombra con un acabado sutil. En Barcelona: '+consult('contouring','Facial Contouring')+'.');
 swap('Valoración del tono, la piel y el tipo de ojera antes de recomendar la técnica.',
   'Valentina estudia el tono antes de recomendar el '+consult('ojeras','camuflaje en Barcelona')+'.');
 swap('Dermapen</a> y asesoramiento.', 'Dermapen</a> y asesoramiento. En Barcelona: '+consult('dermapen-3','bono de tres sesiones de Dermapen')+'.');
 swap('Revisamos necesidades, hábitos y objetivos antes de proponer una rutina.',
   'En Barcelona, Valentina valora tu piel y te orienta: '+consult('dermapen-facial','Dermapen facial')+' o '+consult('silk-skin-ritual','higiene con dermaplaning')+'.');
 swap('Recomendación práctica de pasos y productos según tus necesidades reales.',
   'Una rutina coreana a tu medida. En Barcelona: '+consult('skin-consulting','Skin Consulting')+'.');
 swap('Diseño de implantación visual para suavizar o redefinir las entradas.',
   'En Barcelona, '+link(cap+'#entradas','el diseño de entradas')+' incluye tres sesiones por 450 € en total.');
 swap('Trabajo localizado para reducir visualmente el contraste del cuero cabelludo.',
   'En Barcelona, '+link(cap+'#densidad','densidad localizada desde 550 €')+' o '+link(cap+'#post-injerto','densificación tras un injerto desde 597 €')+'.');
 swap('Plan integral de distribución, tono y sesiones tras valoración presencial.',
   'Valentina adapta la línea frontal al corte de pelo. '+link(cap+'#efecto-rapado','Efecto rapado en Barcelona')+'.');
 return m;
}
function eyebrow(m){
 m=change(m,'Respuesta rápida','Cejas pelo a pelo en Barcelona');
 m=change(m,'Las tarifas se confirman en la valoración. El repaso se cobra aparte: consulta su precio y cuándo conviene realizarlo antes de fijar la cita. No presentamos el importe inicial como coste total de tratamiento y mantenimiento.',
   'El '+consult('repaso-nohuska','repaso a las 6–8 semanas')+' se cobra aparte. Si buscas un acabado suave de maquillaje, compara '+consult('powder-brows','Powder Brows')+' y '+consult('tecnica-mixta','técnica mixta')+'.');
 m=change(m,'Las correcciones de micropigmentación antigua cuestan desde 350 €. Valoramos el pigmento existente y confirmamos el presupuesto antes de reservar.',
   '¿Llevas pigmento antiguo? '+consult('correccion','Corrección en Barcelona')+'. Valoración gratuita antes de decidir.');
 return change(m,'Al comparar presupuestos en Barcelona, revisa qué técnica concreta te proponen y por qué, si el retoque está incluido y qué límites supone un trabajo anterior.',
   'Si quieres ordenar el pelo sin pigmentar la piel, compara '+link(guide+'#cejas','diseño, tinte y laminado de cejas en Barcelona')+'.');
}
function lip(m){
 return change(m,'La micropigmentación labial puede reforzar visualmente un contorno poco definido, aportar una sensación de tono uniforme o equilibrar pequeñas diferencias. No añade volumen y no debe dibujarse fuera de la anatomía para simularlo.',
  'La micropigmentación define el contorno y equilibra el tono sin añadir volumen. Si buscas hidratación cosmética, en Barcelona puedes elegir '+consult('hydra-lips','Hydra Lips')+' o '+consult('hydra-lips-color','Hydra Lips Color')+'.');
}
function scalp(m){
 m=change(m,'Densidad o efecto rapado en hombres','Capilar masculina: densidad o rapado');
 m=change(m,'El <strong>efecto densidad</strong> se estudia entre el cabello que conservas para reducir visualmente el contraste del cuero cabelludo, por ejemplo en una raya más ancha o en zonas localizadas.','En micropigmentación capilar masculina, el <strong>efecto densidad</strong> reduce visualmente el contraste entre el pelo que conservas y el cuero cabelludo.');
 m=change(m,'Para un <strong>efecto rapado</strong> con el pelo muy corto, Valentina dibuja contigo la línea frontal.',
   'Para un <strong>efecto rapado</strong>, Valentina dibuja contigo la '+'<a href="#entradas">línea frontal</a>'+' y adapta la transición a tu corte.');
 m=change(m,'La transición se adapta a tus entradas y al tono de tu cabello.','El tono se elige junto a tu pelo natural.');
 m=change(m,'En la zona donante, Valentina distingue entre','Tras un injerto, Valentina valora la zona donante. Camuflaje de');
 return m;
}
function lashes(m){
 return change(m,'El lifting coreano con tinte realza la curvatura y da color a tus pestañas. Si también quieres definir las cejas, Korean Gaze™ combina el lifting con Natural Brow™.',
  'El lifting coreano curva tu pestaña natural. Korean Gaze™ combina lifting con tinte y Natural Brow™ por 85 € (110 € por separado). ¿Prefieres extensiones? La primera puesta incluye el efecto Fox Eye, Cat Eye, Anime o Medusa.');
}
function hub(m){
 m=change(m,'<td>Desde 450 €</td><td>Área, efecto deseado y plan individual tras valoración.</td>',
   '<td>Entradas: 450 € por tres sesiones.</td><td>'+link(cap+'#densidad-femenina','Densidad femenina sin rapar')+' desde 750 €. '+link(cap+'#cicatrices','Consulta cicatrices e injertos')+'.</td>');
 return change(m,'Revisa el alcance y los cuidados en la ficha de cada servicio. Confirma también las condiciones de repaso o mantenimiento: no se presupone que estén incluidos en todas las tarifas.',
   'Para mejillas, contorno y ojeras, consulta la '+link(guide+'#rostro','micropigmentación facial en Barcelona')+'. En la valoración gratuita aclaramos qué incluye la sesión y qué repasos se cobran aparte.');
}
const replacements={
 'cejas-valles-oriental':['La cita se realiza en <strong>Avinguda Sant Esteve, 40, 08402 Granollers</strong>, no en una sede distinta de tu municipio. Si vienes desde el entorno de Mollet, Parets y Montmeló, desde Cardedeu y Llinars o desde Sant Celoni, confirma primero el servicio y el tiempo de cita; después calcula la ruta según el transporte y la hora de salida que elijas.',
  'La cita es en <strong>Avinguda Sant Esteve, 40, 08402 Granollers</strong>. Desde Mollet, Parets, Montmeló, Cardedeu, Llinars o Sant Celoni, confirma la duración antes de salir. Si buscas '+link('nohuska-men-granollers#precios','cejas masculinas')+', distingue el mantenimiento (15 €) del diseño Premium con visagismo (25 €).'],
 'micropigmentacion-valles-oriental':['El estudio se encuentra en Granollers, punto accesible desde distintos municipios del Vallès Oriental. Trabajamos exclusivamente con cita para dedicar tiempo al diagnóstico y al diseño.',
  'Antes de venir a Granollers, consulta por separado '+link('micropigmentacion-labios-granollers#tarifa-hydra-lips','Hydra Lips sin micropigmentación')+', '+link('micropigmentacion-labios-granollers#lip-blush','Lip Blush')+' o el '+link('micropigmentacion-granollers#tarifa-lunar','diseño de un lunar')+'.'],
 'pestanas-valles-oriental':['Si ya llevas extensiones, Nohuska valora su estado antes de confirmar el mantenimiento. No necesitas elegir una nueva puesta para consultar.',
  'Nohuska valora las extensiones que llevas antes de confirmar el '+link('extensiones-pestanas-granollers#relleno','relleno de 35 €')+' o la '+link('extensiones-pestanas-granollers#retirada','retirada de 15 €')+'.'],
 'limpieza-facial-valles-oriental':['Cuéntanos si observas tirantez, sensibilidad, textura, exceso de grasa o una rutina que ya no te funciona. Te orientaremos antes de venir.',
   '¿Buscas algo más que una limpieza? Compara el '+link('limpieza-facial-coreana-granollers#dermaplaning','ritual con dermaplaning (65 €)')+' con '+link('limpieza-facial-coreana-granollers#dermapen','Dermapen facial (85 €)')+' antes de pedir cita.'],
 'smile':['Joyería dental personalizada en Granollers. Desde un destello delicado y minimalista hasta una composición que refleja tu personalidad.',
   'Gemas dentales en Granollers y '+'<a href="#cita-barcelona">Barcelona ciudad</a>'+'. Desde un destello sutil hasta una composición que refleja tu personalidad.'],
 'nohuska-men':['Diseño de cejas, cuidado facial y estética masculina en Granollers. Precisión, discreción y personalidad en cada detalle.',
   'Diseño de cejas, cuidado facial y estética masculina en Granollers y '+'<a href="#cita-barcelona">Barcelona ciudad</a>'+'. Precisión y discreción en cada detalle.'],
 'resultados':['Escríbenos qué quieres mejorar y qué día te va bien.','Consulta '+link(guide,'tratamientos y precios en Barcelona y Granollers')+'.'],
 'cejas':['Escríbenos qué quieres mejorar y qué día te va bien.','¿Prefieres Barcelona? '+link(brows,'Consulta las técnicas de cejas')+'.'],
 'micropigmentacion-cejas':['Escríbenos qué quieres mejorar y qué día te va bien.','Para '+link(brows+'#precios-cejas-barcelona','microblading o nanoblading en Barcelona')+', elige allí tu técnica.'],
 'micropigmentacion-labios':['¿Dudas entre dos tonos? Valentina te orienta sin compromiso.','¿Prefieres '+link(lips,'una cita de labios en Barcelona')+'? Valentina te orienta.'],
 'pestanas':['Escríbenos qué quieres mejorar y qué día te va bien.','También puedes consultar '+link('pestanas-barcelona','lifting y extensiones en Barcelona')+'.'],
 'limpieza-facial-coreana':['Escríbenos qué quieres mejorar y qué día te va bien.','Si prefieres Barcelona, consulta '+link(guide+'#skincare','los rituales faciales y sus precios')+'.']
};
const cityEdits={[guide]:directory,[brows]:eyebrow,[cap]:scalp,[lips]:lip,'pestanas-barcelona':lashes,'micropigmentacion-barcelona':hub};
const filename=key=>['smile','resultados'].includes(key)?key+'.html':fileFor(cityEdits[key]||key.endsWith('-oriental')?key:key+'-granollers');
const pages=new Map([...Object.keys(cityEdits),...Object.keys(replacements)].map(k=>[filename(k),k]));
function format(file,h){
 const key=pages.get(file);
 if(!key)return h;
 const original=h.match(/<main\b[^]*?<\/main>/)[0];
 const body=cityEdits[key]?cityEdits[key](original):change(original,...replacements[key]);
 const actions=[...body.matchAll(/<a id="bcn-([^"]+)"[^>]*>[^]*?<\/a>/g)].map(([anchor,code])=>{
    const rate=getRate(code);
    return {'@type':'CommunicateAction','@id':home+file+'#consulta-bcn-'+code,
      name:'Consultar en Barcelona ciudad: '+rate.name+' · '+rate.price,
      url:home+file+'#bcn-'+code,target:attr(anchor,'href')};
 });
 const links=[...body.matchAll(/<a [^>]*href="(\/[^"]*\.html(?:#[^"]+)?)"/g)].map(m=>home+m[1].slice(1)).filter(u=>!original.includes('href="'+u.slice(home.length-1)+'"'));
 return h.replace(original,()=>body).replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g,(m,o,raw,c)=>{
   const data=JSON.parse(raw);
   const node=(data['@graph']||[data]).find(n=>['WebPage','CollectionPage'].includes(n['@type']));
   if(!node||(!actions.length&&!links.length))return m;
   if(actions.length)node.potentialAction=[...[].concat(node.potentialAction||[]),...actions];
   if(links.length)node.relatedLink=[...new Set([...[].concat(node.relatedLink||[]),...links])];
   return o+JSON.stringify(data)+c;
 });
}
function summary(text,read){
 for(const f of pages.keys()){
   const h=read(f);
   for(const [,code] of h.matchAll(/<a id="bcn-([^"]+)"/g)){
     const token='[WhatsApp Barcelona]('+getRate(code).url+')';
     if(!text.includes(token))throw Error('Falta el enlace de '+code);
     text=text.replace(token,'[Ver en Barcelona]('+home+f+'#bcn-'+code+') · '+token);
   }
 }
 return text;
}
function sitemap(text){
 return text.replace(/<loc>https:\/\/nohuska\.com\/([^<]+)<\/loc><lastmod>[^<]+/g,(m,f)=>
   pages.has(f)?'<loc>'+home+f+'</loc><lastmod>2026-12-15':m);
}
module.exports={format,summary,sitemap,pages};
