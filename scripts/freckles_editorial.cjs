'use strict';

// Generate only the five pre-existing editorial URLs from the approved snapshot.
// The two city pages own booking, tariffs, and the translations of the service.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const origin = 'https://nohuska.com';
const cityPath = {
  granollers: '/tratamientos/micropigmentacion-pecas-granollers.html',
  barcelona: '/tratamientos/freckles-barcelona.html',
};
const hub = '/pecas/index.html';
const makeup = '/pecas/como-tener-pecas-naturales.html';
const care = '/guias/micropigmentacion-pecas-curacion-cuidados.html';
const travel = '/tratamientos/freckles-espana.html';
const valles = '/tratamientos/freckles-valles-oriental.html';
const canal = 'https://canalsalut.gencat.cat/ca/salut-a-z/t/tatuatges-micropigmentacions-pircings/';
const aad = 'https://www.aad.org/public/everyday-care/skin-care-basics/tattoos/tattoo-skin-reactions';
const aemps = 'https://www.aemps.gob.es/informa/notasinformativas/cosmeticos-cuidado-personal/recomendaciones-de-la-aemps-sobre-los-riesgos-asociados-a-los-tatuajes-de-henna-negra/';
const ocu = 'https://www.ocu.org/salud/cosmeticos/consejos/pecas-falsas';

