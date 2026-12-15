'use strict';
const cleanup=require('./pmu_offer_cleanup.cjs');
const base='https://nohuska.com/', file='tratamientos/micropigmentacion-cejas-granollers.html';
const page=base+file, ref=id=>({'@id':id}), business=ref(base+'#business'), artist=ref(base+'#valentina');
const hub='tratamientos/cejas-granollers.html', bcn='tratamientos/micropigmentacion-cejas-barcelona.html';
const pages=new Set([file,hub,bcn,'index.html','resultados.html','valentina.html','navidad-2026.html',
 ...['cejas-valles-oriental','micropigmentacion-granollers','micropigmentacion-valles-oriental','micropigmentacion-barcelona',
 'guia-tratamientos-nohuska','powder-brows-granollers','nohuska-men-granollers'].map(f=>'tratamientos/'+f+'.html')]);
const cards={
 [file]:['Microblading en Granollers | Nanoblading manual · Nohuska','Micropigmentación de cejas en Granollers. Microblading 257 € o nanoblading manual 277 €. Repaso aparte: 50 €. Resultados reales y valoración gratuita.'],
 [bcn]:['Nanoblading y microblading cerca de Barcelona | Nohuska','¿Vienes de Barcelona? Nanoblading manual 277 € o microblading 257 € en Granollers. Repaso aparte: 50 €. Valoración gratuita por fotos antes de viajar.']
};
const options=[
 ['microblading','Microblading manual','257 €','microblading','cita-microblading'],
 ['nanoblading','Nanoblading manual','277 €','nanoblading','nanoblading'],
 ['powder-brows','Powder Brows','287 €','powder_brows','cita-powder-brows'],
 ['tecnica-mixta','Técnica mixta','327 €','tecnica_mixta','cita-tecnica-mixta'],
 ['correccion','Corrección de trabajos antiguos','Desde 350 €','correccion_cejas','correcciones'],
 ['repaso-nohuska','Repaso de cejas a las 6-8 semanas','50 €','repaso_cejas','repaso-nohuska'],
 ['retoque-anual-cejas','Retoque anual de cejas','177 €','retoque_anual_cejas','retoque-anual-cejas'],
 ['valoracion-cejas','Valoración gratuita de cejas','','valoracion_cejas','valoracion-gratuita'],
 ['micropigmentacion','Micropigmentación de cejas','Desde 257 €','micropigmentacion_cejas','reservar']
].map(([key,name,price,type,anchor])=>({key,name,price,type,anchor}));
const [micro,nano,powder,mixed,correction,follow,annual,advice,general]=options;
function message(p,valuation=false){
 const subject=p.name+(p.price?' ('+p.price+')':'');
 const request=p===advice?'Me gustaría pedir una valoración gratuita de cejas':
  ((valuation||p.key===correction.key||p===general?'Quisiera una valoración gratuita para ':'Me gustaría pedir cita para ')+subject);
 return 'Hola, Nohuska. '+request+' en Granollers. ¿Qué disponibilidad tenéis?';
}
const wa=(p,fallback=false)=>'https://wa.me/34624011715?text='+encodeURIComponent(message(p)+(fallback?'\n\nReferencia: WEB-'+p.key.toUpperCase()+'-GRANOLLERS-DIRECTO-O-DESCONOCIDO':''));
const fixed=(p,label,alt=false)=>'<a href="'+wa(p,alt)+'" data-fixed-consultation="" data-service="'+p.key+'" data-brow-type="'+p.type+
 '" data-contact-intent="'+(p===advice?'valuation':p===correction?'quote':'appointment')+'" data-cta-position="'+(alt?'alternativa':'faq')+'-'+p.key+'">'+label+'</a>';
