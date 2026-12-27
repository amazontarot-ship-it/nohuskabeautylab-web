'use strict';
// Cada enlace apunta a la modalidad elegida en su ficha, no a otra ciudad.
const root='https://nohuska.com';
function format(html){
  const destinations=new Set();
  const link=(slug,text)=>{
    const path='/tratamientos/'+slug;
    destinations.add(root+path);
    return '<a href="'+path+'">'+text+'</a>';
  };
  const bcn='pestanas-barcelona.html#', lips='micropigmentacion-labios-barcelona.html#';
  const swap=(from,to)=>{
    // Los destinos alternativos son atributos añadidos después de esta fase.
    // Ignorarlos solo en la comparación: se conservan intactos en la guía.
    const current=html.replace(/ data-(?:cambio-sede|href-granollers|href-barcelona)="[^"]*"/g,'');
    if(from.startsWith('Microblading:')&&current.includes('Microblading y nanoblading manual.</strong> En Granollers: 257 € y 277 €'))return;
    if(from.startsWith('Si se ensancha')&&current.includes(to.replace('desde 750 € en ambos estudios','desde 750 € en Granollers y desde 790 € en Barcelona')))return;
    if(current.includes(to)||current.includes(to.replace('En Granollers y Barcelona ciudad, elige','En Granollers y <a href="/barcelona.html">Barcelona ciudad</a>, elige')))return;
    if(html.split(from).length!==2)throw Error('Revisar la guía de tratamientos: '+from);
    html=html.replace(from,()=>to);
  };
  swap('Si dudas entre dos, pide una valoración gratuita antes de reservar.',
    'En Granollers y Barcelona ciudad, elige tu estudio al pedir cita. Pide tu valoración gratuita por WhatsApp.');
  swap('cejas pelo a pelo en Barcelona</a> y Granollers.',
    'cejas pelo a pelo en Barcelona</a> y '+link('micropigmentacion-cejas-granollers.html#nanoblading','Granollers')+'.');
  swap('Microblading: 257 €. Nanoblading manual: 277 €, sin repaso.',
    'Microblading: 257 €. Nanoblading manual: 277 €. En ambos casos, el repaso a las 6–8 semanas cuesta 50 € aparte.');
  swap('Protocolo coreano para elevar y curvar tu pestaña natural, sin añadir color ni fibras.',
    '¿Quieres curva sin cambiar de color? Elige el lifting coreano sin tinte en Granollers o '+link(bcn+'lifting-sin-tinte','Barcelona')+'.');
  swap('El lifting curva tus pestañas y el tinte vegano define las puntas claras.',
    'El tinte vegano define las puntas claras. Reserva el lifting con tinte en Granollers o '+link(bcn+'lifting-con-tinte','Barcelona')+'.');
  swap('en unos 90 min, con el efecto incluido. Si ya llevas extensiones:',
    'en unos 90 min, con el efecto incluido. En Barcelona, elige '+link(bcn+'pelo-a-pelo','pelo a pelo')+' o '+link(bcn+'volumen','volumen')+'. Si ya llevas extensiones:');
  swap('Compara los <a href="/tratamientos/micropigmentacion-labios-barcelona.html#precios-labios">acabados y precios en Barcelona</a>.',
    'Compara los <a href="/tratamientos/micropigmentacion-labios-barcelona.html#precios-labios">acabados y precios en Barcelona</a> o pide una valoración de '+link(lips+'lip-blush','Lip Blush')+'.');
  swap('Distribución, tono y densidad diseñados de forma individual para cada piel.',
    'Valentina adapta el tono y la distribución a tu piel. Consulta Signature Freckles en '+link('micropigmentacion-pecas-granollers.html#signature-freckles','Granollers')+' o '+link('freckles-barcelona.html#cita-pecas','Barcelona')+'.');
  swap('K-Beauty Luxury Facial en <a href=', 'K-Beauty Luxury Facial, la limpieza facial coreana de Nohuska, en <a href=');
  swap('Si se ensancha la raya, consulta <a href="/tratamientos/micropigmentacion-capilar-barcelona.html#densidad-femenina">densidad femenina en Barcelona</a>.',
    '¿Se ensancha la raya? Consulta la densidad femenina en '+link('micropigmentacion-capilar-barcelona.html#densidad-femenina','Barcelona')+' o '+link('micropigmentacion-capilar-granollers.html#densidad-femenina','Granollers')+', desde 750 € en ambos estudios.');
  return html.replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)<\/script>/g,(block,open,raw)=>{
    const doc=JSON.parse(raw);
    const page=(doc['@graph']||[doc]).find(n=>n['@type']==='CollectionPage');
    if(!page)return block;
    page.relatedLink=[...new Set([...page.relatedLink,...destinations])];
    return open+JSON.stringify(doc)+'</script>';
  });
}
module.exports={format};
