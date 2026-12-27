'use strict';

// Enrich existing answers, preserving the original questions, booking controls and rate tables.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

function scalp(lang, bcn) {
  if (lang === 'es') return bcn ? {
    description: 'Micropigmentación capilar en Barcelona. Densidad femenina desde 790 €. Entradas: 540 € por 3 sesiones. Pide valoración gratuita por WhatsApp sin enviar fotos.',
    edits: [
      ['No. Basta con indicarnos la zona que te gustaría valorar y tu disponibilidad en Barcelona.',
       'No necesitas enviar fotos. Para <a href="#valoracion-capilar">pedir una valoración capilar gratuita en Barcelona</a>, dinos por WhatsApp si te preocupa la raya, las sienes o la coronilla y qué días te van bien.'],
      ['Las fibras disimulan los claros de forma temporal. Si prefieres un efecto visual más duradero, valoramos el contraste con tu raíz, cómo te peinas y si suele cambiar la raya.',
       'Si la raya parece más ancha con luz directa, ven con tu peinado habitual. En Nohuska Barcelona valoramos si se puede suavizar el contraste entre la raíz y la piel sin rapar. Compara los <a href="#nano-capilar">trazos de Nohuska Nano Capilar™</a> con un <a href="#resultados">caso de densidad femenina</a>.'],
      ['Es una referencia general, no un precio cerrado para la técnica de trazos.',
       'Ese importe no es una tarifa cerrada para la técnica de trazos. La zona que quieres trabajar y el diseño nos permiten concretar el presupuesto y las visitas necesarias.']
    ]
  } : {
    edits: [
      ['Sí. La valoración personalizada permite estudiar tu caso, explicarte las posibilidades reales del tratamiento y preparar un presupuesto cerrado antes de comenzar.',
       'Sí. Puedes <a href="#valoracion-capilar">pedir una valoración capilar gratuita en Granollers</a> por WhatsApp. Cuéntanos qué zona te preocupa y cómo llevas el pelo. Antes de empezar, acordamos el diseño, las sesiones previstas y un presupuesto cerrado.'],
      ['Las fibras disimulan los claros de forma temporal. Si prefieres un efecto visual más duradero, valoramos el contraste con tu raíz, cómo te peinas y si suele cambiar la raya.',
       'Las fibras disimulan los claros de forma temporal. Si llevas el pelo largo, valoramos cómo se abre la raya con el pelo suelto y recogido. La <a href="#densidad-femenina">densidad femenina en Granollers</a> parte de 750 €. Estudiamos si podemos trabajar entre los cabellos sin rapar.']
    ]
  };

  if (lang === 'ca') return {
    edits: [
      ['No sempre. Mirem com et pentines i si podem treballar entre els cabells llargs o fins.',
       bcn ? 'No sempre. Si se’t veu la pell a la ratlla o a la coroneta, valorem si podem treballar entre els cabells sense rapar-los. Per <a href="#valoracion-capilar">demanar una valoració gratuïta a Barcelona</a> no cal enviar cap foto. Indica’ns la zona i quan et va bé venir.'
           : 'No sempre. Si tens els cabells llargs o fins, ens fixem en com se separen quan et fas la ratlla. A Granollers valorem si la <a href="#densidad-femenina">micropigmentació capil·lar femenina</a> pot suavitzar el contrast sense rapar-te.'],
      ['Els traços de Nano Capilar™ segueixen la direcció del cabell existent per suavitzar el contrast amb la pell.',
       'Amb <a href="#nano-capilar">Nohuska Nano Capilar™</a> dibuixem traços en la direcció dels cabells que conserves. La tria depèn de com et pentines i del contrast amb la pell.']
    ]
  };

  return {
    description: bcn
      ? 'Scalp micropigmentation for women in Barcelona. Explore options for a widening part or visible crown, from €790. Free consultation in Eixample via WhatsApp.'
      : 'Scalp micropigmentation in Granollers. Hairline treatment €450 for three sessions. Hair density for women from €750. Free consultation via WhatsApp.',
    edits: [
      ['Not always. We look at your usual parting and whether it is possible to work between long or fine hair.',
       bcn ? 'Not always. If you notice a wider part or see more scalp at the crown, we assess whether we can work between your own hairs without shaving. You can <a href="#valoracion-capilar">request a free consultation in Barcelona</a> without sending photos.'
           : 'Not always. In Granollers, we look at how you wear your hair and whether we can soften the contrast along your part without shaving. See our <a href="#densidad-femenina">scalp micropigmentation options for women</a>.'],
      ['Nano Capilar™ uses individual strokes following your hair direction to soften the contrast with your scalp.',
       'With <a href="#nano-capilar">Nohuska Nano Capilar™</a>, we draw fine strokes in the direction of your existing hair. We look at how the hair falls when choosing between strokes and dots.']
    ]
  };
}

