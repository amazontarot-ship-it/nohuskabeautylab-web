'use strict';
// Última etapa editorial: las páginas líderes conservan título, H1 y canónica.
// Las tarifas y los enlaces salen de las propias fichas, no de un directorio.
const home='index.html', gr='tratamientos/micropigmentacion-cejas-granollers.html';
const bcn='tratamientos/micropigmentacion-cejas-barcelona.html', region='tratamientos/cejas-valles-oriental.html';
const hub='tratamientos/micropigmentacion-barcelona.html';
const pages=new Set([home, gr, bcn, region, hub]);
const base='https://nohuska.com/', date='2026-12-20';
const link=(anchor,text)=>'<a href="/'+gr+'#'+anchor+'" style="color:inherit;text-decoration:inherit">'+text+'</a>';
const regionBefore='¿Buscas dónde hacerte las cejas en el Vallès Oriental? Compara diseño, laminado y nanoblading. Consulta tu caso antes de venir al estudio de Granollers.';
const regionAfter='Microblading y nanoblading en el Vallès Oriental: 277 € por técnica. Compara diseño, laminado y pelo a pelo. Valoración gratuita en Granollers.';
const descriptions=new Map([
  [gr,'Microblading en Granollers con Valentina. Diseño y trazos pelo a pelo por 277 €. Repaso aparte: 50 €. Valoración gratuita y reserva directa por WhatsApp.'],
  [bcn,'Nanoblading en Barcelona ciudad con Valentina: 277 € y unas 2 h. Microblading: 277 €. Repaso aparte: 50 €. Valoración gratuita y reserva por WhatsApp.']
]);
function metadata(file,h){
  if(file===region)return h.replaceAll(regionBefore,regionAfter);
  if(!descriptions.has(file))return h;
  return h.replace(/<meta [^>]*(?:name="(?:twitter:)?description"|property="og:description")[^>]*>/g,
    tag=>tag.replace(/content="[^"]*"/,'content="'+descriptions.get(file)+'"'));
}
// Reutilizar la cita canónica: mismo importe, sede, texto y referencia aunque se acceda desde la FAQ.
function appointment(h,code,city){
  const marker=code==='nanoblading'?'id="nanoblading"':'data-cta-position="directo-microblading"';
  const tag=h.match(new RegExp('<a '+marker+' [^>]*>'))?.[0];
  const url=tag?.match(/href="([^"]+)"/)?.[1];
  const ref='WEB-'+code.toUpperCase()+'-'+city.toUpperCase()+'-';
  if(!url?.startsWith('https://wa.me/34624011715?text=')||!url.includes(ref)||
     !new URL(url).searchParams.get('text').includes('277 €'))throw Error('Cita incorrecta: '+ref);
  return url;
}
function book(h,code,city,position,label){
  const target=appointment(h,code,city);
  return '<a data-cta-position="directo-'+position+'" data-contact-intent="appointment" data-service="'+code+'" data-studio-city="'+city+'" data-fixed-consultation="" href="'+target+'">'+label+'</a>';
}
function nanoRequest(h){
  return {'@type':'CommunicateAction',target:appointment(h,'nanoblading','barcelona'),
    name:'Solicitar cita de nanoblading en Barcelona ciudad por WhatsApp',recipient:{'@id':base+'#business'},
    '@id':base+bcn+'#solicitud-nanoblading',object:{'@id':base+bcn+'#nanoblading'}};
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
    // Distinguir la primera cita de los enlaces al repaso y a la corrección.
    const price='trazos manuales pelo a pelo y cuidados por escrito.';
    edit(price,price+' Puedes <a href="#microblading">ver el trazo de un trabajo real</a> o '+
      book(h,'microblading','granollers','faq-microblading','pedir cita de microblading por WhatsApp')+'.');
  }
  if(file===hub){
    edit('Nanoblading: 277 €, sin repaso.', '<a href="/'+bcn+'#nanoblading" style="color:inherit;text-decoration:inherit">Nanoblading</a>: 277 €, sin repaso.');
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
    edit('Si prefieres nanoblading manual, la sesión inicial cuesta 277 € y dura unas 2 horas.',
      book(h,'nanoblading','barcelona','nanoblading','Reservar nanoblading manual por WhatsApp · 277 €')+' · unas 2 horas.');
    edit('La sesión inicial de nanoblading dura aproximadamente 2 horas. Este tiempo corresponde a la cita de tratamiento, no a la duración del resultado ni al repaso, que no está incluido en los 277 €.',
      'En Nohuska Beauty Lab, la primera sesión de nanoblading hiperrealista en Barcelona ciudad dura unas 2 horas y cuesta 277 €. Valentina te muestra el diseño en el espejo antes de dibujar a mano cada pelo. Puedes <a href="#caso-nanoblading">ver un antes y después</a> y pedir una valoración gratuita. El repaso a las 6–8 semanas cuesta 50 € aparte.');
  }
  return h;
}

function format(file,original){
  if(!pages.has(file))return original;
  const h=metadata(file,original).replace(/<main\b[^]*?<\/main>/,m=>content(file,m));
  const questions=[...h.matchAll(/<details><summary>([^<]*)<\/summary><p>([^]*?)<\/p><\/details>/g)];
  const relations=file===hub?[base+bcn+'#nanoblading']:[base+gr+'#microblading'];
  if(file===region)relations.push(base+gr+'#nanoblading');
  return h.replace(/(<script type="application\/ld\+json">)([^]*?)(<\/script>)/g,(block,open,raw,close)=>{
    const data=JSON.parse(raw);
    for(const node of data['@graph']||[data]){
      if(node['@type']==='WebPage'){
        node.dateModified=date;
        if(descriptions.has(file))node.description=descriptions.get(file);
        if(file===bcn){
          const request=nanoRequest(h);
          const actions=node.potentialAction.filter(a=>a['@id']!==request['@id']);
          actions.splice(1,0,request);
          node.potentialAction=actions;
        }
        if(file===home||file===region||file===hub){
          const mentions=node.mentions||[];
          for(const url of relations)if(!mentions.some(x=>x['@id']===url))mentions.push({'@id':url});
          node.mentions=mentions;
          node.relatedLink=[...new Set([...(node.relatedLink||[]), ...relations])];
        }
      }
      if(node['@type']==='FAQPage'&&file!==hub){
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
        node.potentialAction=nanoRequest(h);
        node.isRelatedTo={'@id':base+bcn+'#microblading'};
        node.subjectOf={'@id':base+bcn+'#primaryimage'};
      }
    }
    return open+JSON.stringify(data)+close;
  });
}

function sitemap(xml){
  return xml.replace(/(<url><loc>https:\/\/nohuska\.com\/([^<]*)<\/loc>)(?:<lastmod>[^<]+<\/lastmod>)?/g,
    (match,loc,file)=>pages.has(file||home)?loc+'<lastmod>'+date+'</lastmod>':match);
}
function llms(text,read){
  const line='- [Microblading y nanoblading en Barcelona](https://nohuska.com/tratamientos/micropigmentacion-cejas-barcelona.html): 277 € por cada técnica. Repaso aparte: 50 € a las 6–8 semanas.';
  const target=appointment(read(bcn),'nanoblading','barcelona');
  if(!text.includes(line))throw Error('Falta la ficha de cejas en Barcelona');
  return text.split('\n').map(l=>l.startsWith(line)?
    line+' Nanoblading manual hiperrealista: unas 2 horas. Valoración gratuita, con cita previa. [Reservar nanoblading en Barcelona por WhatsApp · 277 €]('+target+')':l).join('\n');
}
module.exports={format,metadata,pages,sitemap,llms};
