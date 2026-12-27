'use strict';

// Última pasada editorial. Solo modifica texto y destinos dentro de <main>.
// Las tarifas, la disponibilidad y los contactos pertenecen a los generadores de cada sede.
const catalogue = '/tratamientos/guia-tratamientos-nohuska.html#bcn-';
const intro = 'Longitud, curvatura y volumen en perfecta armonía con tus ojos. Desde un acabado delicado y natural hasta una mirada más intensa y sofisticada.';
const edits = {
  'pestanas-granollers': [
    [intro, 'Si te gusta el largo de tus pestañas, el lifting realza su curva. Para añadir longitud o densidad, compara las extensiones clásicas y de volumen.'],
    ['En Nohuska, cada diseño se adapta a tu mirada, respetando la capacidad de soporte de tus pestañas naturales. La duración de la sesión depende de la técnica y el volumen elegido. Para mantener un resultado uniforme, se recomienda realizar un relleno cada 2–3 semanas.',
     'Para tu primera puesta en Granollers, reserva unos 90 minutos. Valentina adapta el largo y la curva a tu pestaña natural. Si ya llevas extensiones de Nohuska, valoramos el relleno a las 2–3 semanas según las fibras que conserves.'],
    ['href="/tratamientos/extensiones-pestanas-granollers.html" style="text-decoration:inherit">Extensiones de pestañas</a>',
     'href="/tratamientos/extensiones-pestanas-granollers.html#primera-puesta" style="text-decoration:inherit">Extensiones de pestañas</a>']
  ],
  'extensiones-pestanas-granollers': [
    [intro, '¿Buscas unas pestañas que parezcan tuyas? El pelo a pelo clásico da longitud con un acabado ligero. Para un efecto máscara, valora el volumen.'],
    ['En Nohuska, cada diseño se adapta a tu mirada, respetando la capacidad de soporte de tus pestañas naturales.',
     'Para tu primera puesta, Valentina elige contigo el largo y la curva que admite tu pestaña natural.'],
    ['Escríbenos qué quieres mejorar y qué día te va bien.', 'Dinos si es tu primera puesta o si ya llevas extensiones.']
  ],
  'lifting-pestanas-granollers': [
    ['Realza tus pestañas naturales con hidratación incluida y curvatura personalizada.',
     'Curva a medida para tus pestañas naturales. Con o sin tinte, incluimos hidratación.'],
    ['En Nohuska, Lash Lift y lifting de pestañas se refieren al mismo protocolo coreano.',
     'En Nohuska, el lifting coreano de pestañas (Korean lash lift) trabaja sin extensiones.'],
    ['Una mirada bonita también merece un cuidado excepcional. Sigue estas recomendaciones para prolongar el resultado y mantener tus pestañas naturales en buenas condiciones.',
     '¿Cuándo puedes volver a usar máscara o mojarte las pestañas? Sigue las pautas que te dé Valentina al terminar el lifting y consulta tus dudas antes de repetirlo.']
  ],
  'nohuska-natural-brow-granollers': [
    ['El laminado trabaja el pelo existente, sin micropigmentación. La forma y la intensidad se adaptan a cada ceja; el resultado y su duración dependen del pelo y de los cuidados.',
     'El laminado de cejas orienta el pelo que ya tienes y puede dar un aspecto más poblado sin agujas. No crea pelo en los huecos. El resultado depende del vello y los cuidados.'],
    ['Si tienes las cejas rebeldes y quieres conservar tu color, mira cómo queda el',
     'Si tus cejas se despeinan y te gusta su color, mira cómo queda el'],
    ['Si las puntas son claras y buscas más definición, compara el',
     'Si las puntas son claras, compara el'],
    ['Escríbenos qué quieres mejorar y qué día te va bien.', '¿Quieres ordenar el pelo, añadir color o ambas cosas?']
  ],
  'pestanas-valles-oriental': [
    ['¿Quieres realzar tus pestañas o darles más volumen? Compara los acabados, los precios y la duración de la cita antes de venir al estudio de Granollers.',
     '¿Lifting coreano o extensiones de pestañas? Compara el acabado, el precio y el tiempo de cada cita antes de venir al estudio de Granollers.'],
    ['Descubre el poder de tu mirada', 'Compara técnicas y precios'],
    ['Los tiempos corresponden a la cita, no a la duración del resultado. Confirma disponibilidad antes de organizar el desplazamiento.',
     'Los tiempos son de la cita. Si vienes por primera vez, dinos si buscas curvar tus pestañas o añadir longitud con extensiones.'],
    ['Reserva extensions de pestanyes a Granollers: pèl a pèl o volum per 55 €',
     'Demana cita a Granollers: primera posada d’extensions pèl a pèl o de volum per 55 €']
  ],
  'cejas-valles-oriental': [
    ['Natural Brow™ combina diseño, laminado y tinte sobre el pelo existente, sin micropigmentación.',
     'Natural Brow™ combina diseño, depilación, laminado y tinte híbrido sobre el pelo existente.'],
    ['>Natural Brow con tinte</a>', '>Natural Brow™ con tinte híbrido</a>'],
    ['Lifting de cejas es una búsqueda habitual para referirse al laminado, que orienta y ordena temporalmente el pelo existente.',
     'Sí. El lifting o laminado de cejas ordena el pelo rebelde sin agujas. Puedes conservar tu tono o añadir tinte híbrido.'],
    ['Si et falten pèls, pots demanar una valoració de microblading o nanoblading a Granollers abans de desplaçar-te.',
     'Vols ordenar les celles sense tenyir-les? Demana un laminat de celles sense tint a Granollers.']
  ],
  'micropigmentacion-valles-oriental': [
    ['Si buscas cejas pelo a pelo, compara las', 'Si tienes huecos en las cejas, compara las'],
    ['antes de solicitar cita. Si solo quieres ordenar o dar color al pelo existente, el',
     'para un efecto pelo a pelo. Si quieres ordenar el vello sin agujas, el'],
    ['son opciones sin micropigmentación; Natural Brow no es una técnica de pigmentación.',
     'permiten definir la forma sin micropigmentar. Puedes elegir laminado sin tinte o Natural Brow™ con color.']
  ],
  'pestanas-barcelona': [
    ['El lifting coreano curva tu pestaña natural.', 'El lifting coreano (lash lift) curva tu pestaña natural.'],
    ['Si buscas longitud o densidad, compara', 'Para un acabado natural o efecto máscara, compara'],
    ['href="/tratamientos/lifting-pestanas-granollers.html">Lifting coreano y tinte',
     'href="#tarifas-pestanas">Lifting con o sin tinte'],
    ['href="/tratamientos/nohuska-korean-gaze-granollers.html">Nohuska Korean Gaze™',
     'href="#korean-gaze">Nohuska Korean Gaze™'],
    ['Consulta fechas para tu cita en Barcelona ciudad.', 'Consulta qué días te puede atender Valentina en Provença.']
  ],
  'micropigmentacion-cejas-barcelona': [
    ['Las dos son técnicas manuales que dibujan trazos parecidos al pelo. No decidimos por el nombre comercial: el nombre «nano» no garantiza por sí solo un trazo más fino, más natural o más duradero. Elegimos después de ver tu piel, cuánto pelo natural tienes, su dirección y si hay pigmento anterior.',
     'Si te maquillas la cola de la ceja para cubrir huecos, el microblading permite definirla pelo a pelo. En nanoblading manual, Valentina dibuja trazos ultrafinos entre los pelos. Para elegir, revisamos la piel, la dirección del vello y el pigmento de trabajos anteriores.'],
    ['href="/tratamientos/powder-brows-granollers.html"', 'href="#bcn-powder-brows"'],
    ['Y si tu piel es grasa, sensible o ya tiene un trabajo previo, lo comentamos en la valoración: son factores que pueden condicionar qué técnica encaja.',
     'La técnica mixta combina trazos y sombreado. Si tu piel es grasa o sensible, coméntalo en la valoración antes de elegir.'],
    ['También puedes comparar <a href="'+catalogue+'laminado-sin-tinte">tinte y laminado</a>.',
     '¿Prefieres <a href="'+catalogue+'laminado-sin-tinte">laminado sin tinte</a> o <a href="'+catalogue+'natural-brow-con-tinte">Natural Brow™ con color</a>?'],
    ['Más casos y la comparativa completa de técnicas en la <a href="/tratamientos/micropigmentacion-cejas-granollers.html">guía de micropigmentación de cejas</a>.',
     'Antes de pedir cita, compara <a href="#precios-cejas-barcelona">técnicas y condiciones en Barcelona</a>.'],
    ['href="/tratamientos/micropigmentacion-cejas-granollers.html">Guía completa de micropigmentación de cejas',
     'href="'+catalogue+'natural-brow-con-tinte">Natural Brow™ en Barcelona'],
    ['href="/tratamientos/micropigmentacion-cejas-granollers.html#resultado-nanoblading" style="color:inherit;text-decoration:inherit">resultados de Marina y Marisa',
     'href="/resultados.html#resultado-1" style="color:inherit;text-decoration:inherit">resultados de Marina']
  ]
};

