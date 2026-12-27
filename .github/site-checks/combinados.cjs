'use strict';
const {combinado}=require('./tarifas.cjs');

// Las plantillas ya publicadas conservan su propio marcado (incluido el JSON-LD).
// Cada sustitución se limita a la ficha y al concepto que produce la comparación.
function format(file,h){
  if(file==='tratamientos/limpieza-facial-coreana-granollers.html'||file==='llms.txt'){
    for(const [code,months] of [['luxury-skin-journey',3],['diamond-skin-journey',6]]){
      const {total,saving}=combinado('granollers',code);
      h=h.replace(new RegExp('(<h3 id="'+code+'">[^]*?</article>)','g'),card=>card
        .replace(/Por separado <s>\d+ €<\/s>/,'Por separado <s>'+total+'</s>')
        .replace(/Ahorro de \d+ €/,'Ahorro de '+saving))
        .replace(new RegExp('(Validez:? '+months+' meses(?: · |; |\\. )por separado )\\d+ €(?:([;,] ahorro )\\d+ €)?','gi'),
          (_,label,separator)=>label+total+(separator?separator+saving:''));
    }
  }
  if(file==='tratamientos/micropigmentacion-granollers.html'){
    h=h.replace(/Dos lunares\. Ahorras \d+ €/g,'Dos lunares. Ahorras '+combinado('granollers','pack-duo').saving)
      .replace(/Tres lunares\. Ahorras \d+ €/g,'Tres lunares. Ahorras '+combinado('granollers','pack-fortuna').saving);
  }
  if(!h.includes('Korean Gaze'))return h;
  const gr=combinado('granollers','korean-gaze'),bc=combinado('barcelona','korean-gaze');
  if(file==='tratamientos/guia-tratamientos-nohuska.html'||file==='llms.txt'){
    const comparison='por separado, '+gr.total+' en Granollers o '+bc.total+' en Barcelona';
    return h.replace(/(Pack: <strong>\d+ €<\/strong>, |cita aproximada de 90 minutos; )(?:por separado, \d+ € en Granollers o \d+ € en Barcelona|(?:frente a )?\d+ € por separado)/g,
      (_,intro)=>intro+comparison);
  }
  if(file==='tratamientos/pestanas-barcelona.html'){
    return h.replace(/(Natural Brow™<\/a> por \d+ € )\(\d+ € por separado(?:; ahorras \d+ €)?\)/g,
      (_,intro)=>intro+'('+bc.total+' por separado; ahorras '+bc.saving+')');
  }
  if(file==='tratamientos/nohuska-korean-gaze-granollers.html'){
    return h.replace(/(Pack: \d+ €; por separado: )\d+ €/g,(_,label)=>label+gr.total)
      .replace(/Por separado, ambos servicios suman <strong>\d+ €/g,'Por separado, ambos servicios suman <strong>'+gr.total);
  }
  if(file==='tratamientos/lifting-pestanas-granollers.html'){
    return h.replace(/Por separado son \d+ €: ahorras \d+ €/g,'Por separado son '+gr.total+': ahorras '+gr.saving);
  }
  if(['navidad-2026.html','tratamientos/centro-estetica-granollers.html',
      'tratamientos/pestanas-granollers.html','tratamientos/nohuska-natural-brow-granollers.html'].includes(file)){
    return h.replace(/(Natural Brow™? (?:\+|y) lifting [^.!?]{0,80}?(?:\.<br\/>Cita aproximada: \d+ minutos\.<br\/>)?)\b\d+ € por separado/g,
      (_,intro)=>intro+gr.total+' por separado');
  }
  return h;
}
module.exports={format};