function location(city, fragment, text) {
  return '<a href="' + cityPath[city] + '#' + fragment + '" data-cambio-sede="' + city + '">' + text + '</a>';
}
const bcn = (id, label = 'Barcelona ciudad') => location('barcelona', id, label);
const gra = (id, label = 'Granollers') => location('granollers', id, label);
const reserve = bcn('reservar') + ' o ' + gra('reservar');
const estimate = 'desde 190 € en ' + gra('reservar') + ' y desde 199 € en ' + bcn('reservar') + ', según la zona y el diseño';
function shared(url, label) {
  const withCity = city => url.replace(/(?=#|$)/, '?sede=' + city);
  return '<a href="' + url + '" data-href-barcelona="' + withCity('barcelona') +
    '" data-href-granollers="' + withCity('granollers') + '">' + label + '</a>';
}
const example = label => shared('/resultados.html#resultado-10', label);

const pages = [
  {
    url: hub,
    title: 'Pecas y freckles: del maquillaje a Signature Freckles',
    description: 'Prueba el efecto Sun-Kissed en nariz y mejillas. Compara pecas de maquillaje y micropigmentación manual y descubre un caso real de Nohuska.',
    lead: '¿En la nariz o también en las mejillas? Prueba ambas opciones con maquillaje. Si quieres conservar el dibujo al desmaquillarte, descubre las pecas semipermanentes de Nohuska en Granollers y <a href="/tratamientos/micropigmentacion-barcelona.html" style="color:inherit;text-decoration:inherit" data-cambio-sede="barcelona">Barcelona ciudad</a>.',
    edit({change, paragraph}) {
      change('<div class="quick-answer">', '<div class="quick-answer" id="precios-pecas">');
      change(/Para un efecto de piel besada por el sol,[^<]*Pide tu valoración gratuita en /,
        'Nohuska Signature Freckles es nuestra micropigmentación de pecas hiperrealistas. Valentina dibuja las pecas contigo y las trabaja a mano, punto a punto, con técnica Handpoke. Signature Freckles: desde 190 € en Granollers y desde 199 € en Barcelona ciudad, según la zona y el diseño. Pide tu valoración gratuita en ');
      paragraph('Primero hablamos de cantidad',
        'Imagina tres pecas muy próximas en una mejilla y una sola en la otra. El espacio entre ellas cambia la expresión tanto como su tamaño. En la prueba variamos el diámetro, la intensidad y el tono sobre tu piel. Miramos el conjunto de cerca y a distancia antes de decidir contigo qué puntos conservar.');
      paragraph('Fíjate en la distancia',
        'En este ' + example('trabajo real de Signature Freckles') + ' puedes ver cómo cambia la separación de los puntos entre la nariz y las mejillas. El vídeo de esta guía muestra pecas recién hechas. Para entender cómo puede evolucionar el contraste, consulta ' + shared(care, 'la guía de curación y cuidados') + '.');
      paragraph('Si ya sabes',
        'Si ya sabes ' + shared(makeup, 'cómo pintarte pecas') + ' y te gusta ese efecto, puedes valorar las pecas semipermanentes. La técnica manual permite elegir cada punto del dibujo. A diferencia del maquillaje, el pigmento no se retira al lavarte la cara y puede dejar una huella duradera.');
      paragraph('Sí. Puedes reservar tus',
        'Sí. Atendemos con cita previa en Carrer de Provença, 238, 08008 Barcelona (Eixample), y en Avinguda Sant Esteve, 40, 08402 Granollers. Elige dónde reservar tus pecas: ' + reserve + '.');
      paragraph('No pigmentamos lunares',
        'No pigmentamos lunares naturales ni lesiones. Si una mancha cambia o te preocupa, consulta primero con dermatología. «Lunar de la suerte» es el nombre estético de un Beauty Spot, un punto nuevo sobre piel sana. Puedes probar su posición con maquillaje antes de decidir. Un lunar cuesta ' +
        '69 € en ' + bcn('beauty-spot', 'Barcelona') + ' o 65 € en <a href="/tratamientos/micropigmentacion-granollers.html#lunares" data-cambio-sede="granollers">Granollers</a>. Si prefieres dos o tres, consulta los packs Dúo y Fortuna.');
    }
  },
  {
    url: makeup,
    title: 'Cómo pintarse pecas naturales: lápiz, rotulador o sello',
    description: 'Cómo dibujar pecas falsas paso a paso. Compara lápiz, rotulador, sello y adhesivos por duración, coste y acabado. Descubre cuándo valorar Signature Freckles.',
    citations: [ocu, aemps],
    lead: 'Con un lápiz de maquillaje para el rostro, dibuja unos pocos puntos sobre el puente de la nariz. Suaviza solo algunos con la yema del dedo limpio. Da un paso atrás y mírate con luz natural antes de añadir más.',
    edit({change, paragraph}) {
      change(/Para un efecto natural, evita puntos iguales[^<]+/, '¿Solo para hoy? El lápiz permite corregir el dibujo; el rotulador da precisión y los adhesivos sirven para probar un diseño ya hecho. Para unas pecas efecto sol, deja espacios libres en las mejillas. No necesitas broncearte.');
      change('Tres formas de crear freckles', '¿Qué producto elegir para pintar pecas?');
      paragraph('<strong>Lápiz o rotulador de pecas:',
        '<strong>Lápiz o rotulador de pecas:</strong> el lápiz difuminado queda suave incluso sin base. Con un rotulador de punta fina (freckle pen) puedes intercalar puntos más pequeños. Si quieres que aguanten una celebración, prueba antes el producto durante unas horas con tu maquillaje habitual.');
      paragraph('<strong>Sello o tinte:',
        '<strong>Sello, tinte o pecas adhesivas:</strong> gira el sello para no repetir el dibujo. Los adhesivos faciales son prácticos para un festival, pero dejan menos margen para elegir cada punto. Si buscas pecas que duren varios días, comprueba la duración y la forma de retirada del tinte cosmético facial en su envase.');
      change(/<p><strong>Micropigmentación:<\/strong>.*?<\/p>/,
        '<p id="precios-pecas"><strong>¿Cuánto cuesta cada opción?</strong> Para una sola ocasión, compara el precio de una aplicación de adhesivos con el de un lápiz que puedas reutilizar. Si te pintas las pecas cada mañana, valora también el tiempo que dedicas a retocarlas. La alternativa profesional de Nohuska es ' + shared(hub, 'Signature Freckles') + ': ' + estimate + '.</p>');
      change('Diferentes tamaños, intensidades y separaciones.', 'Alterna puntos nítidos con otros casi imperceptibles.');
      change('Distribución adaptada a rasgos y zonas del rostro.', 'Evita una línea recta de mejilla a mejilla. Deja huecos.');
      change('Diseño pensado para el tono asentado, no solo el primer día.', 'Revisa el color a la luz del día y al cabo de unas horas.');
      paragraph('Para un look sin apenas',
        'Si te gusta cambiar de estilo, el maquillaje te permite llevar solo un par de pecas hoy y un efecto sunkissed en los pómulos mañana. Si repites siempre el mismo dibujo, compara tu foto sin filtros con ' + example('un diseño real de Nohuska') + '. Antes de micropigmentar, puedes ajustar la distribución con Valentina.');
      change('No apliques mezclas caseras o tintes no indicados para el rostro.',
        'Evita la <a href="' + aemps + '">henna negra</a>, los tintes capilares y los espráis para raíces. Elige cosméticos específicos para el rostro.');
      paragraph('La protección solar sigue',
        'Mantén tu protección solar habitual. Si has visto un truco para hacerte pecas en redes, consulta los ' +
        '<a href="' + ocu + '">consejos de la OCU sobre pecas falsas</a> antes de probarlo.');
      paragraph('Para pintarte pecas, prueba',
        'Dibuja primero un pequeño grupo en la nariz y añade puntos más separados hacia las mejillas. Para que las pecas no parezcan estampadas, cambia la intensidad y evita colocar cada punto a la misma altura que en el otro lado.');
      paragraph('Sí. Prueba con maquillaje',
        'Sí. Prueba el dibujo con y sin colorete. Haz una foto de cada versión con la misma luz y sin filtros. Lleva la que te guste a la valoración: servirá para explicar las zonas que prefieres, no para predecir el tono final.');
      paragraph('Es semipermanente.',
        'Es semipermanente. A diferencia de las pecas maquilladas, las pecas tatuadas no se retiran con un limpiador. El tono cambia ' + shared(care, 'durante la curación') + ' y puede quedar pigmento residual.');
      change('Signature Freckles desde 190 € en Granollers y desde 199 € en Barcelona según zona y diseño. ', '');
      change('Valoración gratuita en Granollers.', 'Valoración gratuita en Barcelona ciudad o Granollers.');
    }
  },
  {
    url: care,
    title: 'Pecas micropigmentadas: duración, curación y cuidados',
    description: 'Qué cambia entre las pecas recién hechas y las cicatrizadas, cómo comparar fotos sin filtros, cuidados tras la sesión y cuándo consultar.',
    citations: [canal, aad],
    lead: '¿Tus pecas recién hechas se ven más oscuras de lo que imaginabas? El contraste inicial puede suavizarse. Para comparar, importa tanto la fecha de cada foto como la luz con la que se tomó.',
    edit({change, paragraph}) {
      change(/Las pecas del primer día no representan[^<]+/,
        'No hay una duración fija. El color de las pecas micropigmentadas puede atenuarse con el tiempo y dejar pigmento residual. Antes de decidir un retoque, espera a que la piel se haya recuperado y revisa el resultado con tu especialista.');
      paragraph('En pieles con mayor producción',
        'Que un punto se vea más claro durante la curación no significa que debas retocarlo. Si te preocupa una zona, anota cuándo has notado el cambio. En la revisión se puede comparar la distribución inicial con la que se aprecia una vez recuperada la piel.');
      change(/<ul class="checklist"><li>No manipules ni frotes.*?<\/ul>/,
        '<ul class="checklist"><li>Lávate las manos antes de tocar la zona y sigue las pautas de cuidado de tu cita.</li><li>No frotes la piel ni arranques las costras.</li><li>Durante la cicatrización evita el sol directo, la playa, la piscina y la sauna.</li><li>Si el enrojecimiento se extiende, el dolor aumenta o aparecen pus o fiebre, busca atención médica de inmediato.</li></ul>');
      paragraph('La exposición solar y determinados',
        'Consulta las recomendaciones de <a href="' + canal + '" lang="ca">Canal Salut</a> y las <a href="' + aad + '" hreflang="en">señales de alarma que describe la Academia Americana de Dermatología</a>. Una consulta estética no sustituye la atención sanitaria.');
      change('<div class="panel"><h3>Consulta desde Barcelona o España</h3>',
        '<div class="panel" id="precios-pecas"><h3>Antes de elegir una fecha</h3>');
      paragraph('La orientación inicial',
        'Si estás pensando en hacerte pecas, dinos si tienes previsto viajar o ir a la playa. La valoración es gratuita. Signature Freckles: ' + estimate + '.');
      paragraph('Valentina realiza Signature Freckles',
        'Con cita previa en Nohuska Beauty Lab. Pide una valoración gratuita con Valentina en ' + bcn('valoracion-gratuita') + ' o en ' + gra('valoracion-gratuita') + '. Puedes preguntar por el seguimiento y cómo planificar tu sesión antes de desplazarte.');
    }
  },
  {
    url: travel,
    title: 'Tatuaje de pecas en España: cómo organizar tu visita',
    description: '¿Viajas a Cataluña para hacerte pecas? Organiza tu valoración gratuita, el diseño y el seguimiento de Signature Freckles en Barcelona ciudad o Granollers.',
    lead: '¿Viajas para hacerte pecas? Antes de comprar billetes, elige entre Barcelona ciudad y Granollers. Puedes consultar el diseño de Signature Freckles con Valentina por WhatsApp y acordar una fecha para la valoración presencial.',
    edit({change, paragraph}) {
      paragraph('Las pecas naturales',
        'Antes de viajar, prueba a dibujar unas pocas pecas en la nariz y después añade algunas en las mejillas. Haz una foto de cada versión con luz natural. Es una forma sencilla de explicarnos si prefieres puntos aislados o una zona de mayor densidad.');
      paragraph('También importa el tono',
        'En el estudio revisamos sobre tu piel la distribución, el tamaño y el tono. La técnica manual Handpoke permite trabajar cada punto por separado. El dibujo previo te ayuda a decidir dónde quieres las pecas, pero no anticipa su tono exacto tras la curación.');
      change(/<div class="notice"><strong>¿Dónde reservar\?<\/strong>.*?<\/div>/,
        '<div class="notice" id="precios-pecas"><strong>¿Dónde reservar?</strong> Nohuska Signature Freckles: ' + estimate + '. Valoración personalizada gratuita en ambos estudios.</div>');
      change('Barcelona, Girona, Tarragona y Lleida.', '¿Qué estudio te conviene si viajas por Cataluña?');
      paragraph('Si buscas freckles en Catalunya',
        'Si vienes de Girona, Tarragona o Lleida, compara tu trayecto de ida y vuelta con estos dos destinos: ' +
        bcn('valoracion-gratuita', 'Carrer de Provença, 238, 08008 Barcelona (Eixample)') + ' o ' +
        gra('valoracion-gratuita', 'Avinguda Sant Esteve, 40, 08402 Granollers') + '. En ambos te atendemos con cita previa.');
      paragraph('Elige el estudio de Barcelona',
        '¿Te quedas pocos días? Antes de cerrar el viaje, pregunta si es posible coordinar la valoración y la sesión en una sola visita. Aclara también cómo se hará el seguimiento cuando hayas vuelto a casa.');
      paragraph('Si vienes desde otra provincia',
        'Si vienes para una boda, un festival o unas vacaciones de playa, coméntanos las fechas. El color de los primeros días no es el definitivo y hay que evitar el sol y los baños durante la curación. Si quieres elegir el efecto para un único día, puedes ' + shared(makeup, 'probar unas pecas de maquillaje') + '.');
      paragraph('Para comparar un trabajo',
        'Observa la distribución de los puntos en ' + example('este diseño de Nohuska') + '. El vídeo de esta página muestra las pecas recién hechas. Para comparar el antes y el después, pregunta cuánto tiempo ha pasado desde la sesión y busca la misma luz y distancia en las dos fotos.');
      paragraph('Sí. Puedes enviar fotografías',
        'Sí. Desde cualquier punto de España puedes enviar referencias y consultar disponibilidad. Confirma la ciudad y la fecha antes de viajar. Tanto el diseño definitivo como la micropigmentación se realizan en persona.');
      change(/<p lang="en">Looking.*?<\/p>/, ' <p lang="en">Planning a freckle tattoo in Spain? Signature Freckles starts at €199 in <a href="/en/freckles-tattoo-barcelona.html#valoracion-gratuita" data-cambio-sede="barcelona">Barcelona</a> and €190 in <a href="/en/freckles-tattoo-granollers.html#valoracion-gratuita" data-cambio-sede="granollers">Granollers</a>, depending on the area and design. Request a free consultation before you book your trip.</p>');
      change(/<p lang="en">For a natural.*?<\/p>/, ' <p lang="en">Cosmetic freckles can soften over time, but the pigment may not disappear completely. Try temporary makeup first if you only want the look for a day.</p>');
    }
  },
  {
    url: valles,
    title: 'Pecas semipermanentes en el Vallès Oriental | Nohuska',
    description: 'Micropigmentación de pecas para el Vallès Oriental en Granollers. Técnica manual Handpoke desde 190 € según zona y diseño. Valoración gratuita con Valentina.',
    lead: '¿Buscas pecas semipermanentes en el Vallès Oriental? En Granollers, Valentina diseña tus pecas a mano, sin plantillas. Signature Freckles desde 190 € según zona y diseño. La valoración es gratuita.',
    edit({change, paragraph}) {
      paragraph('Las pecas naturales',
        'Una concentración de pecas en la nariz puede dar un efecto muy distinto al de unos pocos puntos dispersos sobre los pómulos. En la prueba comparamos ambas opciones con tu piel al natural. Una vez elegido el dibujo, trabajamos punto a punto con la técnica manual Handpoke.');
      paragraph('Atendemos en Granollers',
        'Si vienes de Canovelles, Les Franqueses del Vallès, La Roca del Vallès o Cardedeu, puedes ' + gra('valoracion-gratuita', 'pedir una valoración gratuita en Granollers') + ' antes de desplazarte. Cuéntanos qué zona te gustaría destacar y si prefieres un efecto muy discreto o más visible.');
      paragraph('En el estudio de Nohuska',
        'En Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers. Si vienes desde Mollet del Vallès, La Garriga o Sant Celoni, pregunta si puedes coordinar la valoración y la sesión en una visita. Para ' + gra('reservar', 'reservar Signature Freckles en Granollers') + ', confirma el día y la hora por WhatsApp.');
      change(/<p lang="ca">Vols.*?<\/p>/, ' <p lang="ca">Vols pigues al nas o a les galtes? A Granollers fem micropigmentació de pigues a mà, des de 190 € segons la zona i el disseny. <a href="/ca/micropigmentacio-pigues-granollers.html#valoracion-gratuita" data-cambio-sede="granollers">Demana una valoració gratuïta</a> abans de venir.</p>');
      paragraph('Envíanos una fotografía',
        'Puedes traer una foto de las <a href="' + makeup + '?sede=granollers">pecas que te pintas</a> o una referencia del acabado que prefieres. Si tienes una fecha especial, consúltanos con antelación para planificar la sesión y los cuidados posteriores.');
    }
  }
];

function once(html, pattern, replacement) {
  const match = typeof pattern === 'string' ? pattern : html.match(pattern)?.[0];
  assert(match && html.split(match).length === 2, 'Snapshot inesperado: ' + String(pattern).slice(0,100));
  return html.replace(match, () => replacement);
}

const clean = str => str.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g,' ').trim();
function schema(text, main, page) {
  const data = JSON.parse(text);
  const find = type => data['@graph'].find(n => n['@type'] === type);
  const web = find('WebPage') || find('CollectionPage');
  assert.equal(web.url, origin + page.url);
  web.name = page.title;
  web.description = page.description;
  web.dateModified = '2026-12-27';
  const contextual = [...main.matchAll(/<a [^>]*?\bhref="(\/[^"]+)"/g)]
    .map(m => new URL(m[1],origin))
    .filter(u => u.pathname !== '/index.html')
    .map(u => origin + u.pathname + u.hash);
  web.relatedLink = [...new Set(contextual)];
  const article = find('Article');
  if (article) {
    article.description = page.description;
    article.dateModified = web.dateModified;
    article.citation = page.citations;
  }
  const service = find('Service');
  if (service) {
    const channels = [service.availableChannel].flat();
    service.provider = [...channels.map(channel => channel.serviceLocation), {'@id':origin + '/#valentina'}];
    for (const channel of channels) {
      const city = channel.serviceLocation['@id'] === origin + '/#business' ? 'granollers' : 'barcelona';
      channel.serviceUrl = origin + cityPath[city] + '#valoracion-gratuita';
    }
    if (page.url === valles || page.url === travel) service.description = page.description;
  }
  const faq = find('FAQPage');
  const current = [...main.matchAll(/<details><summary>([\s\S]+?)<\/summary>([\s\S]*?)<\/details>/g)];
  assert.equal(current.length,faq.mainEntity.length);
  faq.mainEntity = current.map(([,q,a]) => ({
    '@type':'Question', name:clean(q), acceptedAnswer:{'@type':'Answer',text:clean(a)}
  }));
  return '<script type="application/ld+json">' + JSON.stringify(data) + '</script>';
}

function format(original, page) {
  assert(original.includes('<link href="' + origin + page.url + '" rel="canonical"/>'));
  const block = /<main\b[^>]*>[\s\S]*?<\/main>/;
  let main = original.match(block)[0];
  const change = (pattern, str) => { main = once(main, pattern, str); };
  function paragraph(prefix, value) {
    const start = main.indexOf('<p>' + prefix);
    assert(start >= 0, 'No se ha encontrado: ' + prefix);
    change(main.slice(start,main.indexOf('</p>',start) + 4), '<p>' + value + '</p>');
  }
  const local = page.url === valles;
  change(/<p class="lead">.*?<\/p>/, '<p class="lead">' + page.lead + '</p>');
  const prices = local ? 'href="' + cityPath.granollers + '#precios" data-cambio-sede="granollers"' : 'href="#precios-pecas"';
  change(/<a class="btn btn--line" [^>]*>Ver precios<\/a>/,
    '<a class="btn btn--line" ' + prices + '>Ver precios</a>');
  page.edit({change, paragraph});
  if (!local) assert.equal(main.split('id="precios-pecas"').length,2);
  const site = local ? 'Granollers' : 'Granollers o Barcelona ciudad';
  main = main.replace(/<a [^>]*data-freckle-type="valoracion_pecas"[^>]*>/g, tag => {
    const href = tag.match(/ href="(https:\/\/wa\.me\/34624011715\?text=[^"]+)"/)[1];
    const old = new URL(href).searchParams.get('text');
    const ref = old.match(/\n\nReferencia: WEB-VALORACION-PECAS-[A-Z-]+$/)[0];
    const msg = 'Hola, Nohuska Beauty Lab. Quisiera pedir una valoración gratuita de pecas en ' +
      site + '. Me interesa Signature Freckles con Valentina. ¿Qué disponibilidad tenéis?';
    return tag.replace(href, 'https://wa.me/34624011715?text=' + encodeURIComponent(msg + ref));
  });
  const ld = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/;
  let out = once(original, block, main);
  out = once(out, ld, schema(out.match(ld)[1],main,page));
  out = once(out, /<title>[^<]+<\/title>/, '<title>' + page.title + '</title>');
  out = out.replace(/<meta content="[^"]*" (?:name|property)="(?:twitter:|og:)?(title|description)"\/>/g,
    (tag,key) => tag.replace(/content="[^"]*"/, 'content="' + page[key] + '"'));
  const preserved = html => html.match(/<(header|footer|nav|h1|button|style|video)\b[^>]*>[\s\S]*?<\/\1>|<(?:link|img|section|script src)\b[^>]*>/g);
  assert.deepEqual(preserved(out),preserved(original),page.url);
  return out;
}

function build(src,target) {
  assert.notEqual(path.resolve(src),path.resolve(target), 'El origen debe ser una copia independiente.');
  const changes = pages.map(page => {
    const file = page.url.slice(1);
    const input = fs.readFileSync(path.join(src,file),'utf8').replace(/\r/g,'');
    return [path.join(target,file),format(input,page)];
  });
  for (const [file,content] of changes) {
    fs.mkdirSync(path.dirname(file),{recursive:true});
    fs.writeFileSync(file,content);
  }
}
module.exports = {build};
