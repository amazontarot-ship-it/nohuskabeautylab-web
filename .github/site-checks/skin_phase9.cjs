'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { tarifa } = require('./tarifas.cjs');

const files = [
  'tratamientos/limpieza-facial-barcelona.html',
  'tratamientos/limpieza-facial-coreana-granollers.html',
  'tratamientos/limpieza-facial-valles-oriental.html',
  'guias/limpieza-facial-coreana-que-es.html'
];
const bcn = 'barcelona', gr = 'granollers';
const dermapen = ['dermapen-facial','dermapen-cuello','dermapen-escote','dermapen-3','dermapen-5'];
const programs = ['luxury-skin-journey','diamond-skin-journey'];
const complementary = 'silk-skin-ritual-complemento';
const groups = {
  dermapen,
  dermaplaning: ['silk-skin-ritual'],
  rutina: ['skin-consulting'],
  programas: programs
};
const extras = [complementary, ...Object.values(groups).flat()];
const codes = ['kbeauty','valoracion-piel', ...extras];
const price = (city, code) => tarifa(city,code).price;
const card = (city, code, label) => `<a href="/tratamientos/carta-${city}.html#tarifa-${code}" data-cambio-sede="${city}">${label}</a>`;
const direct = (city,code,label,anchor=false) => {
  const r = tarifa(city,code);
  return `<a${anchor ? ` id="tarifa-${code}"` : ''} href="${r.url}" data-service="${code}" data-contact-intent="${r.intent}" data-web-reference="" data-fixed-consultation="" data-studio-city="${city}" data-cta-position="facial-faq-${city}">${label} · ${r.price}</a>`;
};
const question = (q,a) => `<details><summary>${q}</summary><p>${a}</p></details>`;
function addQuestions(main,faq) {
  const end = main.lastIndexOf('</details>');
  if (end < 0) throw Error('Falta el bloque de preguntas de higiene facial');
  return main.slice(0,end+10)+faq.join('')+main.slice(end+10);
}

