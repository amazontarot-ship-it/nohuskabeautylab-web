'use strict';
// Guías compartidas: ninguna sede se presupone por el orden de las tarifas.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const origin = 'https://nohuska.com';
const date = '2026-12-27';
const pages = [
  'guias/micropigmentacion-capilar-precio-duracion-sesiones.html',
  'guias/micropigmentacion-capilar-mujer-densidad-entradas.html'
];
const places = {barcelona:'Barcelona', granollers:'Granollers'};
const route = (city,id) => '/tratamientos/micropigmentacion-capilar-'+city+'.html#'+id;
const link = (city,id,label) => `<a href="${route(city,id)}" data-cambio-sede="${city}">${label}</a>`;
const clean = s => s.replace(/<[^>]*>/g,'').replace(/&shy;/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const faq = (q,a) => '<details><summary>'+q+'</summary><p>'+a+'</p></details>';

function message(city,service) {
  const topic = {
    'nano-capilar':'Nohuska Nano Capilar™ de micropigmentación femenina mediante trazos de cabello hiperrealistas',
    'capilar-femenino':'la micropigmentación capilar femenina para mejorar visualmente la densidad de mi cabello',
    'micropigmentacion-capilar':'la micropigmentación capilar y el presupuesto para mi caso'
  }[service];
  const where = places[city] ? ' '+places[city] : '';
  const availability = city==='barcelona' ? ' en Carrer de Provença, 238' : city==='granollers' ? ' en Granollers' : ' en Barcelona ciudad o Granollers';
  const request = `Hola, Nohuska Beauty Lab${where}. Me interesa ${topic}. Quisiera solicitar una valoración personalizada gratuita con Valentina. ¿Qué disponibilidad tenéis${availability}?`;
  const ref = `WEB-${service.toUpperCase()}-${city.toUpperCase()}-ES-VALORACION-DIRECTO-O-DESCONOCIDO`;
  return 'https://wa.me/34624011715?text='+encodeURIComponent(request+'\n\nReferencia: '+ref);
}

function contacts(html,female) {
  const sharedService = female ? 'capilar-femenino' : 'micropigmentacion-capilar';
  const service = female ? 'nano-capilar' : sharedService;
  const type = female ? 'smp_mujer' : 'valoracion_capilar';
  // Mantener los dos botones existentes. Una elección explícita gana a ?sede=.
  const buttons = Object.entries(places).map(([city,name]) => {
    const style = city==='barcelona' ? 'id="valoracion" class="btn btn--ink"' : 'class="btn btn--line"';
    return `<a ${style} data-contact-intent="valuation" data-service="${service}" data-smp-type="${type}" data-smp-location="${city}" href="${message(city,service)}">Valoración · ${name}</a>`;
  });
  html = html.replace(/<div class="actions"><a id="valoracion"[^]+?<\/div>/, '<div class="actions">'+buttons.join('')+'</div>');
  return html.replace(/<a [^>]* href="https:\/\/wa\.me\/[^>]+>/g, tag => {
    const city = tag.match(/data-smp-location="([^"]+)"/)[1];
    const code = city==='sin-especificar' ? sharedService : tag.match(/data-service="([^"]+)"/)[1];
    const extra = places[city] ? ` data-studio-city="${city}"`
      : Object.keys(places).map(key => ` data-href-${key}="${message(key,code)}"`).join('');
    return tag.replace(/ data-fixed-consultation=""/g,'')
      .replace(/data-service="[^"]+"/,`data-service="${code}"`)
      .replace(/ href="[^"]+"/,` data-f8="" data-fixed-consultation="" href="${message(city,code)}"${extra}`);
  });
}

