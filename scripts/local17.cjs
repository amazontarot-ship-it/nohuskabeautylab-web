'use strict';
// Una oferta por estudio y técnica. Las CTA, sus referencias y los precios proceden de la carta.
const cities = require('./ciudades17.cjs');
const lashes = require('./pestanas17.cjs');
const updated = '2026-12-17';
const site = 'https://nohuska.com/';
const treatment = slug => 'tratamientos/'+slug+'.html';
const guide = treatment('guia-tratamientos-nohuska');
const brows = treatment('cejas-granollers');
const pmu = treatment('micropigmentacion-cejas-granollers');
const bcn = treatment('micropigmentacion-cejas-barcelona');
const skin = treatment('limpieza-facial-coreana-granollers');
const localSkin = treatment('limpieza-facial-valles-oriental');
const localBrows = treatment('cejas-valles-oriental');
const advice = 'guias/limpieza-facial-coreana-que-es.html';
const place = site+treatment('micropigmentacion-barcelona')+'#estudio-barcelona';
const ref = id => ({'@id':id});
const link = (to,name) => '<a href="/'+to+'">'+name+'</a>';
const descriptions = {
  [brows]:'Diseño de cejas en Granollers con Valentina: visagismo, forma personalizada y depilación por 15 €. Mantenimiento de tu forma por 10 €. Cita por WhatsApp.',
  [pmu]:'Microblading de cejas en Granollers: diseño personalizado y trazos manuales pelo a pelo por 257 €. Repaso aparte: 50 € a las 6–8 semanas. Valoración gratuita.',
  [skin]:'Limpieza facial en Granollers con cosmética coreana vegana y masaje facial, cervical y capilar. K-Beauty Luxury Facial: 50 €, unos 60 min. Cita por WhatsApp.'
};

