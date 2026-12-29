'use strict';
const {tarifa, combinado}=require('./tarifas.cjs');
const price=code=>tarifa('barcelona',code).price;

// La ficha histórica de Men conserva HTML y ofertas de Granollers. Solo se
// actualizan sus variantes de Barcelona y los destinos que repite el grafo.
function sharedMen(h){
  for(const id of ['men-facial','men-nanoblading','men-tecnica-mixta']){
    const row=tarifa('barcelona',id);
    const tag=h.match(new RegExp('<a [^>]+data-rate-id="'+id+'"[^>]*>'))[0];
    const url=tag.match(/data-wa-barcelona="([^"]+)"/)[1];
    h=h.replace(tag,tag.replace(/data-price-barcelona="[^"]+"/,'data-price-barcelona="'+row.price+'"'))
       .replaceAll(url,row.url);
  }
  for(const [id,oldTotal,oldSaving] of [['men-essential',104,5],['men-signature',124,9],['men-total',173,14],['men-diamond',229,20]]){
    const {total,saving}=combinado('barcelona',id);
    h=h.replace('data-men-barcelona="'+oldTotal+' €"','data-men-barcelona="'+total+'"')
       .replace('data-men-barcelona="Ahorro de '+oldSaving+' €"','data-men-barcelona="Ahorro de '+saving+'"');
  }
  return h.replace(/data-(?:booking|label)-barcelona="[^"]+"/g,attr=>
    attr.replace(/\b75 €/,price('men-facial')).replace(/\b299 €/,price('men-nanoblading')));
}

const frecklePages=['tratamientos/freckles-barcelona.html','ca/micropigmentacio-pigues-barcelona.html','en/freckles-tattoo-barcelona.html'];
const freckleGuides=['tratamientos/freckles-espana.html','pecas/index.html','pecas/como-tener-pecas-naturales.html','guias/micropigmentacion-pecas-curacion-cuidados.html'];
function freckles(h){
  const amount=price('signature-freckles').match(/\d+/)[0];
  // Mantener tanto la fórmula del mínimo en cada idioma como la codificación.
  return h.replace(/((?:desde|des de|parte de) |(?:desde|des%20de)%20)199(?= €|%20%E2%82%AC)/gi,'$1'+amount)
    .replace(/(from €|starts at €|(?:from|starting%20at)%20%E2%82%AC)199(?!\d)/gi,'$1'+amount)
    .replace('"minPrice":"199.00"','"minPrice":"'+amount+'.00"');
}

function update(file,h){
  if(file==='tratamientos/nohuska-men-granollers.html')return sharedMen(h);
  if(frecklePages.includes(file)||freckleGuides.includes(file))return freckles(h);
  if(file==='guias/limpieza-facial-coreana-que-es.html'){
    // Las dos ciudades comparten párrafos y respuestas.
    return h.replaceAll('75 € en Barcelona',price('kbeauty')+' en Barcelona')
      .replaceAll('Barcelona · 75 €','Barcelona · '+price('kbeauty'))
      .replaceAll('Barcelona ciudad</a> por 75 €','Barcelona ciudad</a> por '+price('kbeauty'))
      .replaceAll('90 € en Barcelona',price('silk-skin-ritual')+' en Barcelona')
      .replaceAll('%2875%20%E2%82%AC%29%20en%20Barcelona','%28'+encodeURIComponent(price('kbeauty'))+'%29%20en%20Barcelona');
  }
  // La ficha ES parte de una plantilla anterior a la carta. CA y EN ya
  // consultan tarifa() para todos los importes, incluidas las FAQ.
  if(file==='tratamientos/limpieza-facial-barcelona.html'){
    for(const [code,old] of [['kbeauty',75],['silk-skin-ritual',90],['luxury-skin-journey',169],['diamond-skin-journey',349]]){
      const current=price(code), amount=parseInt(current,10);
      h=h.replace(new RegExp('\\b'+old+' €','g'),current)
        .replace(new RegExp('(%20|%28)'+old+'%20%E2%82%AC','g'),(_,prefix)=>prefix+encodeURIComponent(current))
        .replaceAll('"price":"'+old+'.00"','"price":"'+amount+'.00"');
    }
  }
  return h;
}
module.exports={update};