function femaleCopy(h) {
  const nano = city => link(city,'nano-capilar',places[city]);
  return h
    .replace(/<p class="lead">[^]+?<\/p>/, '<p class="lead">¿Notas la raya más ancha o se te ven las entradas al recogerte el pelo? Con <strong>Nohuska Nano Capilar™</strong> dibujamos trazos que siguen la dirección de tu cabello. Descubre si podemos trabajar sin rapar en una valoración gratuita con Valentina.</p>')
    .replace(/<strong>Respuesta rápida<\/strong>[^<]+/, '<strong>Respuesta rápida</strong>La micropigmentación capilar femenina busca que se vea menos piel entre las raíces. Con Nohuska Nano Capilar™ recreamos el aspecto del cabello pelo a pelo. Los puntos imitan el folículo del pelo muy corto; los trazos siguen la caída del cabello que conservas. Ninguna técnica hace crecer pelo.')
    .replace(/<p>Con la raya al centro,[^]+?<\/p>/, `<p>Con la raya al centro, quizá notas una franja clara entre las raíces. Al recogerte el pelo, en cambio, pueden quedar más visibles las entradas. Revisamos ambos peinados para decidir dónde tendría sentido dibujar trazos y qué zonas conviene dejar intactas. Puedes consultar Nohuska Nano Capilar™ en ${nano('barcelona')} o ${nano('granollers')}.</p>`)
    .replace(/<h2>No todos los casos necesitan la misma solución\.<\/h2><p>[^]+?<\/p><p>[^]+?<\/p>/,
      '<h2 id="nano-capilar">Nohuska Nano Capilar™: trazos o puntos.</h2><p>En una raya ancha nos fijamos en cómo nace el pelo a cada lado. En las sienes, en la dirección que toma cuando lo recoges. Nuestra técnica de autor de trazos hiperrealistas busca integrarse con ese movimiento. No es el efecto rapado que se consigue con puntos.</p><p>En la valoración comparamos el tono de tu piel y el de tus raíces con distintas luces. Si cambias de raya a menudo, comprobamos cómo se vería el diseño al otro lado. El pigmento permanece en la piel, aunque muevas el cabello.</p>')
    .replace(/<summary>¿Sirve para cualquier alopecia\?<\/summary><p>[^<]+<\/p>/,
      '<summary>¿Sirve para cualquier alopecia?</summary><p>No. Ante una caída repentina o en curso, inflamación o cambios de densidad que te preocupen, también durante el posparto o la menopausia, consulta primero con un profesional sanitario. La micropigmentación no detiene la caída ni sustituye un diagnóstico.</p>')
    .replace('La densidad capilar femenina parte de 750 € en Granollers y de 790 € en Barcelona.', 'La tarifa general de densidad femenina parte de 750 € en Granollers y de 790 € en Barcelona. Para Nohuska Nano Capilar™ te damos un presupuesto personalizado en la valoración gratuita.')
    .replace('<div class="guide-nav">',
      faq('¿Qué diferencia hay entre los trazos, las fibras y una prótesis capilar?',
        'Las fibras y el maquillaje de raíces disimulan los claros mientras los llevas y requieren reaplicación. Una prótesis añade cabello que puedes peinar y requiere sus propios cuidados. Los trazos de Nohuska Nano Capilar™ crean una ilusión de densidad sobre la piel. No añaden volumen al tacto. El color puede perder intensidad y requerir mantenimiento.')+
      faq('¿Cómo comparo un antes y un después de la raya del pelo?',
        'Busca una raya en el mismo sitio y compara el ángulo, la luz y el peinado. Pregunta cuánto tiempo pasó entre las fotos: una imagen tomada justo después de la sesión no muestra necesariamente cómo quedará el color una vez asentado.')+
      '<div class="guide-nav">');
}

function priceCopy(h) {
  const prices = (city,crown,local,full) => `<p><strong>${link(city,'precios','Micropigmentación capilar en '+places[city])}.</strong> ${link(city,'coronilla','Coronilla desde '+crown+' €')}, ${link(city,'densidad','densidad localizada desde '+local+' €')} y ${link(city,'efecto-rapado','micropigmentación completa desde '+full+' €')}.</p>`;
  return h
    .replace(/<h2>Qué determina el precio\.<\/h2><p>[^]+?<\/p><p>[^]+?<\/p>/,
      '<h2>Qué determina el precio.</h2>'+prices('barcelona',720,590,'1.290')+prices('granollers',650,550,'1.200'))
    .replace('La densidad capilar femenina sin rapar parte de 750 € en Granollers y de 790 € en Barcelona, con un plan personalizado.',
      'La densidad capilar femenina parte de 750 € en Granollers y de 790 € en Barcelona. Si te interesan los trazos pelo a pelo de Nohuska Nano Capilar™, consulta tu presupuesto en la valoración. Estudiamos si podemos trabajar sin rapar.')
    .replace('La orientación por fotografías no confirma una sesión de tratamiento ni sustituye un diagnóstico sanitario.', 'La valoración no implica reservar un tratamiento.')
    .replace('La densidad capilar femenina sin rapar parte de 750 € en Granollers y de 790 € en Barcelona.', 'La densidad capilar femenina parte de 750 € en Granollers y de 790 € en Barcelona.')
    .replace('<div class="guide-nav">',
      faq('Quiero disimular la coronilla. ¿Necesito un efecto rapado completo?',
        'No necesariamente. Si llevas el pelo largo, podemos valorar cómo reducir el contraste entre las raíces y el cuero cabelludo en esa zona. Con el pelo muy corto, el diseño busca que la transición entre los puntos y tu cabello resulte discreta. La valoración distingue esta zona de un trabajo de cabeza completa.')+
      faq('¿Cuánto cuesta el mantenimiento capilar?',
        `El mantenimiento de un trabajo previo parte de ${link('barcelona','mantenimiento','275 € en Barcelona')} y de ${link('granollers','mantenimiento','250 € en Granollers')}. No es el precio del tratamiento inicial. Revisamos cómo ha evolucionado el color antes de proponer un retoque.`)+
      faq('¿Puedo valorar la micropigmentación después de un injerto?',
        'El injerto traslada cabello; la micropigmentación solo cambia la apariencia de la piel. Si la intervención es reciente, consulta primero con el equipo sanitario que te atendió. No hay un plazo único. Una vez que te den el visto bueno, podemos estudiar por separado las marcas de la zona donante y la densidad visual de la zona receptora.')+
      '<div class="guide-nav">')
    .replace('datetime="2026-12-15">15 de diciembre',`datetime="${date}">27 de diciembre`);
}

