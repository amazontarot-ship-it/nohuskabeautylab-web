'use strict';
// Último paso sobre la edición aprobada. No modifica los históricos ni el lifting.
const treatment = 'tratamientos/extensiones-pestanas-granollers.html';
const hub = 'tratamientos/pestanas-granollers.html';
const region = 'tratamientos/pestanas-valles-oriental.html';
const barcelona = 'tratamientos/pestanas-barcelona.html';
const guide = 'guias/lifting-o-extensiones-pestanas.html';
const index = 'tratamientos/guia-tratamientos-nohuska.html';
const pages = new Set([treatment, hub, region, barcelona, guide, index, 'mapa-del-sitio.html','navidad-2026.html','index.html']);
const date = '2026-12-20';
const modified=file=>[hub,barcelona,index,'navidad-2026.html'].includes(file)?'2026-12-21':date;
const retired = /click(?:[ _+-]|%20|%2d)*lash(?:es)?/i;
const texts = {
  [treatment]: ['Extensiones de pestañas en Granollers · 55 € | Nohuska',
    'Extensiones de pestañas en Granollers: pelo a pelo o volumen, 55 € la primera puesta. Diseño con Valentina. Ver resultados y reservar por WhatsApp.'],
  [hub]: ['Pestañas en Granollers | Lifting y extensiones · Nohuska',
    'Pestañas en Granollers: lifting coreano desde 45 €, tinte 10 €, Korean Gaze™ 85 €. Extensiones pelo a pelo o de volumen: primera puesta 55 €.'],
  [region]: ['Pestañas en el Vallès Oriental | Cita en Granollers · Nohuska',
    '¿Vienes del Vallès Oriental? Compara extensiones de pestañas pelo a pelo o de volumen (55 €) y lifting coreano desde 45 €. Reserva en Granollers por WhatsApp.'],
  [barcelona]: [null, 'Extensiones de pestañas en Barcelona ciudad: primera puesta pelo a pelo o de volumen 55 €. Lifting coreano desde 45 €. Solo con cita previa.'],
  [guide]: [null, '¿Curvatura sin fibras o más longitud? Compara lifting coreano y extensiones pelo a pelo o de volumen en Granollers. Valoración gratuita.']
};
function metadata(file, html) {
  if (file===hub) html=html.replace(/nohuska-conversiones\.js\?v=202612(?:15-directo|20-extensiones)/,'nohuska-conversiones.js?v=20261221-sedes');
  const values = texts[file];
  if (!values) return html;
  const [title, description] = values;
  if (title) html = html.replace(/<title>.*?<\/title>/,'<title>'+title+'</title>');
  return html.replace(/<meta [^>]+>/g, tag => {
    const key = tag.match(/(?:name|property)="(?:og:|twitter:)?(description|title)"/)?.[1];
    const value = key === 'description' ? description : key === 'title' ? title : null;
    return value ? tag.replace(/content="[^"]*"/, 'content="'+value+'"') : tag;
  });
}
function contact(code, label, request) {
  const service = 'extensiones-'+code;
  const ref = 'WEB-'+service.toUpperCase()+'-GRANOLLERS-DIRECTO-O-DESCONOCIDO';
  const msg = 'Hola, Nohuska. '+request+' ¿Qué disponibilidad tenéis?\n\nReferencia: '+ref;
  const type = service.replaceAll('-','_');
  return '<a href="https://wa.me/34624011715?text='+encodeURIComponent(msg)+'" data-fixed-consultation="" data-service="'+service+
    '" data-extension-type="'+type+'" data-studio-city="granollers" data-web-reference="" data-contact-intent="appointment" data-cta-position="faq-'+code+
    '" aria-label="Consultar '+label+' por WhatsApp">'+label+'</a>';
}
function effect(code,label) {
  return contact(code,label,'Quiero reservar una primera puesta de extensiones de pestañas en Granollers (55 €). Me interesa el efecto '+label+'.');
}
function answer(q,a) { return '<details><summary>'+q+'</summary><p>'+a+'</p></details>'; }
function detail(h) {
  const faq = new Map([
    ['¿Dónde puedo ponerme extensiones en media hora?', answer('¿Qué incluye la primera puesta de extensiones?',
      'En Nohuska Beauty Lab, Valentina estudia cómo nacen tus pestañas y acuerda contigo la longitud, el grosor y la curva. Reserva unos 90 minutos para la '+contact('primera-puesta','primera puesta en Granollers','Me gustaría reservar una primera puesta de extensiones de pestañas en Granollers (55 €).')+'. El diseño está incluido en los 55 €.')],
    ['¿Qué diferencia hay entre Click Lash y pelo a pelo?',answer('¿Extensiones clásicas pelo a pelo o volumen?',
      'El <a href="#pelo-a-pelo">pelo a pelo clásico</a> sigue la línea de tus pestañas y deja un acabado ligero. El <a href="#volumen">volumen</a> aporta más densidad. Si tienes pocas pestañas, valoramos primero qué peso admiten para elegir un diseño proporcionado.')],
    ['¿Cuánto dura Click Lash?',answer('¿Qué efecto puedo pedir para mi mirada?',
      'Si buscas alargar la mirada, pregunta por '+effect('fox-eye','Fox Eye')+' o '+effect('cat-eye','Cat Eye')+'. Si te gustan las puntas marcadas y las distintas longitudes, pide consejo sobre '+effect('anime','Anime')+' o '+effect('medusa','Medusa')+'. Adaptamos el efecto a la forma de tus ojos.')],
    ['¿Cómo se retira Click Lash?', answer('¿Y si ya llevo extensiones de otro centro?',
      'Antes de reservar, cuéntanos cuándo te las pusieron y qué acabado quieres conservar. Primero revisamos el trabajo anterior. No reserves directamente un relleno: te orientaremos sobre la retirada y, si procede, una nueva puesta.')],
  ]);
  const volume = h.match(/<a [^>]+data-cta-position="faq-volumen"[^>]*>/)?.[0];
  return h.replace(/<details><summary>([^<]+)<\/summary>[\s\S]*?<\/details>/g,(all,q)=>faq.get(q)||all)
    .replace('Pelo a pelo · Volumen · Click Lash','Pelo a pelo · Volumen · Diseño de mirada')
    .replace(/<span [^>]*id="click-lash"><\/span>|<option value="click-lash"[^>]*>[^<]+<\/option>|<li><a [^>]*data-service="click-lash"[^>]*>[^<]+<\/a><\/li>/g,'')
    .replace('Preguntas sobre Click Lash y extensiones','Preguntas sobre extensiones de pestañas')
    .replace(/Puesta rápida: <a [^>]*>Click Lash · 35 €<\/a> \(unos 30 minutos\)\. /,'')
    .replace('Primera puesta en unos 90 min: <a data-cta-position="directo-extensiones-pelo-a-pelo"',
      'Primera puesta · 55 € · 90 min aprox. <a data-extension-type="extensiones_pelo_a_pelo" data-cta-position="directo-extensiones-pelo-a-pelo"')
    .replace('reservar pelo a pelo por WhatsApp · 55 €</a> o volumen por 55 €. Click Lash: 35 € en unos 30 min.',
      'Reserva pelo a pelo</a> o '+volume?.replace('faq-volumen','directo-extensiones-volumen')+'volumen</a> por WhatsApp. Diseñamos la curvatura para tu mirada.')
    .replace('data-cta-position="volumen" data-fixed-consultation','data-cta-position="volumen" data-extension-type="extensiones_volumen" data-fixed-consultation')
    .replace('Para un efecto natural seguimos','Para un efecto '+effect('natural','natural')+' seguimos')
    .replace('Cuéntanos cuándo te las pusiste y cómo las notas. Si quieres mantener el diseño,','Si te las pusimos en Nohuska y quieres mantener el diseño,')
    .replace('55 reseñas del estudio en Google</a>: 5,0/5 (15 de diciembre de 2026)','57 reseñas del estudio en Google</a>: 5,0/5 (20 de diciembre de 2026)')
    .replace('alt="Extensiones de pestañas realizadas en Nohuska"','alt="Resultado de extensiones de pestañas de volumen realizadas en Nohuska"')
    .replaceAll('pelo%20a%20pelo%2C%20volumen%20o%20Click%20Lash','pelo%20a%20pelo%20o%20volumen%20%2855%20%E2%82%AC%29')
    .replaceAll('pelo%20a%20pelo%2C%20volumen%20y%20Click%20Lash','pelo%20a%20pelo%20y%20volumen');
}
function related(file,h) {
  if(file===treatment) return detail(h);
  if(file===hub) return h.replace(/<li id="tarifa-click-lash">[\s\S]*?<\/li>\s*/,'')
    .replace(' Click Lash: 35 €.',' Relleno: 35 €.')
    .replace(/compara <a [^>]+#click-lash">Click Lash<\/a> y <a [^>]+#pelo-a-pelo">extensiones pelo a pelo<\/a>/,
      'compara las <a href="/'+treatment+'">extensiones de pestañas pelo a pelo y de volumen</a>')
    .replace(/Si buscas un resultado de unas dos semanas, <a [^>]*>Click Lash<\/a> cuesta 35 € y se coloca en unos 30 minutos\. /,'')
    .replace('Para pelo a pelo o volumen, valoramos','Para extensiones colocadas en Nohuska, valoramos');
  if(file===region) return h.replace('Click Lash · Pelo a pelo','Volumen · Pelo a pelo')
    .replace('Click Lash y las extensiones pelo a pelo o de volumen','las extensiones de pestañas pelo a pelo o de volumen')
    .replace(/<div class="step"><b><a [^>]+#click-lash">Click Lash<\/a><\/b><span>[^<]+<\/span><\/div>/,
      '<div class="step"><b><a href="/'+treatment+'#resultados">Diseño de mirada</a></b><span>Acabado natural, Fox Eye, Cat Eye, Anime o Medusa.</span></div>')
    .replace(/<strong>Click Lash:<\/strong> confirma[^<]+/, 'Para la retirada, consulta con el estudio antes de viajar.')
    .replace('¿Realizáis Click Lash y extensiones pelo a pelo?', '¿Dónde reservar extensiones de pestañas en el Vallès Oriental?')
    .replace(/Sí, en nuestro estudio de Granollers\. <a [^>]+#click-lash">Click Lash<\/a>: 35 €, unos 30 minutos y un resultado orientativo de dos semanas\./,
      'En Nohuska Beauty Lab, Granollers, con cita previa. Si vienes de Lliçà d’Amunt, Lliçà de Vall o La Garriga, consulta los horarios por WhatsApp antes de desplazarte.')
    .replace('Demana cita per a extensions de pestanyes a Granollers','Reserva extensions de pestanyes a Granollers: pèl a pèl o volum per 55 €')
    .replace('Extensiones y Click Lash en Granollers','Extensiones de pestañas en Granollers')
    .replace('Indica qué acabado te interesa, la fecha aproximada y si ya llevas extensiones; así podrás confirmar el servicio y el tiempo de cita.',
      'Para una primera puesta, cuenta con unos 90 minutos en el estudio, además del trayecto. Si ya llevas extensiones, consulta antes si necesitas mantenimiento o retirada.');
  if(file===barcelona) return h.replace('Click Lash · Pelo a pelo','Volumen · Pelo a pelo')
    .replace('Click Lash, pelo a pelo y volumen','pelo a pelo y volumen')
    .replace(/<a id="click-lash"[^>]+>Click Lash<\/a>: 35 € en unos 30 minutos, con un resultado de unas dos semanas\. /,'');
  if(file===index) return h.replace('id="click-lash-extensiones"','id="extensiones-pestanas"')
    .replace('Extensiones pelo a pelo, volumen y Click Lash','Extensiones de pestañas pelo a pelo y volumen')
    .replace(/<strong><a [^>]+#click-lash"[^>]*>Click Lash: 35 €<\/a><\/strong> en unos 30 min\. /,'')
    .replace('Comparar lifting, Click Lash y extensiones','Comparar lifting y extensiones');
  if(file===guide) return h.replace('Click Lash es una colocación puntual, con cuidados distintos.', 'En Nohuska valoramos el mantenimiento a las 2–3 semanas.')
    .replace(/<a [^>]+#click-lash">Click Lash<\/a> es una opción de colocación puntual:[^<]+/,'Si quieres más densidad, consulta también las <a href="/'+treatment+'#volumen">extensiones de volumen</a>.')
    .replace(/<a [^>]+#click-lash">Click Lash cuesta[^<]+<\/a>;[^<]+/,'Para la primera puesta, reserva unos 90 minutos.')
    .replace('¿Realizáis Click Lash y extensiones actualmente?', '¿Cuánto tiempo reservo para ponerme extensiones?')
    .replace(/Sí, en Granollers\. Si solo tienes media hora, <a [^>]+>Click Lash<\/a> cuesta 35 € y suele durar unas dos semanas\. /,'')
    .replaceAll('coreano%2C%20Click%20Lash%20y','coreano%20y')
    .replace('Click Lash y pelo a pelo','Extensiones de pestañas');
  return h.replace('Extensiones de pestañas, Click Lash y pelo a pelo','Extensiones de pestañas pelo a pelo y volumen')
    .replace('¿Prefieres Click Lash o pestañas pelo a pelo?', '¿Prefieres volumen o pestañas pelo a pelo?')
    .replace('#click-lash">Consultar Click Lash','#volumen">Consultar volumen');
}
const plain = s=>s.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
function schema(file,html) {
  const title = html.match(/<title>(.+?)<\/title>/)[1];
  const desc = texts[file]?.[1];
  const questions = [...html.matchAll(/<details><summary>(.*?)<\/summary><p[^>]*>(.*?)<\/p><\/details>/gs)];
  function clean(x) {
    if(Array.isArray(x)) return x.filter(v=>typeof v==='string' ? !retired.test(v)
      : !retired.test(v?.['@id'])&&!retired.test(v?.url)&&!/^Click Lash/i.test(v?.name)).map(clean);
    if(!x || typeof x!=='object')return x;
    if(x['@type']==='FAQPage' && retired.test(JSON.stringify(x))) {
      if(x.mainEntity.length!==questions.length)throw Error('Revisar FAQ '+file+' '+questions.length);
      x.mainEntity.forEach((v,k)=>{
        const [,q,a]=questions[k];
        if(retired.test(JSON.stringify(v)) || file===treatment) {
          v.name=plain(q);
          v.acceptedAnswer.text=plain(a);
        }
      });
    }
    if(x['@type']==='WebPage'||x['@type']==='CollectionPage'){
      if(x.dateModified)x.dateModified=modified(file);
      if(texts[file])x.name=title;
    }
    if(x.description && retired.test(x.description) && desc)x.description=desc;
    if(x.name)x.name=x.name.replace(': Click Lash, pelo a pelo y volumen',': pelo a pelo y volumen')
       .replace('Pestañas, Click Lash, lifting y extensiones','Pestañas, lifting y extensiones');
    for(const k of Object.keys(x))x[k]=clean(x[k]);
    return x;
  }
  return html.replace(/(<script type="application\/ld\+json">)([\s\S]+?)(<\/script>)/g,
    (all,open,json,end)=>open+JSON.stringify(clean(JSON.parse(json)))+end);
}
function format(file,h) {
  if(!pages.has(file))return h;
  if(file===barcelona){
    // El enlace de la ficha y el de cada Service deben abrir exactamente el mismo mensaje.
    for(const [name,price] of [['Lifting coreano sin tinte',45],['Lifting coreano con tinte vegano',55]]){
      const label=encodeURIComponent(name), city='%20en%20Barcelona%20ciudad.';
      h=h.replaceAll(label+city,label+'%20%28'+price+'%20%E2%82%AC%29'+city);
    }
    h=h.replace('"dateModified":"2026-12-20"','"dateModified":"'+modified(file)+'"');
  }
  if(file===hub)h=metadata(file,h);
  if(!retired.test(h))return file===index?require('./guia_local.cjs').format(h):h;
  const body=metadata(file,h).replace(/<main\b[^]*?<\/main>/,m=>related(file,m));
  const fresh = file===treatment || file===hub ? body.replace('nohuska-conversiones.js?v=20261215-directo','nohuska-conversiones.js?v=20261220-extensiones') : body;
  const result=schema(file,fresh.replaceAll('pelo%20a%20pelo%2C%20volumen%20o%20Click%20Lash','pelo%20a%20pelo%20o%20volumen%20%2855%20%E2%82%AC%29')
    .replaceAll('pelo%20a%20pelo%2C%20volumen%20y%20Click%20Lash','pelo%20a%20pelo%20y%20volumen')
    .replaceAll('coreano%2C%20Click%20Lash%20y','coreano%20y'));
  assertClean(file,result);
  return file===index?require('./guia_local.cjs').format(result):result;
}
function assertClean(file,result) {
  const hit = result.match(/.{0,65}click(?:[ _+-]|%20|%2d)*lash.{0,45}/i);
  if(hit)throw Error(file+': '+hit[0]);
}
function llms(text) {
  const clean=text.replace(/^- \[Click Lash\].*\r?\n/gm,'')
    .replace(' Click Lash es una modalidad distinta, 35 € (unos 30 minutos).','')
    .replace(' Click Lash 35 €; pelo a pelo o volumen 55 €.',' Primera puesta pelo a pelo o volumen 55 €.')
    .replace('Extensiones de pestañas en Granollers desde 35 €','Extensiones de pestañas en Granollers')
    .replace(/\[Click Lash\]\([^)]+\) cuesta 35 € en unos 30 minutos; duración orientativa de dos semanas\. /,
      'Nohuska Beauty Lab, Avinguda Sant Esteve, 40, Granollers (Vallès Oriental). Diseño de mirada personalizado con Valentina. ')
    .replaceAll('pelo%20a%20pelo%2C%20volumen%20o%20Click%20Lash','pelo%20a%20pelo%20o%20volumen%20%2855%20%E2%82%AC%29');
  assertClean('llms.txt',clean);
  return clean;
}
function sitemap(xml) {
  return xml.replace(/(<url><loc>https:\/\/nohuska\.com\/([^<]*)<\/loc>)(?:<lastmod>[^<]+<\/lastmod>)?/g,
    (all,loc,file)=>pages.has(file||'index.html') ? loc+'<lastmod>'+modified(file)+'</lastmod>':all);
}
module.exports={pages,format,metadata,llms,sitemap};
