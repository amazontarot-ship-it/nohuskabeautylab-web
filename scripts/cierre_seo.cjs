'use strict';

// Enlazado editorial. Las anclas comerciales, los casos y las tarifas ya existen.
// Aplicar tras expansion_profile.format y antes de escribir el HTML definitivo.
const cap = 'micropigmentacion-capilar-barcelona';
const skin = 'limpieza-facial-coreana-granollers';
const guide = 'guia-tratamientos-nohuska';
const domain = 'https://nohuska.com';
const treatment = key => 'tratamientos/' + key + '.html';
const link = (href,label) => '<a href="' + href + '">' + label + '</a>';
const section = (key,id,label) => link('/' + treatment(key) + '#' + id,label);
const scalp = (id,label) => section(cap,id,label);
const facial = (id,label) => section(skin,id,label);
const directory = (id,label) => section(guide,id,label);

// El texto de las fichas y la leyenda de la galería mantienen el formato editorial.
function caption(label,href) {
  return ['<figcaption><strong>' + label + '</strong>',
    '<figcaption><strong><a href="' + href + '" style="color:inherit;text-decoration:inherit">' + label + '</a></strong>'];
}
const edits = new Map([
  [treatment(cap), [
    ['Puede valorarse en mujeres y hombres y con pelo medio o largo; no crea volumen físico.',
     'Si se transparenta la ' + link('#coronilla','coronilla') + ', Valentina valora cuánto cabello conservas. No crea volumen físico.'],
    ['Para un <strong>efecto rapado</strong>, Valentina dibuja contigo la',
     'Para un <strong>efecto rapado</strong> hiperrealista, Valentina dibuja contigo la'],
    ['No usamos un diseño estándar: primero determinamos si el procedimiento es adecuado, qué resultado puede plantearse y qué límites debes conocer antes de reservar.',
     'En la ' + link('#valoracion-capilar','valoración gratuita en Barcelona') + ', compara con Valentina los ' + link('#resultados','casos reales') + ' y revisa el ' + link('#precios','precio por zona') + ' antes de decidir.'],
    ['Tras un injerto, Valentina valora la zona donante.',
     'Tras un injerto, Valentina distingue la falta de densidad de una ' + link('/resultados.html#resultado-15','cicatriz lineal en la nuca') + ' y valora la zona donante.']
  ]],
  ['guias/micropigmentacion-capilar-precio-duracion-sesiones.html', [
    ['Influyen la extensión de la zona, si se busca efecto densidad, entradas o una línea capilar, la complejidad del diseño, el contraste entre piel y cabello, los trabajos previos y el plan de sesiones. Por eso una cifra única para todas las zonas puede resultar engañosa.',
     'La zona y el diseño cambian el presupuesto. En Barcelona, las ' + scalp('entradas','entradas cuestan 450 € en total por tres sesiones') + '. La ' + scalp('coronilla','coronilla parte de 650 €') + '. Para comparar, revisa el ' + scalp('precios','precio de la micropigmentación capilar en Barcelona') + ' y pregunta cuántas visitas incluye tu plan.']
  ]],
  ['guias/micropigmentacion-capilar-mujer-densidad-entradas.html', [
    ['Valentina revisa ambas posiciones contigo para decidir dónde suavizar el contraste y dónde conservar espacios entre los puntos.',
     'Valentina revisa ambos peinados contigo. Así valora si te conviene la ' + scalp('micropigmentacion-femenina','densidad femenina sin rapar en Barcelona') + '.']
  ]],
  ['valentina.html', [
    ['<span>Micropigmentación capilar masculina y femenina.</span>',
     '<span>Micropigmentación capilar ' + scalp('micropigmentacion-masculina','masculina') + ' y ' + scalp('densidad-femenina','femenina') + '.</span>']
  ]],
  ['resultados.html', [
    caption('Densidad capilar femenina','/' + treatment(cap) + '#densidad-femenina'),
    caption('Camuflaje de cicatriz','/' + treatment(cap) + '#cicatrices'),
    caption('Micropigmentación capilar masculina','/' + treatment(cap) + '#efecto-rapado'),
    caption('Micropigmentación de labios','/' + treatment('micropigmentacion-labios-barcelona') + '#precios-labios'),
    caption('Camuflaje de ojeras','/' + treatment('micropigmentacion-granollers') + '#ojeras'),
    caption('Micropigmentación Blush','/' + treatment('micropigmentacion-granollers') + '#blush'),
    caption('Butterfly','/smile.html#tarifa-butterfly')
  ]],
  [treatment('nohuska-men-granollers'), [
    ['<p>Escríbenos qué quieres mejorar y qué día te va bien.</p>',
     '<p>Cuéntanos qué deseas mejorar. También puedes consultar ' + scalp('micropigmentacion-masculina','capilar para hombre en Barcelona') + '.</p>']
  ]],
  [treatment('micropigmentacion-capilar-granollers'), [
    ['Su objetivo es reducir el contraste entre la piel y el cabello, aportando una sensación visual de mayor densidad o recreando un efecto rapado hiperrealista.',
     'El llamado «tatuaje capilar» busca suavizar el contraste en la ' + link('#densidad-femenina','raya del pelo') + ' o recrear un ' + link('#efecto-rapado','efecto rapado hiperrealista') + '.']
  ]],
  [treatment('micropigmentacion-barcelona'), [
    ['En ambos, Valentina realiza micropigmentación capilar, pecas y ',
     'En ambos, Valentina realiza ' + scalp('resultados','micropigmentación capilar') + ', pecas y ']
  ]],
  [treatment(skin), [
    ['Una técnica de cuidado facial avanzado que busca mejorar la calidad, la textura y la apariencia de la piel.',
     'Dermapen en Granollers: ' + link('#tarifa-dermapen-facial','facial por 85 €') + ' o ' + link('#tarifa-dermapen-cuello','rostro y cuello por 105 €') + '. Valentina te orienta según tu piel.'],
    ['En Nohuska Beauty Lab, Granollers, cada protocolo se personaliza según las características, necesidades y objetivos de tu piel.',
     '¿Prefieres varias sesiones? Consulta el bono de tres por 225 € en ' + link('#tarifa-dermapen-3','Granollers') + ' o en ' + directory('bcn-dermapen-3','Barcelona ciudad') + '.'],
    ['En Nohuska, puedes incorporar esta técnica a tu ritual de higiene facial coreana K-Beauty para potenciar la sensación de suavidad y luminosidad.',
     'Silk Skin Ritual combina limpieza facial coreana y dermaplaning por 65 €. Consulta en ' + link('#tarifa-silk-skin-ritual','Granollers') + ' o ' + directory('bcn-silk-skin-ritual','Barcelona ciudad') + '.']
  ]],
  ['guias/limpieza-facial-coreana-que-es.html', [
    ['Comprueba los pasos confirmados, el tiempo total y el precio de la sesión. En Nohuska la extracción se adapta a la piel; Dermapen y dermaplaning no forman parte de esta higiene.',
     'La higiene de 50 € no incluye dermaplaning ni Dermapen. En Barcelona, consulta el ' + directory('bcn-silk-skin-ritual','ritual con dermaplaning por 65 €') + ' o la ' + directory('bcn-dermapen-facial','sesión de Dermapen por 85 €') + '.']
  ]],
  [treatment('limpieza-facial-valles-oriental'), [
    ['¿Buscas algo más que una limpieza? Compara el', '¿Quieres retirar el vello fino? Elige el'],
    ['ritual con dermaplaning (65 €)</a> con ', 'ritual con dermaplaning (65 €)</a>. Para microneedling, consulta '],
    ['Dermapen facial (85 €)</a> antes de pedir cita.', 'Dermapen facial (85 €)</a> o ' + facial('tarifa-dermapen-cuello','rostro y cuello (105 €)') + ' en Granollers.']
  ]],
  [treatment(guide), [
    ['Dermapen</a> y asesoramiento. En Barcelona:', 'Dermapen</a> (microneedling facial) y asesoramiento. En Barcelona:'],
    ['En Barcelona, Valentina valora tu piel y te orienta: ', 'En Barcelona, elige con Valentina: '],
    ['<div class="result"><b>Resultado buscado</b>Entender qué necesita realmente tu piel.</div>',
     '<div class="result"><b>Resultado buscado</b>Con dermaplaning, menos vello fino y un tacto más suave.</div>'],
    ['Valoración capilar personalizada →', 'Valoración capilar en Granollers →'],
    ['Analizamos zona, patrón, tono y viabilidad antes de planificar sesiones.',
     'En Barcelona, ' + scalp('valoracion-capilar','pide una valoración capilar gratuita') + ' con Valentina.'],
    ['Comparamos microblading y nanoblading manuales y Powder Brows según tu piel, pelo existente y acabado deseado.',
     'Compara el ' + section('micropigmentacion-cejas-barcelona','microblading','microblading') + ' con la ' + section('micropigmentacion-cejas-barcelona','bcn-tecnica-mixta','técnica mixta en Barcelona') + ': esta última combina trazo y sombreado.'],
    ['Natural Brow™, lifting coreano y tinte vegano para diseñar cejas y pestañas como un conjunto.',
     'Laminado Natural Brow™ y lifting coreano con tinte vegano. Consulta ' + section('pestanas-barcelona','korean-gaze','Korean Gaze™ en Barcelona') + '.'],
    ['Neutralización de labios oscuros desde 350 €. Valoramos tu tono antes de empezar.',
     'Neutralización de labios oscuros desde 350 €. Consulta ' + section('micropigmentacion-labios-barcelona','dark-lips','Dark Lips en Barcelona') + '.'],
    ['Diseño de un pequeño lunar de belleza en posición, tamaño y tono acordados.',
     'Elige el lugar y el tono de tu ' + section('freckles-barcelona','beauty-spot','lunar en Barcelona') + ' o consulta el ' + section('micropigmentacion-granollers','pack-duo','Pack Dúo en Granollers') + '.']
  ]]
]);

