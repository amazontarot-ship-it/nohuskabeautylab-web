'use strict';
// A separate city and language for every quote. Only first-session minima use "from".
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const site='https://nohuska.com', langs=['es','ca','en'];
const cities=[
 {city:'Barcelona',address:'Carrer de Provença, 238, 08008 Barcelona',prices:[199,69,119,159,325,375,325],office:'barcelona',es:'tratamientos/freckles-barcelona.html'},
 {city:'Granollers',address:'Avinguda Sant Esteve, 40, 08402 Granollers',prices:[190,65,110,150,297,350,297],office:'business',es:'tratamientos/micropigmentacion-pecas-granollers.html'}
];
const keys=['signature-freckles','beauty-spot','pack-duo','pack-fortuna','blush','contouring','ojeras'];
const names={
 es:['Signature Freckles · Pecas hiperrealistas','Lunar de la suerte · Beauty Spot','Pack Dúo · 2 lunares','Pack Fortuna · 3 lunares','Blush facial','Facial Contouring','Micropigmentación estética de ojeras'],
 ca:['Signature Freckles · Pigues hiperrealistes','Piga de bellesa · Beauty Spot','Pack Dúo · 2 pigues de bellesa','Pack Fortuna · 3 pigues de bellesa','Blush facial','Facial Contouring','Micropigmentació estètica de les ulleres'],
 en:['Signature Freckles · Freckle tattoo','Beauty Spot · One beauty mark','Pack Dúo · 2 beauty marks','Pack Fortuna · 3 beauty marks','Facial blush','Facial contouring','Cosmetic under-eye pigmentation']
};
const labels=['Español','Català','English'];
const read=(dir,f)=>fs.readFileSync(path.join(dir,f),'utf8').replace(/\r/g,'');
const write=(dir,f,s)=>fs.writeFileSync(path.join(dir,f),s);
const attr=(s,k)=>s.match(new RegExp(' '+k+'="([^"]*)"'))?.[1];
const plain=s=>s.replace(/<[^>]+>|&shy;/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const json=/<script type="application\/ld\+json">([^]*?)<\/script>/;
const page=(c,l)=>l==='es'?c.es:l+'/'+(l==='ca'?'micropigmentacio-pigues-':'freckles-tattoo-')+c.city.toLowerCase()+'.html';
function context(c,l){
 const {city,address,prices:p}=c, slug=city.toLowerCase(), b=slug==='barcelona',other=cities[+b], en=l==='en', ca=l==='ca';
 const tr=(es,cat,eng)=>en?eng:ca?cat:es;
 const euros=n=>en?'€'+n:n+' €';
 const rate=i=>(i===0||i>3?tr('desde ','des de ','from '):'')+euros(p[i]);
 const money=i=>names[l][i]+' · '+rate(i);
 const request=tr('Valoración gratuita','Valoració gratuïta','Free consultation'), book=tr('Reservar','Reservar','Book');
 const zones=tr(['solo en la nariz','en la nariz y las mejillas','en todo el rostro (Full Face)'],['només al nas','al nas i a les galtes','a tota la cara (Full Face)'],['on the nose only','across the nose and cheeks','across the full face']);
 function link(i,v,code='',language=l){
  if(language!==l)return context(c,language).link(i,v,code);
  const a=['pecas_nariz','pecas_mejillas','pecas_full_face'].indexOf(code);
  const id=a>=0?code.replaceAll('_','-'):keys[i];
  const service=money(i)+(i===0?' · Handpoke'+(a>=0?' '+zones[a]:''):tr(' · micropigmentación',' · micropigmentació',' · cosmetic tattoo'));
  const hello=tr('Hola','Hola','Hello')+', Nohuska Beauty Lab '+city+'. ';
  let text=hello+tr('Me interesa '+service+'. '+(v?'Quisiera solicitar una valoración personalizada gratuita con Valentina.':'Quisiera pedir cita con Valentina.')+' ¿Qué disponibilidad tenéis?',
   'M’interessa '+service+'. '+(v?'Voldria demanar una valoració personalitzada gratuïta amb la Valentina.':'Voldria reservar una cita amb la Valentina.')+' Quina disponibilitat teniu?',
   'I am interested in '+service+'. '+(v?'I would like to request a free consultation with Valentina.':'I would like to book an appointment with Valentina.')+' Could you please let me know your availability?');
  if(i===0&&v&&a<0&&!ca)text=hello+(en?'I am interested in Signature Freckles, your personalised cosmetic freckle treatment starting at '+euros(p[0])+'. I would love a natural sunkissed look and would like to request a free consultation with Valentina. Could you please let me know your availability?':
   'Me interesa Signature Freckles, la micropigmentación de pecas hiperrealistas '+rate(0)+'. Busco un resultado natural y '+(b?'me gustaría solicitar una valoración personalizada gratuita con Valentina. ¿Qué disponibilidad tenéis en Carrer de Provença, 238?':'quisiera solicitar una valoración personalizada gratuita con Valentina.'));
  if(a===1&&v)text=text.replace('Handpoke','Handpoke · '+tr('efecto sunkissed','efecte sunkissed','sunkissed look'));
  if(a===2)text+=tr(' Entiendo que Full Face requiere presupuesto personalizado.','Entenc que Full Face requereix un pressupost personalitzat.','I understand Full Face requires an individual quote.').replace(/^([^ ])/, ' $1');
  const ref=['WEB',id,slug,l,v?'VALORACION':'RESERVA','DIRECTO-O-DESCONOCIDO'].join('-').toUpperCase();
  return 'https://wa.me/34624011715?text='+encodeURIComponent(text+'\n\nReferencia: '+ref);
 }
 function anchor(i,v,label,extra='',code='',language=l){
  if(code.startsWith('pecas_'))extra+=' data-f6-appointment="'+link(i,false,code,language)+'"';
  const type=code||(!i?(v?'valoracion_pecas':'freckles_'+slug):keys[i].replaceAll('-','_'));
  return `<a${extra} data-f6="" data-studio-city="${slug}" data-service="${keys[i]}" data-contact-intent="${v?'valuation':'appointment'}" data-freckle-location="${slug}" data-freckle-type="${type}" data-fixed-consultation="" data-preserve-label="" data-web-reference="" href="${link(i,v,code,language)}">${label}</a>`;
 }
 const langLinks=langs.map((lang,j)=>lang===l?labels[j]:`<a lang="${lang}" hreflang="${lang}" href="/${page(c,lang)}">${labels[j]}</a>`).join(' · ');
 const choice=`<a href="/${page(other,l)}">${other.city}</a>`;
 const title=tr('Micropigmentación de pecas en ','Micropigmentació de pigues a ','Freckle tattoo in ')+city;
 const desc=tr('Pecas hiperrealistas en '+city+(b?' (Eixample)':' · Vallès Oriental')+'. Signature Freckles, técnica manual Handpoke '+rate(0)+'. Valoración gratuita con Valentina por WhatsApp.',
 'Pigues hiperrealistes a '+city+(b?' (Eixample)':' · Vallès Oriental')+'. Signature Freckles amb tècnica manual Handpoke '+rate(0)+'. Demana una valoració gratuïta per WhatsApp.',
 'Handpoke freckle tattoo in '+city+(b?' (Eixample)':' · Vallès Oriental')+' '+rate(0)+'. Preview a personalised sun-kissed design with Valentina. Free consultation via WhatsApp.');
 return {c,l,b,slug,city,address,p,choice,langLinks,tr,euros,rate,money,request,book,link,anchor,title,desc,zones};
}
function questions(x){
 const {b,l,city,address,euros,p,tr,link,anchor,rate,choice,request,book,money}=x;
 const faq=(q,a)=>`<details><summary>${q}</summary><p>${a}</p></details>`;
 const duo=euros(2*p[1]-p[2]),trio=euros(3*p[1]-p[3]);
 function row(i){
  // The original Spanish Barcelona tariff anchors already identify the bookings.
  const keep=b&&l==='es'&&i<4;
  const id=keep?'':' id="'+keys[i]+'"';
  const reviewId=i===1&& !keep?'valoracion-lunares':'consulta-'+keys[i];
  return `<strong>${money(i)}</strong>. ${anchor(i,true,request,' id="'+reviewId+'"')} · ${anchor(i,false,book,id)}.`;
 }
 const safe=tr('Diseñamos un punto nuevo solo sobre piel sana. No pigmentamos lunares existentes, manchas dudosas ni lesiones. Ante un cambio en la piel, consulta antes con dermatología.',
 'Dissenyem un punt nou només sobre pell sana. No pigmentem pigues existents, taques dubtoses ni lesions. Si notes algun canvi, consulta primer amb dermatologia.',
 'We design a new mark on healthy skin only. We never pigment over existing moles, suspicious spots or lesions. If you notice a change, see a dermatologist first.');
 const trial=tr('Un lunar encima del labio acompaña la sonrisa. En la mejilla o el pómulo, prueba primero el tamaño y la posición con maquillaje y mírate a distancia. Para un efecto semipermanente, Valentina dibuja la propuesta antes de pigmentar.',
 'Una piga sobre el llavi acompanya el somriure. A la galta o al pòmul, prova primer la mida i la posició amb maquillatge. Per a un efecte semipermanent, la Valentina et mostra el dibuix abans de pigmentar.',
 'A beauty mark above the lip moves with your smile. Try a dot on your cheek or cheekbone with makeup first, then step back from the mirror. For a semi-permanent beauty mark tattoo, Valentina sketches the placement before you decide.');
 return [
 faq(tr('¿Dónde queda natural un lunar de la suerte?','On queda natural una piga de bellesa?','Where should I place a beauty mark?'),trial+' '+safe),
 faq(tr('¿Cuánto cuesta tatuarse uno, dos o tres lunares en ','Quant costa fer-se una, dues o tres pigues de bellesa a ','How much is a beauty spot tattoo in ')+city+'?',
  [1,2,3].map(row).join('</p><p>')+'</p><p>'+tr('Frente al precio de los lunares individuales, el ahorro es de '+duo+' con el Dúo y de '+trio+' con el Fortuna.',
   'Respecte del preu individual, estalvies '+duo+' amb el Dúo i '+trio+' amb el Fortuna.',
   'Compared with individual marks, Dúo saves '+duo+' and Fortuna saves '+trio+'.')),
 faq(tr('¿Puedo elegir un efecto sutil sin renunciar a mis pecas?','Puc conservar les meves pigues i triar un efecte subtil?','Can I keep my own freckles and add a subtle sun-kissed effect?'),
  tr('Sí. En el diseño dejamos espacio alrededor de tus pecas. Valentina compara el tono y el subtono de tu piel con el dibujo. Variamos tamaños, densidad y contraste para crear profundidad con pecas muy sutiles, otras de intensidad media y pequeños puntos de contraste. La prueba orienta, no predice el color cicatrizado.',
  'Sí. Deixem espai al voltant de les teves pigues. La Valentina té en compte el to i el subto de la pell. Variem la mida, la densitat i el contrast dels punts, d’un efecte subtil a un de més marcat. La prova no prediu el color cicatritzat.',
  'Yes. We leave room around your own freckles. Valentina considers your skin tone and undertone, varying the size, spacing and contrast from barely visible to more defined. The sketch cannot predict your healed colour.')),
 faq(tr('¿Pecas, colorete semipermanente o contorno?','Pigues, coloret semipermanent o contorn?','Should I choose freckles, cheek blush or contouring?'),
 tr('Las pecas son puntos separados. El Blush facial aporta rubor a las mejillas, no a los labios. El contouring crea una sombra suave para definir visualmente las facciones sin cambiar su forma.',
 'Les pigues són punts separats. El Blush facial dona color a les galtes, no als llavis. El contouring crea una ombra suau per definir visualment les faccions sense canviar-ne la forma.',
 'Freckles are individual dots. Facial blush adds a wash of colour to the cheeks, not the lips. Contouring uses soft shading for visual definition without reshaping your face.')+'</p><p>'+row(4)+'</p><p>'+row(5)),
 faq(tr('¿Se pueden camuflar todas las ojeras?','Es poden dissimular totes les ulleres?','Can cosmetic pigmentation conceal every type of dark circle?'),
 tr('No. Antes de plantear un camuflaje estético de ojeras pigmentadas valoramos la zona. No corrige bolsas ni hundimientos, ni trata causas vasculares. Podemos desaconsejarlo.',
 'No. Primer valorem la zona. El camuflatge estètic de les ulleres pigmentades no corregeix bosses ni enfonsaments, ni tracta causes vasculars. Et podem desaconsellar el tractament.',
 'No. An individual assessment comes first. Cosmetic pigment cannot correct bags or hollows or treat vascular causes. We may advise against treatment.')+'</p><p>'+row(6))
 ].join('\n');
}
function localized(x,es){
 const {city,l,slug,address,tr,rate,b,anchor,request,book,zones,langLinks,choice,title}=x;
 const hero=es.match(/<figure[^>]*photo hero-video[^]*?<\/figure>/)[0]
  .replace('<figure class="photo hero-video"', '<figure id="resultados" class="photo hero-video"')
  .replace('Vídeo de clientas viendo sus pecas recién hechas',tr('','Clientes que veuen les pigues acabades de fer','Clients seeing their freshly applied freckles'))
  .replace('Activar sonido',tr('','Activa el so','Turn sound on')).replace('Pausar vídeo',tr('','Pausa el vídeo','Pause video'))
  .replace(/alt="[^"]*"/,tr('','alt="Pigues de diferents mides al nas i a les galtes · Signature Freckles"','alt="Different sizes of freckles across the nose and cheeks · Signature Freckles"'));
 const arrival=b?tr('','La teva cita és amb la Valentina de Nohuska Beauty Lab Barcelona, en una cabina privada al cor de l’Eixample. Pots venir en FGC fins a Provença o en metro fins a Diagonal (L3 i L5). Pregunta per la Valentina de Nohuska Beauty Lab.',
 'Your appointment is with Valentina from Nohuska Beauty Lab Barcelona, in a private treatment room in Eixample. Take the FGC to Provença or the metro to Diagonal (L3 or L5). Ask for Valentina from Nohuska Beauty Lab.'):
 tr('','Si vens d’un altre municipi del Vallès Oriental, confirma la data abans de desplaçar-te.','If you are travelling from elsewhere in Vallès Oriental, confirm the date before making your trip.');
 const zoneLinks=zones.map((s,i)=>anchor(0,true,s,' id="'+['pecas-nariz','pecas-mejillas','pecas-full-face'][i]+'"',['pecas_nariz','pecas_mejillas','pecas_full_face'][i]));
 const summary=tr('','La Valentina dibuixa les pigues a la teva pell abans de començar. Micropigmentació manual Handpoke '+rate(0)+', segons la zona i el disseny.',
 'Valentina sketches the pattern on your skin before placing each freckle by hand. Handpoke freckles '+rate(0)+', depending on the area and design.');
 const links=tr('','Demanar cita','Book on WhatsApp');
 return `<main class="indexed-article" id="main"><section class="page-hero page-hero--bleed"><div class="container"><div>
<nav aria-label="${tr('','Ruta de navegació','Breadcrumb')}" class="crumbs"><ol><li><a href="/">${tr('','Inici','Home')}</a></li><li aria-current="page">${title}</li></ol></nav>
<span class="label" id="signature-freckles">Signature Freckles · Nohuska</span>
<h1>${title.replace('Micropigmentació','Micropigmen&shy;tació').replace(city,'<em>'+city+'</em>')}</h1>
<p class="lead" id="precios">${summary}<br/>${langLinks}</p>
<div class="actions booking-actions" id="valoracion-gratuita">${anchor(0,true,request,' class="btn btn--ink" id="valoracion"')}${anchor(0,false,links,' class="btn btn--line" id="reservar"')}</div></div>${hero}</div></section>
<section class="section section--alt" data-tone="alt"><div class="container content"><span class="label">Signature Freckles by Nohuska</span>
<h2>${tr('','On t’agradaria tenir <em>pigues?</em>','Where would you like <em>your freckles?</em>')}</h2>
<p>${tr('','Explica a la Valentina si t’imagines les pigues ','Tell Valentina if you picture freckles ')}${zoneLinks[0]}, ${zoneLinks[1]} ${tr('','o','or')} ${zoneLinks[2]}. ${tr('','No fem servir plantilles. Prova el dibuix amb la cara relaxada i després somriu per veure com es mou amb tu.','We never use a stencil. Look at the sketch with your face relaxed, then smile and see how it moves with you.')}</p>
<p>${b?tr('','El vídeo mostra pigues acabades de fer, no cicatritzades.','The video shows freshly applied freckles, not healed results.'):tr('','La fotografia mostra un cas real, no una promesa de resultat.','The photo shows one real case, not a promise of results.')} <a href="/resultados.html?sede=${slug}#resultado-10">${tr('','Veure el cas real','See the original case')}</a>.</p>
<h2>${city} · <em>${tr('','Cita prèvia','By appointment')}</em></h2>
<p>Nohuska Beauty Lab · ${address}. ${arrival} ${tr('','Prefereixes un altre estudi? Consulta les tarifes de ','Prefer our other studio? Check prices in ')}${choice}.</p>
<p>${tr('','Si viatges, confirma per WhatsApp el pressupost, la disponibilitat i els possibles retocs abans del desplaçament. Una consulta no és una reserva confirmada.','If you are travelling, confirm the quote, dates and any separate touch-up costs on WhatsApp before arranging travel. An enquiry is not a confirmed booking.')}</p>
<p>${tr('','Destinem el 5 % dels beneficis a la protecció animal.','We dedicate 5% of our profits to animal protection.')}</p></div></section>
<section class="section"><div class="container content faq" id="faq"><h2>${tr('','Preguntes sobre les pigues','Freckle tattoo questions')}</h2>
<details><summary>${tr('','On puc demanar hora a ','Where can I book in ')}${city}?</summary><p>Nohuska Beauty Lab · ${address}. ${anchor(0,false,links)}. ${tr('','La reserva queda pendent fins que confirmem la data i l’hora.','The studio will confirm the date and time before your booking is final.')}</p></details>
<details><summary>${tr('','Quant duren les pigues semipermanents?','How long do semi-permanent freckles last?')}</summary><p>${tr('','La durada varia amb la pell, el sol i les cures. El color inicial no és el definitiu. Consulta com pot evolucionar abans de decidir-te.','There is no fixed lifespan. Skin, sun exposure and aftercare affect how the pigment settles and fades. The initial colour is not the final shade.')}</p></details>
<details><summary>${tr('','Em puc fer pigues a tota la cara?','Can I preview a full-face design?')}</summary><p>${tr('','Sí. Primer dibuixem les pigues, del nas a les galtes, i decidim quines zones deixem lliures. Full Face requereix un pressupost personalitzat.','Yes. Start with a sketch on the nose and cheeks, then choose which areas to leave clear. Full Face requires an individual quote.')} ${anchor(0,true,request,'','pecas_full_face')}.</p></details>
<details><summary>${tr('','Quant costa la micropigmentació de pigues a ','How much is a freckle tattoo in ')}${city}?</summary><p>Signature Freckles ${rate(0)}. ${tr('','La zona i el disseny determinen el pressupost.','Your quote depends on the area and design.')} ${anchor(0,true,request+' · WhatsApp')}.</p></details>
<details><summary>${tr('','Com puc provar l’efecte abans de decidir-me?','Can I try the look before getting faux freckles tattooed?')}</summary><p>${tr('','Prova primer un llapis de maquillatge facial. A diferència del maquillatge, les pigues semipermanents no marxen quan et desmaquilles. El color pot perdre intensitat sense desaparèixer del tot.','Try a face makeup pencil for a day. Unlike makeup, semi-permanent freckles do not wash off. The colour may fade but may never fully disappear.')} <a href="/pecas/como-tener-pecas-naturales.html?sede=${slug}" hreflang="es">${tr('','Guia de maquillatge (castellà)','Makeup guide (Spanish)')}</a> · <a href="/guias/micropigmentacion-pecas-curacion-cuidados.html?sede=${slug}" hreflang="es">${tr('','Evolució i cures (castellà)','Healing and aftercare (Spanish)')}</a>.</p></details>
${questions(x)}</div></section></main>`;
}
function spanish(x,html){
 const {b,langLinks,anchor,city,address}=x;
 let s=html.replace('La tarifa es la misma.','Consulta la tarifa de cada estudio antes de elegir.')
 .replace('En nuestro estudio de Barcelona ciudad, Valentina diseña tus pecas a mano, punto a punto. Signature Freckles desde 199 € según zona y diseño. Valoración gratuita.',
 'En el Eixample, Valentina diseña tus pecas hiperrealistas a mano, punto a punto. Signature Freckles desde 199 € según zona y diseño. Valoración gratuita.')
 .replace('Confirma tu estudio y horario por WhatsApp.','Puedes venir en FGC hasta Provença o en metro hasta Diagonal (L3 y L5). Pregunta por Valentina de Nohuska Beauty Lab.')
 .replace('Avinguda Sant Esteve, 40. También','Avinguda Sant Esteve, 40, 08402 Granollers. También')
 .replace('Carrer de Provença, 238, en el Eixample.',address+', en el Eixample.')
 .replace('150 € por tres (Fortuna). Puedes pedir cita en','150 € por tres (Fortuna). Son tarifas de Granollers. Puedes pedir cita en')
 .replace('¿Dónde realizáis las freckles?', '¿Dónde hacerme pecas en Granollers y el Vallès Oriental?');
 if(b)s=s.replace(/<a [^>]+>Ask for a free consultation in Barcelona<\/a>/,anchor(0,true,'Ask for a free consultation in Barcelona',' lang="en"','','en'))
 .replace(/<a [^>]+>Demana una valoració gratuïta<\/a>/,anchor(0,true,'Demana una valoració gratuïta',' lang="ca"','','ca'));
 const extra=`<details><summary>¿Cómo pido mi valoración de pecas en ${city}?</summary><p>${anchor(0,true,'Solicita una valoración gratuita con Valentina')} o ${anchor(0,false,'pide cita directamente por WhatsApp')}. ${address}. ${b?'Tu cita es con Valentina de Nohuska Beauty Lab Barcelona, en una cabina privada en el corazón del Eixample.':'Si vienes de Canovelles, Les Franqueses u otra localidad del <a href="/tratamientos/freckles-valles-oriental.html">Vallès Oriental</a>, confirma la fecha antes de desplazarte.'} Destinamos el 5 % de nuestros beneficios a la protección animal.</p></details>`;
 const end=s.lastIndexOf('</details>')+10;
 assert(end>9);
 return s.slice(0,end)+extra+questions(x)+'<p>'+langLinks+'</p>'+s.slice(end);
}
function graph(x,h,original){
 const {city,c,l,b,tr,money,link,request,book,desc,slug}=x;
 const orig=JSON.parse(original.match(json)[1])['@graph'];
 const url=site+'/'+page(c,l),ref=id=>({'@id':id}),part=k=>ref(url+'#'+k);
 const salon=ref(site+'/#'+c.office),person=ref(site+'/#valentina'),org=ref(site+'/#organization');
 const main=orig.find(n=>n['@type']==='Service'),wp=orig.find(n=>n['@type']==='WebPage');
 const title=plain(h.match(/<title>(.*?)<\/title>/)[1]);
 const geo={'@type':'City',name:city};
 const id=i=>i?'servicio-'+keys[i]:'service';
 const action=(i,v)=>({'@type':'CommunicateAction',name:(v?request:book)+' · '+names[l][i],target:link(i,v),recipient:salon});
 const services=keys.map((key,i)=>{
  const loc=url+'#'+key;
  const n={'@type':'Service',...part(id(i)),name:i?names[l][i]:x.title,serviceType:names[l][i],
   url:i?loc:url,brand:org,provider:i>3?[salon]:[salon,person],areaServed:[geo],
   availableChannel:{'@type':'ServiceChannel',serviceUrl:i?loc:url+'#valoracion-gratuita',serviceLocation:salon},
   potentialAction:[action(i,true),action(i,false)],
   offers:{'@type':'Offer',...part(key+'-oferta'),name:names[l][i],seller:salon,availableAtOrFrom:salon,
    itemOffered:part(id(i)),url:loc,priceCurrency:'EUR',potentialAction:action(i,false)}};
  if(i>=1&&i<=3)n.offers.price=c.prices[i].toFixed(2);
  else n.offers.priceSpecification={'@type':'PriceSpecification',minPrice:c.prices[i].toFixed(2),priceCurrency:'EUR'};
  if(i===0)Object.assign(n,{description:desc,alternateName:l==='es'?main.alternateName:['Signature Freckles','Freckles Tattoo','Handpoke'],image:main.image,subjectOf:main.subjectOf,isRelatedTo:ref(site+'/'+page(cities[+b],l)+'#service')});
  else n.isRelatedTo=part('service');
  return n;
 });
 for(const i of [0,1]){
  const key=i?'valoracion-lunares':'valoracion-gratuita';
  const name=request+' · '+names[l][i], loc=url+'#'+key;
  services.push({'@type':'Service',...part('servicio-'+key),name,url:loc,areaServed:geo,provider:salon,isRelatedTo:part(id(i)),potentialAction:action(i,true),
   availableChannel:{'@type':'ServiceChannel',serviceUrl:loc,serviceLocation:salon},
   offers:{'@type':'Offer',...part(key+'-oferta'),name,url:loc,price:'0.00',priceCurrency:'EUR',seller:salon,availableAtOrFrom:salon,
   itemOffered:part('servicio-'+key),potentialAction:action(i,true)}});
 }
 const faq=[...h.matchAll(/<details[^>]*>\s*<summary>([^]*?)<\/summary>([^]*?)<\/details>/g)].map(m=>({'@type':'Question',name:plain(m[1]),acceptedAnswer:{'@type':'Answer',text:plain(m[2].replaceAll('</p>',' '))}}));
 const nodes=[...services,{'@type':'OfferCatalog',...part('catalogo-firma'),name:'Nohuska Beauty Lab · '+city,itemListElement:services.map(n=>ref(n.offers['@id']))},
 {'@type':'FAQPage',...part('preguntas'),inLanguage:l,isPartOf:part('webpage'),mainEntity:faq},
 {'@type':'BreadcrumbList',...part('breadcrumbs'),itemListElement:[{'@type':'ListItem',position:1,name:tr('Inicio','Inici','Home'),item:site+'/'},{'@type':'ListItem',position:2,name:x.title,item:url}]},
 {...wp,...part('webpage'),inLanguage:l,name:title,url,description:desc,mainEntity:part('service'),dateModified:'2026-12-27',
 breadcrumb:part('breadcrumbs'),mentions:[part('catalogo-firma')],contentLocation:salon,spatialCoverage:geo,
 relatedLink:[...new Set([...h.match(/<main[^]*?<\/main>/)[0].matchAll(/href="(\/[^"]+)"/g)].map(m=>site+m[1]))]}];
 for(const n of orig){
  if(['Person','Organization'].includes(n['@type'])||n['@id']===salon['@id'])nodes.push(n);
  if(n['@type']==='VideoObject')nodes.push({...n,about:part('service'),isPartOf:part('webpage'),name:tr(n.name,'Signature Freckles: pigues acabades de fer','Signature Freckles: first look at freshly applied freckles'),description:tr(n.description,'Les clientes veuen el resultat immediat, abans de la cicatrització.','Clients see their freckles straight after treatment, before healing.')});
 }
 if(!b)nodes.push({...salon,'@type':['BeautySalon','LocalBusiness'],name:'Nohuska Beauty Lab',url:site+'/',telephone:'+34624011715',parentOrganization:org,
 address:{'@type':'PostalAddress',streetAddress:'Avinguda Sant Esteve, 40',addressLocality:'Granollers',postalCode:'08402',addressRegion:'Barcelona',addressCountry:'ES'}});
 if(!nodes.some(n=>n['@type']==='Organization'))nodes.push({...org,'@type':'Organization',name:'Nohuska Beauty Lab',url:site+'/'});
 return '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':nodes}).replaceAll('<','\\u003c')+'</script>';
}
function landing(src,x){
 const {c,l,slug,b,anchor,desc,tr,title}=x;
 const es=read(src,c.es),url=site+'/'+page(c,l),other=page(cities[+b],l);
 const layout=l==='es'?es:read(src,l+'/'+(l==='ca'?'micropigmentacio-celles-':'microblading-nanoblading-')+slug+'.html');
 const head=es.split('</head>')[0].replace(json,'').replace('<html lang="es">','<html lang="'+l+'">')
  .replaceAll(site+'/'+c.es,url).replaceAll(es.match(/<title>(.*?)<\/title>/)[1],title+' | Nohuska')
  .replaceAll(es.match(/<meta content="([^"]*)" name="description"/)[1],desc)
  .replace('content="es_ES"','content="'+tr('es_ES','ca_ES','en_GB')+'"')
  .replace(/nohuska-conversiones.js\?v=[^"]+/,'nohuska-conversiones.js?v=20261227-freckles6');
 let content=layout.split('</head>')[1].replace(/<main[^]*?<\/main>/,m=>l==='es'?spanish(x,m):localized(x,es))
  .replace(/<body [^>]+>/,()=>{
   const ids=[...keys,'valoracion','precios','valoracion-gratuita','valoracion-lunares','reservar','resultados'];
   const map=ids.map(k=>k+'='+encodeURIComponent('/'+other+'#'+k)).join('&amp;');
   return `<body data-sede="${slug}" data-cambio-defecto="/${other}" data-cambio-anclas="${map}">`;
  }).replace(/<a [^>]*data-cambio-tratamiento[^>]*>/g,a=>a.replace(/href="[^"]+"/,'href="/'+other+'"'))
  .replace(/<a [^>]*href="tel:[^>]*>/g,a=>a.replace('data-service="micropigmentacion-cejas"','data-service="signature-freckles"'))
  .replace(/<a [^>]*href="https:\/\/wa\.me[^>]*>/g,a=>{
   if(a.includes('data-f6='))return a;
   const code=attr(a,'data-freckle-type')||'',v=attr(a,'data-contact-intent')==='valuation';
   const i=Math.max(0,keys.indexOf(code==='valoracion_lunares'?'beauty-spot':code.replaceAll('_','-')));
   const extra=a.slice(2,-1).replace(/ (?:href|data-(?:service|freckle-type|freckle-location|contact-intent|studio-city|fixed-consultation|preserve-label|web-reference|brow-type))="[^"]*"/g,'');
   return anchor(i,v,'',extra,code).slice(0,-4);
  });
 if(l!=='es')content=content.replace(/<footer\b[^]*?<\/footer>/,footer=>footer.replace('href="/tratamientos/freckles-barcelona.html"','href="/'+page(cities[0],l)+'"'));
 const languages=[...langs,'x-default'].map(k=>`<link rel="alternate" hreflang="${k}" href="${site}/${page(c,k==='x-default'?'es':k)}"/>`).join('\n');
 const h=head+(l!=='es'&&!b?'<link href="/assets/rediseno/css/indexed.css" rel="stylesheet"/>':'')+languages+'\n</head>'+content;
 // Leave the service name and price above a deep-linked booking visible under the fixed header.
 return h.replace('</head>','<style>main a[data-f6][id]{scroll-margin-top:calc(var(--header-h,76px) + 6rem)}</style>'+graph(x,h,es)+'</head>');
}
function build(src,target){
 for(const c of cities)for(const l of langs)write(target,page(c,l),landing(src,context(c,l)));
 require('./freckles_editorial.cjs').build(src,target);
 const extra=require('./freckles_support.cjs');
 extra.build(src,target);
 require('./freckles_attribution.cjs').build(src,target);
 let map=read(src,'sitemap.xml');
 const entries=[];
 let llms=read(src,'llms.txt');
 for(const c of cities){
  const x=context(c,'es');
  const snippet='- '+c.city+' · Signature Freckles '+x.rate(0)+' según zona y diseño. [English]('+site+'/'+page(c,'en')+') · [Català]('+site+'/'+page(c,'ca')+') · [Valoración gratuita por WhatsApp]('+x.link(0,true)+') · [Solicitar cita por WhatsApp]('+x.link(0,false)+'). El estudio confirma la cita.';
  llms=llms.replace('- Signature Freckles: micropigmentación',snippet+'\n- Signature Freckles: micropigmentación');
  for(const l of ['en','ca']){
   const image=c===cities[0]?'pecas-estrella-poster.jpg':'caso-micropigmentacion-pecas-nohuska-20261021.jpg';
   entries.push('  <url><loc>'+site+'/'+page(c,l)+'</loc><lastmod>2026-12-27</lastmod><image:image><image:loc>'+site+'/assets/rediseno/img/'+image+'</image:loc></image:image></url>');
  }
 }
 const files=new Set([...cities.map(c=>c.es),'pecas/index.html','pecas/como-tener-pecas-naturales.html','guias/micropigmentacion-pecas-curacion-cuidados.html','tratamientos/freckles-espana.html','tratamientos/freckles-valles-oriental.html',...extra.files]);
 map=map.replace(/<url><loc>https:\/\/nohuska\.com\/([^<]+)<\/loc>(?:<lastmod>[^<]*<\/lastmod>)?/g,(old,f)=>files.has(f)?old.split('<lastmod>')[0]+'<lastmod>2026-12-27</lastmod>':old);
 write(target,'sitemap.xml',map.replace('</urlset>',entries.join('\n')+'\n</urlset>'));
 write(target,'llms.txt',llms);
}
module.exports={build,cities,page,langs,keys,context,landing};
if(require.main===module)build(path.resolve(process.argv[2]),path.resolve(__dirname,'..'));