function freckles(lang, bcn) {
  if (lang === 'es') return bcn ? {
    edits: [
      ['Desde 199 €. La valoración es gratuita; el importe final y las condiciones de revisión y posibles retoques se confirman antes de reservar.',
       'Signature Freckles en Barcelona parte de 199 €. El precio depende de la zona y del diseño. Puedes <a href="#valoracion-gratuita">pedir una valoración gratuita por WhatsApp</a> para nariz, mejillas o rostro completo. Confirmamos el importe y las condiciones de revisión y posibles retoques antes de reservar.'],
      ['Mira un <a href="/resultados.html?sede=barcelona#resultado-10">diseño de Nohuska</a>.',
       'En este <a href="/resultados.html?sede=barcelona#resultado-10">diseño de Nohuska</a> puedes comparar la separación entre las pecas. El tono recién aplicado no indica cómo quedarán al cicatrizar.']
    ]
  } : {
    edits: [
      ['Puedes ver un <a href="/resultados.html?sede=granollers#resultado-10">diseño real de Signature Freckles</a>.',
       'En este <a href="/resultados.html?sede=granollers#resultado-10">diseño real de Signature Freckles</a>, fíjate en cómo cambia la distancia entre los puntos. La imagen orienta sobre el dibujo, no predice el color cicatrizado.'],
      ['El presupuesto depende de la zona y del diseño, también en Full Face.',
       'Puedes elegir solo el puente de la nariz, añadir las mejillas o pedir un diseño Full Face. El importe de partida no es un precio cerrado para todo el rostro.']
    ]
  };

  if (lang === 'ca') return {
    edits: [
      ['El color inicial no és el definitiu. Consulta com pot evolucionar abans de decidir-te.',
       'El color inicial no és el definitiu. En aquest <a href="#resultados">exemple de Signature Freckles</a> fixa’t en la distribució de les pigues, no en el to que tindran un cop cicatritzades.'],
      ['La zona i el disseny determinen el pressupost.',
       bcn ? 'A Barcelona, el pressupost depèn de la zona i del disseny. Abans de reservar, et confirmem l’import i les condicions de la revisió i dels possibles retocs.'
           : 'El pressupost varia segons el disseny. Quan demanis hora a Granollers, explica’ns si vols algunes pigues al nas o si també en vols a les galtes.']
    ]
  };

  return {
    description: bcn
      ? 'Handpoke freckle tattoo in Barcelona from €199. Preview your Signature Freckles design at Nohuska in Eixample. Request a free consultation on WhatsApp.'
      : 'Handpoke freckle tattoo in Granollers from €190. Try a Signature Freckles design across your nose and cheeks at Nohuska. Free consultation via WhatsApp.',
    edits: [
      ['The initial colour is not the final shade.',
       bcn ? 'The colour immediately after your appointment is not the healed shade. Use our <a href="#resultados">Signature Freckles example</a> to compare spacing. Ask which stage a photo shows before judging the colour.'
           : 'Fresh freckles can look more pronounced than healed ones. In our <a href="#resultados">Signature Freckles example</a>, look at how the pattern follows the face rather than expecting the same shade.'],
      ['Your quote depends on the area and design.',
       bcn ? 'Tell us if you want a few freckles on your nose or a pattern across your cheeks. We confirm your quote and any review or touch-up terms before you book. If you’re visiting Barcelona, include your travel dates.'
           : 'Your quote depends on the area and pattern. Tell us whether you want a few freckles across your nose or a wider design. If you’re travelling to Granollers, wait for a confirmed appointment before making travel plans.']
    ]
  };
}

