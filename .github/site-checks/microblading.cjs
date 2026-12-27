'use strict';
// Dos fichas actuales, una por estudio. Conservamos las anclas de reserva y sus mensajes.
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname,'..');
const base = 'https://nohuska.com/';
const gr = 'tratamientos/micropigmentacion-cejas-granollers.html';
const bcn = 'tratamientos/micropigmentacion-cejas-barcelona.html';
const brows = 'tratamientos/cejas-granollers.html';
const city = 'tratamientos/micropigmentacion-barcelona.html';
const pages = new Set([gr,bcn,brows,city]);

function content(file,html) {
  function edit(before,after) {
    if (html.includes(after)) return;
    if (html.split(before).length!==2) throw Error(file+': revisar '+before);
    html = html.replace(before,()=>after);
  }
  if (file===brows) {
    edit('>microblading manual</a> permite recrear esos trazos.',
      '>microblading en Granollers</a> permite recrear esos trazos a mano.');
  }
  if (file===city) {
    edit('También atendemos <a href="/'+bcn+'">cejas</a> y <a href="/tratamientos/micropigmentacion-labios-barcelona.html">labios</a>.',
      'También realiza <a href="/'+bcn+'">microblading de cejas</a> y <a href="/tratamientos/micropigmentacion-labios-barcelona.html">micropigmentación labial</a>.');
  }
  if (file===gr) {
    edit('Micropigmentación · Técnicas manuales y sombreado · Granollers',
      'Micropigmentación de cejas · Vallès Oriental');
    edit('<h1>Micropigmentación de cejas en Granollers y Vallès Oriental: compara las técnicas</h1>',
      '<h1>Microblading de cejas en Granollers</h1>');
    edit('<summary>¿Incluye repaso?</summary><p>No. El ',
      '<summary>¿Qué incluyen los 257 € del microblading en Granollers?</summary><p>La primera sesión con Valentina incluye el diseño que apruebas antes de empezar, la elección del tono, los trazos manuales y las pautas de cuidado por escrito. El ');
    edit('Cejas definidas, <em>equilibradas.</em>',
      'Microblading, <em>pelo a pelo.</em>');
    edit('En Nohuska, cada diseño se personaliza mediante un estudio de visagismo y colorimetría para conseguir un resultado en armonía con tu rostro.',
      'Antes de empezar, miramos juntas dónde nace tu ceja, cómo cambia la dirección del pelo en el arco y hasta dónde llega la cola. Tú decides qué parte quieres definir y qué prefieres dejar intacto.');
    edit('Duración orientativa de 12 a 18 meses, según la piel, la cicatrización y los cuidados posteriores.',
      'El efecto del microblading suele durar de 12 a 18 meses, según la piel, la cicatrización y los cuidados. <a href="#cita-microblading">Pedir cita de microblading en Granollers · 257 €</a>.');
  }
  if (file===bcn) {
    edit('<strong>Nanoblading manual: 277 € · sesión inicial de aproximadamente 2 horas.</strong> <a data-cta-position="directo-microblading"',
      'En Barcelona ciudad, Valentina dibuja contigo la forma de tus cejas antes de empezar. <a data-cta-position="directo-microblading"');
    edit(' En Barcelona ciudad, Valentina estudia la dirección del pelo y dibuja contigo la forma antes de empezar. Puedes pedir una valoración gratuita con o sin fotos.',
      ' Si prefieres nanoblading manual, la sesión inicial cuesta 277 € y dura unas 2 horas. Valoración gratuita con o sin fotos.');
    edit('<h2>Cejas pelo a pelo en Barcelona</h2>',
      '<h2>Microblading en Barcelona: cejas pelo a pelo</h2>');
    edit('<strong>Nohuska Beauty Lab</strong> realiza microblading y nanoblading manuales en su estudio de Barcelona ciudad.',
      '¿Te dibujas la cola de la ceja cada mañana? En <strong>Nohuska Beauty Lab</strong>, Valentina estudia la dirección de tu pelo y te enseña el diseño en el espejo. Si solo quieres definir la cola, podéis trabajar esa zona sin cambiar el inicio de la ceja.');
    edit('El repaso no está incluido en los 277 € del nanoblading. Valentina te orientará sobre cuándo revisar el resultado y cómo organizar el seguimiento.',
      'Puedes <a href="#microblading">pedir cita para microblading en Barcelona por WhatsApp</a>. Si ya llevas pigmento, elige primero la <a href="#valoracion">valoración gratuita</a> para revisar el color y la forma.');
    edit('<summary>¿Cuánto cuesta el nanoblading?</summary>',
      '<summary>¿Cuánto cuestan el microblading y el nanoblading en Barcelona?</summary>');
    const manual = '<a href="#microblading" style="color:inherit;text-decoration:inherit">microblading</a>';
    const nano = '<a href="#nanoblading" style="color:inherit;text-decoration:inherit">nanoblading manual de Nohuska</a>';
    edit('En Barcelona ciudad, el '+nano+' cuesta 277 € y dura unas 2 horas. El '+manual+' cuesta 257 €.',
      'En Barcelona ciudad, la primera sesión de '+manual+' manual cuesta 257 €. La de '+nano+' cuesta 277 € y dura unas 2 horas.');
    edit('href="/'+gr+'#correcciones"','href="#bcn-correccion"');
  }
  return html;
}

