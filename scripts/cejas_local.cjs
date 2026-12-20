'use strict';
// Última etapa editorial: las páginas líderes conservan título, H1 y canónica.
// Las tarifas y los enlaces salen de las propias fichas, no de un directorio.
const home='index.html', gr='tratamientos/micropigmentacion-cejas-granollers.html';
const bcn='tratamientos/micropigmentacion-cejas-barcelona.html', region='tratamientos/cejas-valles-oriental.html';
const pages=new Set([home, gr, bcn, region]);
const base='https://nohuska.com/', date='2026-12-20';
const link=(anchor,text)=>'<a href="/'+gr+'#'+anchor+'" style="color:inherit;text-decoration:inherit">'+text+'</a>';
const regionBefore='¿Buscas dónde hacerte las cejas en el Vallès Oriental? Compara diseño, laminado y nanoblading. Consulta tu caso antes de venir al estudio de Granollers.';
const regionAfter='Microblading y nanoblading en el Vallès Oriental: 277 € por técnica. Compara diseño, laminado y pelo a pelo. Valoración gratuita en Granollers.';
function metadata(file,h){
  return file===region?h.replaceAll(regionBefore,regionAfter):h;
}
function content(file,h){
  const edit=(before,after)=>{
    if(h.includes(after))return;
    if(h.split(before).length!==2)throw Error('Texto no reconocido en '+file+': '+before.slice(0,55));
    h=h.replace(before,()=>after);
  };
  if(file===home){
    edit('Un propósito: que te mires y te reconozcas, en tu mejor versión.',
      'Del '+link('microblading','microblading')+' al cuidado facial, para que te mires y te reconozcas.');
  }
  if(file===gr){
    edit('Valentina te muestra el diseño antes de empezar. Incluye la elección del tono, los trazos manuales pelo a pelo y las pautas de cuidado por escrito.',
      'La valoración es gratuita. Antes de empezar, Valentina dibuja la forma para que puedas verla y ajustar el grosor. El precio incluye visagismo, elección del tono, trazos manuales pelo a pelo y cuidados por escrito.');
    edit('Si te falta la cola de la ceja o quieres dejar de dibujarla a diario, Valentina estudia el pelo que conservas y su dirección. El microblading define la forma. El nanoblading de Nohuska recrea trazos ultrafinos a mano, sin dermógrafo. La primera sesión de nanoblading dura unas 2 horas.',
      '¿Solo te maquillas la cola de la ceja? En la valoración vemos dónde interrumpen los huecos la línea natural. El microblading permite definir ese tramo sin marcar más el inicio. En el Nanoblading Firma, Valentina intercala trazos ultrafinos siguiendo la dirección del pelo, a mano y sin dermógrafo. La primera sesión de nanoblading dura unas 2 horas. Para decidir, valoramos tu piel, el pelo y cualquier pigmento anterior. <span lang="ca">Quant costa el microblading a Granollers? La primera sessió costa 277 € i la valoració és gratuïta. El repàs a les 6–8 setmanes costa 50 € a part.</span>');
  }
  if(file===region){
    edit('microblading</a> y el nanoblading son opciones de micropigmentación que se valoran por separado según piel, pelo y trabajos anteriores. El objetivo es conservar tu expresión y trabajar con la forma real de la ceja, no imponer una plantilla.',
      'microblading</a> define la forma con trazos manuales. El '+link('nanoblading','nanoblading')+' recrea pelos muy finos. La primera sesión de cada técnica cuesta 277 €; el repaso a las 6–8 semanas, 50 € aparte.');
    edit('Si se propone micropigmentación, pregunta también cómo se organizará el seguimiento.',
      'Si vienes de Lliçà d’Amunt o Lliçà de Vall, consulta por WhatsApp las fechas de la primera sesión y del posible repaso antes de organizar los dos desplazamientos.');
    edit('El tinte es temporal. La micropigmentación deposita pigmento de forma superficial para definir visualmente la ceja.',
      'El tinte da color al pelo que tienes. Si faltan pelos, el microblading permite dibujar trazos en esos huecos. Si ya llevas pigmento, pide una valoración gratuita antes de reservar.');
    edit('Ambos incluyen visagismo y depilación.</p></details>',
      'Ambos incluyen visagismo y depilación. <span lang="ca">Si et falten pèls, pots demanar una valoració de microblading o nanoblading a Granollers abans de desplaçar-te.</span></p></details>');
  }
  if(file===bcn){
    edit('Sí. En el <a href="/tratamientos/micropigmentacion-barcelona.html">estudio de Barcelona ciudad</a> puedes realizar la valoración, el diseño y la sesión con cita previa. Te facilitamos la dirección por privado.',
      'Sí. En el <a href="/tratamientos/micropigmentacion-barcelona.html">estudio de Barcelona ciudad</a> atendemos exclusivamente con cita previa. Consulta la disponibilidad por WhatsApp para tu técnica. Te indicamos cómo llegar por privado.');
    edit('Ambas son técnicas manuales de trazos. Elegimos según piel, pelo y trabajos anteriores; el nombre no garantiza por sí solo un resultado más fino o duradero.',
      'El microblading permite perfilar una cola poco definida con trazos manuales. En Nanoblading Firma, Valentina sigue la inclinación y el espacio entre los pelos para dibujar trazos ultrafinos a mano. Si ya llevas un sombreado, primero revisamos el pigmento: puede que los trazos no se distingan. La elección depende de tu piel y del diseño.');
    edit('Sí, y es gratuita. Envía fotos por WhatsApp para una primera orientación; la técnica se confirma en persona.',
      'Sí. Puedes pedir una valoración gratuita con o sin fotos y consultar fechas en Barcelona. La técnica se confirma en persona. <span lang="ca">Vols fer-te les celles pèl a pèl a Barcelona? Consulta la disponibilitat per WhatsApp i explica’ns quina zona vols definir.</span>');
    edit('Nanoblading%20manual%20en%20Barcelona%20ciudad.', 'Nanoblading%20manual%20%28277%20%E2%82%AC%29%20en%20Barcelona%20ciudad.');
  }
  return h;
}

