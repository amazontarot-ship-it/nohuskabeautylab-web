'use strict';

const fs = require('node:fs');
const path = require('node:path');

const file = 'tratamientos/limpieza-facial-barcelona.html';
const site = 'https://nohuska.com';
const url = site + '/' + file;
const title = 'Limpieza facial en Barcelona · K-Beauty 50 € | Nohuska';
const description = 'Limpieza facial coreana en Barcelona ciudad con cosmética vegana y masaje facial, cervical y capilar. K-Beauty: 50 €, unos 60 minutos. Cita por WhatsApp.';
const photo = '/assets/rediseno/img/skincare-kbeauty.jpg';
const alt = 'Limpieza con espuma y masaje facial durante el ritual K-Beauty de Nohuska';
const studio = '/tratamientos/micropigmentacion-barcelona.html#estudio-barcelona';
const valentina = '/valentina.html#valentina';
const guide = '/guias/limpieza-facial-coreana-que-es.html';
const breadcrumb = 'Limpieza facial en Barcelona';

const appointment = {
  id: 'reservar', intent: 'appointment', code: 'kbeauty', price: '50.00',
  name: 'Limpieza facial en Barcelona ciudad · K-Beauty Luxury Facial',
  action: 'Pedir cita de limpieza facial en Barcelona ciudad por WhatsApp',
  text: 'Hola, Nohuska. Quiero reservar una limpieza facial coreana vegana K-Beauty Luxury Facial de 50 € en Barcelona ciudad. ¿Qué disponibilidad tenéis?'
};
const valuation = {
  id: 'valoracion', intent: 'valuation', code: 'limpieza-facial', price: '0.00',
  name: 'Valoración gratuita de la piel en Barcelona ciudad',
  action: 'Pedir valoración gratuita de limpieza facial en Barcelona ciudad',
  text: 'Hola, Nohuska. Me gustaría solicitar una valoración gratuita para limpieza facial K-Beauty en Barcelona ciudad. ¿Qué disponibilidad tenéis?'
};
function whatsapp({code, text}) {
  const reference = 'WEB-' + code.toUpperCase() + '-BARCELONA-DIRECTO-O-DESCONOCIDO';
  return 'https://wa.me/34624011715?text=' + encodeURIComponent(text + '\n\nReferencia: ' + reference);
}

const faq = [
  ['¿Cuánto cuesta una limpieza facial en Barcelona y cuánto dura?',
   'En Nohuska Beauty Lab, K-Beauty Luxury Facial cuesta 50 € y dura unos 60 minutos. El precio incluye el masaje facial, cervical y capilar.'],
  ['¿La limpieza incluye extracción de puntos negros?',
   'Valentina valora tu piel antes de empezar. Si procede, realiza la extracción durante la limpieza. Si lo que buscas es retirar el vello fino del rostro, pregunta por el dermaplaning.'],
  ['¿Qué puedo consultar gratis antes de reservar?',
   'Puedes contarle a Valentina cómo notas tu piel y preguntarle qué ritual elegir. La valoración es gratuita y sin compromiso. Diseñar una rutina coreana para casa es un servicio aparte: K-Beauty Skin Consulting cuesta 35 €.'],
  ['¿Cómo pido cita en el estudio de Barcelona ciudad?',
   'Escribe por WhatsApp al +34 624 011 715, indica que quieres la limpieza facial en Barcelona ciudad y dinos qué días te van bien. Atendemos solo con cita previa y te indicamos cómo llegar por privado.']
];