const edits = new Map([
  ['index.html', [
    ['Micropigmentación y belleza natural en Granollers. La precisión', 'Micropigmentación y belleza natural en Granollers y Barcelona ciudad. La precisión']
  ]],
  [brows,[
    ['En Granollers, Valentina adapta el diseño de cejas a tus facciones. Del visagismo y el laminado al nanoblading pelo a pelo, sin perder tu expresión.',
     'Diseño de cejas en Granollers con Valentina. Antes de depilar, dibujamos contigo el arco, el grosor y la cola de la ceja para conservar tu expresión.'],
    ['Visagismo y forma nueva</span>', 'Visagismo y diseño antes de depilar</span>'],
    ['¿Prefieres Barcelona? <a href="/'+bcn+'">Consulta las técnicas de cejas</a>.',
     'En Barcelona ciudad, pide '+link(guide+'#bcn-diseno-cejas','diseño de cejas con depilación')+' o consulta las '+link(bcn,'técnicas de micropigmentación')+'.']
  ]],
  [pmu,[
    ['Una belleza que respeta tus facciones. El microblading es una técnica de micropigmentación manual que recrea el pelo de la ceja mediante pequeños trazos de pigmento, aportando densidad, corrigiendo asimetrías y redefiniendo su forma.',
     '¿Te falta pelo solo en una parte de la ceja? En Granollers, Valentina dibuja primero la forma contigo. Con el microblading manual recrea pelos en los huecos siguiendo la dirección de los tuyos. Si solo quieres perfilar el contorno, elige '+link(brows+'#diseno-cejas','diseño sin pigmento')+'.'],
    ['Para <a href="/'+bcn+'#precios-cejas-barcelona">microblading o nanoblading en Barcelona</a>, elige allí tu técnica.',
     '¿Prefieres Barcelona ciudad? Pide cita para '+link(bcn+'#microblading','microblading')+' o compara '+link(bcn+'#precios-cejas-barcelona','técnicas y precios')+'.']
  ]],
  [bcn,[
    ['Si quieres ordenar el pelo sin pigmentar la piel, compara '+link(guide+'#cejas','diseño, tinte y laminado de cejas en Barcelona')+'.',
     'Si te gusta la densidad de tus cejas y solo quieres perfilar la forma, pide '+link(guide+'#bcn-diseno-cejas','diseño con depilación en Barcelona')+'. También puedes comparar '+link(guide+'#cejas','tinte y laminado')+'.']
  ]],
  [localBrows,[
    ['<p>Diseño de cejas personalizado en Granollers.</p>',
     '<p>En Granollers, pide '+link(brows+'#tarifa-diseno-cejas','diseño con depilación')+' si quieres cambiar la forma o '+link(pmu+'#cita-microblading','microblading')+' si buscas recrear pelo.</p>']
  ]],
  [skin,[
    ['Mucho más que una limpieza facial. Una experiencia sensorial inspirada en los secretos de la belleza coreana, donde el cuidado de la piel y el bienestar se encuentran.',
     'Cuéntanos cómo notas tu piel después de lavarla. Valentina adapta la exfoliación y la hidratación a tu piel. Mientras disfrutas del masaje de rostro, cuello y cuero cabelludo, el tiempo es solo tuyo.'],
    ['Si prefieres Barcelona, consulta '+link(guide+'#skincare','los rituales faciales y sus precios')+'.',
     'En Barcelona ciudad, solicita tu '+link(guide+'#higiene-barcelona','limpieza facial K-Beauty')+' o consulta '+link(guide+'#skincare','los demás rituales')+'.']
  ]],
  [advice,[
    ['El estado de la piel orienta la adaptación del servicio.',
     'Puedes pedir la misma '+link(guide+'#higiene-barcelona','limpieza facial en Barcelona ciudad')+' con cita previa.']
  ]],
  [localSkin,[
    ['Para tu primera limpieza de cutis <strong>K-Beauty</strong>, cuéntanos qué notas al lavarte la cara y qué productos usas.',
     'Para tu primera limpieza de cutis <strong>K-Beauty</strong> en Granollers, cuéntanos qué productos usas. Puedes '+link(skin+'#tarifa-kbeauty','pedir cita para la limpieza facial')+' antes de desplazarte.']
  ]],
  [guide,[
    ['¿Quieres otra forma? En Barcelona, pide ', 'Para cambiar la forma, elige '+link(brows+'#tarifa-diseno-cejas','diseño en Granollers')+' o pide en Barcelona '],
    ['La limpieza vegana K-Beauty incluye exfoliación, extracción de puntos negros, mascarilla y masajes facial, capilar y de cervicales. Adaptamos la sesión a tu piel.',
     'K-Beauty Luxury Facial en '+link(skin+'#tarifa-kbeauty','Granollers')+' y <a href="#higiene-barcelona">Barcelona ciudad</a>: higiene vegana, exfoliación, extracción si procede, mascarilla y masaje facial, cervical y capilar.'],
    ['Micropigmentación de cejas →</a></h3><p>Compara el ', 'Micropigmentación de cejas →</a></h3><p>Consulta el '+link(pmu+'#cita-microblading','microblading en Granollers')+'. En Barcelona, compara el ']
  ]]
]);
const pages = new Set([...cities.pages,...lashes.pages,...edits.keys()]);

function target(body,selector) {
  const tag = body.match(new RegExp('<a [^>]*'+selector+'[^>]*>'))?.[0];
  const url = tag?.match(/href="(https:\/\/wa\.me\/34624011715\?text=[^"]+)"/)?.[1];
  if (!url) throw Error('WhatsApp no encontrado: '+selector);
  return url;
}

