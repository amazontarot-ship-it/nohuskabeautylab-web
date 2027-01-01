'use strict';
// Selective, deterministic overlay after Signature Freckles. Do not edit the price tables.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const pages=[
 "tratamientos/limpieza-facial-coreana-granollers.html",
 "tratamientos/micropigmentacion-labios-granollers.html",
 "tratamientos/camuflaje-ojeras-granollers.html",
 "tratamientos/micropigmentacion-blush-granollers.html",
 "tratamientos/micropigmentacion-granollers.html"
];
const site='https://nohuska.com/',day='2027-01-01';
const lips=site+pages[1], salon={'@id':site+'#business'};
const link=(anchor,name)=>'<a href="'+anchor+'" style="color:inherit;text-decoration:inherit">'+name+'</a>';
const plain=s=>s.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim().replace(/ ([.,:;?])/g,'$1').replace(/\( /g,'(').replace(/ \)/g,')');
const copy=[
 {desc:'Higiene facial coreana en Granollers · 50 € y unos 60 min. Cosmética vegana, masaje facial, cervical y capilar. Extracciones según tu piel. Cita por WhatsApp.',
 faq:{
  1:'En nuestro {0} la limpieza de cutis se combina con exfoliación, mascarilla, hidratación y tres masajes. Si buscas una higiene facial profunda por puntos negros, valoramos si conviene hacer extracciones. Para retirar el vello fino puedes añadir {1} por 15 €, solo como complemento. El ritual completo, {2}, cuesta 65 €.',
  5:'La higiene facial es un cuidado cosmético, no un tratamiento del acné. Si tienes lesiones activas, inflamación persistente o estás en tratamiento, consulta con dermatología antes de reservar.',
  6:'La limpieza y la hidratación pueden dar un aspecto más luminoso y uniforme. No cierran los poros de forma permanente. Si notas tirantez, adaptamos la exfoliación y los productos a tu piel.',
  13:'Sí, pero deja margen, especialmente si es tu primera vez o tienes la piel sensible. Si te preocupa el vello fino, podemos valorar el Silk Skin Ritual. El dermaplaning lo retira de la superficie y no hace que crezca más grueso.',
  22:'Para retirar vello fino durante la limpieza, elige {0} (65 €). Si te preocupa la textura o el aspecto de ciertas marcas, valoramos {1} (85 €). Es microneedling, una sesión distinta con microagujas. Puede irritar y no borra cicatrices.',
  23:'El {0} reúne tres sesiones (225 €) o cinco (350 €). Los programas añaden K-Beauty con dermaplaning: {1} incluye una sesión de Dermapen facial (135 €, tres meses) y {2}, tres sesiones y una rutina coreana (297 €, seis meses).'
 }},
 {title:'Micropigmentación de labios en Granollers desde 285 € | Nohuska',
 desc:'Lip Blush, Candy Lips y Powder Lips en Granollers: 285 € la primera sesión. Labios 3D 325 €, Dark Lips desde 350 €. Repaso aparte. Valoración por WhatsApp.',
 faq:{
  0:'Para realzar el tono sin perder transparencia, {0} deja un velo de color. {1} busca un efecto más vivo y jugoso. {2} difumina el color como una acuarela. La primera sesión cuesta 285 € con cualquiera de estos acabados. El repaso va aparte.',
  3:'Partimos de tu tono natural y del acabado que prefieres. Puedes ver {0} recién hecho, no cicatrizado, y consultar las opiniones del estudio ({1}, a 1 de enero de 2027).',
  5:'Sí, tras una valoración. Es natural que el labio superior sea más oscuro. Si buscas más uniformidad, estudiamos el color de partida antes de valorar {0}, la neutralización de labios oscuros (desde 350 €). Puede necesitar varias sesiones; cada adicional cuesta 150 €. Si el cambio es reciente o hay lesiones, consulta primero con un profesional sanitario.',
  8:'No. El repaso a las 6–8 semanas cuesta 60 € y no está incluido. El retoque anual de labios (175 €) es para renovar el color de un trabajo previo, no para una primera sesión.',
  11:'Si notas los labios secos, {0} (55 €) combina limpieza, exfoliación suave y sérum con nanopunción superficial. No es un relleno. Lip Blush aporta color semipermanente. Si tienes grietas o irritación persistente, consulta primero con un profesional sanitario. Para elegir el cuidado, pide una {1}.',
  12:'Hydra Lips Color (65 €) añade un matiz suave a la hidratación, sin aumentar el volumen. Si quieres definir el contorno con un efecto más duradero, podemos valorar la micropigmentación.',
  14:'La primera sesión de Lip Blush, Candy Lips o Powder Lips en Nohuska Granollers cuesta 285 €. Labios 3D cuesta 325 € y Dark Lips se valora desde 350 €. El repaso cuesta 60 € aparte. {0} por WhatsApp.'
 }},
 {title:'Micropigmentación de ojeras en Granollers | Nohuska',
 desc:'Camuflaje de ojeras en Granollers desde 297 €. Valoración gratuita del color y la piel antes de decidir. No corrige bolsas ni hundimientos. Cita por WhatsApp.',
 faq:{
  0:'No. Si usas corrector a diario y el contraste se debe al color de la piel, podemos valorar un camuflaje sutil. Estudiamos el tono, el subtono y la zona sobre piel sana antes de proponer un diseño.',
  1:'No. El pigmento busca suavizar una diferencia de color. No rellena el surco ni elimina la causa. El tono puede cambiar con el tiempo.',
  2:'Depende del punto de partida y de cómo evolucione el pigmento. En la primera valoración te explicamos los límites y cuándo es preferible no pigmentar.',
  3:'En Nohuska, desde 297 €. El presupuesto se confirma antes de reservar. Puedes '+link('#valoracion-gratuita','pedir una valoración gratuita por WhatsApp')+'.',
  4:'El color por sí solo no basta para decidir. Una ojera marrón puede tener un componente pigmentario; en una azulada pueden influir los vasos. La micropigmentación no corrige problemas vasculares, bolsas ni sombras por hundimiento. Ante cambios recientes o lesiones, consulta primero con un profesional sanitario.',
  5:'Sí. El contorno de ojos es una zona delicada. Hacemos una prueba de alergia antes de pigmentar, pero no descarta todas las reacciones. Pregunta por la formación profesional, la higiene y los riesgos de infección o cambios de color antes de decidir.'
 }},
 {title:'Micropigmentación de rubor en Granollers | Nohuska',
 desc:'Blush en Granollers desde 297 €. Micropigmentación de mejillas con diseño previo y tono personalizado. Pide una valoración gratuita por WhatsApp.',
 faq:{
  0:'La micropigmentación de rubor, o Blush, busca un velo de color difuminado sobre las mejillas. El efecto depende de tu piel y no reproduce exactamente el acabado de un cosmético.',
  1:'Desde 297 € según la zona y la intensidad. Antes de decidir, puedes '+link('#valoracion-gratuita','pedir una valoración gratuita por WhatsApp')+' para conocer tu presupuesto.',
  2:'Partimos del subtono de tu piel y de cómo te gusta verte sin maquillaje. En el diseño previo probamos el color y dónde difuminarlo. El tono recién aplicado no es el definitivo.',
  4:'Sí. Hacemos una prueba de alergia y te mostramos el diseño. Aun así, puede haber reacciones, infección o cambios de tono. El pigmento no se retira como el maquillaje y su eliminación puede ser difícil.'
 }},
 {faq:{
  6:'El '+link('/'+pages[3],'rubor semipermanente en las mejillas')+' busca un color suave y difuminado. No se quita al desmaquillarte. Desde 297 €, tras valorar tu piel y el acabado que buscas.',
  8:'No. El '+link('/'+pages[2],'camuflaje de ojeras')+' (desde 297 €) solo se valora para diferencias de color compatibles. No corrige bolsas, hundimientos ni problemas vasculares.'
 }}
];
const ld=/<script type="application\/ld\+json">([^]*?)<\/script>/;
const granollers={'@type':'City',name:'Granollers'};
function hydra(h){
 const offers=['hydra-lips','hydra-lips-color','bono-hydra-lips','bono-hydra-lips-color'].map((key,j)=>{
  const row=h.split('<li id="tarifa-'+key+'">')[1].split('</li>')[0];
  const name=row.match(/class="name">([^<]+)/)[1];
  const price=Number(row.match(/>(\d+) €<\/a>/)[1]);
  const target=row.match(/href="([^"]+)"/)[1],wa=new URL(target);
  const url=lips+'#tarifa-'+key;
  assert.equal(wa.origin+wa.pathname,'https://wa.me/34624011715');
  const msg=wa.searchParams.get('text');
  assert(msg.includes(price+' €')&&msg.includes('Granollers')&&msg.includes('WEB-'+key.toUpperCase()+'-GRANOLLERS-'));
  assert.equal(price,[55,65,145,175][j]);
  return {'@type':'Offer','@id':lips+'#oferta-'+key,url,name,price:price.toFixed(2),priceCurrency:'EUR',seller:salon,
   itemOffered:{'@type':'Service',name,areaServed:granollers,provider:salon,url},
   potentialAction:{'@type':'CommunicateAction',name:'Consultar '+name+' en Granollers',target,url}};
 });
 return {'@type':'Service','@id':lips+'#servicio-hidratacion-labial',url:lips+'#hydra-lips',
  name:'Hydra Lips · Hidratación labial en Granollers',alternateName:'HydraLips',serviceType:'Hidratación cosmética de labios',
  description:'Limpieza, exfoliación suave y sérum hidratante con nanopunción superficial. Hydra Lips Color añade un matiz temporal. Sin relleno ni aumento de volumen.',
  provider:salon,areaServed:granollers,availableChannel:{'@type':'ServiceChannel',serviceLocation:salon,serviceUrl:lips+'#hydra-lips'},
  hasOfferCatalog:{'@type':'OfferCatalog',name:'Cuidado labial · Granollers',itemListElement:offers}};
}
function markup(i,h,g,p,s){
 const url=p.url;
 let ids=[];
 if(i===0){
  ids=['tarifa-kbeauty','tarifa-silk-skin-ritual','dermapen','rutina','programas'];
  s.alternateName.push({'@value':'Korean facial in Granollers','@language':'en'});
 }
 if(i===1){
  ids=['lip-blush','candy-lips','powder-lips','labios-3d','dark-lips','hydra-lips','precios','valoracion-gratuita'];
  s.description='Micropigmentación de labios en Granollers. Primera sesión: Lip Blush, Candy Lips o Powder Lips 285 €, Labios 3D 325 €, Dark Lips desde 350 €. Repaso aparte a las 6–8 semanas: 60 €. Valoración gratuita.';
  s.offers.description='Primera sesión de Lip Blush, Candy Lips o Powder Lips en Granollers. Repaso aparte.';
  const offerings=s.hasOfferCatalog.itemListElement;
  for(const [j,o] of offerings.entries()){
   if(j<5)o.description='Primera sesión en Granollers. '+o.description;
   if(j===7)o.description='Renovación anual del color tras un trabajo previo. No es el precio de la primera sesión.';
   if(j>=5&&j<=7){
    const row=h.split('<li id="'+o.url.split('#')[1]+'">')[1].split('</li>')[0];
    const target=row.match(/href="([^"]+)"/)[1];
    assert(new URL(target).searchParams.get('text').includes(Number(o.price)+' €'));
    o.potentialAction={'@type':'CommunicateAction',name:'Consultar '+o.name,target,url:o.url};
   }
  }
  const care=hydra(h);g.push(care);
  p.mentions.push({'@id':care['@id']});
  p.primaryImageOfPage.caption='Ilustración del proceso de micropigmentación labial; no es una fotografía de resultado.';
  s.image.about={'@id':s['@id']};s.image.url=url+'#resultados';
  p.potentialAction=s.potentialAction;
 }
 if(i===2||i===3){
  const eye=i===2;
  ids=[eye?'ojeras':'blush','valoracion-gratuita'];
  s.alternateName=eye?['Micropigmentación de ojeras','Under-eye camouflage','Camuflatge d’ulleres']:['Micropigmentación de rubor','Micropigmentación de mejillas','Cheek blush','Micropigmentació de coloret'];
  s.availableChannel={'@type':'ServiceChannel',serviceLocation:salon,serviceUrl:url+'#valoracion-gratuita'};
  s.offers.seller=salon;s.offers.itemOffered={'@id':s['@id']};
  assert(h.includes('href="'+s.potentialAction.target+'"'));
  s.potentialAction.url=url+'#valoracion-gratuita';
  p.potentialAction=s.potentialAction;
  p.primaryImageOfPage.caption=eye?'Antes y después del camuflaje de ojeras en Nohuska':'Micropigmentación Blush en la mejilla de una clienta de Nohuska';
  p.primaryImageOfPage.about={'@id':s['@id']};
  s.image={'@id':p.primaryImageOfPage['@id']};
  const crumb={'@type':'BreadcrumbList','@id':url+'#breadcrumbs',itemListElement:[
   {'@type':'ListItem',position:1,name:'Inicio',item:site},
   {'@type':'ListItem',position:2,name:eye?'Camuflaje de ojeras':'Micropigmentación Blush',item:url}]};
  g.push(crumb);p.breadcrumb={'@id':crumb['@id']};
 }
 if(i===4){
  ids=['lunares-de-la-suerte','valoracion-lunares','tarifa-blush','tarifa-ojeras'];
  for(const f of pages.slice(2,4))s.isRelatedTo.push({'@id':site+f+'#service'});
 }

 for(const id of ids)assert(h.includes(' id="'+id+'"'),id);
 p.significantLink=[...new Set([...(p.significantLink||[]),...ids.map(id=>url+'#'+id)])];
}
function edit(f,html){
 const i=pages.indexOf(f),c=copy[i];
 const obj=JSON.parse(html.match(ld)[1]),g=obj['@graph'];
 const p=g.find(o=>o['@type']==='WebPage'),s=g[0],faq=g.find(o=>o['@type']==='FAQPage').mainEntity;
 assert.equal(p.url,site+f);assert(p.dateModified<day);
 p.dateModified=day;
 let index=0,changed=0;
 const prior=html.replace('5,0/5 en 59 reseñas de Granollers en Google</a>, a 27 de diciembre de 2026','5,0/5 en 62 reseñas de Granollers en Google</a>, a 1 de enero de 2027');
 let h=prior.replace(/<details><summary>(.*?)<\/summary>(.*?)<\/details>/gs,(all,q,body)=>{
  const change=c.faq[index],row=faq[index++];
  if(!change)return all;
  assert.equal(plain(q),row.name);
  const links=body.match(/<a\b[^]*?<\/a>/g)||[];
  const answer=change.replace(/\{(\d+)\}/g,(_,n)=>{assert(links[n]);return links[n]});
  for(const a of links)assert(answer.includes(a));
  row.acceptedAnswer.text=plain(answer);changed++;
  return '<details><summary>'+q+'</summary><p>'+answer+'</p></details>';
 });
 assert.equal(changed,Object.keys(c.faq).length);assert.equal(index,faq.length);
 if(c.title){h=h.replaceAll(p.name,c.title);p.name=c.title}
 if(c.desc){h=h.replaceAll(p.description,c.desc);p.description=c.desc;if(i===2||i===3)s.description=c.desc}
 markup(i,h,g,p,s);
 h=h.replace(ld,()=>'<script type="application/ld+json">'+JSON.stringify(obj)+'</script>');
 const protectedElements=v=>v.match(/<(header|footer|style|h[1-3])\b[^]*?<\/\1>|<(?:img|video|source|link|script|button|li|span|section)\b[^>]*>|<a\b[^>]*(?:wa.me|tel:|barcelona)[^>]*>/g);
 assert.deepEqual(protectedElements(h),protectedElements(html));
 if(i===1)assert(h.includes('62 reseñas')&&!h.includes('59 reseñas'));
 return h;
}
function build(out){
 const read=f=>fs.readFileSync(path.join(out,f),'utf8');
 const changed=pages.map(f=>[f,edit(f,read(f))]);
 let map=read('sitemap.xml');
 for(const [i,f] of pages.entries()){
  const entry='<loc>'+site+f+'</loc><lastmod>';
  assert.equal(map.split(entry).length,2);
  const old=entry+([2,3].includes(i)?'2026-12-27':'2026-12-29')+'</lastmod>';
  assert(map.includes(old));map=map.replace(old,entry+day+'</lastmod>');
 }
 const llms=read('llms.txt').split('\n').flatMap(l=>{
  if(l.startsWith('- [Micropigmentación de labios en Granollers · Vallès Oriental]'))return [
   l.replace('285 € cada uno','285 € cada uno en la primera sesión').replace('Retoque anual: 175 €.','Retoque anual de un trabajo previo: 175 €.'),
   '- [Hydra Lips · Hidratación labial en Granollers]('+lips+'#hydra-lips): [Hydra Lips 55 €]('+lips+'#tarifa-hydra-lips) · [Hydra Lips Color 65 €]('+lips+'#tarifa-hydra-lips-color), con color temporal. Bonos de tres sesiones: 145 € y 175 € respectivamente. Sin relleno.',
   '- Granollers · Avinguda Sant Esteve, 40. Valoración gratuita por WhatsApp: [camuflaje de ojeras desde 297 €]('+site+pages[2]+'#valoracion-gratuita) · [micropigmentación de rubor en mejillas desde 297 €]('+site+pages[3]+'#valoracion-gratuita).',
   '- [Lunares de la suerte en Granollers]('+site+pages[4]+'#lunares-de-la-suerte): Beauty Spot 65 €, Dúo 110 €, Fortuna 150 €. Solo sobre piel sana, nunca sobre un lunar existente.',
   '- Granollers · [Hidratació de llavis]('+site+'ca/tractaments-preus-granollers.html#tarifa-hydra-lips) · [Lip hydration]('+site+'en/treatments-prices-granollers.html#tarifa-hydra-lips) · [Neteja facial coreana]('+site+'ca/tractaments-preus-granollers.html#tarifa-kbeauty) · [Korean facial]('+site+'en/treatments-prices-granollers.html#tarifa-kbeauty).'
  ];
  return l;
 }).join('\n');
 assert(llms.includes(lips+'#tarifa-hydra-lips)'));
 for(const [f,v] of [...changed,['llms.txt',llms],['sitemap.xml',map]])fs.writeFileSync(path.join(out,f),v);
}
module.exports={build,edit,pages};
