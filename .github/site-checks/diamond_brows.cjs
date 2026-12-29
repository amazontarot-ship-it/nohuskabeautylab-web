'use strict';
// Reescritura editorial de FAQ existentes, sin añadir bloques, variar enlaces ni duplicar ofertas.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {tarifa} = require('./tarifas.cjs');

const routes = {
  es: 'tratamientos/micropigmentacion-cejas-',
  ca: 'ca/micropigmentacio-celles-',
  en: 'en/microblading-nanoblading-'
};
const cities = ['granollers', 'barcelona'];
const files = Object.values(routes).flatMap(prefix => cities.map(city => prefix + city + '.html'));
const plain = html => html.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

function answers(lang, city) {
  const b = city === 'barcelona';
  const town = b ? 'Barcelona' : 'Granollers';
  const [micro,nano,touch] = ['microblading','nanoblading','repaso-nohuska']
    .map(code=>parseInt(tarifa(city,code).price,10));
  if (lang === 'ca') return [
    ['Quin preu té el nanoblading', () =>
      `A Nohuska Beauty Lab ${town}, la primera sessió de nanoblading manual costa ${nano} € i dura unes dues hores. Si cal un repàs al cap de 6–8 setmanes, es paga a part: ${touch} €. Amb un repàs, el total és de ${nano+touch} €.`],
    ['Quina diferència hi ha entre microblading', () =>
      'A Nohuska fem totes dues tècniques a mà. Si només et maquilles la cua de la cella, el microblading pot definir aquest tram sense canviar-ne l’inici. Amb el nanoblading intercalem traços molt fins entre els pèls seguint la seva direcció. No fem servir dermògraf.'],
    ['Quant dura el resultat?', () =>
      `Les dues hores corresponen a la primera sessió de nanoblading. El temps que es manté visible el pigment varia segons la pell i com evoluciona el color. El repàs a les 6–8 setmanes (${touch} €) és diferent del retoc anual de manteniment (177 €).`],
    [b ? 'Em puc fer microblading durant' : 'Si visc fora de Granollers', () => b
      ? 'Abans de reservar a l’Eixample, envia’ns les dates de l’estada per WhatsApp. La valoració és gratuïta. Si cal un repàs, preveu una altra visita al cap de 6–8 setmanes. Si no pots tornar, consultem primer com fer el seguiment. La cita queda confirmada quan acordem la data.'
      : 'Sí. Abans de venir a Granollers, demana una valoració gratuïta per WhatsApp. Indica’ns quins dies et van bé i mirarem la disponibilitat per a la primera sessió i, si cal, per al repàs al cap de 6–8 setmanes. Confirmem la cita quan acordem la data.']
  ];
  if (lang === 'en') return [
    ['How much is nanoblading', () =>
      `Your first manual nanoblading appointment at Nohuska Beauty Lab ${town} takes about two hours and costs €${nano}. If you need a touch-up 6–8 weeks later, it costs €${touch} separately. The total with one touch-up is €${nano+touch}.`],
    ['What is the difference between microblading', () =>
      'At Nohuska we use a hand tool for both techniques. If you only pencil in the tail of your brow, microblading can define that section without changing the front. With nanoblading we draw especially fine strokes between your brow hairs, following their direction. This is different from machine nano brows.'],
    ['How long do the results last?', () =>
      `Two hours is the approximate length of your first nanoblading appointment. How long the pigment stays visible varies with your skin and how the colour fades. A touch-up at 6–8 weeks (€${touch}) is separate from an annual colour refresh (€177).`],
    [b ? 'Can I have microblading while visiting' : 'Can I plan both visits', () => b
      ? 'Send us your travel dates on WhatsApp before booking in Eixample. Your consultation is free. If you need a touch-up, plan a separate visit 6–8 weeks later. If you cannot return, ask about follow-up first. Your appointment is confirmed when we agree on a date. You can write in English and check the language of your appointment before travelling.'
      : 'Yes. Message us on WhatsApp for a free consultation before travelling to Granollers. We can check dates for your first session and, if needed, a touch-up 6–8 weeks later. Your appointment is confirmed when we agree on a date. If you need a particular language, please check before travelling.']
  ];
  if (b) return [
    ['¿Cuánto cuestan el microblading y el nanoblading', ([m,n]) =>
      `En Nohuska Beauty Lab Barcelona, la primera sesión de ${m} manual cuesta ${micro} € y la de ${n}, ${nano} €. Si necesitas un repaso a las 6–8 semanas, se paga aparte (${touch} €). Con un repaso, el total es de ${micro+touch} € para microblading o ${nano+touch} € para nanoblading.`],
    ['¿Cuánto tiempo debo reservar para nanoblading?', ([result]) =>
      `Reserva unas 2 horas para la primera sesión de nanoblading en Barcelona. Antes de empezar, revisamos contigo el diseño en el espejo. ¿Cuánto dura el resultado? El tiempo que permanece visible el pigmento varía según tu piel y la evolución del color. Puedes ${result} y pedir una valoración gratuita por WhatsApp.`],
    ['¿Qué diferencia hay entre microblading y nanoblading?', () =>
      'En Nohuska ambas técnicas son manuales. Si solo te maquillas la cola de la ceja, el microblading permite definir ese tramo sin marcar más el inicio. En Nanoblading Firma intercalamos trazos ultrafinos siguiendo la inclinación del pelo, sin dermógrafo. Si ya llevas sombreado, primero valoramos si los trazos se distinguirán sobre el pigmento.'],
    ['Estoy de visita en Barcelona.', ([contact]) =>
      `Antes de reservar en el Eixample, dinos las fechas de tu estancia. Puedes ${contact}, con o sin fotos. Si necesitas un repaso, será una segunda visita a las 6–8 semanas. Si no puedes volver, consultemos primero cómo hacer el seguimiento. La cita se confirma cuando acordamos contigo la fecha.`]
  ];
  return [
    ['¿Microblading o nanoblading si tengo huecos?', ([previous]) =>
      `En Nohuska Granollers trabajamos ambas técnicas a mano. Si solo te maquillas la cola de la ceja, el microblading puede definir esa zona sin cambiar el inicio. Con Nanoblading Firma intercalamos trazos ultrafinos entre tus pelos, siguiendo su dirección y sin dermógrafo. Si ya llevas pigmento, pide una ${previous} para saber si se distinguirían los trazos.`],
    ['¿Y si me quedan demasiado oscuras?', ([cases]) =>
      `Antes de empezar, revisamos contigo el dibujo, el grosor y el tono. El color puede verse más intenso al principio y suavizarse al cicatrizar. ¿Cuánto dura el resultado del nanoblading? El tiempo que permanece visible el pigmento varía según tu piel y la evolución del color. Los ${cases} son referencias, no una predicción de tu resultado.`],
    ['¿Cuánto cuesta la micropigmentación de cejas en Granollers?', ([m,n,powder,mixed,contact]) =>
      `En Nohuska Beauty Lab Granollers, la primera sesión de ${m} y la de ${n}. La cita de nanoblading dura unas 2 horas. Si necesitas un repaso a las 6–8 semanas, son ${touch} € aparte: ${nano+touch} € en total para nanoblading o ${micro+touch} € para microblading. Para un efecto difuminado, ${powder}; para combinar trazos y sombra, ${mixed}. Si dudas, ${contact} por WhatsApp.`],
    ['¿Puedo consultar desde otro municipio del Vallès Oriental', ([contact]) =>
      `Sí. Si vienes de Canovelles, Les Franqueses o Cardedeu, por ejemplo, puedes ${contact} antes de desplazarte a Granollers, con o sin fotos. Dinos qué fechas te van bien para la primera sesión. Si tienes un evento, ten en cuenta la evolución del color y la posibilidad de volver para un repaso a las 6–8 semanas. La cita se confirma cuando acordamos contigo la fecha.`]
  ];
}

