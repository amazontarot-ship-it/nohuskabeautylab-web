'use strict';
// A single local offer in three languages, plus its existing regional guide.
// All hrefs, prices, price types, media and contact behaviour stay on the original contract.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const pages=["tratamientos/micropigmentacion-pecas-granollers.html","ca/micropigmentacio-pigues-granollers.html","en/freckles-tattoo-granollers.html","tratamientos/freckles-valles-oriental.html"];
const site='https://nohuska.com/';
const brand='Nohuska Signature Freckles™';
const copy=[
 {
  desc:'Pecas semipermanentes en Granollers desde 190 € según zona y diseño. Signature Freckles™ con técnica manual Handpoke. Valoración gratuita y cita por WhatsApp.',
  caption:'Signature Freckles™: pecas de distintos tamaños y separaciones en el puente de la nariz y las mejillas.',
  types:'Signature Freckles™ · Micropigmentación de pecas hiperrealistas con técnica manual Handpoke',
  label:'Solicitar cita de pecas en Granollers por WhatsApp',
  faq:{
   1:['¿Cómo puedo tener pecas sin maquillarlas cada día ni tomar el sol?', 'Para probar el efecto un día, mira {0}. Si prefieres que sigan al desmaquillarte, la micropigmentación crea pecas semipermanentes sin necesidad de broncearte. La duración varía con la piel, la exposición solar y los cuidados. El pigmento puede atenuarse sin desaparecer del todo. Aquí puedes ver {1}.'],
   2:['¿Cómo se consigue que las pecas no parezcan puntos repetidos?', 'En Nohuska Signature Freckles™ empezamos con un dibujo sobre tu piel. Valentina alterna tamaños, intensidades y espacios según tus facciones, tu tono y tu subtono. Con la técnica manual Handpoke trabaja cada peca por separado. En este {0} puedes comparar la distancia entre los puntos de la nariz y los de las mejillas.'],
   3:['¿Cuánto cuestan las pecas semipermanentes en Granollers?', 'Signature Freckles™ cuesta desde 190 €, según la zona y el diseño. Puedes elegir el puente de la nariz, añadir las mejillas o pedir un diseño Full Face. La carta de Granollers no fija precios por tallas. En la valoración gratuita te damos un presupuesto personalizado. Para {0}, dinos qué zona tienes en mente.'],
   4:['¿Dónde hacerme pecas en Granollers y el Vallès Oriental?', '{0} te atiende con cita previa en Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers. También realiza {1}, con su propia tarifa. Consulta las {2}: 5,0/5 en 62 reseñas del centro a 1 de enero de 2027.'],
   9:['¿Puedo realzar mis pecas naturales con un efecto sunkissed discreto?', 'Sí, si tu piel es apta. Podemos dejar solo unas pocas pecas sobre la nariz o dispersarlas hacia los pómulos. Puedes ver {0}. El dibujo orienta sobre la distribución, no sobre el color cicatrizado. No pigmentamos sobre lunares ni manchas dudosas. Si una marca cambia, consulta primero con dermatología.']
  }
 },
 {
  desc:'Pigues semipermanents a Granollers des de 190 € segons la zona i el disseny. Signature Freckles™ amb tècnica manual Handpoke. Valoració gratuïta per WhatsApp.',
  caption:'Signature Freckles™: pigues de mides diferents, amb espais irregulars al pont del nas i a les galtes.',
  types:'Signature Freckles™ · Micropigmentació de pigues hiperrealistes amb tècnica manual Handpoke',
  label:'Demanar hora per fer-se pigues a Granollers per WhatsApp',
  faq:{
   1:['On puc reservar una sessió de pigues a Granollers?', 'A Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers. Per demanar hora per WhatsApp, indica si vols pigues al nas o també a les galtes. La cita queda reservada quan confirmem el dia i l’hora. {0}.'],
   3:['Què fa que les pigues semblin naturals?', 'Amb Nohuska Signature Freckles™ la Valentina dibuixa primer les pigues a la teva pell. Alterna mides, tons i espais per seguir les faccions, sense plantilla. Treballa cada piga a mà amb la tècnica Handpoke. {0}.'],
   4:['Quant costen les pigues semipermanents a Granollers?', 'Signature Freckles™ des de 190 €, segons la zona i el disseny. Pots triar el pont del nas, el nas i les galtes o tota la cara. La carta de Granollers no fixa preus per talles. Per a un disseny Full Face et fem un pressupost personalitzat. {0}.'],
   5:['Com puc tenir pigues sense maquillar-me cada dia ni prendre el sol?', 'Amb un llapis de maquillatge pots provar l’efecte un dia. Si vols conservar-lo quan et desmaquillis, pots valorar la micropigmentació de pigues. No cal bronzejar-se. El pigment pot perdre intensitat sense desaparèixer del tot. {0} · {1}.'],
   8:['Puc conservar les meves pigues i triar un efecte subtil?', 'Sí, si la pell ho permet. La Valentina té en compte el to i el subto de la pell i deixa espai al voltant de les pigues naturals. El dibuix no prediu el color final. No pigmentem sobre lesions ni taques dubtoses. Si una taca canvia, consulta primer dermatologia.']
  }
 },
 {
  desc:'Handpoke freckles in Granollers from €190, depending on area and design. Preview your Signature Freckles™ pattern with Valentina. Free consultation via WhatsApp.',
  caption:'Signature Freckles™: irregularly spaced freckles of different sizes across the bridge of the nose and cheeks.',
  types:'Signature Freckles™ · Hyperrealistic handpoke freckle tattoo',
  label:'Book a freckle tattoo in Granollers via WhatsApp',
  faq:{
   1:['Where can I book handpoke freckles in Granollers?', 'Nohuska Beauty Lab is at Avinguda Sant Esteve, 40, 08402 Granollers. {0} and tell us whether you want freckles on your nose or across your cheeks too. Wait for us to confirm the date and time before travelling.'],
   3:['How do you make a freckle tattoo look natural?', 'For Nohuska Signature Freckles™, Valentina sketches the pattern on your skin first. She varies size, shade and spacing to follow your features, then works by hand, one freckle at a time. {0}.'],
   4:['How much do semi-permanent freckles cost in Granollers?', 'Signature Freckles™ starts from €190, depending on the area and design. Choose the bridge of your nose, your nose and cheeks, or a full-face pattern. Our Granollers menu has no fixed prices by size. We quote Full Face designs individually at your consultation. {0}.'],
   5:['Can I get a sun-kissed look without daily makeup or tanning?', 'Yes. Try a makeup pencil for a day to see where you like your freckles. If you want them to stay when you remove your makeup, you can consider a semi-permanent freckle tattoo. Pigment may fade without disappearing completely. {0} · {1}.'],
   8:['Can I keep my own freckles and add just a few more?', 'If your skin is suitable, yes. Valentina considers your skin tone and undertone and leaves space around your natural freckles. The sketch cannot predict the healed colour. We never work over moles or suspicious spots. If a mark changes, see a dermatologist first.']
  }
 },
 {
  desc:'Pecas semipermanentes en el Vallès Oriental: diseño a mano en Granollers desde 190 €. Consulta zona, presupuesto y disponibilidad antes de desplazarte.',
  types:'Signature Freckles™ · Pecas semipermanentes a mano en Granollers',
  faq:{
   1:['¿Cómo puedo probar si me favorecen unas pocas pecas?', 'Prueba a dibujar unas pocas en el puente de la nariz con lápiz de maquillaje. Mírate en conjunto con luz natural. Si quieres conservar el efecto al desmaquillarte, Valentina adapta el {0} a tus facciones. Descubre cómo trabajamos las {1}.'],
   2:['¿El color del vídeo es el que quedará?', 'El vídeo muestra el trabajo en cabina y las pecas recién hechas. No muestra el resultado cicatrizado. El tono se suaviza de forma distinta en cada piel y puede quedar pigmento. Consulta {0}.'],
   3:['¿Dónde se hacen las pecas y cuánto cuestan en el Vallès Oriental?', 'En Nohuska Beauty Lab, Avinguda Sant Esteve, 40, 08402 Granollers. Las pecas semipermanentes cuestan desde 190 € según la zona y el diseño. Para {0}, pregunta por WhatsApp si podemos coordinar valoración y sesión en una visita. Confirma la fecha antes de desplazarte.', 'Vols pigues al nas o també a les galtes? {1} a Granollers abans de venir.']
  }
 }
];
const plain = html => html.replace(/<\/(?:p|li|div|summary)>/g,' ').replace(/<[^>]+>|&shy;/g,'').replaceAll('&amp;','&').replace(/\s+/g,' ').trim();
const ld=/<script type="application\/ld\+json">([^]*?)<\/script>/;
const targets=h=>h.match(/<a\b[^>]*>|<(?:picture|source|video|img|link|script|track)\b[^>]*>|<(h1|h2|h3|header|footer|style)\b[^]*?<\/\1>/g);
function edit(f,html){
 const i=pages.indexOf(f),c=copy[i],url=site+f;
 assert(c);
 const obj=JSON.parse(html.match(ld)[1]),g=obj['@graph'];
 const service=g.find(n=>n['@id']===url+'#service');
 const page=g.find(n=>n['@type']==='WebPage');
 const faq=g.find(n=>n['@type']==='FAQPage').mainEntity;
 assert.equal(page.url,url);
 assert.equal(page.dateModified,i<3?'2026-12-27':'2026-12-29');
 const prior=page.description;
 let index=0;
 const h=html.replace(/<details><summary>(.*?)<\/summary>(.*?)<\/details>/gs,(all,q,body)=>{
  const row=faq[index++],change=c.faq[index];
  if(!change)return all;
  assert.equal(plain(q),row.name);
  const links=body.match(/<a\b[^]*?<\/a>/g)||[];
  const p=change.slice(1).map((text,j)=>'<p'+(j?' lang="ca"':'')+'>'+text.replace(/\{(\d+)\}/g,(_,n)=>{assert(links[n]);return links[n]})+'</p>').join(' ');
  assert.deepEqual(p.match(/<a\b[^]*?<\/a>/g)||[],links);
  row.name=change[0];row.acceptedAnswer.text=plain(p);
  return '<details><summary>'+row.name+'</summary>'+p+'</details>';
 });
 assert.equal(index,faq.length);
 assert.equal(h.split(prior).length,6);
 page.description=c.desc;page.dateModified='2027-01-01';
 service.description=c.desc;service.serviceType=c.types;
 service.alternateName=[...new Set([...service.alternateName.map(n=>n==='Nohuska Signature Freckles'?brand:n),brand])];

 if(i<3){
  page.significantLink=['precios','resultados','valoracion-gratuita',i===0?'signature-freckles':'reservar'].map(id=>{
   assert(html.includes('id="'+id+'"'));
   return url+'#'+id;
  });
  page.primaryImageOfPage.caption=c.caption;
  page.potentialAction={...service.offers.potentialAction,name:c.label};
 }else{
  page.significantLink=['precios','valoracion-gratuita'].map(id=>{
   assert(html.includes('href="/'+pages[0]+'#'+id+'"'));
   return site+pages[0]+'#'+id;
  });
  const video=g.find(n=>n['@type']==='VideoObject');
  assert.equal(video.contentUrl,site+'assets/rediseno/video/pecas-estrella-bucle.mp4');
  video.name='Signature Freckles™: aplicación a mano y primer vistazo en Nohuska';
  video.description='Aplicación manual de pecas, primeros planos del rostro y reacción ante el espejo. Se ve el resultado inmediato, no el cicatrizado.';
 }
 const out=h.replaceAll(prior,c.desc).replace(ld,()=>'<script type="application/ld+json">'+JSON.stringify(obj)+'</script>');
 assert.deepEqual(targets(out),targets(html));
 return out;
}
function build(out){
 const read=f=>fs.readFileSync(path.join(out,f),'utf8');
 const changed=pages.map(f=>[f,edit(f,read(f))]);
 let map=read('sitemap.xml');
 // Google Maps, Granollers, 01/01/2027: 62 reviews of the studio, not of a single service.
 const home=read('index.html');
 const reviewed=home
  .replace('59 reseñas en Google · Granollers','62 reseñas en Google · Granollers')
  .replace('59 reseñas de Granollers (consultado el 27 de diciembre de 2026)','62 reseñas de Granollers (consultado el 1 de enero de 2027)')
  .replace('"dateModified":"2026-12-27"','"dateModified":"2027-01-01"');
 assert.equal(reviewed.match(/62 reseñas/g)?.length,2);
 assert(!reviewed.includes('59 reseñas'));
 assert.deepEqual(targets(home),targets(reviewed));
 changed.push(['index.html',reviewed]);
 const homeEntry='<loc>https://nohuska.com/</loc><lastmod>2026-12-29</lastmod>';
 assert.equal(map.split(homeEntry).length,2);
 map=map.replace(homeEntry,homeEntry.replace('2026-12-29','2027-01-01'));
 for(const f of pages){
  const before='<loc>'+site+f+'</loc><lastmod>2026-12-29</lastmod>';
  assert.equal(map.split(before).length,2);
  map=map.replace(before,before.replace('2026-12-29','2027-01-01'));
 }
 const prev=read('llms.txt');
 const llms=prev.split('\n').map(l=>{
  if(l.startsWith('- Granollers · Signature Freckles desde 190 € según zona y diseño.'))return l
    .replace('[English]('+site+pages[2]+')','[Request a freckle appointment in Granollers]('+site+pages[2]+'#reservar)')
    .replace('[Català]('+site+pages[1]+')','[Demanar hora per fer-se pigues a Granollers]('+site+pages[1]+'#reservar)');
  if(l.startsWith('- [Signature Freckles en Granollers]'))return l.replace('técnica manual Handpoke con diseño personalizado.', 'Nohuska Signature Freckles™ · pecas semipermanentes con técnica manual Handpoke desde 190 € según zona y diseño. Valoración gratuita en Avinguda Sant Esteve, 40, Granollers (Vallès Oriental).');
  return l;
 }).join('\n');
 const prior=prev.split('\n');
 assert.equal(llms.split('\n').filter((l,i)=>l!==prior[i]).length,2);
 for(const [f,v] of [...changed,['llms.txt',llms],['sitemap.xml',map]])fs.writeFileSync(path.join(out,f),v);
}
module.exports={build,edit,pages};