const pages = new Map();
for (const city of ['barcelona', 'granollers']) {
  const bcn = city === 'barcelona';
  pages.set('tratamientos/micropigmentacion-capilar-' + city + '.html', scalp('es', bcn));
  pages.set('ca/micropigmentacio-capillar-' + city + '.html', scalp('ca', bcn));
  pages.set('en/scalp-micropigmentation-' + city + '.html', scalp('en', bcn));
  pages.set(bcn ? 'tratamientos/freckles-barcelona.html' : 'tratamientos/micropigmentacion-pecas-granollers.html', freckles('es', bcn));
  pages.set('ca/micropigmentacio-pigues-' + city + '.html', freckles('ca', bcn));
  pages.set('en/freckles-tattoo-' + city + '.html', freckles('en', bcn));
}

const plain = html => html.replace(/<\/(?:p|li|div|summary)>/g, ' ')
  .replace(/<[^>]+>|&shy;/g, '').replaceAll('&amp;', '&').replace(/\s+/g, ' ').trim();

function render(html, file, { description, edits }) {
  // Match text, never an FAQ index. A changed source must be reviewed, not overwritten.
  const seen = new Set();
  const answers = new Map();
  let output = html.replace(/(<details\b[^>]*>\s*<summary>([\s\S]*?)<\/summary>)([\s\S]*?)(<\/details>)/g,
    (match, start, question, content, end) => {
      let body = content;
      for (const [before, after] of edits) {
        if (!body.includes(before) && !body.includes(after)) continue;
        assert(!seen.has(before), file + ': duplicate answer ' + question);
        seen.add(before);
        if (!body.includes(after)) body = body.replace(before, after);
      }
      answers.set(plain(question), plain(body));
      return start + body + end;
    });
  assert.equal(seen.size, edits.length, file + ': unexpected FAQ text');
  const current = html.match(/<meta content="([^"]+)" name="description"/)[1];
  if (description && current !== description) {
    output = output.replace(/<meta content="[^"]+" (?:name="(?:twitter:)?description"|property="og:description")\s*\/?>/g,
      tag => tag.replace(current, description));
  }
  let synced = false;
  output = output.replace(/(<script type="application\/ld\+json">)([\s\S]+?)(<\/script>)/g, (match, start, json, end) => {
    const data = JSON.parse(json);
    const graph = data['@graph'];
    const faq = graph?.find(n => n['@type'] === 'FAQPage');
    if (!faq) return match;
    assert.equal(faq.mainEntity.length, answers.size, file + ': FAQ count');
    for (const item of faq.mainEntity) {
      assert(answers.has(item.name), file + ': unknown question ' + item.name);
      item.acceptedAnswer.text = answers.get(item.name);
    }
    if (description) {
      for (const node of graph) {
        if (node.description === current && ['WebPage', 'Service'].includes(node['@type'])) node.description = description;
      }
    }
    synced = true;
    return start + JSON.stringify(data) + end;
  });
  assert(synced, file + ': missing FAQ schema');
  return output;
}

exports.files = [...pages.keys()];
exports.build = root => {
  const changes = [];
  for (const [file, spec] of pages) {
    const full = path.join(root, file);
    const src = fs.readFileSync(full, 'utf8');
    const next = render(src, file, spec);
    if (src !== next) changes.push([full, next]);
  }
  for (const [file, next] of changes) fs.writeFileSync(file, next, 'utf8');
};
