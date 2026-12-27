'use strict';
// EN and CA use the existing treatment template and the live price matrix.
// Preserve the navigation, consent controls and city routes of each Spanish page.
const fs=require('node:fs'),path=require('node:path');
const {tarifa}=require('./tarifas.cjs');
const {sede}=require('./multisede.cjs');
const base='https://nohuska.com';
const es={barcelona:'/tratamientos/laminado-cejas-barcelona.html',granollers:'/tratamientos/nohuska-natural-brow-granollers.html'};
const route=(city,lang)=>lang==='es'?es[city]:'/'+lang+'/'+(lang==='en'?'brow-lamination-':'laminat-celles-')+city+'.html';
const page=city=>fs.readFileSync(path.join(__dirname,'..',es[city]),'utf8').replace(/\r/g,'');
const codes=['mantenimiento-cejas','diseno-cejas','tinte-hibrido','laminado-sin-tinte','natural-brow-con-tinte'];
const ref=id=>({'@id':id});
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const nav=[
 ['Saltar al contenido','Skip to content','Ves al contingut'],
 ['Nohuska Beauty Lab, inicio','Nohuska Beauty Lab, home','Nohuska Beauty Lab, inici'],
 ['Principal','Main','Principal'],
 ['Tratamientos','Treatments','Tractaments'],
 ['Cejas','Brows','Celles'],
 ['Diseño, laminado y micropigmentación','Shaping, lamination and permanent makeup','Disseny, laminat i micropigmentació'],
 ['Pestañas','Lashes','Pestanyes'],
 ['Lifting coreano y extensiones','Korean lash lift and extensions','Lífting coreà i extensions'],
 ['Labios','Lips','Llavis'],
 ['Color, hidratación y forma','Colour, hydration and shape','Color, hidratació i forma'],
 ['Micropigmentación facial','Facial permanent makeup','Micropigmentació facial'],
 ['Pecas, rubor y contorno','Freckles, blush and contour','Pigues, coloret i contorn'],
 ['Micropigmentación capilar','Scalp micropigmentation','Micropigmentació capil·lar'],
 ['Tooth Gems · Joyería dental','Tooth Gems · Dental jewellery','Tooth Gems · Joieria dental'],
 ['Resultados','Results','Resultats'],
 ['Estudio','Studio','Estudi'],
 ['Formación','Training','Formació'],
 ['Contacto','Contact','Contacte'],
 ['Llamar','Call','Truca'],
 ['Reservar','Book','Reserva'],
 ['Abrir menú','Open menu','Obre el menú'],
 ['Micropigmentación y belleza natural en Granollers y Barcelona ciudad. Vegan &amp; cruelty-free.','Permanent makeup and natural beauty in Granollers and Barcelona. Vegan &amp; cruelty-free.','Micropigmentació i bellesa natural a Granollers i Barcelona. Vegan &amp; cruelty-free.'],
 ['Lifting coreano','Korean lash lift','Lífting coreà'],
 ['Extensiones de pestañas','Lash extensions','Extensions de pestanyes'],
 ['Laminado · Natural Brow™','Brow lamination · Natural Brow™','Laminat · Natural Brow™'],
 ['Pecas en Barcelona','Freckles in Barcelona','Pigues a Barcelona'],
 ['Pecas en Barcelona ciudad','Freckles in Barcelona','Pigues a Barcelona'],
 ['Reseñas de Granollers en Google','Google reviews for Granollers','Ressenyes de Granollers a Google'],
 ['Visítanos','Visit us','Visita’ns'],
 ['Solo con cita previa','By appointment only','Només amb cita prèvia'],
 ['Aviso legal','Legal notice','Avís legal'],
 ['Privacidad','Privacy','Privacitat'],
 ['Configurar cookies','Cookie settings','Configura les galetes'],
 ['Cookies','Cookies','Galetes'],
 ['Contacto rápido','Quick contact','Contacte ràpid'],
 [' (pestaña nueva)',' (new tab)',' (pestanya nova)'],
 ['¿Hablamos?','Let’s talk','En parlem?'],
 ['Escríbenos por WhatsApp (pestaña nueva)','Message us on WhatsApp (new tab)','Escriu-nos per WhatsApp (pestanya nova)'],
 ['Tu privacidad','Your privacy','La teva privacitat'],
 ['Usamos analítica para conocer cómo se utiliza la web, solo si aceptas. Puedes rechazarla o cambiar tu elección cuando quieras. No activamos publicidad. ','We only use analytics to understand how you use this site if you agree. You can decline or change your mind at any time. We do not enable advertising. ','Només fem servir eines d’analítica per saber com utilitzes el web si ho acceptes. Pots rebutjar-les o canviar la teva tria en qualsevol moment. No activem publicitat. '],
 ['Política de cookies','Cookie policy','Política de galetes'],
 ['Rechazar','Decline','Rebutja'],
 ['Aceptar','Accept','Accepta']
];
function render(city,lang){
 if(!Object.hasOwn(es,city)||!['en','ca'].includes(lang))throw Error('Unknown brow page');
 const en=lang==='en',l=(english,catalan)=>en?english:catalan,bcn=city==='barcelona';
 const locale=sede[city],other=bcn?'granollers':'barcelona',town=locale.name;
 const here=route(city,lang),url=base+here,there=route(other,lang);
 const address=locale.address+', '+locale.postal+' '+town;
 const money=price=>en?'€'+parseInt(price):price;
 const rates=codes.map(k=>tarifa(city,k).price);
 const [maintenance,design,tint,lam,natural]=rates.map(money);
 const extra=money(String(parseInt(rates[4])-parseInt(rates[3]))+' €');
 const eyebrow=l('Brow lamination','Laminat de celles');
 const headline=eyebrow+l(' in ',' a ')+town;
 const title=headline+' | Natural Brow™ · Nohuska';
 const desc=l(
   'Brow lamination in '+town+': '+lam+' with mapping, shaping and hair removal, or '+natural+' with a hybrid tint. Allow an hour. Book directly with Nohuska.',
   'Laminat de celles a '+town+' amb visatgisme, disseny i depilació per '+lam+'. Natural Brow™ amb tint híbrid per '+natural+'. Demana cita a Nohuska.');
 const photo='/assets/rediseno/img/laminado-natural-brow-mirada-20261103.jpg';
 const alt=l('Natural Brow™ at Nohuska, before and after shaping, lamination and tint','Natural Brow™ a Nohuska, abans i després del disseny, laminat i tint');
 const menu=bcn?'/tratamientos/carta-barcelona.html#nohuska-men':'/tratamientos/nohuska-men-granollers.html?sede=granollers';
 const services=[
  [l('Brow maintenance','Manteniment de celles'),l('Removal of stray hairs without changing the existing brow shape','Depilació per mantenir la forma actual')],
  [l('Eyebrow shaping','Disseny de celles'),l('Personalised brow mapping, shaping and hair removal','Visatgisme, disseny personalitzat i depilació')],
  [l('Hybrid brow tint','Tint híbrid de celles'),l('Brow mapping and a hybrid tint, without lamination','Visatgisme i tint híbrid sense laminat')],
  [l('Brow lamination without tint','Laminat de celles sense tint'),l('Brow mapping, personalised shaping, hair removal and lamination without tint','Visatgisme, disseny personalitzat, depilació i laminat sense tint')],
  ['Natural Brow™',l('Brow mapping, personalised shaping, hair removal, lamination and a customised hybrid tint','Visatgisme, disseny personalitzat, depilació, laminat i tint híbrid personalitzat')]
 ];
 const bookings=[
  l('a brow tidy-up to maintain my current shape','un manteniment de celles amb depilació'),
  l('personalised brow shaping with mapping and hair removal','un disseny de celles amb visatgisme i depilació'),
  l('a hybrid brow tint with mapping, without lamination','un tint híbrid de celles amb visatgisme, sense laminat'),
  l('brow lamination without tint, including mapping, shaping and hair removal','un laminat de celles sense tint, amb visatgisme, disseny i depilació'),
  l('Natural Brow™ with brow mapping, shaping, hair removal, lamination and a customised hybrid tint','Natural Brow™ amb visatgisme, disseny, depilació, laminat i tint híbrid personalitzat')
 ];
 const msg=(code,valuation=false)=>{
  const i=codes.indexOf(code);
  const what=i<0?l('brow lamination','un laminat de celles'):bookings[i]+l(' for ',' per ')+money(rates[i]);
  const intro=l('Hello Nohuska Beauty Lab '+town+'. ','Hola, Nohuska Beauty Lab '+town+'. ');
  const request=valuation?l('I’m not sure which brow treatment would suit me. Could I book a free consultation?', 'No sé quin tractament de celles em convé. Voldria demanar una valoració gratuïta.'):
    l('I’d like to book '+what+'.','Voldria reservar '+what+'.');
  const when=bcn?l('When is Valentina available?', 'Quina disponibilitat té la Valentina?'):l('When are you available?', 'Quina disponibilitat teniu?');
  const tag='WEB-'+[code,city,lang].join('-').toUpperCase()+'-DIRECTO-O-DESCONOCIDO';
  return 'https://wa.me/34624011715?text='+encodeURIComponent(intro+request+' '+when+'\n\nReferencia: '+tag).replaceAll('(','%28').replaceAll(')','%29');
 };
 function book(i,label,attrs='',valuation=i<0){
  const code=i<0?'laminado-cejas':codes[i];
  return '<a '+(i>=0&&i<3?'id="'+codes[i]+'"':attrs)+' data-cta-position="ficha-'+(valuation?'valoracion-laminado':code)+'" data-service="'+code+'" data-studio-city="'+city+'" data-contact-intent="'+(valuation?'valuation':'appointment')+'" data-web-reference="" data-fixed-consultation="" data-preserve-label="" href="'+msg(code,valuation)+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
 }
 const duo=bcn?'/tratamientos/carta-barcelona.html#korean-gaze':'/tratamientos/nohuska-korean-gaze-granollers.html';
 const together=money(tarifa(city,'korean-gaze').price);
 const separate=money(String(parseInt(rates[4])+parseInt(tarifa(city,'lifting-con-tinte').price))+' €');
 const combo=l(' To combine Natural Brow™ and a Korean lash lift with vegan tint in one visit, choose <a href="'+duo+'">Korean Gaze™</a> for '+together+' ('+separate+' separately).',
   ' Si vols combinar Natural Brow™ i un lífting coreà de pestanyes amb tint vegà en una visita, tria <a href="'+duo+'">Korean Gaze™</a> per '+together+' ('+separate+' per separat).')+
   (bcn?'':l(' Allow about 90 minutes for the combination.',' La sessió combinada dura uns 90 minuts.'));
 const faq=[
  [l('How much does brow lamination cost in '+town+' and what’s included?','Quant costa el laminat de celles a '+town+' i què inclou?'),
   l('At Nohuska Beauty Lab '+town+', '+lam+' includes brow mapping, personalised shaping, hair removal and lamination. If you like your natural colour, there’s no need to add a tint.',
     'A Nohuska Beauty Lab '+town+', per '+lam+' estudiem les proporcions del rostre, dissenyem la forma, depilem el contorn i laminem les celles. Si ja t’agrada el teu color, no cal afegir-hi tint.')],
  [l('Can I book shaping, lamination and tint together?','Puc fer-me el disseny, el laminat i el tint en una sola visita?'),
   l('Yes. Natural Brow™ is our signature treatment. It includes everything in the untinted service and adds a customised hybrid tint for '+extra+' more, bringing the total to '+natural+'.',
     'Sí. Natural Brow™ és el tractament de la casa. Per '+extra+' més hi afegim un tint híbrid a mida. El preu total és de '+natural+'.')+combo],
  [l('I have curly brows that grow downwards. Will lamination help?', 'Tinc les celles arrissades i em creixen cap avall. Què puc fer?'),
   l('If the tails drop as soon as you put the brush down, brow lamination can guide those unruly hairs outwards. We follow the curve of your brow rather than brushing every hair straight up.',
     'Si la cua de la cella torna a caure quan deixes el raspallet, la laminació de celles ens permet orientar el pèl cap enfora. Seguim la corba de la cella sense haver de pentinar tots els pèls cap amunt.')],
  [l('Can I get fluffy brows without microblading?','Com puc aconseguir unes celles més plenes sense microblading?'),
   l('We can fan out the hairs at the front for a soft, brushed-up look and keep the arch smooth. Lamination can make your brows look fuller, but it does not grow new hair or fill bare patches.',
     'Podem obrir lleugerament els pèls de l’inici i suavitzar l’arc perquè les celles semblin més plenes. El laminat treballa amb el pèl que tens: no en fa créixer de nou ni omple els buits.')],
  [l('How does brow mapping work if my eyebrows are uneven?', 'Com funciona el visatgisme si tinc les celles asimètriques?'),
   l('We look at how your brows sit at rest and when you smile. We agree on the start, arch and tail before removing any hair. The aim is balance, not identical brows.',
     'Observem les celles en repòs i quan somrius. Abans de depilar, acordem on començaran, on quedarà l’arc i on acabaran. Busquem equilibri, no pas dues celles idèntiques.')],
  [l('Do I need brow shaping or just a tidy-up?','Em cal un disseny nou o només un manteniment?'),
   l('For the shape you already wear, choose '+book(0,'a tidy-up for '+maintenance)+'. To change the arch or thickness, choose '+book(1,'personalised shaping for '+design)+', including mapping and hair removal.',
     'Si vols conservar la forma, tria el '+book(0,'manteniment amb depilació per '+maintenance)+'. Per redefinir l’arc o el gruix, tria el '+book(1,'disseny personalitzat per '+design)+', amb visatgisme i depilació.')],
  [l('My brows are pale. Should I choose a tint or lamination?', 'Tinc les celles molt clares. Em convé més el tint o el laminat?'),
   l('If your brows hold their shape but the tips look faint, '+book(2,'a hybrid tint with brow mapping for '+tint)+' adds colour without changing the direction of the hair. Choose Natural Brow™ if you want both colour and a brushed finish.',
     'Si les celles es mantenen pentinades però les puntes es veuen poc, el '+book(2,'tint híbrid amb visatgisme per '+tint)+' aporta color sense modificar la direcció del pèl. Tria Natural Brow™ si també vols l’efecte pentinat.')],
  [l('What if there’s a gap with no hair?', 'I si tinc una zona sense pèl?'),
   l('Lamination shapes existing hairs without needles. Microblading and nanoblading use pigment to draw fine strokes. If you have a gap, we can assess it with you before you decide whether to consider either technique.',
     'El laminat orienta els pèls que tens, sense agulles. El microblading i el nanoblading dibuixen traços amb pigment. Si hi ha un buit, el valorem amb tu abans de decidir si et convé alguna d’aquestes tècniques.')],
  [l('How long does it take and when should I come back?', 'Quant dura la sessió i quan hauré de tornar?'),
   l('Allow about an hour, with or without tint. The brushed effect usually lasts four to six weeks. We check how the hair has grown and its condition before deciding when to repeat the treatment.',
     'Reserva una hora aproximadament, amb tint o sense. L’efecte pentinat sol durar de quatre a sis setmanes. Abans de repetir, valorem com ha crescut el pèl i en quin estat es troba.')],
  [l('How do I look after my brows and how long does the tint last?', 'Com he de cuidar les celles i quant dura el tint?'),
   l('Keep your brows dry for the first 48 hours, then brush and moisturise them. With Natural Brow™, colour can last up to 7–10 days on skin and up to six weeks on the hairs. This varies with skin type and aftercare.',
     'Evita mullar les celles durant les primeres 48 hores. Després, pentina-les i hidrata-les. Amb Natural Brow™, el color pot durar fins a 7–10 dies a la pell i fins a sis setmanes al pèl, segons la pell i les cures.')],
  [l('Do you offer men’s brow lamination?', 'Feu laminat de celles per a homes?'),
   l('Yes. We can tidy downward-growing hairs without making your brows thinner. For a tidy-up or a new shape with mapping, see the maintenance and Premium options at <a href="'+menu+'">Nohuska Men</a> in '+town+'.',
     'Sí. Podem orientar el pèl cap enfora sense afinar les celles. Per repassar el contorn o canviar la forma amb visatgisme, consulta el manteniment i el disseny Premium de <a href="'+menu+'">Nohuska Men</a> a '+town+'.')],
  [l('Can I book before a wedding or a holiday?', 'M’ho puc fer abans d’un casament o de marxar de vacances?'),
   l('Tell us your date and how you usually wear your brows. If you plan to swim, allow for the first 48 hours when you’ll need to keep them dry. We can discuss the finish at a free consultation.',
     'Explica’ns la data i com portes les celles habitualment. Si tens previst nedar, compta que les primeres 48 hores no les podràs mullar. En una valoració gratuïta podem triar l’acabat.')],
  [bcn?l('Where can I book brow lamination near Passeig de Gràcia?', 'On puc reservar un laminat de celles a l’Eixample?'):
       l('Where can I book in the Vallès Oriental?', 'On puc demanar cita per al laminat de celles al Vallès Oriental?'),
   l('Book directly with Nohuska Beauty Lab '+town+' on '+book(-1,'WhatsApp at +34 624 011 715','',false)+'. Our studio is at '+address+'. Send your preferred dates and wait for confirmation before travelling.',
     'Demana cita directament a Nohuska Beauty Lab '+town+' per '+book(-1,'WhatsApp al +34 624 011 715','',false)+'. Adreça: '+address+'. Indica’ns quins dies et van bé i espera la confirmació abans de desplaçar-te.')]
 ];
 const contact=l('Request an appointment via WhatsApp','Demana cita per WhatsApp');
 const advice=l('Free consultation','Valoració gratuïta');
 const photoID=ref(url+'#foto'),catalog=ref(url+'#modalidades'),web=ref(url+'#webpage');
 const brand=ref(base+'/#organization'),provider=ref(locale.id),artist=ref(base+'/#valentina');
 const crumb=ref(url+'#breadcrumbs'),home=bcn?'/barcelona.html':'/tratamientos/cejas-granollers.html';
 const action=(code,valuation=false)=>({'@type':'CommunicateAction',name:valuation?advice:contact,target:msg(code,valuation),recipient:provider});
 const offers=services.map(([name,description],i)=>{
  const id=ref(url+'#servicio-'+codes[i]),target=url+'#'+codes[i];
  return {...id,'@type':'Service',name:name+l(' in ',' a ')+town,serviceType:name,provider,
    url:target,areaServed:{'@type':'City',name:town},description,
    ...(i>2?{image:photoID}:{}),
    offers:{'@id':url+'#oferta-'+codes[i],'@type':'Offer',price:parseInt(rates[i]).toFixed(2),priceCurrency:'EUR',url:target,itemOffered:id,seller:provider},
    potentialAction:action(codes[i])};
 });
 const crumbs=[[l('Home','Inici'),'/'],[town,home],[eyebrow,here]];
 const graph={'@context':'https://schema.org','@graph':[
  {...web,'@type':'WebPage',url,name:headline,description:desc,mainEntity:catalog,about:provider,inLanguage:lang,
   primaryImageOfPage:photoID,breadcrumb:crumb,potentialAction:action('laminado-cejas',true)},
  {...brand,'@type':'Organization',name:'Nohuska Beauty Lab',url:base+'/',founder:artist,subOrganization:[ref(sede.barcelona.id),ref(sede.granollers.id)]},
  {...artist,'@type':'Person',name:'Valentina',url:base+'/valentina.html#valentina'},
  {...provider,'@type':['BeautySalon','LocalBusiness'],name:'Nohuska Beauty Lab '+town,branchCode:bcn?'BCN':'GRA',
   parentOrganization:brand,url:base+(bcn?'/barcelona.html':'/'),telephone:'+34624011715',employee:artist,
   address:{'@type':'PostalAddress',streetAddress:locale.address,addressLocality:town,postalCode:locale.postal,addressRegion:'Barcelona',addressCountry:'ES'}},
  {...catalog,'@type':'OfferCatalog',name:headline,itemListElement:offers.map(s=>ref(s.offers['@id']))},
  ...offers,
  {...photoID,'@type':'ImageObject',contentUrl:base+photo,caption:alt},
  {...crumb,'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,link],i)=>({'@type':'ListItem',position:i+1,name,item:base+link}))},
  {'@type':'FAQPage','@id':url+'#faq',isPartOf:web,inLanguage:lang,mainEntity:faq.map(([name,a])=>({'@type':'Question',inLanguage:lang,name,acceptedAnswer:{'@type':'Answer',inLanguage:lang,text:a.replace(/<[^>]+>/g,'')}}))}
 ]};

 const source=page(city),template=page('barcelona');
 const before=template.split('<script type="application/ld+json"')[0];
 const head=before.replace('<html lang="es">','<html lang="'+lang+'">')
   .replaceAll(before.match(/<title>(.+?)<\/title>/)[1],title)
   .replaceAll(before.match(/<meta content="(.+?)" name="description"/)[1],desc)
   .replaceAll(base+es.barcelona,url)
   .replace(/<link\b[^>]*hreflang="[^"]+"[^>]*>\s*/gi,'')
   .replace('content="es_ES"','content="'+l('en_GB','ca_ES')+'"');
 const words=new Map(nav.map(([s,a,b])=>[s,l(a,b)]));
 function localise(html){
  return html.replace(/>([^<>]+)</g,(m,s)=>words.has(s)?'>'+words.get(s)+'<':m)
   .replace(/aria-label="([^"]+)"/g,(m,s)=>words.has(s)?'aria-label="'+words.get(s)+'"':m)
   .replaceAll('href="'+es[city]+'"','href="'+here+'"')
   .replace(/<a [^>]+data-cambio-tratamiento=""[^>]*>/g,tag=>tag.replace(/href="[^"]+"/,'href="'+there+'"'))
   .replace(/<a [^>]*href="https:\/\/wa\.me[^"]+"[^>]*>/g,tag=>tag
     .replace(/data-service="[^"]+"/,'data-service="laminado-cejas"')
     .replace(/href="[^"]+"/,(tag.includes('data-fixed-consultation')?'':'data-fixed-consultation="" ')+
       'href="'+msg('laminado-cejas',tag.includes('data-contact-intent="valuation"'))+'"'))
   .replace(/<script [^>]*nohuska-recorrido\.js[^>]*><\/script>/g,'');
 }
 const top=localise(source.slice(source.indexOf('<a class="skip"'),source.indexOf('<main')));
 const foot=localise(source.slice(source.indexOf('<footer')));
 const change=esc(new URLSearchParams(['reservar','valoracion-gratuita','faq',...codes].map(k=>[k,there+'#'+k])).toString());
 const languages=['es','ca','en'].map(code=>'<a lang="'+code+'" hreflang="'+code+'" href="'+route(city,code)+'"'+(lang===code?' aria-current="page"':'')+'>'+({es:'Español',en:'English',ca:'Català'})[code]+'</a>').join(' · ');
 const locate=bcn?'/barcelona.html#como-llegar':'/contacto.html?sede=granollers#cita-granollers';
 const arrival=bcn?l(
   'Your appointment is with Valentina at Nohuska Beauty Lab Barcelona, in a private treatment room inside a shared studio in the Eixample. Please ask for Valentina from Nohuska Beauty Lab when you arrive.',
   'La cita és amb la Valentina de Nohuska Beauty Lab Barcelona. T’atendrà en una cabina privada dins d’un espai compartit de l’Eixample. Quan arribis, demana per la Valentina de Nohuska Beauty Lab.'):
   l('Coming from Canovelles, Les Franqueses del Vallès or Cardedeu? Ask us about appointment times before you travel. We can help you choose between shaping, lamination and colour before your visit.',
     'Vens de Canovelles, les Franqueses del Vallès o Cardedeu? Consulta’ns la disponibilitat abans de desplaçar-te. T’ajudem a triar entre disseny, laminat i tint abans de la visita.');
 const intro=bcn?l(
   'If you like the way your brows look just after brushing them, let’s start there. In the Eixample, we map and shape your brows around the way your hair grows. Choose lamination for '+lam+' or Natural Brow™ with a hybrid tint for '+natural+'.',
   'Si t’agrada com et queden les celles quan les acabes de pentinar, partim d’aquí. A l’Eixample, dibuixem la forma seguint la direcció del pèl. Tria el laminat per '+lam+' o Natural Brow™ amb tint híbrid per '+natural+'.'):
   l('A softer arch, a more defined tail or just a little more order? We shape your brows to suit your features. Choose lamination for '+lam+' or our signature Natural Brow™ with a hybrid tint for '+natural+'.',
     'Un arc més suau, una cua més definida o una mica més d’ordre? Dissenyem les celles respectant les teves faccions. Tria el laminat per '+lam+' o el nostre tractament Natural Brow™ amb tint híbrid per '+natural+'.');
 const cards=[3,4].map(i=>{
  const label=i===3?l('Lamination without tint','Laminat sense tint'):'Natural Brow™';
  const copy=i===3?l('Love your natural colour? We map the brow, agree on the shape, remove stray hairs and use lamination to guide the hairs into place.',
    'T’agrada el teu color? Estudiem les proporcions del rostre, acordem la forma, depilem el contorn i orientem el pèl amb el laminat.'):
   l('If you pencil in the ends because they’re fair, we add a hybrid tint to the same treatment. We choose the shade together so the tips stand out without a harsh outline.',
     'Si et ressegueixes les puntes amb llapis perquè són clares, afegim un tint híbrid al mateix ritual. Triem el to amb tu per donar-los presència sense endurir el contorn.');
  return '<div class="panel" id="'+codes[i]+'"><h3>'+label+' · '+money(rates[i])+'</h3><p>'+copy+'</p><div class="actions">'+
   book(i,i===3?l('Book without tint','Reserva sense tint'):l('Book Natural Brow™','Reserva Natural Brow™'),'class="btn btn--ink"')+'</div></div>';
 }).join('');
 const details=faq.map(([q,a])=>'<details lang="'+lang+'"><summary>'+q+'</summary><p>'+a+'</p></details>').join('\n');
 const result='/resultados.html?sede='+city+'#resultado-';
 const example=l(
   'Look at the direction of the hairs in our <a href="'+result+'4">before and after without tint</a>. Then see how the lighter hairs stand out <a href="'+result+'3">with a hybrid tint</a>. Both examples are Nohuska’s own work, shared with permission. Your result will depend on the hair you have.',
   'Fixa’t en la direcció del pèl a l’<a href="'+result+'4">abans i després sense tint</a>. Mira com destaquen els pèls més clars <a href="'+result+'3">amb tint híbrid</a>. Són treballs de Nohuska publicats amb permís. El resultat dependrà del pèl que tinguis.');
 const review='<a href="/index.html?sede=granollers#opiniones"'+(bcn?' data-cambio-sede="granollers"':'')+'>'+l('reviews of our Granollers studio','opinions de l’estudi de Granollers')+'</a>';
 const team='<a href="/valentina.html?sede='+city+'#valentina">'+l('Meet Valentina','Coneix la Valentina')+'</a>';
 const pmu='<a href="/tratamientos/micropigmentacion-cejas-'+city+'.html">'+l('brow micropigmentation in ','micropigmentació de celles a ')+town+'</a>';
 const switchLink='<a href="'+there+'" data-cambio-sede="'+other+'" data-cambio-tratamiento="">'+eyebrow+l(' in ',' a ')+sede[other].name+'</a>';
 const crumbList=crumbs.map(([name,href],i)=>i===2?'<li aria-current="page">'+name+'</li>':
  '<li><a href="'+(i===0?'/index.html?sede='+city:href)+'">'+name+'</a></li>').join('');
 const body=`<main class="indexed-article" id="main"><section class="page-hero"><div class="container"><div>
<nav aria-label="${l('Breadcrumb','Fil d’Ariadna')}" class="crumbs"><ol>${crumbList}</ol></nav>
<span class="label">Nohuska Beauty Lab · ${bcn?'Eixample':'Vallès Oriental'}</span><h1>${eyebrow+l(' in ',' a ')}<em>${town}</em></h1>
<p class="lead">${intro}</p><div class="actions"><a class="btn btn--ink" href="#reservar">${l('Choose your finish','Tria l’acabat')}</a>
${book(-1,advice,'id="valoracion-gratuita" class="btn btn--line"')}</div></div>
<figure class="photo"><img alt="${alt}" width="1200" height="1600" fetchpriority="high" src="${photo}"/></figure></div></section>
<section class="section section--alt" id="reservar"><div class="container"><span class="label">${town} · ${l('About one hour','Una hora aprox.')}</span>
<h2>${l('Shape alone or <em>shape and colour?</em>','Forma o <em>forma i color?</em>')}</h2><div class="two-col">${cards}</div></div></section>
<section class="section"><div class="container content"><span class="label">${l('Real results','Resultats reals')} · Nohuska</span>
<h2>${l('Notice <em>the tips.</em>','Fixa’t en <em>les puntes.</em>')}</h2>
<p>${example}</p><p>${team}${l(' and read ',' i llegeix les ')}${review}.</p></div></section>
<section class="section section--alt"><div class="container content faq" id="faq"><h2>${l('Before you <em>book.</em>','Abans de <em>reservar.</em>')}</h2>
${details}<p>${l('Looking for fine strokes in areas without hair? Explore ','Vols dibuixar traços fins on no hi ha pèl? Consulta la ')}${pmu}.</p></div></section>
<section class="section"><div class="container content"><span class="label">${town} · ${l('By appointment only','Només amb cita prèvia')}</span>
<h2>${l('Your visit to ','La teva visita a ')}<em>${town}.</em></h2>
<p><a href="${locate}">${address}</a>. ${bcn?l('Take the FGC to Provença or the metro to Diagonal (L3 or L5).','Hi pots arribar amb FGC fins a Provença o amb metro fins a Diagonal (L3 o L5).'):l('Our studio is in the Vallès Oriental.','L’estudi és al Vallès Oriental.')}</p>
<p>${arrival} ${l('We confirm your date and time by WhatsApp.','Et confirmem el dia i l’hora per WhatsApp.')} ${switchLink}.</p>
<p>${languages}</p>
<div class="actions">${book(-1,l('Ask on WhatsApp','Consulta per WhatsApp'),'class="btn btn--ink"')}<a class="btn btn--line" data-studio-city="${city}" data-service="laminado-cejas" href="tel:+34624011715">${l('Call','Truca')} · 624 011 715</a></div></div></section></main>
`;
 return head+'<script type="application/ld+json">'+JSON.stringify(graph).replaceAll('<','\\u003c')+'</script><noscript><link rel="stylesheet" href="/assets/rediseno/css/sedes-sin-js.css"></noscript></head>\n'+
  '<body data-sede="'+city+'" data-cambio-defecto="'+there+'" data-cambio-anclas="'+change+'">\n'+top+body+foot;
}
module.exports={render,route};
