'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const site='https://nohuska.com',langs=['es','ca','en'],cities=['Granollers','Barcelona'];
const prices=[[450,650,550,1200,750,250,297,397,497,597,0],[540,720,590,1290,790,275,325,425,525,650,0]];
const ids=['entradas','coronilla','densidad','efecto-rapado','micropigmentacion-femenina','mantenimiento','cicatrices','cicatrices-fue','cicatriz-fut','post-injerto','valoracion-capilar','nano-capilar','micropigmentacion-masculina','rapado'];
const types=['entradas','coronilla','densidad','completa','mujer','mantenimiento','cicatrices','cicatrices','cicatrices','post_injerto','','nano','hombre','rapado'].map(t=>t?'smp_'+t:'valoracion_capilar');
const names=[
 ['Entradas','Coronilla','Densidad localizada','Micropigmentación capilar completa','Densidad femenina','Mantenimiento anual','Cicatrices localizadas','Cicatrices FUE','Cicatriz FUT/FUSS','Densificación tras injerto','Valoración capilar gratuita','Nohuska Nano Capilar™','Micropigmentación capilar masculina','Efecto rapado'],
 ['Entrades','Coroneta','Densitat localitzada','Micropigmentació capil·lar completa','Densitat femenina','Manteniment anual','Cicatrius localitzades','Cicatrius FUE','Cicatriu FUT/FUSS','Densificació després d’un empelt','Valoració capil·lar gratuïta','Nohuska Nano Capilar™','Micropigmentació capil·lar masculina','Efecte rapat'],
 ['Receding hairline','Crown','Localised density','Full scalp micropigmentation','Female scalp density','Annual maintenance','Localised scars','FUE scars','FUT/FUSS scar','Density after a hair transplant','Free scalp consultation','Nohuska Nano Capilar™','Scalp micropigmentation for men','Shaved look']
];
const read=(dir,f)=>fs.readFileSync(path.join(dir,f),'utf8').replace(/\r/g,'');
const write=(dir,f,h)=>fs.writeFileSync(path.join(dir,f),h);
const schema=/<script type="application\/ld\+json">([^]*?)<\/script>/;
const attr=(a,k)=>a.match(new RegExp(' '+k+'="([^"]*)"'))?.[1];
const plain=s=>s.replace(/<[^>]*>|&shy;/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const page=(b,l)=>['tratamientos/micropigmentacion-capilar-','ca/micropigmentacio-capillar-','en/scalp-micropigmentation-'][langs.indexOf(l)]+cities[b].toLowerCase()+'.html';
function context(b,l){
 const city=cities[b],slug=city.toLowerCase(),n=langs.indexOf(l),tr=(...a)=>a[n],name=names[n],p=prices[b],es=l==='es';
 const address=b?'Carrer de Provença, 238, 08008 Barcelona · Eixample':'Avinguda Sant Esteve, 40, 08402 Granollers · Vallès Oriental';
 const rate=i=>i===10?tr('Gratis','Gratuïta','Free'):(i?tr('desde ','des de ','from '):'')+(l==='en'?'€'+p[i].toLocaleString('en-GB'):p[i].toLocaleString('de-DE')+' €');
 const title=tr('Micropigmentación capilar en '+city,'Micropigmentació capil·lar a '+city,'Scalp micropigmentation in '+city);
 const desc=tr(title+'. Densidad femenina '+rate(4)+'. Entradas: '+rate(0)+' en total por 3 sesiones. Valoración gratuita '+(b?'en el Eixample.':'en el Vallès Oriental.'),
 title+'. Densitat femenina '+rate(4)+'. Entrades: '+rate(0)+' per 3 sessions. Valoració gratuïta amb cita prèvia.',
 title+'. Female density '+rate(4)+', receding hairline '+rate(0)+' for 3 sessions. Free consultation by appointment.');
 const langLinks=langs.map((k,i)=>k===l?'':'<a lang="'+k+'" hreflang="'+k+'" href="/'+page(b,k)+'">'+['Español','Català','English'][i]+'</a>').filter(Boolean).join(' · ');
 function link(i,book=false){
  const detail=i===11?tr(' mediante trazos de cabello hiperrealistas',' amb traços de cabell hiperrealistes',' for women, using individual hair strokes'):
   i<10?' · '+rate(i)+(i===0?tr(' en total por tres sesiones',' en total per tres sessions',' total for three sessions'):''):'';
  const ask=book?tr('Quisiera pedir cita para micropigmentación capilar','Voldria demanar hora per a micropigmentació capil·lar','I would like to book a scalp micropigmentation appointment'):tr('Quisiera solicitar una valoración capilar gratuita','Voldria demanar una valoració capil·lar gratuïta','I would like to request a free scalp consultation');
  const message=tr('Hola, ','Hola, ','Hello ')+ 'Nohuska Beauty Lab '+city+'. '+(i===10?'':tr('Me interesa ','M’interessa ','I am interested in ')+name[i]+detail+'. ')+ask+(i===11||i===4?tr(' con Valentina',' amb la Valentina',' with Valentina'):'')+tr('. ¿Qué disponibilidad tenéis','. Quina disponibilitat teniu','. What availability do you have')+(i===11&&b?tr(' en ',' a ',' at ')+'Carrer de Provença, 238':'')+'?';
  const key=['capilar-entradas','capilar-coronilla','capilar-densidad','capilar-completa','capilar-femenino','capilar-mantenimiento','cicatrices-localizadas','cicatrices-fue','cicatrices-fut','densificacion-injerto','valoracion-capilar','nano-capilar','capilar-masculino','capilar-rapado'][i];
  const ref=['WEB',key,slug,l,book?'RESERVA':'VALORACION','DIRECTO-O-DESCONOCIDO'].join('-').toUpperCase();
  return 'https://wa.me/34624011715?text='+encodeURIComponent(message+'\n\n'+tr('Referencia','Referència','Reference')+': '+ref);
 }
 function anchor(i,label,extra='',book=false){
  return `<a${extra} href="${link(i,book)}" data-smp-type="${types[i]}" data-smp-location="${slug}" data-smp-target="${ids[i]}" data-service="micropigmentacion-capilar" data-contact-intent="${book?'appointment':'valuation'}" data-fixed-consultation="" data-f8="" target="_blank" rel="noopener">${label}</a>`;
 }
 return {b,l,city,slug,tr,name,p,es,address,rate,title,desc,langLinks,link,anchor};
}

function spanish(x,body){
 const {b,city,slug,name,rate,anchor,langLinks}=x;
 const nano=anchor(11,name[11],' id="nano-capilar"');
 const note=b?'¿Se ve más piel al cambiar la raya o al recogerte el pelo? Con '+nano+', nuestra técnica de autor de micropigmentación capilar femenina, dibujamos trazos hiperrealistas que siguen la dirección del cabello. Valoramos si podemos trabajar entre las raíces sin rapar.':
 'La micropigmentación capilar femenina busca suavizar el contraste de la raya o las sienes. Con '+nano+', nuestra técnica de autor, recreamos trazos de cabello hiperrealistas que siguen la dirección de tu pelo. Valoramos si es posible hacerlo sin rapar.';
 let s=body.replace(/<p class="lead">[^]*?<\/p>/,m=>(b?'<p class="lead">Micropigmentación capilar femenina y masculina en el Eixample. Estudiamos tu raya y las entradas para elegir entre trazos de cabello, densidad visual y efecto rapado.':m.slice(0,-4))+'<br/>'+langLinks+'</p>');
 s=b?s.replace('¿Notas la raya más ancha o ves más piel en las sienes al recogerte el pelo?',note)
 .replace('¿Te apetece enviar una foto?','¿Por dónde empiezo?')
 .replace('Es opcional. Con luz natural y sin filtros, nos ayuda a orientarte antes de la cita. También puedes empezar con una pregunta.','Cuéntanos qué te gustaría cambiar. Puedes pedir una valoración sin enviar fotografías ni datos de salud.')
 .replace('Enviar mis fotos','Consultar mi caso')
 .replace(/<details><summary>¿Puedo enviar fotos[^]*?<\/details>/,'<details><summary>¿Hace falta una foto para pedir cita?</summary><p>No. Basta con indicarnos la zona que te gustaría valorar y tu disponibilidad en Barcelona.</p></details>'):
 s.replace(/<p class="lead-text">La micropigmentación capilar femenina[^]*?<\/p>/,'<p class="lead-text">'+note+'</p>');
 const questions=[
 ['¿Cuánto cuesta Nohuska Nano Capilar™ en '+city+'?','La densidad femenina en '+city+' parte de '+rate(4).slice(6)+'. Es una referencia general, no un precio cerrado para la técnica de trazos. '+anchor(11,'Solicita una valoración gratuita con Valentina')+' para conocer el diseño y presupuesto de tu zona.'],
 ['¿Trazos de cabello o puntos para un efecto rapado?','Los trazos de Nano Capilar™ siguen el sentido del pelo que conservas. Para un '+anchor(13,'efecto rapado',' id="rapado"')+' usamos puntos que imitan el aspecto del folículo. Si llevas el pelo corto, elegimos contigo dónde suavizar la transición de la frente a las sienes.'],
 [b?'¿Qué hago si se me ve el cuero cabelludo en las fotos?':'¿Cómo disimular la raya del pelo sin usar fibras a diario?','Las fibras disimulan los claros de forma temporal. Si prefieres un efecto visual más duradero, valoramos el contraste con tu raíz, cómo te peinas y si suele cambiar la raya. No añadimos volumen ni hacemos crecer el pelo. Si la caída es repentina o hay inflamación, consulta primero con un profesional sanitario.'],
 ['¿Qué incluye el precio de las entradas en '+city+'?','El protocolo de entradas cuesta '+rate(0)+' en total, con tres sesiones incluidas. Para coronilla ('+rate(1)+') o densidad localizada ('+rate(2)+'), concretamos las sesiones al valorar la zona. '+anchor(0,'Pedir valoración de entradas')+'.'],
 ['¿Cómo se valora una cicatriz FUE o FUT?', 'Tras un injerto reciente, consulta primero con el equipo que te intervino. Solo estudiamos el camuflaje estético sobre piel recuperada. La forma y extensión de la cicatriz orientan el diseño. <a href="/guias/micropigmentacion-capilar-precio-duracion-sesiones.html?sede='+slug+'">Precios, evolución y mantenimiento</a>.']
 ];
 assert(s.includes('</details>'));
 const end=s.lastIndexOf('</details>')+10;
 s=s.slice(0,end)+questions.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+s.slice(end);
 return s.replace(/<a [^>]+wa\.me[^>]*>[^]*?<\/a>/g,a=>a.includes('Si deseas recuperar una apariencia')?a.replace('smp_cicatrices','valoracion_capilar'):a);
}
function localized(x,es){
 const {l,b,city,slug,name,rate,anchor,langLinks,title,tr,address}=x;
 const en=l==='en',t=(c,e)=>en?e:c;
 const hero=es.match(/<figure[^>]*photo hero-video[^]*?<\/figure>/)[0]
 .replace(/aria-label="Vídeo[^"]+"/,'aria-label="'+t('Cas real de micropigmentació capil·lar masculina a Nohuska','A real case of scalp micropigmentation for men at Nohuska')+'"')
 .replace('Activar sonido',t('Activa el so','Turn sound on')).replace('Pausar vídeo',t('Pausa el vídeo','Pause video'));
 const link=(i,label=name[i])=>anchor(i,label,' id="'+ids[i]+'"');
 const faq=[
 [t('Cal rapar els cabells?','Do I need to shave my head?'),t('No sempre. Mirem com et pentines i si podem treballar entre els cabells llargs o fins. Les fibres i el maquillatge són opcions temporals. El pigment no fa créixer cabells.','Not always. We look at your usual parting and whether it is possible to work between long or fine hair. Hair fibres and makeup are temporary alternatives. Pigment does not grow hair.')],
 [t('Quina diferència hi ha entre els punts i els traços?','How do hair strokes differ from dots?'),t('Els punts imiten el fol·licle del cabell molt curt. Els traços de Nano Capilar™ segueixen la direcció del cabell existent per suavitzar el contrast amb la pell.','Dots resemble closely shaved follicles. Nano Capilar™ uses individual strokes following your hair direction to soften the contrast with your scalp.')],
 [t('Quantes sessions inclou el preu?','How many appointments are included?'),t('Les tres sessions per a les entrades costen ','The total for three hairline sessions is ')+rate(0)+t('. Per a altres zones acordem el nombre de sessions a la visita. El manteniment és independent.','. Other areas require an individual session plan. Maintenance is separate.')],
 [t('Puc consultar una cicatriu després d’un empelt?','Can I ask about FUE or FUT scars?'),t('Valorem el camuflatge estètic de la cicatriu un cop recuperada la pell. Si hi ha inflamació, caiguda sobtada o una intervenció recent, consulta primer el teu equip mèdic.','We assess cosmetic camouflage on healed skin. For sudden hair loss, inflammation or recent surgery, speak with your healthcare team first.')],
 [t('Quant dura l’efecte?','How long does the effect last?'),t('El to canvia amb el temps. Valorem el manteniment segons l’evolució del color i el teu cabell.','The colour can soften over time. We review the settled pigment and your current hairstyle before recommending a refresh.')]
 ];
 const rows=name.slice(0,10).map((a,i)=>'<li>'+link(i,a+' · '+rate(i))+(i===0?t(' en total per tres sessions',' total for three sessions'):'')+'</li>').join('');
 return `<main class="indexed-article" id="main"><section class="page-hero page-hero--bleed"><div class="container"><div>
<nav aria-label="${t('Ruta de navegació','Breadcrumb')}" class="crumbs"><ol><li><a href="${b?'/barcelona.html':'/'}">${t('Inici','Home')}</a></li><li aria-current="page">${title}</li></ol></nav>
<span class="label">Nohuska · ${b?'Eixample':'Vallès Oriental'}</span>
<h1>${title.replace('Micropigmentació','Micropigmen&shy;tació').replace('micropigmentation','micropigmen&shy;tation').replace(city,'<em>'+city+'</em>')}</h1>
<p class="lead">${t('Un disseny per a dones i homes que respecta la direcció del cabell i la teva manera de pentinar-te.','A personalised hairline or a softer contrast at the parting, designed around the way you wear your hair.')}<br/>${langLinks}</p>
<div class="actions booking-actions" id="valoracion">${anchor(10,name[10],' class="btn btn--ink" id="valoracion-capilar"')}${anchor(10,t('Demanar cita','Book on WhatsApp'),' class="btn btn--line"',true)}</div></div>${hero}</div></section>
<section class="section section--alt" data-tone="alt"><div class="container content">
<h2 id="densidad-femenina">${t('Densitat femenina','Women’s scalp density')} · <em>${link(11)}</em></h2>
<p>${t('Si veus més pell a la ratlla o a les temples, la Valentina estudia el color de l’arrel i com et reculls els cabells. La tècnica d’autor de Nohuska recrea traços de cabell hiperrealistes entre els teus. El preu de densitat femenina és orientatiu. Demana un pressupost específic per als traços.','If your parting looks wider or your temples show when you tie your hair back, Valentina looks at your roots, hair direction and daily styling. Our signature hair-stroke scalp micropigmentation for women recreates the look of individual strands. The general female density price is a guide. Ask for a personal Nano Capilar™ quote.')} ${anchor(11,t('Demanar una valoració gratuïta','Ask about hair strokes on WhatsApp'))}.</p>
<h2>${link(12)}</h2><p>${t('Per a un','For a')} ${link(13,t('efecte rapat','shaved look'))}${t(', adaptem la línia frontal a les teves faccions. Si conserves cabells a la coroneta, podem valorar la densitat visual sense canviar el tall.',', we design the hairline around your features. If you have hair at the crown, we can assess visual density while keeping your usual haircut.')}</p>
<p id="resultados">${t('Casos reals, amb resultats individuals','Real cases, individual results')}: <a href="/resultados.html?sede=${slug}#resultado-13">${t('zona frontal','front hairline')}</a> · <a href="/resultados.html?sede=${slug}#resultado-14">${t('entrades femenines','women’s temples')}</a>.</p>
<h2 id="precios">${city} · <em>${t('Preus','Prices')}</em></h2><ul>${rows}</ul>
<p>${address}. ${b?t('Atenció amb cita prèvia a l’Eixample. Confirma la disponibilitat abans de viatjar.','By appointment in Eixample. If travelling to Barcelona, check timing and follow-up visits before you book your trip.'):t('Si vens d’un altre municipi del Vallès Oriental, confirma les dates abans de desplaçar-te.','Visiting from elsewhere in Vallès Oriental? Confirm your appointment dates before travelling.')}</p>
<p>${anchor(10,name[10])} · ${t('Consulta els preus de','See prices in')} <a href="/${page(1-b,l)}">${cities[1-b]}</a>.</p></div></section>
<section class="section"><div class="container content faq" id="faq"><h2>${t('Preguntes freqüents','Scalp micropigmentation questions')}</h2>${faq.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')}</div></section></main>`;
}

function graph(x,h,original){
 const {name,slug,b,city,desc,tr,l,p,link,title}=x;
 const orig=JSON.parse(original.match(schema)[1])['@graph'];
 const url=site+'/'+page(b,l),ref=id=>({'@id':id}),part=k=>ref(url+'#'+k);
 const salon=ref(site+'/#'+(b?'barcelona':'business')),person=ref(site+'/#valentina'),org=ref(site+'/#organization');
 const main=orig.find(n=>n['@type']==='Service'),wp=orig.find(n=>n['@type']==='WebPage');
 const areaServed={'@type':'City',name:city};
 const id=i=>i===4?(b?'densidad-femenina':'capilar-femenino'):i===12?'capilar-masculino':'servicio-'+ids[i];
 const action=i=>({'@type':'CommunicateAction',name:name[10]+(i===10?'':' · '+name[i]),target:link(i),recipient:salon});
 const service=(i,at)=>({'@type':'Service',provider:[salon,person],brand:org,areaServed,url:at,potentialAction:action(i),availableChannel:{'@type':'ServiceChannel',serviceUrl:at,serviceLocation:salon}});
 const children=ids.map((k,i)=>{
  const loc=url+'#'+k,n={...part(id(i)),...service(i,loc),name:name[i]+' · '+city,serviceType:name[i],isRelatedTo:part('service')};
  if(i===11)Object.assign(n,{description:tr('Técnica de autor de micropigmentación capilar femenina mediante trazos de cabello hiperrealistas. Presupuesto individual.','Tècnica d’autor de micropigmentació capil·lar femenina amb traços de cabell hiperrealistes. Pressupost personalitzat.','Signature hair-stroke scalp micropigmentation for women. Individual quote.'),isRelatedTo:part(id(4))});
  if(i>=p.length)return n;
  n.offers={'@type':'Offer',...part('oferta-'+k),name:name[i],seller:salon,availableAtOrFrom:salon,itemOffered:part(id(i)),url:loc,priceCurrency:'EUR',potentialAction:action(i)};
  if(i===0)n.offers.description=tr('Precio total por tres sesiones','Preu total per tres sessions','Total for three sessions');
  if(i===0||i===10)n.offers.price=p[i].toFixed(2);
  else n.offers.priceSpecification={'@type':'PriceSpecification',minPrice:p[i].toFixed(2),priceCurrency:'EUR'};
  return n;
 });
 const faq=[...h.matchAll(/<details[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g)].map(([,q,a])=>({'@type':'Question',name:plain(q),acceptedAnswer:{'@type':'Answer',text:plain(a)}}));
 assert(faq.length>=5);
 const nodes=[
 {...part('service'),...service(10,url),name:title,description:desc,alternateName:['SMP','Scalp micropigmentation'],serviceType:title,image:main.image,subjectOf:main.subjectOf,
 isRelatedTo:[...children.map((_,i)=>part(id(i))),ref(site+'/'+page(1-b,l)+'#service')],
 hasOfferCatalog:{'@type':'OfferCatalog',name:title,itemListElement:children.slice(0,11).map(n=>ref(n.offers['@id']))}},
 ...children,
 {'@type':'FAQPage',...part('preguntas'),inLanguage:l,isPartOf:part('webpage'),mainEntity:faq},
 {'@type':'BreadcrumbList',...part('breadcrumbs'),itemListElement:[{'@type':'ListItem',position:1,name:tr('Inicio','Inici','Home'),item:site+(b?'/barcelona.html':'/')},{'@type':'ListItem',position:2,name:title,item:url}]},
 {...wp,...part('webpage'),inLanguage:l,name:title,url,description:desc,mainEntity:part('service'),dateModified:'2026-12-27',
 breadcrumb:part('breadcrumbs'),mentions:children.map((_,i)=>part(id(i))),contentLocation:salon,spatialCoverage:areaServed,potentialAction:action(10),
 significantLink:['nano-capilar','densidad-femenina','micropigmentacion-masculina','precios','valoracion-capilar'].map(k=>url+'#'+k),
 relatedLink:[...new Set([...h.match(/<main[^]*?<\/main>/)[0].matchAll(/href="(\/[^"]+)"/g)].map(m=>site+m[1]))]}];
 for(const n of orig)if(['Person','Organization'].includes(n['@type'])||n['@id']===salon['@id'])nodes.push(n);
 if(!nodes.some(n=>n['@type']==='Organization'))nodes.push({...org,'@type':'Organization',name:'Nohuska Beauty Lab',url:site+'/'});
 return '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':nodes}).replaceAll('<','\\u003c')+'</script>';
}
function landing(src,x,es){
 const {l,b,slug,tr,title,desc}=x;
 const url=site+'/'+page(b,l),other=page(1-b,l);
 const layout=l==='es'?es:read(src,l+'/'+(l==='ca'?'micropigmentacio-celles-':'microblading-nanoblading-')+slug+'.html');
 const head=es.split('</head>')[0].replace(schema,'').replace('<html lang="es">','<html lang="'+l+'">')
  .replaceAll(site+'/'+page(b,'es'),url)
  .replaceAll(es.match(/<title>(.*?)<\/title>/)[1],title+' | Nohuska')
  .replaceAll(es.match(/<meta content="([^"]*)" name="description"/)[1],desc)
  .replace('content="es_ES"','content="'+tr('es_ES','ca_ES','en_GB')+'"')
  .replace(/nohuska-conversiones.js\?v=[^"]+/,'nohuska-conversiones.js?v=20261227-smp8');
 let content=layout.split('</head>')[1].replace(/<main[^]*?<\/main>/,m=>l==='es'?spanish(x,m):localized(x,es))
 .replace(/<body [^>]+>/,a=>{
  const map=[...ids,'densidad-femenina','precios','valoracion','resultados'].map(k=>k+'='+encodeURIComponent('/'+other+'#'+k)).join('&amp;');
  if(l==='es')return a.replace('data-cambio-anclas="','data-cambio-anclas="nano-capilar='+encodeURIComponent('/'+other+'#nano-capilar')+'&amp;rapado='+encodeURIComponent('/'+other+'#rapado')+'&amp;');
  return `<body data-sede="${slug}" data-cambio-defecto="/${other}" data-cambio-anclas="${map}">`;
 }).replace(/<a [^>]*data-cambio-tratamiento[^>]*>/g,a=>a.replace(/href="[^"]+"/,'href="/'+other+'"'))
 .replace(/<a [^>]*href="tel:[^>]*>/g,a=>a.replace('data-service="micropigmentacion-cejas"','data-service="micropigmentacion-capilar"'))
 .replace(/<a [^>]*href="https:\/\/wa\.me[^>]*>/g,a=>{
  if(a.includes('data-f8='))return a;
  const type=attr(a,'data-smp-type'),target=attr(a,'data-smp-target'),loc=attr(a,'data-smp-location');
  const i=target?ids.indexOf(target):type==='smp_rapado'?13:type==='smp_cicatrices'?6:type?types.indexOf(type):10;
  assert(i>=0,a.slice(0,100));
  const office=loc&&loc!==slug?context(1-b,l):x;
  const book=attr(a,'data-contact-intent')==='appointment';
  let out=a.replace(/href="[^"]+"/,'href="'+office.link(i,book)+'"').replace(/ data-brow-type="[^"]*"/,'').replace('data-service="micropigmentacion-cejas"','data-service="micropigmentacion-capilar"');
  if(!type)out=out.replace('<a ','<a data-smp-type="'+types[i]+'" data-smp-location="'+slug+'" ');
  else out=out.replace('data-smp-type="'+type+'"','data-smp-type="'+types[i]+'"');
  return out.replace('<a ','<a data-f8="" '+(out.includes('data-fixed-consultation')?'':'data-fixed-consultation="" '));
 });
 if(l!=='es')content=content.replaceAll('data-service="valoracion-cejas"','data-service="micropigmentacion-capilar"')
  .replace(/<h2[^>]*>[^]*?<\/h2>/g,h=>h.replace(/>[^<]+/g,t=>t.replace(/([Mm]icropigmen)(taci)/g,'$1&shy;$2').replaceAll('micropigmentation','micropigmen&shy;tation')));
 const languages=[...langs,'x-default'].map(k=>`<link rel="alternate" hreflang="${k}" href="${site}/${page(b,k==='x-default'?'es':k)}"/>`).join('\n');
 const h=head+(l!=='es'&&!b?'<link href="/assets/rediseno/css/indexed.css" rel="stylesheet"/>':'')+languages+'\n</head>'+content;
 return h.replace('</head>',graph(x,h,es)+'</head>');
}

function tracking(js){
 return js.replace('  var freckleLanguage =',String.raw`  var scalpLanguage = /^\/(?:tratamientos\/micropigmentacion-capilar|en\/scalp-micropigmentation|ca\/micropigmentacio-capillar)-(?:granollers|barcelona)\.html$/.test(path) ?
    (path.startsWith("/tratamientos/") ? "es" : path.slice(1,3)) : "";
  var freckleLanguage =`)
 .replace('  function getService() {','  function getService() {\n    if (scalpLanguage) return "micropigmentacion-capilar";')
 .replace(/  var smpPage = .+;/,'  var smpPage = !!scalpLanguage;')
 .replace('"smp_hombre", "smp_mujer"','"smp_nano", "smp_completa", "smp_hombre", "smp_mujer"')
 .replace('if (freckleLanguage && link.dataset.f6 !== undefined)', 'if ((freckleLanguage && link.dataset.f6 !== undefined) || ((smpGuide || scalpLanguage) && link.dataset.f8 !== undefined))')
 .replace('(?:GRANOLLERS|BARCELONA)-(?:ES|EN|CA)-(?:VALORACION|RESERVA)','(?:GRANOLLERS|BARCELONA|SIN-ESPECIFICAR)-(?:ES|EN|CA)-(?:VALORACION|RESERVA)')
 .replaceAll('browLanguage || freckleLanguage','browLanguage || scalpLanguage || freckleLanguage')
 .replace(/if \(freckleLanguage\) (\w+)\.page_language = freckleLanguage;/g,'if (freckleLanguage || scalpLanguage) $1.page_language = freckleLanguage || scalpLanguage;')
 .replace('entradas|coronilla|densidad|efecto-rapado|','nano-capilar|rapado|entradas|coronilla|densidad|efecto-rapado|')
 .replace('a.dataset.smpType = target.dataset.smpType;', 'a.dataset.service = target.dataset.service;\n          a.dataset.smpType = target.dataset.smpType;');
}
function build(src,target){
 const guides=require('./scalp_guides.cjs');
 guides.build(src,target);
 const entries=[],files=new Set(guides.pages),lines=[];
 for(const b of [0,1]){
  const es=read(src,page(b,'es'));
  for(const l of langs){
   const x=context(b,l),file=page(b,l),h=landing(src,x,es);
   assert(h.includes('id="nano-capilar"'));
   write(target,file,h);files.add(file);
   if(l!=='es')entries.push('  <url><loc>'+site+'/'+file+'</loc><lastmod>2026-12-27</lastmod></url>');
  }
  const x=context(b,'es');
  lines.push('- [Nohuska Nano Capilar™ · '+x.city+']('+site+'/'+page(b,'es')+'#nano-capilar): trazos de cabello hiperrealistas, presupuesto individual. [Valoración gratuita]('+x.link(11)+') · [Català]('+site+'/'+page(b,'ca')+') · [English]('+site+'/'+page(b,'en')+').');
 }
 let map=read(src,'sitemap.xml').replace(/<url><loc>https:\/\/nohuska\.com\/([^<]+)<\/loc>(?:<lastmod>[^<]*<\/lastmod>)?/g,(old,f)=>files.has(f)?old.split('<lastmod>')[0]+'<lastmod>2026-12-27</lastmod>':old);
 write(target,'sitemap.xml',map.replace('</urlset>',entries.join('\n')+'\n</urlset>'));
 write(target,'llms.txt',read(src,'llms.txt').replace('- [Micropigmentación capilar en Granollers]',lines.join('\n')+'\n- [Micropigmentación capilar en Granollers]'));
 const js='assets/nohuska-conversiones.js';
 write(target,js,tracking(read(src,js)));
}
module.exports={build,page,context,ids,langs};
if(require.main===module)build(path.resolve(process.argv[2]),path.resolve(__dirname,'..'));