function barcelona(main) {
  const ask = (code,label) => direct(bcn,code,label,true);
  main = main.replace('En nuestro estudio de Barcelona ciudad, Valentina adapta la limpieza facial coreana a tu piel.', 'En el Eixample de Barcelona adaptamos la limpieza facial coreana a tu piel.')
    .replace(/Antes de empezar, (<a [^>]+>Valentina<\/a>) te pregunta qué productos usas y cómo sientes la piel al lavarte la cara. Cuéntale/, 'Antes de empezar te preguntamos qué productos usas y cómo sientes la piel al lavarte la cara. Cuéntanos')
    .replace('Con esa información elige la cosmética coreana vegana y adapta', 'Con esa información elegimos la cosmética coreana vegana y adaptamos')
    .replace('Tampoco necesitas añadir dermaplaning para que Valentina valore si conviene hacer extracciones.', 'Si buscas una limpieza de cutis profunda, valoramos si conviene hacer extracciones sin añadir dermaplaning.')
    .replace('Valentina valora tu piel antes de empezar. Si procede, realiza', 'Valoramos tu piel antes de empezar. Si procede, realizamos')
    .replace('Valentina te atiende de forma individual. Cuéntale', 'Te atendemos de forma individual. Cuéntanos')
    .replace('Adapta la limpieza, la exfoliación y la mascarilla a tu piel y valora', 'Adaptamos la limpieza, la exfoliación y la mascarilla a tu piel y valoramos')
    .replace(/<summary>¿Qué puedo consultar gratis antes de reservar\?<\/summary><p>[^]*?<\/p>/, `<summary>¿Qué diferencia hay entre la valoración y Skin Consulting?</summary><p>Si dudas sobre qué ritual elegir, pide una ${ask('valoracion-piel','valoración de la piel')}. Para crear una rutina coreana en casa, revisamos tus productos, el orden de aplicación y qué usar por la mañana y por la noche. ${ask('skin-consulting','Reservar K-Beauty Skin Consulting')}.</p>`)
    .replace('Tu cita en el Eixample es con Valentina de Nohuska Beauty Lab. Te atenderá en una cabina privada.', 'Te atendemos con cita previa en una cabina privada en el Eixample. Conoce a <a href="/valentina.html?sede=barcelona#valentina">Valentina, fundadora de Nohuska Beauty Lab</a>.')
    .replace('Carrer de Provença, 238.', 'Carrer de Provença, 238, 08008 Barcelona.');
  return addQuestions(main,[
    question('¿Dónde hacerme una limpieza facial con dermaplaning en Barcelona?', `En Nohuska Beauty Lab, en el Eixample, puedes pedir la ${ask('kbeauty','limpieza K-Beauty')} o el ${ask('silk-skin-ritual','Silk Skin Ritual')} con exfoliación superficial y retirada del vello fino. Si ya tienes cita para la limpieza, puedes ${ask(complementary,'añadir dermaplaning')}, solo como complemento y previa valoración de la piel.`),
    question('¿Qué diferencia hay entre dermaplaning y Dermapen?', `El dermaplaning retira el vello fino de la superficie del rostro. Dermapen utiliza microagujas y se valora por separado si te preocupa la textura de la piel o el aspecto de ciertas marcas. No forma parte de la limpieza. Si tienes irritación o lesiones activas, consulta antes de reservar.`),
    question('¿Cuánto cuesta Dermapen en Barcelona?', `Para una valoración de microneedling por WhatsApp, elige la zona: ${ask(dermapen[0],'Dermapen facial')}, ${ask(dermapen[1],'rostro y cuello')} o ${ask(dermapen[2],'rostro, cuello y escote')}. Si te planteas repetir, consulta el ${ask(dermapen[3],'bono de 3 sesiones')} o el ${ask(dermapen[4],'bono de 5 sesiones')}. Valoramos contigo si tiene sentido hacer más de una sesión.`),
    question('¿Qué incluye cada programa de cuidado facial?', `A diferencia de un bono de Dermapen, ambos incluyen Silk Skin Ritual. ${ask(programs[0],'Luxury Skin Journey')} añade una sesión de Dermapen facial. ${ask(programs[1],'Diamond Skin Journey')} añade tres y una rutina coreana personalizada para casa. Puedes ${card(bcn,programs[0],'comparar los programas de Barcelona')} antes de pedir tu valoración.`)
  ]);
}
function granollers(main) {
  main = main.replace(/<p>¿Prefieres varias sesiones\?[^]*?<\/p>/, `<p>¿Prefieres varias sesiones? En Granollers puedes consultar el <a href="#tarifa-dermapen-3">bono de tres por ${price(gr,dermapen[3])}</a> o el <a href="#tarifa-dermapen-5">de cinco por ${price(gr,dermapen[4])}</a>. Si prefieres otra sede, consulta las ${card(bcn,dermapen[3],'tarifas de Barcelona')}.</p>`)
    .replace(/<p>Silk Skin Ritual combina[^]*?<\/p>/, `<p>En Granollers, <a href="#tarifa-silk-skin-ritual">Silk Skin Ritual · ${price(gr,'silk-skin-ritual')}</a> combina limpieza facial coreana y dermaplaning. El complemento no se reserva por separado. También puedes consultar el ${card(bcn,'silk-skin-ritual','ritual en Barcelona')}.</p>`)
    .replace('Precios para ambas sedes.', 'Estas tarifas corresponden a Granollers.')
    .replace(/<p>En Barcelona ciudad, solicita tu[^]*?<\/p>/, `<p>Consulta la ${card(gr,'kbeauty','carta de Granollers')} o, si prefieres cambiar de sede, la <a href="/${files[0]}#reservar" data-cambio-sede="barcelona">limpieza facial en Barcelona</a>.</p>`)
    .replaceAll('Valentina adapta','Adaptamos').replaceAll('Valentina te orienta','Te orientamos')
    .replaceAll('Valentina valora','Valoramos').replaceAll('Antes de empezar, Valoramos','Antes de empezar, valoramos')
    .replaceAll(', Valoramos',', valoramos');
  return addQuestions(main,[
    question('¿Qué elijo en Granollers: dermaplaning o Dermapen?', 'Si buscas una limpieza con retirada del vello fino, el <a href="#tarifa-silk-skin-ritual">Silk Skin Ritual</a> incluye dermaplaning. Si te interesa trabajar la textura o el aspecto de algunas marcas, pide una valoración de <a href="#tarifa-dermapen-facial">Dermapen facial</a>. Es una sesión distinta con microagujas. Antes de decidir, revisamos el estado de tu piel.'),
    question('¿Qué diferencia hay entre un bono y un programa facial?', 'El <a href="#tarifa-dermapen-3">bono de Dermapen</a> agrupa sesiones de microneedling. Los programas incluyen además una limpieza K-Beauty con dermaplaning: <a href="#tarifa-luxury-skin-journey">Luxury Skin Journey</a> combina el ritual con una sesión de Dermapen facial y <a href="#tarifa-diamond-skin-journey">Diamond Skin Journey</a> lo combina con tres sesiones y una rutina coreana para casa.')
  ]);
}
function comarca(main) {
  return addQuestions(main.replace('01 · Diagnóstico','01 · Valoración estética').replace('Valentina adapta la higiene al estado de tu piel o te indica','Adaptamos la higiene al estado de tu piel o te indicamos'),[
    question('¿Qué debo prever si vengo desde otra población del Vallès Oriental?', `Para una ${direct(gr,'kbeauty','limpieza facial en Granollers')}, cuenta con unos 60 minutos en cabina, además del desplazamiento. Si vienes desde Cardedeu o Mollet del Vallès y quieres añadir dermaplaning, indícalo al pedir cita para acordar el tiempo necesario. Consulta la ${card(gr,'silk-skin-ritual','carta del estudio de Granollers')} o solicita una ${direct(gr,'valoracion-piel','valoración de la piel')}.`)
  ]);
}
function guide(main) {
  return main.replace('Valentina te explica cómo adapta','Te explicamos cómo adaptamos')
    .replace(/<p>La higiene facial no incluye dermaplaning ni Dermapen[^]*?<\/p>/, `<p>La higiene facial no incluye dermaplaning ni Dermapen. Para retirar el vello fino, Silk Skin Ritual combina limpieza y dermaplaning: ${card(gr,'silk-skin-ritual','65 € en Granollers')} o ${card(bcn,'silk-skin-ritual','90 € en Barcelona')}. Dermapen es microneedling y requiere otra cita.</p>`)
    .replace('limpieza facial en Barcelona ciudad</a> con cita previa.', 'limpieza facial en Barcelona ciudad</a> por 75 € con cita previa.')
    .replace('2026-11-30">30 de noviembre de 2026','2026-12-27">27 de diciembre de 2026')
    .replace(/<summary>¿Dónde se realiza\?<\/summary><p>[^]*?<\/p>/, `<summary>¿Dónde se realiza?</summary><p>Elige tu estudio y pide cita por WhatsApp: ${direct(gr,'kbeauty','Granollers')}, Avinguda Sant Esteve, 40, 08402 Granollers; o ${direct(bcn,'kbeauty','Barcelona')}, Carrer de Provença, 238, 08008 Barcelona. La valoración de tu piel es gratuita en ambas sedes.</p>`)
    .replace('Valoración gratuita en Granollers.', 'Valoración gratuita en Granollers y Barcelona.')
    .replace('el asesoramiento se reserva aparte.', 'K-Beauty Skin Consulting se reserva aparte: 35 € en ambas sedes.')
    .replace('La higiene se puede reservar por separado.', 'La higiene se puede reservar por separado, también en <a href="/tratamientos/nohuska-men-granollers.html#facial" data-href-barcelona="/tratamientos/carta-barcelona.html#nohuska-men" data-href-granollers="/tratamientos/nohuska-men-granollers.html?sede=granollers#facial">Nohuska Men</a>.');
}

