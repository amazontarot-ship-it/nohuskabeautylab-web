'use strict';
// Proyección en memoria de los contratos de las fases anteriores. La carta
// sigue comparándose completa, incluidos enlaces, referencias y descripciones.
const approved=require('./test_tarifas_bcn.cjs');
const previous={
  'natural-brow-con-tinte':65,nanoblading:299,'tecnica-mixta':329,'tinte-pestanas':15,
  'korean-gaze':95,'signature-freckles':199,kbeauty:75,'silk-skin-ritual':90,
  'luxury-skin-journey':169,'diamond-skin-journey':349,'men-facial':75,
  'men-nanoblading':299,'men-tecnica-mixta':329
};
// Precio por separado y ahorro autorizados, independientes del generador.
const packs={
  'korean-gaze':[128,23],'bono-hydra-lips':[165,20],'bono-hydra-lips-color':[195,20],
  'pack-duo':[138,19],'pack-fortuna':[207,48],'dermapen-3':[285,30],'dermapen-5':[475,80],
  'luxury-skin-journey':[195,16],'diamond-skin-journey':[420,61],
  'men-essential':[114,15],'men-signature':[134,19],'men-total':[183,24],'men-diamond':[239,30]
};
function catalogue(f,html){
  const en=f.startsWith('en/'),ca=f.startsWith('ca/');
  const money=n=>en?'€'+n:n+' €';
  const encoded=n=>encodeURIComponent(money(n)).replace('%20','+');
  function revise(key,s){
    if(previous[key]){
      const old=previous[key],price=Number(approved[key].replace(/\D/g,''));
      s=s.replaceAll(money(old),money(price)).replaceAll(encoded(old),encoded(price));
      if(/^(men-)?(nanoblading|tecnica-mixta)$/.test(key))
        s=s.replace(money(old+80),money(price+80));
    }
    if(packs[key]){
      const [total,saving]=packs[key];
      const note=en?'Separate price: €'+total+' · Savings: €'+saving:
        ca?'Preu per separat: '+total+' € · Estalvi: '+saving+' €':
           'Por separado, '+total+' € · Ahorro de '+saving+' €';
      if(!en&&!ca)return s.replace(/Por separado, \d+ € · Ahorro de \d+ €/,note);
      if(s.endsWith('</li>'))return s.replace('</li>','<small class="detail">'+note+'</small></li>');
      return (s?s+' ':'')+note;
    }
    return s;
  }
  const faq=s=>s.replace(money(75),money(85)).replace(money(90),money(100));
  return html.replace(/<li id="tarifa-([^"]+)">[^]*?<\/li>/g,(row,key)=>revise(key,row))
    .replace(/<details>[^]*?<\/details>/g,s=>s.includes('K-Beauty Luxury Facial')?faq(s):s)
    .replace(/<script [^>]+ld\+json[^>]*>([^]*?)<\/script>/g,(script,json)=>{
      const data=JSON.parse(json);
      for(const node of data['@graph']){
        if(node['@type']==='FAQPage')for(const q of node.mainEntity){
          const a=q.acceptedAnswer;
          if(a.text.includes('K-Beauty Luxury Facial'))a.text=faq(a.text);
        }
        if(node['@type']!=='OfferCatalog')continue;
        for(const offer of node.itemListElement){
          const service=offer.itemOffered||offer,key=service.url.slice('#tarifa-'.length);
          if(previous[key]){
            const price=approved[key].replace(/\D/g,'')+'.00';
            if(key==='signature-freckles')offer.priceSpecification.minPrice=price;
            else offer.price=price;
            service.potentialAction.target=service.potentialAction.target.replace(encoded(previous[key]),encoded(parseInt(price)));
          }
          if(service.description||packs[key])service.description=revise(key,service.description||'');
        }
      }
      return script.replace(json,()=>JSON.stringify(data));
    });
}
module.exports=function reference(f,h){
  if(/\/(carta|treatments-prices|tractaments-preus)-barcelona\.html$/.test(f))return catalogue(f,h);
  // En las fichas, Diamante protege el marcado de identidad y el destino
  // literal de cada contacto. Solo se cambia el importe en mensaje y aria.
  return h.replace(/<a\b[^>]*\shref="https:\/\/wa\.me\/34624011715\?text=[^>]+>/g,anchor=>{
    const ref=anchor.match(/WEB-([A-Z0-9-]+?)-BARCELONA-/);
    if(!ref)return anchor;
    let key=ref[1].toLowerCase();
    if(key==='limpieza-facial')key='kbeauty';
    if(['pecas-nariz','pecas-mejillas','pecas-full-face'].includes(key))key='signature-freckles';
    if(!previous[key])return anchor;
    const old=previous[key],price=approved[key].replace(/\D/g,'');
    return anchor.replace(/aria-label="[^"]+"/,a=>a.replace(old+' €',price+' €').replace('€'+old,'€'+price))
      .replace(new RegExp('(?<=%20|%28|\\+|\\()'+old+'(?=(?:%20|\\+)%E2%82%AC)','g'),price)
      .replaceAll('%E2%82%AC'+old,'%E2%82%AC'+price);
  });
};