const ref = id => ({'@id': id});
const city = {'@type': 'City', name: 'Barcelona'};
const place = {
  '@type': 'Place', ...ref(site + studio), name: 'Nohuska Beauty Lab · Estudio de Barcelona',
  containedInPlace: city
};
const business = ref(site + '/#business');
function service(contact, id, serviceType, detail) {
  const target = url + '#' + contact.id;
  return {
    '@type': 'Service', ...ref(url + '#' + id), name: contact.name, serviceType,
    description: detail, url: contact === appointment ? url : target,
    provider: business, areaServed: [city],
    availableChannel: {'@type': 'ServiceChannel', serviceLocation: place, serviceUrl: target},
    offers: {
      '@type': 'Offer', ...ref(url + '#' + id + '-oferta'), name: contact.name, url: target,
      price: contact.price, priceCurrency: 'EUR', itemOffered: ref(url + '#' + id),
      seller: business, availableAtOrFrom: ref(site + studio)
    },
    potentialAction: {
      '@type': 'CommunicateAction', name: contact.action, url: target,
      target: whatsapp(contact), recipient: business
    }
  };
}
function schema() {
  return {'@context': 'https://schema.org', '@graph': [
    service(appointment, 'service', 'Limpieza facial coreana vegana', description),
    service(valuation, 'valoracion', 'Valoración de la piel', faq[2][1]),
    {'@type': 'Organization', ...business, name: 'Nohuska Beauty Lab', url: site + '/', telephone: '+34624011715'},
    {'@type': 'Person', ...ref(site + '/#valentina'), name: 'Valentina', url: site + valentina,
      jobTitle: 'Fundadora de Nohuska Beauty Lab', worksFor: business},
    {'@type': 'BreadcrumbList', ...ref(url + '#breadcrumbs'), itemListElement: [
      {'@type': 'ListItem', position: 1, name: 'Inicio', item: site + '/'},
      {'@type': 'ListItem', position: 2, name: breadcrumb, item: url}
    ]},
    {'@type': 'FAQPage', ...ref(url + '#faq'), mainEntity: faq.map(([name, text]) => ({
      '@type': 'Question', name, acceptedAnswer: {'@type': 'Answer', text}
    }))},
    {
      '@type': 'WebPage', ...ref(url + '#webpage'), url, name: title, description,
      inLanguage: 'es', isPartOf: ref(site + '/#website'), publisher: business,
      dateModified: '2026-12-17', breadcrumb: ref(url + '#breadcrumbs'), spatialCoverage: city,
      primaryImageOfPage: {'@type': 'ImageObject', ...ref(url + '#primaryimage'), contentUrl: site + photo},
      mainEntity: ref(url + '#service'), mentions: [ref(site + '/#valentina'), ref(url + '#valoracion')],
      relatedLink: [site + studio, site + valentina, site + guide]
    }
  ]};
}

function button(contact, style, text, hero = false) {
  const id = hero ? ' id="' + contact.id + '"' : '';
  const position = (hero ? 'hero' : 'cierre') + '-facial-barcelona-' + contact.intent;
  return `<a${id} class="btn btn--${style}" data-fixed-consultation="" data-studio-city="barcelona" data-contact-intent="${contact.intent}" data-service="${contact.code}" data-cta-position="${position}" href="${whatsapp(contact)}">${text}</a>`;
}

function article() {
  return `<main class="indexed-article" id="main">
<section class="page-hero page-hero--bleed"><div class="container">
<div>
<nav aria-label="Ruta de navegación" class="crumbs"><ol><li><a href="/index.html">Inicio</a></li><li aria-current="page">${breadcrumb}</li></ol></nav>
<span class="label">K-Beauty Luxury Facial</span>
<h1>Limpieza facial en Barcelona</h1>
<p class="lead">En nuestro estudio de Barcelona ciudad, Valentina adapta la limpieza facial coreana a tu piel. <strong>50 € · unos 60 minutos</strong> con cosmética vegana y masaje facial, cervical y capilar.</p>
<div class="actions">${button(appointment, 'ink', 'Reservar por WhatsApp · 50 €', true)}${button(valuation, 'line', 'Valoración gratuita', true)}</div>
</div>
<figure class="photo"><img alt="${alt}" fetchpriority="high" width="525" height="664" src="${photo}"/></figure>
</div></section>
<section class="section" id="ritual"><div class="container content">
<h2>¿Qué incluye la limpieza de cutis?</h2>
<p>Antes de empezar, <a href="${valentina}">Valentina</a> te pregunta qué productos usas y cómo sientes la piel al lavarte la cara. Cuéntale si notas tirantez en las mejillas, brillo en la frente o puntos negros en la nariz. Con esa información elige la cosmética coreana vegana y adapta cada paso de la sesión.</p>
<p>El ritual incluye limpieza, exfoliación, extracción de puntos negros si procede, mascarilla e hidratación. El masaje de rostro, cervicales y cuero cabelludo forma parte de la cita, sin suplemento.</p>
<p>En Nohuska destinamos el <a href="/the-soul-of-nohuska.html">5 % de nuestros beneficios a la protección animal</a>.</p>
</div></section>
<section class="section section--alt" data-tone="alt" id="dermaplaning"><div class="container">
<h2>¿Con o sin dermaplaning?</h2>
<div class="steps">
<div class="step"><b>K-Beauty Luxury Facial · 50 €</b><span>Si buscas una higiene facial con masaje, elige este ritual. La exfoliación ya está incluida. Tampoco necesitas añadir dermaplaning para que Valentina valore si conviene hacer extracciones.</span></div>
<div class="step"><b>Silk Skin Ritual · 65 €</b><span>Si además quieres retirar el vello fino del rostro, puedes añadir dermaplaning a la limpieza (+15 €). Los 65 € son el precio total de la sesión. El complemento no se reserva por separado.</span></div>
</div></div></section>
<section class="section" id="faq"><div class="container content faq">
<h2>Tu primera cita en Barcelona</h2>
${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('\n')}
</div></section>
<section class="section section--alt" data-tone="alt"><div class="container">
<h2>Antes de venir</h2>
<div class="related"><a href="${guide}">Guía de la limpieza facial coreana →</a><a href="${studio}">El estudio de Barcelona ciudad →</a></div>
</div></section>
<p class="container booking-notice">Una consulta por WhatsApp no confirma una reserva. Acordaremos contigo el tratamiento, la fecha y la hora.</p>
<section class="cta"><div class="container">
<h2>¿Qué día te va bien?</h2>
<p>Pide cita por WhatsApp para tu limpieza facial en Barcelona ciudad. Si dudas entre los dos rituales, puedes empezar por la valoración gratuita.</p>
<div class="conversion-actions">${button(appointment, 'white', 'Pedir cita · 50 €')}${button(valuation, 'line-white', 'Consultar mi piel')}</div>
</div></section>
</main>`;
}