function schema(html,title,description) {
  const articleBody = html.match(/<main\b[^]*?<\/main>/)[0];
  const links = [...articleBody.matchAll(/<a\b[^>]*? href="([^"]+)"/g)].map(m=>m[1]);
  const faqs = [...articleBody.matchAll(/<details><summary>([^]+?)<\/summary>([^]+?)<\/details>/g)]
    .map(([,q,a])=>({'@type':'Question',name:clean(q),acceptedAnswer:{'@type':'Answer',text:clean(a)}}));
  assert.equal(faqs.length,articleBody.match(/<details/g).length);
  return html.replace(/(<script type="application\/ld\+json">)([^]+?)(<\/script>)/,(_,open,content,end)=>{
    const data = JSON.parse(content);
    const byType = type => data['@graph'].find(item=>item['@type']===type);
    const page = byType('WebPage'), article = byType('Article');
    const about = {'@type':'Thing',name:'Nohuska Nano Capilar™',url:origin+'/'+pages[1]+'#nano-capilar'};
    Object.assign(page,{name:title,description,dateModified:date});
    Object.assign(article,{description,dateModified:date});
    article.about.push(about);
    page.mentions.push(about);
    byType('Person').knowsAbout.push(about.name);
    byType('FAQPage').mainEntity = faqs;
    page.relatedLink = [...new Set(links.filter(url=>url.startsWith('/')).map(url=>origin+url))];
    page.significantLink = [...links.filter(url=>url.startsWith('https://wa.me/')).slice(0,2),
      ...page.relatedLink.filter(url=>/#(nano-capilar|precios)$/.test(url))];
    return open+JSON.stringify(data)+end;
  });
}

function build(src,target) {
  fs.mkdirSync(path.join(target,'guias'),{recursive:true});
  for (const file of pages) {
    const female = file===pages[1];
    const original = fs.readFileSync(path.join(src,file),'utf8').replace(/\r/g,'');
    assert(!original.includes('data-f8='),'Las guías se generan desde la fase anterior');
    const title = female ? 'Micropigmentación capilar femenina | Nohuska Nano Capilar™' : 'Micropigmentación capilar: precio, sesiones y duración | Nohuska';
    const description = female
      ? 'Cómo disimular la raya y las entradas con pelo largo. Trazos de Nohuska Nano Capilar™, casos reales y valoración gratuita en Barcelona y Granollers.'
      : 'Compara el precio de la micropigmentación capilar en Barcelona y Granollers. Qué incluye el plan de entradas, sesiones, duración y mantenimiento.';
    let html = original.replaceAll(original.match(/<title>(.+?)<\/title>/)[1],title)
      .replaceAll(original.match(/<meta content="([^"]+)" name="description"/)[1],description)
      .replace(/nohuska-conversiones\.js\?v=[^"]+/, 'nohuska-conversiones.js?v=20261227-smp8')
      .replace(/<h3>Para una primera orientación<\/h3><ul class="checklist">[^]+?<\/ul>/,
        '<h3>Para una primera orientación</h3><ul class="checklist"><li>Qué zona te gustaría valorar.</li><li>Cómo sueles llevar el pelo.</li><li>Qué cambio visual buscas.</li><li>En qué estudio prefieres tu cita.</li></ul>')
      .replace('>Enviar fotografías</a>','>Consultar por WhatsApp</a>')
      .replace('-fotos"','-orientacion"');
    // Los textos de las FAQ se repiten en la cabecera JSON-LD: editar primero solo el cuerpo.
    html = html.replace(/<main\b[^]*?<\/main>/, female ? femaleCopy : priceCopy);
    html = contacts(html,female);
    html = schema(html,title,description);
    assert.equal(html.match(/data-f8=/g).length,original.match(/<a\b[^>]* href="https:\/\/wa\.me\//g).length);
    assert.equal(html.match(/<details>/g).length,female?7:10);
    if (female) assert(html.includes('Para Nohuska Nano Capilar™ te damos un presupuesto personalizado'));
    for (const city of Object.keys(places)) assert(html.includes('href="'+message(city,female?'nano-capilar':'micropigmentacion-capilar')+'"'));
    assert.deepEqual(html.match(/<(?:img|source|video)\b[^>]*>/g),original.match(/<(?:img|source|video)\b[^>]*>/g));
    fs.writeFileSync(path.join(target,file),html);
  }
}
module.exports = {build,pages};