function guideServices(nodes,page,body) {
  // Las dos técnicas en Barcelona se reservan en la guía, no en la carta de Granollers.
  for (const [anchor,name,price,description] of [
    ['bcn-diseno-cejas','Diseño de cejas en Barcelona ciudad','15.00','Diseño personalizado con visagismo y depilación.'],
    ['higiene-barcelona','Limpieza facial en Barcelona ciudad · K-Beauty Luxury Facial','50.00','Higiene facial vegana con masaje facial, cervical y capilar. Una hora aproximadamente.']
  ]) {
    const url = site+guide+'#'+anchor;
    const wa = target(body,'id="'+anchor+'"');
    const action = page.potentialAction.find(a=>a.url===url);
    if (!new URL(wa).searchParams.get('text').includes('Barcelona ciudad') || (action && action.target!==wa))
      throw Error('Destino equivocado: '+anchor);
    const id = url+'-servicio';
    const node = {
      '@type':'Service',...ref(id),name,url,description,
      areaServed:{'@type':'City',name:'Barcelona'}, provider:ref(site+'#business'),
      availableChannel:{'@type':'ServiceChannel',serviceLocation:ref(place),serviceUrl:url},
      offers:{'@type':'Offer',name,price,priceCurrency:'EUR',url,availableAtOrFrom:ref(place)},
      potentialAction: action ? ref(action['@id']) : {
        '@type':'CommunicateAction',name:'Pedir valoración gratuita de limpieza facial en Barcelona ciudad',target:wa
      }
    };
    const previous = nodes.findIndex(n=>n['@id']===id);
    if (previous===-1) nodes.push(node); else nodes[previous] = node;
    if (!page.mentions.some(m=>m['@id']===id)) page.mentions.push(ref(id));
  }
}
function metadata(file,h) {
  const desc = descriptions[file] || lashes.descriptions[file];
  if (!desc) return h;
  return h.replace(/<meta\b[^>]*(?:name|property)="(?:og:|twitter:)?description"[^>]*>/g,
    tag=>tag.replace(/content="[^"]*"/,'content="'+desc+'"'));
}
function format(file,h) {
  h = h.replace(/<footer class="footer">[^]*?<\/footer>/g,footer=>footer
    .replace('Micropigmentación y belleza natural en Granollers. Vegan &amp; cruelty-free.',
             'Micropigmentación y belleza natural en Granollers y Barcelona ciudad. Vegan &amp; cruelty-free.')
    .replace('Pecas · Consulta desde Barcelona','Pecas en Barcelona ciudad'));
  if (!pages.has(file)) return h;
  h = metadata(file,cities.format(file,lashes.format(file,h)));
  const related = new Set();
  const original = h.match(/<main\b[^]*?<\/main>/)[0];
  let body = original;
  for (const [from,to] of edits.get(file)||[]) {
    if (!body.includes(to)) {
      if (!body.includes(from)) throw Error(file+': falta '+from);
      body = body.replace(from,()=>to);
    }
    for (const [,url] of to.matchAll(/<a href="\/([^"]+)"/g)) related.add(site+url);
  }
  h = h.replace(original,()=>body);
  return h.replace(/(<script type="application\/ld\+json">)([^]*?)(<\/script>)/g,(block,open,raw,close)=>{
    const data=JSON.parse(raw);
    const nodes=data['@graph']||[data];
    const page=nodes.find(n=>['WebPage','ContactPage','CollectionPage'].includes(n['@type']));
    if (!page) return block;
    page.dateModified=updated;
    if (descriptions[file]) page.description=descriptions[file];
    if (related.size) page.relatedLink=[...new Set([...(page.relatedLink||[]),...related])];
    if (file===guide) guideServices(nodes,page,body);
    if (file===brows) {
      const design=nodes.find(n=>n['@id']===site+brows+'#diseno-cejas');
      design.potentialAction={'@type':'CommunicateAction',name:'Solicitar diseño de cejas en Granollers',
        target:target(body,'data-rate-id="diseno-cejas"')};
    }
    if (file===bcn) {
      const micro=nodes.find(n=>n['@id']===site+bcn+'#microblading');
      micro.description='Microblading manual con diseño previo en Barcelona ciudad: 257 €. Repaso aparte a las 6–8 semanas: 50 €.';
    }
    return open+JSON.stringify(data)+close;
  });
}

// Un ajuste del pie por sí solo no justifica cambiar la fecha de la URL.
function sitemap(xml) {
  return xml.replace(/(<url><loc>https:\/\/nohuska\.com\/([^<]*)<\/loc>)(?:<lastmod>[^<]+<\/lastmod>)?/g,
    (m,loc,path)=>pages.has(path||'index.html') ? loc+'<lastmod>'+updated+'</lastmod>' : m);
}
module.exports={format,metadata,pages,sitemap};
if (require.main===module) {
  const fs=require('node:fs'),path=require('node:path');
  const root=path.resolve(__dirname,'..');
  const files=['','tratamientos','guias','pecas'].flatMap(dir=>fs.readdirSync(path.join(root,dir))
    .filter(n=>n.endsWith('.html')).map(n=>path.posix.join(dir,n)));
  const changes=new Map();
  for (const file of [...files,'sitemap.xml']) {
    const current=fs.readFileSync(path.join(root,file),'utf8');
    const apply=file==='sitemap.xml' ? sitemap : html=>format(file,html);
    const next=apply(current);
    if (apply(next)!==next) throw Error('Segunda pasada distinta: '+file);
    if (current!==next) changes.set(file,next);
  }
  for(const [file,html] of changes) fs.writeFileSync(path.join(root,file),html);
  console.log(changes.size+' archivos actualizados. '+pages.size+' páginas de contenido.');
}
