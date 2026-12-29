'use strict';
const fs=require('node:fs'),path=require('node:path');
const {tarifa}=require('./tarifas.cjs');
const base='https://nohuska.com';
const photo='/assets/rediseno/img/marina-antes-despues.jpg';
const prefixes={es:'/tratamientos/micropigmentacion-cejas-',en:'/en/microblading-nanoblading-',ca:'/ca/micropigmentacio-celles-'};
const general='micropigmentacion-cejas',advice='valoracion-cejas',correction='correccion',review='repaso-nohuska',annual='retoque-anual-cejas';
const first=['nanoblading','microblading','powder-brows','tecnica-mixta'];
const types={
 [general]:'micropigmentacion_cejas',[advice]:'valoracion_cejas',[correction]:'correccion_cejas',
 [review]:'repaso_cejas',[annual]:'retoque_anual_cejas',
 microblading:'microblading',nanoblading:'nanoblading','powder-brows':'powder_brows','tecnica-mixta':'tecnica_mixta'
};
function route(city,lang){
 if(!Object.hasOwn(prefixes,lang)||!['barcelona','granollers'].includes(city))throw Error('Unknown city/language');
 return prefixes[lang]+city+'.html';
}
function local(city,lang){
 const here=route(city,lang),bcn=city==='barcelona',town=bcn?'Barcelona':'Granollers';
 const address=bcn?'Carrer de Provença, 238':'Avinguda Sant Esteve, 40',postal=bcn?'08008':'08402';
 const l=(es,en,ca)=>lang==='en'?en:lang==='ca'?ca:es;
 const labels={
  [general]:l('micropigmentación de cejas','eyebrow micropigmentation','micropigmentació de celles'),
  [advice]:l('valoración gratuita','free consultation','valoració gratuïta'),
  microblading:l('microblading de cejas','eyebrow microblading','microblading de celles'),
  nanoblading:l('nanoblading hiperrealista de cejas','hyperrealistic nanoblading','nanoblading hiperrealista de celles'),
  'powder-brows':'Powder Brows',
  'tecnica-mixta':l('técnica mixta de cejas','combination brows','tècnica mixta de celles'),
  [correction]:l('corrección de cejas','eyebrow correction','correcció de celles'),
  [review]:l('repaso de cejas a las 6–8 semanas','my 6–8 week brow touch-up','repàs de celles al cap de 6–8 setmanes'),
  [annual]:l('retoque anual de cejas','my annual brow refresh','retoc anual de celles')
 };
 const number=code=>{
  if(code===advice) return 0;
  const raw=tarifa(city,code).price.match(/\d+/);
  if(!raw) throw Error('Missing local rate: '+city+'/'+code);
  return Number(raw[0]);
 };
 const money=n=>lang==='en'?'€'+n:n+' €';
 const price=code=>code===advice?l('Gratis','Free','Gratuïta'):(code===correction?l('desde ','from ','des de '):'')+money(number(code));
 const total=code=>money(number(code)+number(review));
 return {city,lang,here,bcn,town,address,postal,l,price,total,number,labels,first,general,advice,correction,review,annual};
}
function whatsapp(city,lang,code,intent='valuation'){
 if(!Object.hasOwn(types,code)||!['appointment','valuation','quote'].includes(intent)) throw Error('Unknown service / intent '+code+'/'+intent);
 const {town,bcn,l,price,address,labels}=local(city,lang);
 const available=l('¿Qué disponibilidad tenéis?','Could you please let me know your availability?','Quina disponibilitat teniu?');
 const intro=l('Hola, Nohuska Beauty Lab ','Hello Nohuska Beauty Lab ','Hola, Nohuska Beauty Lab ')+town+'. ';
 const cost=code===general?'':price(code);
 const title=labels[code];
 let request;
 if(code===advice||(code===general&&intent!=='appointment')){
  request=intro+l(
   bcn?'Me gustaría mejorar mis cejas y quisiera solicitar una valoración personalizada gratuita con Valentina para saber qué técnica se adapta mejor a mí. ¿Qué disponibilidad tenéis en '+address+'?':
    'Me gustaría mejorar mis cejas y quisiera solicitar una valoración personalizada gratuita con Valentina para saber qué técnica me favorecería más.',
   'I am interested in natural-looking eyebrow micropigmentation and would like to request a free personalised consultation with Valentina. '+available,
   'Voldria millorar l’aspecte de les celles i demanar una valoració personalitzada gratuïta amb la Valentina per saber quina tècnica m’afavoriria més. '+available);
 }else if(code===correction){
  request=l('Hola, Nohuska Beauty Lab. Tengo una micropigmentación anterior y me gustaría solicitar una valoración para saber si es posible mejorar o corregir el resultado en vuestra sede de '+town+'.\nCorrección de cejas '+cost+'.',
   'Hello Nohuska Beauty Lab. I’ve had my brows micropigmented before. Could I request a free assessment at your '+town+' studio to see if a correction is possible? Brow correction '+cost+'.',
   'Hola, Nohuska Beauty Lab. Ja porto micropigmentació a les celles. Voldria una valoració gratuïta per saber si es pot corregir o millorar el resultat a '+town+'. Correcció de celles '+cost+'.');
 }else if(intent==='appointment'||[review,annual].includes(code)){
  request=intro+l('Quisiera pedir cita para '+title+(cost?' por '+cost:'')+'. ',
   'I would like to book '+title+(cost?' for '+cost:'')+'. ',
   'Voldria demanar cita per a '+([review,annual].includes(code)?'un ':code==='tecnica-mixta'?'la ':'')+title+(cost?' de '+cost:'')+'. ')+available;
 }else if(code==='nanoblading'){
  request=intro+l('Me interesa el nanoblading hiperrealista de cejas de '+cost+'. Busco un resultado natural y me gustaría solicitar una valoración '+(bcn?'gratuita con Valentina':'personalizada gratuita')+'. ',
   'I am interested in hyperrealistic nanoblading for '+cost+' and would like to request a free consultation. I am looking for a natural-looking result. ',
   'M’interessa el nanoblading hiperrealista de celles de '+cost+'. Busco un resultat natural i voldria demanar una valoració gratuïta amb la Valentina. ')+available;
 }else{
  request=intro+l({
   microblading:'Me interesa el microblading de cejas de '+cost+' y quisiera solicitar una valoración personalizada gratuita. '+available,
   'powder-brows':'Me interesa Powder Brows de '+cost+' y me gustaría solicitar una valoración personalizada. '+available,
   'tecnica-mixta':'Me interesa la técnica mixta de cejas de '+cost+' y quisiera solicitar una valoración personalizada gratuita.'
  }[code],
  'I am interested in '+title+' for '+cost+' and would like to request a free personalised consultation. '+available,
  'Voldria informació sobre '+title+' per '+cost+' i demanar una valoració personalitzada gratuïta. '+available);
 }
 const ref='WEB-'+[code,city,...(lang==='es'?[]:[lang])].join('-').toUpperCase()+'-DIRECTO-O-DESCONOCIDO';
 return 'https://wa.me/34624011715?text='+encodeURIComponent(request+'\n\nReferencia: '+ref);
}
function book(ctx,code,intent,label,position,attrs=''){
 return '<a '+attrs+' data-service="'+code+'" data-brow-type="'+types[code]+'" data-contact-intent="'+intent+'" data-studio-city="'+ctx.city+
   '" data-cta-position="'+position+'" data-web-reference="" data-preserve-label="" data-fixed-consultation="" href="'+whatsapp(ctx.city,ctx.lang,code,intent)+'" target="_blank" rel="noopener noreferrer">'+label+'</a>';
}
module.exports={render,route,whatsapp};
function render(city,lang){
 if(lang==='es') throw Error('Spanish PMU pages retain their original templates');
 const ctx=local(city,lang);
 const data=require('./pmu_copy.cjs')(ctx,book);
 return assemble(ctx,data);
}
const ref=id=>({'@id':id});
const pictureAlt=t=>t('Marina’s brows before and after manual nanoblading at Nohuska','Celles de la Marina abans i després del nanoblading manual a Nohuska');
function schema(ctx,data){
 const {city,lang,town,address,postal,bcn,here,number}=ctx;
 const {headline,desc,services,faq,hub,t}=data;
 const url=base+here,web=ref(url+'#webpage'),pic=ref(url+'#foto'),crumb=ref(url+'#breadcrumbs'),catalogue=ref(url+'#catalogo');
 const provider=ref(base+(bcn?'/#barcelona':'/#business')),brand=ref(base+'/#organization'),person=ref(base+'/#valentina');
 const action=(code,intent)=>({'@type':'CommunicateAction',name:intent==='valuation'?t('Request a free consultation','Demana una valoració gratuïta'):t('Request an appointment on WhatsApp','Demana cita per WhatsApp'),target:whatsapp(city,lang,code,intent),recipient:provider});
 const treatments=services.map(([code,label,description])=>{
  const service=ref(url+'#servicio-'+code),target=url+'#'+code,rate=number(code).toFixed(2);
  const offer={'@type':'Offer','@id':url+'#oferta-'+code,name:label,url:target,priceCurrency:'EUR',seller:provider,itemOffered:service,
   ...(code===correction?{priceSpecification:{'@type':'PriceSpecification',minPrice:rate,priceCurrency:'EUR'}}:{price:rate})};
  const intents=first.includes(code)?['appointment','valuation']:[code===advice||code===correction?'valuation':'appointment'];
  return {...service,'@type':'Service',name:label+t(' in ',' a ')+town,serviceType:label,url:target,description,provider,
   areaServed:{'@type':'City',name:town},availableChannel:{'@type':'ServiceChannel',serviceLocation:provider,serviceUrl:target},
   ...(code==='nanoblading'?{image:pic}:{}),offers:offer,potentialAction:intents.map(intent=>action(code,intent))};
 });
 const crumbs=[[t('Home','Inici'),bcn?'/barcelona.html':'/'],[t('Brows','Celles'),hub],[headline,here]];
 return {'@context':'https://schema.org','@graph':[
  {...web,'@type':'WebPage',name:headline,description:desc,url,inLanguage:lang,breadcrumb:crumb,
    mainEntity:catalogue,about:provider,mentions:person,primaryImageOfPage:pic,potentialAction:[action(advice,'valuation'),action(general,'appointment')]},
  {...brand,'@type':'Organization',name:'Nohuska Beauty Lab',url:base+'/',founder:person,subOrganization:[ref(base+'/#business'),ref(base+'/#barcelona')]},
  {...person,'@type':'Person',name:'Valentina',url:base+'/valentina.html#valentina',worksFor:brand},
  {...provider,'@type':['BeautySalon','LocalBusiness'],name:'Nohuska Beauty Lab'+(bcn?' Barcelona':''),branchCode:bcn?'BCN':'GRA',
    parentOrganization:brand,employee:person,url:base+(bcn?'/barcelona.html':'/'),telephone:'+34624011715',
    address:{'@type':'PostalAddress',streetAddress:address,addressLocality:town,postalCode:postal,addressRegion:'Barcelona',addressCountry:'ES'}},
  {...catalogue,'@type':'OfferCatalog',name:headline+t(' · First sessions',' · Primeres sessions'),itemListElement:treatments.slice(0,first.length).map(x=>ref(x.offers['@id']))},
  ...treatments,
  {...pic,'@type':'ImageObject',contentUrl:base+photo,caption:pictureAlt(t),about:ref(url+'#servicio-nanoblading')},
  {...crumb,'@type':'BreadcrumbList',itemListElement:crumbs.map(([name,href],i)=>({'@type':'ListItem',name,position:i+1,item:base+href}))},
  {'@type':'FAQPage','@id':url+'#faq',isPartOf:web,inLanguage:lang,mainEntity:faq.map(([name,answer])=>({'@type':'Question',inLanguage:lang,name,acceptedAnswer:{'@type':'Answer',inLanguage:lang,text:answer.replace(/<[^>]+>/g,'')}}))}
 ]};
}
// Only reuse the translated navigation, cookie notice and visual assets.
// The PMU metadata, offers, WhatsApp messages and page body are independent.
function shell(ctx,data,there){
 const {city,lang,here}=ctx;
 const source=require('./lash_languages.cjs').route(city,lang);
 // Historical PMU export: the live navigation now belongs to a later build stage.
 const original=require('node:child_process').execFileSync('git',['show','025db3813647c874e12bb5642cc4022dae12ab10:'+source.replace(/^\//,'')],
   {cwd:path.join(__dirname,'..'),encoding:'utf8'}).replace(/\r/g,'');
 const head=original.split('<script type="application/ld+json"')[0]
  .replaceAll(original.match(/<title>(.+?)<\/title>/)[1],data.title)
  .replaceAll(original.match(/<meta content="(.+?)" name="description"/)[1],data.desc)
  .replaceAll(base+source,base+here)
  .replaceAll(base+'/assets/rediseno/img/extensiones-pestanas-volumen.jpg',base+photo)
  .replace(/<link [^>]+hreflang="[^"]+"[^>]*>/g,'');
 function adapt(h){
  return h.replace(/<a [^>]*data-cambio-tratamiento=""[^>]*>/g,t=>t.replace(/href="[^"]+"/,'href="'+there+'"'))
   .replace(/<a [^>]*href="tel:[^>]*>/g,t=>t.replace(/ data-(?:service|studio-city)="[^"]+"/g,'').slice(0,-1)+' data-service="'+general+'" data-studio-city="'+city+'">')
   .replace(/<a [^>]*href="https:\/\/wa\.me[^"]+"[^>]*>/g,t=>{
     const intent=t.includes('data-contact-intent="valuation"')?'valuation':'appointment';
     const code=intent==='valuation'?advice:general;
     return t.replace(/href="[^"]+"/,'href="'+whatsapp(city,lang,code,intent)+'"')
      .replace(/ data-extension-type="[^"]+"/g,'')
      .replace(/data-service="[^"]+"/,'data-service="'+code+'" data-brow-type="'+types[code]+'"');
   });
 }
 return {head,top:adapt(original.slice(original.indexOf('<a class="skip"'),original.indexOf('<main'))),foot:adapt(original.slice(original.indexOf('<footer')))};
}
function assemble(ctx,data){
 const {city,lang,town,bcn,price,total}=ctx;
 const {t,link,hub,headline,intro,rates,services,example,studio,visit,cause,faq}=data;
 const other=bcn?'granollers':'barcelona',there=route(other,lang);
 const {head,top,foot}=shell(ctx,data,there);
 const anchors=[...first,advice,correction,annual,review,'reservar','precios','valoracion','faq','resultado-nanoblading','valoracion-gratuita','resultados'];
 const change=new URLSearchParams(anchors.map(k=>[k,there+'#'+k])).toString().replaceAll('&','&amp;');
 const languages=['es','ca','en'].map(code=>'<a lang="'+code+'" hreflang="'+code+'" href="'+route(city,code)+'"'+(lang===code?' aria-current="page"':'')+'>'+({es:'Español',en:'English',ca:'Català'})[code]+'</a>').join(' · ');
 const changeCity='<a href="'+there+'" data-cambio-sede="'+other+'" data-cambio-tratamiento="">'+t('See prices in ','Consulta els preus a ')+(bcn?'Granollers':'Barcelona')+'</a>';
 const btn=(code,intent,label,pos,attrs='',style='ink')=>book(ctx,code,intent,label,pos,attrs+' class="btn btn--'+style+'"');
 const info=t('Free consultation','Valoració gratuïta');
 const appointment=t('Book on WhatsApp','Reserva per WhatsApp');
 const cards=services.slice(0,first.length).map(([code,label,description])=>
  '<div class="panel" id="'+code+'"><h3>'+label+' · '+price(code)+'</h3><p>'+description+'</p><p>'+
  t('First session plus one touch-up: ','Primera sessió amb un repàs: ')+total(code)+'.</p><div class="actions booking-actions">'+
  btn(code,'appointment',t('Book','Reserva'),'reserva-'+code,'aria-label="'+appointment+' · '+label+' · '+price(code)+'"')+
  btn(code,'valuation',info,'consulta-'+code,'aria-label="'+info+' · '+label+'"','line')+'</div></div>').join('\n');
 const extras=services.slice(first.length,-1).map(([code,label,description])=>{
  const intent=code===correction?'valuation':'appointment';
  return '<h3 id="'+code+'">'+label+' · '+price(code)+'</h3><p>'+description+' '+
   book(ctx,code,intent,intent==='valuation'?info:appointment,'seguimiento-'+code,'aria-label="'+label+' · '+price(code)+' · '+(intent==='valuation'?info:appointment)+'"')+'.</p>';
 }).join('\n');
 const details=faq.map(([q,a])=>'<details lang="'+lang+'"><summary>'+q+'</summary><p>'+a+'</p></details>').join('\n');
 const body=`<main class="indexed-article" id="main"><section class="page-hero"><div class="container"><div>
<nav aria-label="${t('Breadcrumb','Fil d’Ariadna')}" class="crumbs"><ol><li><a href="${bcn?'/barcelona.html':'/index.html?sede=granollers'}">${t('Home','Inici')}</a></li><li>${link(hub,t('Brows','Celles'))}</li><li aria-current="page">${t('Eyebrow micropigmentation','Micropigmentació de celles')}</li></ol></nav>
<span class="label">Nohuska Beauty Lab · ${bcn?'Eixample':'Vallès Oriental'}</span>
<h1>${headline.replace(town,'<em>'+town+'</em>')}</h1>
<p class="lead">${intro} ${rates}<br/>${languages}</p>
<div class="actions booking-actions" id="reservar">${btn(advice,'valuation',info,'hero-valoracion','id="valoracion"')}
${btn(general,'appointment',appointment,'hero-reserva','','line')}</div></div>
<figure class="photo"><img alt="${pictureAlt(t)}" width="1536" height="1024" fetchpriority="high" src="${photo}"/></figure></div></section>
<section class="section section--alt" id="precios"><div class="container"><span class="label">${town} · ${t('First session','Primera sessió')}</span>
<h2>${t('Individual strokes or <em>soft shading?</em>','Pèl a pèl o <em>ombra suau?</em>')}</h2>
<p class="quick-answer">${t('Below each first-session price, you’ll find the total if you have one touch-up. The touch-up is billed separately at 6–8 weeks: ','Sota el preu de cada primera sessió trobaràs el total si fas un repàs. El repàs es cobra a part al cap de 6–8 setmanes: ')}${price(review)}.</p>
<div class="two-col">${cards}</div></div></section>
<section class="section" id="resultados"><div class="container content" id="resultado-nanoblading"><span class="label">${t('Real results','Resultats reals')} · Nohuska</span>
<h2>${t('Marina’s <em>nanoblading.</em>','El nanoblading <em>de la Marina.</em>')}</h2><p>${example}</p>
${extras}</div></section>
<section class="section section--alt"><div class="container content faq" id="faq"><h2>${t('Before you <em>book.</em>','Abans de <em>reservar.</em>')}</h2>
${details}</div></section>
<section class="section" id="valoracion-gratuita"><div class="container content" id="valoracion-cejas"><span class="label">${town} · ${t('By appointment only','Només amb cita prèvia')}</span>
<h2>${t('Your consultation in ','La teva valoració a ')}<em>${town}.</em></h2>
<p>${services.at(-1)[2]}</p><p>${studio}. ${visit} ${changeCity}.</p><p>${cause}</p>
<div class="actions booking-actions">${btn(advice,'valuation',info,'cierre-consulta')}<a class="btn btn--line" data-studio-city="${city}" data-service="${general}" href="tel:+34624011715">${t('Call','Truca')} · 624 011 715</a></div></div></section></main>
`;
 return head+'<script type="application/ld+json">'+JSON.stringify(schema(ctx,data)).replaceAll('<','\\u003c')+'</script><noscript><link rel="stylesheet" href="/assets/rediseno/css/sedes-sin-js.css"></noscript></head>\n'+
  '<body data-sede="'+city+'" data-cambio-defecto="'+there+'" data-cambio-anclas="'+change+'">\n'+top+body+foot;
}