const route=(label,anchor)=>'<a href="/'+file+(anchor?'#'+anchor:'')+'" style="color:inherit;text-decoration:inherit">'+label+'</a>';
function choice(h){
 const markers=[];
 h=h.replace(/<span class="legacy-anchor" data-consultation-value="[^"]+" id="[^"]+"><\/span>/g,s=>{if(s.includes('id="resultado-nanoblading"'))return s;markers.push(s);return ''});
 for(const p of [micro,powder,mixed,correction,annual]){
   markers.push('<span class="legacy-anchor" data-consultation-value="opcion-'+p.key+'" id="'+p.anchor+'"></span>');
 }
 h=h.replace('<div class="consultation-choice">','<div class="consultation-choice" id="reservar">'+markers.join(''))
   .replace('</select>','<option id="opcion-retoque-anual-cejas" value="micropigmentacion-cejas">Retoque anual de cejas · 177 €</option></select>')
   .replace(/<noscript><p>Indica la técnica en WhatsApp;[^<]*<\/p><\/noscript>/,
     '<noscript><p>Elige tu consulta por WhatsApp:</p><ul>'+options.slice(0,8).map(p=>'<li>'+fixed(p,p.name+(p.price?' · '+p.price:''),true)+'</li>').join('')+'</ul></noscript>');
 return h.replace(/<option\b[^>]*\sid="opcion-([^"]+)"[^>]*>/g,(tag,k)=>{
   const p=options.find(t=>t.key===k)||(['retoque-antiguo','trabajo-otro-centro'].includes(k)?correction:null);
   if(!p)throw Error('Revisar opción de cejas: '+k);
   const item=p===correction&&k!==p.key?{...p,name:k==='retoque-antiguo'?'Corrección de cejas antiguas':'Corrección de un trabajo de otro centro'}:p;
   return tag.replace(/ data-valuation-message="[^"]*"/,'').slice(0,-1)+' data-reference-service="'+(p===general?'micropigmentacion-cejas':p.key)+
    '" data-booking-message="'+message(item)+'" data-valuation-message="'+message(item,true)+'">';
 });
}
function treatment(h){
 const answers={
  '¿Incluye repaso?':['¿Incluye repaso?',
    'No. El '+fixed(follow,'repaso a las 6-8 semanas cuesta 50 €')+' aparte. El '+fixed(annual,'retoque anual cuesta 177 €')+'. Si tu microblading se ha vuelto gris o rojizo, Valentina revisa la piel, la saturación y el diseño antes de proponer una '+fixed(correction,'corrección desde 350 €')+'. No siempre se puede cubrir el pigmento anterior.'],
  '¿Cuánto dura la sesión?':['¿Microblading o nanoblading si tengo huecos?',
    'Si te falta la cola de la ceja o quieres dejar de dibujarla a diario, Valentina estudia el pelo que conservas y su dirección. El microblading define la forma. El nanoblading de Nohuska recrea trazos ultrafinos a mano, sin dermógrafo. La primera sesión de nanoblading dura unas 2 horas.'],
  '¿Cómo evoluciona al curar?':['¿Y si me quedan demasiado oscuras?',
    'Antes de empezar, revisas el dibujo, el grosor y el tono con Valentina. El color recién aplicado puede verse más intenso y se suaviza al cicatrizar. Mira los '+route('casos de Marina y Marisa','resultado-nanoblading')+' como referencia, no como una predicción de tu resultado.'],
  '¿Cuánto cuesta la micropigmentación de cejas?':['¿Cuánto cuesta la micropigmentación de cejas en Granollers?',
    'En Nohuska Beauty Lab, la primera sesión de '+fixed(micro,'microblading manual cuesta 257 €')+' y la de '+fixed(nano,'nanoblading manual hiperrealista, 277 €')+'. Repaso no incluido: 50 € a las 6-8 semanas. Para un efecto difuminado, '+fixed(powder,'Powder Brows, 287 €')+'; para combinar trazos y sombra, '+fixed(mixed,'técnica mixta, 327 €')+'. Si dudas, '+fixed(advice,'pide tu valoración gratuita')+'.']
 };
 return choice(h)
  .replace(/<p class="lead">Microblading y nanoblading pelo a pelo,[^<]+<\/p>/,
    '<p class="lead">Microblading pelo a pelo, 257 €. Nanoblading manual hiperrealista, 277 € · unas 2 horas. Valentina diseña tus cejas contigo. Valoración gratuita. Repaso aparte a las 6-8 semanas: 50 €.</p>')
  .replace('<section class="section section--alt" id="resultado">','$&<span class="legacy-anchor" id="resultados"></span>')
  .replace('<div class="faq narrow">','<div class="faq narrow" id="precios">')
  .replace('<section class="cta">','<section class="cta" id="valoracion-gratuita">')
  .replace(/<details><summary>([^<]+)<\/summary><p>(.*?)<\/p><\/details>/g,(all,q)=>{
    if(!answers[q])return all;
    const [title,answer]=answers[q];return '<details><summary>'+title+'</summary><p>'+answer+'</p></details>';
  })
  .replace('Tienes huecos o cejas poco pobladas.','Tienes huecos o cejas muy finas y poco pobladas.')
  .replace('Buscas un efecto pelo a pelo muy natural.','Quieres definir la forma sin efecto bloque.')
  .replace('Tienes pigmento antiguo: primero valoramos corregirlo.','Tienes pigmento antiguo: '+route('valora primero la corrección','correcciones')+'.')
  .replace(/(<a [^>]+data-contact-intent="valuation"[^>]+href=")[^"]+(")/g,(_,a,b)=>a+wa(advice)+b);
}
function copy(f,h){
 if(f===file)return treatment(h);
 if(['index.html','resultados.html',hub].includes(f)){
   h=h.replace(/<figcaption><strong>Nanoblading<\/strong><span>Cejas · Nanoblading<\/span>/g,
    '<figcaption><strong>'+route('Nanoblading','resultado-nanoblading')+'</strong><span>Cejas · Nanoblading</span>');
 }
 if(f===hub){
   for(const [label,p] of [['Microblading',micro],['Powder Brows',powder],['Técnica mixta',mixed],
     ['Corrección de trabajos antiguos',correction],['Repaso a las 6-8 semanas',follow],['Retoque anual',annual]]){
     h=h.replace('<span class="name">'+label+'</span>','<span class="name">'+route(label,p.anchor)+'</span>');
   }
 }
 if(f==='valentina.html')h=h.replace('<span>Nanoblading y arquitectura de cejas.</span>',
   '<span>'+route('Nanoblading hiperrealista','resultado-nanoblading')+' y '+route('microblading manual','microblading')+'.</span>');
 if(f===bcn){
   let count=0;
   h=h.replace(/<details><summary>¿Cuánto cuesta el nanoblading\?<\/summary><p>.*?<\/p><\/details>/g,()=>++count===1?
    '<details><summary>¿Cuánto cuesta el nanoblading?</summary><p>En Granollers, el '+route('nanoblading manual de Nohuska','nanoblading')+' cuesta 277 € y dura unas 2 horas. El '+route('microblading','cita-microblading')+' cuesta 257 €. En ambos casos el repaso es aparte: 50 € a las 6-8 semanas.</p></details>':
    '<details><summary>¿Cómo sé si el pelo a pelo quedará discreto?</summary><p>Mira los '+route('resultados de Marina y Marisa','resultado-nanoblading')+'. Si te preocupa el grosor o tienes la piel grasa o madura, '+route('pide una valoración gratuita','valoracion-gratuita')+' antes de viajar. En el estudio revisas el diseño con Valentina antes de decidir.</p></details>')
    .replace('Depende del color, la forma y el estado del trabajo previo. Lo valoramos con fotos actuales y en persona antes de confirmar nada.',
     'Si queda pigmento gris, rojizo o azulado, valoramos el color, la saturación y el diseño. No todos los trabajos se pueden cubrir. '+route('Correcciones desde 350 €','correcciones')+', tras valoración.');
 }
 if(f.endsWith('/micropigmentacion-granollers.html'))h=h.replace('Microblading: 257 €. Nanoblading manual: 277 €, sin repaso.',
   route('Microblading: 257 €','cita-microblading')+'. '+route('Nanoblading manual: 277 €','nanoblading')+'. Repaso aparte: 50 € a las 6-8 semanas.');
 if(f.endsWith('/cejas-valles-oriental.html'))h=h.replace('Requiere valorar piel, pelo y trabajos anteriores.',
   'Antes de desplazarte a Granollers, '+route('pide una valoración gratuita','valoracion-gratuita')+' de tu piel, el pelo y los trabajos anteriores.');
 if(f.endsWith('/powder-brows-granollers.html'))h=h.replace('A diferencia del microblading y el nanoblading,',
   'A diferencia del microblading y el '+route('nanoblading','nanoblading')+',');
 return h;
}
const mark=key=>ref(page+'#'+key), plain=s=>s.replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').trim();
const photoDir=base+'assets/rediseno/img/';
const photos=['marina-antes-despues.jpg','marina-rostro-antes-v3.jpg','marina-rostro-despues-v3.jpg','resultado-rostro-antes-despues.jpg',
 'educacion-microblading.jpg','educacion-powder-brows.jpg','educacion-tecnica-mixta.jpg'];
const credit={...business,'@type':'Organization',name:'Nohuska Beauty Lab'};
const videos=[['marina','Marina','PT40.703S'],['marisa','Marisa','PT50.533S'],['regina','Regina','PT39.611S']].map(([key,name,duration])=>({
 '@type':'VideoObject',...mark('historia-'+key),name:'Nanoblading en Nohuska: la reacción de '+name,
 description:name+' se mira tras su sesión de nanoblading de cejas en Nohuska Beauty Lab, Granollers.',
 contentUrl:base+'assets/rediseno/video/historia-'+key+'.mp4',thumbnailUrl:photoDir+'historia-'+key+'-poster.jpg',
 uploadDate:'2026-12-08T20:02:25+01:00',duration,width:540,height:960,publisher:business,
 about:mark('nanoblading'),isPartOf:mark('webpage')
}));
const channel=p=>({'@type':'ServiceChannel',serviceUrl:page+'#'+p.anchor,serviceLocation:business});
const action=p=>({'@type':'CommunicateAction',name:p===correction||p===advice?'Pedir valoración: '+p.name:'Solicitar cita: '+p.name,target:wa(p),recipient:business});
function faqSync(node,html){
 node.mainEntity=[...html.matchAll(/<details><summary>([^<]+)<\/summary><p>(.*?)<\/p><\/details>/g)]
  .map(([,q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:plain(a)}}));
}
function graph(f,g,w,html){
 const by=k=>g.find(s=>s['@id']===page+'#'+k);
 if(f===file){
   for(const p of [micro,nano,powder,mixed,correction]){
     const service=by(p.key);
     if(!service)continue; // El catálogo y la ficha usan bloques JSON-LD separados.
     service.availableChannel=channel(p);
     service.potentialAction=action(p);
     if(p===micro||p===nano){
       const signature=p===nano;
       service.alternateName={'@language':'ca','@value':signature?'Nanoblading manual de celles hiperrealistes':'Microblading de celles pèl a pèl'};
       service.description=(signature?'Nanoblading manual de Valentina: trazos ultrafinos pelo a pelo, sin dermógrafo. Primera sesión: 277 €, unas 2 horas.':'Microblading manual con diseño personalizado de Valentina en Granollers. Primera sesión: 257 €.')+' Repaso no incluido: 50 € a las 6-8 semanas.';
       service.offers.description=service.description;
       service.offers.name=p.name;
       service.isRelatedTo=mark(signature?'microblading':'nanoblading');
     }
     if([micro,powder,mixed].includes(p)){
       const photo=photoDir+'educacion-'+p.key+'.jpg';
       service.subjectOf={'@type':'ImageObject',...ref(photo),contentUrl:photo,url:service.url,
         caption:p.name+' de cejas en Nohuska Beauty Lab',about:mark(p.key),creator:credit,creditText:credit.name};
     }
   }
 }
 if(!w)return;
 const relate=(keys,links)=>{
   w.mentions=w.mentions||[];
   for(const k of keys)if(!w.mentions.some(m=>m['@id']===page+'#'+k))w.mentions.push(mark(k));
   w.relatedLink=[...new Set([].concat(w.relatedLink||[],links.map(k=>page+'#'+k)))];
 };
 if(f===file){
   const service=by('service');
   service.availableChannel=channel(general);
   service.potentialAction=action(advice);
   service.description='Valentina realiza micropigmentación de cejas en Granollers desde 257 €. El diseño se aprueba antes de empezar. Valoración gratuita; repaso no incluido.';
   const studio={'@type':['BeautySalon','LocalBusiness'],...business,name:credit.name,url:base,telephone:'+34624011715',
    image:base+'assets/espacio-nohuska-beauty-lab.webp',priceRange:'€€',founder:artist,
    address:{'@type':'PostalAddress',streetAddress:'Avinguda Sant Esteve, 40',postalCode:'08402',addressLocality:'Granollers',addressRegion:'Barcelona',addressCountry:'ES'}};
   g.push(studio,{'@type':'Person',...artist,name:'Valentina',worksFor:business,url:base+'valentina.html#valentina',
    knowsAbout:[mark('nanoblading'),mark('microblading'),mark('service')]});
   w.author=artist;
   w.video=videos;
   Object.assign(w.primaryImageOfPage,{caption:'Marina antes y después del nanoblading manual',about:mark('nanoblading'),creator:credit,creditText:credit.name});
   const repaso=by('nanoblading').offers.addOn;
   repaso.itemOffered=mark('repaso-nohuska');
   g.push({'@type':'Service',...mark('repaso-nohuska'),name:follow.name,url:repaso.url,provider:business,
    availableChannel:channel(follow),potentialAction:action(follow)});
   for(const p of [annual,advice]){
     g.push({'@type':'Service',...ref(base+hub+'#tarifa-'+p.key),name:p.name,provider:business,
      url:page+'#'+p.anchor,availableChannel:channel(p),potentialAction:action(p),offers:ref(base+hub+'#tarifa-'+p.key+'-oferta')});
   }
   relate(['repaso-nohuska'],['reservar','precios','resultados','valoracion-gratuita','correcciones','retoque-anual-cejas']);
   w.relatedLink.push(base+'valentina.html#valentina',base+'#opiniones');
 }
 if(f===bcn){
   const service=g.find(s=>s['@type']==='Service');
   for(const offer of service.offers){
     const key=offer.itemOffered['@id'].split('#')[1];
     offer['@id']=page+'#'+key+'-oferta';
     offer.seller=business;
     offer.description=(key==='nanoblading'?'Nanoblading manual, unas 2 horas. ':'Microblading manual. ')+'Cita en Granollers. Repaso aparte a las 6-8 semanas: 50 €.';
   }
   relate(['nanoblading','microblading','correccion'],['nanoblading','cita-microblading','valoracion-gratuita','resultado-nanoblading']);
 }
 if([file,bcn,'tratamientos/micropigmentacion-granollers.html'].includes(f))faqSync(g.find(n=>n['@type']==='FAQPage'),html);
 if(f==='valentina.html'){
   w.mainEntity.knowsAbout.push('Nanoblading manual hiperrealista','Microblading pelo a pelo');
   relate(['nanoblading','microblading'],['resultado-nanoblading','microblading']);
 }
 if(f==='index.html'||f==='resultados.html')relate(['nanoblading'],['resultado-nanoblading']);
 if(f===hub||f.endsWith('/cejas-valles-oriental.html')||f.endsWith('/micropigmentacion-granollers.html')){
   relate(['nanoblading','microblading','correccion'],['cita-microblading','nanoblading','valoracion-gratuita']);
 }
}
function format(f,h){
 if(!pages.has(f))return h;
 h=cleanup.copy(f,h).replace(/<main\b[^]*?<\/main>/,m=>copy(f,m));
 if([file,bcn,hub,'tratamientos/cejas-valles-oriental.html','tratamientos/powder-brows-granollers.html','tratamientos/nohuska-men-granollers.html'].includes(f))
   h=h.replace(/nohuska-conversiones\.js\?v=[\w-]+/g,'nohuska-conversiones.js?v=20261215-cejas');
 if(f===file)h=h.replace('</head>','<noscript><style>#reservar label,#reservar select{display:none}</style></noscript></head>');
 return h.replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g,(tag,open,raw,close)=>{
   const data=JSON.parse(raw),g=data['@graph']||[data],before=JSON.stringify(data);
   const w=g.find(n=>['WebPage','CollectionPage','AboutPage'].includes(n['@type']));
   cleanup.enrich(base+f,g,w);
   graph(f,g,w,h);
   if(JSON.stringify(data)===before)return tag;
   return open+(open.includes('catalogue-services')?'\n'+JSON.stringify(data,null,2)+'\n':JSON.stringify(data))+close;
 });
}
function sitemap(xml){
 const start=xml.indexOf('<url><loc>'+page+'</loc>'),end=xml.indexOf('</url>',start);
 if(start<0||end<0)throw Error('Falta la URL de cejas');
 const images=photos.map(p=>photoDir+p).filter(u=>!xml.slice(start,end).includes(u));
 return xml.slice(0,end)+images.map(u=>'<image:image><image:loc>'+u+'</image:loc></image:image>').join('')+xml.slice(end);
}
function text(s){
 const urls=options.slice(0,8).map(p=>'['+p.name+']('+page+'#'+p.anchor+')');
 return cleanup.text(s).replace('Valoración gratuita y cita directa con Nohuska desde la ficha.',
   'Valentina realiza el nanoblading a mano, sin dermógrafo. Repaso aparte a las 6-8 semanas: 50 €. Citas en Granollers.\n- [Reserva oficial de cejas]('+page+'#reservar): '+urls.join(' · ')+'.');
}
module.exports={format,sitemap,cards,text,pages};
