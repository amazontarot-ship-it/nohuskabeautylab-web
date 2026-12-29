'use strict';
// Post-F11: only existing answers, local links, metadata and their structured equivalents.
// The pricing engine, primary headings, CTA messages, assets and layout are not rewritten.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const origin='https://nohuska.com';
const treatment='/tratamientos/';
const link=(dest,text)=>'<a href="'+(dest.startsWith('#')?dest:treatment+dest.replace(/(#|$)/,'.html$1'))+'">'+text+'</a>';
const pmu='micropigmentacion-cejas-',nb='nohuska-natural-brow-granollers';
const facialG='limpieza-facial-coreana-granollers',capilarB='micropigmentacion-capilar-barcelona';
const updates={
 'limpieza-facial-barcelona': [
  '¿La limpieza facial profunda incluye extracción de puntos negros?',
  'Solo si tu piel lo necesita. Antes de empezar la '+link('carta-barcelona#tarifa-kbeauty','limpieza de cutis K-Beauty en Barcelona')+' valoramos si conviene realizar extracciones. Si lo que quieres es retirar el vello fino, '+link('carta-barcelona#tarifa-silk-skin-ritual','Silk Skin Ritual')+' combina la limpieza coreana con dermaplaning.',
  'Limpieza facial coreana en el Eixample, Barcelona. K-Beauty vegana con masaje facial, cervical y capilar. 85 € · 60 min aprox. Reserva por WhatsApp.',
  'Limpieza facial coreana en Barcelona · 85 € | Nohuska'
 ],
 [facialG]: [
  '¿Qué diferencia hay entre una limpieza facial tradicional y una limpieza facial coreana?',
  'En nuestro <a href="/guias/limpieza-facial-coreana-que-es.html?sede=granollers">ritual de inspiración coreana</a> combinamos limpieza, hidratación y masaje. Si buscas una higiene facial profunda en Granollers, valoramos si tu piel necesita extracciones. Para retirar el vello fino, puedes añadir '+link('#dermaplaning','dermaplaning')+' a K-Beauty (+15 €). El ritual completo, '+link('#tarifa-silk-skin-ritual','Silk Skin Ritual')+', cuesta 65 €.',
  'Limpieza facial en Granollers: K-Beauty vegana con masaje facial, cervical y capilar. 50 € · 60 min aprox. Extracciones solo si tu piel lo necesita.'
 ],
 'limpieza-facial-valles-oriental': [
  '¿Qué significa enfoque K-Beauty?',
  'Es un ritual de inspiración coreana que adaptamos a tu piel. En Granollers, la '+link(facialG+'#tarifa-kbeauty','limpieza facial K-Beauty')+' combina cosmética vegana y masaje facial, cervical y capilar. Dura unos 60 minutos y cuesta 50 €. Con dermaplaning, '+link(facialG+'#tarifa-silk-skin-ritual','Silk Skin Ritual')+' cuesta 65 € en total.'
 ],
 'micropigmentacion-labios-barcelona': [
  '¿Nohuska está en Barcelona ciudad?',
  'Sí. Atendemos con cita previa en el <a href="/barcelona.html">Eixample de Barcelona</a> y en Granollers. Si buscas maquillaje permanente de labios en Barcelona, consulta la '+link('carta-barcelona#tarifa-lip-blush','tarifa de Lip Blush')+' y pide una '+link('#valoracion','valoración gratuita')+' para elegir el acabado.',
  'Lip Blush, Candy Lips y Powder Lips: 299 € en Barcelona (Eixample). Labios 3D 325 € y Dark Lips desde 350 €. Repaso aparte. Valoración gratuita por WhatsApp.'
 ],
 'micropigmentacion-labios-granollers': [
  '¿La micropigmentación de labios aumenta el volumen?',
  'No. La micropigmentación trabaja el color y el contorno, no es un relleno. '+link('#lip-blush','Lip Blush')+' aporta un tono suave y '+link('#labios-3d','Labios 3D')+' crea un efecto óptico de volumen sin cambiar el tamaño de tus labios. Puedes comparar los '+link('#resultados','resultados reales')+' antes de decidir.'
 ],
 'nohuska-men-barcelona': [
  '¿Qué incluye la limpieza facial para hombre en Barcelona?',
  'La '+link('carta-barcelona#tarifa-kbeauty','limpieza facial masculina K-Beauty')+' incluye higiene facial vegana y masaje facial, cervical y capilar. Cuesta 85 € y dura unos 60 minutos. Si también quieres cuidar tus cejas, consulta los '+link('#tarifa-men-essential','rituales Nohuska Men')+'.'
 ],
 'micropigmentacion-barcelona': [
  '¿También hacéis micropigmentación capilar?',
  'Sí, en Barcelona y en Granollers. Para disimular los claros de la raya sin cortar el pelo, consulta la '+link(capilarB+'#densidad-femenina','micropigmentación capilar femenina en Barcelona')+' y la <a href="/guias/micropigmentacion-capilar-mujer-densidad-entradas.html?sede=barcelona">guía de densidad sin rapar</a>. Compara el '+link(capilarB+'#resultados','antes y después de densidad')+' con el <a href="/resultados.html?sede=barcelona#resultado-16">efecto rapado</a> en pelo muy corto.',
  'Micropigmentación en Barcelona, Eixample. Compara técnicas y precios de cejas, labios, pecas y densidad capilar. Valoración gratuita por WhatsApp.'
 ],
 'centro-estetica-granollers': [
  '¿Es necesario reservar cita?',
  'Sí. En nuestro centro de Granollers atendemos con cita previa. Puedes elegir el tratamiento en la '+link('carta-granollers','carta de Granollers')+' y pedir cita por WhatsApp. Si dudas sobre qué limpieza facial elegir, empieza con una '+link(facialG+'#valoracion-piel','valoración gratuita de tu piel')+'.',
  'Centro de estética en Granollers. Diseño de cejas, lifting coreano, micropigmentación y limpieza facial vegana. Valoración gratuita por WhatsApp.'
 ],
 'cejas-granollers': [
  '¿El nanoblading incluye el repaso?',
  'No. Tras el '+link(pmu+'granollers#nanoblading','nanoblading en Granollers')+' esperamos a que cicatrice la piel. A las 6–8 semanas valoramos si conviene ajustar algún trazo. El repaso cuesta 50 € aparte.'
 ],
 'cejas-valles-oriental': [
  '¿Lifting y laminado de cejas son lo mismo?',
  'Sí. En Granollers puedes ordenar el pelo '+link(nb+'#laminado-sin-tinte','sin cambiar tu color')+' o darle también intensidad con '+link(nb+'#natural-brow-con-tinte','Natural Brow™ con tinte híbrido')+'.',
  'Diseño de cejas y laminado en el Vallès Oriental. Compara el efecto del tinte, el laminado y el pelo a pelo antes de pedir cita en Granollers.'
 ],
 'diseno-cejas-barcelona': [
  '¿Y si quiero ver la ceja más llena sin micropigmentación?',
  'Si el pelo es claro, el '+link('#tarifa-tinte-hibrido','tinte híbrido con visagismo')+' aporta color temporal. Si crece en varias direcciones, el '+link('laminado-cejas-barcelona','laminado de cejas')+' lo ordena. Ninguno crea pelo nuevo.',
  'Diseño de cejas con visagismo y depilación en Barcelona, Eixample: 20 €. Mantenimiento de la forma: 15 €. Tinte híbrido sin laminado: 35 €.'
 ],
 'freckles-barcelona': [
  '¿Freckle tattoo y micropigmentación de pecas significan lo mismo?',
  'Sí. En Barcelona diseñamos '+link('#signature-freckles','Signature Freckles')+' punto a punto con técnica manual Handpoke. Ajustamos tamaño y tono a tu piel. Son pecas semipermanentes: el color puede suavizarse, pero no se garantiza que desaparezca por completo.',
  'Pecas semipermanentes en Barcelona, Eixample. Signature Freckles: pecas hiperrealistas con técnica Handpoke desde 219 €. Valoración gratuita por WhatsApp.'
 ],
 'laminado-cejas-barcelona': [
  '¿Laminado o microblading si tengo poco pelo?',
  'El laminado orienta el pelo que ya tienes y puede dar sensación de volumen. No rellena huecos sin pelo. Para esas zonas podemos valorar un '+link(pmu+'barcelona#microblading','diseño pelo a pelo con microblading')+' en el Eixample.'
 ],
 'lifting-pestanas-granollers': [
  '¿Cuánto dura la cita de lifting coreano?',
  'En Granollers reservamos alrededor de una hora, tanto '+link('#lifting-sin-tinte','sin tinte')+' como '+link('#lifting-con-tinte','con tinte vegano')+'. El protocolo coreano es el mismo; con el tinte añadimos color a la curva.'
 ],
 'micropigmentacion-capilar-barcelona': [
  '¿Qué hago si me tiño el pelo?',
  'Cuéntanos qué tono llevas en la raíz y si prevés cambiarlo. Al diseñar el '+link('#densidad-femenina','efecto de densidad en la raya')+' nos fijamos en el contraste con el pelo que nace, no solo en el color de las puntas.',
  'Micropigmentación capilar en Barcelona, Eixample. Densidad femenina desde 790 €. Entradas: 540 € por 3 sesiones. Valoración gratuita por WhatsApp.'
 ],
 'micropigmentacion-capilar-granollers': [
  '¿Cuántas sesiones necesito?',
  'El tratamiento de '+link('#entradas','entradas')+' incluye tres sesiones por 450 € en total. En '+link('#coronilla','coronilla')+' y '+link('#densidad-femenina','densidad femenina')+' depende de la superficie, la piel y la evolución del pigmento. Si vienes desde Canovelles, Les Franqueses del Vallès o La Roca del Vallès, consulta antes cuántas visitas prevemos en Granollers.'
 ],
 'micropigmentacion-cejas-barcelona': [
  '¿Qué diferencia hay entre microblading y nanoblading?',
  'En el Eixample trabajamos ambas técnicas a mano. El '+link('#microblading','microblading')+' permite definir, por ejemplo, la cola de la ceja sin marcar más el inicio. En '+link('#nanoblading','Nanoblading Firma')+' intercalamos trazos ultrafinos siguiendo la inclinación del pelo, sin dermógrafo. Si ya llevas sombreado, valoramos si se distinguirán sobre el pigmento.',
  'Microblading en Barcelona: 279 €. Nanoblading manual hiperrealista: 319 € (unas 2 h). Repaso aparte: 80 €. Valoración gratuita por WhatsApp en el Eixample.'
 ],
 'micropigmentacion-cejas-granollers': [
  '¿Puedo recuperar un aspecto natural a los 40, 50 o 60 años?',
  'Sí. Si durante años llevaste las cejas muy finas, una foto anterior puede ayudarnos a elegir el grosor y el arco. Para valorar el '+link('#nanoblading','nanoblading pelo a pelo')+' importa cómo están tu piel y el pelo que conservas, no solo tu edad. Es un cambio visual, no un tratamiento para que crezca el pelo.'
 ],
 'micropigmentacion-pecas-granollers': [
  '¿Puedo elegir un efecto sutil sin renunciar a mis pecas?',
  'Sí. Dejamos espacio entre tus pecas y las que diseñamos a mano. Ajustamos tamaño, tono y contraste a tu piel para que los puntos no sigan un patrón. Puedes ver '+link('#resultados','resultados de Signature Freckles')+' antes de decidir. La prueba orienta, no predice el color cicatrizado.'
 ],
 'micropigmentacion-valles-oriental': [
  '¿La valoración tiene compromiso?',
  'No. En Granollers podemos valorar, por ejemplo, si te convienen '+link(pmu+'granollers#nanoblading','trazos pelo a pelo')+' o un '+link('powder-brows-granollers','sombreado suave')+'. Tú decides después.',
  'Micropigmentación en el Vallès Oriental: compara cejas pelo a pelo y sombreadas, labios, pecas y densidad capilar. Valoración gratuita en Granollers.'
 ],
 'nohuska-natural-brow-granollers': [
  '¿Qué es el visagismo y para qué sirve si tengo las cejas asimétricas?',
  'Estudiamos dónde empieza cada ceja, a qué altura se curva y cómo cambia al sonreír. Antes de depilar, acordamos el '+link('cejas-granollers#diseno-cejas','diseño de tus cejas')+'. A veces basta con conservar unos pelos bajo un arco para equilibrar la mirada sin afinar la otra ceja.'
 ],
 'pestanas-barcelona': [
  '¿Atendéis en Barcelona ciudad?',
  'Sí. En el <a href="/barcelona.html">estudio de Barcelona ciudad</a>, en el Eixample, puedes reservar lifting coreano '+link('#lifting-sin-tinte','sin tinte')+' o '+link('#lifting-con-tinte','con tinte vegano')+', extensiones y Korean Gaze™. Atendemos con cita previa.',
  'Lifting coreano de pestañas en Barcelona, Eixample: 49 € sin tinte o 59 € con tinte vegano. Una hora aprox. Consulta disponibilidad por WhatsApp.'
 ],
 'pestanas-valles-oriental': [
  '¿Qué incluye Korean Gaze™?',
  link(nb+'#natural-brow-con-tinte','Natural Brow™')+' para tus cejas y '+link('lifting-pestanas-granollers#lifting-con-tinte','lifting coreano con tinte vegano')+' para tus pestañas. Una cita de unos 90 minutos en Granollers por 85 €.'
 ],
 'tinte-hibrido-cejas-granollers': [
  '¿Cuánto cuesta el tinte de cejas solo?',
  'En Granollers, el tinte híbrido con visagismo cuesta 35 €. Si quieres también ordenar el pelo, consulta '+link(nb+'#natural-brow-con-tinte','Natural Brow™ con laminado')+'.'
 ]
};
const languages=['ca','en'];
const file=slug=>treatment.slice(1)+slug+'.html';
const files=Object.keys(updates).map(file);
const plain=t=>t.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const alternates=h=>Object.fromEntries([...h.matchAll(/<link [^>]+hreflang="(ca|en)"[^>]*>/g)]
 .map(([tag,lang])=>[lang,tag.match(/href="([^"]+)"/)[1]]));
function adapt(h,[name,answer,description,title]){
 const row='<summary>'+name+'</summary>';
 assert.equal(h.split(row).length,2,name);
 const start=h.indexOf(row)+row.length,end=h.indexOf('</details>',start);
 const old=h.slice(start,end);
 assert(/^<p>[^]*<\/p>$/.test(old)&&!/(wa\.me|tel:)/.test(old),name);
 h=h.slice(0,start)+'<p>'+answer+'</p>'+h.slice(end);
 if(title){
  const previous=h.match(/<title>(.+?)<\/title>/)[1];
  h=h.replaceAll(previous,title);
 }
 if(description){
  const current=h.match(/<meta content="([^"]*)" name="description"/)[1];
  h=h.replaceAll(current,description);
 }
 const links=[...answer.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
 let changed=0,page=0;
 h=h.replace(/(<script [^>]*type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g,(_,tag,data,close)=>{
  const json=JSON.parse(data);
  for(const node of json['@graph']||[json]){
   if(node['@type']==='WebPage'){
    const urls=links.map(l=>new URL(l,node.url).href);
    node.relatedLink=[...new Set([...(node.relatedLink||[]),...urls])];
    page++;
   }
   if(node['@type']==='FAQPage'){
    for(const q of node.mainEntity.filter(q=>q.name===name)){
     assert.equal(plain(q.acceptedAnswer.text),plain(old),name);
     q.acceptedAnswer.text=plain(answer);
     changed++;
    }
   }
  }
  return tag+JSON.stringify(json).replace(/<\//g,'<\\/')+close;
 });
 assert.equal(changed,1,name);assert.equal(page,1,name);
 return h;
}
function build(root){
 const read=f=>fs.readFileSync(path.join(root,f),'utf8').replace(/\r/g,'');
 const output=new Map(),index=['## Guías locales por idioma · Guies locals · Local guides',''];
 for(const [slug,change] of Object.entries(updates)){
  const f=file(slug),h=adapt(read(f),change);
  output.set(f,h);
  const a=alternates(h);
  if(languages.every(l=>a[l])){
   const es=origin+'/'+f;
   index.push('- ['+h.match(/<title>(.+?)<\/title>/)[1].split(' |')[0]+']('+es+') · [Català]('+a.ca+') · [English]('+a.en+')');
  }
 }
 const marker='## Consultas de Barcelona · Eixample';
 const llms=read('llms.txt').replace(/## Guías locales por idioma[^]*?(?=## Consultas de Barcelona · Eixample)/,'');
 assert(llms.includes(marker)&&index.length===11,index.join('\n'));
 output.set('llms.txt',llms.replace(marker,index.join('\n')+'\n\n'+marker));
 output.set('sitemap.xml',read('sitemap.xml').replace(/(<loc>https:\/\/nohuska\.com\/([^<]*)<\/loc><lastmod>)[\d-]+/g,
   (tag,prefix,url)=>files.includes(url)?prefix+'2026-12-29':tag));
 for(const [f,h] of output)if(h!==read(f))fs.writeFileSync(path.join(root,f),h);
}
if(require.main===module)build(process.cwd());
const localize=(f,h)=>files.includes(f)?adapt(h,updates[f.slice('tratamientos/'.length,-5)]):h;
module.exports={build,files,localize};
