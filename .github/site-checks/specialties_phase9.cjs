'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {tarifa} = require('./tarifas.cjs');

const files = [
  'tratamientos/nohuska-men-granollers.html',
  'tratamientos/laminado-bigote-granollers.html',
  'smile.html', 'formacion.html', 'nohuska-partners.html'
];
const [men, moustache, smile, school, partners] = files;
const meta = {
  [men]: ['Cejas y limpieza facial para hombre | Nohuska Men Granollers',
    'Cejas masculinas en Granollers: mantenimiento 15 €, diseño con visagismo 25 € y limpieza facial K-Beauty 50 €. Consulta la carta de Barcelona y pide cita.'],
  [moustache]: ['Laminado de bigote en Granollers | Alisado · Nohuska Men',
    '¿Bigote rizado o difícil de peinar? Laminado de bigote en Granollers por 49 €, unos 50 minutos. Consulta tu caso o pide cita por WhatsApp.'],
  [smile]: ['Gemas dentales en Granollers y Barcelona | Nohuska Smile',
    'Tooth gems y joyería dental personalizada. Elige desde una gema hasta un diseño a medida. Consulta precios por ciudad y pide tu valoración gratuita por WhatsApp.'],
  [school]: ['Cursos de micropigmentación en Granollers | Nohuska Academy',
    'Formación privada 1:1 con Valentina en Granollers: nanoblading, diseño de cejas, pecas y micropigmentación capilar. Pide el dossier por WhatsApp.'],
  [partners]: ['Micropigmentadora para centros en Barcelona | Nohuska Partners',
    'Incorpora micropigmentación a tu salón o clínica en Barcelona, Granollers o el Vallès. Valentina se desplaza a tu centro por jornadas. Solicita una propuesta.']
};
const attr = (tag, key) => tag.match(new RegExp(' '+key+'="([^"]*)"'))?.[1];
const plain = s => s.replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replace(/\s+/g,' ').trim();
const action = (name,target) => ({'@type':'CommunicateAction',name,target});
const wa = 'https://wa.me/34624011715?text=';
const card = (city,code,label) => '<a href="/tratamientos/carta-'+city+'.html#tarifa-'+code+'" data-cambio-sede="'+city+'">'+label+'</a>';

// Las FAQ se extraen del contenido visible, incluidos los enlaces de cada sede.
function questions(h, count) {
  const rows = [...h.matchAll(/<details(?: [^>]*)?><summary>([^<]+)<\/summary><p>((?:(?!<\/details>)[^])*)<\/p><\/details>/g)]
    .map(([,q,a])=>({'@type':'Question',name:plain(q),acceptedAnswer:{'@type':'Answer',text:plain(a)}}));
  assert.equal(rows.length,count,'Número de preguntas');
  assert.equal(new Set(rows.map(r=>r.name)).size,count,'Pregunta repetida');
  return rows;
}

