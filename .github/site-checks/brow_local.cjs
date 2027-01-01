'use strict';
// A single landing per language for both finishes. Use the existing, visible
// FAQ answers as the source for their schema; never replace tariff/CTA markup.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const pages=[
  "tratamientos/nohuska-natural-brow-granollers.html",
  "ca/laminat-celles-granollers.html",
  "en/brow-lamination-granollers.html",
  "tratamientos/cejas-granollers.html",
  "tratamientos/tinte-hibrido-cejas-granollers.html",
  "tratamientos/cejas-valles-oriental.html"
];
const day='2027-01-01', origin='https://nohuska.com/';
const ref=id=>({'@id':id});
const plain=s=>s.replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const descriptions=[
 null,
 'Laminat de celles a Granollers: 45 € sense tint. Natural Brow™: estudi de les faccions, disseny, depilació, laminat i tint híbrid per 55 €. Cita per WhatsApp.',
 'Brow lamination in Granollers: €45 without tint. Natural Brow™: mapping, shaping, hair removal, lamination and hybrid tint for €55. Book via WhatsApp.',
 'Diseño y depilación de cejas en Granollers. Mantenimiento de tu forma, 10 €. Diseño personalizado con visagismo y depilación, 15 €. Cita directa por WhatsApp.',
 null,null
];
function answers(i,idx,s) {
 if(i===0 && idx===0)return 'En Granollers, el <a href="#laminado-sin-tinte">laminado de cejas sin tinte</a> cuesta 45 €. Si las puntas son claras y quieres definirlas, <a href="#natural-brow-con-tinte">Natural Brow™</a> es el tratamiento integral de Nohuska: estudiamos tus facciones con visagismo y combinamos diseño personalizado, depilación, laminado y tinte híbrido por 55 € en total. La diferencia de 10 € es el color, que elegimos contigo. Ambas citas duran alrededor de una hora. Si solo quieres color, el <a href="/tratamientos/tinte-hibrido-cejas-granollers.html#tinte-cejas-solo">tinte híbrido con visagismo</a> cuesta 35 € sin laminado. Elige tu opción y pide cita por WhatsApp.';
 if(i===1 && idx===1)return s.replace(/^.*?Si després/,'<a href="#natural-brow-con-tinte">Natural Brow™</a> és el tractament integral de celles de Nohuska a Granollers. Per 55 € inclou l’estudi de les faccions, el disseny personalitzat, la depilació, el laminat i el tint híbrid. Són 10 € més que el <a href="#laminado-sin-tinte">laminat sense tint</a> de 45 €. Si després');
 if(i===2 && idx===1)return s.replace('at Nohuska Granollers includes brow mapping, shaping, hair removal, lamination and a customised hybrid tint for €55.', 'is a complete brow treatment at Nohuska Granollers. For €55, we map your brows to your features and combine personalised shaping, hair removal, lamination and a hybrid tint chosen with you.').replace('for €45.', 'for €45, a difference of €10.');
 if(i===3 && idx===0)return s.replace(/^.*?Nohuska Men:/,'En Granollers, la <a href="#tarifa-mantenimiento-cejas">depilación de mantenimiento</a> cuesta 10 € si te gusta la forma que ya llevas. Si quieres ajustar el arco o el grosor, el <a href="#tarifa-diseno-cejas">diseño de cejas con visagismo y depilación</a> cuesta 15 €. Nohuska Men:');
 if(i===3 && idx===1)return s.replace('laminado sin tinte</a> orienta el pelo que ya tienes.', 'laminado sin tinte</a> (45 €) orienta el pelo que ya tienes. En Granollers, <a href="/tratamientos/nohuska-natural-brow-granollers.html#natural-brow-con-tinte">Natural Brow™</a> es el tratamiento integral de 55 €: visagismo, diseño personalizado, depilación, laminado y tinte híbrido.').replace('>tinte híbrido</a>.','>tinte híbrido con visagismo</a> por 35 €, sin laminado.');
 if(i===4 && idx===0)return 'El tinte de cejas en Granollers cuesta 35 € en Nohuska. Incluye visagismo y tinte híbrido, sin laminado. Si quieres cambiar también la dirección del pelo, <a href="/tratamientos/nohuska-natural-brow-granollers.html#natural-brow-con-tinte">Natural Brow™</a> reúne visagismo, diseño personalizado, depilación, laminado y tinte híbrido por 55 € en total.';
 if(i===5 && idx===0)return s.replace('sin cambiar tu color</a>', 'sin cambiar tu color</a> por 45 €').replace('con tinte híbrido</a>.','con tinte híbrido</a> por 55 €.');
 if(i===5 && idx===3)return s.replace('Sí. Si vienes del Vallès Oriental, pide cita en Granollers para','Sí. Si vienes de Cardedeu, Les Franqueses o cualquier otro municipio del Vallès Oriental, pide cita por WhatsApp antes de desplazarte. Te atendemos en Granollers. Puedes elegir');
 return s;
}
function edit(i,html) {
 const ld=/(<script type="application\/ld\+json">)([\s\S]+?)(<\/script>)/;
 const data=JSON.parse(html.match(ld)[2]), graph=data['@graph'];
 const faq=graph.find(x=>x['@type']==='FAQPage').mainEntity;
 const web=graph.find(x=>x['@type']==='WebPage');
 const services=graph.filter(x=>x['@type']==='Service');
 if(web.dateModified===day && html.includes('"dateModified":"'+day+'"'))return html;
 web.dateModified=day;
 if(descriptions[i]){
  const old=html.match(/<meta content="([^"]+)" name="description"/)[1];
  html=html.replaceAll(old,descriptions[i]);
  web.description=descriptions[i];
 }
 let changes=0;
 html=html.replace(/(<details[^>]*><summary[^>]*>)(.*?)<\/summary><p>(.*?)<\/p><\/details>/gs,(all,tag,title,answer)=>{
  const idx=faq.findIndex(x=>x.name===plain(title));
  if(idx<0)return all;
  const next=answers(i,idx,answer);
  if(next===answer)return all;
  assert.equal(plain(answer),faq[idx].acceptedAnswer.text);
  faq[idx].acceptedAnswer.text=plain(next);
  changes++;
  return tag+title+'</summary><p>'+next+'</p></details>';
 });
 assert.equal(changes,[1,1,1,2,1,2][i],pages[i]);
 if(i<=2) {
  const rate=n=>services.find(s=>Number(s.offers.price)===n);
  const full=rate(55),bare=rate(45);
  assert.match(full.name,/Natural Brow™/);
  const design=origin+pages[3]+'#diseno-cejas', maintenance=origin+pages[3]+'#depilacion-cejas';
  if(i===0) {
   full.description='Natural Brow™ es el tratamiento integral de cejas de Nohuska en Granollers. Por 55 € incluye estudio de las facciones, visagismo, diseño personalizado, depilación, laminado y tinte híbrido. Aproximadamente 1 hora, sin micropigmentación.';
   full.isRelatedTo.push(ref(design));
   bare.isRelatedTo=[bare.isRelatedTo,ref(design),ref(maintenance)];
  }else{
   // The existing photograph documents tinted brows only.
   assert.equal(bare.image['@id'],full.image['@id']);
   delete bare.image;
   graph.find(x=>x['@type']==='ImageObject').about=ref(full['@id']);
   full.description=i===1?'Tractament integral de celles a Granollers: estudi de les faccions, disseny personalitzat, depilació, laminat i tint híbrid. 55 € en total.':'Complete brow treatment in Granollers: facial analysis, brow mapping, personalised shaping, hair removal, lamination and hybrid tint. €55 in total.';
   for(const [s,others] of [[full,[45,35,15]],[bare,[55,15,10]]])
    s.isRelatedTo=others.map(price=>ref(rate(price)['@id']));
  }
  for(const s of [full,bare])s.offers.name=s.name;
 }
 if(i===3) {
  const design=services.find(s=>s['@id'].endsWith('#diseno-cejas'));
  const maintenance=services.find(s=>s['@id'].endsWith('#depilacion-cejas'));
  maintenance.isRelatedTo=ref(design['@id']);
  design.isRelatedTo.push(ref(maintenance['@id']),ref(origin+pages[0]+'#service'));
 }
 if(i===4)services[0].description='Tinte de cejas en Granollers: visagismo y tinte híbrido por 35 €, sin laminado. Color temporal personalizado.';
 return html.replace(ld,(_,start,json,end)=>start+JSON.stringify(data)+end);
}
function build(root) {
 const write=(f,fn)=>{
  const file=path.join(root,f),before=fs.readFileSync(file,'utf8'),after=fn(before);
  if(after!==before)fs.writeFileSync(file,after);
 };
 pages.forEach((f,i)=>write(f,h=>edit(i,h)));
 write('sitemap.xml',s=>pages.reduce((xml,f)=>{
  const key='<loc>'+origin+f+'</loc><lastmod>';
  assert.equal(xml.split(key).length,2);
  return xml.replace(key+'2026-12-29',key+day);
 },s));
 write('llms.txt',s=>s
  .replace('tratamiento firma de Nohuska en Granollers, 55 € en total. Por 10 € más que el laminado sin tinte de 45 €, incluye color personalizado.', 'tratamiento integral de cejas en Granollers, 55 € en total. Visagismo, diseño personalizado, depilación, laminado y tinte híbrido. La diferencia respecto al laminado sin tinte (45 €) es el color personalizado.')
  .replace(/(Laminat de celles a Granollers\]\([^\n]+html\))(?=\r?$)/m,'$1: 45 € sense tint. Natural Brow™: estudi de les faccions, disseny, depilació, laminat i tint híbrid per 55 €.')
  .replace(/(Brow lamination in Granollers\]\([^\n]+html\))(?=\r?$)/m,'$1: €45 without tint. Natural Brow™: mapping, shaping, hair removal, lamination and hybrid tint for €55.'));
}
module.exports={build,edit,pages};
if(require.main===module)build(process.cwd());
