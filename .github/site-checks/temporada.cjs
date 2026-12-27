'use strict';
// Campaña de Navidad: conserva las referencias WEB, los destinos y las clases de cada enlace.
const textos = [
  ['Prepara tu cita de belleza para Navidad en Granollers: lifting coreano, Natural Brow, cejas, higiene facial y valoraciones de micropigmentación.', 'Navidad, Fin de Año y Reyes en Granollers: lifting coreano con tinte vegano 55 €, Natural Brow™ 55 € o Korean Gaze™ 85 €. Consulta fechas por WhatsApp.'],
  ['Agenda noviembre–diciembre · Granollers', 'Agenda diciembre–enero · Granollers'],
  ['Prepara tu cita de noviembre o diciembre.', 'Prepara tu cita de Fin de Año o Reyes.'],
  ['Incluye limpieza facial vegana K-Beauty, masaje y masaje capilar.', 'K-Beauty vegana con masaje facial, cervical y capilar.'],
  ['Son alternativas al lifting, no un paso obligatorio antes de hacerlo. Para organizar tu cita, indica el acabado que buscas, la fecha en que quieres llevarlas y si ya tienes extensiones. Confirmaremos precio, tiempo de cita, disponibilidad y cuidados de la opción elegida antes de reservar.', 'La primera puesta de extensiones cuesta 55 € tanto pelo a pelo como en volumen. El relleno de 35 € es solo para trabajos de Nohuska. Cuéntanos qué acabado buscas, cuándo es tu evento y si ya llevas extensiones para orientarte antes de reservar.'],
  ['Efecto pelo a pelo desde 257 € o Powder Brows por 287 €.', 'Microblading 257 €, nanoblading 277 € o Powder Brows 287 €.'],
  ['Cejas, labios, freckles y micropigmentación capilar requieren una valoración individual. Revisamos piel o cuero cabelludo, trabajos anteriores, objetivo, proceso y cuidados antes de plantear una técnica o una fecha.', 'Para cejas, labios, pecas y micropigmentación capilar, la valoración es gratuita. Si tienes un evento, cuéntanos cuándo será. Tendremos en cuenta la cicatrización y los posibles repasos antes de acordar una fecha.'],
  ['Diseño, laminado y tinte trabajando tu pelo natural.', 'Visagismo, diseño, depilación, laminado y tinte híbrido.'],
  ['Curvatura y definición sobre tu pestaña natural.', 'Curvatura a medida y tinte vegano en tu pestaña natural.'],
  ['La disponibilidad cambia según la semana y el tratamiento. Indica por WhatsApp las fechas que te van bien y te confirmaremos los próximos huecos reales.', 'Para Navidad, Fin de Año o Reyes, indica por WhatsApp el tratamiento y dos fechas que te vayan bien. Te confirmaremos la disponibilidad antes de reservar.'],
  ['"Nohuska Korean Gaze"', '"Korean Gaze™ · 85 €"'],
  ['"Natural Brow"', '"Natural Brow™ · 55 €"'],
  ['"Lifting coreano y tinte de pestañas"', '"Lifting coreano con tinte vegano · 55 €"'],
  ['"Limpieza facial K-Beauty"', '"Limpieza facial K-Beauty · 50 €"'],
  ['"serviceType":["Diseño de cejas","Lifting de pestañas","Higiene facial","Valoración de micropigmentación"]', '"serviceType":["Laminado de cejas con tinte híbrido","Lifting coreano con tinte vegano","Korean Gaze™","Extensiones de pestañas","Higiene facial K-Beauty","Valoración de micropigmentación"]']
];
const fecha = ' ¿Qué disponibilidad tenéis?\nFecha preferida:';
const opciones = '\nTratamiento:\nPrimera opción de fecha:\nOtra fecha posible:';
const mensajes = {
  'navidad-korean-gaze': 'Quiero pedir cita en Granollers para Korean Gaze™ (85 €): Natural Brow™ y lifting coreano con tinte vegano.' + fecha,
  'navidad-natural-brow': 'Quiero pedir cita en Granollers para Natural Brow™ (55 €), laminado de cejas con tinte híbrido.' + fecha,
  'navidad-lifting': 'Quiero pedir cita en Granollers para el lifting coreano de pestañas con tinte vegano (55 €).' + fecha,
  'navidad-limpieza-facial': 'Me interesa la limpieza facial en Granollers: vegana K-Beauty con masaje facial, cervical y capilar (50 €).' + fecha,
  'navidad-micropigmentacion-cejas': 'Quiero una valoración gratuita de cejas en Granollers para elegir entre microblading (257 €), nanoblading (277 €) y Powder Brows (287 €).' + fecha,
  'navidad-freckles': 'Quiero una valoración gratuita en Granollers para Signature Freckles, pecas semipermanentes desde 190 €.' + fecha,
  'navidad-capilar': 'Quiero una valoración gratuita de micropigmentación capilar en Granollers.' + fecha,
  'navidad-tarjeta-regalo': 'Quiero consultar una tarjeta regalo de Navidad o Reyes en Granollers. ¿Qué opciones hay?',
  'navidad-orientacion': 'Me gustaría elegir un tratamiento en Granollers para un evento. ¿Podéis orientarme?\nFecha del evento:',
  'cierre-navidad-2026': 'Me gustaría consultar disponibilidad para una cita en Granollers.' + opciones,
  'reserva-navidad': 'Quisiera solicitar cita en Granollers.' + opciones
};
function season(h) {
  if (!h.includes('https://nohuska.com/navidad-2026.html" rel="canonical"')) return h;
  for (const [antes, despues] of textos) h = h.replaceAll(antes, despues);
  return h.replace(/<a\b[^>]*href="https:\/\/wa\.me\/34624011715\?text=[^"]+"[^>]*>/g, tag => {
    const pos = tag.match(/data-cta-position="([^"]+)"/)?.[1];
    const key = pos || (tag.includes('data-contact-intent="appointment"') ? 'reserva-navidad' : 'navidad-orientacion');
    if (!mensajes[key]) return tag;
    return tag.replace(/(\?text=)[^"]+?(?=%0A%0AReferencia%3A)/, '$1' + encodeURIComponent('Hola, Nohuska. ' + mensajes[key]));
  });
}
module.exports = season;
