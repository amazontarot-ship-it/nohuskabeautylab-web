'use strict';

// Build from the untouched Spanish site. A changed input must be reviewed, not silently skipped.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const origin = 'https://nohuska.com';
const bcn = '/tratamientos/freckles-barcelona.html';
const gra = '/tratamientos/micropigmentacion-pecas-granollers.html';
const central = '/tratamientos/micropigmentacion-granollers.html';
const carta = '/tratamientos/carta-barcelona.html';
const facial = [
  {
    file: 'tratamientos/micropigmentacion-blush-granollers.html', id: 'blush', name: 'Blush facial',
    description: 'Blush facial en Granollers desde 297 €. Micropigmentación de las mejillas para un efecto de colorete semipermanente. Valoración gratuita en Nohuska.',
    before: 'Una técnica facial pensada para aportar un efecto rubor suave, frescura y luminosidad.',
    after: 'El Blush facial aporta un rubor suave a las mejillas, a diferencia del Lip Blush, que da color a los labios.'
  },
  {
    file: 'tratamientos/facial-contouring-granollers.html', id: 'contouring', name: 'Facial Contouring',
    description: 'Facial Contouring en Granollers desde 350 €. Micropigmentación de contorno con luces y sombras suaves. Valoración personalizada gratuita en Nohuska.',
    before: 'Micropigmentación estratégica que utiliza matices de luz y sombra para aportar dimensión, definición y equilibrio visual al rostro sin crear líneas de maquillaje visibles.',
    after: 'El contorno semipermanente utiliza matices de luz y sombra para definir visualmente tus facciones sin modificar la estructura del rostro.'
  },
  {
    file: 'tratamientos/camuflaje-ojeras-granollers.html', id: 'ojeras', name: 'camuflaje de ojeras',
    description: 'Micropigmentación estética de ojeras en Granollers desde 297 €. Valoración gratuita en Nohuska para estudiar si el camuflaje es adecuado en tu caso.',
    before: 'No todas las ojeras tienen la misma causa ni responden al mismo tratamiento.',
    after: 'La micropigmentación estética busca suavizar el contraste de color. No todas las ojeras son adecuadas para el camuflaje.'
  }
];
const files = ['resultados.html', 'barcelona.html', 'tratamientos/micropigmentacion-barcelona.html',
  central.slice(1), ...facial.map(entry => entry.file)];

function once(html, original, replacement) {
  assert.equal(html.split(original).length, 2, 'Se esperaba un solo fragmento: ' + original);
  return html.replace(original, () => replacement);
}

function link(href, label, changeCity = false) {
  return '<a href="' + href + '" style="color:inherit;text-decoration:inherit"' +
    (changeCity ? ' data-cambio-sede="barcelona"' : '') + '>' + label + '</a>';
}

function related(page, ...paths) {
  page.relatedLink = [...new Set([...(page.relatedLink || []), ...paths.map(p => origin + p)])];
}

function treatment(html, graph, page, entry, granollers) {
  const {id, name, description, before, after} = entry;
  const granPrice = central + '#tarifa-' + id;
  const bcnPrice = carta + '#tarifa-' + id;
  const row = granollers.split('id="tarifa-' + id + '"')[1].split('</li>')[0];
  const price = row.match(/>Desde (\d+) €<\/a>/)[1];
  assert(description.includes('desde ' + price + ' €') && html.includes('desde ' + price + ' €'), entry.file);
  html = once(html, before, after);
  if (id === 'blush') {
    // Let narrow screens wrap the long word without imposing a line break on desktop.
    html = once(html, '<h1>Micropigmentación Blush</h1>', '<h1>Micropigmen&shy;tación Blush</h1>');
    html = once(html, '<h2>Preguntas frecuentes sobre la micropigmentación Blush</h2>',
      '<h2>Preguntas frecuentes sobre la micropigmen&shy;tación Blush</h2>');
  }
  html = once(html, central + '#carta">Ver precios', granPrice + '">Ver precios');
  const location = graph.find(node => node['@type'] === 'FAQPage').mainEntity
    .find(q => q.name === '¿Dónde se realiza?').acceptedAnswer;
  const answer = 'En Nohuska Beauty Lab, Avinguda Sant Esteve, 40, Granollers, con cita previa. ' +
    'Si prefieres Barcelona, consulta la ' + link(bcnPrice, 'tarifa de ' + name + ' en Barcelona', true) + '.';
  html = once(html, location.text, answer);
  location.text = answer.replace(/<[^>]+>/g, '');
  const service = graph.find(node => node['@type'] === 'Service');
  // The offer is for the treatment itself; the preliminary assessment is free.
  if (id === 'ojeras') service.name = 'Camuflaje de ojeras en Granollers';
  service.description = description;
  service.offers = {
    '@type': 'Offer', name: service.name + ' · desde ' + price + ' €', url: origin + granPrice,
    priceSpecification: {'@type': 'PriceSpecification', minPrice: Number(price), priceCurrency: 'EUR'}
  };
  const button = html.match(/<a [^>]+id="valoracion-gratuita"[^>]*>/)[0];
  const whatsapp = button.match(/href="([^"]+)"/)[1];
  const url = new URL(whatsapp);
  assert.equal(url.origin + url.pathname, 'https://wa.me/34624011715');
  assert(url.searchParams.get('text').includes('WEB-' + id.toUpperCase() + '-GRANOLLERS-'));
  service.potentialAction = {
    '@type': 'CommunicateAction', name: 'Pedir valoración gratuita de ' + name + ' en Granollers',
    target: whatsapp
  };
  related(page, granPrice, bcnPrice);
  return html;
}

