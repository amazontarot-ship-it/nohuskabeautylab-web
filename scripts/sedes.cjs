'use strict';
const {tarifa}=require('./tarifas.cjs');
const bcn=code=>tarifa('barcelona',code);
function men(h){
  const codes={diseno:'men-mantenimiento',premium:'men-premium',laminado:'men-laminado','natural-brow':'men-natural-brow',bigote:'men-bigote',microblading:'men-microblading',nanoblading:'men-nanoblading',micropigmentacion:'men-microblading',capilar:'capilar-entradas'};
  h=h.replace(/<a [^>]+data-studio-city="granollers"[^>]*>/g,tag=>{
    const code=tag.match(/WEB-(MEN-[A-Z-]+)-GRANOLLERS-/)?.[1]?.toLowerCase();
    if(!code)return tag;
    const rate=bcn(code);
    let href=rate.url;
    if(!tag.includes('data-rate-id=')){
      const message='Hola Nohuska, me interesa la experiencia '+rate.name+' ('+rate.price+'). ¿Qué días tenéis disponibles?\nCiudad: Barcelona ciudad.';
      href=href.split('?text=')[0]+'?text='+encodeURIComponent(message+'\n\nReferencia: WEB-'+code.toUpperCase()+'-BARCELONA-DIRECTO-O-DESCONOCIDO');
    }
    return tag.replace(/ data-wa-barcelona="[^"]*"/,'').slice(0,-1)+' data-wa-barcelona="'+href+'">';
  });
  return h.replace(/<option [^>]+>[^<]+<\/option>/g,option=>{
    const code=codes[option.match(/id="opcion-men-([^"]+)"/)?.[1]] || (option.includes('value="limpieza-facial"')?'men-facial':null);
    if(!code)return option;
    const rate=bcn(code);
    const [tag,label]=option.split('>');
    const body=tag.match(/data-booking-message="([^"]+)"/)?.[1];
    const service=option.match(/id="opcion-(men-(?:microblading|nanoblading))"/)?.[1];
    const attr=(service?' data-reference-service="'+service+'"':'')+' data-label-barcelona="'+label.split('<')[0].replace(/\d+ €/,rate.price)+'"';
    return option.replace(/ data-(?:(?:booking|label)-barcelona|reference-service)="[^"]*"/g,'').replace('>',attr+
      (body?' data-booking-barcelona="'+body.replace(/\d+ €/,rate.price)+'"':'')+'>');
  }).replace(/nohuska-recorrido\.js\?v=[\w-]+/,'nohuska-recorrido.js?v=20261227-sedes');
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
