'use strict';
// A separate editorial layer after geo_bcn_2027. Do not synthesise offers, claims or new booking URLs.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {plain}=require('./geo_bcn_2027.cjs');
const plans={},origin='https://nohuska.com/';
function page(slug,booking,title,desc,answers={}){
 const file=(slug.includes('/')?'':'tratamientos/')+slug+'.html';
 plans[file]={booking:booking.split(' '),title,desc,answers};
}
page('pestanas-barcelona','lifting-con-tinte lifting-sin-tinte',
 'Lifting coreano con tinte vegano en Barcelona | Nohuska',
 'Lifting coreano con tinte vegano en Barcelona: 59 €. Sin tinte, 49 €. Hidratación incluida en ambas opciones. Cita de una hora en Provença, 238, por WhatsApp.',{
 0:'Sí. En Nohuska Beauty Lab, Carrer de Provença, 238, Eixample, Barcelona, puedes reservar el <a href="#lifting-con-tinte">lifting coreano de pestañas con tinte vegano por 59 €</a>. Si ya te gusta tu color, el <a href="#lifting-sin-tinte">lifting coreano sin tinte cuesta 49 €</a>. Ambos incluyen hidratación y duran alrededor de una hora. Trabajamos la curva de tu pestaña, sin añadir fibras. Si no buscas curvatura, elige <a href="#tinte-pestanas">solo tinte por 20 €</a>. Puedes ver un <a href="/resultados.html?sede=barcelona#resultado-5">lifting con tinte realizado en Granollers</a>. Para pedir cita en Barcelona por WhatsApp, pulsa el precio de esta página. También ofrecemos extensiones y Korean Gaze™.'
});
page('micropigmentacion-cejas-barcelona','microblading nanoblading',null,null,{
 7:'Recién hecho, el trazo suele verse más intenso. El tono se suaviza al cicatrizar y la fijación varía según la piel. Para comparar, fíjate en la fecha de la foto respecto a la sesión. En la valoración podemos comentar este <a href="#caso-nanoblading">ejemplo de nanoblading de Nohuska</a> y qué zonas de tu ceja conviene dejar sin pigmentar.',
 15:'Sí. Si has perdido pelo en la cola de la ceja, podemos dibujar primero solo esa zona y observar cómo cambia tu expresión. El visagismo parte de tus facciones y del pelo que conservas, no de la edad. En la <a href="#valoracion">valoración en Barcelona</a> comparamos el <a href="#microblading">microblading manual (279 €)</a> con el <a href="#nanoblading">nanoblading manual (319 €)</a>. El repaso a las 6–8 semanas, si lo necesitas, cuesta 80 € aparte.'
});
page('laminado-cejas-barcelona','natural-brow-con-tinte laminado-sin-tinte',
 'Laminado de cejas en Barcelona · Con y sin tinte | Nohuska',
 'Laminado en el Eixample con diseño y depilación: 55 € sin tinte o 69 € con tinte híbrido (Natural Brow™). Compara resultados y pide cita por WhatsApp.',{
 7:'Si al peinarte la ceja te gusta cómo queda pero vuelve a caer, podemos orientar el pelo hacia la sien sin oscurecerlo. En Barcelona, el <a href="#laminado-sin-tinte">laminado sin tinte cuesta 55 €</a>. Si además las puntas son muy claras, <a href="#natural-brow-con-tinte">Natural Brow™ con tinte híbrido cuesta 69 €</a>. Ambos incluyen visagismo, diseño y depilación.'
});
page('diseno-cejas-barcelona','diseno-cejas tinte-hibrido',null,
 'Diseño de cejas con visagismo y depilación en Barcelona, 20 €. Mantenimiento, 15 €. Tinte híbrido con visagismo, 35 €. Reserva en Provença, 238 por WhatsApp.',{
 1:'Si quieres recuperar grosor, deja sin depilar las zonas que te gustaría rellenar. En el <a href="#tarifa-diseno-cejas">diseño con visagismo (20 €)</a> acordamos el arco y qué pelo conservar antes de depilar. Si prefieres mantener la forma actual, elige <a href="#tarifa-mantenimiento-cejas">mantenimiento (15 €)</a>.'
});
page('limpieza-facial-barcelona','kbeauty valoracion-piel',
 'Limpieza facial coreana con masaje en Barcelona · 85 € | Nohuska',
 'Higiene facial K-Beauty en el Eixample con cosmética vegana y masaje facial, cervical y capilar. Unos 60 minutos, 85 €. Valoración de la piel gratuita.',{
 0:'En Nohuska Beauty Lab Barcelona, la <a href="#tarifa-kbeauty">limpieza facial coreana K-Beauty Luxury Facial cuesta 85 €</a>. Reserva unos 60 minutos. Primero nos cuentas cómo notas la piel y adaptamos la limpieza y la hidratación. El masaje facial, cervical y capilar forma parte del ritual, igual que la cosmética vegana. Si dudas entre una higiene y un tratamiento con dermaplaning, pide una <a href="#tarifa-valoracion-piel">valoración gratuita de la piel</a>.'
});
page('extensiones-pestanas-barcelona','primera-puesta relleno',null,
 'Extensiones pelo a pelo o volumen en Barcelona. Primera puesta con diseño, 65 €; relleno de trabajos de Nohuska, 40 €. Pide cita directa en el Eixample.',{
 0:'En Nohuska Beauty Lab Barcelona, la <a href="#primera-puesta">primera puesta cuesta 65 €</a> y dura unos 90 minutos. Incluye el diseño y cualquier volumen y efecto del catálogo, sin suplementos. Para extensiones puestas en Nohuska, el <a href="#relleno">relleno cuesta 40 €</a>. La <a href="#retirada">retirada cuesta 20 €</a>.'
});
page('micropigmentacion-labios-barcelona','lip-blush dark-lips',
 'Micropigmentación labial en Barcelona · Lip Blush | Nohuska',null,{
 2:'No. El <a href="#lip-blush">Lip Blush en Barcelona (299 €)</a> trabaja el color y la definición dentro del contorno natural sin añadir volumen. Si lo que buscas es equilibrar un tono oscuro, pide una <a href="#dark-lips">valoración de Dark Lips</a> antes de elegir técnica. El repaso a las 6–8 semanas se cobra aparte (60 €).'
});
page('freckles-barcelona','signature-freckles',
 'Micropigmentación de pecas en Barcelona desde 219 € | Nohuska',null,{
 0:'En Barcelona ciudad, <a href="#signature-freckles">Signature Freckles con técnica manual Handpoke parte de 219 €</a>. Una distribución ligera en la nariz y un diseño que cruza ambas mejillas requieren planes distintos. Puedes <a href="#valoracion-gratuita">pedir una valoración gratuita por WhatsApp</a> para la cita en Carrer de Provença, 238. Antes de reservar, confirmamos el importe según la zona y el diseño, la revisión y los posibles retoques.'
});
page('ca/micropigmentacio-pigues-barcelona','signature-freckles',
 'Micropigmentació de pigues a Barcelona des de 219 € | Nohuska',null);
