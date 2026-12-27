'use strict';
const {tarifa}=require('./tarifas.cjs');
const bcn=code=>tarifa('barcelona',code);
function men(h){
  const codes={diseno:'men-mantenimiento',premium:'men-premium',laminado:'men-laminado','natural-brow':'men-natural-brow',bigote:'men-bigote',microblading:'men-microblading',nanoblading:'men-nanoblading',micropigmentacion:'men-microblading',capilar:'capilar-entradas'};
  const brows=new Set(['men-laminado','men-natural-brow']);
  h=h.replace(/<a [^>]+data-studio-city="granollers"[^>]*>/g,tag=>{
    const code=tag.match(/WEB-(MEN-[A-Z-]+)-GRANOLLERS-/)?.[1]?.toLowerCase();
    if(!code)return tag;
    const rate=bcn(code);
    let href=rate.url;
    if(!tag.includes('data-rate-id=')){
      const message='Hola Nohuska, me interesa la experiencia '+rate.name+' ('+rate.price+'). ¿Qué días tenéis disponibles?\nCiudad: Barcelona ciudad.';
      href=href.split('?text=')[0]+'?text='+encodeURIComponent(message+'\n\nReferencia: WEB-'+code.toUpperCase()+'-BARCELONA-DIRECTO-O-DESCONOCIDO');
    }
    const prices=brows.has(code)?' data-price-granollers="'+tarifa('granollers',code).price+'" data-price-barcelona="'+rate.price+'"':'';
    return tag.replace(/ data-(?:wa-barcelona|price-granollers|price-barcelona)="[^"]*"/g,'').slice(0,-1)+prices+' data-wa-barcelona="'+href+'">';
  });
  h=h.replace(/<option [^>]+>[^<]+<\/option>/g,option=>{
    const code=codes[option.match(/id="opcion-men-([^"]+)"/)?.[1]] || (option.includes('value="limpieza-facial"')?'men-facial':null);
    if(!code)return option;
    const rate=bcn(code);
    const [tag,label]=option.split('>');
    const body=tag.match(/data-booking-message="([^"]+)"/)?.[1];
    const service=option.match(/id="opcion-(men-(?:microblading|nanoblading))"/)?.[1];
    const attr=(service?' data-reference-service="'+service+'"':'')+' data-label-barcelona="'+label.split('<')[0].replace(/\d+ €/,rate.price)+'"';
    return option.replace(/ data-(?:(?:booking|label)-barcelona|reference-service)="[^"]*"/g,'').replace('>',attr+
      (body?' data-booking-barcelona="'+body.replace(/\d+ €/,rate.price)+'"':'')+'>');
  }).replace(/nohuska-recorrido\.js\?v=[\w-]+/,'nohuska-recorrido.js?v=20261227-laminado')
    .replace('>Carta Nohuska Men</span>','>Carta Nohuska Men · Granollers</span>');

  // El precio del ritual no cambia. Calcular el valor por separado en cada sede.
  const parts={
    signature:['men-laminado','men-facial'],
    total:['men-laminado','men-bigote','men-facial'],
    diamond:['men-natural-brow','men-facial','dermapen-facial']
  };
  h=h.replace(/<h3 id="men-(signature|total|diamond)">[^]*?<\/article>/g,(card,id)=>{
    const sums=city=>{
      const amount=code=>Number(tarifa(city,code).price.replace(' €',''));
      const sum=parts[id].reduce((total,code)=>total+amount(code),0);
      const saving=sum-amount('men-'+id);
      if(!Number.isFinite(saving))throw Error('Revisar el desglose de Men '+id);
      return [sum+' €','Ahorro de '+saving+' €'];
    };
    const gr=sums('granollers'),bc=sums('barcelona');
    const values=i=>' data-men-granollers="'+gr[i]+'" data-men-barcelona="'+bc[i]+'">'+gr[i];
    return card.replace(/<s(?: data-men-[^>]*)?>\d+ €<\/s>/,'<s'+values(0)+'</s>')
      .replace(/<p class="program-val"(?: data-men-[^>]*)?>Ahorro de \d+ €<\/p>/,'<p class="program-val"'+values(1)+'</p>');
  });
  return h.replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)<\/script>/g,(block,open,raw)=>{
    const doc=JSON.parse(raw);
    for(const node of doc['@graph']||[doc]){
      if(node['@type']!=='Service'||!Array.isArray(node.potentialAction))continue;
      const code=node['@id']?.split('#tarifa-')[1];
      if(!brows.has(code))continue;
      const action=node.potentialAction.find(a=>a.name.includes('Barcelona'));
      if(!action)throw Error('Falta la cita en Barcelona: '+code);
      action.target=bcn(code).url;
      node.offers.eligibleRegion={'@type':'City',name:'Granollers'};
    }
    return open+JSON.stringify(doc)+'</script>';
  });
}
function publicCopy(h){
  return h.replace(/(Provença, 238, ba(?:j|ix)os)(?! 2)/g,'$1 2')
    .replace(/(Proven%C3%A7a%2C%20238%2C%20bajos)(?!%202)/gi,'$1%202')
    .replaceAll('Mismas tarifas en Granollers y Barcelona ciudad.', 'Tarifas por estudio: Granollers y Barcelona ciudad.')
    .replaceAll('Cita previa con las mismas tarifas en Granollers','Cita previa en Granollers')
    .replaceAll('con cita previa y las mismas tarifas en ambos estudios', 'con cita previa en ambos estudios')
    .replaceAll('con cita previa y las mismas tarifas','con cita previa')
    .replaceAll('las tarifas son las mismas.', 'elige tu estudio al pedir cita.')
    .replaceAll('Mismas tarifas, siempre con cita previa.', 'Siempre con cita previa.')
    .replaceAll('Mismas tarifas, atención personalizada', 'Cita previa, atención personalizada')
    .replaceAll('Mismas tarifas. <a data-men-switch', 'Elige tu ciudad. <a data-men-switch')
    .replaceAll('Mismas técnicas y tarifas</a> en ambos.', 'Tratamientos y precios</a> por estudio.')
    .replaceAll('Mismo catálogo y tarifas en ambos estudios, incluidos','Puedes consultar los tratamientos de cada estudio, incluidos')
    .replaceAll('El mismo catálogo en Granollers y Barcelona ciudad', 'Elige Granollers o Barcelona ciudad')
    .replaceAll('tiene las mismas tarifas en ambos estudios.', 'está disponible con cita previa.')
    .replaceAll('Mismos precios en ', 'Consulta también las opciones en ')
    .replaceAll('misma técnica manual Handpoke y mismas tarifas.', 'técnica manual Handpoke con diseño personalizado.')
    .replaceAll('Las tarifas son las mismas en ambos estudios.', 'Confirma tu estudio y horario por WhatsApp.')
    .replaceAll('Las tarifas son las mismas que en Granollers.', 'Consulta la carta de Barcelona.')
    .replace(/\b(?:55|57) reseñas/g,'59 reseñas')
    .replace(/(59 reseñas[^.]{0,80}?)(?:14|15|20) de diciembre de 2026/g,'$127 de diciembre de 2026')
    .replaceAll('59 reseñas públicas (consultado', '59 reseñas de Granollers (consultado')
    .replaceAll('59 reseñas del estudio', '59 reseñas de Granollers')
    .replaceAll('ofrecemos las mismas técnicas y precios.', 'puedes pedir cita con Valentina.')
    .replace(/59 reseñas en Google(?! · Granollers)/g,'59 reseñas en Google · Granollers')
    .replaceAll('59 reseñas de Google','59 reseñas de Granollers en Google');
}
function guide(t){
  return t.split('\n').map(line=>{
    const code=line.match(/WEB-([A-Z0-9-]+)-BARCELONA-DIRECTO-/)?.[1]?.toLowerCase();
    if(!line.includes('[WhatsApp Barcelona]') || !code)return line;
    const gr=tarifa('granollers',code),bc=bcn(code);
    // Indicar la tarifa de cada estudio también sin decodificar los enlaces.
    return line.replace(/(\): )[^[]+?(?=\[WhatsApp Granollers\])/,(_,prefix)=>prefix+'Granollers: '+gr.price+' · Barcelona: '+bc.price+'. ')
      .replace(/\[WhatsApp (Granollers|Barcelona)\]\([^)]+\)/g,(_,town)=>
        '[WhatsApp '+town+']('+(town==='Barcelona'?bc:gr).url+')');
  }).join('\n');
}
module.exports={publicCopy,men,guide,bcn};
