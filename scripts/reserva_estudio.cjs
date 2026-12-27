'use strict';
// Todas las reservas toman el mismo enlace público que la carta de cada estudio.
const fs = require('node:fs');
const path = require('node:path');
const facial = require('./facial_barcelona.cjs');
const root = path.join(__dirname,'..');
const read = file => fs.readFileSync(path.join(root,file),'utf8').replace(/\r/g,'');
const site = 'https://nohuska.com/';
const treatment = slug => 'tratamientos/'+slug+'.html';
const guide = treatment('guia-tratamientos-nohuska');
const pmu = treatment('micropigmentacion-cejas-granollers');
const pmuBCN = treatment('micropigmentacion-cejas-barcelona');
const design = treatment('cejas-granollers');
const extensions = treatment('extensiones-pestanas-granollers');
const lashesBCN = treatment('pestanas-barcelona');
const skin = treatment('limpieza-facial-coreana-granollers');
const lifting = treatment('lifting-pestanas-granollers');
const article = 'guias/limpieza-facial-coreana-que-es.html';
const map = 'mapa-del-sitio.html';
const pages = new Set([guide,pmu,pmuBCN,design,extensions,lashesBCN,skin,lifting,article,map,
  treatment('pestanas-valles-oriental'),treatment('micropigmentacion-capilar-barcelona'),treatment('pestanas-granollers')]);
const link = (target,label) => '<a href="/'+target+'">'+label+'</a>';
const strip = html => html.replace(/<[^>]+>/g,'');

function replaceOnce(html,from,to) {
  if (html.includes(to)) return html;
  if (!html.includes(from)) throw new Error('No se encuentra el fragmento: '+from);
  return html.replace(from,()=>to);
}
function whatsapp(html,selector) {
  const tag = html.match(new RegExp('<a [^>]*'+selector+'[^>]*>'))?.[0];
  const url = tag?.match(/href="(https:\/\/wa\.me\/34624011715\?text=[^"]+)"/)?.[1];
  if (!url || !tag.includes('data-contact-intent="appointment"')) throw Error('Cita no encontrada '+selector);
  return url;
}
function withPrices(file,h) {
  const services = file===pmuBCN ? [['microblading',257]] :
    file===lashesBCN ? [['pelo-a-pelo',55],['volumen',55]] : [];
  for (const [id,price] of services) {
    const current = whatsapp(h,'id="'+id+'"');
    const text = new URL(current).searchParams.get('text');
    if (text.includes('('+price+' €)')) continue;
    if (!text.includes(' en Barcelona ciudad.')) throw Error('Revisar ciudad '+id);
    const priced = current.replace('%20en%20Barcelona%20ciudad.', '%20%28'+price+'%20%E2%82%AC%29%20en%20Barcelona%20ciudad.');
    // Actualiza el mismo destino en HTML y en las acciones del grafo.
    h = h.replaceAll(current,priced);
  }
  return h;
}
function direct(source,id,city,label) {
  const url = whatsapp(source,'(?=[^>]*data-service="'+id+'")(?=[^>]*data-contact-intent="appointment")');
  return '<a data-cta-position="directo-'+id+'" data-contact-intent="appointment" data-service="'+id+
    '" data-studio-city="'+city+'" data-fixed-consultation="" href="'+url+'">'+label+'</a>';
}