function render(file, source, granollers) {
  const ld = source.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
  const data = JSON.parse(ld);
  const graph = data['@graph'];
  const page = graph.find(item => ['WebPage', 'CollectionPage'].includes(item['@type']));
  const original = source.match(/<main\b[^>]*>[\s\S]*?<\/main>/)[0];
  let html = original;
  const entry = facial.find(item => item.file === file);
  if (entry) {
    html = treatment(html, graph, page, entry, granollers);
    // Keep the description, Open Graph and Twitter cards consistent.
    const meta = 'content="' + page.description + '"';
    assert.equal(source.split(meta).length, 4, file);
    source = source.replaceAll(meta, 'content="' + entry.description + '"');
    page.description = entry.description;
  } else if (file === 'resultados.html') {
    // Without a selected studio retain the existing city selector. No location inferred from a photograph.
    for (const [city, destination] of [['barcelona', bcn], ['granollers', gra]]) {
      html = once(html, 'data-href-' + city + '="/pecas/index.html?sede=' + city + '#estudios-pecas"',
        'data-href-' + city + '="' + destination + '#signature-freckles"');
    }
    const example = graph.find(node => node['@type'] === 'ItemList').itemListElement
      .find(node => node.url === origin + '/resultados.html#resultado-10').item;
    assert.equal(example.name, 'Signature Freckles');
    example.caption = 'Signature Freckles de Nohuska: pecas de distintos tamaños sobre el puente de la nariz y las mejillas';
  } else if (file === 'barcelona.html') {
    html = once(html, 'Elegimos juntas distribución e intensidad. También puedes pedir un lunar de belleza por 69 €.',
      'En la ' + link(bcn + '#valoracion-gratuita', 'valoración gratuita') +
      ' elegimos la distribución y la intensidad. También puedes pedir un ' + link(bcn + '#beauty-spot', 'lunar de belleza por 69 €') + '.');
    html = once(html, 'WEB-FRECKLES-BARCELONA-BARCELONA-', 'WEB-SIGNATURE-FRECKLES-BARCELONA-');
    html = once(html, 'data-service="freckles-barcelona"',
      'data-service="signature-freckles" data-freckle-type="signature_freckles" data-freckle-location="barcelona"');
    related(page, bcn + '#signature-freckles', bcn + '#valoracion-gratuita', bcn + '#beauty-spot');
  } else if (file === 'tratamientos/micropigmentacion-barcelona.html') {
    html = once(html, bcn + '#cita-pecas">pecas</a>', bcn + '#cita-pecas">pecas hiperrealistas</a>');
    html = once(html, link(bcn + '#precios', 'Ver zonas y pedir valoración en Barcelona'),
      link(bcn + '#valoracion-gratuita', 'Pedir valoración gratuita en Barcelona'));
    html = once(html, 'Para mejillas, contorno y ojeras, consulta la <a href="' + carta + '#rostro">micropigmentación facial en Barcelona</a>.',
      'La <a href="' + carta + '#rostro">micropigmentación facial en Barcelona</a> también incluye ' +
      link(carta + '#tarifa-blush', 'Blush para las mejillas') + ', ' +
      link(carta + '#tarifa-contouring', 'Facial Contouring') + ' y ' +
      link(carta + '#tarifa-ojeras', 'camuflaje de ojeras') + '.');
    const channel = graph.find(node => node['@type'] === 'Service').availableChannel
      .find(node => node.serviceUrl === origin + bcn + '#valoracion');
    channel.serviceUrl = origin + bcn + '#valoracion-gratuita';
    related(page, bcn + '#valoracion-gratuita', bcn + '#beauty-spot', carta + '#rostro');
  } else if (file === central.slice(1)) {
    html = once(html, 'Descubre Signature Freckles, la técnica de pecas de autor',
      'Descubre ' + link(gra, 'Signature Freckles') + ', la técnica de pecas de autor');
    html = once(html, 'antes de solicitar tu valoración.',
      'antes de ' + link(gra + '#valoracion-gratuita', 'solicitar tu valoración') + '.');
    html = once(html, 'Disfruta de ese efecto sin necesidad de recrearlo diariamente con maquillaje.',
      'Compara el ' + link('/pecas/como-tener-pecas-naturales.html?sede=granollers', 'maquillaje de pecas con las pecas semipermanentes') + '.');
    html = once(html, 'En Granollers y Barcelona ciudad, Valentina diseña tu lunar de belleza antes de micropigmentarlo.',
      'Diseñamos contigo tu lunar de belleza. Estas son las tarifas de Granollers; ' +
      link(bcn + '#beauty-spot', 'consulta las de Barcelona', true) + '.');
    html = once(html, '<h3>Dónde traen suerte</h3>', '<h3>El significado simbólico de cada zona</h3>');
    related(page, gra + '#valoracion-gratuita', '/pecas/como-tener-pecas-naturales.html');
  }
  page.dateModified = '2026-12-27';
  source = once(source, original, html);
  return once(source, ld, JSON.stringify(data).replaceAll('<', '\\u003c'));
}

function build(src, target) {
  const read = file => fs.readFileSync(path.join(src, file), 'utf8');
  const granollers = read(central.slice(1));
  const pages = files.map(file => [file, render(file, read(file), granollers)]);
  for (const [file, html] of pages) {
    const out = path.join(target, file);
    fs.mkdirSync(path.dirname(out), {recursive: true});
    fs.writeFileSync(out, html, 'utf8');
  }
  return files;
}

module.exports = {build, files};