function format(file,original){
  if(!pages.has(file))return original;
  const h=metadata(file,original).replace(/<main\b[^]*?<\/main>/,m=>content(file,m));
  const questions=[...h.matchAll(/<details><summary>([^<]*)<\/summary><p>([^]*?)<\/p><\/details>/g)];
  const relations=[base+gr+'#microblading'];
  if(file===region)relations.push(base+gr+'#nanoblading');
  return h.replace(/(<script type="application\/ld\+json">)([^]*?)(<\/script>)/g,(block,open,raw,close)=>{
    const data=JSON.parse(raw);
    for(const node of data['@graph']||[data]){
      if(node['@type']==='WebPage'){
        node.dateModified=date;
        if(file===home||file===region){
          const mentions=node.mentions||[];
          for(const url of relations)if(!mentions.some(x=>x['@id']===url))mentions.push({'@id':url});
          node.mentions=mentions;
          node.relatedLink=[...new Set([...(node.relatedLink||[]), ...relations])];
        }
      }
      if(node['@type']==='FAQPage'){
        if(node.mainEntity.length!==questions.length)throw Error('FAQ '+file);
        questions.forEach(([,q,a],i)=>{
          const item=node.mainEntity[i];
          if(item.name!==q)throw Error('Pregunta no alineada: '+q);
          item.acceptedAnswer.text=a.replace(/<[^>]+>/g,'');
        });
      }
      if(node['@type']!=='Service')continue;
      if(file===bcn&&node['@id']===base+bcn+'#nanoblading'){
        node.description='Nanoblading Firma en Barcelona ciudad con Valentina. Trazos manuales ultrafinos. Primera sesión: 277 €, unas 2 horas. Repaso aparte a las 6–8 semanas: 50 €. Valoración gratuita.';
        node.potentialAction.name='Solicitar cita de nanoblading en Barcelona ciudad';
        node.potentialAction.target=h.match(/<a id="nanoblading" [^>]*href="([^"]+)"/)[1];
        node.potentialAction.recipient=node.provider;
        node.isRelatedTo={'@id':base+bcn+'#microblading'};
      }
    }
    return open+JSON.stringify(data)+close;
  });
}

function sitemap(xml){
  return xml.replace(/(<url><loc>https:\/\/nohuska\.com\/([^<]*)<\/loc>)(?:<lastmod>[^<]+<\/lastmod>)?/g,
    (match,loc,file)=>pages.has(file||home)?loc+'<lastmod>'+date+'</lastmod>':match);
}
module.exports={format,metadata,pages,sitemap};
