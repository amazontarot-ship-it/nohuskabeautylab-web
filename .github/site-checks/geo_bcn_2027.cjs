'use strict';
// A separate editorial layer. Only replace existing plain FAQ answers. All commercial actions are immutable.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const origin='https://nohuska.com/';
const edits={
  "tratamientos/laminado-cejas-barcelona.html": {
    "¿Qué diferencia hay entre el tinte y el efecto peinado?": "Si al cepillarte las cejas ya te gusta la forma, pero apenas se ven las puntas, elige <a href=\"#tinte-hibrido\">tinte híbrido con visagismo</a>. Si el pelo vuelve a caer, el <a href=\"#laminado-sin-tinte\">laminado sin tinte</a> permite orientarlo sin oscurecerlo. En la galería de Granollers puedes comparar el acabado <a href=\"/resultados.html?sede=barcelona#resultado-4\">sin color añadido</a> con un <a href=\"/resultados.html?sede=barcelona#resultado-2\">diseño Natural Brow™ con tinte</a>. En Barcelona, el laminado cuesta 55 € sin tinte y 69 € con tinte híbrido.",
    "¿Cómo reservo mi laminado en el Eixample de Barcelona?": "En Nohuska Beauty Lab Barcelona, Carrer de Provença, 238, puedes elegir <a href=\"#laminado-sin-tinte\">laminado sin tinte</a> o <a href=\"#natural-brow-con-tinte\">Natural Brow™ con diseño y tinte híbrido</a>. Pulsa el precio para pedir cita por WhatsApp al +34 624 011 715. Si aún dudas, solicita una <a href=\"#valoracion-gratuita\">valoración gratuita</a> con Valentina."
  },
  "tratamientos/diseno-cejas-barcelona.html": {
    "¿Y si quiero ver la ceja más llena sin micropigmentación?": "Si el pelo es claro, en el Eixample puedes pedir <a href=\"#tarifa-tinte-hibrido\">tinte híbrido con visagismo por 35 €</a> sin laminado. Si la cola pierde la forma al peinarla, compara el <a href=\"/tratamientos/laminado-cejas-barcelona.html#laminado-sin-tinte\">laminado sin tinte</a> y <a href=\"/tratamientos/laminado-cejas-barcelona.html#natural-brow-con-tinte\">Natural Brow™ con tinte</a>. Ninguna de estas opciones crea pelo nuevo."
  },
  "tratamientos/pestanas-barcelona.html": {
    "¿Atendéis en Barcelona ciudad?": "Sí. En Nohuska Beauty Lab, Carrer de Provença, 238, en el Eixample de Barcelona, el lifting coreano de pestañas incluye hidratación y dura alrededor de una hora. Elige <a href=\"#lifting-con-tinte\">con tinte vegano por 59 €</a> o <a href=\"#lifting-sin-tinte\">sin tinte por 49 €</a>. Si solo quieres color, pide <a href=\"#tinte-pestanas\">tinte de pestañas por 20 €</a>. Consulta el <a href=\"/resultados.html?sede=barcelona#resultado-5\">resultado de un lifting con tinte en Granollers</a>. Para pedir cita en Barcelona por WhatsApp, pulsa el precio de esta página. También ofrecemos extensiones y Korean Gaze™."
  },
  "tratamientos/micropigmentacion-cejas-barcelona.html": {
    "¿Qué diferencia hay entre microblading y nanoblading?": "En Barcelona trabajamos a mano. Si solo te maquillas la cola de la ceja, el <a href=\"#microblading\">microblading (279 €)</a> permite definirla sin marcar más el inicio. En <a href=\"#nanoblading\">Nanoblading Firma (319 €)</a> intercalamos trazos ultrafinos siguiendo la inclinación del pelo, sin dermógrafo. Si ya llevas sombreado, valoramos si se distinguirán los trazos. El <a href=\"#bcn-repaso-nohuska\">repaso</a> se paga aparte."
  },
  "tratamientos/micropigmentacion-capilar-barcelona.html": {
    "¿Cuánto cuesta la micropigmentación capilar en Barcelona?": "El plan de <a href=\"#entradas\">entradas</a> cuesta 540 € en total por tres sesiones. En Barcelona la <a href=\"#densidad-femenina\">densidad capilar femenina</a> parte de 790 €. Valentina te indicará si es posible trabajar sin rapar. La densidad localizada parte de 590 €, la <a href=\"#coronilla\">coronilla</a> de 720 € y el <a href=\"#efecto-rapado\">efecto rapado completo</a> de 1.290 €. Pide tu <a href=\"#valoracion-capilar\">valoración gratuita en Barcelona por WhatsApp</a> para concretar el plan y las sesiones.",
    "¿Hace falta una foto para pedir cita?": "No necesitas enviar fotos. Para la <a href=\"#valoracion-capilar\">valoración gratuita en Barcelona</a>, dinos por WhatsApp qué zona te preocupa y qué días te van bien. En <a href=\"#densidad-femenina\">densidad femenina, desde 790 €</a>, valoramos la raya y el frontal con tu peinado habitual. En <a href=\"#micropigmentacion-masculina\">micropigmentación capilar masculina</a> comparamos el efecto rapado y la densidad entre el pelo que conservas."
  },
  "tratamientos/micropigmentacion-capilar-granollers.html": {
    "¿La micropigmentación capilar parece natural?": "La clave está en el espacio entre los puntos y en cómo se integran con el pelo que conservas. En Granollers valoramos la <a href=\"#capilar-femenino\">raya con el pelo largo</a> o la <a href=\"#capilar-masculino\">transición en las entradas con pelo corto</a>. Compara dos trabajos de Nohuska: <a href=\"/resultados.html?sede=granollers#resultado-13\">densidad en la raya</a> y <a href=\"/resultados.html?sede=granollers#resultado-16\">efecto rapado</a>. El llamado «tatuaje capilar» o tricopigmentación simula folículos con pequeños puntos de pigmento. El resultado depende de cada caso."
  },
  "tratamientos/freckles-barcelona.html": {
    "¿Freckle tattoo y micropigmentación de pecas significan lo mismo?": "En Nohuska Barcelona, un freckle tattoo es un diseño de pecas semipermanentes. Con <a href=\"#handpoke\">Handpoke</a> trabajamos cada punto a mano. Compara los espacios que dejamos entre las pecas en este <a href=\"/resultados.html?sede=barcelona#resultado-10\">ejemplo de efecto Sun-Kissed</a>. Ajustamos el dibujo y el tono a tu piel. El color puede suavizarse, pero no se garantiza que desaparezca por completo."
  },
  "tratamientos/cejas-valles-oriental.html": {
    "¿Lifting y laminado de cejas son lo mismo?": "Sí. En Granollers puedes ordenar el pelo <a href=\"/tratamientos/nohuska-natural-brow-granollers.html#laminado-sin-tinte\">sin cambiar tu color</a> o darle también intensidad con <a href=\"/tratamientos/nohuska-natural-brow-granollers.html#natural-brow-con-tinte\">Natural Brow™ con tinte híbrido</a>. Ambas opciones incluyen visagismo, diseño y depilación. Compara los <a href=\"/resultados.html?sede=granollers#resultado-2\">acabados de Nohuska con y sin tinte</a>.",
    "¿Qué diferencia hay entre tinte y micropigmentación?": "El <a href=\"/tratamientos/tinte-hibrido-cejas-granollers.html\">tinte híbrido</a> da color al pelo existente. Si hay huecos, podemos estudiar un diseño pelo a pelo con <a href=\"/tratamientos/micropigmentacion-cejas-granollers.html#microblading\">microblading (257 €)</a> o <a href=\"/tratamientos/micropigmentacion-cejas-granollers.html#nanoblading\">nanoblading manual (277 €)</a>. El repaso a las 6–8 semanas cuesta 50 € aparte. <span lang=\"ca\">Vens del Vallès Oriental? Demana una <a href=\"#valoracion-gratuita\">valoració gratuïta a Granollers</a> abans de triar la tècnica.</span>"
  },
  "tratamientos/pestanas-valles-oriental.html": {
    "¿Qué incluye Korean Gaze™?": "<a href=\"/tratamientos/nohuska-natural-brow-granollers.html#natural-brow-con-tinte\">Natural Brow™</a> para tus cejas y <a href=\"/tratamientos/lifting-pestanas-granollers.html#lifting-con-tinte\">lifting coreano con tinte vegano</a> para tus pestañas. Una cita de unos 90 minutos en Granollers por 85 €. Para ver el efecto en la pestaña natural, fíjate en la curva y el color de las puntas en este <a href=\"/resultados.html?sede=granollers#resultado-5\">lifting con tinte</a>."
  },
  "tratamientos/freckles-valles-oriental.html": {
    "¿Puedo empezar con pocas pecas?": "Sí. Prueba primero unos puntos de maquillaje en la nariz y observa el efecto con luz natural. Valentina adapta el <a href=\"/resultados.html?sede=granollers#resultado-10\">diseño Sun-Kissed</a> a tus rasgos y a la intensidad que te guste. Si te gusta la distribución, consulta cómo se trabajan las <a href=\"/tratamientos/micropigmentacion-pecas-granollers.html\">pecas semipermanentes a mano en Granollers</a> y cómo evoluciona el color."
  },
  "barcelona.html": {
    "¿Dónde está Nohuska Beauty Lab Barcelona?": "Nohuska Beauty Lab Barcelona está en Carrer de Provença, 238, 08008 Barcelona, en l’Antiga Esquerra de l’Eixample. Atendemos solo con cita previa. Pregunta por Nohuska Beauty Lab y confirma tu cita directamente con nosotros en el +34 624 011 715.",
    "¿Cómo llego en transporte público al estudio del Eixample?": "Puedes llegar en FGC a Provença (salida Balmes–Provença) o en metro a Diagonal (L3 y L5). Si vienes por Passeig de Gràcia, toma Carrer de Provença en dirección a Rambla de Catalunya. Consulta <a href=\"#como-llegar\">cómo llegar al número 238</a> antes de salir.",
    "¿Puedo pedir una valoración gratuita en el Eixample?": "Sí. Para <a href=\"#valoracion\">pedir una valoración gratuita</a> o consultar fechas para enero, escribe a Nohuska por WhatsApp. Indica Barcelona, el tratamiento y qué días te van bien. La cita con Valentina queda reservada cuando confirmamos contigo la sede, el día y la hora.",
    "¿Qué diferencia hay entre el laminado y el nanoblading?": "Si te gusta el grosor de tu ceja pero cuesta peinarla, el <a href=\"/tratamientos/laminado-cejas-barcelona.html\">laminado</a> orienta el pelo sin agujas. Natural Brow™ añade tinte híbrido. Si te maquillas a diario un hueco sin pelo, el <a href=\"/tratamientos/micropigmentacion-cejas-barcelona.html#nanoblading\">nanoblading manual</a> dibuja trazos con pigmento. Valoramos tu piel antes de recomendarte una técnica."
  },
  "en/freckles-tattoo-barcelona.html": {
    "Can I try the look before getting faux freckles tattooed?": "Try a face makeup pencil for a day. Unlike makeup, <a href=\"#signature-freckles\">semi-permanent handpoke freckles</a> do not wash off. The colour may fade but may never fully disappear. <a href=\"/pecas/como-tener-pecas-naturales.html?sede=barcelona\" hreflang=\"es\">Makeup guide (Spanish)</a> · <a href=\"/guias/micropigmentacion-pecas-curacion-cuidados.html?sede=barcelona\" hreflang=\"es\">Healing and aftercare (Spanish)</a>."
  },
  "ca/micropigmentacio-pigues-barcelona.html": {
    "Com puc provar l’efecte abans de decidir-me?": "Prova primer un llapis de maquillatge facial. A diferència del maquillatge, les <a href=\"#signature-freckles\">pigues semipermanents amb tècnica manual Handpoke</a> no marxen quan et desmaquilles. El color pot perdre intensitat sense desaparèixer del tot. <a href=\"/pecas/como-tener-pecas-naturales.html?sede=barcelona\" hreflang=\"es\">Guia de maquillatge (castellà)</a> · <a href=\"/guias/micropigmentacion-pecas-curacion-cuidados.html?sede=barcelona\" hreflang=\"es\">Evolució i cures (castellà)</a>."
  },
  "en/brow-lamination-barcelona.html": {
    "How does brow mapping work if my eyebrows are uneven?": "We check where your brows sit at rest and when you smile. We agree on the start, arch and tail before removing any hair. Both <a href=\"#laminado-sin-tinte\">brow lamination without tint</a> and <a href=\"#natural-brow-con-tinte\">Natural Brow™ with hybrid tint</a> include mapping and shaping at our Eixample studio. The aim is balance, not identical brows."
  },
  "ca/laminat-celles-barcelona.html": {
    "Com funciona el visatgisme si tinc les celles asimètriques?": "Observem les celles en repòs i quan somrius. Abans de depilar, acordem on començaran, on quedarà l’arc i on acabaran. A l’Eixample, tant el <a href=\"#laminado-sin-tinte\">laminat de celles sense tint</a> com el <a href=\"#natural-brow-con-tinte\">Natural Brow™ amb tint híbrid</a> inclouen el disseny. Busquem equilibri, no pas dues celles idèntiques."
  },
  "en/scalp-micropigmentation-barcelona.html": {
    "How many appointments are included?": "At our Barcelona studio, €540 covers all three sessions for the <a href=\"#entradas\">temples</a>. For a wider parting, <a href=\"#densidad-femenina\">female scalp micropigmentation starts at €790</a>. We assess coverage and the number of sessions individually for areas other than the temples. Maintenance is separate."
  },
  "ca/micropigmentacio-capillar-barcelona.html": {
    "Quantes sessions inclou el preu?": "A Barcelona, els 540 € de les <a href=\"#entradas\">entrades</a> inclouen tres sessions. Si se t’eixampla la ratlla, la <a href=\"#densidad-femenina\">micropigmentació capil·lar femenina parteix de 790 €</a>. Fora de les entrades, acordem el nombre de sessions segons la zona. El manteniment es paga a part."
  },
  "en/microblading-nanoblading-barcelona.html": {
    "What is the difference between microblading and nanoblading?": "At Nohuska we use a hand tool for both techniques. If you only pencil in the tail of your brow, <a href=\"#microblading\">microblading</a> can define that section without changing the front. With <a href=\"#nanoblading\">nanoblading</a> we draw especially fine strokes between your brow hairs, following their direction. This is different from machine nano brows."
  },
  "ca/micropigmentacio-celles-barcelona.html": {
    "Quina diferència hi ha entre microblading i nanoblading?": "A Nohuska fem totes dues tècniques a mà. Si només et maquilles la cua de la cella, el <a href=\"#microblading\">microblading</a> pot definir aquest tram sense canviar-ne l’inici. Amb el <a href=\"#nanoblading\">nanoblading</a> intercalem traços molt fins entre els pèls seguint la seva direcció. No fem servir dermògraf."
  },
  "en/eyelash-extensions-barcelona.html": {
    "Should I choose a lash lift, tint or extensions?": "A <a href=\"/tratamientos/pestanas-barcelona.html#tinte-pestanas\">lash tint</a> adds colour without changing the curl. Our Eixample studio offers a Korean lash lift <a href=\"/tratamientos/pestanas-barcelona.html#lifting-sin-tinte\">without tint</a> or <a href=\"/tratamientos/pestanas-barcelona.html#lifting-con-tinte\">with vegan tint</a>. Both take about an hour and use your own lashes. Choose extensions for extra length or fullness."
  },
  "ca/extensions-pestanyes-barcelona.html": {
    "I si només vull enfosquir o corbar les pestanyes?": "Si només vols color, demana un <a href=\"/tratamientos/pestanas-barcelona.html#tinte-pestanas\">tint de pestanyes</a>. A l’Eixample pots triar el lífting coreà <a href=\"/tratamientos/pestanas-barcelona.html#lifting-sin-tinte\">sense tint</a> o <a href=\"/tratamientos/pestanas-barcelona.html#lifting-con-tinte\">amb tint vegà</a>. Totes dues opcions duren una hora aproximadament i treballen la pestanya natural. Per guanyar llargada i densitat, valora les extensions."
  }
};
const guide='tratamientos/guia-tratamientos-nohuska.html';
const files=[...Object.keys(edits),guide];
function localPrices(h){
 // The two actual links do not change; put each starting price beside the right city.
 const pattern=/(¿Se ensancha la raya\? )Consulta la densidad femenina en (<a [^>]+>Barcelona<\/a>) o (<a [^>]+>Granollers<\/a>), desde 750 € en Granollers y desde 790 € en Barcelona\./;
 const phrase='$1Consulta los precios de la densidad capilar femenina según la sede: $2 desde 790 € y $3 desde 750 €.';
 assert(pattern.test(h)||h.includes('Consulta los precios de la densidad capilar femenina según la sede:'),guide);
 return h.replace(pattern,phrase);
}
const plain=require('./elite_2027.cjs').plain;