page('en/freckles-tattoo-barcelona','signature-freckles',
 'Handpoke freckle tattoo in Barcelona from €219 | Nohuska',null);
page('ca/micropigmentacio-celles-barcelona','nanoblading microblading',
 'Microblading 279 € i nanoblading 319 € a Barcelona | Nohuska',null,{
 2:'A Nohuska Beauty Lab Barcelona, la primera sessió de <a href="#nanoblading">nanoblading manual costa 319 €</a> i dura unes dues hores. Si cal un repàs al cap de 6–8 setmanes, es paga a part: 80 €. Amb un repàs, el total és de 399 €.'
});
page('en/microblading-nanoblading-barcelona','nanoblading microblading',
 'Microblading €279 and nanoblading €319 in Barcelona | Nohuska',null,{
 2:'At Nohuska Beauty Lab Barcelona, your first <a href="#nanoblading">manual nanoblading appointment costs €319</a> and takes about two hours. If you need a touch-up after 6–8 weeks, it costs €80 separately. The total with one touch-up is €399.'
});
page('ca/laminat-celles-barcelona','natural-brow-con-tinte laminado-sin-tinte',
 'Laminat de celles a Barcelona · Natural Brow™ 69 € | Nohuska',null);
page('en/brow-lamination-barcelona','natural-brow-con-tinte laminado-sin-tinte',
 'Brow lamination in Barcelona · Natural Brow™ €69 | Nohuska',null);