function update(html, lang, city) {
  const entries = answers(lang,city), changed = new Map();
  const content = html.replace(/(<details\b[^>]*>\s*<summary\b[^>]*>)([^]*?)(<\/summary>\s*<p>)([^]*?)(<\/p>\s*<\/details>)/g,
    (full,opening,question,middle,old,closing) => {
      const key = plain(question);
      const entry = entries.find(([start]) => key.startsWith(start));
      if (!entry) return full;
      const anchors = s => s.match(/<a\b[^>]*>[^]*?<\/a>/g)||[];
      const next = entry[1](anchors(old));
      assert.ok(!next.includes('undefined'),key);
      assert.deepEqual(anchors(next),anchors(old),key);
      changed.set(key,plain(next));
      return opening+question+middle+next+closing;
    });
  assert.equal(changed.size,entries.length,lang+' '+city+' · preguntas visibles');
  let done=0;
  const output=content.replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g,
    (full,start,json,end)=>{
      const doc=JSON.parse(json);
      const faq=doc['@graph'].find(node=>node['@type']==='FAQPage');
      if(!faq)return full;
      for(const q of faq.mainEntity){
        if(!changed.has(q.name))continue;
        q.acceptedAnswer.text=changed.get(q.name);
        done++;
      }
      return start+JSON.stringify(doc)+end;
    });
  assert.equal(done,entries.length,lang+' '+city+' · respuestas en el grafo');
  if(lang==='es'&&city==='granollers'){
    const title='Microblading y nanoblading en Granollers | Nohuska';
    const description='Nanoblading manual en Granollers: 277 € por la sesión inicial de unas 2 h. Microblading: 257 €. Repaso aparte: 50 €. Reserva directa por WhatsApp.';
    const result=output.replaceAll('Microblading en Granollers | Nanoblading manual · Nohuska',title)
      .replaceAll('Microblading en Granollers: 257 €. Nanoblading manual hiperrealista: 277 €. Repaso aparte: 50 €. Consulta gratuita y reserva directa por WhatsApp.',description);
    assert.equal(result.split(title).length-1,4);
    assert(result.split(description).length-1>=4);
    return result;
  }
  return output;
}
function build(root) {
  const pages=files.map(file=>{
    const lang=Object.keys(routes).find(key=>file.startsWith(routes[key]));
    const city=cities.find(key=>file.endsWith(key+'.html'));
    const target=path.join(root,file),src=fs.readFileSync(target,'utf8');
    const dst=update(src,lang,city);
    assert.equal(update(dst,lang,city),dst,file+' · idempotencia');
    return {target,src,dst};
  });
  for (const {target,src,dst} of pages) if (src!==dst) fs.writeFileSync(target,dst);
}
module.exports={files,build};
if(require.main===module)build(process.cwd());
