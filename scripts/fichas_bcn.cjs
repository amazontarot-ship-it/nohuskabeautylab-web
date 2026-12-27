'use strict';
// Fichas históricas de Barcelona. Las otras páginas (carta, sede y laminado)
// ya se construyen desde la carta. No trasladar precios a través de un cambio
// de ciudad ni sustituir cifras en direcciones, imágenes, códigos o enlaces.
const {tarifa,combinado}=require('./tarifas.cjs');
const rates=code=>tarifa('barcelona',code).price;
const euros=code=>rates(code).replace(/^Desde /,'');
const number=code=>Number(euros(code).replace(/[^\d]/g,''));
const base='https://nohuska.com/';
const branch=base+'#barcelona',organization=base+'#organization',gra=base+'#business';

// Las referencias antiguas de las ofertas son URLs públicas; no se renombran.
const aliases={
  'valoracion-gratuita':'valoracion-facial','valoracion-lunares':'valoracion-facial',
  'beauty-spot':'lunar',service:'kbeauty',valoracion:'valoracion-piel',
  'candy-lips':'lip-blush','powder-lips':'lip-blush',
  'pelo-a-pelo':'primera-puesta',volumen:'primera-puesta',
  entradas:'capilar-entradas',coronilla:'capilar-coronilla',densidad:'capilar-densidad',
  'efecto-rapado':'capilar-completa','micropigmentacion-femenina':'capilar-femenino',
  mantenimiento:'capilar-mantenimiento',cicatrices:'cicatrices-localizadas',
  'cicatriz-fut':'cicatrices-fut','post-injerto':'densificacion-injerto'
};
function schema(raw,slug){
  const doc=JSON.parse(raw);
  const nodes=doc['@graph']||[doc];
  // Fusionar la antigua organización genérica bajo #organization sin
  // deshacer los vínculos a la ubicación de Granollers (#business).
  const old=nodes.find(n=>n['@id']===gra && n['@type']==='Organization');
  const brand=nodes.find(n=>n['@id']===organization);
  if(old&&brand){
    for(const k of ['telephone','areaServed'])if(old[k])brand[k]??=old[k];
    nodes.splice(nodes.indexOf(old),1);
  }
  function visit(n){
    if(!n||typeof n!=='object')return;
    if(n['@type']==='Offer'){
      const id=n['@id'].split('#').pop().replace(/^oferta-|-oferta$/g,'');
      const code=aliases[id]||id;
      if(n.seller?.['@id']!==branch)throw Error('Sede incorrecta: '+n['@id']);
      const price=number(code).toFixed(2);
      if(rates(code).startsWith('Desde ')){
        if(n.price!==undefined||!n.priceSpecification)throw Error('Falta precio mínimo para '+code);
        n.priceSpecification.minPrice=price;
      }else n.price=price;
    }
    if(slug==='micropigmentacion' && n['@type']==='Service'){
      n.name='Micropigmentación en Barcelona';
      n.description='Micropigmentación de cejas, labios y capilar en Barcelona ciudad. Pecas Handpoke desde '+euros('signature-freckles')+' y lunares de belleza a '+euros('lunar')+'. Valoración gratuita.';
      n.areaServed=[{'@type':'City',name:'Barcelona'}];
      n.availableChannel=n.availableChannel.filter(c=>c.serviceLocation['@id']===branch);
    }
    if(n['@type']==='CommunicateAction'&&n.target?.includes?.('-BARCELONA-DIRECTO-'))n.recipient={'@id':branch};
    for(const role of ['publisher','brand','worksFor'])if(n[role]?.['@id']===gra)n[role]={'@id':organization};
    for(const value of Object.values(n))visit(value);
  }
  visit(doc);
  return JSON.stringify(doc).replaceAll('<','\\u003c');
}