page('ca/neteja-facial-coreana-barcelona','kbeauty valoracion-piel',
 'Neteja facial coreana amb massatge a Barcelona · 85 € | Nohuska',null);
page('en/korean-facial-barcelona','kbeauty valoracion-piel',
 'Korean facial with massage in Barcelona · €85 | Nohuska',null);
page('ca/extensions-pestanyes-barcelona','primera-puesta relleno',null,
 'Extensions de pestanyes a Barcelona: 65 € la primera posada amb disseny i volum a triar. Reompliment de treballs de Nohuska, 40 €. Cita per WhatsApp.');
page('en/eyelash-extensions-barcelona','primera-puesta relleno',null,
 'Eyelash extensions in Barcelona: €65 for a full set with styling and your choice of volume. Refills for Nohuska sets cost €40. Book via WhatsApp.');
page('ca/tractaments-preus-barcelona','lifting-con-tinte lifting-sin-tinte',null,
 'Preus a Barcelona: lífting coreà de pestanyes amb tint vegà 59 € o sense tint 49 €, disseny de celles 20 € i neteja facial coreana 85 €. Cita per WhatsApp.');
page('en/treatments-prices-barcelona','lifting-con-tinte lifting-sin-tinte',null,
 'Barcelona prices: Korean lash lift with vegan tint €59 or without tint €49, brow shaping €20 and Korean facial €85. Book directly with Nohuska via WhatsApp.');
page('micropigmentacion-granollers','micropigmentacion',null,
 'Micropigmentación en Granollers: microblading 257 €, nanoblading 277 €, pecas Handpoke desde 190 € y lunares desde 65 €. Valoración gratuita por WhatsApp.');
page('extensiones-pestanas-granollers','primera-puesta relleno',null,
 'Extensiones en Granollers: primera puesta pelo a pelo o volumen 55 €, relleno de trabajos de Nohuska 35 € y retirada 15 €. Consulta diseños y reserva por WhatsApp.',{
 8:'El <a href="#relleno">relleno de 35 €</a> es para extensiones puestas en Nohuska. Si las llevas de otro centro, cuéntanos cuándo te las pusieron. Antes de reservar, valoramos si conviene hacer una <a href="#retirada">retirada (15 €)</a> y una <a href="#primera-puesta">primera puesta (55 €)</a>. Si tienes una fecha especial, consúltanos con antelación.'
});
page('limpieza-facial-coreana-granollers','kbeauty',
 'Limpieza facial coreana en Granollers · 50 € | Nohuska',null,{
 9:'Para la <a href="#tarifa-kbeauty">higiene facial coreana en Granollers (50 €)</a> reserva unos 60 minutos. Ese tiempo incluye el masaje facial, cervical y capilar. Si buscas una limpieza profunda por los puntos negros, primero valoramos si tu piel necesita extracciones.'
});
page('cejas-valles-oriental','cejas',null,
 'Cejas en el Vallès Oriental: diseño, laminado o pelo a pelo manual. Microblading 257 € y nanoblading 277 €, repaso aparte. Valoración en Granollers.');
page('pestanas-valles-oriental','pestanas extensiones-pestanas',
 'Lifting y extensiones de pestañas en el Vallès Oriental | Nohuska',null);
page('micropigmentacion-valles-oriental','micropigmentacion',null,
 'Micropigmentación en el Vallès Oriental: cejas, labios, pecas y densidad capilar. Consulta técnicas y precios antes de tu cita en Granollers.',{
 0:'Atendemos con cita previa en Nohuska Beauty Lab, Avinguda Sant Esteve, 40, Granollers. Si vienes por una zona con poco pelo, puedes consultar antes de desplazarte los ejemplos de <a href="/tratamientos/micropigmentacion-cejas-granollers.html#nanoblading">nanoblading de cejas</a> o las opciones de <a href="/tratamientos/micropigmentacion-capilar-granollers.html">densidad capilar en Granollers</a>.'
});

