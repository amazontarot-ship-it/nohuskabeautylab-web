'use strict';

// Hair Stroke se conserva solo para comparar técnicas. El ancla histórica
// identifica la explicación, nunca una opción que active el selector.
const pmu='tratamientos/micropigmentacion-cejas-granollers.html';
const hairId='https://nohuska.com/'+pmu+'#hair-stroke';
const previous='Aplicable a Nanoblading, Microblading, Powder Brows, Hair Stroke y técnica mixta.';
const current='Aplicable a Nanoblading, Microblading, Powder Brows y técnica mixta.';
const comparison='<p id="hair-stroke">En Nohuska dibujamos cada trazo de nanoblading a mano, a diferencia de los nano brows a máquina. Hair Stroke describe el efecto pelo a pelo y no es un servicio que ofrezcamos.</p>';

function copy(file,h){
  // Los grafos se procesan después, sin buscar ni sustituir en los scripts.
  return h.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,body=>{
    switch(file){
      case pmu:
        return body
          .replace('<span class="legacy-anchor" data-consultation-value="opcion-hair-stroke" id="hair-stroke"></span>','')
          .replace(/<option\b[^>]*\bid="opcion-hair-stroke"[^>]*>[^<]*<\/option>/,'')
          .replace('<p>La elección depende de tu tipo de piel, de las características de tus cejas y del resultado que buscas.</p>',comparison);
      case 'tratamientos/guia-tratamientos-nohuska.html':
        return body
          .replace(/<article class="treatment" id="hair-stroke">[\s\S]*?<\/article>/,
            '<article class="treatment" id="hair-stroke"><span class="type">Comparativa</span>'+
            '<h3><a href="/'+pmu+'#hair-stroke">Nanoblading o nano brows →</a></h3>'+
            '<p>En Nohuska el nanoblading es manual. Los nano brows a máquina se realizan con un dermógrafo.</p>'+
            '<div class="result"><b>¿Y Hair Stroke?</b>No lo ofrecemos como servicio.</div></article>')
          .replace('nanoblading manuales, Hair Stroke y Powder Brows','nanoblading manuales y Powder Brows');
      case 'tratamientos/cejas-granollers.html':
        return body.replace(previous,current);
      case 'tratamientos/cejas-valles-oriental.html':
        return body.replace('Microblading, nanoblading y Hair Stroke en Granollers','Microblading y nanoblading en Granollers');
      case 'tratamientos/micropigmentacion-cejas-barcelona.html':
        return body.replace('Microblading, nanoblading manual, Hair Stroke o Powder Brows','Microblading, nanoblading manual o Powder Brows');
      case 'tratamientos/micropigmentacion-valles-oriental.html':
        return body.replace('</a> con Hair Stroke antes de solicitar cita.','</a> antes de solicitar cita.');
      case 'navidad-2026.html':
        return body.replace(' Hair Stroke: según valoración.','');
      default:
        return body;
    }
  });
}

function enrich(url,nodes,web){
  // Retirar el Service y su referencia en WebPage; mantener los demás nodos,
  // su orden y los enlaces de navegación a la explicación.
  if(url==='https://nohuska.com/'+pmu){
    const index=nodes.findIndex(n=>n['@type']==='Service'&&n['@id']===hairId);
    if(index!==-1)nodes.splice(index,1);
    if(Array.isArray(web?.mentions))web.mentions=web.mentions.filter(ref=>ref['@id']!==hairId);
    const main=nodes.find(n=>n['@id']===url+'#service');
    if(Array.isArray(main?.serviceType))main.serviceType=main.serviceType.filter(value=>value!=='Hair Stroke Brows');
  }
  for(const node of nodes){
    // Catálogo dentro de la ficha y catálogo anidado de la portada.
    const catalog=node.hasOfferCatalog;
    if(catalog){
      for(const entry of [catalog,...(catalog.itemListElement||[])]){
        if(entry.url==='https://nohuska.com/'+pmu&&entry.name)entry.name=entry.name.replace(', Hair Stroke,',',');
      }
    }
    if(node['@type']==='FAQPage'){
      for(const question of node.mainEntity||[]){
        const answer=question.acceptedAnswer;
        if(typeof answer?.text==='string')answer.text=answer.text.replace(previous,current);
      }
    }
  }
}

function text(s){
  return s.replace('microblading y nanoblading manuales, Hair Stroke, Powder Brows','microblading y nanoblading manuales, Powder Brows')
    .replace('; Hair Stroke requiere presupuesto tras valoración.','.');
}

module.exports={copy,enrich,text};