// En textos, FAQ, etiquetas y metadatos los marcadores de importe dependen
// de cada ficha de partida. Las coincidencias no unívocas se resuelven por
// su contexto (coronilla ≠ postinjerto, lifting ≠ extensiones, tinte ≠ retirada).
const freckles={190:'signature-freckles',65:'lunar',110:'pack-duo',150:'pack-fortuna'};
const pmu={257:'microblading',277:'nanoblading',287:'powder-brows',327:'tecnica-mixta',350:'correccion'};
const prices={
  freckles,
  'limpieza-facial':{50:'kbeauty',65:'silk-skin-ritual'},
  micropigmentacion:{...pmu,...freckles,285:'lip-blush',450:'capilar-entradas',750:'capilar-femenino'},
  'micropigmentacion-cejas':{...pmu,50:'repaso-nohuska',15:'diseno-cejas',49:'laminado-sin-tinte',59:'natural-brow-con-tinte'},
  'micropigmentacion-labios':{285:'lip-blush'},
  'micropigmentacion-capilar':{450:'capilar-entradas',550:'capilar-densidad','1.200':'capilar-completa',
    750:'capilar-femenino',250:'capilar-mantenimiento',297:'cicatrices-localizadas',397:'cicatrices-fue',497:'cicatrices-fut'},
  pestanas:{45:'lifting-sin-tinte',10:'tinte-pestanas',35:'relleno',85:'korean-gaze'}
};
function format(file,h){
  const slug=/^tratamientos\/([a-z-]+)-barcelona\.html$/.exec(file)?.[1];
  if(!Object.hasOwn(prices,slug))return h;
  if(slug==='micropigmentacion-cejas'){
    const total=code=>(number(code)+number('repaso-nohuska'))+' €';
    h=h.replace('retoque no incluido.','repaso no incluido.')
      .replaceAll('bajos 2. También puedes elegir Granollers al reservar.',
        'bajos 2. Al llegar, pregunta por Valentina de Nohuska Beauty Lab. También puedes elegir Granollers al reservar.')
      .replace(/(id="bcn-tecnica-mixta"[^>]*>[^<]+<\/a>\.)(?: Con un repaso[^<]+)?<\/p>/,(_,link)=>
        link+' Con un repaso, el total es de '+total('microblading')+' para microblading, '+total('nanoblading')+
        ' para nanoblading, '+total('powder-brows')+' para Powder Brows y '+total('tecnica-mixta')+' para técnica mixta.</p>');
  }
  if(slug==='micropigmentacion'){
    h=h.replace('Tarifas de referencia de Nohuska · atención con cita previa','Tarifas de Barcelona · atención con cita previa')
      .replace('Las tarifas corresponden a servicios distintos, no a un precio único de micropigmentación.',
        'Estos precios son los de Nohuska Beauty Lab Barcelona. En Granollers se aplica la carta de ese estudio.')
      .replace('Lip Blush, Candy Lips o Powder Lips. Ambos estudios. Repaso aparte.',
        'Lip Blush, Candy Lips o Powder Lips. Repaso aparte a las 6–8 semanas: '+euros('repaso-labios')+'.')
      .replace('sin repaso.</td>','con repaso opcional aparte de '+euros('repaso-nohuska')+'.</td>');
  }
  if(slug==='micropigmentacion-capilar'){
    h=h.replace(/(coronilla (?:de|desde) )[\d.]+ €/gi,'$1'+euros('capilar-coronilla'))
      .replace(/(injerto parte de )[\d.]+ €/gi,'$1'+euros('densificacion-injerto'));
  }
  if(slug==='limpieza-facial'){
    h=h.replace(/(El ritual de (?:<a [^>]+>)?Nohuska Men(?:<\/a>)? cuesta )\d+ €/g,'$1'+euros('men-facial'));
  }
  if(slug==='pestanas'){
    const pack=combinado('barcelona','korean-gaze');
    h=h.replace(/\d+ €(?= con tinte vegano)/g,euros('lifting-con-tinte'))
      .replace(/(primera puesta |pelo a pelo: |volumen(?:<\/a>)?(?:: | cuesta ))\d+ €/gi,'$1'+euros('primera-puesta'))
      .replace(/(La retirada cuesta (?:<a [^>]+>)?)\d+ €/g,'$1'+euros('retirada-extensiones'))
      .replace(/(Retirada de extensiones en Barcelona · )\d+ €/g,'$1'+euros('retirada-extensiones'))
      .replace(/\d+ € por separado; ahorras \d+ €/g,pack.total+' por separado; ahorras '+pack.saving);
  }
  h=h.replace(/\b(\d+(?:\.\d{3})?) €/g,(whole,old)=>{
    const code=prices[slug][old];
    return code?euros(code):whole;
  });
  const welcome=' Al llegar al espacio compartido del Eixample, pregunta por Valentina de Nohuska Beauty Lab. Te atenderá en una cabina privada.';
  return h.replace('Acordaremos contigo el tratamiento, la fecha y la hora.</p>',
    'Acordaremos contigo el tratamiento, la fecha y la hora.'+welcome+'</p>')
    .replace(/(<script type="application\/ld\+json"[^>]*>)([^]*?)<\/script>/g,(_,open,raw)=>open+schema(raw,slug)+'</script>');
}
module.exports={format};