const travel = 'Si vienes del '+link(treatment('pestanas-valles-oriental'),'Vallès Oriental')+' o de '+link(lashesBCN,'Barcelona')+', pide tu valoración gratuita antes de desplazarte.';
const locations = 'Atendemos al '+link(treatment('pestanas-valles-oriental'),'Vallès Oriental')+' en Granollers. También puedes reservar tu '+link(lashesBCN,'lifting en Barcelona ciudad')+' con cita previa.';
const detail = 'El ritual de 50 € incluye limpieza, exfoliación, mascarilla e hidratación. Si te preocupan los puntos negros, Valentina valora si conviene realizar extracciones. El masaje facial, cervical y capilar está incluido.';
function content(file,body,read) {
  function edit(from,to) { body = replaceOnce(body,from,to); }
  const granollers = (id,label)=>direct(body,id,'granollers',label);
  const barcelona = (id,label)=>direct(body,id,'barcelona',label);
  switch (file) {
    case skin:
      edit('En Nohuska Beauty Lab, Valentina adapta la limpieza y la hidratación a tu piel con cosmética vegana de inspiración coreana. Tu ritual dura unos 60 minutos e incluye los tres masajes, sin suplemento.',detail);
      edit('Texturas delicadas, movimientos envolventes y un ritual de masaje facial, capilar y cervical que invita a desconectar del exterior y reconectar contigo.',
        '¿Es tu primera vez? Descubre '+link(article,'cómo es una limpieza facial coreana')+' o lee la '+link('#opiniones','experiencia de una clienta')+'.');
      edit(link(guide+'#higiene-barcelona','limpieza facial K-Beauty'),link(facial.file+'#reservar','limpieza facial K-Beauty'));
      break;
    case article:
      edit(link(guide+'#higiene-barcelona','limpieza facial en Barcelona ciudad'),link(facial.file+'#reservar','limpieza facial en Barcelona ciudad'));
      break;
    case map: {
      const current = link(skin,'Limpieza facial en Granollers');
      edit(current,current+link(facial.file,'Limpieza facial en Barcelona'));
      break;
    }
    case guide:
      edit('<a href="#higiene-barcelona">Barcelona ciudad</a>',link(facial.file+'#reservar','Barcelona ciudad'));
      break;
    case pmuBCN:
      edit('/'+pmu+'#valoracion-gratuita" style="color:inherit;text-decoration:inherit">pide una valoración gratuita',
           '#valoracion" style="color:inherit;text-decoration:inherit">pide una valoración gratuita');
      edit('Microblading manual: 257 €. <strong>Repaso no incluido en ambas tarifas.</strong>',
        barcelona('microblading','Reservar microblading manual por WhatsApp · 257 €')+'. <strong>Repaso aparte a las 6–8 semanas: 50 €.</strong>');
      edit('Si te gusta la densidad de tus cejas y solo quieres perfilar la forma, pide '+link(guide+'#bcn-diseno-cejas','diseño con depilación en Barcelona')+'.',
        '¿Solo quieres dar forma a tus cejas? El '+link(guide+'#bcn-diseno-cejas','diseño de cejas en Barcelona')+' incluye visagismo y depilación, sin tinte ni laminado. '+direct(read(guide),'diseno-cejas','barcelona','Reservar diseño por WhatsApp · 15 €')+'.');
      break;
    case pmu:
      edit('Microblading pelo a pelo, 257 €. Nanoblading manual hiperrealista, 277 € · unas 2 horas. Valentina diseña tus cejas contigo.',
        'Valentina diseña tus cejas contigo. '+granollers('microblading','Reservar microblading pelo a pelo por WhatsApp · 257 €')+'. Nanoblading manual hiperrealista, 277 € · unas 2 horas.');
      break;
    case design:
      edit('Diseño de cejas en Granollers con Valentina. Antes de depilar, dibujamos contigo el arco, el grosor y la cola de la ceja para conservar tu expresión.',
        'Diseño de cejas en Granollers con Valentina. Visagismo y depilación para definir la forma sin cambiar tu expresión. '+granollers('diseno-cejas','Reservar diseño por WhatsApp · 15 €')+'.');
      break;
    case extensions:
      edit('Click Lash: 35 € en unos 30 min. Primera puesta pelo a pelo o de volumen: 55 € en unos 90 min.',
        'Primera puesta en unos 90 min: '+granollers('extensiones-pelo-a-pelo','reservar pelo a pelo por WhatsApp · 55 €')+' o volumen por 55 €. Click Lash: 35 € en unos 30 min.');
      break;
    case lashesBCN:
      edit(link(extensions,'Click Lash, pelo a pelo y volumen'),'<a href="#tarifas-pestanas">Click Lash, pelo a pelo y volumen</a>');
      edit('En Barcelona ciudad, Valentina adapta la mirada a tu estilo y a la forma de tus ojos. El lifting coreano curva tu pestaña natural; las extensiones añaden longitud o volumen. Solo con cita previa.',
        'Extensiones de pestañas en Barcelona ciudad con Valentina. Primera puesta pelo a pelo o de volumen: 55 € en unos 90 min. '+barcelona('pelo-a-pelo','Reservar pelo a pelo por WhatsApp')+'. ¿Prefieres trabajar solo tu pestaña natural? Elige el lifting coreano.');
      break;
    case lifting: edit(travel,locations); break;
    case treatment('pestanas-granollers'):
      edit('extensiones de pestañas</a> personalizadas. Curvatura, longitud y definición en perfecta armonía con tus ojos.',
        'extensiones de pestañas</a> en Granollers. Pelo a pelo o volumen: primera puesta 55 €. Click Lash: 35 €. La retirada de extensiones cuesta 15 €.');
      break;
    case treatment('pestanas-valles-oriental'): edit('Pestañas para Barcelona →','Pestañas en Barcelona →'); break;
    case treatment('micropigmentacion-capilar-barcelona'): edit('Cejas para Barcelona →','Cejas en Barcelona →'); break;
  }
  return body;
}

