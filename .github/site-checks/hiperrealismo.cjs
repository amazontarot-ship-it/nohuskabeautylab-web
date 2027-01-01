'use strict';
// Granollers only. This is the last step of the static build, after lash_local.
// Reuse the published components, offer identifiers and message templates.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const pages=[
 'tratamientos/micropigmentacion-cejas-granollers.html',
 'ca/micropigmentacio-celles-granollers.html',
 'en/microblading-nanoblading-granollers.html',
 'tratamientos/micropigmentacion-valles-oriental.html',
 'tratamientos/powder-brows-granollers.html'
];
const origin='https://nohuska.com/';
const profiles=[
 {
  meta:'Microblading de cejas en Granollers: 257 €. Diseño previo y trazos pelo a pelo. Nanoblading manual: 277 € · 2 h aprox. Repaso aparte: 50 €. Cita por WhatsApp.',
  micro:'Microblading de cejas en Granollers: visagismo, diseño previo y trazos manuales en la dirección del pelo. Elegimos el tono según tu pelo y tu piel. Repaso aparte: 50 € a las 6–8 semanas.',
  booking:'Pedir cita de microblading de cejas en Granollers por WhatsApp · 257 €',
  answers:{
   1:([work,book,review,renew,correct])=>'En Nohuska Beauty Lab, la primera sesión de microblading de cejas en Granollers cuesta 257 €. Incluye visagismo, diseño previo, elección del tono, trazos manuales pelo a pelo y cuidados por escrito. Antes de empezar, ves el dibujo y ajustamos contigo el grosor. Trabajamos con precisión para minimizar las molestias, que varían de una persona a otra. La valoración es gratuita. Puedes '+work+' o '+book+'. El '+review+' aparte. El '+renew+'. Si ya llevas pigmento, valoramos primero si es viable una '+correct+'.',
   2:([previous])=>'En Nohuska trabajamos ambas técnicas a mano. Si te falta pelo en la cola, el microblading puede definirla sin tocar el inicio. Con Nanoblading Firma intercalamos trazos ultrafinos entre tus pelos, sin dermógrafo. Para conseguir un efecto hiperrealista, adaptamos la dirección y la separación de cada trazo al pelo de esa zona. Si ya llevas pigmento, pide una '+previous+' para saber si se distinguirían los trazos.',
   5:([work,cases,hygiene,reviews])=>'En el '+work+', fíjate en el ángulo y la separación de los trazos. Para ver nanoblading, compara los '+cases+'. Las imágenes de la sesión no predicen el resultado cicatrizado. Consulta el '+hygiene+' y las '+reviews+'. Nohuska destina el 5 % de sus beneficios a la protección animal.'
  }
 },
 {
  meta:'Microblading de celles a Granollers: 257 €. Disseny previ i traços pèl a pèl. Nanoblading manual: 277 €. Repàs a part: 50 €. Demana cita per WhatsApp.',
  micro:'Microblading de celles a Granollers amb estudi de les faccions, disseny previ i traços manuals en la direcció del pèl. Triem el to segons el teu pèl i la teva pell. Repàs a part: 50 € al cap de 6–8 setmanes.',
  booking:'Demana cita de microblading de celles a Granollers per WhatsApp · 257 €',
  answers:{
   2:()=>'A Nohuska Beauty Lab Granollers, la primera sessió de microblading de celles costa 257 €. El repàs al cap de 6–8 setmanes costa 50 € a part. Amb un repàs, el total és de 307 €. Pots demanar una valoració gratuïta o reservar la primera sessió per WhatsApp.',
   4:()=>'Treballem a mà en tots dos casos. Si et falta pèl a la cua de la cella, el microblading pot definir-la sense tocar-ne l’inici. Amb el nanoblading intercalem traços molt fins entre els pèls, sense dermògraf. Per aconseguir un efecte hiperrealista, adaptem la direcció i la separació dels traços a cada zona.',
   5:()=>'Estudiem la pell, el pèl i el pigment que hi pugui quedar. Abans de començar, veus el disseny al mirall, ajustem la forma i triem el to amb tu. Treballem amb precisió per reduir les molèsties, que varien segons la persona. Et donem les pautes de cura per escrit.'
  }
 },
 {
  meta:'Eyebrow microblading in Granollers: €257. Preview your shape before the first stroke. Manual nanoblading: €277. Touch-up: €50 extra. Book via WhatsApp.',
  micro:'Eyebrow microblading in Granollers with a custom brow map and hand-drawn strokes that follow your natural hair growth. We match the pigment to your hair and skin. A touch-up at 6–8 weeks is €50 extra.',
  booking:'Request an eyebrow microblading appointment in Granollers on WhatsApp · €257',
  answers:{
   2:()=>'Your first eyebrow microblading session at Nohuska Beauty Lab in Granollers costs €257. A touch-up at 6–8 weeks is €50 extra, bringing the total with one touch-up to €307. You can request a free consultation or book the first session on WhatsApp.',
   4:()=>'We use a hand tool for both techniques. If the tail of your brow looks sparse, microblading can define it without changing the front. With nanoblading we draw especially fine strokes between your brow hairs, unlike machine nano brows. For a hyperrealistic look, we vary the angle and spacing of each stroke to match the hair in that part of your brow.',
   5:()=>'We assess your skin, brow hair and any previous pigment. You see the design in the mirror, adjust the shape with us and choose a shade before we start. We work carefully to minimise discomfort, which varies from person to person. You leave with written aftercare instructions.'
  }
 }
];
function profile(html,i){
 const p=profiles[i], answers=new Map();
 const description=html.match(/<meta content="([^"]*)" name="description"/)[1];
 let n=0;
 html=html.replaceAll(description,p.meta).replace(/(<details[^>]*><summary>([^<]+)<\/summary><p>)(.*?)(<\/p><\/details>)/gs,
  (all,start,q,prev,end)=>{
   const change=p.answers[++n];
   if(!change)return all;
   const links=s=>s.match(/<a [^>]+>.*?<\/a>/g)||[];
   const next=change(links(prev));
   assert.deepEqual(links(next),links(prev));
   assert(!next.includes('undefined'));
   answers.set(q,next.replace(/<[^>]+>/g,''));
   return start+next+end;
  });
 assert.equal(answers.size,3);
 let synced=0,services=0;
 const result=html.replace(/(<script type="application\/ld\+json"[^>]*>)(.*?)(<\/script>)/gs,(all,start,json,end)=>{
  const data=JSON.parse(json),graph=data['@graph'];
  const service=graph.find(s=>s['@type']==='Service'&&s.url?.endsWith('#microblading'));
  if(!service)return all;
  services++;
  const web=graph.find(s=>s['@type']==='WebPage');
  assert.equal(web.description,p.meta);
  service.description=p.micro;
  const action=service.potentialAction.find(a=>a.name.includes(['Pedir cita','Demana cita','Request an appointment'][i]));
  assert(action && html.includes('href="'+action.target+'"'));
  action.name=p.booking;
  service.offers.potentialAction={...action};
  if(!i)service.offers.description='Microblading de cejas en Granollers: 257 € por la primera sesión con diseño previo y trazos manuales. Valoración gratuita. Repaso aparte a las 6–8 semanas: 50 €.';
  for(const entry of graph.find(x=>x['@type']==='FAQPage').mainEntity){
   if(!answers.has(entry.name))continue;
   entry.acceptedAnswer.text=answers.get(entry.name);
   synced++;
  }
  return start+JSON.stringify(data)+end;
 });
 assert.equal(services,1);assert.equal(synced,3);
 return result;
}
function build(root){
 const file=f=>path.join(root,f);
 const read=f=>fs.readFileSync(file(f),'utf8');
 const changed=new Map();
 pages.slice(0,3).forEach((f,i)=>changed.set(f,profile(read(f),i)));
 const route='/'+pages[0];
 const current='<a href="'+route+'">técnicas manuales de microblading y nanoblading en Granollers</a>';
 const linked=current.replace(route,route+'#microblading');
 changed.set(pages[3],read(pages[3]).replace(current,linked));
 const powder=read(pages[4]),phrase='Powder+Brows+en+Granollers%3A+cejas+efecto+polvo.';
 assert.equal(powder.split(phrase).length,3);
 changed.set(pages[4],powder.replaceAll(phrase,'Powder+Brows+en+Granollers%3A+cejas+efecto+polvo+%28287+%E2%82%AC%29.'));
 const booking=changed.get(pages[0]).match(/<a data-cta-position="directo-microblading"[^>]+href="(https:\/\/wa.me\/34624011715\?text=[^"]+)"/)[1];
 changed.set('llms.txt',read('llms.txt').replace('diseño personalizado y trazos manuales pelo a pelo, 257 € sin repaso.',
  'microblading de cejas con visagismo y trazos manuales pelo a pelo. Primera sesión: 257 €. Repaso aparte a las 6–8 semanas: 50 €. [Pedir cita de microblading en Granollers por WhatsApp]('+booking+').'));
 let sitemap=read('sitemap.xml');
 for(const f of pages){
  const prefix='<loc>'+origin+f+'</loc><lastmod>';
  const before=prefix+(f===pages[4]?'2026-12-27':'2026-12-29');
  assert(sitemap.includes(before));
  sitemap=sitemap.replace(before,prefix+'2027-01-01');
 }
 changed.set('sitemap.xml',sitemap);
 for(const [f,h] of changed)assert.notEqual(h,read(f),f);
 for(const [f,h] of changed)fs.writeFileSync(file(f),h);
}
module.exports={build,pages};
if(require.main===module)build(process.cwd());