function edit(f,h){
 if(f===guide)return localPrices(h);
 if(!edits[f])return h;
 if(f==='tratamientos/micropigmentacion-cejas-barcelona.html'){
  h=h.replaceAll('Nanoblading en Barcelona | Microblading · Nohuska','Microblading 279 € y nanoblading 319 € en Barcelona | Nohuska');
 }
 const bcn=f.endsWith('barcelona.html'),branch=origin+(bcn?'#barcelona':'#business');
 const changed=new Map(),urls=new Set();
 for(const [q,answer] of Object.entries(edits[f])){
  const marker='<summary>'+q+'</summary>';
  assert.equal(h.split(marker).length,2,f+' '+q);
  const a=h.indexOf(marker)+marker.length, b=h.indexOf('</details>',a),prev=h.slice(a,b);
  assert(/^<p>[^]*<\/p>$/.test(prev)&&!/(wa\.me|tel:|data-contact)/.test(prev),f+' CTA');
  h=h.slice(0,a)+'<p>'+answer+'</p>'+h.slice(b);
  changed.set(q,[plain(prev),plain(answer)]);
  for(const [,href] of answer.matchAll(/href="([^"]+)"/g))urls.add(new URL(href,origin+f).href);
 }
 const social='https://www.instagram.com/hello.nohuska';
 const ids=new Map(), faq=new Set();
 const update=node=>{
  const id=node['@id'],type=node['@type'];
  if(type==='Organization'&&id===origin+'#organization'&&h.includes(social)){
   node.sameAs=[...new Set([...[node.sameAs||[]].flat(),social])];
  }
  if(type==='Person'&&id===origin+'#valentina'&&h.includes(origin+'#organization')){
   node.worksFor ||= {'@id':origin+'#organization'};
  }
  if(type==='WebPage'){
   const prior=[node.relatedLink||[]].flat();
   const menu=link=>/\/(?:ca|en)\/(?:tractaments-preus|treatments-prices)-barcelona\.html#(?:cejas|pestanas)$/.test(link);
   node.relatedLink=[...new Set([...prior.filter(s=>!menu(s)),...urls,...prior.filter(menu)])];
   if(h.includes(branch))node.contentLocation ||= {'@id':branch};
   if(node.dateModified)node.dateModified='2026-12-29';
  }
  if(type==='FAQPage')for(const q of node.mainEntity){
   if(!changed.has(q.name))continue;
   const [old,next]=changed.get(q.name);
   assert([old,next].includes(plain(q.acceptedAnswer.text)),f+' FAQ old mismatch: '+q.name);
   q.acceptedAnswer.text=next;
   faq.add(q.name);
  }
  if(type==='Service'&&id)ids.set(id,node);
 };
 const ld=/(<script [^>]*type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g;
 const blocks=[...h.matchAll(ld)].map(m=>JSON.parse(m[2]));
 for(const obj of blocks)for(const n of obj['@graph']||[obj])update(n);
 assert.equal(faq.size,changed.size,f+' FAQ');
 // Links describe the brand's actual examples, never their location or a healed outcome.
 for(const [id,n] of ids){
  const k=id.split('#')[1];
  const example={'servicio-laminado-sin-tinte':4,'servicio-natural-brow-con-tinte':2,'lifting-con-tinte':5,'densidad-femenina':13,'capilar-masculino':16,'capilar-femenino':13}[k];
  if(example&&(!bcn||example>5)&&h.includes('#resultado-'+example+'"')&&!n.subjectOf)n.subjectOf={'@type':'WebPage',url:origin+'resultados.html#resultado-'+example};
 }
 let i=0;
 return h.replace(ld,(_,start,data,end)=>start+JSON.stringify(blocks[i++]).replace(/<\//g,'<\\/')+end);
}
function build(root){
 const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r/g,'');
 const changes=new Map(files.map(f=>[f,edit(f,read(f))]));
 const xml='sitemap.xml';
 changes.set(xml,read(xml).replace(/(<loc>https:\/\/nohuska\.com\/([^<]*)<\/loc>)(?:<lastmod>[\d-]+<\/lastmod>)?/g,
 (m,p,f)=>files.includes(f)?p+'<lastmod>2026-12-29</lastmod>':m));
 for(const [f,h] of changes)if(read(f)!==h)fs.writeFileSync(path.join(root,f),h);
}
if(require.main===module)build(process.cwd());
module.exports={files,edit,build,edits,plain};
