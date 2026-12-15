'use strict';
// Cada tarifa mantiene el nombre y el importe visibles como fuente de verdad.
// La clave no depende de la posición del botón de contacto ni de la sesión.
const ids = {
 'cejas': 'mantenimiento-cejas diseno-cejas tinte-hibrido laminado-sin-tinte natural-brow-con-tinte microblading nanoblading powder-brows tecnica-mixta correccion repaso-nohuska retoque-anual-cejas valoracion-cejas',
 'pestanas': 'tinte-pestanas lifting-sin-tinte lifting-con-tinte korean-gaze click-lash primera-puesta relleno',
 'micropigmentacion-labios': 'lip-blush labios-3d dark-lips repaso-labios neutralizacion-adicional retoque-anual-labios valoracion-labios hydra-lips hydra-lips-color bono-hydra-lips bono-hydra-lips-color',
 'micropigmentacion': 'signature-freckles blush contouring ojeras lunar pack-duo pack-fortuna valoracion-facial',
 'limpieza-facial-coreana': 'kbeauty silk-skin-ritual-complemento silk-skin-ritual dermapen-facial dermapen-cuello dermapen-escote dermapen-3 dermapen-5 skin-consulting valoracion-piel luxury-skin-journey diamond-skin-journey',
 'micropigmentacion-capilar': 'capilar-entradas capilar-coronilla capilar-densidad capilar-completa capilar-femenino capilar-mantenimiento cicatrices-localizadas cicatrices-fue cicatrices-fut densificacion-injerto valoracion-capilar',
 'nohuska-men': 'men-mantenimiento men-premium men-laminado men-natural-brow men-bigote men-facial men-microblading men-nanoblading men-powder-brows men-tecnica-mixta men-correccion men-repaso men-retoque men-essential men-signature men-total men-diamond',
 'smile': 'diamond-touch diamond-duo diamond-trio diamond-quartet fantasy-gem vampire-smile butterfly diamond-constellation signature-smile'
};
const descriptions = {
 'tinte-pestanas':'Tinte de pestañas sin lifting',
 'korean-gaze':'Korean Gaze™ (Natural Brow™ y lifting coreano con tinte vegano)',
 'relleno':'Relleno de extensiones de pestañas',
 'natural-brow-con-tinte':'Natural Brow™ con tinte híbrido',
 'men-natural-brow':'Laminado masculino con tinte híbrido',
 'men-laminado':'Laminado de cejas masculino sin tinte',
 'valoracion-facial':'Valoración de micropigmentación facial',
 'valoracion-labios':'Valoración personalizada de labios',
 'valoracion-cejas':'Valoración personalizada de cejas',
 'repaso-labios':'Repaso de labios a las 6-8 semanas',
 'neutralizacion-adicional':'Sesión adicional de neutralización de labios',
 'dermapen-cuello':'Dermapen · Face & Neck (rostro y cuello)',
 'silk-skin-ritual-complemento':'Dermaplaning como complemento de K-Beauty Luxury Facial'
};
const plain = html=>html.replace(/<span class="sig">Firma<\/span>/g,'').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').trim();
function contact(key,id,name,price,position='carta'){
 const free=price==='Gratis', quote=/^(Desde |Tras valoración)/i.test(price);
 const scalp=key==='micropigmentacion-capilar';
 const place=scalp||id==='signature-freckles'?'en Granollers o Barcelona ciudad':'en Granollers';
 const context=({'nohuska-men':'Nohuska Men',cejas:'Cejas',smile:'Nohuska Smile','micropigmentacion-capilar':'Micropigmentación capilar'})[key];
 const label=(context?context+' · ':'')+(descriptions[id]||name);
 const detail=label+(id==='signature-freckles'||price==='Tras valoración'?'':' ('+price+')');
 const valuation=free||quote||scalp||id==='men-diamond'||/^dermapen-|skin-journey$/.test(id);
 const request=free?'¿Podéis orientarme y decirme qué días tenéis disponibles?':
    valuation?'Quisiera solicitar una valoración previa. ¿Qué disponibilidad tenéis?':
    'Quisiera pedir cita. ¿Qué disponibilidad tenéis?';
 const text='Hola, Nohuska. Me interesa '+detail+' '+place+'. '+request;
 return 'href="https://wa.me/34624011715?text='+encodeURIComponent(text)+'" data-fixed-consultation="" '+(position==='carta'?'data-rate-id="'+id+'" ':'')+'data-service="'+id+'" data-contact-intent="'+(valuation?'valuation':'appointment')+'" data-cta-position="'+position+'-'+id+'"';
}
function format(file,html){
 const key=file==='smile.html'?'smile':file.match(/^tratamientos\/(.+)-granollers\.html$/)?.[1];
 if(!ids[key]||html.includes('data-rate-id='))return html;
 const keys=ids[key].split(' ');
 const result=html.replace(/id="carta"[\s\S]*?<\/section>/,card=>{
   if(key==='smile')return card.replace(/<a href="https:\/\/wa\.me\/[^"]+"([^>]*>[\s\S]*?<strong>(.*?)<\/strong><span class="gem-note">(.*?)<\/span><span class="pack-price">(.*?)<\/span>)/g,
      (_,tail,name,note,price)=>'<a '+contact(key,keys.shift(),name+' · '+note,price)+tail);
   return card.replace('Donde pone «tras valoración», te damos el precio cerrado antes de empezar.',
      'Pulsa el precio para consultar por WhatsApp. Confirmamos el importe antes de empezar.')
    .replace('Precios claros. La valoración de tu piel es gratuita y sin compromiso.','Pulsa el precio para consultar. La valoración de tu piel es gratuita y sin compromiso.')
    .replace('Precios claros. La valoración es gratuita y sin compromiso.','Pulsa el precio para consultar. La valoración es gratuita y sin compromiso.')
    .replace('Te lo damos cerrado tras la valoración gratuita.','Pulsa el precio para pedir tu valoración gratuita y presupuesto cerrado.')
    .replace(/class="name">([\s\S]*?)<\/span>(\s*<span class="amount">)([^<]+)<\/span>/g,
       (_,raw,gap,price)=>{
         const id=keys.shift(),name=plain(raw);
         if(!id||!name)throw Error('Tarifa sin identificar: '+file);
         const attrs=contact(key,id,name,price);
         return 'class="name">'+raw+'</span>'+gap+'<a '+attrs+' target="_blank" rel="noopener noreferrer" style="text-decoration:inherit" aria-label="'+name.replace(/&/g,'&amp;')+' · '+price+' · Consultar por WhatsApp (pestaña nueva)">'+price+'</a></span>';
       });
 });
 if(keys.length)throw Error('Faltan tarifas en '+file+': '+keys);
 return key==='pestanas'?result.replace('nohuska-conversiones.js?v=20261208-consent','nohuska-conversiones.js?v=tarifas-fijas'):result;
}
module.exports={format,contact};