function format(file,h,source=read) {
  if (file===facial.file) return facial.render();
  if (!pages.has(file)) return h;
  h = withPrices(file,h);
  h = h.replace(/<main\b[^]*?<\/main>/,body=>content(file,body,source));
  return h.replace(/(<script type="application\/ld\+json">)([^]*?)(<\/script>)/g,(block,open,raw,close)=>{
    const data = JSON.parse(raw);
    const nodes = data['@graph']||[data];
    const page = nodes.find(n=>['WebPage','CollectionPage'].includes(n['@type']));
    if (!page) return block;
    page.dateModified = '2026-12-17';
    if (file===pmuBCN || file===lashesBCN) {
      // La descripción del servicio apunta a las variantes de esta ciudad, no a otra sede.
      page.mentions = nodes.filter(n=>n['@type']==='Service' && n['@id'].startsWith(site+file+'#') &&
        n['@id']!==site+file+'#service').map(n=>({'@id':n['@id']}));
      if (file===pmuBCN) page.mentions.push({'@id':site+guide+'#bcn-diseno-cejas-servicio'});
      const links = h.match(/<main\b[^]*?<\/main>/)[0].matchAll(/<a [^>]*href="\/(tratamientos\/[^"]+)"/g);
      page.relatedLink = [...new Set(Array.from(links,m=>site+m[1]))];
    }
    if (file===lifting) {
      const answer = nodes.find(n=>n['@type']==='FAQPage').mainEntity.find(q=>q.name==='¿Dónde se realiza el lifting de pestañas?').acceptedAnswer;
      answer.text = replaceOnce(answer.text,strip(travel),strip(locations));
    }
    if ([guide,article,skin,map].includes(file)) {
      const next = site+facial.file;
      page.relatedLink = [...new Set([...(page.relatedLink||[]).filter(x=>x!==site+guide+'#higiene-barcelona'),next])];
      if (file===guide) {
        const legacy = site+guide+'#higiene-barcelona-servicio';
        // Una misma entidad en la guía y la ficha, con precio y reserva independientes de la valoración.
        const index = nodes.findIndex(n=>[legacy,next+'#service'].includes(n['@id']));
        const service = facial.schema()['@graph'].find(n=>n['@id']===next+'#service');
        if (index<0 || !service) throw Error('Revisar el catálogo de limpieza facial');
        nodes[index] = service;
        page.mentions = page.mentions.map(m=>m['@id']===legacy ? {'@id':service['@id']} : m);
      }
    }
    return open+JSON.stringify(data)+close;
  });
}
function sitemap(xml) {
  const url = '<url><loc>'+site+facial.file+'</loc><lastmod>2026-12-17</lastmod></url>';
  const updated = xml.replace(/(<url><loc>https:\/\/nohuska\.com\/([^<]*)<\/loc>)(?:<lastmod>[^<]+<\/lastmod>)?/g,
    (m,loc,file)=>pages.has(file) ? loc+'<lastmod>2026-12-17</lastmod>' : m);
  if (updated.includes('<loc>'+site+facial.file+'</loc>')) return updated;
  return updated.replace('  <url><loc>'+site+skin,old=>'  '+url+'\n'+old);
}
function llms(text,sourceFor=read) {
  const routes = [
    ['Extensiones de pestañas:', 'pelo a pelo', [extensions,'extensiones-pelo-a-pelo'], [lashesBCN,'pelo-a-pelo']],
    ['Microblading manual:', 'microblading', [pmu,'microblading'], [pmuBCN,'microblading']],
    ['Diseño personalizado de cejas con', 'diseño de cejas', [design,'diseno-cejas'], [pmuBCN,'diseno-cejas']],
    ['Limpieza facial K-Beauty Luxury Facial:', 'limpieza facial', [skin,'kbeauty'], [facial.file,'kbeauty']]
  ];
  function booking([file,id]) {
    // Las fichas ya generadas son la autoridad para los mensajes, incluido su precio.
    const source = sourceFor(file);
    const key = id==='kbeauty' ? (file===skin ? 'data-cta-position="hero-kbeauty"' : 'id="reservar"') : 'data-cta-position="directo-'+id+'"';
    // Los lectores de Markdown más sencillos truncan la URL al primer paréntesis.
    return whatsapp(source,key).replaceAll('(','%28').replaceAll(')','%29');
  }
  return text.replace(/## Consultas por tratamiento y estudio[^]*?(?=\n## )/,section=>section.split('\n').map(line=>{
    const route = routes.find(([start])=>line.startsWith('- '+start));
    if (!route) return line;
    const [,label,gr,bcn] = route;
    const summary = line.split(' [WhatsApp · ')[0].replace('[Valoración en Barcelona ciudad]('+site+guide+'#higiene-barcelona)',
      '[Pedir cita en Barcelona ciudad]('+site+facial.file+'#reservar)');
    return summary+' [WhatsApp · '+label+' en Granollers]('+booking(gr)+') · [WhatsApp · '+label+' en Barcelona ciudad]('+booking(bcn)+').';
  }).join('\n'));
}
module.exports = {pages,format,sitemap,llms};
if (require.main===module) {
  const changes = new Map();
  for (const file of [...pages,facial.file,'sitemap.xml','llms.txt']) {
    const current = fs.existsSync(path.join(root,file)) ? read(file) : '';
    const apply = file==='sitemap.xml' ? sitemap : file==='llms.txt' ? llms : h=>format(file,h);
    const next = apply(current);
    if (apply(next)!==next) throw Error('Resultado no estable: '+file);
    if (current!==next) changes.set(file,next);
  }
  for (const [file,body] of changes) fs.writeFileSync(path.join(root,file),body);
  console.log(changes.size+' archivos actualizados.');
}