function format(file,h) {
  if (!pages.has(file)) return h;
  h = h.replace(/<main\b[^]*?<\/main>/,html=>content(file,html));
  return h.replace(/(<script type="application\/ld\+json">)([^]*?)(<\/script>)/g,(block,open,raw,close)=>{
    const data = JSON.parse(raw);
    const nodes = data['@graph'] || [data];
    const page = nodes.find(n=>n['@type']==='WebPage');
    if (!page) return block;
    page.dateModified = '2026-12-17';
    if (file===gr || file===bcn) {
      const byId = id=>nodes.find(n=>n['@id']===base+file+'#'+id);
      const service = byId('microblading');
      const nano = byId('nanoblading');
      const faq = nodes.find(n=>n['@type']==='FAQPage');
      // La respuesta pública es la única fuente tanto del texto como del precio.
      const questions = [...h.matchAll(/<details><summary>([^<]*)<\/summary><p>([^]*?)<\/p><\/details>/g)];
      if (faq.mainEntity.length!==questions.length) throw Error('Revisar FAQ '+file);
      questions.forEach(([,name,answer],i)=>{
        faq.mainEntity[i].name = name;
        faq.mainEntity[i].acceptedAnswer.text = answer.replace(/<[^>]+>/g,'');
      });
      page.about = [service,nano].map(n=>({'@id':n['@id']}));
      if (file===bcn) {
        page.relatedLink = page.relatedLink.filter(url=>url!==base+gr+'#correcciones');
        page.primaryImageOfPage.caption = 'Marina antes y después del nanoblading manual';
        page.primaryImageOfPage.about = {'@id':nano['@id']};
        service.isRelatedTo = {'@id':nano['@id']};
        service.potentialAction.name = 'Solicitar cita de microblading en Barcelona ciudad';
        service.potentialAction.recipient = service.provider;
      }
    }
    return open+JSON.stringify(data)+close;
  });
}

function sitemap(xml) {
  return xml.replace(/(<url><loc>https:\/\/nohuska\.com\/([^<]+)<\/loc>)(?:<lastmod>[^<]+<\/lastmod>)?/g,
    (match,loc,file)=>pages.has(file) ? loc+'<lastmod>2026-12-17</lastmod>' : match);
}
module.exports = {pages,format,sitemap};
if (require.main===module) {
  const changes = new Map();
  for (const file of [...pages,'sitemap.xml']) {
    const target = path.join(root,file);
    const current = fs.readFileSync(target,'utf8').replace(/\r/g,'');
    const apply = file==='sitemap.xml' ? sitemap : html=>format(file,html);
    const next = apply(current);
    if (apply(next)!==next) throw Error('Resultado no estable: '+file);
    if (current!==next) changes.set(target,next);
  }
  for (const [file,body] of changes) fs.writeFileSync(file,body);
  console.log(changes.size+' archivos actualizados.');
}