const plain = html => html.replace(/<\/(?:p|li|div|ul)>|<br\s*\/?>/gi,' ').replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replaceAll('&nbsp;',' ').replace(/\s+/g,' ').trim();
const action = r => ({'@type':'CommunicateAction',name:(r.intent==='valuation'?'Pedir valoración':'Pedir cita')+' por WhatsApp · '+r.name, target:r.url});
function service(city,code,url) {
  const r=tarifa(city,code), name=city===bcn?'Barcelona':'Granollers';
  const provider={'@id':'https://nohuska.com/#'+(city===bcn?'barcelona':'business')};
  const link=url+'#tarifa-'+code;
  const node={'@type':'Service','@id':url+'#servicio-'+code, name:r.name+' en '+name, serviceType:r.name, provider,
    areaServed:{'@type':'City',name},url:link, potentialAction:action(r)};
  if(code===complementary) node.description='Solo como complemento de la limpieza facial K-Beauty. No se reserva por separado.';
  node.offers={'@type':'Offer','@id':url+'#oferta-'+code, name:r.name, price:parseFloat(r.price).toFixed(2),priceCurrency:'EUR',url:link,seller:provider,itemOffered:{'@id':node['@id']}};
  return node;
}
function update(html,index) {
  if(html.includes('<!-- skincare-fase9 -->')) return html;
  const route=files[index], url='https://nohuska.com/'+route;
  const main=html.match(/<main\b[^]*?<\/main>/)[0];
  const body=[barcelona,granollers,comarca,guide][index](main);
  if(index<2) for(const code of codes) {
    if(body.split(`id="tarifa-${code}"`).length!==2) throw Error(route+' · tarifa sin ancla única: '+code);
  }
  const questions=Array.from(body.matchAll(/<details\b[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g),
    m=>({'@type':'Question',name:plain(m[1]),acceptedAnswer:{'@type':'Answer',text:plain(m[2])}})).filter(q=>q.name.startsWith('¿'));
  if(questions.length<[9,24,5,4][index]) throw Error(route+' · FAQ: '+questions.length);
  html=html.replace(main,()=>'<!-- skincare-fase9 -->'+body);
  if(index===1) html=html.replaceAll('Limpieza facial en Granollers con Valentina. K-Beauty vegana con masaje facial, cervical y capilar. 50 € · unos 60 minutos. Pide cita por WhatsApp.', 'Limpieza facial coreana en Granollers. K-Beauty vegana con masaje facial, cervical y capilar: 50 € en unos 60 minutos. Valoración gratuita por WhatsApp.');
  return html.replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)<\/script>/g,(_,tag,data)=>{
    const root=JSON.parse(data), graph=root['@graph'];
    if(!graph) return _;
    for(const node of graph) {
      if(node['@type']==='FAQPage') node.mainEntity=questions;
      if(['WebPage','Article'].includes(node['@type'])) node.dateModified='2026-12-27';
      if(index===1 && node['@type']==='Service') {
        const labels=groups[node['@id'].split('#').pop()];
        if(labels) [node.offers].flat().forEach((offer,n)=>{
          const r=tarifa(gr,labels[n]);
          if(Number(offer.price)!==parseFloat(r.price)) throw Error('Precio de '+labels[n]);
          offer.url=url+'#tarifa-'+r.code;
          offer.potentialAction=action(r);
        });
      }
    }
    if(index===0) graph.push(...extras.map(c=>service(bcn,c,url)));
    if(index===1 && tag.includes('catalogue-services')) graph.push(service(gr,complementary,url));
    return tag+JSON.stringify(root).replaceAll('<','\\u003c')+'</script>';
  });
}
function build(src,target=src) {
  files.forEach((f,i)=>{
    const file=path.join(target,f);
    const html=update(fs.readFileSync(path.join(src,f),'utf8'),i);
    fs.mkdirSync(path.dirname(file),{recursive:true});
    fs.writeFileSync(file,html);
  });
}
module.exports={build,files};
