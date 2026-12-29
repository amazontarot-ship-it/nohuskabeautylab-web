'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {tarifa,codigos,codigosAdicionales,combinado}=require('./tarifas.cjs');
const site='https://nohuska.com',langs=['es','ca','en'],cities=['Granollers','Barcelona'];
const page=(b,l)=>['tratamientos/carta-','ca/tractaments-preus-','en/treatments-prices-'][langs.indexOf(l)]+cities[b].toLowerCase()+'.html';
const read=(dir,f)=>fs.readFileSync(path.join(dir,f),'utf8').replace(/\r/g,'');
const write=(dir,f,h)=>fs.writeFileSync(path.join(dir,f),h);
const plain=s=>s.replace(/<[^>]*>|&shy;/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const schema=/<script type="application\/ld\+json">([^]*?)<\/script>/;
const codes=[...codigos.slice(0,19),...codigosAdicionales,...codigos.slice(19)];
const translations=[
 ['Manteniment amb depilació|Disseny amb visatgisme i depilació|Tint híbrid amb visatgisme|Laminat sense tint|Natural Brow™ · Laminat amb tint híbrid|Microblading|Nanoblading hiperrealista|Powder Brows|Tècnica mixta|Correcció de treballs anteriors|Repàs al cap de 6–8 setmanes|Retoc anual|Valoració de celles',
 'Tint de pestanyes|Lífting coreà sense tint|Lífting coreà amb tint vegà|Korean Gaze™ · Natural Brow™ i lífting amb tint|Primera posada, pèl a pèl o volum|Reompliment|Retirada d’extensions',
 'Lip Blush · Candy Lips · Powder Lips|Llavis 3D|Dark Lips · Neutralització|Repàs al cap de 6–8 setmanes|Sessió addicional de neutralització|Retoc anual de llavis|Valoració de llavis|Hydra Lips|Hydra Lips Color|Hydra Lips · 3 sessions|Hydra Lips Color · 3 sessions',
 'Signature Freckles · Pigues|Micropigmentació de coloret|Contorn facial|Camuflatge d’ulleres|Piga de bellesa · Beauty Spot|Dúo · 2 pigues de bellesa|Fortuna · 3 pigues de bellesa|Valoració facial',
 'K-Beauty Luxury Facial · Neteja facial vegana|Dermaplaning · Només amb K-Beauty|Silk Skin Ritual · K-Beauty i dermaplaning|Dermapen facial|Dermapen · Cara i coll|Dermapen · Cara, coll i escot|Dermapen · 3 sessions|Dermapen · 5 sessions|K-Beauty Skin Consulting · Rutina coreana a mida|Valoració de la pell|Luxury Skin Journey|Diamond Skin Journey',
 'Entrades|Coroneta|Densitat localitzada|Micropigmentació capil·lar completa|Densitat femenina|Manteniment anual|Cicatrius localitzades|Cicatrius FUE|Cicatriu FUT/FUSS|Densificació després d’un empelt|Valoració capil·lar',
 'Manteniment de celles|Disseny Premium amb visatgisme i depilació|Laminat sense tint|Laminat amb tint híbrid|Laminat o allisat de bigoti|K-Beauty Luxury Facial|Microblading|Nanoblading masculí|Powder Brows|Tècnica mixta|Correcció de treballs anteriors|Repàs al cap de 6–8 setmanes|Retoc anual|Men Essential|Men Signature|Men Total|Men Diamond'],
 ['Brow maintenance and hair removal|Brow mapping, shaping and hair removal|Hybrid brow tint with mapping|Brow lamination without tint|Natural Brow™ · Lamination with hybrid tint|Microblading|Hyperrealistic nanoblading|Powder Brows|Combination brows|Previous work correction|Touch-up after 6–8 weeks|Annual refresh|Brow consultation',
 'Lash tint|Korean lash lift without tint|Korean lash lift with vegan tint|Korean Gaze™ · Natural Brow™ and tinted lash lift|Full set · Classic or volume|Infills|Extension removal',
 'Lip Blush · Candy Lips · Powder Lips|3D lips|Dark Lips · Neutralisation|Touch-up after 6–8 weeks|Additional neutralisation session|Annual lip refresh|Lip consultation|Hydra Lips|Hydra Lips Color|Hydra Lips · 3 sessions|Hydra Lips Color · 3 sessions',
 'Signature Freckles|Blush micropigmentation|Facial contouring|Under-eye camouflage|Beauty Spot|Dúo · 2 beauty spots|Fortuna · 3 beauty spots|Facial consultation',
 'K-Beauty Luxury Facial · Vegan cleansing facial|Dermaplaning · K-Beauty add-on only|Silk Skin Ritual · K-Beauty and dermaplaning|Dermapen facial|Dermapen · Face and neck|Dermapen · Face, neck and décolletage|Dermapen · 3 sessions|Dermapen · 5 sessions|K-Beauty Skin Consulting · Personalised Korean skincare routine|Skin consultation|Luxury Skin Journey|Diamond Skin Journey',
 'Receding hairline|Crown|Localised density|Full scalp micropigmentation|Female scalp density|Annual maintenance|Localised scars|FUE scars|FUT/FUSS scar|Density after a transplant|Scalp consultation',
 'Brow maintenance|Premium brow mapping and shaping|Lamination without tint|Lamination with hybrid tint|Moustache lamination or straightening|K-Beauty Luxury Facial|Microblading|Men’s nanoblading|Powder Brows|Combination brows|Previous work correction|Touch-up after 6–8 weeks|Annual refresh|Men Essential|Men Signature|Men Total|Men Diamond']
].map(groups=>groups.join('|').split('|'));
const sections=['cejas','pestanas','labios','rostro','skincare','capilar','nohuska-men','nohuska-smile'];
const labels=[['Cejas','Pestañas','Labios','Micropigmentación facial','Skincare','Micropigmentación capilar','Nohuska Men','Nohuska Smile'],['Celles','Pestanyes','Llavis','Micropigmentació facial','Cura de la pell','Micropigmentació capil·lar','Nohuska Men','Nohuska Smile · Joies dentals'],['Brows','Lashes','Lips','Facial micropigmentation','Skincare','Scalp micropigmentation','Nohuska Men','Nohuska Smile · Tooth gems']];
const group=i=>[13,20,31,39,51,62,79,88].findIndex(end=>i<end);
assert(translations.every(v=>v.length===79));
function context(b,l){
 const city=cities[b],slug=city.toLowerCase(),n=langs.indexOf(l),tr=(...a)=>a[n],url=site+'/'+page(b,l),other=page(1-b,l);
 const address=b?'Carrer de Provença, 238 · 08008 Barcelona':'Avinguda Sant Esteve, 40 · 08402 Granollers';
 const title=tr('Carta de tratamientos y precios en ','Tractaments i preus a ','Beauty treatments and prices in ')+city+' | Nohuska';
 const desc=tr('Elige tu tratamiento en Nohuska '+city+': limpieza facial coreana, diseño de cejas, Hydra Lips, Nohuska Men y joyas dentales. Precios y cita por WhatsApp.',
 'Consulta els preus de Nohuska '+city+' per a neteja facial coreana, disseny de celles, Hydra Lips, tractaments per a homes i joies dentals. Cita per WhatsApp.',
 'Explore prices at Nohuska '+city+' for Korean facials, eyebrow shaping, Hydra Lips, men’s grooming and tooth gems. Request an appointment on WhatsApp.');
 const money=s=>s==='Gratis'?tr(s,'Gratuïta','Free'):s==='Tras valoración'?tr(s,'Preu a consulta','On request'):tr(s,s.replace('Desde','Des de'),s.replace('Desde','From').replace(/([\d.]+) €/g,(_,p)=>'€'+p.replace('.',',')));
 const langLinks=langs.map((k,i)=>k===l?'':'<a lang="'+k+'" hreflang="'+k+'" href="/'+page(b,k)+'">'+['Español','Català','English'][i]+'</a>').filter(Boolean).join(' · ');
 function rate(code,esName){
  const i=codes.indexOf(code);assert(i>=0,code);
  const a=tarifa(slug,code),price=money(a.price),name=n&&i<79?translations[n-1][i]:esName;
  const action=a.intent==='appointment'?tr('Quisiera cita','Voldria hora','I’d like to book'):tr('Quisiera una valoración','Voldria una valoració','I’d like a consultation');
  const msg=tr('Hola, ','Hola, ','Hello ')+'Nohuska '+city+'. '+action+': '+labels[n][group(i)]+' · '+name+' ('+price+')'+(code==='capilar-entradas'?tr(' en total por tres sesiones',' en total per tres sessions',' total for three sessions'):'')+tr('. ¿Qué disponibilidad tenéis?','. Quina disponibilitat teniu?','. What availability do you have?');
  const ref='WEB-'+[code,slug,l].join('-').toUpperCase()+'-DIRECTO-O-DESCONOCIDO';
  const wa='https://wa.me/34624011715?text='+encodeURIComponent(msg+'\n\n'+tr('Referencia','Referència','Reference')+': '+ref).replaceAll('%20','+');
  return {...a,name,display:price,wa};
 }
 return {city,slug,n,b,l,url,other,tr,address,title,desc,money,langLinks,rate};
}

function note(x,key,a){
 const {tr,slug,money,b}=x;
 const notes={
  'diseno-cejas':tr('Estudiamos la forma y el gesto antes de depilar. Si solo quieres conservar el diseño, elige mantenimiento.','Estudiem les faccions i el gest abans de depilar. Per mantenir la forma, tria manteniment.','We map the shape to your features before removing hair. To keep your current shape, choose maintenance.'),
  'tinte-hibrido':tr('Aporta color temporal sin cambiar la dirección del pelo.','Aporta color temporal sense canviar la direcció del pèl.','Temporary colour without changing the direction of your brow hair.'),
  'laminado-sin-tinte':tr('Visagismo, diseño personalizado, depilación y laminado.','Visatgisme, disseny, depilació i laminat.','Brow mapping, shaping, hair removal and lamination.'),
  'natural-brow-con-tinte':tr('Visagismo, diseño personalizado, depilación, laminado y tinte híbrido personalizado.','Disseny amb visatgisme, depilació, laminat i tint híbrid.','Mapping, shaping, hair removal, lamination and a customised hybrid tint.'),
  'hydra-lips':tr('Hidratación cosmética para un acabado suave y luminoso, sin añadir volumen.','Hidratació cosmètica per a uns llavis suaus i lluminosos, sense afegir volum.','Cosmetic hydration for soft, glossy lips. It does not add volume.'),
  'hydra-lips-color':tr('Hidratación y un toque de color temporal, distinto de Lip Blush.','Hidratació i un toc de color temporal, diferent de Lip Blush.','Hydration with a temporary tint, distinct from Lip Blush.'),
  kbeauty:tr('Limpieza facial coreana personalizada con masaje facial, cervical y capilar · 60 min aprox.','Neteja facial coreana a mida amb massatge facial, cervical i capil·lar · uns 60 min.','Personalised Korean cleansing facial with face, neck and scalp massage · about 60 min.'),
  'silk-skin-ritual':tr('Si buscas exfoliación superficial y retirar el vello fino en la misma cita.','Exfoliació superficial i retirada del borrissol facial a la mateixa cita.','Surface exfoliation and fine facial hair removal during the same visit.'),
  'dermapen-facial':tr('Microneedling estético. Valoramos tu piel y la textura que te gustaría mejorar antes de elegir zona o bono.','Microneedling estètic. Valorem la textura i les necessitats de la pell abans de triar zona o abonament.','Cosmetic microneedling. Discuss skin texture and suitability before choosing an area or package.'),
  'luxury-skin-journey':tr('Silk Skin Ritual y una sesión de Dermapen facial · Validez: 3 meses.','Silk Skin Ritual i un Dermapen facial · Validesa: 3 mesos.','Silk Skin Ritual and one Dermapen facial · Valid for 3 months.'),
  'diamond-skin-journey':tr('Silk Skin Ritual, tres sesiones de Dermapen facial y rutina coreana · Validez: 6 meses.','Silk Skin Ritual, tres sessions de Dermapen facial i rutina coreana · Validesa: 6 mesos.','Silk Skin Ritual, three Dermapen facials and a Korean skincare routine · Valid for 6 months.'),
  'capilar-entradas':tr('Precio total por tres sesiones.','Preu total de tres sessions.','Total for three sessions.'),
  'men-premium':tr('Diseño de cejas masculino según tus facciones y el grosor que quieras conservar.','Disseny de celles masculí segons les faccions i el gruix que vulguis conservar.','Men’s brow shaping based on your features and preferred thickness.'),
  'men-essential':tr('Diseño Premium y limpieza facial.','Disseny Premium i neteja facial.','Premium brow design and facial.'),
  'men-signature':tr('Laminado sin tinte y limpieza facial.','Laminat sense tint i neteja facial.','Untinted lamination and facial.'),
  'men-total':tr('Laminado sin tinte, alisado de bigote y limpieza facial.','Laminat sense tint, allisat de bigoti i neteja facial.','Untinted lamination, moustache straightening and facial.'),
  'men-diamond':tr('Laminado con tinte, limpieza facial y Dermapen facial.','Laminat amb tint, neteja facial i Dermapen facial.','Tinted lamination, cleansing facial and Dermapen facial.'),
  'diamond-touch':tr('Joya dental estética. Para un diseño a medida, consulta Signature Smile.','Joia dental estètica. Per a un disseny a mida, consulta Signature Smile.','A decorative tooth gem. Ask about Signature Smile for a custom design.')
 };
 const small=t=>'<small class="detail">'+t+'</small>';
 let s=notes[key]?small(notes[key]):'';
 if(/^(men-)?(microblading|nanoblading|powder-brows|tecnica-mixta)$/.test(key)){
  const fee=tarifa(slug,key.startsWith('men-')?'men-repaso':'repaso-nohuska').price;
  const total=money((parseInt(a.price)+parseInt(fee))+' €');
  s=small(tr('Primera sesión. Repaso a las 6–8 semanas aparte: '+fee+'. Total con un repaso: ', 'Primera sessió. Repàs a les 6–8 setmanes a part: '+fee+'. Total amb un repàs: ','First session. Touch-up at 6–8 weeks charged separately: '+money(fee)+'. Total with one touch-up: ')+total+'.');
 }
 if(b&&/^(korean-gaze|men-(essential|signature|total|diamond)|pack-duo|pack-fortuna|bono-hydra-lips(-color)?|dermapen-[35]|(luxury|diamond)-skin-journey)$/.test(key)){
  const comp=combinado(slug,key);
  s+=small(tr('Por separado, ','Preu per separat: ','Separate price: ')+money(comp.total)+
    tr(' · Ahorro de ',' · Estalvi: ',' · Savings: ')+money(comp.saving));
 }
 return s;
}
function questions(x){
 const {b,city,slug,tr,money}=x;
 const p=k=>money(tarifa(slug,k).price);
 const items=[
 [tr('¿Qué incluye la limpieza facial en ','Què inclou la neteja facial a ','What does a Korean facial include in ')+city+'?',tr('K-Beauty Luxury Facial incluye cosmética vegana y masaje facial, cervical y capilar. Unos 60 minutos por ','K-Beauty Luxury Facial inclou cosmètica vegana i massatge facial, cervical i capil·lar. Uns 60 minuts per ','K-Beauty Luxury Facial includes vegan skincare and face, neck and scalp massage. About 60 minutes for ')+p('kbeauty')+'. '+tr('Con dermaplaning, el Silk Skin Ritual cuesta ','Amb dermaplaning, el Silk Skin Ritual costa ','With dermaplaning, the Silk Skin Ritual costs ')+p('silk-skin-ritual')+'.'],
 [tr('¿Qué diferencia hay entre dermaplaning y Dermapen?','Quina diferència hi ha entre dermaplaning i Dermapen?','Should I choose dermaplaning or Dermapen?'),tr('El dermaplaning exfolia la superficie y retira vello fino durante la limpieza. Dermapen es microneedling estético y requiere valorar la piel y la zona antes de elegir.','El dermaplaning exfolia la superfície i retira el borrissol durant la neteja. Dermapen és microneedling estètic i cal valorar la pell i la zona abans de triar.','Dermaplaning removes fine facial hair and exfoliates during cleansing. Dermapen uses cosmetic microneedling. We assess your skin and the area before advising you.')],
 [tr('¿Puedo consultar un curso o una colaboración?','Puc consultar un curs o una col·laboració?','Do you offer training or salon partnerships?'),tr('La formación privada 1:1 de cejas, nanoblading, pecas y capilar se imparte en Granollers. Para incorporar servicios a tu centro, contacta con Nohuska Partners.','La formació privada individual de celles, nanoblading, pigues i micropigmentació capil·lar es fa a Granollers. Si tens un centre, contacta amb Nohuska Partners.','Private one-to-one training in brows, nanoblading, freckles and scalp micropigmentation takes place in Granollers. For visiting permanent makeup services at your salon, contact Nohuska Partners.')]
 ];
 return items;
}

function graph(x,rates,source,faq){
 const {n,b,url,l,slug,city,title,desc,tr}=x;
 const original=JSON.parse(source.match(schema)[1])['@graph'];
 const ref=id=>({'@id':id}),part=i=>ref(url+'#'+i),office=ref(site+'/#'+(b?'barcelona':'business'));
 const nodes=original.filter(a=>['Person','Organization'].includes(a['@type'])||a['@id']===office['@id']);
 assert(nodes.some(a=>a['@id']===office['@id']));
 const list=rates.map(({code,name,wa,price,explanation,intent},i)=>{
  const loc='#tarifa-'+code;
  const action={'@type':'CommunicateAction',target:wa};
  const item={'@type':'Service',name:labels[n][group(i)]+' · '+name,provider:office,url:loc,potentialAction:action};
  if(explanation)item.description=plain(explanation.replaceAll('</small>',' '));
  if(price==='Tras valoración')return item;
  const offer={'@type':'Offer',itemOffered:item,priceCurrency:'EUR'};
  if(price.startsWith('Desde'))offer.priceSpecification={'@type':'PriceSpecification',minPrice:price.replace(/\D/g,'')+'.00',priceCurrency:'EUR'};
  else offer.price=price==='Gratis'?'0.00':price.replace(/\D/g,'')+'.00';
  if(code==='silk-skin-ritual-complemento')offer.description=tr('Suplemento exclusivo de K-Beauty','Suplement exclusiu de K-Beauty','K-Beauty supplement only');
  return offer;
 });
 nodes.push({'@type':'OfferCatalog',...part('catalogo'),name:title,numberOfItems:list.length,itemListElement:list},
 {'@type':'BreadcrumbList',...part('breadcrumbs'),itemListElement:[{'@type':'ListItem',position:1,name:tr('Inicio','Inici','Home'),item:site+(b?'/barcelona.html':'/')},{'@type':'ListItem',position:2,name:title,item:url}]},
 {'@type':'WebPage',...part('webpage'),name:title,url,description:desc,mainEntity:part('catalogo'),contentLocation:office,inLanguage:l,breadcrumb:part('breadcrumbs'),isPartOf:ref(site+'/#website'),dateModified:'2026-12-27'});
 if(faq.length)nodes.push({'@type':'FAQPage',...part('faq'),inLanguage:l,isPartOf:part('webpage'),mainEntity:faq.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))});
 return '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':nodes}).replaceAll('<','\\u003c')+'</script>';
}
function menu(src,x,template){
 const {city,slug,b,n,l,rate,other,title,desc,address,url,tr,langLinks}=x;
 const scalp=read(src,require('./build_phase8.cjs').page(b,l));
 const layout=b&&!n?template:scalp;
 const rates=[];
 const head=template.split('</head>')[0].replace(schema,'').replace('<html lang="es">','<html lang="'+l+'">')
 .replaceAll(site+'/'+page(1,'es'),url)
 .replaceAll(template.match(/<title>(.*?)<\/title>/)[1],title)
 .replaceAll(template.match(/<meta content="([^"]*)" name="description"/)[1],desc)
 .replace('content="es_ES"','content="'+tr('es_ES','ca_ES','en_GB')+'"')
 .replace(/nohuska-conversiones.js\?v=[^"]+/,'nohuska-conversiones.js?v=20261227-carta9');
 const alternates=[...langs,'x-default'].map(k=>`<link rel="alternate" hreflang="${k}" href="${site}/${page(b,k==='x-default'?'es':k)}"/>`).join('\n');
 const map=['precios',...sections,...codes.map(k=>'tarifa-'+k)].map(k=>k+'='+encodeURIComponent('/'+other+'#'+k)).join('&amp;');
 let body=layout.split('</head>')[1].replace(/<body [^>]+>/,`<body data-sede="${slug}" data-cambio-defecto="/${other}" data-cambio-anclas="${map}">`)
 .replace(/<a [^>]*data-cambio-tratamiento[^>]*>/g,a=>a.replace(/href="[^"]+"/,'href="/'+other+'"'))
 .replace(/<a [^>]*href="tel:[^>]*>/g,a=>a.replace('data-service="micropigmentacion-capilar"','data-service="consulta"'))
 .replace(/<a [^>]*href="https:\/\/wa\.me[^>]*>/g,a=>{
  if(a.includes('class="btn btn--ink"'))a=a.replace('data-contact-intent="valuation"','data-contact-intent="appointment"');
  const book=a.includes('data-contact-intent="appointment"');
  const msg=tr('Hola, ','Hola, ','Hello ')+'Nohuska '+city+'. '+(book?tr('Me gustaría pedir cita.','Voldria demanar hora.','I would like to book an appointment.'):tr('Quisiera solicitar una valoración.','Voldria demanar una valoració.','I would like to request a consultation.'))+tr(' ¿Qué disponibilidad tenéis?',' Quina disponibilitat teniu?',' What availability do you have?')+'\n\n'+tr('Referencia','Referència','Reference')+': WEB-CONSULTA-'+slug.toUpperCase()+'-'+l.toUpperCase()+'-DIRECTO-O-DESCONOCIDO';
  return a.replace(/ data-(?:smp-type|smp-location|f8|service|studio-city)="[^"]*"/g,'').replace(/href="[^"]+"/,'data-f9="" data-service="consulta" data-studio-city="'+slug+'" href="https://wa.me/34624011715?text='+encodeURIComponent(msg)+'"');
 });
 body=body.replace(/ data-smp-type="valoracion_capilar" data-smp-location="granollers"/g,' data-service="consulta" data-studio-city="granollers"')
  .replaceAll('href="/tratamientos/carta-barcelona.html#nohuska-', 'href="/'+page(b,l)+'#nohuska-');
 const cross=[
  ['micropigmentacion-cejas','micropigmentacion-cejas','micropigmentacio-celles','microblading-nanoblading','Microblading i nanoblading','Microblading and nanoblading'],
  ['laminado-cejas','nohuska-natural-brow','laminat-celles','brow-lamination','Laminat i Natural Brow™','Brow lamination and Natural Brow™'],
  ['pestanas','pestanas','extensions-pestanyes','eyelash-extensions','Extensions de pestanyes','Lash extensions'],
  ['micropigmentacion-labios','micropigmentacion-labios',null,null,'Micropigmentació de llavis (ES)','Lip micropigmentation (ES)'],
  ['micropigmentacion',b?'micropigmentacion':'micropigmentacion','micropigmentacio-pigues','freckles-tattoo','Pigues i punts de bellesa','Freckles and beauty spots'],
  ['limpieza-facial','limpieza-facial-coreana',null,null,'Neteja facial coreana (ES)','Korean facial (ES)'],
  ['micropigmentacion-capilar','micropigmentacion-capilar','micropigmentacio-capillar','scalp-micropigmentation','Micropigmentació capil·lar','Scalp micropigmentation']
 ];
 let groups=template.split('<div class="prices">')[1].split('</div></div></div></section>')[0]+'</div>';
 for(const row of cross){
  const translated=n&&row[n+1];
  const dest=(translated?l+'/'+translated:'tratamientos/'+row[1-b])+'-'+slug+'.html';
  const from='/tratamientos/'+row[0]+'-barcelona.html';
  groups=groups.replace('<a href="'+from+'">','<a href="/'+dest+'">');
  if(n)groups=groups.replace(new RegExp('<a href="/'+dest+'">[^<]+ →</a>'),'<a href="/'+dest+'">'+row[n+3]+' →</a>');
 }
 if(!b)groups=groups.replaceAll(' en Barcelona →',' en Granollers →');
 const prices=groups.replace(/<div id="([^"]+)"><h3>[^<]+/g,(_,id)=>'<div id="'+id+'"><h3>'+labels[n][sections.indexOf(id)])
 .replace(/<li id="tarifa-([^"]+)"><span class="name">([^]*?)<\/span>[^]*?<\/li>/g,(_,code,esName)=>{
  assert.equal(code,codes[rates.length]);
  const a=rate(code,plain(esName)),explanation=note(x,code,a);
  rates.push({...a,explanation});
  const label=a.name.replaceAll('&','&amp;');
  const caption=code==='primera-puesta'?'<a style="color:inherit;text-decoration:inherit" href="/'+(n?l+'/'+cross[2][n+1]:'tratamientos/extensiones-pestanas')+'-'+slug+'.html">'+label+'</a>':label;
  return `<li id="tarifa-${code}"><span class="name">${caption}</span><span class="amount"><a href="${a.wa}" data-rate-id="${code}" data-fixed-consultation="" data-service="${code}" data-studio-city="${slug}" data-contact-intent="${a.intent}" data-cta-position="carta-${code}" data-web-reference="" data-f9="" rel="noopener noreferrer" target="_blank" aria-label="${label} · ${a.display} · WhatsApp ${city}">${a.display}</a></span>${explanation}</li>`;
 });
 assert.equal(rates.length,88);
 const lead=b?tr('Pulsa el precio para pedir cita con Valentina de Nohuska Beauty Lab Barcelona por WhatsApp. La reserva se confirma cuando acordamos el día y la hora.','Tria el preu per demanar hora a l’Eixample per WhatsApp. Si vens de fora de Barcelona, confirma la data i els possibles repassos abans de viatjar.','Select a price to request an appointment in Eixample on WhatsApp. If you’re visiting Barcelona, confirm dates and any follow-up visits before you travel.'):
 tr('Si vienes del Vallès Oriental, puedes consultar precios y organizar tu visita a Granollers antes de desplazarte. Pulsa el importe y te confirmaremos la cita por WhatsApp.','Si vens de Canovelles, les Franqueses o un altre municipi del Vallès Oriental, tria el preu i acordem per WhatsApp el dia de la visita a Granollers.','Planning a visit from elsewhere in Vallès Oriental? Select a price to ask about appointments at our Granollers studio. We confirm dates on WhatsApp.');
 const faq=n?questions(x):[];

 const home=b?'/barcelona.html':'/';
 const main=`<main class="indexed-article" id="main"><section class="page-hero"><div class="container"><div><nav aria-label="${tr('Ruta de navegación','Ruta de navegació','Breadcrumb')}" class="crumbs"><ol><li><a href="/">${tr('Inicio','Inici','Home')}</a></li><li><a href="${home}">${city}</a></li><li aria-current="page">${tr('Carta','Carta','Prices')}</li></ol></nav><span class="label">Nohuska Beauty Lab · ${b?'Eixample':'Vallès Oriental'}</span><h1>${tr('Tu carta en','Tractaments a','Prices in')} <em>${city}.</em></h1><p class="lead">${lead}<br/>${langLinks}</p><p><a href="${b?'/barcelona.html#como-llegar':'/contacto.html?sede=granollers'}">${address}</a></p><div class="actions"><a class="btn btn--ink" href="#precios">${tr('Ver precios','Veure preus','View prices')}</a><a class="btn btn--line" href="/${other}" data-cambio-sede="${cities[1-b].toLowerCase()}" data-cambio-tratamiento="">${tr('Prefiero ','Prefereixo ','Switch to ')+cities[1-b]}</a></div></div></div></section><section class="section section--alt" id="precios"><div class="container"><div class="prices">${prices}</div></div></section>${faq.length?`<section class="section"><div class="container content faq" id="faq"><h2>${tr('','Abans de la cita','Before you book')}</h2>${faq.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')}<p><a href="/formacion.html#programas" hreflang="es">Nohuska Academy · Granollers</a> · <a href="/nohuska-partners.html" hreflang="es">Nohuska Partners</a></p></div></section>`:''}</main>`;
 return head+alternates+graph(x,rates,scalp,faq)+'</head>'+body.replace(/<main[^]*?<\/main>/,()=>main);
}
const guide='tratamientos/guia-tratamientos-nohuska.html';
const extra=[guide,'tratamientos/cejas-granollers.html','tratamientos/tinte-hibrido-cejas-granollers.html','tratamientos/micropigmentacion-labios-granollers.html','tratamientos/micropigmentacion-labios-barcelona.html'];
function editorial(h,i){
 if(!i)return h.replaceAll('Mismos servicios y tarifas en','Los precios dependen del estudio. Pide cita en')
  .replace('Consulta los precios de Nohuska por especialidad o el','Consulta las cartas de <a href="/tratamientos/carta-granollers.html" data-cambio-sede="granollers">Granollers</a> y <a href="/tratamientos/carta-barcelona.html" data-cambio-sede="barcelona">Barcelona</a> o el')
  .replace('Hidratación sin micropigmentación.','Hidratación cosmética sin añadir volumen. Compara <a href="/tratamientos/carta-granollers.html#tarifa-hydra-lips-color">Hydra Lips Color en Granollers</a> y <a href="/tratamientos/carta-barcelona.html#tarifa-hydra-lips-color">Barcelona</a>.');
 const slug=i===4?'barcelona':'granollers',city=i===4?'Barcelona':'Granollers';
 function link(k,desc){
  const a=tarifa(slug,k);
  return `<a href="${a.url}" data-service="${k}" data-fixed-consultation="" data-studio-city="${slug}" data-contact-intent="${a.intent}" data-web-reference="" rel="noopener" target="_blank">${desc} · ${a.price}</a>`;
 }
 const list=i<=2?[
 ['¿Qué elijo si solo quiero limpiar el contorno de mis cejas?', 'Si ya tienes la forma que te gusta, el '+link('mantenimiento-cejas','mantenimiento con depilación')+' conserva el diseño. Para cambiar el arco o el grosor, elige '+link('diseno-cejas','diseño con visagismo')+'.'],
 ['¿El tinte híbrido de cejas incluye laminado?', 'No. El '+link('tinte-hibrido','tinte híbrido con visagismo')+' aporta color temporal. Si también quieres orientar el pelo, compara <a href="/tratamientos/nohuska-natural-brow-granollers.html#natural-brow-con-tinte">Natural Brow™ en Granollers</a>.']
 ]:[
 ['¿Cuánto cuestan los bonos de Hydra Lips en '+city+'?', 'Elige entre '+link('bono-hydra-lips','tres sesiones de Hydra Lips')+' y '+link('bono-hydra-lips-color','tres de Hydra Lips Color')+'. Son cuidados cosméticos de hidratación, sin añadir volumen.'],
 ['¿Puedo hidratar los labios sin hacerme Lip Blush?', 'Sí. '+link('hydra-lips','Hydra Lips')+' busca suavidad y brillo. '+link('hydra-lips-color','Hydra Lips Color')+' añade un matiz temporal. La micropigmentación trabaja el tono y la definición con pigmento; no es un relleno.']
 ];
 if(i===2)list.splice(1,1);
 if(i===3)list.splice(1,1);
 const end=h.lastIndexOf('</details>')+10;
 assert(end>10);
 const block=list.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('');
 h=h.slice(0,end)+block+h.slice(end);
 const rows=[...h.matchAll(/<details[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g)].map(([,q,a])=>({'@type':'Question',name:plain(q),acceptedAnswer:{'@type':'Answer',text:plain(a)}}));
 let found=false;
 h=h.replace(/(<script [^>]*type="application\/ld\+json"[^>]*>)([^]*?)<\/script>/g,(m,tag,s)=>{
  const data=JSON.parse(s),faq=(data['@graph']||[data]).find(n=>n['@type']==='FAQPage');
  if(!faq)return m;
  found=true;faq.mainEntity=rows;
  return tag+JSON.stringify(data)+'</script>';
 });
 assert(found,'FAQ '+extra[i]);
 return h;
}

const skin=require('./skin_phase9.cjs'),special=require('./specialties_phase9.cjs');
const files=[...extra,...skin.files,...special.files];
function build(src,target){
 const template=read(src,page(1,'es'));
 const catalog=[],entries=[],lines=['','## Cartas y solicitudes directas por sede · Nohuska Beauty Lab'];
 for(const b of [0,1])for(const l of langs){
  const x=context(b,l),file=page(b,l);
  const html=menu(src,x,template);
  write(target,file,html);catalog.push(file);
  if(!b||l!=='es')entries.push('  <url><loc>'+x.url+'</loc><lastmod>2026-12-27</lastmod></url>');
  lines.push('- ['+x.title+']('+x.url+') · '+x.address+'.');
  if(l==='es')for(const [k,i] of sections.entries())lines.push('  - ['+labels[0][k]+' · '+x.city+']('+x.url+'#'+i+').');
 }
 lines.push('- [Formación privada individual en Granollers]('+site+'/formacion.html#programas) · [Colaboración profesional y desplazamiento a centros]('+site+'/nohuska-partners.html).');
 skin.build(src,target);special.build(src,target);
 extra.forEach((f,i)=>write(target,f,editorial(read(src,f),i)));
 const js='assets/nohuska-conversiones.js';
 const script=read(src,js)
 .replace('  var scalpLanguage =',String.raw`  var menuLanguage = /^\/(?:tratamientos\/carta|en\/treatments-prices|ca\/tractaments-preus)-(?:granollers|barcelona)\.html$/.test(path) ?
    (path.startsWith("/tratamientos/") ? "es" : path.slice(1,3)) : "";
  var scalpLanguage =`)
 .replace('  function getService() {','  function getService() {\n    if (menuLanguage) return "carta-tratamientos";')
 .replaceAll('browLanguage || scalpLanguage || freckleLanguage','menuLanguage || browLanguage || scalpLanguage || freckleLanguage')
 .replaceAll('if (freckleLanguage || scalpLanguage) ','if (menuLanguage || freckleLanguage || scalpLanguage) ')
 .replaceAll('.page_language = freckleLanguage || scalpLanguage;', '.page_language = menuLanguage || freckleLanguage || scalpLanguage;')
 .replace('      var linkService = normalizeService(link.dataset.service || service);',String.raw`      var linkService = normalizeService(link.dataset.service || service);
      if (menuLanguage && link.dataset.f9 !== undefined) {
        var attributed = message.replace(/(WEB-[A-Z0-9_-]+-(?:GRANOLLERS|BARCELONA)-(?:ES|EN|CA)-)DIRECTO-O-DESCONOCIDO$/, "$1" + source.toUpperCase());
        if (attributed !== message) {
          url.searchParams.set("text", attributed);
          link.href = url.toString();
        }
        link.dataset.source = source;
        return;
      }`);
 assert(script.includes('link.dataset.f9'));
 write(target,js,script);
 const map=read(src,'sitemap.xml').replace(/<url><loc>https:\/\/nohuska\.com\/([^<]+)<\/loc>(?:<lastmod>[^<]*<\/lastmod>)?/g,(old,f)=>[...files,...catalog].includes(f)?old.split('<lastmod>')[0]+'<lastmod>2026-12-27</lastmod>':old);
 write(target,'sitemap.xml',map.replace('</urlset>',entries.join('\n')+'\n</urlset>'));
 write(target,'llms.txt',read(src,'llms.txt').trimEnd()+'\n'+lines.join('\n')+'\n');
}
module.exports={build,page,context,langs,codes,files};
if(require.main===module)build(path.resolve(process.argv[2]),path.resolve(__dirname,'..'));
