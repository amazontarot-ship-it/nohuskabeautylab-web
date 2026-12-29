'use strict';
// Última etapa de la exportación: fichas compartidas y textos del catálogo
// anterior que no se generan aún desde tarifa(). No se reformatean los HTML.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {tarifa,combinado}=require('./tarifas.cjs');
const brows=require('./phase11_brows.cjs'),skin=require('./phase11_skin.cjs');
const price=k=>tarifa('barcelona',k).price;
const amount=k=>price(k).match(/\d+/)[0];
const previous={
  'natural-brow-con-tinte':65,nanoblading:299,'tecnica-mixta':329,'tinte-pestanas':15,
  'korean-gaze':95,'signature-freckles':199,kbeauty:75,'silk-skin-ritual':90,
  'luxury-skin-journey':169,'diamond-skin-journey':349,
  'men-facial':75,'men-nanoblading':299,'men-tecnica-mixta':329
};
const gaze=combinado('barcelona','korean-gaze');
function service(text){
  const key=text.match(/WEB-([A-Z0-9-]+?)-BARCELONA-/)?.[1].toLowerCase();
  return {'limpieza-facial':'kbeauty',freckles:'signature-freckles'}[key]||key;
}
function links(h){
  return h.replace(/https:\/\/wa\.me\/34624011715\?text=[^\s"'<>]+/g,url=>{
    const key=service(url);
    if(!previous[key])return url;
    const pattern=new RegExp('(%20|%28|[+(])'+previous[key]+'(?=(?:%20|\\+)%E2%82%AC)','g');
    return url.replace(pattern,(_,left)=>left+amount(key));
  });
}
function directory(src){
  return links(src).replace(/^.+$/gm,line=>{
    const key=service(line);
    if(previous[key]){
      // Solo la columna del estudio indicado por la referencia del WhatsApp.
      const re=new RegExp('((?:Barcelona|\\[Barcelona\\]\\([^)]+\\)): (?:Desde )?)'+previous[key]+'(?= €)');
      line=line.replace(re,(_,left)=>left+amount(key));
    }
    if(/K-Beauty Luxury Facial/.test(line))line=line.replace('75 € en Barcelona',price('kbeauty')+' en Barcelona');
    if(line.startsWith('- [Laminado de cejas en Barcelona]'))line=line.replace('tinte híbrido 65 €','tinte híbrido '+price('natural-brow-con-tinte'));
    if(line.startsWith('- [Korean Gaze™]'))line=line.replace('95 € en Barcelona',gaze.price+' en Barcelona').replace('124 € en Barcelona',gaze.total+' en Barcelona');
    if(line.startsWith('- [Microblading y nanoblading en Barcelona]'))line=line.replaceAll('299 €',price('nanoblading'));
    if(/Signature Freckles/.test(line))line=line.replace('desde 199 €','desde '+amount('signature-freckles')+' €');
    return line;
  });
}