function content(file,h) {
  const [title,desc] = meta[file];
  h = h.replace(/<title>[^<]+<\/title>/, '<title>'+title+'</title>').replace(/<meta [^>]+>/g, tag=>{
    const key = attr(tag,'name') || attr(tag,'property');
    if (!/^(?:description|(?:og|twitter):(?:description|title))$/.test(key)) return tag;
    return tag.replace(/content="[^"]*"/,'content="'+(key.endsWith('title')?title:desc)+'"');
  });
  if(file===men) {
    // Los textos breves de los servicios aparecen también en Service.description.
    h = h.replace('Limpieza facial masculina, diseño y depilación de cejas. Elige tu cita en',
      'Diseño de cejas para hombre, visagismo y limpieza facial masculina. Elige tu cita en')
      .replaceAll('Orienta el pelo rebelde sin añadir color. Incluye diseño y depilación.',
        '¿Pelo rebelde? El laminado lo orienta sin teñirlo. Incluye diseño y depilación.')
      .replaceAll('Visagismo, diseño y depilación con laminado y color.',
        'Para definir también el color: visagismo, diseño, depilación, laminado y tinte híbrido.')
      .replaceAll('Trazos pelo a pelo hechos a mano · repaso no incluido',
        'Microblading manual pelo a pelo · repaso no incluido')
      .replaceAll('Densidad y definición natural · repaso no incluido · 2 h aprox.',
        'Nanoblading manual de trazo fino · repaso no incluido · 2 h aprox.')
      .replace('<span class="detail">50 min aprox.</span>',
        '<span class="detail">Para orientar el pelo del bigote sin recortarlo · 50 min aprox.</span>')
      .replace('¿Entradas o falta de densidad?', '¿Entradas, coronilla o falta de densidad?');
  }
  if(file===moustache) {
    // El origen tenía dos copias seguidas de la misma pregunta. Se conserva el acordeón.
    h = h.replace(/(<details><summary>¿Cuánto cuesta y cómo solicito cita\?<\/summary><p>[^<]+<\/p><\/details>)\s*\1/,
      '$1\n<details><summary>¿Puedo combinar el alisado de bigote con cejas y limpieza facial?</summary><p>Sí. En Granollers, <a href="/tratamientos/nohuska-men-granollers.html#men-total">Men Total</a> combina laminado de cejas, alisado de bigote y ritual facial K-Beauty. Si prefieres Barcelona, consulta la '+card('barcelona','men-total','carta de Nohuska Men en Barcelona')+'.</p></details>');
  }
  if(file===smile) {
    h = h.replace('<summary>¿Cuánto cuesta?</summary><p>Diamond Touch (una gema) cuesta 55 € en Granollers y 45 € en Barcelona. Los diseños exclusivos Signature Smile se presupuestan tras valoración.</p>',
        '<summary>¿Cuánto cuesta una gema dental y dónde pido cita?</summary><p>Diamond Touch (una gema) cuesta 55 € en '+card('granollers','diamond-touch','Granollers')+' y 45 € en '+card('barcelona','diamond-touch','Barcelona')+'. Abre la carta de tu ciudad y elige el diseño para pedir cita por WhatsApp.</p>')
      .replace('Sí. Con Signature Smile diseñamos contigo una composición exclusiva, desde un delicado cristal hasta una constelación de gemas.',
        'Sí. Puedes elegir Duo, Trio o Quartet según el número de gemas, una mariposa Butterfly o una composición Diamond Constellation. Para un diseño a medida, Signature Smile se presupuesta tras valoración.');
  }
  if(file===school) {
    h = h.replace('Sí. Nohuska Academy ofrece la posibilidad de adaptar determinadas formaciones a tus necesidades y objetivos profesionales.',
        'Sí. Si quieres perfeccionar el trazo manual, consulta Nanoblading. Para trabajar visagismo, laminado y tinte híbrido, elige Brow Architecture. En la entrevista inicial revisamos tu nivel y tus objetivos.')
      .replace('Contacta con Nohuska Academy para recibir el dossier completo del programa, sus contenidos, requisitos, duración y condiciones de inscripción.',
        'Elige una de las cuatro especializaciones y pide el dossier por WhatsApp. Te indicaremos los contenidos, requisitos, duración y condiciones de inscripción en Granollers.');
    // El mercado de procedencia del alumno no es la sede de la formación.
    h = h.replace(/<a [^>]*data-service="academy(?:-[a-z]+)?"[^>]*>/g,tag=>{
      const href=attr(tag,'href');
      if(!href?.startsWith(wa))return tag;
      const msg=new URL(href).searchParams.get('text');
      if(msg.includes('-GRANOLLERS-'))return tag;
      const request=msg.split('\n\nReferencia:')[0].replace('Hola Nohuska, me gustaría información.',
        'Hola Nohuska Academy, ¿podéis enviarme información sobre la formación privada 1:1?');
      const text=request+'\nFormación en Granollers.\n\nReferencia: WEB-'+attr(tag,'data-service').toUpperCase()+'-GRANOLLERS-DIRECTO-O-DESCONOCIDO';
      return tag.replace(href,wa+encodeURIComponent(text)).replace('data-studio-city="sin-especificar"','data-studio-city="granollers"');
    });
  }
  if(file===partners) {
    h = h.replaceAll('Si buscas una micropigmentadora autónoma o freelance, cuéntale a Valentina qué servicios te interesan y cuántas personas suelen solicitarlos. Podéis valorar una jornada puntual o una colaboración recurrente.',
      'Si buscas una micropigmentadora autónoma para tu centro, indica por WhatsApp el municipio, la especialidad y la demanda. Valentina valora las instalaciones y las autorizaciones antes de acordar una jornada puntual o una colaboración recurrente.')
      .replaceAll('Para un centro de estética valoramos nanoblading, Lip Blush o pecas.',
        'En un salón de belleza, estudio de micropigmentación o centro de cejas y pestañas valoramos nanoblading, Lip Blush o pecas.');
  }
  return h;
}

