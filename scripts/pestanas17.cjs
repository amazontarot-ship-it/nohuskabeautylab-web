'use strict';

// La colocación, el mantenimiento y la retirada son servicios distintos.
const detail = 'tratamientos/extensiones-pestanas-granollers.html';
const granollers = 'tratamientos/pestanas-granollers.html';
const barcelona = 'tratamientos/pestanas-barcelona.html';
const valles = 'tratamientos/pestanas-valles-oriental.html';
const descriptions = {
  [detail]: 'Extensiones de pestañas en Granollers. Primera puesta pelo a pelo o de volumen: 55 € en unos 90 min. Click Lash: 35 € en unos 30 min. Solo con cita previa.',
  [granollers]: 'Pestañas en Granollers: lifting coreano desde 45 €, tinte 10 €, Korean Gaze™ 85 €. Extensiones pelo a pelo o de volumen: primera puesta 55 €. Click Lash 35 €.',
  [barcelona]: 'Extensiones de pestañas en Barcelona ciudad: primera puesta pelo a pelo o de volumen 55 €, Click Lash 35 €. Lifting coreano desde 45 €. Solo con cita previa.',
  [valles]: 'Pestañas en Granollers, Vallès Oriental: primera puesta pelo a pelo o de volumen 55 €, Click Lash 35 € y lifting coreano desde 45 €. Solo con cita previa.'
};
const edits = new Map([
  [detail, [
    ['Click Lash 35 € en unos 30 min. Pelo a pelo o volumen 55 € en unos 90 min.',
     'Click Lash: 35 € en unos 30 min. Primera puesta pelo a pelo o de volumen: 55 € en unos 90 min.'],
    ['La duración de la sesión depende de la técnica y el volumen elegido. Para mantener un resultado uniforme, se recomienda realizar un relleno cada 2–3 semanas.',
     'Si llevas extensiones pelo a pelo o de volumen, valoramos el relleno a las 2–3 semanas.'],
    ['Reserva directamente por WhatsApp: ', 'Puesta rápida: '],
    [' (unos 30 minutos), <a', ' (unos 30 minutos). Primera puesta: <a'],
    ['Es un plazo similar al que puede pasar hasta el primer relleno de las extensiones convencionales (2–3 semanas).',
     'La cita para colocarlas dura unos 30 minutos.'],
    ['¿Puedo venir si ya llevo extensiones?</summary><p>Sí. Cuéntanos cuándo te las pusiste y cómo las notas.',
     '¿Cuánto cuesta rellenar o retirar las extensiones?</summary><p>Cuéntanos cuándo te las pusiste y cómo las notas.'],
    ['Son servicios para quien ya lleva extensiones.', 'La retirada no incluye colocar extensiones nuevas.'],
    [' antes de venir. Consulta las <a', ' antes de venir. En <a href="/' + barcelona + '#tarifas-pestanas">Barcelona ciudad</a> ofrecemos las mismas técnicas y precios. Solo con cita previa. Consulta las <a']
  ]],
  [granollers, [
    ['Para mantener las extensiones pelo a pelo o de volumen, solemos recomendar un ',
     'Para pelo a pelo o volumen, valoramos un '],
    [' cada 2–3 semanas, según tu pestaña y los cuidados.',
     ' a las 2–3 semanas. Si prefieres quitarlas, la <a href="/' + detail + '#retirada">retirada de extensiones</a> cuesta 15 €.']
  ]],
  [barcelona, [
    ['¿Prefieres extensiones? La primera puesta incluye el efecto Fox Eye, Cat Eye, Anime o Medusa.',
     '¿Prefieres extensiones de pestañas? La primera puesta pelo a pelo o de volumen cuesta 55 € e incluye el efecto Fox Eye, Cat Eye, Anime o Medusa.'],
    ['También atendemos en Granollers.', 'En Granollers ofrecemos las mismas técnicas y precios.'],
    ['¿Cuánto tiempo reservo y cuánto cuesta?', '¿Cuánto cuestan el lifting y las extensiones de pestañas en Barcelona?'],
    [': unos 30 minutos (35 €). Primera puesta ', ': 35 € en unos 30 minutos, con un resultado de unas dos semanas. Primera puesta '],
    [': unos 90 minutos (55 €).', ': 55 € en unos 90 minutos. Si ya llevas extensiones, el relleno cuesta 35 € y la retirada, 15 €.']
  ]],
  [valles, [
    ['Nohuska valora las extensiones que llevas antes de confirmar el ',
     'La <a href="/' + detail + '#precios">primera puesta pelo a pelo o de volumen</a> cuesta 55 €. Si ya llevas extensiones, valoramos el ']
  ]]
]);
const pages = new Set(edits.keys());