const files=Object.keys(plans);
const ld=/(<script [^>]*type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g;
const row=/(<summary>([^<]+)<\/summary><p>)([^]*?)(<\/p><\/details>)/g;
function edit(f,h){
 if(!Object.hasOwn(plans,f))return h;
 const {booking,title,desc,answers}=plans[f],changed=new Map(),urls=new Set();
 const city=f.endsWith('-barcelona.html')?'Barcelona':'Granollers';
 const anchors=[...h.matchAll(/<a\b[^>]*>/g)].map(t=>t[0]);
 const direct=booking.map(service=>{
  const choices=anchors.filter(a=>a.includes('data-service="'+service+'"'))
   .map(a=>a.match(/href="(https:\/\/wa\.me\/34624011715\?[^"]+)"/)?.[1]).filter(Boolean);
  const target=choices.find(url=>new URL(url).searchParams.get('text').toLowerCase().includes(city.toLowerCase()));
  assert(target,f+' missing contact '+service);
  return target;
 });
 const oldTitle=h.match(/<title>([^<]+)<\/title>/)[1];
 const oldDesc=h.match(/<meta [^>]*name="description"[^>]*>/)[0].match(/content="([^"]+)"/)[1];
 const text=s=>title&&s===oldTitle?title:desc&&s===oldDesc?desc:s;
 h=h.replace(/<title>[^<]+<\/title>/,'<title>'+text(oldTitle)+'</title>')
  .replace(/<meta [^>]*>/g,tag=>tag.replace(/content="([^"]+)"/,(_,s)=>'content="'+text(s)+'"'));
 let i=0;
 h=h.replace(row,(all,prefix,q,old,suffix)=>{
  const answer=answers[i++]; if(!answer)return all;
  assert(!/wa\.me|tel:|data-contact/.test(old),f+' CTA');
  for(const [,u] of old.matchAll(/href="([^"]+)"/g))assert(answer.includes('href="'+u+'"'),f+' lost '+u);
  for(const [,u] of answer.matchAll(/href="([^"]+)"/g))urls.add(new URL(u,origin+f).href);
  changed.set(q,[plain(old),plain(answer)]);
  return prefix+answer+suffix;
 });
 assert.equal(changed.size,Object.keys(answers).length,f);
 const faq=new Set();let pages=0;
 h=h.replace(ld,(m,a,data,b)=>{
  const obj=JSON.parse(data);
  for(const node of obj['@graph']||[obj]){
   if(node['@type']==='WebPage'){
    pages++;
    for(const k of ['name','headline','description'])if(node[k])node[k]=text(node[k]);
    if(urls.size)node.relatedLink=[...new Set([...[node.relatedLink||[]].flat(),...urls])];
    node.significantLink=[...new Set([...[node.significantLink||[]].flat(),...direct])];
    if(node.dateModified)node.dateModified='2026-12-29';
   }
   if(node['@type']==='FAQPage')for(const q of node.mainEntity){
    if(!changed.has(q.name))continue;
    const [old,next]=changed.get(q.name);
    assert([old,next].includes(plain(q.acceptedAnswer.text)),f+' FAQ mismatch '+q.name);
    q.acceptedAnswer.text=next;
    faq.add(q.name);
   }
   const target=node.potentialAction?.target;
   if(node['@type']==='Service'&&!node.availableChannel&&direct.includes(target)){
    node.availableChannel={'@type':'ServiceChannel',serviceUrl:target};
   }
  }
  return a+JSON.stringify(obj).replace(/<\//g,'<\\/')+b;
 });
 assert.equal(pages,1,f+' WebPage');
 assert.equal(faq.size,changed.size,f+' FAQ');
 return h;
}
function build(root){
 const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r/g,'');
 const changes=new Map(files.map(f=>[f,edit(f,read(f))]));
 for(const [f,h] of changes)assert(edit(f,h)===h,f+' idempotence');
 changes.set('sitemap.xml',read('sitemap.xml').replace(/(<loc>https:\/\/nohuska\.com\/([^<]*)<\/loc>)(?:<lastmod>[\d-]+<\/lastmod>)?/g,
 (m,p,f)=>files.includes(f)?p+'<lastmod>2026-12-29</lastmod>':m));
 for(const [f,h] of changes)if(read(f)!==h)fs.writeFileSync(path.join(root,f),h);
}
if(require.main===module)build(process.cwd());
module.exports={files,edit,build,plans,ld,row};