function rateActions(file, h) {
  const rates=[...h.matchAll(/<a [^>]+data-rate-id="([^"]+)"[^>]*>/g)];
  assert.equal(rates.length,file===smile?9:17);
  return rates.flatMap(([tag,id])=>['granollers','barcelona'].map(city=>{
    const row=tarifa(city,id);
    const url=attr(tag,file===smile?'data-href-'+city:city==='barcelona'?'data-wa-barcelona':'href');
    assert.equal(attr(tag,'data-price-'+city),row.price,id+' · '+city);
    assert(url.startsWith(wa));
    assert.equal(new URL(url).searchParams.get('text'),new URL(row.url).searchParams.get('text'),id+' · '+city);
    return action((row.intent==='valuation'?'Solicitar valoración':'Solicitar cita')+' · '+row.name+' · '+(city==='barcelona'?'Barcelona':'Granollers'),url);
  }));
}

function transform(file,source) {
  const h=content(file,file===men?require('./phase11_skin.cjs').update(file,source):source);
  const [title,description]=meta[file];
  const rates=file===smile||file===men?rateActions(file,h):[];
  const links=[...h.matchAll(/<a [^>]*href="https:\/\/wa\.me\/[^"]+"[^>]*>/g)].map(m=>m[0]);
  assert(links.length&&links.every(tag=>attr(tag,'href').startsWith(wa)),file);
  return h.replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)<\/script>/g,(_,open,raw)=>{
    const doc=JSON.parse(raw);
    for(const n of doc['@graph']||[doc]){
      const type=n['@type'];
      if(type==='WebPage'||type==='CollectionPage'){
        Object.assign(n,{name:title,description,dateModified:'2026-12-27'});
        if(file===school) {
          assert.equal(n.mainEntity.length,4);
          for(const course of n.mainEntity) {
            const tag=links.find(a=>attr(a,'id')===course.url.split('#')[1]);
            assert(tag&&course.hasCourseInstance.location.name==='Granollers');
            course.potentialAction.target=attr(tag,'href');
          }
        }
      }
      if(type==='FAQPage')n.mainEntity=questions(h,({[smile]:3,[school]:10,[partners]:4,[moustache]:5})[file]);
      if(type!=='Service')continue;
      if(file===men){
        if(n['@id'].endsWith('#tarifa-men-bigote'))n.description='Para orientar el pelo del bigote sin recortarlo · 50 min aprox.';
        assert(n.potentialAction.length===2&&n.potentialAction.every(a=>rates.some(r=>r.target===a.target)),n.name);
      }
      if(file===moustache){
        n.potentialAction=['appointment','valuation'].map(intent=>{
          const tag=links.find(a=>attr(a,'data-cta-position')==='cierre-bigote-'+(intent==='appointment'?'cita':'valoracion'));
          assert(tag);
          return action((intent==='appointment'?'Solicitar cita':'Valoración gratuita')+' · Laminado de bigote en Granollers',attr(tag,'href'));
        });
      }
      if(file===smile){
        n.areaServed=['Granollers','Barcelona'].map(name=>({'@type':'City',name}));
        // Las ofertas estáticas de Granollers conservan eligibleRegion; la sede de
        // Barcelona ya tiene ofertas propias, enlazadas mediante isRelatedTo.
        n.potentialAction=rates;
      }
      if(file===partners){
        n.description=description;
        n.audience.audienceType='Centros de estética, clínicas, estudios de micropigmentación, centros de cejas y pestañas, peluquerías y barberías';
        assert(links.every(t=>attr(t,'data-contact-intent')==='partnership'&&attr(t,'href')===n.potentialAction.target));
      }
    }
    return open+JSON.stringify(doc)+'</script>';
  });
}

function build(src,target=src) {
  const outputs=files.map(file=>transform(file,fs.readFileSync(path.join(src,file),'utf8')));
  files.forEach((file,i)=>{
    const dest=path.join(target,file);
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.writeFileSync(dest,outputs[i]);
  });
}
module.exports={files,build};