function update(f,h){
  if(f==='llms.txt')return directory(h);
  if(f==='barcelona.html'){
    // Esta portada usa números JSON y algunas referencias distintas de la carta.
    const offers=links(h).replace(/"@type":"Offer","url":"[^"]+#([^"]+)"[^]*?"itemOffered":/g,(offer,anchor)=>{
      const key=anchor==='ritual'?'kbeauty':anchor.replace(/^tarifa-/,'');
      if(!previous[key])return offer;
      return offer.replace(/("(?:price|minPrice)":)\d+/,(_,prefix)=>prefix+amount(key));
    });
    return offers.replace(/<article class="panel">[^]*?<\/article>/g,panel=>{
      const key=service(panel);
      if(!previous[key])return panel.replace('técnica mixta (329 €)','técnica mixta ('+price('tecnica-mixta')+')');
      const old=(key==='signature-freckles'?'Desde ':'')+previous[key]+' €';
      // Conservar los saltos de las dos tarjetas a 768 px. Solo se ajusta
      // el blanco tipográfico del importe impreso, nunca el enlace ni el grafo.
      const gap={nanoblading:'\u2002','silk-skin-ritual':'\u202f'}[key]||' ';
      return panel.replace('<b>'+old+'</b>','<b>'+price(key).replace(' €',gap+'€')+'</b>');
    });
  }
  if(f==='index.html')return h.replace('nanoblading en Barcelona</a> · 299 €','nanoblading en Barcelona</a> · '+price('nanoblading'));
  if(f==='guias/lifting-o-extensiones-pestanas.html')return h
    .replaceAll('El tinte solo cuesta 10 € en Granollers y 15 €','El tinte solo cuesta 10 € en Granollers y '+price('tinte-pestanas'))
    .replace('barcelona.html#korean-gaze" data-cambio-sede="barcelona">95 €','barcelona.html#korean-gaze" data-cambio-sede="barcelona">'+gaze.price);
  if(f==='tratamientos/micropigmentacion-barcelona.html')return h
    .replaceAll('de cejas (299 € la primera','de cejas ('+price('nanoblading')+' la primera')
    .replace('Nanoblading</a>: 299 €','Nanoblading</a>: '+price('nanoblading'))
    .replace('Técnica mixta: 329 €','Técnica mixta: '+price('tecnica-mixta'))
    .replace('Pecas Handpoke desde 199 €','Pecas Handpoke desde '+amount('signature-freckles')+' €')
    .replace('pecas</a></th><td>Desde 199 €','pecas</a></th><td>'+price('signature-freckles'));
  if(f==='tratamientos/guia-tratamientos-nohuska.html')return links(h)
    .replaceAll('Natural Brow™ · 65 €','Natural Brow™ · '+price('natural-brow-con-tinte'))
    .replace('Natural Brow™ con tinte por 65 €','Natural Brow™ con tinte por '+price('natural-brow-con-tinte'))
    .replace('En Barcelona: 279 € y 299 €','En Barcelona: 279 € y '+price('nanoblading'))
    .replace('Barcelona: <strong>95 €</strong> (124 € por separado)','Barcelona: <strong>'+compact(gaze.price)+'</strong> ('+compact(gaze.total)+' por separado)')
    .replaceAll('Silk Skin Ritual · 90 €','Silk Skin Ritual · '+price('silk-skin-ritual'))
    .replace('higiene con dermaplaning · 90 €','higiene con dermaplaning · '+compact(price('silk-skin-ritual')))
    .replace('K-Beauty: 75 €','K-Beauty: '+price('kbeauty'))
    .replace('50 € en Granollers y 75 € en Barcelona','50 € en Granollers y '+price('kbeauty')+' en Barcelona')
    .replace('limpieza-facial-barcelona.html#reservar","price":"75.00"','limpieza-facial-barcelona.html#reservar","price":"'+amount('kbeauty')+'.00"');
  const body=brows.update(f,skin.update(f,h));
  if(f==='ca/micropigmentacio-celles-barcelona.html')return body.replace(
    /(<p>Primera sessió amb un repàs: )(399|419) €\.<\/p>/g,
    (_,intro,n)=>intro+n+(n==='399'?'\u202f':'\u2007')+'€.</p>');
  return body;
}
// Mantener juntos la cantidad y el símbolo en las líneas ajustadas de móvil.
function compact(p){return p.replace(' €','\u200a€');}

// Fecha de esta revisión comercial, no de cada compilación posterior.
// check_phase11 compara esta lista con los HTML del despliegue anterior.
const revised=new Set([
  'barcelona.html',
  'ca/laminat-celles-barcelona.html',
  'ca/micropigmentacio-celles-barcelona.html',
  'ca/micropigmentacio-pigues-barcelona.html',
  'ca/neteja-facial-coreana-barcelona.html',
  'ca/tractaments-preus-barcelona.html',
  'en/brow-lamination-barcelona.html',
  'en/freckles-tattoo-barcelona.html',
  'en/korean-facial-barcelona.html',
  'en/microblading-nanoblading-barcelona.html',
  'en/treatments-prices-barcelona.html',
  'guias/lifting-o-extensiones-pestanas.html',
  'guias/limpieza-facial-coreana-que-es.html',
  'guias/micropigmentacion-pecas-curacion-cuidados.html',
  'index.html',
  'pecas/como-tener-pecas-naturales.html',
  'pecas/index.html',
  'tratamientos/carta-barcelona.html',
  'tratamientos/diseno-cejas-barcelona.html',
  'tratamientos/freckles-barcelona.html',
  'tratamientos/freckles-espana.html',
  'tratamientos/guia-tratamientos-nohuska.html',
  'tratamientos/laminado-cejas-barcelona.html',
  'tratamientos/limpieza-facial-barcelona.html',
  'tratamientos/micropigmentacion-barcelona.html',
  'tratamientos/micropigmentacion-cejas-barcelona.html',
  'tratamientos/nohuska-men-barcelona.html',
  'tratamientos/nohuska-men-granollers.html',
  'tratamientos/pestanas-barcelona.html'
]);
function build(root){
  const read=f=>fs.readFileSync(path.join(root,f),'utf8');
  for(const file of fs.readdirSync(root,{recursive:true})){
    const f=file.replaceAll('\\','/');
    if(!f.endsWith('.html')&&f!=='llms.txt')continue;
    const src=read(f),out=update(f,src);
    assert(update(f,out)===out,'Doble aplicación: '+f);
    if(out!==src)fs.writeFileSync(path.join(root,f),out);
  }
  const map='sitemap.xml',before=read(map);
  const after=before.replace(/(<loc>https:\/\/nohuska\.com\/([^<]*)<\/loc><lastmod>)[\d-]+/g,
    (tag,prefix,url)=>revised.has(url||'index.html')?prefix+'2026-12-29':tag);
  if(after!==before)fs.writeFileSync(path.join(root,map),after);
}
module.exports={build,update,revised};
if(require.main===module)build(process.cwd());