// Los pasos anteriores pueden comprobar también el fragmento ya publicado.
function updatedCopy(file, text) {
  const slug = /^tratamientos\/([a-z0-9-]+)\.html$/.exec(file)?.[1];
  return edits[slug]?.reduce((s,[from,to]) => s.replaceAll(from,to), text) ?? text;
}

function format(file, html) {
  const main = html.match(/<main\b[^]*?<\/main>/)?.[0];
  if (!main) return html;
  const body = updatedCopy(file, main);
  if (body === main) return html;

  // Solo ajustar destinos editoriales cambiados. Conservar «Prefiero Granollers»
  // y cualquier relación de la página que no proceda de estos enlaces.
  const base = 'https://nohuska.com/' + file;
  const links = s => new Set([...s.matchAll(/<a\b[^>]* href="([/#][^"]*)"/g)]
    .map(m => new URL(m[1], base).href));
  const before = links(main), after = links(body);
  const added = [...after].filter(url => !before.has(url));
  const answers = new Map([...body.matchAll(/<details\b[^>]*><summary>([^<]*)<\/summary><p\b[^>]*>([^]*?)<\/p><\/details>/g)]
    .map(([,q,a]) => [q, a.replaceAll('</p><p>', ' ').replace(/<[^>]+>/g, '')]));
  return html.replace(main, () => body).replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)<\/script>/g, (block,open,raw) => {
    const data = JSON.parse(raw);
    for (const node of data['@graph'] || [data]) {
      if (node['@type'] === 'FAQPage') {
        for (const q of node.mainEntity) if (answers.has(q.name)) q.acceptedAnswer.text = answers.get(q.name);
      }
      if (node['@type'] === 'WebPage' && node.relatedLink) {
        const keep = node.relatedLink.filter(url => !before.has(url) || after.has(url));
        node.relatedLink = [...new Set([...keep, ...added])];
      }
    }
    return open + JSON.stringify(data).replaceAll('<', '\\u003c') + '</script>';
  });
}

module.exports = {format, updatedCopy};