const pages = new Set(edits.keys());

function format(file,html) {
  if (!pages.has(file)) return html;
  const before = html.match(/<main\b[^]*?<\/main>/)?.[0];
  if (!before) throw Error('Sin main: ' + file);
  let body = before;
  const related = new Set();
  for (const [from,to] of edits.get(file)) {
    if (!body.includes(to)) {
      if (!body.includes(from)) throw Error(file + ': no se encontró ' + from);
      body = body.replaceAll(from, to);
    }
    for (const [,url] of to.matchAll(/<a href="(\/[^"]+)"/g)) related.add(domain + url);
  }

  return html.replace(before, () => body).replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)(<\/script>)/g,
    (block,open,raw,close) => {
      const data = JSON.parse(raw);
      const nodes = data['@graph'] || [data];
      let changed = false;
      for (const node of nodes) {
        if (['WebPage','CollectionPage'].includes(node['@type']) && related.size) {
          const links = [].concat(node.relatedLink || []);
          const extra = [...related].filter(url=>!links.includes(url));
          if (extra.length) {
            node.relatedLink = links.concat(extra);
            changed = true;
          }
        }
        // Son fotos del tratamiento en curso, no un antes y después.
        if (file === treatment(skin) && node['@type'] === 'Service' && !node.image) {
          const technique = node['@id']?.split('#')[1];
          if (!['dermapen','dermaplaning'].includes(technique)) continue;
          const src = '/assets/rediseno/img/' + technique + '-nohuska.jpg';
          if (!body.includes('src="' + src + '"')) throw Error('Imagen no visible: ' + src);
          node.image = domain + src;
          changed = true;
        }
      }
      return changed ? open + JSON.stringify(data) + close : block;
    });
}

module.exports = {pages,format};