// Usar la misma clasificación también en las ofertas incluidas en la carta.
const facts = {
  'pelo-a-pelo': ['Primera puesta', 'Primera puesta de extensiones de pestañas pelo a pelo: 55 €, unos 90 minutos.'],
  'volumen': ['Primera puesta', 'Primera puesta de extensiones de pestañas de volumen: 55 €, unos 90 minutos.'],
  'click-lash': ['Colocación rápida', 'Click Lash: 35 € en unos 30 minutos. El resultado suele durar unas dos semanas.'],
  'relleno': ['Mantenimiento', 'Relleno de extensiones existentes: 35 €. Se valora a las 2–3 semanas.'],
  'retirada': ['Retirada', 'Solo retirada de extensiones existentes: 15 €. No incluye una nueva puesta.'],
  'valoracion-gratuita': ['Valoración', 'Orientación gratuita para elegir la técnica. No incluye colocación.']
};
function describe(offer) {
  const fact = facts[offer.url.split('#')[1]];
  if (fact) [offer.category, offer.description] = fact;
}
const plain = s => s.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').replace(/\s+([.,;:!?])/g,'$1').trim();

function format(file,h) {
  if (!pages.has(file)) return h;
  const desc = descriptions[file];
  const related = new Set();
  const original = h.match(/<main\b[^]*?<\/main>/)[0];
  let main = original;
  for (const [from,to] of edits.get(file)) {
    if (!main.includes(to)) {
      if (!main.includes(from)) throw Error(file + ': revisar ' + from);
      main = main.replace(from,to);
    }
    for (const [,path] of to.matchAll(/<a href="(\/[^"]+)"/g)) related.add('https://nohuska.com' + path);
  }
  h = h.replace(original, () => main);
  h = h.replace(/<meta\b[^>]*(?:name|property)="(?:og:|twitter:)?description"[^>]*>/g,
    tag => tag.replace(/content="[^"]*"/, 'content="' + desc + '"'));
  return h.replace(/(<script type="application\/ld\+json">)([^]*?)(<\/script>)/, (_,open,raw,close) => {
    const data = JSON.parse(raw);
    const nodes = data['@graph'];
    const page = nodes.find(n => n['@type'] === 'WebPage');
    page.description = desc;
    page.dateModified = '2026-12-17';
    page.relatedLink = [...new Set([...page.relatedLink, ...related])];
    const faq = nodes.find(n => n['@type'] === 'FAQPage');
    const pairs = [...main.matchAll(/<details\b[^>]*>\s*<summary[^>]*>([^]*?)<\/summary>([^]*?)<\/details>/g)];
    if (pairs.length !== faq.mainEntity.length) throw Error(file + ': revisar FAQ');
    pairs.forEach(([,q,a],i) => {
      faq.mainEntity[i].name = plain(q);
      faq.mainEntity[i].acceptedAnswer.text = plain(a);
    });
    const services = nodes.filter(n => n['@type'] === 'Service');
    if (file === detail) {
      for (const service of services.filter(s => s.offers)) {
        describe(service.offers);
        if (['relleno','retirada'].includes(service.url.split('#')[1])) {
          service.description = service.offers.description;
          service.serviceType = service.name;
        }
      }
    } else if (file === granollers) {
      const placements = page.mentions.find(c => c['@id'].endsWith('#catalogo-colocacion'));
      placements.itemListElement.forEach(describe);
    } else {
      const mainService = services.find(s => s['@id'].endsWith('#service'));
      mainService.description = desc;
      mainService.serviceType = [...new Set([...mainService.serviceType, 'Extensiones de pestañas de volumen'])];
      if (file === barcelona) {
        mainService.offers.forEach(describe);
        for (const service of services) {
          const fact = facts[service.url.split('#')[1]];
          if (fact) service.description = fact[1];
        }
      }
    }
    return open + JSON.stringify(data) + close;
  });
}
module.exports = {pages,format,descriptions};
