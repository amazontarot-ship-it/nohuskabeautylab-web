'use strict';

const site = 'https://nohuska.com/';
const contact = 'contacto.html';
const bcn = 'tratamientos/freckles-barcelona.html';
const hub = 'tratamientos/micropigmentacion-barcelona.html';
const gran = 'tratamientos/micropigmentacion-pecas-granollers.html';
const spain = 'tratamientos/freckles-espana.html';
const care = 'guias/micropigmentacion-pecas-curacion-cuidados.html';
const pages = new Set([contact,bcn,hub,gran,spain,care]);
const booking = bcn+'#cita-pecas';
const link = label => '<a href="/'+booking+'">'+label+'</a>';
const ref = file => ({'@id':site+file});
const answer = 'En el estudio de Nohuska Beauty Lab en Barcelona ciudad, Valentina diseña y micropigmenta tus pecas a mano con la técnica Handpoke. '+link('Pide tu cita de pecas en Barcelona')+' y te facilitaremos la dirección por privado.';

function content(file,body) {
  switch (file) {
    case contact:
      return body.replace('Pide cita en <a id="cita-barcelona"', 'Elige tu estudio en <a id="cita-barcelona"')
        .replace('>Mismas tarifas</a>.','>Mismas técnicas y tarifas</a> en ambos.')
        .replace('La dirección de Barcelona se facilita por privado.', 'Valentina te facilita por privado la dirección del estudio de Barcelona ciudad.');
    case bcn:
      // El mapa y las opiniones de Granollers corresponden a su propia ficha.
      return body.replace(/(<summary>¿Dónde hacerme pecas semipermanentes en Barcelona\?<\/summary><p>)En el estudio [^]*?<\/p>/,
        '$1'+answer+'</p>')
        .replace('Si eliges Barcelona, tanto el diseño como la sesión se realizan en Barcelona ciudad. Te facilitamos la dirección por privado.',
          'El diseño y la sesión se hacen en el estudio que elijas. En ambos atendemos solo con cita previa y aplicamos las mismas tarifas.')
        .replace('en Barcelona ciudad y en Granollers. El diseño y la sesión',
          'en Barcelona ciudad y en <a href="/'+gran+'">Granollers</a>. El diseño y la sesión');
    case hub:
      return body.replace('micropigmentación capilar</a>, pecas y ', 'micropigmentación capilar</a>, '+link('pecas')+' y ');
    case gran:
      return body.replace('Descubre Signature Freckles, la técnica de pecas de autor de Nohuska Beauty Lab en Granollers.',
        'Signature Freckles en Granollers. ¿Prefieres '+link('pedir cita en Barcelona ciudad')+'? La tarifa es la misma.');
    case spain:
      return body.replace('La valoración definitiva, el diseño y el procedimiento son presenciales en Granollers o, previa coordinación, en Barcelona.',
        'Elige el estudio de Barcelona ciudad o el de Granollers para la valoración presencial, el diseño y la sesión. En ambos trabajamos con cita previa y las mismas tarifas.')
        .replace('<strong>¿Dónde reservar?</strong> En nuestros estudios de <a href="/'+bcn+'">Barcelona ciudad</a> y ',
          '<strong>¿Dónde reservar?</strong> Pide cita en '+link('Barcelona ciudad')+' o en ');
    case care:
      return body.replace('El diseño y la sesión son presenciales en Granollers o, con cita concertada, en Barcelona.',
        'Valentina diseña y micropigmenta tus pecas en el estudio que elijas: '+link('Barcelona ciudad')+' o Granollers. En ambos te atendemos con cita previa.')
        .replace('>Freckles para Barcelona</a>', '>Freckles en Barcelona</a>');
  }
}

function format(file,h) {
  if (!pages.has(file)) return h;
  h = h.replace(/<main\b[^]*?<\/main>/, body=>content(file,body));
  return h.replace(/(<script type="application\/ld\+json">)([^]*?)(<\/script>)/g, (_,open,raw,close)=>{
    const data = JSON.parse(raw);
    const nodes = data['@graph'] || [data];
    const get = type => nodes.find(x=>x['@type']===type);
    const page = get('WebPage') || get('ContactPage');
    const service = get('Service');
    if (h.includes('href="/'+booking+'"')) {
      page.relatedLink = [...new Set([...(page.relatedLink || []),site+booking])];
    }
    if (file===contact) {
      page.mentions = [
        {'@type':'Place',...ref(hub+'#estudio-barcelona'),name:'Nohuska Beauty Lab · Estudio de Barcelona',
          containedInPlace:{'@type':'City',name:'Barcelona'}},
        ref('#business')
      ];
    }
    if (file===bcn) {
      // Reutilizar la sede y el WhatsApp reales de cada oferta, sin crear otra ficha.
      for (const node of nodes.filter(n=>n['@type']==='Service' && n.offers)) {
        node.offers.availableAtOrFrom = ref(hub+'#estudio-barcelona');
      }
      service.offers.potentialAction.url = site+booking;
      for (const q of get('FAQPage').mainEntity) {
        if (!['¿Dónde hacerme pecas semipermanentes en Barcelona?', '¿Nohuska está en Barcelona ciudad?'].includes(q.name)) continue;
        const paragraph = h.split('<summary>'+q.name+'</summary><p>')[1].split('</p>')[0];
        q.acceptedAnswer.text = paragraph.replace(/<[^>]+>/g,'');
      }
    }
    if (file===gran) {
      // El servicio de Granollers no es la sede donde se realizan las citas de Barcelona.
      service.areaServed = service.areaServed.filter(city=>city.name!=='Barcelona');
      service.isRelatedTo = ref(bcn+'#service');
      page.spatialCoverage = {'@type':'City',name:'Granollers'};
    }
    if (file===spain || file===care) {
      const both = [ref(bcn+'#service'),ref(gran+'#service')];
      if (file===spain) service.isRelatedTo = both;
      else get('Article').about = both;
    }
    return open+JSON.stringify(data)+close;
  });
}

module.exports = {format,pages};