// Conservar la navegación, los controles de móvil y el consentimiento de la plantilla local.
function shared(html) {
  return html.replace(/<a\b[^>]*href="(?:tel:|https:\/\/wa\.me\/)[^"]*"[^>]*>/g, tag => {
    const contact = tag.includes('data-contact-intent="appointment"') ? appointment : valuation;
    return tag.replace(/data-service="[^"]+"/, 'data-service="' + contact.code + '"')
      .replace(/href="https:\/\/wa\.me\/[^"]+"/, 'href="' + whatsapp(contact) + '"');
  }).replace('<div class="footer-grid">', '<div class="footer-grid" data-nosnippet>')
    .replace('<li>Avinguda Sant Esteve, 40<br/>08402 Granollers</li>', '<li>Barcelona ciudad<br/>Indicaciones por WhatsApp</li>');
}

function render() {
  const template = fs.readFileSync(path.join(__dirname, '../tratamientos/pestanas-barcelona.html'), 'utf8').replace(/\r/g, '');
  const assets = template.match(/<meta [^>]+name="theme-color"[^>]*>[^]*?(?=<link [^>]+rel="canonical")/);
  const frame = template.match(/(<body\b[^>]*>[^]*?<\/header>)\s*<main\b[^]*?<\/main>\s*(<footer\b[^]*<\/html>)/);
  if (!assets || !frame) throw Error('Revisar la plantilla de tratamientos de Barcelona.');
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8"/>
<meta content="width=device-width,initial-scale=1" name="viewport"/>
<meta content="index,follow,max-image-preview:large,max-snippet:-1" name="robots"/>
<title>${title}</title>
<meta content="${description}" name="description"/>
${assets[0]}<link rel="preload" as="image" href="${photo}" fetchpriority="high"/>
<link href="/assets/rediseno/css/indexed.css" rel="stylesheet"/>
<link href="${url}" rel="canonical"/>
<meta content="${url}" property="og:url"/>
<meta content="${title}" property="og:title"/>
<meta content="${description}" property="og:description"/>
<meta content="website" property="og:type"/>
<meta content="es_ES" property="og:locale"/>
<meta content="Nohuska Beauty Lab" property="og:site_name"/>
<meta content="${site + photo}" property="og:image"/>
<meta content="${alt}" property="og:image:alt"/>
<meta content="summary_large_image" name="twitter:card"/>
<meta content="${title}" name="twitter:title"/>
<meta content="${description}" name="twitter:description"/>
<meta content="${site + photo}" name="twitter:image"/>
<meta content="${alt}" name="twitter:image:alt"/>
<script type="application/ld+json">${JSON.stringify(schema())}</script>
</head>
${shared(frame[1])}
${article()}
${shared(frame[2])}
`;
}

module.exports = {file, renderBase:render, render:()=>require('./men360.cjs').format(file,require('./refuerzo_local.cjs').format(file,render())), schema};
