'use strict';
// A partir de cada cita existente: el mismo mensaje en el enlace, la FAQ y el grafo.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const site = 'https://nohuska.com/';
const date = '2026-12-20';
const tr = slug => 'tratamientos/'+slug+'.html';
const skin = tr('limpieza-facial-coreana-granollers');
const skinBCN = tr('limpieza-facial-barcelona');
const brows = tr('micropigmentacion-cejas-granollers');
const browsBCN = tr('micropigmentacion-cejas-barcelona');
// Los catálogos de origen distinguen microblading (257 €) y nanoblading (277 €).
// No sustituir importes globalmente: los mensajes y las ofertas pertenecen a cada técnica.
const pricePages = new Set([brows,browsBCN,tr('cejas-granollers'),tr('cejas-valles-oriental'),
  tr('nohuska-men-granollers'),tr('micropigmentacion-granollers'),tr('micropigmentacion-barcelona'),
  tr('guia-tratamientos-nohuska'),'navidad-2026.html']);
const modified=file=>pricePages.has(file)?'2026-12-21':date;
function microbladingRate(file,html) {
  if (!pricePages.has(file)) return html;
  return html.replace(/"dateModified":"\d{4}-\d\d-\d\d"/g,'"dateModified":"'+modified(file)+'"');
}
const descriptions = new Map([
  [skin, 'Limpieza facial en Granollers con Valentina. K-Beauty vegana con masaje facial, cervical y capilar. 50 € · unos 60 minutos. Pide cita por WhatsApp.'],
  [skinBCN, 'Limpieza facial en Barcelona ciudad: ritual coreano vegano con masaje facial, cervical y capilar. 50 € · unos 60 minutos. Valoración gratuita por WhatsApp.'],
  [brows, 'Microblading en Granollers: diseño de cejas con Valentina y trazos manuales pelo a pelo. Primera sesión 257 €. Repaso aparte 50 €. Pide cita por WhatsApp.'],
  [browsBCN, 'Microblading en Barcelona ciudad: 257 € la primera sesión. Nanoblading manual: 277 €. Repaso aparte de 50 € a las 6–8 semanas. Valoración gratuita por WhatsApp.']
]);
const pages = new Map([
  [skin, 'hero-kbeauty'], [skinBCN, 'hero-facial-barcelona-appointment'],
  [brows, 'directo-microblading'], [browsBCN, 'directo-microblading']
]);
const referrals = new Map([
  [tr('cejas-valles-oriental'), ['El microblading y el nanoblading son opciones', 'microblading', brows+'#microblading']],
  [tr('powder-brows-granollers'), ['A diferencia del microblading y el ', 'microblading', brows+'#microblading']],
  [tr('micropigmentacion-barcelona'), ['Microblading: 257 €. Nanoblading: 277 €', 'Microblading', browsBCN]],
  [tr('ritual-nohuska-masaje-granollers'), ['Esto no cambia la limpieza facial K-Beauty,', 'limpieza facial K-Beauty', skin+'#ritual']]
]);
function edit(h, before, after) {
  if (h.includes(after)||h.includes(require('./barcelona.cjs').publicCopy(after))) return h;
  if (h.split(before).length!==2) throw Error('Revisar el texto original: '+before);
  return h.replace(before,()=>after);
}
function metadata(file,html) {
  if (!descriptions.has(file)) return html;
  return html.replace(/<meta [^>]*(?:name="(?:twitter:)?description"|property="og:description")[^>]*>/g,
    tag=>tag.replace(/content="[^"]*"/,'content="'+descriptions.get(file)+'"'));
}
function format(file,html) {
  html=microbladingRate(file,html);
  if (referrals.has(file)) {
    const [context,words,to] = referrals.get(file);
    const referral='<a href="/'+to+'" style="color:inherit;text-decoration:inherit">'+words+'</a>';
    if (!html.includes(referral)) html=edit(html,context,context.replace(words,referral));
    if (file===tr('micropigmentacion-barcelona') && !html.includes('Si buscas un ritual sin pigmento, consulta la ')) {
      const phrase='tiene las mismas tarifas en ambos estudios.';
      const extended=phrase+' Si buscas un ritual sin pigmento, consulta la ';
      html=html.replace(/<main\b[^]*?<\/main>/,m=>edit(m,phrase,extended+'<a href="/'+skinBCN+'">limpieza facial en Barcelona</a>.'));
      html=html.replace(/(<script type="application\/ld\+json">)([^]*?)(<\/script>)/g,(block,open,raw,close)=>{
        if (!raw.includes(phrase)) return block;
        return open+edit(raw,phrase,extended+'limpieza facial en Barcelona.')+close;
      });
    }
    return html.replace(/(<script type="application\/ld\+json">)([^]*?)(<\/script>)/g,(block,open,raw,close)=>{
      const data=JSON.parse(raw);
      const page=(data['@graph']||[data]).find(n=>n['@type']==='WebPage');
      if (!page) return block;
      page.dateModified=modified(file);
      return open+JSON.stringify(data)+close;
    });
  }
  if (!pages.has(file)) return html;
  const isSkin = file===skin || file===skinBCN;
  const bcn = file===skinBCN || file===browsBCN;
  const city = bcn ? 'barcelona' : 'granollers';
  const code = isSkin ? 'kbeauty' : 'microblading';
  const url = site+file;
  const description=descriptions.get(file);
  html=metadata(file,html);
  const hero = html.match(new RegExp('<a [^>]*data-cta-position="'+pages.get(file)+'"[^>]*>'))[0];
  const target = hero.match(/href="([^"]+)"/)[1];
  if (!target.startsWith('https://wa.me/34624011715?text=') ||
      !hero.includes('data-studio-city="'+city+'"') || !hero.includes('data-service="'+code+'"')) throw Error('Comprobar reserva: '+file);
  const book = label=>'<a href="'+target+'" data-fixed-consultation="" data-studio-city="'+city+'" data-service="'+code+'" data-contact-intent="appointment" data-cta-position="reserva-local-'+code+'">'+label+'</a>';
  const change = (a,b)=>{html=html.replace(/<main\b[^]*?<\/main>/,m=>edit(m,a,b));};
  if (file===skin) {
    // El lema original sigue siendo el H1. El antetítulo distingue el ritual local.
    change('<span class="label">K-Beauty · Luxury Skin Ritual</span>\n<h1>',
      '<span class="label">Limpieza facial en Granollers</span>\n<h1>');
    change('<a href="/'+skin+'#reservar">pedir cita para la limpieza facial</a>',book('pedir cita para la limpieza facial por WhatsApp'));
    change('La limpieza facial en Granollers cuesta <strong>50 €</strong>. El precio incluye exfoliación, mascarilla, hidratación y los tres masajes, sin suplemento.',
      'En Nohuska Beauty Lab, la limpieza facial en Granollers cuesta <strong>50 €</strong> y dura unos 60 minutos. K-Beauty Luxury Facial incluye cosmética vegana, exfoliación, mascarilla, hidratación y masaje facial, cervical y capilar sin suplemento.');
  }
  if (file===skinBCN) {
    if(!html.includes('La limpieza facial coreana de Nohuska Beauty Lab en Barcelona ciudad cuesta '+require('./tarifas.cjs').tarifa('barcelona','kbeauty').price+' y dura unos 60 minutos.'))
    change('En Nohuska Beauty Lab, K-Beauty Luxury Facial cuesta 50 € y dura unos 60 minutos. El precio incluye el masaje facial, cervical y capilar.',
      'La limpieza facial coreana de Nohuska Beauty Lab en Barcelona ciudad cuesta 50 € y dura unos 60 minutos. El ritual K-Beauty Luxury Facial incluye cosmética vegana y masaje facial, cervical y capilar. La valoración de tu piel es gratuita.');
    change('Escribe por WhatsApp al +34 624 011 715, indica que quieres la limpieza facial en Barcelona ciudad y dinos qué días te van bien.',
      'Puedes '+book('pedir cita para tu limpieza facial en Barcelona por WhatsApp')+' al +34 624 011 715. Dinos qué días te van bien.');
  }
  if (file===brows) {
    change('<a href="#cita-microblading">Pedir cita de microblading en Granollers · 257 €</a>',book('Pedir cita de microblading en Granollers · 257 €'));
    // La respuesta ampliada por cejas_local ya contiene el precio y el diseño previo.
    if (!html.includes('En Nohuska Beauty Lab, la primera sesión de microblading en Granollers cuesta 257 €. La valoración es gratuita. Antes de empezar, Valentina dibuja la forma'))
      change('La primera sesión con Valentina incluye el diseño que apruebas antes de empezar, la elección del tono, los trazos manuales y las pautas de cuidado por escrito.',
      'En Nohuska Beauty Lab, la primera sesión de microblading en Granollers cuesta 257 €. Valentina te muestra el diseño antes de empezar. Incluye la elección del tono, los trazos manuales pelo a pelo y las pautas de cuidado por escrito.');
  }
  if (file===browsBCN) {
    change('<a href="#microblading">pedir cita para microblading en Barcelona por WhatsApp</a>',book('pedir cita para microblading en Barcelona por WhatsApp'));
    change('En Barcelona ciudad, la primera sesión de <a href="#microblading"', 'En Nohuska Beauty Lab en Barcelona ciudad, la primera sesión de <a href="#microblading"');
    const price=require('./tarifas.cjs').tarifa('barcelona','microblading').price;
    if(!html.includes('manual cuesta '+price+'. Valentina dibuja la forma contigo antes de trazar los pelos. La sesión de <a href="#nanoblading"'))
      change('manual cuesta 257 €. La de <a href="#nanoblading"', 'manual cuesta 257 €. Valentina dibuja la forma contigo antes de trazar los pelos. La sesión de <a href="#nanoblading"');
  }
  const questions = new Map([...html.matchAll(/<details><summary>([^<]+)<\/summary><p>([^]*?)<\/p><\/details>/g)]
    .map(([,name,body])=>[name,body.replace(/<[^>]*>/g,'')]));
  return html.replace(/(<script type="application\/ld\+json">)([^]*?)(<\/script>)/g,(block,open,raw,close)=>{
    const data = JSON.parse(raw);
    const nodes = data['@graph'] || [data];
    const page = nodes.find(n=>n['@type']==='WebPage');
    if (!page) return block;
    const service = nodes.find(n=>n['@id']===url+(isSkin?'#service':'#microblading'));
    if (service.potentialAction.target!==target) throw Error('Cita y servicio no coinciden: '+file);
    page.dateModified=modified(file);
    page.description = description;
    if (isSkin) {
      const photo=html.match(/<img alt="([^"]*)"[^>]*src="([^"]+)"/);
      if (!photo || new URL(photo[2],url).href!==page.primaryImageOfPage.contentUrl) throw Error('Foto del ritual: '+file);
      page.primaryImageOfPage.caption=photo[1];
      page.primaryImageOfPage.about={'@id':service['@id']};
    }
    // Identificar la solicitud (no una cita confirmada), conservando el resto de acciones.
    const action = service.potentialAction;
    const id = url+'#solicitud-'+code;
    const actions = [page.potentialAction || []].flat().filter(a=>a['@id']!==id && a.target!==target);
    const name='Solicitar cita de '+(isSkin?'limpieza facial':'microblading')+' en '+(bcn?'Barcelona ciudad':'Granollers')+' por WhatsApp';
    page.potentialAction = [{'@id':id,...action,name,object:{'@id':service['@id']}},...actions];
    const faq = nodes.find(n=>n['@type']==='FAQPage');
    for (const q of faq.mainEntity) if (questions.has(q.name)) q.acceptedAnswer.text=questions.get(q.name);
    return open+JSON.stringify(data)+close;
  });
}
function sitemap(xml) {
  return xml.replace(/(<url><loc>https:\/\/nohuska\.com\/([^<]+)<\/loc>)(?:<lastmod>[^<]+<\/lastmod>)?/g,
    (match,loc,file)=>pages.has(file)||referrals.has(file)||pricePages.has(file) ? loc+'<lastmod>'+modified(file)+'</lastmod>' : match);
}
module.exports = {pages,referrals,metadata,format,sitemap,microbladingRate};
if (require.main===module) {
  const changes = new Map();
  for (const file of new Set([...pages.keys(),...referrals.keys(),...pricePages,'llms.txt','sitemap.xml'])) {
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
