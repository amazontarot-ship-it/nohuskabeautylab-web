'use strict';
// A single local catalogue for tint; the two specialists retain their URLs.
// Reproduce this layer after Omega without rewriting cards, buttons or images.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const pages=[
  "tratamientos/lifting-pestanas-granollers.html",
  "tratamientos/pestanas-granollers.html",
  "tratamientos/extensiones-pestanas-granollers.html",
  "ca/extensions-pestanyes-granollers.html",
  "en/eyelash-extensions-granollers.html",
  "tratamientos/pestanas-valles-oriental.html"
];
const day='2027-01-01',base='https://nohuska.com/';
const menuTitle='Pestañas en Granollers | Tinte, lifting y extensiones · Nohuska';
const descriptions=[
 'Lifting de pestañas en Granollers desde 45 € sin tinte. Con tinte vegano incluido, 55 €. Técnica coreana, hidratación y curva a medida en 1 h. Cita por WhatsApp.',
 'Tinte de pestañas en Granollers por 10 €, sin lifting y en varios tonos. Compara el lifting coreano desde 45 € y las extensiones por 55 €. Cita por WhatsApp.',
 'Extensiones de pestañas en Granollers: primera puesta por 55 €, pelo a pelo o con volumen sin suplemento. Diseño personalizado en unos 90 min. Cita por WhatsApp.',
 'Extensions de pestanyes a Granollers: primera posada per 55 €, pèl a pèl o amb volum sense suplement. Disseny a mida en uns 90 minuts. Cita per WhatsApp.',
 'Eyelash extensions in Granollers: €55 for a full set, classic or volume at the same price. Custom styling in about 90 minutes. Book directly via WhatsApp.',
 '¿Vienes del Vallès Oriental? En Granollers, tinte de pestañas sin lifting 10 €, lifting coreano desde 45 € y extensiones por 55 € la primera puesta. Cita previa.'
];
const card={3:'/ca/tractaments-preus-granollers.html',4:'/en/treatments-prices-granollers.html'};
const plain=s=>s.replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const review=s=>s.replace('59 reseñas de Granollers','62 reseñas de Granollers').replace('27 de diciembre de 2026','1 de enero de 2027');
function answer(i,n,s){
 if((i===0&&n===10)||(i===2&&n===12))return review(s);
 if(i===0&&n===9)return s.replace(/^.*?Reserva directamente/, 'En Nohuska Granollers, el lifting coreano cuesta 45 € sin tinte o 55 € con el tinte vegano incluido. Si tus puntas son claras, el color ayuda a que se aprecie la curva hasta el extremo. Ambas citas duran aproximadamente 1 hora e incluyen hidratación y curvatura personalizada. Reserva directamente');
 if(i===1&&n===1)return 'Si te gusta tu curva y solo quieres dar color a las puntas claras, puedes reservar el <a href="#tarifa-tinte-pestanas">tinte de pestañas sin lifting</a> por 10 € en Granollers. Hay varios tonos. Para elevar la pestaña natural sin añadir fibras, elige el <a href="/tratamientos/lifting-pestanas-granollers.html">lifting coreano</a>: 45 € sin tinte o 55 € con tinte vegano incluido. Si quieres más longitud o densidad, compara las <a href="/tratamientos/extensiones-pestanas-granollers.html">extensiones pelo a pelo y de volumen</a>.';
 if(i===1&&n===2)return s.replace('No. La primera puesta','No. Elige el volumen que mejor se adapte a tus pestañas sin pagar más. La primera puesta');
 if(i===2&&n===4)return s.replace('Primera puesta:', 'En Granollers, la primera puesta cuesta 55 € con el diseño incluido. El volumen no cambia el precio:').replace('sin suplemento en la primera puesta estándar de 55 €.', 'sin suplemento en la puesta estándar. El relleno de trabajos de Nohuska (35 €) y la retirada (15 €) son citas aparte.');
 if(i===3&&n===1)return 'A Nohuska Granollers, la primera posada costa 55 € amb el disseny inclòs, tant si tries pèl a pèl com si prefereixes volum. No hi ha cap suplement pel volum. Reserva uns 90 minuts.';
 if(i===4&&n===1)return 'At Nohuska Granollers, a full set costs €55, including personalised styling. Choose classic or volume lashes at the same price. Allow about 90 minutes.';
 if(i===3&&n===10)return 'Si només vols color, el <a href="'+card[i]+'#tarifa-tinte-pestanas">tint de pestanyes</a> costa 10 €. Per donar corba sense afegir fibres, tria el lífting coreà <a href="'+card[i]+'#tarifa-lifting-sin-tinte">sense tint (45 €)</a> o <a href="'+card[i]+'#tarifa-lifting-con-tinte">amb tint vegà inclòs (55 €)</a>. Les extensions aporten llargada i densitat.';
 if(i===4&&n===10)return 'For colour alone, choose a <a href="'+card[i]+'#tarifa-tinte-pestanas">lash tint (€10)</a>. A Korean lash lift curls your own lashes <a href="'+card[i]+'#tarifa-lifting-sin-tinte">without tint (€45)</a> or <a href="'+card[i]+'#tarifa-lifting-con-tinte">with vegan tint included (€55)</a>. Extensions add length and fullness.';
 if(i===5&&n===1)return s.replace('Puedes elegir el tono entre los disponibles.', 'Si solo buscas color, puedes elegir entre varios tonos de <a href="/tratamientos/pestanas-granollers.html#tinte-pestanas">tinte de pestañas sin lifting</a> por 10 €.');
 if(i===5&&n===3)return s.replace('55 € y unos 90 minutos. Relleno: 35 €.', '55 € y unos 90 minutos, sin suplemento por el volumen elegido. El relleno de extensiones de Nohuska cuesta 35 € y la retirada, 15 €.');
 return s;
}
function edit(f,html){
 const i=pages.indexOf(f);
 if(i<0)return html;
 const ld=/(<script type="application\/ld\+json">)([\s\S]+?)(<\/script>)/;
 const data=JSON.parse(html.match(ld)[2]), graph=data['@graph'];
 const faq=graph.find(x=>x['@type']==='FAQPage').mainEntity;
 const web=graph.find(x=>x['@type']==='WebPage');
 const services=graph.filter(x=>x['@type']==='Service');
 if(web.dateModified===day&&web.description===descriptions[i])return html;
 const old=html.match(/<meta content="([^"]+)" name="description"/)[1];
 html=html.replaceAll(old,descriptions[i]);
 web.description=descriptions[i];
 web.dateModified=day;
 if(i===1){
  const title=html.match(/<title>(.+?)<\/title>/)[1];
  html=html.replaceAll(title,menuTitle);
  web.name=menuTitle;
 }
 let count=0;
 html=html.replace(/(<details[^>]*><summary[^>]*>)(.*?)<\/summary><p>(.*?)<\/p><\/details>/gs,(all,tag,title,s)=>{
  const idx=faq.findIndex(q=>q.name===plain(title));
  assert.ok(idx>=0,title);
  const next=answer(i,idx+1,s);
  if(next===s)return all;
  assert.equal(plain(s),faq[idx].acceptedAnswer.text);
  faq[idx].acceptedAnswer.text=plain(next);
  count++;
  return tag+title+'</summary><p>'+next+'</p></details>';
 });
 assert.equal(count,2,f);
 if(i===0){
  const lift=services[0];
  lift.serviceType=['Lifting de pestañas','Lifting coreano sin tinte','Lifting coreano con tinte vegano'];
  for(const offer of lift.offers)offer.description=offer.itemOffered.description;
 }
 if(i===1){
  const tint=services.find(x=>x.url.endsWith('#tinte-pestanas'));
  tint.serviceType='Tinte de pestañas sin lifting';
  tint.alternateName.push({'@language':'en','@value':'Lash tint'});
  tint.description='Tinte de pestañas sin lifting en Granollers: 10 €. Varios tonos para dar color sin cambiar la curva ni añadir fibras.';
  tint.offers.name=tint.serviceType;
  web.relatedLink=[...new Set([...web.relatedLink,tint.url])];
 }
 if(i===2){
  for(const s of services.filter(x=>Number(x.offers?.price)===55)){
   s.offers.name='Primera puesta · '+s.name;
   s.offers.description='Diseño personalizado por 55 € en Granollers, sin suplemento por volumen. El relleno y la retirada no forman parte de la primera puesta.';
  }
 }
 if(card[i]){
  const set=services.find(x=>Number(x.offers?.price)===55);
  set.offers.description=faq[0].acceptedAnswer.text;
  web.relatedLink.push(...['tinte-pestanas','lifting-sin-tinte','lifting-con-tinte'].map(id=>base.slice(0,-1)+card[i]+'#tarifa-'+id));
 }
 if(i===5)services[0].description=web.description;
 return html.replace(ld,(_,start,json,end)=>start+JSON.stringify(data)+end);
}
function build(root){
 const write=(f,fn)=>{
  const file=path.join(root,f),before=fs.readFileSync(file,'utf8'),after=fn(before);
  if(after!==before)fs.writeFileSync(file,after);
 };
 pages.forEach(f=>write(f,h=>edit(f,h)));
 write('sitemap.xml',s=>pages.reduce((xml,f)=>{
  const key='<loc>'+base+f+'</loc><lastmod>';
  assert.equal(xml.split(key).length,2);
  return xml.replace(key+(f===pages[1]?'2026-12-27':'2026-12-29'),key+day);
 },s));
 const hub=fs.readFileSync(path.join(root,pages[1]),'utf8');
 const tintUrl=hub.match(/<li id="tarifa-tinte-pestanas">[\s\S]*?<a href="(https:\/\/wa\.me\/34624011715\?[^"]+)"/)[1];
 write('llms.txt',s=>s
  .replace('sin tinte, 45 € / aproximadamente 1 hora; con tinte vegano, 55 € / aproximadamente 1 hora.', '45 € sin tinte o 55 € con tinte vegano incluido. Aproximadamente 1 hora en ambos casos.')
  .replace('Varios tonos para definir el color sin cambiar la curva. No es el pack Korean Gaze™.', 'Varios tonos para dar color sin cambiar la curva. [Pedir cita de tinte sin lifting en Granollers por WhatsApp]('+tintUrl+').')
  .replace('55 € en unos 90 minutos. Fox Eye', '55 € en unos 90 minutos, sin suplemento por el volumen elegido. Fox Eye'));
}
module.exports={build,edit,pages,menuTitle};
if(require.main===module)build(process.cwd());
